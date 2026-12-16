'use strict';

const config = structuredClone(require('../../package.json').build);
// Preserve icon editing in the unsigned job. The signer handles the app
// explicitly, then electron-builder calls the hook for its NSIS targets.
config.win.signtoolOptions = {
  publisherName: 'Steve Seguin',
  signingHashAlgorithms: ['sha256'],
  ...(process.env.WINDOWS_SIGNER && { sign: require.resolve('./sign.cjs') }),
};
config.forceCodeSigning = Boolean(process.env.WINDOWS_SIGNER);
module.exports = config;
