'use strict';

let videoRestreamStatus;
let restoreMultistreamInput = openInitialRestreamInput;
const restreamPlatforms = { youtube: 'YouTube', youtubeshorts: 'YouTube Shorts', twitch: 'Twitch', kick: 'Kick', meshcast: 'Meshcast' };
const restreamIconUrls = new Map();
const encoderProtocols = {
    rtmp: 'RTMP', whip: 'WHIP', srt: 'SRT listener', srtla: 'SRTLA', 'srt-caller': 'SRT caller', rtsp: 'RTSP', udp: 'UDP / MPEG-TS'
};
const destinationServers = {
    YouTube: ['Stream URL from YouTube Studio', 'rtmps://...'],
    Kick: ['Kick server URL', 'rtmps://...'],
    Facebook: ['Facebook server (optional)', 'rtmps://rtmp-api.facebook.com:443/rtmp/'],
    Rumble: ['Stream URL from Rumble', 'rtmp://...'],
    Meshcast: ['RTMP server from Meshcast Studio', 'rtmp://host:1935'],
    'Self-hosted SSN': ['Server URL for OBS', 'rtmp://127.0.0.1:11935/live'],
    SRT: ['SRT listener URL', 'srt://host:9000?streamid=live'],
    WHIP: ['WHIP endpoint', 'https://...']
};

// H.264 video kbps at 30 and 60 fps. These are setup hints only. They
// must never change Auto recovery, saved quality settings or stream keys.
const restreamBitrates = {
    // https://help.twitch.tv/s/article/broadcasting-guidelines
    Twitch: { 720: [3000, 4500], 1080: [4500, 6000] },
    // https://support.google.com/youtube/answer/2853702
    YouTube: { 480: [4000], 720: [8000, 8000], 1080: [14000, 17000], 1440: [21000, 34000], 2160: [42000, 50000] },
    // https://rumble.support/en/help/how-to-use-rumble-studios-direct-rtmp-feature
    Rumble: { 360: [4000, 6000], 480: [4000, 6000], 720: [4000, 6000], 1080: [8000, 10000],
        1440: [12000, 20000], 2160: [24000, 30000] },
    // OBS Studio's Facebook Live bitrate matrix in plugins/rtmp-services/data/services.json.
    Facebook: { 360: [1000, 1500], 480: [2000, 3000], 720: [4000, 6000], 1080: [6000, 9000] },
    // https://help.kick.com/en/articles/14994318-obs-or-streamlabs-not-connecting-to-kick
    Kick: { maximum: 8000 },
};

function restreamVideoGuide(service, size, fps) {
    const profile = restreamBitrates[service];
    if (!profile || !size || !fps) return null;
    // Show the reference format, including for intermediate sizes such as
    // 900p. A larger input must not drop a lower-resolution destination.
    const sizes = profile.maximum ? [360, 480, 720, 1080] : Object.keys(profile).map(Number);
    const height = sizes.find(h => h >= size) || sizes.at(-1);
    const frameRate = fps > 40 && (profile.maximum || profile[height][1]) ? 60 : 30;
    const kbps = profile.maximum || profile[height][frameRate === 60 ? 1 : 0];
    const label = profile.maximum ? 'maximum' : service === 'Facebook' ? 'OBS preset' :
        service === 'Rumble' ? 'Studio target' : 'target';
    return { service, height, fps: frameRate, kbps, text: kbps.toLocaleString() + ' kbps ' + label };
}

function createRestreamIcon(target) {
    const platform = (target || '').toLowerCase();
    const icon = document.createElement('span');
    icon.className = 'restream-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = platform === 'rtmp-input' || platform === 'self-hosted ssn' ? '🖥️' : platform ? '🌐' : '🔗';
    if (platform === 'chunkcast') {
        const image = document.createElement('img');
        image.alt = '';
        image.src = 'resources/chunkcast/brand-mark.svg';
        icon.replaceChildren(image);
        return icon;
    }
    if (!Object.hasOwn(restreamPlatforms, platform) && !['tiktok', 'facebook', 'rumble'].includes(platform)) return icon;

    if (!restreamIconUrls.has(platform)) {
        const bundled = platform !== 'meshcast' && window.ssappFallback?.resolveUrl('sources/images/' + platform + '.png', { branch: 'main' });
        restreamIconUrls.set(platform, Promise.resolve(bundled).catch(() => null).then(file => file?.url || getSourceIconUrl(platform)));
    }
    const image = document.createElement('img');
    image.alt = '';
    image.onload = () => icon.replaceChildren(image);
    restreamIconUrls.get(platform).then(url => { image.src = url; });
    return icon;
}

function restreamSessionLabel(source) {
    return source.customSession === 'default' ? 'default (custom)' : getSessionDisplayNameForSource(source);
}

function youtubePlaybackSessions(video) {
    // A saved YouTube browser session can be used for any broadcast. An API
    // connection alone doesn't tell us whether the website is signed in.
    const names = new Set(['AUTO']);
    function add(name) {
        if (typeof name !== 'string') return;
        name = name.trim();
        if (name && name !== 'default-youtube') names.add(name);
    }
    add(video?.customSession);
    for (const entry of [...stateManager.getSources(), ...stateManager.getGroups()]) {
        if (isYouTubeTarget(entry.target)) add(entry.customSession);
    }
    try {
        for (const session of JSON.parse(localStorage.getItem('customSessions') || '[]')) add(session?.name);
    } catch (_) {}
    return names;
}

function showYoutubePlaybackSessions(video, label, select) {
    const names = youtubePlaybackSessions(video);
    if (names.size === 1) {
        label.textContent = 'Browser session: ' + restreamSessionLabel(video);
        return;
    }
    select.replaceChildren();
    for (const customSession of names) {
        select.add(new Option(restreamSessionLabel({ target: 'youtube', customSession }), customSession));
    }
    const current = video.customSession?.trim() || 'AUTO';
    select.value = current === 'default-youtube' ? 'AUTO' : current;
    label.replaceChildren('Browser session', select);
}

function getRestreamSource(source) {
    if (!source || !['youtube', 'youtubeshorts', 'twitch', 'kick'].includes(source.target)) return null;
    let video = getSocialVideoSource(source);
    if (!video && source.videoId && isYouTubeTarget(source.target)) {
        video = getSocialVideoSource({ target: source.target, url: 'https://www.youtube.com/watch?v=' + source.videoId });
    }
    if (!video && ['twitch', 'kick'].includes(source.target) && /^[\w-]+$/.test(source.username || '') &&
        (!source.url || source.connectionMode === 'websocket')) {
        video = getSocialVideoSource({ target: source.target, url: (source.target === 'twitch' ? 'https://www.twitch.tv/' : 'https://kick.com/') + source.username });
    }
    if (!video) return null;
    return { target: video.platform, url: video.watch, title: source.title || source.username || video.id, savedSourceId: source.id,
        customSession: source.customSession || 'AUTO', userAgent: source.userAgent,
        ...(video.platform === 'youtube' && { configTarget: source.target, mockUserAgentData: source.mockUserAgentData }) };
}

function restreamLink(url) {
    return ['youtube', 'twitch', 'kick'].map(target => getRestreamSource({ target, url })).find(Boolean);
}

function restreamBroadcastEnded(source) {
    if (!isYouTubeTarget(source.target)) return false;
    const endedAt = Date.parse(source.actualEndTime);
    return (endedAt > 0 && endedAt <= Date.now()) ||
        !!youtubeGroupDiscoveryState.get(source.groupId)?.endedVideos?.has(source.videoId);
}

// Local AI / Automation uses the same input selection as the operator, without
// exposing local feed keys, destination settings or the contents of a draft.
async function handleRestreamControl(action, value) {
    const fail = (code, message) => ({ ok: false, error: { code, message } });
    if (!stateManager.initialized) return fail('SSAPP_NOT_READY', 'Wait for sources to finish loading.');
    if (action === 'listRestreamInputs') {
        const sources = [];
        for (const source of stateManager.getSources()) {
            const video = getRestreamSource(source);
            const local = hasLocalVideoFeed(source);
            if (!video && !local) continue;
            const group = stateManager.getGroup(source.groupId);
            sources.push({
                sourceId: source.id, target: source.target, watch: !!video, local: !!local,
                customSession: video ? restreamSessionName(video) : source.customSession || 'AUTO',
                ...(isYouTubeTarget(source.target) && {
                    videoId: source.videoId || getSocialVideoSource(source)?.id,
                    autoAdded: source.youtubeAutoAdded === true, removeEndedStreams: group?.removeEndedStreams === true,
                    confirmedEnded: restreamBroadcastEnded(source),
                }),
            });
        }
        const panel = document.getElementById('video-restream');
        return { ok: true, payload: { sources, youtubeSessions: Array.from(youtubePlaybackSessions()),
            selection: panel?.restreamSelection?.() || null } };
    }
    if (action !== 'setRestreamInput' || value.confirm !== true) return fail('CONFIRMATION_REQUIRED', 'Confirm input setup.');
    if (restoreMultistreamInput.busy?.()) return fail('STATE_CONFLICT', 'Finish the pending Multistream action or destination form first.');
    const { mode, sourceId, url, customSession, port } = value;
    if (mode === 'rtmp') {
        if (port) {
            const { rtmp } = await ipcRenderer.invoke('video-feed:restream', 'status', 'rtmp-input');
            if (rtmp.enabled && rtmp.port !== port) return fail('STATE_CONFLICT', 'The receiver is running on another port.');
            try {
                if (!rtmp.enabled) await ipcRenderer.invoke('video-feed:restream', 'enable-rtmp', 'rtmp-input', { port });
            } catch (_) {
                return fail('STATE_CONFLICT', 'Could not enable RTMP input. Check the port in Multistream.');
            }
        }
        if (!await openVideoRestream()) return fail('STATE_CONFLICT', 'The selected input changed.');
        return { ok: true, payload: { mode, rtmp: videoRestreamStatus.rtmp } };
    }
    if (['whip', 'srt', 'srtla', 'udp'].includes(mode)) {
        const key = 'encoder-input';
        const { encoder } = await ipcRenderer.invoke('video-feed:restream', 'status', key);
        if (encoder?.enabled && (encoder.protocol !== mode || (port &&
            (encoder.port !== port || (encoder.host && encoder.host !== '127.0.0.1'))))) {
            return fail('STATE_CONFLICT', 'Another network receiver is already running.');
        }
        if (port && !encoder?.enabled) {
            try {
                await ipcRenderer.invoke('video-feed:restream', 'enable-encoder', key, { protocol: mode, port });
            } catch (_) {
                return fail('STATE_CONFLICT', 'Could not enable the receiver. Check FFmpeg and the port in Multistream.');
            }
        }
        if (!await openVideoRestream(null, null, mode)) return fail('STATE_CONFLICT', 'The selected input changed.');
        const state = videoRestreamStatus.encoder;
        return { ok: true, payload: { mode, enabled: !!state?.enabled, port: state?.enabled ? state.port : undefined } };
    }
    const source = sourceId && stateManager.getSource(sourceId);
    if (sourceId && !source) return fail('SOURCE_NOT_FOUND', 'Choose a saved video source.');
    if (mode === 'local') {
        const row = document.getElementById('source-' + sourceId);
        if (!row || !hasLocalVideoFeed(source)) return fail('STATE_CONFLICT', 'Enable the local video feed for this source first.');
        if (!await openVideoRestream(row)) return fail('STATE_CONFLICT', 'The selected input changed.');
        return { ok: true, payload: { mode, sourceId } };
    }
    let video = mode === 'url' ? restreamLink(url.trim()) : getRestreamSource(source);
    if (!video) return fail('INVALID_REQUEST', 'Choose a YouTube, Twitch or Kick broadcast.');
    if (customSession) {
        if (video.target !== 'youtube' || !youtubePlaybackSessions(video).has(customSession)) {
            return fail('INVALID_REQUEST', 'Choose a listed YouTube browser session.');
        }
        video.customSession = customSession;
    }
    if (mode === 'url') {
        const saved = stateManager.getSources().map(getRestreamSource).filter(entry =>
            entry?.url === video.url && (!customSession || restreamSessionName(entry) === customSession));
        if (new Set(saved.map(restreamSessionName)).size > 1) return fail('STATE_CONFLICT', 'Choose the saved source by ID to select its browser session.');
        if (saved.length) video = saved.at(-1);
    }
    if (value.youtubeHeight != null) {
        if (video.target !== 'youtube') return fail('INVALID_REQUEST', 'Select a YouTube broadcast to choose playback quality.');
        const active = await ipcRenderer.invoke('video-feed:preview', 'list');
        if (active.some(input => input.url === video.url && restreamSessionName(input) === restreamSessionName(video) &&
            input.youtubeHeight !== value.youtubeHeight)) {
            return fail('STATE_CONFLICT', 'This YouTube input is already streaming at another quality.');
        }
        video.youtubeHeight = value.youtubeHeight;
    }
    if (!await openVideoRestream(null, video)) {
        return fail('STATE_CONFLICT', 'Could not select this video. Check Multistream.');
    }
    return { ok: true, payload: { mode, target: video.target, sourceId: video.savedSourceId, customSession: restreamSessionName(video),
        youtubeHeight: video.target === 'youtube' ? video.youtubeHeight || 0 : undefined } };
}

function restreamSessionName(video) {
    return video.customSession === 'default-' + video.target ? 'AUTO' : video.customSession;
}

function openStreamVideo(item) {
    const source = stateManager.getSource(item.closest('[data-source-id]').dataset.sourceId);
    const video = getRestreamSource(source);
    if (hasLocalVideoFeed(source) && (!video || videoRestreamStatus?.destinations.some(entry =>
        entry.active && entry.key === source.localVideoFeedKey))) return openVideoRestream(item);
    if (video) openVideoRestream(null, video);
}

function openActiveRestreamInput(input) {
    if (input.key === 'rtmp-input') return openVideoRestream();
    if (input.key === 'encoder-input') return openVideoRestream(null, null, input.protocol);
    if (!input.sourceId) return openVideoRestream(null, input);
    const row = document.querySelector('#sources [data-source-id="' + CSS.escape(input.sourceId) + '"]');
    const source = stateManager.getSource(input.sourceId);
    if (row && hasLocalVideoFeed(source) && source.localVideoFeedKey === input.key) return openVideoRestream(row);
    Toast.error('Multistream', 'This source is no longer available.');
}

// The main process keeps receiving while the renderer reloads. Only infer the
// initial panel. Later visits resume the user's actual selection and form.
async function openInitialRestreamInput() {
    const { encoder, rtmp, destinations } = await ipcRenderer.invoke('video-feed:restream', 'status', 'encoder-input');
    if (restoreMultistreamInput !== openInitialRestreamInput ||
        document.getElementById('multistream-page').style.display !== 'block') return;
    const streaming = key => destinations.some(entry => entry.active && entry.key === key);
    const useNetwork = encoder?.enabled && Object.hasOwn(encoderProtocols, encoder.protocol) &&
        (!rtmp.enabled || (streaming('encoder-input') && !streaming('rtmp-input')));
    return openVideoRestream(null, null, useNetwork ? encoder.protocol : 'rtmp');
}

function updateMultistreamPage(pageName) {
    const page = document.getElementById('multistream-page');
    const host = document.getElementById('multistream-view');
    if (pageName === 'multistream') {
        page.style.display = 'block';
        if (!host.firstElementChild && stateManager.initialized) {
            restoreMultistreamInput().catch(error => Toast.error('Multistream', error.message));
        }
    } else {
        page.style.display = 'none';
        placeStreamInfoShortcut();
        host.querySelector('[data-cloud-channels]')?.closeChannels?.();
        host.firstElementChild?.cancelMeshcast?.();
        host.firstElementChild?.releaseRestreamPreview?.();
        host.replaceChildren();
    }
}

function placeStreamInfoShortcut(panel) {
    const shortcut = document.getElementById('stream-info-shortcut');
    const heading = panel?.querySelector('.restream-outputs .restream-heading') || document.querySelector('#multistream-page h1');
    if (shortcut && heading && shortcut.parentElement !== heading) heading.append(shortcut);
}

function showRestreamPanel(content, mode) {
    const page = document.getElementById('multistream-page');
    const host = document.getElementById('multistream-view');
    const view = document.createElement('div');
    view.innerHTML = content;
    placeStreamInfoShortcut(view);
    host.querySelector('[data-cloud-channels]')?.closeChannels?.();
    host.firstElementChild?.cancelMeshcast?.();
    host.firstElementChild?.releaseRestreamPreview?.();
    host.replaceChildren(view);
    if (page.style.display !== 'block') {
        closeModal({ restoreFocus: false });
        document.querySelector('#main-navigation a[data-page="multistream"]').click();
    }
    for (const button of page.querySelectorAll('[data-input-mode]')) {
        button.setAttribute('aria-pressed', String(button.dataset.inputMode === mode));
    }
    page.scrollTop = 0;
    return view;
}

async function chooseRestreamInput(group) {
    closeOtherSettingsMenus();
    const modal = showRestreamPanel(`
        <div class="modal-content modal-md" id="restream-picker">
            <h2>${group ? 'Choose a live broadcast' : 'Choose live video'}</h2>
            <div class="modal-body">
                <div data-active-inputs hidden><h3>Active inputs</h3></div>
                <label data-picker-label hidden><span></span><select class="modal-input"></select></label>
                <p class="field-hint" role="status" data-discovery hidden></p>
                <button type="button" class="btn-secondary" data-refresh hidden>Check again</button>
                <form><label><span class="restream-identity" data-link-platforms>Live video link</span><input class="modal-input" type="url" required placeholder="YouTube, Twitch or Kick" title="A watch link or chat popout link opens the same video."></label>
                    <button type="submit">Open stream</button></form>
                <p class="field-hint" role="alert" data-link-error hidden></p>
            </div>
            ${group ? '<div class="modal-footer"><button type="button" class="btn-secondary" data-back>Back</button></div>' : ''}
        </div>`, 'website');
    const panel = modal.querySelector('#restream-picker');
    for (const platform of ['youtube', 'twitch', 'kick']) {
        const icon = createRestreamIcon(platform);
        icon.title = restreamPlatforms[platform];
        panel.querySelector('[data-link-platforms]').append(icon);
    }
    restoreMultistreamInput = () => chooseRestreamInput(group?.id ? stateManager.getGroup(group.id) : group);
    if (group) panel.querySelector('[data-back]').onclick = () => chooseRestreamInput();
    const label = panel.querySelector('[data-picker-label]');
    const select = label.querySelector('select');
    function options(title, entries) {
        label.firstElementChild.textContent = title;
        select.replaceChildren(new Option('Choose...', ''));
        const sections = new Map();
        const choices = [];
        function add(entry) {
            if (entry.section && !sections.has(entry.section)) {
                const section = document.createElement('optgroup');
                section.label = entry.section;
                select.append(section);
                sections.set(entry.section, section);
            }
            (sections.get(entry.section) || select).append(new Option(entry.label, String(choices.length)));
            choices.push(entry);
            label.hidden = false;
        }
        label.hidden = true;
        entries.forEach(add);
        select.onchange = () => { if (select.value !== '') choices[Number(select.value)].open(); };
        return add;
    }
    const open = source => openVideoRestream(null, source);
    const savedSources = stateManager.getSources();
    const sources = savedSources.map(getRestreamSource).filter(Boolean);
    const form = panel.querySelector('form');
    const input = form.querySelector('input');
    const status = panel.querySelector('[data-discovery]');
    const refresh = panel.querySelector('[data-refresh]');
    let choosingSession = false;
    if (!group) {
        label.before(form);
        form.append(panel.querySelector('[data-link-error]'));
    }
    function openWithSavedSession(source, candidates) {
        const matches = new Map();
        for (const saved of candidates) matches.set(restreamSessionName(saved), saved);
        if (matches.size <= 1) return open(matches.values().next().value || source);
        choosingSession = true;
        status.hidden = true;
        refresh.hidden = !group;
        options('Browser session', Array.from(matches.values(), saved => ({
            label: restreamSessionLabel(saved), open: () => open(saved)
        })));
        select.focus();
    }
    form.onsubmit = event => {
        event.preventDefault();
        const url = input.value.trim();
        const source = restreamLink(url);
        const error = panel.querySelector('[data-link-error]');
        error.hidden = !!source;
        if (!source) { error.textContent = 'Paste a YouTube, Twitch or Kick watch link. A chat popout link also works.'; return; }
        openWithSavedSession(source, sources.filter(saved => saved.url === source.url));
    };
    if (group) {
        function openBroadcast(video, videoId) {
            const candidates = [];
            const savedSources = group.id ? stateManager.getSources({ groupId: group.id }) : stateManager.getSources();
            for (const saved of savedSources) {
                if (!isYouTubeTarget(saved.target)) continue;
                const matches = saved.videoId ? saved.videoId === videoId : getRestreamSource(saved)?.url === video.url;
                if (matches) candidates.push({
                    ...video,
                    savedSourceId: saved.id,
                    customSession: saved.customSession || video.customSession,
                    userAgent: saved.userAgent || video.userAgent,
                    configTarget: saved.target,
                    mockUserAgentData: saved.userAgent ? saved.mockUserAgentData : video.mockUserAgentData,
                });
            }
            openWithSavedSession(video, candidates);
        }
        refresh.onclick = () => chooseRestreamInput(group);
        status.hidden = false;
        status.textContent = 'Checking live broadcasts...';
        try {
            let streams;
            if (isYouTubeOwnerGroup(group) && !group.id) {
                const result = await getYouTubeOwnerBridge().fetchYouTubeOwnerBroadcasts({
                    authRef: group.youtubeAuthRef, channelId: group.channelId, statuses: ['active']
                });
                if (!result?.success) throw Error(result?.error?.message || 'Could not check this channel.');
                streams = result.broadcasts;
            }
            else if (isYouTubeOwnerGroup(group)) streams = await fetchYouTubeOwnerStreamsForGroup(group);
            else {
                const id = needsPublicYouTubeChannelLookup(group.username, group.isChannel)
                    ? await resolvePublicYouTubeIdentifier(group.username) : group.username;
                streams = id ? await fetchPublicYouTubeGroupStreams(id, group.target === 'youtubeshorts', 0) : [];
            }
            if (!modal.isConnected || choosingSession) return;
            const live = [];
            for (const stream of streams) {
                if (stream.status !== 'live' || stream.actualEndTime) continue;
                const video = getRestreamSource({ target: group.target, title: stream.title || group.title || group.username,
                    customSession: group.customSession, userAgent: group.userAgent, mockUserAgentData: group.mockUserAgentData,
                    url: 'https://www.youtube.com/watch?v=' + stream.videoId });
                if (video) live.push({ label: video.title, open: () => openBroadcast(video, stream.videoId) });
            }
            if (live.length === 1 && !input.value.trim()) return live[0].open();
            options('Live broadcast', live);
            status.hidden = !!live.length;
            status.textContent = 'No live broadcasts found.';
        } catch (error) {
            if (!modal.isConnected || choosingSession) return;
            status.textContent = error.message || 'Could not check this channel.';
        }
        refresh.hidden = false;
    } else {
        const groups = stateManager.getGroups().filter(g => isYouTubeTarget(g.target));
        const entries = groups.map(g => ({
            section: isYouTubeOwnerGroup(g) ? 'Connected YouTube channels' : 'Saved channels',
            label: restreamPlatforms[g.target] + ' / ' + (g.channelTitle || g.username),
            open: () => chooseRestreamInput(g)
        }));
        const available = savedSources.filter(s => !restreamBroadcastEnded(s));
        entries.push(...available.map(getRestreamSource).filter(Boolean).map(s => ({ section: 'Saved sources', label: restreamPlatforms[s.target] + ' / ' + s.title +
            ' (' + restreamSessionLabel(s) + ')', open: () => open(s) })));
        for (const s of available.filter(hasLocalVideoFeed)) {
            entries.push({ section: 'Local video feeds', label: restreamPlatforms[s.target] + ' / ' + (s.title || s.username || s.url) +
                ' (' + restreamSessionLabel(s) + ')', open: () => openActiveRestreamInput({ sourceId: s.id, key: s.localVideoFeedKey }) });
        }
        const addChannel = options('Saved sources and channels', entries);
        const bridge = getYouTubeOwnerBridge();
        if (bridge) bridge.listYouTubeOwnerAuth().then(result => {
            if (!panel.isConnected || choosingSession) return;
            const connected = new Set(groups.filter(isYouTubeOwnerGroup).map(g => g.youtubeAuthRef));
            const extra = (result?.profiles || []).filter(p => p.channelId && p.authRef && !connected.has(p.authRef));
            if (!extra.length) return;
            for (const profile of extra) {
                addChannel({ section: 'Connected YouTube channels', label: profile.channelTitle || profile.channelId,
                    open: () => chooseRestreamInput({ target: 'youtube', youtubeDiscoveryMode: 'owner', youtubeAuthRef: profile.authRef,
                        channelId: profile.channelId, channelTitle: profile.channelTitle }) });
            }
        }).catch(error => console.warn('[Restream] Could not list connected channels:', error.message));
        input.focus();
        const list = panel.querySelector('[data-active-inputs]');
        let revision = 0;
        panel.refreshActiveInputs = async () => {
            const request = ++revision;
            const active = await ipcRenderer.invoke('video-feed:preview', 'list');
            if (!panel.isConnected || request !== revision) return;
            const keys = new Set(active.map(source => source.key));
            for (const button of list.querySelectorAll('button')) {
                if (!keys.has(button.dataset.key)) button.remove();
            }
            for (const source of active) {
                if (list.querySelector('[data-key="' + CSS.escape(source.key) + '"]')) continue;
                const button = document.createElement('button');
                button.dataset.key = source.key;
                let target = source.key === 'rtmp-input' ? source.key : source.target;
                if (source.sourceId) {
                    const saved = stateManager.getSource(source.sourceId);
                    const row = document.querySelector('#sources [data-source-id="' + CSS.escape(source.sourceId) + '"]');
                    if (!row || !hasLocalVideoFeed(saved) || saved.localVideoFeedKey !== source.key) continue;
                    target = saved.target;
                    button.textContent = restreamPlatforms[saved.target] +
                        ' / ' + (saved.title || saved.username || saved.url) + ' (local feed, ' + restreamSessionLabel(saved) + ')';
                } else {
                    button.textContent = source.key === 'encoder-input' ? encoderProtocols[source.protocol] + ' input' :
                        source.key === 'rtmp-input' ? 'OBS / RTMP input' :
                        restreamPlatforms[source.target] + ' / ' + source.title + ' (' + restreamSessionLabel(source) + ')';
                }
                button.classList.add('restream-identity');
                button.prepend(createRestreamIcon(target));
                button.onclick = () => openActiveRestreamInput(source);
                list.append(button);
            }
            list.hidden = !list.querySelector('button');
        };
        await panel.refreshActiveInputs();
    }
}

function matchesRestreamVideo(item, video) {
    const sessionName = name => name === 'default-' + video.target ? 'AUTO' : name;
    return item.watch === video.url && sessionName(item.customSession) === sessionName(video.customSession);
}

function updateVideoRestreamBadge(row, source) {
    const badge = row.querySelector('[data-restream-active]');
    if (!badge) return;
    const running = videoRestreamStatus?.destinations.filter(item => item.active);
    const video = running?.length && getRestreamSource(source);
    const active = running?.filter(item => item.key === source?.localVideoFeedKey ||
        (video && matchesRestreamVideo(item, video)));
    badge.classList.toggle('hidden', !active?.length);
    if (active?.length) {
        badge.onclick = active.some(item => item.key === source.localVideoFeedKey)
            ? () => openVideoRestream(badge) : () => openStreamVideo(badge);
        if (active.some(item => item.message === 'Streaming')) badge.textContent = 'Restreaming';
        else if (active.some(item => item.message === 'Waiting for source')) badge.textContent = 'Waiting for source';
        else if (active.some(item => item.message === 'No upload progress')) badge.textContent = 'No upload progress';
        else if (active.some(item => item.message === 'Waiting for video')) badge.textContent = 'Waiting for video';
        else badge.textContent = active.every(item => item.message === 'Stopping') ? 'Stopping relay' : 'Connecting relay';
    }
}

function updateVideoRestreamStatus(status) {
    // An immediate FFmpeg failure can reach the panel before Start's older reply.
    if (status.sequence < videoRestreamStatus?.sequence) return;
    const panel = document.getElementById('video-restream');
    const picker = document.getElementById('restream-picker');
    if (picker?.refreshActiveInputs && status.destinations.some(entry =>
        entry.active !== !!videoRestreamStatus?.destinations.find(previous => previous.id === entry.id)?.active)) {
        picker.refreshActiveInputs().catch(error => console.warn('[Restream] Could not refresh active inputs:', error.message));
    }
    let checkPlayback = false;
    for (const entry of status.destinations) {
        if (!videoRestreamStatus?.destinations.some(previous => previous.id === entry.id && previous.active)) continue;
        if (panel?.dataset.key === entry.key) {
            if (entry.message === 'Source ended') panel.onBroadcastEnded?.();
            else if (entry.failed) checkPlayback = true;
        } else if (entry.failed) {
            Toast.error(entry.name, entry.message);
        }
    }
    videoRestreamStatus = status;
    document.querySelectorAll('#sources [data-source-id] [data-restream-active]').forEach(badge => {
        const row = badge.closest('[data-source-id]');
        updateVideoRestreamBadge(row, stateManager.getSource(row.dataset.sourceId));
    });
    if (panel?.dataset.key) renderVideoDestinations(panel, status);
    if (checkPlayback) panel.checkYoutubePlayback?.();
}

function restreamDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
        .map(value => String(value).padStart(2, '0')).join(':');
}

function restreamTransfer({ bytes, elapsedMs }) {
    const time = restreamDuration(elapsedMs);
    return bytes ? time + ' · ' + (bytes / 1000000).toLocaleString(undefined, { maximumFractionDigits: 1 }) + ' MB' : time;
}

function showRestreamProgress(progress, id, { runId, interruptions, totalStandbyMs }, text, upload = '') {
    // Keep the button mounted as the numbers change so keyboard focus and clicks survive a stats tick.
    if (!progress.firstChild) progress.append(document.createElement('span'));
    progress.firstChild.textContent = text + (upload ? '\n' + upload : '');
    let summary = progress.querySelector('button');
    if (!interruptions) {
        summary?.remove();
        return;
    }
    if (!summary) {
        summary = document.createElement('button');
        summary.type = 'button';
        summary.dataset.action = 'interruptions';
        summary.dataset.id = id;
        summary.title = 'Show interruption times, durations and reasons';
        progress.append(summary);
    }
    summary.dataset.runId = runId;
    summary.textContent = interruptions + (interruptions === 1 ? ' interruption' : ' interruptions') +
        ' · ' + restreamDuration(totalStandbyMs) + ' total standby';
}

function showRestreamInterruptions(name, gaps) {
    const dialog = document.createElement('dialog');
    dialog.className = 'modal-content meshcast-review restream-interruptions';
    dialog.setAttribute('aria-labelledby', 'restream-interruptions-title');
    dialog.innerHTML = `<h2 id="restream-interruptions-title"></h2>
        <table><thead><tr><th>Elapsed</th><th>Duration</th><th>Reason</th></tr></thead><tbody></tbody></table>
        <form method="dialog"><button data-type="cancel" autofocus>Close</button></form>`;
    dialog.querySelector('h2').textContent = 'Interruptions · ' + name;
    const body = dialog.querySelector('tbody');
    for (const gap of gaps) {
        const row = body.insertRow();
        row.insertCell().textContent = restreamDuration(gap.elapsedMs);
        row.insertCell().textContent = (gap.durationMs / 1000).toFixed(1) + ' s' + (gap.ongoing ? ' (ongoing)' : '');
        row.insertCell().textContent = gap.reason;
    }
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
}

function updateEncoderGuide(panel, status, input) {
    const guide = panel.querySelector('[data-encoder-guide]');
    if (!guide || !status) return;
    const whip = !!panel.querySelector('[data-whip]');
    const preview = guide.querySelector('select');
    const live = whip ? status.encoder?.protocol === 'whip' && status.encoder.message === 'Receiving' :
        status.rtmp.enabled && status.rtmp.message === 'Receiving';
    const [height, fps] = preview.value.split('p').map(Number);
    const layers = !live ? [{ height, videoRate: { fps } }] : whip ? input?.layers || [] :
        input?.format ? [{ ...input.format, videoRate: input.videoRate }] : [];
    const targets = new Map();
    const warnings = new Map();
    const entries = new Map(status.destinations.map(entry => [entry.id, entry]));
    for (const row of panel.querySelectorAll('[data-destination-id]')) {
        const warning = row.querySelector('[data-bitrate-warning]');
        const entry = entries.get(row.dataset.destinationId);
        if (!warning || !entry) continue;
        const selected = live && whip && (entry.active ? entry.inputFormat?.height : entry.sourceHeight);
        const layer = selected ? layers.find(item => item.height === selected) : layers[0];
        const rate = layer?.videoRate;
        const size = layer && Math.min(layer.width || layer.height, layer.height);
        const limit = rate && restreamVideoGuide(entry.service, size, rate.fps);
        if (limit) {
            const current = targets.get(layer);
            if (!current || limit.kbps < current.kbps) targets.set(layer, limit);
        }
        // Ignore short bursts and avoid flicker near the warning threshold.
        const threshold = entry.service === 'Kick' ? 1.05 : 1.1;
        const previous = panel.bitrateWarnings?.get(entry.id);
        const tolerance = previous?.layer === layer?.height && previous?.kbps === limit?.kbps ? 1.02 : threshold;
        warning.hidden = !live || !limit || rate.sustainedKbps <= limit.kbps * tolerance;
        if (warning.hidden) continue;
        warnings.set(entry.id, { layer: layer.height, kbps: limit.kbps });
        const lower = whip && layers.find(candidate => {
            if (candidate.height >= layer.height || !candidate.videoRate) return false;
            const pixels = Math.min(candidate.width, candidate.height);
            const other = restreamVideoGuide(entry.service, pixels, candidate.videoRate.fps);
            return other && pixels <= other.height && candidate.videoRate.kbps <= other.kbps * threshold;
        });
        const suggestion = lower ? (entry.active ? 'Stop to select ' : 'Select ') + lower.height + 'p.' :
            entry.active ? 'Stop to edit.' : '';
        warning.querySelector('span').textContent = 'Above ' + limit.text + '. ' + suggestion;
        if (!entry.active) {
            const button = warning.querySelector('button');
            button.hidden = !!lower;
            button.suggestion = restreamVideoGuide(entry.service, Math.min(1080, size), rate.fps);
        }
    }
    panel.bitrateWarnings = warnings;
    preview.hidden = live || !targets.size;
    const text = Array.from(targets, ([layer, limit]) => {
        const source = live && layers.length > 1 ? layer.height + 'p layer · ' : '';
        const format = live ? ' ' + limit.height + 'p' + limit.fps : '';
        return source + limit.text + ' (' + limit.service + format + ')';
    }).join('\n');
    guide.querySelector('[data-video-target]').textContent = text;
    guide.hidden = live && !text;
}

function showVideoRestreamStats(panel, stats) {
    const rate = kbps => kbps == null ? 'Measuring' : kbps.toLocaleString() + ' kb/s';
    const input = stats.input;
    if (panel.querySelector('[data-encoder-guide]')) {
        panel.encoderInput = input;
        updateEncoderGuide(panel, videoRestreamStatus, input);
    }
    const format = input?.format;
    panel.querySelector('[data-input-rate]').textContent = input?.bytes ? rate(input.kbps) : 'Waiting for media';
    const formatParts = [];
    if (format) {
        formatParts.push(format.width + '×' + format.height);
        const fps = format.fps || input.videoRate?.fps || input.layers?.[0]?.videoRate?.fps;
        if (fps) formatParts.push(fps + ' fps');
    }
    if (input?.bytes) formatParts.push((input.video === 'h264' ? 'H.264' : input.video || 'H.264').toUpperCase() + ' / ' + (input.audio || 'AAC').toUpperCase());
    if (input?.activeLinks != null) formatParts.push(input.activeLinks + (input.activeLinks === 1 ? ' link' : ' links'));
    if (input?.layers?.length) {
        panel.querySelector('[data-layer-rates]').textContent = input.layers.map(layer =>
            layer.height + 'p · ' + rate(layer.kbps)).join('   /   ');
    }
    panel.querySelector('[data-input-format]').textContent = formatParts.join(' · ');
    const measured = stats.outputs.filter(output => output.kbps != null);
    panel.querySelector('[data-output-rate]').textContent = measured.length ?
        rate(measured.reduce((sum, output) => sum + output.kbps, 0)) : stats.outputs.length ? 'Measuring' :
        input?.bytes ? 'Not sending' : 'Idle';
    const start = panel.querySelector('[data-destinations] [data-action="start"]:enabled');
    panel.querySelector('[data-output-hint]').textContent = input?.bytes && !stats.outputs.length && start && !videoRestreamStatus?.ffmpegError ?
        'Click ' + start.textContent + ' beside a destination.' : '';
    const outputById = new Map(stats.outputs.map(output => [output.id, output]));
    for (const row of panel.querySelectorAll('[data-destination-id]')) {
        const output = outputById.get(row.dataset.destinationId);
        if (!output) continue;
        const progress = row.querySelector('[data-output-progress]');
        const text = [];
        if (output.retryIn != null) {
            const detail = row.querySelector('[role="status"]');
            detail.textContent = output.retryReason + '. Retrying in ' + output.retryIn + ' s';
        }
        if (output.chunkcast) {
            const { viewerCount, meshOpenPeers, signedChunksSent, relayIngestQueuedBytes } = output.chunkcast;
            text.push(viewerCount + (viewerCount === 1 ? ' viewer' : ' viewers'),
                meshOpenPeers + (meshOpenPeers === 1 ? ' peer' : ' peers'));
            if (relayIngestQueuedBytes > 1024 * 1024) text.push((relayIngestQueuedBytes / 1e6).toFixed(1) + ' MB waiting for relay');
            progress.title = signedChunksSent.toLocaleString() + ' signed chunks. Viewer count updates every few seconds. Upload can be idle with no viewers.';
            if (!output.bytes) text.push(signedChunksSent.toLocaleString() + ' signed chunks');
        }
        if (output.bytes && output.kbps != null) text.push(rate(output.kbps));
        text.push(restreamTransfer(output));
        const flow = output.continuity;
        if (flow?.standby) text.push('Muted ' + Math.floor(flow.standbyMs / 1000) + ' s');
        else if (flow?.bufferMs >= 100) text.push((output.uploadLimit ? 'Source buffer ' : 'Buffer ') + (flow.bufferMs / 1000).toFixed(1) + ' s');
        let upload = '';
        if (output.uploadLimit) {
            const queued = output.queuedBytes > 1024 * 1024 && output.retryIn == null;
            if (queued) {
                const lag = output.uploadLagMs >= 1000 ? ' ~' + (output.uploadLagMs / 1000).toFixed(1) + ' s behind' : '';
                upload = 'Upload' + lag + ' · ' + (output.queuedBytes / 1048576).toFixed(1) + ' / ' + output.uploadLimit / 1048576 + ' MiB queued';
            }
            progress.title = queued ? 'Estimated delay inside SSApp. Viewers may see additional delay. If the queue keeps growing, try Auto or lower the video bitrate.' : '';
        } else if (output.queuedBytes > 1024 * 1024) text.push((output.queuedBytes / 1e6).toFixed(1) + ' MB waiting to upload');
        showRestreamProgress(progress, output.id, output, text.join(' · '), upload);
    }
}

function updateRtmpAddress(panel) {
    const port = panel.querySelector('[data-rtmp-port]');
    const remote = panel.querySelector('[data-remote-obs]');
    const obsPort = remote.open ? remote.querySelector('[data-obs-port]') : port;
    const valid = port.validity.valid && obsPort.validity.valid;
    panel.querySelector('[data-rtmp-address]').value = valid ? 'rtmp://127.0.0.1:' + obsPort.valueAsNumber + '/live' : '';
    panel.querySelector('[data-rtmp-url-label]').textContent = remote.open ? 'Server URL for OBS' : 'SSApp server URL';
    panel.querySelector('[data-obs-local]').hidden = remote.open;
    panel.querySelector('[data-action="copy-rtmp-server"]').disabled = !valid;
    if (!remote.open) return;
    const login = remote.querySelector('[data-ssh-login]');
    const ssh = remote.querySelector('[data-ssh-port]');
    const userHost = login.value.trim();
    const safeLogin = /^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,63}@[a-zA-Z0-9][a-zA-Z0-9.-]{0,252}$/.test(userHost);
    login.setCustomValidity(safeLogin ? '' : 'Enter an SSH username and server name, like alex@server.example.');
    const command = remote.querySelector('[data-ssh-command]');
    command.textContent = valid && ssh.validity.valid && safeLogin ?
        'ssh -N -o ExitOnForwardFailure=yes -o ServerAliveInterval=15' +
        (ssh.valueAsNumber === 22 ? '' : ' -p ' + ssh.valueAsNumber) +
        ' -L 127.0.0.1:' + obsPort.valueAsNumber + ':127.0.0.1:' + port.valueAsNumber + ' ' + userHost : '';
    command.hidden = !command.textContent;
}

async function copyRestreamText(field, message, title = 'Remote OBS') {
    try {
        await navigator.clipboard.writeText(field.value || field.textContent);
        Toast.success(title, message);
    } catch (_) {
        if (field.select) field.select();
        else window.getSelection().selectAllChildren(field);
        Toast.error(title, 'Copy the selected text manually.');
    }
}

function setupRemoteObs(panel) {
    const remote = panel.querySelector('[data-remote-obs]');
    remote.ontoggle = remote.oninput = () => updateRtmpAddress(panel);
    remote.querySelector('[data-ssh-copy]').onclick = () => {
        updateRtmpAddress(panel);
        for (const field of remote.querySelectorAll('input')) if (!field.reportValidity()) return;
        const command = remote.querySelector('[data-ssh-command]');
        if (!command.textContent) {
            panel.querySelector('[data-rtmp-options]').open = true;
            panel.querySelector('[data-rtmp-port]').reportValidity();
            return;
        }
        return copyRestreamText(command, 'SSH command copied.');
    };
}

function cloudChannelsSection(closeLabel = 'Close') {
    return `<section data-cloud-channels hidden aria-label="Cloud channels">
        <div class="field-row">
            <strong></strong>
            <button type="button" class="btn-secondary" data-mesh-manage hidden>Manage channels</button>
            <button type="button" class="btn-secondary" data-mesh-check hidden>Check stream</button>
            <button type="button" class="btn-secondary" data-refresh-channels>Refresh</button>
            <button type="button" class="btn-secondary" data-close-channels>${closeLabel}</button>
        </div>
        <div role="status" class="field-hint"></div>
        <div data-channel-list></div>
    </section>`;
}

function reviewMeshcast(title, text, action) {
    const dialog = document.createElement('dialog');
    dialog.className = 'modal-content meshcast-review';
    dialog.setAttribute('aria-labelledby', 'meshcast-review-title');
    dialog.innerHTML = `<h2 id="meshcast-review-title"></h2><p></p>
        <form method="dialog"><button value="cancel" data-type="cancel" autofocus></button>
        <button value="approve"></button></form>`;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('p').textContent = text;
    dialog.querySelector('[value=cancel]').textContent = action ? 'Cancel' : 'Close';
    const approve = dialog.querySelector('[value=approve]');
    if (action) approve.textContent = action;
    else approve.remove();
    document.body.append(dialog);
    return new Promise(resolve => {
        dialog.onclose = () => {
            dialog.remove();
            resolve(dialog.returnValue === 'approve');
        };
        dialog.showModal();
    });
}

function meshcastSummary(plan) {
    const lines = ['Meshcast · ' + plan.stream];
    if (plan.server) lines.push('Server: ' + plan.server);
    if (Number.isFinite(plan.remainingGB)) lines.push('Bandwidth left: ' + plan.remainingGB + ' GB');
    if (plan.reconnectProtection) lines.push('Reconnect protection is on. Stopping SSN can leave channels live.');
    lines.push('', plan.outputs.length ? 'Enabled channels' : 'No channels enabled. Only Meshcast will receive video.');
    for (const row of plan.outputs) lines.push('• ' + row.name + (row.blocked ? ' (' + row.blocked.replaceAll('_', ' ') + ')' : ''));
    if (!plan.ready) lines.push('', 'Cannot start. Check Meshcast for ' + (plan.errors.join(', ').replaceAll('_', ' ') || 'stream availability') + '.');
    return lines.join('\n');
}

function meshcastManager(link, stream) {
    link.hidden = !stream;
    link.onclick = stream ? () => ipcRenderer.invoke('video-feed:destination-dashboard', 'Meshcast', stream)
        .catch(() => Toast.error('Meshcast', 'Could not open your browser.')) : null;
}

function setupMeshcastSignIn(modal, mode, connected, error) {
    const button = modal.querySelector('[data-mesh-connect]');
    const call = action => ipcRenderer.invoke('video-feed:meshcast-connect', action);
    let pending = false;
    modal.cancelMeshcast = () => {
        if (!pending) return;
        pending = false;
        button.disabled = true;
        call('cancel').catch(() => {});
    };
    button.onclick = async () => {
        if (pending) return modal.cancelMeshcast();
        pending = true;
        error.hidden = true;
        button.textContent = 'Cancel sign-in';
        try {
            const access = await call(mode);
            if (pending && modal.isConnected) connected(access);
            else releaseMeshcast(access);
        } catch (e) {
            if (pending) {
                error.textContent = e.message.replace(/^Error invoking remote method '[^']+': Error: /, '');
                error.hidden = false;
            }
        } finally {
            button.disabled = pending = false;
            button.textContent = button.dataset.connected ? 'Reconnect' : 'Connect Meshcast';
        }
    };
}

function releaseMeshcast(access) {
    if (access?.connection) ipcRenderer.invoke('video-feed:meshcast-connect', 'disconnect', access.connection).catch(() => {});
}

// Keep the monitor separate from destinations so Start all cannot publish to it.
async function openMeshcastMonitor(access) {
    closeOtherSettingsMenus();
    const modal = showRestreamPanel(`
        <div class="modal-content modal-md" id="meshcast-monitor">
            <h2>Meshcast channels</h2>
            <form autocomplete="off">
                <p class="field-hint">Check a stream sent from OBS, VDO.Ninja or another app.</p>
                <button type="button" data-mesh-connect>Connect Meshcast</button>
                <details><summary>Use an API token</summary>
                <label>Stream ID<input class="modal-input" name="stream" placeholder="st_example" required maxlength="128" spellcheck="false"></label>
                <label>API token<input class="modal-input" name="token" type="password" required autocomplete="off"></label>
                <small class="field-hint">Create a <a href="https://app.meshcast.io/settings/api-tokens" target="_blank" rel="noopener noreferrer">Meshcast token</a> with restreams:read for this stream.</small>
                <button type="submit">Monitor channels</button>
                </details>
                <div role="alert" hidden></div>
            </form>
            ${cloudChannelsSection('Disconnect')}
        </div>`, 'meshcast');
    const panel = modal.querySelector('#meshcast-monitor');
    const form = panel.querySelector('form');
    const section = panel.querySelector('[data-cloud-channels]');
    const error = form.querySelector('[role=alert]');
    const show = setupCloudChannels(panel, {
        read: () => ipcRenderer.invoke('video-feed:meshcast-monitor', access),
        disconnect,
    });
    setupMeshcastSignIn(modal, 'monitor', grant => {
        access = grant;
        form.elements.token.value = '';
        monitor();
    }, error);
    // Leaving the page stops polling.
    restoreMultistreamInput = () => openMeshcastMonitor(access);
    function monitor() {
        error.hidden = true;
        form.hidden = true;
        show({ service: 'Meshcast', name: 'Meshcast', meshcast: access.connection && access });
    }
    form.onsubmit = event => {
        event.preventDefault();
        modal.cancelMeshcast();
        const { stream, token } = form.elements;
        access = { stream: stream.value.trim(), token: token.value.trim() };
        token.value = '';
        monitor();
    };
    function disconnect(message) {
        section.closeChannels();
        releaseMeshcast(access);
        form.elements.stream.value = access.stream || '';
        access = null;
        form.hidden = false;
        error.textContent = message || '';
        error.hidden = !message;
        if (form.querySelector('details').open) form.elements.stream.focus();
        else form.querySelector('[data-mesh-connect]').focus();
    }
    if (access) monitor();
}

function setupCloudChannels(panel, monitor) {
    const section = panel.querySelector('[data-cloud-channels]');
    const list = section.querySelector('[data-channel-list]');
    const status = section.querySelector('[role=status]');
    const refresh = section.querySelector('[data-refresh-channels]');
    let request = 0;
    let poll, expiry;
    section.closeChannels = () => {
        request++;
        clearTimeout(poll);
        clearTimeout(expiry);
        section.hidden = true;
        list.replaceChildren();
    };
    section.querySelector('[data-close-channels]').onclick = monitor ? () => monitor.disconnect() : section.closeChannels;
    async function show(entry, change, automatic = false) {
        clearTimeout(poll);
        const sequence = ++request;
        const current = () => sequence === request && panel.isConnected && !section.hidden;
        const { id, revision } = entry;
        const mesh = entry.service === 'Meshcast';
        if (!monitor) {
            section.dataset.id = id;
            section.dataset.revision = revision;
        }
        section.hidden = false;
        section.querySelector('strong').textContent = entry.name;
        meshcastManager(section.querySelector('[data-mesh-manage]'), !monitor && entry.meshcast?.stream);
        const check = section.querySelector('[data-mesh-check]');
        check.hidden = !!monitor || !entry.meshcast;
        check.onclick = async () => {
            try {
                const plan = await ipcRenderer.invoke('video-feed:restream', 'meshcast-preview', panel.dataset.key, { id, revision });
                if (current()) await reviewMeshcast(plan.ready ? 'Ready to stream' : 'Check Meshcast', meshcastSummary(plan));
            } catch (err) {
                if (current()) status.textContent = err.message.replace(/^Error invoking remote method '[^']+': Error: /, '');
            }
        };
        refresh.onclick = () => show(entry);
        refresh.disabled = true;
        if (!automatic) {
            clearTimeout(expiry);
            list.replaceChildren();
            status.textContent = change ? 'Updating channel...' : 'Loading channels...';
            section.scrollIntoView({ block: 'nearest' });
        }
        let retryAt;
        let next = mesh ? 10000 : 0;
        try {
            const result = monitor ? await monitor.read() :
                await ipcRenderer.invoke('video-feed:restream', 'cloud-channels', panel.dataset.key, { id, revision, change });
            if (!current()) return;
            const { outputs, refreshFailed, readOnly } = result;
            retryAt = result.retryAt;
            clearTimeout(expiry);
            const focus = list.contains(document.activeElement) && document.activeElement;
            list.replaceChildren();
            if (result.unavailable) {
                status.textContent = 'Meshcast status unavailable. Checking again in 10 seconds.';
                return;
            }
            if (monitor && result.stream) section.querySelector('strong').textContent = result.stream;
            if (refreshFailed || retryAt) {
                let notice = '';
                if (refreshFailed) {
                    notice = change.action === 'disable' ? (mesh ? 'Stop requested. ' : 'Channel disabled. ') :
                        change.action === 'enable' ? 'Channel enabled. You may be live. ' : 'Retry requested. You may be live. ';
                } else if (change) notice = 'Change not submitted. ';
                if (retryAt) next = Math.max(1, retryAt - Date.now());
                status.textContent = notice + (retryAt ? 'Meshcast request limit reached. Checking again at ' +
                    new Date(retryAt).toLocaleTimeString() + '.' : 'The channel list could not load. Click Refresh to check it.');
                return;
            }
            status.textContent = outputs.length ? (mesh ? 'Last checked ' + new Date().toLocaleTimeString() :
                'Enabled channels receive video when this input is live.') : 'Add outputs in ' + entry.service + ' and refresh.';
            if (readOnly) status.textContent = 'Read only · ' + status.textContent;
            const rows = new Map();
            for (const output of outputs) {
                const row = document.createElement('div');
                row.className = 'field-row';
                row.dataset.channelId = output.id;
                const label = document.createElement('span');
                const state = mesh ? output.state : output.enabled ? 'enabled' : 'disabled';
                label.textContent = output.name + ' · ';
                const detail = document.createElement('span');
                detail.textContent = mesh ? state[0].toUpperCase() + state.slice(1) : state;
                if (state === 'forwarding') {
                    detail.className = 'restream-live';
                    detail.title = 'Meshcast is sending video. Check playback on the receiving channel.';
                } else if (state === 'failed' || state === 'stalled') detail.className = 'restream-alert';
                label.append(detail);
                const metrics = [];
                if (output.outputBps != null) metrics.push(Math.round(output.outputBps / 1000) + ' kbps');
                if (output.droppedFrames != null) metrics.push(output.droppedFrames + ' dropped frames');
                if (output.connectedSeconds != null) metrics.push('Connected ' + Math.floor(output.connectedSeconds / 60) + 'm ' +
                    Math.floor(output.connectedSeconds % 60) + 's');
                if (output.attempts != null && output.maxAttempts != null) metrics.push('Attempt ' + output.attempts + ' of ' + output.maxAttempts);
                if (metrics.length) {
                    const stats = document.createElement('small');
                    stats.className = 'field-hint';
                    stats.textContent = metrics.join(' · ');
                    label.append(document.createElement('br'), stats);
                }
                row.append(label);
                rows.set(output.id, row);
                list.append(row);
                if (readOnly) continue;
                function action(name, text) {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'btn-secondary';
                    button.dataset.channelAction = name;
                    button.textContent = text;
                    button.setAttribute('aria-label', text + ' ' + output.name);
                    button.onclick = async () => {
                        const warning = name === 'disable' ? 'This can stop a live broadcast.' : 'This can put you on air immediately.';
                        const question = text + ' ' + output.name + ' on ' + entry.service + '?';
                        if (entry.meshcast) {
                            clearTimeout(poll);
                            const approved = await reviewMeshcast(question, warning, text);
                            if (!current()) return;
                            if (!approved || !button.isConnected) return show(entry);
                        } else if (!window.confirm(question + ' ' + warning)) return;
                        show(entry, { id: output.id, action: name, generation: output.generation });
                    };
                    row.append(button);
                }
                if (['failed', 'stalled', 'retrying'].includes(state)) action('retry', 'Retry');
                action(output.enabled ? 'disable' : 'enable', output.enabled ? 'Disable' : 'Enable');
                if (focus && focus.parentElement.dataset.channelId === row.dataset.channelId) {
                    row.querySelector('[data-channel-action="' + focus.dataset.channelAction + '"]')?.focus({ preventScroll: true });
                }
            }
            // Reports can expire while a poll is in flight or the server is busy.
            function expireReports() {
                const now = Date.now();
                let soonest = Infinity;
                for (const output of outputs) {
                    if (!output.expiresAt) continue;
                    if (output.expiresAt > now) {
                        soonest = Math.min(soonest, output.expiresAt);
                        continue;
                    }
                    const row = rows.get(output.id);
                    row.firstChild.textContent = output.name + ' · Status unavailable';
                    row.querySelector('[data-channel-action="retry"]')?.remove();
                }
                if (soonest < Infinity) expiry = setTimeout(expireReports, soonest - now);
            }
            if (mesh) expireReports();
        } catch (error) {
            if (!current()) return;
            clearTimeout(expiry);
            list.replaceChildren();
            const message = error.message.replace(/^Error invoking remote method '[^']+': Error: /, '');
            if (monitor) monitor.disconnect(message);
            else status.textContent = message;
            next = 0;
        } finally {
            if (current()) {
                refresh.disabled = !!retryAt;
                if (next) poll = setTimeout(() => { if (current()) show(entry, null, true); }, next);
            }
        }
    }
    return show;
}

function renderRtmpAutoStart(panel, status) {
    const group = panel.querySelector('[data-rtmp-outputs]');
    const entries = status.destinations.filter(entry => entry.service !== 'Chunkcast' && !entry.meshcast);
    group.hidden = !entries.length;
    const checks = group.querySelectorAll('input');
    if (checks.length === entries.length && entries.every((entry, i) => checks[i].dataset.revision === entry.revision &&
        checks[i].disabled === (!entry.rtmpAutoStart && !status.rtmp.enabled))) return;
    const focus = group.contains(document.activeElement) && document.activeElement.dataset.id;
    group.querySelectorAll('label').forEach(label => label.remove());
    for (const entry of entries) {
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.dataset.id = entry.id;
        box.dataset.revision = entry.revision;
        box.checked = entry.rtmpAutoStart;
        box.disabled = !box.checked && !status.rtmp.enabled;
        label.title = box.disabled ? 'Enable RTMP input first.' :
            'Start this destination on the next RTMP connection, including reconnects. Clearing this leaves a running stream alone.';
        label.append(box, entry.name);
        group.append(label);
        if (focus === entry.id) box.focus({ preventScroll: true });
    }
}

function showPreviewMessage(status, message) {
    const label = message === 'Ready to restream' && status.hasAttribute('data-standby') ?
        'Waiting for YouTube video' : message || 'Playback unavailable';
    if (status.textContent !== label) status.textContent = label;
}

function renderVideoDestinations(panel, status) {
    const direct = panel.dataset.key === 'rtmp-input';
    const network = panel.dataset.key === 'encoder-input';
    const encoder = network && status.encoder;
    const receiving = encoder?.enabled && encoder.message === 'Receiving';
    if (network) panel.updateEncoder(status);
    if (direct) {
        const { enabled, port, message } = status.rtmp;
        const portField = panel.querySelector('[data-rtmp-port]');
        if (enabled || !portField.dataset.savedPort || portField.value === portField.dataset.savedPort) {
            portField.value = port;
        }
        portField.dataset.savedPort = port;
        portField.disabled = enabled;
        panel.querySelector('[data-rtmp-enable]').checked = enabled;
        renderRtmpAutoStart(panel, status);
        const startup = panel.querySelector('[data-rtmp-startup]');
        startup.checked = status.rtmp.startOnLaunch;
        startup.disabled = !startup.checked && (!enabled || !status.canSave);
        startup.parentElement.title = startup.disabled ? (status.canSave ? 'Enable RTMP input first.' :
            'Unlock secure storage to save the input key.') : 'Reopen the local receiver when this profile starts. Turning off RTMP input clears this setting.';
        if (status.rtmp.startupError) {
            panel.querySelector('[data-rtmp-options]').open = true;
            const problem = panel.querySelector('[data-rtmp-error]');
            problem.textContent = status.rtmp.startupError;
            problem.hidden = false;
        }
        updateRtmpAddress(panel);
        panel.querySelector('[data-action="copy-rtmp-key"]').disabled = !enabled;
        const receiving = enabled && message === 'Receiving';
        const state = panel.querySelector('[data-rtmp-status]');
        state.textContent = receiving ? 'Receiving video' : enabled ? message : 'Off';
        state.classList.toggle('restream-live', receiving);
        panel.querySelector('[data-obs-instructions]').hidden = receiving;
    }
    const list = panel.querySelector('[data-destinations]');
    const channels = panel.querySelector('[data-cloud-channels]');
    if (!channels.hidden && !status.destinations.some(item => item.id === channels.dataset.id && item.revision === channels.dataset.revision)) {
        channels.closeChannels();
    }
    const focused = list.contains(document.activeElement) && document.activeElement;
    list.replaceChildren();
    for (const entry of status.destinations) {
        const row = document.createElement('div');
        row.className = 'field-row';
        row.dataset.destinationId = entry.id;
        const label = document.createElement('div');
        label.className = 'restream-destination-name';
        label.textContent = entry.name;
        label.title = 'Restream log ID ' + entry.id.slice(0, 8);
        const service = entry.service || 'RTMP';
        const chunkcast = service === 'Chunkcast';
        if (entry.meshcast) row.classList.add('restream-meshcast');
        const showService = !label.textContent.toLowerCase().includes(service.toLowerCase());
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', showService ? entry.name + ' (' + service + ')' : entry.name);
        const mode = document.createElement('small');
        mode.className = 'field-hint';
        const quality = entry.quality;
        const effective = entry.active ? entry.output : quality;
        const limits = effective.mode === 'transcode' ? 'Transcode up to ' + effective.height + 'p / ' +
            (effective.fps || 30) + ' fps / ' + effective.kbps.toLocaleString() + ' kbps' : 'Passthrough';
        mode.textContent = (showService ? service + ' · ' : '') + (quality.mode === 'auto' ?
            (entry.active ? 'Auto · ' + limits : 'Auto quality') : limits);
        mode.title = quality.mode === 'auto' ? 'Copies compatible video. If this upload falls behind, only this destination retries at lower quality.' :
            quality.mode === 'transcode' ? 'Re-encode video with these limits.' : 'Forward the original H.264 video. Audio is converted if needed.';
        if (chunkcast) {
            mode.textContent = (showService ? 'Chunkcast · ' : '') +
                (entry.active ? limits : 'One-time broadcast' + (quality.mode === 'auto' ? '' : ' · ' + limits));
            mode.title = 'Each start creates a new viewer link.';
        }
        if (direct && entry.rtmpAutoStart) mode.textContent += ' · Starts with OBS';
        if (entry.meshcast) mode.textContent += ' · WHIP';
        label.append(mode);
        if (effective.mode === 'transcode') {
            const encoder = entry.active ? entry.activeEncoder : entry.encoder;
            const names = { nvenc: 'NVIDIA NVENC', qsv: 'Intel Quick Sync', amf: 'AMD AMF', videotoolbox: 'Apple VideoToolbox', cpu: 'CPU' };
            if (names[encoder]) mode.textContent += ' · ' + names[encoder];
            if (entry.active && encoder === 'cpu' && entry.encoder !== 'cpu') mode.textContent += ' (fallback)';
        }
        if (entry.active && entry.audioMode && entry.audioMode !== 'copy') mode.textContent += ' · Audio to ' + entry.audioMode.toUpperCase();
        const elsewhere = entry.active && panel.dataset.key !== entry.key;
        if (!elsewhere && effective.mode !== 'transcode' && Object.hasOwn(restreamBitrates, service) &&
            panel.querySelector('[data-encoder-guide]')) {
            const warning = document.createElement('small');
            warning.dataset.bitrateWarning = '';
            warning.hidden = true;
            warning.append(document.createElement('span'));
            if (!entry.active) {
                const button = document.createElement('button');
                button.type = 'button';
                button.dataset.action = 'suggest-transcode';
                button.dataset.id = entry.id;
                button.textContent = 'Transcode';
                button.title = 'Review lower video settings before saving.';
                button.disabled = !panel.querySelector('form').classList.contains('hidden');
                warning.append(button);
            }
            label.append(warning);
        }
        let missingLayer = false;
        if (!elsewhere && encoder?.protocol === 'whip' && (encoder.layers.length || entry.sourceHeight)) {
            const select = document.createElement('select');
            select.className = 'modal-input restream-layer';
            select.setAttribute('aria-label', 'WHIP source for ' + entry.name);
            select.add(new Option('Auto source' + (entry.active && entry.inputFormat ? ' (' + entry.inputFormat.height + 'p)' : ''), '0'));
            for (const layer of encoder.layers) select.add(new Option(layer.width + ' × ' + layer.height, layer.height));
            missingLayer = entry.sourceHeight && !encoder.layers.some(layer => layer.height === entry.sourceHeight);
            if (missingLayer) select.add(new Option(entry.sourceHeight + 'p unavailable', entry.sourceHeight));
            select.value = entry.sourceHeight;
            select.title = chunkcast ? 'Choose the incoming WHIP resolution.' :
                'Selecting a layer saves it for future streams. Auto source can step down if this upload falls behind.';
            select.disabled = entry.active;
            select.onchange = () => panel.selectLayer(entry.id, Number(select.value));
            label.append(select);
        }
        const detail = document.createElement('small');
        detail.className = 'field-hint';
        detail.setAttribute('role', 'status');
        detail.textContent = elsewhere ? 'In use by another source' : entry.key === panel.dataset.key ? entry.message : '';
        if (entry.active && !elsewhere && entry.message === 'Streaming') {
            detail.classList.add('restream-live');
            if (entry.recovery) detail.textContent += ' · ' + entry.recovery;
        }
        label.append(detail);
        const progress = document.createElement('small');
        progress.className = 'field-hint restream-numbers';
        progress.dataset.outputProgress = '';
        // A stopped website preview gets a new key when the panel reopens.
        // Match only its finished numbers by broadcast and browser session.
        const previous = !entry.active && entry.transfer?.watch && panel.matchesVideo?.(entry.transfer);
        if ((entry.key === panel.dataset.key || previous) && entry.transfer && (entry.active || entry.transfer.bytes || entry.transfer.interruptions)) {
            if (previous && !detail.textContent) detail.textContent = 'Last run';
            showRestreamProgress(progress, entry.id, entry.transfer, restreamTransfer(entry.transfer));
        }
        label.append(progress);
        const identity = document.createElement('div');
        identity.className = 'restream-identity';
        identity.append(createRestreamIcon(entry.service), label);
        row.append(identity);
        function actionButton(action, text, target = row) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.action = action;
            button.dataset.id = entry.id;
            button.textContent = text;
            button.setAttribute('aria-label', text + ' ' + entry.name);
            target.append(button);
            return button;
        }
        const retry = entry.failed && entry.key === panel.dataset.key;
        const action = elsewhere ? actionButton('view-input', 'View input') :
            actionButton(entry.active ? 'stop' : 'start', entry.active ? 'Stop' : retry ? 'Retry' : 'Start');
        action.disabled = (!elsewhere && entry.message === 'Stopping') ||
            (!entry.active && (!status.hasFFmpeg || panel.dataset.playbackReady === 'false' || (direct && !status.rtmp.enabled) ||
                (network && (!receiving || missingLayer))));
        if (!entry.active && !status.hasFFmpeg) action.title = 'Choose FFmpeg to enable Start.';
        else if (!entry.active && direct && !status.rtmp.enabled) action.title = 'Enable RTMP input to start this destination.';
        else if (!entry.active && missingLayer) action.title = 'Choose an available resolution or Auto source.';
        else if (!entry.active && action.disabled) action.title = 'Waiting for source playback.';
        if (!entry.active && !action.disabled && ['Meshcast', 'Cloudflare Stream', 'Self-hosted SSN'].includes(service)) {
            action.title = 'Starting this relay can put all its enabled channels on air.';
        }
        if (entry.hasChannels) {
            const channelsButton = actionButton('channels', 'Channels');
            channelsButton.className = 'btn-secondary';
            channelsButton.title = 'Check or change the channels receiving this stream on ' + service + '.';
        }
        if (entry.meshcast?.scopes.includes('broadcasts:end')) {
            const end = actionButton('meshcast-end', 'End broadcast');
            end.className = 'btn-secondary';
            end.title = 'End the whole Meshcast broadcast, including reconnect protection.';
        }
        if (entry.active && chunkcast && !elsewhere) {
            if (entry.hasViewerLink) {
                const links = document.createElement('div');
                links.className = 'restream-viewer-links';
                actionButton('copy-viewer-link', 'Copy viewer link', links).className = 'btn-secondary';
                actionButton('open-viewer', 'Open viewer', links).className = 'btn-secondary';
                row.append(links);
            }
        } else if (entry.active) actionButton('rename', 'Rename').className = 'btn-secondary';
        else {
            actionButton('edit', 'Edit').className = 'btn-secondary';
            actionButton('remove', 'Remove').className = 'btn-secondary';
        }
        list.append(row);
        if (focused && focused.dataset.id === entry.id) {
            (row.querySelector('[data-action="' + focused.dataset.action + '"]') || action).focus();
        }
    }
    const ffmpegHelp = panel.querySelector('[data-ffmpeg-help]');
    const group = panel.querySelector('[data-destination-actions]');
    group.hidden = status.destinations.length < 2;
    group.querySelector('[data-action="start-all"]').disabled = !list.querySelector('[data-action="start"]:enabled');
    group.querySelector('[data-action="stop-all"]').disabled = !list.querySelector('[data-action="stop"]:enabled');
    ffmpegHelp.hidden = status.hasFFmpeg && !status.ffmpegError;
    ffmpegHelp.querySelector('[data-ffmpeg-setup]').hidden = !!status.ffmpegError;
    const ffmpegError = ffmpegHelp.querySelector('[data-ffmpeg-error]');
    if (ffmpegError.textContent !== (status.ffmpegError || '')) ffmpegError.textContent = status.ffmpegError || '';
    if (status.ffmpegError) panel.querySelector('[data-output-hint]').textContent = '';
    const ffmpegButton = panel.querySelector('[data-action="choose-ffmpeg"]');
    const placement = ffmpegHelp.hidden ? panel.querySelector('[data-relay-tools] .field-row') : ffmpegHelp;
    if (ffmpegButton.parentElement !== placement) placement.append(ffmpegButton);
    panel.querySelector('[data-storage-help]').hidden = status.canSave || panel.querySelector('[name="service"]').value === 'Chunkcast';
    panel.querySelector('[data-action="copy-log"]').disabled = !status.hasLog;
    const active = status.destinations.some(entry => entry.active && entry.key === panel.dataset.key);
    panel.updateSessionChoice?.(active);
    const here = status.destinations.filter(entry => entry.active && entry.key === panel.dataset.key);
    const streaming = here.filter(entry => entry.message === 'Streaming').length;
    const standby = here.filter(entry => entry.message?.startsWith('Standby:')).length;
    if (panel.checkYoutubePlayback) {
        // A cached playlist can still be usable for starting another destination
        // while the running outputs are waiting for fresh video.
        const preview = panel.querySelector('[data-preview-status]');
        preview.toggleAttribute('data-standby', standby > 0 && !streaming);
        if (panel.dataset.playbackReady === 'true') showPreviewMessage(preview, 'Ready to restream');
    }
    panel.querySelector('[data-live-count]').textContent = [streaming && streaming + ' streaming', standby && standby + ' on standby'].filter(Boolean).join(' · ');
    panel.querySelector('[data-no-destinations]').hidden = !!status.destinations.length || !panel.querySelector('form').classList.contains('hidden');
    panel.querySelector('[data-retry]').textContent = active ? 'Check playback' : 'Retry playback';
    const showStats = active || !!receiving || (direct && status.rtmp.enabled && status.rtmp.message === 'Receiving');
    panel.querySelector('[data-flow-stats]').hidden = !showStats;
    if (!showStats) panel.encoderInput = null;
    updateEncoderGuide(panel, status, panel.encoderInput);
    if (showStats) panel.refreshStats?.();
}

async function openVideoRestream(item, video, protocol = 'rtmp') {
    const row = item?.closest('[data-source-id]');
    const encoder = !item && !video;
    const direct = encoder && protocol === 'rtmp';
    const network = encoder && !direct;
    const pull = protocol === 'rtsp' || protocol === 'srt-caller';
    const whip = protocol === 'whip';
    const srt = protocol === 'srt' || protocol === 'srtla';
    const encoderToggle = `<div class="field-row">
        <button type="button" data-toggle-encoder></button>
        <span role="status" class="field-hint" data-network-status></span>
    </div>`;
    const source = row && stateManager.getSource(row.dataset.sourceId);
    let key = direct ? 'rtmp-input' : network ? 'encoder-input' : source?.localVideoFeedKey;
    if (!video && !key) return;
    closeOtherSettingsMenus();
    const modal = showRestreamPanel(`
        <div class="modal-content modal-md" id="video-restream">
          <div class="restream-layout">
           <section class="restream-input" aria-labelledby="restream-input-heading">
            <div class="restream-heading"><h2 id="restream-input-heading">${encoder ? 'Encoder input' : video ? 'Live broadcast' : 'Local video feed'}</h2>
                ${encoder ? '<select class="modal-input" data-protocol aria-label="Input protocol"></select>' :
                    '<button type="button" class="btn-secondary" data-choose-input>Change live source</button>'}</div>
            ${network ? `<div class="modal-body" data-network${whip ? ' data-whip' : ''}>
                ${pull ? '<label>Source URL<input class="modal-input" data-pull type="password" autocomplete="off" spellcheck="false" required></label>' :
                    `<div class="field-row">
                        ${srt ? '<label>Receive on<select data-host class="modal-input"></select></label>' : ''}
                        <label>Port<input class="modal-input" type="number" min="1024" max="65535" data-port required></label>
                        ${whip ? encoderToggle : ''}
                    </div>
                    ${srt ? '<label>SRT passphrase<input type="password" class="modal-input" autocomplete="off" data-passphrase minlength="10" maxlength="64" placeholder="Optional on this computer"></label>' : ''}
                    <label>${whip ? 'WHIP endpoint' : 'Encoder address'}<input class="modal-input" readonly data-encoder-address></label>`}
                ${whip ? `<div class="field-row">
                    <button type="button" data-copy-endpoint class="btn-secondary" disabled>Copy endpoint</button>
                    <button type="button" data-action="copy-whip-token" class="btn-secondary" disabled>Copy bearer token</button>
                </div>
                <span class="field-hint" data-whip-obs>In OBS, choose WHIP. Set Total Layers to send multiple resolutions.</span>
                <details data-studio><summary>VDO.Ninja Studio</summary>
                    <p>On this computer, open <a href="https://vdo.ninja/studio/" target="_blank" rel="noopener noreferrer">Studio</a> and paste the endpoint under <strong>Output &gt; Custom WHIP endpoint</strong>.</p>
                    <p>Click <strong>Open WHIP Publisher</strong>, paste the bearer token into <strong>Auth Token</strong> and share the publisher tab with audio. Allow local network access if prompted.</p>
                </details>` :
                    `<label class="rtmp-input-toggle" title="Use a silent track for a camera without audio."><input type="checkbox" data-silent> Use silent audio</label>
                    ${encoderToggle}`}
                <small class="field-hint restream-numbers" data-layer-rates></small>
            </div>` : ''}
            ${direct ? `<div class="modal-body">
                <div class="field-row rtmp-input-controls">
                    <label class="rtmp-input-toggle" title="Accept video from a local encoder or private tunnel. Turning this off stops its destinations and clears startup."><input type="checkbox" data-rtmp-enable> Enable RTMP input</label>
                    <span role="status" data-rtmp-status class="field-hint">Off</span>
                </div>
                <details data-remote-obs><summary>OBS on another computer</summary>
                    <div class="field-row">
                        <label>SSH login<input class="modal-input" data-ssh-login placeholder="alex@server.example" autocomplete="off" autocapitalize="none" spellcheck="false" required></label>
                        <label>SSH port<input class="modal-input" data-ssh-port type="number" min="1" max="65535" value="22" required></label>
                        <label>OBS port<input class="modal-input" data-obs-port type="number" min="1024" max="65535" value="11935" required></label>
                    </div>
                    <code data-ssh-command hidden></code>
                    <div class="field-row">
                        <button type="button" class="btn-secondary" data-ssh-copy>Copy SSH command</button>
                        <a href="https://socialstream.ninja/docs/self-host-multistream.html" target="_blank" rel="noopener noreferrer">Setup guide</a>
                    </div>
                    <p class="restream-instructions">Run the command in a terminal on the OBS computer. Keep it open while streaming.</p>
                </details>
                <div data-rtmp-connection>
                    <p class="restream-instructions" data-obs-instructions>In OBS<span data-obs-local> on this computer</span>, choose <strong>Settings &gt; Stream &gt; Custom...</strong>. Leave <strong>Multitrack Video</strong> off. Paste the server and key, then click <strong>Start Streaming</strong>.</p>
                    <label><span data-rtmp-url-label>SSApp server URL</span><input class="modal-input" data-rtmp-address readonly spellcheck="false"></label>
                    <div class="field-row rtmp-input-copy">
                        <button type="button" data-action="copy-rtmp-server" class="btn-secondary" disabled>Copy server URL</button>
                        <button type="button" data-action="copy-rtmp-key" class="btn-secondary" disabled>Copy stream key</button>
                    </div>
                </div>
                <details data-rtmp-options><summary>RTMP input settings</summary>
                    <label>Local port <input class="modal-input" type="number" min="1024" max="65535" required data-rtmp-port></label>
                    <span class="field-hint">H.264 video and AAC audio</span>
                    <label class="rtmp-input-toggle"><input type="checkbox" data-rtmp-startup> Enable on launch</label>
                    <fieldset data-rtmp-outputs hidden><legend>Go live when OBS connects</legend></fieldset>
                    <p data-rtmp-error role="alert" class="settings-menu-note error" hidden></p>
                </details>
            </div>` : ''}
            <div data-input-info><div class="restream-identity"><strong data-source-name></strong></div>
                <label data-source-session class="field-hint" hidden></label>
                <label data-youtube-quality class="field-hint" hidden title="Preferred YouTube playback quality for all destinations using this input. Set individual limits in Edit.">YouTube quality
                    <select class="modal-input">
                        <option value="0">Auto</option><option value="1080">1080p</option><option value="720">720p</option>
                        <option value="480">480p</option><option value="360">360p</option>
                    </select></label>
                <button type="button" data-show-source class="btn-secondary" hidden>Show in Sources and Settings</button></div>
            <div class="field-row" data-player-actions>
                <button type="button" data-site-signin class="btn-secondary" hidden></button>
                <button type="button" data-open-player class="btn-secondary" hidden>Show YouTube player</button>
            </div>
            ${direct || whip ? `<div data-encoder-guide hidden title="Based on saved destinations using the original video. Transcoded outputs have separate limits.">
                <div class="field-hint">OBS · H.264 + ${whip ? 'Opus' : 'AAC'} · CBR · 2-second keyframes</div>
                <select class="modal-input" aria-label="Preview video recommendations">
                    <option>1080p60</option><option>1080p30</option><option>720p60</option><option>720p30</option>
                </select><strong data-video-target></strong>
            </div>` : ''}
            <div class="field-row" data-preview-controls hidden><span role="status" data-preview-status>Checking playback...</span>
                <button type="button" class="btn-secondary" data-retry hidden>Retry playback</button></div>
           </section>
           <section class="restream-outputs" aria-labelledby="restream-outputs-heading">
            <div class="restream-heading"><h2 id="restream-outputs-heading">Send to destinations</h2>
                <small data-live-count role="status" class="restream-live"></small></div>
            <p data-ffmpeg-help class="restream-instructions" hidden>
                <span data-ffmpeg-setup>To enable Start, <a href="https://ffmpeg.org/download.html" target="_blank" rel="noopener noreferrer">get FFmpeg</a> and select the extracted executable.</span>
                <span data-ffmpeg-error role="alert"></span>
            </p>
            <div data-destinations class="modal-body"></div>
            ${cloudChannelsSection()}
            <p data-no-destinations class="restream-instructions" hidden>Add a channel, then choose Start when you're ready to send it video.</p>
            <div class="field-row restream-actions">
                <div class="field-row" data-destination-actions hidden>
                    <button type="button" data-action="start-all" title="Start all available destinations for this input">Start all</button>
                    <button type="button" data-action="stop-all" class="btn-secondary" title="Stop all destinations using this input">Stop all</button>
                </div>
                <button type="button" data-add aria-controls="restream-new-destination" aria-expanded="false" class="btn-secondary">Add destination...</button>
            </div>
            <form class="modal-body hidden" id="restream-new-destination" autocomplete="off">
                <strong data-edit-title hidden></strong>
                <div class="field-row restream-service-row">
                    <label><span id="restream-service-label">Destination</span>
                        <span class="restream-service-choice"><span data-service-icon></span>
                            <select name="service" class="modal-input" aria-labelledby="restream-service-label">
                                <option>Twitch</option><option>YouTube</option><option>Kick</option>
                                <option value="Facebook">Facebook Live</option><option>Rumble</option><option>Chunkcast</option>
                                <option value="TikTok">TikTok LIVE</option><option value="WHIP">WHIP / WebRTC</option>
                                <option>Meshcast</option><option>Cloudflare Stream</option><option>Self-hosted SSN</option>
                                <option value="SRT">SRT / MPEG-TS</option><option value="">Custom RTMP</option>
                            </select>
                        </span>
                    </label>
                    <button type="button" data-dashboard class="btn-secondary" title="Open the broadcaster dashboard in your browser."></button>
                </div>
                <small data-tiktok-help class="field-hint" hidden>Use the server and key from TikTok or your local TikTok relay. <a href="https://seller-sg.tiktok.com/university/essay?knowledge_id=7996132844783361" target="_blank" rel="noopener noreferrer">TikTok encoder setup</a></small>
                <small data-host-help class="field-hint" hidden>On the other SSN, open <strong>OBS on another computer</strong>. Run its SSH command here and paste its server URL and stream key. <a href="https://socialstream.ninja/docs/self-host-multistream.html" target="_blank" rel="noopener noreferrer">Setup guide</a></small>
                <div data-mesh-setup hidden>
                    <div class="field-row">
                        <button type="button" data-mesh-connect>Connect Meshcast</button>
                        <button type="button" class="btn-secondary" data-mesh-manage hidden>Manage channels</button>
                    </div>
                    <small data-mesh-summary class="field-hint"></small>
                    <small data-mesh-error role="alert" hidden></small>
                </div>
                <small data-mesh-help class="field-hint" hidden>Or enter the RTMP server and key from Meshcast Studio. Choose your channels in <a href="https://app.meshcast.io/restream" target="_blank" rel="noopener noreferrer">Restream</a>.</small>
                <small data-cloudflare-help class="field-hint" hidden>In Stream, open <strong>Live Inputs</strong>. Copy the RTMPS key and add your channels under <strong>Outputs</strong>.</small>
                <label><span data-server-label>Server URL</span><input name="server" type="password" class="modal-input" placeholder="rtmps://..." autocomplete="off" required></label>
                <label><span data-key-label>Stream key</span><input name="key" type="password" class="modal-input" autocomplete="off"></label>
                <details data-channel-options hidden>
                    <summary>Channel controls (optional)</summary>
                    <small class="field-hint" data-mesh-access>Use a <a href="https://app.meshcast.io/settings/api-tokens" target="_blank" rel="noopener noreferrer">Meshcast token</a> for this stream with credentials:read and restreams:read. Add restreams:control to change channels.</small>
                    <small class="field-hint" data-cloudflare-access>Use a <a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" rel="noopener noreferrer">Cloudflare token</a> with Stream Read to view channels or Stream Write to change them.</small>
                    <label>Account ID<input name="account" class="modal-input" maxlength="32" autocomplete="off" spellcheck="false"></label>
                    <label><span data-stream-label></span><input name="stream" class="modal-input" autocomplete="off" spellcheck="false"></label>
                    <label>API token<input name="token" type="password" class="modal-input" autocomplete="off"></label>
                    <label class="rtmp-input-toggle" hidden><input name="unlink" type="checkbox"> Remove saved channel controls</label>
                </details>
                <label>Name (optional)<input name="name" class="modal-input" maxlength="80"></label>
                <label>Video output<select name="mode" class="modal-input">
                    <option value="auto">Auto</option><option value="passthrough">Passthrough</option><option value="transcode">Transcode</option>
                </select></label>
                <small class="field-hint" data-mode-help></small>
                <div class="field-row restream-limits" hidden>
                    <label>Max resolution<select name="resolution" class="modal-input">
                        <option value="1080">1080p</option><option value="720" selected>720p</option>
                        <option value="480">480p</option><option value="360">360p</option></select></label>
                    <label>Max frame rate<select name="fps" class="modal-input">
                        <option value="30">30 fps</option><option value="60">60 fps</option></select></label>
                    <label>Max video kbps<input type="number" name="bitrate" min="300" max="12000" value="3000" required class="modal-input"></label>
                </div>
                <label data-encoder-choice hidden>Video encoder<select name="encoder" class="modal-input">
                    <option value="cpu">CPU (x264)</option><option value="nvenc">NVIDIA NVENC</option>
                    <option value="qsv">Intel Quick Sync</option><option value="amf">AMD AMF</option>
                </select></label>
                <span data-storage-help class="field-hint" hidden>Secure storage is unavailable. Destinations last until you quit SSApp.</span>
                <div class="field-row">
                    <button type="submit">Save destination</button>
                    <button type="button" data-cancel-add class="btn-secondary">Cancel</button>
                </div>
            </form>
           </section>
          </div>
            <div data-flow-stats hidden>
                <div title="Encoded media received from the local feed, averaged over five seconds.">
                    <span class="field-hint" data-input-label>Incoming</span><strong data-input-rate class="restream-numbers">Waiting for media</strong>
                    <small data-input-format class="field-hint" title="Video format reported when FFmpeg opened the feed."></small>
                </div>
                <div title="Combined output across these destinations, averaged over five seconds.">
                    <span class="field-hint">Total outgoing</span><strong data-output-rate class="restream-numbers">Measuring</strong>
                    <small data-output-hint class="field-hint"></small>
                </div>
            </div>
            <p data-error role="alert" class="settings-menu-note error"></p>
            <div class="modal-footer">
                <details data-relay-tools><summary>Stream tools</summary><div class="field-row">
                    <button type="button" data-action="copy-log" class="btn-secondary" disabled>Copy log</button>
                    <button type="button" data-action="choose-ffmpeg" class="btn-secondary">Choose FFmpeg...</button>
                </div></details>
            </div>
        </div>`, encoder ? 'rtmp' : 'website');
    const panel = modal.querySelector('#video-restream');
    if (video) panel.matchesVideo = item => matchesRestreamVideo(item, video);
    const savedId = source?.id || video?.savedSourceId;
    panel.restreamSelection = () => ({
        mode: encoder ? protocol : source ? 'local' : savedId ? 'source' : 'url',
        sourceId: savedId, target: video?.target || source?.target,
        youtubeHeight: video?.target === 'youtube' ? video.youtubeHeight || 0 : undefined,
        customSession: video ? restreamSessionName(video) : undefined, playbackReady: video ? panel.dataset.playbackReady === 'true' : undefined,
    });
    const showSource = panel.querySelector('[data-show-source]');
    showSource.onclick = () => {
        document.querySelector('#main-navigation [data-page="streams"]').click();
        focusSourceRow(savedId);
    };
    const heading = panel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    if (!encoder) panel.querySelector('[data-choose-input]').onclick = () => chooseRestreamInput();
    let previewVisit = 0;
    let busy = false;
    const signin = panel.querySelector('[data-site-signin]');
    const sessionLabel = panel.querySelector('[data-source-session]');
    const sessionChoice = video?.target === 'youtube' ? document.createElement('select') : null;
    if (sessionChoice) {
        const quality = panel.querySelector('[data-youtube-quality] select');
        quality.parentElement.hidden = false;
        quality.value = video.youtubeHeight || 0;
        quality.onchange = () => {
            modal.releaseRestreamPreview();
            video = { ...video, youtubeHeight: Number(quality.value) };
            resumePanel();
        };
        sessionChoice.className = 'modal-input';
        sessionChoice.onchange = () => {
            modal.releaseRestreamPreview();
            video = { ...video, customSession: sessionChoice.value };
            resumePanel();
        };
        let streaming = false;
        panel.updateSessionChoice = (active = streaming) => {
            streaming = active;
            sessionChoice.disabled = !panel.dataset.key || streaming || busy || signin.disabled;
            quality.disabled = sessionChoice.disabled;
            const current = streaming && videoRestreamStatus?.destinations.find(d => d.active && d.key === panel.dataset.key);
            if (current) {
                video.youtubeHeight = current.youtubeHeight || 0;
                quality.value = video.youtubeHeight;
            }
            sessionLabel.title = streaming && sessionChoice.isConnected ? 'Stop streaming this input to change browser sessions.' :
                'Use a YouTube website sign-in saved in SSApp. WebSocket access alone does not sign in the player.';
        };
    }
    async function connectPreview() {
        const visit = ++previewVisit;
        const token = crypto.randomUUID();
        const playback = video.target === 'youtube' ? getClassicSourceConfig({ ...video, target: video.configTarget || video.target }) : null;
        let selected;
        try {
            const input = playback ? { ...video, userAgent: playback.userAgent, mockUserAgentData: playback.mockUserAgentData } : video;
            selected = await ipcRenderer.invoke('video-feed:select', input, token);
        } catch (error) {
            if (modal.isConnected && visit === previewVisit) {
                chooseRestreamInput();
                Toast.error('Multistream', error.message);
            }
            return false;
        }
        const preview = action => ipcRenderer.invoke('video-feed:preview', action, selected, token);
        if (!modal.isConnected || visit !== previewVisit) {
            preview('release').catch(() => {});
            return false;
        }
        key = selected;
        let timer;
        const status = panel.querySelector('[data-preview-status]');
        const retry = panel.querySelector('[data-retry]');
        panel.querySelector('[data-preview-controls]').hidden = false;
        let checkId = 0;
        let connectionFailures = 0;
        let previewRetried = false;
        modal.releaseRestreamPreview = () => {
            previewVisit++;
            checkId++;
            clearTimeout(timer);
            preview('release').catch(() => {});
        };
        panel.onBroadcastEnded = () => {
            clearTimeout(timer);
            checkId++;
            status.textContent = 'Broadcast ended';
            panel.dataset.playbackReady = 'false';
            retry.hidden = false;
        };
        const check = async (action = 'check', started = Date.now()) => {
            clearTimeout(timer);
            const id = ++checkId;
            const previousReady = panel.dataset.playbackReady;
            if (action === 'retry') {
                retry.hidden = true;
                connectionFailures = 0;
                previewRetried = false;
            }
            try {
                const result = await preview(action);
                if (!modal.isConnected || id !== checkId) return;
                const message = typeof result === 'string' ? result : result?.message;
                if (video.target === 'youtube') {
                    signin.textContent = result?.signedIn ? 'YouTube account (signed in)...' : 'Sign in to YouTube...';
                }
                connectionFailures = 0;
                status.removeAttribute('title');
                showPreviewMessage(status, message);
                panel.dataset.playbackReady = String(message === 'Ready to restream');
                const waitingForAd = message === 'Waiting for the YouTube ad to finish';
                const publishing = videoRestreamStatus?.destinations.some(d => d.active && d.key === selected);
                if (message === 'YouTube stopped playback' && !publishing && !previewRetried && !signin.disabled) {
                    previewRetried = true;
                    status.textContent = 'YouTube stopped playback. Checking again...';
                    timer = setTimeout(() => check('recover'), 3000);
                } else if (message === 'Ready to restream' && video.target === 'youtube') {
                    timer = setTimeout(() => check(), 5000);
                } else if (waitingForAd) {
                    timer = setTimeout(() => check(), 3000);
                } else if (message === 'Waiting for video' && Date.now() - started < 120000) {
                    timer = setTimeout(() => check('check', started), 1500);
                } else {
                    if (message === 'Waiting for video') status.textContent = 'Open the player to check playback.';
                    if (video.target === 'youtube' && message && message !== 'Broadcast ended') {
                        timer = setTimeout(() => check('check', started), 10000);
                    }
                }
                retry.hidden = waitingForAd || message === 'Ready to restream' || (message === 'Waiting for video' && Date.now() - started < 8000);
            } catch (error) {
                if (!modal.isConnected || id !== checkId) return;
                const networkError = video.target === 'youtube' &&
                    /\bERR_(?:INTERNET_DISCONNECTED|NETWORK_CHANGED|NAME_NOT_RESOLVED|PROXY_CONNECTION_FAILED|CONNECTION_(?:CLOSED|RESET|REFUSED|TIMED_OUT)|TIMED_OUT)\b/.test(error.message);
                if (networkError && connectionFailures < 2) {
                    status.textContent = "Can't reach YouTube. Trying again...";
                    const delay = ++connectionFailures === 1 ? 5000 : 15000;
                    timer = setTimeout(() => check(), delay);
                } else {
                    status.textContent = networkError ? "Can't reach YouTube. Check your connection and retry playback." :
                        'Playback unavailable. Check that the stream is live or sign in.';
                }
                status.title = error.message;
                panel.dataset.playbackReady = 'false';
                retry.hidden = false;
            }
            if (videoRestreamStatus && previousReady !== panel.dataset.playbackReady) renderVideoDestinations(panel, videoRestreamStatus);
        };
        if (video.target === 'youtube') panel.checkYoutubePlayback = () => check();
        retry.onclick = () => { status.textContent = 'Checking playback...'; check('retry'); };
        const platformName = restreamPlatforms[video.target];
        signin.hidden = false;
        signin.textContent = 'Sign in to ' + platformName + '...';
        if (video.target === 'youtube') signin.title = 'Use this browser session to sign in to the YouTube website. Chat access is separate.';
        signin.onclick = async () => {
            signin.disabled = true;
            panel.updateSessionChoice?.();
            try {
                const platform = config[video.configTarget || video.target] || {};
                const conf = { ...config.global, ...config.global?.signin, ...platform, ...platform.signin };
                if (video.userAgent && video.userAgent !== 'AUTO') {
                    conf.userAgent = video.userAgent;
                    if (playback && video.mockUserAgentData) conf.mockUserAgentData = video.mockUserAgentData;
                } else if (playback?.userAgent && conf.userAgent === 'Chrome') {
                    // Studio rejects the literal "Chrome". Keep the nested sign-in settings for Google login.
                    conf.userAgent = playback.userAgent;
                }
                const id = await ipcRenderer.invoke('signIn', { url: platform.signin?.url || new URL(video.url).origin,
                    platform: video.target, customSession: video.customSession, config: conf, configs: config,
                    userInitiated: true, visible: true, muted: true, source: false });
                if (!id) throw Error('Could not open the sign-in window.');
                ipcRenderer.once('window-closed-' + id, () => {
                    signin.disabled = false;
                    panel.updateSessionChoice?.();
                    if (modal.isConnected && visit === previewVisit) check('retry');
                });
            } catch (error) {
                status.textContent = error.message;
                signin.disabled = false;
                panel.updateSessionChoice?.();
            }
        };
        panel.querySelector('[data-open-player]').onclick = () => preview('player').catch(error => { status.textContent = error.message; });
        panel.dataset.playbackReady = 'false';
        check();
        return true;
    }
    async function resumePanel() {
        if (source) {
            const saved = stateManager.getSource(source.id);
            if (!hasLocalVideoFeed(saved) || saved.localVideoFeedKey !== key) return chooseRestreamInput();
        }
        if (!modal.isConnected) {
            placeStreamInfoShortcut(modal);
            document.getElementById('multistream-view').replaceChildren(modal);
        }
        showSource.hidden = !savedId || !document.getElementById('source-' + savedId);
        if (video) {
            delete panel.dataset.key;
            if (sessionChoice) {
                showYoutubePlaybackSessions(video, sessionLabel, sessionChoice);
                panel.updateSessionChoice();
                panel.querySelector('[data-retry]').hidden = true;
                panel.querySelector('[data-player-actions]').hidden = true;
            }
            panel.dataset.playbackReady = 'false';
            panel.querySelector('[data-preview-status]').textContent = 'Checking playback...';
            if (videoRestreamStatus) renderVideoDestinations(panel, videoRestreamStatus);
            if (!await connectPreview()) return;
            if (sessionChoice) panel.querySelector('[data-player-actions]').hidden = false;
        }
        const visit = previewVisit;
        panel.dataset.key = key;
        const status = await ipcRenderer.invoke('video-feed:restream', 'status', key);
        if (!modal.isConnected || visit !== previewVisit) return false;
        updateVideoRestreamStatus(status);
        return true;
    }
    restoreMultistreamInput = resumePanel;
    const inputName = encoder ? encoderProtocols[protocol] : restreamPlatforms[video?.target || source?.target];
    if (inputName) panel.querySelector('[data-input-label]').textContent = 'Incoming from ' + inputName;
    const sourceName = panel.querySelector('[data-source-name]');
    if (!encoder) {
        sourceName.textContent = [inputName, video?.title || source?.title || source?.username || source?.url].filter(Boolean).join(' / ');
        sourceName.before(createRestreamIcon(video?.target || source.target));
    }
    if (video) {
        panel.querySelector('[data-source-name]').title = video.url;
        if (!sessionChoice) sessionLabel.textContent = 'Browser session: ' + restreamSessionLabel(video);
        sessionLabel.hidden = false;
    }
    panel.querySelector('[data-input-info]').hidden = encoder;
    panel.querySelector('[data-player-actions]').hidden = encoder;
    const playerButton = panel.querySelector('[data-open-player]');
    playerButton.hidden = encoder || (video ? video.target !== 'youtube' : getSocialVideoSource(source)?.platform !== 'youtube');
    if (!video) playerButton.onclick = () => copyLocalVideoFeed(row, true);
    // Refresh just the numbers while this panel is open and a destination is active.
    let sampling = false;
    panel.refreshStats = async () => {
        const visible = () => panel.isConnected && !panel.querySelector('[data-flow-stats]').hidden;
        if (sampling || !visible()) return;
        sampling = true;
        try {
            const stats = await ipcRenderer.invoke('video-feed:restream', 'stats', key);
            if (visible()) showVideoRestreamStats(panel, stats);
        } catch (_) {
            if (visible()) panel.querySelector('[data-flow-stats]').hidden = true;
        } finally {
            if (visible()) setTimeout(() => { sampling = false; panel.refreshStats(); }, 1000);
            else sampling = false;
        }
    };
    const form = panel.querySelector('form');
    const guidePreview = panel.querySelector('[data-encoder-guide] select');
    if (guidePreview) guidePreview.onchange = () => updateEncoderGuide(panel, videoRestreamStatus, panel.encoderInput);
    if (typeof process !== 'undefined' && process.platform === 'darwin') {
        form.elements.encoder.add(new Option('Apple VideoToolbox', 'videotoolbox'), 1);
    }
    let editing = null;
    let meshGrant = null;
    const meshError = form.querySelector('[data-mesh-error]');
    setupMeshcastSignIn(modal, 'publish', grant => {
        meshGrant = grant;
        selectService();
    }, meshError);
    const cancelSignIn = modal.cancelMeshcast;
    modal.cancelMeshcast = () => {
        cancelSignIn();
        releaseMeshcast(meshGrant);
        meshGrant = null;
        meshError.hidden = true;
    };
    resumePanel.busy = () => busy || signin.disabled || !form.classList.contains('hidden');
    const dashboard = form.querySelector('[data-dashboard]');
    dashboard.onclick = () => ipcRenderer.invoke('video-feed:destination-dashboard', form.elements.service.value)
        .catch(err => { error.textContent = err.message; });
    let modeChosen = false;
    function selectService() {
        const { service, name, server, key, account, stream, token, unlink } = form.elements;
        form.querySelector('[data-service-icon]').replaceChildren(createRestreamIcon(service.value));
        const twitch = service.value === 'Twitch';
        const facebook = service.value === 'Facebook';
        const chunkcast = service.value === 'Chunkcast';
        const srt = service.value === 'SRT';
        const hosted = service.value === 'Self-hosted SSN';
        const mesh = service.value === 'Meshcast';
        const cloudflare = service.value === 'Cloudflare Stream';
        const fixed = twitch || cloudflare;
        const keepConnection = editing && editing.service === service.value;
        const linked = keepConnection && editing.hasChannels;
        form.querySelector('[data-host-help]').hidden = !hosted;
        const connection = mesh && (meshGrant || editing?.meshcast);
        form.querySelector('[data-mesh-setup]').hidden = !mesh;
        meshcastManager(form.querySelector('[data-mesh-manage]'), connection?.stream);
        const connect = form.querySelector('[data-mesh-connect]');
        connect.dataset.connected = connection ? 'yes' : '';
        connect.textContent = connection ? 'Reconnect' : 'Connect Meshcast';
        connect.classList.toggle('btn-secondary', !!connection);
        form.querySelector('[data-mesh-summary]').textContent = connection ?
            connection.label + ' · WHIP · Access ' + (Date.now() >= connection.expiresAt ? 'expired' :
                'until ' + new Date(connection.expiresAt).toLocaleString()) : '';
        form.querySelector('[data-mesh-help]').hidden = !mesh || !!connection;
        form.querySelector('[data-cloudflare-help]').hidden = !cloudflare;
        const access = form.querySelector('[data-channel-options]');
        access.hidden = !!connection || !(mesh || cloudflare);
        access.open = false;
        access.querySelector('[data-mesh-access]').hidden = !mesh;
        access.querySelector('[data-cloudflare-access]').hidden = !cloudflare;
        account.parentElement.hidden = !cloudflare;
        access.querySelector('[data-stream-label]').textContent = mesh ? 'Stream ID' : 'Live input UID';
        unlink.checked = false;
        unlink.parentElement.hidden = !linked;
        for (const input of [account, stream, token]) {
            input.value = '';
            input.placeholder = linked ? 'Leave blank to keep saved controls' : '';
        }
        if (mesh && !linked) stream.placeholder = 'st_...';
        unlink.onchange = () => {
            for (const input of [account, stream, token]) input.disabled = unlink.checked;
        };
        unlink.onchange();
        if (!editing && !modeChosen) form.elements.mode.value = srt || hosted || mesh || cloudflare ? 'passthrough' : 'auto';
        form.querySelector('[data-storage-help]').hidden = chunkcast || !!videoRestreamStatus?.canSave;
        dashboard.hidden = !!connection || !['Twitch', 'YouTube', 'Kick', 'Facebook', 'Rumble', 'Meshcast', 'Cloudflare Stream'].includes(service.value);
        dashboard.textContent = mesh ? 'Open Meshcast Studio' : cloudflare ? 'Open Cloudflare' :
            service.value === 'Facebook' ? 'Open Live Producer' : service.value === 'Rumble' ? 'Open Rumble Live' :
            service.value === 'YouTube' ? 'Open YouTube Studio' : 'Open ' + service.value + ' dashboard';
        form.querySelector('[data-tiktok-help]').hidden = service.value !== 'TikTok';
        name.placeholder = service.value || 'Destination name';
        const webRtc = service.value === 'WHIP';
        const [serverLabel, example] = destinationServers[service.value] || ['Server URL', 'rtmps://...'];
        form.querySelector('[data-server-label]').textContent = serverLabel;
        const keyLabel = cloudflare ? 'RTMPS stream key' : service.value ? service.value + ' stream key' : 'Stream key';
        form.querySelector('[data-key-label]').textContent = srt ? 'SRT passphrase (optional)' : webRtc ? 'Bearer token (optional)' : keyLabel;
        server.parentElement.classList.toggle('hidden', fixed || chunkcast || !!connection);
        key.parentElement.classList.toggle('hidden', chunkcast || !!connection);
        server.disabled = key.disabled = chunkcast || !!connection;
        server.value = twitch ? 'rtmps://ingest.global-contribute.live-video.net/app' : '';
        key.value = '';
        key.required = (fixed || hosted || mesh || facebook) && !keepConnection;
        server.required = !chunkcast && !fixed && !facebook && !keepConnection;
        key.oninput = () => { server.required = !fixed && !facebook && (!keepConnection || !!key.value.trim()); };
        server.oninput = () => {
            if (hosted || mesh) key.required = !keepConnection || !!server.value.trim();
            if (facebook) key.required = (!keepConnection && !server.value.trim()) ||
                /^rtmps?:\/\/[^/]+\/rtmp\/*$/i.test(server.value.trim());
        };
        server.placeholder = keepConnection && !facebook ? 'Leave blank to keep the saved connection' : example;
        key.placeholder = srt ? '10 to 64 characters' : fixed || hosted || mesh || webRtc || facebook ? '' : 'Optional for a complete publishing URL';
        if (keepConnection && fixed) key.placeholder = 'Leave blank to keep the saved key';
        if (keepConnection && facebook) key.placeholder = 'Leave both fields blank to keep the saved connection';
        showQuality();
    }
    form.elements.service.onchange = () => {
        modal.cancelMeshcast();
        selectService();
    };
    selectService();
    function showQuality() {
        const { mode, bitrate } = form.elements;
        bitrate.disabled = mode.value !== 'transcode';
        form.querySelector('.restream-limits').hidden = bitrate.disabled;
        form.querySelector('[data-encoder-choice]').hidden = bitrate.disabled;
        form.querySelector('[data-mode-help]').textContent = {
            auto: form.elements.service.value === 'Chunkcast' ? 'Start to create a one-time viewer link.' :
                'Copy compatible video. Retry at lower quality if this upload falls behind.',
            passthrough: 'Copy video without re-encoding. Convert audio only if needed.',
            transcode: 'Re-encode video with these limits. If the selected GPU encoder cannot start, SSApp tries the CPU.',
        }[mode.value];
        if (!bitrate.disabled) {
            const guide = restreamVideoGuide(form.elements.service.value, Number(form.elements.resolution.value),
                Number(form.elements.fps.value));
            if (guide) form.querySelector('[data-mode-help]').textContent += ' ' + guide.service + ' · ' + guide.text + '.';
        }
    }
    form.elements.mode.onchange = () => { modeChosen = true; showQuality(); };
    form.elements.resolution.onchange = () => {
        form.elements.bitrate.value = { 1080: 5500, 720: 3000, 480: 1400, 360: 800 }[form.elements.resolution.value];
        showQuality();
    };
    form.elements.fps.onchange = showQuality;
    showQuality();
    const error = panel.querySelector('[data-error]');
    const add = panel.querySelector('[data-add]');
    function showForm(show) {
        form.classList.toggle('hidden', !show);
        for (const button of panel.querySelectorAll('[data-action="suggest-transcode"]')) button.disabled = show;
        add.setAttribute('aria-expanded', String(show));
        add.hidden = show;
        panel.querySelector('[data-no-destinations]').hidden = show || !!videoRestreamStatus?.destinations.length;
    }
    function finishForm() {
        modal.cancelMeshcast();
        const id = editing?.id;
        editing = null;
        modeChosen = false;
        error.textContent = '';
        form.reset();
        selectService();
        showQuality();
        form.querySelector('[data-edit-title]').hidden = true;
        form.querySelector('[type=submit]').textContent = 'Save destination';
        showForm(false);
        const edit = id && panel.querySelector('[data-action="edit"][data-id="' + CSS.escape(id) + '"]');
        (edit || add).focus();
    }
    form.querySelector('[data-cancel-add]').onclick = finishForm;
    add.onclick = () => {
        showForm(form.classList.contains('hidden'));
        if (!form.classList.contains('hidden')) form.elements.service.focus();
    };
    function actionError(err) {
        return String(err.message || err).replace(/^Error invoking remote method '[^']+': Error: /, '');
    }
    async function reviewStarts(ids) {
        const approved = new Map();
        for (const id of ids) {
            const entry = videoRestreamStatus.destinations.find(item => item.id === id);
            if (!entry?.meshcast) continue;
            const plan = await ipcRenderer.invoke('video-feed:restream', 'meshcast-review', key, { id, revision: entry.revision });
            if (!panel.isConnected || !await reviewMeshcast(plan.ready ? 'Start ' + entry.name + '?' : 'Check Meshcast',
                meshcastSummary(plan), plan.ready && 'Start broadcast') || !panel.isConnected) return null;
            approved.set(id, plan.approval);
        }
        return approved;
    }
    async function endBroadcast(id) {
        const entry = videoRestreamStatus.destinations.find(item => item.id === id);
        if (!entry?.meshcast) return;
        const call = leaseId => ipcRenderer.invoke('video-feed:restream', 'meshcast-broadcast', key, { id, revision: entry.revision, leaseId });
        const current = await call();
        if (!panel.isConnected) return;
        if (!current || current.phase === 'ended') return Toast.success('Meshcast', 'No active broadcast reported.');
        if (current.phase !== 'stopping') {
            if (!await reviewMeshcast('End broadcast on Meshcast?', entry.name + ' · ' + entry.meshcast.stream +
                '\nThis ends every channel and cancels reconnect protection, even if another app is sending video.', 'End broadcast')) return;
            await call(current.leaseId);
        }
        for (let i = 0; i < 5 && panel.isConnected; i++) {
            await new Promise(resolve => setTimeout(resolve, 1500));
            const latest = await call();
            if (!latest || latest.phase === 'ended') return Toast.success('Meshcast', 'Broadcast ended.');
            if (latest.leaseId !== current.leaseId) throw Error('A different broadcast is running. Check Meshcast.');
        }
        throw Error('Stop requested. Check Meshcast to confirm the broadcast ended.');
    }
    async function run(action, data) {
        if (busy) return;
        busy = true;
        panel.updateSessionChoice?.();
        error.textContent = '';
        try {
            if (action === 'meshcast-end') return await endBroadcast(data.id);
            if (action === 'start') {
                const approvals = await reviewStarts([data.id]);
                if (!approvals) return;
                data.approval = approvals.get(data.id);
            }
            if (action === 'start-all' || action === 'stop-all') {
                // Snapshot eligible rows before the first status update rebuilds the list.
                const single = action === 'start-all' ? 'start' : 'stop';
                const buttons = panel.querySelectorAll('[data-destinations] [data-action="' + single + '"]:enabled');
                const approvals = single === 'start' ? await reviewStarts(Array.from(buttons, button => button.dataset.id)) : new Map();
                if (!approvals) return;
                const failures = [];
                for (const button of buttons) {
                    const id = button.dataset.id;
                    try {
                        const status = await ipcRenderer.invoke('video-feed:restream', single, key, { id, approval: approvals.get(id) });
                        updateVideoRestreamStatus(status);
                    } catch (err) {
                        const name = videoRestreamStatus.destinations.find(entry => entry.id === id)?.name || 'Destination';
                        const message = actionError(err);
                        if (message !== videoRestreamStatus?.ffmpegError) failures.push(name + ': ' + message);
                    }
                }
                error.textContent = failures.join(' ');
                return;
            }
            const status = await ipcRenderer.invoke('video-feed:restream', action, key, data);
            updateVideoRestreamStatus(status);
            if (action === 'add' || action === 'edit' || (action === 'remove' && editing?.id === data.id)) {
                finishForm();
            } else if (action === 'copy-rtmp-key' || action === 'copy-rtmp-server') {
                Toast.success('RTMP Input', action === 'copy-rtmp-key' ? 'Stream key copied.' : 'Server URL copied.');
            } else if (action === 'copy-whip-token') {
                Toast.success('WHIP', 'Bearer token copied.');
            } else if (action === 'copy-viewer-link') {
                Toast.success('Chunkcast', 'Viewer link copied.');
            } else if (action === 'copy-log') {
                Toast.success('Restream', 'Log copied.');
            }
        } catch (err) {
            const message = actionError(err);
            if (action === 'enable-rtmp') {
                panel.querySelector('[data-rtmp-options]').open = true;
                const problem = panel.querySelector('[data-rtmp-error]');
                problem.textContent = message;
                problem.hidden = false;
                panel.querySelector('[data-rtmp-port]').focus();
            } else if (message !== videoRestreamStatus?.ffmpegError) error.textContent = message;
        } finally {
            busy = false;
            panel.updateSessionChoice?.();
        }
    }
    if (encoder) {
        const select = panel.querySelector('[data-protocol]');
        for (const [key, label] of Object.entries(encoderProtocols)) select.add(new Option(label, key));
        select.value = protocol;
        select.onchange = () => {
            const next = select.value;
            select.value = protocol;
            if (busy || !form.classList.contains('hidden')) {
                error.textContent = 'Finish editing the destination before changing inputs.';
                return;
            }
            const running = videoRestreamStatus?.encoder;
            if (running?.enabled && next !== 'rtmp' && next !== running.protocol) {
                error.textContent = 'Stop the ' + encoderProtocols[running.protocol] + ' input before switching to ' + encoderProtocols[next] + '.';
                return;
            }
            openVideoRestream(null, null, next);
        };
    }
    if (network) {
        const controls = panel.querySelector('[data-network]');
        const host = controls.querySelector('[data-host]');
        const port = controls.querySelector('[data-port]');
        const url = controls.querySelector('[data-pull]');
        const secret = controls.querySelector('[data-passphrase]');
        const silent = controls.querySelector('[data-silent]');
        const address = controls.querySelector('[data-encoder-address]');
        const toggle = controls.querySelector('[data-toggle-encoder]');
        const label = controls.querySelector('[data-network-status]');
        const token = controls.querySelector('[data-action="copy-whip-token"]');
        const copyEndpoint = controls.querySelector('[data-copy-endpoint]');
        if (whip) copyEndpoint.onclick = () => copyRestreamText(address, 'Endpoint copied.', 'WHIP');
        if (url) url.placeholder = protocol === 'rtsp' ? 'rtsp://camera/stream' : 'srt://host:port';
        if (host) {
            for (const ip of await ipcRenderer.invoke('video-feed:restream', 'encoder-addresses', key)) {
                host.add(new Option(ip === '127.0.0.1' ? 'This computer' : ip, ip));
            }
        }
        function updateAddress() {
            if (host) secret.required = host.value !== '127.0.0.1';
            if (!address) return;
            const base = (host?.value || '127.0.0.1') + ':' + port.value;
            address.value = !port.validity.valid ? '' : whip ? 'http://' + base + '/whip' :
                protocol + '://' + base + (protocol === 'srt' ? '?mode=caller' : '');
        }
        if (port) {
            port.value = { whip: 8889, srt: 9000, srtla: 5000, udp: 5004 }[protocol];
            port.oninput = updateAddress;
            address.onclick = () => address.select();
            if (host) host.onchange = updateAddress;
        }
        panel.selectLayer = (id, height) => run('select-layer', { id, height });
        panel.updateEncoder = status => {
            const state = status.encoder;
            const enabled = !!state?.enabled;
            const same = state?.protocol === protocol;
            if (enabled && same && port) port.value = state.port;
            if (enabled && same && host) host.value = state.host;
            if (enabled && same && silent) silent.checked = state.silent;
            for (const field of [host, port, url, secret, silent]) if (field) field.disabled = enabled;
            toggle.disabled = !enabled && !status.hasFFmpeg;
            toggle.textContent = enabled ? 'Stop input' : pull ? 'Connect' : 'Enable input';
            if (whip) {
                copyEndpoint.disabled = token.disabled = !enabled || !same;
                controls.querySelector('[data-whip-obs]').hidden = same && state.message === 'Receiving';
            }
            if (enabled && secret) {
                secret.value = '';
                secret.placeholder = state.encrypted ? 'Passphrase set' : 'No passphrase';
            } else if (secret) secret.placeholder = 'Optional on this computer';
            if (!state?.layers?.length) controls.querySelector('[data-layer-rates]').textContent = '';
            label.textContent = same ? state.message : enabled ? encoderProtocols[state.protocol] + ' enabled' : 'Off';
            if (whip && same && state.message === 'Waiting for OBS') label.textContent = 'Waiting for video';
            label.classList.toggle('restream-live', same && state.message === 'Receiving');
            updateAddress();
        };
        toggle.onclick = () => {
            if (videoRestreamStatus?.encoder?.enabled) return run('disable-encoder');
            for (const field of [port, url, secret]) if (field && !field.reportValidity()) return;
            run('enable-encoder', { protocol, host: host?.value, port: port?.valueAsNumber, url: url?.value.trim(),
                passphrase: secret?.value, silent: !!silent?.checked });
        };
    }
    if (direct) {
        setupRemoteObs(panel);
        const port = panel.querySelector('[data-rtmp-port]');
        port.oninput = () => {
            panel.querySelector('[data-rtmp-error]').hidden = true;
            updateRtmpAddress(panel);
        };
        panel.querySelector('[data-rtmp-outputs]').onchange = event => {
            const box = event.target;
            const { id, revision } = box.dataset;
            const enabled = box.checked;
            box.checked = !enabled;
            if (busy) return;
            if (enabled && !window.confirm('Go live on ' + box.parentElement.textContent +
                ' each time an encoder connects to this RTMP input? This includes reconnects after a manual stop.')) return;
            run('rtmp-auto-start', { id, revision, enabled });
        };
        panel.querySelector('[data-rtmp-startup]').onchange = event => {
            const enabled = event.target.checked;
            event.target.checked = !enabled;
            panel.querySelector('[data-rtmp-error]').hidden = true;
            run('rtmp-startup', { enabled });
        };
        panel.querySelector('[data-rtmp-enable]').onchange = event => {
            const enable = event.target.checked;
            event.target.checked = !enable;
            panel.querySelector('[data-rtmp-error]').hidden = true;
            if (enable && !port.validity.valid) {
                panel.querySelector('[data-rtmp-options]').open = true;
                port.reportValidity();
                return;
            }
            run(enable ? 'enable-rtmp' : 'disable-rtmp', { port: port.valueAsNumber });
        };
    }
    const showChannels = setupCloudChannels(panel);
    panel.addEventListener('click', async event => {
        const button = event.target.closest('[data-action]');
        if (!button) return;
        if (button.dataset.action === 'interruptions') {
            const { id, runId } = button.dataset;
            const entry = videoRestreamStatus.destinations.find(item => item.id === id);
            if (!entry) return;
            try {
                const gaps = await ipcRenderer.invoke('video-feed:restream', 'interruptions', key, { id, runId });
                if (panel.isConnected && gaps.length) showRestreamInterruptions(entry.name, gaps);
            } catch (err) { error.textContent = err.message; }
            return;
        }
        if (button.dataset.action === 'channels') {
            const entry = videoRestreamStatus.destinations.find(row => row.id === button.dataset.id);
            if (entry?.hasChannels) return showChannels(entry);
            return;
        }
        if (button.dataset.action === 'copy-rtmp-server') {
            if (!panel.querySelector('[data-remote-obs]').open) return run('copy-rtmp-server', { port: panel.querySelector('[data-rtmp-port]').valueAsNumber });
            return copyRestreamText(panel.querySelector('[data-rtmp-address]'), 'Server URL copied.');
        }
        if (button.dataset.action === 'view-input') {
            const entry = videoRestreamStatus.destinations.find(item => item.id === button.dataset.id);
            try {
                const inputs = await ipcRenderer.invoke('video-feed:preview', 'list');
                if (!panel.isConnected) return;
                const input = inputs.find(input => input.key === entry?.key);
                if (input) await openActiveRestreamInput(input);
                else await run('status');
            } catch (err) { error.textContent = err.message; }
            return;
        }
        if (button.dataset.action === 'rename') {
            const entry = videoRestreamStatus.destinations.find(item => item.id === button.dataset.id);
            if (!entry || busy) return;
            const name = window.prompt({ title: 'Rename destination', message: 'Name', value: entry.name });
            if (name === null || name === entry.name) return;
            return run('rename', { id: entry.id, name });
        }
        if (button.dataset.action === 'edit' || button.dataset.action === 'suggest-transcode') {
            const entry = videoRestreamStatus.destinations.find(item => item.id === button.dataset.id);
            if (!entry || entry.active || busy) return;
            const suggested = button.suggestion;
            if (suggested && !form.classList.contains('hidden')) return;
            modal.cancelMeshcast();
            editing = entry;
            form.elements.service.value = entry.service;
            selectService();
            form.elements.name.value = entry.name;
            form.elements.mode.value = entry.quality.mode;
            form.elements.resolution.value = entry.quality.height || 720;
            form.elements.fps.value = entry.quality.fps || 30;
            form.elements.bitrate.value = entry.quality.kbps || 3000;
            form.elements.encoder.value = entry.encoder || 'cpu';
            if (suggested) {
                form.elements.mode.value = 'transcode';
                form.elements.resolution.value = suggested.height;
                form.elements.fps.value = suggested.fps;
                form.elements.bitrate.value = Math.min(12000, suggested.kbps);
            }
            showQuality();
            const title = form.querySelector('[data-edit-title]');
            title.textContent = 'Edit ' + entry.name;
            title.hidden = false;
            form.querySelector('[type=submit]').textContent = 'Save changes';
            error.textContent = '';
            showForm(true);
            if (suggested) return form.elements.bitrate.focus();
            (entry.service === 'Chunkcast' || entry.meshcast ? form.elements.name : form.elements.server.parentElement.classList.contains('hidden') ? form.elements.key : form.elements.server).focus();
            return;
        }
        run(button.dataset.action, { id: button.dataset.id });
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const { name, service, server, key, mode, resolution, bitrate, account, stream, token, unlink } = form.elements;
        let channels;
        if (unlink.checked) channels = null;
        else if (account.value || stream.value || token.value) {
            channels = { account: account.value, stream: stream.value, token: token.value };
        } else if (editing?.hasChannels && (server.value || key.value || editing.service !== service.value)) {
            if (!window.confirm('Changing the publishing connection removes its saved channel controls. Continue?')) return;
        }
        const quality = { mode: mode.value };
        if (quality.mode === 'transcode') {
            quality.height = Number(resolution.value);
            quality.fps = Number(form.elements.fps.value);
            quality.kbps = bitrate.valueAsNumber;
        }
        const keepTwitchKey = editing?.service === 'Twitch' && service.value === 'Twitch' && !key.value;
        const useFacebookServer = service.value === 'Facebook' && !server.value.trim() && key.value.trim();
        run(editing ? 'edit' : 'add', { id: editing?.id, name: name.value || meshGrant?.label, service: service.value, channels, connection: meshGrant?.connection,
            server: keepTwitchKey ? '' : useFacebookServer ? destinationServers.Facebook[1] : server.value,
            key: key.value, quality, encoder: form.elements.encoder.value });
    });
    return resumePanel();
}
