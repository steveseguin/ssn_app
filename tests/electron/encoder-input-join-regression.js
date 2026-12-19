'use strict';

const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { openEncoder } = require('../../resources/encoder-input');

function packet(pid, randomAccess = false) {
	const data = Buffer.alloc(188);
	data[0] = 0x47;
	data.writeUInt16BE(0x4000 | pid, 1);
	data[3] = 0x30;
	data[4] = 1;
	data[5] = randomAccess ? 0x40 : 0;
	return data;
}

function timed(pid, pts, key = false) {
	const data = packet(pid, key);
	data.set([0, 0, 1, pid === 256 ? 0xe0 : 0xc0, 0, 0, 0x80, 0x80, 5], 6);
	data[15] = 0x21 | (Math.floor(pts / 2 ** 30) << 1);
	data.writeUInt16BE(((pts >>> 15) & 0x7fff) * 2 + 1, 16);
	data.writeUInt16BE((pts & 0x7fff) * 2 + 1, 18);
	return data;
}

async function checkRecovery() {
	const children = [], attempts = [];
	const relay = {
		run() {
			const child = Object.assign(new EventEmitter(), {
				stdout: new EventEmitter(), written: [], kill() {},
				stdin: Object.assign(new EventEmitter(), {
					writable: true, writableLength: 0, write: data => child.written.push(data),
				}),
			});
			children.push(child);
			return child;
		},
		writeInput(job, data) { job.output.push(data); },
		notify() {}, record() {},
		finish(job) { job.failed = true; },
	};
	const rate = () => ({ bytes: 0, add(n) { this.bytes += n; } });
	const input = await openEncoder(relay, { protocol: 'udp', port: 15000 }, rate);
	try {
		input.video = 'h264';
		input.audio = 'aac';
		const job = { videoEncoder: 'videotoolbox', output: [] };
		input.shareTranscode(job, (encoder, after) => {
			attempts.push([encoder, after]);
			return [];
		});
		const pts = 1200000000;
		const headers = [packet(0), packet(4096)];
		// The input can have a longer keyframe interval than the shared output.
		const key = timed(256, pts - 4 * 90000, true), prior = timed(256, pts);
		const sent = timed(257, pts), next = timed(257, pts + 1920);
		const video = timed(256, pts + 3000);
		const source = Buffer.concat([...headers, key, prior, sent, next, video]);
		const [reader, hardware] = children;
		reader.stdout.emit('data', source.subarray(0, 511));
		reader.stdout.emit('data', source.subarray(511));
		hardware.stdout.emit('data', Buffer.concat([...headers, timed(256, pts, true), sent]));
		hardware.emit('close', 1);
		const m1 = process.platform === 'darwin' && process.arch === 'arm64' && require('os').cpus()[0]?.model === 'Apple M1';
		assert.deepEqual(attempts[1], ['cpu', m1 ? pts / 90000 : undefined]);
		assert.deepEqual(children[2].written, m1 ? [Buffer.concat([...headers, key, prior, next, video])] : []);
		// A failed buffered start gets just the original live CPU attempt.
		children[2].emit('close', 1);
		if (m1) {
			assert.deepEqual(attempts[2], ['cpu', undefined]);
			assert.equal(job.failed, undefined);
			children[3].emit('close', 1);
		}
		assert.equal(job.failed, true);
		assert.equal(attempts.length, m1 ? 3 : 2);
	} finally {
		input.close();
	}
}

async function run() {
	const stdout = new EventEmitter();
	const relay = {
		run: () => Object.assign(new EventEmitter(), { stdout, kill() {} }),
		writeInput: (job, chunk) => job.output.push(chunk),
	};
	const newRate = () => ({ bytes: 0, add(bytes) { this.bytes += bytes; } });
	const input = await openEncoder(relay, { protocol: 'udp', port: 15000 }, newRate);
	const pat = packet(0), pmt = packet(4096), audio = packet(257, true);
	const delta = packet(256), key = packet(256, true);
	const start = Buffer.concat([pat, pmt, key, audio]);
	const send = chunk => stdout.emit('data', chunk);
	try {
		const running = { output: [] };
		input.jobs.add(running);
		send(start);
		assert.deepEqual(Buffer.concat(running.output), start);
		// Attach another output at every possible byte offset. FFmpeg stdout
		// can split the TS header, the adaptation field or the payload.
		for (let split = 0; split < 188; split++) {
			running.output = [];
			const joining = { output: [] };
			send(delta.subarray(0, split));
			input.jobs.add(joining);
			send(delta.subarray(split));
			send(Buffer.concat([pat, pmt, audio, delta, key.subarray(0, split)]));
			assert.equal(joining.output.length, 0);
			send(Buffer.concat([key.subarray(split), audio]));
			send(delta);
			assert.deepEqual(Buffer.concat(joining.output), Buffer.concat([start, delta]));
			assert.deepEqual(Buffer.concat(running.output), Buffer.concat([delta, pat, pmt, audio, delta, key, audio, delta]));
			input.jobs.delete(joining);
		}
		const unflagged = { output: [] };
		input.jobs.add(unflagged);
		send(delta);
		unflagged.tsJoin.since -= 11000;
		send(delta);
		send(audio);
		assert.deepEqual(unflagged.output, [delta, audio]);
	} finally {
		input.close();
	}
	await checkRecovery();
	console.log('PASS MPEG-TS late join, independent outputs, unflagged fallback and shared encoder recovery');
}

run().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
