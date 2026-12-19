'use strict';

const crypto = require('node:crypto');

// RSA public key from the published Windows v0.4.67 signing certificate.
// Ship a replacement pin in a release signed by the existing key before rotating.
const publisherKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtMJpRFTVqfbrj0ggB6ve
Q5r7FU88/Hri8WbilBVaOoaIDlM8tHY5G2UZWmziLZZXvLF3ekQp3MU4km56nhxs
sLACQ9cIM8zcTo4TV569LqLWaEceL9rxig7Im9UN7hqaRpe7FVDFsUPZAp8wlqO5
sB1KMvG5ieT8hSQYh8EqM1nb81einmIh5fQrAlSxVHvmGTRQduZW59Op4p8QhwKA
WUUpvTUZR8Pxbw5ZDphCHpvdEXQOc6C0cv1WOktEBhV/nqKytWg1GeyoUpF9aA11
lmiI9z433MjkdWc6gG/rU7Ajw0A1hHIS6c5iQ0kR1EJ/unvJm34EbFVgd42YN36I
AQIDAQAB
-----END PUBLIC KEY-----`;

function signedMessage(version, digest) {
	return Buffer.from('Social Stream Ninja Windows x64 installer\n' + version + '\n' + digest + '\n');
}

// Add the next offline public key here before changing signers. The feed
// cannot add trusted keys. Retire the old pin in a later signed build.
const publisherKeys = [publisherKey];

function verifyMessage(message, signature, keys = publisherKeys) {
	return signature.length === 256 && [keys].flat().some(key => crypto.verify('sha256', message, key, signature));
}

function verifySignature(version, digest, signature, key) {
	return verifyMessage(signedMessage(version, digest), signature, key);
}

const POLICY_LIFETIME = 180 * 86400000;
function policyPrefix(macArch) {
	if (!macArch) return '<!-- ssapp-windows-v1 ';
	if (macArch !== 'arm64' && macArch !== 'x64') throw Error('Unknown Mac architecture');
	return '<!-- ssapp-mac-' + macArch + '-v2 ';
}

function policyMessage(fields, macArch) {
	const target = macArch ? 'macOS ' + macArch : 'Windows x64';
	return Buffer.from('Social Stream Ninja ' + target + (macArch ? ' rollout v2\n' : ' rollout v1\n') + fields.join(' ') + '\n');
}

function validMacVersion(value) {
	return typeof value === 'string' && /^\d{1,3}\.\d{1,3}(?:\.\d{1,3})?$/.test(value);
}

// Installed Windows v1 and Mac v2 clients require this literal in the signed
// message. Every new approval is for all eligible installations.
const APPROVED = '100';

function policyFields(details) {
	if (Object.hasOwn(details, 'percent')) throw Error('Update approvals do not accept a percentage');
	const { version, digest, sha512, channel, issued = Date.now(), macArch, minimumSystemVersion } = details;
	const fields = [version, digest, sha512, channel, APPROVED, issued, issued + POLICY_LIFETIME];
	if (macArch) {
		if (!validMacVersion(minimumSystemVersion)) throw Error('Invalid minimum macOS version');
		fields.push(minimumSystemVersion);
	}
	return fields;
}

function formatPolicy(fields, signature, macArch) {
	return policyPrefix(macArch) + fields.join(' ') + ' ' + signature.toString('base64') + ' -->';
}

// A separate signed line in the release notes authorizes the immutable package.
// Remember legacy withdrawals for replay protection. Never expand a partial grant.
function readPolicy(release, key, now = Date.now()) {
	const body = release.body;
	const prefix = policyPrefix(release.macArch);
	if (typeof body !== 'string' || !body.includes(prefix)) return null;
	const parts = body.split(prefix);
	if (parts.length !== 2) throw Error('Ambiguous update policy');
	const end = parts[1].indexOf(' -->');
	if (end < 0 || end > 1024) throw Error('Invalid update policy length');
	const fields = parts[1].slice(0, end).split(' ');
	const signature = Buffer.from(fields.pop(), 'base64');
	const [version, digest, sha512, channel, approval, issued, expires, minimumSystemVersion] = fields;
	if (fields.length !== (release.macArch ? 8 : 7) ||
		(release.macArch && !validMacVersion(minimumSystemVersion)) || version !== release.version || digest !== release.digest ||
		!/^([A-Za-z0-9+/]{86})==$/.test(sha512) ||
		channel !== (release.prerelease ? 'prerelease' : 'stable') ||
		(approval !== APPROVED && approval !== '0') || !/^\d{13}$/.test(issued) || !/^\d{13}$/.test(expires) ||
		Number(expires) !== Number(issued) + POLICY_LIFETIME || Number(issued) > now + 300000 ||
		!verifyMessage(policyMessage(fields, release.macArch), signature, key)) {
		throw Error('Invalid signed update policy');
	}
	return { sha512, minimumSystemVersion, withdrawn: approval === '0', issued: Number(issued), expired: Number(expires) <= now };
}

module.exports = { signedMessage, verifySignature, policyFields, policyMessage, policyPrefix, formatPolicy, readPolicy };
