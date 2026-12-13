'use strict';

// Run against a real, unpacked Mac build. The two speech engines must run
// inside the same app process for this check to catch native runtime clashes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron } = require('playwright-core');

async function run(bundle, arch) {
	assert(process.platform === 'darwin' && bundle && ['arm64', 'x64'].includes(arch),
		'Usage: node tests/electron/mac-package-e2e.js path/to/socialstream.app arm64|x64');
	const executablePath = path.resolve(bundle, 'Contents/MacOS/socialstream');
	const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/cohost-stt.wav'), 'base64');
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-mac-package-'));
	let app;
	try {
		app = await _electron.launch({
			executablePath, timeout: 150000,
			args: ['--use-mock-keychain', '--multiinstance', '--no-hwa'],
			env: {
				...process.env, SSAPP_USER_DATA_DIR: profile, SSAPP_PREFER_LOCAL_ASSETS: '1',
				SSAPP_STT_MODEL_CACHE_DIR: path.resolve(__dirname, '../../.codex-tmp/whisper-cache'),
			},
		});
		const main = await app.firstWindow({ timeout: 90000 });
		const ready = () => main.waitForFunction(() => window.stateManager?.initialized &&
			typeof configReady !== 'undefined' && configReady, undefined, { timeout: 60000 });
		await ready();
		const runtime = await app.evaluate(async ({ app }) => {
			const load = process.getBuiltinModule('node:module').createRequire(app.getAppPath() + '/package.json');
			const image = await load('sharp')({ create: { width: 12, height: 7, channels: 3, background: '#124678' } })
				.resize(3, 2).raw().toBuffer({ resolveWithObject: true });
			const buffer = Buffer.from('test');
			load('bufferutil').unmask(buffer, Buffer.alloc(4, 1));
			const valid = load('utf-8-validate')(Buffer.from('Hello'));
			return {
				packaged: app.isPackaged, version: app.getVersion(), arch: process.arch,
				translated: app.runningUnderARM64Translation, valid, unmasked: buffer.toString(),
				pixels: image.info.width * image.info.height,
				native: Object.keys(load.cache).filter(file => file.endsWith('.node')),
			};
		});
		assert(runtime.packaged && runtime.valid);
		assert.equal(runtime.arch, arch);
		assert.equal(runtime.pixels, 6);
		assert.equal(runtime.unmasked, 'udru');
		for (const name of ['sharp-darwin-', 'bufferutil.node', 'utf-8-validate.node']) {
			assert(runtime.native.some(file => file.includes(name)), 'Native module missing: ' + name);
		}
		console.log('[mac-package] Native modules passed', runtime.version, arch, { translated: runtime.translated });

		const url = await main.evaluate(async () => (await window.ssappFallback.resolveUrl('cohost.html', { branch: 'main' })).url);
		assert(url.startsWith('file:') && url.includes('app.asar.unpacked/'), 'Expected bundled Co-Host');
		const pending = app.waitForEvent('window', { timeout: 30000 });
		await main.evaluate(url => ipcRenderer.sendSync('createWindow', { url, visible: true }), url + '?session=qa-' + Date.now());
		const cohost = await pending;
		await cohost.waitForFunction(() => typeof window.ninjafy?.transcribeAudio === 'function');
		async function transcribe() {
			const result = await cohost.evaluate(async raw => {
				const wav = Uint8Array.from(atob(raw), ch => ch.charCodeAt(0));
				const audio = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(wav.buffer);
				return window.ninjafy.transcribeAudio(audio.getChannelData(0), { sampleRate: audio.sampleRate });
			}, fixture);
			assert.match(result.text, /cobalt.*lantern.*microphone.*working/i);
			assert.equal(result.modelLoadCount, 1);
			console.log('[mac-package] Whisper', result.text);
		}
		async function speak() {
			const sound = await main.evaluate(async () => {
				const wav = await ipcRenderer.invoke('tts', { text: 'This is a local voice check.', settings: { voice: 'af_heart' } });
				const data = new Uint8Array(wav.data || wav);
				const audio = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(data.buffer);
				let peak = 0;
				for (const sample of audio.getChannelData(0)) peak = Math.max(peak, Math.abs(sample));
				return { duration: audio.duration, peak };
			});
			assert(sound.duration > 0.5 && sound.peak > 0.01, 'Missing or silent Kokoro audio');
			console.log('[mac-package] Kokoro', sound);
		}
		await transcribe();
		await speak();
		await main.reload();
		await ready();
		await Promise.all([speak(), transcribe()]);
		console.log('[mac-package] Speech passed before and after reload');
	} finally {
		if (app) await app.close();
		fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
	}
}

run(...process.argv.slice(2)).catch(error => {
	console.error(error);
	process.exitCode = 1;
});
