'use strict';

// Required only by the disposable signed Mac packages, including the process
// that Squirrel relaunches without the original command line or environment.
const fs = require('node:fs');
const path = require('node:path');
const { app, dialog, autoUpdater } = require('electron');
const undici = require('undici');

module.exports = function connectFixture({ folder, base, publicKey, source, next, bundleId, offlineRestart }) {
	// Exercise the normal ~/Applications check in a disposable home directory.
	if (!app.isPackaged || !fs.realpathSync(process.execPath).startsWith(folder + path.sep)) {
		throw Error('Expected the isolated Mac fixture');
	}
	process.env.HOME = folder;
	process.env.SSAPP_USER_DATA_DIR = path.join(folder, 'profile');
	process.argv.push('--filesource=' + source, '--running-from-source');
	app.commandLine.appendSwitch('use-mock-keychain');
	const trace = value => fs.appendFileSync(path.join(folder, 'events'), value + '\n');
	const fetch = undici.fetch;
	undici.fetch = (url, options) => {
		const project = 'steveseguin/social_stream/releases';
		if (url === 'https://api.github.com/repos/' + project + '?per_page=100') return fetch(base + '/feed', options);
		if (url === 'https://api.github.com/repos/' + project + '/tags/v' + next) return fetch(base + '/approval', options);
		if (url === 'https://github.com/' + project + '/download/v' + next +
			'/socialstreamninja_mac_v' + next + '_' + process.arch + '.zip') return fetch(base + '/app.zip', options);
		if (String(url).includes(project)) throw Error('Unexpected update request');
		return fetch(url, options);
	};
	const signature = require('../../../resources/desktop-update-signature');
	const read = signature.readPolicy;
	signature.readPolicy = release => read(release, publicKey);
	const qa = global.updateFixture = { choice: '', dialogs: [] };
	const show = dialog.showMessageBox.bind(dialog);
	dialog.showMessageBox = async (...args) => {
		const options = args.at(-1);
		if (options.title !== 'Desktop updates') return show(...args);
		qa.dialogs.push(options);
		const index = options.buttons.indexOf(qa.choice);
		qa.choice = '';
		return { response: index < 0 ? options.cancelId : index };
	};
	autoUpdater.on('update-downloaded', () => trace('native verified'));
	autoUpdater.on('error', error => trace('native error ' + error.message));
	app.on('will-quit', () => trace('quit ' + app.getVersion()));
	if (offlineRestart) setTimeout(() => app.exit(1), 70000).unref();
	app.on('browser-window-created', (_, window) => {
		window.webContents.on('did-finish-load', async () => {
			if (!window.webContents.getURL().split('?')[0].endsWith('/index.html')) return;
			trace('loaded ' + app.getVersion());
			if (offlineRestart) {
				for (let tries = 0; tries < 500 && !window.isDestroyed(); tries++) {
					const state = await window.webContents.executeJavaScript(`ipcRenderer.invoke('desktop-updates:status')`);
					if (state?.phase === 'error') {
						trace('offline recovery ' + state.skipped);
						return app.quit();
					}
					if (state?.phase === 'available' || state?.phase === 'ready') {
						qa.choice = state.phase === 'available' ? 'Download update' : 'Restart and update';
						await window.webContents.executeJavaScript(`document.querySelector('#newver .desktop-update').click()`);
						if (state.phase === 'ready') return;
					}
					await new Promise(resolve => setTimeout(resolve, 150));
				}
				return;
			}
			if (app.getVersion() !== next) return;
			const result = await window.webContents.executeJavaScript(`new Promise(resolve => {
				const timer = setInterval(() => {
					if (!window.stateManager?.initialized || typeof configReady === 'undefined' || !configReady) return;
					clearInterval(timer);
					resolve(localStorage.getItem('mac-upgrade-fixture'));
				}, 100);
			})`);
			trace('restored ' + (result === bundleId));
			app.quit();
		});
	});
};
