'use strict';

const Flv = require('node-media-server/src/protocol/flv');
const {
	RTCPeerConnection, MediaStreamTrack, H264Packetizer, OpusPacketizer,
	parseAvcDecoderConfigurationRecord, useH264, useOPUS,
} = require('werift');

// The endpoint and bearer token stay in the main process. Only the media pipe
// goes to FFmpeg. Never include SDP or provider responses in the activity log.
class WhipOutput {
	constructor(stream, endpoint, token, ready, fail) {
		this.stream = stream;
		this.endpoint = endpoint;
		this.managed = typeof endpoint === 'function';
		this.headers = token ? { Authorization: 'Bearer ' + token } : {};
		this.controller = new AbortController();
		this.ready = ready;
		this.fail = fail;
		this.audio = new MediaStreamTrack({ kind: 'audio' });
		this.video = new MediaStreamTrack({ kind: 'video' });
		this.opus = new OpusPacketizer();
		const flv = new Flv();
		flv.onPacketCallback = packet => this.packet(packet);
		stream.on('data', chunk => {
			if (this.closed) return;
			try {
				if (!flv.parserData(chunk)) {
					if (this.connected) this.sendPending();
					return;
				}
			} catch (_) {}
			fail('WHIP requires H.264 and Opus. Try Transcode with a recent FFmpeg build.');
		});
		stream.on('error', () => fail('WHIP media pipe stopped.'));
	}

	async connect(profile) {
		if (typeof this.endpoint === 'function') {
			if (this.preparing) return;
			this.preparing = true;
			try {
				this.endpoint = await this.endpoint(this.controller.signal);
			} catch (error) {
				if (!this.closed) this.fail(error.message);
				return;
			}
			if (this.closed) return;
		}
		this.timer = setTimeout(() => this.fail('WHIP connection timed out.'), 20000);
		const local = ['127.0.0.1', 'localhost'].includes(new URL(this.endpoint).hostname);
		const peer = this.peer = new RTCPeerConnection({
			dtls: { cipherSuites: [0xc02b, 0xc02f] }, // AES-GCM in Electron
			iceServers: [], iceUseDefaultStunServer: false, iceUseTcp: false, iceTcpPassive: false,
			...(local && { iceAdditionalHostAddresses: ['127.0.0.1'] }),
			codecs: { video: [useH264({ parameters: 'packetization-mode=1;level-asymmetry-allowed=1;profile-level-id=' + profile })],
				audio: [useOPUS()] },
		});
		peer.addTransceiver(this.audio, { direction: 'sendonly' });
		peer.addTransceiver(this.video, { direction: 'sendonly' });
		peer.connectionStateChange.subscribe(state => {
			if (this.closed) return;
			if (state === 'connected') {
				clearTimeout(this.timer);
				clearTimeout(this.disconnected);
				if (this.connected) return;
				this.connected = true;
				this.ready();
				this.sendPending();
			}
			if (state === 'disconnected') {
				clearTimeout(this.disconnected);
				this.disconnected = setTimeout(() => this.fail('WHIP connection lost.'), 5000);
			}
			if (state === 'failed' || state === 'closed') this.fail('WHIP connection lost.');
		});
		await peer.setLocalDescription(await peer.createOffer());
		const res = await fetch(this.endpoint, {
			method: 'POST', redirect: 'error', signal: this.controller.signal,
			headers: { ...this.headers, 'Content-Type': 'application/sdp', Accept: 'application/sdp' },
			body: peer.localDescription.sdp,
		});
		if (!res.ok) {
			await res.body?.cancel();
			if (this.managed) return this.fail('Meshcast declined this start. Review the stream and try again.');
			return this.fail('WHIP server returned HTTP ' + res.status + '. Check the endpoint and bearer token.');
		}
		const location = res.headers.get('location');
		if (location) {
			const session = new URL(location, this.endpoint);
			if (session.origin === new URL(this.endpoint).origin) this.session = session;
		}
		const sdp = await res.text();
		if (this.closed) return;
		if (!/^m=video [1-9]/m.test(sdp) || !/^m=audio [1-9]/m.test(sdp)) {
			return this.fail('WHIP server declined video or audio. Try H.264 Transcode.');
		}
		await peer.setRemoteDescription({ type: 'answer', sdp });
	}

	packet({ codec_type: type, data, size, dts }) {
		if (this.closed) return;
		if (type === 9 && data[1] === 0) {
			const config = parseAvcDecoderConfigurationRecord(Buffer.from(data.subarray(5, size)));
			this.h264 = new H264Packetizer({ ...config, inputFormat: 'length-prefixed' });
			if (!this.peer) {
				this.pending = [];
				this.stream.pause();
				this.connect(data.subarray(6, 9).toString('hex')).catch(() => {
					if (!this.closed) this.fail('Could not connect to WHIP. Check the server and its video requirements.');
				});
			}
			return;
		}
		if (!this.pending || !((type === 9 && data[1] === 1) || (type === 8 && data[0] === 0x91))) return;
		// FLV reuses its tag buffer. RTP send and retransmit can outlive this callback.
		this.pending.push({ type, data: Buffer.from(data.subarray(0, size)), dts, h264: this.h264 });
	}

	// FFmpeg can fill a pipe while WHIP negotiates. Pace the first frames
	// as well as subsequent bursts, keeping at most one pipe chunk queued.
	sendPending() {
		if (this.closed) return;
		try {
			while (this.pending.length) {
				const { type, data, dts, h264 } = this.pending[0];
				const now = performance.now();
				this.origin ??= now - dts;
				const delay = this.origin + dts - now;
				if (Math.abs(delay) > 250) this.origin = now - dts;
				else if (delay > 3) {
					this.stream.pause();
					this.pace = setTimeout(() => this.sendPending(), delay);
					return;
				}
				this.pending.shift();
				if (type === 9) {
					const pts = dts + data.readIntBE(2, 3);
					const packets = h264.packetize(data.subarray(5), (pts * 90) >>> 0, { isKeyframe: data[0] === 23 });
					for (const packet of packets) this.video.writeRtp(packet);
				} else {
					for (const packet of this.opus.packetize(data.subarray(5), (dts * 48) >>> 0)) this.audio.writeRtp(packet);
				}
			}
			this.stream.resume();
		} catch (_) {
			this.fail('Could not send WHIP media. Try H.264 Transcode.');
		}
	}

	// Poll only when an operator asks for diagnostics. ICE candidates and
	// transport addresses never leave the peer.
	async stats() {
		const peer = this.peer;
		const summary = { state: peer?.connectionState || 'waiting' };
		if (!this.connected || this.closed) return summary;
		try {
			const report = await peer.getStats();
			for (const row of report.values()) {
				if (row.kind !== 'audio' && row.kind !== 'video') continue;
				if (row.type === 'outbound-rtp') {
					(summary[row.kind] ??= {}).packetsSent = row.packetsSent;
				} else if (row.type === 'remote-inbound-rtp') {
					const track = summary[row.kind] ??= {};
					track.packetsLost = row.packetsLost;
					if (Number.isFinite(row.fractionLost)) track.lossPercent = Math.round(row.fractionLost * 10000) / 100;
					if (Number.isFinite(row.roundTripTime)) track.roundTripMs = Math.round(row.roundTripTime * 1000);
				}
			}
		} catch (_) {}
		return summary;
	}

	close() {
		if (this.closed) return;
		this.closed = true;
		clearTimeout(this.pace);
		clearTimeout(this.timer);
		clearTimeout(this.disconnected);
		this.stream.resume();
		this.controller.abort();
		this.peer?.close().catch(() => {});
		this.audio.stop();
		this.video.stop();
		if (this.session) {
			fetch(this.session, { method: 'DELETE', redirect: 'error', headers: this.headers, signal: AbortSignal.timeout(3000) })
				.then(response => response.body?.cancel()).catch(() => {});
		}
	}
}

module.exports = { WhipOutput };
