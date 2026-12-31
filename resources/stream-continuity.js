'use strict';

const Flv = require('node-media-server/src/protocol/flv');

const STALL_MS = 1200;
const MAX_QUEUE = 8 * 1024 * 1024;
const MAX_KEYFRAME = 2 * 1024 * 1024;

// Raw AAC-LC silent access units (1024 samples) for mono, stereo and 5.1.
// Never reuse the source audio, even for an unknown channel configuration.
const SILENCE = { 1: '01182007', 2: '211004608c1c', 6: '011820010880230460231004608c0c230000e0' };
const SAMPLE_RATES = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];

function silentAudio(header) {
	let data, duration;
	if (header[11] === 0x90 && header.toString('ascii', 12, 16) === 'Opus') {
		data = Buffer.from('914f707573f8fffe', 'hex');
		duration = 20;
	} else {
		const config = header.readUInt16BE(13);
		const rate = SAMPLE_RATES[(config >> 7) & 15];
		const frame = SILENCE[(config >> 3) & 15];
		if (!rate || !frame || config >> 11 !== 2 || (config & 4)) return null;
		data = Buffer.concat([Buffer.from([header[11], 1]), Buffer.from(frame, 'hex')]);
		duration = 1024000 / rate;
	}
	return { duration, tag: Flv.createMessage({ codec_type: 8, dts: 0, data, size: data.length }) };
}

// Only complete FLV tags enter this path. A tag may be shared by publishers
// at different points in recovery, so its original timestamp is immutable.
function at(tag, ms) {
	const copy = Buffer.from(tag);
	copy.writeUIntBE(ms & 0xffffff, 4, 3);
	copy[7] = ms >>> 24;
	return copy;
}

function isIdr(tag, lengthBytes) {
	if (tag[11] !== 0x17) return false;
	for (let i = 16; i + lengthBytes < tag.length - 4;) {
		const size = tag.readUIntBE(i, lengthBytes);
		i += lengthBytes;
		if (!size || i + size > tag.length - 4) return false;
		if ((tag[i] & 31) === 5) return true;
		i += size;
	}
	return false;
}

class StreamContinuity {
	constructor(send, change, youtube = false) {
		this.send = send;
		this.change = change;
		this.youtube = youtube;
		this.headers = {};
		this.queue = [];
		this.bytes = 0;
		this.offset = 0;
		this.delay = 0;
		this.gaps = 0;
		this.totalStandbyMs = 0;
		this.video = this.presentation = this.audio = -1;
		this.lengthBytes = 4;
	}

	stats(now = performance.now()) {
		const activeMs = this.gap ? (this.closedAt ?? now) - this.gap.start : 0;
		return {
			standby: !!this.gap && !this.closed, reason: this.gap?.reason, gaps: this.gaps,
			standbyMs: Math.round(activeMs), totalStandbyMs: Math.round(this.totalStandbyMs + activeMs),
			bufferMs: this.queue.length ? Math.max(0, Math.round(this.queue.at(-1).due - now)) : 0,
			bufferBytes: this.bytes, msSinceVideo: this.received == null ? null : Math.round(now - this.received),
		};
	}

	write(tag) {
		if (this.closed) return;
		const kind = tag[0];
		if (kind !== 8 && kind !== 9) return this.send(tag);
		if (tag.length < 17) return;
		const video = kind === 9;
		const header = video ? tag[12] === 0 : tag[11] === 0x90 || ((tag[11] >> 4) === 10 && tag[12] === 0);
		if (header) {
			if (tag.length < (video ? 25 : 19)) return;
			const old = this.headers[kind];
			if (old && old.subarray(11).equals(tag.subarray(11))) return;
			if (old && this.key) this.hold('Source format changed');
			this.headers[kind] = tag;
			if (video) this.lengthBytes = (tag[20] & 3) + 1;
			if (!this.gap) {
				if (!video) this.silence = silentAudio(tag);
				this.send(tag);
			}
			return;
		}
		if (video && tag[12] !== 1) return; // End-of-sequence is not a new picture.
		const now = performance.now();
		const raw = tag.readUIntBE(4, 3) + tag[7] * 0x1000000;
		const key = video && isIdr(tag, this.lengthBytes);
		const previousVideo = this.raw;
		if (video) {
			if (this.key && this.raw != null && (raw < this.raw - 100 || raw > this.raw + 2500)) {
				this.hold('Video timestamp jump');
			}
			this.received = now;
			this.raw = raw;
		} else if (this.key && this.raw != null && Math.abs(raw - this.raw) > 2500) {
			// The first packet after a cut may be audio with the *new* clock.
			// Don't let it advance the output until video establishes that clock.
			return;
		}
		if (!this.gap && !this.delay) return this.output(tag, raw, key, now);
		// When a backlog arrives in one read, anchor to the newest usable
		// keyframe instead of carrying several seconds of stale pictures.
		if (this.gap && key && this.queue.length && this.origin + raw - now > this.delay + 500) {
			this.queue.length = this.bytes = 0;
		}
		if (this.gap && !this.queue.length) {
			if (!key) return;
			this.origin = now + this.delay - raw;
			this.first = raw;
		}
		// Only video can move the playback clock. A late HLS segment can
		// begin with audio just before the video stall threshold.
		const fresh = this.youtube && !this.gap && now - this.lastVideo < STALL_MS;
		if (fresh && video) this.origin = Math.max(this.origin, now - raw);
		if (video && !this.gap && (key || this.youtube)) {
			const lead = this.origin + raw - now;
			if (lead < 0 && key) this.origin += Math.min(25, -lead);
			else if (lead > this.delay + 100) {
				// The YouTube HLS reader can catch up faster than 25 ms per keyframe.
				// Drain excess lead gradually without changing either track's timestamps.
				const step = this.youtube ? Math.min(25, Math.max(0, raw - (previousVideo ?? raw)) / 10) : 25;
				this.origin -= Math.min(step, lead - this.delay);
			}
		}
		// A late packet is due immediately. Keep the original deadlines of
		// queued packets so a stale backlog after sleep still triggers a hold.
		const due = fresh ? Math.max(now, this.origin + raw) : this.origin + raw;
		if (this.gap && raw < this.first) return;
		if (this.bytes + tag.length > MAX_QUEUE || this.queue.length >= 1024 || due - now > 3500) {
			this.hold('Recovery buffer limit');
			return;
		}
		this.bytes += tag.length;
		this.queue.push({ tag, key, raw, due });
	}

	output(tag, ms, key, now) {
		const original = ms;
		if (tag[0] === 9) {
			ms = Math.max(this.video + 1, ms);
			if (key) {
				this.key = tag.length <= MAX_KEYFRAME ? tag : null;
				if (!this.timer && this.key) {
					this.timer = setInterval(() => this.tick(), 25);
					this.timer.unref();
				}
			}
			this.video = ms;
			this.presentation = Math.max(this.presentation, ms + tag.readIntBE(13, 3));
			this.lastVideo = now;
		} else {
			if (ms <= Math.round(this.audio)) return;
			this.audio = ms;
			this.lastAudio = now;
		}
		this.send(this.offset || original !== ms ? at(tag, ms) : tag);
	}

	// With B-frames a picture already sent can be displayed after the most
	// recent decode timestamp. Leave room for it on both sides of a cut.
	nextVideoTime(tag) {
		return Math.max(this.video, this.presentation - tag.readIntBE(13, 3)) + 33;
	}

	hold(reason) {
		if (!this.key || this.closed) return;
		this.queue.length = this.bytes = 0;
		this.raw = null;
		if (this.gap) return;
		const now = performance.now();
		this.delay = Math.min(1500, 500 * ++this.gaps);
		const start = Math.max(this.lastVideo, this.lastAudio || 0);
		const base = Math.max(this.video, this.audio);
		this.gap = { start, base, reason, nextVideo: Math.max(base + 33, this.nextVideoTime(this.key)) };
		this.change(reason, true);
		this.fill(now);
	}

	fill(now) {
		const gap = this.gap;
		let end = Math.floor(gap.base + now - gap.start);
		// Aim for 1 Mbps. Fill delayed timer ticks in timestamp order. After
		// sleep, shorten the output clock instead of leaving a hole or writing
		// a burst of more than 2 MiB of stills into a single upload.
		const interval = Math.min(1800, Math.max(500, Math.ceil(this.key.length / 125)));
		const limit = Math.min(10000, Math.floor(MAX_KEYFRAME / this.key.length) * interval);
		const excess = end - gap.nextVideo - limit + 1;
		if (excess > 0) {
			gap.base -= excess;
			end -= excess;
		}
		while (!this.closed && gap.nextVideo <= end) {
			this.mute(gap.nextVideo);
			if (this.closed) return; // A full upload pipe can stop the job synchronously.
			this.video = gap.nextVideo;
			this.presentation = this.video + this.key.readIntBE(13, 3);
			gap.nextVideo += interval;
			this.send(at(this.key, this.video));
		}
		this.mute(end);
	}

	mute(end) {
		if (!this.silence || this.audio < 0) return;
		const { duration, tag } = this.silence;
		if (end - this.audio > 2000) this.audio = end - duration;
		while (!this.closed && this.audio + duration <= end) {
			this.audio += duration;
			this.send(at(tag, Math.round(this.audio)));
		}
	}

	tick() {
		if (this.closed) return;
		const now = performance.now();
		// Don't let old buffered frames reset the stall clock after a long
		// pause in the sender. Join the next keyframe on a fresh timeline.
		if (!this.gap && this.queue.length && now - this.queue[0].due > STALL_MS) {
			this.hold('Recovery buffer fell behind');
		}
		if (this.gap) {
			this.fill(now);
			if (!this.queue.length || this.queue[0].due > now || this.closed) return;
			if (now - this.received > STALL_MS || this.raw <= this.first) {
				if (now - this.received > STALL_MS) this.hold('Waiting for video');
				return;
			}
			const elapsed = now - this.gap.start;
			this.totalStandbyMs += elapsed;
			const next = this.nextVideoTime(this.queue[0].tag);
			this.offset = Math.ceil(Math.max(next, this.audio + 20, this.gap.base + elapsed)) - this.first;
			this.gap.end = now;
			this.gap = null;
			for (const header of Object.values(this.headers)) {
				this.send(at(header, this.first + this.offset));
				if (this.closed) return;
			}
			if (this.headers[8]) this.silence = silentAudio(this.headers[8]);
			this.change('Live video resumed after ' + (elapsed / 1000).toFixed(1) + ' s with ' + this.delay + ' ms buffer', false);
		}
		this.flush(now);
		if (now - this.lastVideo >= STALL_MS) this.hold('Video stalled');
		else if (this.lastAudio && now - this.lastAudio >= STALL_MS) this.mute(this.video);
	}

	flush(now) {
		while (!this.closed && this.queue.length && this.queue[0].due <= now) {
			const { tag, raw, key } = this.queue.shift();
			this.bytes -= tag.length;
			this.output(tag, raw + this.offset, key, now);
		}
	}

	close(drain = false) {
		clearInterval(this.timer);
		if (drain && !this.gap) this.flush(Infinity);
		this.closedAt ??= performance.now();
		if (this.gap) this.gap.end = this.closedAt;
		this.closed = true;
		this.queue.length = this.bytes = 0;
		this.key = null;
	}
}

module.exports = { StreamContinuity };
