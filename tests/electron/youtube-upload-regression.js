'use strict';

const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { test } = require('node:test');
const { VideoRestream } = require('../../resources/video-restream');

// Replay FFmpeg progress through the real publisher parser. No socket or media server is needed.
function publisher(t, mode = 'auto', platform = 'youtube', service) {
	const input = {
		platform, session: true, jobs: new Set(), addJob() {},
		rate: { bytes: 16000000, started: 0, last: 3000, read: () => ({ kbps: 44000 }) },
	};
	const inputs = new Map([['feed', input]]);
	const relay = Object.assign(Object.create(VideoRestream.prototype), {
		inputIds: new WeakMap(), revisions: new WeakMap(), lastRuns: new Map(),
		inputs, jobs: new Map(), results: new Map(), saved: [{ id: 'out', service, quality: { mode } }],
		service: { isRunning: () => true, videoFeeds: { feeds: inputs } },
		appVersion: 'test', logEntries: [], store: { set() {} },
		executable: 'ffmpeg', destinationUrl: () => 'rtmp://127.0.0.1/live/test',
		notify() {}, record() {},
		run() {
			return Object.assign(new EventEmitter(), { stdin: new PassThrough(), stdout: new PassThrough(), exitCode: 1 });
		},
	});
	return (frames, bytes, time = 0) => {
		const previous = relay.jobs.get('out');
		clearTimeout(previous?.deadline);
		relay.start('feed', 'out', previous);
		const job = relay.jobs.get('out');
		t.after(() => {
			clearTimeout(job.deadline);
			clearInterval(job.monitor);
			job.continuity.close();
			job.pipe.destroy();
			job.child.stdout.destroy();
			job.child.stdin.destroy();
		});
		const starts = relay.logEntries.filter(line => line.includes('Multistream session started'));
		assert.equal(starts.length, 1, 'retries must stay in the same log session');
		assert.match(starts[0], /Multistream session started \| SSApp test$/);
		job.child.stdout.write(`frame=${frames}\ntotal_size=${bytes}\nout_time_us=${time}\nprogress=continue\n`);
		return { job, retry: (reason = 'Upload fell behind') => relay.retryUpload(job, reason) };
	};
}

test('a full Auto queue after real video lowers quality even when FFmpeg reports zero time', t => {
	for (const time of [0, 267000, 1200000]) {
		const { job, retry } = publisher(t)(21, 3624892, time);
		assert(retry());
		assert.deepEqual(job.output, { mode: 'transcode', height: 720, kbps: 3000 });
		assert.equal(job.retryStep, 1);
		assert.equal(retry(), false, 'duplicate retry while waiting');
	}
});

test('headers and bytes from an earlier attempt cannot trigger a quality reduction', t => {
	const start = publisher(t);
	const header = start(0, 450);
	assert(header.retry());
	assert.equal(header.job.output.mode, 'passthrough');
	const next = start(5, 0);
	assert.equal(next.job.rate.bytes, 450);
	assert(next.retry());
	assert.equal(next.job.output.mode, 'passthrough');
	assert.equal(next.job.retryStep, 2);
	for (const kbps of [3000, 1400, 1400]) {
		const live = start(21, 3624892);
		assert(live.retry());
		assert.equal(live.job.output.mode, 'transcode');
		assert.equal(live.job.output.kbps, kbps);
	}
});

test('manual passthrough, disconnects, rejections and other inputs keep their retry policy', t => {
	const manual = publisher(t, 'passthrough')(21, 3624892);
	assert(manual.retry());
	assert.equal(manual.job.output.mode, 'passthrough');
	const disconnect = publisher(t)(21, 3624892);
	assert(disconnect.retry('Connection lost'));
	assert.equal(disconnect.job.output.mode, 'passthrough');
	const rejected = publisher(t)(21, 3624892);
	rejected.job.rejected = true;
	assert.equal(rejected.retry(), false);
	assert.equal(publisher(t, 'auto', 'twitch')(21, 3624892).retry(), false);
});

test('repeated YouTube disconnects distinguish buffered bursts from video above the destination limit', t => {
	// The reader receives 44 Mbps in every case, regardless of the encoded bitrate.
	for (const [service, limit] of [['Twitch', 6000], ['Kick', 8000]]) {
		for (const kbps of [limit - 1, limit, limit + 1]) {
			const start = publisher(t, 'auto', 'youtube', service);
			const first = start(72, kbps * 1200 / 8, 1200000);
			first.job.input.mediaRate = { read: () => ({ kbps }) };
			assert(first.retry('Connection lost'));
			assert.equal(first.job.output.mode, 'passthrough');

			// The reconnect sent video but hasn't reached a whole second yet.
			const second = start(16, Math.round(kbps * 267 / 8), 267000);
			assert(second.retry('Connection lost'));
			const expected = kbps > limit ? 'transcode' : 'passthrough';
			assert.equal(second.job.output.mode, expected, service + ' at ' + kbps + ' kbps');
		}
	}
});
