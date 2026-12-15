'use strict';

const { createHash } = require('node:crypto');
const fs = require('node:fs/promises');
const { createRequire } = require('node:module');
const path = require('node:path');
const { parentPort, workerData } = require('node:worker_threads');

const modelPath = workerData.appPath;
const MODEL_SHA256 = '0d55b15d4b735d61a21b0105136bc81b8768c4db94753193c19354fa863cd556';
let ttsModelPromise = null;
let ttsModelLoadCount = 0;

async function loadKokoro() {
	const { KokoroTTS } = require('kokoro-js');
	// Use Kokoro's own Transformers and ORT versions. The app also ships a
	// different Transformers build for transcription. Never mix their tensors.
	let session;
	try {
		const kokoro = createRequire(require.resolve('kokoro-js'));
		const { AutoConfig, AutoTokenizer, StyleTextToSpeech2Model } = kokoro('@huggingface/transformers');
		const ort = createRequire(kokoro.resolve('@huggingface/transformers'))('onnxruntime-node');
		const bytes = await fs.readFile(path.join(modelPath, 'onnx', 'model_quantized.onnx'));
		if (createHash('sha256').update(bytes).digest('hex') === MODEL_SHA256) {
			const { optimizeSpeechGraph } = require('./resources/tts-cpu-graph');
			const [config, tokenizer] = await Promise.all([
				AutoConfig.from_pretrained(modelPath),
				AutoTokenizer.from_pretrained(modelPath),
			]);
			session = await ort.InferenceSession.create(optimizeSpeechGraph(bytes, 'kokoro'), {
				executionProviders: ['cpu'],
				graphOptimizationLevel: 'all',
				extra: { session: { 'intra_op.allow_spinning': '0', 'inter_op.allow_spinning': '0' } },
			});
			return new KokoroTTS(new StyleTextToSpeech2Model(config, { model: session }, {}), tokenizer);
		}
	} catch (error) {
		if (session) await session.release().catch(() => {});
		console.warn('[TTS] Falling back to the original Kokoro graph:', error.message);
	}
	return KokoroTTS.from_pretrained(modelPath, { dtype: 'q8' });
}

function getTtsModel() {
	if (!ttsModelPromise) {
		ttsModelLoadCount += 1;
		ttsModelPromise = loadKokoro().catch(error => {
			ttsModelPromise = null;
			throw error;
		});
	}
	return ttsModelPromise;
}

// Function to convert to WAV format
function convertToWav(samples, sampleRate = 44100) {
	const channels = 1, bitDepth = 16;

	// WAV header size
	const headerSize = 44;
	const dataSize = samples.length * 2;
	const wavBuffer = Buffer.alloc(headerSize + dataSize);

	// Write WAV header
	// "RIFF" chunk descriptor
	wavBuffer.write('RIFF', 0);
	wavBuffer.writeUInt32LE(36 + dataSize, 4); // Chunk size
	wavBuffer.write('WAVE', 8);

	// "fmt " sub-chunk
	wavBuffer.write('fmt ', 12);
	wavBuffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
	wavBuffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
	wavBuffer.writeUInt16LE(channels, 22); // NumChannels
	wavBuffer.writeUInt32LE(sampleRate, 24); // SampleRate
	wavBuffer.writeUInt32LE(sampleRate * channels * (bitDepth / 8), 28); // ByteRate
	wavBuffer.writeUInt16LE(channels * (bitDepth / 8), 32); // BlockAlign
	wavBuffer.writeUInt16LE(bitDepth, 34); // BitsPerSample

	// "data" sub-chunk
	wavBuffer.write('data', 36);
	wavBuffer.writeUInt32LE(dataSize, 40); // Subchunk2Size

	const pcm = new Int16Array(wavBuffer.buffer, wavBuffer.byteOffset + headerSize, samples.length);
	for (let i = 0; i < samples.length; i++) {
		pcm[i] = Math.min(1, Math.max(-1, samples[i])) * 32767;
	}

	return wavBuffer;
}

parentPort.on('message', async (message) => {
	const id = message?.id;
	const data = message?.data || message;
	try {
		if (message.inference) {
			const inference = await require('./resources/tts-inference').infer(data);
			parentPort.postMessage({ id, inference }, inference?.samples ? [inference.samples.buffer] : []);
			return;
		}
		const tts = await getTtsModel();
		const settings = data.settings || {};
		const audio = await tts.generate(data.text, {
			voice: settings.voice || settings.voiceName || 'af_aoede',
			speed: settings.speed || settings.rate || 1,
		});
		const wavBuffer = convertToWav(audio.audio, audio.sampling_rate);
		parentPort.postMessage({ id, wavBuffer, modelLoadCount: ttsModelLoadCount }, [wavBuffer.buffer]);
	} catch (error) {
		console.error('[TTS] Worker error:', error);
		parentPort.postMessage({ id, error: error?.message || String(error), modelLoadCount: ttsModelLoadCount });
	}
});
