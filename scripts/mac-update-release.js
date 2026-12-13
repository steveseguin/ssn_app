'use strict';

// The Mac build job validates the signed, stapled bundle inside each ZIP.
// Compare that job's checksum before asking the rollout key to sign it.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const plist = require('plist');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const semver = require('semver');

const { runRelease } = require('./windows-update-release');

async function macBuild(file, channel, percentage, expected) {
	const name = path.basename(file);
	const match = /^socialstreamninja_mac_v(\d+\.\d+\.\d+)_(arm64|x64)\.zip$/.exec(name);
	assert(match && semver.valid(match[1]) && match[1] !== '0.0.0', 'Expected a numbered SSApp Mac ZIP');
	assert(['prerelease', 'stable'].includes(channel) && /^(?:100|[1-9]?\d)$/.test(percentage),
		'Expected stable or prerelease and a percentage from 0 to 100');
	const [, version, macArch] = match;
	const info = fs.lstatSync(file);
	assert(info.isFile() && info.size > 0, 'Missing Mac ZIP');
	const hash = crypto.createHash('sha256');
	const full = crypto.createHash('sha512');
	for await (const bytes of fs.createReadStream(file)) {
		hash.update(bytes);
		full.update(bytes);
	}
	const digest = 'sha256:' + hash.digest('hex');
	if (expected !== undefined) assert.equal(digest, 'sha256:' + expected, 'Mac ZIP differs from the verified build');
	// Both macOS and Windows ship bsdtar. Read the actual packaged metadata
	// after authenticating the ZIP against the reviewed build checksum.
	const xml = execFileSync('tar', ['-xOf', file, 'socialstream.app/Contents/Info.plist'], { encoding: 'utf8' });
	const metadata = plist.parse(xml);
	assert.equal(metadata.CFBundleShortVersionString, version, 'Wrong version inside Mac ZIP');
	const minimumSystemVersion = metadata.LSMinimumSystemVersion;
	assert(minimumSystemVersion, 'Missing minimum macOS version');
	return { name, version, macArch, minimumSystemVersion, digest, sha512: full.digest('base64'), channel, percent: Number(percentage) };
}

async function main([mode, zip, channel, percentage, option, ...extra]) {
	const sign = mode === 'sign';
	assert(zip && !extra.length && (sign ? /^[0-9a-f]{64}$/.test(option) :
		mode === 'verify' && (!option || option === '--draft')),
		'Expected sign ZIP CHANNEL PERCENT SHA256 or verify ZIP CHANNEL PERCENT [--draft]');
	const file = path.resolve(zip);
	const build = await macBuild(file, channel, percentage, sign ? option : undefined);
	await runRelease(mode, path.dirname(file), build, sign ? undefined : option);
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
	console.error(error.message);
	process.exitCode = 1;
});

module.exports = { macBuild };
