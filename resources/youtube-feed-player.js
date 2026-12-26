'use strict';

// Installed before page scripts in the dedicated playback window. This function
// runs in the page and has no access to Node or Electron.
module.exports = function installFeed(id, preferredHeight = 0, dedicated = false) {
	if (window !== top || location.origin !== 'https://www.youtube.com' || location.pathname !== '/watch' || new URLSearchParams(location.search).get('v') !== id) return;
	// A local player has requested playback. Some watch pages leave the
	// first video paused in a hidden window. Try once per media source.
	const playbackAttempts = new WeakMap();
	document.addEventListener('canplay', event => {
		const video = event.target;
		if (!(video instanceof HTMLVideoElement) || !video.closest('#movie_player') || !video.currentSrc ||
			playbackAttempts.get(video) === video.currentSrc) return;
		playbackAttempts.set(video, video.currentSrc);
		if (video.paused) video.play().catch(() => {});
	}, true);
	const otherCodec = mime => /^(?:video|audio)\//i.test(mime) && /webm|vp0?[89]|av01|hvc1|hev1|dvh[1e]|opus|vorbis/i.test(mime);
	const supported = MediaSource.isTypeSupported;
	MediaSource.isTypeSupported = function (mime) { return !otherCodec(mime) && supported.call(this, mime); };
	const canPlay = HTMLMediaElement.prototype.canPlayType;
	HTMLMediaElement.prototype.canPlayType = function (mime) { return otherCodec(mime) ? '' : canPlay.call(this, mime); };
	const caps = navigator.mediaCapabilities;
	if (caps) {
		const decodingInfo = caps.decodingInfo.bind(caps);
		caps.decodingInfo = async config => {
			const result = await decodingInfo(config);
			return otherCodec(config.video?.contentType || '') || otherCodec(config.audio?.contentType || '')
				? { ...result, supported: false, smooth: false, powerEfficient: false } : result;
		};
	}
	const groups = new Map();
	const protectedGroups = new WeakSet();
	const createUrl = URL.createObjectURL;
	URL.createObjectURL = function (object) {
		const url = createUrl.call(this, object);
		if (object instanceof MediaSource) {
			groups.set(url, object);
			if (groups.size > 8) {
				const active = document.querySelector('#movie_player video')?.currentSrc;
				for (const key of groups.keys()) {
					if (key !== active && key !== url) { groups.delete(key); break; }
				}
			}
		}
		return url;
	};
	const revoke = URL.revokeObjectURL;
	URL.revokeObjectURL = function (url) {
		if (document.querySelector('#movie_player video')?.currentSrc !== url) groups.delete(url);
		return revoke.call(this, url);
	};

	const tracks = { audio: [], video: [] };
	const publishPending = { audio: null, video: null };
	let ended = false;
	let rejoinedLive = false;
	let completeSince = null;
	let bufferingSince = 0;
	// Keep old segment URLs distinct after a player is opened again.
	const start = Date.now();
	const sequence = { audio: start, video: start };
	const discontinuities = { audio: 0, video: 0 };
	let currentGroup, lastQuality, reason = 'Waiting for H.264 video and AAC audio.';
	function clearTracks() {
		for (const kind of ['audio', 'video']) {
			if (tracks[kind].length) discontinuities[kind] += 1 + tracks[kind].filter(row => row.discontinuity).length;
			tracks[kind].length = 0;
			publishPending[kind] = null;
		}
	}
	document.addEventListener('encrypted', event => {
		const group = groups.get(event.target.currentSrc);
		if (group) protectedGroups.add(group);
		if (currentGroup === group) clearTracks();
	}, true);
	function program() {
		const player = document.getElementById('movie_player');
		const video = player?.querySelector('video.html5-main-video');
		const group = groups.get(video?.currentSrc);
		const response = player?.getPlayerResponse?.();
		const broadcast = response?.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
		const live = response?.videoDetails?.isLive || broadcast?.isLiveNow;
		const ad = player?.classList.contains('ad-showing');
		if (dedicated && ad) lastQuality = null;
		const programVideo = group && !video.mediaKeys && !protectedGroups.has(group) && !ad &&
			player.getVideoData?.()?.video_id === id;
		const matching = response?.videoDetails?.videoId === id;
		// Live metadata can outlast playback. A stall, pause or ad alone is never an end.
		const complete = dedicated && matching && programVideo && group === currentGroup &&
			group.readyState === 'ended' && !video.error;
		completeSince = complete ? completeSince ?? performance.now() : null;
		const finished = complete && performance.now() - completeSince >= 2000 &&
			video.ended && player.getPlayerState?.() === 0;
		const broadcastEnded = matching && broadcast?.isLiveNow === false && broadcast.endTimestamp &&
			(dedicated || !programVideo || !live);
		// The player can still have seconds left to play when the last append
		// finishes. Release those fragments before the reader runs out of video.
		if (complete || broadcastEnded) {
			if (group && group === currentGroup && video.mediaKeys) clearTracks();
			for (const kind of ['audio', 'video']) {
				publishPending[kind]?.(true);
				publishPending[kind] = null;
			}
		}
		if (broadcastEnded || finished) {
			ended = true;
			return null;
		}
		if (!programVideo || !live) return null;
		ended = false;
		return { player, video, group, complete };
	}
	function selectQuality(player) {
		const formats = player.getPlayerResponse()?.streamingData?.adaptiveFormats || [];
		const avc = formats.filter(f => /\bavc[13]\./i.test(f.mimeType || ''));
		const withinSize = avc.filter(f => Math.min(f.width, f.height) <= 1080 && Math.max(f.width, f.height) <= 1920 && (f.fps || 30) <= 60);
		const audio = formats.find(f => /audio\/mp4.*mp4a/i.test(f.mimeType || ''));
		const videoBudget = 6000000 - (audio?.bitrate || audio?.averageBitrate || 0);
		const rate = f => f.bitrate || f.averageBitrate || 0;
		const preferred = preferredHeight ? withinSize.filter(f => Math.min(f.width, f.height) <= preferredHeight) : [];
		const withinBudget = withinSize.filter(f => rate(f) <= videoBudget);
		const eligible = preferred.length ? preferred : withinBudget.length ? withinBudget : withinSize;
		eligible.sort((a, b) => (!preferred.length && !withinBudget.length && rate(a) - rate(b)) ||
			b.width * b.height - a.width * a.height || (b.fps || 30) - (a.fps || 30) || rate(b) - rate(a));
		const best = eligible[0];
		if (best?.quality && lastQuality !== best.quality) {
			lastQuality = best.quality;
			player.setPlaybackQualityRange?.(best.quality, best.quality);
		}
		const actual = player.getVideoStats?.()?.fmt;
		return !avc.length || eligible.some(f => String(f.itag) === String(actual));
	}
	const typeAt = (b, p) => String.fromCharCode(...b.subarray(p, p + 4));
	// Each YouTube segment starts with its own MP4 initialization and can be
	// appended to the SourceBuffer in several pieces.
	function boxes(b, start = 0, end = b.length) {
		const view = new DataView(b.buffer, b.byteOffset, b.byteLength), list = [];
		for (let p = start; p < end;) {
			if (end - p < 8) throw Error();
			const size = view.getUint32(p), next = p + size;
			if (size < 8 || next > end) throw Error();
			list.push({ type: typeAt(b, p + 4), start: p, body: p + 8, end: next });
			p = next;
		}
		return list;
	}
	function parseSegment(bytes, kind, mime, offset) {
		const v = new DataView(bytes.buffer), top = boxes(bytes);
		const child = (box, type) => boxes(bytes, box.body, box.end).find(b => b.type === type);
		const moov = top.find(b => b.type === 'moov'), trak = child(moov, 'trak'), mdia = child(trak, 'mdia');
		const mdhd = child(mdia, 'mdhd'), scale = v.getUint32(mdhd.body + (bytes[mdhd.body] === 1 ? 20 : 12));
		const trex = child(child(moov, 'mvex'), 'trex'), tkhd = child(trak, 'tkhd');
		const width = v.getUint32(tkhd.end - 8) / 65536, height = v.getUint32(tkhd.end - 4) / 65536;
		const stsd = child(child(child(mdia, 'minf'), 'stbl'), 'stsd');
		const entry = boxes(bytes, stsd.body + 8, stsd.end)[0];
		if (!scale || top.some(b => b.type === 'pssh') || child(moov, 'pssh')) throw Error();
		let codec;
		if (kind === 'video') {
			if (!['avc1', 'avc3'].includes(entry.type) || !width || !height || Math.max(width, height) > 1920 || Math.min(width, height) > 1080) throw Error();
			const avc = boxes(bytes, entry.body + 78, entry.end).find(b => b.type === 'avcC');
			codec = entry.type + '.' + Array.from(bytes.subarray(avc.body + 1, avc.body + 4), n => n.toString(16).padStart(2, '0')).join('');
		} else {
			codec = /mp4a\.40\.\d+/i.exec(mime)?.[0];
			if (entry.type !== 'mp4a' || !codec) throw Error();
		}
		let pts, ticks = 0, samples = 0;
		const fragments = top.filter(b => b.type === 'moof');
		if (!fragments.length || fragments.some(b => top[top.indexOf(b) + 1]?.type !== 'mdat')) throw Error();
		for (const fragment of fragments) {
			const traf = child(fragment, 'traf'), tfhd = child(traf, 'tfhd'), tfdt = child(traf, 'tfdt');
			if (child(traf, 'senc')) throw Error();
			const wide = bytes[tfdt.body] === 1, pos = tfdt.body + 4;
			// Carry the SourceBuffer's timeline offset into the fragment header.
			// The original encoded samples are in the following mdat box.
			const base = (wide ? Number(v.getBigUint64(pos)) : v.getUint32(pos)) + Math.round(offset * scale);
			if (!Number.isSafeInteger(base) || base < 0 || (!wide && base > 0xffffffff)) throw Error();
			if (wide) v.setBigUint64(pos, BigInt(base)); else v.setUint32(pos, base);
			if (pts === undefined) pts = base / scale;
			const flags = v.getUint32(tfhd.body) & 0xffffff;
			let k = tfhd.body + 8 + ((flags & 1) ? 8 : 0) + ((flags & 2) ? 4 : 0);
			const def = (flags & 8) ? v.getUint32(k) : v.getUint32(trex.body + 12);
			for (const run of boxes(bytes, traf.body, traf.end).filter(b => b.type === 'trun')) {
				const f = v.getUint32(run.body) & 0xffffff, count = v.getUint32(run.body + 4);
				if (count > 16384) throw Error();
				samples += count;
				k = run.body + 8 + ((f & 1) ? 4 : 0) + ((f & 4) ? 4 : 0);
				const step = [256, 512, 1024, 2048].reduce((n, flag) => n + ((f & flag) ? 4 : 0), 0);
				if (k + step * count > run.end) throw Error();
				if (f & 256) for (let i = 0; i < count; i++, k += step) ticks += v.getUint32(k);
				else ticks += count * def;
			}
		}
		const duration = ticks / scale;
		if (!(duration > 0 && duration <= 30) || (kind === 'video' && samples / duration > 60.5)) throw Error();
		return { codec, width, height, pts, duration, init: bytes.subarray(0, moov.end), media: bytes.subarray(fragments[0].start) };
	}
	const add = MediaSource.prototype.addSourceBuffer;
	MediaSource.prototype.addSourceBuffer = function (mime) {
		const buffer = add.call(this, mime), group = this;
		const kind = /^video\/mp4.*avc[13]/i.test(mime) ? 'video' : /^audio\/mp4.*mp4a/i.test(mime) ? 'audio' : '';
		if (!kind) return buffer;
		// A 30-second video segment at 6 Mbps needs about 21.5 MiB across all appends.
		const maxBytes = (dedicated && kind === 'video' ? 24 : 12) * 1024 * 1024;
		const append = buffer.appendBuffer;
		let parts = [], length = 0, offset = 0;
		function publish(final = false) {
			if (!parts.length) return;
			try {
				const segment = new Uint8Array(length);
				let pos = 0;
				for (const part of parts) { segment.set(part, pos); pos += part.length; }
				const row = parseSegment(segment, kind, mime, offset), rows = tracks[kind], last = rows.at(-1);
				if (!rows.some(r => r.pts === row.pts)) {
					row.number = sequence[kind]++;
					row.discontinuity = !!last && (Math.abs(last.pts + last.duration - row.pts) > 0.08 || row.codec !== last.codec || row.width !== last.width || row.height !== last.height);
					rows.push(row);
					// Keep the entire last advertised window available while clients drain the final segment.
					const maxRows = final ? 11 : 10;
					const maxMediaBytes = 4 * maxBytes + (final ? row.media.length : 0);
					while (rows.length > maxRows || rows.reduce((n, r) => n + r.media.length, 0) > maxMediaBytes) {
						if (rows.shift().discontinuity) discontinuities[kind]++;
					}
				}
			} catch (_) { reason = 'Waiting for compatible H.264 and AAC fragments.'; }
			parts = []; length = 0;
		}
		buffer.appendBuffer = function (input) {
			const bytes = ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : new Uint8Array(input);
			const result = append.call(this, input);
			try {
				const active = program();
				if (active?.group !== group || !selectQuality(active.player)) { parts = []; length = 0; return result; }
				if (group !== currentGroup) { clearTracks(); currentGroup = group; }
				if (typeAt(bytes, 4) === 'ftyp') {
					publish();
					offset = buffer.timestampOffset;
				} else if (!parts.length) return result;
				if (length + bytes.length <= maxBytes) {
					parts.push(bytes.slice());
					length += bytes.length;
					publishPending[kind] = publish;
				} else { parts = []; length = 0; }
			} catch (_) { parts = []; length = 0; }
			return result;
		};
		return buffer;
	};
	// Read by the main process only in this dedicated playback window.
	window.ssappReadVideoFeed = (name, rejoinLive = false) => {
		const active = program();
		const player = document.getElementById('movie_player');
		const ad = player?.classList.contains('ad-showing');
		const current = player?.querySelector('video.html5-main-video');
		const response = player?.getPlayerResponse?.();
		const live = response?.videoDetails?.isLive || response?.microformat?.playerMicroformatRenderer?.liveBroadcastDetails?.isLiveNow;
		const playable = live && response?.videoDetails?.videoId === id && response?.playabilityStatus?.status === 'OK';
		// A midroll can leave an otherwise playable watch page stuck with no
		// media and no error code. Don't count time spent in ads or paused.
		const buffering = dedicated && !ended && !ad && playable && current && !current.paused &&
			!current.mediaKeys && current.readyState < 2 && (!active || !tracks.video.length || !tracks.audio.length);
		bufferingSince = buffering ? bufferingSince || Date.now() : 0;
		const playerError = !ended && !ad && ((player?.getPlayerState?.() === -1 && !!player.getVideoData?.()?.errorCode) ||
			!!(bufferingSince && Date.now() - bufferingSince >= 30000));
		if (name === 'status') {
			return { ended, ad: !!ad, playerError, buffering: !!buffering || current?.readyState < 2,
				ready: !!active && active.group === currentGroup && !!tracks.video.length && !!tracks.audio.length };
		}
		if (playerError) {
			if (response?.videoDetails?.videoId !== id || current?.mediaKeys ||
				protectedGroups.has(currentGroup) || protectedGroups.has(groups.get(current?.currentSrc))) return { playerError: true };
			if (name === 'index.m3u8') {
				return { playerError: true, retryable: !!playable };
			}
		}
		if (ended || playerError) {
			// Let existing readers drain the advertised audio and video after a terminal player error, too.
			if (name === 'index.m3u8' || !tracks.audio.length || !tracks.video.length) return { ended, playerError };
		} else if (!active || active.group !== currentGroup || !tracks.audio.length || !tracks.video.length) return { pending: reason };
		const video = tracks.video.at(-1), audio = tracks.audio.at(-1);
		if (name === 'index.m3u8') {
			// After an automatic reload YouTube can start in the DVR archive. Use
			// its own live button before the reader waits for fresh segments.
			if (rejoinLive && !rejoinedLive && dedicated && playable && !current.paused && !current.seeking) {
				const liveButton = player.querySelector('button.ytp-live-badge:enabled:not(.ytp-live-badge-is-livehead)');
				if (liveButton) {
					rejoinedLive = true;
					liveButton.click();
					// Flush the unfinished fragments before clearing the old playlist.
					// Even the first segment advertised to a new reader must be live.
					for (const publish of Object.values(publishPending)) publish?.();
					clearTracks();
					return { rejoiningLive: true };
				}
			}
			const peak = rows => Math.ceil(Math.max(...rows.map(row => row.media.length * 8 / row.duration)));
			const bandwidth = peak(tracks.audio) + peak(tracks.video);
			return { audioSequence: audio.number, videoSequence: video.number,
				text: '#EXTM3U\n#EXT-X-VERSION:7\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID="audio",NAME="Audio",DEFAULT=YES,AUTOSELECT=YES,URI="audio.m3u8"\n#EXT-X-STREAM-INF:BANDWIDTH=' + bandwidth + ',RESOLUTION=' + video.width + 'x' + video.height + ',CODECS="' + video.codec + ',' + audio.codec + '",AUDIO="audio"\nvideo.m3u8\n' };
		}
		for (const kind of ['audio', 'video']) {
			const rows = tracks[kind], prefix = kind + '-';
			if (name === kind + '.m3u8') {
				const list = ['#EXTM3U', '#EXT-X-VERSION:7', '#EXT-X-TARGETDURATION:' + Math.ceil(Math.max(...rows.map(r => r.duration))), '#EXT-X-MEDIA-SEQUENCE:' + rows[0].number, '#EXT-X-DISCONTINUITY-SEQUENCE:' + discontinuities[kind]];
				for (const row of rows) {
					if (row.discontinuity) list.push('#EXT-X-DISCONTINUITY');
					list.push('#EXT-X-MAP:URI="' + prefix + row.number + '.mp4"', '#EXTINF:' + row.duration.toFixed(6) + ',', prefix + row.number + '.m4s');
				}
				if (ended || playerError || active?.complete) list.push('#EXT-X-ENDLIST');
				return { text: list.join('\n') + '\n', playerError };
			}
			for (const row of rows) {
				if (name === prefix + row.number + '.mp4') return { bytes: row.init.slice().buffer };
				if (name === prefix + row.number + '.m4s') return { bytes: row.media.slice().buffer };
			}
		}
		return null;
	};
};
