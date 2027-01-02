'use strict';

const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const asar = require('@electron/asar');
const { requiredSpeechFiles } = require('./check-fallback-dependencies');

// electron-builder treats a separate mac.files exclusion list as a second
// matcher with an implicit **/* include. Append to the existing allowlist.
const exclusions = [
	'!build/Release{,/**}',
	'!assets/icons/win{,/**}',
	'!resources/social_stream_fallback/*/{llms,robots}.txt',
	'!**/{.env*,.secret*,.dev.vars*,.npmrc,.netrc,.pypirc,.gitconfig,.DS_Store,Thumbs.db}',
	'!**/{.git,.svn,.ssh,.aws,.config,.cache,.vscode,.idea,.github,.npm,.local,.yarn,__pycache__,__MACOSX}{,/**}',
	'!**/*.{p8,p7b,der,jks,keystore,keychain,keychain-db,mobileprovision,provisionprofile,sqlite,sqlite3,db,har,bak,patch,diff,tmp,zip,dmg,pkg,msi,exe,dll,so}',
	'!**/{credentials.json,secrets.json,service-account*.json,token.json,Login Data,Local State,savedSync.json}',
	'!**/{.codex-tmp*,Cache,Code Cache,GPUCache,Local Storage,Session Storage,IndexedDB}{,/**}',
	'!**/node_modules/**/{__tests__,test,tests,spec,fixtures,benchmark,benchmarks,examples,coverage,scripts}{,/**}',
	'!**/node_modules/**/{.*,CMakeLists.txt,*.gyp,*.c,*.cc,*.cpp,*.h,*.d.cts,*.d.mts,*.tsbuildinfo,*.flow,opslevel.yml,tsconfig*.json,benchmark.js,test.js,tests.js,*.test.js,*.spec.js}',
	'!**/node_modules/{bufferutil,utf-8-validate}/build{,/**}',
	'!**/node_modules/**/prebuilds/!(darwin-${arch}){,/**}',
	'!**/node_modules/**/prebuilds/**/*.bare',
	'!**/node_modules/@img/{sharp,sharp-libvips}-darwin-!(${arch}){,/**}',
	'!**/node_modules/@img/sharp-wasm32{,/**}',
	'!**/node_modules/onnxruntime-node/bin/napi-v3/!(darwin){,/**}',
	'!**/node_modules/onnxruntime-node/bin/napi-v3/darwin/!(${arch}){,/**}',
	'!**/node_modules/onnxruntime-web/{dist,lib}{,/**}',
	'!**/node_modules/@huggingface/transformers/dist/!(transformers.node.cjs|transformers.node.mjs)',
];
const previousFilters = new WeakMap();

function beforePack(context) {
	if (context.electronPlatformName !== 'darwin') return;
	// Use electron-builder's single app notarization pass. Retain the older
	// names used by local signing setups without a second afterSign hook.
	const env = process.env;
	const profile = env.notarytoolProfile || env.NOTARYTOOL_KEYCHAIN_PROFILE || env.APPLE_NOTARY_KEYCHAIN_PROFILE;
	if (profile) env.APPLE_KEYCHAIN_PROFILE ||= profile;
	if (env.appleId) env.APPLE_ID ||= env.appleId;
	if (env.appleIdPassword) env.APPLE_APP_SPECIFIC_PASSWORD ||= env.appleIdPassword;
	if (env.teamId) env.APPLE_TEAM_ID ||= env.teamId;
	const { files } = context.packager.config;
	const root = files.find(set => !set.from && !set.to && Array.isArray(set.filter));
	if (!root?.filter.includes('bootstrap.js')) throw Error('Missing SSApp file allowlist');
	if (previousFilters.has(root)) return;
	previousFilters.set(root, root.filter);
	root.filter = [...root.filter, ...exclusions];
}

function restoreFilters(context) {
	for (const set of context.packager.config.files) {
		if (!previousFilters.has(set)) continue;
		set.filter = previousFilters.get(set);
		previousFilters.delete(set);
	}
}

module.exports = beforePack;
module.exports.restoreFilters = restoreFilters;

// Check both the ASAR index and what actually ships outside the archive.
// In particular, deleting a foreign binary after packing leaves a stale index.
const privatePath = /(^|\/)(?:\.[^/]+|credentials\.json|secrets?\.json|token\.json|service-account[^/]*\.json|savedSync\.json|Login Data|Cookies$|Local State|Local Storage|IndexedDB|Session Storage|GPUCache|Code Cache|__MACOSX)(?:\/|$)/i;
const unwantedFile = /\.(?:env|p8|pem|pfx|p12|key|crt|cer|jks|keychain(?:-db)?|mobileprovision|log|sqlite3?|db|har|bak|patch|diff|tmp|zip|dmg|pkg|msi|exe|dll|so(?:\.\d+)*|bare|ps1|cmd|bat|sh|map)$/i;
const development = /(?:^|\/)(?:__tests__|tests?|spec|fixtures|benchmarks?|examples|coverage|scripts)\/|(?:^|\/)(?:tests?|benchmark|[^/]+\.(?:test|spec))\.[cm]?js$/i;

// The library ships its catalog and artwork. Downloaded and imported audio stays outside the app.
const musicFiles = new Set([
	'resources/music/library.js', 'resources/music/playback.js', 'resources/music/player.js',
	'resources/music/player.css', 'resources/music/catalog.json',
	'resources/music/catalog-art.webp', 'resources/music/catalog-effects.webp',
]);
const radioIcons = new Set(['resources/lora.png', 'resources/netlogger.png']);

function isAppFile(file, top) {
	return top.has(file) || musicFiles.has(file) || radioIcons.has(file) || file === 'tiktok-signing/electron-signer.js' ||
		/^node_modules\//.test(file) ||
		/^resources\/(?:[^/]+\.(?:js|css|html)|edge-tts-LICENSE\.txt|chunkcast\/[^/]+\.(?:svg|js|html)|youtube\/proto\/stream_list\.proto)$/.test(file) ||
		/^resources\/social_stream_fallback\/(?:main|beta)\//.test(file) ||
		/^assets\/(?:icons\/(?:mac\/icon\.icns|png\/\d+x\d+\.png)|voice-whisper-LICENSE\.txt)$/.test(file) ||
		/^tiktok\/[^/]+\.(?:js|json)$/.test(file) ||
		/^Kokoro-82M-ONNX\/(?:(?:config|tokenizer|tokenizer_config)\.json|onnx\/model_quantized\.onnx)$/.test(file);
}

function checkMacPackage(resources, arch) {
	if (!['arm64', 'x64'].includes(arch)) throw Error('Expected a Mac architecture');
	const archive = path.join(resources, 'app.asar');
	const unpacked = archive + '.unpacked';
	const required = new Set([
		'bootstrap.js', 'main.js', 'index.html', 'resources/desktop-updater.js', 'resources/mac-updater.js',
		'resources/mac-update-release.js', 'resources/desktop-update-signature.js', 'resources/video-restream.js',
		...musicFiles, ...radioIcons,
		'tts-worker.js', 'resources/tts-inference.js', 'resources/tts-cpu-graph.js', 'stt-worker.js', 'Kokoro-82M-ONNX/onnx/model_quantized.onnx',
		'node_modules/@huggingface/transformers/dist/transformers.node.mjs',
		'node_modules/onnxruntime-node/bin/napi-v3/darwin/' + arch + '/onnxruntime_binding.node',
	]);
	const top = new Set(require('../package.json').build.files.filter(p => !p.includes('/') && !p.startsWith('!')));
	const disk = new Set(['chunkcast/chunkcast-publish', 'chunkcast/THIRD-PARTY-NOTICES.txt']);
	const speechRoots = new Set();
	const issues = [];
	let count = 0;
	function inspect(prefix, tree) {
		for (const [name, item] of Object.entries(tree.files)) {
			const file = prefix + name;
			if (item.files) {
				inspect(file + '/', item);
				continue;
			}
			count++;
			if (file.endsWith('/shared/tts/neural-worker.js')) {
				speechRoots.add(file.slice(0, -'shared/tts/neural-worker.js'.length));
			}
			if (item.link || privatePath.test(file) || unwantedFile.test(file) ||
				(file.startsWith('node_modules/') && development.test(file)) ||
				!isAppFile(file, top)) issues.push(file);
			if (item.unpacked) disk.add(file);
			else if (/\.(?:node|dylib)$/.test(file)) issues.push('packed native file ' + file);
			if (item.size) required.delete(file);
		}
	}
	inspect('', asar.getRawHeader(archive).header);
	const { helper, library } = require('./build-kokoro-m1');
	if (arch === 'arm64' && disk.has(library)) {
		if (!asar.statFile(archive, 'resources/kokoro-m1.js').size) issues.push('empty Kokoro helper bridge');
		disk.add(helper);
		disk.add(path.posix.join(path.posix.dirname(helper), 'onnxruntime-LICENSE.txt'));
	}
	// The worker loads modules and WASM via file URLs outside the archive.
	for (const root of speechRoots) {
		for (const name of requiredSpeechFiles) {
			const file = root + name;
			if (!disk.has(file)) issues.push('missing unpacked speech dependency ' + file);
		}
	}
	for (const file of required) issues.push('missing ' + file);
	const cpu = arch === 'arm64' ? 'arm64' : 'x86_64';
	function checkDisk(folder, prefix) {
		for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
			const file = prefix + entry.name;
			const absolute = path.join(folder, entry.name);
			if (entry.isDirectory()) checkDisk(absolute, file + '/');
			else if (!entry.isFile() || !disk.delete(file)) issues.push('unexpected unpacked file ' + file);
			else if (/\.(?:node|dylib)$/.test(file) || file === 'chunkcast/chunkcast-publish' || file === helper) {
				const actual = execFileSync('/usr/bin/lipo', ['-archs', absolute], { encoding: 'utf8' }).trim();
				if (!actual.split(/\s+/).includes(cpu)) issues.push('wrong CPU ' + file);
				if (file === helper && !(fs.statSync(absolute).mode & 0o111)) issues.push('not executable ' + file);
			}
		}
	}
	checkDisk(unpacked, '');
	for (const file of disk) issues.push('missing unpacked file ' + file);
	for (const entry of fs.readdirSync(resources, { withFileTypes: true })) {
		const name = entry.name;
		if (entry.isFile() && ['app.asar', 'icon.icns', 'app-update.yml'].includes(name)) continue;
		if (entry.isDirectory() && name === 'app.asar.unpacked') continue;
		if (entry.isDirectory() && name.endsWith('.lproj') && !fs.readdirSync(path.join(resources, name)).length) continue;
		issues.push('unexpected resource ' + name);
	}
	if (issues.length) throw Error('[packaging] Mac package check failed: ' + issues.slice(0, 12).join(', '));
	console.log('[packaging] Checked ' + count + ' app files and unpacked resources for macOS ' + arch);
}

module.exports.checkMacPackage = checkMacPackage;

if (require.main === module) {
	const [bundle, arch] = process.argv.slice(2);
	checkMacPackage(path.join(bundle, 'Contents', 'Resources'), arch);
}
