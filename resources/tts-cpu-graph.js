'use strict';

// Bundled for offline playback. Keep in sync with social_stream/shared/tts/cpu-graph.js.
// CPU-only rewrite for pinned ONNX speech models. Keep all weights, scales,
// zero points, bias and floating-point operations unchanged. ONNX Runtime
// can parallelize MatMulInteger much better than its 1-D ConvInteger kernel.
// Only inspect graph nodes. Pass all other protobuf fields through verbatim.
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function join(parts) {
	const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
	let offset = 0;
	for (const part of parts) {
		out.set(part, offset);
		offset += part.length;
	}
	return out;
}

function varint(n) {
	const out = [];
	if (n < 0) {
		let value = BigInt.asUintN(64, BigInt(n));
		while (value >= 128n) {
			out.push(Number(value & 127n) | 128);
			value >>= 7n;
		}
		return [...out, Number(value)];
	}
	while (n >= 128) {
		out.push((n & 127) | 128);
		n >>>= 7;
	}
	return [...out, n];
}

function bytes(id, value) {
	const data = typeof value === 'string' ? encoder.encode(value) : value;
	return join([varint(id * 8 + 2), varint(data.length), data]);
}

function* fields(data) {
	let pos = 0;
	const read = () => {
		let n = 0;
		for (let shift = 0; shift < 35 && pos < data.length; shift += 7) {
			const b = data[pos++];
			n += (b & 127) * 2 ** shift;
			if (b < 128) return n;
		}
		throw Error('Unexpected speech graph varint');
	};
	while (pos < data.length) {
		const start = pos, tag = read();
		let value;
		switch (tag & 7) {
			case 0: value = read(); break;
			case 1: pos += 8; break;
			case 2: {
				const size = read();
				value = data.subarray(pos, pos + size);
				pos += size;
				break;
			}
			case 5: pos += 4; break;
			default: throw Error('Unexpected speech graph field');
		}
		if (pos > data.length) throw Error('Incomplete speech graph');
		yield { id: tag >>> 3, value, raw: data.subarray(start, pos) };
	}
}

function node(type, inputs, output, attribute, values) {
	const parts = inputs.map(input => bytes(1, input));
	parts.push(bytes(2, output), bytes(4, type));
	if (attribute) {
		const list = Array.isArray(values);
		// AttributeProto INT (field 3) or INTS (field 8).
		parts.push(bytes(5, join([bytes(1, attribute), [...varint(20 * 8), list ? 7 : 2],
			...[].concat(values).map(v => [list ? 64 : 24, ...varint(v)])])));
	}
	return bytes(1, join(parts));
}

// On the pinned desktop M1 graph, fold the fixed uint8 weight transpose once.
// The Flatten below still receives [out, kernel, channels]. Preserve the original
// tensor's name and all non-shape fields. No floating-point work or re-quantization.
function prepareKokoroWeight(field, pending) {
	const params = Array.from(fields(field.value));
	const name = decoder.decode(params.find(p => p.id === 8)?.value);
	if (!pending.delete(name)) return field.raw;

	const shape = params.filter(p => p.id === 1);
	const [out, channels, kernel] = shape.map(p => p.value);
	const data = params.find(p => p.id === 9)?.value;
	if (shape.length !== 3 || params.find(p => p.id === 2)?.value !== 2 ||
		!data || out * channels * kernel !== data.length) throw Error('Unexpected Kokoro convolution weight');

	// The two dimension varints can have different lengths, but together
	// occupy exactly the same bytes after swapping.
	const offset = shape[1].raw.byteOffset - field.raw.byteOffset;
	if (shape[1].raw.byteOffset + shape[1].raw.length !== shape[2].raw.byteOffset) {
		throw Error('Unexpected Kokoro dimension layout');
	}
	// Write directly into the final graph. Holding a second copy of all
	// transposed tensors until assembly would cost about 48 MiB on the M1.
	const start = data.byteOffset - field.raw.byteOffset;
	return {
		length: field.raw.length,
		writeWeight(result) {
			result.set(field.raw.subarray(0, start));
			result.set(field.raw.subarray(start + data.length), start + data.length);
			result.set(shape[2].raw, offset);
			result.set(shape[1].raw, offset + shape[2].raw.length);
			let dst = start;
			for (let row = 0; row < data.length; row += channels * kernel) {
				for (let k = 0; k < kernel; k++) {
					for (let i = row + k; i < row + channels * kernel; i += kernel) result[dst++] = data[i];
				}
			}
		}
	};
}

function rewriteGraph(graph, mode, nativeStft) {
	const parts = [], constants = new Map();
	let count = 0;
	let transforms = 0;
	const pending = mode === 'kokoro-m1' ? new Set() : null;
	let reuseCenter = mode === 'kokoro' || !!pending;
	function constant(...values) {
		const key = values.join(',');
		if (!constants.has(key)) {
			const id = 'ssn_const_' + constants.size;
			parts.push(node('Constant', [], id, 'value_ints', values));
			constants.set(key, id);
		}
		return constants.get(key);
	}
	for (const field of fields(graph)) {
		if (field.id !== 1) {
			parts.push(pending?.size && field.id === 5 ? prepareKokoroWeight(field, pending) : field.raw);
			continue;
		}
		const info = Array.from(fields(field.value));
		const type = decoder.decode(info.find(f => f.id === 4)?.value);
		if (nativeStft && type === 'STFT') {
			// The isolated M1 helper registers this operator only for the pinned graph.
			const body = info.map(f => f.id === 4 ? bytes(4, 'KokoroSTFT') : f.raw);
			parts.push(bytes(1, join([...body, bytes(7, 'ssapp.kokoro')])));
			transforms++;
			continue;
		}
		// The pinned Kitten 0.8 graphs seed both noise operators by node
		// index. Only remove slices after the last one.
		if (type === 'RandomNormalLike') reuseCenter = true;
		if (type !== 'ConvInteger') {
			parts.push(field.raw);
			continue;
		}
		const attrs = {};
		for (const attr of info.filter(f => f.id === 5)) {
			const items = Array.from(fields(attr.value));
			attrs[decoder.decode(items.find(f => f.id === 1).value)] =
				items.filter(f => f.id === 8 || f.id === 3).map(f => f.value);
		}
		const width = attrs.kernel_shape[0], dilation = attrs.dilations[0], [left, right] = attrs.pads;
		if (attrs.group[0] !== 1 || attrs.strides[0] !== 1 || width === 1 ||
			left + right !== (width - 1) * dilation) {
			parts.push(field.raw);
			continue;
		}
		const [x, w, xZero, wZero] = info.filter(f => f.id === 1).map(f => f.value);
		const output = info.find(f => f.id === 2).value;
		const prefix = 'ssn_conv_' + count++ + '_';
		// Stack shifted [batch, channels, time] views along channels in
		// kernel-major order. Quantized silence is xZero, not integer zero.
		parts.push(node('Pad', [x, constant(0, 0, left, 0, 0, right), xZero], prefix + 'pad'));
		const windows = [];
		for (let i = 0; i < width; i++) {
			const start = i * dilation, end = start - left - right || 2147483647;
			// The unshifted window is exactly x.
			if (reuseCenter && start === left) {
				windows.push(x);
				continue;
			}
			const name = prefix + i;
			parts.push(node('Slice', [prefix + 'pad', constant(start), constant(end), constant(2)], name));
			windows.push(name);
		}
		parts.push(node('Concat', windows, prefix + 'x', 'axis', 1));
		// ORT normally folds the transpose. Only the M1 loader does this directly.
		if (pending) pending.add(decoder.decode(w));
		else parts.push(node('Transpose', [w], prefix + 'wt', 'perm', [0, 2, 1]));
		parts.push(node('Flatten', [pending ? w : prefix + 'wt'], prefix + 'w'));
		parts.push(node('MatMulInteger', [prefix + 'w', prefix + 'x', wZero, xZero], output));
	}
	if (nativeStft && transforms !== 1) throw Error('Unexpected Kokoro STFT layout');
	if (pending?.size) throw Error('Missing Kokoro convolution weight');
	if (!count) throw Error('No matching speech convolutions');
	return parts;
}

// Kitten 2 and Paradee each reuse six matrices across their encoder layers.
// ORT duplicates a DequantizeLinear with multiple consumers. A shape-only
// Flatten gives it one consumer, so the layers share the same float values.
function shareEncoderWeights(graph, mode) {
	const paradee = mode === 'paradee';
	const weightName = paradee ? /^onnx::MatMul_(?:3674|3681|3682|3688|3689|3690)$/ :
		/^onnx::MatMul_(?:5680|5690|5691|5693|5694|5695|5357|5367|5368|5370|5371|5372)_dq$/;
	const decoderWeight = paradee ? /^head\.s[tb]\.(?:fwd|inv|w2)$/ : /^m\.decoder\.generator\.noise_/;
	const parts = [], deferred = [];
	let shared = 0, foundNoise = false;
	for (const field of fields(graph)) {
		if (field.id !== 1) { parts.push(field.raw); continue; }
		const info = Array.from(fields(field.value));
		const type = decoder.decode(info.find(f => f.id === 4)?.value);
		if (type === 'DequantizeLinear' || (paradee && (type === 'Cast' || type === 'Unsqueeze'))) {
			const output = info.find(f => f.id === 2);
			const name = decoder.decode(output.value);
			if (type === 'DequantizeLinear' && weightName.test(name)) {
				const weight = 'ssn_weight_' + shared++;
				parts.push(bytes(1, join(info.map(f => f === output ? bytes(2, weight) : f.raw))));
				parts.push(node('Flatten', [weight], output.value));
				continue;
			}
			// ORT seeds RandomNormalLike by node index. Move one independent
			// decoder weight past it for each view we added, before its first use.
			if (!foundNoise && deferred.length < 6 && decoderWeight.test(name)) {
				deferred.push(field.raw);
				continue;
			}
		}
		parts.push(field.raw);
		if (type === 'RandomNormalLike') {
			if (foundNoise || shared !== 6 || deferred.length !== shared) throw Error('Unexpected speech noise layout');
			parts.push(...deferred);
			foundNoise = true;
		}
	}
	if (!foundNoise || shared !== 6) throw Error('Unexpected encoder weight layout');
	return parts;
}

function optimizeSpeechGraph(input, mode, nativeStft = false) {
	if (nativeStft && mode !== 'kokoro-m1') throw Error('Unexpected native speech model');
	const parts = [];
	for (const field of fields(input)) {
		if (field.id !== 7) { parts.push(field.raw); continue; }
		const graph = mode === 'kitten2' || mode === 'paradee' ?
			shareEncoderWeights(field.value, mode) : rewriteGraph(field.value, mode, nativeStft);
		parts.push([58, ...varint(graph.reduce((n, b) => n + b.length, 0))], ...graph);
	}
	if (mode !== 'kokoro-m1') return join(parts);
	if (nativeStft) parts.push(bytes(8, join([bytes(1, 'ssapp.kokoro'), [16, 1]])));
	const result = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
	let offset = 0;
	for (const p of parts) {
		if (p.writeWeight) p.writeWeight(result.subarray(offset, offset + p.length));
		else result.set(p, offset);
		offset += p.length;
	}
	return result;
}

module.exports = { optimizeSpeechGraph };
