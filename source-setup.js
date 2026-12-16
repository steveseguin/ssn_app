'use strict';

// Extract handles only from known channel/watch/chat routes for this platform.
// Leave the specialized YouTube, Rumble and authenticated connectors to their
// existing parsers. A URL from another site must not become a username.
function normalizeSimpleSourceInput(target, value) {
    const routes = {
        velora: [/^(?:www\.)?velora\.tv$/, /^\/([^/]+)\/?$/],
        picarto: [/^(?:www\.)?picarto\.tv$/, /^\/(?:chatpopout\/)?([^/]+)(?:\/public)?\/?$/],
        mixcloud: [/^(?:www\.)?mixcloud\.com$/, /^\/(?:live\/)?([^/]+)(?:\/chat)?\/?$/],
        twitcasting: [/^(?:www\.)?twitcasting\.tv$/, /^\/([^/]+)(?:\/broadcaster)?\/?$/],
        younow: [/^(?:www\.)?younow\.com$/, /^\/([^/]+)\/?$/],
        chzzk: [/^chzzk\.naver\.com$/, /^\/(?:live\/)?([a-fA-F0-9]{32})(?:\/chat)?\/?$/],
        nimo: [/^(?:www\.)?nimo\.tv$/, /^\/(?:popout\/chat\/|live\/)?([^/]+)\/?$/],
        sooplive: [/^play\.sooplive\.com$/, /^\/([^/]+)(?:\/\d+)?\/?$/],
        beamstream: [/^(?:www\.)?beamstream\.gg$/, /^\/([^/]+)(?:\/chat)?\/?$/],
        l2games: [/^l2\.games$/, /^\/(?:en\/)?popout\/chat\/([^/]+)\/?$/],
        x: [/^(?:www\.)?(?:x\.com|twitter\.com)$/, /^\/([^/]+)(?:\/livechat)?\/?$/],
        arenasocial: [/^(?:www\.)?arena\.social$/, /^\/(?:live\/)?([^/]+)\/?$/]
    };
    const route = routes[target];
    if (!route) return value;
    let handle = String(value || '').trim().replace(/^@+/, '');
    if (/^(?:https?:\/\/|www\.)/i.test(handle) || handle.includes('/') || route[0].test(handle.toLowerCase())) {
        let url;
        try { url = new URL(/^https?:\/\//i.test(handle) ? handle : 'https://' + handle); } catch (_) { }
        const match = url && !url.username && !url.password && !url.port &&
            /^https?:$/.test(url.protocol) && route[0].test(url.hostname) && url.pathname.match(route[1]);
        if (!match) throw new Error('Enter a channel handle or a channel/chat URL from the selected site.');
        try { handle = decodeURIComponent(match[1]); } catch (_) { handle = ''; }
    }
    const pattern = target === 'twitcasting' ? /^[\w.:-]+$/ : /^[\w.-]+$/;
    if (!pattern.test(handle) || /^(?:\.+|live|chat|explore|discover|login|signup)$/i.test(handle)) {
        throw new Error('Enter the channel handle from its URL, not a home page or video link.');
    }
    return handle;
}

// Public channel routes verified in SSApp's source windows. These are channel
// identifiers, not display names; never append an unparsed URL to a route.
function parseNamedSourceInput(target, value) {
    const definitions = {
        bigo: { hosts: ['www.bigo.tv', 'bigo.tv'], path: /^\/(?:user\/|[a-z]{2}\/)?([^/]+)\/?$/, base: 'https://www.bigo.tv/', suffix: '' },
        loco: { hosts: ['loco.com', 'www.loco.com', 'loco.gg', 'www.loco.gg'], path: /^\/(?:chat\/)?streamers\/([^/]+)\/?$/, base: 'https://loco.com/chat/streamers/', suffix: '' },
        vkvideo: { hosts: ['live.vkvideo.ru', 'live.vkplay.ru', 'vkplay.live'], path: /^\/([^/]+)(?:(?:\/stream\/default)?\/only-chat|\/stream\/sl_\d+)?\/?$/, base: 'https://live.vkvideo.ru/', suffix: '/only-chat' }
    };
    const definition = definitions[target];
    if (!definition) throw new Error('Choose a supported platform.');
    let username = String(value || '').trim().replace(/^@/, '');
    if (/^(?:https?:\/\/|www\.)/i.test(username) || username.includes('/') || definition.hosts.includes(username.toLowerCase())) {
        let url;
        try { url = new URL(/^https?:\/\//i.test(username) ? username : 'https://' + username); } catch (_) { }
        if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port || !definition.hosts.includes(url.hostname)) {
            throw new Error('Paste a channel link from the selected site, or enter its channel ID/handle.');
        }
        const match = url.pathname.match(definition.path);
        if (!match) throw new Error('Use a channel link, not the home page or an individual video link.');
        username = match[1];
    }
    if (!/^[a-zA-Z0-9_.-]{1,128}$/.test(username) || ['.', '..', 'app', 'games', 'show', 'user', 'streamers', 'offline'].includes(username.toLowerCase())) {
        throw new Error('Enter the channel ID/handle from its URL, not its display name.');
    }
    if (target !== 'bigo') username = username.toLowerCase();
    return { username, url: definition.base + encodeURIComponent(username) + definition.suffix };
}

function getSourceSetupPrivacy() {
    const settings = ipcRenderer?.sendSync('fromPopup', { cmd: 'getSettings' })?.settings;
    return { hideLinks: !!settings?.hideyourlinks?.setting };
}

function createSourceSetup(title, description, fields, save) {
    const modal = showModal(`<div class="modal-content source-setup" role="dialog" aria-labelledby="source-setup-title">
        <h2 id="source-setup-title">${title}</h2>${description}
        <form id="source-setup-form">${fields}
            <p id="source-setup-error" role="alert"></p>
            <div class="source-setup-buttons"><button type="submit">${translate("setup.addSource")}</button>
                <button type="button" data-type="cancel">${translate("setup.cancel")}</button></div>
        </form></div>`);
    modal.querySelector('[data-type="cancel"]').onclick = () => closeModal();
    const urlInput = modal.querySelector('#source-setup-input[type="text"]');
    // Browse sites and saved sources prefill the field just after creating the form.
    if (urlInput) queueMicrotask(() => protectSourceUrlInput(urlInput, getSourceSetupPrivacy()));
    modal.querySelector('form').onsubmit = async event => {
        event.preventDefault();
        try { await save(modal); } catch (error) {
            if (modal.isConnected) modal.querySelector('#source-setup-error').textContent = error.message;
            else Toast.error('Unable to add source', error.message);
        }
    };
    return modal;
}

function showNamedSourceSetup(target) {
    const definitions = {
        bigo: ['BIGO Live', 'BIGO ID or broadcaster URL', 'Opens the broadcaster’s watch page, with chat beside the video. Use the BIGO ID or handle in the URL, not the display name.', 'https://www.bigo.tv/123456789'],
        loco: ['Loco', 'Streamer handle or channel URL', 'Opens the channel’s read-only chat pop-out. Use the handle in the streamer URL, not an individual stream/video ID.', 'https://loco.com/streamers/handle'],
        vkvideo: ['VK Video Live', 'Channel handle or channel URL', 'Opens the channel’s chat-only page. Use a VK Video Live channel, not a VK social profile or a regular VK video link.', 'https://live.vkvideo.ru/handle']
    };
    const definition = definitions[target];
    if (!definition) return;
    createSourceSetup('Add ' + definition[0], `<p>${definition[2]}</p>`,
        `<label for="source-setup-input">${definition[1]}</label><input id="source-setup-input" type="text" required autocomplete="off" spellcheck="false" placeholder="${definition[3]}">`,
        async modal => {
            const parsed = parseNamedSourceInput(target, modal.querySelector('input').value);
            closeModal(); // Restore the source template before creating a row.
            const row = await newOtherSource(target, parsed.url, false, { username: parsed.username, sourceFile: 'sources/' + target + '.js' });
            revealAddedSource(row);
        });
}

function showBilibiliSourceSetup() {
    createSourceSetup('Add Bilibili', '<p>Choose the site your live room is on. These are separate regional services; use the room link from that site.</p>',
        `<label for="bilibili-site">Bilibili site</label>
        <select id="bilibili-site" aria-describedby="bilibili-site-help">
            <option value="bilibilicom">Bilibili.com — China</option>
            <option value="bilibilitv">Bilibili.tv / Bstation — international</option>
        </select>
        <p id="bilibili-site-help">Bilibili.com is the Chinese platform; live rooms use live.bilibili.com. Bilibili.tv serves international audiences, especially Southeast Asia. The room links and IDs are different.</p>
        <label for="source-setup-input">Live room URL or room ID</label>
        <input id="source-setup-input" type="text" required autocomplete="off" spellcheck="false" placeholder="Paste the live room URL or its ID">
        <p>Use a live room, not a profile or a recorded video. SSApp opens the live watch page to capture its chat.</p>`,
        async modal => {
            const target = modal.querySelector('select').value;
            let id = modal.querySelector('input').value.trim();
            if (!/^\d+$/.test(id)) {
                let url;
                try { url = new URL(/^https?:\/\//i.test(id) ? id : 'https://' + id); } catch (_) { }
                const match = url && !url.username && !url.password && !url.port && ['https:', 'http:'].includes(url.protocol) && (target === 'bilibilicom'
                    ? url.hostname === 'live.bilibili.com' && url.pathname.match(/^\/(\d+)\/?$/)
                    : /^(?:www\.)?bilibili\.tv$/.test(url.hostname) && url.pathname.match(/^\/(?:[a-z]{2}\/)?live\/(\d+)\/?$/));
                if (!match) throw new Error('Paste a live room URL from the selected Bilibili site, or enter its numeric room ID.');
                id = match[1];
            }
            closeModal();
            revealAddedSource(await newSource(target, id));
        });
}

function showWhatnotSourceSetup() {
    return showSellerSourceSetup('whatnot');
}

function isTikfinitySiteUrl(value) {
    try {
        const host = new URL(value).hostname;
        return host === 'tikfinity.zerody.one' || host === 'tikfinity.com' ||
            host.endsWith('.tikfinity.com') || host.endsWith('.tikfinity-browser-source.com');
    } catch (_) { return false; }
}

function normalizeTikfinityDockUrl(value) {
    let url;
    try { url = new URL(String(value || '').trim()); } catch (_) { }
    if (url && url.protocol === 'https:' && !url.username && !url.password && !url.port) {
        const widget = url.hostname === 'widgets.tikfinity.com' && url.pathname !== '/';
        const legacy = url.hostname === 'tikfinity.zerody.one' && (
            (/^\/widget\/activity-feed\/?$/.test(url.pathname) && !!url.searchParams.get('cid')) ||
            url.pathname.startsWith('/widget/vite/src/activity-feed/'));
        const activityFrame = url.hostname === '44d4d505-b6f1-46fe-94e3-8b61a456f875.tikfinity-browser-source.com';
        if (widget || legacy || activityFrame) return url.href;
    }
    throw new Error('Copy the Activity Feed URL from TikFinity → Overlays → OBS Docks, not the dashboard or OBS Docks settings page.');
}

function showTikfinityDockSetup(sourceId = null) {
    const source = sourceId ? stateManager.getSource(sourceId) : null;
    if (sourceId && (!source || source.target !== 'tikfinity')) return;
    const modal = createSourceSetup('TikFinity OBS Dock',
        `<ol><li>In TikFinity, open <strong>Overlays → OBS Docks</strong>.</li>
            <li>Enable <strong>Show Chat</strong> in the dock settings, save, and copy its Activity Feed URL.</li>
            <li>Paste the complete URL below, then activate this source in SSApp.</li></ol>
        <p>Keep TikFinity open and connected to your LIVE. Signing in to its dashboard alone does not set up this source.</p>
        <p><a href="https://app.tikfinity.com/overlays/obs-docks" target="_blank" rel="noopener">Open TikFinity OBS Docks</a>
            · <a href="https://socialstream.ninja/docs/tikfinity-setup.html#dock" target="_blank" rel="noopener">Setup guide</a></p>`,
        `<label for="source-setup-input">OBS Dock URL</label>
        <input id="source-setup-input" type="password" required aria-label="OBS Dock URL" autocomplete="off" spellcheck="false" placeholder="https://widgets.tikfinity.com/…">
        <p>Keep this link private. To change a running source, stop it first.</p>`,
        async dialog => {
            const url = normalizeTikfinityDockUrl(dialog.querySelector('input').value);
            if (sourceId) {
                const current = stateManager.getSource(sourceId);
                if (!current || current.target !== 'tikfinity') throw new Error('This TikFinity source no longer exists.');
                if (hasConnectionHandles(current) || current.status === 'activating') {
                    throw new Error('Stop this source before changing its OBS Dock URL.');
                }
                stateManager.updateSource(sourceId, {
                    url, urlGeneratedFromUsername: false, sourceFile: 'sources/tikfinity.js',
                    sourceFiles: ['sources/tikfinity.js'], status: 'inactive', error: null
                });
                closeModal();
                Toast.info('OBS Dock URL saved', 'Activate this source and keep TikFinity open and connected to your LIVE.');
            } else {
                closeModal();
                revealAddedSource(await addOtherSourceFromUrl('tikfinity', url, 'TikFinity Activity Feed'));
            }
        });
    protectPrivateInput(modal.querySelector('input'));
    if (source) {
        modal.querySelector('input').value = source.url || '';
        modal.querySelector('[type="submit"]').textContent = 'Save OBS Dock URL';
    }
}

function showHoulaSourceSetup() {
    const modal = createSourceSetup('Add Hou.la', '',
        `<label for="houla-mode">Capture mode</label>
        <select id="houla-mode">
            <option value="classic">Standard - chat page</option>
            <option value="websocket">WebSocket - event key</option>
        </select>
        <div id="houla-chat-page">
            <label for="source-setup-input">Chat page URL</label>
            <input id="source-setup-input" type="text" required autocomplete="off" spellcheck="false" placeholder="https://hou.la/live/...">
            <p>Paste a live stream or creator-chat URL. <a href="https://hou.la/a/live" target="_blank" rel="noopener">Find a live stream</a></p>
        </div>
        <p id="houla-key-help" hidden>Enter your event key in the source window after activating it.</p>`,
        async dialog => {
            const mode = dialog.querySelector('#houla-mode').value;
            let url = 'https://hou.la/studio/live/comments';
            if (mode === 'classic') {
                const value = dialog.querySelector('#source-setup-input').value.trim();
                let parsed;
                try { parsed = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : 'https://' + value); } catch (_) { }
                if (!parsed || parsed.protocol !== 'https:' || parsed.hostname !== 'hou.la' || parsed.username || parsed.password || parsed.port ||
                    !(/^\/a\/live\/?$/.test(parsed.pathname) || /^\/live\/[a-f0-9-]+\/?$/i.test(parsed.pathname) || /^\/studio\/live\/comments\/?$/.test(parsed.pathname))) {
                    throw new Error('Enter a Hou.la live stream or creator-chat URL.');
                }
                url = parsed.href;
            }
            closeModal();
            const row = await newOtherSource('houla', url, false, {
                username: mode === 'websocket' ? 'Hou.la' : '',
                connectionMode: mode,
                sourceFile: 'sources/houla.js',
                isVisible: true,
                autoActivate: false
            });
            revealAddedSource(row);
        });
    modal.querySelector('#houla-mode').onchange = event => {
        const standard = event.target.value === 'classic';
        modal.querySelector('#houla-chat-page').hidden = !standard;
        modal.querySelector('#source-setup-input').required = standard;
        modal.querySelector('#source-setup-input').disabled = !standard;
        modal.querySelector('#houla-key-help').hidden = standard;
        modal.querySelector('#source-setup-error').textContent = '';
    };
}

function parseSourcePageUrl(value) {
    let url;
    try { url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(value) ? value : 'https://' + value); } catch (_) { }
    if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password || !(url.hostname.includes('.') || url.hostname === 'localhost' || url.hostname.startsWith('['))) {
        return null;
    }
    return url;
}

function newOtherSourcePrompt(target = '', initialUrl = '') {
    const dialog = createSourceSetup('Add other source',
        '<p>Paste the URL of the page showing your chat.</p>',
        `<label for="source-setup-input">Chat page URL</label>
        <input id="source-setup-input" type="text" required aria-label="Chat page URL" autocomplete="off" spellcheck="false" placeholder="https://...">
        <details class="source-setup-help">
            <summary>Which URL should I use?</summary>
            <p>Use the chat pop-out if supported. Some sites need the full watch or live event page with chat visible instead.</p>
            ${target ? '' : '<p>For Meshcast video, paste a playback link, then enable Local video feed in the source settings.</p>'}
            <p>Use a supported site's chat page, not its homepage or a username. After adding it, activate the source and sign in if needed.</p>
            <p><a href="https://socialstream.ninja/docs/supported-sites.html" target="_blank" rel="noopener">Supported sites and setup instructions</a></p>
        </details>`,
        async modal => {
            const value = modal.querySelector('input').value.trim();
            const url = parseSourcePageUrl(value);
            if (!url) throw new Error('Enter a full http:// or https:// page URL.');
            if (!target && url.hostname === 'app.meshcast.io' && !getMeshcastPlayback(url.href)) {
                throw new Error('Paste a public Meshcast viewer, embed, HLS, or WHEP link.');
            }
            closeModal();
            revealAddedSource(await addOtherSourceFromUrl(target, url.href));
        });
    if (initialUrl) dialog.querySelector('input').value = initialUrl;
    if (!target) {
        const browse = document.createElement('button');
        browse.type = 'button';
        browse.textContent = translate('sites.browse');
        browse.onclick = () => showSourcePicker(dialog.querySelector('input').value.trim());
        dialog.querySelector('.source-setup-help').append(browse);
    }
}

function toggleLocalVideoFeed(input) {
    return setSourceVideoMode(input, 'feed');
}

function supportsSourceChatOnly(source, mode) {
    return mode === 'classic' && source?.target !== 'meshcast' && /^https?:\/\//i.test(source?.url || '');
}

async function setSourceVideoMode(input, mode) {
    const entry = input.closest('[data-source-id]');
    const source = stateManager.getSource(entry.dataset.sourceId);
    if (!source || (getEffectiveConnectionMode(source) || source.connectionMode) !== 'classic') return;
    const social = getSocialVideoSource(source);
    if (mode === 'feed' && !social && source.target !== 'meshcast') return;
    if (mode === 'chat' && !supportsSourceChatOnly(source, 'classic')) return;
    const wasChatPage = !!(source.videoChatOnly || source.localVideoFeedKey);
    const active = hasConnectionHandles(source);
    const enable = input.checked;
    stateManager.updateSource(source.id, {
        videoChatOnly: enable && mode === 'chat',
        localVideoFeedKey: enable && mode === 'feed' ? crypto.randomUUID() : null
    });
    updateSourceUIAfterModeChange(entry, 'classic', active);
    if (source.target !== 'meshcast' && active && wasChatPage !== enable && source.url !== social?.chat) {
        const stop = entry.querySelector('[data-stophtml]');
        const activate = entry.querySelector('[data-activatehtml]');
        if (stop && activate) {
            const toggles = entry.querySelectorAll('[data-video-chat-only] input, [data-local-video-feed] input');
            toggles.forEach(toggle => { toggle.disabled = true; });
            try {
                await stopThis(stop);
                if (stateManager.getSource(source.id)) await createWindow(activate);
            } finally {
                toggles.forEach(toggle => { toggle.disabled = false; });
            }
        }
    }
}

function hasLocalVideoFeed(source) {
    return !!(source?.localVideoFeedKey && !source.videoChatOnly &&
        (getEffectiveConnectionMode(source) || source.connectionMode) === 'classic' &&
        (source.target === 'meshcast' || getSocialVideoSource(source)));
}

async function syncLocalVideoFeeds(copyKey, showPlayer = false) {
    const sources = stateManager.getSources().filter(hasLocalVideoFeed)
        .map(source => ({ key: source.localVideoFeedKey, url: source.url, target: source.target, sourceId: source.id, customSession: source.customSession }));
    try {
        const running = await ipcRenderer.invoke('meshcast:sync-feeds', sources, copyKey, showPlayer);
        if (copyKey && !showPlayer) Toast.success('Local video feed', 'Playback URL copied.');
        else if (!running && sources.length) Toast.warning('Local video feed', 'The local media server is stopped.');
    } catch (error) {
        if (copyKey || sources.length) Toast.error('Local video feed', error.message);
        else console.warn('[Local video feed] Could not sync sources:', error.message);
    }
}

function copyLocalVideoFeed(item, showPlayer = false) {
    const source = stateManager.getSource(item.closest('[data-source-id]').dataset.sourceId);
    if (source?.localVideoFeedKey) return syncLocalVideoFeeds(source.localVideoFeedKey, showPlayer);
}
