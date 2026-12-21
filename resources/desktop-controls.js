'use strict';

const identifier = { type: 'string', minLength: 1, maxLength: 200 };
const choice = (...values) => ({ type: 'string', enum: values });
const confirm = { type: 'boolean', const: true };
const display = [
	'starttimer', 'pausetimer', 'resettimer', 'settimer', 'loadpoll', 'closepoll',
	'breaksShow', 'breaksHide', 'breaksNextSpot', 'breaksPreviousSpot', 'breaksClearHighlight',
	'creditsPreview', 'creditsStart', 'commerceHide', 'commerceResume', 'commerceNext',
	'stopViewerMedia', 'skipViewerMedia', 'clearOverlay', 'nextInQueue', 'nextPinned',
];

function command(name, title, description, properties = {}, required = Object.keys(properties)) {
	return { name: 'ssapp_' + name, title, description, readOnly: !properties.confirm,
		schema: { type: 'object', additionalProperties: false, properties, required } };
}

const DESKTOP_COMMANDS = {
	getChromeChat: command('get_chrome_chat', 'Chrome chat receiver', 'Read receiver state and approved forwarding tab IDs and hosts.'),
	stopChromeChatTab: command('stop_chrome_chat_tab', 'Stop one Chrome chat tab',
		'Stop forwarding from one approved tab. Check the ID and host first. Leaves the extension and other tabs alone.',
		{ tabId: { type: 'integer', maximum: -1 }, host: { ...identifier, maxLength: 253 }, confirm }),
	getDesktopMusic: command('get_desktop_music', 'Desktop Music status',
		'Read playback, level and playlist IDs. Open Music in SSApp first. Separate from Spotify.'),
	controlDesktopMusic: command('control_desktop_music', 'Control desktop Music',
		'Play a playlistId or resume, pause, skip, mute with muted, or set volume from 0 to 100. Check playback after play or skip.',
		{ operation: choice('play', 'pause', 'skip', 'mute', 'volume'), playlistId: identifier,
			muted: { type: 'boolean' }, volume: { type: 'integer', minimum: 0, maximum: 100 }, confirm }, ['operation', 'confirm']),
	getSpeechStatus: command('get_speech_status', 'Captions and speech status',
		'Read caption routing counts, failed posts and local speech engine readiness without recording or speaking.'),
	getLiveControls: command('get_live_controls', 'Live show controls',
		'Check the loaded Social Stream Ninja host, available display actions, timer, poll IDs, Dock, Viewer Triggers, giveaway and product status.'),
	controlLiveDisplay: command('control_live_display', 'Control a live display',
		'Use an available operation from get_live_controls. Supply seconds only for settimer or pollId only for loadpoll. Check owner status before repeating.',
		{ operation: choice(...display), seconds: { type: 'integer', minimum: 0, maximum: 86400 }, pollId: identifier, confirm },
		['operation', 'confirm']),
	triggerWorkflow: command('trigger_workflow', 'Run one saved workflow',
		'Use an eligible enabled trigger, flowId and revision from get_workflow_triggers. Optional data holds up to 16 short scalar fields. Acceptance does not confirm external effects. Never retry blindly.',
		{ flowId: identifier, trigger: { ...identifier, maxLength: 100 }, revision: identifier,
			data: { type: 'object', maxProperties: 16, additionalProperties: { type: ['string', 'number', 'boolean'], maxLength: 500 } }, confirm },
		['flowId', 'trigger', 'revision', 'confirm']),
	getOverlayPresets: command('get_overlay_presets', 'Preview overlay presets',
		'List installed chat or alert preset IDs, labels, current choice and revision. No links or settings are changed.',
		{ target: choice('chat', 'follow', 'like', 'sub', 'dono', 'bits') }),
	applyOverlayPreset: command('apply_overlay_preset', 'Select an overlay preset',
		'Select one built-in preset using target, presetId and revision from get_overlay_presets. Save the previous ID to restore later.',
		{ target: choice('chat', 'follow', 'like', 'sub', 'dono', 'bits'), presetId: identifier, revision: identifier, confirm }),
};

function validDesktopRequest(action, value) {
	const { properties, required } = DESKTOP_COMMANDS[action].schema;
	if (!value || typeof value !== 'object' || Array.isArray(value) || required.some(k => !Object.hasOwn(value, k))) return false;
	for (const [k, v] of Object.entries(value)) {
		if (!Object.hasOwn(properties, k)) return false;
		const p = properties[k];
		if (p.type === 'integer' ? !Number.isSafeInteger(v) || v < p.minimum || v > p.maximum : typeof v !== p.type) return false;
		if (p.enum && !p.enum.includes(v) || p.const !== undefined && v !== p.const) return false;
		if (p.type === 'string' && (!v.trim() || v.length > p.maxLength)) return false;
		if (k === 'data' && (!v || Array.isArray(v) || Object.keys(v).length > 16 || Object.entries(v).some(([key, item]) =>
			!/^\w{1,64}$/.test(key) || ['constructor', 'prototype', '__proto__'].includes(key) ||
			!(typeof item === 'boolean' || Number.isFinite(item) || typeof item === 'string' && item.length <= 500)))) return false;
	}
	const op = value.operation;
	if ((op === 'settimer') !== ('seconds' in value) || (op === 'loadpoll') !== ('pollId' in value)) return false;
	if ((op === 'volume') !== ('volume' in value) || (op === 'mute') !== ('muted' in value)) return false;
	return op === 'play' || !('playlistId' in value);
}

module.exports = { DESKTOP_COMMANDS, validDesktopRequest };
