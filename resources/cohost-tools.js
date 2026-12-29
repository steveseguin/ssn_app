'use strict';

const { randomUUID } = require('crypto');
const { DESKTOP_COMMANDS, validDesktopRequest } = require('./desktop-controls');
const { RESTREAM_COMMANDS } = require('./restream-control');

// Only structured tools cross this boundary. Keep API access, plans and approval in the main process.
const actions = ['getLiveControls', 'getSpeechStatus', 'getObsControls', 'switchObsScene', 'controlObsStream',
	'getRestreamStatus', 'startRestream', 'stopRestream', 'controlLiveDisplay'];
const timers = ['starttimer', 'pausetimer', 'resettimer', 'settimer'];
const clean = value => String(value || '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 120);
const fail = message => ({ success: false, message });
const disabled = () => fail('Desktop tools are off or paused. Enable Local Control API in File > Local AI / Automation, restart and allow access for this session.');
const revoked = () => ({ ...fail('Desktop access ended. Stop Co-host and allow access again.'), revoked: true });
const rejected = () => fail('Request cancelled or expired. Do not retry.');

function definitions(router) {
	const tools = [];
	for (const action of actions) {
		if (!Object.hasOwn(router.definitions, action)) continue;
		const command = DESKTOP_COMMANDS[action] || RESTREAM_COMMANDS[action];
		let properties = {};
		let description = command.title;
		if (action === 'getLiveControls') description = 'Read displayed viewer counts, timer, poll and dock queue status. Missing counts are unknown.';
		if (action === 'controlLiveDisplay') {
			properties = { operation: { type: 'string', enum: timers }, seconds: { type: 'integer', minimum: 0, maximum: 86400 } };
			description = 'Control the timer. Supply seconds only for settimer.';
		} else if (action === 'switchObsScene') {
			properties = { sceneName: { type: 'string' } };
			description = 'Request an exact approved scene from ssapp_get_obs_controls.';
		} else if (action === 'controlObsStream') {
			properties = { operation: { type: 'string', enum: ['start', 'stop'] } };
			description = 'Request OBS streaming through Flow Actions. Check OBS for the result.';
		} else if (action === 'startRestream' || action === 'stopRestream') {
			properties = { inputId: { type: 'string' }, destinationId: { type: 'string' } };
			description = (action === 'startRestream' ? 'Start' : 'Stop') + ' one SSN Multistream output. Use exact IDs from ssapp_get_restream_status. Ask if ambiguous.';
		}
		tools.push({ type: 'function', name: command.name, description,
			parameters: { type: 'object', properties, additionalProperties: false,
				required: Object.keys(properties).filter(key => key !== 'seconds') } });
	}
	return tools;
}

function status(action, data, publishing) {
	if (action === 'getLiveControls') {
		const { running, mode, displayMs, durationMs, done } = data.timer || {};
		return { enabled: !!data.enabled, timer: { running, mode, displayMs, durationMs, done },
			displayedViewers: data.displayedViewers, docks: data.dock?.connected, queued: data.dock?.queueLength, pollClosed: data.poll?.closed };
	}
	if (action === 'getSpeechStatus') {
		const { state, received, failedPosts } = data.captions || {};
		return { captions: { state, received, failedPosts }, speechBusy: data.desktopSpeech?.busy };
	}
	if (action === 'getObsControls') return { scenes: data.scenes.map(clean), streamingControl: publishing && data.streaming };
	return {
		inputs: data.inputs.map(({ inputId, platform, ready, destinationIds }) => ({ inputId, platform, ready, destinationIds })),
		destinations: data.destinations.map(({ id, name, service, state, active }) => ({ id, name: clean(name), service, state, active }))
	};
}

function registerCohostTools({ ipcMain, dialog, BrowserWindow, trusted, getRouter }) {
	const sessions = new Map();
	let prompting = false;
	function revoke(wc) {
		const entry = sessions.get(wc);
		if (!entry) return;
		sessions.delete(wc);
		entry.pending?.abort();
		wc.removeListener('did-start-navigation', entry.navigate);
		wc.removeListener('destroyed', entry.stop);
		wc.removeListener('render-process-gone', entry.stop);
	}
	async function approve(wc, entry, message, detail, button, expires = Date.now() + 60000) {
		const parent = BrowserWindow.fromWebContents(wc);
		if (!parent || parent.isDestroyed() || prompting || !entry.current() || !Number.isFinite(expires) || Date.now() >= expires) return false;
		prompting = true;
		const controller = new AbortController();
		entry.pending = controller;
		const timer = setTimeout(() => controller.abort(), expires - Date.now());
		try {
			const result = await dialog.showMessageBox(parent, {
				type: 'question', title: 'AI Co-host', message, detail,
				buttons: ['Cancel', button], defaultId: 0, cancelId: 0, signal: controller.signal
			});
			return result.response === 1 && !controller.signal.aborted && Date.now() < expires && entry.current();
		} catch (_) {
			return false;
		} finally {
			entry.pending = null;
			clearTimeout(timer);
			prompting = false;
		}
	}

	ipcMain.handle('cohost-tools', async (event, request) => {
		if (!trusted(event) || !request) return disabled();
		const wc = event.sender;
		if (request.op === 'off') {
			revoke(wc);
			return { success: true };
		}
		const router = getRouter();
		if (!router) return disabled();
		let entry = sessions.get(wc);
		try {
			if (request.op === 'allow') {
				revoke(wc);
				const session = router.cohostSession();
				if (!session || prompting) return disabled();
				const tools = definitions(router).filter(tool => !request.statusOnly ||
					['ssapp_get_live_controls', 'ssapp_get_speech_status'].includes(tool.name));
				entry = { tools, session, stop: () => revoke(wc),
					navigate: (_, url, inPlace, main) => { if (main && !inPlace) revoke(wc); },
					current: () => sessions.get(wc) === entry && !wc.isDestroyed() && session.current() && getRouter() === router };
				sessions.set(wc, entry);
				wc.on('did-start-navigation', entry.navigate);
				wc.once('destroyed', entry.stop);
				wc.once('render-process-gone', entry.stop);
				if (!await approve(wc, entry, 'Allow desktop tools for this Co-host session?',
					request.statusOnly ? 'Your AI provider can read displayed viewer counts, timer, queue and caption status.' :
					'Your AI provider can read displayed viewer counts, timer, caption and stream status, approved scenes and destination names. Each change needs your approval.', 'Allow')) {
					if (sessions.get(wc) === entry) revoke(wc);
					return rejected();
				}
				entry.allowed = true;
				return { success: true, tools: entry.tools };
			}
			if (request.op === 'cancel' && entry?.allowed && entry.busy && entry.callId === request.id) {
				entry.cancelled = true;
				entry.pending?.abort();
				return rejected();
			}
			if (request.op !== 'call' || !entry?.allowed || !entry.current()) return revoked();
			const tool = entry.tools.find(item => item.name === request.name);
			const args = request.args;
			if (!tool || !args || typeof args !== 'object' || Array.isArray(args) ||
				Object.keys(args).some(key => !Object.hasOwn(tool.parameters.properties, key))) return fail('Unsupported desktop request.');
			const action = actions.find(key => (DESKTOP_COMMANDS[key] || RESTREAM_COMMANDS[key]).name === tool.name);
			const invoke = async (action, value = {}) => {
				const result = await entry.session.invoke({ action, value });
				if (!entry.current() || !result?.ok || entry.cancelled) throw new Error();
				return result.payload;
			};
			if ((DESKTOP_COMMANDS[action] || RESTREAM_COMMANDS[action]).readOnly) {
				const data = await invoke(action, action === 'getRestreamStatus' ? { logLimit: 0 } : {});
				return { success: true, status: status(action, data, !!router.definitions.controlObsStream) };
			}
			if (prompting || entry.busy) return fail('Another approval is pending.');
			entry.busy = true;
			entry.callId = request.id;
			entry.cancelled = false;
			try {
				if (action === 'startRestream' || action === 'stopRestream') {
					const operation = action === 'startRestream' ? 'start' : 'stop';
					const { inputId, destinationId } = args;
					if (![inputId, destinationId].every(id => typeof id === 'string' && id && id.length <= 200)) return rejected();
					const plan = await invoke('planRestream', { operation, inputId, destinationIds: [destinationId] });
					const row = plan.destinations[0];
					if (entry.cancelled || !plan.planId || plan.destinations.length !== 1 || row?.blocked || row?.meshcast || row?.destinationId !== destinationId ||
						plan.inputId !== inputId || plan.operation !== operation || !router.publishingApproval()) return fail('Check the selected input and destination in Multistream.');
					const label = operation === 'start' ? 'Start' : 'Stop';
					if (!await approve(wc, entry, label + ' streaming to ' + clean(row.name || row.service) + '?',
						'SSN Multistream\nInput: ' + clean(plan.inputId) + '\nDestination: ' + clean(row.destinationId), label, Date.parse(plan.expiresAt))) return rejected();
					const applied = await invoke(action, { planId: plan.planId, idempotencyKey: randomUUID(), confirm: true });
					return { success: applied.destinations[0]?.accepted === true, message: 'Check Multistream status before another request.' };
				}
				const value = { ...args, confirm: true };
				if (!validDesktopRequest(action, value)) return rejected();
				let prompt;
				if (action === 'controlLiveDisplay') {
					if (!timers.includes(value.operation)) return rejected();
					prompt = { starttimer: 'Start the timer?', pausetimer: 'Pause the timer?', resettimer: 'Reset the timer?',
						settimer: 'Set the timer to ' + value.seconds + ' seconds?' }[value.operation];
				} else {
					const obs = await invoke('getObsControls');
					if (action === 'switchObsScene' && obs.scenes.includes(value.sceneName) && clean(value.sceneName) === value.sceneName) {
						prompt = 'Switch OBS to "' + value.sceneName + '"?';
					} else if (action === 'controlObsStream' && obs.streaming && router.publishingApproval()) {
						prompt = value.operation === 'start' ? 'Start streaming in OBS?' : 'Stop streaming in OBS?';
					} else return fail('Check local OBS permissions and approved scenes in SSN.');
				}
				if (!await approve(wc, entry, prompt, 'Requested by AI Co-host.', 'Approve')) return rejected();
				await invoke(action, value);
				return { success: true, message: action === 'controlLiveDisplay' ? 'Timer request accepted.' : 'Request delivered to Flow Actions. Verify in OBS.' };
			} finally {
				entry.busy = false;
				entry.cancelled = false;
				entry.callId = null;
			}
		} catch (_) {
			if (request.op === 'call' && !entry?.current()) return revoked();
			if (request.op === 'allow' && sessions.get(wc) === entry) revoke(wc);
			return fail('Desktop request unavailable or unconfirmed. Check status before trying again.');
		}
	});
}

module.exports = { registerCohostTools };
