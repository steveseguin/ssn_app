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
	console.log('PASS MPEG-TS late join, independent outputs and unflagged fallback');
}

run().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
