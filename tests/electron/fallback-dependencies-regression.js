'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { checkFallbackDependencies, createFallbackMatcher, requiredSpeechFiles } = require('../../scripts/check-fallback-dependencies');
const { BASE_PATTERNS, TTS_PATTERNS } = require('../../scripts/updateSocialStreamFallback');
const { getSocialStreamSourceUrls } = require('../../resources/social-stream-source-mirrors');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-dependency-guard-'));
try {
    const included = createFallbackMatcher(BASE_PATTERNS);
    const optional = createFallbackMatcher(TTS_PATTERNS);
    for (const file of requiredSpeechFiles) {
        assert(included(file) && !optional(file), 'Required speech dependency marked optional: ' + file);
    }
    assert(!included('thirdparty/kitten_tts_nano_v0_1.onnx'));
    const voice = 'thirdparty/piper/piper-voices/en_US-hfc_female-medium.onnx';
    assert(!included(voice) && optional(voice), 'Keep the full Piper voice pack opt-in');
    execFileSync('git', ['init', root], { stdio: 'ignore' });
    fs.mkdirSync(path.join(root, 'thirdparty'));
    fs.mkdirSync(path.join(root, 'js'));
    fs.writeFileSync(path.join(root, 'index.html'), '<script src="./js/loader.js"></script>');
    fs.writeFileSync(path.join(root, 'js/loader.js'), 'const scripts = ["../thirdparty/new-library.js?v=1"];');
    fs.writeFileSync(path.join(root, 'thirdparty/new-library.js'), 'window.library = true;');
    assert.throws(() => checkFallbackDependencies(root, ['/*.html', '/js/**']), /loader.js -> thirdparty\/new-library.js/);
    checkFallbackDependencies(root, ['/*.html', '/js/**', '/thirdparty/new-library.js']);
    fs.mkdirSync(path.join(root, 'games'));
    fs.writeFileSync(path.join(root, 'games/example.html'), '<p>Example</p>');
    fs.writeFileSync(path.join(root, 'popup.html'), '<option value="games/example.html">Example</option>');
    fs.writeFileSync(path.join(root, 'popup.js'), 'buildGeneratedUrl("games/example.html", params);');
    checkFallbackDependencies(root, ['/popup.html', '/popup.js']);
    fs.appendFileSync(path.join(root, 'popup.html'), '<iframe src="games/example.html"></iframe>');
    assert.throws(() => checkFallbackDependencies(root, ['/popup.html']), /popup.html -> games\/example.html/);
    fs.appendFileSync(path.join(root, 'popup.js'), 'const preview = new URL("games/example.html", location.href);');
    assert.throws(() => checkFallbackDependencies(root, ['/popup.js']), /popup.js -> games\/example.html/);
    // A sparse checkout must still flag a tracked dependency that is not present on disk.
    execFileSync('git', ['-C', root, 'add', '.']);
    fs.unlinkSync(path.join(root, 'thirdparty/new-library.js'));
    assert.throws(() => checkFallbackDependencies(root, ['/*.html', '/js/**']), /new-library.js/);
    assert.throws(() => checkFallbackDependencies(root, ['/*.html', '/js/**', '/thirdparty/**']), /Bundled source is missing/);
    // A generated URL will not appear in the static import list. Marking it
    // optional must still fail when the bundled dock offers the worker.
    fs.mkdirSync(path.join(root, 'shared/tts'), { recursive: true });
    fs.writeFileSync(path.join(root, 'shared/tts/neural-worker.js'), 'const part = i => "part" + i + ".bin";');
    const chunk = 'thirdparty/neural-tts/ort-wasm-simd-threaded.asyncify.part2.bin';
    const patterns = ['/shared/**', ...requiredSpeechFiles.map(file => '/' + file)];
    for (const file of requiredSpeechFiles) {
        if (file === chunk) continue;
        fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
        fs.writeFileSync(path.join(root, file), 'asset');
    }
    assert.throws(() => checkFallbackDependencies(root, patterns), /neural-worker\.js -> .*part2\.bin/);
    fs.writeFileSync(path.join(root, chunk), 'chunk');
    assert.throws(() => checkFallbackDependencies(root, [...patterns, '!/' + chunk], ['/' + chunk]), /part2\.bin/);
    checkFallbackDependencies(root, patterns);
    const canonical = 'https://raw.githubusercontent.com/steveseguin/social_stream/beta/sources/youtube.js';
    assert.deepStrictEqual(getSocialStreamSourceUrls(canonical), [
        'https://cache.socialstream.ninja/beta/sources/youtube.js',
        'https://beta.socialstream.ninja/sources/youtube.js', canonical,
    ]);
    for (const custom of ['https://example.com/sources/youtube.js', 'https://raw.githubusercontent.com/other/repo/main/sources/youtube.js']) {
        assert.deepStrictEqual(getSocialStreamSourceUrls(custom), [custom]);
    }
    console.log('PASS dependency omission, dynamic speech assets, sparse checkout, missing file and source URL isolation checks.');
} finally { fs.rmSync(root, { recursive: true, force: true }); }
