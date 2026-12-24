'use strict';

const net = require('net');
// Only use the RTMP and FLV protocol handlers. SSApp owns the listening socket.
const Rtmp = require('node-media-server/src/protocol/rtmp');
const Flv = require('node-media-server/src/protocol/flv');
const Packet = require('node-media-server/src/core/avpacket');
const { parseH264Sps } = require('node-media-server/src/protocol/sps_info');
const { InputVideoRate } = require('./input-video-rate');

const MISSING_MEDIA = 'Set the encoder to H.264 video and AAC audio, then reconnect.';

class RtmpInput {
	constructor(relay, rate) {
		this.relay = relay;
		this.key = 'rtmp-input';
		this.platform = 'rtmp';
		this.rate = rate;
		this.jobs = new Set();
		this.sockets = new Set();
		this.server = null;
		this.publisher = null;
		this.message = '';
	}

	get hasMedia() {
		return !!(this.videoStarted && this.videoHeader && this.audioHeader);
	}

	async listen(port, secret) {
		const server = net.createServer(socket => this.accept(socket, secret));
		server.maxConnections = 4;
		this.server = server;
		try {
			await new Promise((resolve, reject) => {
				const closed = () => reject(Error('RTMP input was disabled.'));
				server.once('close', closed);
				server.once('error', reject);
				server.listen(port, '127.0.0.1', () => {
					server.removeListener('close', closed);
					server.removeListener('error', reject);
					resolve();
				});
			});
		} catch (error) {
			this.server = null;
			throw Error(error.code === 'EADDRINUSE' ? 'RTMP port is already in use. Choose another port.' : 'Could not open the local RTMP port.');
		}
		server.on('error', () => {
			this.relay.disableRtmp();
			this.relay.inputLog('RTMP listener stopped after a socket error.', true);
		});
	}

	accept(socket, secret) {
		const protocol = new Rtmp();
		let rejected = false;
		this.sockets.add(socket);
		socket.setTimeout(15000, () => {
			if (this.publisher === socket) this.failure = 'Encoder timed out. Reconnect the encoder.';
			socket.destroy();
		});
		protocol.onOutputCallback = buffer => { if (!socket.destroyed) socket.write(buffer); };
		protocol.onPlay = () => socket.destroy();
		protocol.onPublish = request => {
			if (rejected || socket.destroyed) return;
			if (protocol.streamApp !== 'live' || request.streamName !== secret || this.publisher || !this.server) {
				rejected = true;
				protocol.sendStatusMessage(protocol.parserPacket.header.stream_id, 'error', 'NetStream.Publish.BadName', 'Check the stream key and stop any other encoder.');
				socket.end();
				const reason = this.publisher ? 'An encoder is already connected.' : 'Encoder rejected. Check the server URL and stream key.';
				if (!this.publisher) this.message = reason;
				this.relay.inputLog(reason, true);
				return;
			}
			this.publisher = socket;
			this.rate.reset();
			this.videoRate = new InputVideoRate();
			this.videoStarted = false;
			this.format = null;
			this.audioHeader = this.videoHeader = null;
			this.message = 'Waiting for H.264 and AAC';
			this.relay.inputLog('Encoder connected');
			Rtmp.prototype.onPublish.call(protocol, request);
			this.trackTimeout = setTimeout(() => {
				if (!this.hasMedia) this.rejectMedia(socket);
			}, 15000);
		};
		protocol.onDeleteStream = () => { if (socket === this.publisher) socket.end(); };
		protocol.onPacketCallback = packet => {
			if (socket === this.publisher && !socket.destroyed) this.receive(socket, packet);
		};
		socket.on('data', data => {
			if (rejected) return;
			try {
				if (protocol.parserData(data)) socket.destroy();
			} catch (_) { socket.destroy(); }
		});
		socket.on('error', () => socket.destroy());
		socket.once('close', hadError => {
			this.sockets.delete(socket);
			if (socket !== this.publisher) return;
			clearTimeout(this.trackTimeout);
			this.publisher = null;
			if ((hadError || this.failure) && this.hasMedia && this.jobs.size && this.failure !== MISSING_MEDIA) {
				this.failure = null;
				this.message = 'Waiting for encoder to reconnect';
				this.relay.waitForEncoder(this);
				this.relay.inputLog(this.message);
				return;
			}
			const error = this.failure || (this.hasMedia ? '' : MISSING_MEDIA);
			this.message = error;
			this.failure = null;
			this.relay.endRtmpJobs(this, error);
			this.relay.inputLog(error || 'Source ended', !!error);
		});
	}

	rejectMedia(socket) {
		this.failure = MISSING_MEDIA;
		socket.destroy();
	}

	receive(socket, packet) {
		if (packet.codec_type !== 8 && packet.codec_type !== 9) return;
		if ((packet.codec_type === 8 && packet.codec_id !== 10) || (packet.codec_type === 9 && packet.codec_id !== 7)) {
			return this.rejectMedia(socket);
		}
		// Count the FLV tag header and trailer without copying idle media.
		this.rate.add(packet.size + 15);
		if (packet.codec_type === 9 && packet.data[1] === 1) this.videoRate.add(packet.size - 5, this.format);
		const header = packet.flags === Packet.FLAG_AUDIO_SEQUENCE_HEADER || packet.flags === Packet.FLAG_VIDEO_SEQUENCE_HEADER;
		let tag = header || this.jobs.size ? Flv.createMessage(packet) : null;
		if (packet.flags === Packet.FLAG_AUDIO_SEQUENCE_HEADER) this.audioHeader = tag;
		if (packet.flags === Packet.FLAG_VIDEO_SEQUENCE_HEADER) {
			this.videoHeader = tag;
			// The AVC configuration record begins five bytes into the FLV video payload.
			if (packet.size >= 13) {
				const end = Math.min(packet.size, 13 + packet.data.readUInt16BE(11));
				this.format = parseH264Sps(packet.data.subarray(13, end));
			}
		}
		const keyframe = packet.flags === Packet.FLAG_VIDEO_KEYFRAME && packet.data[1] === 1;
		if (keyframe) this.videoStarted = true;
		if (this.hasMedia && this.message !== 'Receiving') {
			this.message = 'Receiving';
			this.relay.inputLog('Receiving H.264 and AAC');
			// Only the first ready frame of a new publisher can start outputs.
			this.relay.startRtmpDestinations(this);
			if (!tag && this.jobs.size) tag = Flv.createMessage(packet);
		}
		for (const job of this.jobs) {
			if (job.waitForKeyframe) {
				if (!keyframe || !this.videoHeader || !this.audioHeader) continue;
				this.writeHeaders(job);
				job.waitForKeyframe = false;
			}
			this.relay.writeInput(job, tag);
		}
	}

	writeHeaders(job) {
		if (this.videoHeader) this.relay.writeInput(job, this.videoHeader);
		if (this.audioHeader) this.relay.writeInput(job, this.audioHeader);
	}

	addJob(job) {
		this.relay.writeInput(job, Flv.createHeader(true, true));
		job.waitForKeyframe = !!(this.publisher && this.videoStarted);
		if (this.publisher && !job.waitForKeyframe) this.writeHeaders(job);
	}

	close() {
		clearTimeout(this.trackTimeout);
		this.publisher = null;
		this.server?.close();
		this.server = null;
		for (const socket of this.sockets) socket.destroy();
	}
}

module.exports = { RtmpInput };
