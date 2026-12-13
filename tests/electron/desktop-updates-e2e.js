'use strict';

// Windows only. The disposable NSIS packages update a private app directory
// under TEMP. No registry keys, firewall changes, shortcuts or public releases.
const assert = require('node:assert/strict');
const { execFileSync, spawn } = require('node:child_process');
const crypto = require('node:crypto');
const dgram = require('node:dgram');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { pathToFileURL } = require('node:url');
const { _electron } = require('playwright-core');
const { build, Platform, Arch } = require('electron-builder');
const { signUpdate, signPolicy } = require('../../customSign');
const { verifySignature, readPolicy } = require('../../resources/desktop-update-signature');

const root = path.resolve(__dirname, '../..');
const { build: options } = require('../../package.json');
const stable = '0.4.61', preview = '0.4.62';
const fuzz = process.argv.includes('--fuzz') ? require('./helpers/desktop-update-fuzz') : null;
const setup = version => 'socialstreamninja-setup-' + version + '.exe';
const hash = buffer => crypto.createHash('sha256').update(buffer).digest('hex');

// An ephemeral test identity. Nothing is added to the Windows certificate store.
function makeTestKey(dir) {
	const password = crypto.randomBytes(32).toString('hex');
	const file = path.join(dir, 'fixture.pfx');
	const script = [
		"$ErrorActionPreference = 'Stop'",
		'$rsa = [Security.Cryptography.RSA]::Create(2048)',
		'$req = [Security.Cryptography.X509Certificates.CertificateRequest]::new("CN=SSApp QA", $rsa, [Security.Cryptography.HashAlgorithmName]::SHA256, [Security.Cryptography.RSASignaturePadding]::Pkcs1)',
		'$cert = $req.CreateSelfSigned([DateTimeOffset]::Now.AddMinutes(-1), [DateTimeOffset]::Now.AddHours(1))',
		'[IO.File]::WriteAllBytes($env:QA_FILE, $cert.Export([Security.Cryptography.X509Certificates.X509ContentType]::Pfx, $env:QA_PASSWORD))',
		'[Convert]::ToBase64String($cert.RawData)',
	].join('\n');
	const output = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], {
		windowsHide: true, env: { ...process.env, QA_FILE: file, QA_PASSWORD: password },
	});
	const cert = new crypto.X509Certificate(Buffer.from(output.toString().trim(), 'base64'));
	return { file, password, publicKey: cert.publicKey.export({ type: 'spki', format: 'pem' }) };
}

async function buildFixture(dir, version, key) {
	const projectDir = path.join(dir, 'fixture');
	const output = path.join(dir, 'v' + version);
	const target = path.join(dir, 'v' + stable, 'win-unpacked', 'resources', 'app');
	const meta = { name: 'ssapp-updater-qa', version, author: 'QA', description: 'SSApp test', main: 'bootstrap.js' };
	fs.writeFileSync(path.join(projectDir, 'package.json'), JSON.stringify(meta));
	fs.writeFileSync(path.join(projectDir, 'bootstrap.js'), '// Replaced by the isolated launcher');
	fs.writeFileSync(path.join(projectDir, 'test.nsi'), [
		'Name "SSApp update test"', 'RequestExecutionLevel user', 'SilentInstall silent', 'Section',
		'IfFileExists "' + path.join(dir, 'fail-once') + '" 0 proceed',
		'Delete "' + path.join(dir, 'fail-once') + '"',
		'SetErrorLevel 1', 'Quit', 'proceed:',
		'SetOutPath "' + target + '"',
		'File "' + path.join(projectDir, 'package.json') + '"',
		'File "' + path.join(projectDir, 'payload.bin') + '"',
		'FileOpen $0 "' + path.join(dir, version + '.installed') + '" w',
		'FileWrite $0 "$CMDLINE"', 'FileClose $0', 'SectionEnd', '',
	].join('\n'));
	await build({
		projectDir, targets: Platform.WINDOWS.createTarget(['nsis'], Arch.x64), publish: 'never',
		config: {
			appId: 'ssapp.updater.qa', productName: 'SSAppUpdaterQA', electronVersion: options.electronVersion,
			asar: false, npmRebuild: false, compression: 'store', directories: { output }, publish: options.publish,
			files: ['package.json', 'bootstrap.js'],
			win: { publish: options.win.publish, icon: path.resolve(root, options.win.icon),
				signtoolOptions: { publisherName: options.win.signtoolOptions.publisherName } },
			nsis: { ...options.nsis, include: undefined, script: 'test.nsi',
				installerIcon: path.resolve(root, options.nsis.installerIcon),
				uninstallerIcon: path.resolve(root, options.nsis.uninstallerIcon) },
		},
	});
	const installer = path.join(output, setup(version));
	const { digest, signature } = await signUpdate(installer, version, key.file, key.password);
	assert(verifySignature(version, digest, signature, key.publicKey));
	assert(!verifySignature('99.99.99', digest, signature, key.publicKey));
	assert(!verifySignature(version, 'sha256:' + '0'.repeat(64), signature, key.publicKey));
	fs.writeFileSync(installer + '.sig', signature);
	const files = ['latest.yml', setup(version), setup(version) + '.blockmap', setup(version) + '.sig'];
	const assets = files.map(name => {
		const bytes = fs.readFileSync(path.join(output, name));
		return { name, size: bytes.length, state: 'uploaded', digest: 'sha256:' + hash(bytes),
			browser_download_url: 'https://github.com/steveseguin/social_stream/releases/download/v' + version + '/' + name };
	});
	return { tag_name: 'v' + version, prerelease: version === preview, draft: false, immutable: true, assets };
}

async function makePolicies(dir, releases, key) {
	const now = Date.now();
	const variants = {};
	for (const release of releases) {
		const version = release.tag_name.slice(1);
		const installer = fs.readFileSync(path.join(dir, release.tag_name, setup(version)));
		const details = { version, digest: 'sha256:' + hash(installer),
			sha512: crypto.createHash('sha512').update(installer).digest('base64'),
			channel: release.prerelease ? 'prerelease' : 'stable' };
		const sign = (percent, issued) => signPolicy({ ...details, percent, issued }, key.file, key.password);
		release.body = await sign(100, now);
		if (version === stable) {
			variants.expired = await sign(100, now - 181 * 86400000);
			variants.small = await sign(5, now - 2000);
			variants.larger = await sign(25, now - 1000);
			variants.pause = await sign(0, now + 1000);
			variants.resume = await sign(100, now + 2000);
			const check = { ...release, ...details };
			assert.throws(() => readPolicy(check));
			assert.equal(readPolicy(check, [crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).publicKey,
				key.publicKey]).percent, 100);
			assert.throws(() => readPolicy({ ...check, prerelease: true }, key.publicKey));
		}
	}
	return variants;
}

async function exercise(dir) {
	const fixture = path.join(dir, 'fixture');
	fs.mkdirSync(fixture);
	fs.writeFileSync(path.join(fixture, 'payload.bin'), crypto.randomBytes(512 * 1024));
	process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false';
	const key = makeTestKey(dir);
	const releases = [await buildFixture(dir, stable, key), await buildFixture(dir, preview, key)];
	const policies = await makePolicies(dir, releases, key);
	fs.unlinkSync(key.file);
	if (fuzz) fuzz.checkAssets(dir, stable, preview, key.publicKey);
	const requests = [];
	let intercept;
	let offline = false, corrupt = false, hold = false;
	const responses = [];
	const server = http.createServer((req, res) => {
		const url = req.url.split('?')[0];
		const request = { url, range: req.headers.range };
		requests.push(request);
		if (intercept?.(request, res)) return;
		if (offline) return res.writeHead(503).end();
		if (url === '/api') return res.end(JSON.stringify(releases));
		if (url.startsWith('/tags/')) return res.end(JSON.stringify(releases.find(r => r.tag_name === url.slice(6))));
		const [, tag, name] = url.split('/');
		const release = releases.find(r => r.tag_name === tag);
		if (!release?.assets.some(a => a.name === name)) return res.writeHead(404).end();
		let bytes = fs.readFileSync(path.join(dir, tag, name));
		if (corrupt && name.endsWith('.exe')) bytes[0] ^= 1;
		const range = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range || '');
		if (range) {
			res.statusCode = 206;
			res.setHeader('Content-Range', 'bytes ' + range[1] + '-' + range[2] + '/' + bytes.length);
			bytes = bytes.subarray(+range[1], +range[2] + 1);
		}
		res.setHeader('Content-Length', bytes.length);
		request.bytes = bytes.length;
		if (hold && name.endsWith('.exe')) responses.push(() => res.end(bytes));
		else res.end(bytes);
	});
	await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
	const installed = path.join(dir, 'v' + stable, 'win-unpacked');
	const resources = path.join(installed, 'resources');
	const pkg = path.join(resources, 'app', 'package.json');
	fs.writeFileSync(pkg, JSON.stringify({ ...JSON.parse(fs.readFileSync(pkg)), version: '0.4.60' }));
	for (const file of ['installer-user-path.ps1', 'installer-firewall.ps1']) {
		fs.writeFileSync(path.join(resources, file), '# Test installation marker');
	}
	const helper = path.join(__dirname, 'helpers', 'desktop-update-fixture.js');
	fs.writeFileSync(path.join(resources, 'app', 'bootstrap.js'), [
		'require(' + JSON.stringify(helper) + ')(' + server.address().port + ',' + JSON.stringify(key.publicKey) + ');',
		'global.updateFixture.trustFixture = process.argv.includes("--qa-pinned-updates");',
		'require(' + JSON.stringify(path.join(root, 'bootstrap.js')) + ');',
	].join('\n'));

	let app, page;
	const source = path.resolve(process.env.SSAPP_SOURCE || path.join(root, '../social_stream'));
	const state = () => page.evaluate(() => ipcRenderer.invoke('desktop-updates:status'));
	const until = async (predicate, timeout = 20000) => {
		const end = Date.now() + timeout;
		while (!(await predicate())) {
			if (Date.now() >= end) throw Error('Timed out waiting for ' + predicate + ' ' + JSON.stringify(await state()));
			await delay(80);
		}
	};
	const phase = (expected, timeout) => until(async () => (await state()).phase === expected, timeout);
	const launch = async (args = []) => {
		app = await _electron.launch({
			executablePath: path.join(installed, 'SSAppUpdaterQA.exe'), cwd: root,
			args: ['--filesource=' + pathToFileURL(source + path.sep).href, ...args],
			env: { ...process.env, SSAPP_USER_DATA_DIR: path.join(dir, 'profile'), LOCALAPPDATA: path.join(dir, 'cache') },
		});
		page = await app.firstWindow();
		await page.waitForFunction(() => window.stateManager?.initialized && typeof configReady !== 'undefined' && configReady);
	};
	const menu = (label, checked) => app.evaluate(({ Menu }, { label, checked }) => {
		const parent = Menu.getApplicationMenu().items.flatMap(i => i.submenu?.items || [])
			.find(i => i.label === 'Desktop updates');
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
		await until(() => app.evaluate((_, n) => global.updateFixture.dialogs.length > n, count));
		assert((await app.evaluate(() => global.updateFixture.dialogs.at(-1).buttons)).includes(choice));
	};
	const quit = async () => {
		const closed = app.waitForEvent('close', { timeout: 15000 });
		await app.evaluate(({ app }) => app.quit()).catch(() => {});
		await closed;
		app = null;
	};
	const marker = version => path.join(dir, version + '.installed');
	const config = path.join(dir, 'profile', 'config.json');
	fs.mkdirSync(path.dirname(config), { recursive: true });
	fs.writeFileSync(config, JSON.stringify({ desktopUpdateState: { cohort: 16 } }));
	const cache = path.join(dir, 'cache', 'ssapp-updater-qa-updater');
	const context = { dir, releases, cache, requests, menu, state, until, phase, setHandler: fn => { intercept = fn; } };
	try {
		if (fuzz) {
			await fuzz.checkPublished(dir, releases[0], key.publicKey, server.address().port);
			requests.length = 0;
		}
		const signature = releases[0].assets.pop();
		await launch();
		await phase('manual');
		assert.equal((await state()).version, stable);
		releases[0].assets.push(signature);
		await click('Close');
		const original = releases[0].body;
		for (const [body, expected] of [
			['', 'paused'], [policies.expired, 'paused'], [policies.small, 'staged'],
			[policies.larger, 'available'], [policies.small, 'error'],
			[original.replace(' stable 100 ', ' stable 50 '), 'error'],
		]) {
			releases[0].body = body;
			const before = requests.length;
			await menu('Check for updates');
			await until(async () => requests.length > before && (await state()).phase === expected);
			assert(!(await state()).onQuit);
		}
		console.log('Signed 5% and 25% rollouts, stale policy, expiry and altered rollout checks passed.');
		releases[0].body = original;
		await menu('Check for updates');
		await phase('available');
		assert.equal((await state()).version, stable);
		assert.equal(await menu('Automatically'), false);
		assert(requests.length >= 2 && requests.every(r => r.url === '/api'));
		if (fuzz) await fuzz.checkFeed(context);
		await click('Download update');
		await phase('error');
		assert(requests.some(r => r.url.endsWith('.sig')));
		assert(!requests.some(r => r.url.endsWith('.exe')));
		assert(!(await state()).onQuit);
		console.log('Unrecognized publisher rejected before transfer. No automatic downloads by default.');

		await app.evaluate(() => { global.updateFixture.trustFixture = true; });
		await app.evaluate(() => { global.updateFixture.lowDisk = true; });
		await click('Retry');
		await phase('available');
		await click('Download update');
		await phase('error');
		assert(!requests.some(r => r.url.endsWith('.exe')));
		await click('Close');
		assert.match(await app.evaluate(() => global.updateFixture.dialogs.at(-1).message), /MB free/);
		await app.evaluate(() => { global.updateFixture.lowDisk = false; });
		corrupt = true;
		await menu('Automatically', true);
		await phase('error');
		corrupt = false;
		hold = true;
		await click('Retry');
		await until(() => responses.length > 0);
		await menu('Include', true);
		hold = false;
		for (const send of responses) send();
		await phase('ready');
		assert.equal((await state()).version, preview);
		assert((await state()).onQuit);
		await click('Remind me later');
		assert(!(await state()).onQuit);
		const savedPreferences = () => JSON.parse(fs.readFileSync(path.join(dir, 'profile', 'config.json'))).desktopUpdates;
		assert.deepEqual(savedPreferences(), { automatic: true, prereleases: true });
		await quit();
		assert.deepEqual(savedPreferences(), { automatic: true, prereleases: true });
		assert(!fs.existsSync(marker(preview)));
		console.log('Corrupt download, channel change during download and deferral passed.');

		offline = true;
		await launch(['--qa-pinned-updates']);
		await phase('error');
		assert.deepEqual(savedPreferences(), { automatic: true, prereleases: true });
		assert(await menu('Automatically'));
		assert(await menu('Include'));
		offline = false;
		await menu('Include', false);
		await phase('ready');
		assert.equal((await state()).version, stable);
		releases[0].body = policies.pause;
		await quit();
		await delay(900);
		assert(!fs.existsSync(marker(stable)));
		assert(requests.some(r => r.url === '/tags/v' + stable));
		await launch(['--qa-pinned-updates']);
		await phase('paused');
		releases[0].body = policies.resume;
		await menu('Check for updates');
		await phase('ready');
		await app.evaluate(() => { global.updateFixture.lowDisk = true; });
		await quit();
		await delay(900);
		assert(!fs.existsSync(marker(stable)));
		await launch(['--qa-pinned-updates']);
		await phase('ready');
		offline = true;
		await click('Restart and update');
		await phase('error');
		assert(!(await state()).onQuit);
		assert.equal(await app.evaluate(({ app }) => app.getVersion()), '0.4.60');
		offline = false;
		await click('Retry');
		await phase('ready');
		offline = true;
		await quit();
		await delay(900);
		assert(!fs.existsSync(marker(stable)));
		offline = false;
		console.log('Withdrawal, low disk and offline recheck blocked queued installations.');

		// The NSIS fixture exits with an error on this attempt only.
		await launch(['--qa-pinned-updates']);
		await phase('ready');
		const failure = path.join(dir, 'fail-once');
		fs.writeFileSync(failure, '');
		await quit();
		await until(() => !fs.existsSync(failure));
		assert(!fs.existsSync(marker(stable)));
		assert.equal(JSON.parse(fs.readFileSync(config)).desktopUpdateState.attempt.version, stable);
		await launch(['--qa-pinned-updates']);
		await phase('recovery');
		assert(!(await state()).onQuit);
		await quit();
		await delay(900);
		assert(!fs.existsSync(marker(stable)), 'A failed installer was retried without approval');
		await launch(['--qa-pinned-updates']);
		await phase('recovery');
		await click('Retry update');
		await phase('ready');
		await page.evaluate(() => localStorage.setItem('update-test', 'retained'));
		await quit();
		await until(() => fs.existsSync(marker(stable)));
		assert.match(fs.readFileSync(marker(stable), 'utf8'), /--updated \/S/);
		console.log('Offline startup, failed NSIS installation, manual retry and install on quit passed.');

		// Simulate the previous installer retained by a differential NSIS build.
		fs.copyFileSync(path.join(dir, 'v' + stable, setup(stable)), path.join(cache, 'installer.exe'));
		const pending = path.join(cache, 'pending');
		assert(fs.existsSync(path.join(pending, setup(stable))));
		const abandoned = path.join(pending, 'temp-' + setup(preview));
		const recent = path.join(pending, '0-temp-' + setup(preview));
		const unrelated = path.join(pending, 'user.txt');
		for (const file of [abandoned, recent, unrelated]) fs.writeFileSync(file, 'fixture');
		fs.utimesSync(abandoned, 1, 1);
		await launch(['--qa-pinned-updates', '--closetotray']);
		await phase('current');
		assert(!JSON.parse(fs.readFileSync(config)).desktopUpdateState.attempt);
		assert(!fs.existsSync(path.join(pending, setup(stable))), 'Installed copy left in pending cache');
		assert(!fs.existsSync(abandoned));
		assert(fs.existsSync(recent) && fs.existsSync(unrelated));
		assert(fs.existsSync(path.join(cache, 'installer.exe')), 'Missing differential base');
		assert.equal(await app.evaluate(({ app }) => app.getVersion()), stable);
		assert.equal(await page.evaluate(() => localStorage.getItem('update-test')), 'retained');
		if (fuzz) await fuzz.checkTransfers(context);
		const before = requests.length;
		await menu('Include', true);
		await phase('ready');
		const ranges = requests.slice(before).filter(r => r.url.endsWith(setup(preview)));
		const transferred = ranges.reduce((n, r) => n + r.bytes, 0);
		assert(ranges.length && ranges.every(r => r.range), 'Expected differential download without full fallback');
		assert(transferred > 0 && transferred < releases[1].assets[1].size);
		console.log('Differential installer bytes', transferred, 'of', releases[1].assets[1].size);
		const win = await app.browserWindow(page);
		await win.evaluate(w => w.close());
		await delay(500);
		assert(!await win.evaluate(w => w.isVisible()));
		assert(!fs.existsSync(marker(preview)));
		await win.evaluate(w => w.show());
		await click('Remind me later');
		// Closing to tray was exercised above. Explicit Quit still saves settings.
		await app.evaluate(({ Menu }) => {
			const item = Menu.getApplicationMenu().items.flatMap(i => i.submenu?.items || [])
				.find(i => i.label?.startsWith('Close to'));
			if (item?.checked) item.click(item);
		});
		await quit();
		assert(!fs.existsSync(marker(preview)));
		console.log('Relaunch, retained settings, differential download and tray behavior passed.');

		if (process.env.SSAPP_TEST_UPDATE_FFMPEG === '1') {
			await launch(['--qa-pinned-updates']);
			await phase('ready');
			const socket = dgram.createSocket('udp4');
			await new Promise(resolve => socket.bind(0, '127.0.0.1', resolve));
			const port = socket.address().port;
			await new Promise(resolve => socket.close(resolve));
			const status = () => page.evaluate(() => ipcRenderer.invoke('video-feed:restream', 'status', 'encoder-input'));
			await page.locator('a[data-page="multistream"]').click();
			assert((await status()).hasFFmpeg);
			await page.locator('[data-protocol]').selectOption('srt');
			await page.locator('[data-port]').fill(String(port));
			await page.locator('[data-toggle-encoder]').click();
			await until(async () => (await status()).encoder?.enabled);
			const sender = spawn('ffmpeg', [
				'-v', 'error', '-nostdin', '-re', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=30',
				'-f', 'lavfi', '-i', 'sine=frequency=800:sample_rate=48000', '-t', '45', '-c:v', 'libx264',
				'-preset', 'ultrafast', '-g', '30', '-c:a', 'aac', '-f', 'mpegts',
				'srt://127.0.0.1:' + port + '?mode=caller&pkt_size=1316',
			], { windowsHide: true, stdio: 'ignore', timeout: 50000 });
			try {
				await until(async () => (await status()).encoder?.message === 'Receiving');
				await page.locator('#main-navigation a').first().click();
				await click('Install when I quit');
				const buttons = await app.evaluate(() => global.updateFixture.dialogs.at(-1).buttons);
				assert(!buttons.includes('Restart and update'));
				await delay(2000);
				assert.equal((await status()).encoder.message, 'Receiving');
				assert.equal(sender.exitCode, null);
				await quit();
				await delay(1200);
				assert(!fs.existsSync(marker(preview)));
				console.log('Active SRT input blocked restart and installation on quit.');
			} finally {
				sender.kill();
			}
		}

		await launch(['--qa-pinned-updates']);
		await phase('ready');
		const file = path.join(pending, setup(preview));
		fs.appendFileSync(file, 'modified');
		await quit();
		await delay(800);
		assert(!fs.existsSync(marker(preview)), 'Installer changed after verification must be rejected');

		await launch(['--qa-pinned-updates']);
		await phase('ready');
		const closed = app.waitForEvent('close', { timeout: 15000 });
		await app.evaluate(() => { global.updateFixture.choice = 'Restart and update'; });
		await page.locator('#newver .desktop-update').click().catch(() => {});
		await closed;
		app = null;
		await until(() => fs.existsSync(marker(preview)));
		assert.match(fs.readFileSync(marker(preview), 'utf8'), /--updated \/S --force-run/);
		await launch();
		await phase('current');
		assert.equal(await app.evaluate(({ app }) => app.getVersion()), preview);
		await quit();
		const previousRequests = requests.length;
		await launch();
		await phase('current');
		assert.equal(requests.length, previousRequests, 'Recent current result was not reused');
		await menu('Include', false);
		await phase('current');
		assert(requests.length > previousRequests, 'Channel selection did not refresh the feed');
		await quit();
		console.log('Tampered cache rejected, restart requested, prerelease installed and downgrade skipped.');
	} finally {
		if (app && app.process().exitCode === null) {
			const closed = app.waitForEvent('close', { timeout: 5000 }).catch(() => {});
			await app.evaluate(({ app }) => app.exit(1)).catch(() => {});
			await closed;
		}
		server.closeAllConnections();
		server.close();
	}
}

async function run() {
	assert.equal(process.platform, 'win32', 'Run the Windows installer test on Windows');
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-updater-e2e-'));
	try {
		await exercise(dir);
	} finally {
		await fs.promises.rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })
			.catch(error => console.warn('Could not remove test directory', dir, error.code));
	}
}

run().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
