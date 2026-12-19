'use strict';

// Run explicitly with xvfb-run -a npm run test:cohost-stt:linux-recovery.
// Only interrupt the named utility process of the isolated app launched below.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');
const { linuxLaunchArgs } = require('./helpers/electron-launch');

const root = path.resolve(__dirname, '../..');
const sourceRoot = path.resolve(process.env.SOCIAL_STREAM_SOURCE_DIR || path.join(root, '../social_stream'));
const source = pathToFileURL(sourceRoot + path.sep);

async function interruptWhisper(app, previousPid) {
	const deadline = Date.now() + 10000;
	do {
		const pid = await app.evaluate(({ app }, previous) => {
			const workers = app.getAppMetrics().filter(p => p.type === 'Utility' && p.name === 'SSApp Whisper');
			if (workers.length !== 1 || workers[0].pid === previous) return null;
			process.kill(workers[0].pid, 'SIGKILL');
			return workers[0].pid;
		}, previousPid);
		if (pid) return pid;
		await delay(10);
	} while (Date.now() < deadline);
	throw Error('Missing Whisper utility process');
}

async function run() {
	assert.equal(process.platform, 'linux');
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-whisper-recovery-'));
	let app;
	try {
		app = await _electron.launch({
			executablePath: require('electron'), cwd: root,
			args: ['.', '--multiinstance', '--running-from-source', '--filesource=' + source.href, ...linuxLaunchArgs()],
			env: {
				...process.env, SSAPP_USER_DATA_DIR: profile,
				SSAPP_STT_MODEL_CACHE_DIR: process.env.SSAPP_STT_MODEL_CACHE_DIR || path.join(root, '.codex-tmp/whisper-cache'),
			},
		});
		const main = await app.firstWindow();
		await main.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
		const opened = app.waitForEvent('window', { timeout: 30000 });
		await main.evaluate(url => window.open(url, '_blank'), new URL('cohost.html?nochat&nooverlay', source).href);
		const cohost = await opened;
		await cohost.waitForFunction(() => typeof window.ninjafy?.transcribeAudio === 'function');
		const wav = fs.readFileSync(path.join(__dirname, 'fixtures/cohost-stt.wav'), 'base64');
		await cohost.evaluate(async raw => {
			const bytes = Uint8Array.from(atob(raw), ch => ch.charCodeAt(0));
			const decoded = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(bytes.buffer);
			// Split in the silence between the two phrases to distinguish queued replies.
			const samples = decoded.getChannelData(0);
			window.testTurns = [samples.slice(0, 48000), samples.slice(48000)];
		}, wav);
		const speak = line => cohost.evaluate(async text => (await ninjafy.tts(text, { voice: 'af_heart' })).byteLength, line);
		const diagnostics = () => cohost.evaluate(() => ninjafy.getSttDiagnostics());
		assert(await speak('Welcome back.') > 4844);
		assert.equal((await diagnostics()).workerCreateCount, 0);
		const warm = await cohost.evaluate(() => ninjafy.transcribeAudio(window.testTurns[0]));
		assert.match(warm.text, /cobalt.*lantern/i);

		for (const twice of [false, true]) {
			await cohost.evaluate(() => {
				window.testReplies = [];
				for (const audio of window.testTurns) {
					ninjafy.transcribeAudio(audio).then(
						result => window.testReplies.push(result.text),
						error => window.testReplies.push(error.message)
					);
				}
			});
			const active = await diagnostics();
			assert(active.activeRequestId, 'The first phrase must still be in progress');
			assert.equal(active.queueLength, 1, 'The second phrase must be waiting');
			const pid = await interruptWhisper(app);
			if (twice) await interruptWhisper(app, pid);
			assert(await speak(twice ? 'Second recovery.' : 'First recovery.') > 4844);
			await cohost.waitForFunction(() => window.testReplies.length === 2);
			const replies = await cohost.evaluate(() => window.testReplies);
			assert.match(replies[0], twice ? /SSAPP_STT_WORKER/ : /cobalt.*lantern/i);
			assert.match(replies[1], /microphone.*working/i);
			const state = await diagnostics();
			assert.equal(state.workerCreateCount, twice ? 4 : 2);
			assert.equal(state.completedRequestCount, twice ? 4 : 3);
			assert.equal(state.activeRequestId, null);
			assert.equal(state.queueLength, 0);
		}
		// Quit at capacity. The fourth request must still hit the normal queue limit.
		const helperPid = await app.evaluate(({ app }) =>
			app.getAppMetrics().find(p => p.type === 'Utility' && p.name === 'SSApp Whisper')?.pid
		);
		assert(helperPid);
		const overflow = await cohost.evaluate(async () => {
			for (let i = 0; i < 3; i++) ninjafy.transcribeAudio(window.testTurns[0]).catch(() => {});
			return ninjafy.transcribeAudio(window.testTurns[1]).then(() => '', error => error.message);
		});
		assert.match(overflow, /SSAPP_STT_BUSY/);
		assert.equal((await diagnostics()).queueLength, 2);
		await app.close();
		app = null;
		const workerPath = '/proc/' + helperPid;
		for (let i = 0; i < 40 && fs.existsSync(workerPath); i++) await delay(50);
		assert(!fs.existsSync(workerPath), 'Whisper helper survived app shutdown');
		console.log('Linux speech recovery, retry limit, queue order, capacity and shutdown passed.');
	} finally {
		if (app) await app.close();
		fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
	}
}

run().catch(error => { console.error(error); process.exitCode = 1; });
