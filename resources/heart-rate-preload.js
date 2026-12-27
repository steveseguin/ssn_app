'use strict';

const { contextBridge, ipcRenderer } = require("electron");

if (location.pathname.endsWith("/heart-rate-overlay.html")) {
	contextBridge.exposeInMainWorld("onHeartRate", callback => {
		ipcRenderer.on("heart-rate:display", (event, value) => callback(value));
	});
} else {
	contextBridge.exposeInMainWorld("heartRate", {
		send: (action, value) => ipcRenderer.send("heart-rate:action", action, value),
		listen(callback) {
			ipcRenderer.on("heart-rate:event", (event, type, value) => callback(type, value));
		},
	});
}
