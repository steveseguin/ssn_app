'use strict';

// The updater's pinned RSA identity is independent of Windows Authenticode.
const fs = require('node:fs/promises');
const { signUpdate } = require('../../customSign');
const { verifySignature } = require('../../resources/desktop-update-signature');
const { version } = require('../../package.json');

async function main() {
  const setup = 'dist/socialstreamninja-setup-' + version + '.exe';
  const { signature, digest } = await signUpdate(setup, version,
    process.env.SSAPP_SIGNING_CERT, process.env.WIN_CSC_KEY_PASSWORD);
  if (!verifySignature(version, digest, signature)) throw new Error('Wrong updater key');
  await fs.writeFile(setup + '.sig', signature, { flag: 'wx' });
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
