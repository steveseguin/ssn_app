'use strict';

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

module.exports = { shortClipProcessor };
