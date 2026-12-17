'use strict';

const { createHash, createHmac, randomUUID, timingSafeEqual } = require('crypto');
const dns = require('dns');
const fs = require('fs');
const http = require('http');
const https = require('https');
const net = require('net');
const path = require('path');

// Public subscribers use HTTPS over public IPv4. Local receivers must be explicit literals.
const reserved = new net.BlockList();
for (const cidr of ['0.0.0.0/8', '10.0.0.0/8', '100.64.0.0/10', '127.0.0.0/8', '169.254.0.0/16',
	'172.16.0.0/12', '192.0.0.0/24', '192.0.2.0/24', '192.88.99.0/24', '192.168.0.0/16',
	'198.18.0.0/15', '198.51.100.0/24', '203.0.113.0/24', '224.0.0.0/3']) {
	const [address, bits] = cidr.split('/');
	reserved.addSubnet(address, Number(bits));
}

function publicLookup(host, options, callback) {
	dns.lookup(host, { family: 4, all: true }, (error, addresses) => {
		if (error || !addresses.length || addresses.some(item => reserved.check(item.address))) {
			return callback(new Error('Public IPv4 required'));
		}
		if (options.all) callback(null, addresses);
		else callback(null, addresses[0].address, 4);
	});
}

function signingKey(secret) {
	if (typeof secret !== 'string' || !/^whsec_[A-Za-z0-9+/]{43}=$/.test(secret)) throw Error('Invalid signing key');
	return Buffer.from(secret.slice(6), 'base64');
}

function send(hook, item) {
	const at = Math.floor(Date.now() / 1000);
	const signatures = hook.keys.map(key => 'v1,' + createHmac('sha256', key)
		.update(item.id + '.' + at + '.' + item.body).digest('base64'));
	return new Promise(resolve => {
		const transport = hook.local ? http : https;
		const req = transport.request(hook.url, {
			method: 'POST', agent: false, family: 4, lookup: publicLookup,
			headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(item.body),
				'webhook-id': item.id, 'webhook-timestamp': at, 'webhook-signature': signatures.join(' ') },
		}, res => {
			const retry = res.headers['retry-after'];
			const retryMs = /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
			resolve({ status: res.statusCode, retryMs: retryMs > 0 ? retryMs : 0 });
			res.destroy();
		});
		const timer = setTimeout(() => req.destroy(new Error('Timeout')), 5000);
		req.once('close', () => clearTimeout(timer));
		req.once('error', () => resolve({ status: 0, retryMs: 0 }));
		req.end(item.body);
	});
}

class Subscription {
	constructor(config, directory, controlPort) {
		const { id, url, destinations, events, secret, previousSecret } = config;
		this.id = id;
		this.url = new URL(url);
		this.local = config.local === true;
		const { hostname, protocol, port, username, password, hash } = this.url;
		if (!/^[a-zA-Z0-9_-]{1,48}$/.test(id) || typeof id !== 'string' || username || password || hash ||
			(this.local ? hostname !== '127.0.0.1' || protocol !== 'http:' || !port || +port === controlPort :
				protocol !== 'https:' || hostname.includes(':') || (net.isIPv4(hostname) && reserved.check(hostname)))) {
			throw Error('Invalid webhook');
		}
		this.keys = [signingKey(secret)];
		if (previousSecret) this.keys.push(signingKey(previousSecret));
		for (const list of [destinations, events]) {
			if (!Array.isArray(list) || !list.length || list.some(v => typeof v !== 'string' || !v)) throw Error('Choose filters');
		}
		this.destinations = destinations;
		this.events = events;
		const key = createHash('sha256').update(JSON.stringify([id, url, destinations, events])).digest('hex');
		this.file = path.join(directory, 'multistream-' + key + '.json');
		this.state = { queue: [], dropped: 0 };
		if (fs.existsSync(this.file)) this.state = JSON.parse(fs.readFileSync(this.file, 'utf8'));
		this.disabled = config.enabled === false;
		if (this.disabled) this.state.queue = [];
	}

	status() {
		const { queue, dropped, successAt, failure, last, failed } = this.state;
		return { id: this.id, enabled: !this.disabled, pending: queue.length, dropped, successAt, failure,
			lastEventId: last?.id, failedEventId: failed?.id, attempts: queue[0]?.attempts ?? last?.attempts ?? 0 };
	}

	enqueue(type, data) {
		if (this.disabled || !this.events.includes(type) || !this.destinations.includes(data.destinationId)) return;
		this.add(data.eventId, JSON.stringify({ schemaVersion: 1, eventId: data.eventId, type,
			occurredAt: new Date().toISOString(), data }), ['restream.failed', 'restream.stopped'].includes(type));
	}

	add(id, body, summary) {
		if (this.disabled || this.state.queue.length >= 128 || Buffer.byteLength(body) > 16384) {
			this.state.dropped++;
			return false;
		}
		const now = Date.now();
		this.state.queue.push({ id, body, attempts: 0, next: now, expires: now + (summary ? 86400000 : 300000) });
		this.schedule();
		return true;
	}

	manage(action, eventId) {
		if (this.disabled) return false;
		if (action === 'test') {
			const id = randomUUID();
			return this.add(id, JSON.stringify({ schemaVersion: 1, eventId: id, type: 'restream.test', data: {} }));
		}
		if (action !== 'retry' || !eventId || this.state.queue.some(item => item.id === eventId)) return false;
		const item = [this.state.failed, this.state.last].find(entry => entry?.id === eventId);
		return item && this.add(item.id, item.body, true);
	}

	// Serialize writes per endpoint. Never wait for disk or a receiver on the publisher path.
	schedule(delay = 0) {
		clearTimeout(this.timer);
		if (this.saving) { this.dirty = true; return; }
		this.timer = setTimeout(() => this.flush(), delay);
		this.timer.unref();
	}

	async flush() {
		this.saving = true;
		try {
			await fs.promises.writeFile(this.file + '.tmp', JSON.stringify(this.state), { mode: 0o600 });
			await fs.promises.rename(this.file + '.tmp', this.file);
		} catch (_) {
			this.state.failure = 'STORAGE_UNAVAILABLE';
			this.saving = false;
			this.schedule(10000);
			return;
		}
		this.saving = false;
		if (this.dirty) { this.dirty = false; this.schedule(); return; }
		const item = this.state.queue[0];
		if (!item || this.sending || this.disabled) return;
		if (item.next > Date.now()) { this.schedule(item.next - Date.now()); return; }
		this.sending = true;
		let status = 0, retryMs = 0;
		const expired = Date.now() >= item.expires;
		if (!expired) {
			item.attempts++;
			try { ({ status, retryMs } = await send(this, item)); } catch (_) {}
		}
		const now = Date.now();
		const success = status >= 200 && status < 300;
		const retryable = !status || status === 408 || status === 429 || status >= 500;
		const wait = Math.max(retryMs, Math.min(3600000, 1000 * 2 ** (item.attempts - 1)) * (1 + Math.random() * 0.2));
		if (success || !retryable || now + wait >= item.expires) {
			this.state.queue.shift();
			this.state.last = item;
			if (success) {
				this.state.successAt = new Date(now).toISOString();
				if (this.state.failed?.id === item.id) this.state.failed = null;
			} else this.state.failed = item;
		} else item.next = now + Math.ceil(wait);
		this.state.failure = success ? null : expired ? 'EXPIRED' : status ? 'HTTP_' + status : 'NETWORK';
		this.sending = false;
		this.schedule();
	}
}

function pairedControllers(session, hooks) {
	const controllers = new Map();
	const validId = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(id);
	const keys = Array.from(hooks.values()).flatMap(hook => hook.keys);
	for (const { id, secret, presets } of session?.controllers || []) {
		const key = signingKey(secret);
		if (!validId(id) || controllers.has(id) || keys.some(k => k.equals(key)) || !Array.isArray(presets) || !presets.length) {
			throw Error('Invalid controller');
		}
		keys.push(key);
		const grants = new Map();
		for (const preset of presets) {
			const { id, input, operations, bindings } = preset;
			if (!validId(id) || grants.has(id) || typeof input !== 'string' || (input !== 'rtmp' && !/^[\w-]{11}$/.test(input)) ||
				!Array.isArray(operations) || !operations.length || operations.some(op => !['start', 'stop'].includes(op)) ||
				!bindings || !Object.keys(bindings).length || Object.entries(bindings).some(([dest, pin]) =>
					!Object.hasOwn(session.aliases, dest) || typeof pin !== 'string' || !/^[a-f0-9]{64}$/.test(pin))) {
				throw Error('Invalid preset');
			}
			grants.set(id, { input, operations, bindings, aliases: session.aliases });
		}
		controllers.set(id, { key, grants, used: new Map() });
	}
	return controllers;
}

function loadMultistreamConfig(file, directory, controlPort) {
	const config = JSON.parse(fs.readFileSync(file, 'utf8'));
	const hooks = new Map();
	if (config.webhooks && (!Array.isArray(config.webhooks) || config.webhooks.length > 16)) throw Error('Invalid subscriptions');
	for (const spec of config.webhooks || []) {
		const hook = new Subscription(spec, directory, controlPort);
		if (hooks.has(hook.id)) throw Error('Duplicate subscription');
		hooks.set(hook.id, hook);
	}
	const labels = Object.entries(config.session?.aliases || {});
	if (labels.length > 100 || labels.some(([, alias]) => typeof alias !== 'string' || !alias.trim() || alias.length > 64)) {
		throw Error('Invalid aliases');
	}
	const controllers = pairedControllers(config.session, hooks);
	for (const hook of hooks.values()) if (hook.state.queue.length || hook.disabled) hook.schedule();
	return {
		hooks,
		paired: controllers.size > 0,
		authorize(value, host) {
			if (!host || value?.hostInstanceId !== host || Object.keys(value).some(field => !['hostInstanceId', 'controllerId',
				'presetId', 'operation', 'planId', 'confirm', 'nonce', 'timestamp', 'signature'].includes(field))) return;
			const { controllerId, presetId, operation, planId, confirm, nonce, timestamp, signature } = value;
			const controller = controllers.get(controllerId);
			const preset = controller?.grants.get(presetId);
			const now = Date.now();
			if (!preset?.operations.includes(operation) || typeof nonce !== 'string' || !/^[\w-]{16,64}$/.test(nonce) ||
				typeof signature !== 'string' || !/^[a-zA-Z0-9+/]{43}=$/.test(signature) ||
				!Number.isSafeInteger(timestamp) || Math.abs(now - timestamp) > 30000 ||
				(planId === undefined ? confirm !== undefined : typeof planId !== 'string' || planId.length !== 36 || confirm !== true)) return;
			const body = JSON.stringify([2, 'restreamPreset', host, controllerId, presetId, operation, planId || '', confirm === true, nonce, timestamp]);
			const expected = createHmac('sha256', controller.key).update(body).digest();
			if (!timingSafeEqual(expected, Buffer.from(signature, 'base64'))) return;
			for (const [id, expires] of controller.used) if (expires < now) controller.used.delete(id);
			if (controller.used.has(nonce) || controller.used.size >= 512) return;
			controller.used.set(nonce, timestamp + 30000);
			return preset;
		},
		matches: id => !!id && config.session?.id === id && labels.length > 0,
		summary(relay) {
			return labels.map(([id, alias]) => {
				const job = relay?.jobs.get(id);
				const state = job?.state || (relay?.results.get(id)?.failed ? 'failed' : 'stopped');
				const age = job?.rate.last;
				let reason;
				if (state === 'retrying' && ['Connection lost', 'Connection timed out', 'Upload fell behind'].includes(job.retryReason)) {
					reason = job.retryReason;
				} else if (state === 'stopped' && relay?.lastRuns.get(id)?.reason === 'sourceEnded') {
					reason = 'Source ended';
				}
				return { alias, state, delay: job?.delay ?? null, ...(reason && { reason }),
					msSinceOutput: age == null ? null : Math.round(performance.now() - age) };
			});
		},
	};
}

module.exports = { loadMultistreamConfig };
