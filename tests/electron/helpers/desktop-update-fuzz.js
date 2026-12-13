'use strict';

// Feed and transfer faults are confined to the loopback server in desktop-updates-e2e.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { checkWindowsUpdate } = require('../../../scripts/check-windows-update');
const { verifyRelease } = require('../../../scripts/windows-update-release');

const seed = Number(process.env.SSAPP_UPDATE_SEED || 20261213) >>> 0;
let random = seed;
function pick(values) {
	random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
	return values[Math.floor(random / 0x100000000 * values.length)];
}

function checkAssets(dir, stable, preview, key) {
	const folder = path.join(dir, 'v' + stable);
	const file = 'socialstreamninja-setup-' + stable + '.exe';
	const check = () => checkWindowsUpdate(folder, stable, key);
	check();
	assert.throws(() => checkWindowsUpdate(folder, stable), /trusted key/);
	for (const name of [file, file + '.sig', file + '.blockmap', 'latest.yml']) {
		const target = path.join(folder, name);
		const previous = fs.readFileSync(target);
		const other = path.join(dir, 'v' + preview, name.replace(stable, preview));
		fs.writeFileSync(target, fs.readFileSync(other));
		try {
			assert.throws(check, 'Accepted mismatched ' + name);
		} finally {
			fs.writeFileSync(target, previous);
		}
	}
	check();
	console.log('Matched Windows build accepted, mismatched files and untrusted key rejected.');
}

async function checkPublished(dir, release, key, port) {
	const folder = path.join(dir, release.tag_name);
	const version = release.tag_name.slice(1);
	const build = { ...checkWindowsUpdate(folder, version, key), version, channel: 'stable', percent: 100 };
	const download = url => fetch('http://127.0.0.1:' + port + '/' + url.split('/download/')[1]);
	const check = (data, options) => verifyRelease(folder, build, data, { key, download, ...options });
	await check({ ...release, draft: true, immutable: false }, { draft: true });
	await check(release);
	await assert.rejects(check({ ...release, immutable: false }), /not locked/);
	await assert.rejects(check({ ...release, prerelease: true }), /Wrong release channel/);
	await assert.rejects(check({ ...release, assets: release.assets.slice(1) }), /Expected one upload/);
	const mismatched = structuredClone(release);
	mismatched.assets[1].digest = mismatched.assets[0].digest;
	await assert.rejects(check(mismatched), /Wrong GitHub digest/);
	await assert.rejects(check(release, { download: async () => new Response('incomplete') }));
	console.log('Draft hashes, immutable public downloads and mismatched release checks passed.');
}

async function checkFeed({ releases, requests, menu, state, until, setHandler }) {
	console.log('Desktop update fuzz seed', seed);
	const [stable, preview] = releases;
	const statuses = {};
	for (let i = 0; i < 128; i++) {
		const include = i % 2 === 0;
		const page = [];
		let expected = 'current', version;
		// Build the expected result as we add progressively newer releases.
		// Only scramble their display order after the outcome is known.
		for (const source of releases) {
			const release = structuredClone(source);
			const kind = pick(['ok', 'ok', 'draft', 'missing', 'unsigned', 'uploading', 'mutable', 'no digest', 'no map', 'no yml']);
			const installer = release.assets.find(a => a.name.endsWith('.exe'));
			if (kind === 'missing') continue;
			if (kind === 'draft') release.draft = true;
			if (kind === 'mutable') release.immutable = false;
			if (kind === 'uploading') installer.state = 'new';
			if (kind === 'no digest') installer.digest = null;
			if (kind === 'unsigned') release.assets = release.assets.filter(a => !a.name.endsWith('.sig'));
			if (kind === 'no map') release.assets = release.assets.filter(a => !a.name.endsWith('.blockmap'));
			if (kind === 'no yml') release.assets = release.assets.filter(a => a.name !== 'latest.yml');
			page.push(release);
			if (release.draft || (release.prerelease && !include)) continue;
			version = release.tag_name.slice(1);
			expected = ['ok', 'no map'].includes(kind) ? 'available' : 'manual';
		}
		page.push({ ...stable, tag_name: 'dev-build' }, { ...stable, tag_name: 'v0.4.60' });
		if (pick([true, false])) page.reverse();
		const status = i === 6 ? 403 : i === 7 ? 429 : pick([200, 200, 200, 200, 502, 503, 504, 200]);
		const longHistory = i === 127;
		if (longHistory) {
			expected = 'available';
			version = stable.tag_name.slice(1);
		} else if (status !== 200) {
			expected = 'error';
			version = undefined;
		}
		setHandler(({ url }, res) => {
			if (url === '/latest') return res.end(JSON.stringify(stable));
			if (url !== '/api') return false;
			if (longHistory) {
				return res.end(JSON.stringify(Array.from({ length: 100 }, (_, n) => ({
					...preview, tag_name: 'v1.0.' + n, assets: [],
				}))));
			}
			return res.writeHead(status, { 'Retry-After': '1' }).end(JSON.stringify(page));
		});
		const before = requests.length;
		await menu('Include', include);
		await until(async () => requests.length > before && (await state()).phase !== 'checking');
		const s = await state();
		assert.deepEqual([s.phase, s.version, s.onQuit], [expected, version, false], 'feed case ' + i);
		assert(requests.slice(before).every(r => r.url === '/api' || r.url === '/latest'));
		statuses[s.phase] = (statuses[s.phase] || 0) + 1;
		if (status === 403 || status === 429) {
			const count = requests.length;
			await menu('Check for updates');
			await until(async () => (await state()).phase === 'error');
			assert.equal(requests.length, count, 'Retry-After was ignored');
			await delay(1050);
		}
	}
	setHandler(null);
	console.log('128 release checks passed', statuses);
}

async function checkTransfers({ releases, cache, dir, requests, menu, phase, state, setHandler }) {
	const [stable, preview] = releases;
	const name = preview.assets.find(a => a.name.endsWith('.exe')).name;
	const read = n => fs.readFileSync(path.join(dir, preview.tag_name, n));
	const pending = path.join(cache, 'pending');
	const base = path.join(cache, 'installer.exe');
	const old = fs.readFileSync(base);
	const bytes = read(name);
	const trials = [
		'no map', 'missing old map', 'missing new map', 'damaged map', 'lost base', 'stale base',
		'failed range', 'stale manifest', 'wrong size', 'signature outage', 'dropped transfer',
		'bad transfer', 'corrupt cache', 'incomplete cache', 'old cache index', 'unavailable cache', 'stalled range',
	];
	let full = 0, differential = 0, rejected = 0;
	while (trials.length) {
		const fault = pick(trials);
		trials.splice(trials.indexOf(fault), 1);
		console.log('Testing', fault);
		const start = requests.length;
		// Every trial starts from the same simulated installation.
		fs.rmSync(pending, { recursive: true, force: true });
		fs.mkdirSync(pending);
		fs.rmSync(path.join(cache, 'current.blockmap'), { force: true });
		fs.writeFileSync(base, old);
		if (fault === 'lost base') fs.unlinkSync(base);
		if (fault === 'stale base') fs.writeFileSync(base, Buffer.alloc(old.length));
		if (fault === 'old cache index') fs.writeFileSync(path.join(pending, 'update-info.json'), '{');
		if (fault === 'incomplete cache') fs.writeFileSync(path.join(pending, 'temp-' + name), bytes.subarray(0, 1024));
		if (fault === 'corrupt cache') {
			const sha512 = crypto.createHash('sha512').update(bytes).digest('base64');
			fs.writeFileSync(path.join(pending, 'update-info.json'), JSON.stringify({ fileName: name, sha512 }));
			fs.writeFileSync(path.join(pending, name), bytes.subarray(0, 1024));
		}
		if (fault === 'unavailable cache') {
			fs.rmdirSync(pending);
			fs.writeFileSync(pending, 'unavailable');
		}
		const direct = ['no map', 'bad transfer', 'dropped transfer'].includes(fault);
		setHandler(({ url, range }, res) => {
			if (url === '/api' && direct) {
				const assets = preview.assets.filter(a => !a.name.endsWith('.blockmap'));
				return res.end(JSON.stringify([stable, { ...preview, assets }]));
			}
			if (url.endsWith('.sig') && fault === 'signature outage') return res.writeHead(503).end();
			if (url.endsWith('latest.yml')) {
				const yml = read('latest.yml').toString();
				if (fault === 'stale manifest') return res.end(yml.replace(preview.tag_name.slice(1), '0.4.63'));
				if (fault === 'wrong size') return res.end(yml.replace('size: ' + bytes.length, 'size: 10'));
			}
			if (url.endsWith('.blockmap')) {
				const prev = url.startsWith('/' + stable.tag_name + '/');
				if (fault === (prev ? 'missing old map' : 'missing new map')) return res.writeHead(404).end();
				if (fault === 'damaged map') return res.end('incomplete');
			}
			if (!url.endsWith('.exe')) return false;
			if (fault === 'stalled range' && range) return true;
			if (fault === 'failed range' && range) return res.writeHead(503).end();
			if (fault === 'dropped transfer') {
				res.writeHead(200, { 'Content-Length': bytes.length });
				res.write(bytes.subarray(0, pick([900, 6400, 112000])));
				setTimeout(() => res.destroy(), 75);
				return true;
			}
			if (fault === 'bad transfer') {
				const damaged = Buffer.from(bytes);
				damaged[pick([0, 35, bytes.length - 1])] ^= 1;
				return res.end(damaged);
			}
			return false;
		});
		await menu('Include', true);
		const pass = !['stale manifest', 'wrong size', 'signature outage', 'dropped transfer', 'bad transfer',
			'unavailable cache'].includes(fault);
		await phase(pass ? 'ready' : 'error', fault === 'stalled range' ? 65000 : 20000);
		assert.equal((await state()).onQuit, pass, fault);
		const downloads = requests.slice(start).filter(r => r.url.endsWith('.exe'));
		const complete = downloads.filter(r => !r.range).length;
		if (fault === 'failed range' || fault === 'stalled range') assert(downloads.some(r => r.range), fault);
		assert(complete <= 1, 'Repeated full download during ' + fault);
		if (pass) {
			assert.deepEqual(fs.readFileSync(path.join(pending, name)), bytes);
			if (['corrupt cache', 'incomplete cache', 'old cache index'].includes(fault)) {
				assert(downloads.some(r => r.range) && !complete, fault);
				differential++;
			} else {
				assert.equal(complete, 1, fault);
				full++;
			}
		} else {
			if (!direct) assert.equal(downloads.length, 0, fault);
			rejected++;
		}
		await menu('Include', false);
		await phase('current');
		assert(!(await state()).onQuit);
	}
	setHandler(null);
	fs.rmSync(pending, { recursive: true, force: true });
	fs.rmSync(path.join(cache, 'current.blockmap'), { force: true });
	fs.writeFileSync(base, old);
	console.log('17 installer transfer trials passed', { full, differential, rejected });
}

module.exports = { checkAssets, checkPublished, checkFeed, checkTransfers };
