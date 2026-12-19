'use strict';

// Native macOS only. Requires OpenSSL and rcodesign on PATH. No Developer ID,
// notarization, trusted certificates, public feeds or installed apps are used.
const assert = require('node:assert/strict');
const { execFileSync, spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');
const { policyFields, policyMessage, formatPolicy, readPolicy } = require('../../resources/desktop-update-signature');
const { macBuild } = require('../../scripts/mac-update-release');
const { verifyRelease } = require('../../scripts/windows-update-release');
const { selectMacRelease } = require('../../resources/mac-update-release');

const root = path.resolve(__dirname, '../..');
const current = '0.4.70', next = '0.4.71';
const appName = 'SSAppUpdaterQA';
const bundleId = 'org.ssn.qa.' + crypto.randomBytes(10).toString('hex');
const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', timeout: 120000, stdio: 'pipe' });
const offlineRestart = process.argv.includes('--offline-restart');
const quitOnly = process.argv.includes('--on-quit');
const differentSigner = process.argv.includes('--different-signer');

function buildPair(folder, bundle, zip, settings) {
	const electron = require('electron');
	const contents = path.join(bundle, 'Contents');
	const plist = path.join(contents, 'Info.plist');
	const resources = path.join(contents, 'Resources');
	const entry = path.join(resources, 'app');
	const set = (file, key, value) => run('plutil', ['-replace', key, '-string', value, file]);
	run('cp', ['-cR', path.resolve(electron, '../../..'), bundle]);
	// Keep the disposable ZIP small. Only the English UI is exercised here.
	const locales = path.join(contents, 'Frameworks/Electron Framework.framework/Versions/A/Resources');
	assert(fs.realpathSync(locales).startsWith(bundle + path.sep));
	for (const item of fs.readdirSync(locales)) {
		if (item.endsWith('.lproj') && !item.startsWith('en')) fs.rmSync(path.join(locales, item), { recursive: true });
	}
	fs.renameSync(path.join(contents, 'MacOS/Electron'), path.join(contents, 'MacOS', appName));
	fs.rmSync(path.join(resources, 'default_app.asar'), { force: true });
	for (const key of ['CFBundleName', 'CFBundleDisplayName', 'CFBundleExecutable']) set(plist, key, appName);
	set(plist, 'CFBundleIdentifier', bundleId);
	for (const name of fs.readdirSync(path.join(contents, 'Frameworks')).filter(n => n.endsWith('.app'))) {
		// The upstream Electron helpers infer their executable name. The
		// signing tool needs it explicitly to seal each nested app correctly.
		set(path.join(contents, 'Frameworks', name, 'Contents/Info.plist'), 'CFBundleExecutable', name.slice(0, -4));
	}
	fs.mkdirSync(entry);
	const helper = path.join(__dirname, 'helpers/mac-update-fixture.js');
	fs.writeFileSync(path.join(entry, 'boot.cjs'), [
		'require(' + JSON.stringify(helper) + ')(' + JSON.stringify(settings) + ');',
		'require(' + JSON.stringify(path.join(root, 'bootstrap.js')) + ');',
	].join('\n'));
	const key = path.join(folder, 'test.key'), cert = path.join(folder, 'test.crt');
	const makeIdentity = label => run('openssl', ['req', '-newkey', 'rsa:2048', '-x509', '-days', '1', '-subj', '/CN=SSApp QA ' + label,
		'-addext', 'basicConstraints=critical,CA:FALSE', '-addext', 'keyUsage=critical,digitalSignature',
		'-addext', 'extendedKeyUsage=critical,codeSigning', '-nodes', '-keyout', key, '-out', cert]);
	try {
		makeIdentity('build');
		for (const version of [next, current]) {
			if (differentSigner && version === current) makeIdentity('other');
			set(plist, 'CFBundleVersion', version);
			set(plist, 'CFBundleShortVersionString', version);
			fs.writeFileSync(path.join(entry, 'package.json'), JSON.stringify({ name: appName, version, main: 'boot.cjs' }));
			run('rcodesign', ['sign', '--config-file', '/dev/null', '--timestamp-url', 'none',
				'--pem-file', cert, '--pem-file', key, bundle]);
			run('codesign', ['--verify', '--deep', '--strict', bundle]);
			if (version === next) run('ditto', ['-c', '-k', '--keepParent', bundle, zip]);
		}
	} finally {
		fs.rmSync(key, { force: true });
	}
}

async function test(folder) {
	const source = path.resolve(process.env.SSAPP_SOURCE || path.join(root, '../social_stream'));
	assert(fs.existsSync(path.join(source, 'manifest.json')), 'Set SSAPP_SOURCE to a Social Stream checkout');
	fs.mkdirSync(path.join(folder, 'Applications'));
	const bundle = path.join(folder, 'Applications', 'socialstream.app');
	const name = 'socialstreamninja_mac_v' + next + '_' + process.arch + '.zip';
	const zip = path.join(folder, name);
	const cache = path.join(folder, 'profile', 'mac-updates');
	const binary = path.join(bundle, 'Contents/MacOS', appName);
	const trace = path.join(folder, 'events');
	fs.writeFileSync(trace, '');
	const events = () => fs.readFileSync(trace, 'utf8');
	const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
	let archive, release, feed = [], approve = true, damaged = false, hold = false, downloads = 0, approvals = 0;
	let interrupt = false, resumes = 0, offline = false;
	const server = http.createServer((req, res) => {
		if (req.url === '/verify.zip') return res.end(archive);
		if (req.url === '/app.zip') {
			if (req.headers.range) {
				resumes++;
				const offset = Number(req.headers.range.slice(6, -1));
				if (!(offset > 0 && offset <= 1048576)) return res.writeHead(416).end();
				res.writeHead(206, { 'Content-Range': 'bytes ' + offset + '-' + (archive.length - 1) + '/' + archive.length });
				return res.end(archive.subarray(offset));
			}
			downloads++;
			if (interrupt) {
				interrupt = false;
				res.writeHead(200, { 'Content-Length': archive.length });
				res.write(archive.subarray(0, 1048576));
				return setTimeout(() => res.destroy(), 200);
			}
			res.writeHead(200, { 'Content-Type': 'application/zip' });
			if (hold) return res.write(archive.subarray(0, 1024 * 1024));
			if (damaged) {
				res.write(Buffer.from([archive[0] ^ 1]));
				return res.end(archive.subarray(1));
			}
			return res.end(archive);
		}
		if (req.url === '/approval') {
			approvals++;
			if (offlineRestart && approvals === 2) offline = true;
		}
		if (offline) return res.writeHead(503).end();
		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify(req.url === '/feed' ? feed : approve ? release : { ...release, body: '' }));
	});
	await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
	let app, page;
	const until = async (predicate, timeout = 30000) => {
		const end = Date.now() + timeout;
		while (!(await predicate())) {
			if (Date.now() > end) throw Error('Timed out waiting for ' + predicate + '\n' + events());
			await delay(120);
		}
	};
	const state = () => page.evaluate(() => ipcRenderer.invoke('desktop-updates:status'));
	const phase = value => until(async () => (await state())?.phase === value);
	const menu = (label, checked) => app.evaluate(({ Menu }, { label, checked }) => {
		const parent = Menu.getApplicationMenu().items.flatMap(i => i.submenu?.items || [])
			.find(item => item.label === 'Desktop updates');
		const item = parent.submenu.items.find(i => i.label.startsWith(label));
		if (label === 'Check for updates' || (checked !== undefined && item.checked !== checked)) item.click(item);
		return item.checked;
	}, { label, checked });
	const click = async choice => {
		const count = await app.evaluate((_, value) => {
			global.updateFixture.choice = value;
			return global.updateFixture.dialogs.length;
		}, choice);
		await page.locator('#newver .desktop-update').click({ timeout: 5000 });
		if (choice !== 'Restart and update') {
			await until(() => app.evaluate((_, n) => global.updateFixture.dialogs.length > n, count));
			assert((await app.evaluate(() => global.updateFixture.dialogs.at(-1).buttons)).includes(choice));
		}
	};
	const launch = async () => {
		app = await _electron.launch({ executablePath: binary, cwd: root, args: ['--use-mock-keychain'],
			env: { ...process.env, SSAPP_USER_DATA_DIR: path.join(folder, 'profile') } });
		page = await app.firstWindow();
		await page.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
	};
	const quit = async () => {
		const closed = app.waitForEvent('close', { timeout: 60000 });
		await app.evaluate(({ app }) => app.quit()).catch(() => {});
		await closed;
		app = null;
	};
	try {
		buildPair(folder, bundle, zip, {
			folder, bundleId, next, offlineRestart, base: 'http://127.0.0.1:' + server.address().port,
			source: pathToFileURL(source + path.sep).href, publicKey: publicKey.export({ type: 'spki', format: 'pem' }),
		});
		archive = fs.readFileSync(zip);
		const digest = 'sha256:' + crypto.createHash('sha256').update(archive).digest('hex');
		const sha512 = crypto.createHash('sha512').update(archive).digest('base64');
		const policy = ({ arch = process.arch, issued, channel = 'stable', minimumSystemVersion = '13.0', legacy } = {}) => {
			const fields = policyFields({ version: next, digest, sha512, issued, channel, macArch: arch, minimumSystemVersion });
			if (legacy !== undefined) fields[4] = legacy;
			return formatPolicy(fields, crypto.sign('sha256', policyMessage(fields, arch), privateKey), arch);
		};
		const asset = {
			name, browser_download_url: 'https://github.com/steveseguin/social_stream/releases/download/v' + next + '/' + name,
			state: 'uploaded', size: archive.length, digest,
		};
		const other = process.arch === 'x64' ? 'arm64' : 'x64';
		release = { tag_name: 'v' + next, draft: false, prerelease: false, immutable: true, assets: [asset], body: policy() };
		const build = await macBuild(zip, 'stable', digest.slice(7));
		const options = { key: publicKey, download: () => fetch('http://127.0.0.1:' + server.address().port + '/verify.zip') };
		await verifyRelease(folder, build, { ...release, draft: true, immutable: false }, { ...options, draft: true });
		await verifyRelease(folder, build, release, options);
		await assert.rejects(verifyRelease(folder, build, { ...release, immutable: false }, options), /not locked/);
		await assert.rejects(macBuild(zip, 'stable', '0'.repeat(64)), /differs/);
		fs.unlinkSync(zip);
		console.log('Draft checks, published ZIP and rejection of wrong build hash passed on local feed.');
		assert.equal(selectMacRelease([release], current, false, other), null);
		assert.equal(readPolicy(selectMacRelease([release], current, false, process.arch), publicKey).sha512, sha512);
		assert(release.body.includes(' stable 100 '), 'Existing Mac clients must accept the approval');
		if (offlineRestart) {
			// A standalone process can relaunch normally without Playwright's startup debugger.
			feed = [release];
			spawn(binary, ['--use-mock-keychain'], { stdio: 'ignore' }).unref();
			await until(() => events().split('quit ' + current).length >= 3, 90000);
			assert.equal(approvals, 2);
			assert.equal(downloads, 1);
			assert.equal(events().split('loaded ' + current).length, 3);
			assert(!events().includes('native verified'));
			assert(events().includes('offline recovery ' + next), events());
			console.log('Final approval offline after Restart reopened the original app once with the skipped version.');
			return;
		}
		feed = [{ ...release, body: policy({ issued: Date.now() - 181 * 86400000 }) }];
		await launch();
		const { bavail, bsize } = fs.statfsSync(folder);
		console.log('Free MB', bavail * bsize / 1048576, 'ZIP MB', archive.length / 1048576);
		assert(await state(), 'Expected the installed updater in the isolated Applications folder');
		await phase('paused');
		assert.equal(await menu('Automatically'), false);
		assert.equal(await menu('Include'), false);
		const check = async (changes, expected) => {
			feed = [{ ...release, ...changes }];
			await menu('Check for updates');
			await phase(expected);
		};
		await check({}, 'available');
		await check({ assets: [] }, 'current');
		await check({ prerelease: true, body: policy({ channel: 'prerelease' }) }, 'current');
		await menu('Include', true);
		await phase('available');
		assert((await state()).prerelease);
		await menu('Include', false);
		await phase('current');
		await check({ immutable: false }, 'manual');
		await check({ body: policy({ arch: other }) }, 'manual');
		await check({ body: policy({ arch: other }).replace('mac-' + other, 'mac-' + process.arch) }, 'error');
		await check({ body: policy().replace(' 13.0 ', ' 14.0 ') }, 'error');
		await check({ body: policy({ minimumSystemVersion: '99.0' }) }, 'incompatible');
		assert.equal((await state()).minimumSystemVersion, '99.0');
		await click('Close');
		assert.deepEqual(await app.evaluate(() => global.updateFixture.dialogs.at(-1).buttons), ['Close']);
		await check({ body: policy({ legacy: '5' }) }, 'error');
		await check({ body: policy({ legacy: '0' }) }, 'paused');
		await check({}, 'error'); // stale approval after pause
		release.body = policy();
		await check({}, 'available');
		assert.equal(downloads, 0);
		console.log('Defaults, channel, architecture, mutable release, invalid signature, pause and rollback checks passed.');

		await check({ assets: [{ ...asset, size: 2 ** 46 }] }, 'available');
		await click('Download update');
		await phase('error');
		await click('Close');
		assert.match(await app.evaluate(() => global.updateFixture.dialogs.at(-1).message), /MB free/);
		assert.equal(downloads, 0);
		await check({}, 'available');

		if (differentSigner) {
			await menu('Automatically', true);
			await phase('ready');
			await quit();
			console.log(events());
			assert(events().includes('native error '));
			assert(!events().includes('native verified'));
			await launch();
			await phase('recovery');
			assert.equal(await app.evaluate(({ app }) => app.getVersion()), current);
			await quit();
			assert.equal(downloads, 1);
			assert.equal(approvals, 1);
			console.log('Native rejection of a different signing identity preserved the installed app and stopped automatic retries.');
			return;
		}

		damaged = true;
		await click('Download update');
		await phase('error');
		if (!downloads) await click('Close');
		assert.equal(downloads, 1);
		damaged = false;
		hold = true;
		await menu('Automatically', true);
		await until(() => fs.existsSync(path.join(cache, name + '.part')));
		await menu('Automatically', false);
		await phase('available');
		assert.deepEqual(fs.readdirSync(cache), []);
		hold = false;
		interrupt = true;
		await menu('Automatically', true);
		await phase('ready');
		assert.equal(resumes, 1, 'Expected one HTTP range retry after socket interruption');
		assert((await state()).onQuit);
		approve = false;
		await click('Restart and update');
		await phase('error');
		assert.equal(approvals, 1);
		assert(!events().includes('native verified'));
		approve = true;
		await menu('Check for updates');
		await phase('ready');
		await click('Remind me later');
		await until(async () => (await state()).deferred);
		await quit();
		assert(!events().includes('native verified'));
		console.log('Damaged ZIP, withdrawal at restart and deferral passed.');
		await launch();
		await phase('ready');
		assert(await menu('Automatically'));
		if (process.env.SSAPP_TEST_UPDATE_FFMPEG === '1') {
			await require('./helpers/update-during-stream')({ app, page, until, click, quit });
			assert(!events().includes('native verified'));
			assert.equal(approvals, 1);
			console.log('Active SRT input blocked restart and installation on quit.');
			await launch();
			await phase('ready');
		}
		assert.equal(downloads, 3, 'A deferred update should reuse the verified ZIP');
		approve = false;
		await quit();
		assert.equal(approvals, 2);
		assert(!events().includes('native verified'));
		approve = true;
		await launch();
		await phase('ready');
		assert.equal((await state()).skipped, next);
		await click('Install when I quit');
		assert.match(await app.evaluate(() => global.updateFixture.dialogs.at(-1).detail), /no longer approved/);
		offline = true;
		await quit();
		await launch();
		await phase('error');
		assert.equal((await state()).skipped, next);
		await click('Close');
		assert.match(await app.evaluate(() => global.updateFixture.dialogs.at(-1).detail), /could not reach GitHub/);
		offline = false;
		await menu('Check for updates');
		await phase('ready');
		const fd = fs.openSync(path.join(cache, name), 'r+');
		fs.writeSync(fd, Buffer.from([archive[0] ^ 1]), 0, 1, 0);
		fs.closeSync(fd);
		await quit();
		assert(!events().includes('native verified'));
		await launch();
		await phase('ready');
		assert.equal(downloads, 4);
		assert.equal((await state()).skipped, next);
		console.log('Interrupted transfer, approval withdrawn on quit, cache tampering and fresh download passed.');
		await page.evaluate(id => localStorage.setItem('mac-upgrade-fixture', id), bundleId);
		const before = approvals;
		if (quitOnly) {
			await click('Install when I quit');
			await quit();
		} else {
			const closed = app.waitForEvent('close', { timeout: 60000 });
			await click('Restart and update');
			await closed;
			app = null;
		}
		assert(approvals > before);
		assert(events().includes('native verified'), events());
		const version = () => {
			try {
				return run('plutil', ['-extract', 'CFBundleShortVersionString', 'raw', path.join(bundle, 'Contents/Info.plist')]).trim();
			} catch { return ''; }
		};
		await until(() => version() === next, 65000);
		if (quitOnly) {
			await delay(4000);
			assert(!events().includes('loaded ' + next));
			spawn(binary, ['--use-mock-keychain'], { stdio: 'ignore' }).unref();
		}
		await until(() => events().includes('quit ' + next), 55000);
		assert(events().includes('restored true'));
		assert.equal(events().split('native verified').length, 2);
		assert.equal(events().split('loaded ' + next).length, 2);
		assert.deepEqual(fs.readdirSync(cache), [], 'Installed ZIP was not cleaned up');
		run('codesign', ['--verify', '--deep', '--strict', bundle]);
		console.log(events(), { quitOnly, downloads, approvals, version: version(), arch: process.arch });
	} catch (error) {
		console.error(events(), { downloads, approvals });
		if (app) console.error(await state().catch(() => null),
			await app.evaluate(() => global.updateFixture?.dialogs.at(-1)).catch(() => null));
		throw error;
	} finally {
		if (app) await app.close().catch(() => {});
		server.close();
		server.closeAllConnections();
	}
}

assert.equal(process.platform, 'darwin');
const folder = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-mac-updates-')));
test(folder).catch(error => {
	console.error(error);
	process.exitCode = 1;
}).finally(() => {
	// Squirrel writes logs outside the temporary profile, under the random test bundle ID.
	const shipIt = path.join(os.homedir(), 'Library/Caches', bundleId + '.ShipIt');
	fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
	fs.rmSync(shipIt, { recursive: true, force: true, maxRetries: 5 });
});
