'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { pipeline } = require('node:stream/promises');
const { app, autoUpdater } = require('electron');
const { fetch } = require('undici');
const semver = require('semver');

function installedMac() {
	if (process.platform !== 'darwin' || !app.isPackaged || process.mas ||
		!['arm64', 'x64'].includes(process.arch) || app.getVersion() === '0.0.0') return false;
	const bundle = path.resolve(app.getPath('exe'), '../../..');
	const parent = path.dirname(bundle);
	if (!bundle.endsWith('.app') || !['/Applications', path.join(os.homedir(), 'Applications')].includes(parent)) return false;
	try {
		fs.accessSync(parent, fs.constants.W_OK);
		fs.accessSync(bundle, fs.constants.W_OK);
		return true;
	} catch {
		return false;
	}
}

function cacheFolder() {
	return path.join(app.getPath('userData'), 'mac-updates');
}

async function cleanMacUpdates(keep) {
	const folder = cacheFolder();
	try {
		if (!(await fs.promises.lstat(folder)).isDirectory()) return;
		for (const entry of await fs.promises.readdir(folder, { withFileTypes: true })) {
			if (!entry.isFile() || entry.name === keep) continue;
			const match = /^socialstreamninja_mac_v(\d+\.\d+\.\d+)_(arm64|x64)\.zip(\.part)?$/.exec(entry.name);
			if (!match) continue;
			const file = path.join(folder, entry.name);
			if (!keep && !match[3] && match[2] === process.arch && semver.valid(match[1]) &&
				semver.gt(match[1], app.getVersion()) && Date.now() - (await fs.promises.stat(file)).mtimeMs < 48 * 3600000) continue;
			await fs.promises.unlink(file);
		}
	} catch (error) {
		if (error.code !== 'ENOENT') console.warn('[Desktop updates] Mac cache cleanup skipped', error.code);
	}
}

async function cachedMacZip(release) {
	const file = path.join(cacheFolder(), release.name);
	try {
		if (!(await fs.promises.lstat(cacheFolder())).isDirectory()) return null;
		const info = await fs.promises.lstat(file);
		if (!info.isFile()) throw Error('Invalid Mac update file');
		if (info.size === release.size && await validMacZip(file, release)) return file;
		await fs.promises.unlink(file);
	} catch (error) {
		if (error.code !== 'ENOENT') throw error;
	}
	return null;
}

async function validMacZip(file, release) {
	const hash = crypto.createHash('sha256');
	const full = crypto.createHash('sha512');
	for await (const bytes of fs.createReadStream(file)) {
		hash.update(bytes);
		full.update(bytes);
	}
	return 'sha256:' + hash.digest('hex') === release.digest && full.digest('base64') === release.sha512;
}

// Keep Squirrel out of the download phase. Once Squirrel accepts a bundle
// it can install it on exit, even if SSApp later defers or withdraws it.
async function downloadMacZip(url, release, controller, progress) {
	const folder = cacheFolder();
	await fs.promises.mkdir(folder, { recursive: true, mode: 0o700 });
	if (!(await fs.promises.lstat(folder)).isDirectory()) throw Error('Invalid Mac update cache');
	const file = path.join(folder, release.name);
	const partial = file + '.part';
	await cleanMacUpdates(release.name);
	// One in-session retry for a dropped connection. Never carry an
	// unverified prefix across a channel change, cancellation or app exit.
	async function transfer(offset) {
		const headers = { 'Accept-Encoding': 'identity' };
		if (offset) headers.Range = 'bytes=' + offset + '-';
		const response = await fetch(url, { headers, signal: controller.signal, cache: 'no-store' });
		const resume = offset && response.status === 206 &&
			response.headers.get('content-range') === 'bytes ' + offset + '-' + (release.size - 1) + '/' + release.size;
		if (!response.body || (!resume && response.status !== 200)) {
			await response.body?.cancel();
			throw Error('Unexpected Mac update response');
		}
		// A server ignoring Range sent the whole file. Replace the partial.
		if (offset && !resume) await fs.promises.unlink(partial);
		let received = resume ? offset : 0;
		const flags = resume ? fs.constants.O_WRONLY | fs.constants.O_APPEND | fs.constants.O_NOFOLLOW : 'wx';
		await pipeline(response.body, async function* (source) {
			for await (const bytes of source) {
				timer.refresh();
				received += bytes.length;
				if (received > release.size) throw Error('Oversized Mac update');
				progress(Math.floor(100 * received / release.size));
				yield bytes;
			}
		}, fs.createWriteStream(partial, { flags, mode: 0o600 }), { signal: controller.signal });
		if (received !== release.size) throw Object.assign(Error('Incomplete Mac update'), { code: 'INCOMPLETE' });
	}
	const timer = setTimeout(() => controller.abort(), 45000);
	try {
		try {
			await transfer(0);
		} catch (error) {
			const code = error.cause?.code || error.code;
			if (controller.signal.aborted || !['UND_ERR_SOCKET', 'ECONNRESET', 'INCOMPLETE'].includes(code)) throw error;
			const prefix = await fs.promises.lstat(partial);
			if (!prefix.isFile() || !prefix.size || prefix.size >= release.size) throw error;
			await transfer(prefix.size);
		}
		clearTimeout(timer);
		if (!(await validMacZip(partial, release))) throw Error('Mac update checksum mismatch');
		controller.signal.throwIfAborted();
		await fs.promises.rename(partial, file);
		return file;
	} finally {
		clearTimeout(timer);
		await fs.promises.rm(partial, { force: true }).catch(() => {});
	}
}

// The feed exists only during the final handoff, after approval, disk and
// checksum rechecks. Squirrel validates the incoming app's signing identity.
async function stageMacUpdate(file, release) {
	const prefix = '/' + crypto.randomUUID();
	let origin;
	const server = http.createServer((req, res) => {
		if (req.method === 'GET' && req.url === prefix) {
			res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
			res.end(JSON.stringify({
				url: origin + prefix + '/app.zip', name: release.version,
				size: release.size, sha256: release.digest.slice(7),
			}));
		} else if (req.method === 'GET' && req.url === prefix + '/app.zip') {
			res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': release.size });
			pipeline(fs.createReadStream(file), res).catch(() => res.destroy());
		} else {
			res.writeHead(404).end();
		}
	});
	let timer, ready, fail;
	try {
		await new Promise((resolve, reject) => {
			ready = resolve;
			fail = reject;
			timer = setTimeout(() => reject(Object.assign(Error('Mac update staging timed out'), { code: 'ETIMEDOUT' })), 120000);
			server.on('error', reject);
			server.listen(0, '127.0.0.1', () => {
				origin = 'http://127.0.0.1:' + server.address().port;
				autoUpdater.once('error', reject);
				autoUpdater.once('update-downloaded', resolve);
				try {
					autoUpdater.setFeedURL({ url: origin + prefix });
					autoUpdater.checkForUpdates();
				} catch (error) {
					reject(error);
				}
			});
		});
	} finally {
		clearTimeout(timer);
		autoUpdater.removeListener('error', fail);
		autoUpdater.removeListener('update-downloaded', ready);
		server.close();
		server.closeAllConnections();
	}
}

module.exports = { installedMac, cleanMacUpdates, cachedMacZip, downloadMacZip, stageMacUpdate };
