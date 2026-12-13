'use strict';

// Real TLS/HTTP responses exercise Electron's onHeadersReceived hook, which
// protocol.handle fixtures do not traverse. All connections terminate locally.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const https = require('https');
const net = require('net');
const { execFileSync } = require('child_process');
const { _electron } = require('playwright-core');
// Hidden background frames can stop animation frames on macOS; poll readiness by timer.
const root = path.resolve(__dirname, '../..');
const site = path.resolve(process.env.SOCIAL_STREAM_SOURCE_DIR || path.join(root, '../social_stream'));
const listen = server => new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));

(async () => {
    const output = fs.mkdtempSync(path.join(os.tmpdir(), 'ssapp-background-mime-'));
    const key = path.join(output, 'fixture-key.pem'), cert = path.join(output, 'fixture-cert.pem');
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', cert,
        '-days', '1', '-subj', '/CN=cache.socialstream.ninja'], { stdio: 'ignore', windowsHide: true });
    let phase = 'page-mime';
    let fault;
    const seen = [];
    const sockets = new Set();
    const server = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, (req, res) => {
        const url = new URL(req.url, 'https://' + req.headers.host);
        const relative = decodeURIComponent(url.pathname).replace(/^\/steveseguin\/social_stream\/(main|beta)\//, '/').replace(/^\/(?:beta\/)?/, '');
        // Let the app's initial fetch validate the real HTML. Only the iframe
        // follows the redirect and encounters the failed document transfer.
        if (fault && req.headers['sec-fetch-dest'] === 'iframe') {
            if (relative === fault.panel + '.html') {
                res.writeHead(302, { location: url.pathname.slice(0, -5) + url.search, 'cache-control': 'no-store' });
                return res.end();
            }
            if (relative === fault.panel) {
                seen.push({ phase, path: relative, host: url.hostname, failure: fault.failure });
                if (fault.failure === 'empty') {
                    res.writeHead(204, { 'cache-control': 'no-store' });
                    return res.end();
                }
                res.writeHead(200, { 'content-type': 'text/html', 'content-length': 32768, connection: 'close' });
                return res.end('<html><body>Incomplete');
            }
        }
        const file = path.resolve(site, relative || 'index.html');
        if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
        const types = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
        const wrong = phase === 'page-mime' && relative === 'background.html' || phase === 'loader-mime' && relative === 'loader.js';
        const type = wrong ? 'application/octet-stream' : types[path.extname(file)] || 'application/octet-stream';
        seen.push({ phase, path: relative, type });
        res.writeHead(200, { 'content-type': type, 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' });
        res.end(fs.readFileSync(file));
    });
    const port = await listen(server);
    const proxy = http.createServer((req, res) => { res.writeHead(503); res.end(); });
    proxy.on('connect', (req, socket, head) => {
        if (!/^(cache\.socialstream\.ninja|socialstream\.ninja|beta\.socialstream\.ninja|raw\.githubusercontent\.com):443$/.test(req.url)) { socket.end('HTTP/1.1 503 Unavailable\r\n\r\n'); return; }
        const upstream = net.connect(port, '127.0.0.1', () => {
            socket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
            if (head.length) upstream.write(head);
            upstream.pipe(socket); socket.pipe(upstream);
        });
        sockets.add(upstream); sockets.add(socket);
        upstream.on('error', () => socket.destroy()); socket.on('error', () => upstream.destroy());
    });
    const proxyPort = await listen(proxy);
    const profile = path.join(output, 'profile'); fs.mkdirSync(profile);
    fs.writeFileSync(path.join(profile, 'savedSync.json'), JSON.stringify({ streamID: 'mimefixture', password: 'false', state: false, settings: {}, wsServer: false }));
    let app;
    let runtimeOutput = '';
    try {
        app = await _electron.launch({ executablePath: require('electron'), cwd: root,
            args: [path.join(__dirname, 'outage-bootstrap.js'), '--test-start-online', '--multiinstance', '--no-hwa', '--ignore-certificate-errors'],
            env: { ...process.env, SSAPP_USER_DATA_DIR: profile, SSAPP_PREFER_LOCAL_ASSETS: '0' } });
        for (const stream of [app.process().stdout, app.process().stderr]) {
            stream.on('data', chunk => {
                runtimeOutput += chunk;
                fs.appendFileSync(path.join(output, 'runtime.log'), chunk);
            });
        }
        const main = await app.firstWindow();
        // The TLS test can start from the fixture site even before packaging
        // creates an offline bundle. The startup outage test covers offline boot.
        await main.waitForFunction(() => document.getElementById('frame2').src.startsWith('https:'));
        await app.evaluate(async ({ BrowserWindow, session }, proxyPort) => {
            const sessions = new Set([session.defaultSession, ...BrowserWindow.getAllWindows().map(w => w.webContents.session)]);
            for (const s of sessions) {
                s.protocol.unhandle('https');
                await s.setProxy({ proxyRules: 'http://127.0.0.1:' + proxyPort });
            }
        }, proxyPort);
        for (phase of ['page-mime', 'loader-mime']) {
            await main.reload({ waitUntil: 'domcontentloaded' });
            await main.waitForFunction(async () => {
                const src = document.getElementById('frame2').src;
                if (!src.startsWith('https:')) return false;
                const state = await ipcRenderer.invoke('socialstream:background-dependencies', src);
                return state?.loader?.status === 'ready';
            }, null, { polling: 100, timeout: 45000 });
            let frame;
            for (let attempt = 0; attempt < 100; attempt++) {
                frame = main.frames().find(f => f.url().startsWith('https:') && f.url().includes('/background.html'));
                if (frame) break;
                await new Promise(resolve => setTimeout(resolve, 100));
            }
            assert(frame, 'The ready background frame must attach to the browser test connection');
            await frame.waitForFunction(() => typeof streamID === 'string' && window.ssappBackgroundLoadState?.status === 'ready' && window.eventFlowSystem?.db, null, { polling: 100, timeout: 45000 });
            assert.equal(await frame.evaluate(() => streamID), 'mimefixture');
            assert.equal(await frame.evaluate(() => document.contentType), 'text/html');
            await main.locator('[data-page="event-flow-editor"]').click();
            assert(seen.some(row => row.phase === phase && row.type === 'application/octet-stream'), 'Wrong MIME traversed actual HTTPS');
            console.log('PASS real HTTPS', phase);
        }
        await main.screenshot({ path: path.join(output, 'editor.png') });
        for (const panel of ['background', 'popup']) {
            const background = panel === 'background';
            const page = background ? 'event-flow-editor' : 'streams';
            const retry = main.locator('#' + panel + '-load-retry');
            for (const failure of ['empty', 'truncated']) {
                phase = panel + '-' + failure;
                fault = { panel, failure };
                await main.reload({ waitUntil: 'domcontentloaded' });
                await main.locator('[data-page="' + page + '"]').click();
                await retry.waitFor({ state: 'visible', timeout: 15000 });
                const sibling = main.frames().find(frame => frame.url().includes(background ? '/popup.html' : '/background.html'));
                assert(sibling, 'Unaffected panel loaded');
                const original = await sibling.evaluate(() => performance.timeOrigin);
                await main.waitForTimeout(1000);
                const attempts = seen.filter(row => row.phase === phase && row.failure).map(row => row.host);
                const cache = 'cache.socialstream.ninja';
                const hosted = 'socialstream.ninja';
                assert.deepStrictEqual(attempts, background ? [cache, cache] : [hosted, hosted, cache], phase);
                fault = null;
                await retry.click();
                await main.waitForFunction(() => ['frame1', 'frame2'].every(id => {
                    const frame = document.getElementById(id);
                    return frame.src.startsWith('https:') && !frame.startup;
                }), null, { polling: 100, timeout: 15000 });
                const restored = main.frames().find(frame => frame.url().includes('/' + panel + '.html'));
                assert(restored, 'The requested panel was reloaded');
                await restored.waitForFunction(isBackground => isBackground
                    ? window.ssappBackgroundLoadState?.status === 'ready' && window.streamID === 'mimefixture'
                    : window.ssapp && typeof window.update === 'function', background, { polling: 100, timeout: 10000 });
                assert(await retry.isHidden(), 'Retry prompt cleared after recovery');
                assert.strictEqual(await sibling.evaluate(() => performance.timeOrigin), original, 'Sibling kept its state');
                console.log('PASS real HTTPS redirected', phase);
            }
        }
        fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(seen, null, 2));
        // Deliver replies queued before shutdown after their real target window closes.
        await app.evaluate(({ BrowserWindow, ipcMain }, output) => {
            const main = BrowserWindow.getAllWindows().find(window => /\/index\.html/.test(window.webContents.getURL()));
            const sender = main.webContents;
            const popupReply = ipcMain.listeners('fromBackgroundPopupResponse')[0];
            const captureReply = ipcMain.listeners('fromBackgroundResponse')[0];
            main.once('closed', () => {
                const errors = [];
                for (const reply of [
                    () => popupReply({ returnValue: null }, { id: 1 }),
                    () => captureReply({ sender, senderFrame: null }, { id: 1 }, { id: 'closed-window' }),
                ]) {
                    try { reply(); } catch (error) { errors.push(error.stack); }
                }
                process.getBuiltinModule('fs').writeFileSync(process.getBuiltinModule('path').join(output, 'shutdown.json'), JSON.stringify(errors));
            });
        }, output);
    } finally {
        if (app) await app.close();
        for (const socket of sockets) socket.destroy();
        server.closeAllConnections(); server.close(); proxy.closeAllConnections(); proxy.close();
        console.log('Evidence:', output);
    }
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(output, 'shutdown.json'), 'utf8')), [], 'Late replies must tolerate a closed main window');
    assert.doesNotMatch(runtimeOutput, /Uncaught Exception|Unhandled Rejection/, 'App shutdown must not raise an error');
})().catch(error => { console.error(error); process.exitCode = 1; });
