'use strict';

const { ipcRenderer } = require('electron');

ipcRenderer.once('chunkcast-publisher', event => {
	window.postMessage('chunkcast-publisher', '*', event.ports);
});
