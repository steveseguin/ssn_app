'use strict';

// Read-only GitHub checks. Signing produces a release-note line, never a
// release or tag. Publish and promote only after the operator reviews it.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { readPolicy } = require('../resources/desktop-update-signature');

const REPO = 'steveseguin/social_stream';

function verifyPolicy(build, body, key) {
	const policy = readPolicy({ ...build, body, prerelease: build.channel === 'prerelease' }, key);
	assert(policy && !policy.expired, 'Missing or expired desktop rollout policy');
	if (build.macArch) assert.equal(policy.minimumSystemVersion, build.minimumSystemVersion, 'Minimum macOS differs');
	assert.equal(policy.percent, build.percent, 'Unexpected rollout percentage');
	assert.equal(policy.sha512, build.sha512, 'Rollout checksum differs from the package');
}

async function verifyRelease(dir, build, release, { draft = false, key, download = fetch } = {}) {
	const tag = 'v' + build.version;
	assert.equal(release.tag_name, tag, 'Wrong release tag');
	assert.equal(release.prerelease, build.channel === 'prerelease', 'Wrong release channel');
	assert.equal(release.draft, draft, 'Wrong release visibility');
	if (!draft) assert.equal(release.immutable, true, 'The published release is not locked');
	verifyPolicy(build, release.body, key);
	const base = 'https://github.com/' + REPO + '/releases/download/' + tag + '/';
	const files = build.macArch ? [build.name] : [build.name, build.name + '.sig', build.name + '.blockmap', 'latest.yml'];
	for (const name of files) {
		const matches = release.assets.filter(a => a.name === name && a.state === 'uploaded');
		assert.equal(matches.length, 1, 'Expected one upload of ' + name);
		const [asset] = matches;
		const file = path.join(dir, name);
		assert.equal(asset.size, fs.statSync(file).size, 'Wrong GitHub size for ' + name);
		const local = crypto.createHash('sha256');
		for await (const bytes of fs.createReadStream(file)) local.update(bytes);
		const digest = 'sha256:' + local.digest('hex');
		assert.equal(asset.digest, digest, 'Wrong GitHub digest for ' + name);
		if (name === build.name) assert.equal(digest, build.digest);
		if (draft) continue;
		assert.equal(asset.browser_download_url, base + name);
		const response = await download(base + name, { signal: AbortSignal.timeout(300000) });
		assert.equal(response.status, 200, 'Unexpected download status for ' + name);
		const remote = crypto.createHash('sha256');
		let size = 0;
		for await (const bytes of response.body) {
			size += bytes.length;
			assert(size <= asset.size, 'Oversized download of ' + name);
			remote.update(bytes);
		}
		assert.equal(size, asset.size);
		assert.equal('sha256:' + remote.digest('hex'), digest, 'Public download mismatch for ' + name);
	}
}

function loadDraft(tag) {
	const result = execFileSync('gh', ['release', 'view', tag, '--repo', REPO, '--json',
		'tagName,isDraft,isPrerelease,body,assets'], { encoding: 'utf8', windowsHide: true });
	const data = JSON.parse(result);
	return { tag_name: data.tagName, draft: data.isDraft, prerelease: data.isPrerelease, body: data.body,
		assets: data.assets.map(asset => ({ ...asset, state: asset.state.toLowerCase() })) };
}

async function main([mode, folder, channel, percentage, option, ...extra]) {
	assert(['sign', 'verify'].includes(mode) && folder && ['stable', 'prerelease'].includes(channel) &&
		/^(?:100|[1-9]?\d)$/.test(percentage) && !extra.length &&
		(!option || (mode === 'verify' && option === '--draft')),
		'Expected sign|verify DIRECTORY stable|prerelease PERCENT [--draft]');
	const dir = path.resolve(folder);
	const manifest = require('js-yaml').load(fs.readFileSync(path.join(dir, 'latest.yml'), 'utf8'));
	const version = manifest.version;
	const { checkWindowsUpdate } = require('./check-windows-update');
	const build = { ...checkWindowsUpdate(dir, version), version, channel, percent: Number(percentage) };
	await runRelease(mode, dir, build, option);
}

async function runRelease(mode, dir, build, option) {
	const { version, channel, percent } = build;
	if (mode === 'sign') {
		const line = await require('../customSign').signPolicy(build);
		verifyPolicy(build, line);
		console.log(line);
		return;
	}
	const tag = 'v' + version;
	const draft = option === '--draft';
	let release;
	if (draft) release = loadDraft(tag);
	else {
		const response = await fetch('https://api.github.com/repos/' + REPO + '/releases/tags/' + tag,
			{ redirect: 'error', signal: AbortSignal.timeout(15000) });
		assert(response.ok, 'GitHub release lookup failed with HTTP ' + response.status);
		release = await response.json();
	}
	await verifyRelease(dir, build, release, { draft });
	console.log('Verified', tag, channel, percent + '%', draft ? 'draft digests' : 'immutable release and public downloads');
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
	console.error(error.message);
	process.exitCode = 1;
});

module.exports = { verifyPolicy, verifyRelease, runRelease };
