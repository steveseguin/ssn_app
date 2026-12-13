'use strict';

// Opt-in. Downloads the speech models into a temporary profile shared by the
// test runs. Pass vendor=high,low pairs to select Windows GPU adapter LUIDs.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');
const { linuxLaunchArgs } = require('./helpers/electron-launch');

const root = path.resolve(__dirname, '../..');
const source = process.env.SSAPP_SOURCE || path.resolve(root, '../social_stream');
const base = pathToFileURL(source + path.sep).href;

async function exercise({ base, vendor }) {
	const adapter = await navigator.gpu?.requestAdapter();
	if (!adapter || (vendor && adapter.info.vendor !== vendor)) throw Error('Requested GPU unavailable');
	await import(base + 'shared/tts/neural-client.js');
	const client = new window.SSNNeuralTTS.Client();
	const results = [];
	for (const [engine, voice, other] of [
		['kokoro', 'af_aoede', 'af_heart'],
		['kittenmini', 'en-eleanor', 'en-martha'],
		['kitten', 'Rosie', 'Jasper'],
	]) {
		const gpu = engine !== 'kitten';
		const options = {
			engine, voice, model: 'nano', speed: 1, dtype: 'auto', device: gpu ? 'webgpu' : 'wasm',
			stream: true, playbackOnly: true, threads: 1,
		};
		const first = await client.preload(options);
		const repeat = await client.preload(options);
		if (first.device !== options.device || repeat.device !== options.device || repeat.chunks) {
			throw Error(engine + ' failed to reuse its warm session');
		}
		if (gpu) {
			if (!first.chunks) throw Error(engine + ' skipped the initial GPU warmup');
			let cancelled = false, emitted = false;
			try {
				await client.speak({ ...options, text: 'This line should be skipped.' }, {
					onProgress(event) {
						if (!cancelled && event.gpuInference) {
							cancelled = true;
							client.cancel();
						}
					},
					onStart() { emitted = true; },
				});
				throw Error(engine + ' did not cancel');
			} catch (error) {
				if (!cancelled || emitted || !/cancelled/i.test(error.message)) throw error;
			}
		}
		const lines = [[voice, 'Hello.'], [other, 'Welcome to the live stream.'], [voice, 'Hello.']];
		for (const [index, [speaker, text]] of lines.entries()) {
			let starts = 0;
			const start = performance.now();
			const result = await client.speak({ ...options, voice: speaker, text }, {
				onStart() { starts++; },
			});
			if (starts !== 1 || result.chunks !== 1 || result.voice !== speaker || result.device !== options.device ||
				!!result.cached !== (index === 2) || !(result.audioMs > 100)) {
				throw Error(engine + ' unexpected playback for ' + speaker);
			}
			results.push({ engine, speaker, backend: result.device, dtype: result.dtype, cached: !!result.cached,
				inferenceMs: result.cached ? 0 : Math.round(result.generationMs), totalMs: Math.round(performance.now() - start) });
		}
	}
	client.stopWorker();
	return { vendor: adapter.info.vendor, architecture: adapter.info.architecture, results };
}

async function run() {
	const devices = process.argv.slice(2);
	if (!devices.length) devices.push('');
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-neural-tts-'));
	try {
		for (const spec of devices) {
			if (spec && !/^[a-z]+=-?\d+,\d+$/.test(spec)) throw Error('Expected vendor=high,low');
			const [vendor, luid] = spec.split('=');
			const app = await _electron.launch({
				cwd: root,
				executablePath: process.env.SSAPP_TEST_ELECTRON || require('electron'),
				args: ['.', '--running-from-source', '--multiinstance', '--filesource=' + base, ...linuxLaunchArgs(),
					...(luid ? ['--use-adapter-luid=' + luid] : [])],
				env: { ...process.env, SSAPP_USER_DATA_DIR: profile },
			});
			try {
				const main = await app.firstWindow();
				await (await app.browserWindow(main)).evaluate(win => win.webContents.setAudioMuted(true));
				await main.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
				const run = await main.evaluate(exercise, { base, vendor });
				console.log('Electron', await app.evaluate(() => process.versions.electron), run.vendor, run.architecture);
				console.table(run.results);
			} finally {
				await app.close();
			}
		}
	} finally {
		await fs.promises.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
	}
}

run().catch(error => { console.error(error); process.exitCode = 1; });
