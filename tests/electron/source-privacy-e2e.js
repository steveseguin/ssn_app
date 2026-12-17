'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');
const { electronTestTarget, electronTestRuntime, linuxLaunchArgs } = require('./helpers/electron-launch');

async function run() {
	const root = path.resolve(__dirname, '../..');
	const base = pathToFileURL(path.resolve(root, '../social_stream') + path.sep).href;
	const target = electronTestTarget(base);
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-source-privacy-'));
	const url = 'https://example.invalid/chat/private-room?view=compact';
	const streamID = 'privacytest' + Date.now();
	fs.writeFileSync(path.join(profile, 'savedSync.json'), JSON.stringify({
		streamID, password: 'false', state: false, settings: { hideyourlinks: { setting: true } },
	}));
	let app;
	try {
		app = await _electron.launch({
			executablePath: target.executablePath, cwd: root, timeout: 120000,
			args: [...target.args, '--multiinstance', '--use-mock-keychain', ...linuxLaunchArgs()],
			env: { ...process.env, SSAPP_USER_DATA_DIR: profile },
		});
		const runtime = await electronTestRuntime(app);
		const page = await app.firstWindow();
		page.setDefaultTimeout(90000);
		await page.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
		const picker = page.locator('.site-picker');
		async function checkPicker(hidden) {
			await page.locator('button[onclick="showSourcePicker()"]').click();
			const search = picker.locator('input[type="search"]');
			const input = picker.locator('#site-input');
			const addresses = [url, 'private.example.invalid', 'localhost/room', '[::1]/room', '例子.test/room'];
			async function checkMask(field, value, masked) {
				await field.fill(value);
				assert.equal(await field.inputValue(), value);
				const style = await field.evaluate(el => getComputedStyle(el).webkitTextSecurity);
				assert.equal(style, masked ? 'disc' : 'none', value);
				if (masked) {
					const copied = await field.evaluate(el => {
						el.select();
						const clipboardData = new DataTransfer();
						el.dispatchEvent(new ClipboardEvent('copy', { clipboardData, bubbles: true, cancelable: true }));
						return clipboardData.getData('text/plain');
					});
					assert.equal(copied, value);
				}
			}
			for (const address of addresses) await checkMask(search, address, hidden);
			await checkMask(search, 'Twitch', false);
			await picker.locator('[data-custom]').click();
			await picker.locator('#site-manual').selectOption('twitch');
			for (const address of addresses) {
				await checkMask(input, address, hidden);
				assert(await picker.locator('button[type="submit"]').isEnabled());
				if (hidden) assert.doesNotMatch(await picker.innerText(), /example\.invalid|localhost|::1|xn--/);
			}
			await checkMask(input, 'https://example.invalid/?session=private', true);
			await picker.locator('[data-close]').click();
		}
		await checkPicker(true);

		const id = await page.evaluate(url => stateManager.addSource({
			target: 'youtube', username: 'privacy_test', url, autoActivate: false,
		}), url);
		const selector = `[data-source-id="${id}"] [data-sourceurl]`;
		const field = page.locator(selector);
		async function checkRow(hidden) {
			await field.waitFor({ state: 'visible' });
			await page.waitForFunction(({ selector, hidden }) => {
				const el = document.querySelector(selector);
				return el && getComputedStyle(el).filter.startsWith('blur(') === hidden;
			}, { selector, hidden });
			assert.equal(await field.inputValue(), url);
			assert.equal(await page.evaluate(id => stateManager.getSource(id).url, id), url);
		}
		await checkRow(true);
		// The checkbox exists before the popup applies the saved session's settings.
		const popup = await (await page.locator('#frame1').elementHandle()).contentFrame();
		await popup.waitForFunction(id => document.getElementById('sessionid')?.value === id, streamID, { timeout: 90000 });
		const toggle = popup.locator('#hideyourlinks');
		assert(await toggle.isChecked());
		for (const hidden of [false, true]) {
			await toggle.evaluate(el => el.click());
			assert.equal(await toggle.isChecked(), hidden);
			await checkRow(hidden);
			await checkPicker(hidden);
		}
		await page.reload({ waitUntil: 'domcontentloaded' });
		await checkRow(true);
		console.log('PASS', runtime.version, 'Browse sites, Custom URL masking and copying, saved source privacy, live popup toggles and reload');
	} finally {
		if (app) await app.close();
		fs.rmSync(profile, { recursive: true, force: true });
	}
}

run().catch(error => { console.error(error); process.exitCode = 1; });
