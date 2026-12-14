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
		['kaletiny', 'kenzie', 'jack'],
		['nanoedge', 'af_heart', 'af_aoede'],
		['piper', 'pl_PL-gosia-medium', 'af_ZA-google-medium'],
		['melo', 'ja', 'ko'],
	] : [
		['kokoro', 'af_aoede', 'af_heart'],
		['kittenmini', 'en-eleanor', 'en-martha'],
		['kitten', 'Rosie', 'Jasper'],
		['melo', 'ja', 'ko'],
	];
	for (const [engine, voice, other, model = 'nano', dtype = 'auto'] of cases) {
		const gpu = !cpu && engine !== 'kitten';
		const [greeting, response, check, rate] = engine === 'melo' ?
			['こんにちは。', '안녕하세요.', 'ありがとうございます。', 44100] : engine === 'piper' ?
				['Dzień dobry.', 'Goeie môre almal.', 'Dziękuję za oglądanie.', 22050] :
				['Hello.', 'Welcome to the live stream.', 'Welcome to the live stream.', 24000];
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
				await client.speak({ ...options, text: greeting }, {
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
		const lines = [[voice, greeting], [other, response], [voice, greeting]];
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
			async function measure(forceWasm, expectBrowser = forceWasm) {
				let samples = 0, energy = 0, peak = 0;
				const result = await client.generate({
					...options, forceWasm, noCache: true,
					text: engine === 'kaletiny' ? 'I read a book yesterday. Today I will read a new one.' : check,
				}, event => {
					if (!event.chunk) return;
					if (event.sampleRate !== rate) throw Error(engine + ' changed the sample rate');
					samples += event.chunk.length;
					for (const value of event.chunk) {
						energy += value * value;
						peak = Math.max(peak, Math.abs(value));
					}
				});
				if ((result.accelerator === 'native') === expectBrowser || samples < 2400 || !(peak > 0.01 && peak <= 1)) {
					throw Error(engine + ' invalid CPU audio or wrong runtime');
				}
				return { samples, db: 10 * Math.log10(energy / samples) };
			}
			const native = await measure(false);
			if (['kaletiny', 'nanoedge', 'kittenmini', 'kittenpico'].includes(engine)) {
				// Lose the desktop session after warmup. The worker must replay
				// this request locally, with no missing or duplicated speech.
				let declined = false;
				function decline(event) {
					if (!event.data.inference?.ids) return;
					event.stopImmediatePropagation();
					declined = true;
					event.ports[0].postMessage(null);
					event.ports[0].close();
				}
				const worker = client.worker;
				worker.addEventListener('message', decline, true);
				try {
					const fallback = await measure(false, true);
					if (!declined || Math.abs(fallback.samples - native.samples) > rate * 0.2) {
						throw Error(engine + ' failed to recover browser playback');
					}
				} finally {
					worker.removeEventListener('message', decline, true);
				}
			}
			const wasm = await measure(true);
			if (Math.abs(native.samples - wasm.samples) > rate * 0.2 || Math.abs(native.db - wasm.db) > 2) {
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

			// Close the first worker with an upload in flight. The second one
			// must resume at a confirmed offset and speak with the complete graph.
			const melo = { ...settings[0], engine: 'melo', voice: 'ja', dtype: 'auto' };
			let interrupted = false, resumedAt;
			peers[0].worker.addEventListener('message', ({ data }) => {
				if (data.inference?.bytes && data.inference.offset >= 6 * 1024 * 1024 && !interrupted) {
					interrupted = true;
					peers[0].cancel();
				}
			});
			try {
				await peers[0].preload(melo);
				throw Error('Melo transfer finished before cancellation');
			} catch (error) {
				if (!interrupted || !/cancelled/i.test(error.message)) throw error;
			}
			peers[1].worker.addEventListener('message', ({ data }) => {
				if (data.inference?.bytes && resumedAt === undefined) resumedAt = data.inference.offset;
			});
			const resumed = await peers[1].generate({ ...melo, text: 'こんにちは。' }, () => {});
			if (!(resumedAt > 0) || resumed.accelerator !== 'native' || !(resumed.audioMs > 100)) {
				throw Error('Melo did not resume the interrupted upload');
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
			['melo', 'zh', 'auto', 'fp32', intel],
		]) {
			const options = {
				engine, voice, dtype, device: 'auto', speed: 1, stream: true, playbackOnly: true, noCache: true,
			};
			await client.preload(options);
			let starts = 0;
			const text = engine === 'melo' ? '你好。' : 'Hello.';
			const r = await client.speak({ ...options, text }, { onStart() { starts++; } });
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
