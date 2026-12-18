'use strict';

const { createInterface } = require('readline');

// FFmpeg closes its SRT socket as soon as the muxer finishes. A last keyframe
// can still be in the send queue then. Use a stream-copy transport so we can
// flush the final MPEG-TS packets and allow delivery before closing the socket.
class SrtOutput {
	constructor(source, connection, run, progress, failed) {
		const [address, passphrase] = connection.split('\n');
		this.connected = false;
		this.source = source;
		// A destination can be armed long before OBS starts.
		source.once('data', first => {
			if (this.closed) return;
			const sender = this.sender = run([
				'-nostdin', '-hide_banner', '-nostats', '-loglevel', 'warning', '-progress', 'pipe:1',
				'-f', 'data', '-raw_packet_size', '1316', '-probesize', '32', '-i', 'pipe:0',
				'-map', '0:0', '-c', 'copy', '-flush_packets', '1', '-rw_timeout', '10000000',
				...(passphrase ? ['-passphrase', passphrase, '-enforced_encryption', '1'] : []),
				'-f', 'data', address,
			], 'pipe', () => {});
			createInterface({ input: sender.stdout }).on('line', line => {
				const size = /^total_size=(\d+)$/.exec(line);
				if (this.closed || !size || !Number(size[1])) return;
				this.connected = true;
				progress(Number(size[1]));
			});
			this.done = new Promise(resolve => {
				sender.once('error', () => sender.kill());
				sender.stdin.on('error', () => sender.kill());
				sender.once('close', code => {
					resolve();
					if (!this.closed && (!this.ending || code !== 0)) failed(sender.mediaError || 'SRT connection failed', code);
				});
			});
			sender.stdin.write(first);
			source.pipe(sender.stdin, { end: false });
		});
	}

	drain() {
		if (!this.sender || this.closed) return;
		// Pad with null transport packets, never with repeated audio or video.
		const padding = Buffer.alloc(1316 * 2, 0xff);
		for (let offset = 0; offset < padding.length; offset += 188) padding.set([0x47, 0x1f, 0xff, 0x10], offset);
		this.sender.stdin.write(padding, error => {
			if (error || this.closed) return;
			this.timer = setTimeout(() => {
				this.ending = true;
				this.sender.stdin.end();
			}, 500);
		});
		return this.done;
	}

	close() {
		this.closed = true;
		clearTimeout(this.timer);
		if (!this.sender) return;
		this.source.unpipe(this.sender.stdin);
		this.sender.kill('SIGKILL');
	}
}

module.exports = { SrtOutput };
