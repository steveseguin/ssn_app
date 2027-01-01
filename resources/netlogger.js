'use strict';

(() => {
	const net = document.getElementById("net");
	const monitor = document.getElementById("monitor");
	const refresh = document.getElementById("refresh");
	const log = document.getElementById("log");
	const status = document.getElementById("status");
	let enabled = false;
	let active = null;
	let timer;
	let nets = [];
	let nextList = 0;
	let nextChat = 0;

	function show(state, label) {
		status.textContent = label;
		status.classList.toggle("error", state === "error");
		window.ninjafy.sendMessage(null, {
			wssStatus: { platform: "netlogger", status: "radio", state, message: active ? active.name + " · " + label : label }
		}, null, window.__SSAPP_TAB_ID__);
	}

	function field(node, tag) {
		return node.querySelector(tag)?.textContent.trim() || "";
	}

	async function request(method, params = {}) {
		const url = new URL("https://www.netlogger.org/api/" + method + ".php");
		url.search = new URLSearchParams(params);
		const response = await window.ninjafy.noCORSFetch({ url: url.href, timeout: 15000 });
		const xml = new DOMParser().parseFromString(response.data || "", "application/xml").documentElement;
		const code = parseInt(field(xml, "ResponseCode"), 10) || response.status;
		if (response.status === 429 || code === 429) throw new Error("NetLogger rate limit. Retrying in a minute.");
		// A valid empty AIM poll has a 404 response code and an unchanged cursor.
		if (xml.nodeName !== "NetLoggerXML" || xml.querySelector("Error") ||
			(code !== 200 && !(code === 404 && field(xml, "AIMMessageCount") === "0"))) {
			throw new Error("NetLogger unavailable. Retrying in a minute.");
		}
		return xml;
	}

	async function listNets() {
		nextList = Date.now() + 60000;
		const xml = await request("GetActiveNets");
		const list = [];
		for (const server of xml.querySelectorAll("ServerList > Server")) {
			for (const entry of server.querySelectorAll("Net")) {
				const name = field(entry, "NetName");
				const host = field(server, "ServerName");
				if (!name || !host) continue;
				const key = JSON.stringify([host, name, field(entry, "Date")]);
				const label = [field(entry, "AltNetName") || name, field(entry, "Frequency"), field(entry, "Mode")];
				list.push({ key, name, host, label: label.filter(Boolean).join(" · ") });
			}
		}
		return list.sort((a, b) => a.label.localeCompare(b.label));
	}

	function renderNets() {
		const previous = net.value;
		net.length = 1;
		for (const item of nets) net.add(new Option(item.label, item.key));
		net.value = nets.some(item => item.key === previous) ? previous : "";
		monitor.disabled = !net.value;
	}

	async function refreshList() {
		refresh.disabled = net.disabled = monitor.disabled = true;
		show("info", "Loading active nets...");
		try {
			nets = await listNets();
			show("info", nets.length ? "Choose a net to monitor." : "No active nets. Retrying in a minute.");
		} catch (error) {
			nets = [];
			show("error", error.message);
		}
		renderNets();
		net.disabled = !nets.length;
		timer = setTimeout(() => {
			refresh.disabled = false;
			if (!nets.length) refreshList();
		}, Math.max(0, nextList - Date.now()));
	}

	function stop() {
		clearTimeout(timer);
		active = null;
		monitor.textContent = "Monitor";
		net.disabled = false;
		refresh.hidden = false;
		refresh.disabled = Date.now() < nextList;
		if (refresh.disabled) timer = setTimeout(() => { refresh.disabled = false; }, nextList - Date.now());
		renderNets();
		show("info", "Monitoring stopped.");
	}

	function display(row, history) {
		const name = field(row, "Callsign");
		const text = field(row, "Message");
		if (!text) return;
		const line = document.createElement("div");
		const stamp = document.createElement("time");
		stamp.textContent = field(row, "aim_time").slice(11, 16);
		stamp.title = field(row, "aim_time") + " UTC";
		const author = document.createElement("b");
		author.textContent = name;
		line.append(stamp, " ", author, ": ", text);
		log.append(line);
		if (log.childElementCount > 300) log.firstElementChild.remove();
		if (history || !enabled) return;
		// Forward only the visible message, callsign and public message identity.
		const message = {
			type: "netlogger", chatname: name, chatmessage: text, textonly: true,
			meta: { messageId: active.host + ":" + field(row, "id") }
		};
		chrome.runtime.sendMessage(null, { message }, () => {});
	}

	async function poll(session) {
		if (active !== session) return;
		try {
			if (Date.now() >= nextList) {
				const current = await listNets();
				if (active !== session) return;
				nets = current;
				if (!nets.some(item => item.key === session.key)) {
					stop();
					show("info", "Net ended. Choose another net.");
					return;
				}
			}
			nextChat = Date.now() + 20000;
			const history = session.cursor === null;
			const xml = await request("GetAIM", {
				ServerName: session.host, NetName: session.name, id: history ? -100 : session.cursor
			});
			if (active !== session) return;
			const aim = xml.querySelector("AIMTranscript");
			if (!aim || field(aim, "NetName") !== session.name || field(aim, "ServerName") !== session.host) {
				throw new Error("NetLogger returned a different net. Retrying in a minute.");
			}
			const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 30;
			const entries = [...aim.querySelectorAll("AIMEntry")].sort((a, b) => field(a, "id") - field(b, "id"));
			for (const entry of entries) {
				const id = Number(field(entry, "id"));
				if (!Number.isSafeInteger(id) || id <= session.cursor) continue;
				display(entry, history);
				session.cursor = id;
			}
			session.cursor = Math.max(session.cursor || 0, Number(field(aim, "AIMNextRequestID")) || 0);
			if (atBottom || history) log.scrollTop = log.scrollHeight;
			show("connected", "Monitoring · Updates every 20 seconds");
		} catch (error) {
			if (active !== session) return;
			nextChat = Date.now() + 60000;
			show("error", error.message);
		}
		timer = setTimeout(() => poll(session), Math.max(0, nextChat - Date.now()));
	}

	net.onchange = () => {
		monitor.disabled = !net.value;
		log.replaceChildren();
		log.dataset.empty = "New messages go to SSN. Earlier messages stay here.";
	};
	document.querySelector("form").onsubmit = event => {
		event.preventDefault();
		if (active) return stop();
		const selected = nets.find(item => item.key === net.value);
		if (net.disabled || !selected) return;
		clearTimeout(timer);
		const session = active = { ...selected, cursor: null };
		monitor.textContent = "Stop";
		net.disabled = refresh.hidden = true;
		log.replaceChildren();
		log.dataset.empty = "Waiting for AIM messages...";
		const wait = nextChat - Date.now();
		show("info", wait > 0 ? "Waiting for the next NetLogger update..." : "Connecting...");
		timer = setTimeout(() => poll(session), Math.max(wait, 0));
	};
	refresh.onclick = refreshList;
	window.addEventListener("pagehide", () => {
		active = null;
		clearTimeout(timer);
	});
	function updateState(settings) {
		if (typeof settings?.state === "boolean") enabled = settings.state;
	}
	window.ninjafy.exposeDoSomethingInWebApp((request, sender, respond) => {
		updateState(request);
		respond(false);
	});
	window.ninjafy.sendMessage(null, { getSettings: true }, updateState);
	refreshList();
})();
