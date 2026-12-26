'use strict';

const { createHash, randomUUID } = require('crypto');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const { getMeshcastPlayback, getSocialVideoSource } = require('./meshcast-playback');
const { allowedMedia, closeSocialFeed, prepareSocialFeed, serveYoutubeFeed, holdSocialFeed, scheduleIdleClose } = require('./source-video-feed');

// Keep only recently advertised live segments and renditions. URLs can contain
// Meshcast viewer tokens, so the local player receives opaque resource names.
const MAX_RESOURCES = 4096;
const FEED_KEY = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

class MeshcastFeeds {
	constructor(fetchMedia, getSourceOwner) {
		this.fetchMedia = fetchMedia;
		this.getSourceOwner = getSourceOwner;
		this.feeds = new Map();
	}

	async showPlayer(key) {
		const feed = this.feeds.get(key);
		if (feed?.platform !== 'youtube') throw Error('Enable the YouTube local video feed first.');
		await prepareSocialFeed(feed, this.getSourceOwner);
		clearTimeout(feed.idle);
		feed.window.setSkipTaskbar(false);
		feed.window.show();
		feed.window.focus();
	}

	selectInput(source, session, userAgent, token) {
		const video = getSocialVideoSource(source);
		if (!video) throw Error('Choose a YouTube, Twitch or Kick stream or chat popout.');
		for (const [key, feed] of this.feeds) {
			if (feed.session === session && feed.watch === video.watch) {
				feed.previewToken = token;
				return key;
			}
		}
		const key = randomUUID();
		this.feeds.set(key, { ...video, session, userAgent, previewToken: token,
			...(video.platform === 'youtube' && { mockUserAgentData: source.mockUserAgentData, configTarget: source.configTarget }),
			youtubeHeight: video.platform === 'youtube' && [1080, 720, 480, 360].includes(source.youtubeHeight) ? source.youtubeHeight : 0,
			label: source.title || video.id, customSession: source.customSession || 'AUTO',
			resources: new Map(), controller: new AbortController() });
		return key;
	}

	releaseInput(key) {
		const feed = this.feeds.get(key);
		if (feed?.platform === 'youtube' && !feed.session) return scheduleIdleClose(feed);
		if (!feed?.session || feed.previewToken || feed.publishing) return;
		this.feeds.delete(key);
		feed.controller.abort();
		closeSocialFeed(feed);
	}

	releasePreviews() {
		for (const [key, feed] of this.feeds) {
			if (!feed.previewToken) continue;
			feed.previewToken = null;
			this.releaseInput(key);
		}
	}

	stopPlayers() {
		for (const feed of this.feeds.values()) {
			if (feed.platform) closeSocialFeed(feed);
		}
	}

	sync(sources) {
		const next = new Map();
		for (const { key, url, target, sourceId, customSession } of sources) {
			if (!FEED_KEY.test(key)) continue;
			const playback = (!target || target === 'meshcast') ? getMeshcastPlayback(url) : getSocialVideoSource({ target, url });
			if (!playback) continue;
			const previous = this.feeds.get(key);
			const unchanged = playback.platform ? previous?.watch === playback.watch && previous.sourceId === sourceId &&
				previous.customSession === customSession : previous?.playlist === playback.playlist;
			next.set(key, unchanged ? previous : {
				...playback, sourceId, customSession, resources: new Map(), controller: new AbortController(),
			});
		}
		for (const [key, feed] of this.feeds) {
			if (feed.session) {
				next.set(key, feed);
				continue;
			}
			if (next.get(key) !== feed) {
				feed.controller.abort();
				if (feed.platform) closeSocialFeed(feed);
			}
		}
		this.feeds = next;
	}

	rewritePlaylist(feed, key, playlistUrl, text) {
		const socialMaster = feed.platform && playlistUrl === feed.playlist;
		let audioIndex = 0;
		const localUri = (value, rendition) => {
			const url = new URL(value, playlistUrl);
			const allowed = feed.platform ? allowedMedia(feed.platform, url) : url.href.startsWith(feed.directory);
			if (url.username || url.password || !allowed || (!feed.platform && /%(?:25|2e|2f|5c)/i.test(url.pathname))) {
				throw new Error('Unexpected Meshcast media location.');
			}
			const ext = url.pathname.match(/\.[a-z0-9]{1,8}$/i)?.[0] || (feed.platform ? '.ts' : '');
			const name = rendition || createHash('sha256').update(url.href).digest('hex') + ext;
			feed.resources.delete(name);
			feed.resources.set(name, url.href);
			if (feed.resources.size > MAX_RESOURCES) feed.resources.delete(feed.resources.keys().next().value);
			return '/video-feed/' + key + '/' + name;
		};
		return text.split(/\r?\n/).map(line => {
			if (!line.trim()) return line;
			if (!line.startsWith('#')) return localUri(line.trim(), socialMaster && 'stream.m3u8');
			if (feed.platform && /^#EXT-X-(?:TWITCH-)?PREFETCH:/.test(line)) {
				const prefix = line.indexOf(':') + 1;
				return line.slice(0, prefix) + localUri(line.slice(prefix));
			}
			return line.replace(/\bURI="([^"]+)"/g, (_, uri) => {
				const audio = socialMaster && line.startsWith('#EXT-X-MEDIA:TYPE=AUDIO,');
				return 'URI="' + localUri(uri, audio && 'audio-' + audioIndex++ + '.m3u8') + '"';
			});
		}).join('\n');
	}

	async serve(req, res, localUrl, segments, canRefresh = true) {
		const [, key, name] = segments;
		const feed = this.feeds.get(key);
		const socialRendition = feed?.platform && feed.platform !== 'youtube' && /^(stream|audio-\d+)\.m3u8$/.test(name);
		if (feed?.platform && segments.length === 3) {
			if (name !== 'index.m3u8' && !socialRendition && !feed.ready) return res.writeHead(404).end();
			holdSocialFeed(feed, res);
			try {
				await prepareSocialFeed(feed, this.getSourceOwner);
				if (res.destroyed) return;
				if (feed.platform === 'youtube') return await serveYoutubeFeed(feed, name, req, res);
				if (name === 'index.m3u8' || (socialRendition && !feed.resources.has(name))) {
					const text = this.rewritePlaylist(feed, key, feed.playlist, feed.master);
					if (name === 'index.m3u8') return res.writeHead(200, { 'Content-Type': 'application/vnd.apple.mpegurl', 'Cache-Control': 'no-store' }).end(req.method === 'HEAD' ? undefined : text);
				}
			} catch (error) {
				if (!res.destroyed) res.writeHead(503, { 'Retry-After': '2' }).end('Source video is unavailable. Activate the source and check playback.');
				return;
			}
		}
		const resource = name === 'index.m3u8' ? feed?.playlist : feed?.resources.get(name);
		if (!resource || segments.length !== 3) {
			res.writeHead(404).end();
			return;
		}
		// A player can reload a rendition for hours without rereading the master.
		if (name !== 'index.m3u8') {
			feed.resources.delete(name);
			feed.resources.set(name, resource);
		}
		const url = new URL(resource);
		const playlist = socialRendition || url.pathname.endsWith('.m3u8');
		if (playlist) {
			for (const param of ['_HLS_msn', '_HLS_part', '_HLS_skip']) {
				if (localUrl.searchParams.has(param)) url.searchParams.set(param, localUrl.searchParams.get(param));
			}
		}
		const client = new AbortController();
		const cancel = () => client.abort();
		res.once('close', cancel);
		const run = feed.run;
		const signals = [client.signal, feed.controller.signal, AbortSignal.timeout(30000)];
		if (run) signals.push(run.signal);
		const signal = AbortSignal.any(signals);
		try {
			const headers = {};
			if (!playlist && req.headers.range) headers.Range = req.headers.range;
			const upstream = await this.fetchMedia(url.href, {
				method: req.method, headers, signal, credentials: 'omit', redirect: 'error', cache: 'no-store',
			});
			for (const header of ['Retry-After', 'Accept-Ranges', 'Content-Range']) {
				if (upstream.headers.has(header)) res.setHeader(header, upstream.headers.get(header));
			}
			if (!upstream.ok) {
				await upstream.body?.cancel();
				// Live players keep reloading the same child playlist. Renew the
				// upstream URL under that local name when its signature expires.
				if (socialRendition && canRefresh && [401, 403, 410].includes(upstream.status) && !res.destroyed) {
					if (feed.run === run) closeSocialFeed(feed);
					return await this.serve(req, res, localUrl, segments, false);
				}
				res.writeHead(upstream.status).end();
				return;
			}
			res.setHeader('Content-Type', playlist ? 'application/vnd.apple.mpegurl' :
				upstream.headers.get('content-type') || 'application/octet-stream');
			if (!playlist && !upstream.headers.has('content-encoding') && upstream.headers.has('content-length')) {
				res.setHeader('Content-Length', upstream.headers.get('content-length'));
			}
			res.statusCode = upstream.status;
			if (req.method === 'HEAD' || !upstream.body) res.end();
			else if (playlist) {
				const text = await upstream.text();
				if (!text.startsWith('#EXTM3U')) throw new Error('Invalid Meshcast playlist.');
				res.end(this.rewritePlaylist(feed, key, url, text));
			} else {
				await pipeline(Readable.fromWeb(upstream.body), res, { signal });
			}
		} catch (_) {
			if (!res.destroyed && !res.headersSent) {
				res.removeHeader('Content-Length');
				res.writeHead(502).end();
			} else if (!res.destroyed) res.destroy();
		} finally {
			res.removeListener('close', cancel);
		}
	}
}

module.exports = { MeshcastFeeds };
