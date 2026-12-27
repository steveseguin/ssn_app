'use strict';

const { BrowserWindow } = require("electron");
const { validDesktopRequest } = require("./desktop-controls");

// Run only inside the registered Message Browser's own snapshot frame. Keep
// the archive and viewer preferences here, returning just the requested rows.
async function inspectSnapshot({ operation, query, limit = 20, format, timeframe = "all" }) {
	const ready = !!window.__ssappHistorySnapshotState?.active && historyOptions.retention === true &&
		typeof window.SSNChatRetention?.startExport === "function" && typeof readHostRetention === "function";
	if (!operation || operation === "status") return { ready };
	if (!ready) return null;

	if (operation === "export") {
		if (exportButton.disabled || filterDebounceHandle || isLoading) return null;
		// The normal Download handler reads both selections before its first await.
		const previousFormat = exportFormat.value;
		const previousTimeframe = exportTimeframe.value;
		try {
			exportFormat.value = format;
			exportTimeframe.value = timeframe;
			if (exportFormat.value !== format || exportTimeframe.value !== timeframe) return null;
			exportButton.click();
			return exportButton.disabled ? { requested: true, format, timeframe } : null;
		} finally {
			exportFormat.value = previousFormat;
			exportTimeframe.value = previousTimeframe;
		}
	}

	const archive = snapshotArchive;
	const rows = snapshotMessages;
	const retention = await window.SSNChatRetention.startExport(readHostRetention);
	const search = query?.trim().toLowerCase() || "";
	const messages = [];
	const template = document.createElement("template");
	function plain(value, max, textOnly) {
		const text = String(value ?? "").slice(0, 4096);
		if (textOnly) return text.slice(0, max);
		template.innerHTML = text;
		return template.content.textContent.slice(0, max);
	}

	// Large snapshots use oldest-first pages. Read backwards without disturbing
	// the visible browser's page cache, sort order, scroll position or filters.
	const pages = archive && { ...archive };
	const total = archive ? archive.count : rows.length;
	const scan = Math.min(total, 10000);
	let page = archive && Math.ceil(total / archive.pageSize);
	let scanned = 0;
	let truncated = total > scan;
	while (scanned < scan) {
		const batch = archive ? (await readSnapshotPage(pages, --page)).slice().reverse() : rows.slice(scanned, scanned + 256);
		if (!batch.length) return null;
		const candidates = batch.slice(0, scan - scanned);
		scanned += candidates.length;
		for (const row of await retention.filterRows(candidates)) {
			// Apply viewer opt-outs and quote removal before matching any text.
			if (!messageMatchesFilters(row, { search })) continue;
			if (messages.length === limit) {
				truncated = true;
				break;
			}
			messages.push({
				id: Number.isSafeInteger(row.id) ? row.id : String(row.id ?? "").slice(0, 100),
				timestamp: Number.isFinite(row.timestamp) ? row.timestamp : null,
				type: String(row.type ?? "").slice(0, 80),
				chatname: plain(row.chatname ?? row.username, 120),
				chatmessage: plain(row.chatmessage, 500, row.textonly)
			});
		}
		if (messages.length === limit && (truncated || scanned < scan)) {
			truncated = true;
			break;
		}
	}
	await retention.verify();
	if (archive !== snapshotArchive || rows !== snapshotMessages) return null;
	return { messages, truncated };
}

function snapshotFrame(win, owner) {
	if (!owner || win.isDestroyed() || win.webContents.getURL() !== owner.url) return null;
	return win.webContents.mainFrame.frames.find(frame => {
		if (frame.detached || !frame.url) return false;
		const url = new URL(frame.url);
		if (url.searchParams.get("ssappSnapshot") !== "1" || url.searchParams.get("ssapp") !== "1") return false;
		url.search = url.hash = "";
		return url.href === owner.historyPage;
	});
}

async function runChatHistoryControl(action, value, context) {
	const { settings, background, getOwner, active, openHistorySnapshot } = context;
	const failure = (code, message) => ({ ok: false, error: { code, message } });
	const unavailable = () => failure("TARGET_UNAVAILABLE", "Check the current session and reopen Chat History.");
	if (!validDesktopRequest(action, value)) return failure("INVALID_ARGUMENT", "Check the history options.");
	const { operation = "status", windowId } = value;
	try {
		const canOpen = !!(settings && background);
		if (operation === "open") {
			if (!canOpen) return unavailable();
			const unlimited = await settings.executeJavaScript("readSsappUnlimitedDBSetting()");
			if (!active() || settings.detached) return unavailable();
			const url = await openHistorySnapshot(settings, unlimited);
			if (!active()) return unavailable();
			const win = BrowserWindow.getAllWindows().find(win => getOwner(win.webContents)?.url === url);
			if (!win) return unavailable();
			return { ok: true, payload: { windowId: win.id, requested: true } };
		}

		const script = "(" + inspectSnapshot.toString() + ")(" + JSON.stringify(value) + ")";
		if (operation === "status") {
			const windows = [];
			for (const win of BrowserWindow.getAllWindows()) {
				const owner = getOwner(win.webContents);
				if (!owner || win.webContents.getURL() !== owner.url) continue;
				const frame = snapshotFrame(win, owner);
				const state = frame && await frame.executeJavaScript(script).catch(() => null);
				if (!win.isDestroyed()) windows.push({ windowId: win.id, ready: !!(background && state?.ready) });
			}
			if (!active()) return unavailable();
			return { ok: true, payload: { canOpen, windows } };
		}

		const win = BrowserWindow.fromId(windowId);
		if (!win || !background) return unavailable();
		const owner = getOwner(win.webContents);
		const frame = snapshotFrame(win, owner);
		if (!frame) return unavailable();
		const result = await frame.executeJavaScript(script);
		if (!result || !active() || frame !== snapshotFrame(win, owner)) return unavailable();
		return { ok: true, payload: { windowId, ...result } };
	} catch (_) {
		return unavailable();
	}
}

module.exports = { runChatHistoryControl };
