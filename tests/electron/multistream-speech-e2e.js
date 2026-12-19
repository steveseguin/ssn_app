'use strict';

// Run from the SSApp checkout. All media endpoints are local to this test.
// node tests/electron/multistream-speech-e2e.js --encoder=qsv --outputs=4 --seconds=60 --voice=kokoro
// macOS: node tests/electron/multistream-speech-e2e.js --encoder=videotoolbox --outputs=4 --seconds=60 --voice=mesm --stress
// --luid=0,12345 --vendor=intel selects and verifies the WebGPU adapter independently of FFmpeg.
// --device=webgpu or --device=wasm checks the backend actually reported by speech synthesis.
// Paradee, both Kale models and Nano Edge use a desktop dock and require native CPU synthesis.
// --stress adds CPU load, speech variations, link stalls, disconnects and hardware encoder failure.
// --srt uses local SRT listeners, alternating plain and passphrase-protected outputs.
// With --stress the first two outputs stay on RTMP for the TCP fault tests.
// Requires FFmpeg on PATH with libx264, SRT, AAC and RTMP. The first speech run downloads model data.
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const dgram = require('node:dgram');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { setTimeout: delay } = require('node:timers/promises');
const { pathToFileURL } = require('node:url');
const { parseArgs } = require('node:util');

const { _electron } = require('playwright-core');
const { linuxLaunchArgs } = require('./helpers/electron-launch');
const { MultistreamStress } = require('./helpers/multistream-stress');

const root = path.resolve(__dirname, '../..');
const source = path.resolve(process.env.SSAPP_SOURCE || path.join(root, '../social_stream'));
const { values } = parseArgs({
	options: {
		encoder: { type: 'string', default: 'cpu' },
		voice: { type: 'string', default: 'kokoro' },
		seconds: { type: 'string', default: '60' },
		outputs: { type: 'string', default: '4' },
		luid: { type: 'string' },
		vendor: { type: 'string' },
		device: { type: 'string' },
		stress: { type: 'boolean' },
		srt: { type: 'boolean' },
	},
});
const duration = Number(values.seconds);
const count = Number(values.outputs);
assert(Number.isInteger(count) && count >= 1 && count <= 8);
assert(Number.isInteger(duration) && duration >= 10 && duration <= 14400);
if (values.stress) assert(count >= 4 && duration >= 60, 'Stress needs four outputs and at least 60 seconds');
assert(['cpu', 'amf', 'nvenc', 'qsv', 'videotoolbox'].includes(values.encoder));
assert(values.encoder !== 'videotoolbox' || process.platform === 'darwin', 'Apple VideoToolbox requires macOS');
const nativeVoices = ['paradee', 'kale', 'kaletiny', 'nanoedge'];
assert(['off', 'kokoro', 'cpu', 'kittenmini', 'mesm', ...nativeVoices].includes(values.voice));
const expectNative = nativeVoices.includes(values.voice);
assert(!values.device || (!expectNative && values.voice !== 'off' && ['wasm', 'webgpu'].includes(values.device)));
assert(!values.luid || /^\d+,\d+$/.test(values.luid));
assert(fs.existsSync(path.join(source, 'dock.html')), 'Set SSAPP_SOURCE to a Social Stream checkout');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-benchmark-'));
const profile = path.join(tmp, 'profile');
const processes = new Set();
const results = { config: values, samples: [], outputs: [] };
const stress = values.stress ? new MultistreamStress(results, port, receiver) : null;

// A stalled renderer can leave page.evaluate pending indefinitely even while
// FFmpeg continues publishing. Keep a deadline outside the application.
async function withDeadline(operation, stage) {
	let timer;
	try {
		return await Promise.race([operation, new Promise((_, reject) => {
			timer = setTimeout(() => reject(Error('No response during ' + stage)), 105000);
		})]);
	} finally {
		clearTimeout(timer);
	}
}

async function port(udp = false) {
	const socket = udp ? dgram.createSocket('udp4') : net.createServer();
	await new Promise((resolve, reject) => {
		socket.once('error', reject);
		if (udp) socket.bind(0, '127.0.0.1', resolve);
		else socket.listen(0, '127.0.0.1', resolve);
	});
	const number = socket.address().port;
	await new Promise(resolve => socket.close(resolve));
	return number;
}

function ffmpeg(args) {
	const child = spawn('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', ...args], {
		windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], cwd: tmp,
	});
	processes.add(child);
	child.errors = '';
	child.stderr.on('data', chunk => { child.errors = (child.errors + chunk).slice(-1024); });
	child.once('error', e => { child.errors = e.message; });
	child.once('close', () => processes.delete(child));
	return child;
}

// Decode every picture and audio block without retaining a multi-hour recording.
// Preserve millisecond presentation timestamps instead of rounding to the nearest nominal frame.
function receiver(url) {
	const input = url.startsWith('srt://')
		? ['-probesize', '1000000', '-analyzeduration', '1500000']
		: ['-listen', '1', '-timeout', '20'];
	const child = ffmpeg([
		...input, '-threads', '2', '-i', url, '-map', '0:v:0', '-map', '0:a:0',
		'-vf', 'scale=32:18:flags=fast_bilinear,format=gray', '-filter_threads', '1', '-threads:v', '1',
		'-enc_time_base:v', '1/1000', '-fps_mode', 'passthrough', '-ac', '1', '-f', 'framecrc', '-',
	]);
	const tracks = ['video', 'audio'].map(type => ({
		type, count: 0, repeated: 0, longestRepeat: 0, maxGapMs: 0, nonIncreasing: 0,
	}));
	results.outputs.push(tracks);
	readline.createInterface({ input: child.stdout }).on('line', line => {
		const timeBase = /^#tb (\d+): (\d+)\/(\d+)/.exec(line);
		if (timeBase) tracks[timeBase[1]].tick = 1000 * timeBase[2] / timeBase[3];
		if (!/^\d+,/.test(line)) return;
		const [index, , pts, , , hash] = line.split(',');
		const track = tracks[index];
		const ms = Number(pts) * track.tick;
		if (track.count) {
			if (ms <= track.last) track.nonIncreasing++;
			if (stress && ms - track.last >= (track.type === 'video' ? 100 : 60)) {
				(track.gaps ||= []).push({ at: Date.now(), ms: ms - track.last });
			}
			track.maxGapMs = Math.max(track.maxGapMs, ms - track.last);
			track.repeated = track.hash === hash ? track.repeated + 1 : 0;
			track.longestRepeat = Math.max(track.longestRepeat, track.repeated);
		} else track.first = ms;
		track.count++;
		track.hash = hash;
		track.last = ms;
	});
	return child;
}

async function addDestination(page, name, server, transcode, passphrase) {
	await page.locator('#video-restream [data-add]').click();
	const form = page.locator('#restream-new-destination');
	const field = key => form.locator('[name="' + key + '"]');
	const srt = server.startsWith('srt://');
	await field('service').selectOption({ value: srt ? 'SRT' : '' });
	await field('name').fill(name);
	await field('server').fill(server);
	if (srt) assert.equal(await field('mode').inputValue(), 'passthrough');
	if (passphrase) await field('key').fill(passphrase);
	if (transcode || !srt) await field('mode').selectOption(transcode ? 'transcode' : 'auto');
	if (transcode) {
		assert.equal(await field('encoder').inputValue(), 'cpu', 'Transcode must default to CPU');
		await field('encoder').selectOption(values.encoder);
		await field('resolution').selectOption('720');
		await field('bitrate').fill('2500');
	}
	await form.locator('[type=submit]').click();
	await form.waitFor({ state: 'hidden' });
}

async function waitForSpeech(evaluate, predicate, timeout, interval, arg) {
	const deadline = Date.now() + timeout;
	while (!await evaluate(predicate, arg)) {
		if (Date.now() >= deadline) throw Error('Timed out waiting for the speech dock');
		await delay(interval);
	}
}

async function startSpeech(app, page) {
	const provider = values.voice === 'cpu' ? 'kokoro' : values.voice;
	const url = pathToFileURL(path.join(source, 'dock.html'));
	url.search = new URLSearchParams({
		session: randomUUID().replaceAll('-', ''), tts: 'en-US', ttsprovider: provider,
		...(expectNative && { ttsdiagnostics: '1' }),
		kokororuntime: 'worker', kokoroplayback: 'stream', voicekokoro: 'af_aoede',
		...(values.voice === 'cpu' && { kokorodevice: 'wasm', kokorodtype: 'q8' }),
	});
	// Only a real desktop dock gets the native inference bridge. Keep the
	// embedded browser path for the existing browser engine benchmarks.
	if (expectNative) {
		const opened = app.waitForEvent('window');
		await page.evaluate(src => ipcRenderer.sendSync('createWindow', { url: src, visible: true, muted: true }), url.href);
		page = await opened;
		await page.waitForLoadState('domcontentloaded');
	} else {
		await page.evaluate(src => {
			const dock = document.createElement('iframe');
			dock.id = 'benchmarkDock';
			dock.style.cssText = 'position:fixed;pointer-events:none;opacity:0';
			dock.src = src;
			document.body.appendChild(dock);
		}, url.href);
	}
	const win = await app.browserWindow(page);
	const target = expectNative ? 'window' : 'document.getElementById("benchmarkDock").contentWindow';
	const evaluate = (fn, arg) => win.evaluate((w, script) => w.webContents.executeJavaScript(script),
		'(' + fn + ')(' + target + ',' + JSON.stringify(arg) + ')');
	// External widgets can delay the load event long after speech is ready.
	await waitForSpeech(evaluate, (dock, name) => dock.document.readyState !== 'loading' &&
		dock.TTS?.TTSProvider === name && typeof dock.TTS.speak === 'function', 45000, 100, provider);
	await evaluate(dock => {
		const original = dock.AudioBufferSourceNode.prototype.start;
		dock.AudioBufferSourceNode.prototype.start = function (...args) {
			const row = dock.benchmarkSpeech;
			const b = this.buffer;
			if (row && b?.length > 128) {
				if (row.options) {
					const gain = dock.TTS.neuralClient.player.gain.gain.value;
					if (!(Math.abs(gain - row.options.volume) < 0.0001)) row.gainMismatch = true;
				}
				const pcm = b.getChannelData(0);
				for (const x of pcm) {
					row.peak = Math.max(row.peak, Math.abs(x));
					if (Math.abs(x) >= 1) row.clipped++;
				}
				// Streaming engines can emit a block containing only a pause.
				if (row.peak >= 0.001) row.firstMs ??= performance.now() - row.at;
				row.seconds += b.duration;
				row.started++;
				this.addEventListener('ended', () => row.ended++, { once: true });
			}
			return original.apply(this, args);
		};
	});
	return evaluate;
}

async function speak(evaluate, index) {
	await evaluate((dock, { i, vary }) => {
		// Interrupt a warm worker before its first progress callback, then
		// require the normal message below to complete on the same dock.
		if (vary && (i === 1 || i === 2)) {
			const tts = dock.TTS;
			tts.speak('Discard this unfinished message number ' + i + '.', true);
			if (!tts.neuralActive) throw Error('Expected active speech before cancellation');
			if (i === 1) tts.clearQueue();
			else tts.skipCurrent();
			if (tts.premiumQueueActive || tts.premiumQueueTTS.length) throw Error('Queue did not clear');
		}
		dock.benchmarkSpeech = { at: performance.now(), started: 0, ended: 0, seconds: 0, peak: 0, clipped: 0 };
		if (vary && dock.TTS.TTSProvider === 'kokoro') {
			const settings = dock.TTS.kokoroSettings;
			settings.speed = [1, 1.1, 0.9, 1.4, 1.2][i % 5];
			settings.voiceName = ['af_aoede', 'af_heart', 'am_adam', 'bf_emma'][i % 4];
			settings.stream = i % 3 !== 2;
			const volume = [1, 0, 0.05, 0.7, 0.35][i % 5];
			dock.TTS.volume = volume;
			dock.TTS.applyVolume();
			const { speed, voiceName, stream } = settings;
			dock.benchmarkSpeech.options = { speed, voiceName, stream, volume };
		}
		// Regression phrase for peaks above full scale on Kokoro at normal speed.
		const text = i === 0 && dock.TTS.TTSProvider === 'kokoro' ?
			'The soft train is here.' : 'Welcome to the stream. Message number ' + (i + 1) + '.';
		dock.TTS.speak(text, true);
	}, { i: index, vary: !!values.stress });
	await waitForSpeech(evaluate, dock => {
		const row = dock.benchmarkSpeech;
		return row.started && row.started === row.ended && !dock.TTS.premiumQueueActive;
	}, 90000, 50);
	const row = await evaluate((dock, native) => {
		// Kokoro settings describe the browser fallback even during native synthesis.
		if (native) return { ...dock.benchmarkSpeech, route: dock.TTS.speechStats?.route };
		return { ...dock.benchmarkSpeech, device: dock.TTS.kokoroDevice, dtype: dock.TTS.kokoroDtype };
	}, expectNative);
	if (expectNative) assert(row.route?.includes('Native CPU'), 'Unexpected desktop speech route: ' + row.route);
	const expected = values.device || (values.voice === 'cpu' && 'wasm');
	if (expected) assert.equal(row.device, expected, 'Unexpected speech backend at message ' + (index + 1));
	assert(!row.gainMismatch, 'Incorrect speech volume at message ' + (index + 1));
	assert(row.peak >= 0.001 && row.peak < 4 && row.seconds > 0, 'Silent or invalid speech at message ' + (index + 1));
	if (values.voice === 'kokoro' || values.voice === 'cpu') assert(row.peak <= 1, 'Kokoro exceeded full scale');
	return row;
}

async function benchmark() {
	results.ffmpeg = execFileSync('ffmpeg', ['-version'], { encoding: 'utf8', windowsHide: true }).split(/\r?\n/)[0];
	// A pre-encoded source avoids counting a real-time x264 sender as part of the application.
	const clip = path.join(tmp, 'source.mp4');
	execFileSync('ffmpeg', [
		'-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=60',
		'-t', '10', '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '7200k', '-g', '120', '-bf', '2', clip,
	], { windowsHide: true, timeout: 120000 });
	const app = await _electron.launch({
		executablePath: process.env.SSAPP_ELECTRON || require('electron'), cwd: root,
		env: { ...process.env, SSAPP_USER_DATA_DIR: profile },
		args: ['.', '--running-from-source', '--multiinstance', '--filesource=' + pathToFileURL(source + path.sep).href,
			...linuxLaunchArgs(),
			...(process.platform === 'darwin' ? ['--use-mock-keychain'] : []),
			...(values.luid ? ['--use-adapter-luid=' + values.luid] : [])],
	});
	try {
		results.electron = await app.evaluate(() => process.versions.electron);
		const page = await app.firstWindow();
		page.on('crash', () => console.error('Test renderer crashed'));
		page.on('dialog', async dialog => {
			results.dialog = dialog.type();
			console.error('Unexpected dialog', results.dialog);
			await dialog.dismiss().catch(() => {});
		});
		await page.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
		await (await app.browserWindow(page)).evaluate(win => win.webContents.setAudioMuted(true));
		results.adapter = await page.evaluate(async () => {
			const gpu = await navigator.gpu?.requestAdapter();
			if (gpu) return { vendor: gpu.info.vendor, architecture: gpu.info.architecture };
			return null;
		});
		if (values.vendor) assert.equal(results.adapter?.vendor, values.vendor);
		console.log('Adapter', results.adapter, 'Report folder', tmp);
		const input = await port(true);
		const status = () => page.evaluate(() => ipcRenderer.invoke('video-feed:restream', 'status', 'encoder-input'));
		async function until(predicate) {
			const deadline = Date.now() + 45000;
			while (true) {
				const state = await status();
				if (predicate(state)) return state;
				const failure = state.destinations.find(d => d.failed);
				if (failure || Date.now() >= deadline) {
					throw Error(failure?.message || JSON.stringify(state));
				}
				await delay(200);
			}
		}
		await page.locator('a[data-page="multistream"]').click();
		assert((await status()).hasFFmpeg, 'SSApp did not find FFmpeg');
		await page.locator('[data-protocol]').selectOption('srt');
		await page.locator('[data-port]').fill(String(input));
		await page.locator('[data-toggle-encoder]').click();
		await until(s => s.encoder?.enabled && s.encoder.port === input);
		const button = (action, i) => page.locator('#video-restream button[data-action="' + action + '"][aria-label$=" Output' + i + '"]');
		for (let i = 0; i < count; i++) {
			const srt = values.srt && (!stress || i >= 2);
			const url = srt ? 'srt://127.0.0.1:' + await port(true) : 'rtmp://127.0.0.1:' + await port() + '/live/check';
			const endpoint = stress && i < 2 ? await stress.destination(url) : url;
			const passphrase = srt && i % 2 ? randomUUID() : '';
			await addDestination(page, 'Output' + i, endpoint, count === 1 || i !== 0, passphrase);
			const listener = '?mode=listener' + (passphrase ? '&passphrase=' + passphrase : '');
			receiver(srt ? url + listener : url);
		}
		const sender = ffmpeg([
			'-re', '-stream_loop', '-1', '-i', clip, '-f', 'lavfi', '-i', 'sine=frequency=997:sample_rate=48000',
			'-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-ac', '2',
			'-f', 'mpegts', 'srt://127.0.0.1:' + input + '?mode=caller&pkt_size=1316',
		]);
		await until(s => s.encoder?.message === 'Receiving' || sender.exitCode !== null);
		assert.equal(sender.exitCode, null, sender.errors);
		for (let i = 0; i < count; i++) {
			// Join after at least one GOP so this catches missing hardware IDR frames.
			if (i === count - 1 && count > 2) await until(s => s.destinations[1].message === 'Streaming');
			await button('start', i).click();
			await until(s => s.destinations[i].active);
		}
		const streaming = s => s.destinations.length === count && s.destinations.every(d => d.active && d.message === 'Streaming');
		const live = await until(streaming);
		function checkEncoders(state) {
			for (const [i, d] of state.destinations.entries()) {
				const transcode = count === 1 || i !== 0;
				assert.equal(d.output.mode, transcode ? 'transcode' : 'passthrough', 'Unexpected output mode at ' + i);
				if (transcode) assert.equal(d.activeEncoder, values.encoder, 'Unexpected encoder fallback at ' + i);
			}
		}
		checkEncoders(live);
		if (values.stress) {
			await page.reload({ waitUntil: 'domcontentloaded' });
			await page.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
			await page.locator('a[data-page="multistream"]').click();
			await page.waitForFunction(n => document.querySelectorAll('#video-restream [data-action="stop"]').length === n,
				count, { timeout: 15000 });
			assert.equal(await page.locator('[data-protocol]').inputValue(), 'srt');
			checkEncoders(await until(streaming));
		}

		const speech = values.voice !== 'off';
		const evaluateSpeech = speech && await withDeadline(startSpeech(app, page), 'dock startup');
		const deadline = Date.now() + duration * 1000;
		let nextUpdate = Date.now() + 60000;
		results.speech = [];
		let stressError;
		const exercise = stress?.run(app, status, button, values.encoder, duration).catch(error => { stressError = error; });
		while (Date.now() < deadline) {
			if (stressError) throw stressError;
			if (speech) {
				const index = results.speech.length;
				results.speech.push(await withDeadline(speak(evaluateSpeech, index), 'speech message ' + (index + 1)));
			} else await delay(1000);
			assert(!results.dialog, 'An unexpected dialog interrupted the benchmark');
			const state = await withDeadline(status(), 'output status');
			if (stress) {
				assert.equal(state.destinations.length, count);
				assert(state.destinations.slice(2).every(d => d.active), 'Sibling stopped during fault injection');
				assert.equal(sender.exitCode, null, 'Sender stopped early');
			} else {
				assert(streaming(state), JSON.stringify(state.destinations));
				checkEncoders(state);
				assert.equal(processes.size, count + 1, 'Sender or receiver stopped early');
			}
			const rates = await withDeadline(page.evaluate(() =>
				ipcRenderer.invoke('video-feed:restream', 'stats', 'encoder-input')), 'bitrate sampling');
			const metrics = await withDeadline(app.evaluate(({ app }) => app.getAppMetrics().map(p => ({
				type: p.type, cpu: p.cpu.percentCPUUsage, memoryKB: p.memory.workingSetSize,
			}))), 'process sampling');
			results.samples.push({ at: Date.now(), metrics, rates, frames: results.outputs.map(([v]) => v.count) });
			if (Date.now() >= nextUpdate) {
				console.log('Remaining seconds', Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
					'messages', results.speech.length, 'frames', results.samples.at(-1).frames.join(','));
				nextUpdate += 60000;
			}
		}
		if (stress) {
			await withDeadline(exercise, 'fault recovery');
			if (stressError) throw stressError;
			const final = await withDeadline(status(), 'recovered outputs');
			assert(streaming(final), 'Expected every output to recover');
			assert(final.destinations.slice(1).every(d => d.activeEncoder === 'cpu'), 'CPU encoding did not persist');
			if (speech) assert(results.speech.length >= 3, 'Speech cancellation sequence incomplete');
			assert.equal(results.outputs.length, count + 2);
			assert.equal(processes.size, count + 1, 'Wrong number of live receivers');
			for (const i of [0, 1]) {
				const [v, a] = results.outputs[i];
				const [nextV, nextA] = results.outputs[count + i];
				const fps = i === 0 ? 60 : 30;
				assert(v.count + nextV.count >= (duration - 8) * fps * 0.95 &&
					a.count + nextA.count >= (duration - 8) * 44, 'Incomplete reconnected output ' + i);
			}
		}
		if (speech) {
			console.log('Speech backends', [...new Set(results.speech.map(row => row.route || row.device + '/' + row.dtype))]);
			const times = results.speech.slice(1).map(row => row.firstMs).sort((a, b) => a - b);
			if (times.length) console.log('Warm speech p50 / p95 (ms)', ...[0.5, 0.95].map(p => Math.round(times[Math.ceil(times.length * p) - 1])));
		}
		for (const [i, [video, audio]] of results.outputs.entries()) {
			const output = i % count;
			const fps = count > 1 && output === 0 ? 60 : 30;
			const split = stress && output < 2;
			// Disconnected outputs each produce two independent timelines.
			const seconds = split ? 2 : duration;
			assert(video.count >= seconds * fps * 0.95 && audio.count >= seconds * 44, 'Incomplete output ' + i);
			assert.equal(video.nonIncreasing + audio.nonIncreasing, 0, 'Timestamp regression at output ' + i);
			if (stress) {
				for (const gap of [...(video.gaps || []), ...(audio.gaps || [])]) {
					assert(output !== 0 && gap.at >= results.stress.interruption &&
						gap.at <= results.stress.recovered && gap.ms < 3000, 'Unexpected media gap at output ' + i);
				}
			} else assert(video.maxGapMs < 100 && audio.maxGapMs < 60, 'Media stalled at output ' + i);
			assert(video.longestRepeat < 3, 'Video froze at output ' + i);
			// An intentional socket reset can truncate the last packet in the first segment.
			if (!split || i >= count) assert(Math.abs(video.last - audio.last) < 250, 'Audio drift at output ' + i);
			console.log('Output', i, 'frames', video.count, 'audio blocks', audio.count, 'max video gap (ms)', video.maxGapMs);
		}
		if (count > 2 || (values.srt && count === 2)) {
			const stop = count > 2 ? 1 : 0;
			const sibling = results.outputs[stop + 1][0];
			const before = sibling.count;
			await button('stop', stop).click();
			await until(s => !s.destinations[stop].active);
			await delay(2000);
			assert(sibling.count > before + 30, 'Stopping one upload stalled a sibling');
		}
		await page.locator('[data-toggle-encoder]').click();
		await until(s => !s.encoder?.enabled && s.destinations.every(d => !d.active));
		results.passed = true;
	} catch (error) {
		results.error = error.message.split('\n')[0];
		console.error('Test failed after', results.speech?.length || 0, 'messages. Received frames',
			results.outputs.map(([v]) => v.count).join(','));
		throw error;
	} finally {
		stress?.close();
		// A test receiver can still be blocked waiting for a connection.
		for (const child of processes) child.kill('SIGKILL');
		// An unresponsive renderer can prevent Electron's normal close from
		// completing. Only exit the isolated app we launched for this test.
		if (results.error) {
			fs.writeFileSync(path.join(tmp, 'report.json'), JSON.stringify(results));
			await app.evaluate(({ app }) => app.exit(1)).catch(() => {});
		}
		await app.close();
	}
}

benchmark().catch(error => {
	console.error(error);
	process.exitCode = 1;
}).finally(() => {
	fs.writeFileSync(path.join(tmp, 'report.json'), JSON.stringify(results));
	console.log('Report', path.join(tmp, 'report.json'));
	fs.rmSync(path.join(tmp, 'source.mp4'), { force: true });
	fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 500 });
});
