'use strict';

(() => {
	const el = id => document.getElementById(id);
	const channel = el("channel");
	const replies = el("replies");
	const message = el("message");
	const log = el("log");
	const devices = el("devices");
	const start = el("start");
	// Session-only history. Restoring a conversation never replays it into SSN.
	const conversations = new Map();
	let chat = null;
	let radio = null;
	let choosing = false;
	let enabled = false;
	let sending = false;
	let replyId = "";

	function status(text, error = false) {
		el("status").textContent = text;
		el("status").classList.toggle("error", error);
	}

	function sourceStatus(state, message) {
		window.ninjafy.sendMessage(null, {
			wssStatus: { platform: "lora", status: "radio", state, message }
		}, null, window.__SSAPP_TAB_ID__);
	}

	function showSelection() {
		start.disabled = !channel.value;
		status(radio.meshCore ? "Start chat clears the entire radio inbox, including direct messages. SSN shows only new messages from this channel." :
			"Select a channel and start chat to share new messages with SSN.");
		const step = channel.value ? channel.selectedOptions[0].text + " · Ready to start" : "Connected · Choose a channel";
		sourceStatus("info", el("device").textContent + " · " + step);
	}

	function disableReplies() {
		replies.checked = false;
		replyId = "";
	}

	function updateInput() {
		const length = encoder.encode(message.value.trim()).length;
		const limit = radio?.limit || 0;
		el("count").textContent = length + "/" + limit;
		el("count").classList.toggle("error", length > limit);
		el("send").disabled = sending || !length || length > limit;
		channel.disabled = sending;
		message.disabled = sending;
	}

	function resetChat() {
		if (chat) chat.draft = message.value;
		chat = null;
		disableReplies();
		start.hidden = false;
		start.disabled = true;
		el("replyOption").hidden = true;
		message.value = "";
		log.replaceChildren();
		el("chat").hidden = true;
		sending = false;
		updateInput();
	}

	function clearPicker() {
		choosing = false;
		devices.hidden = el("cancel").hidden = true;
		devices.replaceChildren();
	}

	function choose(id) {
		clearPicker();
		if (id) {
			status("Connecting...");
			sourceStatus("info", "Connecting...");
		}
		window.radioPicker.choose(id);
	}

	window.radioPicker.onDevices(list => {
		if (!choosing) return;
		if (choosing === "usb" && !list.length) status("No ports found. Connect a USB data cable and try again.", true);
		devices.hidden = el("cancel").hidden = false;
		for (const button of Array.from(devices.children)) {
			if (!list.some(device => device.id === button.value)) button.remove();
		}
		list.forEach(({ id, name }, index) => {
			let button = Array.from(devices.children).find(entry => entry.value === id);
			if (!button) {
				button = document.createElement("button");
				button.value = id;
				button.onclick = () => choose(id);
				devices.append(button);
			}
			button.textContent = name || "Radio " + (index + 1);
		});
	});
	el("cancel").onclick = () => choose("");

	async function disconnect(error, cancelled = false) {
		const previous = radio;
		if (!previous) return;
		radio = null;
		clearPicker();
		resetChat();
		channel.length = 1;
		el("channels").hidden = el("disconnect").hidden = true;
		el("device").textContent = "LoRa radio";
		status(error?.message || (cancelled ? "Connect a MeshCore or Meshtastic radio." : "Disconnected."), !!error);
		const label = previous.name ? previous.name + " · " : "";
		sourceStatus(error ? "error" : "info", label + (error?.message || "Disconnected"));
		await previous.close();
		el("connect").hidden = false;
	}

	function appendRow({ name, text, time }) {
		const row = document.createElement("div");
		const author = document.createElement("b");
		const stamp = document.createElement("time");
		stamp.textContent = time;
		author.textContent = name;
		row.append(stamp, " ", author, ": ", text);
		log.append(row);
	}

	function display(name, text) {
		const atBottom = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
		const row = { name, text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
		chat.rows.push(row);
		if (chat.rows.length > 300) chat.rows.shift();
		appendRow(row);
		if (log.childElementCount > 300) log.firstElementChild.remove();
		if (atBottom) log.scrollTop = log.scrollHeight;
	}

	function receive(name, text, id) {
		if (!chat || !text.trim()) return;
		display(name, text);
		if (!enabled) return;
		const data = { type: "lora", chatname: name, chatmessage: text, textonly: true };
		if (id) data.meta = { messageId: id };
		chrome.runtime.sendMessage(null, { message: data }, () => {});
	}

	async function connect(bluetooth) {
		if (radio) return;
		choosing = bluetooth ? "bluetooth" : "usb";
		el("connect").hidden = true;
		status(bluetooth ? "Select a radio. Scanning for Bluetooth devices..." : "Choose a USB port.");
		sourceStatus("info", bluetooth ? "Scanning for Bluetooth radios..." : "Choose a USB port");
		const current = radio = new LoRaRadio(el("protocol").value, receive, error => {
			if (radio === current) disconnect(error);
		});
		try {
			await current.open(bluetooth, text => {
				if (choosing) clearPicker();
				status(text);
			});
			if (radio !== current) return;
			el("device").textContent = current.name || el("protocol").selectedOptions[0].text;
			for (const [slot, name] of current.channels) channel.add(new Option(slot + " - " + name, slot));
			el("channels").hidden = el("disconnect").hidden = false;
			showSelection();
			channel.focus();
		} catch (error) {
			if (radio === current) {
				if (error.name === "NotFoundError" && !current.device && !current.port) disconnect(null, true);
				else disconnect(error);
			}
		}
	}

	async function transmit(text, local) {
		text = text.trim();
		if (!radio || !chat || sending || radio.slot === null || !text || text.includes("\0")) {
			return { ok: false, error: sending ? "Radio busy. Wait for the current message." : "Message not sent." };
		}
		if (encoder.encode(text).length > radio.limit) {
			const error = "Message exceeds " + radio.limit + " bytes.";
			status(error, true);
			return { ok: false, error };
		}
		const current = radio;
		const unknown = { ok: false, error: "No radio confirmation. Check the radio before sending again." };
		sending = true;
		updateInput();
		try {
			const accepted = await current.send(text);
			if (radio !== current) return unknown;
			if (accepted) {
				if (local) message.value = "";
				display("You", text);
				status("Sent to radio.");
				return { ok: true };
			}
			const error = "Radio rejected the message.";
			status(error, true);
			return { ok: false, error };
		} catch (error) {
			if (radio === current) disconnect(error);
			return unknown;
		} finally {
			if (radio === current) {
				sending = false;
				updateInput();
				if (local) message.focus();
			}
		}
	}

	el("bluetooth").onclick = () => connect(true);
	el("usb").onclick = () => connect(false);
	el("disconnect").onclick = () => disconnect();
	window.addEventListener("pagehide", () => disconnect());
	channel.onchange = () => {
		radio.select(null);
		resetChat();
		showSelection();
	};
	start.onclick = async () => {
		if (!radio || !channel.value || start.disabled || chat) return;
		const slot = Number(channel.value);
		const current = radio;
		channel.disabled = start.disabled = true;
		const key = JSON.stringify([current.nodeId, slot, current.channels.get(slot)]);
		chat = conversations.get(key) || { draft: "", rows: [] };
		conversations.set(key, chat);
		message.value = chat.draft;
		chat.rows.forEach(appendRow);
		if (current.meshCore) {
			status("Reading radio inbox...");
			sourceStatus("info", el("device").textContent + " · Reading radio inbox...");
		}
		await current.select(slot);
		if (radio !== current) return;
		start.hidden = true;
		el("chat").hidden = el("replyOption").hidden = false;
		replies.disabled = !enabled;
		updateInput();
		log.scrollTop = log.scrollHeight;
		status("Connected");
		sourceStatus("connected", el("device").textContent + " · " + channel.selectedOptions[0].text);
		message.focus();
	};
	message.oninput = updateInput;
	document.querySelector("form").onsubmit = event => {
		event.preventDefault();
		transmit(message.value, true);
	};
	replies.onchange = () => {
		replyId = replies.checked ? crypto.randomUUID() : "";
	};

	function updateState(settings) {
		if (typeof settings?.state !== "boolean") return;
		enabled = settings.state;
		replies.disabled = !enabled;
		if (!enabled) disableReplies();
	}
	window.ninjafy.exposeDoSomethingInWebApp((request, sender, respond) => {
		if (request === "getSource") return respond("lora");
		const allowed = enabled && radio && radio.slot !== null && replies.checked && replyId;
		if (request === "getRadioReplyChannel") {
			return respond(allowed ? { id: replyId, label: channel.selectedOptions[0].text } : false);
		}
		if (request?.type === "LORA_DOCK_REPLY") {
			if (!allowed || request.replyId !== replyId || typeof request.message !== "string") {
				return respond({ ok: false, error: "Radio channel changed or replies are off. Choose the channel again." });
			}
			return transmit(request.message, false).then(respond);
		}
		updateState(request);
		respond(false);
	});
	window.ninjafy.sendMessage(null, { getSettings: true }, updateState);
	sourceStatus("info", "Disconnected");
})();
