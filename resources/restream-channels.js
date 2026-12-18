'use strict';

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

async function channels(service, options, publishingUrl, change, current) {
	const { account, stream, token } = channelAccess(service, options);
	const mesh = service === 'Meshcast';
	const base = mesh ? 'https://app.meshcast.io/api/v1/streams/' + stream :
		'https://api.cloudflare.com/client/v4/accounts/' + account + '/stream/live_inputs/' + stream;
	const path = mesh ? '/restreams' : '/outputs';
	let readOnly = false;
	async function request(route, body) {
		if (!current()) throw Error('This destination changed. Open Channels again.');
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
			throw Error('Could not reach ' + service + '. Check your connection and refresh.');
		}
		if (!response.ok) {
			response.body?.cancel().catch(() => {});
			if (response.status === 401 || response.status === 403) throw Error('Check the ' + service + ' token and its permissions.');
			if (response.status === 409) throw Error('The channel changed. Refresh before trying again.');
			if (body && response.status >= 500) throw Error(unconfirmed);
			throw Error(service + ' returned HTTP ' + response.status + '. Check the stream and refresh.');
		}
		const data = await response.json().catch(() => null);
		if (!data || (!mesh && !data.success)) throw Error(body ? unconfirmed : 'Unexpected response from ' + service + '.');
		// Older Meshcast servers enforce permissions on writes but omit this header.
		if (mesh && route === path) readOnly = response.headers.get('X-Meshcast-Restream-Control') === 'false';
		return mesh ? data : data.result;
	}

	// Match the actual publishing key before showing or changing another
	// service's channels. A stream label alone is not a stable identity.
	const input = await request(mesh ? '/credentials' : '');
	const url = new URL(publishingUrl);
	const key = mesh ? input?.publish_key : input?.rtmps?.streamKey;
	const personal = mesh && url.searchParams.get('user') === 'meshcast';
	const match = personal ? url.searchParams.get('pass') : url.pathname.split('/').pop();
	if (!key || key !== match || (personal && url.pathname.split('/').pop() !== stream)) {
		throw Error('The stream ID and saved stream key do not match. Check both in ' + service + '.');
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
		const data = await request(path);
		const outputs = mesh ? data.destinations : data;
		if (!Array.isArray(outputs)) throw Error('Could not read the channel list.');
		return { outputs: publicChannels(outputs, mesh), readOnly };
	} catch (error) {
		if (!change) throw error;
		return { refreshFailed: true };
	}
}

function publicChannels(outputs, mesh) {
	return outputs.map(item => {
		if (mesh) {
			const state = item.status?.fresh ? item.status.state : '';
			return { id: item.id, name: item.name, enabled: item.enabled, state, generation: item.retry_generation + 1 };
		}
		// The output response also contains private URLs and stream keys.
		let host;
		try { host = new URL(item.url).hostname; } catch (_) {}
		return { id: item.uid, name: (host || 'Output') + ' (' + String(item.uid).slice(0, 6) + ')', enabled: item.enabled };
	});
}

module.exports = { channelAccess, channels };
