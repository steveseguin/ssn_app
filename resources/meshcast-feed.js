'use strict';

const { createHash } = require('crypto');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');
const { getMeshcastPlayback } = require('./meshcast-playback');

// Keep only recently advertised live segments and renditions. URLs can contain
// Meshcast viewer tokens, so the local player receives opaque resource names.
const MAX_RESOURCES = 4096;
const FEED_KEY = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;

class MeshcastFeeds {
	constructor(fetchMedia) {
		this.fetchMedia = fetchMedia;
		this.feeds = new Map();
	}

	sync(sources) {
		const next = new Map();
		for (const { key, url } of sources) {
			if (!FEED_KEY.test(key)) continue;
			const playback = getMeshcastPlayback(url);
			if (!playback) continue;
			const previous = this.feeds.get(key);
			next.set(key, previous?.playlist === playback.playlist ? previous : {
				...playback, resources: new Map(), controller: new AbortController(),
			});
		}
		for (const [key, feed] of this.feeds) {
			if (next.get(key) !== feed) feed.controller.abort();
		}
		this.feeds = next;
	}

	rewritePlaylist(feed, key, playlistUrl, text) {
		const localUri = (value) => {
			const url = new URL(value, playlistUrl);
			if (url.username || url.password || !url.href.startsWith(feed.directory) || /%(?:25|2e|2f|5c)/i.test(url.pathname)) {
				throw new Error('Unexpected Meshcast media location.');
			}
			const ext = url.pathname.match(/\.[a-z0-9]{1,8}$/i)?.[0] || '';
			const name = createHash('sha256').update(url.href).digest('hex') + ext;
			feed.resources.delete(name);
			feed.resources.set(name, url.href);
			if (feed.resources.size > MAX_RESOURCES) feed.resources.delete(feed.resources.keys().next().value);
			return '/video-feed/' + key + '/' + name;
		};
		return text.split(/\r?\n/).map(line => {
			if (!line.trim()) return line;
			if (!line.startsWith('#')) return localUri(line.trim());
			return line.replace(/\bURI="([^"]+)"/g, (_, uri) => 'URI="' + localUri(uri) + '"');
		}).join('\n');
	}

	async serve(req, res, localUrl, segments) {
		const [, key, name] = segments;
		const feed = this.feeds.get(key);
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
		const playlist = url.pathname.endsWith('.m3u8');
		if (playlist) {
			for (const param of ['_HLS_msn', '_HLS_part', '_HLS_skip']) {
				if (localUrl.searchParams.has(param)) url.searchParams.set(param, localUrl.searchParams.get(param));
			}
		}
		const client = new AbortController();
		const cancel = () => client.abort();
		res.once('close', cancel);
		const signal = AbortSignal.any([client.signal, feed.controller.signal, AbortSignal.timeout(30000)]);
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
