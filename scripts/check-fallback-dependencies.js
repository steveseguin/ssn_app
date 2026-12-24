'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// Dynamic imports and generated URLs cannot all be discovered from HTML.
const requiredSpeechFiles = [
    'neural-tts/runtime.js', 'neural-tts/ort.wasm.min.mjs', 'neural-tts/NOTICE', 'neural-tts/kitten-models.json',
    'neural-tts/ort-wasm-simd-threaded.mjs', 'neural-tts/ort-wasm-simd-threaded.wasm',
    'neural-tts/ort-wasm-simd-threaded.asyncify.mjs',
    'neural-tts/ort-wasm-simd-threaded.asyncify.part1.bin', 'neural-tts/ort-wasm-simd-threaded.asyncify.part2.bin',
    'kitten-tts/kitten-tts-lib.js', 'kitten-tts/kitten_tts_nano_v0_1.onnx', 'kitten-tts/voices.json',
    'kitten-tts/ort-wasm-simd-threaded.jsep.wasm', 'kitten-tts/LICENSE', 'kitten-tts/NOTICE',
    'piper/piper-o91UDS6e.js', 'piper/piper_phonemize.data', 'piper/piper_phonemize.wasm', 'piper/piper-tts-proper.js',
    'ort.min.js', 'ort-wasm.wasm', 'ort-wasm-simd.wasm'
].map(file => 'thirdparty/' + file);

function isExcludedFallbackPath(file) {
    const normalized = file.replace(/\\/g, '/');
    return normalized === 'cloud' || normalized.startsWith('cloud/') ||
        /(^|\/)(?:ssn-)?viewer-privacy(?:\/|$)/.test(normalized);
}

function globToRegExp(pattern) {
    const escaped = pattern.replace(/^\/+/, '').replace(/\\/g, '/').replace(/[.+^${}()|[\]\\]/g, '\\$&');
    const source = escaped.replace(/\*\*|\*|\?/g, token => {
        if (token === '**') return '.*';
        return token === '*' ? '[^/]*' : '[^/]';
    });
    return new RegExp('^' + source + '$');
}

function matchesPattern(file, pattern) {
    return globToRegExp(pattern).test(file);
}

function createFallbackMatcher(patterns) {
    // Git's last matching rule wins, including explicit SSN_FALLBACK_EXTRA paths.
    const rules = patterns.map(pattern => ({
        include: !pattern.startsWith('!'),
        regex: globToRegExp(pattern.replace(/^!/, ''))
    })).reverse();
    return file => {
        if (isExcludedFallbackPath(file)) return false;
        const rule = rules.find(rule => rule.regex.test(file));
        return !!rule && rule.include;
    };
}

function findReferences(text, file, inventory) {
    const references = new Set();
    const directory = path.posix.dirname(file);
    if (file === 'popup.html') {
        // Game picker values are paths for generated overlay links, not local resources.
        text = text.replace(/(<option\s+value=["'])games\/[\w-]+\.html(?=["'])/gi, '$1');
    }
    if (file === 'popup.js') {
        // The popup also compares these link values and lists their supported server modes.
        text = text.replace(/const FULL_SERVER_GAME_PATHS = new Set\(\[[^\]]*\]\);/, paths =>
            paths.replace(/["']games\/[\w-]+\.html["']/g, ''))
            .replace(/(?:buildGeneratedUrl\(\s*|===\s*)["']games\/[\w-]+\.html["']/g, '');
    }
    const add = raw => {
        if (/^(?:[a-z]+:|\/\/|#)/i.test(raw) || /[${}\\]/.test(raw)) return;
        const clean = raw.split(/[?#]/)[0];
        if (!/\.(?:js|mjs|css|json|geojson|wasm|data|onnx|woff2?|ttf|png|svg|jpe?g|gif|webp|html)$/i.test(clean)) return;
        const target = path.posix.normalize(clean.startsWith('/') ? clean.slice(1) : path.posix.join(directory, clean));
        if (inventory.has(target)) references.add(target);
    };
    for (const match of text.matchAll(/(?:\b(?:src|href)\s*=\s*["']([^"']+)["']|\burl\(\s*["']?([^\s)'";]+)|["']((?:\.\.?\/|thirdparty\/|shared\/|sources\/|games\/)[^"'\r\n]+)["'])/g)) {
        // Navigation links may intentionally open separately hosted apps such as Lite.
        if (/^href\s*=/.test(match[0]) && /\.html(?:[?#]|$)/.test(match[1] || '')) continue;
        add(match[1] || match[2] || match[3]);
    }
    return [...references];
}

function checkFallbackDependencies(root, patterns, optionalPatterns = []) {
    // Git's index includes sparse-checkout omissions, so missing files cannot hide from the gate.
    const files = execFileSync('git', ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'],
        { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split('\0').filter(Boolean);
    const inventory = new Set(files);
    const included = createFallbackMatcher(patterns);
    const optional = createFallbackMatcher(optionalPatterns);
    const missing = [];
    for (const file of files) {
        if (!included(file)) continue;
        const absolute = path.join(root, file);
        if (!fs.existsSync(absolute)) throw new Error(`Bundled source is missing: ${file}`);
        if (file === 'shared/tts/neural-worker.js') {
            for (const dependency of requiredSpeechFiles) {
                if (!inventory.has(dependency) || !included(dependency)) missing.push(`${file} -> ${dependency}`);
            }
        }
        if (!/\.(html|js|mjs|css)$/.test(file)) continue;
        // Vendor internals contain platform imports and examples, not app entry points.
        if (file.startsWith('thirdparty/')) continue;
        for (const dependency of findReferences(fs.readFileSync(absolute, 'utf8'), file, inventory)) {
            if (!included(dependency) && !optional(dependency)) missing.push(`${file} -> ${dependency}`);
        }
    }
    if (missing.length) throw new Error(`Fallback bundle omits required local assets:\n${missing.join('\n')}\nUpdate the bundle patterns before releasing.`);
    return { checkedFiles: files.filter(included).length };
}
module.exports = { checkFallbackDependencies, createFallbackMatcher, findReferences, matchesPattern, isExcludedFallbackPath, requiredSpeechFiles };
