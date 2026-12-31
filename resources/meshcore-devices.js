'use strict';

const { dialog } = require("electron");
const prompt = require("electron-prompt");

const radioSessions = new WeakMap();

function activeRadio(view) {
	return !view.isDestroyed() && view.args?.platform === "meshcore" && !view.args.wss &&
		/^https:\/\/meshcast\.ca\/app\/(?:index\.html)?(?:[?#]|$)/.test(view.webContents.getURL());
}

async function choose(view, devices, bluetooth) {
	const title = bluetooth ? "MeshCore Bluetooth" : "MeshCore USB Serial";
	if (!devices.length) {
		await dialog.showMessageBox(view, {
			title, message: bluetooth ? "No MeshCore radios found. Check Bluetooth and try again." :
				"No serial ports found. Connect your radio with a USB data cable and try again.",
		});
		return "";
	}
	const selectOptions = {};
	devices.forEach((device, index) => {
		selectOptions[index] = bluetooth ? device.deviceName || "Bluetooth radio " + (index + 1) :
			[device.portName, device.displayName].filter(Boolean).join(" - ");
	});
	const index = await prompt({
		title, label: "Choose your companion radio", type: "select", selectOptions,
		width: 440, height: 190, buttonLabels: { ok: "Connect" },
	}, view);
	const device = devices[index];
	return device && activeRadio(view) ? (bluetooth ? device.deviceId : device.portId) : "";
}

async function pair(view, details) {
	const title = "Pair MeshCore radio";
	if (details.pairingKind === "providePin") {
		const pin = await prompt({
			title, label: "Bluetooth PIN", inputAttrs: { type: "password", autocomplete: "off" }, height: 190,
		}, view);
		return pin ? { confirmed: true, pin } : { confirmed: false };
	}
	if (!["confirm", "confirmPin"].includes(details.pairingKind)) return { confirmed: false };
	const { response } = await dialog.showMessageBox(view, {
		title, message: details.pairingKind === "confirmPin" ? "Does the radio show " + details.pin + "?" : "Pair this radio?",
		buttons: ["Cancel", "Pair"], defaultId: 0, cancelId: 0,
	});
	return { confirmed: response === 1 };
}

function attachMeshCoreDevices(view) {
	const web = view.webContents;
	const session = web.session;
	let scan;
	// Electron repeats this event as devices arrive. Show one picker per request.
	web.on("select-bluetooth-device", (event, devices, callback) => {
		event.preventDefault();
		if (!activeRadio(view)) return callback("");
		if (!scan) {
			const request = scan = { callback, devices };
			request.timer = setTimeout(async () => {
				if (scan !== request) return;
				let id = "";
				if (activeRadio(view)) id = await choose(view, request.devices, true).catch(() => "");
				if (scan !== request) return;
				scan = null;
				request.callback(request.devices.some(device => device.deviceId === id) ? id : "");
			}, 4000);
		}
		scan.devices = devices;
		scan.callback = callback;
	});

	// Serial and pairing events belong to the session, which can contain other sources.
	let radios = radioSessions.get(session);
	if (!radios) {
		radios = new Set();
		radioSessions.set(session, radios);
		if (process.platform !== "darwin") {
			session.setBluetoothPairingHandler((details, callback) => {
				const owner = [...radios].find(win => activeRadio(win) && win.webContents.mainFrame === details.frame);
				if (!owner) return callback({ confirmed: false });
				pair(owner, details).then(result => {
					callback(activeRadio(owner) && owner.webContents.mainFrame === details.frame ? result : { confirmed: false });
				}, () => callback({ confirmed: false }));
			});
		}
	}
	radios.add(view);
	function selectSerial(event, ports, contents, callback) {
		if (contents !== web || !activeRadio(view)) return;
		event.preventDefault();
		choose(view, ports, false).then(callback, () => callback(""));
	}
	session.on("select-serial-port", selectSerial);

	function cancelScan() {
		if (!scan) return;
		const request = scan;
		scan = null;
		clearTimeout(request.timer);
		request.callback("");
	}
	web.on("did-start-navigation", (_event, _url, inPlace, mainFrame) => {
		if (mainFrame && !inPlace) cancelScan();
	});
	web.once("destroyed", () => {
		session.removeListener("select-serial-port", selectSerial);
		radios.delete(view);
		if (!radios.size) {
			if (process.platform !== "darwin") session.setBluetoothPairingHandler(null);
			radioSessions.delete(session);
		}
		cancelScan();
	});
}

module.exports = { attachMeshCoreDevices };
