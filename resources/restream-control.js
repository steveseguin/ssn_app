'use strict';

const { createHash, randomUUID } = require('crypto');
const LOCAL_RECEIVERS = ['rtmp', 'whip', 'srt', 'srtla', 'udp'];
const identifier = { type: 'string', minLength: 1, maxLength: 200 };
const confirm = { type: 'boolean', const: true, description: 'Required after approving these exact changes.' };
const applyPlan = {
	type: 'object', additionalProperties: false, required: ['planId', 'idempotencyKey', 'confirm'],
	properties: { planId: identifier, idempotencyKey: identifier, confirm },
};
const publishing = { publishing: true, minimumSsappVersion: '0.4.73' };
const RESTREAM_COMMANDS = {
	getMeshcastStatus: {
		readOnly: true, minimumSsappVersion: '0.4.73', name: 'ssapp_get_meshcast_status', title: 'Meshcast broadcast and channels',
		description: 'Read a saved Connect Meshcast destination by SSApp destinationId. Check broadcast phase, enabled channels and fresh delivery reports. Forwarding does not confirm viewer playback.',
		schema: { type: 'object', additionalProperties: false, required: ['destinationId'], properties: { destinationId: identifier } },
	},
	getRestreamWebhooks: {
		readOnly: true, minimumSsappVersion: '0.4.73', name: 'ssapp_get_restream_webhooks', title: 'Multistream webhook delivery',
		description: 'Read local subscription IDs, last success, failure code, pending deliveries and event IDs. No webhook URLs or keys.',
		schema: { type: 'object', properties: {}, additionalProperties: false },
	},
	sendRestreamWebhook: {
		...publishing, name: 'ssapp_send_restream_webhook', title: 'Test or resend a Multistream webhook',
		description: 'Send a synthetic test or retry the last or failed event by eventId to a configured subscription. Requires explicit approval.',
		schema: { type: 'object', additionalProperties: false, required: ['id', 'operation', 'confirm'],
			properties: { id: identifier, operation: { type: 'string', enum: ['test', 'retry'] }, eventId: identifier, confirm } },
	},
	planRestream: {
		...publishing, readOnly: true, name: 'ssapp_plan_restream', title: 'Preview Multistream changes',
		description: 'Preview a start or stop for one inputId from status. Supply destinationIds or all:true. Review eligible rows and Meshcast channels before asking for approval. For a cloud-only change omit inputId and specify one destinationIds entry, meshcastAction and channelId (except endBroadcast). Use start for enable/retry, stop for disable/endBroadcast.',
		schema: { type: 'object', additionalProperties: false, required: ['operation'], properties: {
			inputId: identifier, operation: { type: 'string', enum: ['start', 'stop'] }, all: { type: 'boolean', const: true },
			meshcastAction: { type: 'string', enum: ['enable', 'disable', 'retry', 'endBroadcast'] },
			channelId: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER },
			destinationIds: { type: 'array', minItems: 1, maxItems: 100, uniqueItems: true, items: identifier },
		} },
	},
	startRestream: {
		...publishing, name: 'ssapp_start_restream', title: 'Start publishing to saved destinations',
		description: 'Start only an approved start plan. Use a unique idempotencyKey. Check each runId for streaming. On timeout inspect the operation and status before acting.',
		schema: applyPlan,
	},
	stopRestream: {
		...publishing, name: 'ssapp_stop_restream', title: 'Stop selected Multistream runs',
		description: 'Stop only an approved stop plan, including pending retries. Use a unique idempotencyKey. Check current status for shutdown.',
		schema: applyPlan,
	},
	getRestreamOperation: {
		...publishing, readOnly: true, name: 'ssapp_get_restream_operation', title: 'Check a publishing request',
		description: 'Find a recent start or stop by its idempotencyKey after a lost response. Also check current status.',
		schema: { type: 'object', additionalProperties: false, required: ['idempotencyKey'], properties: { idempotencyKey: identifier } },
	},
	updateRestreamOutput: {
		...publishing, name: 'ssapp_update_restream_output', title: 'Edit a stopped video output',
		description: 'Use destinationId and revision from status. Provide mode (with height, kbps, fps and encoder for transcode), or sourceHeight alone for a WHIP layer. Leaves publishing credentials unchanged.',
		schema: { type: 'object', additionalProperties: false, required: ['destinationId', 'revision', 'confirm'], properties: {
			destinationId: identifier, revision: identifier, confirm,
			mode: { type: 'string', enum: ['auto', 'passthrough', 'transcode'] },
			height: { type: 'integer', enum: [360, 480, 720, 1080] }, kbps: { type: 'integer', minimum: 300, maximum: 12000 },
			fps: { type: 'integer', enum: [30, 60] },
			encoder: { type: 'string', enum: ['cpu', 'nvenc', 'qsv', 'amf', ...(process.platform === 'darwin' ? ['videotoolbox'] : [])] },
			sourceHeight: { type: 'integer', minimum: 0, maximum: 4320 },
		} },
	},
	disableRestreamInput: {
		...publishing, name: 'ssapp_disable_restream_input', title: 'Disable a Multistream receiver',
		description: 'Disable an unused local RTMP or network receiver by inputId. Stop dependent outputs first.',
		schema: { type: 'object', additionalProperties: false, required: ['inputId', 'confirm'], properties: { inputId: identifier, confirm } },
	},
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

// Pin the encrypted connection and its saved settings. Never use a plaintext stream URL.
function bindingId(entry) {
	return entry?.protectedUrl ? createHash('sha256').update(JSON.stringify(entry)).digest('hex') : null;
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
	for (const [key, feed] of feeds) if (feed.previewToken || feed.sourceId) keys.add(key);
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
			platform, inputId: relay.inputId(key), ready: !!readyInput(relay, key), sourceId: feed?.sourceId || null, preview: !!feed?.previewToken,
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
		const saved = relay.saved.find(entry => entry.id === id);
		const item = {
			id, name, service, active, message, failed: !!failed, transfer, backlog, quality, output, sourceHeight, inputFormat, audioMode,
			encoder, state: failed ? 'failed' : 'stopped', lastRun: relay.lastRuns.get(id) || null,
			revision: relay.revision(saved), bindingId: bindingId(saved), rtmpAutoStart: saved.rtmpAutoStart === true,
			...(saved.meshcast && { meshcast: meshcastPermissions(saved) }),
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

function readyInput(relay, key) {
	if (key === 'rtmp-input') return relay.rtmp?.hasMedia && relay.rtmp.publisher;
	if (key === 'encoder-input') {
		const input = relay.encoder;
		if (!input || input.closed || input.message !== 'Receiving') return null;
		// The WHIP listener survives a disconnect. Approval belongs to the connected encoder.
		return input.platform === 'whip' ? input.peer : (input.child || input);
	}
	const feed = relay.service.videoFeeds.feeds.get(key);
	if (!feed) return null;
	if (!feed.session) return feed.sourceId && relay.service.isRunning() && relay.service.videoFeeds.getSourceOwner?.(feed);
	if (feed.previewToken) return feed.previewToken === feed.readyPreview && feed.window && !feed.window.isDestroyed() && feed.previewToken;
	return relay.inputs.get(key);
}

function rejected(code, message) {
	return { ok: false, error: { code, message } };
}

function findInput(relay, id) {
	return ['rtmp-input', 'encoder-input', ...relay.service.videoFeeds.feeds.keys()].find(key => relay.inputId(key) === id);
}

function meshcastPermissions(entry) {
	const { scopes, expiresAt } = entry.meshcast;
	return { expiresAt, monitor: scopes.includes('restreams:read'),
		switchChannels: scopes.includes('restreams:read') && scopes.includes('restreams:switch'),
		endBroadcast: scopes.includes('broadcasts:end') };
}

async function meshcastStatus(relay, id) {
	const entry = relay.saved.find(row => row.id === id);
	if (!entry?.meshcast) return rejected('DESTINATION_NOT_FOUND', 'Choose a saved Connect Meshcast destination.');
	const permissions = meshcastPermissions(entry);
	const args = { id, revision: relay.revision(entry) };
	const [channels, broadcast] = await Promise.all([
		permissions.monitor && relay.cloudChannels(args),
		(permissions.monitor || permissions.endBroadcast) && relay.meshcastBroadcast(args),
	]);
	if (!relay.saved.includes(entry)) return rejected('DESTINATION_CHANGED', 'Refresh Multistream status.');
	return { ok: true, payload: { destinationId: id, permissions,
		...(permissions.monitor && { channels }),
		...(broadcast !== false && { broadcast: broadcast && { phase: broadcast.phase, deadline: broadcast.deadline } }),
	} };
}

async function planMeshcast(relay, value, generation) {
	const { destinationIds, operation, meshcastAction: action, channelId } = value;
	const end = action === 'endBroadcast';
	if (destinationIds?.length !== 1 || value.all || value.inputId || end !== (channelId === undefined) ||
		(operation === 'stop') !== (end || action === 'disable')) {
		return rejected('INVALID_REQUEST', 'Choose one Meshcast destination and the matching operation.');
	}
	const id = destinationIds[0];
	const entry = relay.saved.find(row => row.id === id);
	const permissions = entry?.meshcast && meshcastPermissions(entry);
	if (!(end ? permissions?.endBroadcast : permissions?.switchChannels)) {
		return rejected('PERMISSION_REQUIRED', 'Reconnect with the requested Meshcast permission.');
	}
	const args = { id, revision: relay.revision(entry) };
	const details = { action };
	if (end) {
		const lease = await relay.meshcastBroadcast(args);
		if (!['live', 'holding'].includes(lease?.phase)) return rejected('BROADCAST_UNAVAILABLE', 'No active broadcast to end.');
		args.leaseId = lease.leaseId;
		details.phase = lease.phase;
	} else {
		const result = await relay.cloudChannels(args);
		const output = result.outputs?.find(row => row.id === channelId);
		if (result.readOnly || !output || (action === 'enable' ? output.enabled : !output.enabled) ||
			(action === 'retry' && !['failed', 'stalled', 'retrying'].includes(output.state))) {
			return rejected('CHANNEL_UNAVAILABLE', 'Read the current Meshcast channels and permissions.');
		}
		details.channel = output;
		args.change = { id: channelId, action, generation: output.generation, name: output.name };
	}
	const targets = [{ id, entry, runId: relay.jobs.get(id)?.runId, last: relay.lastRuns.get(id) }];
	return savePlan(relay, { operation, generation, targets, cloud: args },
		[{ destinationId: id, name: entry.name, service: entry.service, meshcast: details }]);
}

async function planRestream(relay, value, generation) {
	const { operation, inputId, destinationIds, all } = value;
	if (value.meshcastAction) return planMeshcast(relay, value, generation);
	if (!inputId || value.channelId !== undefined) return rejected('INVALID_REQUEST', 'Choose an inputId for a local run.');
	if (!!all === !!destinationIds) return rejected('INVALID_REQUEST', 'Choose destinationIds or all: true.');
	const key = findInput(relay, inputId);
	if (!key) return rejected('INPUT_CHANGED', 'Refresh Multistream status and choose an input.');
	const start = operation === 'start';
	const publisher = readyInput(relay, key);
	if (start && !publisher) return rejected('INPUT_NOT_READY', 'Wait for a live input before planning a start.');
	const targets = [], rows = [];
	const ids = all ? relay.saved.map(row => row.id) : destinationIds;
	const urls = new Set();
	for (const id of ids) {
		const entry = relay.saved.find(item => item.id === id);
		const job = relay.jobs.get(id);
		if (all && !start && job?.key !== key) continue;
		let blocked = !entry ? 'DESTINATION_NOT_FOUND' : start && job ? 'DESTINATION_BUSY' :
			!start && (job?.key !== key || job.stopping) ? 'NOT_RUNNING_ON_INPUT' : null;
		if (start && !blocked) {
			try {
				const { feed, quality, urlId } = relay.checkStart(key, id, undefined, true);
				const input = feed.platform === 'whip' ?
					feed.available().find(layer => !entry.sourceHeight || layer.format.height === entry.sourceHeight) : feed;
				if (!input) blocked = 'LAYER_UNAVAILABLE';
				else if (quality.mode === 'passthrough' && input.video && input.video !== 'h264') blocked = 'CODEC_UNSUPPORTED';
				else if (urls.has(urlId)) blocked = 'DESTINATION_BUSY';
				else urls.add(urlId);
			} catch (_) { blocked = 'DESTINATION_UNAVAILABLE'; }
		}
		const row = { destinationId: id, name: entry?.name, service: entry?.service, quality: entry?.quality,
			runId: job?.runId, blocked };
		let meshcast;
		if (start && entry?.meshcast && !blocked) {
			try {
				meshcast = await relay.previewMeshcast({ id, revision: relay.revision(entry) });
				const { server, outputs, errors, ready, remainingGB, reconnectProtection } = meshcast;
				row.meshcast = { server, outputs, errors, ready, remainingGB, reconnectProtection };
				if (!ready) row.blocked = 'MESHCAST_NOT_READY';
			} catch (_) { row.blocked = 'MESHCAST_UNAVAILABLE'; }
		}
		rows.push(row);
		if (!row.blocked) targets.push({ id, entry, runId: job?.runId, last: relay.lastRuns.get(id), meshcast });
	}
	return savePlan(relay, { key, inputId, operation, publisher, targets, generation }, rows);
}

function savePlan(relay, plan, rows) {
	const { targets, operation, inputId } = plan;
	const planId = targets.length ? randomUUID() : null;
	const expiresAt = Date.now() + 60000;
	if (planId) {
		relay.plans ??= new Map();
		for (const [id, plan] of relay.plans) if (plan.expiresAt <= Date.now()) relay.plans.delete(id);
		if (relay.plans.size >= 64) relay.plans.delete(relay.plans.keys().next().value);
		relay.plans.set(planId, { ...plan, expiresAt });
	}
	return { ok: true, payload: { planId, operation, inputId, destinations: rows,
		expiresAt: planId ? new Date(expiresAt).toISOString() : null } };
}

async function applyPlanOnce(relay, action, value, approval) {
	const plan = relay.plans?.get(value.planId);
	const start = action === 'startRestream';
	const stale = () => rejected('STALE_PLAN', 'Refresh status and preview again before confirming.');
	if (!plan || plan.scope !== approval.scope || plan.operation !== (start ? 'start' : 'stop')) return stale();
	relay.plans.delete(value.planId);
	const { key, targets } = plan;
	const valid = () => approval.current() && approval.generation === plan.generation && Date.now() < plan.expiresAt &&
		(plan.cloud || (relay.inputId(key) === plan.inputId && (!start || readyInput(relay, key) === plan.publisher))) &&
		targets.every(t => relay.saved.includes(t.entry) && relay.lastRuns.get(t.id) === t.last &&
			relay.jobs.get(t.id)?.runId === t.runId && !relay.jobs.get(t.id)?.stopping);
	if (!valid()) return stale();
	if (plan.cloud) {
		const { id, change } = plan.cloud;
		if (change) {
			const status = await relay.cloudChannels({ id, revision: plan.cloud.revision });
			const row = status.outputs?.find(item => item.id === change.id);
			if (!valid() || status.readOnly || !row || row.name !== change.name || row.generation !== change.generation ||
				row.enabled === (change.action === 'enable') ||
				(change.action === 'retry' && !['failed', 'stalled', 'retrying'].includes(row.state))) return stale();
		}
		const result = await (change ? relay.cloudChannels(plan.cloud) : relay.meshcastBroadcast(plan.cloud));
		const accepted = !result.unavailable && (!result.retryAt || result.refreshFailed === true);
		return { ok: true, payload: { accepted, destinations: [{ destinationId: id, accepted,
			state: accepted ? 'requested' : 'unavailable', channelId: change?.id, retryAt: result.retryAt }] } };
	}
	if (start && relay.service.videoFeeds.feeds.get(key)?.session && !relay.service.isRunning()) {
		await relay.service.start();
		if (!valid()) return stale();
	}
	const destinations = targets.map(({ id, runId, meshcast }) => {
		try {
			if (start) relay.start(key, id, undefined, meshcast);
			else relay.stop(key, id);
			const job = relay.jobs.get(id);
			return { destinationId: id, runId: job?.runId || runId, accepted: true, state: job?.state || 'stopped' };
		} catch (_) {
			return { destinationId: id, accepted: false, code: start ? 'START_FAILED' : 'STOP_FAILED' };
		}
	});
	return { ok: true, payload: { accepted: destinations.some(d => d.accepted), destinations } };
}

function updateOutput(relay, value) {
	const { destinationId, revision, mode, height, kbps, fps, encoder, sourceHeight } = value;
	const entry = relay.saved.find(item => item.id === destinationId);
	if (!entry || revision !== relay.revision(entry)) return rejected('DESTINATION_CHANGED', 'Read current output settings first.');
	if (relay.jobs.has(destinationId)) return rejected('DESTINATION_BUSY', 'Stop this destination before editing it.');
	const encoding = [height, kbps, fps, encoder];
	if ((sourceHeight !== undefined) === (mode !== undefined) ||
		(mode === 'transcode' ? encoding.includes(undefined) : encoding.some(v => v !== undefined))) {
		return rejected('INVALID_REQUEST', 'Provide a WHIP layer alone, or an output mode and all applicable encoding settings.');
	}
	if (sourceHeight !== undefined) relay.selectLayer(destinationId, sourceHeight);
	else relay.saveDestination({ service: entry.service || '', quality: { mode, height, kbps, fps }, encoder }, destinationId);
	relay.notify();
	return { ok: true, payload: { destinationId, updated: true } };
}

async function executeRestreamCommand(action, value = {}, wc, getRelay, approval) {
	const properties = RESTREAM_COMMANDS[action].schema.properties;
	const invalid = { ok: false, error: { code: 'INVALID_REQUEST', message: 'Check the Multistream command arguments.' } };
	if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid;
	if (RESTREAM_COMMANDS[action].schema.required?.some(key => !Object.hasOwn(value, key))) return invalid;
	for (const [key, item] of Object.entries(value)) {
		if (!Object.hasOwn(properties, key)) return invalid;
		const rule = properties[key];
		if ((rule.enum && !rule.enum.includes(item)) || (rule.const !== undefined && item !== rule.const)) return invalid;
		if (rule.type === 'array' && (!Array.isArray(item) || !item.length || item.length > rule.maxItems ||
			new Set(item).size !== item.length || item.some(id => typeof id !== 'string' || !id.trim() || id.length > identifier.maxLength))) return invalid;
		if (rule.type === 'string' && (typeof item !== 'string' || !item.trim() || item.length > rule.maxLength)) return invalid;
		if (rule.type === 'integer' && (!Number.isInteger(item) || item < rule.minimum || item > rule.maximum)) return invalid;
	}
	try {
		if (RESTREAM_COMMANDS[action].publishing) {
			if (!approval?.current()) return rejected('CONTROL_UNAVAILABLE', 'Publishing control is unavailable.');
			const relay = getRelay();
			if (action === 'planRestream') return await planRestream(relay, value, approval.generation);
			if (action === 'updateRestreamOutput') return updateOutput(relay, value);
			if (action === 'disableRestreamInput') {
				const key = findInput(relay, value.inputId);
				if (!['encoder-input', 'rtmp-input'].includes(key)) return rejected('INPUT_CHANGED', 'Choose a current receiver.');
				if ([...relay.jobs.values()].some(job => job.key === key)) return rejected('DESTINATION_BUSY', 'Stop dependent outputs first.');
				if (key === 'encoder-input') relay.disableEncoder();
				else relay.disableRtmp(true);
				return { ok: true, payload: { disabled: true } };
			}
			return await applyPlanOnce(relay, action, value, approval);
		}
		if (action === 'getMeshcastStatus') return await meshcastStatus(getRelay(), value.destinationId);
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

async function runRestreamPreset(relay, preset, value, approval) {
	const destinationIds = Object.keys(preset.bindings);
	const keys = preset.input === 'rtmp' ? ['rtmp-input'] :
		Array.from(relay.service.videoFeeds.feeds).filter(([, f]) => f.platform === 'youtube' && f.id === preset.input).map(([key]) => key);
	if (keys.length !== 1 || !destinationIds.every(id =>
		bindingId(relay.saved.find(entry => entry.id === id)) === preset.bindings[id])) {
		return rejected('PRESET_UNAVAILABLE', 'Check the approved input and saved outputs on the desktop.');
	}
	const inputId = relay.inputId(keys[0]);
	const { operation, planId } = value;
	if (!planId) {
		const preview = await planRestream(relay, { operation, inputId, destinationIds }, approval.generation);
		if (!preview.ok) return preview;
		const plan = relay.plans?.get(preview.payload.planId);
		if (!plan || plan.targets.length !== destinationIds.length) {
			relay.plans?.delete(preview.payload.planId);
			return rejected('PRESET_UNAVAILABLE', 'All approved destinations must be ready for this operation.');
		}
		plan.scope = preset;
		return { ok: true, payload: { planId: preview.payload.planId, expiresAt: preview.payload.expiresAt,
			operation, destinations: destinationIds.map(id => ({ alias: preset.aliases[id] })) } };
	}
	if (relay.plans?.get(planId)?.inputId !== inputId) return rejected('STALE_PLAN', 'Preview the preset again.');
	const result = await applyPlanOnce(relay, operation === 'start' ? 'startRestream' : 'stopRestream',
		value, { ...approval, scope: preset });
	if (result.ok) result.payload.destinations = result.payload.destinations.map(({ destinationId, accepted, state, code }) =>
		({ alias: preset.aliases[destinationId], accepted, state, code }));
	return result;
}

module.exports = { RESTREAM_COMMANDS, executeRestreamCommand, runRestreamPreset };
