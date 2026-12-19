'use strict';

const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');
const { createRequire } = require('node:module');

const main = path.resolve(__dirname, '../../main.js');
const source = fs.readFileSync(main, 'utf8');
const start = source.indexOf('const TTS_WORKER_PATH =');
const end = source.indexOf('function getTtsDiagnosticsSnapshot()', start);
assert(start >= 0 && end > start);
const appRequire = createRequire(main);
const { infer, parseRequest } = appRequire('./resources/tts-inference');

const compact = 'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478';
const full = '8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb';
const kitten = 'f7b0afcbee92870b32b8e0276d855b954dc25470c9f051b376ac7eee537c76fc';

test('a slow Kokoro reader keeps its turn until it stalls, cancels or closes', async t => {
	let now = 0;
	t.mock.method(performance, 'now', () => now);
	const probe = (model, options) => infer(parseRequest({ model, ...options }));
	const first = await probe(full);
	assert(first.loadId);
	for (now = 400; now <= 16000; now += 400) {
		await probe(full, { loadId: first.loadId });
		assert.deepEqual(await probe(full), { offset: 0, pending: true, reading: true });
	}
	// Assembling the 325 MB graph can delay progress updates by more than a second.
	now += 1500;
	assert.equal((await probe(full)).pending, true);
	// A stalled reader can watch for a replacement without delaying it.
	await probe(full, { loadId: first.loadId, stalled: true });
	const next = await probe(full);
	assert(next.loadId && next.loadId !== first.loadId);
	assert.equal((await probe(full, { loadId: first.loadId })).pending, true);
	assert.equal((await probe(compact)).pending, false);
	assert.deepEqual(await probe(kitten), { offset: 0, pending: false });
	now += 1001;
	assert.equal(await probe(full, { stalled: true }), null, 'failed reads cannot block the next dock');
	assert.equal((await probe(full)).pending, false);
});

function request(model = compact, overrides = {}) {
	const data = parseRequest({ model, ids: [0, 21, 25, 0], style: Array(256).fill(0.5), speed: 1, ...overrides });
	assert(data);
	return data;
}

// Run the desktop queue with a deferred worker so all callers arrive during
// the first synthesis. Each worker call returns a different sample for tracking.
function queue(replies = [], isBaseM1 = false) {
	const sent = [];
	class Worker extends EventEmitter {
		postMessage({ id, data }) {
			sent.push(data);
			const response = replies.shift() || { inference: { samples: Float32Array.of(sent.length), threads: 4 } };
			setImmediate(() => {
				if (response === 'exit') return this.emit('exit', 1);
				if (response === 'crash') return this.emit('error', new Error('worker failure'));
				this.emit('message', { id, ...response });
			});
		}
		terminate() {
			setImmediate(() => this.emit('exit', 1));
		}
	}
	const context = vm.createContext({
		__dirname: path.dirname(main), path, require: appRequire, setImmediate, Worker, Float32Array,
		app: { isPackaged: false }, log() {}, isBaseM1,
	});
	vm.runInContext(source.slice(start, end), context);
	return {
		sent,
		enqueue: data => context.enqueueTtsRequest(data, true),
		speak: data => context.enqueueTtsRequest(data),
		prepare: data => context.enqueueTtsRequest(data, false, 1),
		completed: () => vm.runInContext('ttsCompletedRequestCount', context),
	};
}

test('an interrupted M1 line keeps its place and can still serve two docks', async () => {
	const first = { text: 'First' };
	const next = { text: 'Next' };
	const a = Buffer.alloc(50, 1);
	const b = Buffer.alloc(50, 2);
	for (const failure of ['exit', 'crash']) {
		const q = queue([failure, { wavBuffer: a }, { wavBuffer: b }], true);
		const replies = await Promise.all([q.speak(first), q.speak({ ...first }), q.speak(next)]);
		assert.deepEqual(q.sent, [first, first, next]);
		assert.deepEqual(replies, [a, a, b]);
		assert.equal(q.completed(), 3);
	}
});

test('M1 recovery stops after one retry and lets the next line play', async () => {
	const first = { text: 'First' };
	const next = { text: 'Next' };
	const wavBuffer = Buffer.alloc(50);
	const q = queue(['exit', 'crash', { wavBuffer }], true);
	const [, following] = await Promise.all([
		assert.rejects(q.speak(first), /\[SSAPP_TTS_INTERRUPTED\] worker failure/),
		q.speak(next),
	]);
	assert.equal(following, wavBuffer);
	assert.deepEqual(q.sent, [first, first, next]);
	assert.equal(q.completed(), 1);
});

test('no worker retry for other machines, preparation, inference uploads or synthesis errors', async () => {
	const line = { text: 'Hello' };
	const upload = { model: compact, offset: 0, bytes: new ArrayBuffer(10) };
	for (const [m1, method, input] of [[false, 'speak', line], [true, 'prepare', line], [true, 'enqueue', upload]]) {
		const q = queue(['exit'], m1);
		await assert.rejects(q[method](input), /exited with code 1/);
		assert.deepEqual(q.sent, [input]);
	}
	const q = queue([{ error: 'synthesis failed' }], true);
	await assert.rejects(q.speak(line), /synthesis failed/);
	assert.deepEqual(q.sent, [line]);
});

for (const model of [compact, full]) {
	test('concurrent Kokoro requests share only the current result for ' + model.slice(0, 8), async () => {
		const q = queue();
		const results = await Promise.all([q.enqueue(request(model)), q.enqueue(request(model)), q.enqueue(request(model))]);
		assert.deepEqual(results.map(r => r.samples[0]), [1, 1, 1]);
		assert.equal(q.sent.length, 1);
		assert.equal(q.completed(), 3);
		assert.equal((await q.enqueue(request(model))).samples[0], 2);
	});
}

test('preserve FIFO across different tokens, styles, speeds, models and non-Kokoro requests', async () => {
	const q = queue();
	const style = request().style;
	style[255] = 0.25;
	const requests = [
		request(), request(compact, { ids: [0, 21, 26, 0] }), request(),
		request(compact, { style }), request(), request(compact, { speed: 1.1 }), request(),
		request(full), request(kitten), request(kitten),
	];
	const replies = await Promise.all(requests.map(q.enqueue));
	assert.deepEqual(replies.map(r => r.samples[0]), requests.map((_, i) => i + 1));
	assert.deepEqual(q.sent, requests);
});

test('bundled WAVs and native samples stay separate, including across an intervening request', async () => {
	const first = Buffer.alloc(50, 1);
	const last = Buffer.alloc(50, 2);
	const q = queue([{ wavBuffer: first }, { inference: { samples: Float32Array.of(3) } }, { wavBuffer: last }]);
	const line = { text: 'Hello', settings: { voice: 'af_heart', speed: 1.2 } };
	const replies = await Promise.all([
		q.speak(line), q.speak({ text: 'Hello', settings: { voiceName: 'af_heart', rate: 1.2 } }),
		q.enqueue(request()), q.enqueue(request()), q.speak(line),
	]);
	assert.equal(q.sent.length, 3);
	assert.equal(q.completed(), 5);
	assert.deepEqual(replies.map(r => r.samples?.[0] ?? r[0]), [1, 1, 3, 3, 2]);
});

test('model probes, upload offsets and failures cannot satisfy another request', async () => {
	const q = queue([
		{ inference: { offset: 0 } }, { inference: { pending: true, offset: 0 } },
		{ inference: { offset: 10 } }, { inference: { ready: true } },
		{ error: 'synthesis failed' },
	]);
	const responses = await Promise.allSettled([
		q.enqueue({ model: compact }), q.enqueue({ model: compact }),
		q.enqueue({ model: compact, offset: 0, bytes: new ArrayBuffer(10) }),
		q.enqueue(request()), q.enqueue(request()), q.enqueue(request()),
	]);
	assert.equal(q.sent.length, 6);
	assert.equal(responses[1].value.pending, true);
	assert.equal(responses[2].value.offset, 10);
	assert.equal(responses[3].value.ready, true);
	assert.match(responses[4].reason.message, /synthesis failed/);
	assert.equal(responses[5].value.samples[0], 6);
});
