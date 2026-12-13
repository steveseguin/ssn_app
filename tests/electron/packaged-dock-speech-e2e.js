'use strict';

// Opt in with SSAPP_TEST_APP=/path/to/executable node tests/electron/packaged-dock-speech-e2e.js.
// Downloads the pinned compact Kokoro model once, then restarts into an offline dock.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron } = require('playwright-core');

async function checkClear() {
	const audio = TTS.audio;
	const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
	const until = async (test, reason) => {
		// The first model load in a translated Intel build can take over a minute.
		const end = Date.now() + 240000;
		while (!test()) {
			if (Date.now() > end) throw Error(reason);
			await wait(50);
		}
	};
	let starts = 0;
	let ends = 0;
	let firstMs;
	const start = performance.now();
	audio.addEventListener('play', () => {
		if (starts === 0) firstMs = Math.round(performance.now() - start);
		starts++;
	});
	audio.addEventListener('ended', () => ends++);
	for (const duringPlayback of [true, false]) {
		const before = starts;
		TTS.speak('This long sentence should be interrupted when the host clears the dock.', true);
		if (duringPlayback) {
			await until(() => starts === before + 1 && audio.currentTime > 0.2 && !audio.paused, 'No desktop playback');
		}
		TTS.speak('Discard the queued message.', true);
		if (!TTS.premiumQueueActive || TTS.premiumQueueTTS.length !== 1) throw Error('Expected one queued line');
		document.getElementById('chatClearButton').click();
		if (TTS.premiumQueueActive || TTS.premiumQueueTTS.length || !audio.paused) throw Error('Clear left speech active');
		const completed = ends;
		TTS.speak('Read the next message.', true);
		await until(() => ends > completed && !TTS.premiumQueueActive, 'Next message stalled');
		if (starts !== before + (duringPlayback ? 2 : 1) || ends !== completed + 1) throw Error('Unexpected playback');
	}
	return { firstMs, starts, ends };
}

async function checkWorker(offline) {
	const original = AudioBufferSourceNode.prototype.start;
	let started = 0;
	let ended = 0;
	let peak = 0;
	AudioBufferSourceNode.prototype.start = function (...args) {
		if (this.buffer?.length > 128) {
			started++;
			for (const sample of this.buffer.getChannelData(0)) peak = Math.max(peak, Math.abs(sample));
			this.addEventListener('ended', () => ended++, { once: true });
		}
		return original.apply(this, args);
	};
	try {
		await TTS.kokoroTTS(offline ? 'Another phrase after a restart.' : 'Checking the background voice.');
		// Web Audio reports the final ended event after synthesis returns.
		const deadline = Date.now() + 30000;
		while (started > ended && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 50));
		if (!started || ended !== started || !(peak > 0.001 && peak <= 1) || TTS.premiumQueueActive || TTS.neuralActive) {
			throw Error('Background speech failed. ' + JSON.stringify({ started, ended, peak, status: TTS.neuralStatus }));
		}
		return { started, ended, peak };
	} finally {
		AudioBufferSourceNode.prototype.start = original;
	}
}

async function run() {
	const executablePath = process.env.SSAPP_TEST_APP;
	assert(executablePath && fs.existsSync(executablePath), 'Set SSAPP_TEST_APP to a packaged SSApp executable');
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-dock-voice-'));
	try {
		for (const offline of [false, true]) {
			const app = await _electron.launch({
				executablePath, timeout: 150000, args: ['--multiinstance', '--use-mock-keychain'],
				env: { ...process.env, SSAPP_USER_DATA_DIR: profile, SSAPP_PREFER_LOCAL_ASSETS: '1' },
			});
			try {
				const page = await app.firstWindow({ timeout: 90000 });
				await page.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady,
					undefined, { timeout: 90000 });
				assert(await app.evaluate(({ app }, dir) => app.isPackaged && app.getPath('userData') === dir, profile));
				console.log('[Dock] Runtime', await app.evaluate(({ app }) => ({
					version: app.getVersion(), arch: process.arch, translated: app.runningUnderARM64Translation,
				})));
				await app.context().routeWebSocket('**/*', socket => socket.close());
				const requests = [];
				await app.context().route(/^https?:/, route => {
					const url = new URL(route.request().url());
					const model = /(^|\.)(huggingface\.co|hf\.co)$/.test(url.hostname);
					if (model) requests.push(url.pathname.split('/').pop());
					return model && !offline ? route.continue() : route.abort('internetdisconnected');
				});
				const url = new URL(await page.evaluate(async () =>
					(await window.ssappFallback.resolveUrl('dock.html', { branch: 'main' })).url));
				assert(url.protocol === 'file:' && url.pathname.includes('/app.asar.unpacked/'), 'Expected the installed dock');
				for (const worker of offline ? [true] : [false, true]) {
					url.search = new URLSearchParams({
						session: randomUUID().replaceAll('-', ''), tts: 'en-US', ttsprovider: 'kokoro', voicekokoro: 'af_aoede',
						...(worker && { kokororuntime: 'worker', kokoroplayback: 'stream', kokorodevice: 'wasm', kokorodtype: 'q8' }),
					});
					const opened = app.waitForEvent('window', { timeout: 60000 });
					await page.evaluate(src => ipcRenderer.sendSync('createWindow', { url: src, visible: true, muted: true }), url.href);
					const dock = await opened;
					await dock.waitForLoadState('domcontentloaded', { timeout: 60000 });
					const win = await app.browserWindow(dock);
					const deadline = Date.now() + 60000;
					while (!await win.evaluate(w => w.webContents.executeJavaScript("window.TTS?.TTSProvider === 'kokoro'"))) {
						if (Date.now() > deadline) throw Error('Kokoro dock did not initialize');
						await dock.waitForTimeout(100);
					}
					const fn = worker ? checkWorker : checkClear;
					const result = await win.evaluate((w, code) => w.webContents.executeJavaScript(code),
						'(' + fn.toString() + ')(' + offline + ')');
					console.log('[Dock]', worker ? 'Background Kokoro' : 'Clear during and before playback', { offline, result });
					await dock.close();
				}
				if (offline) assert.deepEqual(requests, [], 'Restart tried to redownload speech data');
				else assert(requests.includes('model_quantized.onnx'), 'Cold run did not load the compact model');
			} finally {
				await app.close();
			}
		}
	} finally {
		fs.rmSync(profile, { recursive: true, force: true, maxRetries: 4 });
	}
}
run().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
