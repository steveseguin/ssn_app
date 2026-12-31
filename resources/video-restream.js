'use strict';

const { spawn } = require('child_process');
const { createHash, randomUUID } = require('crypto');
const fs = require('fs');
const path = require('path');
const { createInterface } = require('readline');
const { Writable } = require('stream');
const { app, dialog, safeStorage } = require('electron');
const Store = require('electron-store');
const { StreamContinuity } = require('./stream-continuity');

const binary = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
const BASE_OUTPUT_QUEUE = 4 * 1024 * 1024;
const MAX_OUTPUT_QUEUE = 12 * 1024 * 1024;
const MAX_YOUTUBE_PASSTHROUGH_QUEUE = 128 * 1024 * 1024;
const UPLOAD_TIMEOUT_SECONDS = 10;
const SRT_CONNECT_FAILED = 'SRT did not connect';
const UPLOAD_RETRY_SECONDS = [1, 1, 1, 2, 4, 8, 16, 30];
const INGEST_KBPS = new Map([['Twitch', 6000], ['Kick', 8000]]);
const MAX_LOG_ENTRIES = 100;
const SESSION_MARKER = 'Multistream session started | SSApp ';
const STALL_MS = 15000;
const YOUTUBE_RECOVERY_MS = 5 * 60 * 1000;
// YouTube buffers the two tracks separately. Closing a gap in just one
// track moves it out of sync. Preserve their common clock through both pipes.
const YOUTUBE_TIMESTAMPS = ['-copyts', '-start_at_zero'];
const CHUNKCAST_FRAGMENT_MS = 400;
const TLS_CERTIFICATE_ERROR = 'TLS certificate verification failed';
let statusSequence = 0;
const AUTO_LIMITS = [
	{ mode: 'transcode', height: 720, kbps: 3000 },
	{ mode: 'transcode', height: 480, kbps: 1400 },
];

function outputQuality(value = { mode: 'auto' }) {
	if (value?.mode === 'auto' || value?.mode === 'passthrough') return { mode: value.mode };
	if (value?.mode !== 'transcode' || ![1080, 720, 480, 360].includes(value.height) ||
		!Number.isInteger(value.kbps) || value.kbps < 300 || value.kbps > 12000) {
		throw Error('Choose a video resolution and a bitrate from 300 to 12000 kbps.');
	}
	return { mode: 'transcode', height: value.height, kbps: value.kbps, fps: value.fps === 60 ? 60 : 30 };
}

// Only accept known presets. Keep the existing software encoder for saved
// destinations without a preference, and for Auto's congestion retries.
// A forced I picture alone does not make a decodable join point. Require
// periodic IDR pictures so a late or restarted publisher can join mid-stream.
const HARDWARE_ENCODERS = new Map([
	['nvenc', ['-c:v', 'h264_nvenc', '-preset', 'p4', '-tune', 'll', '-zerolatency', '1', '-forced-idr', '1']],
	['qsv', ['-c:v', 'h264_qsv', '-preset', 'veryfast', '-async_depth', '1', '-forced_idr', '1']],
	['amf', ['-c:v', 'h264_amf', '-quality', 'balanced', '-usage', 'lowlatency', '-forced_idr', '1']],
]);
if (process.platform === 'darwin') {
	// Keep software fallback visible in SSApp.
	HARDWARE_ENCODERS.set('videotoolbox', ['-c:v', 'h264_videotoolbox', '-realtime', '1', '-allow_sw', '0']);
}

function videoEncoder(value) {
	return HARDWARE_ENCODERS.has(value) ? value : 'cpu';
}

function videoArgs(quality, youtube, encoder, fps, resumeAfter) {
	if (quality.mode !== 'transcode') return ['-c:v', 'copy'];
	// Fit landscape and portrait sources without upscaling. Avoid duplicating
	// YouTube frames when video is sparse during standby.
	const short = quality.height;
	const long = Math.round(short * 8 / 9) * 2;
	const scale = `scale=w='min(iw,if(gte(iw,ih),${long},${short}))':h='min(ih,if(gte(iw,ih),${short},${long}))'` +
		':force_original_aspect_ratio=decrease:force_divisible_by=2';
	// YouTube uses millisecond timestamps. Keep 16 ms steps at 60 fps and
	// preserve sparse standby pictures without filling the gaps with duplicates.
	const maxFps = quality.fps || 30;
	const interval = maxFps === 60 ? '0.0155' : '0.032';
	let filter = youtube || (maxFps === 30 && fps >= 59 && fps <= 60) ?
		"select='isnan(prev_selected_t)+gte(t-prev_selected_t," + interval + ")'," + scale : scale;
	// Decode the buffered keyframe for reference, but only encode new pictures.
	// Allow half an output frame for rounding to the encoder's time base.
	if (resumeAfter != null) filter = 'trim=start=' + (resumeAfter + 0.5 / maxFps).toFixed(6) + ',' + filter;
	const hardware = HARDWARE_ENCODERS.get(encoder);
	const codec = hardware ?
		[...hardware, '-pix_fmt', 'nv12', '-bf', '0', '-b:v', Math.floor(quality.kbps * 0.9) + 'k'] :
		['-c:v', 'libx264', '-threads:v', '2', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-tune', 'zerolatency', '-crf', '22'];
	return ['-filter_threads', '1', '-vf', filter, ...(youtube ? ['-fps_mode', 'passthrough'] : ['-fpsmax', String(maxFps)]),
		...codec, ...(encoder === 'videotoolbox' ? ['-g', String(maxFps * 2)] : []), '-maxrate', quality.kbps + 'k',
		'-bufsize', (quality.kbps * 2) + 'k', '-force_key_frames', 'expr:if(isnan(prev_forced_t),1,gte(t,prev_forced_t+2))'];
}

function qualityLabel(output) {
	return output.mode === 'transcode' ? 'Transcode up to ' + output.height + 'p / ' + (output.fps || 30) + ' fps / ' + output.kbps + ' kbps' : 'Passthrough';
}

function uploadLimit(job) {
	return job.youtubeUpload && !job.auto && job.output.mode === 'passthrough' ? MAX_YOUTUBE_PASSTHROUGH_QUEUE : MAX_OUTPUT_QUEUE;
}

// Keep the run clock and standby totals across publisher retries. The media
// clock and the adaptive buffer's gap count belong to the individual attempt.
function runTiming(job, now, flow = job.continuity?.stats(now)) {
	return {
		runId: job.runId,
		elapsedMs: Math.floor(now - job.startedAt),
		interruptions: (job.previousTiming?.interruptions || 0) + (flow?.gaps || 0),
		totalStandbyMs: (job.previousTiming?.totalStandbyMs || 0) + (flow?.totalStandbyMs || 0),
	};
}

// Compare the video handed to this publisher with FFmpeg's latest progress.
// Both clocks restart at the first keyframe. Neither includes player latency.
function uploadLag(job) {
	if (job.firstVideoMs == null || job.outputMs == null || job.waitingToReconnect) return null;
	return Math.max(0, job.continuity.video - job.firstVideoMs - job.outputMs);
}

function encodedKbps(input) {
	const media = input.mediaRate;
	return media?.read(media.last).kbps;
}

function uploadDetails(job, queue) {
	const now = performance.now();
	const bytes = queue ? queue.queuedBytes : job.pipe.writableLength;
	const lag = bytes > 1024 * 1024 ? uploadLag(job) : null;
	const age = queue ? queue.msSinceOutput : job.rate.last == null ? null : Math.round(now - job.rate.last);
	const format = job.input.format;
	return bytes + ' queued bytes' +
		(lag == null ? '' : ', ~' + (lag / 1000).toFixed(1) + ' s behind') +
		(age == null ? ', no output yet' : ', ' + age + ' ms since output') +
		(format ? ' | ' + format.width + 'x' + format.height + (format.fps ? ' ' + format.fps + ' fps' : '') : '') +
		' | ' + (job.input.rate.read(now).kbps ?? '?') + ' kbps received, ' +
		(encodedKbps(job.input) ?? '?') + ' kbps encoded, ' + (job.rate.read(now).kbps ?? '?') + ' kbps out (recent)';
}

function uploadSummary(job) {
	if (job.chunkcast) {
		const stats = job.chunkcast.stats;
		if (!stats) return '';
		const audience = job.chunkcast.reconnecting ? '' :
			' | Viewers ' + stats.viewerCount + ', direct peers ' + stats.meshOpenPeers;
		return audience + ' | Signed chunks ' + stats.signedChunksSent +
			' | Peer bytes ' + stats.meshBytesSent + ', relay bytes ' + stats.relayIngestBytesSent;
	}
	const stats = job.summary;
	if (!stats) return '';
	// Use elapsed time across all attempts. FFmpeg's output clock can lag by
	// seconds on slow links and starts over with each new publisher.
	const elapsed = performance.now() - stats.started;
	const average = Math.round(job.rate.bytes * 8 / Math.max(1, elapsed));
	const delay = stats.peakLag == null ? 'unmeasured' : '~' + (stats.peakLag / 1000).toFixed(1) + ' s';
	return ' | ' + average + ' kbps average upload over ' + (elapsed / 1000).toFixed(1) + ' s' +
		' | Peak queue ' + stats.peakBytes + ' bytes, peak upload delay ' + delay +
		' | Queue drains ' + stats.drains + ', video resumes ' + stats.resumes +
		', retries ' + stats.retries + ', reconnects ' + stats.reconnects;
}

// A child pipe can combine all pending writes into one batch. Its writableLength
// then counts even the part FFmpeg has already read until the entire batch drains.
// Let the pipe batch small tags, but wait for each full batch to drain.
function youtubeUploadPipe(job) {
	const stdin = job.child.stdin;
	let lastVideo, due = 0, timer;
	function send(tag, done) {
		if (stdin.writableLength + tag.length >= stdin.writableHighWaterMark) stdin.write(tag, done);
		else {
			stdin.write(tag);
			done();
		}
	}
	return new Writable({
		write(tag, encoding, done) {
			// Pace catch-up by the queued video clock, keeping audio in order.
			// Leave normal playback, startup, long backlogs and shutdown unthrottled.
			if (tag[0] === 9 && tag[12] === 1 && job.monitor && !job.stopping && !job.ended) {
				const ms = tag.readUIntBE(4, 3) + tag[7] * 0x1000000;
				const behind = job.continuity.video - ms;
				const now = performance.now();
				const delta = ms - lastVideo;
				lastVideo = ms;
				if (delta > 0 && delta < 250 && behind < 20000 && this.writableLength < uploadLimit(job) * 0.75) {
					// Allow a short burst, then drain at twice real time. Speed up
					// for deeper queues so recovery doesn't take minutes.
					const speed = Math.max(2, behind / 4000);
					due = Math.max(now - 75, due + delta / speed);
					if (due - now > 12) {
						timer = setTimeout(send, due - now, tag, done);
						return;
					}
				} else due = now - 75;
			}
			send(tag, done);
		},
		final(done) { stdin.end(done); },
		destroy(error, done) { clearTimeout(timer); done(error); },
	});
}

function transientUploadError(reason) {
	return ['Connection lost', 'Connection timed out', 'Connection refused', 'Could not resolve the server address'].includes(reason) ||
		reason?.startsWith('TCP connection failed') || /^HTTP 5\d\d$/.test(reason);
}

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

	add(bytes, now = performance.now()) {
		if (!(bytes > 0)) return;
		this.last = now;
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
	if (/Unknown encoder.*libopus|Encoder.*libopus.*not found/i.test(line)) return 'Choose FFmpeg with libopus for WHIP';
	if (/Opus.*not compatible with flv|Unsupported audio codec.*flv/i.test(line)) return 'Choose a recent FFmpeg build with enhanced FLV support';
	if (/Unknown encoder.*libx264|Encoder.*libx264.*not found/i.test(line)) return 'FFmpeg needs the libx264 encoder for transcoding';
	const http = /\b(?:HTTP error|Server returned) ([45]\d\d)\b/i.exec(line);
	if (http) return 'HTTP ' + http[1];
	if (/Connection refused|WSAECONNREFUSED/i.test(line)) return 'Connection refused';
	if (/Connection reset|Broken pipe/i.test(line)) return 'Connection lost';
	if (/AAC bitstream not in ADTS format|Error parsing ADTS frame header/i.test(line)) return 'Invalid AAC audio framing';
	if (/timed out/i.test(line)) return 'Connection timed out';
	if (/failed to resolve|cannot resolve|name or service not known|getaddrinfo/i.test(line)) return 'Could not resolve the server address';
	if (/certificate (?:verification failed|verify failed|failed verification)|untrusted root|SEC_E_UNTRUSTED_ROOT|Creating security context failed \(0x80090325\)/i.test(line)) return TLS_CERTIFICATE_ERROR;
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

function incompatibleMacFFmpeg(error) {
	// Darwin EBADARCH is not named by every version of libuv.
	return process.platform === 'darwin' && (error.errno === -86 || error.code === 'EBADARCH' ||
		error.code === 'Unknown system error -86');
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

// YouTube Studio's server URL has an application path, even without a stream key.
function checkYoutubeKey(url) {
	if (/^rtmps?:\/\/[ab]\.rtmps?\.youtube\.com(?::\d+)?\/live2\/*(?:\?backup=1)?$/i.test(url)) {
		throw Error('Paste the YouTube stream key from YouTube Studio.');
	}
}

function whipDestination(server, key) {
	const endpoint = String(server || '').trim();
	const token = String(key || '').trim();
	let parsed;
	try { parsed = new URL(endpoint); } catch (_) {}
	if (!parsed || !(parsed.protocol === 'https:' ||
		(parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname))) ||
		parsed.username || parsed.password || parsed.hash || /[\x00-\x20\\]/.test(endpoint + token) || endpoint.length + token.length > 8192) {
		throw Error('Enter a WHIP HTTPS endpoint or a local HTTP endpoint and an optional bearer token.');
	}
	return parsed.href + '\n' + token;
}

function srtDestination(server, key) {
	const endpoint = String(server || '').trim();
	let parsed;
	try { parsed = new URL(endpoint); } catch (_) {}
	if (!parsed || parsed.protocol !== 'srt:' || !parsed.hostname || !Number(parsed.port) ||
		parsed.username || parsed.password || !['', '/'].includes(parsed.pathname) || endpoint.split('?')[0].includes('#') ||
		/[\x00-\x20\\]/.test(endpoint) || endpoint.length > 4096) {
		throw Error('Enter an SRT listener address such as srt://host:9000.');
	}
	// A stream ID can include the literal #!:: prefix. Keep FFmpeg's original query intact.
	const options = endpoint.includes('?') ? endpoint.slice(endpoint.indexOf('?') + 1).split('&') : [];
	if (options.some(option => /^mode=/i.test(option) && option !== 'mode=caller')) {
		throw Error('SSN sends SRT in caller mode. Set the receiver to listener.');
	}
	const secrets = options.filter(option => /^passphrase=/i.test(option));
	if (secrets.length > 1 || (key && secrets.length)) {
		throw Error('Enter the SRT passphrase once, either in the address or in the passphrase field.');
	}
	const passphrase = secrets.length ? secrets[0].slice('passphrase='.length) : String(key || '');
	if ((secrets.length || passphrase) && !/^[\x20-\x7e]{10,64}$/.test(passphrase)) throw Error('Use 10 to 64 ASCII characters for the SRT passphrase.');
	const query = options.filter(option => option && option !== secrets[0] && option !== 'mode=caller').join('&');
	return 'srt://' + parsed.host.toLowerCase() + (query ? '?' + query : '') + '\n' + passphrase;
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

// Chunkcast presets contain no connection details. The room and signing key
// belong to the running publisher, never to the saved destination.
function persistentDestination(entry) {
	return entry.service === 'Chunkcast' || !!entry.protectedUrl || !!entry.meshcast;
}

class VideoRestream {
	constructor(service, sessionDirectory, notify, publish) {
		this.service = service;
		this.store = new Store({ cwd: sessionDirectory, name: 'video-restream' });
		this.saved = this.store.get('destinations', []);
		this.temporary = new Map();
		this.rtmpPort = this.store.get('rtmpPort', 1935);
		this.rtmpStartup = this.store.get('rtmpStartup') === true;
		this.jobs = new Map();
		this.inputs = new Map();
		this.results = new Map();
		this.lastRuns = new Map();
		this.standbyHistory = new Map();
		this.inputIds = new WeakMap();
		this.revisions = new WeakMap();
		this.meshcastSubscriptions = new Set();
		this.meshcastReports = new WeakMap();
		this.publish = publish;
		this.appVersion = app.getVersion();
		this.logEntries = this.store.get('activity', []);
		this.notify = notify;
		let selected;
		try {
			const savedPath = this.store.get('ffmpeg');
			if (savedPath) selected = safeStorage.decryptString(Buffer.from(savedPath, 'base64'));
		} catch (_) {}
		this.executable = findFFmpeg(selected);
		this.ffmpegError = '';
	}

	// The underlying feed key can be part of a private playback URL.
	inputId(key) {
		const feed = key === 'rtmp-input' ? this.rtmp : key === 'encoder-input' ? this.encoder : this.service.videoFeeds.feeds.get(key);
		if (!feed) return null;
		if (!this.inputIds.has(feed)) this.inputIds.set(feed, randomUUID());
		return this.inputIds.get(feed);
	}

	health(job, now = performance.now()) {
		const stats = job.summary;
		return {
			inputId: job.inputId, runId: job.runId, state: job.state, attempt: job.attempt,
			firstOutputAt: job.firstOutputAt ?? null,
			activeEncoder: job.output.mode === 'transcode' ? job.videoEncoder : null,
			encoderFallback: job.encoderFallback, mode: job.output.mode,
			receivedKbps: job.input.rate.read(now).kbps, encodedKbps: encodedKbps(job.input) ?? null,
			outgoingKbps: job.rate.read(now).kbps, queuedBytes: job.pipe.writableLength,
			queueLimitBytes: uploadLimit(job), uploadLagMs: job.youtubeUpload ? uploadLag(job) : null,
			delay: job.delay ?? null, incidentId: job.incidentId ?? null,
			retryReason: job.waitingToReconnect ? job.retryReason || null : null,
			retryIn: job.retryAt ? Math.max(0, Math.ceil((job.retryAt - now) / 1000)) : null,
			...(stats && { peakQueuedBytes: stats.peakBytes, peakUploadLagMs: stats.peakLag, drains: stats.drains,
				resumes: stats.resumes, retries: stats.retries, reconnects: stats.reconnects }),
		};
	}

	emitChange(job, type, extra) {
		if (!this.publish) return;
		this.publish('restream.' + type, { eventId: randomUUID(), destinationId: job.id, ...this.health(job), ...extra });
	}

	setState(job, state, extra) {
		if (job.state === state) return;
		job.state = state;
		this.emitChange(job, state, extra);
	}

	// Reuse the existing progress check. Keep a warning open through spikes and missing samples.
	checkDelay(job, now, streaming) {
		const lag = streaming ? uploadLag(job) : null;
		if (lag == null || now - job.lastDelayCheck > 6000) {
			job.warningSince = job.criticalSince = job.clearSince = null;
		}
		job.lastDelayCheck = now;
		if (lag == null) return;
		job.warningSince = lag >= 15000 ? job.warningSince ?? now : null;
		job.criticalSince = lag >= 45000 ? job.criticalSince ?? now : null;
		job.clearSince = lag < 5000 ? job.clearSince ?? now : null;
		if (job.delay && job.clearSince != null && now - job.clearSince >= 15000) {
			job.delay = null;
			this.emitChange(job, 'delayRecovered');
			job.incidentId = null;
		} else if (job.delay !== 'critical' && job.criticalSince != null && now - job.criticalSince >= 10000) {
			job.incidentId ??= randomUUID();
			job.delay = 'critical';
			this.emitChange(job, 'delayCritical');
		} else if (!job.delay && job.warningSince != null && now - job.warningSince >= 10000) {
			job.incidentId = randomUUID();
			job.delay = 'warning';
			this.emitChange(job, 'delayWarning');
		}
	}

	revision(entry) {
		if (!this.revisions.has(entry)) this.revisions.set(entry, randomUUID());
		return this.revisions.get(entry);
	}

	canSaveKeys() {
		return safeStorage.isEncryptionAvailable() &&
			(process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text');
	}

	status() {
		const encoder = this.encoder;
		return {
			sequence: ++statusSequence,
			encoder: encoder && {
				enabled: !encoder.closed, protocol: encoder.platform, port: encoder.port, host: encoder.host,
				message: encoder.message, silent: encoder.silent, encrypted: encoder.encrypted,
				layers: encoder.available?.().map(layer => layer.format) || [],
			},
			hasFFmpeg: !!this.executable, ffmpegError: this.ffmpegError, canSave: this.canSaveKeys(), hasLog: !!this.logEntries.length,
			rtmp: {
				enabled: !!this.rtmp?.server?.listening, port: this.rtmpPort,
				startOnLaunch: this.rtmpStartup, startupError: this.rtmpStartupError || null,
				message: this.rtmp?.message || 'Waiting for encoder',
			},
			destinations: this.saved.map(entry => {
				const { id, name, service, quality, sourceHeight, encoder } = entry;
				const job = this.jobs.get(id);
				return {
					id, name, service: service || '', sourceHeight: sourceHeight || 0, quality: outputQuality(quality), ...this.results.get(id),
					revision: this.revision(entry), rtmpAutoStart: entry.rtmpAutoStart === true,
					encoder: videoEncoder(encoder), activeEncoder: job?.videoEncoder,
					...(job?.websiteInput),
					...(service === 'Chunkcast' && { hasViewerLink: !!job?.chunkcast?.watchUrl }),
					...(entry.meshcast && { meshcast: entry.meshcast }),
					...(entry.protectedChannels && (!entry.meshcast || entry.meshcast.scopes.includes('restreams:read')) && { hasChannels: true }),
					...(job && { output: job.output, backlog: job.backlog, inputFormat: job.input.format, audioMode: job.audioMode,
						transfer: { bytes: job.rate.bytes, ...runTiming(job, performance.now()) } }),
					active: !!job,
				};
			}),
		};
	}

	// Details stay local to the last run of each destination. Don't copy the
	// entire history into each progress update during a long broadcast.
	interruptions(id, runId) {
		const history = this.standbyHistory.get(id);
		if (!history || history.runId !== runId) return [];
		const now = performance.now();
		return history.gaps.map(({ start, end, reason }) => ({
			elapsedMs: Math.max(0, Math.floor(start - history.startedAt)),
			durationMs: Math.round((end ?? now) - start), ongoing: end == null, reason,
		}));
	}

	stats(key) {
		const now = performance.now();
		const input = key === 'rtmp-input' ? (this.rtmp?.publisher && this.rtmp) : key === 'encoder-input' ? this.encoder : this.inputs.get(key);
		const outputs = [];
		for (const job of this.jobs.values()) {
			if (job.key !== key) continue;
			const continuity = job.continuity?.stats(now);
			outputs.push({ id: job.id, ...job.rate.read(now), seconds: job.seconds, ...runTiming(job, now, continuity),
				...(job.chunkcast && { chunkcast: job.chunkcast.reconnecting ? null : job.chunkcast.stats }),
				...(job.youtubeUpload && { uploadLagMs: uploadLag(job), uploadLimit: uploadLimit(job), retryReason: job.retryReason,
					retryIn: job.retryAt ? Math.max(0, Math.ceil((job.retryAt - now) / 1000)) : null }),
				continuity, queuedBytes: job.pipe.writableLength });
		}
		return { input: input ? { ...input.rate.read(now), format: input.format, video: input.video, audio: input.audio, activeLinks: input.activeLinks?.(),
			...(input.videoRate && { videoRate: input.videoRate.read(now) }),
			layers: input.available?.().map(layer => ({ ...layer.format, ...layer.rate.read(now), videoRate: layer.videoRate.read(now) })) } : null, outputs };
	}

	async enableEncoder(config) {
		if (this.openingEncoder || (this.encoder && !this.encoder.closed)) throw Error('Stop the other network input first.');
		if (!this.executable) throw Error('Choose FFmpeg before enabling this input.');
		const request = this.openingEncoder = {};
		try {
			const input = await require('./encoder-input').openEncoder(this, config, () => new MediaRate());
			if (this.openingEncoder !== request) return input.close();
			this.encoder = input;
			if (input.platform === 'whip' && this.canSaveKeys()) {
				try {
					const saved = this.store.get('whipToken');
					if (saved) input.secret = safeStorage.decryptString(Buffer.from(saved, 'base64'));
					else this.store.set('whipToken', safeStorage.encryptString(input.secret).toString('base64'));
				} catch (_) {
					// A new receiver can still use its temporary token.
				}
			}
			this.writeLog(input.platform + ' input | Enabled');
			this.notify();
		} finally {
			if (this.openingEncoder === request) this.openingEncoder = null;
		}
	}

	disableEncoder() {
		this.openingEncoder = null;
		const input = this.encoder;
		if (!input) return;
		this.encoder = null;
		for (const job of this.jobs.values()) {
			if (job.key === 'encoder-input') this.stop(job.key, job.id);
		}
		input.close();
		this.notify();
	}

	selectLayer(id, height) {
		const entry = this.saved.find(row => row.id === id);
		if (!entry || this.jobs.has(id) || this.encoder?.platform !== 'whip' ||
			(height !== 0 && !this.encoder.available().some(layer => layer.format.height === height))) {
			throw Error('Choose an available WHIP layer for a stopped destination.');
		}
		const next = this.saved.map(row => row === entry ? { ...row, sourceHeight: height } : row);
		if (persistentDestination(entry)) this.store.set('destinations', next.filter(persistentDestination));
		this.saved = next;
	}

	logLine(job, message) {
		const service = job.ingestKbps && job.youtubeUpload ? job.service + ' ' : '';
		return job.input.platform + ' -> ' + service + job.transport + ' ' + job.id.slice(0, 8) + ' | ' + message;
	}

	logSnapshot() {
		const start = this.logEntries.findLastIndex(line => line.includes(SESSION_MARKER));
		const lines = this.logEntries.slice(Math.max(0, start));
		for (const job of this.jobs.values()) {
			if (!job.youtubeUpload && !job.chunkcast) continue;
			const status = job.retryAt ? job.retryReason + '. Retry #' + job.retryStep : this.results.get(job.id)?.message;
			const detail = job.chunkcast ? '' : ' | ' + (job.waitingToReconnect ? 'Waiting to reconnect' : uploadDetails(job));
			lines.push(new Date().toISOString() + ' ' + this.logLine(job,
				'Current: ' + status + ' | ' + (job.auto ? 'Auto / ' : '') + qualityLabel(job.output) + detail + uploadSummary(job)));
		}
		if (start > 0) lines.push('', '--- Earlier sessions ---', ...this.logEntries.slice(0, start));
		return lines;
	}

	record(job, message, failed = false) {
		const queue = job.backlog;
		if (queue && message.startsWith('Upload fell behind')) {
			if (job.youtubeUpload) {
				const cause = queue.limitBytes !== BASE_OUTPUT_QUEUE ? 'Queue full' :
					queue.msSinceOutput == null ? 'No initial output' : 'No output for ' + UPLOAD_TIMEOUT_SECONDS + ' s';
				message += ' | ' + cause + ' (' + queue.limitBytes / 1048576 + ' MiB limit) | ' + uploadDetails(job, queue);
			} else message += ' | ' + queue.queuedBytes + ' queued bytes, ' +
				(queue.msSinceOutput == null ? 'no output yet' : queue.msSinceOutput + ' ms since output');
		}
		this.writeLog(this.logLine(job, message), failed);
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

	setRtmpAutoStart({ id, revision, enabled }) {
		const entry = this.saved.find(item => item.id === id);
		if (!entry || entry.meshcast || entry.service === 'Chunkcast' || revision !== this.revision(entry) || typeof enabled !== 'boolean') {
			throw Error('Check the destination and try again.');
		}
		if (enabled) {
			if (!this.rtmp?.server?.listening) throw Error('Enable RTMP input first.');
			this.destinationUrl(entry);
		}
		const updated = { ...entry };
		if (enabled) updated.rtmpAutoStart = true;
		else delete updated.rtmpAutoStart;
		const next = this.saved.map(row => row === entry ? updated : row);
		if (persistentDestination(entry)) this.store.set('destinations', next.filter(persistentDestination));
		this.saved = next;
	}

	startRtmpDestinations(input) {
		if (input !== this.rtmp || !input.publisher || !input.hasMedia) return;
		for (const entry of this.saved) {
			if (entry.rtmpAutoStart !== true || entry.meshcast || entry.service === 'Chunkcast' || this.jobs.has(entry.id)) continue;
			try {
				this.start(input.key, entry.id);
			} catch (error) {
				const message = error?.incompatibleFFmpeg ? 'FFmpeg could not start.' :
					this.executable ? 'Automatic start failed. Check the saved connection.' : 'Choose FFmpeg before streaming.';
				this.results.set(entry.id, { key: input.key, message, failed: true });
				this.inputLog(entry.id.slice(0, 8) + ' | ' + message, true);
			}
		}
	}

	setRtmpStartup(enabled) {
		if (typeof enabled !== 'boolean') throw Error('Choose whether to start RTMP on launch.');
		if (enabled && (!this.rtmp?.server?.listening || !this.canSaveKeys() || !this.store.get('rtmpKey'))) {
			throw Error('Enable RTMP input with secure storage available first.');
		}
		this.store.set('rtmpStartup', enabled);
		this.rtmpStartup = enabled;
		this.rtmpStartupError = null;
	}

	async restoreRtmp() {
		// A renderer reload must never re-enable a receiver that was turned off.
		if (this.checkedRtmpStartup) return;
		this.checkedRtmpStartup = true;
		if (!this.rtmpStartup || this.rtmp) return;
		try {
			await this.enableRtmp(this.rtmpPort, true);
		} catch (error) {
			this.rtmpStartupError = /^(Unlock secure storage|RTMP port|Could not open the local RTMP port|Choose a port)/.test(error.message) ?
				error.message : 'Could not restore RTMP input. Check the input settings.';
			this.inputLog(this.rtmpStartupError, true);
		}
	}

	async enableRtmp(port, restoring = false) {
		if (this.rtmp) throw Error('RTMP input is already enabled.');
		if (!Number.isInteger(port) || port < 1024 || port > 65535) throw Error('Choose a port from 1024 through 65535.');
		this.rtmpStartupError = null;
		if (!this.inputSecret) {
			const saved = this.store.get('rtmpKey');
			try { if (saved) this.inputSecret = safeStorage.decryptString(Buffer.from(saved, 'base64')); } catch (_) {}
			if ((restoring || this.rtmpStartup) && (!this.inputSecret || !this.canSaveKeys())) {
				throw Error('Unlock secure storage and restart SSApp to use the saved RTMP key.');
			}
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

	disableRtmp(forgetStartup = false) {
		if (forgetStartup && this.rtmpStartup) this.setRtmpStartup(false);
		const input = this.rtmp;
		if (!input) return;
		this.rtmp = null;
		input.close();
		for (const job of this.jobs.values()) {
			if (job.input === input) this.stop(job.key, job.id);
		}
		this.inputLog('Disabled');
	}

	// A transport failure can be followed by an automatic OBS reconnect.
	// A clean unpublish or an explicit Stop must still end immediately.
	waitForEncoder(input) {
		for (const job of input.jobs) {
			if (job.waitingToReconnect || !job.continuity?.key || job.ended || job.stopping) {
				this.finish(job, 'Encoder disconnected', true);
				continue;
			}
			job.continuity.hold('Encoder disconnected');
			if (job.continuity.gap) job.continuity.gap.reason = 'Encoder disconnected';
			job.waitForKeyframe = true;
			if (!job.encoderDeadline) {
				this.record(job, 'Encoder disconnected. Waiting up to 30 s for a new keyframe.');
				job.encoderDeadline = setTimeout(() => this.finish(job, 'Encoder did not reconnect within 30 s.', true), 30000);
			}
		}
	}

	endRtmpJobs(input, sourceError) {
		for (const job of input.jobs) {
			if (job.waitingToReconnect) {
				this.finish(job, sourceError || 'Source ended', !!sourceError);
				continue;
			}
			job.ended = true;
			clearTimeout(job.encoderDeadline);
			job.sourceError = sourceError;
			input.jobs.delete(job);
			job.continuity?.close(true);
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
		this.ffmpegError = '';
	}

	destinationUrl(entry) {
		let url = this.temporary.get(entry.id);
		if (!url) {
			try { url = safeStorage.decryptString(Buffer.from(entry.protectedUrl, 'base64')); }
			catch (_) { throw Error('Edit this destination and enter its publishing details again.'); }
		}
		if (entry.service === 'Self-hosted SSN') this.checkRemoteSsn(url);
		if (entry.service === 'YouTube') checkYoutubeKey(url);
		// Older presets stored only the URL and a user-editable destination name.
		return entry.service === undefined ? kickPublishingUrl(url) : url;
	}

	checkRemoteSsn(url) {
		const target = new URL(url);
		if (!/^rtmp:\/\/127\.0\.0\.1:\d+\/live\/[\w-]+$/.test(url) || Number(target.port) < 1024) {
			throw Error('Use the forwarded server URL and stream key from the other SSN.');
		}
		if ((this.rtmp?.server?.listening && Number(target.port) === this.rtmpPort) ||
			(this.inputSecret && target.pathname === '/live/' + this.inputSecret)) {
			throw Error('This is your own RTMP input. Use the SSH tunnel port and the other SSN stream key.');
		}
	}

	channelAccess(entry) {
		let access;
		try { access = JSON.parse(safeStorage.decryptString(Buffer.from(entry.protectedChannels, 'base64'))); }
		catch (_) { throw Error('Unlock secure storage or edit the destination and reconnect.'); }
		if (entry.meshcast && (access.stream !== entry.meshcast.stream || !(access.expiresAt > Date.now()))) {
			throw Error('Edit this destination and connect to Meshcast again.');
		}
		return access;
	}

	async cloudChannels({ id, revision, change }) {
		const entry = this.saved.find(row => row.id === id);
		if (!entry?.protectedChannels || revision !== this.revision(entry)) throw Error('Open Channels again.');
		const access = this.channelAccess(entry);
		const api = require('./restream-channels');
		const current = () => this.saved.includes(entry);
		if (entry.meshcast) {
			const last = this.meshcastReports.get(entry);
			if (!change && last?.pending) return last.pending;
			const report = { states: last?.states || new Map() };
			this.meshcastReports.set(entry, report);
			report.pending = api.connectedChannels(access, change, current);
			try {
				const result = await report.pending;
				if (current() && this.meshcastReports.get(entry) === report && result.outputs) {
					const next = new Map();
					for (const { id: channelId, enabled, state, expiresAt } of result.outputs) {
						const value = enabled + ':' + state;
						next.set(channelId, value);
						if (report.states.get(channelId) === value) continue;
						this.publish?.('restream.meshcastChannel', { eventId: randomUUID(), destinationId: id,
							channelId, enabled, state, expiresAt, runId: this.jobs.get(id)?.runId || null });
					}
					report.states = next;
				}
				return result;
			} finally {
				delete report.pending;
			}
		}
		return api.channels(entry.service, access, this.destinationUrl(entry), change, current);
	}

	async watchMeshcast(job) {
		const entry = this.saved.find(row => row.id === job.id);
		if (this.jobs.get(job.id) !== job || job.waitingToReconnect ||
			!this.meshcastSubscriptions.has(job.id) || !entry?.meshcast?.scopes.includes('restreams:read')) return;
		let result;
		try { result = await this.cloudChannels({ id: job.id, revision: this.revision(entry) }); }
		catch (_) { return; }
		if (this.jobs.get(job.id) !== job || job.waitingToReconnect) return;
		const delay = Math.max(10000, (result.retryAt || 0) - Date.now());
		job.meshcastTimer = setTimeout(() => this.watchMeshcast(job), delay);
	}

	async previewMeshcast({ id, revision }) {
		const entry = this.saved.find(row => row.id === id);
		if (!entry?.meshcast || revision !== this.revision(entry)) throw Error('Review the Meshcast destination again.');
		const preview = await require('./meshcast-connect').preview(this.channelAccess(entry));
		if (!this.saved.includes(entry)) throw Error('Review the Meshcast destination again.');
		return preview;
	}

	async reviewMeshcast(key, data) {
		const plan = await this.previewMeshcast(data);
		if (!plan.ready) return plan;
		this.meshcastReviews ??= new Map();
		const approval = randomUUID();
		this.meshcastReviews.set(data.id, { approval, key, revision: data.revision, plan, expires: Date.now() + 60000 });
		return { ...plan, approval };
	}

	takeMeshcastReview(key, { id, approval }) {
		if (!approval) return;
		const review = this.meshcastReviews?.get(id);
		const entry = this.saved.find(row => row.id === id);
		if (!entry?.meshcast || review?.approval !== approval || review.key !== key ||
			review.revision !== this.revision(entry) || review.expires <= Date.now()) throw Error('Review the Meshcast stream again.');
		this.meshcastReviews.delete(id);
		return review.plan;
	}

	async meshcastBroadcast({ id, revision, leaseId }) {
		const entry = this.saved.find(row => row.id === id);
		if (!entry?.meshcast || revision !== this.revision(entry)) throw Error('Review the Meshcast destination again.');
		const access = this.channelAccess(entry);
		const api = require('./meshcast-connect');
		if (leaseId === undefined) return api.broadcast(access);
		const job = this.jobs.get(id);
		await api.endBroadcast(access, leaseId);
		if (job && this.jobs.get(id)?.runId === job.runId) this.stop(job.key, id);
		return { phase: 'stopping' };
	}

	saveDestination({ name, service, server, key, quality, encoder, channels }, id, grant) {
		const current = id === undefined ? null : this.saved.find(entry => entry.id === id);
		if (id !== undefined && !current) throw Error('Destination not found.');
		if (current && this.jobs.has(id)) throw Error('Stop this destination before editing its connection.');
		const settings = outputQuality(quality ?? current?.quality);
		encoder = settings.mode === 'transcode' ? videoEncoder(encoder ?? current?.encoder) : 'cpu';
		const keep = !grant && current && !server && !key && (current.service || '') === service;
		let protectedChannels = keep && channels !== null ? current.protectedChannels : null;
		if (grant) {
			if (service !== 'Meshcast' || server || key || channels || !grant.scopes.includes('streams:publish')) {
				throw Error('Choose one Meshcast publishing connection.');
			}
			if (!this.canSaveKeys()) throw Error('Unlock secure storage to connect Meshcast.');
			if (this.saved.some(row => row !== current && row.meshcast?.stream === grant.stream)) {
				throw Error('This Meshcast stream is already in the list.');
			}
			protectedChannels = safeStorage.encryptString(JSON.stringify(grant)).toString('base64');
		} else if (keep && current.meshcast && channels !== undefined) {
			throw Error('Connect again to change Meshcast permissions.');
		} else if (channels) {
			if (!this.canSaveKeys()) throw Error('Unlock secure storage to save channel controls.');
			const access = require('./restream-channels').channelAccess(service, channels);
			protectedChannels = safeStorage.encryptString(JSON.stringify(access)).toString('base64');
		}
		if (keep) {
			const label = String(name || current.name).trim().slice(0, 80);
			if (!label) throw Error('Enter a destination name.');
			const updated = { ...current, name: label, quality: settings, encoder };
			if (protectedChannels) updated.protectedChannels = protectedChannels;
			else delete updated.protectedChannels;
			const next = this.saved.map(item => item === current ? updated : item);
			if (persistentDestination(current)) this.store.set('destinations', next.filter(persistentDestination));
			this.saved = next;
			if (videoEncoder(current.encoder) !== encoder || JSON.stringify(outputQuality(current.quality)) !== JSON.stringify(settings)) this.results.delete(id);
			return;
		}
		const chunkcast = service === 'Chunkcast';
		if (service === 'Cloudflare Stream') {
			server = 'rtmps://live.cloudflare.com:443/live';
			if (!/^[a-zA-Z0-9_=-]+$/.test(String(key || '').trim())) throw Error('Paste the RTMPS stream key from Cloudflare Stream.');
		}
		if (service === 'Meshcast' && !grant && !String(key || '').trim()) throw Error('Paste the RTMP stream key from Meshcast Studio.');
		let url = null;
		if (service === 'SRT') url = srtDestination(server, key);
		else if (service === 'WHIP') url = whipDestination(server, key);
		else if (!chunkcast && !grant) url = publishingUrl(server, key);
		if (service === 'YouTube') checkYoutubeKey(url);
		if (service === 'Facebook' && /^\/rtmp\/*$/i.test(new URL(url).pathname)) {
			throw Error('Paste the Facebook stream key from Live Producer.');
		}
		if (service === 'Self-hosted SSN') {
			if (!key) throw Error('Enter the stream key from the other SSN.');
			this.checkRemoteSsn(url);
		}
		if (service === 'Kick') url = kickPublishingUrl(url);
		const urlId = url && publishingUrlId(url);
		for (const entry of this.saved) {
			if (!url || entry === current || entry.service === 'Chunkcast') continue;
			let existing;
			try { existing = this.destinationUrl(entry); } catch (_) { continue; }
			if (urlId === publishingUrlId(existing)) throw Error('This destination is already in the list.');
		}
		let label = String(name || current?.name || '').trim().slice(0, 80);
		if (!label && ['Twitch', 'YouTube', 'Kick', 'Facebook', 'Rumble', 'TikTok', 'Chunkcast', 'SRT', 'Self-hosted SSN', 'Meshcast', 'Cloudflare Stream'].includes(service)) {
			const names = new Set(this.saved.map(entry => entry.name));
			label = service;
			for (let number = 2; names.has(label); number++) label = service + ' ' + number;
		}
		const entry = { id: current?.id || randomUUID(), name: label || new URL(url.split('\n')[0]).hostname,
			service: service || '', quality: settings, encoder, sourceHeight: current?.sourceHeight || 0 };
		if (protectedChannels) entry.protectedChannels = protectedChannels;
		if (grant) {
			const { stream, label, scopes, expiresAt } = grant;
			entry.meshcast = { stream, label, scopes, expiresAt };
		}
		if (url && this.canSaveKeys()) entry.protectedUrl = safeStorage.encryptString(url).toString('base64');
		else if (url && current && persistentDestination(current)) throw Error('Secure storage is unavailable. Unlock it to update this saved connection.');
		const next = current ? this.saved.map(item => item === current ? entry : item) : [...this.saved, entry];
		if (persistentDestination(entry)) {
			this.store.set('destinations', next.filter(persistentDestination));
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
		if (persistentDestination(entry)) this.store.set('destinations', next.filter(persistentDestination));
		this.saved = next;
	}

	remove(id) {
		if (this.jobs.has(id)) throw Error('Stop this destination before removing it.');
		const next = this.saved.filter(entry => entry.id !== id);
		this.store.set('destinations', next.filter(persistentDestination));
		this.saved = next;
		this.temporary.delete(id);
		this.results.delete(id);
		this.lastRuns.delete(id);
		this.standbyHistory.delete(id);
	}

	// Share one HLS reader. YouTube uses complete FLV tags so a stalled reader
	// can be replaced without closing any publisher.
	// A blocked publisher has its own bounded pipe and cannot stall another.
	openInput(key, feed, owner) {
		feed.playbackError = null;
		const stop = () => this.stopInput(input, 'Source stopped');
		const input = { key, platform: feed.platform || 'meshcast', rate: new MediaRate(), jobs: new Set(), cleanup: () => {
			feed.controller.signal.removeEventListener('abort', stop);
			owner?.removeListener('destroyed', stop);
		} };
		if (input.platform === 'youtube') input.feed = feed;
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
		const youtube = input.platform === 'youtube';
		let outputHeader = false;
		const child = this.run([
			'-nostdin', '-hide_banner', '-nostats', '-loglevel', 'info', '-threads', '1',
			...(input.platform === 'youtube' ? YOUTUBE_TIMESTAMPS : []),
			'-protocol_whitelist', 'http,tcp,crypto', '-rw_timeout', '150000000', '-re', '-f', 'hls',
			...(resume ? ['-live_start_index', '-1'] : []), '-i', inputUrl,
			'-map', '0:v:0', '-map', '0:a:0', '-c', 'copy',
			...(youtube ? ['-flvflags', 'no_duration_filesize', '-f', 'flv'] :
				['-bsf:v', 'h264_mp4toannexb', ...(preserveAacHeaders ? [] : ['-bsf:a', 'aac_adtstoasc']), '-f', 'mpegts']),
			'-flush_packets', '1', 'pipe:1',
		], 'ignore', reason => {
			for (const job of input.jobs) this.record(job, 'Source: ' + reason, true);
		}, line => {
			if (/^Output #0, (mpegts|flv),/.test(line)) outputHeader = true;
			if (!outputHeader || !/^\s*Stream #\d+:\d+.*Video: h264\b/.test(line)) return;
			const size = /,\s*(\d{2,5})x(\d{2,5})\b/.exec(line);
			const fps = /,\s*([\d.]+) fps\b/.exec(line);
			if (size) input.format = { width: Number(size[1]), height: Number(size[2]), fps: fps ? Number(fps[1]) : null };
		});
		input.child = child;
		let parser;
		if (youtube) {
			input.readerStartedAt = performance.now();
			input.mediaRate = new MediaRate();
			const Flv = require('node-media-server/src/protocol/flv');
			parser = new Flv();
			const headers = {};
			input.addJob = job => {
				this.writeInput(job, Flv.createHeader(true, true));
				job.waitForKeyframe = true;
			};
			for (const job of input.jobs) {
				job.continuity?.hold('YouTube reader restarted');
				job.waitForKeyframe = true;
			}
			parser.onPacketCallback = packet => {
				const kind = packet.codec_type;
				if (kind !== 8 && kind !== 9) return;
				const tag = Flv.createMessage(packet);
				if (tag[12] === 0) {
					headers[kind] = tag;
					for (const job of input.jobs) if (!job.waitForKeyframe) this.writeInput(job, tag);
					return;
				}
				if (tag[12] !== 1) return;
				// Compare wall-clock throughput with bytes per second of encoded
				// media. Buffered HLS segments can arrive much faster than playback.
				const rate = input.mediaRate;
				if (rate.last != null && Math.abs(packet.dts - rate.last) > 2500) rate.reset();
				rate.add(tag.length, Math.max(rate.last ?? 0, packet.dts));
				const key = kind === 9 && tag[11] === 0x17 && headers[8] && headers[9];
				if (key) input.firstMedia ??= input.rate.last;
				if (key && input.recoveryTimer) {
					clearTimeout(input.recoveryTimer);
					input.recoveryTimer = null;
					input.resumedAt = input.rate.last;
					input.userRecovery = false;
					for (const job of [...input.jobs]) {
						if (job.waitingToReconnect && !job.restarting) this.reconnectDestination(job);
						else if (job.reconnectUntil) job.reconnectUntil = input.rate.last + STALL_MS;
					}
				}
				for (const job of input.jobs) {
					if (job.waitForKeyframe) {
						if (!key) continue;
						this.writeInput(job, headers[8]);
						this.writeInput(job, headers[9]);
						job.waitForKeyframe = false;
					}
					this.writeInput(job, tag);
				}
			};
		}
		child.stdout.on('data', chunk => {
			if (input.child !== child || this.inputs.get(input.key) !== input) return;
			input.rate.add(chunk.length);
			if (parser) {
				try {
					if (!parser.parserData(chunk)) return;
				} catch (_) {}
				return child.kill('SIGKILL');
			}
			for (const job of input.jobs) this.writeInput(job, chunk);
		});
		child.once('error', error => this.stopInput(input, 'Could not run FFmpeg. Choose its executable again.', true, child, error.code));
		child.once('close', (code, signal) => {
			if (this.inputs.get(input.key) !== input || input.child !== child) return;
			if (input.platform === 'youtube' && (input.firstMedia != null || code === 0 || (feed.session && feed.playbackError))) {
				return this.checkYoutubeReader(input, feed, child);
			}
			if (code !== 0) return this.stopInput(input, feed.playbackError || 'Could not read H.264 video and AAC audio. Check the source player and start again.', true, child, code ?? signal);
			this.drainInput(input, feed.playbackError);
		});
	}

	continuityChanged(job, reason, standby) {
		if (this.jobs.get(job.id) !== job || job.stopping || job.ended || job.waitingToReconnect) return;
		const input = job.input;
		let details = reason;
		if (standby) {
			// Keep the gap itself so a later player diagnosis and its exact end time are included.
			this.standbyHistory.get(job.id).gaps.push(job.continuity.gap);
			details = 'Repeating keyframe with muted audio | ' +
				Math.round(performance.now() - job.continuity.lastVideo) + ' ms since video, ' +
				job.pipe.writableLength + ' queued upload bytes';
			if (input.platform === 'youtube' && !input.gapCheck) this.inspectYoutubeGap(input);
		} else {
			if (job.summary) job.summary.resumes++;
			clearTimeout(job.encoderDeadline);
			job.encoderDeadline = null;
		}
		this.checkProgress(job, details);
	}

	// Inspect the watch player only while actual program video is missing.
	// Never infer an ad from low bitrate or refresh a page during an ad.
	async inspectYoutubeGap(input) {
		const active = () => this.inputs.get(input.key) === input && [...input.jobs].filter(job => job.continuity?.gap && !job.waitingToReconnect);
		const jobs = active();
		if (!jobs?.length) {
			input.gapCheck = null;
			input.endSeen = null;
			return;
		}
		input.gapCheck = setTimeout(() => this.inspectYoutubeGap(input), 2500);
		const age = performance.now() - jobs[0].continuity.gap.start;
		if (age > YOUTUBE_RECOVERY_MS) return this.stopInput(input, 'YouTube video did not return within five minutes.', true);
		const child = input.child;
		if (input.checkingGap) return;
		input.checkingGap = true;
		let state;
		try {
			state = await input.feed.window?.webContents.executeJavaScript("window.ssappReadVideoFeed?.('status')");
		} catch (_) {} finally { input.checkingGap = false; }
		if (!state || !active()?.length || child !== input.child) return;
		if (state.ended) {
			// Give the reader time to pick up the final fragments and HLS end marker.
			// Normally checkYoutubeReader drains the publishers on its clean exit.
			input.endSeen ??= performance.now();
			if (child.exitCode !== null || performance.now() - input.endSeen >= 5000) this.drainInput(input);
			return;
		}
		input.endSeen = null;
		const reason = state.ad ? 'YouTube ad' : input.userRecovery ? 'Check the YouTube player' : state.playerError ? 'YouTube playback error' :
			state.buffering ? 'YouTube buffering' : 'Waiting for YouTube video';
		for (const job of active()) {
			if (job.continuity.gap.reason === reason) continue;
			job.continuity.gap.reason = reason;
			this.checkProgress(job);
		}
		if (!state.ad && child.exitCode === null && !child.killed && age >= 15000 && performance.now() - input.readerStartedAt >= 15000 &&
			(state.playerError || (state.ready && age >= 30000)) && performance.now() - (input.lastReaderRestart ?? -Infinity) > 30000) {
			input.lastReaderRestart = performance.now();
			this.writeLog('YouTube | Video stalled for ' + Math.round(age / 1000) + ' s. Restarting the media reader.');
			child.kill('SIGKILL');
		}
	}

	async checkYoutubeReader(input, feed, child, previous, rejoinLive = false) {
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
		const wc = feed.window?.webContents;
		let media;
		try {
			if (rejoinLive && (!feed.session || !wc || feed.window.isVisible())) rejoinLive = false;
			media = await wc?.executeJavaScript(rejoinLive ?
				"window.ssappReadVideoFeed?.('index.m3u8', true)" : "window.ssappReadVideoFeed?.('index.m3u8')");
		} catch (_) {}
		if (this.inputs.get(input.key) !== input || input.child !== child) return;
		if (media?.ended) return this.drainInput(input);
		if (input.resumedAt && input.rate.last - input.resumedAt >= YOUTUBE_RECOVERY_MS) {
			input.playbackRetries = 0;
			input.resumedAt = null;
		}
		// Retry the same dedicated watch page only for a playable live broadcast.
		// Never reload a shared local feed, a sign-in prompt or an operator's visible player.
		if (feed.session && media?.retryable && wc && !wc.isDestroyed() && !feed.window.isVisible() &&
			!wc.isLoadingMainFrame() && (input.playbackRetries || 0) < 2) {
			input.playbackRetries = (input.playbackRetries || 0) + 1;
			feed.playbackError = null;
			for (const job of input.jobs) {
				this.record(job, 'YouTube stopped playback. Retrying (' + input.playbackRetries + '/2)');
				if (!job.continuity?.gap) {
					this.results.set(job.id, { key: job.key, message: 'Waiting for source' });
					this.setState(job, 'waiting');
				}
			}
			this.notify();
			wc.reload();
			input.retry = setTimeout(() => this.checkYoutubeReader(input, feed, child, null, true), 3000 * input.playbackRetries);
			return;
		}
		if (media?.playerError || (feed.playbackError && !media?.text)) {
			if (media?.retryable && input.playbackRetries >= 2) {
				if ([...input.jobs].some(job => job.continuity?.key)) {
					if (!input.userRecovery) {
						this.writeLog('YouTube | Two playback retries used. Waiting for playback to resume. Check the YouTube player.', true);
						input.userRecovery = true;
					}
					input.retry = setTimeout(() => this.checkYoutubeReader(input, feed, child), 3000);
					return;
				}
				return this.drainInput(input, 'YouTube playback stopped after two retries. Check the YouTube player or use RTMP input from OBS.');
			}
			return this.drainInput(input, feed.playbackError || 'YouTube stopped playback. Open the YouTube player and retry playback.');
		}
		if (input.firstMedia == null && !input.playbackRetries) return failed();
		// Wait for fresh audio AND video before joining the live edge. Keep
		// the existing RTMP publishers open while the program is unavailable.
		if (media?.text && previous && media.audioSequence > previous.audioSequence && media.videoSequence > previous.videoSequence) {
			feed.playbackError = null;
			return this.startReader(input, feed, input.firstMedia != null);
		}
		input.retry = setTimeout(() => this.checkYoutubeReader(input, feed, child,
			media?.text ? previous || media : null, rejoinLive && !media?.text && !media?.rejoiningLive), 2000);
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
			job.continuity?.close(true);
			if (job.youtubeUpload && !sourceError) this.checkUploadQueue(job);
			job.pipe.end();
		}
		if (this.inputs.get(input.key) === input) this.releaseInput(input);
	}

	reconnectDestination(job) {
		if (this.jobs.get(job.id) !== job || job.stopping || job.ended) return;
		try { this.start(job.key, job.id, job); }
		catch (error) {
			this.finish(job, error?.incompatibleFFmpeg ? 'FFmpeg could not start.' :
				'Could not reconnect this destination. Check its connection and start it again.', true);
		}
	}

	adjustAutoUpload(job, reason) {
		// Simulcast layers emitted together can cross the stale threshold a
		// few milliseconds apart. Only switch to a demonstrably live layer.
		const now = performance.now();
		const lower = job.input.platform === 'whip' && !job.pinned && job.output.mode === 'passthrough' &&
			now - job.input.parent.lastAudio < 1000 && job.input.parent.available().find(layer =>
				layer.format.height < job.input.format.height && now - layer.lastFrame < 1000);
		if (reason === 'Connection lost' || reason === SRT_CONNECT_FAILED) {
			if (job.retriedConnection) return false;
			job.retriedConnection = true;
		} else if (lower) {
			job.nextInput = lower;
		} else {
			if (reason === 'WHIP layer stopped') return false;
			const limit = AUTO_LIMITS[job.step];
			if (!limit) return false;
			// Use the sustained input rate as a ceiling, not one quiet sample.
			const rate = job.input.rate;
			const average = rate.bytes * 8 / Math.max(1, rate.last - rate.started * 1000);
			const cap = Math.min(limit.kbps, Math.floor(average * 0.7), Math.floor((job.output.kbps || Infinity) * 0.7));
			if (cap < 300) return false;
			job.output = { ...limit, kbps: cap };
			job.step++;
		}
		return true;
	}

	// Keep the shared reader and the destination reservation. Only the failed
	// publisher restarts, with fresh headers and the next live keyframe.
	retryUpload(job, reason) {
		if (job.chunkcast || job.ended || job.stopping || job.encoderDeadline || job.waitingToReconnect) return false;
		const established = job.monitor && job.seconds > job.startSeconds;
		const error = job.child.mediaError;
		let delay = 0;
		let action = '';
		if (job.meshcast && reason === 'Connection lost') {
			if (!job.whip?.connected || job.input.recoveryTimer) return false;
			if (job.seconds - job.startSeconds >= 60) job.retryStep = 0;
			if (job.retryStep >= 3) return false;
			delay = [2, 5, 10][job.retryStep++];
			job.retryReason = reason;
			job.retrySince ??= performance.now();
			this.results.set(job.id, { key: job.key, message: 'Reconnecting to Meshcast' });
			this.notify();
		} else if (job.youtubeUpload) {
			if (job.rejected || (error && !transientUploadError(error))) return false;
			if (job.seconds - job.startSeconds >= 60) job.retryStep = 0;
			// An ingest server may disconnect before our queue fills. A burst of
			// buffered input alone doesn't mean the encoded stream exceeds its limit.
			const fastInput = job.auto && job.retryStep && job.ingestKbps && job.output.mode === 'passthrough' &&
				reason === 'Connection lost' && job.input.rate.read(performance.now()).kbps > job.ingestKbps;
			const encoded = fastInput ? encodedKbps(job.input) : null;
			const overRate = fastInput && (encoded == null || encoded > job.ingestKbps);
			if (fastInput && !overRate) action = 'Encoded rate within ' + job.ingestKbps + ' kbps | ';
			// FFmpeg can send frames and fill the queue while out_time_us is still zero.
			// rate.last requires new bytes on this attempt, even after a reconnect.
			const queueFull = reason === 'Upload fell behind';
			const sentVideo = job.frames > 0 && (job.outputMs > 0 || (queueFull && job.rate.last != null));
			if (job.auto && (established || sentVideo) && (overRate || queueFull || reason === 'Connection timed out')) {
				if (overRate) action += 'Repeated disconnects above ' + job.ingestKbps + ' kbps | ';
				if (this.adjustAutoUpload(job, 'Upload fell behind')) action += 'Auto lowered quality to ';
			}
			delay = UPLOAD_RETRY_SECONDS[Math.min(job.retryStep, UPLOAD_RETRY_SECONDS.length - 1)];
			job.retryStep++;
			job.retryReason = reason;
			job.retrySince ??= performance.now();
		} else if (!job.auto || !established || job.input.recoveryTimer ||
			(error && !['Connection timed out', 'Connection lost'].includes(error)) || !this.adjustAutoUpload(job, reason)) {
			return false;
		}
		clearTimeout(job.pipeDeadline);
		clearInterval(job.monitor);
		const layer = job.nextInput ? job.nextInput.format.height + 'p / ' : '';
		const retry = reason + '. Retrying in ' + delay + ' s';
		const extra = job.youtubeUpload && reason !== 'Upload fell behind' ? ' | ' + uploadDetails(job) : '';
		this.record(job, (delay ? retry + ' (#' + job.retryStep + ') | ' : reason + '. Auto retry: ') +
			action + layer + qualityLabel(job.output) + extra, true);
		job.waitingToReconnect = job.restarting = true;
		this.setState(job, 'retrying', { retryReason: reason, retryIn: delay });
		if (job.youtubeUpload) {
			job.continuity.close();
			job.pipe.destroy();
			this.results.set(job.id, { key: job.key, message: retry });
			this.notify();
		}
		job.whip?.close();
		job.srt?.close();
		const restart = () => {
			if (this.jobs.get(job.id) !== job) return;
			if (!delay) return this.reconnectDestination(job);
			job.retryAt = performance.now() + delay * 1000;
			job.deadline = setTimeout(() => {
				// Reader recovery will reconnect on its first fresh keyframe.
				job.restarting = false;
				if (!job.input.recoveryTimer) return this.reconnectDestination(job);
				job.retryAt = null;
				this.record(job, 'Retry waiting for YouTube playback');
				this.setState(job, 'waiting');
				this.results.set(job.id, { key: job.key, message: 'Waiting for source' });
				this.notify();
			}, delay * 1000);
		};
		if (job.child.exitCode !== null || job.child.signalCode) restart();
		else {
			job.child.once('close', restart);
			job.child.kill('SIGKILL');
		}
		return true;
	}

	writeInput(job, chunk) {
		if (job.waitingToReconnect || job.stopping || job.ended) return;
		if (job.continuity) job.continuity.write(chunk);
		else this.writePublisher(job, chunk);
	}

	writePublisher(job, chunk) {
		if (job.waitingToReconnect || this.jobs.get(job.id) !== job) return;
		const pipe = job.pipe;
		if (job.youtubeUpload && job.firstVideoMs == null && chunk[0] === 9 && chunk[12] === 1) {
			job.firstVideoMs = job.continuity.video;
		}
		const queued = pipe.writableLength + chunk.length;
		if (job.summary) {
			job.summary.peakBytes = Math.max(job.summary.peakBytes, queued);
			const lag = uploadLag(job);
			if (lag != null) job.summary.peakLag = Math.max(job.summary.peakLag, lag);
		}
		if (queued > BASE_OUTPUT_QUEUE) {
			// Give manual YouTube passthrough more room to drain while FFmpeg is
			// making progress. Keep Auto's earlier bitrate reduction and the stall timeout.
			const maxQueue = uploadLimit(job);
			const last = job.chunkcast ? job.lastProgress : job.rate.last;
			if (queued > maxQueue || !last || performance.now() - last >= UPLOAD_TIMEOUT_SECONDS * 1000) {
				job.backlog = {
					queuedBytes: queued,
					limitBytes: queued > maxQueue ? maxQueue : BASE_OUTPUT_QUEUE,
					msSinceOutput: last == null ? null : Math.round(performance.now() - last),
				};
				if (job.whip && !job.whip.connected) return this.finish(job, 'WHIP did not connect before the upload buffer filled. Check the endpoint.', true);
				// The muxer can advance before the separate SRT sender has sent a byte.
				if (job.srt && !job.srt.connected) {
					if (this.retryUpload(job, SRT_CONNECT_FAILED)) return;
					return this.finish(job, SRT_CONNECT_FAILED + '. Check the listener, address, port and passphrase.', true);
				}
				if (this.retryUpload(job, 'Upload fell behind')) return;
				return this.finish(job, 'Upload fell behind. Check the connection or edit this destination to lower its video bitrate.', true);
			}
		}
		if (pipe.writable) pipe.write(chunk);
	}

	run(args, stdin, reportError, readHeader) {
		// FFREPORT dumps command lines, including the publishing URL, to disk.
		const env = { ...process.env };
		delete env.FFREPORT;
		let child;
		try {
			child = spawn(this.executable, args, { windowsHide: true, env, stdio: [stdin, 'pipe', 'pipe'] });
		} catch (error) {
			if (!incompatibleMacFFmpeg(error)) throw error;
			const build = process.arch === 'arm64' || app.runningUnderARM64Translation ? 'Apple silicon (arm64)' : 'Intel (x86_64)';
			this.ffmpegError = 'This FFmpeg build cannot run on this Mac. Choose FFmpeg for ' + build + '.';
			this.writeLog(this.ffmpegError + ' [macOS -86]', true);
			this.notify();
			// Network inputs treat system error codes as socket failures.
			throw Object.assign(Error(this.ffmpegError), { incompatibleFFmpeg: true });
		}
		if (this.ffmpegError) {
			// The executable may have been replaced in place.
			this.ffmpegError = '';
			this.notify();
		}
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

	checkStart(key, id, previousJob, preview = false) {
		const entry = this.saved.find(item => item.id === id);
		const direct = key === 'rtmp-input';
		if (direct && !this.rtmp?.server?.listening) throw Error('Enable RTMP input first.');
		const encoder = key === 'encoder-input';
		const web = !direct && !encoder;
		const feed = direct ? this.rtmp : encoder ? this.encoder : this.service.videoFeeds.feeds.get(key);
		if (!entry) throw Error('Choose a saved destination in Multistream.');
		if (!feed) throw Error('This video input is no longer available. Choose an input in Multistream.');
		if (this.jobs.get(id) !== previousJob) throw Error('This destination is already in use.');
		if (!this.executable) throw Error('Choose FFmpeg before starting a restream.');
		if (encoder && (feed.closed || feed.message !== 'Receiving')) throw Error('Wait for the encoder to send audio and video.');
		if (web && !(preview && feed.session) && !this.service.isRunning()) throw Error('Start the local media server before restreaming.');
		const owner = web && !feed.session ? this.service.videoFeeds.getSourceOwner?.(feed) : null;
		if (web && !feed.session && feed.platform && (!owner || owner.isDestroyed())) throw Error('Activate this source before restreaming.');
		const chunkcast = entry.service === 'Chunkcast';
		const url = chunkcast || entry.meshcast ? null : this.destinationUrl(entry);
		const urlId = entry.meshcast ? 'meshcast:' + entry.meshcast.stream : chunkcast ? id : publishingUrlId(url);
		// Older lists can contain the same publishing URL under different destination IDs.
		for (const job of this.jobs.values()) {
			if (job !== previousJob && job.urlId === urlId) throw Error('This destination is already in use.');
		}
		const quality = outputQuality(entry.quality);
		return { entry, direct, encoder, web, feed, owner, chunkcast, url, urlId, quality };
	}

	start(key, id, previousJob, meshcast = previousJob?.meshcast) {
		const { entry, direct, encoder, web, feed, owner, chunkcast, url, urlId, quality } = this.checkStart(key, id, previousJob);
		if (entry.meshcast && (!meshcast?.ready || meshcast.stream !== entry.meshcast.stream)) {
			throw Error('Review the Meshcast channels before starting.');
		}
		const auto = quality.mode === 'auto';
		const whip = entry.service === 'WHIP' || !!entry.meshcast;
		const srt = entry.service === 'SRT';
		const WhipOutput = whip && require('./whip-output').WhipOutput;
		const ChunkcastOutput = chunkcast && require('./chunkcast-output').ChunkcastOutput;
		let input = feed;
		if (web) input = this.inputs.get(key) || this.openInput(key, feed, owner);
		if (encoder && feed.platform === 'whip') {
			const layers = feed.available();
			input = previousJob ? previousJob.nextInput || previousJob.input :
				layers.find(layer => !entry.sourceHeight || layer.format.height === entry.sourceHeight);
			if (!layers.includes(input)) throw Error('Choose an available WHIP resolution or Auto source.');
		}
		const copyVideo = !input.video || input.video === 'h264';
		const youtubeUpload = input.platform === 'youtube' && !whip && !chunkcast;
		if (!copyVideo && quality.mode === 'passthrough') throw Error('This source needs H.264. Choose Auto or Transcode.');
		const output = previousJob?.output || (auto ? copyVideo ? { mode: 'passthrough' } : AUTO_LIMITS[0] : quality);
		const preset = output.mode === 'transcode' && !auto ? videoEncoder(entry.encoder) : 'cpu';
		const selected = previousJob?.useCpu ? 'cpu' : preset;
		// Network inputs have one time base. Web, RTMP and WHIP inputs have
		// independent standby/recovery clocks and must retain their own encoders.
		const share = input.shareTranscode && quality.mode === 'transcode' &&
			this.saved.some(other => other !== entry && other.quality?.mode === 'transcode' &&
				other.quality.height === output.height && other.quality.kbps === output.kbps &&
				(other.quality.fps || 30) === output.fps && videoEncoder(other.encoder) === preset);
		const forceAac = chunkcast && previousJob?.forceAac;
		const copyAudio = !forceAac && (input.audio || 'aac') === (whip ? 'opus' : 'aac');
		const audioMode = copyAudio ? 'copy' : whip ? 'opus' : 'aac';
		const audioArgs = audioMode === 'copy' ? ['-c:a', 'copy', ...(whip || srt ? [] : ['-bsf:a', 'aac_adtstoasc'])] :
			['-c:a', whip ? 'libopus' : 'aac', '-ar', '48000', '-ac', '2', '-b:a', '128k'];
		const child = this.run([
			'-nostdin', '-hide_banner', '-nostats', '-loglevel', 'warning', '-progress', whip || chunkcast || srt ? 'pipe:2' : 'pipe:1', '-threads', '1',
			...(input.platform === 'youtube' ? YOUTUBE_TIMESTAMPS : []),
			...(encoder || input.platform === 'youtube' ? ['-analyzeduration', '300000'] : []),
			'-f', direct || input.platform === 'whip' || input.platform === 'youtube' ? 'flv' : 'mpegts', '-i', 'pipe:0', '-map', '0:v:0', '-map', '0:a:0',
			...videoArgs(share ? { mode: 'passthrough' } : output, input.platform === 'youtube', selected, input.format?.fps), ...audioArgs,
			...(chunkcast ? [
				// MPEG-TS carries AAC configuration in the first ADTS packet.
				// Wait for it before emitting the initialization viewers decode.
				'-f', 'mp4', '-movflags', '+frag_keyframe+delay_moov+default_base_moof+skip_trailer',
				// Leave space for MP4 overhead under Fastcast's 2 MB packet limit.
				'-frag_duration', String(CHUNKCAST_FRAGMENT_MS * 1000), '-frag_size', '1200000', '-flush_packets', '1', 'pipe:1',
			] : srt ? [
				'-flush_packets', '1', '-muxdelay', '0', '-f', 'mpegts', 'pipe:1',
			] : [
				'-flvflags', 'no_duration_filesize',
				...(whip ? ['-flush_packets', '1'] : ['-rw_timeout', String(UPLOAD_TIMEOUT_SECONDS * 1000000)]),
				...(url?.toLowerCase().startsWith('rtmps:') ? ['-tls_verify', '1'] : []), '-f', 'flv', whip ? 'pipe:1' : url,
			]),
		], 'pipe', reason => {
			// A broken pipe during shutdown must not mask a credential, TLS or codec rejection.
			if (youtubeUpload && !transientUploadError(reason)) job.rejected = true;
			if (this.jobs.get(id) === job && !job.stopping) this.record(job, 'Destination: ' + reason, true);
		}, line => {
			// Windows FFmpeg may report only numeric socket errors, including
			// during a reconnect before the first progress report.
			if (process.platform === 'win32' && (job.monitor || youtubeUpload) && !child.mediaError) {
				if (/Error number -138 occurred/.test(line)) child.mediaError = 'Connection timed out';
				else if (/Error number -1005[34] occurred/.test(line)) child.mediaError = 'Connection lost';
				if (child.mediaError) child.mediaErrorTime = Date.now();
			}
			if (share || selected === 'cpu') return;
			const videoError = /h264_(?:nvenc|qsv|amf|videotoolbox)/i.test(line) &&
				/unknown encoder|encoder .*not found|error (?:while )?opening encoder|could not open encoder|no capable devices/i.test(line);
			const vtError = selected === 'videotoolbox' &&
				/unrecognized option '(?:realtime|allow_sw)'|cannot create compression session/i.test(line);
			if (videoError || vtError || /unrecognized option '(?:forced.idr|zerolatency|async_depth)'/i.test(line)) child.encoderFailed = true;
		});
		const previousBytes = previousJob?.rate.bytes || 0;
		const previousSeconds = previousJob?.seconds || 0;
		const job = {
			inputId: this.inputId(key), runId: previousJob?.runId || randomUUID(),
			attempt: (previousJob?.attempt || 0) + 1, startedAt: previousJob?.startedAt ?? performance.now(),
			firstOutputAt: previousJob?.firstOutputAt, encoderFallback: selected !== preset,
			incidentId: previousJob?.incidentId, delay: previousJob?.delay,
			id, key, urlId, input, child, audioMode, pinned: !!entry.sourceHeight, videoEncoder: selected,
			// Audio and hardware encoder fallbacks can happen in either order.
			...(chunkcast && { forceAac, useCpu: previousJob?.useCpu }),
			youtubeUpload, meshcast, pipe: child.stdin,
			retryStep: previousJob?.retryStep || 0, retrySince: previousJob?.retrySince, retryReason: previousJob?.retryReason,
			service: entry.service, ingestKbps: INGEST_KBPS.get(entry.service),
			transport: chunkcast ? 'Chunkcast' : whip ? 'WHIP' : srt ? 'SRT' : new URL(url).protocol.slice(0, -1).toUpperCase(),
			rate: previousJob?.rate || new MediaRate(), seconds: previousSeconds, startSeconds: previousSeconds,
			auto, output, step: previousJob?.step ?? (copyVideo ? 0 : 1), retriedConnection: previousJob?.retriedConnection,
			backlog: previousJob?.backlog,
		};
		if (youtubeUpload) {
			job.pipe = youtubeUploadPipe(job);
			job.summary = previousJob?.summary || {
				started: performance.now(), peakBytes: 0, peakLag: null, drains: 0, resumes: 0, retries: 0, reconnects: 0,
			};
			if (previousJob?.retrySince != null) job.summary.retries++;
		}
		// Keep lifetime totals but don't carry throughput or the last output time
		// into a fresh FFmpeg process that hasn't sent anything yet.
		if (youtubeUpload && previousJob) {
			job.rate = new MediaRate();
			job.rate.bytes = previousBytes;
		}
		if (feed.session) job.websiteInput = { watch: feed.watch, customSession: feed.customSession, youtubeHeight: feed.youtubeHeight };
		if (previousJob) {
			previousJob.input.jobs.delete(previousJob);
			previousJob.continuity?.close();
			job.previousTiming = runTiming(previousJob, performance.now());
			previousJob.whip?.close();
			clearTimeout(previousJob.meshcastTimer);
			previousJob.srt?.close();
			previousJob.chunkcast?.close();
		}
		if (!this.jobs.size) this.writeLog(SESSION_MARKER + this.appVersion);
		input.jobs.add(job);
		this.jobs.set(id, job);
		if (!previousJob) this.standbyHistory.set(id, { runId: job.runId, startedAt: job.startedAt, gaps: [] });
		if (share) input.shareTranscode(job, (encoder, after) => videoArgs(output, false, encoder, input.format?.fps, after));
		if (feed.session || feed.platform === 'youtube') feed.publishing = true;
		const connecting = previousJob ? 'Reconnecting' : 'Connecting';
		this.results.set(id, { key, message: direct && !input.publisher ? 'Waiting for encoder' : connecting });
		this.setState(job, direct && !input.publisher ? 'waiting' : 'connecting');
		const layer = input.platform === 'whip' ? input.format.height + 'p / ' : '';
		this.record(job, connecting + ' | ' + layer + (auto ? 'Auto / ' : '') + qualityLabel(output) +
			(output.mode === 'transcode' ? ' / ' + job.videoEncoder.toUpperCase() + (share ? ' shared' : '') : '') +
			(audioMode === 'copy' ? '' : ' / Audio to ' + audioMode.toUpperCase()) +
			(youtubeUpload ? ' | ' + uploadLimit(job) / 1048576 + ' MiB queue' +
				(job.retrySince != null ? ' | Skipping backlog, waiting for next keyframe' : '') : ''));
		if (chunkcast) {
			job.chunkcast = new ChunkcastOutput(child.stdout, stats => {
				if (this.jobs.get(id) !== job || job.stopping) return;
				// Local muxed bytes are not upload. An idle room may send only
				// the header and init until a viewer needs a peer or relay.
				if (stats) {
					// Measure zero during idle periods even before the first viewer.
					job.rate.started ??= Math.floor(performance.now() / 1000);
					job.rate.add(stats.meshBytesSent + stats.relayIngestBytesSent - job.rate.bytes);
				} else this.checkProgress(job);
			}, (message, canRetryAudio) => {
				if (this.jobs.get(id) !== job || job.waitingToReconnect) return;
				// AAC Main and HE-AAC can arrive as "aac". Only retry a rejected
				// initialization, once, before anyone has a viewer link.
				if (canRetryAudio && audioMode === 'copy' && !job.ended && !job.stopping && !job.encoderDeadline) {
					this.record(job, 'Chunkcast rejected the media format. Retrying with AAC-LC audio.', true);
					job.forceAac = job.waitingToReconnect = true;
					this.setState(job, 'retrying', { retryReason: 'Audio fallback' });
					clearTimeout(job.pipeDeadline);
					clearInterval(job.monitor);
					job.transcode?.remove(job);
					child.kill('SIGKILL');
					return this.reconnectDestination(job);
				}
				this.finish(job, message, true);
			});
		} else if (whip) {
			const api = meshcast && require('./meshcast-connect');
			const [endpoint, token] = meshcast ? [signal => api.ticket(this.channelAccess(entry), meshcast, signal)] : url.split('\n');
			job.whip = new WhipOutput(child.stdout, endpoint, token, () => {
				if (meshcast) this.watchMeshcast(job);
				if (meshcast?.reconnectProtection && entry.meshcast.scopes.includes('restreams:read')) {
					api.broadcast(this.channelAccess(entry), job.whip.controller.signal).then(current => {
						if (this.jobs.get(id) === job && current?.phase === 'live') meshcast.leaseId = current.leaseId;
					}).catch(() => {});
				}
				if (job.monitor) this.checkProgress(job);
			}, message => {
				if (this.jobs.get(id) !== job || job.waitingToReconnect) return;
				if (message === 'WHIP connection lost.' && this.retryUpload(job, 'Connection lost')) return;
				this.finish(job, job.stopping ? 'Stopped' : message, !job.stopping);
			});
		}
		const failed = code => {
			if (this.jobs.get(id) !== job || job.waitingToReconnect) return;
			if (job.stopping) return this.finish(job, 'Stopped');
			if (!child.pid && code === 'ENOENT') {
				this.ffmpegError = 'FFmpeg was not found. Choose its executable again.';
				return this.finish(job, 'FFmpeg could not start.', true, child, code);
			}
			// Switch encoders only before publishing the first frame.
			// FFmpeg can report nonzero audio time with frame=0 and total_size=0.
			if (child.encoderFailed && !job.chunkcast?.watchUrl && !job.ended && !job.frames && !job.rate.bytes && !child.mediaError) {
				this.record(job, selected.toUpperCase() + ' unavailable. Retrying on CPU.', true);
				job.useCpu = job.waitingToReconnect = true;
				this.setState(job, 'retrying', { retryReason: 'Encoder fallback' });
				clearTimeout(job.pipeDeadline);
				clearInterval(job.monitor);
				job.whip?.close();
				if (child.exitCode !== null || child.signalCode) this.reconnectDestination(job);
				else {
					child.once('close', () => this.reconnectDestination(job));
					child.kill('SIGKILL');
				}
				return;
			}
			// A server may drop an established publisher without a socket error.
			// Don't treat an unrecognized initial failure as a lost connection.
			if (youtubeUpload && child.pid && (child.mediaError || job.rate.bytes || job.retryStep) &&
				this.retryUpload(job, child.mediaError || 'Connection lost')) return;
			if (!youtubeUpload && !chunkcast && !job.ended && job.reconnectUntil > performance.now() &&
				(!child.mediaError || ['Connection lost', 'Connection timed out'].includes(child.mediaError))) {
				job.waitingToReconnect = true;
				this.setState(job, 'retrying', { retryReason: 'Connection lost' });
				clearTimeout(job.pipeDeadline);
				clearInterval(job.monitor);
				child.kill('SIGKILL');
				if (!input.recoveryTimer) this.reconnectDestination(job);
				return;
			}
			if (!youtubeUpload && ['Connection lost', 'Connection timed out'].includes(child.mediaError) && this.retryUpload(job, child.mediaError)) return;
			let message = chunkcast ? 'Could not prepare video for Chunkcast. Try Transcode.' :
				srt ? 'Check the SRT listener, address and passphrase. Use an FFmpeg build with SRT support.' :
				entry.service === 'Self-hosted SSN' ? 'Check the SSH tunnel and enable RTMP input on the other SSN.' :
				'Upload failed. Check the server and stream key, then start again.';
			if (child.mediaError?.includes('libx264')) message = 'Choose another FFmpeg build or use Passthrough.';
			else if (child.mediaError === TLS_CERTIFICATE_ERROR) message = 'Upload failed. Check the RTMPS server address and its certificate, then start again.';
			else if (chunkcast && job.chunkcast?.watchUrl) message = 'FFmpeg stopped preparing video for Chunkcast. Start this destination again.';
			else if (!chunkcast && job.seconds > 0 && (!srt || job.srt?.connected)) message = 'Upload interrupted. Check the connection and start this destination again.';
			this.finish(job, message, true, child, code);
		};
		child.once('error', error => failed(error.code));
		const pipeError = error => {
			// A rejected upload can close stdin before its diagnostic and exit
			// code arrive. Give the close event time to collect both.
			if (this.jobs.get(id) === job && !job.waitingToReconnect && !job.pipeDeadline) job.pipeDeadline = setTimeout(() => failed(error.code), 1500);
		};
		child.stdin.on('error', pipeError);
		if (youtubeUpload) job.pipe.on('error', pipeError);
		if (srt) {
			const { SrtOutput } = require('./srt-output');
			job.srt = new SrtOutput(child.stdout, url, this.run.bind(this), bytes => {
				job.rate.add(previousBytes + bytes - job.rate.bytes);
			}, (reason, code) => {
				if (job.waitingToReconnect || this.jobs.get(id) !== job) return;
				child.mediaError = reason;
				child.mediaErrorTime = Date.now();
				failed(code);
			});
		}
		child.once('close', async (code, signal) => {
			if (job.srt && !job.waitingToReconnect && (job.stopping || (code === 0 && job.ended))) await job.srt.drain();
			if (job.stopping) this.finish(job, 'Stopped');
			else if (job.sourceError) this.finish(job, job.sourceError, true);
			else if (code === 0 && job.ended) {
				// Keep Chunkcast links up for two fragment intervals after a clean
				// source EOF. Stop and failure paths still close them immediately.
				if (job.chunkcast?.connected && this.jobs.get(id) === job) {
					clearTimeout(job.deadline);
					job.deadline = setTimeout(() => this.finish(job, 'Source ended'), 2 * CHUNKCAST_FRAGMENT_MS);
				} else this.finish(job, 'Source ended');
			} else failed(code ?? signal);
		});
		createInterface({ input: whip || chunkcast || srt ? child.stderr : child.stdout }).on('line', line => {
			if (this.jobs.get(id) !== job || job.waitingToReconnect) return;
			const size = /^total_size=(\d+)$/.exec(line);
			if (size && !chunkcast && !srt) job.rate.add(previousBytes + Number(size[1]) - job.rate.bytes);
			const frame = /^frame=\s*(\d+)$/.exec(line);
			if (frame) {
				const count = Number(frame[1]);
				if (count !== job.frames) job.lastVideo = performance.now();
				job.frames = count;
			}
			const time = /^out_time_us=([1-9]\d*)$/.exec(line);
			if (!time) return;
			if (youtubeUpload) job.outputMs = Math.round(Number(time[1]) / 1000);
			job.firstOutputAt ??= new Date().toISOString();
			const seconds = previousSeconds + Math.floor(Number(time[1]) / 1e6);
			if (!job.monitor || job.seconds !== seconds) job.lastProgress = performance.now();
			job.seconds = seconds;
			if (job.monitor || job.stopping) return;
			job.monitor = setInterval(() => this.checkProgress(job), 3000);
			job.monitor.unref();
			this.checkProgress(job);
		});
		if (input.addJob) {
			job.continuity = new StreamContinuity(chunk => this.writePublisher(job, chunk),
				(reason, standby) => this.continuityChanged(job, reason, standby), input.platform === 'youtube');
			input.addJob(job);
		}
		this.notify();
	}

	checkUploadQueue(job) {
		const queued = job.pipe.writableLength;
		if (queued > BASE_OUTPUT_QUEUE && !job.uploadBehind) {
			job.uploadBehind = true;
			this.emitChange(job, 'queueGrowing');
			this.record(job, 'Upload queue growing | ' + uploadDetails(job));
		} else if (job.uploadBehind && queued < 1024 * 1024) {
			job.uploadBehind = false;
			job.summary.drains++;
			this.emitChange(job, 'queueDrained');
			this.record(job, 'Upload queue drained | ' + uploadDetails(job));
		}
	}

	checkProgress(job, details) {
		if (job.stopping || job.ended || job.waitingToReconnect || (job.whip && !job.whip.connected)) return;
		const now = performance.now();
		let state = 'streaming', message = 'Streaming';
		if (job.chunkcast?.reconnecting) { state = 'retrying'; message = 'Reconnecting to Chunkcast'; }
		else if (now - job.lastProgress >= STALL_MS) { state = 'stalled'; message = 'No upload progress'; }
		else if ((job.chunkcast && !job.chunkcast.connected) || (job.srt && !job.srt.connected)) { state = 'connecting'; message = 'Connecting'; }
		else if (job.continuity?.gap) { state = 'standby'; message = 'Standby: ' + job.continuity.gap.reason; }
		else if (job.input.recoveryTimer || now - job.input.rate.last >= STALL_MS) { state = 'waiting'; message = 'Waiting for source'; }
		else if (job.frames === 0 || (job.lastVideo != null && now - job.lastVideo >= STALL_MS)) { state = 'waiting'; message = 'Waiting for video'; }
		if (job.youtubeUpload) {
			this.checkUploadQueue(job);
			if (message === 'Streaming' && job.retrySince != null && job.frames > 0) {
				job.summary.reconnects++;
				job.recovery = 'Reconnected after ' + ((now - job.retrySince) / 1000).toFixed(1) + ' s';
				details = [job.recovery + ' on retry #' + job.retryStep, qualityLabel(job.output), details].filter(Boolean).join(' | ');
				job.retrySince = null;
			}
		}
		this.setState(job, state);
		if (job.youtubeUpload) this.checkDelay(job, now, state === 'streaming');
		if (!details && this.results.get(job.id)?.message === message) return;
		this.results.set(job.id, { key: job.key, message, recovery: job.recovery });
		if (message === 'No upload progress') details ||= job.pipe.writableLength + ' queued bytes';
		this.record(job, details ? message + ' | ' + details : message,
			message === 'No upload progress' || (message !== 'Streaming' && !job.continuity?.gap));
		this.notify();
	}

	releaseInput(input) {
		clearTimeout(input.gapCheck);
		clearTimeout(input.retry);
		clearTimeout(input.recoveryTimer);
		input.cleanup();
		if (this.inputs.get(input.key) === input) this.inputs.delete(input.key);
		input.child.kill('SIGKILL');
	}

	stop(key, id) {
		const job = this.jobs.get(id);
		if (!job || job.key !== key || job.stopping) return;
		if (job.waitingToReconnect || job.chunkcast || job.meshcast) return this.finish(job, 'Stopped');
		// An EOF lets FFmpeg finish the RTMP publish. A stuck socket still has
		// a deadline, and the destination remains occupied until it stops.
		job.stopping = true;
		job.transcode?.remove(job);
		clearTimeout(job.encoderDeadline);
		job.continuity?.close();
		clearTimeout(job.deadline);
		job.input.jobs.delete(job);
		if (!job.input.jobs.size && this.inputs.get(key) === job.input) this.releaseInput(job.input);
		this.results.set(id, { key, message: 'Stopping' });
		this.setState(job, 'stopping');
		job.deadline = setTimeout(() => this.finish(job, 'Stopped'), 5000);
		job.pipe.end();
		this.notify();
	}

	finish(job, message, failed = false, child, code) {
		if (!job || this.jobs.get(job.id) !== job) return;
		clearTimeout(job.deadline);
		clearTimeout(job.pipeDeadline);
		clearInterval(job.monitor);
		this.jobs.delete(job.id);
		clearTimeout(job.meshcastTimer);
		job.transcode?.remove(job);
		clearTimeout(job.encoderDeadline);
		job.continuity?.close();
		if (job.youtubeUpload) {
			// Progress polling stops at source EOF. Count the last drain only
			// after a clean publisher exit, never on a cancelled or failed upload.
			if (job.ended && !failed && !job.stopping && job.pipe.writableFinished) this.checkUploadQueue(job);
			job.pipe.destroy();
		}
		job.whip?.close();
		job.srt?.close();
		job.chunkcast?.close();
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
		this.record(job, message + (code == null ? '' : ' [FFmpeg: ' + code + ']') + summary + uploadSummary(job), failed);
		const timing = runTiming(job, performance.now());
		this.results.set(job.id, { key: job.key, message, failed, transfer: { ...transfer, ...timing, ...job.websiteInput },
			output: job.output, ...(job.backlog && { backlog: job.backlog }) });
		const ended = { ...transfer, elapsedMs: timing.elapsedMs,
			endedAt: new Date().toISOString(), reason: failed ? 'failed' : job.ended ? 'sourceEnded' : 'stopped' };
		this.setState(job, failed ? 'failed' : 'stopped', ended);
		this.lastRuns.set(job.id, { ...this.health(job), ...ended });
		this.notify();
	}

	stopInput(input, message, failed = false, child, code) {
		for (const job of input.jobs) this.finish(job, message, failed, child, code);
	}

	stopAll(includeRtmp = true) {
		if (includeRtmp) {
			this.disableRtmp();
			this.disableEncoder();
		}
		for (const job of this.jobs.values()) {
			if (includeRtmp || (job.key !== 'rtmp-input' && job.key !== 'encoder-input')) this.finish(job, 'Stopped');
		}
	}
}

module.exports = { VideoRestream };
