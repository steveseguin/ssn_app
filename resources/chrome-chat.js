
'use strict';

const WebSocket = require("ws");

const PORT = 17778;
const STORE_ORIGIN = "chrome-extension://cppibjhfemifednoimlblfcmjgfhfjeg";
const SOURCE_NAME = /^[a-z0-9_-]{1,60}$/i;

// Only accept chat from opted-in tabs. The normal Local Server can be LAN-facing
// and also carries API commands, so it cannot be used as this receiver.
function createChromeChat({ approve, isActive, deliver, update, onError }) {
	let server;
	let reloadTimer;
	let nextId = -1000000;
	const tabs = new Map();
	const allowed = new Set([STORE_ORIGIN]);

	function list() {
		return Array.from(tabs.values(), tab => ({ id: tab.id, source: tab.source, host: tab.host }));
	}

	function stop(id) {
		const tab = tabs.get(id);
		if (!tab) return;
		tabs.delete(id);
		tab.socket.close(1000, "Stopped in SSN Desktop");
		tab.socket.resume();
		update(list(), tab);
	}

	// Keep frames on the socket while the old background is being replaced.
	// Replaying messages already handed to a renderer could duplicate them.
	function resume() {
		reloadTimer = null;
		for (const { socket } of tabs.values()) socket.resume();
	}

	function holdForReload() {
		if (!tabs.size) return;
		clearTimeout(reloadTimer);
		for (const { socket } of tabs.values()) socket.pause();
		// Older backgrounds may not send the startup settings response.
		reloadTimer = setTimeout(resume, 10000);
	}

	function backgroundReady() {
		if (!reloadTimer) return;
		clearTimeout(reloadTimer);
		// The background starts connecting the Dock just before reporting ready.
		reloadTimer = setTimeout(resume, 1000);
	}

	function syncState() {
		for (const { socket } of tabs.values()) {
			if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ paused: !isActive() }));
		}
	}

	function accept(socket, request) {
		const origin = request.headers.origin;
		const id = nextId--;
		let tab;
		let opening = false;
		const timer = setTimeout(() => socket.close(1008, "Connection timed out"), 60000);
		socket.on("error", () => socket.terminate());
		socket.on("close", () => {
			clearTimeout(timer);
			if (tabs.delete(id)) update(list(), tab);
		});

		socket.on("message", async (raw, binary) => {
			try {
				if (binary) throw new Error();
				const data = JSON.parse(raw);
				if (!tab) {
					if (opening || data.hello !== 1 || typeof data.source !== "string" || !SOURCE_NAME.test(data.source)
						|| typeof data.host !== "string" || !/^[a-z0-9.-]{1,253}$/i.test(data.host)) throw new Error();
					opening = true;
					if (!allowed.has(origin)) {
						const approved = await approve(origin, data.host);
						if (socket.readyState !== WebSocket.OPEN) return;
						if (!approved) return socket.close(1008, "Connection declined");
						allowed.add(origin);
					}
					clearTimeout(timer);
					tab = { id, source: data.source, host: data.host, socket };
					tabs.set(id, tab);
					if (reloadTimer) socket.pause();
					update(list());
					socket.send(JSON.stringify({ ready: true, paused: !isActive() }));
					return;
				}
				if (!tabs.has(id)) return;
				if (!isActive()) {
					socket.send(JSON.stringify({ seq: data.seq, paused: true }));
					return;
				}
				const item = data.message || data.delete;
				if (!Number.isSafeInteger(data.seq) || !item || typeof item !== "object" || Array.isArray(item)
					|| typeof item.type !== "string" || !SOURCE_NAME.test(item.type)) throw new Error();

				// Chrome tab IDs and message IDs do not belong to this desktop session.
				// Rebuild the envelope here so no runtime commands can cross the socket.
				item.tid = id;
				if (data.message) delete item.id;
				const payload = data.message ? { message: item } : { delete: item };
				const reply = { chromeChat: id, id: String(data.seq) };
				if (!deliver(payload, id, reply)) return socket.close(1013, "Desktop capture unavailable");
				if (!data.message) acknowledge(reply, {});
			} catch (_) {
				socket.close(1008, "Invalid chat data");
			}
		});
	}

	function acknowledge(reply, value) {
		const socket = tabs.get(reply.chromeChat)?.socket;
		if (socket?.readyState !== WebSocket.OPEN) return;
		if (value?.tryAgain || value?.error) {
			socket.close(1013, "Desktop capture unavailable");
			return;
		}
		socket.send(JSON.stringify({ seq: Number(reply.id), id: value?.id }));
	}

	function enable() {
		if (server) return;
		server = new WebSocket.Server({
			host: "127.0.0.1", port: PORT, path: "/ssn-chat", maxPayload: 2 * 1024 * 1024,
			verifyClient: ({ origin, req }) => req.headers.host === "127.0.0.1:" + PORT &&
				/^chrome-extension:\/\/[a-p]{32}$/.test(origin)
		});
		server.on("connection", accept);
		server.on("error", error => {
			disable();
			onError(error);
		});
	}

	function disable() {
		if (!server) return;
		clearTimeout(reloadTimer);
		reloadTimer = null;
		for (const id of tabs.keys()) stop(id);
		for (const socket of server.clients) socket.close(1000);
		server.close();
		server = null;
		allowed.clear();
		allowed.add(STORE_ORIGIN);
	}

	return { enable, disable, list, stop, acknowledge, syncState, holdForReload, backgroundReady, enabled: () => !!server };
}

module.exports = { createChromeChat };
