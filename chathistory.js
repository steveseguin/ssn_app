// chathistory.js
const DB_NAME = 'chatMessagesDB_v3';
const DB_VERSION = 4;
const STORE_NAME = 'messages';
const PAGE_SIZE = 100;
const MAX_PAGES = 5;
const MAX_ITEMS = PAGE_SIZE * MAX_PAGES;
const FILTER_DEBOUNCE_MS = 300;
const FALLBACK_AVATAR_URL = 'https://cache.socialstream.ninja/sources/images/unknown.png';

let db;
let messages = [];
let isLoading = false;
let filterRevision = 0;
let newestTimestamp = null;
let oldestTimestamp = null;
let reachedOldest = false;
const loadedMessageIds = new Set();
const knownTypes = new Set();
let filterDebounceHandle = null;

const searchInput = document.getElementById('search-input');
const messagesContainer = document.getElementById('messages-container');
const exportButton = document.getElementById('export-button');
const exportFormat = document.getElementById('export-format');
const exportTimeframe = document.getElementById('export-timeframe');
const dateFilterFrom = document.getElementById('date-filter-from');
const dateFilterTo = document.getElementById('date-filter-to');

const typeFilter = document.getElementById('type-filter');
const usernameFilter = document.getElementById('username-filter');
const keywordFilter = document.getElementById('keyword-filter');
const messageDateFrom = document.getElementById('message-date-from');
const messageDateTo = document.getElementById('message-date-to');
const donationFilter = document.getElementById('donation-filter');
const membershipFilter = document.getElementById('membership-filter');
const clearFiltersButton = document.getElementById('clear-filters');

const filters = {
    search: '',
    username: '',
    keyword: '',
    type: '',
    dateFrom: null,
    dateTo: null,
    donationsOnly: false,
    membershipsOnly: false
};

function ensureMessageIndexes(store) {
    if (!store.indexNames.contains('timestamp')) {
        store.createIndex('timestamp', 'timestamp');
    }
    if (!store.indexNames.contains('user_timestamp')) {
        store.createIndex('user_timestamp', ['chatname', 'timestamp']);
    }
    if (!store.indexNames.contains('user_type_timestamp')) {
        store.createIndex('user_type_timestamp', ['chatname', 'type', 'timestamp']);
    }
    if (!store.indexNames.contains('user_id_timestamp')) {
        store.createIndex('user_id_timestamp', ['userid', 'timestamp']);
    }
    if (!store.indexNames.contains('user_id_type_timestamp')) {
        store.createIndex('user_id_type_timestamp', ['userid', 'type', 'timestamp']);
    }
}

function upgradeDatabaseSchema(event) {
    const upgradeDb = event.target.result;
    let store;

    if (!upgradeDb.objectStoreNames.contains(STORE_NAME)) {
        store = upgradeDb.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
    } else {
        const transaction = event.currentTarget.transaction;
        store = transaction.objectStore(STORE_NAME);
    }

    ensureMessageIndexes(store);
}

function openChatHistoryDatabase(version) {
    return new Promise((resolve, reject) => {
        const request = version ? indexedDB.open(DB_NAME, version) : indexedDB.open(DB_NAME);

        request.onerror = event => reject(event.target.error);
        request.onsuccess = event => {
            const openedDb = event.target.result;
            if (!openedDb.objectStoreNames.contains(STORE_NAME)) {
                const repairVersion = Math.max(openedDb.version + 1, DB_VERSION);
                openedDb.close();
                openChatHistoryDatabase(repairVersion).then(resolve, reject);
                return;
            }

            db = openedDb;
            db.onversionchange = () => db.close();
            console.log(`Opened database version ${db.version}`);
            resolve(db);
        };
        request.onupgradeneeded = upgradeDatabaseSchema;
    });
}

function initDatabase() {
    return openChatHistoryDatabase(DB_VERSION).catch(error => {
        if (error && error.name === 'VersionError') {
            return openChatHistoryDatabase();
        }
        throw error;
    });
}

function debounceFilters() {
    if (filterDebounceHandle) {
        clearTimeout(filterDebounceHandle);
    }
    filterDebounceHandle = setTimeout(() => {
        filterDebounceHandle = null;
        resetAndLoadMessages();
    }, FILTER_DEBOUNCE_MS);
}

function parseDateInput(value, endOfDay = false) {
    if (!value) return null;
    // Date inputs represent a local calendar day, not UTC midnight.
    const parsed = new Date(`${value}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    if (endOfDay) {
        parsed.setHours(23, 59, 59, 999);
    } else {
        parsed.setHours(0, 0, 0, 0);
    }
    return parsed.getTime();
}

function isEmptyDateRange({ dateFrom, dateTo }) {
    return dateFrom != null && dateTo != null && dateFrom > dateTo;
}

function createRange(lower, upper, options = {}) {
    const { excludeLower = false, excludeUpper = false } = options;
    if (lower != null && upper != null) {
        if (lower > upper) return null;
        return IDBKeyRange.bound(lower, upper, excludeLower, excludeUpper);
    }
    if (lower != null) {
        return IDBKeyRange.lowerBound(lower, excludeLower);
    }
    if (upper != null) {
        return IDBKeyRange.upperBound(upper, excludeUpper);
    }
    return null;
}

function buildCursorConfig(direction) {
    const dateLower = filters.dateFrom;
    const dateUpper = filters.dateTo;

    if (direction === 'initial') {
        return {
            cursorDirection: 'prev',
            range: createRange(dateLower, dateUpper)
        };
    }

    if (direction === 'down') {
        if (oldestTimestamp == null) {
            return {
                cursorDirection: 'prev',
                range: createRange(dateLower, dateUpper)
            };
        }

        let upper = oldestTimestamp;
        if (dateUpper != null) {
            upper = Math.min(upper, dateUpper);
        }
        if (dateLower != null && upper < dateLower) {
            return { cursorDirection: null, range: null };
        }
        return {
            cursorDirection: 'prev',
            range: createRange(dateLower, upper)
        };
    }

    if (direction === 'up') {
        if (newestTimestamp == null) {
            return { cursorDirection: null, range: null };
        }

        let lower = newestTimestamp;
        if (dateLower != null) {
            lower = Math.max(lower, dateLower);
        }
        if (dateUpper != null && lower > dateUpper) {
            return { cursorDirection: null, range: null };
        }
        return {
            cursorDirection: 'next',
            range: createRange(lower, dateUpper)
        };
    }

    return { cursorDirection: null, range: null };
}

function matchesHistoryName(message, term) {
    if (String(message.chatname ?? '').toLowerCase().includes(term)) return true;
    const login = String(message.username ?? '').trim().toLowerCase();
    if (!login) return false;
    return login.includes(term) || (term.length > 1 && term.startsWith('@') && login.startsWith(term.slice(1)));
}

function historyHandle(message) {
    const login = String(message.username ?? '').trim().replace(/^@/, '');
    const name = String(message.chatname ?? '').trim().replace(/^@/, '');
    return login && login.toLowerCase() !== name.toLowerCase() ? '@' + login : '';
}

function messageMatchesFilters(message, activeFilters = filters) {
    if (!message) return false;
    const retention = window.SSNChatRetention;
    if (retention?.isYouTubeApiExpired?.(message)) return false;

    if (activeFilters.search) {
        const term = activeFilters.search;
        const matchesGlobal = matchesHistoryName(message, term) ||
            String(message.userid == null ? '' : message.userid).toLowerCase().includes(term) ||
            String(message.type == null ? '' : message.type).toLowerCase().includes(term) ||
            String(message.chatmessage == null ? '' : message.chatmessage).toLowerCase().includes(term);
        if (!matchesGlobal) return false;
    }

    if (activeFilters.viewer && !HistoryActions.matches(message, activeFilters.viewer)) return false;
    if (activeFilters.username && !matchesHistoryName(message, activeFilters.username)) return false;

    if (activeFilters.keyword) {
        if (!String(message.chatmessage == null ? '' : message.chatmessage).toLowerCase().includes(activeFilters.keyword)) {
            return false;
        }
    }

    if (activeFilters.type) {
        if (normalizeSourceType(message.type) !== activeFilters.type) {
            return false;
        }
    }

    if (activeFilters.donationsOnly && !message.hasDonation) {
        return false;
    }

    if (activeFilters.membershipsOnly) {
        const hasMembership = Boolean(message.membership || message.hasMembership);
        const isMembershipEvent = typeof message.event === 'string' && message.event.toLowerCase().includes('membership');
        if (!hasMembership && !isMembershipEvent) {
            return false;
        }
    }

    if (activeFilters.dateFrom != null && message.timestamp < activeFilters.dateFrom) {
        return false;
    }
    if (activeFilters.dateTo != null && message.timestamp > activeFilters.dateTo) {
        return false;
    }

    return true;
}

function compareMessagesNewestFirst(a, b) {
    return b.timestamp - a.timestamp || indexedDB.cmp(b.id, a.id);
}

function fetchMessages(direction = 'initial', revision = filterRevision) {
    if (isEmptyDateRange(filters)) return Promise.resolve([]);
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const index = store.index('timestamp');

        const { cursorDirection, range } = buildCursorConfig(direction);
        if (!cursorDirection) {
            resolve([]);
            return;
        }

        // Timestamp indexes are not unique; keep the boundary timestamp and skip
        // only rows on the already displayed side of the (timestamp, id) pair.
        const anchor = direction === 'down' ? messages[messages.length - 1] : direction === 'up' ? messages[0] : null;
        const results = [];
        const request = index.openCursor(range, cursorDirection);
        request.onsuccess = event => {
            if (revision !== filterRevision) {
                resolve([]);
                return;
            }
            const cursor = event.target.result;
            if (!cursor) {
                resolve(results.sort(compareMessagesNewestFirst));
                return;
            }

            const value = cursor.value;
            const comparison = anchor ? compareMessagesNewestFirst(value, anchor) : 0;
            const pastAnchor = !anchor || (direction === 'down' ? comparison > 0 : comparison < 0);
            if (pastAnchor && messageMatchesFilters(value)) {
                results.push(value);
            }

            if (results.length >= PAGE_SIZE) {
                resolve(results.sort(compareMessagesNewestFirst));
                return;
            }

            cursor.continue();
        };
        request.onerror = event => reject(event.target.error);
    });
}

function updateTypeOptions(newMessages) {
    const select = typeFilter;
    let optionsAdded = false;

    newMessages.forEach(message => {
        const type = normalizeSourceType(message.type);
        if (!type) return;
        if (knownTypes.has(type)) return;
        knownTypes.add(type);
        optionsAdded = true;
    });

    if (!optionsAdded) return;

    const existingValue = select.value;
    const sortedTypes = Array.from(knownTypes).sort();
    select.replaceChildren();

    const allSourcesOption = document.createElement('option');
    allSourcesOption.value = '';
    allSourcesOption.textContent = 'All Sources';
    select.appendChild(allSourcesOption);

    sortedTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        select.appendChild(option);
    });

    select.value = existingValue;
}

function trimMessages(direction) {
    if (messages.length <= MAX_ITEMS) return;

    const excess = messages.length - MAX_ITEMS;
    let removed;

    if (direction === 'up') {
        removed = messages.splice(messages.length - excess, excess);
        reachedOldest = false;
    } else {
        removed = messages.splice(0, excess);
    }

    removed.forEach(msg => loadedMessageIds.delete(msg.id));
}

function updateTimestampBoundaries() {
    if (!messages.length) {
        newestTimestamp = null;
        oldestTimestamp = null;
        return;
    }
    newestTimestamp = messages[0].timestamp;
    oldestTimestamp = messages[messages.length - 1].timestamp;
}

function mergeMessages(newMessages, direction) {
    const fresh = newMessages.filter(message => {
        if (!message || loadedMessageIds.has(message.id)) return false;
        loadedMessageIds.add(message.id);
        return true;
    });

    if (!fresh.length) return fresh;

    fresh.sort(compareMessagesNewestFirst);

    if (direction === 'up') {
        messages = [...fresh, ...messages];
    } else if (direction === 'down') {
        messages = [...messages, ...fresh];
    } else {
        messages = fresh;
    }

    updateTypeOptions(fresh);
    trimMessages(direction);
    updateTimestampBoundaries();
    return fresh;
}

function isSafeDataImageUrl(value) {
    return /^data:image\/(?:png|jpe?g|gif|webp|bmp|avif);base64,[a-z0-9+/=\s]+$/i.test(value);
}

function normalizeImageUrl(value, fallback = '', allowDataImage = true) {
    if (!value || typeof value !== 'string') return fallback;
    const trimmed = value.trim();
    if (allowDataImage && isSafeDataImageUrl(trimmed)) {
        return trimmed;
    }

    try {
        const parsed = new URL(trimmed, window.location.href);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.href;
        }
    } catch (_) { }
    return fallback;
}

function escapeHtml(value) {
    return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatTsvField(value) {
    if (value === 0) return '0';
    const normalized = String(value || '').replace(/\t|\r\n?|\n/g, ' ');
    return /^\s*[=+\-@]/.test(normalized) ? `'${normalized}` : normalized;
}

function normalizeSourceType(value) {
    const type = typeof value === 'string' ? value.trim().toLowerCase() : '';
    return /^[a-z0-9_-]+$/.test(type) ? type : '';
}

function appendImage(parent, src, alt, className, errorHide) {
    const safeSrc = normalizeImageUrl(src);
    if (!safeSrc) return null;

    const img = document.createElement('img');
    img.src = safeSrc;
    img.alt = alt;
    img.className = className;
    if (errorHide) {
        img.dataset.errorHide = errorHide;
    }
    img.addEventListener('error', handleImageError);
    parent.appendChild(img);
    return img;
}

function sanitizeClassName(value) {
    return String(value || '')
        .split(/\s+/)
        .filter(token => /^[a-z0-9_-]+$/i.test(token))
        .join(' ');
}

function copySafeInlineAttributes(source, target) {
    ['class', 'title', 'aria-label'].forEach(name => {
        const value = source.getAttribute(name);
        if (!value) return;
        target.setAttribute(name, name === 'class' ? sanitizeClassName(value) : value);
    });

    Array.from(source.attributes).forEach(attribute => {
        const name = attribute.name.toLowerCase();
        if (!name.startsWith('data-') || !/^data-[a-z0-9_-]+$/.test(name)) return;
        target.setAttribute(name, attribute.value);
    });
}

function sanitizeRichMessageNode(node) {
    const safeFragment = document.createDocumentFragment();

    if (node.nodeType === Node.TEXT_NODE) {
        safeFragment.appendChild(document.createTextNode(node.textContent || ''));
        return safeFragment;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
        return safeFragment;
    }

    const tagName = node.tagName.toLowerCase();
    const blockedTags = new Set(['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'template']);

    if (blockedTags.has(tagName)) {
        return safeFragment;
    }

    const allowedInlineTags = new Set(['b', 'strong', 'i', 'em', 'u', 's', 'span', 'br', 'a', 'img']);

    if (!allowedInlineTags.has(tagName)) {
        Array.from(node.childNodes).forEach(child => {
            safeFragment.appendChild(sanitizeRichMessageNode(child));
        });
        return safeFragment;
    }

    if (tagName === 'br') {
        safeFragment.appendChild(document.createElement('br'));
        return safeFragment;
    }

    if (tagName === 'img') {
        const safeSrc = normalizeImageUrl(node.getAttribute('src'));
        if (!safeSrc) return safeFragment;

        const image = document.createElement('img');
        image.src = safeSrc;
        image.alt = node.getAttribute('alt') || '';
        image.title = node.getAttribute('title') || '';
        image.className = sanitizeClassName(node.getAttribute('class'));
        copySafeInlineAttributes(node, image);
        image.addEventListener('error', handleImageError);
        safeFragment.appendChild(image);
        return safeFragment;
    }

    const element = document.createElement(tagName);
    copySafeInlineAttributes(node, element);

    if (tagName === 'a') {
        const safeHref = normalizeImageUrl(node.getAttribute('href'), '', false);
        if (safeHref) {
            element.href = safeHref;
            element.target = '_blank';
            element.rel = 'noopener noreferrer';
        }
    }

    Array.from(node.childNodes).forEach(child => {
        element.appendChild(sanitizeRichMessageNode(child));
    });
    safeFragment.appendChild(element);
    return safeFragment;
}

function sanitizeRichMessageFragment(value) {
    const template = document.createElement('template');
    template.innerHTML = String(value || '');

    const safeFragment = document.createDocumentFragment();
    Array.from(template.content.childNodes).forEach(node => {
        safeFragment.appendChild(sanitizeRichMessageNode(node));
    });
    return safeFragment;
}

function sanitizeRichMessageHtml(value) {
    const container = document.createElement('div');
    container.appendChild(sanitizeRichMessageFragment(value));
    return container.innerHTML;
}

function renderMessages(fresh, direction) {
    if (window.HistoryActions) HistoryActions.dismiss();
    if (direction === 'initial' || !messagesContainer.firstElementChild?.classList.contains('message-wrapper')) {
        messagesContainer.replaceChildren();
    }
    if (!messages.length) {
        const emptyMessage = document.createElement('p');
        emptyMessage.textContent = 'No messages match the current filters.';
        messagesContainer.appendChild(emptyMessage);
        return;
    }

    // Keep rows that still belong to the page, including their loaded images.
    const retained = messages.length - fresh.length;
    while (messagesContainer.childElementCount > retained) {
        const row = direction === 'up' ? messagesContainer.lastElementChild : messagesContainer.firstElementChild;
        row.remove();
    }
    const offset = direction === 'up' ? fresh.length : 0;
    for (let i = 0; i < retained; i++) {
        const timestamp = messagesContainer.children[i].querySelector('.timestamp');
        const label = formatTimestamp(messages[offset + i].timestamp);
        if (timestamp && timestamp.textContent !== label) timestamp.textContent = label;
    }

    const fragment = document.createDocumentFragment();

    fresh.forEach(message => {
        const wrapper = document.createElement('div');
        wrapper.className = 'message-wrapper';
        wrapper.id = `message-${String(message.id || '').replace(/[^a-z0-9_-]/gi, '_')}`;

        const messageElement = document.createElement('div');
        messageElement.className = 'message';
        wrapper.appendChild(messageElement);

        appendImage(messageElement, normalizeImageUrl(message.chatimg, FALLBACK_AVATAR_URL), 'Avatar', 'avatar', 'message');

        const content = document.createElement('div');
        content.className = 'message-content';
        messageElement.appendChild(content);

        const header = document.createElement('div');
        header.className = 'message-header';
        content.appendChild(header);

        const userName = document.createElement('span');
        userName.className = 'user-name';
        userName.textContent = message.chatname || 'Anonymous';
        header.appendChild(userName);

        const handle = historyHandle(message);
        if (handle) {
            const login = document.createElement('bdi');
            login.className = 'user-handle';
            login.textContent = handle;
            header.appendChild(login);
        }

        const sourceType = normalizeSourceType(message.type);
        if (sourceType) {
            appendImage(
                header,
                `https://cache.socialstream.ninja/sources/images/${sourceType}.png`,
                sourceType,
                'type-image',
                'self'
            );
        }

        const timestamp = document.createElement('span');
        timestamp.className = 'timestamp';
        timestamp.textContent = formatTimestamp(message.timestamp);
        header.appendChild(timestamp);

        const messageText = document.createElement('p');
        messageText.className = 'message-text';
        // Literal bodies must bypass HTML parsing, including tag- and entity-looking text.
        if (message.textonly) {
            messageText.textContent = message.chatmessage || '';
        } else {
            messageText.appendChild(sanitizeRichMessageFragment(message.chatmessage || ''));
        }
        content.appendChild(messageText);

        appendImage(content, message.contentimg, 'Content', 'content-image', 'self');

        if (message.hasDonation) {
            const donation = document.createElement('p');
            donation.className = 'donation';
            donation.textContent = `Donation: ${message.hasDonation}`;
            content.appendChild(donation);
        }

        const membershipValue = message.membership || message.hasMembership;
        if (membershipValue) {
            const membership = document.createElement('p');
            membership.className = 'membership';
            membership.textContent = `Membership: ${membershipValue}`;
            content.appendChild(membership);
        }

        if (window.HistoryActions) HistoryActions.decorate(wrapper, message);
        fragment.appendChild(wrapper);
    });

    if (direction === 'up') messagesContainer.prepend(fragment);
    else messagesContainer.append(fragment);
}

function ensureContentFillsContainer() {
    const containerHeight = messagesContainer.clientHeight;
    const contentHeight = messagesContainer.scrollHeight;
    if (contentHeight <= containerHeight && !reachedOldest && !isLoading) {
        loadMoreMessages('down');
    }
}

async function resetAndLoadMessages() {
    if (!db) return;
    const revision = ++filterRevision;
    isLoading = true;
    messagesContainer.scrollTop = 0;

    messages = [];
    loadedMessageIds.clear();
    newestTimestamp = null;
    oldestTimestamp = null;
    reachedOldest = false;

    try {
        const initialMessages = await fetchMessages('initial', revision);
        if (revision !== filterRevision) return;
        if (!initialMessages.length) reachedOldest = true;
        renderMessages(mergeMessages(initialMessages, 'initial'), 'initial');
    } catch (error) {
        console.error('Error loading messages:', error);
    } finally {
        if (revision === filterRevision) {
            isLoading = false;
            ensureContentFillsContainer();
        }
    }
}

async function loadMoreMessages(direction) {
    if (isLoading) return;
    if (direction === 'down' && reachedOldest) return;

    const revision = filterRevision;
    isLoading = true;
    // Preserve the visible row even when the 500-row limit removes rows
    // from the opposite end. Total scroll height alone cannot track that.
    const containerTop = messagesContainer.getBoundingClientRect().top;
    const scrollAnchor = Array.from(messagesContainer.querySelectorAll('.message-wrapper'))
        .find(row => row.getBoundingClientRect().bottom > containerTop);
    const anchorTop = scrollAnchor ? scrollAnchor.getBoundingClientRect().top : 0;

    try {
        const newMessages = await fetchMessages(direction, revision);
        if (revision !== filterRevision) return;
        if (!newMessages.length) {
            if (direction === 'down') {
                reachedOldest = true;
            }
            return;
        }

        renderMessages(mergeMessages(newMessages, direction), direction);

        if (scrollAnchor?.isConnected) {
            messagesContainer.scrollTop += scrollAnchor.getBoundingClientRect().top - anchorTop;
        }

        if (direction === 'down') {
            ensureContentFillsContainer();
        }
    } catch (error) {
        console.error('Error loading more messages:', error);
    } finally {
        if (revision === filterRevision) isLoading = false;
    }
}

function handleImageError(event) {
    const img = event.target;
    if (img.classList.contains('type-image') && img.alt) {
        const source = document.createElement('span');
        source.className = 'source-name';
        source.textContent = img.alt;
        img.replaceWith(source);
        return;
    }
    img.style.display = 'none';
    if (img.classList.contains('avatar') && img.src !== 'https://cache.socialstream.ninja/sources/images/unknown.png') {
        img.src = 'https://cache.socialstream.ninja/sources/images/unknown.png';
        img.style.display = 'block';
    }
}

function formatTimestamp(timestamp) {
    const now = new Date();
    const messageDate = new Date(timestamp);
    const diffInSeconds = Math.floor((now - messageDate) / 1000);

    if (diffInSeconds < 60) {
        return 'Just now';
    }
    if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `${minutes}m ago`;
    }
    if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `${hours}h ago`;
    }
    if (diffInSeconds < 604800) {
        const days = Math.floor(diffInSeconds / 86400);
        return `${days}d ago`;
    }
    return messageDate.toLocaleDateString();
}

function oneMonthBefore(date) {
    const previous = new Date(date);
    previous.setDate(0); // Last day of the previous month.
    previous.setDate(Math.min(date.getDate(), previous.getDate()));
    return previous;
}

function getDateRangeFromTimeframe(timeframe) {
    const now = new Date();
    let startDate = new Date(now);

    switch (timeframe) {
        case 'day':
            return { startTimestamp: now.getTime() - 24 * 60 * 60 * 1000, endTimestamp: now.getTime() };
        case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
        case 'custom':
            if (dateFilterFrom.value || dateFilterTo.value) {
                const fromTs = parseDateInput(dateFilterFrom.value, false);
                const toTs = dateFilterTo.value ? parseDateInput(dateFilterTo.value, true) : now.getTime();
                return { startTimestamp: fromTs, endTimestamp: toTs };
            }
            // An empty custom range uses the same dates as Last Month.
        case 'month':
            startDate = oneMonthBefore(now);
            break;
        case 'all':
        default:
            return { startTimestamp: null, endTimestamp: now.getTime() };
    }

    const startTimestamp = startDate.setHours(0, 0, 0, 0);
    const endTimestamp = now.getTime();
    return { startTimestamp, endTimestamp };
}

function loadAllMessagesMatchingFilters(activeFilters) {
    if (isEmptyDateRange(activeFilters)) return Promise.resolve([]);
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const index = store.index('timestamp');
        const range = createRange(activeFilters.dateFrom, activeFilters.dateTo);
        const results = [];

        const request = index.openCursor(range);
        request.onsuccess = event => {
            const cursor = event.target.result;
            if (!cursor) {
                resolve(results);
                return;
            }
            const value = cursor.value;
            if (messageMatchesFilters(value, activeFilters)) {
                results.push(value);
            }
            cursor.continue();
        };
        request.onerror = event => reject(event.target.error);
    });
}

// The direct desktop page reads the database without the background history filters.
async function loadHistoryRetention(config) {
    if (!window.SSNChatRetention) {
        if (!config) config = await window.ssappHistoryNotes({ op: 'init' });
        if (!config.script) throw new Error('Chat retention rules are unavailable.');
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.onload = resolve;
            script.onerror = reject;
            script.src = new URL('utils/chatRetention.js', config.script).href;
            document.head.appendChild(script);
        });
    }
    return window.SSNChatRetention;
}

// Recheck viewer opt-outs before formatting any download.
async function filterHistoryExport(rows) {
    if (!localStorage.getItem('ssn.chatRetention.v1')) return rows;
    const retention = await loadHistoryRetention();
    const version = retention.version;
    const filtered = await retention.filterRows(rows);
    if (version !== retention.version) throw new Error('Chat logging preferences changed. Restart the export.');
    return filtered;
}

function exportMessages(format) {
    const timeframe = exportTimeframe.value;
    const { startTimestamp, endTimestamp } = getDateRangeFromTimeframe(timeframe);

    const exportFilters = {
        ...filters,
        dateFrom: startTimestamp,
        dateTo: endTimestamp
    };

    exportButton.disabled = true;
    exportButton.textContent = 'Exporting...';

    loadAllMessagesMatchingFilters(exportFilters)
        .then(async rows => {
            let hostFilter;
            if (window.ssappHistoryRetention) {
                const retention = await loadHistoryRetention();
                hostFilter = await retention.startExport(window.ssappHistoryRetention);
            }
            const allMessages = hostFilter ? await hostFilter.filterRows(rows) : await filterHistoryExport(rows);
            const sorted = allMessages.sort((a, b) => b.timestamp - a.timestamp);
            let content = '';
            const filename = `chat_export_${new Date().toISOString()}.${format}`;

            switch (format) {
                case 'json':
                    content = JSON.stringify(sorted, null, 2);
                    break;
                case 'tsv':
                    content = 'ID\tTimestamp\tUsername\tUserID\tType\tMessage\tDonation\n' +
                        sorted.map(m => [
                            formatTsvField(m.id),
                            formatTsvField(m.timestamp),
                            formatTsvField(m.chatname),
                            formatTsvField(m.userid),
                            formatTsvField(m.type),
                            formatTsvField(m.chatmessage),
                            formatTsvField(m.hasDonation)
                        ].join('\t')).join('\n');
                    break;
                case 'html': {
                    const endLabel = new Date(endTimestamp).toLocaleDateString();
                    const rangeLabel = startTimestamp == null ? 'Through ' + endLabel : new Date(startTimestamp).toLocaleDateString() + ' - ' + endLabel;
                    content = `
                        <html>
                        <head>
                            <style>
                                body { font-family: Arial, sans-serif; }
                                .message { border-bottom: 1px solid #ccc; padding: 10px; overflow-wrap: anywhere; }
                                .username { font-weight: bold; }
                                .timestamp { color: #888; font-size: 0.8em; }
                            </style>
                        </head>
                        <body>
                            <h1>Chat Export (${rangeLabel})</h1>
                            <p>Total messages: ${sorted.length}</p>
                            ${sorted.map(m => `
                                <div class="message">
                                    <span class="username">${escapeHtml(m.chatname || 'Anonymous')}</span>
                                    <span class="timestamp">${escapeHtml(new Date(m.timestamp).toLocaleString())}</span>
                                    <p>${m.textonly ? escapeHtml(m.chatmessage) : sanitizeRichMessageHtml(m.chatmessage)}</p>
                                    ${m.hasDonation ? `<p>Donation: ${escapeHtml(m.hasDonation)}</p>` : ''}
                                </div>
                            `).join('')}
                        </body>
                        </html>
                    `;
                    break;
                }
            }

            const blob = new Blob([content], { type: 'text/' + format });
            if (hostFilter) await hostFilter.verify();
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = filename;
            link.click();
            URL.revokeObjectURL(link.href);
        })
        .catch(error => {
            console.error('Error exporting messages:', error);
            if (window.ssappHistoryRetention) window.alert(error.message || 'Unable to export chat history.');
        })
        .finally(() => {
            exportButton.disabled = false;
            exportButton.textContent = 'Download';
        });
}

function setDefaultExportDates() {
    const today = new Date();
    const lastMonth = oneMonthBefore(today);

    // valueAsDate uses UTC and can select tomorrow late in the local evening.
    const localDateValue = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    dateFilterFrom.value = localDateValue(lastMonth);
    dateFilterTo.value = localDateValue(today);
}

function clearFilters() {
    filters.search = '';
    filters.viewer = null;
    filters.username = '';
    filters.keyword = '';
    filters.type = '';
    filters.dateFrom = null;
    filters.dateTo = null;
    filters.donationsOnly = false;
    filters.membershipsOnly = false;

    searchInput.value = '';
    typeFilter.value = '';
    usernameFilter.value = '';
    keywordFilter.value = '';
    messageDateFrom.value = '';
    messageDateTo.value = '';
    donationFilter.checked = false;
    membershipFilter.checked = false;

    debounceFilters();
}

// Event listeners for filters
searchInput.addEventListener('input', () => {
    filters.search = searchInput.value.trim().toLowerCase();
    debounceFilters();
});

typeFilter.addEventListener('change', () => {
    if (filters.viewer) {
        filters.viewer = null;
        filters.username = usernameFilter.value.trim().toLowerCase();
    }
    filters.type = typeFilter.value.trim().toLowerCase();
    debounceFilters();
});

usernameFilter.addEventListener('input', () => {
    filters.viewer = null;
    filters.username = usernameFilter.value.trim().toLowerCase();
    debounceFilters();
});

keywordFilter.addEventListener('input', () => {
    filters.keyword = keywordFilter.value.trim().toLowerCase();
    debounceFilters();
});

messageDateFrom.addEventListener('change', () => {
    filters.dateFrom = parseDateInput(messageDateFrom.value, false);
    debounceFilters();
});

messageDateTo.addEventListener('change', () => {
    filters.dateTo = parseDateInput(messageDateTo.value, true);
    debounceFilters();
});

donationFilter.addEventListener('change', () => {
    filters.donationsOnly = donationFilter.checked;
    debounceFilters();
});

membershipFilter.addEventListener('change', () => {
    filters.membershipsOnly = membershipFilter.checked;
    debounceFilters();
});

clearFiltersButton.addEventListener('click', clearFilters);

messagesContainer.addEventListener('scroll', () => {
    const { scrollTop, scrollHeight, clientHeight } = messagesContainer;
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);

    if (scrollTop <= 50 && !isLoading) {
        loadMoreMessages('up');
    }

    if (distanceFromBottom <= 50 && !isLoading) {
        loadMoreMessages('down');
    }
});

exportButton.addEventListener('click', () => {
    const format = exportFormat.value;
    exportMessages(format);
});

exportTimeframe.addEventListener('change', function () {
    const dateFilterContainer = document.getElementById('date-filter-container');
    dateFilterContainer.style.display = this.value === 'custom' ? 'inline-flex' : 'none';
});

async function loadHistoryTools() {
    if (!window.ssappHistoryNotes) return;
    const config = await window.ssappHistoryNotes({ op: 'init' });
    if (!config.script) return;
    const script = document.createElement('script');
    script.onload = () => HistoryActions.mount(config);
    script.src = config.script;
    document.head.appendChild(script);
    await loadHistoryRetention(config);
}

loadHistoryTools().catch(error => console.warn('Could not load history tools:', error))
    .then(initDatabase)
    .then(result => {
        db = result;
        setDefaultExportDates();
        return resetAndLoadMessages();
    })
    .catch(error => console.error('Error initializing app:', error));
