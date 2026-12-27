'use strict';

const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { BrowserWindow, clipboard } = require("electron");

const OBS_PORT = 17780;
const OBS_HOST = "127.0.0.1:" + OBS_PORT;
const OVERLAY = "heart-rate-overlay.html";
const PRELOAD = path.join(__dirname, "heart-rate-preload.js");
let setup, runControl;

function failure(code, message) {
	return { ok: false, error: { code, message } };
}

exports.getHeartRate = async function () {
	if (runControl) return runControl({});
	return { ok: true, payload: {
		open: false, phase: "idle", name: "", bpm: null, h10: false, ecg: "off",
		style: null, color: null, background: null, humanActionRequired: false,
		game: { open: false, width: null, locked: false }, obs: { sharing: false, clients: 0 },
	} };
};

exports.controlHeartRate = async function (value, options) {
	if (value?.confirm !== true) return failure("CONFIRMATION_REQUIRED", "Heart rate controls require confirmation.");
	if (!require("./desktop-controls").validDesktopRequest("controlHeartRate", value)) {
		return failure("INVALID_VALUE", "Check the fields for this heart rate operation.");
	}
	if (value.operation === "open" || value.operation === "connect") exports.open(options);
	if (!runControl) return failure("TARGET_UNAVAILABLE", "Open the heart rate overlay first.");
	return runControl(value);
};

// Serve the bundled display and readings on this computer only. A saved OBS source
// can reconnect next session. Forgetting its link revokes access immediately.
function createObsFeed(key, snapshot, onChange) {
	const root = "/heart/" + key + "/";
	const clients = new Set();
	const page = fs.readFileSync(path.join(__dirname, OVERLAY));
	const script = fs.readFileSync(path.join(__dirname, "heart-rate-display.js"));
	const server = http.createServer((req, res) => {
		res.setHeader("Cache-Control", "no-store");
		res.setHeader("Referrer-Policy", "no-referrer");
		res.setHeader("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'");
		if (req.method !== "GET" || req.headers.host !== OBS_HOST ||
			(req.headers.origin && req.headers.origin !== "http://" + OBS_HOST)) return res.writeHead(403).end();
		if (req.url === root) return res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(page);
		if (req.url === root + "heart-rate-display.js") {
			return res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" }).end(script);
		}
		if (req.url !== root + "events") return res.writeHead(404).end();
		res.writeHead(200, { "Content-Type": "text/event-stream", Connection: "keep-alive" });
		res.write("retry: 2000\n" + packet(snapshot()));
		clients.add(res);
		onChange(clients.size);
		res.once("close", () => {
			clients.delete(res);
			onChange(clients.size);
		});
	});
	function packet(value) {
		return "data: " + JSON.stringify(value) + "\n\n";
	}
	return {
		url: "http://" + OBS_HOST + root,
		get clients() { return clients.size; },
		start: () => new Promise(resolve => {
			server.once("error", () => resolve(false));
			server.listen(OBS_PORT, "127.0.0.1", () => resolve(true));
		}),
		send(value) {
			if (!clients.size) return;
			const data = packet(value);
			for (const client of clients) {
				if (client.writableNeedDrain) client.destroy();
				else client.write(data);
			}
		},
		stop() {
			server.close();
			server.closeAllConnections();
		},
	};
}

function secureWindow(options) {
	const win = new BrowserWindow({
		...options,
		webPreferences: {
			preload: PRELOAD, sandbox: true, nodeIntegration: false, contextIsolation: true,
			partition: "ssn-heart-rate", backgroundThrottling: false,
		},
	});
	win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
	win.webContents.on("will-navigate", event => event.preventDefault());
	return win;
}

exports.open = function ({ store, validateSavedBounds, applyPlatformWindowCompatibility, clickThrough }) {
	if (setup && !setup.isDestroyed()) {
		if (setup.isMinimized()) setup.restore();
		setup.show();
		setup.focus();
		return;
	}
	const win = setup = secureWindow({
		title: "Heart rate overlay", autoHideMenuBar: true, useContentSize: true,
		width: 480, height: 500, minWidth: 400, minHeight: 450,
	});
	const web = win.webContents;
	const session = web.session;
	let address, selection, pairing, game, gameWidth, feed, starting, closeTimer;
	let setupAddress;
	let reading = { bpm: null };
	const trusted = frame => address && frame === web.mainFrame && frame.url === address;
	function notify(type, value) {
		if (address && !web.isDestroyed()) web.send("heart-rate:event", type, value);
	}

	// The list can change many times for a single request. Resolve its callback once.
	function choose(id = "") {
		const pending = selection;
		selection = null;
		if (pending) pending.callback(pending.ids.has(id) ? id : "");
	}
	function pair(response) {
		const callback = pairing;
		pairing = null;
		if (callback) callback(response || { confirmed: false });
	}
	web.on("select-bluetooth-device", (event, devices, callback) => {
		event.preventDefault();
		if (!trusted(web.mainFrame)) return callback("");
		selection = { callback, ids: new Set(devices.map(device => device.deviceId)) };
		notify("devices", devices.map(({ deviceId, deviceName }) => ({ deviceId, deviceName })));
	});
	session.setBluetoothPairingHandler?.((details, callback) => {
		if (!trusted(details.frame)) return callback({ confirmed: false });
		pair();
		pairing = callback;
		notify("pair", { kind: details.pairingKind, pin: details.pin });
	});

	function showGame({ width, locked }) {
		const w = Math.max(160, Math.min(720, Math.round(width) || 320));
		const h = Math.round(w / 3);
		if (!game) {
			const saved = store.get("heartRateOverlay.bounds");
			const bounds = saved && validateSavedBounds({ ...saved, width: w, height: h }, Math.min(100, h));
			const overlay = game = secureWindow(applyPlatformWindowCompatibility({
				title: "Heart rate", width: w, height: h, minWidth: 160, minHeight: 54,
				...(bounds && { x: bounds.x, y: bounds.y }),
				frame: false, transparent: true, backgroundColor: "#00000000", hasShadow: false,
				show: false, alwaysOnTop: true, skipTaskbar: true, maximizable: false, fullscreenable: false,
			}));
			overlay.setAspectRatio(3);
			overlay.webContents.on("did-finish-load", () => {
				overlay.webContents.send("heart-rate:display", reading);
				overlay.showInactive();
				// At fractional display scales Windows can expand a newly shown frameless window.
				if (process.platform === "win32") overlay.setSize(gameWidth, Math.round(gameWidth / 3));
			});
			overlay.on("resized", () => {
				gameWidth = overlay.getSize()[0];
				notify("width", gameWidth);
			});
			overlay.on("close", () => store.set("heartRateOverlay.bounds", { ...overlay.getBounds(), width: gameWidth }));
			overlay.once("closed", () => {
				game = null;
				notify("game", false);
			});
			overlay.loadFile(path.join(__dirname, OVERLAY));
			notify("game", true);
		} else if (gameWidth !== w) {
			game.setSize(w, h);
		}
		gameWidth = w;
		game.setFocusable?.(!locked);
		clickThrough(game, !!locked);
	}

	async function share(copy) {
		const saved = store.get("heartRateOverlay.obsKey");
		if (!saved && !copy) return;
		if (!feed) {
			const key = /^[a-f0-9]{36}$/.test(saved) ? saved : crypto.randomBytes(18).toString("hex");
			const current = feed = createObsFeed(key, () => reading, count => {
				if (feed === current) notify("obs", count);
			});
			starting = current.start().then(ready => {
				if (feed !== current) return;
				if (!ready) {
					feed = null;
					notify("obs", "busy");
					return;
				}
				store.set("heartRateOverlay.obsKey", key);
				notify("obs", 0);
			});
		}
		const requested = feed;
		await starting;
		if (feed !== requested) return false;
		if (copy) {
			clipboard.writeText(feed.url);
			notify("copied");
		}
		return true;
	}

	function stopSharing(revoke = false) {
		feed?.stop();
		feed = null;
		if (revoke) {
			store.delete("heartRateOverlay.obsKey");
			notify("obs", null);
		}
	}
	function publish(value) {
		game?.webContents.send("heart-rate:display", value);
		feed?.send(value);
	}
	web.ipc.on("heart-rate:action", (event, action, value) => {
		if (!trusted(event.senderFrame)) return;
		switch (action) {
			case "choose": choose(value); break;
			case "pair": pair(value); break;
			case "game": value ? showGame(value) : game?.close(); break;
			case "copy": share(true); break;
			case "revoke": stopSharing(true); break;
			case "reading": {
				const { bpm, style, color, background } = value;
				if (!["bpm", "heart", "trend", "ecg"].includes(style) || !/^#[0-9a-f]{6}$/i.test(color)) return;
				reading = { bpm: Number.isInteger(bpm) && bpm > 0 && bpm <= 65535 ? bpm : null, style, color, background: !!background };
				if (style === "trend" && reading.bpm && Array.isArray(value.trend) &&
					value.trend.length <= 40 && value.trend.every(Number.isInteger)) reading.trend = value.trend;
				publish(reading);
				break;
			}
			case "appearance":
				// Keep the presentation between sessions. ECG is always a per-strap choice.
				if (reading.style) store.set("heartRateOverlay.appearance", {
					color: reading.color, background: reading.background,
					style: reading.style === "ecg" ? "heart" : reading.style,
				});
				break;
			case "ecg":
				if (reading.style === "ecg" && reading.bpm && Array.isArray(value.samples) &&
					value.samples.length <= 512 && value.samples.every(Number.isInteger)) {
					publish({ samples: value.samples, gap: !!value.gap });
				}
				break;
			case "closed":
				if (closeTimer) win.destroy();
				break;
		}
	});

	function stop() {
		address = null;
		choose();
		pair();
		game?.close();
		stopSharing();
		reading = { bpm: null };
	}
	web.on("did-start-navigation", event => {
		if (event.isMainFrame && !event.isSameDocument) stop();
	});
	web.on("did-finish-load", () => {
		if (!setupAddress) setupAddress = web.getURL();
		if (web.getURL() !== setupAddress) return;
		address = setupAddress;
		notify("appearance", store.get("heartRateOverlay.appearance", {}));
		notify("width", store.get("heartRateOverlay.bounds.width", 320));
		share(false);
	});
	web.on("render-process-gone", stop);
	win.on("close", event => {
		if (!address || web.isDestroyed() || web.isCrashed()) return;
		event.preventDefault();
		if (closeTimer) return;
		// Give an owned Polar stream time to stop before releasing the GATT connection.
		closeTimer = setTimeout(() => { if (!win.isDestroyed()) win.destroy(); }, 1800);
		notify("closing");
	});
	win.once("closed", () => {
		clearTimeout(closeTimer);
		stop();
		session.setBluetoothPairingHandler?.(null);
		runControl = null;
		setup = null;
	});
	const loaded = win.loadFile(path.join(__dirname, "heart-rate.html")).then(() => true, () => false);
	runControl = async value => {
		const ready = () => !closeTimer && !web.isDestroyed() && !web.isCrashed() && trusted(web.mainFrame);
		const unavailable = () => failure("TARGET_UNAVAILABLE", "Reopen the heart rate overlay.");
		try {
			if (!await loaded) return unavailable();
			await starting;
			if (!ready()) return unavailable();
			const op = value.operation;
			const result = await web.executeJavaScript(
				`window.controlHeartRate(${JSON.stringify(value)})`, op === "connect"
			);
			if (!ready()) return unavailable();
			if (result.error) return failure("STATE_CONFLICT", result.error);
			if (op === "showGame" || (op === "configure" && game && ("width" in value || "locked" in value))) {
				showGame(result.game);
			} else if (op === "hideGame" && game) {
				await new Promise(resolve => {
					game.once("closed", resolve);
					game.close();
				});
			} else if (op === "copyObsLink" && !await share(true)) {
				return failure("TARGET_UNAVAILABLE", "OBS sharing could not start on port " + OBS_PORT + ".");
			} else if (op === "stopSharing") {
				stopSharing(true);
			}
			if (!ready()) return unavailable();
			return { ok: true, payload: {
				open: true, ...result,
				game: { open: !!game, width: game ? gameWidth : result.game.width, locked: result.game.locked },
				obs: { sharing: !!feed, clients: feed?.clients || 0 },
			} };
		} catch (_) {
			return unavailable();
		}
	};
};
