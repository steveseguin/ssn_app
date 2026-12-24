'use strict';

const http = require('http');
const { randomUUID } = require('crypto');
const Flv = require('node-media-server/src/protocol/flv');
const { parseH264Sps } = require('node-media-server/src/protocol/sps_info');
const { RTCPeerConnection, useH264, useOPUS, useSdesMid, useSdesRTPStreamId } = require('werift');
const { InputVideoRate } = require('./input-video-rate');

function tag(type, dts, data) {
	return Flv.createMessage({ codec_type: type, dts, size: data.length, data });
}

// Enhanced FLV carries Opus into FFmpeg unchanged. An RTMP destination
// converts only the audio to AAC. A WHIP destination can copy both tracks.
const OPUS_HEADER = tag(8, 0, Buffer.from('904f7075734f707573486561640102000080bb0000000000', 'hex'));
const OPUS_PACKET = Buffer.from('914f707573', 'hex');

function configuration(sps, pps) {
	const header = Buffer.from([0x17, 0, 0, 0, 0, 1, sps[1], sps[2], sps[3], 255, 225, 0, 0]);
	header.writeUInt16BE(sps.length, 11);
	const tail = Buffer.from([1, 0, 0]);
	tail.writeUInt16BE(pps.length, 1);
	return tag(9, 0, Buffer.concat([header, sps, tail, pps]));
}

// RTP timestamps have separate random origins and wrap at 32 bits.
function timeMs(clock, timestamp, frequency, started) {
	if (clock.last == null) clock.time = performance.now() - started;
	else clock.time += ((timestamp - clock.last) | 0) / frequency;
	clock.last = timestamp;
	return Math.max(0, Math.round(clock.time));
}

class WhipLayer {
	constructor(input, id) {
		this.parent = input;
		this.id = id;
		this.platform = 'whip';
		this.video = 'h264';
		this.audio = 'opus';
		this.jobs = new Set();
		this.rate = input.newRate();
		this.videoRate = new InputVideoRate();
		this.sequenceGaps = 0;
		this.clock = {};
		this.resetFrame();
	}

	resetFrame() {
		this.parts = [];
		this.bytes = 0;
		this.fragment = null;
		this.keyframe = false;
	}

	nal(data) {
		const type = data[0] & 31;
		if (type === 7 && data.length >= 4 && data.length <= 65535) {
			this.sps = data;
			this.format = parseH264Sps(data);
		}
		if (type === 8 && data.length <= 65535) this.pps = data;
		if (type === 5) this.keyframe = true;
		const size = Buffer.alloc(4);
		size.writeUInt32BE(data.length);
		this.parts.push(size, data);
	}

	// OBS sends single NALs, aggregation packets (STAP-A) and fragmented
	// slices (FU-A). Assemble each frame once, even with multiple outputs.
	receiveVideo({ header, payload }) {
		const { timestamp, sequenceNumber, marker } = header;
		// Late retransmissions must not rewind an already delivered frame.
		if (this.next != null && ((sequenceNumber - this.next) & 65535) > 32767) return;
		this.rate.add(payload.length);
		if (this.timestamp !== timestamp) {
			this.resetFrame();
			this.timestamp = timestamp;
			this.broken = false;
		}
		if (this.next != null && sequenceNumber !== this.next) {
			this.sequenceGaps++;
			this.broken = true;
		}
		this.next = (sequenceNumber + 1) & 65535;
		this.bytes += payload.length;
		if (this.broken || !payload.length || this.bytes > 8 * 1024 * 1024 || this.parts.length > 8192) return;
		const type = payload[0] & 31;
		if (type === 28 && payload.length > 2) {
			if (payload[1] & 128) this.fragment = [Buffer.from([(payload[0] & 224) | (payload[1] & 31)])];
			if (!this.fragment || this.fragment.length > 8192) return;
			this.fragment.push(payload.subarray(2));
			if (payload[1] & 64) {
				this.nal(Buffer.concat(this.fragment));
				this.fragment = null;
			}
		} else if (type === 24) {
			for (let p = 1; p + 2 <= payload.length;) {
				const length = payload.readUInt16BE(p);
				p += 2;
				if (!length || p + length > payload.length) return;
				this.nal(payload.subarray(p, p + length));
				p += length;
			}
		} else if (type > 0 && type < 24) this.nal(payload);
		if (!marker || this.fragment || !this.parts.length) return;
		this.ssrc = header.ssrc;
		this.lastFrame = performance.now();
		this.videoRate.add(this.bytes, this.format);
		const time = timeMs(this.clock, timestamp, 90, this.parent.started);
		if (this.keyframe && this.sps && this.pps && this.format?.height) {
			this.header = configuration(this.sps, this.pps);
			this.parent.update();
		}
		if (this.header && this.jobs.size) {
			const frame = tag(9, time, Buffer.concat([Buffer.from([this.keyframe ? 23 : 39, 1, 0, 0, 0]), ...this.parts]));
			for (const job of this.jobs) {
				if (job.waitForKeyframe) {
					if (!this.keyframe) continue;
					this.parent.relay.writeInput(job, this.header);
					job.waitForKeyframe = false;
				}
				this.parent.relay.writeInput(job, frame);
			}
		}
		this.resetFrame();
	}

	addJob(job) {
		job.waitForKeyframe = true;
		this.parent.relay.writeInput(job, Flv.createHeader(true, true));
		this.parent.relay.writeInput(job, OPUS_HEADER);
		// A shared tab can go many seconds without another keyframe after joining.
		this.parent.studioReceiver?.sendRtcpPLI(this.ssrc).catch(() => {});
	}
}

class WhipInput {
	constructor(relay, newRate, port) {
		this.relay = relay;
		this.newRate = newRate;
		this.port = port;
		this.platform = 'whip';
		this.video = 'h264';
		this.audio = 'opus';
		this.secret = randomUUID();
		this.layers = new Map();
		this.interrupted = new Set();
		this.message = 'Waiting for OBS';
		this.rate = newRate();
	}

	available() {
		return [...this.layers.values()].filter(layer => layer.header && this.audioClock?.last != null &&
			performance.now() - layer.lastFrame < 5000).sort((a, b) => b.format.height - a.format.height);
	}

	update() {
		const rows = this.available();
		for (const old of this.interrupted) {
			const match = rows.find(layer => layer.format.height === old.format.height);
			if (!match && old.jobs.size) continue;
			this.interrupted.delete(old);
			for (const job of old.jobs) {
				job.input = match;
				match.jobs.add(job);
			}
			old.jobs.clear();
		}
		const label = rows.map(layer => layer.format.height).join(',');
		if (!label || label === this.label) return;
		this.label = label;
		this.format = rows[0].format;
		this.message = 'Receiving';
		this.relay.notify();
	}

	receive(track, packet) {
		this.rate.add(packet.payload.length);
		if (track.kind === 'audio') {
			this.lastAudio = performance.now();
			const time = timeMs(this.audioClock, packet.header.timestamp, 48, this.started);
			const frame = tag(8, time, Buffer.concat([OPUS_PACKET, packet.payload]));
			for (const layer of this.layers.values()) {
				for (const job of layer.jobs) if (!job.waitForKeyframe) this.relay.writeInput(job, frame);
			}
			if (!this.label) this.update();
			return;
		}
		const id = track.rid || String(packet.header.ssrc);
		if (!this.layers.has(id) && this.layers.size < 4) this.layers.set(id, new WhipLayer(this, id));
		this.layers.get(id)?.receiveVideo(packet);
	}

	async listen() {
		this.server = http.createServer({ requestTimeout: 10000 }, (req, res) => {
			this.handle(req, res).catch(() => {
				if (!res.headersSent) res.writeHead(400);
				res.end();
			});
		});
		this.server.maxConnections = 8;
		await new Promise((resolve, reject) => {
			this.server.once('error', reject);
			this.server.listen(this.port, '127.0.0.1', resolve);
		});
	}

	async handle(req, res) {
		const resource = /^\/whip\/[0-9a-f-]{36}$/.test(req.url);
		const studio = req.headers.origin === 'https://vdo.ninja';
		// Studio's publisher sends the bearer on POST and DELETE, never on preflight.
		res.setHeader('Vary', 'Origin');
		if (studio && (req.url === '/whip' || resource)) {
			res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
			res.setHeader('Access-Control-Expose-Headers', 'Location');
			if (req.method === 'OPTIONS') {
				const method = resource ? 'DELETE' : 'POST';
				if (req.headers['access-control-request-method'] !== method) return res.writeHead(405).end();
				res.setHeader('Access-Control-Allow-Methods', method);
				res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
				if (req.headers['access-control-request-private-network'] === 'true') {
					res.setHeader('Access-Control-Allow-Private-Network', 'true');
				}
				return res.writeHead(204).end();
			}
		}
		if (req.headers.authorization !== 'Bearer ' + this.secret) return res.writeHead(401).end();
		if (req.method === 'DELETE' && resource) {
			if (this.peer && req.url === this.location) this.disconnect();
			return res.writeHead(200, { 'Content-Length': 0 }).end();
		}
		if (req.url !== '/whip' || req.method !== 'POST') return res.writeHead(404).end();
		if (req.headers['content-type']?.split(';')[0] !== 'application/sdp') return res.writeHead(415).end();
		let offer = '';
		for await (const chunk of req) {
			offer += chunk;
			if (offer.length > 65536) return res.writeHead(413).end();
		}
		if (this.peer || !this.server.listening) return res.writeHead(409).end();
		const h264 = /^a=rtpmap:(\d+) H264\/90000/im.exec(offer);
		const ridCount = (offer.match(/^a=rid:/gm) || []).length;
		if (!h264 || !/^a=rtpmap:\d+ opus\/48000/im.test(offer) || (offer.match(/^m=/gm) || []).length !== 2 ||
			ridCount > 4) {
			this.message = 'Use H.264 and Opus with up to four layers.';
			this.relay.notify();
			return res.writeHead(406).end();
		}
		const parameters = offer.split(/\r?\n/).find(line => line.startsWith('a=fmtp:' + h264[1] + ' '))?.split(' ').slice(1).join(' ');
		const peer = this.peer = new RTCPeerConnection({
			// Electron's Node crypto supports AES-GCM but lacks ChaCha20-Poly1305.
			dtls: { cipherSuites: [0xc02b, 0xc02f] },
			iceServers: [], iceUseDefaultStunServer: false, iceUseIpv6: false, iceUseTcp: false, iceTcpPassive: false,
			iceInterfaceAddresses: { udp4: '127.0.0.1' }, iceAdditionalHostAddresses: ['127.0.0.1'],
			codecs: { video: [useH264(parameters ? { parameters } : {})], audio: [useOPUS()] },
			// Single-layer OBS sends RID "0" without declaring it. Let werift
			// route by SSRC unless the offer actually declares layer IDs.
			headerExtensions: { video: ridCount ? [useSdesMid(), useSdesRTPStreamId()] : [useSdesMid()], audio: [useSdesMid()] },
		});
		this.started = performance.now();
		this.lastAudio = this.started;
		this.audioClock = {};
		this.rate.reset();
		this.location = '/whip/' + randomUUID();
		peer.connectionStateChange.subscribe(state => {
			if (peer !== this.peer) return;
			if (state === 'connected') {
				// OBS sends all layers over the same socket. Their combined
				// keyframe burst can overflow the 64 KiB Windows default.
				for (const ice of peer.iceTransports) {
					const socket = ice.connection.nominated?.protocol?.transport?.socket;
					try { socket?.setRecvBufferSize(4 * 1024 * 1024); } catch (_) {}
				}
			}
			if (state === 'failed') this.disconnect('WHIP connection lost.', true);
			else if (state === 'closed') this.disconnect();
		});
		this.monitor = setInterval(() => {
			const now = performance.now();
			if (now - this.lastAudio > 15000) return this.disconnect('WHIP audio timed out. Check Opus in OBS.', true);
			if (now - this.started > 15000 && ![...this.layers.values()].some(layer => layer.header && now - layer.lastFrame < 15000)) {
				return this.disconnect('WHIP video timed out. Check H.264 in OBS.', true);
			}
			this.update();
			if (![...this.layers.values()].some(layer => now - layer.lastFrame < 1000)) return;
			for (const layer of this.layers.values()) {
				if (now - layer.lastFrame < 5000) continue;
				for (const job of layer.jobs) {
					if (!job.waitingToReconnect && !this.relay.retryUpload(job, 'WHIP layer stopped') && now - layer.lastFrame > 15000) {
						this.relay.finish(job, 'WHIP layer stopped. Choose an available resolution or Auto source.', true);
					}
				}
			}
		}, 2000);
		try {
			await peer.setRemoteDescription({ type: 'offer', sdp: offer });
			// One OBS video transceiver has one receiver track per simulcast RID.
			for (const receiver of peer.getReceivers()) {
				for (const track of receiver.tracks) {
					track.onReceiveRtp.subscribe(packet => {
						if (this.peer === peer) this.receive(track, packet);
					});
				}
			}
			await peer.setLocalDescription(await peer.createAnswer());
			if (peer !== this.peer) return res.writeHead(410).end();
			if (studio) this.studioReceiver = peer.getReceivers().find(receiver => receiver.kind === 'video');
			const answer = peer.localDescription.sdp;
			res.writeHead(201, { 'Content-Type': 'application/sdp', 'Content-Length': Buffer.byteLength(answer), Location: this.location }).end(answer);
		} catch (_) {
			if (peer === this.peer) this.disconnect('Could not negotiate WHIP. Use H.264 video and Opus audio.');
			res.writeHead(400).end();
		}
	}

	disconnect(error, retry = false) {
		clearInterval(this.monitor);
		const peer = this.peer;
		this.peer = null;
		this.studioReceiver = null;
		peer?.close().catch(() => {});
		if (!retry) {
			for (const layer of this.interrupted) this.relay.endRtmpJobs(layer, error);
			this.interrupted.clear();
		}
		for (const layer of this.layers.values()) {
			if (retry && layer.jobs.size) {
				this.relay.waitForEncoder(layer);
				if (layer.jobs.size) this.interrupted.add(layer);
			} else this.relay.endRtmpJobs(layer, error);
		}
		this.layers.clear();
		this.label = '';
		this.format = null;
		this.message = error || 'Waiting for OBS';
		this.relay.notify();
	}

	close() {
		this.server?.close();
		this.server?.closeAllConnections();
		this.disconnect();
	}
}

module.exports = { WhipInput };
