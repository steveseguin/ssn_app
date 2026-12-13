'use strict';

const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const { availableParallelism, freemem } = require('node:os');

// Only accept the exact graphs used in the shared speech worker. Kitten 2
// includes its existing float CumSum adjustment. Never accept paths or URLs.
const models = new Map([
	// Kokoro 1939ad2, Q8 and full precision
	['fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478', { size: 92361116, optimize: true }],
	['8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb', { size: 325532232 }],
	// Kitten 0.8 Nano, Micro and Mini
	['f7b0afcbee92870b32b8e0276d855b954dc25470c9f051b376ac7eee537c76fc', { size: 24369971, optimize: true }],
	['95481626fee1ba70ce683e69c534fc7cb38433c46ce42d3abbeafb4b9f1a4123', { size: 41384970, optimize: true }],
	['0f5bbae4fc4800c98dbc544a87ecfa79510de2fb8222db30d12e5bfe9177df91', { size: 78268016, optimize: true }],
	// Kitten TTS 2 Mini and Pico (one graph per language)
	['96a06a7066bc7f2f7619decc3071287fd139ecf1959cb8fe0a0ae887979b2a36', { size: 82711386 }],
	['e8f6aceb5e6d6a883a0622c1f664f04941b8c6faa1a87393632495353bd90213', { size: 7953526 }], // en
	['a5fb3bdee18ca3a43edfe8d41d0fc4ff5f87e66b0be31569ea5250d046e9326e', { size: 7953526 }], // de
	['743dbb9badf768789742718928caa359279525fd9fa78166b385e25a99f02fb8', { size: 7953526 }], // it
	['9a13c8ff7e53825b56c3ad48c0f40f4586db0b4471852c664419aedc3c28c421', { size: 7953526 }], // es
	['b3e87d97330cd5d6e785349dd2534c91a7b5317cd9e856e8572a334a422f5962', { size: 7953526 }], // pt
	['9fd6e76de4423df29f6f6585f95ede212dc1b5a16b7a486072041bfb6c495fc3', { size: 7953526 }], // fr
	['4780c2f50d3f58a316ab97538be9fe0a0aef71f3e5f7ac41daa009781a01a2b8', { size: 7953526 }], // ru
	['939c7307bba4f1df5972697330ee9e4d48842fa1c1a4bbdc4e0bb3f41eb9dc89', { size: 7953526 }], // hi
]);

function parseRequest(data) {
	if (!models.has(data?.model)) return null;
	const { model, bytes, offset, ids, style, speed } = data;
	if (bytes !== undefined) {
		if (!(bytes instanceof ArrayBuffer) || !bytes.byteLength || bytes.byteLength > 2 * 1024 * 1024 ||
			!Number.isSafeInteger(offset) || offset < 0 || offset + bytes.byteLength > models.get(model).size) return null;
		return { model, bytes, offset };
	}
	if (ids === undefined) return { model };
	if (!Array.isArray(ids) || ids.length < 2 || ids.length > 512 ||
		!ids.every(id => Number.isInteger(id) && id >= 0 && id < 65536) ||
		!Array.isArray(style) || style.length !== 256 || !style.every(x => Number.isFinite(x) && Math.abs(x) <= 100) ||
		!Number.isFinite(speed) || speed < 0.5 || speed > 3) return null;
	return { model, ids, style, speed };
}

// Docks share the desktop queue. Their model transfers can interleave even
// though the queue runs just one chunk or inference at a time.
const sessions = new Map();
const uploads = new Map();
// One deadline per pinned model. A second dock can take over if the first
// one closes or cancels while reading its local cache or transferring bytes.
const pendingUntil = new Map();
const LOAD_GRACE_MS = 1000;
const MAX_MODELS = 2;
const threads = Math.max(1, Math.min(8, Math.floor(availableParallelism() / 2)));

// Allow two active voices to stay warm on machines with headroom. This is a
// budget for model bytes. ORT also needs working memory during synthesis.
function modelBudget() {
	const free = freemem() / (1024 ** 3);
	return (free >= 4 ? 400 : free >= 2 ? 192 : 128) * 1024 ** 2;
}

async function release(model) {
	const entry = sessions.get(model);
	clearTimeout(entry.timer);
	sessions.delete(model);
	await entry.session.release().catch(() => {});
}

async function load(model, bytes) {
	if (createHash('sha256').update(bytes).digest('hex') !== model) throw new Error('Speech model checksum mismatch.');
	const descriptor = models.get(model);
	const budget = modelBudget();
	let total = descriptor.size;
	for (const key of sessions.keys()) total += models.get(key).size;
	for (const key of sessions.keys()) {
		if (sessions.size < MAX_MODELS && total <= budget) break;
		total -= models.get(key).size;
		await release(key);
	}
	const kokoro = createRequire(require.resolve('kokoro-js'));
	const ort = createRequire(kokoro.resolve('@huggingface/transformers'))('onnxruntime-node');
	const graph = descriptor.optimize ? require('./tts-cpu-graph').optimizeSpeechGraph(bytes) : bytes;
	const session = await ort.InferenceSession.create(graph, {
		executionProviders: ['cpu'],
		graphOptimizationLevel: 'all',
		intraOpNumThreads: threads,
		interOpNumThreads: 1,
		extra: { session: { 'intra_op.allow_spinning': '0', 'inter_op.allow_spinning': '0' } },
	});
	return { session, ort };
}

async function infer({ model, offset, bytes, ids, style, speed }) {
	let entry = sessions.get(model);
	if (!entry) {
		let upload = uploads.get(model);
		if (!bytes) {
			const now = performance.now();
			const pending = now < (pendingUntil.get(model) || 0);
			if (!pending) pendingUntil.set(model, now + LOAD_GRACE_MS);
			return { offset: upload?.offset || 0, pending };
		}
		if (!upload) {
			if (offset !== 0 || uploads.size >= MAX_MODELS) return null;
			const size = models.get(model).size;
			let total = size;
			for (const pending of uploads.values()) total += pending.data.byteLength;
			if (uploads.size && total > modelBudget()) return null;
			upload = { offset: 0, data: new Uint8Array(size) };
			uploads.set(model, upload);
		}
		if (offset !== upload.offset) return { offset: upload.offset, pending: true };
		upload.data.set(new Uint8Array(bytes), offset);
		upload.offset += bytes.byteLength;
		clearTimeout(upload.timer);
		if (upload.offset < upload.data.length) {
			pendingUntil.set(model, performance.now() + LOAD_GRACE_MS);
			upload.timer = setTimeout(() => uploads.delete(model), 30000).unref();
			return { offset: upload.offset };
		}
		uploads.delete(model);
		pendingUntil.delete(model);
		entry = await load(model, upload.data);
	}
	clearTimeout(entry.timer);
	sessions.delete(model);
	sessions.set(model, entry);
	const { session, ort } = entry;
	const feeds = {};
	let output;
	try {
		if (!ids) return { ready: true, threads };
		feeds.input_ids = new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]);
		feeds.style = new ort.Tensor('float32', style, [1, 256]);
		feeds.speed = new ort.Tensor('float32', [speed], [1]);
		output = await session.run(feeds);
		const samples = output[session.outputNames[0]].data.slice();
		if (!samples.length || !samples.every(Number.isFinite)) throw new Error('Invalid CPU speech samples.');
		return { samples, threads };
	} finally {
		for (const tensor of Object.values(feeds)) tensor.dispose();
		if (output) for (const tensor of Object.values(output)) tensor.dispose();
		entry.timer = setTimeout(() => release(model), 120000).unref();
	}
}

module.exports = { parseRequest, infer };
