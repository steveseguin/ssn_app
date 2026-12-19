"use strict";

const path = require("path");

const RESTRICT_MOCK_PAGE_IPC_FLAG = "__ssappRestrictMockPageIpc";

// Kick's normal sign-in page needs the lighter Kasada setup, while Google needs
// the fuller browser mocks. Preloads run again for every top-level navigation,
// so one BrowserWindow can safely support both routes.
const isGoogleSignIn = location.hostname.toLowerCase() === "accounts.google.com";

if (isGoogleSignIn) {
	const nodeProcess = process;
	nodeProcess[RESTRICT_MOCK_PAGE_IPC_FLAG] = true;
	try {
		require(path.join(__dirname, "preload-mock.js"));
	} finally {
		delete nodeProcess[RESTRICT_MOCK_PAGE_IPC_FLAG];
	}
} else {
	require(path.join(__dirname, "preload-kasada.js"));
	if (window === window.top && (location.origin === "https://kick.com" || location.origin === "https://www.kick.com")) {
		require("electron").ipcRenderer.once("kick-signin-help", (_event, help) => watchKickSignIn(help));
	}
}

function watchKickSignIn(help) {
	const submitSelector = '[data-testid="login-submit"]';
	const googleSignIn = location.origin + "/socialite/google";
	const noticeId = "ssapp-kick-signin-help";

	function showHelp(submit) {
		if (document.getElementById(noticeId)) return;
		const notice = document.createElement("aside");
		notice.id = noticeId;
		notice.setAttribute("role", "alert");
		notice.lang = help.language;
		notice.dir = help.language === "ar" ? "rtl" : "ltr";
		notice.style.cssText = "position:relative;box-sizing:border-box;padding:10px 12px;" +
			"padding-inline-end:36px;border:1px solid #665334;border-radius:8px;background:#2b261f;" +
			"color:#f0eae1;text-align:start;font:14px/1.4 system-ui,sans-serif;text-wrap:pretty";
		const title = document.createElement("strong");
		title.style.cssText = "display:block;color:#ffcf80;margin-bottom:3px";
		title.textContent = help.title;
		const close = document.createElement("button");
		close.type = "button";
		close.title = help.close;
		close.setAttribute("aria-label", help.close);
		close.textContent = "×";
		close.style.cssText = "position:absolute;inset-inline-end:4px;top:4px;width:30px;height:30px;padding:0;" +
			"color:inherit;background:transparent;border:0;cursor:pointer;font:20px/1 system-ui";
		close.addEventListener("click", () => notice.remove());
		notice.append(title, help.message, close);
		if (submit) {
			(submit.form || submit).after(notice);
			notice.scrollIntoView({ block: "nearest" });
		} else {
			// Keep the tip available if the login dialog has already closed.
			notice.style.cssText += ";position:fixed;top:8px;left:50%;transform:translateX(-50%);" +
				"width:min(408px,94vw);z-index:2147483647";
			document.body.append(notice);
			setTimeout(() => notice.remove(), 20000);
		}
	}

	// Only Kick's sign-in result matters. Background requests can fail even during a successful login.
	const requests = new PerformanceObserver(list => {
		for (const entry of list.getEntries()) {
			if (entry.initiatorType !== "fetch" && entry.initiatorType !== "xmlhttprequest") continue;
			if (entry.name !== googleSignIn && !entry.name.startsWith(googleSignIn + "?")) continue;
			if (entry.responseStatus === 400) showHelp(document.querySelector(submitSelector));
			if (entry.responseStatus >= 200 && entry.responseStatus < 300) document.getElementById(noticeId)?.remove();
		}
	});
	requests.observe({ type: "resource", buffered: true });

	// Kick also reports a rate limit as a toast after a regular form submission.
	let toastObserver, timeout;
	function stopWatchingToasts() {
		toastObserver?.disconnect();
		toastObserver = null;
		clearTimeout(timeout);
	}

	document.addEventListener("submit", event => {
		const submit = event.target.querySelector?.(submitSelector);
		if (!submit) return;
		document.getElementById(noticeId)?.remove();
		stopWatchingToasts();
		toastObserver = new MutationObserver(records => {
			for (const record of records) {
				const changed = record.type === "characterData" ? [record.target] : record.addedNodes;
				for (const node of changed) {
					if (!node.textContent?.includes("Too many attempts. Please try again later")) continue;
					stopWatchingToasts();
					if (submit.isConnected) showHelp(submit);
					return;
				}
			}
		});
		for (const region of document.querySelectorAll("#toaster-notifications, section[aria-live]")) {
			toastObserver.observe(region, { childList: true, subtree: true, characterData: true });
		}
		timeout = setTimeout(stopWatchingToasts, 12000);
	}, true);
}
