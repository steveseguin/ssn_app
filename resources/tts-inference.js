'use strict';

const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const { availableParallelism, freemem } = require('node:os');
const { isDeepStrictEqual } = require('node:util');

// Only accept the exact graphs used in the shared speech worker. Kitten 2
// includes its existing float CumSum adjustment. Never accept paths or URLs.
const models = new Map([
	// Kokoro 1939ad2, Q8 and full precision
	['fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478', { size: 92361116, optimize: 'kokoro', kokoro: true }],
	['8fbea51ea711f2af382e88c833d9e288c6dc82ce5e98421ea61c058ce21a34cb', { size: 325532232, kokoro: true }],
	// Kitten 0.8 Nano, Micro and Mini
	['f7b0afcbee92870b32b8e0276d855b954dc25470c9f051b376ac7eee537c76fc', { size: 24369971, optimize: true }],
	['95481626fee1ba70ce683e69c534fc7cb38433c46ce42d3abbeafb4b9f1a4123', { size: 41384970, optimize: true }],
	['0f5bbae4fc4800c98dbc544a87ecfa79510de2fb8222db30d12e5bfe9177df91', { size: 78268016, optimize: true }],
	// Kitten TTS 2 Mini and Pico (one graph per language)
	['96a06a7066bc7f2f7619decc3071287fd139ecf1959cb8fe0a0ae887979b2a36', { size: 82711386, optimize: 'kitten2' }],
	['e8f6aceb5e6d6a883a0622c1f664f04941b8c6faa1a87393632495353bd90213', { size: 7953526, optimize: 'kitten2' }], // en
	['a5fb3bdee18ca3a43edfe8d41d0fc4ff5f87e66b0be31569ea5250d046e9326e', { size: 7953526, optimize: 'kitten2' }], // de
	['743dbb9badf768789742718928caa359279525fd9fa78166b385e25a99f02fb8', { size: 7953526, optimize: 'kitten2' }], // it
	['9a13c8ff7e53825b56c3ad48c0f40f4586db0b4471852c664419aedc3c28c421', { size: 7953526, optimize: 'kitten2' }], // es
	['b3e87d97330cd5d6e785349dd2534c91a7b5317cd9e856e8572a334a422f5962', { size: 7953526, optimize: 'kitten2' }], // pt
	['9fd6e76de4423df29f6f6585f95ede212dc1b5a16b7a486072041bfb6c495fc3', { size: 7953526, optimize: 'kitten2' }], // fr
	['4780c2f50d3f58a316ab97538be9fe0a0aef71f3e5f7ac41daa009781a01a2b8', { size: 7953526, optimize: 'kitten2' }], // ru
	['939c7307bba4f1df5972697330ee9e4d48842fa1c1a4bbdc4e0bb3f41eb9dc89', { size: 7953526, optimize: 'kitten2' }], // hi
	// Paradee 8M b569f5e and Kale Nano 5421c97
	['f68ed87562d040693dd0dd34e99c11b35ca24294e2149b840503bd1f25a2199f', { size: 8462503, engine: 'paradee', optimize: 'paradee', maxThreads: 4 }],
	['4d5269974de4fba7a66f947608a9a5381b4e39c1a8a6073df6001ab7e7f76288', { size: 14767138, engine: 'kale', maxThreads: 4 }],
	// Kale Tiny ceb6082 with Ettin sentence context.
	['8f255ef6f2b22c130cce15bdf92c5d420a821b2e5e39dbdef34064d52d6dc495', { size: 79902853, engine: 'kaletiny' }],
	// Nano Edge 4a13cf6 and SSN's float32 decoder, including external weights.
	['b408844964560e019a60614736f526425cba70aeead6ebbf8c5eef62498c965f', { size: 17856979, engine: 'nanoedge', maxThreads: 6 }],
	// MiaoMint/MeloTTS-ONNX 7a50512b. Bounds match each graph's embedding tables.
	['ec2ace54bb2343ea78a4db94f5dab01a8ad1c110b696ed8cdb50a41f67e7d657', { size: 170609358, engine: 'melo', vocab: 219, tones: 16, sid: 0 }], // ja
	['137350733443bd77e05934c043c2753856dbb0c9649f1a6681f91a225e8d849b', { size: 170609357, engine: 'melo', vocab: 219, tones: 16, sid: 0 }], // ko
	['13a8a5a771fd58e5de0fa1e04295937664a1a4d2ef9456035cbb3c97b17070d6', { size: 170518732, engine: 'melo', vocab: 112, tones: 11, sid: 1 }], // zh
	// rhasspy/piper-voices 5e5cbfd8, the on-demand voices in SSNPiperVoices.
	['ba17e4a57f2f4a9da5947bc0066c461d2684a36d4085faf63c434ae8ce8ff795', { size: 76768179, engine: 'piper' }], // af_ZA-google-medium
	['5d0ae8af36a00ac6813517b2af47bc4cda42e88ece04f6076ae3b0f5479c57c8', { size: 63511038, engine: 'piper' }], // sq_AL-edon-medium
	['29afdb42cad95c8785384fb5bdc666f5c5915da9a7a80ec5a314835893745dec', { size: 63221984, engine: 'piper' }], // eu_ES-maider-medium
	['825dd8c2315957e0287a14b9744eca1852a688bc369ae33cf8d005b28d9e4ab1', { size: 76782515, engine: 'piper' }], // bn_BD-google-medium
	['2305bc55def71c799fbfc866d15415f57a3465097b7bf9be41a14a26574ad6f3', { size: 63221984, engine: 'piper' }], // bg_BG-dimitar-medium
	['d210b23fe4752d116136c34c47fe4777ddb78d79dd5076a50a483034d5df0e1d', { size: 63221984, engine: 'piper' }], // ca_ES-upc_ona-medium
	['e4a55ec42364c5a2d060bf51ef7525b141b24cd56426f61a3702b44f68f5f21f', { size: 76757937, engine: 'piper' }], // et_EE-news-medium
	['3ca9fb3092215ee92edfc019b43feb0115ff4dfe638eb34474833ab1de840952', { size: 62950044, engine: 'piper' }], // el_GR-rapunzelina-medium
	['3286099de6e8850145f4a0fc8e4b294b7f3120af77e756e4fa71b4329bbb04d7', { size: 76821427, engine: 'piper' }], // gu_IN-google-medium
	['134086669d0c0565672a4d9db812d8a8578d8dfc8f675a3f730456cf535bd1f2', { size: 63221984, engine: 'piper' }], // hu_HU-anna-medium
	['f64afb21c0545537f03606f86ea9870235184da53947b4f7c3d4286fb5a9a7b3', { size: 76841907, engine: 'piper' }], // kn_IN-google-medium
	['9d855a47c22e2b94795be9e0eb9e8c4c02ce251dc89461dede94de20ff08bd8e', { size: 63511038, engine: 'piper' }], // lv_LV-aivars-medium
	['c6a6e32a2e0791e0651a2df6758c46d06f1edf7c7041a0c2671657836343ccf0', { size: 76768179, engine: 'piper' }], // mr_IN-google-medium
	['e8c2f4c8381bec787bec81cedf6d0b32ddeb5eaeb136cc1c554014614eefe443', { size: 63221984, engine: 'piper' }], // fa_IR-amir-medium
	['d322ded1f1daffeab41bbacd43d6f62ac83a4a5d4d63a297aa39f345f506b358', { size: 63221984, engine: 'piper' }], // pl_PL-gosia-medium
	['dc957b3851683c0f036490bf4cd5e951faa7bc6cf207a539dd9f54427abdd530', { size: 76772275, engine: 'piper' }], // si_LK-google-medium
	['5e157712483b66d99289e663ca5728bceb4b4e48d84d837c58796b2f9690de16', { size: 63221984, engine: 'piper' }], // sk_SK-lili-medium
	['9222ed93ef425524ad4be0b083369af8ea8db18455576a6016b154192f4ed38c', { size: 63200492, engine: 'piper' }], // sl_SI-artur-medium
	['1a2c7e0e2aa79dc5992dd4c09a49e780d6604faa71b9e2219d0ea863c760f523', { size: 76831667, engine: 'piper' }], // ta_IN-google-medium
	['414aa5960d91ceb6e45bbdf8c27fdc71af09f205130d7be4e99470f3c2cfa57d', { size: 63516050, engine: 'piper' }], // te_IN-padmavathi-medium
	['12a880820fa1088643a46c8d483624ca7df7bdca945c3496f5f9fa4386c75317', { size: 63221984, engine: 'piper' }], // uk_UA-lada-medium
	['dd90575d8729222b1a90b3fc7137118588f7e3c89c41e4b88dfc8e4194313522', { size: 64832023, engine: 'piper' }], // ur_PK-fasih-medium
	['17f58be9ccfdb33330a7cee6ebb4729458779f62fe030f8d1147f6135ba65e27', { size: 63221984, engine: 'piper' }], // uz_UZ-cv30fd02-medium
	['411b513cd35975b4248cbaa8e3e5a9d9a3b8db6b77680b821e37b75d984be329', { size: 77061326, engine: 'piper' }], // cy_GB-bu_tts-medium
]);

// Only the pinned Kokoro graphs opt in. Other engines can generate fresh
// noise per run. Compare the complete parsed feeds, including voice style.
function canShareInference(first, next) {
	return !!first.ids && first.model === next.model && models.get(first.model)?.kokoro === true &&
		isDeepStrictEqual(first, next);
}

function finiteVector(values, length, limit) {
	return Array.isArray(values) && values.length === length &&
		values.every(x => Number.isFinite(x) && Math.abs(x) <= limit);
}

function parseRequest(data) {
	if (!models.has(data?.model)) return null;
	const { model, bytes, offset, ids, style, speed } = data;
	if (bytes !== undefined) {
		if (!(bytes instanceof ArrayBuffer) || !bytes.byteLength || bytes.byteLength > 2 * 1024 * 1024 ||
			!Number.isSafeInteger(offset) || offset < 0 || offset + bytes.byteLength > models.get(model).size) return null;
		return { model, bytes, offset };
	}
	if (ids === undefined) {
		if (models.get(model).kokoro) {
			const loadId = Number.isSafeInteger(data.loadId) && data.loadId > 0 ? data.loadId : undefined;
			if (loadId || data.stalled === true) return { model, loadId, stalled: data.stalled === true };
		}
		return { model };
	}
	const descriptor = models.get(model);
	const { engine } = descriptor;
	if (engine === 'melo') {
		const { tones, speaker } = data;
		if (!Array.isArray(ids) || ids.length < 3 || ids.length > 320 ||
			!ids.every(id => Number.isInteger(id) && id >= 0 && id < descriptor.vocab) ||
			!Array.isArray(tones) || tones.length !== ids.length ||
			!tones.every(tone => Number.isInteger(tone) && tone >= 0 && tone < descriptor.tones) ||
			speaker !== descriptor.sid) return null;
		return { model, ids, tones, speaker };
	}
	if (engine === 'piper') {
		const { scales } = data;
		// Match the browser decoder's length limit, including slow voices.
		if (!finiteVector(scales, 3, 4) || scales[0] < 0 || scales[0] > 1 || scales[2] < 0 || scales[2] > 1 ||
			scales[1] < 0.1 || !Array.isArray(ids) || ids.length < 3 || ids.length * Math.max(1, scales[1]) > 600 ||
			!ids.every(id => Number.isInteger(id) && id >= 0 && id < 256)) return null;
		return { model, ids, scales };
	}
	const vocabSize = engine ? 178 : 65536;
	if (!Array.isArray(ids) || ids.length < 2 || ids.length > 512 ||
		!ids.every(id => Number.isInteger(id) && id >= 0 && id < vocabSize) ||
		!Number.isFinite(speed) || speed < 0.5 || speed > 3) return null;
	if (engine && speed !== 1) return null;
	if (engine === 'paradee') {
		const { speaker } = data;
		if (!Number.isInteger(speaker) || speaker < 0 || speaker >= 8) return null;
		return { model, ids, speaker, speed };
	}
	if (!finiteVector(style, 256, 100)) return null;
	if (engine === 'kale') {
		if (!finiteVector(data.extra, 84, 1000)) return null;
		return { model, ids, style, speed, extra: data.extra };
	}
	if (engine === 'kaletiny') {
		const { extra, ettinIds, wordWeights, wordIndices } = data;
		// Ettin includes the previous sentence. Each row averages the subword
		// tokens for one word, and each phoneme selects one of those rows.
		if (!finiteVector(extra, 20, 1000) ||
			!Array.isArray(ettinIds) || ettinIds.length < 2 || ettinIds.length > 512 ||
			// The 50,368-entry remap table also covers added start/end tokens.
			!ettinIds.every(id => Number.isInteger(id) && id >= 0 && id < 50368) ||
			!(wordWeights instanceof Float32Array)) return null;
		const words = wordWeights.length / ettinIds.length;
		if (!Number.isInteger(words) || words < 1 || words > 256 ||
			!wordWeights.every(x => x >= 0 && x <= 1) ||
			!Array.isArray(wordIndices) || wordIndices.length !== ids.length ||
			!wordIndices.every(i => Number.isInteger(i) && i >= 0 && i < words)) return null;
		return { model, ids, style, speed, extra, ettinIds, wordWeights, wordIndices };
	}
	return { model, ids, style, speed };
}

// Docks share the desktop queue. Their model transfers can interleave even
// though the queue runs just one chunk or inference at a time.
const sessions = new Map();
const uploads = new Map();
// A dock reading a large Kokoro graph can renew its turn before the first
// upload chunk. A cancelled reader stops renewing, so another can take over.
const pendingLoads = new Map();
let nextLoadId = 0;
const LOAD_GRACE_MS = 1000;
// Assembling and caching the full 325 MB file can pause the reader's timers.
// Keep the shorter timeout for unconfirmed readers and partial uploads.
const ACTIVE_READ_GRACE_MS = 3000;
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

// Treat all three Nano Edge stages as one cached voice. Keep intermediate
// features and sample-rate noise in this worker, off the renderer IPC path.
async function loadNanoEdge(ort, bytes, options) {
	const stages = [];
	const release = () => Promise.all(stages.map(stage => stage.release()));
	async function stage(name, start, data, end) {
		const session = await ort.InferenceSession.create(bytes.subarray(start, data), {
			...options,
			// The two small text stages don't benefit enough to keep separate thread pools.
			intraOpNumThreads: name === 'decoder' ? options.intraOpNumThreads : 1,
			externalData: [{ path: name + '.onnx.data', data: bytes.subarray(data, end) }],
		});
		stages.push(session);
		return session;
	}
	try {
		// Fixed offsets in the checksummed graph/data pairs from compact-engines.js.
		await stage('text_encoder', 0, 406025, 6209033);
		await stage('text_frames', 6209033, 6318758, 6592422);
		await stage('decoder', 6592422, 7316411, bytes.length);
	} catch (error) {
		await release().catch(() => {});
		throw error;
	}
	const [encoder, frames, decoder] = stages;
	async function run({ input_ids: ids, style, speed }) {
		const temps = {};
		try {
			// Match the worker's space tag (1) and unknown tag (0).
			temps.tags = new ort.Tensor('int64', ids.data.map(id => id === 16n ? 1n : 0n), ids.dims);
			const encoded = await encoder.run({ ids, tags: temps.tags, style, speed });
			Object.assign(temps, encoded);
			const count = encoded.dur.data.reduce((sum, n) => sum + Number(n), 0);
			if (count < 1 || count > 2400) throw new Error('Invalid Nano Edge frame count.');
			temps.frames = new ort.Tensor('float32', new Float32Array(count), [count]);
			const features = await frames.run({ ...encoded, style, frames: temps.frames });
			Object.assign(temps, features);
			// Same white breath noise and slow pitch jitter as noiseInputs() in SSN.
			const length = features.f0.data.length * 300;
			const noise = new Float32Array(length), jitter = new Float32Array(length);
			let slow = 0;
			for (let i = 0; i < length; i += 2) {
				const radius = Math.sqrt(-2 * Math.log(1 - Math.random()));
				const angle = 2 * Math.PI * Math.random();
				noise[i] = radius * Math.cos(angle);
				noise[i + 1] = radius * Math.sin(angle);
				slow += 0.00652 * (Math.random() + Math.random() - 1 - slow);
				jitter[i] = jitter[i + 1] = slow * 2;
			}
			temps.noise = new ort.Tensor('float32', noise, [1, length]);
			temps.jitter = new ort.Tensor('float32', jitter, [1, length]);
			return await decoder.run({ ...features, style, noise: temps.noise, jitter: temps.jitter });
		} finally {
			for (const tensor of Object.values(temps)) tensor.dispose();
		}
	}
	return { run, release, outputNames: decoder.outputNames };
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
	const modelThreads = Math.min(threads, descriptor.maxThreads || threads);
	const options = {
		executionProviders: ['cpu'],
		graphOptimizationLevel: 'all',
		enableMemPattern: descriptor.engine !== 'piper',
		intraOpNumThreads: modelThreads,
		interOpNumThreads: 1,
		extra: { session: { 'intra_op.allow_spinning': '0', 'inter_op.allow_spinning': '0' } },
	};
	let session;
	if (descriptor.engine === 'nanoedge') {
		session = await loadNanoEdge(ort, bytes, options);
	} else if (descriptor.optimize) {
		try {
			const graph = require('./tts-cpu-graph').optimizeSpeechGraph(bytes, descriptor.optimize);
			session = await ort.InferenceSession.create(graph, options);
		} catch (error) {
			if (descriptor.optimize !== 'kitten2' && descriptor.optimize !== 'paradee') throw error;
			// Older runtimes can still run the original verified model.
			session = await ort.InferenceSession.create(bytes, options);
		}
	} else {
		session = await ort.InferenceSession.create(bytes, options);
	}
	return { session, ort, threads: modelThreads };
}

function loadStatus({ model, loadId, stalled }, offset) {
	const now = performance.now();
	const current = pendingLoads.get(model);
	if (loadId && current?.id === loadId) {
		current.until = stalled ? now : now + ACTIVE_READ_GRACE_MS;
		current.reading = !stalled;
		return { offset, pending: false, loadId };
	}
	if (current && now < current.until) {
		return current.reading ? { offset, pending: true, reading: true } : { offset, pending: true };
	}
	// Readers whose own transfer failed may follow a peer, never claim its turn.
	if (stalled) return null;
	const id = models.get(model).kokoro ? ++nextLoadId : undefined;
	pendingLoads.set(model, { id, until: now + LOAD_GRACE_MS });
	return id ? { offset, pending: false, loadId: id } : { offset, pending: false };
}

async function infer(request) {
	const { model, offset, bytes, ids, style, speed, speaker, extra, scales, tones } = request;
	let entry = sessions.get(model);
	if (!entry) {
		let upload = uploads.get(model);
		if (!bytes) return loadStatus(request, upload?.offset || 0);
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
			pendingLoads.set(model, { until: performance.now() + LOAD_GRACE_MS });
			upload.timer = setTimeout(() => uploads.delete(model), 30000).unref();
			return { offset: upload.offset };
		}
		uploads.delete(model);
		pendingLoads.delete(model);
		entry = await load(model, upload.data);
	}
	clearTimeout(entry.timer);
	sessions.delete(model);
	sessions.set(model, entry);
	const { session, ort, threads } = entry;
	const feeds = {};
	let output;
	try {
		if (!ids) return { ready: true, threads };
		const tokens = new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]);
		if (tones) {
			// Match the browser's full-precision MeloTTS synthesis settings.
			feeds.x = tokens;
			feeds.x_lengths = new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]);
			feeds.tones = new ort.Tensor('int64', BigInt64Array.from(tones, BigInt), [1, ids.length]);
			feeds.sid = new ort.Tensor('int64', BigInt64Array.of(BigInt(speaker)), [1]);
			feeds.noise_scale = new ort.Tensor('float32', [0.6], [1]);
			feeds.length_scale = new ort.Tensor('float32', [1], [1]);
			feeds.noise_scale_w = new ort.Tensor('float32', [0.8], [1]);
		} else if (scales) {
			feeds.input = tokens;
			feeds.input_lengths = new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]);
			feeds.scales = new ort.Tensor('float32', scales, [3]);
			// The on-demand multi-speaker packs select speaker zero in the browser.
			if (session.inputNames.includes('sid')) feeds.sid = new ort.Tensor('int64', BigInt64Array.of(0n), [1]);
		} else {
			feeds.input_ids = tokens;
			if (speaker !== undefined) feeds.voice = new ort.Tensor('int64', BigInt64Array.of(BigInt(speaker)), [1]);
			else feeds.style = new ort.Tensor('float32', style, [1, 256]);
			feeds.speed = new ort.Tensor('float32', [speed], [1]);
		}
		if (extra) {
			const { ettinIds, wordWeights, wordIndices } = request;
			if (ettinIds) {
				const length = ettinIds.length;
				feeds.ettin_ids = new ort.Tensor('int64', BigInt64Array.from(ettinIds, BigInt), [1, length]);
				// The tokenizer emits one unpadded sentence at a time.
				feeds.ettin_mask = new ort.Tensor('int64', new BigInt64Array(length).fill(1n), [1, length]);
				feeds.wavg = new ort.Tensor('float32', wordWeights, [1, wordWeights.length / length, length]);
				feeds.widx = new ort.Tensor('int64', BigInt64Array.from(wordIndices, BigInt), [1, ids.length]);
			} else {
				feeds.voice_prosody = new ort.Tensor('float32', extra.slice(0, 32), [1, 32]);
				feeds.voice_prosody_col = new ort.Tensor('float32', extra.slice(32, 64), [1, 32, 1]);
			}
			// Both Kale voice files end with the same 20 sound and pitch values.
			feeds.voice_sound = new ort.Tensor('float32', extra.slice(-20, -4), [1, 16]);
			['pitch_floor', 'clamp_tail', 'clamp_thr', 'unvoice_hz'].forEach((name, i) => {
				feeds['voice_' + name] = new ort.Tensor('float32', [extra[extra.length - 4 + i]], [1, 1]);
			});
		}
		output = await session.run(feeds);
		const samples = output[session.outputNames[0]].data;
		if (!samples.length) throw new Error('Invalid CPU speech samples.');
		for (let i = 0; i < samples.length; i++) {
			if (!Number.isFinite(samples[i])) throw new Error('Invalid CPU speech samples.');
		}
		return { samples: samples.slice(), threads };
	} finally {
		for (const tensor of Object.values(feeds)) tensor.dispose();
		if (output) for (const tensor of Object.values(output)) tensor.dispose();
		entry.timer = setTimeout(() => release(model), 120000).unref();
	}
}

module.exports = { parseRequest, infer, canShareInference };
