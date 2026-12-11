const fs = require('fs-extra');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { checkFallbackDependencies, isExcludedFallbackPath } = require('./check-fallback-dependencies');

const REPO_URL = process.env.SSN_SOCIALSTREAM_REPO || 'https://github.com/steveseguin/social_stream.git';
const BRANCH = process.env.SSN_SOCIALSTREAM_BRANCH || 'main';
const OUTPUT_BRANCH = process.env.SSN_SOCIALSTREAM_OUTPUT_BRANCH || BRANCH;
const REVISION = String(process.env.SSN_SOCIALSTREAM_REVISION || '').trim();
const REQUIRE_EXACT_REVISION = process.env.SSN_SOCIALSTREAM_REQUIRE_EXACT_REVISION === 'true';
const LOCAL_SOURCE = String(process.env.SSN_SOCIALSTREAM_SOURCE || '').trim();
const INCLUDE_TTS = /^true$/i.test(process.env.SSN_INCLUDE_TTS || '');
const EXTRA_PATTERNS = (process.env.SSN_FALLBACK_EXTRA || '')
    .split(/[,;]+/)
    .map((value) => value.trim())
    .filter(Boolean);

const BASE_PATTERNS = [
    // Desktop tools and the core offline displays. Gallery links open on the selected hosted channel.
    '/actions.html',
    '/ai.html',
    '/aievent.html',
    '/aiprompt.html',
    '/audio-library.html',
    '/automix.html',
    '/background.html',
    '/bot.html',
    '/captions.html',
    '/chatbot.html',
    '/chathistory.html',
    '/cohost.html',
    '/commands.html',
    '/dock.html',
    '/reactions.html',
    '/emotes.html',
    '/events.html',
    '/featured.html',
    '/giveaway-control.html',
    '/input.html',
    '/local-browser-model-host.html',
    '/map.html',
    '/message-ai-export.html',
    '/midimonitor.html',
    '/monetization.html',
    '/multi-alerts.html',
    '/obs-control-dock.html',
    '/popup.html',
    '/recover.html',
    '/replaymessages.html',
    '/sampleoverlay.html',
    '/shareplay-callback.html',
    '/spotify.html',
    '/stream-chat.html',
    '/themes/spotlight-compact.css',
    '/streamelements-importer.html',
    '/streamerbot.html',
    '/tipjar.html',
    '/tts.html',
    '/urleditor.html',
    '/vdo.html',
    '/voice-control.html',
    '/whatnot-report.html',
    '/*.js',
    '/*.json',
    '/*.ico',
    '/*.png',
    '/*.svg',
    '/*.css',
    '/*.md',
    '/*.txt',
    '/actions/**',
    '/audio/**',
    '/icons/**',
    '/js/**',
    '/libs/**',
    '/media/alerts/**',
    '/media/audio/**',
    '/media/stickers/**',
    '/media/user*',
    '/media/sampleavatar.png',
    '/media/celebrate.gif',
    '/media/goldenheart.png',
    '/media/tipsjar.png',
    '/media/vdo.png',
    '/media/app-store-badge.svg',
    '/media/google-play-badge.png',
    '/docs/ssapp.html',
    '/docs/chat-voices.html',
    '/docs/event-reference.html',
    '/docs/youtube-project-setup.html',
    '/docs/css/event-reference.css',
    '/docs/css/guides.css',
    '/docs/css/site-shell.css',
    '/docs/css/styles.css',
    '/docs/css/visual-guides.css',
    '/docs/js/event-reference.js',
    '/docs/js/main.js',
    '/docs/js/site-shell.js',
    '/docs/images/welcome-ninja.webp',
    '/docs/images/chat-voices/**',
    '/providers/**',
    '/settings/**',
    '/shared/**',
    // The popup opens its Grand Prix preview locally and reads chat template thumbnails.
    '/games/grandprix.html',
    '/games/grandprix.js',
    '/games/arcade-kit.js',
    '/games/arcade.css',
    '/games/season.js',
    '/games/stream-packs.js',
    '/themes/previews/chat/*.webp',
    '/themes/previews/reactions/*.webp',
    '/themes/reaction-styles.css',
    '/themes/collections.css',
    '/themes/illustrated-packs/**',
    '/themes/alert-styles/motion.css',
    '/themes/alert-styles/*.webp',
    '/themes/featured-styles/artwork.css',
    '/themes/featured-styles/artwork/**',
    '/img/**',
    '/sources/**',
    '/translations/**',
    '/thirdparty/NotoColorEmoji.ttf',
    '/thirdparty/NotoColorEmoji.full.ttf',
    '/thirdparty/xMQbuFFYT72XzQspDre2.woff2',
    '/thirdparty/xMQbuFFYT72XzQUpDg.woff2',
    '/thirdparty/webmidi3.js',
    '/thirdparty/sentiment.js',
    '/thirdparty/lunr.js',
    '/thirdparty/xlsx.full.min.js',
    '/thirdparty/d3.min.js',
    '/thirdparty/obs-websocket.min.js',
    '/thirdparty/StreamSaver.js',
    '/thirdparty/vdoninja-sdk.js',
    '/thirdparty/pubnub.min.js',
    '/thirdparty/animate.css',
    '/thirdparty/buttons.js',
    '/thirdparty/index.umd.min.js',
    '/thirdparty/marked.umd.min.js',
    '/thirdparty/mitm.html',
    '/thirdparty/pako.min.js',
    '/thirdparty/qrcode.min.js',
    '/thirdparty/jszip.min.js',
    '/thirdparty/matter.min.js',
    '/thirdparty/topojson-client.min.js',
    '/thirdparty/iso-3166.json',
    '/thirdparty/world-110m.json',
    '/thirdparty/map/**',
    '/thirdparty/html2canvas.min.js',
    '/thirdparty/three.global.min.js',
    '/thirdparty/bootstrap.min.css',
    '/thirdparty/bokeh-canvas.js',
    '/thirdparty/fasttext/**',
    '/thirdparty/bergamot/**',
    // Keep the lightweight offline voice engine available in ordinary builds.
    // Only the larger neural voice/model bundles require SSN_INCLUDE_TTS.
    '/thirdparty/espeak-ng-real.js',
    '/thirdparty/espeakng-simple.js',
    '/thirdparty/espeakng.worker.js',
    '/thirdparty/espeakng.worker.data',
    '/thirdparty/transformersjs/**'
];

const TTS_PATTERNS = [
    '/thirdparty/neural-tts/**',
    '/thirdparty/group*',
    '/thirdparty/kitten-tts/**',
    '/thirdparty/kitten_tts_nano_v0_1.onnx',
    '/thirdparty/kokoro-bundle.es.js',
    '/thirdparty/kokoro-bundle.es.ext.js',
    '/thirdparty/kokoro-ort-wasm.wasm',
    '/thirdparty/kokoro-ort-wasm-simd.wasm',
    '/thirdparty/kokoro-ort-wasm-simd-threaded.jsep.wasm',
    '/thirdparty/onnxruntime-web.js',
    '/thirdparty/ort.min.js',
    '/thirdparty/ort-wasm.wasm',
    '/thirdparty/ort-wasm-simd.wasm',
    '/thirdparty/ort-wasm-simd-threaded.jsep.mjs',
    '/thirdparty/ort-wasm-simd-threaded.jsep.wasm',
    '/thirdparty/piper/**',
    '/thirdparty/tf.min.js'
];

function runGit(args) {
    execFileSync('git', args, { stdio: 'inherit' });
}

function normalizePatterns(basePatterns, extraPatterns) {
    const normalized = [...basePatterns];
    for (const pattern of extraPatterns) {
        if (!pattern) continue;
        normalized.push(pattern.startsWith('/') ? pattern : `/${pattern}`);
    }
    return normalized;
}

function globToRegExp(pattern) {
    const normalized = String(pattern || '').replace(/^\/+/, '').replace(/\\/g, '/');
    let expression = '^';
    for (let index = 0; index < normalized.length; index += 1) {
        const character = normalized[index];
        if (character === '*') {
            if (normalized[index + 1] === '*') {
                expression += '.*';
                index += 1;
            } else {
                expression += '[^/]*';
            }
        } else if (character === '?') {
            expression += '[^/]';
        } else {
            expression += character.replace(/[|\\{}()[\]^$+?.]/g, '\\$&');
        }
    }
    return new RegExp(`${expression}$`);
}

function copyLocalFallback(sourceRoot, fallbackRoot, sparsePatterns) {
    const matchers = sparsePatterns.map(globToRegExp);
    let copiedFiles = 0;

    function visit(directory) {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            if (entry.name === '.git') continue;
            const absolutePath = path.join(directory, entry.name);
            const relativePath = path.relative(sourceRoot, absolutePath).split(path.sep).join('/');
            if (isExcludedFallbackPath(relativePath)) continue;
            if (entry.isDirectory()) {
                visit(absolutePath);
                continue;
            }
            if (!entry.isFile() && !entry.isSymbolicLink()) continue;
            if (!matchers.some((matcher) => matcher.test(relativePath))) continue;
            const destination = path.join(fallbackRoot, relativePath);
            fs.ensureDirSync(path.dirname(destination));
            fs.copySync(absolutePath, destination, { dereference: true });
            copiedFiles += 1;
        }
    }

    visit(sourceRoot);
    return copiedFiles;
}

function updateFallback() {
    let tmpRoot = null;
    let sourceRoot = null;
    const fallbackRoot = path.join(__dirname, '..', 'resources', 'social_stream_fallback', OUTPUT_BRANCH);

    const sparsePatterns = normalizePatterns(BASE_PATTERNS, EXTRA_PATTERNS);
    if (!sparsePatterns.length) {
        console.error('[fallback] No sparse-checkout patterns defined. Aborting.');
        process.exit(1);
    }
    if (INCLUDE_TTS) {
        sparsePatterns.push(...TTS_PATTERNS);
    }

    try {
        if (REQUIRE_EXACT_REVISION && (LOCAL_SOURCE || !/^[a-f0-9]{40}$/i.test(REVISION))) {
            throw new Error('Exact Social Stream revision requires a remote checkout and a full commit SHA.');
        }
        if (LOCAL_SOURCE) {
            sourceRoot = path.resolve(LOCAL_SOURCE);
            if (!fs.existsSync(sourceRoot) || !fs.statSync(sourceRoot).isDirectory()) {
                throw new Error(`SSN_SOCIALSTREAM_SOURCE is not a directory: ${sourceRoot}`);
            }
            console.log(`[fallback] Using local Social Stream source at ${sourceRoot}`);
        } else {
            tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ssn-socialstream-'));
            sourceRoot = path.join(tmpRoot, 'social_stream');
            console.log(`[fallback] Cloning ${REPO_URL}#${BRANCH} with sparse checkout ...`);
            const cloneOptions = process.platform === 'win32' ? ['-c', 'core.longpaths=true'] : [];
            runGit(['clone', ...cloneOptions, '--filter=blob:none', '--sparse', '--branch', BRANCH, REPO_URL, sourceRoot]);

            console.log('[fallback] Configuring sparse-checkout allowlist...');
            runGit(['-C', sourceRoot, 'sparse-checkout', 'init', '--no-cone']);
            runGit(['-C', sourceRoot, 'sparse-checkout', 'set', ...sparsePatterns, '!/cloud/']);
            if (REVISION) {
                if (!/^[a-f0-9]{40}$/i.test(REVISION)) throw new Error('Expected a full Social Stream commit SHA.');
                if (REQUIRE_EXACT_REVISION) {
                    const head = execFileSync('git', ['-C', sourceRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
                    if (head !== REVISION.toLowerCase()) {
                        throw new Error(`Social Stream ${BRANCH} resolved to ${head}, not the expected ${REVISION}.`);
                    }
                } else {
                    runGit(['-C', sourceRoot, 'merge-base', '--is-ancestor', REVISION, 'HEAD']);
                    runGit(['-C', sourceRoot, 'checkout', '--detach', REVISION]);
                }
            }
            runGit(['-C', sourceRoot, 'rev-parse', 'HEAD']);
        }

        const dependencyCheck = checkFallbackDependencies(sourceRoot, sparsePatterns, INCLUDE_TTS ? [] : TTS_PATTERNS);
        console.log(`[fallback] Dependency check passed (${dependencyCheck.checkedFiles} selected files).`);
        console.log('[fallback] Included patterns:');
        for (const pattern of sparsePatterns) {
            console.log(`  - ${pattern}`);
        }

        if (INCLUDE_TTS) {
            console.log('[fallback] TTS assets included (SSN_INCLUDE_TTS=true).');
        } else {
            console.log('[fallback] Skipping large TTS assets. Set SSN_INCLUDE_TTS=true to bundle them.');
        }
        if (EXTRA_PATTERNS.length) {
            console.log(`[fallback] Extra patterns requested: ${EXTRA_PATTERNS.join(', ')}`);
        }

        console.log(`[fallback] Updating ${OUTPUT_BRANCH} source bundle at ${fallbackRoot}`);
        fs.removeSync(fallbackRoot);
        fs.ensureDirSync(fallbackRoot);
        if (LOCAL_SOURCE) {
            const copiedFiles = copyLocalFallback(sourceRoot, fallbackRoot, sparsePatterns);
            if (!copiedFiles) throw new Error('No files matched the fallback allowlist in the local source.');
            console.log(`[fallback] Copied ${copiedFiles} allowlisted files from the local source.`);
        } else {
            fs.copySync(sourceRoot, fallbackRoot, {
                dereference: true,
                filter: (src) => {
                    const rel = path.relative(sourceRoot, src);
                    if (!rel || rel === '') return true;
                    return !rel.split(path.sep).includes('.git') && !isExcludedFallbackPath(rel);
                }
            });
        }
        console.log('[fallback] Bundle update complete.');
    } catch (error) {
        console.error('[fallback] Failed to update Social Stream fallback bundle:', error && error.message ? error.message : error);
        process.exit(1);
    } finally {
        if (tmpRoot) {
            try {
                fs.removeSync(tmpRoot);
            } catch (cleanupError) {
                console.warn('[fallback] Failed to clean temporary directory:', cleanupError && cleanupError.message ? cleanupError.message : cleanupError);
            }
        }
    }
}

if (require.main === module) {
    if (process.argv.includes('--check')) {
        const sourceRoot = LOCAL_SOURCE || path.resolve(__dirname, '../../social_stream');
        const result = checkFallbackDependencies(sourceRoot, normalizePatterns(BASE_PATTERNS, EXTRA_PATTERNS).concat(INCLUDE_TTS ? TTS_PATTERNS : []), INCLUDE_TTS ? [] : TTS_PATTERNS);
        console.log(`[fallback] Dependency check passed (${result.checkedFiles} selected files).`);
    } else {
        updateFallback();
    }
}
module.exports = { BASE_PATTERNS, TTS_PATTERNS, copyLocalFallback, normalizePatterns };
