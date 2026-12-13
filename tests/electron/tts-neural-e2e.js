'use strict';

// Opt-in. Downloads the speech models into a temporary profile shared by the
// test runs. Pass cpu for desktop CPU coverage or vendor=high,low pairs
// to select Windows GPU adapter LUIDs.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');
const { linuxLaunchArgs } = require('./helpers/electron-launch');

const root = path.resolve(__dirname, '../..');
const source = process.env.SSAPP_SOURCE || path.resolve(root, '../social_stream');
const base = pathToFileURL(source + path.sep).href;

async function exercise({ base, vendor, testShared }) {
	const cpu = vendor === 'cpu';
	const adapter = !cpu && await navigator.gpu?.requestAdapter();
	if (!cpu && (!adapter || (vendor && adapter.info.vendor !== vendor))) throw Error('Requested GPU unavailable');
	await import(base + 'shared/tts/neural-client.js');
	const client = new window.SSNNeuralTTS.Client();
	const results = [];
	const cases = cpu ? [
		['kokoro', 'af_aoede', 'af_heart', 'nano', 'q8'],
		['kokoro', 'af_aoede', 'af_heart', 'nano', 'fp32'],
		['kittenmini', 'en-eleanor', 'en-martha'],
		['kittenpico', 'en-eleanor', 'en-edith'],
		['kitten', 'Rosie', 'Jasper', 'micro'],
		['kitten', 'Rosie', 'Jasper', 'mini'],
		['kitten', 'Rosie', 'Jasper', 'nano'],
		['paradee', 'en-heart', 'en-fable'],
		['kale', 'kenzie', 'jack'],
	] : [
		['kokoro', 'af_aoede', 'af_heart'],
		['kittenmini', 'en-eleanor', 'en-martha'],
		['kitten', 'Rosie', 'Jasper'],
	];
	for (const [engine, voice, other, model = 'nano', dtype = 'auto'] of cases) {
		const gpu = !cpu && engine !== 'kitten';
		const options = {
			engine, voice, model, speed: 1, dtype, device: gpu ? 'webgpu' : 'wasm',
			stream: true, playbackOnly: true, threads: 1,
		};
		const first = await client.preload(options);
		const repeat = await client.preload(options);
		if (first.device !== options.device || repeat.device !== options.device || repeat.chunks) {
			throw Error(engine + ' failed to reuse its warm session');
		}
		if (cpu && (first.accelerator !== 'native' || repeat.accelerator !== 'native')) {
			throw Error(engine + ' failed to warm the desktop CPU model');
		}
		if (gpu || cpu) {
			if (gpu && !first.chunks) throw Error(engine + ' skipped the initial GPU warmup');
			let cancelled = false, emitted = false;
			try {
				await client.speak({ ...options, text: 'This line should be skipped.' }, {
					onProgress(event) {
						if (!cancelled && event.gpuInference === gpu) {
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
				(cpu && result.accelerator !== 'native') || (gpu && result.accelerator) ||
				!!result.cached !== (index === 2) || !(result.audioMs > 100)) {
				throw Error(engine + ' unexpected playback for ' + speaker);
			}
			results.push({ engine: engine === 'kitten' ? model : engine, speaker, backend: result.accelerator || result.device,
				dtype: result.dtype, cached: !!result.cached,
				inferenceMs: result.cached ? 0 : Math.round(result.generationMs), totalMs: Math.round(performance.now() - start) });
		}
		if (cpu) {
			// Compare uncached samples after playback. Backend rounding and breath
			// noise can vary, but duration and loudness should stay close.
			async function measure(forceWasm) {
				let samples = 0, energy = 0, peak = 0;
				const result = await client.generate({
					...options, forceWasm, noCache: true, text: 'Welcome to the live stream.',
				}, event => {
					if (!event.chunk) return;
					samples += event.chunk.length;
					for (const value of event.chunk) {
						energy += value * value;
						peak = Math.max(peak, Math.abs(value));
					}
				});
				if ((result.accelerator === 'native') === forceWasm || samples < 2400 || !(peak > 0.01 && peak <= 1)) {
					throw Error(engine + ' invalid CPU audio or wrong runtime');
				}
				return { samples, db: 10 * Math.log10(energy / samples) };
			}
			const native = await measure(false);
			const wasm = await measure(true);
			if (Math.abs(native.samples - wasm.samples) > 4800 || Math.abs(native.db - wasm.db) > 2) {
				throw Error(engine + ' desktop speech differs from the browser reference');
			}
		}
	}
	client.stopWorker();
	if (cpu && testShared) {
		// Launch two different models together. A transfer in one worker
		// must not interrupt the other or evict it after each line.
		const peers = [new window.SSNNeuralTTS.Client(), new window.SSNNeuralTTS.Client()];
		const settings = [
			{ engine: 'kokoro', dtype: 'q8', voice: 'af_heart' },
			{ engine: 'kittenmini', dtype: 'auto', voice: 'en-eleanor' },
		].map(model => ({ ...model, device: 'wasm', threads: 1, speed: 1, stream: true, playbackOnly: true, noCache: true }));
		try {
			const ready = await Promise.all(peers.map((peer, i) => peer.preload(settings[i])));
			if (ready.some(r => r.accelerator !== 'native')) throw Error('Concurrent CPU warmup failed');
			let transferred = 0;
			for (const peer of peers) {
				peer.worker.addEventListener('message', event => {
					transferred += event.data.inference?.bytes?.byteLength || 0;
				});
			}
			for (const text of ['Good morning.', 'Welcome back.']) {
				for (const [i, peer] of peers.entries()) {
					const r = await peer.generate({ ...settings[i], text }, () => {});
					if (r.accelerator !== 'native' || r.cached || !(r.audioMs > 100) || transferred) {
						throw Error('Shared CPU model was lost or transferred again');
					}
				}
			}
			// Both workers now switch to the same cold full-precision graph.
			// Only one copy of the model should pass through the renderers.
			const full = { ...settings[0], dtype: 'fp32', text: 'Ready, set, go.' };
			const pair = await Promise.all(peers.map(peer => peer.generate(full, () => {})));
			if (transferred !== 325532232 || pair.some(r => r.accelerator !== 'native' || !(r.audioMs > 100))) {
				throw Error('Concurrent docks did not share a single Full Kokoro load');
			}
		} finally {
			peers.forEach(peer => peer.stopWorker());
		}
	}
	if (!cpu && /^Win/.test(navigator.platform) && navigator.hardwareConcurrency >= 8 &&
		['xe-lpg', 'turing', 'rdna-4'].includes(adapter.info.architecture)) {
		const intel = adapter.info.architecture === 'xe-lpg';
		for (const [engine, voice, dtype, precision, native] of [
			['kokoro', 'af_heart', 'q8', 'q8', true],
			['kokoro', 'af_heart', 'auto', 'fp32', intel],
			['kittenmini', 'en-eleanor', 'auto', 'int8', intel],
		]) {
			const options = {
				engine, voice, dtype, device: 'auto', speed: 1, stream: true, playbackOnly: true, noCache: true,
			};
			await client.preload(options);
			let starts = 0;
			const r = await client.speak({ ...options, text: 'Hello.' }, { onStart() { starts++; } });
			const backend = r.accelerator || r.device;
			if (backend !== (native ? 'native' : 'webgpu') || r.dtype !== precision || starts !== 1 || r.cached) {
				throw Error(engine + ' automatic mode chose the wrong device or precision');
			}
			results.push({ engine: engine + ' auto', speaker: voice, backend, dtype: r.dtype, cached: false,
				inferenceMs: Math.round(r.generationMs) });
		}
		client.stopWorker();
	}
	return { vendor: cpu ? 'cpu' : adapter.info.vendor, architecture: cpu ? '' : adapter.info.architecture, results };
}

async function run() {
	const devices = process.argv.slice(2);
	if (!devices.length) devices.push('');
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-neural-tts-'));
	try {
		for (const spec of devices) {
			if (spec && spec !== 'cpu' && !/^[a-z]+=-?\d+,\d+$/.test(spec)) throw Error('Expected cpu or vendor=high,low');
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
				const run = await main.evaluate(exercise, { base, vendor, testShared: os.freemem() >= 4 * 1024 ** 3 });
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
