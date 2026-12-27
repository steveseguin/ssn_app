'use strict';

const $ = id => document.getElementById(id);
const { send, listen } = window.heartRate;
const preview = createHeartRateDisplay($("preview"));
const picker = $("picker");
const pair = $("pair");
const connect = $("connect");
const style = () => document.querySelector("input[name=style]:checked").value;
let state = { phase: "idle", name: "", bpm: null };
let scanTimeout, copyTimeout, stopping, stopped = false;
const sensor = createHeartRateSensor({
	onState(next) {
		if (state.phase === "choosing" && next.phase !== "choosing") {
			clearTimeout(scanTimeout);
			picker.close();
			if (next.phase === "idle" && !stopped && !next.message) next.message = "Check Bluetooth and try again.";
		}
		state = next;
		if (state.phase === "reconnecting" || state.phase === "idle") pair.close("cancel");
		$("polar").hidden = !state.h10;
		if (style() === "ecg" && (!state.h10 || state.ecg === "unavailable")) {
			$("heart").checked = true;
		}
		render();
	},
	onEcg(packet) {
		if (style() !== "ecg" || !state.bpm) return;
		preview(packet);
		send("ecg", packet);
	},
});

function render() {
	const idle = state.phase === "idle";
	connect.textContent = idle ? "Connect strap" : "Disconnect";
	connect.classList.toggle("primary", idle);
	$("strap").textContent = state.name || "Bluetooth heart rate";
	let status = state.message || ({
		idle: "No strap connected", choosing: "Searching...", connecting: "Connecting...",
		live: "Connected", reconnecting: "Reconnecting...",
	})[state.phase];
	if (state.phase === "reconnecting" && state.message) status = "Reconnecting... " + state.message;
	if (state.ecg === "starting") status = "Starting ECG...";
	if (state.ecg === "unavailable" && !state.message) status = "ECG unavailable. Select ECG to retry.";
	if ($("connection").textContent !== status) $("connection").textContent = status;
	$("mode").textContent = idle ? "Sample" : state.bpm ? "Live" : "Waiting";
	$("mode").classList.toggle("live", !!state.bpm);
	const reading = { bpm: state.bpm, style: style(), color: $("color").value, background: $("background").checked };
	if (reading.style === "trend" && state.bpm) reading.trend = state.trend;
	// A sample belongs only on the setup page. Never send it to a game or OBS.
	if (idle) {
		preview({ ...reading, bpm: 78, sample: true });
	} else {
		preview(reading);
	}
	send("reading", reading);
}

function stop() {
	if (stopping) return stopping;
	stopped = true;
	clearTimeout(scanTimeout);
	send("choose", "");
	send("pair", { confirmed: false });
	connect.disabled = true;
	stopping = sensor.disconnect().finally(() => {
		connect.disabled = false;
		stopping = null;
	});
	return stopping;
}

function start() {
	stopped = false;
	$("devices").replaceChildren();
	$("search").hidden = false;
	$("search").textContent = "Searching for nearby heart rate monitors...";
	picker.showModal();
	// Discovery can take more than 30 seconds on Windows. Only time out an empty picker.
	scanTimeout = setTimeout(async () => {
		if ($("devices").childElementCount) return;
		await stop();
		$("connection").textContent = "Wear the strap, check Bluetooth and try again.";
	}, 60000);
	sensor.connect();
	if (state.phase !== "choosing") {
		clearTimeout(scanTimeout);
		picker.close();
	}
}

connect.onclick = () => state.phase === "idle" ? start() : stop();
picker.oncancel = event => { event.preventDefault(); stop(); };
$("cancel").onclick = stop;
function showDevices(devices) {
	if (!picker.open) return;
	const list = $("devices");
	for (const button of [...list.children]) {
		if (!devices.some(d => d.deviceId === button.value)) button.remove();
	}
	for (const { deviceId, deviceName } of devices) {
		let button = [...list.children].find(item => item.value === deviceId);
		if (!button) {
			button = document.createElement("button");
			button.value = deviceId;
			button.onclick = () => send("choose", deviceId);
			list.append(button);
		}
		button.textContent = deviceName || "Heart rate monitor";
	}
	$("search").hidden = !!devices.length;
}

pair.onclose = () => {
	const confirmed = pair.returnValue === "confirm";
	send("pair", { confirmed, ...(confirmed && !$("pin").hidden && { pin: $("pin").value }) });
	$("pin").value = "";
};

function saveAppearance(changeStyle) {
	if (changeStyle) sensor.setEcgEnabled(style() === "ecg");
	render();
	send("appearance");
}
$("styles").onchange = () => saveAppearance(true);
$("color").oninput = render;
$("color").onchange = $("background").onchange = () => saveAppearance(false);

function gameSettings() {
	return { width: $("width").valueAsNumber, locked: $("lock").checked };
}
function showGame() { send("game", gameSettings()); }
$("game").onclick = () => $("position").hidden ? showGame() : send("game", null);
$("width").oninput = $("lock").onchange = showGame;
$("copy").onclick = () => send("copy");
$("revoke").onclick = () => send("revoke");

// The user chooses the strap and handles pairing in the setup window. Only
// expose the current reading and controls, never the PIN, device IDs or trace.
window.controlHeartRate = async value => {
	const { operation } = value;
	if (operation === "connect" && stopping) return { error: "Wait for the strap to disconnect." };
	if (operation === "connect" && state.phase === "idle") {
		start();
		if (state.phase === "idle") return { error: state.message || "Check Bluetooth and try again." };
	}
	if (operation === "disconnect") await stop();
	if (operation === "configure" || operation === "showGame") {
		if (value.style === "ecg" && !state.h10) return { error: "Connect a Polar H10 before selecting ECG." };
		if (value.style) $(value.style).checked = true;
		if (value.color) $("color").value = value.color;
		if ("background" in value) $("background").checked = value.background;
		if ("width" in value) $("width").value = value.width;
		if ("locked" in value) $("lock").checked = value.locked;
		if (value.style || value.color || "background" in value) saveAppearance(!!value.style);
	}
	return {
		phase: state.phase, name: state.name, bpm: state.bpm, h10: !!state.h10, ecg: state.ecg || "off",
		style: style(), color: $("color").value, background: $("background").checked, game: gameSettings(),
		humanActionRequired: picker.open || pair.open,
	};
};

listen(async (type, value) => {
	switch (type) {
		case "devices": showDevices(value); break;
		case "appearance":
			if (["heart", "trend", "bpm"].includes(value?.style)) {
				$(value.style).checked = true;
				$("color").value = value.color;
				$("background").checked = !!value.background;
			}
			render();
			break;
		case "pair":
			pair.returnValue = "cancel";
			$("pin").hidden = value.kind !== "providePin";
			$("pin").required = !$("pin").hidden;
			$("confirmation").textContent = value.kind === "confirmPin" ? "Confirm PIN " + value.pin :
				value.kind === "providePin" ? "Enter the strap's PIN." : "Pair with " + state.name + "?";
			pair.showModal();
			break;
		case "width": $("width").value = value; break;
		case "game":
			$("position").hidden = !value;
			$("game").querySelector("span").textContent = value ? "Close overlay" : "Open over gameplay";
			break;
		case "obs":
			$("obs").hidden = value === null;
			$("sharing").textContent = value === "busy" ? "OBS port 17780 unavailable" :
				value === 0 ? "Waiting for OBS" : value + (value === 1 ? " overlay connected" : " overlays connected");
			break;
		case "copied": {
			const label = $("copy").querySelector("span");
			label.textContent = "Link copied";
			clearTimeout(copyTimeout);
			copyTimeout = setTimeout(() => { label.textContent = "Copy OBS link"; }, 1600);
			break;
		}
		case "closing":
			await stop();
			send("closed");
			break;
	}
});
window.addEventListener("pagehide", stop);
