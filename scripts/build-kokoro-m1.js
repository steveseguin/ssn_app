'use strict';

const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const version = '1.21.0';
const runtime = 'node_modules/kokoro-js/node_modules/onnxruntime-node/bin/napi-v3/darwin/arm64';
const library = runtime + '/libonnxruntime.' + version + '.dylib';
const helper = 'build/kokoro-m1/ssapp-kokoro';
const headers = {
	'onnxruntime_c_api.h': '7783e9664bdb0b1b36145b5c8587dd1bc9a399aa000edf2e3dd03003cafc6882',
	'onnxruntime_cxx_api.h': 'b3b27d6a6fced0725e3f188379cca008b1d7a456997684756374d4b388f2cf05',
	'onnxruntime_cxx_inline.h': '7f448e994c732eacd9e49900365fefa8f1ac998a6d6eb78e5f4aab1b8d9d8900',
	'onnxruntime_float16.h': '6c4db3d1954b266c4febe413351af86cac922e3448538e7e452e51d646e56a4a',
};

// The npm package supplies the dylib but no C++ headers. Fetch only at build
// time and pin all four files. Never copy headers or paths into the app.
function buildKokoroM1(destination) {
	if (process.platform !== 'darwin') throw Error('Build the M1 speech helper on a Mac');
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-kokoro-'));
	const output = path.join(destination, helper);
	try {
		for (const [name, digest] of Object.entries(headers)) {
			const url = 'https://raw.githubusercontent.com/microsoft/onnxruntime/v' + version +
				'/include/onnxruntime/core/session/' + name;
			const bytes = execFileSync('/usr/bin/curl', ['-q', '-fsS', '--max-time', '30', '--retry', '2', url]);
			if (createHash('sha256').update(bytes).digest('hex') !== digest) throw Error('Unexpected ' + name);
			fs.writeFileSync(path.join(dir, name), bytes);
		}
		fs.mkdirSync(path.dirname(output), { recursive: true });
		execFileSync('/usr/bin/xcrun', [
			'clang++', '-std=c++17', '-arch', 'arm64', '-mmacosx-version-min=13.3', '-O3', '-mcpu=apple-m1',
			'-ffp-contract=off', '-I', dir, 'native/kokoro-m1.cpp', path.join(destination, library),
			'-Wl,-rpath,@loader_path/../../' + runtime, '-o', output,
		], { cwd: root, stdio: 'inherit' });
		fs.copyFileSync(path.join(root, 'native/onnxruntime-LICENSE.txt'),
			path.join(path.dirname(output), 'onnxruntime-LICENSE.txt'));
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
}

if (require.main === module) buildKokoroM1(root);
module.exports = { buildKokoroM1, library, helper };
