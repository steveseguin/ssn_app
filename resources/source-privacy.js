'use strict';

// Only mask URL labels and window titles. Keep the original URL for navigation and copying.
function sourceDisplayUrl(value, nested = false, markPositions = false) {
    // Keep query values masked even while the user edits the start of the URL.
    if (typeof value !== "string" || !/[?&#/]/.test(value)) return value;
    const ssn = /(?:^|\/\/)(?:beta\.)?socialstream\.ninja\//i.test(value);
    // Mark positions only while building a copyable field. Titles keep their fixed redactions.
    const hide = (part, prefix) => prefix + (markPositions ? "\0".repeat(part.length - prefix.length) : "********");
    return value
        .replace(/(\/\/)[^/?#\s@]+(?=@)/g, hide)
        .replace(/((?:^|\/\/)(?:widgets\.tikfinity\.com|tikfinity\.zerody\.one|[\w.-]+\.tikfinity-browser-source\.com)\/)[^\s]+/i, hide)
        .replace(/(\/webhooks?\/)[^?#&\s]+/gi, hide)
        .replace(/((?:^|\/\/)io\.socialstream\.ninja\/)[^/?#&\s]+/gi, hide)
        .replace(/([?&#][^?&#=]+=)([^&#\s]+)/g, (part, prefix, raw) => {
            let name = prefix;
            try { name = decodeURIComponent(name); } catch (_) {}
            name = name.toLowerCase().replace(/[^a-z0-9]/g, "");
            if (/^(?:pubkey|publickey|hotkey|autoauth|autostartauth|twitchhostedoauth)$/.test(name)) return part;
            const privateValue = /(?:key|clientid|token|secret|auth|authresult|authorization|signature|session|sessionid|password|obspw|jwt|cookie|webhook(?:relay)?(?:url)?|credential|codeverifier|bearer|capability)(?:value)?\d*$|^(?:sig|code|pwd|pass|pw|authcode|hmac|accessid|accesskeyid|privateid|ssn\d*)$/.test(name);
            if (privateValue || (ssn && /^(?:s|id|room|roomid|streamid|singular)\d*$/.test(name))) {
                return hide(part, prefix);
            }
            if (!nested && /[%?/:]/.test(raw)) {
                let endpoint = raw;
                try { endpoint = decodeURIComponent(raw); } catch (_) {}
                if (sourceDisplayUrl(endpoint, true) !== endpoint) return hide(part, prefix);
            }
            return part;
        });
}

function setSourceLabel(element, value) {
    element.textContent = sourceDisplayUrl(value);
    element.classList.toggle("source-link-label", /(?:^|\s)(?:[a-z][\w+.-]*:\/\/|www\.|[\w.-]+\.[\w-]+[/?#])/i.test(value));
}

function setSourceUrlField(input, url) {
    url = String(url || "");
    const mask = "••••••••";
    const ranges = [];
    let delta = 0;
    input.value = sourceDisplayUrl(url, false, true).replace(/\0+/g, (hidden, start) => {
        ranges.push({ at: start - delta, start, end: start + hidden.length });
        delta += hidden.length - mask.length;
        return mask;
    });
    function originalOffset(position, end) {
        let shift = 0;
        for (const range of ranges) {
            if (position <= range.at) break;
            if (position < range.at + mask.length) return end ? range.end : range.start;
            shift = range.end - range.at - mask.length;
        }
        return position + shift;
    }
    input.oncopy = !ranges.length ? null : event => {
        if (event.defaultPrevented || !event.clipboardData || input.selectionStart === input.selectionEnd) return;
        const from = originalOffset(input.selectionStart, false);
        const to = originalOffset(input.selectionEnd, true);
        event.clipboardData.setData("text/plain", url.slice(from, to));
        event.preventDefault();
    };
}

function shouldMaskSourceUrl(value, hideLinks = false) {
    if (sourceDisplayUrl(value) !== value) return true;
    if (!hideLinks) return false;
    // Keep the host and path hidden while the user edits or cuts the URL scheme.
    return /^\s*(?:[a-z][\w+.-]*:\/\/|www\.)/i.test(value) ||
        /(?:^\s*|\/)[\w.-]+\.[\w-]+(?::\d+)?[/?#]/.test(value);
}

function protectSourceUrlInput(input, { revealButton, privateInput, hideLinks, isPageUrl } = {}) {
    const usePassword = privateInput && !CSS.supports('-webkit-text-security', 'disc');
    let timer;
    function update() {
        const value = input.value;
        const mask = privateInput || shouldMaskSourceUrl(value, hideLinks) || (hideLinks && isPageUrl?.(value));
        if (!mask || !value) {
            clearTimeout(timer);
            timer = null;
        }
        if (usePassword) input.type = timer ? 'text' : 'password';
        else input.style.webkitTextSecurity = mask && !timer ? 'disc' : '';
        if (revealButton) {
            revealButton.hidden = !mask || !value;
            revealButton.textContent = timer ? 'Hide' : 'Reveal';
            revealButton.setAttribute('aria-pressed', String(!!timer));
            revealButton.title = timer ? 'Hide now' : 'Reveal for 10 seconds';
        }
    }

    function hide() {
        if (!timer) return;
        clearTimeout(timer);
        timer = null;
        update();
    }

    if (revealButton) {
        revealButton.onclick = () => {
            if (timer) hide();
            else {
                timer = setTimeout(hide, 10000);
                update();
            }
            input.focus();
        };
        window.addEventListener('blur', hide);
        document.addEventListener('visibilitychange', hide);
        input.addEventListener('paste', hide);
        input.addEventListener('drop', hide);
    }
    input.addEventListener('input', update);
    update();
    preserveMaskedSelection(input);
}

function protectPrivateInput(input) {
    if (!CSS.supports('-webkit-text-security', 'disc')) return;
    input.style.webkitTextSecurity = 'disc';
    input.type = 'text';
    preserveMaskedSelection(input);
}

// Chromium normally copies the displayed dots. Use the actual selection for
// these fields and let the editor handle deletion so Undo still works.
function preserveMaskedSelection(input) {
    function transfer(event) {
        if (!input.style.webkitTextSecurity || !event.clipboardData || event.defaultPrevented) return;
        if (input.selectionStart === input.selectionEnd || (event.type === 'cut' && input.readOnly)) return;
        event.clipboardData.setData('text/plain', input.value.slice(input.selectionStart, input.selectionEnd));
        event.preventDefault();
        if (event.type === 'cut') document.execCommand('delete');
    }
    input.addEventListener('copy', transfer);
    input.addEventListener('cut', transfer);
}

if (typeof window === 'undefined' && typeof module !== 'undefined') module.exports = { sourceDisplayUrl, shouldMaskSourceUrl };
