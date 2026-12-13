'use strict';

const semver = require('semver');
const { policyPrefix } = require('./desktop-update-signature');

// Mac packages can skip several desktop releases. Match the installed app's
// architecture, including an Intel app running under Rosetta.
function selectMacRelease(releases, installed, prereleases, arch) {
	if (!Array.isArray(releases)) throw Error('Unexpected GitHub response');
	if (arch !== 'arm64' && arch !== 'x64') return null;
	let selected = null;
	for (const release of releases) {
		if (release?.draft !== false || typeof release.prerelease !== 'boolean') continue;
		if (release.prerelease && !prereleases) continue;
		const tag = release.tag_name;
		if (typeof tag !== 'string' || !/^v?\d+\.\d+\.\d+$/.test(tag)) continue;
		const version = semver.valid(tag);
		if (!version || !semver.gt(version, selected?.version || installed)) continue;
		if (!Array.isArray(release.assets)) continue;
		const base = 'socialstreamninja_mac_v' + version + '_' + arch;
		const files = release.assets.filter(asset => asset?.state === 'uploaded' &&
			Number.isSafeInteger(asset.size) && asset.size > 0);
		const zips = files.filter(asset => asset.name === base + '.zip');
		const [zip] = zips;
		if (!zip && !files.some(asset => asset.name === base + '.dmg')) continue;
		selected = {
			tag, version, prerelease: release.prerelease, macArch: arch, body: release.body,
			name: zip?.name, size: zip?.size, digest: zip?.digest,
			supported: release.immutable === true && zips.length === 1 && /^sha256:[a-f0-9]{64}$/.test(zip.digest) &&
				typeof release.body === 'string' && release.body.includes(policyPrefix(arch)),
		};
	}
	return selected;
}

module.exports = { selectMacRelease };
