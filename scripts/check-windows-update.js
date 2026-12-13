'use strict';

// Run against the exact files about to be uploaded. This is build-time work only.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');

const { blake2b } = require('@noble/hashes/blake2.js');
const yaml = require('js-yaml');

const { verifySignature } = require('../resources/desktop-update-signature');

function checkWindowsUpdate(dir, version, key) {
	assert(/^\d+\.\d+\.\d+$/.test(version) && version !== '0.0.0', 'Expected a numbered desktop version');
	const name = 'socialstreamninja-setup-' + version + '.exe';
	const installer = path.join(dir, name);
	const info = yaml.load(fs.readFileSync(path.join(dir, 'latest.yml'), 'utf8'));
	assert.equal(info.version, version, 'Wrong release version in latest.yml');
	assert(Array.isArray(info.files) && info.files.length === 1 && !info.packages, 'Expected one offline installer');
	const file = info.files[0];
	assert.equal(file.url, name, 'Wrong setup filename');
	assert.equal(info.path, name, 'Wrong legacy setup path');
	assert.equal(file.size, fs.statSync(installer).size, 'Installer size mismatch');
	const signature = fs.readFileSync(installer + '.sig');
	assert.equal(signature.length, 256, 'Unexpected Windows signature size');

	// electron-builder's v2 NSIS map describes consecutive BLAKE2b-144 chunks.
	// A mismatched map can silently turn every differential update into a full one.
	const map = JSON.parse(gunzipSync(fs.readFileSync(installer + '.blockmap')));
	assert(map.version === '2' && map.files.length === 1, 'Unexpected block map format');
	const { offset, sizes, checksums } = map.files[0];
	assert(offset === 0 && sizes.length > 0 && sizes.length === checksums.length, 'Incomplete block map');
	const sha256 = crypto.createHash('sha256');
	const sha512 = crypto.createHash('sha512');
	const buffer = Buffer.alloc(64 * 1024);
	const fd = fs.openSync(installer, 'r');
	let total = 0;
	try {
		for (const [i, size] of sizes.entries()) {
			assert(Number.isSafeInteger(size) && size > 0 && size <= buffer.length, 'Unexpected block size');
			assert.equal(fs.readSync(fd, buffer, 0, size), size, 'Installer truncated');
			const bytes = buffer.subarray(0, size);
			const digest = Buffer.from(blake2b(bytes, { dkLen: 18 })).toString('base64');
			assert.equal(digest, checksums[i], 'Block map mismatch at byte ' + total);
			sha256.update(bytes);
			sha512.update(bytes);
			total += size;
		}
	} finally {
		fs.closeSync(fd);
	}
	assert.equal(total, file.size, 'Block map does not cover the complete installer');
	assert.equal(sha512.digest('base64'), file.sha512, 'Installer SHA-512 mismatch');
	assert.equal(info.sha512, file.sha512, 'Conflicting checksums in latest.yml');
	const digest = 'sha256:' + sha256.digest('hex');
	assert(verifySignature(version, digest, signature, key), 'Installer signature does not match the trusted key');
	return { name, digest, sha512: file.sha512, blocks: sizes.length };
}

if (require.main === module) {
	const { version } = require('../package.json');
	const verified = checkWindowsUpdate(path.resolve(process.argv[2] || 'dist'), version);
	console.log('Verified', verified.name, verified.blocks, 'blocks.', 'Expected GitHub digest', verified.digest);
}

module.exports = { checkWindowsUpdate };
