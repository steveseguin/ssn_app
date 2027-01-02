'use strict';

const path = require("path");
const { fileURLToPath, pathToFileURL } = require("url");
const { BrowserWindow, WebContentsView, globalShortcut, safeStorage, screen } = require("electron");

const EDITOR = pathToFileURL(path.join(__dirname, "game-overlay.html")).href;
const SHORTCUTS = ["F8", "F7", "F9", "F10", "F11", "Off"];

function customLink(value) {
	try {
		const url = new URL(value);
		if (["http:", "https:"].includes(url.protocol)) return url.href;
		if (url.protocol === "file:" && !url.host && /\.html?$/i.test(fileURLToPath(url))) return url.href;
	} catch (_) { }
	return "";
}

// Runs in the trusted settings frame. Resolve one selection at a time so private
// links stay out of the picker, and the user's OBS preset never changes.
function readOverlays(id) {
	const selector = document.getElementById("overlay-preset-select");
	const styled = document.getElementById("chatoverlaytemplate");
	const dock = document.getElementById("dock");
	const current = selector?.value;
	const canPreview = typeof getPinnableOverlayLabel === "function";
	const labelFor = key => {
		if (canPreview) return getPinnableOverlayLabel(key);
		// Older settings pages still have generated display links and preset options.
		if (key !== "flowactions" && typeof getEditableGeneratedLinkConfig === "function") {
			return getEditableGeneratedLinkConfig(key)?.label;
		}
	};
	if (id === "chatoverlaytemplate") id = "preset:" + current;
	const choices = [];
	for (const el of document.querySelectorAll("[data-raw][id]")) {
		if (!el.raw || el === styled) continue;
		const label = labelFor(el.id);
		if (!label) continue;
		if (id === el.id) return { id, label, url: el.raw };
		if (!id) choices.push({ id: el.id, label });
	}
	if (!styled?.raw || !selector) return id ? null : choices;
	for (const option of selector.options) {
		const path = option.value;
		if (!path || option.disabled) continue;
		const key = "preset:" + path;
		if (id && id !== key) continue;
		const label = option.textContent.trim().replace(/^[^\p{L}\p{N}]+/u, "");
		if (!id) {
			const image = "themes/previews/chat/" + path.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".webp";
			choices.push({ id: key, label, group: option.parentElement.label || "", preview: new URL(image, location.href).href });
			continue;
		}
		let url = styled.raw;
		if (path !== current) {
			if (canPreview) {
				url = applyChatOverlayTemplatePreset(path, { previewOnly: true });
			} else {
				const params = getFeaturedConnectionParams(styled.raw);
				appendMissingGeneratedParams(params, styled.raw, ["lanonly"]);
				url = buildGeneratedUrl(path, mergeSupportedServerParamsIntoQuery(params.toString(), "chatoverlaytemplate", dock, path));
			}
		}
		return { id, label, url };
	}
	return id ? null : choices;
}

async function resolveOverlay(frame, id = "") {
	if (!frame) return;
	const result = await frame.executeJavaScript(`(${readOverlays})(${JSON.stringify(id)})`);
	if (!id) return result;
	if (!result?.url) return;
	const url = new URL(result.url, frame.url);
	if (!["https:", "http:"].includes(url.protocol) &&
		!(url.protocol === "file:" && frame.url.startsWith("file:") && !url.host &&
			url.href.startsWith(new URL("./", frame.url).href) && /\.html?$/i.test(url.pathname))) return;
	if (id === "dock") {
		url.searchParams.set("transparent", "");
		url.searchParams.set("hidemenu", "");
	}
	return { ...result, url: url.href };
}

function defaultBounds() {
	const { x, y, width, height } = screen.getPrimaryDisplay().workArea;
	const w = Math.min(416, width);
	return { x: x + Math.max(0, width - w - 32), y: y + 32, width: w, height: Math.min(540, height - 64) };
}

function createGameOverlay(options) {
	const { settings } = options;
	const win = new BrowserWindow(options.applyPlatformWindowCompatibility({
		...(options.validateSavedBounds(settings.bounds) || defaultBounds()),
		minWidth: 300, minHeight: 220, frame: false, show: false, transparent: true, backgroundColor: "#00000000",
		title: "Game overlay", alwaysOnTop: true, fullscreenable: false, maximizable: false,
		webPreferences: {
			preload: path.join(__dirname, "game-overlay-preload.js"),
			sandbox: true, contextIsolation: true, nodeIntegration: false,
		},
	}));
	win.setMenu(null);
	win.setAlwaysOnTop(true, "floating");
	if (process.platform === "darwin") win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
	const editor = win.webContents;
	editor.setWindowOpenHandler(() => ({ action: "deny" }));
	editor.on("will-navigate", event => event.preventDefault());

	// Keep pasted pages out of the editor and the user's signed-in chat sessions.
	const view = new WebContentsView({
		webPreferences: {
			partition: "ssapp-game-overlay", sandbox: true, contextIsolation: true, nodeIntegration: false,
			webSecurity: true, backgroundThrottling: false,
		},
	});
	view.setBackgroundColor("#00000000");
	const page = view.webContents;
	page.session.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
	page.session.setPermissionCheckHandler(() => false);
	page.setWindowOpenHandler(() => ({ action: "deny" }));
	// Only the local editor can request a file. A web page may not navigate to one.
	page.on("will-navigate", (event, url) => {
		if (!/^https?:/i.test(url)) event.preventDefault();
	});
	win.contentView.addChildView(view);

	view.setVisible(false);
	let ready = false, pending;
	let editing = true, choosing = false, loading = false;
	let top = 92, bottom = 34;
	let key, zoom, opacity, clearBackground;
	let registered = "", shortcutLabel = "", source = "", label = "", address = "", loaded = "", error = "";
	let savedAddress = "";
	let loadId = 0, styleKey, wasVisible = false, hiddenEditor = false;

	function restoreOptions() {
		zoom = settings.zoom || 100;
		opacity = settings.opacity || 100;
		clearBackground = settings.clearBackground === true;
		key = SHORTCUTS.includes(settings.key) ? settings.key : SHORTCUTS[0];
		address = savedAddress;
		if (settings.link) {
			try {
				address = customLink(safeStorage.decryptString(Buffer.from(settings.link, "base64")));
			} catch (_) { }
		}
	}
	restoreOptions();

	function pin() {
		if (!source || choosing || loading || error) return;
		let link = "";
		shortcut(key, true);
		savedAddress = source === "custom" ? address : "";
		if (source === "custom") {
			try {
				if (safeStorage.isEncryptionAvailable()) link = safeStorage.encryptString(address).toString("base64");
			} catch (_) { }
		}
		Object.assign(settings, { source, link, bounds: win.getBounds(), zoom, opacity, key, clearBackground });
		// A custom URL may contain credentials. Keep it in memory if encryption is unavailable.
		options.save(source === "custom" && !link ? {} : settings);
		setEditing(false);
		options.changed();
	}

	function layout() {
		const [width, height] = win.getContentSize();
		const border = editing ? 2 : 0;
		view.setBounds({
			x: border, y: editing ? top : 0, width: width - border * 2,
			height: editing ? Math.max(0, height - top - bottom) : height,
		});
	}

	function status() {
		return { pinned: !!settings.source, visible: win.isVisible(), shortcut: registered };
	}

	function notify() {
		if (!ready || win.isDestroyed()) return;
		editor.send("game-overlay:state", {
			editing, choosing, loading, label, zoom, opacity, key, error, shortcut: shortcutLabel,
			keys: SHORTCUTS, clearBackground,
		});
	}

	function shortcut(next, active = !!settings.source) {
		if (registered) globalShortcut.unregister(registered);
		registered = "";
		shortcutLabel = "";
		key = next;
		if (key !== "Off") {
			const accelerator = "CommandOrControl+Shift+" + key;
			try {
				if (globalShortcut.register(accelerator, toggle)) {
					shortcutLabel = accelerator.replace("CommandOrControl", process.platform === "darwin" ? "Cmd" : "Ctrl");
					if (active) registered = accelerator;
					else globalShortcut.unregister(accelerator);
				}
			} catch (_) { }
		}
		if (settings.source) options.changed();
	}

	async function stylePage() {
		if (!loaded || page.isDestroyed()) return;
		if (page.getZoomFactor() !== zoom / 100) page.setZoomFactor(zoom / 100);
		const hint = editing && (source === "dock" || source.startsWith("preset:")) ? `
			#output:empty::before, body:has(#message-list-wrapper > #spacer:only-child)::after,
			body:has(#stage > #chat:empty):has(#card[hidden])::after {
				content: "Waiting for chat"; position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%);
				background: #111e2be6; padding: 8px 14px; border-radius: 8px; color: white;
				font: 16px 'Segoe UI', sans-serif; text-align: center; pointer-events: none;
			}` : "";
		const background = clearBackground ? ":root, :root body { background: transparent !important; }" : "";
		const fade = opacity === 100 ? "" : ":root { opacity: " + opacity / 100 + " !important; }";
		const css = fade + background + hint;
		// Keep the default origin so removeInsertedCSS can undo the preview and background override.
		const next = css ? await page.insertCSS(css) : null;
		const previous = styleKey;
		styleKey = next;
		if (previous && previous !== next && !page.isDestroyed()) await page.removeInsertedCSS(previous);
	}

	async function choose() {
		const request = ++loadId;
		choosing = true;
		loading = false;
		error = "";
		view.setVisible(false);
		page.setAudioMuted(true);
		notify();
		let choices;
		try { choices = await resolveOverlay(options.getOverlaySettingsFrame()); } catch (_) { }
		if (request !== loadId || win.isDestroyed()) return;
		editor.send("game-overlay:choices", choices || []);
	}

	async function load(id, refresh = false) {
		const request = ++loadId;
		choosing = false;
		loading = true;
		error = "";
		source = id;
		label = id === "custom" ? "Custom URL" : "";
		notify();
		try {
			const selected = id === "custom" ? { id, label, url: address } :
				await resolveOverlay(options.getOverlaySettingsFrame(), id);
			if (request !== loadId || win.isDestroyed()) return;
			if (!selected?.url) throw new Error();
			source = selected.id;
			label = selected.label;
			if (!registered) shortcut(key);
			notify();
			if (loaded !== selected.url || refresh) {
				view.setVisible(false);
				loaded = "";
				await page.loadURL(selected.url);
				if (request !== loadId || win.isDestroyed()) return;
				loaded = selected.url;
			}
			loading = false;
			page.setAudioMuted(!win.isVisible());
			view.setVisible(true);
			stylePage().catch(() => {});
			notify();
		} catch (_) {
			if (request !== loadId || win.isDestroyed()) return;
			view.setVisible(false);
			page.setAudioMuted(true);
			loading = false;
			error = "Couldn't open this overlay. Retry or choose another.";
			if (!editing) showEditor();
			notify();
		}
	}

	function position(reset = false) {
		if (win.isDestroyed()) return;
		const current = win.getBounds();
		const bounds = (!reset && options.validateSavedBounds(current)) || defaultBounds();
		if (Object.keys(current).some(name => current[name] !== bounds[name])) win.setBounds(bounds);
	}

	function setEditing(enabled) {
		editing = enabled;
		win.setFocusable(enabled);
		win.setSkipTaskbar(!enabled);
		options.setClickThrough(win, !enabled);
		layout();
		stylePage().catch(() => {});
		notify();
	}

	function showEditor() {
		position();
		setEditing(true);
		win.show();
		win.focus();
		options.changed();
	}

	function edit(targetId) {
		if (!ready) {
			pending = () => edit(targetId);
			return;
		}
		if (hiddenEditor) {
			hiddenEditor = false;
			showEditor();
			page.setAudioMuted(choosing);
			if (!targetId) return;
		}
		if (!editing || !win.isVisible()) wasVisible = win.isVisible();
		if (editing && win.isVisible() && !targetId) {
			position();
			win.focus();
			return;
		}
		showEditor();
		if (targetId || settings.source) load(targetId || settings.source);
		else choose();
	}

	function cancel() {
		if (!settings.source || !wasVisible) {
			win.close();
			return;
		}
		restoreOptions();
		shortcut(key);
		win.setBounds(options.validateSavedBounds(settings.bounds) || defaultBounds());
		setEditing(false);
		load(settings.source);
	}

	function toggle() {
		if (!ready) {
			pending = toggle;
			return;
		}
		if (!settings.source) return;
		if (win.isVisible()) {
			hiddenEditor = editing;
			page.setAudioMuted(true);
			win.hide();
		} else if (hiddenEditor) {
			edit();
			return;
		} else {
			position();
			const repositioned = !options.validateSavedBounds(settings.bounds);
			setEditing(repositioned);
			if (repositioned || options.isWaylandSession()) win.show();
			else win.showInactive();
			load(settings.source);
		}
		options.changed();
	}

	editor.ipc.on("game-overlay:action", (event, action, value) => {
		if (event.senderFrame !== editor.mainFrame || event.senderFrame.url !== EDITOR) return;
		if (action === "ready") {
			ready = true;
			pending?.();
			pending = null;
			return;
		}
		if (action === "layout") {
			[top, bottom] = value;
			layout();
			return;
		}
		if (!editing) return;
		switch (action) {
			case "done": return pin();
			case "cancel": return cancel();
			case "choose": return choose();
			case "retry": return load(source, true);
			case "custom": {
				const url = customLink(value);
				if (!url) {
					error = "Enter a web link or a local file:/// HTML link.";
					notify();
					return;
				}
				address = url;
				return load("custom");
			}
			case "source": return load(value);
			case "zoom":
				zoom = Math.max(50, Math.min(200, value));
				stylePage().catch(() => {});
				break;
			case "opacity":
				opacity = Math.max(20, Math.min(100, value));
				stylePage().catch(() => {});
				break;
			case "background":
				clearBackground = value === true;
				stylePage().catch(() => {});
				break;
			case "shortcut":
				if (SHORTCUTS.includes(value)) shortcut(value);
				notify();
				break;
			case "resize":
				win.setSize(Math.max(300, value[0]), Math.max(220, value[1]));
				break;
			case "reset":
				position(true);
				break;
		}
	});

	page.on("did-finish-load", () => {
		styleKey = null;
		stylePage().catch(() => {});
	});
	page.on("render-process-gone", () => {
		loaded = "";
		error = "Overlay stopped. Try again.";
		if (!editing && win.isVisible()) showEditor();
		notify();
	});
	win.on("resize", layout);
	const reposition = () => position();
	screen.on("display-removed", reposition);
	screen.on("display-metrics-changed", reposition);
	win.once("closed", () => {
		++loadId;
		screen.removeListener("display-removed", reposition);
		screen.removeListener("display-metrics-changed", reposition);
		if (registered) globalShortcut.unregister(registered);
		if (!page.isDestroyed()) page.close();
		options.closed();
	});
	editor.loadURL(EDITOR);
	return { window: win, status, edit, toggle, close: () => win.close() };
}

module.exports = { createGameOverlay };
