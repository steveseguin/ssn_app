'use strict';

const { dialog } = require("electron");
const prompt = require("electron-prompt");

const radioSessions = new WeakMap();

function activeRadio(view) {
	return !view.isDestroyed() && view.webContents.getURL() === view.args.url;
}

async function pair(view, details) {
	const title = "Pair LoRa radio";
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

function attachRadioDevices(view) {
	const web = view.webContents;
	const session = web.session;
	let selection;
	function showDevices(devices, callback) {
		selection = { callback, ids: new Set(devices.map(device => device.id)) };
		web.send("lora:devices", devices);
	}
	function choose(id) {
		const pending = selection;
		selection = null;
		if (pending) pending.callback(pending.ids.has(id) ? id : "");
	}
	web.ipc.on("lora:choose", (event, id) => {
		if (activeRadio(view) && event.senderFrame === web.mainFrame) choose(id);
	});
	// Electron updates this list as each advertisement arrives. Keep it live until the user chooses.
	web.on("select-bluetooth-device", (event, devices, callback) => {
		event.preventDefault();
		if (!activeRadio(view)) return callback("");
		showDevices(devices.map(({ deviceId, deviceName }) => ({ id: deviceId, name: deviceName })), callback);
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
		showDevices(ports.map(port => ({
			id: port.portId,
			name: [port.portName, port.displayName].filter(Boolean).join(" - "),
		})), callback);
	}
	session.on("select-serial-port", selectSerial);

	web.on("did-start-navigation", (_event, _url, inPlace, mainFrame) => {
		if (mainFrame && !inPlace) choose("");
	});
	web.once("destroyed", () => {
		session.removeListener("select-serial-port", selectSerial);
		radios.delete(view);
		if (!radios.size) {
			if (process.platform !== "darwin") session.setBluetoothPairingHandler(null);
			radioSessions.delete(session);
		}
		choose("");
	});
}

module.exports = { attachRadioDevices };
