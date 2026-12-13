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

function verifySignature(version, digest, signature, key = publisherKey) {
	return crypto.verify('sha256', signedMessage(version, digest), key, signature);
}

module.exports = { signedMessage, verifySignature };
