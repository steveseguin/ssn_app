'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const { app, dialog, shell } = require('electron');
const semver = require('semver');
const { fetch } = require('undici');
const { verifySignature } = require('./desktop-update-signature');

const PROJECT = 'steveseguin/social_stream';
const RELEASES = 'https://github.com/' + PROJECT + '/releases';
const SETTINGS = 'desktopUpdates';
const DOWNLOAD_IDLE_MS = 45000;
const PARTIAL_MAX_AGE_MS = 48 * 60 * 60 * 1000;

async function removeInstalledCopy(file) {
	// NSIS can still hold its executable open while launching the new app.
	const backoff = [250, 500, 1000];
	for (let attempt = 0; ; attempt++) {
		try {
			await fs.promises.unlink(file);
			return;
		} catch (error) {
			if (error.code === 'ENOENT') return;
			if (!['EPERM', 'EACCES', 'EBUSY'].includes(error.code) || attempt >= backoff.length) throw error;
			await delay(backoff[attempt]);
		}
	}
}

function isInstalledBuild() {
	// NSIS extracts these helpers at install time. The unpacked and portable
	// builds share the same Electron files but must never install over SSApp.
	return process.platform === 'win32' && process.arch === 'x64' && app.isPackaged &&
		!process.env.PORTABLE_EXECUTABLE_FILE && !process.env.PORTABLE_EXECUTABLE_DIR &&
		app.getVersion() !== '0.0.0' &&
		['installer-user-path.ps1', 'installer-firewall.ps1', 'app-update.yml']
			.every(name => fs.existsSync(path.join(process.resourcesPath, name)));
}

// Numbered test releases have ordinary vX.Y.Z tags. Their GitHub prerelease
// flag is independent of both SemVer suffixes and the in-app web Beta switch.
function selectRelease(releases, installed, prereleases) {
	if (!Array.isArray(releases)) throw Error('Unexpected GitHub response');
	let selected = null;
	for (const release of releases) {
		if (release?.draft !== false || typeof release.prerelease !== 'boolean') continue;
		if (release.prerelease && !prereleases) continue;
		const tag = release.tag_name;
		if (typeof tag !== 'string' || !/^v?\d+\.\d+\.\d+$/.test(tag)) continue;
		const version = semver.valid(tag);
		if (!version || !semver.gt(version, selected?.version || installed)) continue;
		const assets = Array.isArray(release.assets) ? release.assets.filter(asset => asset?.state === 'uploaded') : [];
		const name = 'socialstreamninja-setup-' + version + '.exe';
		const installer = assets.find(asset => asset.name === name);
		const supported = !!installer && Number.isSafeInteger(installer.size) && installer.size > 0 &&
			/^sha256:[a-f0-9]{64}$/.test(installer.digest) && assets.some(asset => asset.name === 'latest.yml') &&
			assets.some(asset => asset.name === name + '.sig' && asset.size === 256);
		selected = {
			tag, version, name, supported, size: installer?.size, digest: installer?.digest,
			prerelease: release.prerelease, blockmap: assets.some(asset => asset.name === name + '.blockmap'),
		};
	}
	return selected;
}

async function fetchReleases(suffix) {
	// Use Node's HTTPS stack for the independent GitHub asset digest. Never
	// accept a feed, installer path or checksum supplied by the renderer.
	const response = await fetch('https://api.github.com/repos/' + PROJECT + '/releases' + suffix, {
		headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'SSApp/' + app.getVersion() },
		redirect: 'error', signal: AbortSignal.timeout(10000),
	});
	if (suffix === '/latest' && response.status === 404) return null;
	if (!response.ok) throw Error('GitHub returned HTTP ' + response.status);
	return response.json();
}

async function findRelease(prereleases) {
	const releases = await fetchReleases('?per_page=100');
	const selected = selectRelease(releases, app.getVersion(), prereleases);
	// A long run of prereleases can push the last stable release off page one.
	if (!prereleases && !selected && releases.length === 100 && !selectRelease(releases, '0.0.0', false)) {
		const latest = await fetchReleases('/latest');
		return selectRelease([latest], app.getVersion(), false);
	}
	return selected;
}

// NSIS copies the running installer to the root of the updater cache. Keep
// that differential base and any deferred update. Only prune the pending
// copy once the installed version confirms the upgrade succeeded.
async function cleanPendingUpdates() {
	try {
		if (!process.env.LOCALAPPDATA) return;
		const { name } = require(path.join(app.getAppPath(), 'package.json'));
		if (!/^[a-z0-9_-]+$/i.test(name)) return;
		const cache = path.join(process.env.LOCALAPPDATA, name.toLowerCase() + '-updater');
		const pending = path.join(cache, 'pending');
		for (const dir of [cache, pending]) {
			const stat = await fs.promises.lstat(dir);
			if (!stat.isDirectory() || stat.isSymbolicLink()) return;
		}
		const entries = await fs.promises.readdir(pending, { withFileTypes: true });
		const installed = file => {
			const match = /^socialstreamninja-setup-(\d+\.\d+\.\d+)\.exe$/.exec(file);
			return match && semver.valid(match[1]) && semver.lte(match[1], app.getVersion());
		};
		for (const entry of entries) {
			if (!entry.isFile()) continue;
			const file = path.join(pending, entry.name);
			if (installed(entry.name)) await removeInstalledCopy(file);
			else if (/^(?:\d+-)?temp-socialstreamninja-setup-\d+\.\d+\.\d+\.exe$/.test(entry.name)) {
				const { mtimeMs } = await fs.promises.stat(file);
				if (Date.now() - mtimeMs > PARTIAL_MAX_AGE_MS) await fs.promises.unlink(file);
			}
		}
		const info = path.join(pending, 'update-info.json');
		if (!entries.some(e => e.isFile() && e.name === 'update-info.json')) return;
		if (installed(JSON.parse(await fs.promises.readFile(info, 'utf8')).fileName)) {
			await fs.promises.unlink(info);
			await fs.promises.unlink(path.join(pending, 'current.blockmap'));
		}
	} catch (error) {
		// Windows can still have the installer open at relaunch. Retry next startup.
		if (error.code !== 'ENOENT') console.warn('[Desktop updates] Cache cleanup skipped', error.code || error.name);
	}
}

async function verifyDigest(file, release) {
	const hash = crypto.createHash('sha256');
	for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
	if ('sha256:' + hash.digest('hex') !== release.digest) throw Error('Installer checksum mismatch');
}

async function verifyRelease(base, release) {
	const response = await fetch(base + release.name + '.sig', { signal: AbortSignal.timeout(15000) });
	if (!response.ok) throw Error('Could not fetch the Windows update signature');
	const signature = Buffer.from(await response.arrayBuffer());
	if (signature.length !== 256 || !verifySignature(release.version, release.digest, signature)) {
		throw Error('Invalid Windows update signature');
	}
}

// electron-updater 6.8 uses a Node socket timeout, but Electron net requests
// don't expose that socket. Watch the actual response bytes on this updater
// only. A failed range can still fall back to a full download.
function watchTransfers(updater, token) {
	const executor = updater.httpExecutor;
	const original = executor.addTimeOutHandler;
	const active = new Set();
	const cancel = () => {
		for (const abort of active) abort();
	};
	token.on('cancel', cancel);
	executor.addTimeOutHandler = (request, reject) => {
		const reset = () => { if (active.has(abort)) timer.refresh(); };
		const finish = () => {
			clearTimeout(timer);
			active.delete(abort);
		};
		const abort = () => {
			if (!active.has(abort)) return;
			finish();
			request.abort();
			reject(Error(token.cancelled ? 'Update cancelled' : 'Update download stalled'));
		};
		const timer = setTimeout(abort, DOWNLOAD_IDLE_MS);
		active.add(abort);
		// In Electron the writable request can close before response headers arrive.
		request.once('abort', finish);
		request.once('error', finish);
		request.once('response', response => {
			reset();
			response.on('data', reset);
			response.once('end', finish);
			response.once('error', finish);
		});
	};
	return () => {
		token.removeListener('cancel', cancel);
		executor.addTimeOutHandler = original;
		cancel();
	};
}

class DesktopUpdater {
	constructor({ store, notify, busy, quit }) {
		this.store = store;
		this.notify = notify;
		this.busy = busy;
		this.quit = quit;
		this.automatic = store.get(SETTINGS + '.automatic') === true;
		this.prereleases = store.get(SETTINGS + '.prereleases') === true;
		this.state = { phase: 'idle' };
		this.generation = 0;
		this.task = cleanPendingUpdates();
	}

	setPhase(phase, percent) {
		this.state = {
			phase, version: this.release?.version, prerelease: this.release?.prerelease,
			percent, onQuit: !!this.pending?.install, deferred: !!this.pending?.deferred,
		};
		this.notify(this.state);
	}

	start() {
		if (this.state.phase === 'idle') this.check();
		return this.state;
	}

	configure(key, enabled) {
		if (this.closing) return;
		this.store.set(SETTINGS + '.' + key, enabled);
		this[key] = enabled;
		this.check();
	}

	check() {
		if (this.closing) return;
		const generation = ++this.generation;
		this.cancellation?.cancel();
		this.pending = null;
		this.release = null;
		this.setPhase('checking');
		// A channel change can interrupt a download. Let it release the cache
		// before a new download starts, and discard all stale results.
		this.task = Promise.resolve(this.task).then(async () => {
			if (generation !== this.generation) return;
			const release = await findRelease(this.prereleases);
			if (generation !== this.generation) return;
			this.release = release;
			if (!release) return this.setPhase('current');
			if (!release.supported) return this.setPhase('manual');
			if (this.automatic && !this.busy()) return this.startDownload(generation);
			this.setPhase('available');
		}).catch(error => this.failed(generation, error));
		return this.task;
	}

	failed(generation, error) {
		if (generation !== this.generation) return;
		console.warn('[Desktop updates]', error.code || error.message?.split('\n')[0]);
		this.setPhase('error');
	}

	startDownload(generation) {
		this.task = this.download(generation).catch(error => this.failed(generation, error));
	}

	async download(generation) {
		this.setPhase('downloading');
		const release = this.release;
		const base = RELEASES + '/download/' + release.tag + '/';
		await verifyRelease(base, release);
		if (generation !== this.generation) return;
		const { NsisUpdater } = require('electron-updater');
		const updater = new NsisUpdater({ provider: 'generic', url: base, useMultipleRangeRequest: false });
		// The SSApp signing certificate is self-signed. Authenticate the exact
		// bytes against the digest signed by the pinned release key above.
		let verified = false;
		updater.verifyUpdateCodeSignature = async (_publishers, file) => {
			await verifyDigest(file, release);
			verified = true;
			return null;
		};
		// Only the normal SSApp quit path may apply a verified update, after
		// settings are flushed. Crashes, session switches and tray hides skip it.
		updater.autoInstallOnAppQuit = false;
		updater.autoDownload = false;
		updater.disableWebInstaller = true;
		updater.disableDifferentialDownload = !release.blockmap;
		updater.logger = null;
		updater.on('download-progress', ({ percent }) => {
			const value = Math.floor(percent);
			if (generation === this.generation && value !== this.state.percent) this.setPhase('downloading', value);
		});

		let timer;
		let result;
		try {
			result = await Promise.race([updater.checkForUpdates(), new Promise((_, reject) => {
				timer = setTimeout(() => reject(Error('Update metadata timed out')), 20000);
			})]);
		} finally {
			clearTimeout(timer);
		}
		if (generation !== this.generation) return;
		const info = result?.updateInfo;
		const file = info?.files?.[0];
		if (!result?.isUpdateAvailable || info?.version !== release.version || info.files?.length !== 1 ||
			file?.url !== release.name || file.size !== release.size || info.packages || !file.sha512) {
			throw Error('Update metadata did not match the selected Windows installer');
		}
		this.cancellation = result.cancellationToken;
		const stopWatching = watchTransfers(updater, this.cancellation);
		try {
			const [installer] = await updater.downloadUpdate(result.cancellationToken);
			if (generation !== this.generation) return;
			this.setPhase('verifying');
			// A cache hit skips the updater's verifier.
			if (!verified) await verifyDigest(installer, release);
			if (generation !== this.generation) return;
			this.pending = { updater, installer, release, install: this.automatic, restart: false };
			this.setPhase('ready');
		} finally {
			stopWatching();
			this.cancellation = null;
		}
	}

	async review(refresh = false) {
		if (this.showing || this.closing) return;
		this.showing = true;
		try {
			if (refresh && !['checking', 'downloading', 'verifying', 'ready'].includes(this.state.phase)) {
				await this.check();
				if (this.closing) return;
			}
			const generation = this.generation;
			const { phase, version, percent, prerelease } = this.state;
			const title = 'Desktop updates';
			const label = version ? 'SSApp ' + version + (prerelease ? ' (prerelease)' : '') : 'SSApp';
			const actions = new Map();
			let message;
			if (phase === 'ready') {
				message = label + ' is ready to install.';
				if (!this.busy()) actions.set('Restart and update', () => {
					if (this.busy()) return;
					this.pending.install = this.pending.restart = true;
					this.quit();
				});
				actions.set('Install when I quit', () => {
					this.pending.install = true;
					this.pending.deferred = false;
					this.setPhase('ready');
				});
				actions.set('Remind me later', () => {
					this.pending.install = false;
					this.pending.deferred = true;
					this.setPhase('ready');
				});
			} else if (phase === 'available') {
				message = label + ' is available.';
				actions.set('Download update', () => this.startDownload(generation));
			} else if (phase === 'manual') message = label + ' is available as a manual download.';
			else if (phase === 'error') message = 'Could not check or verify the update. You can retry or download manually.';
			else if (phase === 'current') message = 'Your desktop app is up to date.';
			else if (phase === 'checking') message = 'Checking for updates…';
			else if (phase === 'verifying') message = 'Verifying ' + label + '…';
			else message = 'Downloading ' + label + (percent == null ? '…' : ' (' + percent + '%)');
			if (phase === 'error') actions.set('Retry', () => this.check());
			if (phase !== 'ready') {
				const url = this.release ? RELEASES + '/tag/' + this.release.tag : RELEASES;
				actions.set('View releases', () => shell.openExternal(url));
				actions.set('Close', () => {});
			}
			const buttons = [...actions.keys()];
			const cancelId = buttons.length - 1;
			const { response } = await dialog.showMessageBox({
				type: 'info', title, message, buttons, cancelId, defaultId: cancelId,
				detail: phase === 'ready' && this.busy() ? 'Stop multistreaming before you quit. SSApp skips installation while streaming.' :
					'Installed version ' + app.getVersion() + '. Manage automatic updates under Help → Desktop updates.',
			});
			if (generation === this.generation && !this.closing) await actions.get(buttons[response])?.();
		} finally {
			this.showing = false;
		}
	}

	menu() {
		return {
			label: 'Desktop updates',
			submenu: [
				{ label: 'Check for updates…', click: () => this.review(true) },
				{ type: 'checkbox', label: 'Automatically download and install on quit', checked: this.automatic,
					click: item => this.configure('automatic', item.checked) },
				{ type: 'checkbox', label: 'Include desktop prereleases', checked: this.prereleases,
					click: item => this.configure('prereleases', item.checked) },
			],
		};
	}

	beginQuit() {
		this.closing = true;
		this.generation++;
		this.cancellation?.cancel();
		const pending = this.pending;
		this.pending = null;
		if (!pending?.install || this.busy() || this.sessionEnding) return null;
		return async () => {
			try {
				await verifyDigest(pending.installer, pending.release);
				if (this.sessionEnding) return;
				pending.updater.quitAndInstall(true, pending.restart);
			} catch (error) {
				console.warn('[Desktop updates] Skipping installation', error.message);
			}
		};
	}
}

module.exports = { DesktopUpdater, isInstalledBuild, selectRelease };
