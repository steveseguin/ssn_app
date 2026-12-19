'use strict';

const http = require('node:http');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const { shell } = require('electron');

const ORIGIN = 'https://app.meshcast.io';
const CALLBACK = '/meshcast/callback';
const sessions = new WeakMap();

// Only the browser receives the consent URL. Exchange the one-time code in
// the main process and give the view a handle, never the account token.
async function authorize(owner, mode, signal) {
	const scopes = mode === 'monitor' ? ['restreams:read'] :
		['restreams:read', 'streams:publish', 'restreams:switch', 'broadcasts:end'];
	const state = randomBytes(32).toString('base64url');
	const verifier = randomBytes(32).toString('base64url');
	const challenge = createHash('sha256').update(verifier).digest('base64url');
	const server = http.createServer({ requestTimeout: 5000, headersTimeout: 5000 });
	let redirect, code;
	try {
		code = await new Promise((resolve, reject) => {
			server.once('error', () => reject(Error('Could not open the Meshcast sign-in window.')));
			signal.addEventListener('abort', () => reject(Error('Meshcast sign-in cancelled or timed out.')), { once: true });
			server.listen(0, '127.0.0.1', () => {
				if (signal.aborted) return server.close();
				const host = '127.0.0.1:' + server.address().port;
				redirect = 'http://' + host + CALLBACK;
				server.on('request', (req, res) => {
					res.setHeader('Cache-Control', 'no-store');
					res.setHeader('Content-Type', 'text/plain; charset=utf-8');
					res.setHeader('Connection', 'close');
					if (req.method !== 'GET' || req.headers.host !== host || !req.url.startsWith(CALLBACK + '?')) {
						return res.writeHead(404).end();
					}
					const params = new URLSearchParams(req.url.slice(CALLBACK.length + 1));
					if (params.get('state') !== state) return res.writeHead(400).end('Restart sign-in in Social Stream Ninja.');
					res.end('Return to Social Stream Ninja. You can close this tab.');
					if (params.has('error') || !/^[\w-]{43}$/.test(params.get('code') || '')) {
						reject(Error('Meshcast sign-in cancelled.'));
					} else resolve(params.get('code'));
				});
				const query = new URLSearchParams({ client_id: 'ssn', redirect_uri: redirect, response_type: 'code',
					state, scope: scopes.join(' '), code_challenge_method: 'S256', code_challenge: challenge });
				shell.openExternal(ORIGIN + '/connect/authorize?' + query)
					.catch(() => reject(Error('Open your default browser and try connecting again.')));
			});
		});
	} finally {
		server.close();
		server.closeIdleConnections();
	}
	let grant;
	try {
		const response = await fetch(ORIGIN + '/connect/token', {
			method: 'POST', redirect: 'error', signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
			body: new URLSearchParams({ grant_type: 'authorization_code', client_id: 'ssn',
				redirect_uri: redirect, code, code_verifier: verifier }),
		});
		if (response.ok) grant = await response.json();
		else await response.body?.cancel();
	} catch (_) {}
	if (!grant?.access_token || !(grant.expires_in > 0) || owner.isDestroyed() || signal.aborted) {
		throw Error('Meshcast could not finish sign-in. Connect again.');
	}
	const access = require('./restream-channels').channelAccess('Meshcast', { token: grant.access_token, stream: grant.stream_id });
	const granted = scopes.filter(scope => String(grant.scope).split(' ').includes(scope));
	if (!granted.includes(mode === 'monitor' ? 'restreams:read' : 'streams:publish')) {
		throw Error(mode === 'monitor' ? 'Allow monitoring in Meshcast.' : 'Allow publishing in Meshcast to add this destination.');
	}
	return { ...access, label: String(grant.label || access.stream).slice(0, 100), scopes: granted,
		expiresAt: Date.now() + grant.expires_in * 1000 };
}

async function connect(owner, action, id) {
	let session = sessions.get(owner);
	if (!session) {
		session = {};
		sessions.set(owner, session);
		owner.once('destroyed', () => session.login?.abort());
	}
	if (action === 'cancel') return session.login?.abort();
	if (action === 'disconnect') {
		for (const mode of ['monitor', 'publish']) if (session[mode]?.id === id) delete session[mode];
		return;
	}
	if (!['monitor', 'publish'].includes(action)) throw Error('Choose a Meshcast connection.');
	if (session.login) throw Error('Finish the open Meshcast sign-in first.');
	const login = session.login = new AbortController();
	try {
		const access = await authorize(owner, action, AbortSignal.any([login.signal, AbortSignal.timeout(300000)]));
		const handle = randomUUID();
		session[action] = { id: handle, access };
		return { connection: handle, stream: access.stream, label: access.label, scopes: access.scopes, expiresAt: access.expiresAt };
	} finally {
		delete session.login;
	}
}

function accessFor(owner, mode, id) {
	const entry = sessions.get(owner)?.[mode];
	if (!entry || entry.id !== id || Date.now() >= entry.access.expiresAt) throw Error('Connect to Meshcast again.');
	return entry.access;
}

async function request(access, path, body, signal) {
	const timeout = AbortSignal.timeout(12000);
	let response;
	try {
		response = await fetch(ORIGIN + '/api/v1/streams/' + access.stream + '/' + path, {
			method: body ? 'POST' : 'GET', redirect: 'error',
			signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
			headers: { Authorization: 'Bearer ' + access.token, ...(body && { 'Content-Type': 'application/json' }) },
			body: body && JSON.stringify(body),
		});
		if (response.ok) return await response.json();
		await response.body?.cancel();
	} catch (_) {
		throw Error('No confirmation from Meshcast. Check your connection and the stream in Meshcast.');
	}
	if ([401, 403, 404].includes(response.status)) throw Error('Edit this destination and connect to Meshcast again.');
	if (response.status === 409) throw Error('The Meshcast broadcast changed. Review it again.');
	if (response.status === 429) throw Error('Meshcast request limit reached. Try again later.');
	throw Error('Meshcast is unavailable. Check your stream in Meshcast.');
}

async function preview(access, signal) {
	const data = await request(access, 'preflight?mode=broadcast&codec=h264', null, signal);
	if (data.stream_id !== access.stream || data.mode !== 'broadcast' || !data.revision ||
		!Array.isArray(data.enabled_destinations) || !Array.isArray(data.blocked_destinations)) {
		throw Error('Meshcast could not verify the stream.');
	}
	const outputs = data.enabled_destinations.map(({ id, name, protocol, retry_generation }) => ({
		id, name, protocol, generation: retry_generation, blocked: data.blocked_destinations.find(row => row.id === id)?.reason || null,
	}));
	return {
		stream: access.stream, revision: data.revision, serverId: data.server_id,
		server: data.servers?.find(row => row.id === data.server_id)?.name || data.server_id,
		ready: data.ready === true && !!data.server_id && !data.blocked_destinations.length,
		errors: data.errors || [], outputs, remainingGB: data.remaining_gb, streamsAvailable: data.streams_available,
		reconnectProtection: data.reconnect_protection === true,
	};
}

async function broadcast(access, signal) {
	const { broadcast } = await request(access, 'broadcast', null, signal);
	if (broadcast === null) return null;
	if (!broadcast?.lease_id || !['live', 'holding', 'stopping', 'ended'].includes(broadcast.phase)) {
		throw Error('Check broadcast status in Meshcast.');
	}
	return { leaseId: broadcast.lease_id, phase: broadcast.phase, deadline: broadcast.deadline };
}

async function endBroadcast(access, leaseId) {
	if (!access.scopes.includes('broadcasts:end') || !leaseId) throw Error('Check broadcast permissions in Meshcast.');
	const result = await request(access, 'broadcast/stop', { lease_id: leaseId });
	if (!result?.stopping) throw Error('Check broadcast status in Meshcast.');
}

// Ask for a one-use URL only when the encoder has a video header. Meshcast
// revalidates the approved revision, server and codec when issuing each URL.
async function ticket(access, plan, signal) {
	let revision = plan.revision;
	if (plan.leaseId) {
		const lease = await broadcast(access, signal);
		if (lease?.leaseId !== plan.leaseId || lease.phase !== 'holding') throw Error('Review the Meshcast broadcast again.');
		const latest = await preview(access, signal);
		if (!latest.ready || latest.serverId !== plan.serverId || !latest.reconnectProtection ||
			JSON.stringify(latest.outputs) !== JSON.stringify(plan.outputs)) throw Error('Review the Meshcast channels again.');
		revision = latest.revision;
	}
	const result = await request(access, 'whip', { revision, server_id: plan.serverId, codec: 'h264' }, signal);
	const prefix = ORIGIN + '/api/gateway/whip/wt_';
	if (result?.stream_id !== access.stream || result.server_id !== plan.serverId ||
		!result.whip_url?.startsWith(prefix) || !/^[\w-]{43}$/.test(result.whip_url.slice(prefix.length))) {
		throw Error('Meshcast did not return a valid publishing address.');
	}
	return result.whip_url;
}

module.exports = { connect, accessFor, preview, ticket, broadcast, endBroadcast };
