'use strict';

// node --test tests/electron/mac-package-regression.js
// Exercise the real archive and CPU checks without building or signing a DMG.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const asar = require('@electron/asar');
const { checkMacPackage } = require('../../scripts/mac-package');

const root = path.resolve(__dirname, '../..');
const music = [
	'library.js', 'playback.js', 'player.js', 'player.css', 'catalog.json', 'catalog-art.webp', 'catalog-effects.webp',
];

for (const arch of ['arm64', 'x64']) {
	test('Mac music file allowlist on ' + arch, { skip: process.platform !== 'darwin' }, async t => {
		const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-mac-files-'));
		t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
		const source = path.join(tmp, 'app');
		const folder = path.join(source, 'resources/music');
		fs.mkdirSync(folder, { recursive: true });
		for (const name of music) fs.copyFileSync(path.join(root, 'resources/music', name), path.join(folder, name));

		// The checker only requires nonempty content for unrelated JS and model files.
		for (const name of [
			'bootstrap.js', 'main.js', 'index.html', 'resources/desktop-updater.js', 'resources/mac-updater.js',
			'resources/mac-update-release.js', 'resources/desktop-update-signature.js', 'resources/video-restream.js',
			'tts-worker.js', 'resources/tts-inference.js', 'resources/tts-cpu-graph.js', 'stt-worker.js',
			'Kokoro-82M-ONNX/onnx/model_quantized.onnx', 'node_modules/@huggingface/transformers/dist/transformers.node.mjs',
		]) {
			const file = path.join(source, name);
			fs.mkdirSync(path.dirname(file), { recursive: true });
			fs.writeFileSync(file, 'fixture');
		}
		const binding = 'node_modules/onnxruntime-node/bin/napi-v3/darwin/' + arch + '/onnxruntime_binding.node';
		fs.mkdirSync(path.dirname(path.join(source, binding)), { recursive: true });
		fs.copyFileSync(path.join(root, binding), path.join(source, binding));

		async function check() {
			const resources = fs.mkdtempSync(path.join(tmp, 'Resources-'));
			const archive = path.join(resources, 'app.asar');
			await asar.createPackageWithOptions(source, archive, { unpack: '*.node' });
			const extra = path.join(archive + '.unpacked', 'chunkcast');
			fs.mkdirSync(extra);
			// Reuse the matching Mach-O for the publisher architecture check.
			fs.copyFileSync(path.join(root, binding), path.join(extra, 'chunkcast-publish'));
			fs.writeFileSync(path.join(extra, 'THIRD-PARTY-NOTICES.txt'), 'fixture');
			checkMacPackage(resources, arch);
		}

		await check();
		const unexpected = ['personal.mp3', 'private.json', 'extra.js', 'unused.webp'];
		for (const name of unexpected) fs.writeFileSync(path.join(folder, name), 'unexpected');
		await assert.rejects(check(), error => {
			for (const name of unexpected) assert(error.message.includes('resources/music/' + name));
			return true;
		});
		fs.rmSync(folder, { recursive: true });
		await assert.rejects(check(), error => {
			for (const name of music) assert(error.message.includes('missing resources/music/' + name));
			return true;
		});
	});
}
