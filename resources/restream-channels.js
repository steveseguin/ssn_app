'use strict';

const { createHash } = require('crypto');

const meshCooldowns = new Map();
let legacyUntil = 0;

// A 404 can also mean this token cannot see the requested stream. Only
// select the older endpoint if Meshcast's public schema omits the new one.
async function olderMeshcast() {
	try {
		const response = await fetch('https://app.meshcast.io/openapi.json', {
			redirect: 'error', signal: AbortSignal.timeout(10000),
		});
		if (!response.ok) return false;
		const { paths } = await response.json();
		const path = '/api/v1/streams/{stream_id}/restreams';
		if (paths?.[path]?.get && !paths[path + '/status']?.get) {
			legacyUntil = Date.now() + 300000;
			return true;
		}
	} catch (_) {}
	return false;
}

// The API host is fixed by the destination type. Never forward account
// credentials to a user-supplied ingest address or follow a redirect.
function channelAccess(service, options) {
	const account = String(options?.account || '').trim();
	const stream = String(options?.stream || '').trim();
	const token = String(options?.token || '').trim();
	if (service === 'Meshcast') {
		if (!/^[\w-]{1,128}$/.test(stream) || /^(pk_|mcapi_)/.test(stream) || !/^mcapi_[\w-]{1,200}$/.test(token)) {
			throw Error('Enter the Meshcast stream ID and an account API token.');
		}
	} else if (service === 'Cloudflare Stream') {
		if (!/^[a-f0-9]{32}$/i.test(account) || !/^[a-f0-9]{32}$/i.test(stream) ||
			!/^\S{1,512}$/.test(token) || token.startsWith('mcapi_')) {
			throw Error('Enter the Cloudflare account ID, live input UID and API token.');
		}
	} else throw Error('Choose Meshcast or Cloudflare Stream.');
	return { account, stream, token };
}

function channels(service, options, publishingUrl, change, current) {
	return readChannels(service, options, { publishingUrl, change, current });
}

// An independent monitor has no publisher, identity check or write path.
function monitorMeshcast(options, connected = false) {
	return readChannels('Meshcast', options, null, connected);
}

function connectedChannels(access, change, current) {
	if (!access.scopes.includes('restreams:read') || (change && !access.scopes.includes('restreams:switch'))) {
		throw Error('Connect again to allow channel access.');
	}
	return readChannels('Meshcast', access, { change, current }, true);
}

async function readChannels(service, options, publisher, connected = false) {
	const access = channelAccess(service, options);
	const tokenId = service === 'Meshcast' && createHash('sha256').update(access.token).digest('hex');
	if (tokenId && meshCooldowns.get(tokenId) > Date.now()) return { retryAt: meshCooldowns.get(tokenId) };
	try {
		return await loadChannels(service, access, publisher, connected);
	} catch (error) {
		if (error.temporary) return { unavailable: true };
		if (!error.retryAt) throw error;
		meshCooldowns.set(tokenId, error.retryAt);
		setTimeout(() => {
			if (meshCooldowns.get(tokenId) === error.retryAt) meshCooldowns.delete(tokenId);
		}, error.retryAt - Date.now()).unref();
		return { retryAt: error.retryAt, refreshFailed: error.refreshFailed };
	}
}

async function loadChannels(service, { account, stream, token }, publisher, connected) {
	const mesh = service === 'Meshcast';
	const change = publisher?.change;
	const base = mesh ? 'https://app.meshcast.io/api/v1/streams/' + stream :
		'https://api.cloudflare.com/client/v4/accounts/' + account + '/stream/live_inputs/' + stream;
	const path = mesh ? '/restreams' : '/outputs';
	let readOnly = false;
	let requestedAt;
	async function request(route, body) {
		if (publisher && !publisher.current()) throw Error('This destination changed. Open Channels again.');
		requestedAt = Date.now();
		const unconfirmed = 'No confirmation from ' + service + '. Check the channel before trying again.';
		let response;
		try {
			response = await fetch(base + route, {
				method: body ? 'PUT' : 'GET', redirect: 'error', signal: AbortSignal.timeout(10000),
				headers: { Authorization: 'Bearer ' + token, ...(body && { 'Content-Type': 'application/json' }) },
				body: body && JSON.stringify(body),
			});
		} catch (_) {
			if (body) throw Error(unconfirmed);
			const error = Error('Could not reach ' + service + '. Check your connection and refresh.');
			error.temporary = mesh;
			throw error;
		}
		if (!response.ok) {
			response.body?.cancel().catch(() => {});
			if (mesh && response.status === 429) {
				const value = response.headers.get('Retry-After') || '60';
				const until = /^\d+$/.test(value) ? Date.now() + Number(value) * 1000 : Date.parse(value);
				const error = Error('Meshcast request limit reached.');
				error.retryAt = Math.max(Date.now() + 10000, until || Date.now() + 60000);
				throw error;
			}
			if (mesh && response.status === 404) {
				if (route === path + '/status' && await olderMeshcast()) return request(path);
				throw Error('Check the Meshcast stream ID and the stream permissions for this token.');
			}
			if (response.status === 401 || response.status === 403) throw Error('Check the ' + service + ' token and its permissions.');
			if (response.status === 409) throw Error('The channel changed. Refresh before trying again.');
			if (body && response.status >= 500) throw Error(unconfirmed);
			const error = Error(service + ' returned HTTP ' + response.status + '. Check the stream and refresh.');
			error.temporary = mesh && response.status >= 500;
			throw error;
		}
		const data = await response.json().catch(() => null);
		if (!data || (!mesh && !data.success)) throw Error(body ? unconfirmed : 'Unexpected response from ' + service + '.');
		// Older Meshcast servers enforce permissions on writes but omit this header.
		if (mesh && !body) {
			const permission = response.headers.get('X-Meshcast-Restream-Control');
			readOnly = connected ? permission !== 'true' : permission === 'false';
		}
		return mesh ? data : data.result;
	}

	// Match the actual publishing key before showing or changing another
	// service's channels. A stream label alone is not a stable identity.
	if (publisher && !connected) {
		const input = await request(mesh ? '/credentials' : '');
		const url = new URL(publisher.publishingUrl);
		const key = mesh ? input?.publish_key : input?.rtmps?.streamKey;
		const personal = mesh && url.searchParams.get('user') === 'meshcast';
		const match = personal ? url.searchParams.get('pass') : url.pathname.split('/').pop();
		if (!key || key !== match || (personal && url.pathname.split('/').pop() !== stream)) {
			throw Error('The stream ID and saved stream key do not match. Check both in ' + service + '.');
		}
	}
	if (change) {
		const { id, action, generation } = change;
		if (mesh ? !Number.isSafeInteger(id) || id <= 0 : !/^[a-f0-9]{32}$/i.test(id)) throw Error('Choose a channel.');
		if (action === 'retry' && mesh && Number.isSafeInteger(generation) && generation > 0) {
			await request(path + '/' + id + '/retry', { retry_generation: generation });
		} else if (action === 'enable' || action === 'disable') {
			await request(path + '/' + id + (mesh ? '/enabled' : ''), { enabled: action === 'enable' });
		} else throw Error('Choose a channel action.');
	}
	// A confirmed change stands even if the follow-up read fails. Refresh
	// only the list so an operator never has to repeat a publishing action.
	try {
		const data = await request(connected ? path + '/diagnostics' : mesh && Date.now() >= legacyUntil ? path + '/status' : path);
		const outputs = mesh ? data.destinations : data;
		if (!Array.isArray(outputs)) throw Error('Could not read the channel list.');
		const channels = publicChannels(outputs, mesh, requestedAt);
		return publisher ? { outputs: channels, readOnly } : { outputs: channels, readOnly: true, stream };
	} catch (error) {
		if (error.retryAt) {
			error.refreshFailed = !!change;
			throw error;
		}
		if (!change) throw error;
		return { refreshFailed: true };
	}
}

function meshStatus(item, requestedAt) {
	const { status, enabled } = item;
	const unknown = { state: 'Status unavailable' };
	if (!status?.fresh) return unknown;
	// Older API reports can identify a failed output but cannot confirm stops.
	if (!Object.hasOwn(status, 'applied')) {
		if (enabled && ['failed', 'stalled', 'retrying'].includes(status.state)) {
			return { state: status.state, expiresAt: requestedAt + 10000 };
		}
		return { state: enabled ? 'Enabled (unconfirmed)' : 'Stop unconfirmed' };
	}
	const expiresAt = requestedAt + status.expires_in_seconds * 1000;
	if (!(expiresAt > Date.now()) || !['healthy', 'stopped'].includes(status.lookup)) return unknown;
	if (!enabled) {
		const active = ['forwarding', 'connecting', 'retrying', 'stalled'].includes(status.reported_state);
		return { state: status.applied ? 'Off' : active ? 'Stopping' : 'Stop unconfirmed', expiresAt };
	}
	if (status.lookup === 'stopped') return { state: 'Waiting for source', expiresAt };
	if (!status.applied) return { state: 'Pending', expiresAt };
	if (!['forwarding', 'connecting', 'retrying', 'stalled', 'failed', 'stopped', 'pending'].includes(status.state)) return unknown;
	const result = { state: status.state, expiresAt };
	if (status.state === 'forwarding') {
		for (const [field, name] of [['output_bps', 'outputBps'], ['connected_seconds', 'connectedSeconds'], ['dropped_frames', 'droppedFrames']]) {
			if (Number.isFinite(status[field]) && status[field] >= 0) result[name] = status[field];
		}
	} else if (['retrying', 'failed', 'stalled'].includes(status.state)) {
		if (Number.isInteger(status.attempts)) result.attempts = status.attempts;
		if (Number.isInteger(status.max_attempts)) result.maxAttempts = status.max_attempts;
	}
	return result;
}

function publicChannels(outputs, mesh, requestedAt) {
	return outputs.map(item => {
		if (mesh) {
			return { id: item.id, name: item.name, enabled: item.enabled, ...meshStatus(item, requestedAt), generation: item.retry_generation + 1 };
		}
		// The output response also contains private URLs and stream keys.
		let host;
		try { host = new URL(item.url).hostname; } catch (_) {}
		return { id: item.uid, name: (host || 'Output') + ' (' + String(item.uid).slice(0, 6) + ')', enabled: item.enabled };
	});
}

module.exports = { channelAccess, channels, monitorMeshcast, connectedChannels };
