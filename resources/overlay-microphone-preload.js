'use strict';

const { ipcRenderer } = require('electron');

window.addEventListener('DOMContentLoaded', () => {
    const device = document.getElementById('device');
    const status = document.getElementById('status');
    const button = document.getElementById('start');
    const meter = document.getElementById('level');
    const devices = navigator.mediaDevices;
    const key = 'ssn-overlay-microphone';
    let current;

    async function refresh() {
        const selected = device.value || localStorage.getItem(key);
        const list = await devices.enumerateDevices();
        device.options.length = 1;
        for (const item of list) {
            if (item.kind === 'audioinput' && item.deviceId && item.deviceId !== 'default') {
                device.add(new Option(item.label || 'Microphone ' + device.options.length, item.deviceId));
                if (item.deviceId === selected) device.value = selected;
            }
        }
    }
    function stop(message) {
        const input = current;
        if (!input) return;
        current = null;
        ipcRenderer.send('overlay-mic:stop');
        clearInterval(input.timer);
        if (input.stream) input.stream.getTracks().forEach(track => track.stop());
        input.context.close().catch(() => {});
        meter.value = 0;
        status.textContent = message || 'Off';
        button.textContent = 'Start sharing';
        device.disabled = false;
    }
    async function start() {
        const input = current = { context: new AudioContext() };
        status.textContent = 'Starting...';
        button.textContent = 'Cancel';
        device.disabled = true;
        try {
            const stream = await devices.getUserMedia({ audio: {
                deviceId: device.value ? { exact: device.value } : undefined,
                echoCancellation: false, noiseSuppression: false, autoGainControl: false
            } });
            if (current !== input) { stream.getTracks().forEach(track => track.stop()); return; }
            input.stream = stream;
            stream.getAudioTracks()[0].onended = () => {
                if (current === input) stop('Microphone disconnected');
            };
            const ctx = input.context;
            await ctx.resume();
            if (current !== input) return;
            const ready = await ipcRenderer.invoke('overlay-mic:start');
            if (current !== input) return;
            if (!ready) return stop('Port 17779 unavailable');
            const node = ctx.createAnalyser();
            node.fftSize = 2048;
            node.smoothingTimeConstant = .35;
            node.minDecibels = -90;
            node.maxDecibels = -12;
            input.source = ctx.createMediaStreamSource(stream);
            input.source.connect(node);
            const samples = new Float32Array(node.fftSize);
            const bins = new Uint8Array(node.frequencyBinCount);
            const levels = new Uint8Array(25);
            const edge = i => Math.floor((60 + 8400 * Math.pow(i / 24, 2)) * node.fftSize / ctx.sampleRate);
            // Send a dB meter and 24 spectrum bars. No waveform or audio track leaves the window.
            input.timer = setInterval(() => {
                node.getFloatTimeDomainData(samples);
                let sum = 0;
                for (const sample of samples) sum += sample * sample;
                const db = 10 * Math.log10(sum / samples.length);
                meter.value = Math.max(0, (db + 65) / 65);
                levels[0] = Math.max(0, Math.min(255, Math.round((db + 90) * 255 / 90)));
                node.getByteFrequencyData(bins);
                for (let i = 0; i < 24; i++) {
                    let peak = 0;
                    for (let j = edge(i); j < Math.max(edge(i) + 1, edge(i + 1)) && j < bins.length; j++) peak = Math.max(peak, bins[j]);
                    levels[i + 1] = peak;
                }
                ipcRenderer.send('overlay-mic:levels', levels);
            }, 40);
            status.textContent = 'Sharing · Waiting for overlays';
            button.textContent = 'Stop sharing';
            device.disabled = false;
            refresh().catch(() => {});
        } catch (error) {
            if (current === input) stop(error.name === 'NotAllowedError' ? 'Allow microphone access' : 'Check your microphone');
        }
    }
    ipcRenderer.on('overlay-mic:count', (event, number) => {
        if (current) status.textContent = 'Sharing · ' + (number === 1 ? '1 connection' : number + ' connections');
    });
    ipcRenderer.on('overlay-mic:offline', () => stop('Port 17779 unavailable'));
    button.onclick = () => current ? stop() : start();
    device.onchange = () => {
        localStorage.setItem(key, device.value);
        if (current) { stop(); start(); }
    };
    ipcRenderer.on('overlay-mic:control', (event, reply, { operation, microphone }) => {
        const inputs = Array.from(device.options, option => option.text);
        if (operation === 'select') {
            const index = inputs.indexOf(microphone);
            if (current || index < 0 || inputs.lastIndexOf(microphone) !== index) {
                ipcRenderer.send(reply, { ok: false, error: {
                    code: 'STATE_CONFLICT', message: 'Stop sharing and choose a unique microphone name or select it in the app.'
                } });
                return;
            }
            device.selectedIndex = index;
            device.onchange();
        }
        if (operation === 'start' && !current) start();
        if (operation === 'stop') stop();
        ipcRenderer.send(reply, { ok: true, payload: {
            open: true, phase: current?.timer ? 'sharing' : current ? 'starting' : 'off',
            microphone: inputs[device.selectedIndex], inputs, status: status.textContent
        } });
    });
    devices.ondevicechange = () => refresh().catch(() => {});
    refresh().catch(() => {});
    window.addEventListener('pagehide', () => stop());
});
