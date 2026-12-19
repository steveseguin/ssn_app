'use strict';

const { BrowserWindow } = require('electron');
const { pathToFileURL } = require('url');
const path = require('path');
const WebSocket = require('ws');

let window;
exports.open = function () {
    if (window && !window.isDestroyed()) {
        if (window.isMinimized()) window.restore();
        window.show();
        window.focus();
        return;
    }
    const page = path.join(__dirname, 'overlay-microphone.html');
    const win = window = new BrowserWindow({
        title: 'Overlay microphone', autoHideMenuBar: true,
        width: 440, height: 300, minWidth: 345, minHeight: 285,
        webPreferences: {
            preload: path.join(__dirname, 'overlay-microphone-preload.js'),
            sandbox: true, nodeIntegration: false, contextIsolation: true, backgroundThrottling: false
        }
    });
    const web = win.webContents;
    const trusted = event => event.senderFrame === web.mainFrame && event.senderFrame.url === pathToFileURL(page).href;
    web.setWindowOpenHandler(() => ({ action: 'deny' }));
    web.on('will-navigate', event => event.preventDefault());

    // Independent of the chat relay, including when the user allows LAN access to chat.
    let server;
    function stop() {
        if (!server) return;
        for (const client of server.clients) client.terminate();
        server.close();
        server = null;
    }
    web.ipc.handle('overlay-mic:start', event => {
        if (!trusted(event) || server) return false;
        return new Promise(resolve => {
            const listener = server = new WebSocket.Server({
                host: '127.0.0.1', port: 49217, path: '/overlay-mic', maxPayload: 64,
                verifyClient: ({ origin, req }) => req.headers.host === '127.0.0.1:49217' &&
                    ['https://socialstream.ninja', 'https://beta.socialstream.ninja'].includes(origin)
            });
            listener.on('error', () => {
                if (server === listener) {
                    stop();
                    if (!web.isDestroyed()) web.send('overlay-mic:offline');
                }
                resolve(false);
            });
            listener.once('listening', () => resolve(server === listener));
            function count() {
                if (server === listener && !web.isDestroyed()) web.send('overlay-mic:count', listener.clients.size);
            }
            listener.on('connection', client => {
                client.on('error', () => client.terminate());
                client.on('message', () => client.terminate());
                client.on('close', count);
                count();
            });
        });
    });
    web.ipc.on('overlay-mic:levels', (event, levels) => {
        if (!server || !trusted(event) || !(levels instanceof Uint8Array) || levels.length !== 25) return;
        for (const client of server.clients) {
            if (client.readyState === WebSocket.OPEN && !client.bufferedAmount) client.send(levels);
        }
    });
    web.ipc.on('overlay-mic:stop', event => { if (trusted(event)) stop(); });
    web.on('did-start-navigation', (event, url, inPage, main) => { if (main && !inPage) stop(); });
    web.on('render-process-gone', stop);
    win.once('closed', () => { stop(); window = null; });
    win.loadFile(page);
};
