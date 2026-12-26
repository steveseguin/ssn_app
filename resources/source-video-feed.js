'use strict';

const { setTimeout: delay } = require('timers/promises');
const installYoutubeFeed = require('./youtube-feed-player');

// A normal source can share both the session and renderer process. Keep the
// policy on this WebContents, including when the chat page is reloaded.
function blockSourceMedia(wc, origin) {
	if (wc.__ssappMediaPolicy) return;
	const debug = wc.debugger;
	if (!debug.isAttached()) debug.attach('1.3');
	wc.__ssappMediaPolicy = true;
	debug.on('message', (_event, method, data) => {
		if (method !== 'Fetch.requestPaused') return;
		const { requestId } = data;
		const matchingPage = URL.canParse(wc.getURL()) && new URL(wc.getURL()).origin === origin;
		const command = matchingPage ? debug.sendCommand('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' })
			: debug.sendCommand('Fetch.continueRequest', { requestId });
		command.catch(() => {});
	});
	function blockPlayback(site) {
		if (location.origin !== site) return;
		// A WebRTC player assigns a MediaStream directly and never loads a
		// media URL. Leave the page's connection available for chat data.
		const media = HTMLMediaElement.prototype;
		const srcObject = Object.getOwnPropertyDescriptor(media, 'srcObject');
		if (srcObject?.set && srcObject.configurable) {
			Object.defineProperty(media, 'srcObject', {
				...srcObject, set() { srcObject.set.call(this, null); }
			});
			for (const element of document.querySelectorAll('video, audio')) {
				if (element.srcObject) element.srcObject = null;
			}
		}
		const insertPolicy = () => {
			if (!document.head) return false;
			const policy = document.createElement('meta');
			policy.httpEquiv = 'Content-Security-Policy';
			policy.content = "media-src 'none'";
			document.head.prepend(policy);
			return true;
		};
		if (!insertPolicy()) {
			const observer = new MutationObserver(() => { if (insertPolicy()) observer.disconnect(); });
			observer.observe(document, { subtree: true, childList: true });
		}
	}
	// Queue before loadURL, as in the source WebSocket monitor. A new renderer
	// can need that first navigation before it acknowledges the CDP command.
	Promise.all([
		debug.sendCommand('Fetch.enable', { patterns: [{ resourceType: 'Media', requestStage: 'Request' }] }),
		debug.sendCommand('Page.enable').then(() => debug.sendCommand('Page.addScriptToEvaluateOnNewDocument', {
			source: '(' + blockPlayback.toString() + ')(' + JSON.stringify(origin) + ')', runImmediately: true
		}))
	])
		.catch(error => { if (!wc.isDestroyed()) console.warn('[Chat only] Could not apply media policy:', error.message); });
}

function allowedMedia(platform, value) {
	const url = new URL(value);
	if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
	const domain = platform === 'twitch' ? /(^|\.)(ttvnw\.net|live-video\.net)$/i : /(^|\.)live-video\.net$/i;
	return domain.test(url.hostname);
}

function selectVariant(text, base, platform) {
	const lines = text.split(/\r?\n/), variants = [];
	for (let i = 0; i < lines.length - 1; i++) {
		const line = lines[i];
		if (!line.startsWith('#EXT-X-STREAM-INF:')) continue;
		const codecs = /CODECS="([^"]+)"/.exec(line)?.[1] || '';
		const size = /RESOLUTION=(\d+)x(\d+)/.exec(line);
		const fps = Number(/FRAME-RATE=([\d.]+)/.exec(line)?.[1]) || 0;
		const rate = Number(/[:,]BANDWIDTH=(\d+)/.exec(line)?.[1]);
		if (!size || !/\bavc[13]\./i.test(codecs) || !/\bmp4a\./i.test(codecs) ||
			Math.min(+size[1], +size[2]) > 1080 || Math.max(+size[1], +size[2]) > 1920 || fps > 60) continue;
		const url = new URL(lines[i + 1], base).href;
		if (!allowedMedia(platform, url) || !(rate > 0)) continue;
		variants.push({ line, url, pixels: +size[1] * +size[2], fps, rate });
	}
	// HLS BANDWIDTH includes audio and container overhead.
	variants.sort((a, b) => {
		if (a.rate > 6000000 || b.rate > 6000000) return a.rate - b.rate;
		return b.pixels - a.pixels || b.fps - a.fps || b.rate - a.rate;
	});
	const best = variants[0];
	if (!best) return null;
	const group = /,AUDIO="([^"]+)"/.exec(best.line)?.[1];
	const audio = group ? lines.filter(line => line.startsWith('#EXT-X-MEDIA:TYPE=AUDIO,') && line.includes('GROUP-ID="' + group + '"')) : [];
	const line = best.line.replace(/,(?:SUBTITLES|VIDEO)="[^"]*"/g, '').replace(/,CLOSED-CAPTIONS="[^"]*"/g, ',CLOSED-CAPTIONS=NONE');
	return ['#EXTM3U', '#EXT-X-VERSION:7', ...audio, line, best.url, ''].join('\n');
}

function closeSocialFeed(feed) {
	clearTimeout(feed.idle);
	feed.run?.abort();
	feed.run = null;
	const win = feed.window;
	feed.window = null;
	if (win && !win.isDestroyed()) win.destroy();
	feed.owner?.removeListener('destroyed', feed.onOwnerClosed);
	feed.owner = null;
	feed.ready = null;
	feed.playbackError = null;
	feed.playlist = null;
	feed.master = null;
	feed.resources.clear();
}

async function openSocialFeed(feed, session, userAgent, signal) {
	const { app, BrowserWindow } = require('electron');
	const youtube = feed.platform === 'youtube';
	if (signal.aborted) throw Error('The video feed was stopped.');
	const win = new BrowserWindow({
		show: false, width: 1280, height: 720, skipTaskbar: true,
		webPreferences: {
			session, sandbox: true, contextIsolation: true, nodeIntegration: false,
			backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required'
		}
	});
	feed.window = win;
	const wc = win.webContents;
	if (youtube) {
		require('../hidden-window-keepalive').attachFramePump(win);
		win.on('close', event => {
			if (app.isQuitting || feed.window !== win || !win.isVisible()) return;
			event.preventDefault();
			win.hide();
			win.setSkipTaskbar(true);
		});
		win.once('closed', () => { if (feed.window === win) closeSocialFeed(feed); });
		win.on('hide', () => scheduleIdleClose(feed));
	}
	wc.setAudioMuted(true);
	wc.setUserAgent(userAgent);
	wc.setWindowOpenHandler(() => ({ action: 'deny' }));
	const guardNavigation = (event, destination) => {
		const url = new URL(typeof destination === 'string' ? destination : destination.url);
		const watch = new URL(feed.watch);
		if (url.origin !== watch.origin || url.pathname !== watch.pathname || (youtube && url.searchParams.get('v') !== feed.id)) event.preventDefault();
	};
	wc.on('will-navigate', guardNavigation);
	wc.on('will-redirect', (event, destination, _inPlace, mainFrame) => {
		if (mainFrame !== false && destination?.isMainFrame !== false) guardNavigation(event, destination);
	});

	await win.loadURL('about:blank');
	if (signal.aborted || wc.isDestroyed()) throw Error('The video feed was stopped.');
	wc.debugger.attach();
	if (youtube) {
		if (feed.session && userAgent && feed.mockUserAgentData) {
			const script = require('./source-user-agent')(userAgent, feed.mockUserAgentData);
			wc.on('dom-ready', () => {
				if (feed.window !== win || wc.isDestroyed()) return;
				const url = new URL(wc.getURL());
				if (url.origin !== 'https://www.youtube.com' || url.pathname !== '/watch' || url.searchParams.get('v') !== feed.id) return;
				wc.executeJavaScript(script).catch(() => {});
			});
		}
		await wc.debugger.sendCommand('Page.enable');
		await wc.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument', {
			source: '(' + installYoutubeFeed.toString() + ')(...' + JSON.stringify([feed.id, feed.youtubeHeight || 0, !!feed.session]) + ')'
		});
		await win.loadURL(feed.watch);
		return;
	}
	// Discover the manifest requested by this one player. A session-level
	// webRequest listener would replace listeners used by other sources.
	const candidates = new Set();
	wc.debugger.on('message', (_event, method, data) => {
		if (method === 'Target.attachedToTarget') {
			// Twitch's player fetches HLS inside a dedicated worker.
			wc.debugger.sendCommand('Network.enable', {}, data.sessionId).catch(() => {}).finally(() => {
				if (!wc.isDestroyed()) wc.debugger.sendCommand('Runtime.runIfWaitingForDebugger', {}, data.sessionId).catch(() => {});
			});
			return;
		}
		if (method !== 'Network.responseReceived') return;
		const { url, mimeType, status } = data.response;
		if (status === 200 && allowedMedia(feed.platform, url) && (/mpegurl/i.test(mimeType) || /\.m3u8$/i.test(new URL(url).pathname)) && candidates.size < 16) candidates.add(url);
	});
	await wc.debugger.sendCommand('Network.enable');
	await wc.debugger.sendCommand('Target.setAutoAttach', { autoAttach: true, flatten: true, waitForDebuggerOnStart: true,
		filter: [{ type: 'worker' }, { type: 'iframe' }, { exclude: true }] });
	await win.loadURL(feed.watch);
	for (let attempt = 0; attempt < 90; attempt++) {
		for (const candidate of candidates) {
			candidates.delete(candidate);
			const response = await session.fetch(candidate, { credentials: 'omit', redirect: 'error', signal });
			if (!response.ok) { await response.body?.cancel(); continue; }
			const master = selectVariant(await response.text(), candidate, feed.platform);
			if (!master) continue;
			feed.master = master;
			feed.playlist = candidate;
			// The signed playlist is sufficient for subsequent anonymous media reads.
			win.destroy();
			feed.window = null;
			return;
		}
		await delay(500, undefined, { signal });
	}
	throw Error('No compatible H.264/AAC playlist was available.');
}

async function prepareSocialFeed(feed, getOwner) {
	const owner = feed.session ? null : getOwner?.(feed);
	if (!feed.session && (!owner || owner.isDestroyed())) throw Error('Activate the source to open this feed.');
	if (feed.owner && feed.owner !== owner) closeSocialFeed(feed);
	if (!feed.ready) {
		feed.owner = owner;
		feed.onOwnerClosed = () => closeSocialFeed(feed);
		owner?.once('destroyed', feed.onOwnerClosed);
		const run = new AbortController();
		feed.run = run;
		feed.ready = openSocialFeed(feed, feed.session || owner.session, feed.userAgent || owner.getUserAgent(), run.signal).catch(error => {
			if (feed.run === run) closeSocialFeed(feed);
			throw error;
		});
	}
	await feed.ready;
}

// Release a producer after the last player stops reloading its live playlist.
// Concurrent startup requests share the same producer.
function scheduleIdleClose(feed) {
	if (feed.readers || feed.previewToken || feed.publishing || !feed.ready || feed.window?.isVisible()) return;
	clearTimeout(feed.idle);
	feed.idle = setTimeout(() => closeSocialFeed(feed), 45000);
	feed.idle.unref();
}

function holdSocialFeed(feed, response) {
	clearTimeout(feed.idle);
	feed.readers = (feed.readers || 0) + 1;
	response.once('close', () => {
		feed.readers--;
		scheduleIdleClose(feed);
	});
}

async function serveYoutubeFeed(feed, name, req, res) {
	if (!/^(?:(?:index|audio|video)\.m3u8|(?:audio|video)-\d+\.(?:mp4|m4s))$/.test(name)) return res.writeHead(404).end();
	const signal = feed.run.signal;
	const wc = feed.window.webContents;
	// Allow a normal YouTube preroll to finish before announcing the program.
	const deadline = Date.now() + (name.endsWith('.m3u8') ? 120000 : 0);
	do {
		if (res.destroyed) return;
		if (signal.aborted || wc.isDestroyed()) return res.writeHead(410).end();
		const media = await wc.executeJavaScript('window.ssappReadVideoFeed?.(' + JSON.stringify(name) + ')');
		if (media === null) return res.writeHead(404).end();
		if (media?.ended) return res.writeHead(410).end('This live broadcast has ended.');
		if (media?.playerError) {
			feed.playbackError = 'YouTube stopped playback. Open the YouTube player and retry playback.';
			if (!media.text) return res.writeHead(503).end(feed.playbackError);
		}
		if (media && !media.pending) {
			const body = media.text ? Buffer.from(media.text) : Buffer.from(media.bytes);
			res.writeHead(200, { 'Content-Type': media.text ? 'application/vnd.apple.mpegurl' : name.startsWith('audio') ? 'audio/mp4' : 'video/mp4', 'Content-Length': body.length, 'Cache-Control': 'no-store' });
			return res.end(req.method === 'HEAD' ? undefined : body);
		}
		await delay(500, undefined, { signal });
	} while (Date.now() < deadline);
	if (!res.destroyed) res.writeHead(503, { 'Retry-After': '2' }).end('Waiting for live H.264 video and AAC audio. Choose Show YouTube player to check playback.');
}

module.exports = { allowedMedia, blockSourceMedia, closeSocialFeed, prepareSocialFeed, serveYoutubeFeed, holdSocialFeed, scheduleIdleClose };
