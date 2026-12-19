'use strict';

const { randomBytes } = require('crypto');
const dgram = require('dgram');
const { networkInterfaces } = require('os');

const LOCAL = '127.0.0.1';
const INPUTS = ['whip', 'srt', 'srtla', 'udp', 'rtsp', 'srt-caller'];
// A single high-bitrate keyframe can exceed the default Windows socket buffer.
const UDP_BUFFER = 4 * 1024 * 1024;
const TS_PACKET = 188;
const VIDEO_PID = 256;
const PMT_PID = 4096;
const KEYFRAME_WAIT_MS = 10000;

// FFmpeg remuxes the selected video and audio into one program on stdout.
// A publisher joining mid-GOP would play audio while waiting for the first
// decodable picture. Keep just the two program tables and a partial packet
// until the muxer flags the start of a random access video frame.
function joinTransportStream(job, chunk, offset) {
	if (job.tsJoin === null) return chunk;
	const join = job.tsJoin ??= { skip: (TS_PACKET - offset) % TS_PACKET, since: performance.now() };
	// Preserve the old demuxer fallback for encoders without random access flags.
	if (performance.now() - join.since >= KEYFRAME_WAIT_MS) {
		job.tsJoin = null;
		return chunk;
	}
	const data = join.tail ? Buffer.concat([join.tail, chunk]) : chunk;
	let i = Math.min(join.skip, data.length);
	join.skip -= i;
	for (; i + TS_PACKET <= data.length; i += TS_PACKET) {
		if (data[i] !== 0x47 || !(data[i + 1] & 0x40)) continue; // payload unit start
		const pid = data.readUInt16BE(i + 1) & 0x1fff;
		if (pid === 0) join.pat = data.subarray(i, i + TS_PACKET);
		if (pid === PMT_PID) join.pmt = data.subarray(i, i + TS_PACKET);
		if (pid !== VIDEO_PID || !join.pat || !join.pmt) continue;
		// Random access is bit 6 of the flags in a nonempty adaptation field.
		if ((data[i + 3] & 0x20) && data[i + 4] && (data[i + 5] & 0x40)) {
			job.tsJoin = null;
			return Buffer.concat([join.pat, join.pmt, data.subarray(i)]);
		}
	}
	join.tail = i < data.length ? data.subarray(i) : null;
	return null;
}

function encoderAddresses() {
	const addresses = [LOCAL];
	for (const rows of Object.values(networkInterfaces())) {
		for (const row of rows || []) {
			if (row.family === 'IPv4' && !row.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(row.address)) {
				addresses.push(row.address);
			}
		}
	}
	return [...new Set(addresses)];
}

function bind(socket, port, host = LOCAL) {
	return new Promise((resolve, reject) => {
		socket.once('error', reject);
		socket.bind(port, host, () => {
			socket.removeListener('error', reject);
			resolve(socket.address().port);
		});
	});
}

// One SRTLA v2 group per input. Each link registers with the group ID
// before its packets are combined into a single local SRT caller.
async function srtlaReceiver(input, failed) {
	const receiver = dgram.createSocket('udp4');
	const caller = dgram.createSocket('udp4');
	input.closeSockets = () => {
		for (const socket of [receiver, caller]) {
			try { socket.close(); } catch (_) {}
		}
	};
	const reservation = dgram.createSocket('udp4');
	const port = await bind(reservation, 0);
	reservation.close();
	await bind(receiver, input.port, input.host);
	await bind(caller, 0);
	try { receiver.setRecvBufferSize(UDP_BUFFER); } catch (_) {}
	const links = new Map();
	input.activeLinks = () => [...links.values()].filter(link => Date.now() - link.seen < 15000).length;
	let group, last, activity = 0;
	const send = (packet, address) => receiver.send(packet, address.port, address.address);
	receiver.on('error', failed);
	caller.on('error', failed);
	receiver.on('message', (packet, from) => {
		if (packet.length < 2 || packet.length > 2048) return;
		const type = packet.readUInt16BE();
		const key = from.address + ':' + from.port;
		const now = Date.now();
		if (now - activity > 15000) {
			group = last = null;
			links.clear();
		}
		if (type === 0x9200 && packet.length === 258) {
			const id = packet.subarray(2, 130);
			if (group && !group.subarray(0, 128).equals(id)) return send(Buffer.from([0x92, 0x12]), from);
			group ??= Buffer.concat([id, randomBytes(128)]);
			activity = now;
			return send(Buffer.concat([Buffer.from([0x92, 1]), group]), from);
		}
		if (type === 0x9201 && packet.length === 258) {
			if (!group?.equals(packet.subarray(2))) return send(Buffer.from([0x92, 0x11]), from);
			for (const [id, link] of links) if (now - link.seen > 15000) links.delete(id);
			if (!links.has(key) && links.size >= 16) return send(Buffer.from([0x92, 0x10]), from);
			links.set(key, { from, seen: now, ack: Buffer.alloc(44), count: 0 });
			activity = now;
			return send(Buffer.from([0x92, 2]), from);
		}
		const link = links.get(key);
		if (!link) return;
		activity = link.seen = now;
		if (type === 0x9000) return send(packet, from);
		if (packet.length < 16 || type >= 0x9000) return;
		last = from;
		caller.send(packet, port, LOCAL);
		if (type < 0x8000) {
			packet.copy(link.ack, 4 + 4 * link.count++, 0, 4);
			if (link.count === 10) {
				link.ack[0] = 0x91;
				send(Buffer.from(link.ack), from);
				link.count = 0;
			}
		}
	});
	caller.on('message', (packet, from) => {
		if (!last || from.port !== port || from.address !== LOCAL || packet.length < 16) return;
		if (packet.readUInt16BE() === 0x8002) {
			for (const link of links.values()) if (Date.now() - link.seen < 15000) send(packet, link.from);
		} else send(packet, last);
	});
	return port;
}

// Keep compressed bytes only. No transport parsing or second encoder during
// normal operation. Both streams start at a packet boundary, even if stdout
// delivers a packet across multiple chunks.
class TransportTail {
	constructor(packets) {
		this.buffer = Buffer.allocUnsafe(packets * TS_PACKET);
		this.bytes = 0;
	}

	append(data) {
		const size = this.buffer.length;
		this.bytes += data.length;
		if (data.length > size) data = data.subarray(-size);
		const start = (this.bytes - data.length) % size;
		const written = data.copy(this.buffer, start);
		if (written < data.length) data.copy(this.buffer, 0, written);
	}

	snapshot() {
		const size = this.buffer.length;
		if (this.bytes <= size) return this.buffer.subarray(0, this.bytes);
		const end = this.bytes % size;
		const start = Math.ceil(end / TS_PACKET) * TS_PACKET;
		return Buffer.concat([this.buffer.subarray(start), this.buffer.subarray(0, end)]);
	}
}

const AUDIO_PID = VIDEO_PID + 1;
const TS_CLOCK = 90000;

function packetPid(data, i) {
	return data.readUInt16BE(i + 1) & 0x1fff;
}

// A PES header carries the 33-bit presentation timestamp in three parts.
function packetPts(data, i) {
	const pes = i + 4 + (data[i + 3] & 0x20 ? data[i + 4] + 1 : 0);
	if (pes + 14 > i + TS_PACKET || data.readUIntBE(pes, 3) !== 1 || !(data[pes + 7] & 0x80)) return;
	return ((data[pes + 9] >> 1) & 7) * 2 ** 30 + (data.readUInt16BE(pes + 10) >> 1) * 2 ** 15 +
		(data.readUInt16BE(pes + 12) >> 1);
}

// FFmpeg copies AAC and retains the input clock. Prime the replacement with
// video from the preceding keyframe, but only include audio after the exact
// last packet sent. If the clocks or history are ambiguous, join live as usual.
function recoveryPoint(history) {
	const sent = history.output.snapshot();
	if (sent.length % TS_PACKET) return;
	let audio, video;
	for (let i = sent.length - TS_PACKET; i >= 0; i -= TS_PACKET) {
		if (sent[i] !== 0x47) return;
		if (!(sent[i + 1] & 0x40)) continue;
		const pid = packetPid(sent, i);
		if (pid === AUDIO_PID && audio == null) {
			audio = packetPts(sent, i);
			if (audio == null) return;
		}
		if (pid === VIDEO_PID && video == null) {
			video = packetPts(sent, i);
			if (video == null) return;
		}
		if (audio != null && video != null) break;
	}
	// A fresh demuxer can interpret the upper half of the clock as negative.
	if (!audio || !video || Math.abs(audio - video) > TS_CLOCK / 2 || video >= 2 ** 32) return;

	const source = history.input.snapshot();
	let pat, pmt, key, lastAudio, next;
	for (let i = 0; i + TS_PACKET <= source.length; i += TS_PACKET) {
		if (source[i] !== 0x47) return;
		if (!(source[i + 1] & 0x40)) continue;
		const pid = packetPid(source, i);
		if (pid === 0) pat = source.subarray(i, i + TS_PACKET);
		if (pid === PMT_PID) pmt = source.subarray(i, i + TS_PACKET);
		if (pid === VIDEO_PID && (source[i + 3] & 0x20) && source[i + 4] && (source[i + 5] & 0x40)) {
			const pts = packetPts(source, i);
			if (pat && pmt && pts <= video && video - pts < 5 * TS_CLOCK && (lastAudio == null || lastAudio < audio)) {
				key = { pat, pmt, i, pts };
			}
		}
		if (pid !== AUDIO_PID) continue;
		const pts = packetPts(source, i);
		if (pts == null || (lastAudio != null && pts <= lastAudio)) return;
		if (lastAudio === audio) next = i;
		lastAudio = pts;
	}
	if (!key || next == null || lastAudio - audio > 3 * TS_CLOCK) return;

	const parts = [key.pat, key.pmt];
	for (let i = key.i; i < next; i += TS_PACKET) {
		if (packetPid(source, i) !== AUDIO_PID) parts.push(source.subarray(i, i + TS_PACKET));
	}
	parts.push(source.subarray(next));
	// Allow the demuxer to reach the first new audio packet during probing.
	const probe = Math.ceil((Math.max(video, audio) - key.pts) * 1000000 / TS_CLOCK) + 300000;
	return { data: Buffer.concat(parts), after: video / TS_CLOCK, probe: String(probe) };
}

// A shared encoder never sees a destination URL. Each uploader retains its
// own socket, audio conversion, keyframe join, queue limit and stop controls.
class SharedTranscode {
	constructor(input, key, args) {
		this.input = input;
		this.key = key;
		this.args = args;
		this.jobs = new Set();
	}

	start(encoder, recovery) {
		// Allow five seconds at typical streaming bitrates. Bound the two
		// histories together to less than 6.25 MiB per eligible transcode.
		this.history = encoder === 'videotoolbox' && this.input.audio === 'aac' && this.input.video === 'h264' &&
			process.platform === 'darwin' && process.arch === 'arm64' && require('os').cpus()[0]?.model === 'Apple M1' ?
			{ input: new TransportTail(32768), output: new TransportTail(2048) } : null;
		this.encoder = encoder;
		this.tsJoin = recovery ? null : undefined;
		this.offset = 0;
		let reason, priming = Boolean(recovery);
		// Retain the source clock across hardware -> CPU recovery. Starting the
		// replacement at zero makes the still-live uploaders repeat timestamps.
		const child = this.child = this.input.relay.run([
			'-nostdin', '-hide_banner', '-nostats', '-loglevel', 'warning', '-threads', '1',
			'-copyts', '-analyzeduration', recovery?.probe || '300000',
			// Let the probe read past the buffered video to the first AAC packet.
			...(recovery ? ['-probesize', String(7 * 1024 * 1024)] : []), '-f', 'mpegts', '-i', 'pipe:0',
			'-map', '0:v:0', '-map', '0:a:0',
			...this.args(encoder, recovery?.after), '-c:a', 'copy', '-f', 'mpegts', '-mpegts_copyts', '1',
			'-mpegts_start_pid', String(VIDEO_PID),
			'-mpegts_pmt_start_pid', String(PMT_PID), '-muxdelay', '0', '-flush_packets', '1', 'pipe:1',
		], 'pipe', message => { reason = message; });
		// A failed encoder can close stdin before the child exits.
		child.stdin.on('error', () => {});
		child.once('error', () => { reason = 'Could not run FFmpeg.'; });
		child.stdout.on('data', chunk => {
			if (this.child !== child) return;
			priming = false;
			this.history?.output.append(chunk);
			const offset = this.offset;
			this.offset = (offset + chunk.length) % TS_PACKET;
			for (const job of this.jobs) {
				const data = joinTransportStream(job, chunk, offset);
				if (data) this.input.relay.writeInput(job, data);
			}
		});
		child.once('close', () => {
			if (this.child !== child) return;
			// If FFmpeg rejected buffered input before producing any output,
			// give the normal live CPU join its original chance, exactly once.
			if (priming && !this.input.closed) {
				for (const job of this.jobs) job.tsJoin = undefined;
				this.start('cpu');
				return;
			}
			if (encoder !== 'cpu' && !this.input.closed) {
				const resume = this.history && recoveryPoint(this.history);
				for (const job of this.jobs) {
					job.videoEncoder = 'cpu';
					// Keep active uploaders joined for audio preceding the first
					// replacement picture. Late joiners still need their own keyframe.
					if (!resume || job.tsJoin !== null) job.tsJoin = undefined;
					this.input.relay.record(job, encoder.toUpperCase() + ' stopped. Retrying on CPU.', true);
				}
				this.start('cpu', resume);
				this.input.relay.notify();
				return;
			}
			this.fail(reason || 'Video encoder stopped. Check FFmpeg and restart the destination.');
		});
		if (recovery) child.stdin.write(recovery.data);
	}

	write(chunk, offset) {
		const pipe = this.child.stdin;
		if (!pipe.writable && !this.history) return;
		const data = joinTransportStream(this, chunk, offset);
		if (!data) return;
		this.history?.input.append(data);
		if (!pipe.writable) return;
		if (pipe.writableLength + data.length > 12 * 1024 * 1024) {
			return this.fail('Video encoder fell behind. Lower the resolution or try a different encoder.');
		}
		pipe.write(data);
	}

	fail(reason) {
		for (const job of this.jobs) this.input.relay.finish(job, reason, true);
	}

	remove(job) {
		job.transcode = null;
		if (!this.jobs.delete(job) || this.jobs.size) return;
		this.input.transcodes.delete(this.key);
		this.close();
	}

	close() {
		this.history = null;
		this.child?.kill('SIGKILL');
		this.child = null;
	}
}

class EncoderInput {
	constructor(relay, newRate, config) {
		this.relay = relay;
		this.platform = config.protocol;
		this.port = config.port;
		this.host = config.host || LOCAL;
		this.silent = !!config.silent;
		this.encrypted = !!config.passphrase;
		this.rate = newRate();
		this.jobs = new Set();
		this.transcodes = new Map();
		this.message = 'Waiting for encoder';
	}

	shareTranscode(job, args) {
		const key = [job.videoEncoder, job.output.height, job.output.kbps, job.output.fps].join('/');
		let group = this.transcodes.get(key);
		if (!group) {
			group = new SharedTranscode(this, key, args);
			this.transcodes.set(key, group);
			group.start(job.videoEncoder);
		}
		group.jobs.add(job);
		job.transcode = group;
		job.videoEncoder = group.encoder;
	}

	async listen({ url, passphrase, silent }) {
		const protocol = this.platform;
		const pull = protocol === 'rtsp' || protocol === 'srt-caller';
		const args = ['-nostdin', '-hide_banner', '-nostats', '-loglevel', 'info', '-threads', '1', '-filter_threads', '1'];
		if (pull) {
			let source;
			try { source = new URL(url); } catch (_) {}
			const rtsp = protocol === 'rtsp';
			if (!source?.hostname || source.protocol !== (rtsp ? 'rtsp:' : 'srt:') || /[\s\\#]/.test(url) || url.length > 4096) {
				throw Error('Enter a complete ' + (rtsp ? 'rtsp://' : 'srt://') + ' source URL.');
			}
			if (rtsp) args.push('-rtsp_transport', 'tcp', '-timeout', '15000000', '-protocol_whitelist', 'rtsp,tcp,rtp,udp');
			else {
				if (!source.port || source.searchParams.has('mode') && source.searchParams.get('mode') !== 'caller') {
					throw Error('Use an SRT caller URL with a port.');
				}
				args.push('-protocol_whitelist', 'srt', '-mode', 'caller', '-f', 'mpegts');
			}
			args.push('-i', url);
			this.message = 'Connecting';
		} else if (protocol === 'udp') {
			args.push('-f', 'mpegts', '-i', 'udp://' + this.host + ':' + this.port + '?localaddr=' + this.host + '&reuse=0&buffer_size=' + UDP_BUFFER);
		} else {
			if (passphrase && !/^[\x20-\x7e]{10,64}$/.test(passphrase)) throw Error('Use 10 to 64 ASCII characters for the SRT passphrase.');
			if (this.host !== LOCAL && !passphrase) throw Error('Set an SRT passphrase before receiving over the network.');
			const bonded = protocol === 'srtla';
			const port = bonded ? await srtlaReceiver(this, () => this.end('SRTLA socket failed.')) : this.port;
			if (passphrase) args.push('-passphrase', passphrase, '-enforced_encryption', '1');
			args.push('-f', 'mpegts', '-i', 'srt://' + (bonded ? LOCAL : this.host) + ':' + port + '?mode=listener&latency=200000');
		}
		if (this.closed) return;
		if (silent) args.push('-re', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo');
		args.push('-map', '0:v:0', '-map', silent ? '1:a:0' : '0:a:0', '-c:v', 'copy', '-c:a', silent ? 'aac' : 'copy',
			...(silent ? ['-shortest'] : []), '-f', 'mpegts', '-mpegts_start_pid', String(VIDEO_PID),
			'-mpegts_pmt_start_pid', String(PMT_PID), '-muxdelay', '0', '-flush_packets', '1', 'pipe:1');
		let output = false, missingVideo = false;
		const child = this.child = this.relay.run(args, 'ignore', reason => { this.reason = reason; }, line => {
			if (/^Output #0, mpegts,/.test(line)) output = true;
			if (/Address already in use|failed to bind|bind failed/i.test(line)) this.reason = 'Input port is in use';
			if (/Protocol not found|Unknown protocol/i.test(line)) this.reason = 'FFmpeg does not support this protocol';
			// FFmpeg can demux AV1 in MPEG-TS as private data. Adding silent
			// audio cannot correct a missing video mapping.
			if (/Failed to set value '0:v:0' for option 'map'|Stream map '0:v:0' matches no streams/i.test(line)) missingVideo = true;
			if (!output) return;
			if (!this.closed && /codec av1, is muxed as a private data stream/i.test(line)) {
				return this.end('This FFmpeg build cannot relay AV1 over MPEG-TS. Set the encoder to H.264 and reconnect.');
			}
			const video = /Video: (\w+).+?, (\d+)x(\d+)\b/.exec(line);
			const audio = /Audio: (\w+)/.exec(line);
			if (video) {
				this.video = video[1];
				this.format = { width: +video[2], height: +video[3], fps: Number(/([\d.]+) fps/.exec(line)?.[1]) || null };
			}
			if (audio) this.audio = audio[1];
		});
		child.stdout.on('data', chunk => {
			if (this.closed) return;
			const offset = this.rate.bytes % TS_PACKET;
			this.rate.add(chunk.length);
			if (this.message !== 'Receiving' && this.video && this.audio) {
				this.message = 'Receiving';
				this.relay.notify();
			}
			for (const group of this.transcodes.values()) group.write(chunk, offset);
			for (const job of this.jobs) {
				if (job.transcode) continue;
				const data = joinTransportStream(job, chunk, offset);
				if (data) this.relay.writeInput(job, data);
			}
		});
		child.once('error', () => this.end('Could not run FFmpeg.'));
		child.once('close', code => {
			if (this.closed) return;
			if (this.reason === 'A required audio or video track is missing') {
				if (missingVideo) return this.end('No supported video track found. Set the encoder to H.264 and reconnect.');
				return this.end('Missing audio or video. For a video-only feed, select Use silent audio.');
			}
			this.end(code && this.reason ? this.reason + '.' :
				this.rate.bytes ? 'Source ended' : 'Check the input address, video and audio tracks, and FFmpeg support.');
		});
		this.monitor = setInterval(() => {
			if (this.rate.last != null && performance.now() - this.rate.last > 15000) this.end('Input timed out.');
		}, 2000);
	}

	end(message) {
		if (this.closed) return;
		this.close();
		this.message = message;
		this.relay.writeLog(this.platform + ' input | ' + message, message !== 'Source ended');
		this.relay.endRtmpJobs(this, message === 'Source ended' ? '' : message);
		this.relay.notify();
	}

	close() {
		this.closed = true;
		for (const group of this.transcodes.values()) group.close();
		clearInterval(this.monitor);
		this.closeSockets?.();
		this.activeLinks = null;
		this.child?.kill('SIGKILL');
	}
}

async function openEncoder(relay, config, newRate) {
	const { protocol, port, host } = config;
	if (!INPUTS.includes(protocol)) throw Error('Choose an input protocol.');
	if (!['rtsp', 'srt-caller'].includes(protocol) && (!Number.isInteger(port) || port < 1024 || port > 65535)) {
		throw Error('Choose a port from 1024 through 65535.');
	}
	if (host && !encoderAddresses().includes(host)) throw Error('Choose an available network interface.');
	const input = protocol === 'whip' ? new (require('./whip-input').WhipInput)(relay, newRate, port) :
		new EncoderInput(relay, newRate, config);
	try {
		await input.listen(config);
		return input;
	} catch (error) {
		input.close();
		if (error.code) throw Error('Could not open the input. Check the port and network interface.');
		throw error;
	}
}

module.exports = { openEncoder, encoderAddresses };
