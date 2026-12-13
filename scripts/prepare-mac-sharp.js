'use strict';

// npm normally installs only the host CPU's optional dependencies. The Mac
// release builds both CPUs from one checkout, using the same version of Sharp.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function prepareMacSharp(root, arch) {
	const modules = path.join(root, 'node_modules');
	const sharp = path.join(modules, 'sharp');
	const { optionalDependencies } = require(path.join(sharp, 'package.json'));
	const missing = [];
	for (const name of ['sharp-darwin-' + arch, 'sharp-libvips-darwin-' + arch]) {
		const id = '@img/' + name;
		const version = optionalDependencies[id];
		if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error('Expected an exact Sharp dependency for ' + id);
		const target = path.join(modules, id);
		const nested = path.join(sharp, 'node_modules', id);
		const installed = fs.existsSync(nested) ? nested : target;
		if (!fs.existsSync(installed)) missing.push({ id, version, target });
		else if (require(path.join(installed, 'package.json')).version !== version) {
			throw Error('Reinstall dependencies before packaging. Expected ' + id + '@' + version);
		}
	}
	if (!missing.length) return;

	// Install outside the checkout so npm cannot prune the other architecture
	// or change the project lockfile. Only copy missing, version-checked packages.
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-sharp-'));
	try {
		const specs = missing.map(({ id, version }) => id + '@' + version);
		console.log('[packaging] Installing Mac dependencies', specs.join(', '));
		// npm can reject an explicit foreign CPU even with --cpu. Only relax
		// the host restriction for these two pinned packages in the empty folder.
		execFileSync('npm', ['install', '--prefix', tmp, '--force', '--ignore-scripts',
			'--no-save', '--no-package-lock', '--no-audit', '--no-fund', ...specs], { cwd: tmp, stdio: 'inherit' });
		for (const { id, version, target } of missing) {
			const source = path.join(tmp, 'node_modules', id);
			const pkg = require(path.join(source, 'package.json'));
			if (pkg.name !== id || pkg.version !== version || !pkg.cpu?.includes(arch) || !pkg.os?.includes('darwin')) throw Error('Unexpected package for ' + id);
			fs.cpSync(source, target, { recursive: true, force: false, errorOnExist: true });
		}
	} finally {
		fs.rmSync(tmp, { recursive: true, force: true });
	}
}

if (require.main === module) {
	if (process.platform !== 'darwin') throw Error('Run the macOS build on a Mac');
	for (const arch of ['x64', 'arm64']) prepareMacSharp(path.resolve(__dirname, '..'), arch);
}
