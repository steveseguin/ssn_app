'use strict';

const { ipcRenderer } = require('electron');

window.addEventListener('DOMContentLoaded', () => {
    const body = document.querySelector('tbody');
    const status = document.getElementById('status');
    const refresh = document.getElementById('refresh');
    const sortButtons = document.querySelectorAll('[data-sort]');
    let processes = [];
    let sortBy = 'memory';
    let descending = true;

    function render() {
        for (const button of sortButtons) {
            const header = button.parentElement;
            if (button.dataset.sort === sortBy) header.setAttribute('aria-sort', descending ? 'descending' : 'ascending');
            else header.removeAttribute('aria-sort');
        }
        processes.sort((a, b) => {
            if (a[sortBy] == null) return b[sortBy] == null ? a.pid - b.pid : 1;
            if (b[sortBy] == null) return -1;
            return (descending ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]) || a.pid - b.pid;
        });
        body.replaceChildren();
        for (const item of processes) {
            const row = body.insertRow();
            row.insertCell().textContent = item.name;
            row.insertCell().textContent = item.pid;
            row.insertCell().textContent = item.cpu.toFixed(1);
            row.insertCell().textContent = item.memory == null ? 'Unavailable' : (item.memory / 1024).toFixed(1);
        }
    }

    async function sample() {
        refresh.disabled = true;
        status.textContent = 'Measuring...';
        try {
            processes = await ipcRenderer.invoke('resource-usage:snapshot');
            render();
            status.textContent = `${processes.length} Electron processes at ${new Date().toLocaleTimeString()}`;
        } catch (_) {
            status.textContent = 'Could not read resource usage.';
        } finally {
            refresh.disabled = false;
        }
    }

    for (const button of sortButtons) {
        button.addEventListener('click', () => {
            descending = button.dataset.sort === sortBy ? !descending : true;
            sortBy = button.dataset.sort;
            render();
        });
    }
    refresh.addEventListener('click', sample);
    sample();
});
