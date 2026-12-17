'use strict';

const http = require("node:http");

// Each X source gets a temporary listener only while its user signs in.
function setupXSignIn(contents, sourceUrl, shell) {
	let pending;

	function finish(code = "") {
		if (!pending) return;
		const current = pending;
		pending = null;
		clearTimeout(current.timer);
		current.server.close();
		if (current.resolve) current.resolve(code);
	}

	async function listen() {
		finish();
		const server = http.createServer({ requestTimeout: 5000 }, async (req, res) => {
			res.setHeader("Cache-Control", "no-store");
			res.setHeader("Content-Type", "text/plain; charset=utf-8");
			res.setHeader("Connection", "close");
			if (req.method !== "POST" || req.url !== "/x/return" || req.headers.host !== "127.0.0.1:" + login.port ||
				!login.resolve || pending !== login) {
				res.writeHead(404).end();
				return;
			}
			let body = "";
			try {
				for await (const chunk of req) {
					body += chunk;
					if (body.length > 512) break;
				}
			} catch (_) { return; }
			const params = new URLSearchParams(body);
			const code = params.get("code") || "";
			if (pending !== login || body.length > 512 || params.get("state") !== login.state || !/^[a-f0-9]{12}$/.test(code)) {
				res.writeHead(400).end("This sign-in does not match the open X source.");
				return;
			}
			res.end("Return to Social Stream Ninja. You can close this tab.");
			finish(code);
		});
		const login = pending = { server, timer: setTimeout(() => finish(), 320000) };
		await new Promise((resolve, reject) => {
			server.once("error", reject);
			server.listen(0, "127.0.0.1", resolve);
		});
		if (pending !== login) {
			server.close();
			return 0;
		}
		login.port = server.address().port;
		return login.port;
	}

	contents.ipc.handle("x-live-sign-in", async (event, action, value) => {
		if (event.senderFrame !== contents.mainFrame || contents.getURL() !== sourceUrl) return;
		if (action === "cancel") return finish();
		if (action === "listen") return listen();
		if (action !== "open" || !pending?.port || pending.resolve) return;
		const login = pending;
		const url = new URL(value);
		const state = url.searchParams.get("state");
		if (url.origin !== "https://x.com" || url.pathname !== "/i/oauth2/authorize" || url.username || url.password ||
			!state || !/^[A-Za-z0-9_-]{43}$/.test(state)) {
			finish();
			return;
		}
		login.state = state;
		const result = new Promise(resolve => { login.resolve = resolve; });
		try {
			await shell.openExternal(url.href);
		} catch (_) {
			if (pending === login) finish();
		}
		return result;
	});
	contents.on("did-start-navigation", (_event, _url, inPlace, mainFrame) => {
		if (mainFrame && !inPlace) finish();
	});
	contents.once("destroyed", () => finish());
}

module.exports = { setupXSignIn };
