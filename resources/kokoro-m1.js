'use strict';

const { spawn } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// Source and installed copies both put the helper two levels below the
// dependency tree. Never run a program from the selected Social Stream Ninja source.
const root = path.dirname(__dirname);
const executable = path.join(root.endsWith('.asar') ? root + '.unpacked' : root, 'build/kokoro-m1/ssapp-kokoro');
const CANCELLED = new Error('Preparation cancelled');

function encode({ input_ids: ids, style, speed }) {
	if (ids.dims.length !== 2 || ids.dims[0] !== 1 || ids.dims[1] !== ids.data.length ||
		ids.data.length < 1 || ids.data.length > 512 || !(ids.data instanceof BigInt64Array) ||
		style.dims.length !== 2 || style.dims[0] !== 1 || style.dims[1] !== 256 ||
		!(style.data instanceof Float32Array) || style.data.length !== 256 ||
		speed.dims.length !== 1 || speed.dims[0] !== 1 || !(speed.data instanceof Float32Array) ||
		!Number.isFinite(speed.data[0]) || speed.data[0] <= 0) throw Error('Unexpected Kokoro tensors');
	const packet = Buffer.alloc(8 + style.data.byteLength + ids.data.byteLength);
	packet.writeUInt32LE(ids.data.length);
	packet.writeFloatLE(speed.data[0], 4);
	packet.set(new Uint8Array(style.data.buffer, style.data.byteOffset, style.data.byteLength), 8);
	packet.set(new Uint8Array(ids.data.buffer, ids.data.byteOffset, ids.data.byteLength), 8 + style.data.byteLength);
	return packet;
}

class KokoroProcess {
	constructor() {
		this.child = spawn(executable, [], { stdio: ['pipe', 'pipe', 'ignore'] });
		this.failure = null;
		this.pending = null;
		const fail = () => this.stop('Kokoro helper stopped');
		this.child.once('error', fail);
		this.child.once('exit', fail);
		this.child.stdin.on('error', fail);
		this.child.stdout.on('error', fail);
		this.child.stdout.once('end', fail);
		this.child.stdout.on('readable', () => this.receive());
	}

	stop(reason) {
		if (this.failure) return;
		this.failure = new Error(reason);
		this.child.stdin.destroy();
		this.child.stdout.destroy();
		if (this.child.exitCode === null && !this.child.signalCode) this.child.kill('SIGKILL');
		if (this.pending) this.finish(null, this.failure);
	}

	finish(samples, error) {
		const current = this.pending;
		clearTimeout(current.timer);
		this.pending = null;
		if (error) current.reject(error);
		else current.resolve(samples);
	}

	receive() {
		const out = this.child.stdout;
		if (!out.readableLength || this.failure) return;
		const request = this.pending;
		if (!request) return this.stop('Unexpected Kokoro reply');
		if (!request.bytes) {
			const header = out.read(4);
			if (!header) return;
			// At EOF read(n) can return fewer than n bytes. Reject a partial
			// reply here so it cannot throw out of the stream event handler.
			if (header.length !== 4) return this.stop('Incomplete Kokoro header');
			const count = header.readUInt32LE();
			if (request.init) {
				if (count !== 0x53534e02 || out.readableLength) return this.stop('Unexpected Kokoro helper version');
				return this.finish();
			}
			if (!count && request.cancelled && !out.readableLength) return this.finish(null, CANCELLED);
			if (!count || count > 5000000) return this.stop('Invalid Kokoro sample count');
			request.bytes = 4 * count;
		}
		// Publish only a complete, verified waveform. A failed request is
		// retried on CPU before the dock has received any part of its audio.
		const body = out.read(request.bytes + 32);
		if (!body) return;
		if (body.length !== request.bytes + 32) return this.stop('Incomplete Kokoro audio');
		if (out.readableLength) return this.stop('Extra Kokoro audio');
		const data = body.subarray(0, request.bytes);
		if (!createHash('sha256').update(data).digest().equals(body.subarray(request.bytes))) {
			return this.stop('Damaged Kokoro audio');
		}
		const samples = new Float32Array(request.bytes / 4);
		new Uint8Array(samples.buffer).set(data);
		if (!samples.every(Number.isFinite)) return this.stop('Non-finite Kokoro samples');
		this.finish(samples);
	}

	request(packet, timeout, init = false) {
		if (this.failure) throw this.failure;
		if (this.pending) throw Error('Kokoro helper is busy');
		return new Promise((resolve, reject) => {
			const timer = setTimeout(() => this.stop('Kokoro helper timed out'), timeout);
			this.pending = { resolve, reject, init, timer };
			this.child.stdin.write(packet);
		});
	}

	cancel() {
		const request = this.pending;
		if (!request || request.init || request.cancelled) return;
		request.cancelled = true;
		clearTimeout(request.timer);
		request.timer = setTimeout(() => this.stop('Kokoro cancellation timed out'), 1000);
		this.child.stdin.write(Buffer.alloc(4));
	}

	async infer(feeds) {
		try {
			const packet = encode(feeds);
			// Don't hold up a chat queue for 30 seconds on a stuck greeting.
			// Give longer or slower lines extra time before retrying in full.
			const tokens = feeds.input_ids.data.length;
			const duration = tokens / Math.min(feeds.speed.data[0], 1);
			const samples = await this.request(packet, Math.min(30000, 3000 + 50 * duration));
			return { waveform: { data: samples } };
		} catch (error) {
			// A cancelled preparation is never a reason to retry the utterance.
			if (error !== CANCELLED) this.stop(error.message);
			throw error;
		}
	}
}

async function open(bytes) {
	if (!fs.existsSync(executable)) return null;
	const { optimizeSpeechGraph } = require('./tts-cpu-graph');
	const graph = optimizeSpeechGraph(bytes, 'kokoro-m1', true);
	const helper = new KokoroProcess();
	try {
		await helper.request(graph, 4000, true);
		// The child has consumed the entire graph. Release both private
		// ~88 MiB buffers now, even if this worker stays idle for hours.
		// Runtime fallback loads a fresh, verified model from disk.
		graph.buffer.transfer(0);
		bytes.buffer.transfer(0);
		return helper;
	} catch (error) {
		helper.stop(error.message);
		throw error;
	}
}

module.exports = { open };
