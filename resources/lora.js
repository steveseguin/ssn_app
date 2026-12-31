'use strict';

(() => {
	const el = id => document.getElementById(id);
	const channel = el("channel");
	const replies = el("replies");
	const message = el("message");
	const log = el("log");
	const devices = el("devices");
	let radio = null;
	let choosing = false;
	let enabled = false;
	let sending = false;
	let replyId = "";

	function status(text, error = false) {
		el("status").textContent = text;
		el("status").classList.toggle("error", error);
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
		replies.checked = false;
		replies.disabled = true;
		replyId = "";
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
		status("Connecting...");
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

	async function disconnect(error) {
		const previous = radio;
		if (!previous) return;
		radio = null;
		clearPicker();
		resetChat();
		channel.length = 1;
		el("channels").hidden = el("disconnect").hidden = true;
		el("device").textContent = "LoRa radio";
		status(error?.message || "Disconnected.", !!error);
		await previous.close();
		el("connect").hidden = false;
	}

	function display(name, text) {
		const row = document.createElement("div");
		const author = document.createElement("b");
		const time = document.createElement("time");
		const atBottom = log.scrollTop + log.clientHeight >= log.scrollHeight - 30;
		time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
		author.textContent = name;
		row.append(time, " ", author, ": ", text);
		log.append(row);
		if (log.childElementCount > 300) log.firstElementChild.remove();
		if (atBottom) log.scrollTop = log.scrollHeight;
	}

	function receive(name, text, id) {
		if (!text.trim()) return;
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
			status(current.meshCore ? "Selecting a channel empties the radio inbox, including DMs. SSN shares only new messages on that channel." :
				"Select a channel to share new messages with SSN.");
			channel.focus();
		} catch (error) {
			if (radio === current) disconnect(error.name === "NotFoundError" ? new Error("No device selected.") : error);
		}
	}

	async function transmit(text, local) {
		text = text.trim();
		if (!radio || sending || radio.slot === null || !text || text.includes("\0")) return false;
		if (encoder.encode(text).length > radio.limit) {
			status("Message exceeds " + radio.limit + " bytes.", true);
			return false;
		}
		const current = radio;
		sending = true;
		updateInput();
		try {
			const accepted = await current.send(text);
			if (radio !== current) return false;
			if (accepted) {
				if (local) message.value = "";
				display("You", text);
				status("Sent to radio.");
			} else status("Radio rejected the message.", true);
			return accepted;
		} catch (error) {
			if (radio === current) disconnect(error);
			return false;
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
	channel.onchange = async () => {
		resetChat();
		const slot = channel.value === "" ? null : Number(channel.value);
		const current = radio;
		channel.disabled = true;
		if (current.meshCore && !current.synced && slot !== null) status("Reading radio inbox...");
		await current.select(slot);
		if (radio !== current) return;
		channel.disabled = false;
		if (slot === null) return status("Select a channel to share new messages with SSN.");
		el("chat").hidden = replies.disabled = false;
		status("Connected");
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
		if (typeof settings?.state === "boolean") enabled = settings.state;
	}
	window.ninjafy.exposeDoSomethingInWebApp((request, sender, respond) => {
		if (request === "getSource") return respond("lora");
		const allowed = enabled && radio && radio.slot !== null && replies.checked && replyId;
		if (request === "getRadioReplyChannel") {
			return respond(allowed ? { id: replyId, label: channel.selectedOptions[0].text } : false);
		}
		if (request?.type === "LORA_DOCK_REPLY" && allowed && request.channel === replyId &&
			typeof request.message === "string") {
			return transmit(request.message, false).then(respond);
		}
		updateState(request);
		respond(false);
	});
	window.ninjafy.sendMessage(null, { getSettings: true }, updateState);
})();
