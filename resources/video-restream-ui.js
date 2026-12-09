'use strict';

let videoRestreamStatus;
const restreamPlatforms = { youtube: 'YouTube', youtubeshorts: 'YouTube Shorts', twitch: 'Twitch', kick: 'Kick', meshcast: 'Meshcast' };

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
    return { target: video.platform, url: video.watch, title: source.title || source.username || video.id,
        customSession: source.customSession || 'AUTO', userAgent: source.userAgent };
}

function openStreamVideo(item) {
    const source = stateManager.getSource(item.closest('[data-source-id]').dataset.sourceId);
    const video = getRestreamSource(source);
    if (video) openVideoRestream(null, video);
}

async function chooseRestreamInput(group) {
    closeOtherSettingsMenus();
    const modal = showModal(`
        <div class="modal-content modal-md" id="restream-picker">
            <h2>Restream video</h2>
            <div class="modal-body">
                <div data-active-inputs hidden><h3>Active inputs</h3></div>
                <label data-picker-label hidden><span></span><select class="modal-input"></select></label>
                <p class="field-hint" role="status" data-discovery hidden></p>
                <button type="button" class="btn-secondary" data-refresh hidden>Check again</button>
                <form><label>Live video link<input class="modal-input" type="url" required placeholder="YouTube, Twitch or Kick" title="A watch link or chat popout link opens the same video."></label>
                    <button type="submit">Open stream</button></form>
                <p class="field-hint" role="alert" data-link-error hidden></p>
            </div>
            <div class="modal-footer"><button type="button" class="btn-secondary" data-obs>Use video from OBS...</button>
                <button type="button" class="btn-secondary" data-close>Close</button></div>
        </div>`);
    const panel = modal.querySelector('#restream-picker');
    panel.querySelector('[data-close]').onclick = () => closeModal();
    panel.querySelector('[data-obs]').onclick = () => openVideoRestream();
    const label = panel.querySelector('[data-picker-label]');
    const select = label.querySelector('select');
    function options(title, entries) {
        label.hidden = !entries.length;
        label.firstElementChild.textContent = title;
        select.replaceChildren(new Option('Choose...', ''));
        for (const [index, entry] of entries.entries()) select.add(new Option(entry.label, String(index)));
        select.onchange = () => { if (select.value !== '') entries[Number(select.value)].open(); };
    }
    const open = source => openVideoRestream(null, source);
    const sources = stateManager.getSources().map(getRestreamSource).filter(Boolean);
    const form = panel.querySelector('form');
    const input = form.querySelector('input');
    const status = panel.querySelector('[data-discovery]');
    const refresh = panel.querySelector('[data-refresh]');
    let choosingSession = false;
    if (!group) label.before(form);
    form.onsubmit = event => {
        event.preventDefault();
        const url = input.value.trim();
        const source = ['youtube', 'twitch', 'kick'].map(target => getRestreamSource({ target, url })).find(Boolean);
        const error = panel.querySelector('[data-link-error]');
        error.hidden = !!source;
        if (!source) { error.textContent = 'Paste a YouTube, Twitch or Kick watch link. A chat popout link also works.'; return; }
        const matches = new Map();
        for (const saved of sources.filter(saved => saved.url === source.url)) {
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
    };
    if (group) {
        refresh.onclick = () => chooseRestreamInput(group);
        status.hidden = false;
        status.textContent = 'Checking live broadcasts...';
        try {
            let streams;
            if (isYouTubeOwnerGroup(group)) streams = await fetchYouTubeOwnerStreamsForGroup(group);
            else {
                const id = needsPublicYouTubeChannelLookup(group.username, group.isChannel)
                    ? await resolvePublicYouTubeIdentifier(group.username) : group.username;
                streams = id ? await fetchPublicYouTubeGroupStreams(id, group.target === 'youtubeshorts', 0) : [];
            }
            if (!modal.isConnected || choosingSession) return;
            const live = streams.filter(stream => stream.status === 'live' && !stream.actualEndTime)
                .map(stream => getRestreamSource({ ...group, ...stream, target: group.target,
                    customSession: stateManager.getSources({ groupId: group.id }).find(s => s.videoId === stream.videoId)?.customSession || group.customSession,
                    url: 'https://www.youtube.com/watch?v=' + stream.videoId })).filter(Boolean);
            if (live.length === 1 && !input.value.trim()) return open(live[0]);
            options('Live broadcast', live.map(source => ({ label: source.title, open: () => open(source) })));
            status.hidden = !!live.length;
            status.textContent = 'No live broadcasts found.';
        } catch (error) {
            if (!modal.isConnected || choosingSession) return;
            status.textContent = error.message || 'Could not check this channel.';
        }
        refresh.hidden = false;
    } else {
        const groups = stateManager.getGroups().filter(g => isYouTubeTarget(g.target));
        options('Saved source', [...groups.map(g => ({ label: 'YouTube / ' + (g.channelTitle || g.username), open: () => chooseRestreamInput(g) })),
            ...sources.map(s => ({ label: restreamPlatforms[s.target] + ' / ' + s.title + ' (' + restreamSessionLabel(s) + ')', open: () => open(s) }))]);
        input.focus();
        const active = await ipcRenderer.invoke('video-feed:preview', 'list');
        if (!modal.isConnected) return;
        const list = panel.querySelector('[data-active-inputs]');
        for (const source of active) {
            const button = document.createElement('button');
            if (source.sourceId) {
                const saved = stateManager.getSource(source.sourceId);
                const row = document.querySelector('#sources [data-source-id="' + CSS.escape(source.sourceId) + '"]');
                if (!row || saved?.localVideoFeedKey !== source.key) continue;
                button.textContent = restreamPlatforms[saved.target] +
                    ' / ' + (saved.title || saved.username || saved.url) + ' (' + restreamSessionLabel(saved) + ')';
                button.onclick = () => openVideoRestream(row);
            } else {
                button.textContent = source.key === 'rtmp-input' ? 'OBS / RTMP input' :
                    restreamPlatforms[source.target] + ' / ' + source.title + ' (' + restreamSessionLabel(source) + ')';
                button.onclick = () => source.key === 'rtmp-input' ? openVideoRestream() : open(source);
            }
            list.append(button);
        }
        list.hidden = !list.querySelector('button');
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

function renderVideoDestinations(panel, status) {
    const direct = panel.dataset.key === 'rtmp-input';
    if (direct) {
        const { enabled, port, message } = status.rtmp;
        const portField = panel.querySelector('[data-rtmp-port]');
        if (enabled || !portField.value) portField.value = port;
        portField.disabled = enabled;
        panel.querySelector('[data-rtmp-enable]').checked = enabled;
        panel.querySelector('[data-rtmp-address]').value = 'rtmp://127.0.0.1:' + port + '/live';
        panel.querySelector('[data-rtmp-connection]').hidden = !enabled;
        panel.querySelector('[data-rtmp-status]').textContent = enabled ? message : 'Off';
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
        const elsewhere = entry.active && panel.dataset.key !== entry.key;
        const detail = document.createElement('small');
        detail.className = 'field-hint';
        detail.setAttribute('role', 'status');
        detail.textContent = elsewhere ? 'In use by another source' : entry.key === panel.dataset.key ? entry.message : '';
        label.append(detail);
        const progress = document.createElement('small');
        progress.className = 'field-hint restream-numbers';
        progress.dataset.outputProgress = '';
        if (entry.key === panel.dataset.key && entry.transfer?.bytes) progress.textContent = restreamTransfer(entry.transfer);
        label.append(progress);
        row.append(label);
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
        const action = actionButton(entry.active ? 'stop' : 'start', entry.active ? 'Stop' : 'Start');
        action.disabled = elsewhere || entry.message === 'Stopping' ||
            (!entry.active && (!status.hasFFmpeg || panel.dataset.playbackReady === 'false' || (direct && !status.rtmp.enabled)));
        actionButton('rename', 'Rename').className = 'btn-secondary';
        if (!entry.active) actionButton('remove', 'Remove').className = 'btn-secondary';
        list.append(row);
        if (focused && focused.dataset.id === entry.id) {
            (row.querySelector('[data-action="' + focused.dataset.action + '"]') || action).focus();
        }
    }
    panel.querySelector('[data-ffmpeg-help]').hidden = status.hasFFmpeg;
    panel.querySelector('[data-storage-help]').hidden = status.canSave;
    panel.querySelector('[data-action="copy-log"]').disabled = !status.hasLog;
    const active = status.destinations.some(entry => entry.active && entry.key === panel.dataset.key);
    panel.querySelector('[data-retry]').textContent = active ? 'Check playback' : 'Retry playback';
    const showStats = active || (direct && status.rtmp.enabled);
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
    const modal = showModal(`
        <div class="modal-content modal-md" id="video-restream">
            <div class="restream-heading"><h2>${direct ? 'RTMP Input from OBS' : 'Restream video'}</h2>
                <button type="button" class="btn-secondary" data-choose-input>Choose input...</button></div>
            ${direct ? `<div class="modal-body">
                <div class="field-row rtmp-input-controls">
                    <label class="rtmp-input-toggle" title="Accept a stream from an encoder on this computer for this app session."><input type="checkbox" data-rtmp-enable> Enable RTMP input</label>
                    <label>Port <input class="modal-input" type="number" min="1024" max="65535" data-rtmp-port></label>
                    <span role="status" data-rtmp-status class="field-hint">Off</span>
                </div>
                <div data-rtmp-connection hidden>
                    <label>OBS custom server <span class="field-hint">H.264 video and AAC audio</span><input class="modal-input" data-rtmp-address readonly></label>
                    <div class="field-row rtmp-input-copy">
                        <button type="button" data-action="copy-rtmp-server" class="btn-secondary">Copy server URL</button>
                        <button type="button" data-action="copy-rtmp-key" class="btn-secondary">Copy stream key</button>
                    </div>
                </div>
            </div>` : ''}
            <div data-input-info><strong data-source-name></strong>
                <small data-source-session class="field-hint" hidden></small></div>
            <div class="field-row" data-player-actions>
                <button type="button" data-site-signin class="btn-secondary" hidden></button>
                <button type="button" data-open-player class="btn-secondary" title="Open the YouTube player for this source." hidden>Show feed player</button>
            </div>
            <div class="field-row" data-preview-controls hidden><span role="status" data-preview-status>Checking playback...</span>
                <button type="button" class="btn-secondary" data-retry hidden>Retry playback</button></div>
            <div data-flow-stats hidden>
                <div title="Encoded media received from the local feed, averaged over five seconds.">
                    <span class="field-hint" data-input-label>Incoming</span><strong data-input-rate class="restream-numbers">Waiting for media</strong>
                    <small data-input-format class="field-hint" title="Video format reported when FFmpeg opened the feed."></small>
                </div>
                <div title="Media bytes written by FFmpeg across this source's destinations, averaged over five seconds.">
                    <span class="field-hint">Outgoing</span><strong data-output-rate class="restream-numbers">Measuring</strong>
                </div>
            </div>
            <h3 class="restream-destinations-title">Destinations <small class="field-hint" title="Each destination receives the original encoded video and audio.">Automatic passthrough</small></h3>
            <div data-destinations class="modal-body"></div>
            <button type="button" data-add aria-controls="restream-new-destination" aria-expanded="false" class="btn-secondary">Add destination...</button>
            <form class="modal-body hidden" id="restream-new-destination" autocomplete="off">
                <label>Destination<select name="service" class="modal-input"><option>Twitch</option><option>Kick</option><option value="">Custom RTMP</option></select></label>
                <label>Name<input name="name" class="modal-input" maxlength="80"></label>
                <label><span data-server-label>Server URL</span><input name="server" type="password" class="modal-input" placeholder="rtmps://..." autocomplete="off" required></label>
                <label><span data-key-label>Stream key</span><input name="key" type="password" class="modal-input" autocomplete="off"></label>
                <span data-storage-help class="field-hint" hidden>Secure storage is unavailable. Destinations last until you quit SSApp.</span>
                <button type="submit">Save destination</button>
                <button type="button" data-cancel-add class="btn-secondary" hidden>Cancel</button>
            </form>
            <p data-ffmpeg-help class="field-hint" hidden>Choose an installed FFmpeg executable to restream. <a href="https://ffmpeg.org/download.html" target="_blank" rel="noopener noreferrer">Get FFmpeg</a></p>
            <p data-error role="alert" class="settings-menu-note error"></p>
            <div class="modal-footer">
                <button type="button" data-action="copy-log" class="btn-secondary" disabled>Copy log</button>
                <button type="button" data-action="choose-ffmpeg" class="btn-secondary">Choose FFmpeg...</button>
                <button type="button" data-action="close">Close</button>
            </div>
        </div>`);
    const panel = modal.querySelector('#video-restream');
    panel.querySelector('[data-choose-input]').onclick = () => chooseRestreamInput();
    if (video) {
        const token = crypto.randomUUID();
        try {
            key = await ipcRenderer.invoke('video-feed:select', video, token);
        } catch (error) {
            if (modal.isConnected) { closeModal(); Toast.error('Restream video', error.message); }
            return;
        }
        const preview = action => ipcRenderer.invoke('video-feed:preview', action, key, token);
        let timer;
        modal.releaseRestreamPreview = () => { clearTimeout(timer); preview('release').catch(() => {}); };
        if (!modal.isConnected) { modal.releaseRestreamPreview(); return; }
        const status = panel.querySelector('[data-preview-status]');
        const retry = panel.querySelector('[data-retry]');
        panel.querySelector('[data-preview-controls]').hidden = false;
        let checkId = 0;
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
            retry.hidden = true;
            try {
                const message = await preview(action);
                if (!modal.isConnected || id !== checkId) return;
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
                } else if (message === 'Waiting for video') {
                    status.textContent = 'Playback needs attention. Open the player or sign in.';
                }
                retry.hidden = waitingForAd || message === 'Ready to restream' || (message === 'Waiting for video' && Date.now() - started < 8000);
            } catch (error) {
                if (!modal.isConnected || id !== checkId) return;
                status.textContent = 'Playback unavailable. Check that the stream is live or sign in.';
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
                    if (modal.isConnected) check('retry');
                });
            } catch (error) {
                status.textContent = error.message;
                signin.disabled = false;
            }
        };
        panel.querySelector('[data-open-player]').onclick = () => preview('player').catch(error => { status.textContent = error.message; });
        panel.dataset.playbackReady = 'false';
        check();
    }
    panel.dataset.key = key;
    const inputName = direct ? 'OBS / encoder' : restreamPlatforms[video?.target || source?.target];
    if (inputName) panel.querySelector('[data-input-label]').textContent = 'Incoming from ' + inputName;
    panel.querySelector('[data-source-name]').textContent = video ? restreamPlatforms[video.target] + ' / ' + video.title : source?.username || source?.url || '';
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
    function selectService() {
        const { service, name, server, key } = form.elements;
        const twitch = service.value === 'Twitch';
        name.placeholder = service.value ? 'Channel name (optional)' : 'Destination name';
        form.querySelector('[data-server-label]').textContent = service.value === 'Kick' ? 'Kick server URL' : 'Server URL';
        form.querySelector('[data-key-label]').textContent = service.value ? service.value + ' stream key' : 'Stream key';
        server.parentElement.classList.toggle('hidden', twitch);
        server.value = twitch ? 'rtmps://ingest.global-contribute.live-video.net/app' : '';
        key.value = '';
        key.required = twitch;
        key.placeholder = twitch ? '' : 'Optional for a complete publishing URL';
    }
    form.elements.service.onchange = selectService;
    selectService();
    const error = panel.querySelector('[data-error]');
    const add = panel.querySelector('[data-add]');
    function showForm(show) {
        form.classList.toggle('hidden', !show);
        add.setAttribute('aria-expanded', String(show));
        add.hidden = show;
        form.querySelector('[data-cancel-add]').hidden = !videoRestreamStatus?.destinations.length;
    }
    form.querySelector('[data-cancel-add]').onclick = () => { showForm(false); add.focus(); };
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
            if (action === 'add') {
                form.reset();
                selectService();
                showForm(false);
                add.focus();
            } else if (action === 'status') {
                showForm(!status.destinations.length);
            } else if (action === 'copy-rtmp-key' || action === 'copy-rtmp-server') {
                Toast.success('RTMP Input', action === 'copy-rtmp-key' ? 'Stream key copied.' : 'Server URL copied.');
            } else if (action === 'copy-log') {
                Toast.success('Restream', 'Log copied.');
            }
        } catch (err) {
            error.textContent = String(err.message || err).replace(/^Error invoking remote method '[^']+': Error: /, '');
        } finally {
            busy = false;
        }
    }
    if (direct) {
        panel.querySelector('[data-rtmp-enable]').onchange = event => {
            const enable = event.target.checked;
            event.target.checked = !enable;
            run(enable ? 'enable-rtmp' : 'disable-rtmp', { port: panel.querySelector('[data-rtmp-port]').valueAsNumber });
        };
    }
    panel.addEventListener('click', event => {
        const button = event.target.closest('[data-action]');
        if (!button) return;
        if (button.dataset.action === 'close') return closeModal();
        if (button.dataset.action === 'rename') {
            const entry = videoRestreamStatus.destinations.find(item => item.id === button.dataset.id);
            if (!entry || busy) return;
            const name = window.prompt({ title: 'Rename destination', message: 'Name', value: entry.name });
            if (name === null || name === entry.name) return;
            return run('rename', { id: entry.id, name });
        }
        run(button.dataset.action, { id: button.dataset.id });
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const { name, service, server, key } = form.elements;
        run('add', { name: name.value, service: service.value, server: server.value, key: key.value });
    });
    await run('status');
}
