'use strict';

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const sdk = 'github.com/steveseguin/chunkcast-sdk/go@v0.1.0-beta.4';

// Collect notices from the same target-specific dependency graph as the binary.
function writeNotices(directory, options) {
	const template = '{{if .Module}}{{if not .Module.Main}}{{.Module.Path}}@{{.Module.Version}}\t{{.Module.Dir}}{{end}}{{end}}';
	const modules = execFileSync('go', ['list', '-p=2', '-mod=readonly', '-deps', '-f', template,
		'./cmd/chunkcast-publish'], options).split(/\r?\n/).filter(Boolean);
	const goRoot = execFileSync('go', ['env', 'GOROOT'], options).trim();
	const notices = [];
	// Go copies the repository license into the published submodule.
	const local = process.env.SSAPP_CHUNKCAST_SOURCE;
	const license = local && !fs.existsSync(path.join(options.cwd, 'LICENSE')) ?
		path.join(options.cwd, '..', 'LICENSE') : path.join(options.cwd, 'LICENSE');
	if (!local || fs.existsSync(license)) notices.push('Chunkcast SDK\n\n' + fs.readFileSync(license, 'utf8').trim());
	for (const entry of ['Go\t' + goRoot, ...Array.from(new Set(modules)).sort()]) {
		const [name, root] = entry.split('\t');
		const files = fs.readdirSync(root).filter(file => /^(LICENSE|NOTICE|PATENTS)(\.txt|\.md)?$/i.test(file)).sort();
		if (!files.some(file => /^LICENSE/i.test(file))) throw Error('Missing license for ' + name);
		for (const file of files) notices.push(name + ' / ' + file + '\n\n' + fs.readFileSync(path.join(root, file), 'utf8').trim());
	}
	fs.writeFileSync(path.join(directory, 'THIRD-PARTY-NOTICES.txt'), notices.join('\n\n') + '\n');
}

function buildChunkcast(platform, arch, directory) {
	const env = {
		...process.env, CGO_ENABLED: '0', GOWORK: 'off',
		GOOS: platform === 'win32' ? 'windows' : platform,
		GOARCH: arch === 'x64' ? 'amd64' : arch,
	};
	const options = { env, windowsHide: true, encoding: 'utf8' };
	const source = process.env.SSAPP_CHUNKCAST_SOURCE ||
		JSON.parse(execFileSync('go', ['mod', 'download', '-json', sdk], options)).Dir;
	const output = path.join(directory, platform === 'win32' ? 'chunkcast-publish.exe' : 'chunkcast-publish');
	options.cwd = path.resolve(source);
	fs.mkdirSync(directory, { recursive: true });
	console.log('[packaging] Building Chunkcast for ' + platform + '/' + arch);
	execFileSync('go', ['build', '-p=2', '-mod=readonly', '-buildvcs=false', '-trimpath', '-ldflags=-s -w',
		'-o', output, './cmd/chunkcast-publish'], { ...options, stdio: 'inherit' });
	writeNotices(directory, options);
}

if (require.main === module) {
	buildChunkcast(process.platform, process.arch,
		path.join(__dirname, '..', 'build', 'chunkcast', process.platform + '-' + process.arch));
}

module.exports = async function afterPack(context) {
	if (context.electronPlatformName === 'darwin') require('./mac-package').restoreFilters(context);
	await require('./prunePackagedNativeBinaries')(context);
	const platform = context.electronPlatformName;
	const arch = require('builder-util').Arch[context.arch];
	if (!['win32', 'linux', 'darwin'].includes(platform) || !['x64', 'arm64'].includes(arch)) return;
	// Windows signs executables under app.asar.unpacked after this hook.
	const resources = context.packager.getResourcesDir(context.appOutDir);
	buildChunkcast(platform, arch, path.join(resources, 'app.asar.unpacked', 'chunkcast'));
	if (platform === 'darwin' && arch === 'arm64') {
		const { buildKokoroM1, library } = require('./build-kokoro-m1');
		const unpacked = path.join(resources, 'app.asar.unpacked');
		if (fs.existsSync(path.join(unpacked, library))) buildKokoroM1(unpacked);
		else console.warn('[packaging] No matching Kokoro runtime. Using standard CPU speech.');
	}
	if (platform === 'darwin') require('./mac-package').checkMacPackage(resources, arch);
};
