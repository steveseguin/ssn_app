'use strict';

let videoRestreamStatus;
let restoreMultistreamInput = () => openVideoRestream();
const restreamPlatforms = { youtube: 'YouTube', youtubeshorts: 'YouTube Shorts', twitch: 'Twitch', kick: 'Kick', meshcast: 'Meshcast' };
const restreamIconUrls = new Map();

function createRestreamIcon(target) {
    const platform = (target || '').toLowerCase();
    const icon = document.createElement('span');
    icon.className = 'restream-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = platform === 'rtmp-input' ? '🖥️' : platform ? '🌐' : '🔗';
    if (!Object.hasOwn(restreamPlatforms, platform) && platform !== 'tiktok') return icon;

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
        customSession: source.customSession || 'AUTO', userAgent: source.userAgent };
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
    if (!input.sourceId) return openVideoRestream(null, input);
    const row = document.querySelector('#sources [data-source-id="' + CSS.escape(input.sourceId) + '"]');
    const source = stateManager.getSource(input.sourceId);
    if (row && hasLocalVideoFeed(source) && source.localVideoFeedKey === input.key) return openVideoRestream(row);
    Toast.error('Multistream', 'This source is no longer available.');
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
        host.firstElementChild?.releaseRestreamPreview?.();
        host.replaceChildren();
    }
}

function showRestreamPanel(content, mode) {
    const page = document.getElementById('multistream-page');
    const host = document.getElementById('multistream-view');
    const view = document.createElement('div');
    view.innerHTML = content;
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
        for (const saved of candidates) {
            const session = saved.customSession === 'default-' + saved.target ? 'AUTO' : saved.customSession;
            matches.set(session, saved);
        }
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
        const source = ['youtube', 'twitch', 'kick'].map(target => getRestreamSource({ target, url })).find(Boolean);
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
                    customSession: group.customSession, userAgent: group.userAgent, url: 'https://www.youtube.com/watch?v=' + stream.videoId });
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
        entries.push(...sources.map(s => ({ section: 'Saved sources', label: restreamPlatforms[s.target] + ' / ' + s.title +
            ' (' + restreamSessionLabel(s) + ')', open: () => open(s) })));
        for (const s of savedSources.filter(hasLocalVideoFeed)) {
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
                    button.textContent = source.key === 'rtmp-input' ? 'OBS / RTMP input' :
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

function updateVideoRestreamBadge(row, source) {
    const badge = row.querySelector('[data-restream-active]');
    if (!badge) return;
    const running = videoRestreamStatus?.destinations.filter(item => item.active);
    const video = running?.length && getRestreamSource(source);
    const sessionName = name => name === 'default-' + video.target ? 'AUTO' : name;
    const active = running?.filter(item => item.key === source?.localVideoFeedKey ||
        (video && item.watch === video.url && sessionName(item.customSession) === sessionName(video.customSession)));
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

function restreamTransfer({ bytes, seconds }) {
    const minutes = Math.floor(seconds / 60);
    const time = minutes + ':' + String(seconds % 60).padStart(2, '0');
    return time + ' · ' + (bytes / 1000000).toLocaleString(undefined, { maximumFractionDigits: 1 }) + ' MB';
}

function showVideoRestreamStats(panel, stats) {
    const rate = kbps => kbps == null ? 'Measuring' : kbps.toLocaleString() + ' kb/s';
    const input = stats.input;
    const format = input?.format;
    panel.querySelector('[data-input-rate]').textContent = input?.bytes ? rate(input.kbps) : 'Waiting for media';
    const formatParts = [];
    if (format) {
        formatParts.push(format.width + '×' + format.height);
        if (format.fps) formatParts.push(format.fps + ' fps');
    }
    if (input?.bytes) formatParts.push('H.264 / AAC');
    panel.querySelector('[data-input-format]').textContent = formatParts.join(' · ');
    const measured = stats.outputs.filter(output => output.kbps != null);
    panel.querySelector('[data-output-rate]').textContent = measured.length ?
        rate(measured.reduce((sum, output) => sum + output.kbps, 0)) : stats.outputs.length ? 'Measuring' :
        input?.bytes ? 'No active destinations' : 'Idle';
    const outputById = new Map(stats.outputs.map(output => [output.id, output]));
    for (const row of panel.querySelectorAll('[data-destination-id]')) {
        const output = outputById.get(row.dataset.destinationId);
        if (!output) continue;
        const progress = row.querySelector('[data-output-progress]');
        const text = [];
        if (output.bytes) {
            if (output.kbps != null) text.push(rate(output.kbps));
            text.push(restreamTransfer(output));
        }
        progress.textContent = text.join(' · ');
    }
}

function updateRtmpAddress(panel) {
    const port = panel.querySelector('[data-rtmp-port]');
    const valid = port.validity.valid;
    panel.querySelector('[data-rtmp-address]').value = valid ? 'rtmp://127.0.0.1:' + port.valueAsNumber + '/live' : '';
    panel.querySelector('[data-action="copy-rtmp-server"]').disabled = !valid;
}

function renderVideoDestinations(panel, status) {
    const direct = panel.dataset.key === 'rtmp-input';
    if (direct) {
        const { enabled, port, message } = status.rtmp;
        const portField = panel.querySelector('[data-rtmp-port]');
        if (enabled || !portField.dataset.savedPort || portField.value === portField.dataset.savedPort) {
            portField.value = port;
        }
        portField.dataset.savedPort = port;
        portField.disabled = enabled;
        panel.querySelector('[data-rtmp-enable]').checked = enabled;
        updateRtmpAddress(panel);
        panel.querySelector('[data-action="copy-rtmp-key"]').disabled = !enabled;
        const receiving = enabled && message === 'Receiving';
        const state = panel.querySelector('[data-rtmp-status]');
        state.textContent = receiving ? 'Receiving video' : enabled ? message : 'Off';
        state.classList.toggle('restream-live', receiving);
        panel.querySelector('[data-obs-instructions]').hidden = receiving;
    }
    const list = panel.querySelector('[data-destinations]');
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
        const showService = !label.textContent.toLowerCase().includes(service.toLowerCase());
        row.setAttribute('role', 'group');
        row.setAttribute('aria-label', showService ? entry.name + ' (' + service + ')' : entry.name);
        if (showService) {
            const platform = document.createElement('small');
            platform.className = 'field-hint';
            platform.textContent = service;
            label.append(platform);
        }
        const elsewhere = entry.active && panel.dataset.key !== entry.key;
        const detail = document.createElement('small');
        detail.className = 'field-hint';
        detail.setAttribute('role', 'status');
        detail.textContent = elsewhere ? 'In use by another source' : entry.key === panel.dataset.key ? entry.message : '';
        if (entry.active && !elsewhere && entry.message === 'Streaming') detail.classList.add('restream-live');
        label.append(detail);
        const progress = document.createElement('small');
        progress.className = 'field-hint restream-numbers';
        progress.dataset.outputProgress = '';
        if (entry.key === panel.dataset.key && entry.transfer?.bytes) progress.textContent = restreamTransfer(entry.transfer);
        label.append(progress);
        const identity = document.createElement('div');
        identity.className = 'restream-identity';
        identity.append(createRestreamIcon(entry.service), label);
        row.append(identity);
        function actionButton(action, text) {
            const button = document.createElement('button');
            button.type = 'button';
            button.dataset.action = action;
            button.dataset.id = entry.id;
            button.textContent = text;
            button.setAttribute('aria-label', text + ' ' + entry.name);
            row.append(button);
            return button;
        }
        const retry = entry.failed && entry.key === panel.dataset.key;
        const action = elsewhere ? actionButton('view-input', 'View input') :
            actionButton(entry.active ? 'stop' : 'start', entry.active ? 'Stop' : retry ? 'Retry' : 'Start');
        action.disabled = (!elsewhere && entry.message === 'Stopping') ||
            (!entry.active && (!status.hasFFmpeg || panel.dataset.playbackReady === 'false' || (direct && !status.rtmp.enabled)));
        if (!entry.active && direct && !status.rtmp.enabled) action.title = 'Enable RTMP input to start this destination.';
        if (entry.active) actionButton('rename', 'Rename').className = 'btn-secondary';
        else {
            actionButton('edit', 'Edit').className = 'btn-secondary';
            actionButton('remove', 'Remove').className = 'btn-secondary';
        }
        list.append(row);
        if (focused && focused.dataset.id === entry.id) {
            (row.querySelector('[data-action="' + focused.dataset.action + '"]') || action).focus();
        }
    }
    panel.querySelector('[data-ffmpeg-help]').hidden = status.hasFFmpeg;
    if (!status.hasFFmpeg) panel.querySelector('[data-relay-tools]').open = true;
    panel.querySelector('[data-storage-help]').hidden = status.canSave;
    panel.querySelector('[data-action="copy-log"]').disabled = !status.hasLog;
    const active = status.destinations.some(entry => entry.active && entry.key === panel.dataset.key);
    const streaming = status.destinations.filter(entry => entry.active && entry.key === panel.dataset.key && entry.message === 'Streaming').length;
    panel.querySelector('[data-live-count]').textContent = streaming ? streaming + ' streaming' : '';
    panel.querySelector('[data-no-destinations]').hidden = !!status.destinations.length || !panel.querySelector('form').classList.contains('hidden');
    panel.querySelector('[data-retry]').textContent = active ? 'Check playback' : 'Retry playback';
    const showStats = active || (direct && status.rtmp.enabled && status.rtmp.message === 'Receiving');
    panel.querySelector('[data-flow-stats]').hidden = !showStats;
    if (showStats) panel.refreshStats?.();
}

async function openVideoRestream(item, video) {
    const row = item?.closest('[data-source-id]');
    const direct = !item && !video;
    const source = row && stateManager.getSource(row.dataset.sourceId);
    let key = direct ? 'rtmp-input' : source?.localVideoFeedKey;
    if (!video && !key) return;
    closeOtherSettingsMenus();
    const modal = showRestreamPanel(`
        <div class="modal-content modal-md" id="video-restream">
          <div class="restream-layout">
           <section class="restream-input" aria-labelledby="restream-input-heading">
            <div class="restream-heading"><h2 id="restream-input-heading">${direct ? 'RTMP input' : video ? 'Live broadcast' : 'Local video feed'}</h2>
                ${direct ? '' : '<button type="button" class="btn-secondary" data-choose-input>Change live source</button>'}</div>
            ${direct ? `<div class="modal-body">
                <div class="field-row rtmp-input-controls">
                    <label class="rtmp-input-toggle" title="Accept video from an encoder on this computer until you turn this off or quit SSApp."><input type="checkbox" data-rtmp-enable> Enable RTMP input</label>
                    <span role="status" data-rtmp-status class="field-hint">Off</span>
                </div>
                <div data-rtmp-connection>
                    <p class="restream-instructions" data-obs-instructions>In OBS on this computer, choose <strong>Settings &gt; Stream &gt; Custom...</strong>. Paste the server and key, then click <strong>Start Streaming</strong>.</p>
                    <label>SSApp server URL<input class="modal-input" data-rtmp-address readonly spellcheck="false"></label>
                    <div class="field-row rtmp-input-copy">
                        <button type="button" data-action="copy-rtmp-server" class="btn-secondary" disabled>Copy server URL</button>
                        <button type="button" data-action="copy-rtmp-key" class="btn-secondary" disabled>Copy stream key</button>
                    </div>
                </div>
                <details data-rtmp-options><summary>RTMP input settings</summary>
                    <label>Local port <input class="modal-input" type="number" min="1024" max="65535" required data-rtmp-port></label>
                    <span class="field-hint">H.264 video and AAC audio</span>
                    <p data-rtmp-error role="alert" class="settings-menu-note error" hidden></p>
                </details>
            </div>` : ''}
            <div data-input-info><div class="restream-identity"><strong data-source-name></strong></div>
                <small data-source-session class="field-hint" hidden></small>
                <button type="button" data-show-source class="btn-secondary" hidden>Show in Sources and Settings</button></div>
            <div class="field-row" data-player-actions>
                <button type="button" data-site-signin class="btn-secondary" hidden></button>
                <button type="button" data-open-player class="btn-secondary" hidden>Show YouTube player</button>
            </div>
            <div class="field-row" data-preview-controls hidden><span role="status" data-preview-status>Checking playback...</span>
                <button type="button" class="btn-secondary" data-retry hidden>Retry playback</button></div>
           </section>
           <section class="restream-outputs" aria-labelledby="restream-outputs-heading">
            <div class="restream-heading"><h2 id="restream-outputs-heading">Send to destinations</h2>
                <small data-live-count role="status" class="restream-live"></small></div>
            <div data-destinations class="modal-body"></div>
            <p data-no-destinations class="restream-instructions" hidden>Add a channel, then choose Start when you're ready to send it video.</p>
            <button type="button" data-add aria-controls="restream-new-destination" aria-expanded="false" class="btn-secondary">Add destination...</button>
            <form class="modal-body hidden" id="restream-new-destination" autocomplete="off">
                <strong data-edit-title hidden></strong>
                <div class="field-row restream-service-row">
                    <label><span id="restream-service-label">Destination</span>
                        <span class="restream-service-choice"><span data-service-icon></span>
                            <select name="service" class="modal-input" aria-labelledby="restream-service-label"><option>Twitch</option><option>YouTube</option><option>Kick</option><option value="TikTok">TikTok LIVE</option><option value="">Custom RTMP</option></select>
                        </span>
                    </label>
                    <button type="button" data-dashboard class="btn-secondary" title="Open the broadcaster dashboard in your browser."></button>
                </div>
                <small data-tiktok-help class="field-hint" hidden>Use the server and key from TikTok or your local TikTok relay. <a href="https://seller-sg.tiktok.com/university/essay?knowledge_id=7996132844783361" target="_blank" rel="noopener noreferrer">TikTok encoder setup</a></small>
                <label><span data-server-label>Server URL</span><input name="server" type="password" class="modal-input" placeholder="rtmps://..." autocomplete="off" required></label>
                <label><span data-key-label>Stream key</span><input name="key" type="password" class="modal-input" autocomplete="off"></label>
                <label>Name (optional)<input name="name" class="modal-input" maxlength="80"></label>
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
                <div title="Original encoded video and audio, forwarded without re-encoding.">
                    <span class="field-hint">Outgoing</span><strong data-output-rate class="restream-numbers">Measuring</strong>
                </div>
            </div>
            <p data-ffmpeg-help class="field-hint" hidden>Choose an installed FFmpeg executable to restream. <a href="https://ffmpeg.org/download.html" target="_blank" rel="noopener noreferrer">Get FFmpeg</a></p>
            <p data-error role="alert" class="settings-menu-note error"></p>
            <div class="modal-footer">
                <small class="field-hint restream-passthrough" title="Each destination receives the original encoded video and audio.">Automatic passthrough</small>
                <details data-relay-tools><summary>Stream tools</summary><div class="field-row">
                    <button type="button" data-action="copy-log" class="btn-secondary" disabled>Copy log</button>
                    <button type="button" data-action="choose-ffmpeg" class="btn-secondary">Choose FFmpeg...</button>
                </div></details>
            </div>
        </div>`, direct ? 'rtmp' : 'website');
    const panel = modal.querySelector('#video-restream');
    const savedId = source?.id || video?.savedSourceId;
    const showSource = panel.querySelector('[data-show-source]');
    showSource.onclick = () => {
        document.querySelector('#main-navigation [data-page="streams"]').click();
        focusSourceRow(savedId);
    };
    const heading = panel.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    if (!direct) panel.querySelector('[data-choose-input]').onclick = () => chooseRestreamInput();
    let previewVisit = 0;
    async function connectPreview() {
        const visit = ++previewVisit;
        const token = crypto.randomUUID();
        let selected;
        try {
            selected = await ipcRenderer.invoke('video-feed:select', video, token);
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
            }
            try {
                const message = await preview(action);
                if (!modal.isConnected || id !== checkId) return;
                connectionFailures = 0;
                status.removeAttribute('title');
                const label = message || 'Playback unavailable';
                if (status.textContent !== label) status.textContent = label;
                panel.dataset.playbackReady = String(message === 'Ready to restream');
                const waitingForAd = message === 'Waiting for the YouTube ad to finish';
                if (message === 'Ready to restream' && video.target === 'youtube') {
                    timer = setTimeout(() => check(), 5000);
                } else if (waitingForAd) {
                    timer = setTimeout(() => check(), 3000);
                } else if (message === 'Waiting for video' && Date.now() - started < 120000) {
                    timer = setTimeout(() => check('check', started), 1500);
                } else {
                    if (message === 'Waiting for video') status.textContent = 'Playback needs attention. Open the player or sign in.';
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
        const signin = panel.querySelector('[data-site-signin]');
        const platformName = restreamPlatforms[video.target];
        signin.hidden = false;
        signin.textContent = 'Sign in to ' + platformName + '...';
        signin.onclick = async () => {
            signin.disabled = true;
            try {
                const platform = config[video.target] || {};
                const conf = { ...config.global, ...config.global?.signin, ...platform, ...platform.signin };
                if (video.userAgent && video.userAgent !== 'AUTO') conf.userAgent = video.userAgent;
                const id = await ipcRenderer.invoke('signIn', { url: platform.signin?.url || new URL(video.url).origin,
                    platform: video.target, customSession: video.customSession, config: conf, configs: config,
                    userInitiated: true, visible: true, muted: true, source: false });
                if (!id) throw Error('Could not open the sign-in window.');
                ipcRenderer.once('window-closed-' + id, () => {
                    signin.disabled = false;
                    if (modal.isConnected && visit === previewVisit) check('retry');
                });
            } catch (error) {
                status.textContent = error.message;
                signin.disabled = false;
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
        if (!modal.isConnected) document.getElementById('multistream-view').replaceChildren(modal);
        showSource.hidden = !savedId || !document.getElementById('source-' + savedId);
        if (video) {
            delete panel.dataset.key;
            panel.dataset.playbackReady = 'false';
            panel.querySelector('[data-preview-status]').textContent = 'Checking playback...';
            if (videoRestreamStatus) renderVideoDestinations(panel, videoRestreamStatus);
            if (!await connectPreview()) return;
        }
        const visit = previewVisit;
        panel.dataset.key = key;
        const status = await ipcRenderer.invoke('video-feed:restream', 'status', key);
        if (modal.isConnected && visit === previewVisit) updateVideoRestreamStatus(status);
    }
    restoreMultistreamInput = resumePanel;
    const inputName = direct ? 'OBS / encoder' : restreamPlatforms[video?.target || source?.target];
    if (inputName) panel.querySelector('[data-input-label]').textContent = 'Incoming from ' + inputName;
    const sourceName = panel.querySelector('[data-source-name]');
    if (!direct) {
        sourceName.textContent = [inputName, video?.title || source?.title || source?.username || source?.url].filter(Boolean).join(' / ');
        sourceName.before(createRestreamIcon(video?.target || source.target));
    }
    if (video) {
        panel.querySelector('[data-source-name]').title = video.url;
        const sessionLabel = panel.querySelector('[data-source-session]');
        sessionLabel.textContent = 'Browser session: ' + restreamSessionLabel(video);
        sessionLabel.hidden = false;
    }
    panel.querySelector('[data-input-info]').hidden = direct;
    panel.querySelector('[data-player-actions]').hidden = direct;
    const playerButton = panel.querySelector('[data-open-player]');
    playerButton.hidden = direct || (video ? video.target !== 'youtube' : getSocialVideoSource(source)?.platform !== 'youtube');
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
    let editing = null;
    const dashboard = form.querySelector('[data-dashboard]');
    dashboard.onclick = () => ipcRenderer.invoke('video-feed:destination-dashboard', form.elements.service.value)
        .catch(err => { error.textContent = err.message; });
    function selectService() {
        const { service, name, server, key } = form.elements;
        form.querySelector('[data-service-icon]').replaceChildren(createRestreamIcon(service.value));
        const twitch = service.value === 'Twitch';
        dashboard.hidden = !['Twitch', 'YouTube', 'Kick'].includes(service.value);
        dashboard.textContent = service.value === 'YouTube' ? 'Open YouTube Studio' : 'Open ' + service.value + ' dashboard';
        form.querySelector('[data-tiktok-help]').hidden = service.value !== 'TikTok';
        name.placeholder = service.value || 'Destination name';
        form.querySelector('[data-server-label]').textContent = service.value === 'YouTube' ? 'Stream URL from YouTube Studio' :
            service.value === 'Kick' ? 'Kick server URL' : 'Server URL';
        form.querySelector('[data-key-label]').textContent = service.value ? service.value + ' stream key' : 'Stream key';
        server.parentElement.classList.toggle('hidden', twitch);
        server.value = twitch ? 'rtmps://ingest.global-contribute.live-video.net/app' : '';
        key.value = '';
        const keepConnection = editing && editing.service === service.value;
        key.required = twitch && !keepConnection;
        server.required = !keepConnection;
        key.oninput = () => { server.required = !keepConnection || (!twitch && !!key.value.trim()); };
        server.placeholder = keepConnection ? 'Leave blank to keep the saved connection' : 'rtmps://...';
        key.placeholder = twitch ? '' : 'Optional for a complete publishing URL';
        if (keepConnection && twitch) key.placeholder = 'Leave blank to keep the saved key';
    }
    form.elements.service.onchange = selectService;
    selectService();
    const error = panel.querySelector('[data-error]');
    const add = panel.querySelector('[data-add]');
    function showForm(show) {
        form.classList.toggle('hidden', !show);
        add.setAttribute('aria-expanded', String(show));
        add.hidden = show;
        panel.querySelector('[data-no-destinations]').hidden = show || !!videoRestreamStatus?.destinations.length;
    }
    function finishForm() {
        const id = editing?.id;
        editing = null;
        error.textContent = '';
        form.reset();
        selectService();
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
    let busy = false;
    async function run(action, data) {
        if (busy) return;
        busy = true;
        error.textContent = '';
        try {
            const status = await ipcRenderer.invoke('video-feed:restream', action, key, data);
            updateVideoRestreamStatus(status);
            if (action === 'add' || action === 'edit' || (action === 'remove' && editing?.id === data.id)) {
                finishForm();
            } else if (action === 'copy-rtmp-key' || action === 'copy-rtmp-server') {
                Toast.success('RTMP Input', action === 'copy-rtmp-key' ? 'Stream key copied.' : 'Server URL copied.');
            } else if (action === 'copy-log') {
                Toast.success('Restream', 'Log copied.');
            }
        } catch (err) {
            const message = String(err.message || err).replace(/^Error invoking remote method '[^']+': Error: /, '');
            if (action === 'enable-rtmp') {
                panel.querySelector('[data-rtmp-options]').open = true;
                const problem = panel.querySelector('[data-rtmp-error]');
                problem.textContent = message;
                problem.hidden = false;
                panel.querySelector('[data-rtmp-port]').focus();
            } else error.textContent = message;
        } finally {
            busy = false;
        }
    }
    if (direct) {
        const port = panel.querySelector('[data-rtmp-port]');
        port.oninput = () => {
            panel.querySelector('[data-rtmp-error]').hidden = true;
            updateRtmpAddress(panel);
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
    panel.addEventListener('click', async event => {
        const button = event.target.closest('[data-action]');
        if (!button) return;
        if (button.dataset.action === 'copy-rtmp-server') return run('copy-rtmp-server', { port: panel.querySelector('[data-rtmp-port]').valueAsNumber });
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
        if (button.dataset.action === 'edit') {
            const entry = videoRestreamStatus.destinations.find(item => item.id === button.dataset.id);
            if (!entry || entry.active || busy) return;
            editing = entry;
            form.elements.service.value = entry.service;
            selectService();
            form.elements.name.value = entry.name;
            const title = form.querySelector('[data-edit-title]');
            title.textContent = 'Edit ' + entry.name;
            title.hidden = false;
            form.querySelector('[type=submit]').textContent = 'Save changes';
            error.textContent = '';
            showForm(true);
            (entry.service === 'Twitch' ? form.elements.key : form.elements.server).focus();
            return;
        }
        run(button.dataset.action, { id: button.dataset.id });
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const { name, service, server, key } = form.elements;
        const keepTwitchKey = editing?.service === 'Twitch' && service.value === 'Twitch' && !key.value;
        run(editing ? 'edit' : 'add', { id: editing?.id, name: name.value, service: service.value,
            server: keepTwitchKey ? '' : server.value, key: key.value });
    });
    await resumePanel();
}
