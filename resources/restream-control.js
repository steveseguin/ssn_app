'use strict';

const LOCAL_RECEIVERS = ['rtmp', 'whip', 'srt', 'srtla', 'udp'];
const RESTREAM_COMMANDS = {
	getRestreamStatus: {
		name: 'ssapp_get_restream_status', title: 'Multistream health', readOnly: true,
		description: 'Read Multistream inputs, saved and effective quality, encoders, upload health, last runs and an event cursor. Upload delay excludes viewer latency. For monitoring use logLimit: 0 and wait for changes with the returned cursor.',
		schema: {
			type: 'object', additionalProperties: false,
			properties: {
				logLimit: { type: 'integer', minimum: 0, maximum: 100, description: 'Recent activity lines, default 10. Use 0 for repeated samples.' },
				diagnostics: { type: 'boolean', description: 'Set false to skip YouTube player inspection and WHIP statistics.' },
			},
		},
	},
	waitForRestreamEvents: {
		name: 'ssapp_wait_for_restream_events', title: 'Wait for Multistream changes', readOnly: true,
		minimumSsappVersion: '0.4.73',
		description: 'Wait for publisher, queue or upload delay changes during requested monitoring. Pass the cursor from Multistream status or the previous wait. Refresh status on resetRequired. Empty events mean no change.',
		schema: {
			type: 'object', additionalProperties: false, required: ['cursor'],
			properties: {
				cursor: { type: 'string', minLength: 1, maxLength: 128 },
				destinationId: { type: 'string', minLength: 1, maxLength: 200 },
				type: { type: 'string', minLength: 1, maxLength: 80, description: 'Exact event type, e.g. restream.delayWarning.' },
				timeoutMs: { type: 'integer', minimum: 0, maximum: 20000, description: 'Default 15000. Use 0 to read immediately.' },
			},
		},
	},
	listRestreamInputs: {
		name: 'ssapp_list_restream_inputs', title: 'List Multistream inputs', readOnly: true,
		description: 'List saved video sources, local video feeds and available YouTube browser sessions. Saved entries do not imply a live broadcast or website sign-in.',
		schema: { type: 'object', additionalProperties: false, properties: {} },
	},
	setRestreamInput: {
		name: 'ssapp_set_restream_input', title: 'Set up a Multistream input', readOnly: false,
		description: 'Select a saved source, local video feed, live link or encoder input in Multistream. An explicit port enables a receiver on this computer only. Never starts publishing or changes chat settings.',
		schema: {
			type: 'object', additionalProperties: false, required: ['mode', 'confirm'],
			properties: {
				mode: { type: 'string', enum: ['source', 'local', 'url', ...LOCAL_RECEIVERS] },
				sourceId: { type: 'string', minLength: 1, maxLength: 200, description: 'Required for source and local. Use listRestreamInputs.' },
				url: { type: 'string', format: 'uri', minLength: 1, maxLength: 4096, description: 'For url mode only. YouTube, Twitch or Kick watch or chat link.' },
				customSession: { type: 'string', minLength: 1, maxLength: 200, description: 'Optional listed YouTube browser session for source or url. AUTO selects YouTube Default.' },
				youtubeHeight: { type: 'integer', enum: [0, 360, 480, 720, 1080], description: 'Preferred YouTube quality for source or url. Use 0 for Auto. Applies to the whole input.' },
				port: { type: 'integer', minimum: 1024, maximum: 65535, description: 'Local RTMP, WHIP, SRT listener, SRTLA or UDP only. Omit to leave the receiver unchanged.' },
				confirm: { type: 'boolean', const: true, description: 'Required after the user approves the input setup.' },
			},
		},
	},
};

// Inspect only the existing player. Opening or retrying it would disturb the broadcast.
async function youtubePlayback(wc) {
	if (!wc || wc.isDestroyed()) return null;
	let timer;
	try {
		const data = await Promise.race([
			wc.executeJavaScript(`(() => {
				const player = document.getElementById('movie_player');
				const video = player?.querySelector('video.html5-main-video');
				const quality = video?.getVideoPlaybackQuality?.();
				let bufferSeconds = null;
				if (video) {
					const ranges = video.buffered;
					bufferSeconds = 0;
					for (let i = 0; i < ranges.length; i++) {
						if (ranges.start(i) <= video.currentTime && video.currentTime <= ranges.end(i)) {
							bufferSeconds = Math.round((ranges.end(i) - video.currentTime) * 100) / 100;
							break;
						}
					}
				}
				return {
					bufferSeconds, readyState: video?.readyState,
					state: player?.getPlayerState?.(), playability: player?.getPlayerResponse?.()?.playabilityStatus?.status,
					errorCode: player?.getVideoData?.()?.errorCode, signedIn: window.ytcfg?.get?.('LOGGED_IN'),
					ad: player?.classList.contains('ad-showing'), width: video?.videoWidth, height: video?.videoHeight,
					droppedFrames: quality?.droppedVideoFrames, totalFrames: quality?.totalVideoFrames
				};
			})()`),
			new Promise(resolve => { timer = setTimeout(() => resolve(null), 1200); }),
		]);
		if (!data) return null;
		const number = value => Number.isFinite(value) ? value : null;
		return {
			state: number(data.state),
			readyState: number(data.readyState), bufferSeconds: number(data.bufferSeconds),
			playability: typeof data.playability === 'string' && /^[A-Z_]{1,48}$/.test(data.playability) ? data.playability : null,
			errorCode: /^[\w.-]{1,32}$/.test(String(data.errorCode ?? '')) ? String(data.errorCode) : null,
			signedIn: typeof data.signedIn === 'boolean' ? data.signedIn : null, ad: data.ad === true,
			width: number(data.width), height: number(data.height),
			droppedFrames: number(data.droppedFrames), totalFrames: number(data.totalFrames),
		};
	} catch (_) {
		return null;
	} finally {
		clearTimeout(timer);
	}
}

async function restreamStatus(relay, logLimit, inspect) {
	const { destinations, hasFFmpeg, rtmp } = relay.status();
	const now = performance.now();
	const sampledAt = new Date().toISOString();
	const age = time => time == null ? null : Math.round(now - time);
	const feeds = relay.service.videoFeeds.feeds;
	const inputs = [];
	const keys = new Set(relay.inputs.keys());
	if (rtmp.enabled) keys.add('rtmp-input');
	if (relay.encoder) keys.add('encoder-input');
	for (const [key, feed] of feeds) if (feed.previewToken) keys.add(key);
	for (const job of relay.jobs.values()) keys.add(job.key);

	// Local video feed keys form part of private URLs. Relate inputs to outputs by destination ID.
	const diagnostics = [];
	for (const key of keys) {
		const direct = key === 'rtmp-input';
		const encoder = key === 'encoder-input';
		const feed = direct ? relay.rtmp : encoder ? relay.encoder : feeds.get(key);
		const input = direct ? (feed?.publisher && feed) : encoder ? feed : relay.inputs.get(key);
		const platform = feed?.platform || input?.platform || 'meshcast';
		const item = {
			platform, inputId: relay.inputId(key), sourceId: feed?.sourceId || null, preview: !!feed?.previewToken,
			...(encoder && { message: feed?.message, enabled: !!feed && !feed.closed, video: feed?.video,
				audio: feed?.audio, port: feed?.port, silent: feed?.silent, activeLinks: feed?.activeLinks?.(),
				layers: feed?.available?.().map(layer => ({ ...layer.format, ...layer.rate.read(now), sequenceGaps: layer.sequenceGaps })) }),
			videoId: platform === 'youtube' ? feed?.id : undefined,
			youtubeHeight: platform === 'youtube' && feed?.session ? feed.youtubeHeight : undefined,
			channel: ['twitch', 'kick'].includes(platform) ? feed?.id : undefined,
			customSession: feed?.session ? feed.customSession || 'AUTO' : undefined,
			destinationIds: destinations.filter(d => d.active && d.key === key).map(d => d.id),
			format: input?.format || null, rate: input ? input.rate.read(now) : null,
			msSinceInput: age(input?.rate?.last), recovering: !!input?.recoveryTimer,
		};
		inputs.push(item);
		if (inspect && platform === 'youtube') {
			diagnostics.push(youtubePlayback(feed?.window?.webContents).then(player => { item.player = player; }));
		}
	}
	const outputs = destinations.map(({ id, name, service, active, message, failed, transfer, backlog, quality, output, sourceHeight, inputFormat, audioMode, encoder }) => {
		const job = relay.jobs.get(id);
		const item = {
			id, name, service, active, message, failed: !!failed, transfer, backlog, quality, output, sourceHeight, inputFormat, audioMode,
			encoder, state: failed ? 'failed' : 'stopped', lastRun: relay.lastRuns.get(id) || null,
			...(job && {
				...relay.health(job, now),
				rate: job.rate.read(now), seconds: job.seconds, frames: job.frames ?? null,
				continuity: job.continuity?.stats(now),
				queuedBytes: job.pipe.writableLength, msSinceOutput: age(job.rate.last),
				msSinceFrame: age(job.lastVideo), reconnecting: !!(job.waitingToReconnect || job.chunkcast?.reconnecting),
			}),
		};
		if (job?.chunkcast?.stats) item.chunkcast = job.chunkcast.stats;
		if (inspect && job?.whip) diagnostics.push(job.whip.stats().then(stats => { item.whip = stats; }));
		return item;
	});
	const activity = logLimit ? relay.logEntries.slice(-logLimit) : [];
	await Promise.all(diagnostics);
	return { sampledAt, hasFFmpeg, rtmp, inputs, destinations: outputs, activity };
}

async function executeRestreamCommand(action, value = {}, wc, getRelay) {
	const properties = RESTREAM_COMMANDS[action].schema.properties;
	const invalid = { ok: false, error: { code: 'INVALID_REQUEST', message: 'Check the Multistream command arguments.' } };
	if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid;
	for (const [key, item] of Object.entries(value)) {
		if (!Object.hasOwn(properties, key)) return invalid;
		const rule = properties[key];
		if (rule.type === 'string' && (typeof item !== 'string' || !item.trim() || item.length > rule.maxLength)) return invalid;
		if (rule.type === 'integer' && (!Number.isInteger(item) || item < rule.minimum || item > rule.maximum)) return invalid;
	}
	try {
		if (action === 'getRestreamStatus') {
			if (value.diagnostics !== undefined && typeof value.diagnostics !== 'boolean') return invalid;
			return { ok: true, payload: await restreamStatus(getRelay(), value.logLimit ?? 10, value.diagnostics !== false) };
		}
		if (action === 'setRestreamInput') {
			const { mode, sourceId, url, customSession, port, youtubeHeight } = value;
			if (value.confirm !== true || !properties.mode.enum.includes(mode) ||
				(['source', 'local'].includes(mode) !== !!sourceId) || ((mode === 'url') !== !!url) ||
				(port != null && !LOCAL_RECEIVERS.includes(mode)) || ((customSession || youtubeHeight != null) && !['source', 'url'].includes(mode)) ||
				(youtubeHeight != null && !properties.youtubeHeight.enum.includes(youtubeHeight))) return invalid;
		}
		return await wc.executeJavaScript(`handleRestreamControl(${JSON.stringify(action)}, ${JSON.stringify(value)})`);
	} catch (_) {
		return { ok: false, error: { code: 'SSAPP_UNAVAILABLE', message: 'Multistream is unavailable. Check the app and read its status before retrying.' } };
	}
}

module.exports = { RESTREAM_COMMANDS, executeRestreamCommand };
