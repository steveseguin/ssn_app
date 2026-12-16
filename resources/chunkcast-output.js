'use strict';

const { spawn } = require('child_process');
const { randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const { createInterface } = require('readline');
const { app, MessageChannelMain, WebContentsView } = require('electron');

const MAX_FRAGMENT = 8 * 1024 * 1024;
// Only surface known SDK failures. Never put raw helper output or a signed link in the log.
const NATIVE_ERRORS = new Map([
	['expected fragmented MP4 with H.264 video, AAC-LC audio or both', 'format-error'],
	['no complete startup fragment (video requires an H.264 keyframe)', 'fragment-error'],
	['expected fragmented MP4 with H.264 video and optional AAC-LC audio', 'format-error'],
	['no complete H.264 keyframe fragment', 'fragment-error'],
	['Chunkcast connection failed after retries', 'connect-error'],
]);
const PUBLISHER = path.join(__dirname, 'chunkcast', 'publisher.html');
const NATIVE = path.join(app.isPackaged
	? path.join(process.resourcesPath, 'app.asar.unpacked', 'chunkcast')
	: path.join(__dirname, '..', 'build', 'chunkcast', process.platform + '-' + process.arch),
	process.platform === 'win32' ? 'chunkcast-publish.exe' : 'chunkcast-publish');

// FFmpeg pipe reads can split a box anywhere. Only send complete initialization
// and media pairs to the SDK so each signed fragment is also a replay boundary.
async function* fragments(stream) {
	const header = Buffer.alloc(8);
	let first = true;
	let prefix, box, used = 0;
	for await (const bytes of stream) {
		let offset = 0;
		while (offset < bytes.length) {
			if (!box) {
				const count = bytes.copy(header, used, offset, offset + 8 - used);
				offset += count;
				used += count;
				if (used < 8) continue;
				const type = header.toString('ascii', 4, 8);
				const expected = first ? (prefix ? 'moov' : 'ftyp') : (prefix ? 'mdat' : 'moof');
				const size = header.readUInt32BE();
				const prefixSize = prefix?.length || 0;
				if (type !== expected || size < 8 || prefixSize + size > (first ? 1024 * 1024 : MAX_FRAGMENT)) {
					throw Error('Invalid FFmpeg fragment');
				}
				// Write mdat directly into the final pair. Use an exact-size
				// backing store so IPC never serializes a shared Node buffer pool.
				box = Buffer.allocUnsafeSlow(prefixSize + size);
				if (prefix) prefix.copy(box);
				header.copy(box, prefixSize);
				used += prefixSize;
			}
			const count = bytes.copy(box, used, offset, offset + box.length - used);
			offset += count;
			used += count;
			if (used !== box.length) continue;
			if (!prefix) prefix = box;
			else {
				yield box;
				first = false;
				prefix = null;
			}
			box = null;
			used = 0;
		}
	}
	if (used || prefix) throw Error('Incomplete FFmpeg fragment');
}

function viewerLink(value) {
	const url = new URL(value);
	const signature = new URLSearchParams(url.hash.slice(1));
	if (url.origin !== 'https://chunkcast.com' || url.pathname !== '/watch.html' || url.username || url.password ||
		!url.searchParams.get('room') || url.searchParams.get('sig') !== '1' ||
		!signature.get('pk') || !signature.get('alg') || !signature.get('sid')) throw Error('Invalid viewer link');
	return url.href;
}

// Pick the publisher once. Replacing a running publisher would also replace
// its one-time identity and invalidate the link viewers already have.
class ChunkcastOutput {
	constructor(stream, changed, failed) {
		this.changed = changed;
		this.failed = failed;
		this.connected = false;
		this.reconnecting = false;
		this.stats = null;
		if (fs.existsSync(NATIVE)) {
			this.startNative(stream);
		} else {
			this.runBrowser(stream).catch(() => this.fail('Chunkcast could not read the FFmpeg output. Try Transcode.'));
		}
	}

	fail(message, retryAudio = false) {
		if (this.closed) return;
		const beforePublish = !this.watchUrl;
		this.close();
		this.failed(message, retryAudio && beforePublish);
	}

	startNative(stream) {
		const child = this.child = spawn(NATIVE, [], { windowsHide: true, stdio: 'pipe' });
		this.stream = stream;
		let reason;
		const lost = () => reason ? this.receive({ type: reason }) :
			this.fail('Chunkcast publisher stopped. Start this destination again.');
		const errors = createInterface({ input: child.stderr });
		errors.on('error', lost);
		errors.on('line', line => { reason ||= NATIVE_ERRORS.get(line); });
		child.once('error', () => this.fail('Could not start the native Chunkcast publisher.'));
		child.once('close', () => {
			// FFmpeg can end normally when the input finishes. The job owns
			// that transition and reports its exit status.
			if (!stream.readableEnded) lost();
		});
		// A broken pipe can arrive before stderr. Allow close to drain it first.
		child.stdin.on('error', () => {
			if (!this.closed && !this.pipeDeadline) this.pipeDeadline = setTimeout(lost, 1500);
		});
		stream.once('error', lost);

		// An encoder input may wait indefinitely before the first byte.
		const watchdog = () => {
			if (this.closed) return;
			clearTimeout(this.deadline);
			this.deadline = setTimeout(() => this.fail('Chunkcast stopped responding.'), 20000);
		};
		this.lines = createInterface({ input: child.stdout });
		this.lines.on('error', lost);
		this.lines.on('line', line => {
			if (this.closed) return;
			let data;
			try { data = JSON.parse(line); } catch { return lost(); }
			if (!['live', 'stats', 'reconnecting'].includes(data?.type)) return lost();
			watchdog();
			this.receive(data);
		});
		stream.once('data', watchdog);
		// EOF makes the helper close every peer immediately, including peers
		// still sending the final fragment. Let the job end stdin in close().
		stream.pipe(child.stdin, { end: false });
	}

	async runBrowser(stream) {
		for await (const fragment of fragments(stream)) {
			if (this.closed) return;
			this.deadline = setTimeout(() => this.fail('Chunkcast did not respond. Check the connection and retry.'), 20000);
			if (!this.view) await this.open();
			if (this.closed) return;
			// At most one outstanding write. Slow signing backs up only this
			// destination's bounded FFmpeg pipe, never the shared reader.
			const ack = new Promise(resolve => { this.ack = resolve; });
			// Send an ArrayBuffer so the publisher can view it without copying.
			this.port.postMessage(fragment.buffer);
			await ack;
			clearTimeout(this.deadline);
			if (this.closed) return;
		}
	}

	async open() {
		this.view = new WebContentsView({ webPreferences: {
			nodeIntegration: false, contextIsolation: true, sandbox: true, backgroundThrottling: false,
			partition: 'chunkcast-' + randomUUID(), preload: path.join(__dirname, 'chunkcast', 'preload.js'),
		} });
		const wc = this.view.webContents;
		wc.setWindowOpenHandler(() => ({ action: 'deny' }));
		wc.on('will-navigate', event => event.preventDefault());
		wc.once('render-process-gone', () => this.fail('Chunkcast publisher exited. Start this destination again.'));
		wc.once('destroyed', () => this.fail('Chunkcast publisher closed.'));
		await wc.loadFile(PUBLISHER);
		if (this.closed) return;
		const { port1, port2 } = new MessageChannelMain();
		this.port = port1;
		port1.on('message', ({ data }) => this.receive(data));
		port1.on('close', () => this.fail('Chunkcast publisher disconnected.'));
		port1.start();
		wc.postMessage('chunkcast-publisher', null, [port2]);
	}

	receive(data) {
		if (this.closed) return;
		switch (data.type) {
			case 'ack':
				this.ack?.();
				this.ack = null;
				break;
			case 'live':
				try {
					const link = viewerLink(data.link);
					if (this.watchUrl && this.watchUrl !== link) return this.fail('Chunkcast viewer link changed. Restart this destination.');
					this.watchUrl = link;
				}
				catch (_) { return this.fail('Chunkcast could not create a signed viewer link.'); }
				this.connected = true;
				this.reconnecting = false;
				this.changed();
				break;
			case 'reconnecting':
				if (this.reconnecting) return;
				this.connected = false;
				this.reconnecting = true;
				this.changed();
				break;
			case 'stats':
				this.stats = {};
				for (const key of ['viewerCount', 'meshOpenPeers', 'signedChunksSent', 'meshBytesSent',
					'relayIngestBytesSent', 'relayIngestQueuedBytes']) {
					if (this.child && key === 'relayIngestQueuedBytes') continue;
					if (this.child && (!Number.isSafeInteger(data[key]) || data[key] < 0)) return this.fail('Invalid Chunkcast statistics.');
					this.stats[key] = Number.isSafeInteger(data[key]) && data[key] >= 0 ? data[key] : 0;
				}
				this.changed(this.stats);
				break;
			case 'connect-error': return this.fail('Could not connect to Chunkcast. Check the connection and start this destination again.');
			case 'format-error': return this.fail('Chunkcast needs H.264 video and AAC-LC audio. Check the encoder settings.', true);
			case 'publish-error': return this.fail('Chunkcast could not publish the next fragment. Start this destination again.');
			case 'fragment-error': return this.fail('Chunkcast needs H.264 keyframes. Try Transcode or set a 2 second keyframe interval.');
		}
	}

	close() {
		if (this.closed) return;
		this.closed = true;
		clearTimeout(this.deadline);
		clearTimeout(this.pipeDeadline);
		this.ack?.();
		this.watchUrl = null;
		if (this.child) {
			const child = this.child;
			this.stream.unpipe(child.stdin);
			this.lines.close();
			child.stdin.end();
			if (child.pid && child.exitCode === null && child.signalCode === null) {
				const timer = setTimeout(() => child.kill(), 1200);
				child.once('exit', () => clearTimeout(timer));
			}
			return;
		}
		const wc = this.view?.webContents;
		if (!wc || wc.isDestroyed()) return;
		const destroy = () => {
			clearTimeout(timer);
			if (!wc.isDestroyed()) wc.close();
		};
		const timer = setTimeout(destroy, 1000);
		if (!this.port) return destroy();
		this.port.once('close', destroy);
		this.port.postMessage('stop');
	}
}

module.exports = { ChunkcastOutput };
