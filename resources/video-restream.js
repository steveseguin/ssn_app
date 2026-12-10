'use strict';

const { spawn } = require('child_process');
const { createHash, randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const { createInterface } = require('readline');
const { dialog, safeStorage } = require('electron');
const Store = require('electron-store');

const binary = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
const BASE_OUTPUT_QUEUE = 4 * 1024 * 1024;
const MAX_OUTPUT_QUEUE = 12 * 1024 * 1024;
const UPLOAD_TIMEOUT_SECONDS = 10;
const MAX_LOG_ENTRIES = 100;
const STALL_MS = 15000;
const YOUTUBE_RECOVERY_MS = 5 * 60 * 1000;
// YouTube buffers the two tracks separately. Closing a gap in just one
// track moves it out of sync. Preserve their common clock through both pipes.
const YOUTUBE_TIMESTAMPS = ['-copyts', '-start_at_zero'];
const TLS_CERTIFICATE_ERROR = 'TLS certificate verification failed';

// Count bytes at each media pipe over the last five complete seconds.
class MediaRate {
	constructor() {
		this.reset();
	}

	reset() {
		this.bytes = 0;
		this.samples = [];
		this.started = null;
		this.last = null;
	}

	add(bytes) {
		if (!(bytes > 0)) return;
		this.last = performance.now();
		const second = Math.floor(this.last / 1000);
		if (this.started === null) this.started = second;
		if (this.samples.at(-1)?.second !== second) {
			if (this.samples.length === 6) this.samples.shift();
			this.samples.push({ second, bytes: 0 });
		}
		this.samples.at(-1).bytes += bytes;
		this.bytes += bytes;
	}

	read(now) {
		const end = Math.floor(now / 1000);
		const start = Math.max(end - 5, this.started + 1);
		const size = this.samples.reduce((sum, row) => sum + (row.second >= start && row.second < end ? row.bytes : 0), 0);
		const kbps = this.started !== null && start < end ? Math.round(size * 8 / (end - start) / 1000) : null;
		return { bytes: this.bytes, kbps };
	}
}

// FFmpeg can repeat a full publishing URL, signed segment URL or stream key
// anywhere in stderr. Only retain recognized causes and numeric error codes.
function mediaError(line) {
	const http = /\b(?:HTTP error|Server returned) ([45]\d\d)\b/i.exec(line);
	if (http) return 'HTTP ' + http[1];
	if (/Connection refused|WSAECONNREFUSED/i.test(line)) return 'Connection refused';
	if (/Connection reset|Broken pipe/i.test(line)) return 'Connection lost';
	if (/AAC bitstream not in ADTS format|Error parsing ADTS frame header/i.test(line)) return 'Invalid AAC audio framing';
	if (/timed out/i.test(line)) return 'Connection timed out';
	if (/failed to resolve|cannot resolve|name or service not known|getaddrinfo/i.test(line)) return 'Could not resolve the server address';
	if (/certificate (?:verification failed|verify failed)|untrusted root|SEC_E_UNTRUSTED_ROOT|Creating security context failed \(0x80090325\)/i.test(line)) return TLS_CERTIFICATE_ERROR;
	if (/TLS handshake|InitializeSecurityContext failed/i.test(line)) return 'TLS handshake failed';
	if (/NetStream\.Publish\.BadName/i.test(line)) return 'The server rejected the stream name';
	if (/invalid stream key|authentication failed|not authorized/i.test(line)) return 'The server rejected the publishing credentials';
	if (/Server error:/i.test(line)) return 'The RTMP server rejected the request';
	if (/matches no streams/i.test(line)) return 'A required audio or video track is missing';
	if (/not supported by the bitstream filter|incompatible with output codec/i.test(line)) return 'Incompatible audio or video codec';
	if (/Connection to tcp:.*failed/i.test(line)) {
		const code = /Error number (-?\d{1,10}) occurred/i.exec(line);
		return code ? 'TCP connection failed (error ' + code[1] + ')' : 'TCP connection failed';
	}
	return '';
}

function findFFmpeg(selected) {
	const dirs = (process.env.PATH || '').split(path.delimiter);
	if (process.platform === 'darwin') dirs.push('/opt/homebrew/bin', '/usr/local/bin');
	for (const candidate of [selected, ...dirs.filter(dir => path.isAbsolute(dir)).map(dir => path.join(dir, binary))]) {
		if (!candidate || !path.isAbsolute(candidate) || path.basename(candidate).toLowerCase() !== binary) continue;
		try {
			fs.accessSync(candidate, fs.constants.X_OK);
			if (fs.statSync(candidate).isFile()) return candidate;
		} catch (_) {}
	}
	return '';
}

function publishingUrl(server, key) {
	server = String(server || '').trim();
	key = String(key || '').trim();
	let url;
	try { url = new URL(server); } catch (_) {}
	if (!url || !['rtmp:', 'rtmps:'].includes(url.protocol) || !url.hostname || url.hash ||
		/[\s\\#\x00-\x1f]/.test(server + key) || server.length + key.length > 4096) {
		throw Error('Enter an RTMP or RTMPS server URL and a valid stream key.');
	}
	if (key && url.search) throw Error('Paste the complete publishing URL when the server URL contains a query.');
	const result = key ? server.replace(/\/+$/, '') + '/' + key.replace(/^\/+/, '') : server;
	if (!new URL(result).pathname.replace(/\//g, '')) throw Error('Include the stream key or the full publishing path.');
	return result;
}

function publishingUrlId(url) {
	// Only the scheme and host ignore case. FFmpeg receives the original URL.
	const canonical = url.replace(/^(rtmps?:\/\/)([^/?]*@)?([^/?]+)/i, (_, scheme, credentials = '', host) => {
		scheme = scheme.toLowerCase();
		const parsed = new URL(url);
		const hostname = host.startsWith('[') ? parsed.hostname : host.replace(/:[0-9]+$/, '').toLowerCase();
		const defaultPort = scheme === 'rtmp://' ? '1935' : '443';
		const port = parsed.port && parsed.port !== defaultPort ? ':' + parsed.port : '';
		return scheme + credentials + hostname + port;
	});
	return createHash('sha256').update(canonical).digest('hex');
}

// Kick can supply just the IVS host. FFmpeg needs the RTMP application
// between that host and the stream key, even though OBS accepts them separately.
function kickPublishingUrl(url) {
	return url.replace(/^(rtmps:\/\/[a-z0-9-]+\.global-contribute\.live-video\.net(?::443)?)(\/sk_[\w-]+)$/i, '$1/app$2');
}

class VideoRestream {
	constructor(service, sessionDirectory, notify) {
		this.service = service;
		this.store = new Store({ cwd: sessionDirectory, name: 'video-restream' });
		this.saved = this.store.get('destinations', []);
		this.temporary = new Map();
		this.rtmpPort = this.store.get('rtmpPort', 1935);
		this.jobs = new Map();
		this.inputs = new Map();
		this.results = new Map();
		this.logEntries = this.store.get('activity', []);
		this.notify = notify;
		let selected;
		try {
			const savedPath = this.store.get('ffmpeg');
			if (savedPath) selected = safeStorage.decryptString(Buffer.from(savedPath, 'base64'));
		} catch (_) {}
		this.executable = findFFmpeg(selected);
	}

	canSaveKeys() {
		return safeStorage.isEncryptionAvailable() &&
			(process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text');
	}

	status() {
		return {
			hasFFmpeg: !!this.executable, canSave: this.canSaveKeys(), hasLog: !!this.logEntries.length,
			rtmp: {
				enabled: !!this.rtmp?.server?.listening, port: this.rtmpPort,
				message: this.rtmp?.message || 'Waiting for encoder',
			},
			destinations: this.saved.map(({ id, name, service }) => ({
				id, name, service: service || '', ...this.results.get(id),
				...(this.jobs.get(id)?.websiteInput),
				active: this.jobs.has(id),
			})),
		};
	}

	stats(key) {
		const now = performance.now();
		const input = key === 'rtmp-input' ? (this.rtmp?.publisher && this.rtmp) : this.inputs.get(key);
		const outputs = [];
		for (const job of this.jobs.values()) {
			if (job.key === key) outputs.push({ id: job.id, ...job.rate.read(now), seconds: job.seconds });
		}
		return { input: input ? { ...input.rate.read(now), format: input.format } : null, outputs };
	}

	record(job, message, failed = false) {
		this.writeLog(job.input.platform + ' -> ' + job.transport + ' ' + job.id.slice(0, 8) + ' | ' + message, failed);
	}

	writeLog(message, failed) {
		const line = new Date().toISOString() + ' ' + message;
		if (failed) console.warn('[Restream]', line);
		this.logEntries.push(line);
		if (this.logEntries.length > MAX_LOG_ENTRIES) this.logEntries.shift();
		try { this.store.set('activity', this.logEntries); }
		catch (_) { console.warn('[Restream] Could not save the activity log.'); }
	}

	inputLog(message, failed = false) {
		this.writeLog('RTMP input | ' + message, failed);
		this.notify();
	}

	async enableRtmp(port) {
		if (this.rtmp) throw Error('RTMP input is already enabled.');
		if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Choose a port from 1024 through 65535.');
		if (!this.inputSecret) {
			const saved = this.store.get('rtmpKey');
			try { if (saved) this.inputSecret = safeStorage.decryptString(Buffer.from(saved, 'base64')); } catch (_) {}
			if (!this.inputSecret) {
				this.inputSecret = randomUUID();
				if (this.canSaveKeys()) this.store.set('rtmpKey', safeStorage.encryptString(this.inputSecret).toString('base64'));
			}
		}
		const { RtmpInput } = require('./rtmp-input');
		const input = new RtmpInput(this, new MediaRate());
		this.rtmp = input;
		try {
			await input.listen(port, this.inputSecret);
			if (this.rtmp !== input) { input.close(); return; }
			this.store.set('rtmpPort', port);
			this.rtmpPort = port;
			this.inputLog('Listening on 127.0.0.1 port ' + port);
		} catch (error) {
			input.close();
			if (this.rtmp === input) this.rtmp = null;
			this.inputLog('Could not enable RTMP input', true);
			throw error;
		}
	}

	disableRtmp() {
		const input = this.rtmp;
		if (!input) return;
		this.rtmp = null;
		input.close();
		for (const job of this.jobs.values()) {
			if (job.input === input) this.stop(job.key, job.id);
		}
		this.inputLog('Disabled');
	}

	endRtmpJobs(input, sourceError) {
		for (const job of input.jobs) {
			job.ended = true;
			job.sourceError = sourceError;
			input.jobs.delete(job);
			job.child.stdin.end();
			job.deadline = setTimeout(() => this.finish(job, sourceError || 'Upload did not finish after the encoder disconnected.', true), 5000);
		}
	}

	async chooseFFmpeg(parent) {
		const choice = await dialog.showOpenDialog(parent, {
			title: 'Choose FFmpeg', properties: ['openFile'],
			...(process.platform === 'win32' ? { filters: [{ name: 'FFmpeg', extensions: ['exe'] }] } : {}),
		});
		if (choice.canceled) return;
		const selected = choice.filePaths[0];
		if (!selected || findFFmpeg(selected) !== selected) throw Error('Choose the ' + binary + ' executable.');
		if (this.canSaveKeys()) this.store.set('ffmpeg', safeStorage.encryptString(selected).toString('base64'));
		this.executable = selected;
	}

	destinationUrl(entry) {
		let url = this.temporary.get(entry.id);
		if (!url) {
			try { url = safeStorage.decryptString(Buffer.from(entry.protectedUrl, 'base64')); }
			catch (_) { throw Error('Edit this destination and enter its publishing details again.'); }
		}
		// Older presets stored only the URL and a user-editable destination name.
		return entry.service === undefined ? kickPublishingUrl(url) : url;
	}

	saveDestination({ name, service, server, key }, id) {
		const current = id === undefined ? null : this.saved.find(entry => entry.id === id);
		if (id !== undefined && !current) throw Error('Destination not found.');
		if (current && this.jobs.has(id)) throw Error('Stop this destination before editing its connection.');
		if (current && !server && !key && (current.service || '') === service) {
			if (name && name !== current.name) this.rename(id, name);
			return;
		}
		let url = publishingUrl(server, key);
		if (service === 'Kick') url = kickPublishingUrl(url);
		const urlId = publishingUrlId(url);
		for (const entry of this.saved) {
			if (entry === current) continue;
			let existing;
			try { existing = this.destinationUrl(entry); } catch (_) { continue; }
			if (urlId === publishingUrlId(existing)) throw Error('This destination is already in the list.');
		}
		let label = String(name || current?.name || '').trim().slice(0, 80);
		if (!label && ['Twitch', 'YouTube', 'Kick', 'TikTok'].includes(service)) {
			const names = new Set(this.saved.map(entry => entry.name));
			label = service;
			for (let number = 2; names.has(label); number++) label = service + ' ' + number;
		}
		const entry = { id: current?.id || randomUUID(), name: label || new URL(url).hostname, service: service || '' };
		if (this.canSaveKeys()) entry.protectedUrl = safeStorage.encryptString(url).toString('base64');
		else if (current?.protectedUrl) throw Error('Secure storage is unavailable. Unlock it to update this saved connection.');
		const next = current ? this.saved.map(item => item === current ? entry : item) : [...this.saved, entry];
		if (entry.protectedUrl) {
			this.store.set('destinations', next.filter(item => item.protectedUrl));
			this.temporary.delete(entry.id);
		} else this.temporary.set(entry.id, url);
		this.saved = next;
		if (current) this.results.delete(id);
	}

	rename(id, value) {
		const name = String(value || '').trim().slice(0, 80);
		if (!name) throw Error('Enter a destination name.');
		const entry = this.saved.find(item => item.id === id);
		if (!entry) throw Error('Destination not found.');
		const next = this.saved.map(item => item === entry ? { ...item, name } : item);
		if (entry.protectedUrl) this.store.set('destinations', next.filter(item => item.protectedUrl));
		this.saved = next;
	}

	remove(id) {
		if (this.jobs.has(id)) throw Error('Stop this destination before removing it.');
		const next = this.saved.filter(entry => entry.id !== id);
		this.store.set('destinations', next.filter(entry => entry.protectedUrl));
		this.saved = next;
		this.temporary.delete(id);
		this.results.delete(id);
	}

	// A single HLS reader copies the encoded tracks into a transport stream.
	// A blocked publisher has its own bounded pipe and cannot stall another.
	openInput(key, feed, owner) {
		feed.playbackError = null;
		const stop = () => this.stopInput(input, 'Source stopped');
		const input = { key, platform: feed.platform || 'meshcast', rate: new MediaRate(), jobs: new Set(), cleanup: () => {
			feed.controller.signal.removeEventListener('abort', stop);
			owner?.removeListener('destroyed', stop);
		} };
		this.startReader(input, feed);
		this.inputs.set(key, input);
		feed.controller.signal.addEventListener('abort', stop, { once: true });
		owner?.once('destroyed', stop);
		return input;
	}

	startReader(input, feed, resume = false) {
		const inputUrl = 'http://' + this.service.host + ':' + this.service.state.port + '/video-feed/' + input.key + '/index.m3u8';
		// Twitch and Kick transport streams carry AAC headers needed by the shared MPEG-TS pipe.
		// Each publisher converts the audio for FLV after reading that pipe.
		const preserveAacHeaders = feed.platform === 'twitch' || feed.platform === 'kick';
		let outputHeader = false;
		const child = this.run([
			'-nostdin', '-hide_banner', '-nostats', '-loglevel', 'info', '-threads', '1',
			...(input.platform === 'youtube' ? YOUTUBE_TIMESTAMPS : []),
			'-protocol_whitelist', 'http,tcp,crypto', '-rw_timeout', '150000000', '-re', '-f', 'hls',
			...(resume ? ['-live_start_index', '-1'] : []), '-i', inputUrl,
			'-map', '0:v:0', '-map', '0:a:0', '-c', 'copy', '-bsf:v', 'h264_mp4toannexb',
			...(preserveAacHeaders ? [] : ['-bsf:a', 'aac_adtstoasc']),
			...(resume ? ['-mpegts_flags', '+initial_discontinuity', '-output_ts_offset', String((performance.now() - input.firstMedia) / 1000)] : []),
			'-f', 'mpegts', '-flush_packets', '1', 'pipe:1',
		], 'ignore', reason => {
			for (const job of input.jobs) this.record(job, 'Source: ' + reason, true);
		}, line => {
			if (/^Output #0, mpegts,/.test(line)) outputHeader = true;
			if (!outputHeader || !/^\s*Stream #\d+:\d+.*Video: h264\b/.test(line)) return;
			const size = /,\s*(\d{2,5})x(\d{2,5})\b/.exec(line);
			const fps = /,\s*([\d.]+) fps\b/.exec(line);
			if (size) input.format = { width: Number(size[1]), height: Number(size[2]), fps: fps ? Number(fps[1]) : null };
		});
		input.child = child;
		child.stdout.on('data', chunk => {
			input.rate.add(chunk.length);
			if (input.platform === 'youtube') {
				input.firstMedia ??= input.rate.last;
				if (input.recoveryTimer) {
					clearTimeout(input.recoveryTimer);
					input.recoveryTimer = null;
					for (const job of [...input.jobs]) {
						if (job.waitingToReconnect) this.reconnectYoutubeDestination(job);
						else if (job.reconnectUntil) job.reconnectUntil = input.rate.last + STALL_MS;
					}
				}
			}
			for (const job of input.jobs) this.writeInput(job, chunk);
		});
		child.once('error', error => this.stopInput(input, 'Could not run FFmpeg. Choose its executable again.', true, child, error.code));
		child.once('close', (code, signal) => {
			if (this.inputs.get(input.key) !== input) return;
			if (input.platform === 'youtube' && (input.firstMedia != null || code === 0)) return this.checkYoutubeReader(input, feed, child);
			if (code !== 0) return this.stopInput(input, feed.playbackError || 'Could not read H.264 video and AAC audio. Check the source player and start again.', true, child, code ?? signal);
			this.drainInput(input, feed.playbackError);
		});
	}

	async checkYoutubeReader(input, feed, child, previous) {
		// A clean HLS exit also happens when a midroll retires the previous
		// program's segments. Only the watch player can confirm the broadcast ended.
		const failed = () => this.stopInput(input, 'YouTube playback did not resume. Open the YouTube player and retry playback.', true);
		if (!input.recoveryTimer) {
			input.recoveryTimer = setTimeout(failed, YOUTUBE_RECOVERY_MS);
			// An established server may close its idle socket during the gap.
			// The publisher often only discovers this on the first write back.
			for (const job of input.jobs) {
				if (job.seconds > 0) job.reconnectUntil = Infinity;
			}
		}
		let media;
		try {
			media = await feed.window?.webContents.executeJavaScript("window.ssappReadVideoFeed?.('index.m3u8')");
		} catch (_) {}
		if (this.inputs.get(input.key) !== input || input.child !== child) return;
		if (media?.ended) return this.drainInput(input);
		if (media?.playerError || (feed.playbackError && !media?.text)) {
			return this.drainInput(input, feed.playbackError || 'YouTube stopped playback. Open the YouTube player and retry playback.');
		}
		if (input.firstMedia == null) return failed();
		// Wait for fresh audio AND video before joining the live edge. Keep
		// the existing RTMP publishers open while the program is unavailable.
		if (media?.text && previous && media.audioSequence > previous.audioSequence && media.videoSequence > previous.videoSequence) {
			return this.startReader(input, feed, true);
		}
		input.retry = setTimeout(() => this.checkYoutubeReader(input, feed, child, media?.text ? previous || media : null), 2000);
	}

	drainInput(input, sourceError) {
		// Let publishers flush their final packets on a normal end of stream.
		for (const job of input.jobs) {
			if (job.waitingToReconnect) {
				this.finish(job, sourceError || 'Source ended', !!sourceError);
				continue;
			}
			job.ended = true;
			job.sourceError = sourceError;
			job.child.stdin.end();
		}
		if (this.inputs.get(input.key) === input) this.releaseInput(input);
	}

	reconnectYoutubeDestination(job) {
		try { this.start(job.key, job.id, job); }
		catch (_) { this.finish(job, 'Could not reconnect this destination. Check its connection and start it again.', true); }
	}

	writeInput(job, chunk) {
		const pipe = job.child.stdin;
		const queued = pipe.writableLength + chunk.length;
		if (queued > BASE_OUTPUT_QUEUE) {
			// At 8 Mbps, 4 MiB fills in about four seconds. Allow an established
			// upload time to drain the pipe, with a separate hard cap per destination.
			if (queued > MAX_OUTPUT_QUEUE || !job.rate.last || performance.now() - job.rate.last >= UPLOAD_TIMEOUT_SECONDS * 1000) {
				return this.finish(job, 'Upload fell behind. Check the connection and start this destination again.', true);
			}
		}
		if (pipe.writable) pipe.write(chunk);
	}

	run(args, stdin, reportError, readHeader) {
		// FFREPORT dumps command lines, including the publishing URL, to disk.
		const env = { ...process.env };
		delete env.FFREPORT;
		const child = spawn(this.executable, args, { windowsHide: true, env, stdio: [stdin, 'pipe', 'pipe'] });
		createInterface({ input: child.stderr }).on('line', line => {
			if (readHeader) readHeader(line);
			const reason = mediaError(line);
			if (!reason) return;
			const now = Date.now();
			child.mediaError = reason;
			child.mediaErrorTime = now;
			if (!child.lastErrorLog || now - child.lastErrorLog >= 30000) {
				child.lastErrorLog = now;
				reportError(reason);
			}
		});
		return child;
	}

	start(key, id, previousJob) {
		const entry = this.saved.find(item => item.id === id);
		const direct = key === 'rtmp-input';
		if (direct && !this.rtmp?.server?.listening) throw Error('Enable RTMP input first.');
		const feed = direct ? this.rtmp : this.service.videoFeeds.feeds.get(key);
		if (!entry) throw Error('Choose a saved destination in Multistream.');
		if (!feed) throw Error('This video input is no longer available. Choose an input in Multistream.');
		if (this.jobs.get(id) !== previousJob) throw Error('This destination is already in use.');
		if (!this.executable) throw Error('Choose FFmpeg before starting a restream.');
		if (!direct && !this.service.isRunning()) throw Error('Start the local media server before restreaming.');
		const owner = !direct && !feed.session ? this.service.videoFeeds.getSourceOwner?.(feed) : null;
		if (!direct && !feed.session && feed.platform && (!owner || owner.isDestroyed())) throw Error('Activate this source before restreaming.');
		const url = this.destinationUrl(entry);
		const urlId = publishingUrlId(url);
		// Older lists can contain the same publishing URL under different destination IDs.
		for (const job of this.jobs.values()) {
			if (job !== previousJob && job.urlId === urlId) throw Error('This destination is already in use.');
		}
		const input = direct ? this.rtmp : this.inputs.get(key) || this.openInput(key, feed, owner);
		const child = this.run([
			'-nostdin', '-hide_banner', '-loglevel', 'warning', '-progress', 'pipe:1', '-threads', '1',
			...(input.platform === 'youtube' ? YOUTUBE_TIMESTAMPS : []),
			'-f', direct ? 'flv' : 'mpegts', '-i', 'pipe:0', '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy',
			'-bsf:a', 'aac_adtstoasc', '-flvflags', 'no_duration_filesize', '-rw_timeout', String(UPLOAD_TIMEOUT_SECONDS * 1000000),
			...(url.toLowerCase().startsWith('rtmps:') ? ['-tls_verify', '1'] : []), '-f', 'flv', url,
		], 'pipe', reason => {
			if (this.jobs.get(id) === job && !job.stopping) this.record(job, 'Destination: ' + reason, true);
		});
		const previousBytes = previousJob?.rate.bytes || 0;
		const previousSeconds = previousJob?.seconds || 0;
		const job = { id, key, urlId, input, child, transport: new URL(url).protocol.slice(0, -1).toUpperCase(), rate: previousJob?.rate || new MediaRate(), seconds: previousSeconds };
		if (feed.session) job.websiteInput = { watch: feed.watch, customSession: feed.customSession };
		if (previousJob) input.jobs.delete(previousJob);
		input.jobs.add(job);
		this.jobs.set(id, job);
		if (feed.session || feed.platform === 'youtube') feed.publishing = true;
		const connecting = previousJob ? 'Reconnecting' : 'Connecting';
		this.results.set(id, { key, message: direct && !input.publisher ? 'Waiting for encoder' : connecting });
		this.record(job, connecting);
		const failed = code => {
			if (this.jobs.get(id) !== job || job.waitingToReconnect) return;
			if (job.stopping) return this.finish(job, 'Stopped');
			if (!job.ended && job.reconnectUntil > performance.now() &&
				(!child.mediaError || ['Connection lost', 'Connection timed out'].includes(child.mediaError))) {
				job.waitingToReconnect = true;
				clearTimeout(job.pipeDeadline);
				clearInterval(job.monitor);
				child.kill('SIGKILL');
				if (!input.recoveryTimer) this.reconnectYoutubeDestination(job);
				return;
			}
			let message = 'Upload failed. Check the server and stream key, then start again.';
			if (child.mediaError === TLS_CERTIFICATE_ERROR) message = 'Upload failed. Check the RTMPS server address and its certificate, then start again.';
			else if (job.seconds > 0) message = 'Upload interrupted. Check the connection and start this destination again.';
			this.finish(job, message, true, child, code);
		};
		child.once('error', error => failed(error.code));
		child.stdin.on('error', error => {
			// A rejected upload can close stdin before its diagnostic and exit
			// code arrive. Give the close event time to collect both.
			if (this.jobs.get(id) === job && !job.pipeDeadline) job.pipeDeadline = setTimeout(() => failed(error.code), 1500);
		});
		child.once('close', (code, signal) => {
			if (job.stopping) this.finish(job, 'Stopped');
			else if (job.sourceError) this.finish(job, job.sourceError, true);
			else if (code === 0 && job.ended) this.finish(job, 'Source ended');
			else failed(code ?? signal);
		});
		createInterface({ input: child.stdout }).on('line', line => {
			if (this.jobs.get(id) !== job || job.waitingToReconnect) return;
			const size = /^total_size=(\d+)$/.exec(line);
			if (size) job.rate.add(previousBytes + Number(size[1]) - job.rate.bytes);
			const frame = /^frame=\s*(\d+)$/.exec(line);
			if (frame) {
				const count = Number(frame[1]);
				if (count !== job.frames) job.lastVideo = performance.now();
				job.frames = count;
			}
			const time = /^out_time_us=([1-9]\d*)$/.exec(line);
			if (!time) return;
			const seconds = previousSeconds + Math.floor(Number(time[1]) / 1e6);
			if (!job.monitor || job.seconds !== seconds) job.lastProgress = performance.now();
			job.seconds = seconds;
			if (job.monitor || job.stopping) return;
			job.monitor = setInterval(() => this.checkProgress(job), 3000);
			job.monitor.unref();
			this.checkProgress(job);
		});
		if (direct) input.addJob(job);
		this.notify();
	}

	checkProgress(job) {
		if (job.stopping || job.ended) return;
		const now = performance.now();
		let message = 'Streaming';
		if (job.input.recoveryTimer || now - job.input.rate.last >= STALL_MS) message = 'Waiting for source';
		else if (now - job.lastProgress >= STALL_MS) message = 'No upload progress';
		else if (job.frames === 0 || (job.lastVideo != null && now - job.lastVideo >= STALL_MS)) message = 'Waiting for video';
		if (this.results.get(job.id)?.message === message) return;
		this.results.set(job.id, { key: job.key, message });
		this.record(job, message, message !== 'Streaming');
		this.notify();
	}

	releaseInput(input) {
		clearTimeout(input.retry);
		clearTimeout(input.recoveryTimer);
		input.cleanup();
		if (this.inputs.get(input.key) === input) this.inputs.delete(input.key);
		input.child.kill('SIGKILL');
	}

	stop(key, id) {
		const job = this.jobs.get(id);
		if (!job || job.key !== key || job.stopping) return;
		if (job.waitingToReconnect) return this.finish(job, 'Stopped');
		// An EOF lets FFmpeg finish the RTMP publish. A stuck socket still has
		// a deadline, and the destination remains occupied until it stops.
		job.stopping = true;
		clearTimeout(job.deadline);
		job.input.jobs.delete(job);
		if (!job.input.jobs.size && this.inputs.get(key) === job.input) this.releaseInput(job.input);
		this.results.set(id, { key, message: 'Stopping' });
		job.deadline = setTimeout(() => this.finish(job, 'Stopped'), 5000);
		job.child.stdin.end();
		this.notify();
	}

	finish(job, message, failed = false, child, code) {
		if (!job || this.jobs.get(job.id) !== job) return;
		clearTimeout(job.deadline);
		clearTimeout(job.pipeDeadline);
		clearInterval(job.monitor);
		this.jobs.delete(job.id);
		job.input.jobs.delete(job);
		job.child.kill('SIGKILL');
		if (!job.input.jobs.size && this.inputs.get(job.key) === job.input) this.releaseInput(job.input);
		const feed = this.service.videoFeeds.feeds.get(job.key);
		if ((feed?.session || feed?.platform === 'youtube') && !Array.from(this.jobs.values()).some(other => other.key === job.key)) {
			feed.publishing = false;
			this.service.videoFeeds.releaseInput(job.key);
		}
		if (child?.mediaError && Date.now() - child.mediaErrorTime < 30000) message = child.mediaError + '. ' + message;
		const transfer = { bytes: job.rate.bytes, seconds: job.seconds };
		const summary = transfer.bytes ? ' | ' + transfer.bytes + ' output bytes, ' + transfer.seconds + ' s' : '';
		this.record(job, message + (code == null ? '' : ' [FFmpeg: ' + code + ']') + summary, failed);
		this.results.set(job.id, { key: job.key, message, failed, transfer });
		this.notify();
	}

	stopInput(input, message, failed = false, child, code) {
		for (const job of input.jobs) this.finish(job, message, failed, child, code);
	}

	stopAll(includeRtmp = true) {
		if (includeRtmp) this.disableRtmp();
		for (const job of this.jobs.values()) {
			if (includeRtmp || job.key !== 'rtmp-input') this.finish(job, 'Stopped');
		}
	}
}

module.exports = { VideoRestream };
