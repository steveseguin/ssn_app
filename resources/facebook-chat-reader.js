'use strict';

const { BrowserWindow } = require("electron");

// Only the fixed Standard Facebook script selected by the desktop app runs in the
// reader. The page requesting a snapshot cannot supply a URL or executable code.
function facebookVideoId(value) {
	try {
		const url = new URL(value);
		if (url.protocol !== "https:" || !/^(?:(?:www|m|web)\.)?facebook\.com$/.test(url.hostname) ||
			url.port || url.username || url.password) return "";
		if (/^\/(?:live\/producer|creatorstudio|creator_studio|live_producer|professional_dashboard|business)(?:\/|$)/i.test(url.pathname)) return "";
		const video = url.pathname.match(/^\/(?:[^/]+\/)?videos\/(?:[^/]+\/)?(\d+)\/?$/i);
		if (video) return video[1];
		if (/^\/(?:watch(?:\/live)?\/?|video\.php)$/.test(url.pathname)) {
			const id = url.searchParams.get("v");
			if (/^\d+$/.test(id)) return id;
		}
	} catch (_) {}
	return "";
}

const active = new WeakMap();

async function readFacebookLiveChat(event, options) {
	const sender = event.sender;
	const owner = BrowserWindow.fromWebContents(sender);
	if (!owner || event.senderFrame !== sender.mainFrame || !owner.args?.sourceId ||
		owner.args.platform !== "facebook" || (owner.args.activeConnectionMode && owner.args.activeConnectionMode !== "classic") ||
		owner.args.wss || owner.args.replyOnly || !owner.facebookChatSource) return null;
	const address = sender.getURL();
	const videoId = facebookVideoId(address);
	if (!videoId || videoId !== options?.videoId || !Number.isFinite(options.since)) return null;
	const previous = active.get(owner);
	if (previous && (previous.busy || Date.now() - previous.started < 10000)) return null;
	const state = { started: Date.now(), busy: true };
	const reader = new BrowserWindow({
		show: false, skipTaskbar: true, width: 960, height: 720,
		webPreferences: {
			session: sender.session, sandbox: true, contextIsolation: true, nodeIntegration: false,
			backgroundThrottling: false, autoplayPolicy: "user-gesture-required", disableDialogs: true
		}
	});
	active.set(owner, state);
	const wc = reader.webContents;
	const close = () => { if (!reader.isDestroyed()) reader.destroy(); };
	const onNavigate = details => {
		if (details.isMainFrame && (!details.isSameDocument || facebookVideoId(details.url) !== videoId)) close();
	};
	const timer = setTimeout(close, 20000);
	try {
		sender.once("destroyed", close);
		sender.on("did-start-navigation", onNavigate);
		wc.setAudioMuted(true);
		wc.setUserAgent(sender.getUserAgent());
		wc.setWindowOpenHandler(() => ({ action: "deny" }));
		for (const name of ["will-navigate", "will-redirect"]) {
			wc.on(name, event => {
				if (event.isMainFrame && facebookVideoId(event.url) !== videoId) event.preventDefault();
			});
		}
		const closed = new Promise(resolve => reader.once("closed", () => resolve(null)));
		const snapshot = async () => {
			await wc.loadURL(address);
			if (facebookVideoId(wc.getURL()) !== videoId) return null;
			const config = { videoId, since: options.since, textonlymode: !!options.textonlymode, excludeReplyingTo: !!options.excludeReplyingTo };
			const code = `const __SSAPP_FACEBOOK_SNAPSHOT__ = ${JSON.stringify(config)};\n${owner.facebookChatSource}`;
			return wc.executeJavaScriptInIsolatedWorld(1001, [{ code }]);
		};
		const result = await Promise.race([closed, snapshot()]);
		return !sender.isDestroyed() && facebookVideoId(sender.getURL()) === videoId && Array.isArray(result) ? result : null;
	} catch (_) {
		return null;
	} finally {
		clearTimeout(timer);
		sender.removeListener("destroyed", close);
		sender.removeListener("did-start-navigation", onNavigate);
		state.busy = false;
		close();
	}
}

module.exports = { readFacebookLiveChat };
