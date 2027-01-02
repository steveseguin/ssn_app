'use strict';

const crypto = require('crypto');
const { BROWSER_COMMANDS } = require('./browser-control-service');
const { EXPORT_COMMANDS } = require('./settings-export-service');
const { RESTREAM_COMMANDS } = require('./restream-control');
const { DESKTOP_COMMANDS, validDesktopRequest } = require('./desktop-controls');
const { HumanControlService, HUMAN_COMMANDS, HUMAN_CONTROL_CAPABILITY } = require('./human-control-service');

const CONTROL_API_VERSION = '1.14.0';
const DEFAULT_COMMAND_TIMEOUT_MS = 30000;
const MAX_BODY_BYTES = 1024 * 1024;
const MAX_OPERATIONS = 200;
const MAX_EVENTS = 500;
const sourceFilters = { target: 'string?', groupId: 'string?', status: 'string?', activeOnly: 'boolean?' };

const COMMAND_DEFINITIONS = Object.freeze({
	...Object.fromEntries(Object.entries({ ...BROWSER_COMMANDS, ...EXPORT_COMMANDS, ...HUMAN_COMMANDS, ...RESTREAM_COMMANDS, ...DESKTOP_COMMANDS }).map(([action, command]) => [action, {
		...definition(command.description, command.readOnly ? 'read-only' : 'mutating', {}, !command.readOnly,
			DESKTOP_COMMANDS[action] ? command.minimumSsappVersion || '0.4.73' : RESTREAM_COMMANDS[action] ? command.minimumSsappVersion || '0.4.67' :
				HUMAN_COMMANDS[action] ? '0.4.40' : EXPORT_COMMANDS[action] ? '0.4.39' : '0.4.38'),
		inputSchema: command.schema,
	}])),
	getCapabilities: definition('Discover commands, schemas, settings, and version compatibility.', 'read-only', {}),
	getWorkflowTriggers: definition('List enabled, named Stream Deck / API Event Flow triggers.', 'read-only', {}, false, '0.4.73'),
	getSources: definition('List normalized sources.', 'read-only', sourceFilters),
	getSource: definition('Get one source by stable ID.', 'read-only', { sourceId: 'string' }),
	getSettings: definition('Get approved settings and definitions.', 'read-only', { keys: 'string[]?' }),
	getOperation: definition('Get a completed or pending operation.', 'read-only', { operationId: 'string' }),
	addSource: definition('Add an inactive source.', 'mutating', {
		target: 'string', username: 'string?', url: 'http-url?', videoId: 'string?', connectionMode: 'string?',
		isVisible: 'boolean?', isMuted: 'boolean?', autoActivate: 'boolean?', replyOnly: 'boolean?',
		accountRole: 'string?', customSession: 'string?', idempotencyKey: 'string?',
	}),
	updateSource: definition('Update approved properties on an inactive source.', 'mutating', { sourceId: 'string', updates: 'object' }),
	removeSource: definition('Stop and remove a source.', 'destructive', { sourceId: 'string', confirm: 'boolean' }, true),
	updateSettings: definition('Update approved settings.', 'mutating', { settings: 'object' }),
	startSource: definition('Start one source.', 'mutating', { sourceId: 'string' }),
	stopSource: definition('Stop one source.', 'disruptive', { sourceId: 'string' }),
	restartSource: definition('Stop and start one source.', 'disruptive', { sourceId: 'string', confirm: 'boolean' }, true),
	startAllSources: definition('Start sources matching optional filters.', 'mutating', sourceFilters),
	stopAllSources: definition('Stop sources matching optional filters.', 'disruptive', { ...sourceFilters, confirm: 'boolean' }, true),
	restartAllSources: definition('Reload sources matching optional filters.', 'disruptive', { ...sourceFilters, confirm: 'boolean' }, true),
	setSourceMute: definition('Set source mute state.', 'mutating', { sourceId: 'string', isMuted: 'boolean' }),
	toggleSourceMute: definition('Toggle source mute state.', 'mutating', { sourceId: 'string' }),
	setSourceVisibility: definition('Set source-window visibility.', 'mutating', { sourceId: 'string', isVisible: 'boolean' }),
	toggleSourceVisibility: definition('Toggle source-window visibility.', 'mutating', { sourceId: 'string' }),
	setSourceConnectionMode: definition('Set connection mode while a source is stopped.', 'mutating', { sourceId: 'string', mode: 'string' }),
	getSourceDiagnostics: definition('Read bounded runtime diagnostics for one source.', 'read-only', { sourceId: 'string' }, false, '0.4.13'),
	getRecentSourceEvents: definition('Read bounded captured source events after an optional cursor.', 'read-only', { sourceId: 'string?', afterId: 'integer?', limit: 'integer?', types: 'string[]?' }, false, '0.4.13'),
	waitForSourceEvents: definition('Wait briefly for captured source events after a cursor.', 'read-only', { sourceId: 'string?', afterId: 'integer?', limit: 'integer?', types: 'string[]?', timeoutMs: 'integer?' }, false, '0.4.13'),
	captureSourceScreenshot: definition('Capture the real Electron source window.', 'read-only', { sourceId: 'string', format: 'png|jpeg?', maxWidth: 'integer?' }, false, '0.4.13'),
	inspectSourcePage: definition('Read a bounded semantic page snapshot and short-lived opaque element references.', 'read-only', { sourceId: 'string', maxElements: 'integer?', maxTextChars: 'integer?', elementOrder: 'document|reverse?' }, false, '0.4.13'),
	interactSourcePage: definition('Perform one confirmed, allowlisted action through an opaque page reference.', 'mutating', { sourceId: 'string', ref: 'string', action: 'click|focus|scroll|fill|pressKey', text: 'string?', key: 'string?', confirm: 'boolean' }, true, '0.4.13'),
	reloadSourcePage: definition('Reload one active source browser page.', 'disruptive', { sourceId: 'string', confirm: 'boolean' }, true, '0.4.13'),
	showSourceForHuman: definition('Reveal one source window for human sign-in or intervention.', 'disruptive', { sourceId: 'string', confirm: 'boolean' }, true, '0.4.13'),
	listAppWindows: definition('List SSApp-owned windows, including the main and modal windows.', 'read-only', {}, false, '0.4.14'),
	captureAppWindowScreenshot: definition('Capture an SSApp-owned Electron window.', 'read-only', { windowId: 'integer?', format: 'png|jpeg?', maxWidth: 'integer?' }, false, '0.4.14'),
	inspectAppWindow: definition('Read a bounded semantic snapshot of an SSApp-owned window.', 'read-only', { windowId: 'integer?', maxElements: 'integer?', maxTextChars: 'integer?', elementOrder: 'document|reverse?' }, false, '0.4.14'),
	interactAppWindow: definition('Perform one confirmed, allowlisted action through an opaque app-window reference.', 'mutating', { windowId: 'integer?', ref: 'string', action: 'click|focus|scroll|fill|pressKey', text: 'string?', key: 'string?', confirm: 'boolean' }, true, '0.4.14'),
	setAppWindowVisibility: definition('Show, focus, or hide an SSApp-owned window.', 'disruptive', { windowId: 'integer?', isVisible: 'boolean', focus: 'boolean?', confirm: 'boolean' }, true, '0.4.14'),
	getPendingAppDialogs: definition('Read pending JavaScript and Electron dialogs without using system capture.', 'read-only', {}, false, '0.4.14'),
	waitForAppDialog: definition('Wait briefly for a pending app dialog.', 'read-only', { afterId: 'integer?', timeoutMs: 'integer?' }, false, '0.4.14'),
	respondToAppDialog: definition('Answer or cancel one pending app dialog.', 'mutating', { dialogId: 'string', accept: 'boolean', buttonIndex: 'integer?', promptText: 'string?', paths: 'string[]?', checkboxChecked: 'boolean?', confirm: 'boolean' }, true, '0.4.14'),
	reloadApp: definition('Reload the SSApp renderer.', 'disruptive', { confirm: 'boolean' }, true),
	shutdownApp: definition('Gracefully shut down SSApp.', 'disruptive', { confirm: 'boolean' }, true),
});

function definition(description, risk, properties, confirmationRequired = false, minimumSsappVersion = '0.4.2') {
	return Object.freeze({
		description,
		risk,
		readOnly: risk === 'read-only',
		confirmationRequired,
		minimumSsappVersion,
		inputSchema: Object.freeze({ type: 'object', properties: Object.freeze({ ...properties }) }),
	});
}

function readBodyLimited(req, maxBytes = MAX_BODY_BYTES) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		let bytes = 0;
		let tooLarge = false;
		req.on('data', chunk => {
			if (tooLarge) return;
			bytes += chunk.length;
			if (bytes > maxBytes) {
				tooLarge = true;
				return;
			}
			chunks.push(chunk);
		});
		req.on('end', () => {
			if (tooLarge) {
				const error = new Error('Request body too large.');
				error.code = 'REQUEST_TOO_LARGE';
				reject(error);
				return;
			}
			// A UTF-8 character can straddle HTTP chunks, including private input.
			resolve(Buffer.concat(chunks).toString('utf8'));
		});
		req.on('error', reject);
	});
}

function statusForError(error) {
	const code = error && error.code;
	if (code === 'SSAPP_UNAVAILABLE' || code === 'SSAPP_TIMEOUT' || code === 'SSAPP_NOT_READY') return 503;
	if (
		code === 'SOURCE_ACTIVE' || code === 'STATE_CONFLICT' || code === 'SOURCE_WINDOW_UNAVAILABLE' ||
		code === 'STALE_PAGE_REF' || code === 'ELEMENT_DISABLED' || code === 'APP_DIALOG_UNAVAILABLE'
	) return 409;
	if (code === 'SOURCE_NOT_FOUND' || code === 'OPERATION_NOT_FOUND' || code === 'APP_WINDOW_NOT_FOUND' || code === 'APP_DIALOG_NOT_FOUND') return 404;
	if (code === 'REQUEST_TOO_LARGE') return 413;
	return 400;
}

function createControlApiRouter(options = {}) {
	const commands = Object.fromEntries(Object.entries(COMMAND_DEFINITIONS)
		.filter(([action]) => !(RESTREAM_COMMANDS[action]?.publishing || DESKTOP_COMMANDS[action]?.publishing) || options.allowPublishing));
	const publishingRequests = new Map();
	const instanceId = crypto.randomUUID();
	const getSsappVersion = options.getSsappVersion || (() => '0.0.0');
	const executeCommand = options.executeCommand;
	const getStatus = options.getStatus;
	const reloadApp = options.reloadApp;
	const shutdownApp = options.shutdownApp;
	const commandTimeoutMs = Number.isFinite(options.commandTimeoutMs) ? options.commandTimeoutMs : DEFAULT_COMMAND_TIMEOUT_MS;
	const operations = new Map();
	const eventClients = new Set();
	const events = [];
	const restreamWaiters = new Set();
	let eventId = 0;
	let automationGeneration = 0;
	const automationPending = new Set();
	const pausedResult = () => ({ ok: false, error: { code: 'HUMAN_CONTROL_ACTIVE', message: 'Automation is paused for private human input. Wait for the person to return control.' } });
	const human = new HumanControlService({
		instanceId, executeCommand,
		available: () => !!options.handleBrowserStream,
		automationPending: () => automationPending.size,
		stream: options.handleBrowserStream,
		prepareTarget: targetId => { if (options.prepareHumanTarget) options.prepareHumanTarget(targetId); },
		stopStreams: () => { if (options.stopBrowserStreams) options.stopBrowserStreams(); },
		pause: () => {
			automationGeneration++;
			for (const wake of restreamWaiters) wake(true);
			for (const client of eventClients) client.end();
			eventClients.clear();
			if (options.stopBrowserStreams) options.stopBrowserStreams();
		},
		resume: () => { automationGeneration++; },
	});

	async function runAutomation(task) {
		if (human.paused) return pausedResult();
		const pending = Promise.resolve().then(task);
		automationPending.add(pending);
		try { return await pending; } finally { automationPending.delete(pending); }
	}

	function sendJson(res, statusCode, payload, requestId) {
		const response = {
			...payload,
			instanceId,
			apiVersion: CONTROL_API_VERSION,
			ssappVersion: getSsappVersion(),
			requestId,
		};
		res.writeHead(statusCode, {
			'Content-Type': 'application/json; charset=utf-8',
			'Cache-Control': 'no-store',
			'X-Content-Type-Options': 'nosniff',
			'X-SSApp-Request-Id': requestId,
			'X-SSApp-Instance-Id': instanceId,
		});
		res.end(JSON.stringify(response));
	}

	function publish(type, data = {}) {
		// Dialogs can contain private sign-in text. Do not retain or broadcast them
		// through the automation event channel during a human session.
		if (human.paused) return null;
		const event = { id: ++eventId, type, at: new Date().toISOString(), data };
		events.push(event);
		if (events.length > MAX_EVENTS) events.shift();
		if (type.startsWith('restream.')) for (const wake of restreamWaiters) wake(false);
		if (!eventClients.size) return event;
		const packet = `id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
		for (const client of eventClients) {
			try { client.write(packet); } catch (_) { eventClients.delete(client); }
		}
		return event;
	}

	function openEventStream(req, res) {
		res.writeHead(200, {
			'Content-Type': 'text/event-stream; charset=utf-8',
			'Cache-Control': 'no-store',
			'Connection': 'keep-alive',
			'X-Accel-Buffering': 'no',
		});
		res.write(': connected\n\n');
		const lastId = Number.parseInt(req.headers['last-event-id'], 10) || 0;
		for (const event of events) {
			if (event.id <= lastId) continue;
			res.write(`id: ${event.id}\nevent: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
		}
		eventClients.add(res);
		const heartbeat = setInterval(() => {
			try { res.write(': heartbeat\n\n'); } catch (_) { }
		}, 15000);
		const close = () => {
			clearInterval(heartbeat);
			eventClients.delete(res);
		};
		req.on('close', close);
		res.on('close', close);
	}

	async function withTimeout(promise) {
		let timeoutId;
		const timeout = new Promise(resolve => {
			timeoutId = setTimeout(() => resolve({
				ok: false,
				error: { code: 'SSAPP_TIMEOUT', message: `SSApp command exceeded ${commandTimeoutMs} ms.` },
			}), commandTimeoutMs);
		});
		try {
			return await Promise.race([Promise.resolve(promise), timeout]);
		} finally {
			clearTimeout(timeoutId);
		}
	}

	function storeOperation(operation) {
		operations.set(operation.id, operation);
		while (operations.size > MAX_OPERATIONS) {
			const oldest = operations.keys().next().value;
			for (const [key, request] of publishingRequests) if (request.operation.id === oldest) publishingRequests.delete(key);
			operations.delete(oldest);
		}
	}

	function restreamCursor(sequence = eventId) {
		return instanceId + ':' + automationGeneration + ':' + sequence;
	}

	// Read the existing SSE history. A missed window or a private handoff needs a new snapshot.
	function waitForRestreamEvents(value, res) {
		const fields = RESTREAM_COMMANDS.waitForRestreamEvents.schema.properties;
		const invalid = { ok: false, error: { code: 'INVALID_REQUEST', message: 'Use a Multistream cursor, optional filters and a timeout from 0 to 20000 ms.' } };
		if (!value || typeof value.cursor !== 'string') return invalid;
		for (const [key, v] of Object.entries(value)) {
			if (!Object.hasOwn(fields, key)) return invalid;
			const rule = fields[key];
			if (rule.type === 'integer' ? !Number.isInteger(v) || v < rule.minimum || v > rule.maximum
				: typeof v !== 'string' || !v.trim() || v.length > rule.maxLength) return invalid;
		}
		const after = Number(value.cursor.split(':').pop());
		if (restreamWaiters.size >= 64) return { ok: false, error: { code: 'BUSY', message: 'Too many pending Multistream waits.' } };
		return new Promise(resolve => {
			const close = () => wake(true);
			const wake = finish => {
				const resetRequired = !Number.isSafeInteger(after) || value.cursor !== restreamCursor(after) ||
					after > eventId || after < (events[0]?.id ?? 1) - 1;
				const matches = resetRequired ? [] : events.filter(e => e.id > after && e.type.startsWith('restream.') &&
					(!value.type || e.type === value.type) && (!value.destinationId || e.data.destinationId === value.destinationId)).slice(0, 50);
				if (!finish && !matches.length && !resetRequired) return;
				clearTimeout(timer);
				res.removeListener('close', close);
				restreamWaiters.delete(wake);
				const cursor = restreamCursor(matches.length === 50 ? matches.at(-1).id : eventId);
				resolve({ ok: true, payload: { events: matches, cursor, resetRequired } });
			};
			const timer = setTimeout(close, value.timeoutMs ?? 15000);
			res.once('close', close);
			restreamWaiters.add(wake);
			wake(value.timeoutMs === 0 || res.destroyed);
		});
	}

	async function invoke(command, res) {
		if (command.action === 'getHumanControlStatus') return { ok: true, payload: human.status() };
		if (human.paused) return pausedResult();
		const definition = Object.hasOwn(commands, command.action) && commands[command.action];
		if (!definition) return { ok: false, error: { code: 'UNSUPPORTED_ACTION', message: 'Unsupported control action.' } };
		if (definition.confirmationRequired && (!command.value || command.value.confirm !== true)) {
			return { ok: false, error: { code: 'CONFIRMATION_REQUIRED', message: `${command.action} requires confirm: true.` } };
		}
		// Older capabilities advertised a nested filters object. Never silently broaden
		// a bulk operation when a client sends that shape or supplies conflicting filters.
		if (['getSources', 'startAllSources', 'stopAllSources', 'restartAllSources'].includes(command.action) &&
			command.value && Object.hasOwn(command.value, 'filters')) {
			const { filters, ...fields } = command.value;
			if (!filters || typeof filters !== 'object' || Array.isArray(filters) ||
				Object.entries(filters).some(([key, item]) => !Object.hasOwn(sourceFilters, key) ||
					(key === 'activeOnly' ? typeof item !== 'boolean' : typeof item !== 'string' || !item.trim()) ||
					(Object.hasOwn(fields, key) && fields[key] !== item))) {
				return { ok: false, error: { code: 'INVALID_REQUEST', message: 'Use unambiguous target, groupId, status or activeOnly filters.' } };
			}
			command = { ...command, value: { ...fields, ...filters } };
		}
		if (Object.hasOwn(DESKTOP_COMMANDS, command.action) && !validDesktopRequest(command.action, command.value ?? {})) {
			return { ok: false, error: { code: 'INVALID_VALUE', message: 'Check the fields for this operation in capabilities.' } };
		}
		if (command.action === 'waitForRestreamEvents') return waitForRestreamEvents(command.value, res);
		const publishing = ['startRestream', 'stopRestream', 'getRestreamOperation'].includes(command.action);
		const key = publishing && command.value?.idempotencyKey;
		if (publishing) {
			if (typeof key !== 'string' || !key.trim() || key.length > 200) {
				return { ok: false, error: { code: 'INVALID_REQUEST', message: 'Supply a unique idempotencyKey.' } };
			}
			const previous = publishingRequests.get(key);
			if (command.action === 'getRestreamOperation') {
				return previous ? { ok: true, payload: { operation: previous.operation } } :
					{ ok: false, error: { code: 'OPERATION_NOT_FOUND', message: 'Check current Multistream status.' } };
			}
			if (previous) {
				const { operation } = previous;
				if (operation.action !== command.action || previous.planId !== command.value.planId) {
					return { ok: false, error: { code: 'IDEMPOTENCY_CONFLICT', message: 'That key belongs to another plan.' } };
				}
				return { ok: operation.status !== 'failed', meta: { operationId: operation.id, replayed: true },
					payload: operation.result || (operation.status === 'running' ? { pending: true } : undefined), error: operation.error };
			}
		}
		if (command.action === 'getOperation') {
			const operation = operations.get(String(command.value && command.value.operationId || ''));
			return operation
				? { ok: true, payload: { operation } }
				: { ok: false, error: { code: 'OPERATION_NOT_FOUND', message: 'Operation was not found.' } };
		}
		if (command.action === 'reloadApp' || command.action === 'shutdownApp') {
			const result = { ok: true, payload: { accepted: true, action: command.action } };
			void runAutomation(async () => {
				await new Promise(resolve => setTimeout(resolve, 100));
				if (!human.paused) command.action === 'reloadApp' ? reloadApp() : shutdownApp();
			});
			return result;
		}

		const operation = definition.readOnly ? null : {
			id: `op_${crypto.randomUUID().replace(/-/g, '')}`,
			action: command.action,
			status: 'running',
			startedAt: new Date().toISOString(),
		};
		if (operation) {
			if (publishing) publishingRequests.set(key, { operation, planId: command.value.planId });
			storeOperation(operation);
			// Keep the replayed event identical to what live subscribers received.
			publish('operation.started', { ...operation });
		}
		const generation = automationGeneration;
		const deadline = Date.now() + commandTimeoutMs;
		const result = await withTimeout(runAutomation(async () => {
			const cursor = command.action === 'getRestreamStatus' && restreamCursor();
			const reply = await executeCommand(command, undefined, {
				generation, current: () => !human.paused && automationGeneration === generation && Date.now() < deadline,
			});
			if (cursor && reply?.ok) reply.payload.cursor = cursor;
			return reply;
		}));
		if (operation) {
			operation.status = result && result.ok ? 'completed' : 'failed';
			operation.finishedAt = new Date().toISOString();
			operation.result = result && result.ok ? result.payload : undefined;
			operation.error = result && !result.ok ? result.error : undefined;
			publish(`operation.${operation.status}`, operation);
			if (operation.status === 'completed') {
				publish('status.changed', { action: command.action, operationId: operation.id });
			}
			result.meta = { ...(result.meta || {}), operationId: operation.id };
		}
		return result;
	}

	async function handle(req, res, parsedUrl) {
		const pathname = parsedUrl.pathname;
		if (!pathname.startsWith('/api/v1/')) return false;
		const requestId = crypto.randomUUID();
		const generation = automationGeneration;
		const reply = (status, payload) => {
			if (generation !== automationGeneration || human.paused) sendJson(res, 409, pausedResult(), requestId);
			else sendJson(res, status, payload, requestId);
		};
		// Remote bridges can bind their local adapter to this app instance. Existing
		// local clients omit the header and keep their ordinary behavior.
		const expectedInstance = req.headers['x-ssapp-instance-id'];
		if (expectedInstance && expectedInstance !== instanceId) {
			sendJson(res, 409, { ok: false, error: { code: 'SSAPP_INSTANCE_CHANGED', message: 'SSApp restarted. Discover the new instance before issuing more commands.' } }, requestId);
			return true;
		}
		if (pathname === '/api/v1/instance' && req.method === 'GET') {
			sendJson(res, 200, { ok: true, humanControl: human.status() }, requestId);
			return true;
		}
		if (await human.handle(req, res, parsedUrl, (status, payload) => sendJson(res, status, payload, requestId), readBodyLimited)) return true;
		// The status command remains available to MCP while all page observations,
		// mutations, event streams, and cached operation results are paused.
		if (human.paused && !(pathname === '/api/v1/command' && req.method === 'POST')) {
			sendJson(res, 409, pausedResult(), requestId);
			return true;
		}
		if (options.handleBrowserStream && await options.handleBrowserStream(req, res, parsedUrl)) return true;
		if (generation !== automationGeneration || human.paused) {
			// POST commands below still allow the non-sensitive human status query.
			if (!(pathname === '/api/v1/command' && req.method === 'POST')) { reply(409, pausedResult()); return true; }
		}
		if (pathname === '/api/v1/events' && req.method === 'GET') {
			openEventStream(req, res);
			return true;
		}
		if (pathname === '/api/v1/capabilities' && req.method === 'GET') {
			const renderer = await withTimeout(runAutomation(() => executeCommand({ action: 'getCapabilities' })));
			if (!renderer || !renderer.ok) {
				reply(503, renderer || { ok: false, error: { code: 'SSAPP_UNAVAILABLE', message: 'SSApp controller is unavailable.' } });
				return true;
			}
			reply(200, {
				ok: true,
				payload: {
					...renderer.payload,
					apiVersion: CONTROL_API_VERSION,
					ssappVersion: getSsappVersion(),
					commands,
					events: { available: true, endpoint: '/api/v1/events' },
					humanControl: HUMAN_CONTROL_CAPABILITY,
				},
			});
			return true;
		}
		if (pathname === '/api/v1/status' && req.method === 'GET') {
			const status = await runAutomation(getStatus);
			reply(status && status.ok ? 200 : 503, status);
			return true;
		}
		if (pathname.startsWith('/api/v1/operations/') && req.method === 'GET') {
			const operationId = decodeURIComponent(pathname.slice('/api/v1/operations/'.length));
			const result = await invoke({ action: 'getOperation', value: { operationId } });
			reply(result.ok ? 200 : 404, result);
			return true;
		}
		if (pathname === '/api/v1/command' && req.method === 'POST') {
			let command;
			try {
				command = JSON.parse(await readBodyLimited(req));
			} catch (error) {
				const normalized = { ok: false, error: { code: error.code || 'INVALID_REQUEST', message: error.message || 'Invalid JSON request.' } };
				sendJson(res, statusForError(normalized.error), normalized, requestId);
				return true;
			}
			if (command?.action === 'getHumanControlStatus') {
				sendJson(res, 200, { ok: true, payload: human.status() }, requestId);
				return true;
			}
			if (generation !== automationGeneration || human.paused) { reply(409, pausedResult()); return true; }
			const result = await invoke(command || {}, res);
			reply(result && result.ok ? 200 : statusForError(result && result.error), result);
			return true;
		}
		sendJson(res, 405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Unsupported API path or method.' } }, requestId);
		return true;
	}

	function close() {
		automationGeneration++;
		for (const wake of restreamWaiters) wake(true);
		human.close();
		for (const client of eventClients) {
			try { client.end(); } catch (_) { }
		}
		eventClients.clear();
	}

	publish('api.started', { apiVersion: CONTROL_API_VERSION, ssappVersion: getSsappVersion() });
	function publishingApproval() {
		if (!options.allowPublishing || human.paused) return null;
		const generation = automationGeneration;
		return { generation, current: () => !human.paused && generation === automationGeneration };
	}
	// Co-host runs a small subset through the same permission, pause and validation checks.
	function cohostSession() {
		if (human.paused) return null;
		const generation = automationGeneration;
		const current = () => !human.paused && generation === automationGeneration;
		return { current, invoke: command => current() ? invoke(command) : pausedResult() };
	}
	return { handle, publish, close, publishingApproval, cohostSession, definitions: commands };
}

module.exports = {
	COMMAND_DEFINITIONS,
	CONTROL_API_VERSION,
	createControlApiRouter,
	readBodyLimited,
};
