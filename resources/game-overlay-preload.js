'use strict';

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("gameOverlay", {
	send: (action, value) => ipcRenderer.send("game-overlay:action", action, value),
	listen: callback => ipcRenderer.on("game-overlay:state", (_event, state) => callback(state)),
	choices: callback => ipcRenderer.on("game-overlay:choices", (_event, choices) => callback(choices)),
});
