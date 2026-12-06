'use strict';

let videoRestreamStatus;

function updateVideoRestreamBadge(row, key) {
    const badge = row.querySelector('[data-restream-active]');
    if (!badge) return;
    const active = key && videoRestreamStatus?.destinations.filter(item => item.active && item.key === key);
    badge.classList.toggle('hidden', !active?.length);
    if (active?.length) {
        if (active.some(item => item.message === 'Streaming')) badge.textContent = 'Restreaming';
        else if (active.some(item => item.message === 'Waiting for source')) badge.textContent = 'Waiting for source';
        else if (active.some(item => item.message === 'No upload progress')) badge.textContent = 'No upload progress';
        else if (active.some(item => item.message === 'Waiting for video')) badge.textContent = 'Waiting for video';
        else badge.textContent = active.every(item => item.message === 'Stopping') ? 'Stopping relay' : 'Connecting relay';
    }
}

function updateVideoRestreamStatus(status) {
    const panel = document.getElementById('video-restream');
    for (const entry of status.destinations) {
        if (entry.failed && panel?.dataset.key !== entry.key &&
            videoRestreamStatus?.destinations.some(previous => previous.id === entry.id && previous.active)) {
            Toast.error(entry.name, entry.message);
        }
    }
    videoRestreamStatus = status;
    document.querySelectorAll('#sources [data-source-id] [data-restream-active]').forEach(badge => {
        const row = badge.closest('[data-source-id]');
        updateVideoRestreamBadge(row, stateManager.getSource(row.dataset.sourceId)?.localVideoFeedKey);
    });
    if (panel) renderVideoDestinations(panel, status);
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
        rate(measured.reduce((sum, output) => sum + output.kbps, 0)) : stats.outputs.length ? 'Measuring' : 'Idle';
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
            (!entry.active && (!status.hasFFmpeg || (direct && !status.rtmp.enabled)));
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
    const showStats = active || (direct && status.rtmp.enabled);
    panel.querySelector('[data-flow-stats]').hidden = !showStats;
    if (showStats) panel.refreshStats?.();
}

async function openVideoRestream(item) {
    const row = item?.closest('[data-source-id]');
    const direct = !item;
    const source = row && stateManager.getSource(row.dataset.sourceId);
    const key = direct ? 'rtmp-input' : source?.localVideoFeedKey;
    if (!key) return;
    closeOtherSettingsMenus();
    const modal = showModal(`
        <div class="modal-content modal-md" id="video-restream">
            <h2>${direct ? 'RTMP Input' : 'Restream'}</h2>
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
            <div class="field-row">
                <p data-source-name class="field-hint"></p>
                <button type="button" data-open-player class="btn-secondary" title="Open the YouTube player for this source." hidden>Show feed player</button>
            </div>
            <div data-flow-stats hidden>
                <div title="Encoded media received from the local feed, averaged over five seconds.">
                    <span class="field-hint">Incoming</span><strong data-input-rate class="restream-numbers">Waiting for media</strong>
                    <small data-input-format class="field-hint" title="Video format reported when FFmpeg opened the feed."></small>
                </div>
                <div title="Media bytes written by FFmpeg across this source's destinations, averaged over five seconds.">
                    <span class="field-hint">Outgoing</span><strong data-output-rate class="restream-numbers">Measuring</strong>
                </div>
            </div>
            <div data-destinations class="modal-body"></div>
            <button type="button" data-add aria-controls="restream-new-destination" aria-expanded="false" class="btn-secondary">Add destination...</button>
            <form class="modal-body hidden" id="restream-new-destination" autocomplete="off">
                <label>Destination<select name="service" class="modal-input"><option>Twitch</option><option>Kick</option><option value="">Custom RTMP</option></select></label>
                <label>Name<input name="name" class="modal-input" maxlength="80"></label>
                <label>Server URL<input name="server" type="password" class="modal-input" placeholder="rtmps://..." autocomplete="off" required></label>
                <label>Stream key<input name="key" type="password" class="modal-input" autocomplete="off"></label>
                <span data-storage-help class="field-hint" hidden>Secure storage is unavailable. Destinations last until you quit SSApp.</span>
                <button type="submit">Add destination</button>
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
    panel.dataset.key = key;
    panel.querySelector('[data-source-name]').textContent = source?.username || source?.url || '';
    panel.querySelector('[data-source-name]').parentElement.hidden = direct;
    const playerButton = panel.querySelector('[data-open-player]');
    playerButton.hidden = direct || getSocialVideoSource(source)?.platform !== 'youtube';
    playerButton.onclick = () => copyLocalVideoFeed(row, true);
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
    }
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
