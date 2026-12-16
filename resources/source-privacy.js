'use strict';

// Only mask URL labels and window titles. Keep the original URL for navigation and copying.
function sourceDisplayUrl(value, nested = false) {
    // Keep query values masked even while the user edits the start of the URL.
    if (typeof value !== "string" || !/[?&#/]/.test(value)) return value;
    const ssn = /(?:^|\/\/)(?:beta\.)?socialstream\.ninja\//i.test(value);
    return value
        .replace(/(\/\/)[^/?#\s@]+@/g, "$1********@")
        .replace(/((?:^|\/\/)(?:widgets\.tikfinity\.com|tikfinity\.zerody\.one|[\w.-]+\.tikfinity-browser-source\.com)\/)[^\s]+/i, "$1********")
        .replace(/(\/webhooks?\/)[^?#&\s]+/gi, "$1********")
        .replace(/((?:^|\/\/)io\.socialstream\.ninja\/)[^/?#&\s]+/gi, "$1********")
        .replace(/([?&#][^?&#=]+=)([^&#\s]+)/g, (part, prefix, raw) => {
            let name = prefix;
            try { name = decodeURIComponent(name); } catch (_) {}
            name = name.toLowerCase().replace(/[^a-z0-9]/g, "");
            if (/^(?:pubkey|publickey|hotkey|autoauth|autostartauth|twitchhostedoauth)$/.test(name)) return part;
            const privateValue = /(?:key|clientid|token|secret|auth|authresult|authorization|signature|session|sessionid|password|obspw|jwt|cookie|webhook(?:relay)?(?:url)?|credential|codeverifier|bearer|capability)(?:value)?\d*$|^(?:sig|code|pwd|pass|pw|authcode|hmac|accessid|accesskeyid|privateid|ssn\d*)$/.test(name);
            if (privateValue || (ssn && /^(?:s|id|room|roomid|streamid|singular)\d*$/.test(name))) {
                return prefix + "********";
            }
            if (!nested && /[%?/:]/.test(raw)) {
                let endpoint = raw;
                try { endpoint = decodeURIComponent(raw); } catch (_) {}
                if (sourceDisplayUrl(endpoint, true) !== endpoint) return prefix + "********";
            }
            return part;
        });
}

function protectSourceUrlInput(input) {
    const update = () => {
        input.style.webkitTextSecurity = sourceDisplayUrl(input.value) !== input.value ? 'disc' : '';
    };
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

if (typeof window === 'undefined' && typeof module !== 'undefined') module.exports = { sourceDisplayUrl };
