'use strict';

// Loaded only by the temporary QA application. No production feed override.
const assert = require('node:assert/strict');
const { dialog } = require('electron');
const undici = require('undici');
const nsis = require('electron-updater/out/NsisUpdater');
const signature = require('../../../resources/desktop-update-signature');

module.exports = function connectFixture(port, testKey) {
	const base = 'http://127.0.0.1:' + Number(port);
	const fetch = undici.fetch;
	undici.fetch = (url, options) => {
		if (url === 'https://api.github.com/repos/steveseguin/social_stream/releases?per_page=100') return fetch(base + '/api', options);
		if (url === 'https://api.github.com/repos/steveseguin/social_stream/releases/latest') return fetch(base + '/latest', options);
		const prefix = 'https://github.com/steveseguin/social_stream/releases/download/';
		if (String(url).startsWith(prefix)) return fetch(base + '/' + url.slice(prefix.length), options);
		return fetch(url, options);
	};

	const fixture = global.updateFixture = { choice: '', dialogs: [], trustFixture: false };
	const verify = signature.verifySignature;
	signature.verifySignature = (version, digest, bytes) =>
		verify(version, digest, bytes, fixture.trustFixture ? testKey : undefined);
	const show = dialog.showMessageBox.bind(dialog);
	dialog.showMessageBox = async (...args) => {
		const options = args.at(-1);
		if (options.title !== 'Desktop updates') return show(...args);
		fixture.dialogs.push(options);
		const index = options.buttons.indexOf(fixture.choice);
		fixture.choice = '';
		return { response: index < 0 ? options.cancelId : index };
	};

	nsis.NsisUpdater = class TestUpdater extends nsis.NsisUpdater {
		constructor(options) {
			const match = /^https:\/\/github\.com\/steveseguin\/social_stream\/releases\/download\/(v[\d.]+)\/$/.exec(options.url);
			assert(match);
			super({ ...options, url: base + '/' + match[1] + '/' });
		}
	};
};
