'use strict';

const isAppleM1 = process.platform === 'darwin' && process.arch === 'arm64' &&
	require('node:os').cpus()[0]?.model === 'Apple M1';

// On M1 and Linux x64, changing the matrix width can change how the CPU
// rounds Mel sums. Keep the reference width and skip only the silent FFTs.
async function projectFullWidth(processor, audio, frames) {
	const extract = processor.feature_extractor;
	const { n_fft, hop_length, nb_max_frames: width, feature_size: bands, mel_filters } = extract.config;
	const { spectrogram } = await import('@huggingface/transformers');
	if (typeof spectrogram !== 'function' || extract.window?.length !== n_fft || mel_filters?.length !== bands) {
		return processor(audio);
	}
	const waveform = new Float32Array(frames * hop_length);
	waveform.set(audio);
	const features = await spectrogram(waveform, extract.window, n_fft, hop_length, {
		power: 2, mel_filters, max_num_frames: width, do_pad: true,
	});
	if (features.dims.length !== 2 || features.dims[0] !== bands || features.dims[1] !== width) {
		features.dispose();
		return processor(audio);
	}

	// Apply Whisper's log and normalization to every band with the original
	// Float32 rounding between stages. The last computed frame is silent.
	const data = features.data;
	let peak = -Infinity;
	for (let band = 0; band < bands; band++) {
		const start = band * width;
		for (let i = start; i < start + frames; i++) {
			data[i] = Math.log10(data[i]);
			peak = Math.max(peak, data[i]);
		}
	}
	for (let band = 0; band < bands; band++) {
		const start = band * width;
		const end = start + frames;
		for (let i = start; i < end; i++) data[i] = (Math.max(data[i], peak - 8) + 4) / 4;
		data.fill(data[end - 1], end, start + width);
	}
	return { input_features: features.unsqueeze_(0) };
}

// Whisper expects 30 seconds of features even for a short microphone turn.
// Keep the original window, mel filters and normalization. Compute through
// one fully silent frame, then repeat that frame for the remaining padding.
function shortClipProcessor(processor, Tensor) {
	const extract = processor?.feature_extractor;
	const config = extract?.config;
	if (config?.feature_extractor_type !== 'WhisperFeatureExtractor' || config.sampling_rate !== 16000 ||
		config.n_fft !== 400 || config.hop_length !== 160 || config.nb_max_frames !== 3000 ||
		config.n_samples !== 480000 || config.feature_size !== 80 || config.padding_value !== 0 ||
		config.padding_side !== 'right' || config.return_attention_mask !== false) return processor;

	const { n_fft, hop_length, nb_max_frames: width, feature_size: bands } = config;
	async function processClip(audio) {
		// Centered windows extend half an FFT on either side. Leave enough
		// zeros that reflection at the shortened right edge is also silent.
		const frames = Math.ceil((audio.length + n_fft) / hop_length) + 1;
		if (frames >= width) return processor(audio);
		if (isAppleM1 || (process.platform === 'linux' && process.arch === 'x64')) {
			return projectFullWidth(processor, audio, frames);
		}
		const { input_features: features } = await extract(audio, { max_length: frames * hop_length });
		try {
			if (features.dims[1] !== bands || features.dims[2] !== frames) return processor(audio);
			const data = features.data;
			const padded = new Float32Array(bands * width);
			for (let band = 0; band < bands; band++) {
				const end = (band + 1) * frames;
				padded.set(data.subarray(end - frames, end), band * width);
				padded.fill(data[end - 1], band * width + frames, (band + 1) * width);
			}
			return { input_features: new Tensor('float32', padded, [1, bands, width]) };
		} finally {
			features.dispose();
		}
	}
	// Preserve the processor's config and methods for the pipeline.
	return new Proxy(processor, {
		apply(target, receiver, args) {
			if (args.length === 1 && args[0] instanceof Float32Array) return processClip(args[0]);
			return Reflect.apply(target, receiver, args);
		},
	});
}

module.exports = { shortClipProcessor, isAppleM1 };
