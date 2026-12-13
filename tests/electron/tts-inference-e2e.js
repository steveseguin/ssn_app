'use strict';

// Compare the original bundled Kokoro graph with WAVs played by a real
// desktop dock. Use different lines so a cached greeting cannot pass the test.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { KokoroTTS } = require('kokoro-js');
const { _electron } = require('playwright-core');
const { linuxLaunchArgs } = require('./helpers/electron-launch');

const root = path.resolve(__dirname, '../..');
const source = process.env.SSAPP_SOURCE || path.resolve(root, '../social_stream');
const prompts = [
	['Hello.', 'af_aoede', 1],
	['Welcome to the live stream.', 'af_heart', 1],
	['Ready, set, go.', 'bf_emma', 0.85],
	['What a fantastic result for the purple team today!', 'af_aoede', 1.1],
	['The score is two to one.', 'am_michael', 1],
	['Thanks for watching.', 'af_heart', 1.25],
];

async function reference() {
	const tts = await KokoroTTS.from_pretrained(path.join(root, 'Kokoro-82M-ONNX'), { dtype: 'q8' });
	const expected = [];
	try {
		for (const [text, voice, speed] of prompts) {
			const start = performance.now();
			const { audio } = await tts.generate(text, { voice, speed });
			const ms = performance.now() - start;
			const pcm = Int16Array.from(audio, x => Math.min(1, Math.max(-1, x)) * 32767);
			assert(pcm.length > 2400 && pcm.some(x => Math.abs(x) > 1000));
			expected.push({ ms, hash: crypto.createHash('sha256').update(pcm).digest('hex') });
		}
	} finally {
		await tts.model.dispose();
	}
	return expected;
}

async function run() {
	const expected = await reference();
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-tts-inference-'));
	let app;
	try {
		app = await _electron.launch({
			executablePath: process.env.SSAPP_TEST_APP || process.env.SSAPP_TEST_ELECTRON || require('electron'),
			cwd: root,
			args: [
				...(process.env.SSAPP_TEST_APP ? [] : ['.', '--running-from-source']),
				...linuxLaunchArgs(),
				...(process.platform === 'darwin' ? ['--use-mock-keychain'] : []),
				'--multiinstance',
				'--filesource=' + pathToFileURL(source + path.sep).href,
			],
			env: { ...process.env, SSAPP_USER_DATA_DIR: profile },
		});
		const main = await app.firstWindow();
		const runtime = await app.evaluate(() => ({ version: process.versions.electron, arch: process.arch }));
		console.log('Electron', runtime.version, runtime.arch);
		assert.equal(runtime.arch, process.arch, 'Run the reference on the same CPU architecture as the packaged app. See RELEASE.md.');
		await main.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
		// This is a local playback comparison. Keep external dock widgets
		// from delaying the load event or joining a live session.
		await app.context().routeWebSocket('**/*', socket => socket.close());
		await app.context().route(/^https?:/, route => route.abort('internetdisconnected'));
		const url = pathToFileURL(path.join(source, 'dock.html'));
		url.search = new URLSearchParams({ session: crypto.randomUUID().replaceAll('-', ''), tts: 'en-US',
			ttsprovider: 'kokoro', voicekokoro: 'af_aoede' });
		const opened = app.waitForEvent('window');
		await main.evaluate(url => ipcRenderer.sendSync('createWindow', { url, visible: true, muted: true }), url.href);
		const dock = await opened;
		await dock.waitForLoadState('load');
		const win = await app.browserWindow(dock);
		const evaluate = (fn, arg) => win.evaluate((w, script) => w.webContents.executeJavaScript(script),
			`(${fn})(${JSON.stringify(arg)})`);
		await evaluate(async () => {
			for (let i = 0; i < 100; i++) {
				if (window.TTS?.TTSProvider === 'kokoro') return;
				await new Promise(resolve => setTimeout(resolve, 100));
			}
			throw Error('Kokoro dock did not initialize');
		});
		const rows = [];
		for (const [i, prompt] of prompts.entries()) {
			const result = await evaluate(async ([text, voiceName, speed]) => {
				const tts = window.TTS;
				if (!(window.ninjafy || window.electronApi)?.tts || tts.useNeuralWorker('kokoro')) {
					throw Error('Expected the native desktop speech bridge');
				}
				Object.assign(tts.kokoroSettings, { voiceName, speed });
				const started = performance.now();
				await tts.kokoroTTS(text);
				const ms = performance.now() - started;
				const audio = tts.audio;
				if (!audio?.src?.startsWith('blob:')) throw Error('Expected a playing WAV');
				const ended = new Promise((resolve, reject) => {
					const timer = setTimeout(() => reject(Error('Playback stalled')), 20000);
					audio.addEventListener('ended', () => { clearTimeout(timer); resolve(); }, { once: true });
				});
				const bytes = await (await fetch(audio.src)).arrayBuffer();
				const view = new DataView(bytes);
				if (view.getUint32(24, true) !== 24000 || view.getUint32(40, true) !== bytes.byteLength - 44) {
					throw Error('Invalid WAV sample rate or data size');
				}
				const hash = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes, 44));
				await ended;
				return { ms, hash: Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('') };
			}, prompt);
			assert.equal(result.hash, expected[i].hash, 'PCM changed for ' + prompt[0]);
			rows.push(result);
			console.log(prompt[1], prompt[2], Math.round(result.ms), 'ms, matching PCM and playback complete');
		}
		const warm = values => Math.round(values.slice(1).reduce((sum, row) => sum + row.ms, 0) / (values.length - 1));
		console.log('Mean warm time in ms', { reference: warm(expected), desktopToPlayback: warm(rows) });
	} finally {
		if (app) await app.close();
		await fs.promises.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
	}
}

run().catch(error => { console.error(error); process.exitCode = 1; });
