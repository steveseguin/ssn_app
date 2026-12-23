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
	assert(policy && !policy.expired && !policy.withdrawn, 'Missing, withdrawn or expired desktop update approval');
	if (build.macArch) assert.equal(policy.minimumSystemVersion, build.minimumSystemVersion, 'Minimum macOS differs');
	assert.equal(policy.sha512, build.sha512, 'Approved checksum differs from the package');
}

async function verifyRelease(dir, build, release, { draft = false, key, download = fetch, extraFiles = [] } = {}) {
	const tag = 'v' + build.version;
	assert.equal(release.tag_name, tag, 'Wrong release tag');
	assert.equal(release.prerelease, build.channel === 'prerelease', 'Wrong release channel');
	assert.equal(release.draft, draft, 'Wrong release visibility');
	if (!draft) assert.equal(release.immutable, true, 'The published release is not locked');
	verifyPolicy(build, release.body, key);
	const base = 'https://github.com/' + REPO + '/releases/download/' + tag + '/';
	const files = build.macArch ? [build.name] : [build.name, build.name + '.sig', build.name + '.blockmap', 'latest.yml'];
	for (const name of files.concat(extraFiles)) {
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
	// Older gh versions omit asset digests from release view. Read the draft by its numeric ID.
	const options = { encoding: 'utf8', windowsHide: true };
	const url = execFileSync('gh', ['release', 'view', tag, '--repo', REPO, '--json', 'apiUrl', '--jq', '.apiUrl'], options).trim();
	const id = url.split('/').pop();
	assert(/^\d+$/.test(id), 'Expected a GitHub release ID');
	return JSON.parse(execFileSync('gh', ['api', 'repos/' + REPO + '/releases/' + id], options));
}

async function main([mode, folder, channel, option, ...extra]) {
	assert(['sign', 'verify'].includes(mode) && folder && ['stable', 'prerelease'].includes(channel) &&
		!extra.length &&
		(!option || (mode === 'verify' && option === '--draft')),
		'Expected sign|verify DIRECTORY stable|prerelease [--draft]');
	const dir = path.resolve(folder);
	const manifest = require('js-yaml').load(fs.readFileSync(path.join(dir, 'latest.yml'), 'utf8'));
	const version = manifest.version;
	const { checkWindowsUpdate } = require('./check-windows-update');
	const build = { ...checkWindowsUpdate(dir, version), version, channel };
	await runRelease(mode, dir, build, option);
}

async function runRelease(mode, dir, build, option) {
	const { version, channel } = build;
	if (mode === 'sign') {
		const line = await require('../customSign').signPolicy(build);
		verifyPolicy(build, line);
		console.log(line);
		return;
	}
	const tag = 'v' + version;
	const draft = option === '--draft';
	const extraFiles = [];
	if (draft && !build.macArch) {
		// A valid updater signature alone also accepts a local development build.
		if (process.platform === 'win32') {
			const powershell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
			const args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
				'-File', path.join(__dirname, 'verify-windows-release.ps1'), '-Directory', dir, '-Version', version];
			// Let Windows PowerShell load its own signing modules when Node was started from PowerShell 7.
			const env = Object.fromEntries(
				Object.entries(process.env).filter(([name]) => name.toLowerCase() !== 'psmodulepath')
			);
			execFileSync(powershell, args, { env, windowsHide: true, stdio: 'inherit' });
		}
		extraFiles.push('socialstreamninja-portable.exe', 'socialstreamninja_win_v' + version + '_installer.zip',
			'socialstreamninja_win_v' + version + '_portable.zip');
	}
	let release;
	if (draft) release = loadDraft(tag);
	else {
		const response = await fetch('https://api.github.com/repos/' + REPO + '/releases/tags/' + tag,
			{ redirect: 'error', signal: AbortSignal.timeout(15000) });
		assert(response.ok, 'GitHub release lookup failed with HTTP ' + response.status);
		release = await response.json();
	}
	await verifyRelease(dir, build, release, { draft, extraFiles });
	console.log('Verified', tag, channel, 'update approval and', draft ? 'draft digests' : 'immutable release and public downloads');
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
	console.error(error.message);
	process.exitCode = 1;
});

module.exports = { verifyPolicy, verifyRelease, runRelease };
