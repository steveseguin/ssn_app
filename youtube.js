// Force a consistent language so our scrape keyword checks (LIVE/UPCOMING/etc.) behave the same across locales.
const YT_ACCEPT_LANGUAGE = 'en-US,en;q=0.9';
const YOUTUBE_STREAM_DISCOVERY_CACHE_TTL_MS = 60000;
const youtubeStreamDiscoveryCache = new Map();
const youtubeStreamDiscoveryInflight = new Map();
const MANUAL_YOUTUBE_DISCOVERY_CACHE_TTL_MS = 5000;
const manualYouTubeDiscoveryCache = new Map();
const manualYouTubeDiscoveryInflight = new Map();
const youtubeApiRequests = new Map();
const YOUTUBE_CHANNEL_LOOKUP_HINT = 'Could not identify a unique YouTube channel. Try its @handle or channel URL.';

function escapeYouTubeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[char]));
}

function getResolvedYouTubeVideoStatus(status, viewers) {
    if (status === 'unverified') return 'unverified';
    if (status === 'live') return 'live';
    if (status === 'upcoming') return 'upcoming';
    if (status === 'ended') return 'ended';
    if (viewers && viewers > 0) return 'live';
    return status || 'video';
}

function isSelectableYouTubeStreamStatus(status) {
    return status === 'live' || status === 'upcoming';
}

function isYouTubeOwnerDiscoveryGroup(group) {
    return !!(group && (group.target === 'youtube' || group.target === 'youtubeshorts') && group.youtubeDiscoveryMode === 'owner');
}

function isOwnerDiscoveredYouTubeStream(stream) {
    return !!(stream && (stream.youtubeDiscoveryMode === 'owner' || stream.ownerDiscovered || stream.youtubeAuthRef));
}

function isPrivateYouTubeStream(stream, target = stream?.target) {
    return !!(stream && (target === 'youtube' || target === 'youtubeshorts') && stream.privacyStatus === 'private');
}

function translateYouTubeMessage(key, fallback, values = {}) {
    let text = fallback || key;
    try {
        if (typeof window !== 'undefined' && typeof window.translateTemplate === 'function') {
            text = window.translateTemplate(key, values);
        } else if (typeof translateTemplate === 'function') {
            text = translateTemplate(key, values);
        } else if (typeof window !== 'undefined' && typeof window.translate === 'function') {
            text = window.translate(key);
        } else if (typeof translate === 'function') {
            text = translate(key);
        }
    } catch (_) { }

    Object.keys(values || {}).forEach(name => {
        text = String(text).replace(new RegExp(`\\{${name}\\}`, 'g'), values[name]);
    });

    return text;
}

function getYouTubeStreamStatusForMessaging(stream) {
    if (!stream || typeof stream !== 'object') return '';
    return getResolvedYouTubeVideoStatus(stream.status, stream.viewers);
}

function getYouTubeDiscoveryMessageKey(streams = []) {
    const list = Array.isArray(streams) ? streams : [];
    if (list.length && list.every(stream => getYouTubeStreamStatusForMessaging(stream) === 'ended')) {
        return 'youtube.discovery.onlyEndedStreams';
    }
    return 'youtube.discovery.noEligibleStreams';
}

function getYouTubeDiscoveryMessage(streams = []) {
    const key = getYouTubeDiscoveryMessageKey(streams);
    const fallback = key === 'youtube.discovery.onlyEndedStreams'
        ? 'Only ended YouTube streams were found. Auto-find only detects streams that are live/upcoming and public. If the stream is unlisted, add it with YouTube Video URL / ID. If you just went live, wait a minute and try again.'
        : 'No public live or upcoming YouTube streams were found. Auto-find only detects streams that are live/upcoming and public. If the stream is unlisted, add it with YouTube Video URL / ID. If you just went live, wait a minute and try again.';
    return translateYouTubeMessage(key, fallback);
}

function getYouTubeNoAutoActivationMessage(streams = []) {
    const list = Array.isArray(streams) ? streams : [];
    const hasLiveOrUpcomingStream = list.some(stream => {
        const status = getYouTubeStreamStatusForMessaging(stream);
        return status === 'live' || status === 'upcoming';
    });
    if (hasLiveOrUpcomingStream) {
        return translateYouTubeMessage(
            'youtube.discovery.noNewStreams',
            'No new public live or upcoming YouTube streams were found.'
        );
    }
    return getYouTubeDiscoveryMessage(list);
}

function getYouTubeOwnerDiscoveryMessage(streams = []) {
    const list = Array.isArray(streams) ? streams : [];
    if (list.some(stream => getResolvedYouTubeVideoStatus(stream.status, stream.viewers) === 'upcoming')) {
        return 'Upcoming broadcasts were found, but YouTube chat is not ready yet. The source will stay waiting until chat becomes available.';
    }
    if (list.some(stream => stream.status === 'unverified')) {
        return 'YouTube did not return enough video details to verify these broadcasts. Check again shortly, or use Copy details in the stream picker when asking for help.';
    }
    return 'No active or upcoming broadcasts were found for the signed-in YouTube channel.';
}

function getYouTubeOwnerNoAutoActivationMessage(streams = []) {
    const list = Array.isArray(streams) ? streams : [];
    if (list.some(stream => getResolvedYouTubeVideoStatus(stream.status, stream.viewers) === 'upcoming')) {
        return 'Upcoming broadcasts were added or found, but chat is not ready yet.';
    }
    return getYouTubeOwnerDiscoveryMessage(list);
}

function isYouTubeStreamWithinWindow(stream, maxFutureMinutes) {
    if (!stream || !stream.scheduledStartTime) return true;
    const startMs = getYouTubeStreamSortTimestamp(stream);
    if (startMs === Number.MAX_SAFE_INTEGER) return false;
    const diffMins = (startMs - Date.now()) / (1000 * 60);
    return diffMins >= -15 && diffMins <= maxFutureMinutes;
}

function cloneYouTubeStreams(streams) {
    if (!Array.isArray(streams)) return [];
    return streams.map(stream => (stream && typeof stream === 'object') ? { ...stream } : stream);
}

function getYouTubeStreamDiscoveryCacheKey(identifier, options = {}) {
    return JSON.stringify({
        identifier: String(identifier || '').trim(),
        isChannelOnly: !!options.isChannelOnly,
        isUsernameOnly: !!options.isUsernameOnly,
        isShortDefault: !!options.isShortDefault
    });
}

function getYouTubeStreamSortTimestamp(stream) {
    if (!stream || typeof stream !== 'object') return Number.MAX_SAFE_INTEGER;
    let value = stream.actualStartTime || stream.scheduledStartTime || stream.publishedAt || 0;
    if (typeof value === 'string') {
        const parsedDate = Date.parse(value);
        if (!Number.isNaN(parsedDate)) {
            return parsedDate;
        }
        value = Number(value);
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
        return value < 1e12 ? value * 1000 : value;
    }
    return Number.MAX_SAFE_INTEGER;
}

function sortYouTubeStreams(streams) {
    const sorted = cloneYouTubeStreams(streams);
    sorted.sort((a, b) => {
        const statusA = a && typeof a.status === 'string' ? a.status : '';
        const statusB = b && typeof b.status === 'string' ? b.status : '';
        const rank = (status) => {
            if (status === 'live') return 0;
            if (status === 'upcoming') return 1;
            if (status === 'ended') return 2;
            return 3;
        };
        const rankDiff = rank(statusA) - rank(statusB);
        if (rankDiff) return rankDiff;
        return getYouTubeStreamSortTimestamp(a) - getYouTubeStreamSortTimestamp(b);
    });
    return sorted;
}

function isYouTubeTransientNetworkError(value) {
    const text = [
        value?.error,
        value?.message,
        value?.code,
        value?.errno,
        value?.type,
        typeof value === 'string' ? value : ''
    ].filter(Boolean).join(' ').toLowerCase();

    if (!text) return false;
    return [
        'err_name_not_resolved',
        'enotfound',
        'eai_again',
        'etimedout',
        'econnreset',
        'econnrefused',
        'network timeout',
        'socket hang up'
    ].some(token => text.includes(token));
}

function createYouTubeDiscoveryNetworkError(fetchUrl, response) {
    const message = response?.error || response?.message || 'Unable to reach YouTube';
    const error = new Error(`YouTube network/DNS error while fetching ${fetchUrl}: ${message}`);
    error.code = 'SSAPP_YOUTUBE_DISCOVERY_NETWORK';
    error.fetchUrl = fetchUrl;
    error.response = response || null;
    return error;
}

function isYouTubeDiscoveryNetworkError(error) {
    return error && error.code === 'SSAPP_YOUTUBE_DISCOVERY_NETWORK';
}

function isYouTubeOwnerAuthError(error) {
    return error && error.code === 'SSAPP_YOUTUBE_OWNER_AUTH_REQUIRED';
}

function mergeYouTubeStreams(primaryStreams = [], fallbackStreams = [], isShortDefault = false) {
    const combined = [];
    const seenVideoIds = new Set();

    const appendStream = (stream) => {
        if (!stream || !stream.videoId || seenVideoIds.has(stream.videoId)) return;
        const normalized = { ...stream };
        if (typeof normalized.isShort !== 'boolean') {
            normalized.isShort = isShortDefault;
        }
        combined.push(normalized);
        seenVideoIds.add(normalized.videoId);
    };

    primaryStreams.forEach(appendStream);
    fallbackStreams.forEach(appendStream);

    return sortYouTubeStreams(combined);
}

async function fetchYouTubeLiveStreamsFromApi(identifier, options = {}) {
	const { isChannelOnly = false, isUsernameOnly = false } = options;
	let apiUrl = `https://api.socialstream.ninja/youtube/streams?username=${encodeURIComponent(identifier)}`;
    if (!/^UC[\w-]{22}$/.test(identifier)) {
        if (isChannelOnly) apiUrl += '&channelsonly';
        else if (isUsernameOnly) apiUrl += '&usernameonly';
    }
    // The picker, automatic discovery and Shorts can request the same API URL at once.
    if (!youtubeApiRequests.has(apiUrl)) {
        const request = requestYouTubeLiveStreams(apiUrl, identifier).finally(() => youtubeApiRequests.delete(apiUrl));
        youtubeApiRequests.set(apiUrl, request);
    }
    return cloneYouTubeStreams(await youtubeApiRequests.get(apiUrl));
}

async function requestYouTubeLiveStreams(apiUrl, identifier) {
  try {
	const response = await fetch(apiUrl, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) {
        console.error(`API Error for ${identifier}: ${response.status} ${response.statusText}`);
        const errorBody = await response.text();
        console.error("API Error Body:", errorBody);
        return [];
    }
	const data = await response.json();
	if (!data.success || !Array.isArray(data.data)) {
      console.warn(`API call for ${identifier} not successful or data is not an array:`, data);
	  return [];
	}
	const live = [];
	const upcoming = [];
	data.data.forEach(video => {
      if (video && typeof video.status === 'string') {
        if (video.status === 'live') {
          live.push(video);
        } else if (video.status === 'upcoming') {
          upcoming.push(video);
        }
      } else {
          console.warn("Skipping video due to missing or invalid status:", video);
      }
	});
	live.sort((a, b) => new Date(a.actualStartTime) - new Date(b.actualStartTime));
	upcoming.sort((a, b) => new Date(a.scheduledStartTime) - new Date(b.scheduledStartTime));
	return [...live, ...upcoming];
  } catch (error) {
	console.error(`General Error fetching YouTube Live Streams for ${identifier}:`, error);
	return [];
  }
}

async function discoverYouTubeStreamsForManualAction(username, isShortDefault = false, isChannelName = false, options = {}) {
    const includePageResults = !!options.includePageResults;
    const cacheKey = getYouTubeStreamDiscoveryCacheKey(username, {
        isChannelOnly: isChannelName,
        isUsernameOnly: !isChannelName && !isYouTubeChannelId(username),
        isShortDefault
    });
    const cached = manualYouTubeDiscoveryCache.get(cacheKey);
    const cacheIsFresh = cached && cached.expiresAt > Date.now();
    if (cacheIsFresh && (!includePageResults || cached.pageChecked)) {
        return cloneYouTubeStreams(cached.streams);
    }

    if (manualYouTubeDiscoveryInflight.has(cacheKey)) {
        await manualYouTubeDiscoveryInflight.get(cacheKey);
        return discoverYouTubeStreamsForManualAction(username, isShortDefault, isChannelName, options);
    }

    let pageChecked = false;
    const request = (async () => {
        const streamsFromApi = cloneYouTubeStreams(options.knownStreams || (cacheIsFresh ? cached.streams : await fetchYouTubeLiveStreamsFromApi(username, {
            isChannelOnly: isChannelName,
            isUsernameOnly: !isChannelName && !isYouTubeChannelId(username)
        })));
        let streamsFromScrape = [];

        if (includePageResults || !streamsFromApi || streamsFromApi.length === 0) {
            streamsFromScrape = await fetchYouTubeStreamsFromPages(username, { forceSearch: isChannelName });
            pageChecked = true;
        }

        const combinedStreams = [...streamsFromApi];
        streamsFromScrape.forEach(scrapedStream => {
            if (!combinedStreams.some(apiStream => apiStream.videoId === scrapedStream.videoId)) {
                if (typeof scrapedStream.isShort !== 'boolean') {
                    scrapedStream.isShort = isShortDefault;
                }
                combinedStreams.push(scrapedStream);
            }
        });

        return combinedStreams;
    })().finally(() => {
        manualYouTubeDiscoveryInflight.delete(cacheKey);
    });

    manualYouTubeDiscoveryInflight.set(cacheKey, request);
    const streams = await request;
    manualYouTubeDiscoveryCache.set(cacheKey, {
        expiresAt: Date.now() + MANUAL_YOUTUBE_DISCOVERY_CACHE_TTL_MS,
        streams: cloneYouTubeStreams(streams),
        pageChecked
    });

    return cloneYouTubeStreams(streams);
}

class YouTubeStreamSelector {
    constructor() {
        console.log("YouTubeStreamSelector constructor called");
        this.modal = document.getElementById('ytStreamModal');
        this.streamList = document.getElementById('ytStreamList');
        this.closeButton = document.querySelector('.yt-stream-close');
        this.cancelButton = document.getElementById('ytCancelButton');
        this.activateButton = document.getElementById('ytActivateButton');
        console.log("Modal elements:", {
            modal: this.modal,
            streamList: this.streamList,
            closeButton: this.closeButton,
            cancelButton: this.cancelButton,
            activateButton: this.activateButton
        });
        this.selectedStreams = new Set();
        this.streams = [];
        this.currentUsernameForGroup = null; 
        this.currentIsShortDefault = false;  

        if (this.closeButton) this.closeButton.addEventListener('click', () => this.hide());
        if (this.cancelButton) this.cancelButton.addEventListener('click', () => this.hide());
        if (this.activateButton) {
            console.log("Activate button found:", this.activateButton);
            this.activateButton.addEventListener('click', () => {
                console.log("Activate button clicked!");
                this.handleActivation();
            });
        } else {
            console.error("Activate button not found!");
        }
    }

    async show(streams, username, isShortDefault = false, autoActivate = false, options = {}) {
        this.options = options;
        this.currentUsernameForGroup = username;
        this.currentIsShortDefault = isShortDefault;
        this.activateButton.textContent = options.buttonLabel || translate('streams.activate');
        this.activateButton.disabled = false;

        if (autoActivate) {
            return streams
                .filter(stream => {
                    const status = this.getVideoStatus(stream?.status, stream?.viewers);
                    return !stateManager.isVideoIdAdded(stream.videoId) && isSelectableYouTubeStreamStatus(status);
                })
                .map(stream => ({ ...stream }));
        }
        return new Promise((resolve, reject) => {
            try {
                console.log("Setting up promise in show()");
                this.resolvePromise = resolve;
                this.rejectPromise = reject;
                this.streams = [...streams];
                this.selectedStreams.clear();
                this.streamList.innerHTML = '';

                this.createStreamElements(streams, username).then(() => {
                    if (streams.some(isOwnerDiscoveredYouTubeStream)) this.activateButton.disabled = this.selectedStreams.size === 0;
                    console.log("Stream elements created, showing modal");
                    if (this.modal) this.modal.style.display = 'block';
                }).catch(error => {
                    console.error("Error creating stream elements in modal:", error);
                    this.hide();
                    reject(error);
                });
            } catch (error) {
                console.error("Error in YouTubeStreamSelector show method:", error);
                reject(error);
            }
        });
    }

    isStreamAdded(videoId) {
        return this.options?.isAdded ? this.options.isAdded(videoId) : stateManager.isVideoIdAdded(videoId);
    }

    getVideoStatus(status, viewers) { 
        return getResolvedYouTubeVideoStatus(status, viewers);
    }
    formatViewers(count) { 
        try {
            if (typeof count !== 'number') return "?";
            return new Intl.NumberFormat(document.documentElement.lang || undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(count);
        } catch (e) {
            return "?";
        }
    }
    formatScheduledTime(timeString) {
         try {
            if (!timeString) return "";
            const date = new Date(timeString);
            if (isNaN(date.getTime())) return ""; 

            const locale = document.documentElement.lang || undefined;
            const minutes = Math.round((date.getTime() - Date.now()) / 60000);
            const unit = Math.abs(minutes) >= 1440 ? 'day' : Math.abs(minutes) >= 60 ? 'hour' : 'minute';
            const value = Math.round(minutes / (unit === 'day' ? 1440 : unit === 'hour' ? 60 : 1));
            const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(value, unit);
            return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date) + ' (' + relative + ')';
        } catch (e) {
            console.error("Error formatting scheduled time:", e);
            return ""; 
        }
     }

    async createStreamElements(streams, username, autoSelect = true) {
        if (!this.streamList) return;
        const allStreamsEnded = streams.length && streams.every(stream => {
            const status = this.getVideoStatus(stream?.status, stream?.viewers);
            return status === 'ended';
        });
        if (allStreamsEnded && !this.options?.target) {
            const message = getYouTubeDiscoveryMessage(streams);
            const messageElement = document.createElement('div');
            messageElement.className = 'yt-stream-discovery-message';
            messageElement.textContent = message;
            this.streamList.appendChild(messageElement);
        }
        for (const stream of streams) {
            const isExisting = this.isStreamAdded(stream.videoId);
            if (isExisting) {
                console.log("Video already added:", stream.videoId, stream.title);
                const existingSources = stateManager.getSources({ videoId: stream.videoId });
                console.log("Existing sources:", existingSources);
            }
            const element = document.createElement('div');
            element.className = 'yt-stream-item';
            if (isOwnerDiscoveredYouTubeStream(stream)) element.classList.add('owner-discovered');
            element.dataset.videoId = stream.videoId;
            if (this.options?.target) element.dataset.platform = this.options.target;
            const initialIsShort = typeof stream.isShort === 'boolean' ? stream.isShort : this.currentIsShortDefault;
            console.log(`Stream ${stream.videoId} initial isShort: ${initialIsShort} (detected: ${stream.isShort}, default: ${this.currentIsShortDefault})`);


            const thumbnailUrl = stream.thumbnails?.medium?.url || stream.thumbnails?.default?.url
                || (this.options?.target ? getSourceIconUrl(this.options.target) : 'https://cache.socialstream.ninja/sources/images/youtube.png');
            const status = this.getVideoStatus(stream.status, stream.viewers);
            stream.statusDisplay = status; // Store for later use if needed

            let statusBadge = '';
            if (status === 'upcoming') statusBadge = `<span class="stream-status-badge upcoming">${translate('streams.upcoming')}</span>`;
            else if (status === 'live') statusBadge = `<span class="stream-status-badge live">${translate('streams.live')}</span>`;
            else if (status === 'ended') statusBadge = `<span class="stream-status-badge ended">${translate('streams.ended')}</span>`;
            else if (status === 'unverified') statusBadge = '<span class="stream-status-badge video">Not verified</span>';
            else statusBadge = '<span class="stream-status-badge video">Video</span>';

            const privateStream = isPrivateYouTubeStream(stream, this.options?.target || stream.target || 'youtube');
            const metaBadges = [];
            if (stream.privacyStatus) {
                metaBadges.push(`<span class="yt-stream-meta-badge privacy${privateStream ? ' private-stream' : ''}">${escapeYouTubeHtml(stream.privacyStatus)}</span>`);
            }
            if (isOwnerDiscoveredYouTubeStream(stream)) {
                const chatReady = stream.youtubeChatStatus === 'ready' || !!stream.liveChatId;
                const chatLabel = status === 'unverified' ? 'Chat not verified' : (chatReady ? 'Chat not checked' : translate('streams.chatWaiting'));
                metaBadges.push(`<span class="yt-stream-meta-badge ${chatReady ? 'chat-unchecked' : 'chat-waiting'}">${chatLabel}</span>`);
            }
            const metaBadgeHtml = metaBadges.length ? `<div class="yt-stream-meta-badges">${metaBadges.join('')}</div>` : '';
            const viewerHtml = ("viewers" in stream && typeof stream.viewers === 'number')
                ? `<div class="yt-stream-viewers">${translateTemplate('streams.viewers', { count: this.formatViewers(stream.viewers) })}</div>`
                : '';
            const selectable = !isExisting && isSelectableYouTubeStreamStatus(status);

            element.innerHTML = `
                ${statusBadge}
                <img class="yt-stream-thumbnail" src="${escapeYouTubeHtml(thumbnailUrl)}" alt="Stream thumbnail">
                <div class="yt-stream-info">
                  <div class="yt-stream-title">
                    ${escapeYouTubeHtml(stream.title || 'Live Stream')}
                    <span class="yt-stream-type">${this.options?.target ? escapeYouTubeHtml(this.options.platformLabel) : (initialIsShort ? 'Shorts Live' : 'YouTube Live')}</span>
                  </div>
                  <div class="yt-stream-channel">${escapeYouTubeHtml(stream.channelTitle || username || stream.channelId || '')}</div>
                  ${viewerHtml}
                  ${metaBadgeHtml}
                  ${privateStream ? '<div class="youtube-private-warning">Viewers need an invitation to watch.</div>' : ''}
                  ${isOwnerDiscoveredYouTubeStream(stream) ? `<div class="yt-owner-details">Video ID: ${escapeYouTubeHtml(stream.videoId)} <button type="button" class="yt-copy-details">Copy details</button></div>` : ''}
                  ${status === 'unverified' ? '<div class="yt-stream-discovery-message">YouTube did not return enough video details. Check again shortly.</div>' : ''}
                  ${status === 'upcoming' ? '<div class="stream-scheduled-time">' + this.formatScheduledTime(stream.scheduledStartTime) + '</div>' : ''}
                  ${isExisting ? `<span class="stream-status already-added">${translate('streams.added')}</span>` : ''}
                </div>
                ${this.options?.target ? '' : `<div class="yt-stream-controls">
                  <label class="shorts-toggle-label" title="Mark as YouTube Shorts?">
                    <input type="checkbox" class="shorts-toggle-checkbox" ${initialIsShort ? 'checked' : ''}>
                    <span>Shorts</span>
                  </label>
                </div>`}`;

            if (selectable) {
                element.addEventListener('click', (e) => {
                    if (!e.target.closest('.yt-stream-controls, .yt-copy-details')) {
                        this.toggleStreamSelection(stream.videoId, element);
                    }
                });
                if (this.options?.target) {
                    element.tabIndex = 0;
                    element.setAttribute('role', 'checkbox');
                    element.setAttribute('aria-checked', 'false');
                    element.addEventListener('keydown', e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            this.toggleStreamSelection(stream.videoId, element);
                        }
                    });
                }
            } else {
                element.classList.add(isExisting ? 'already-added' : (status === 'ended' ? 'ended-stream' : 'not-live-stream'));
                if (isExisting) element.title = "This stream is already in your sources list.";
                if (status === 'ended') element.title = "This stream has ended and cannot be added.";
                if (!isExisting && status !== 'ended') element.title = "This video is not currently live or upcoming.";
                if (status === 'unverified') element.title = "YouTube did not return enough video details to verify this broadcast.";
            }

            const copyDetails = element.querySelector('.yt-copy-details');
            if (copyDetails) copyDetails.addEventListener('click', async (event) => {
                event.stopPropagation();
                const details = {
                    videoId: stream.videoId,
                    videoUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(stream.videoId)}`,
                    title: stream.title,
                    channelId: stream.channelId,
                    status: stream.status,
                    privacyStatus: stream.privacyStatus,
                    scheduledStartTime: stream.scheduledStartTime,
                    actualStartTime: stream.actualStartTime,
                    actualEndTime: stream.actualEndTime,
                    ...stream.youtubeDiscoveryDetails
                };
                try {
                    await navigator.clipboard.writeText(JSON.stringify(details, null, 2));
                    copyDetails.textContent = 'Copied';
                } catch (_) {
                    Toast.error('YouTube', 'Could not copy stream details. The video ID is shown in the picker.');
                }
            });

            const checkbox = element.querySelector('.shorts-toggle-checkbox');
            if (checkbox) {
                if (!selectable) checkbox.disabled = true;
                checkbox.addEventListener('change', (e) => {
                    e.stopPropagation();
                    const currentStreamData = this.streams.find(s => s.videoId === stream.videoId);
                    if (currentStreamData) {
                        console.log(`YouTube type changed for ${stream.videoId}: ${currentStreamData.isShort} -> ${checkbox.checked}`);
                        currentStreamData.isShort = checkbox.checked;
                    }

                    const typeLabel = element.querySelector('.yt-stream-type');
                    if (typeLabel) typeLabel.textContent = checkbox.checked ? 'Shorts Live' : 'YouTube Live';
                });
            }
            const shortsLabel = element.querySelector('.shorts-toggle-label');
            if (shortsLabel) shortsLabel.addEventListener('click', (e) => e.stopPropagation());
            this.streamList.appendChild(element);

            if (selectable && autoSelect) {
                const selectableStreams = streams.filter(s => !this.isStreamAdded(s.videoId) && isSelectableYouTubeStreamStatus(this.getVideoStatus(s.status, s.viewers)));
                if (selectableStreams.length === 1) {
                    this.toggleStreamSelection(stream.videoId, element);
                } else if (status === 'live') {
                    this.toggleStreamSelection(stream.videoId, element);
                } else if (status === 'upcoming' && stream.scheduledStartTime) {
                    const startTime = new Date(stream.scheduledStartTime);
                    const now = new Date();
                    const diffMs = startTime - now;
                    const diffMins = diffMs / (1000 * 60);
                    if (diffMins <= 60 && diffMins >= -15) { // Looser range for "soon"
                        this.toggleStreamSelection(stream.videoId, element);
                    }
                }
            }
        }
    }

    toggleStreamSelection(videoId, element) { 
        if (!element || element.classList.contains('already-added') || element.classList.contains('ended-stream') || element.classList.contains('not-live-stream')) return;

        if (this.selectedStreams.has(videoId)) {
            this.selectedStreams.delete(videoId);
            element.classList.remove('selected');
        } else {
            if (this.options?.singleSelect) {
                this.selectedStreams.clear();
                this.streamList.querySelectorAll('.selected').forEach(item => {
                    item.classList.remove('selected');
                    item.setAttribute('aria-checked', 'false');
                });
            }
            this.selectedStreams.add(videoId);
            element.classList.add('selected');
        }
        if (this.options?.target) {
            element.setAttribute('aria-checked', String(this.selectedStreams.has(videoId)));
            this.activateButton.disabled = this.selectedStreams.size === 0;
        }
        if (this.streams.some(isOwnerDiscoveredYouTubeStream)) this.activateButton.disabled = this.selectedStreams.size === 0;
    }

    handleActivation() {
        console.log("handleActivation called, selectedStreams:", this.selectedStreams);
        const result = Array.from(this.selectedStreams).map(videoId => {
            const stream = this.streams.find(s => s.videoId === videoId);
            return stream; 
        });
        console.log("handleActivation result:", result);
        
        // Store the promise resolver before hiding
        const resolver = this.resolvePromise;
        if (this.options?.target) this.resolvePromise = null;
        this.hide(false);
        
        // Now resolve the promise with the result
        if (resolver) {
            console.log("Resolving promise with result");
            resolver(result);
        }
    }

    hide(cancelled = true) {
        if (this.modal) this.modal.style.display = 'none';
        if (this.resolvePromise && cancelled) {
            this.resolvePromise({ cancelled: true }); 
        }
        this.resolvePromise = null;
        this.rejectPromise = null;
    }
}


async function handleYouTubeActivation(username, isShortDefault = false, showPrompts = true, autoActivateAll = false, isChannelName = false, options = {}) {
    const manualTrigger = !!options.manualTrigger;
    let requestIsCurrent = () => true;
    try {
        const groupTargetType = isShortDefault ? 'youtubeshorts' : 'youtube';
        const requestedGroup = options.groupId && typeof stateManager !== 'undefined'
            ? stateManager.getGroup(options.groupId)
            : null;
        if (options.groupId && !requestedGroup) return { type: 'cancelled_or_empty' };
        const discoveryIdentity = requestedGroup ? getYouTubeGroupDiscoveryIdentity(requestedGroup) : null;
        requestIsCurrent = () => !requestedGroup || (stateManager.getGroup(requestedGroup.id) === requestedGroup
            && getYouTubeGroupDiscoveryIdentity(requestedGroup) === discoveryIdentity
            && (!options.requireAutoActivate || requestedGroup.autoActivate));
        const ownerDiscoveryGroup = isYouTubeOwnerDiscoveryGroup(requestedGroup) ? requestedGroup : null;
        const publicState = requestedGroup && !ownerDiscoveryGroup ? getYouTubeGroupDiscoveryState(requestedGroup) : null;
        let lookup = publicState?.resolvedIdentifier || username;
        if (!ownerDiscoveryGroup && !publicState?.resolvedIdentifier && needsPublicYouTubeChannelLookup(username, autoActivateAll && isChannelName)) {
            lookup = await resolvePublicYouTubeIdentifier(username);
            if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
            if (!lookup) return { type: 'no_streams_found', message: YOUTUBE_CHANNEL_LOOKUP_HINT };
            if (publicState) publicState.resolvedIdentifier = lookup;
        }
        console.log("handleYouTubeActivation:", {
            username,
            isShortDefault,
            showPrompts,
            autoActivateAll,
            isChannelName,
            manualTrigger,
            ownerDiscovery: !!ownerDiscoveryGroup
        });
        let combinedStreams = ownerDiscoveryGroup
            ? await fetchYouTubeOwnerStreamsForGroup(ownerDiscoveryGroup)
            : (manualTrigger
                ? await discoverYouTubeStreamsForManualAction(lookup, isShortDefault, isChannelName)
                : await fetchYouTubeLiveStreams(lookup, {
                    isChannelOnly: isChannelName,
                    isUsernameOnly: !isChannelName && !isYouTubeChannelId(lookup),
                    isShortDefault,
                    cacheTtlMs: showPrompts ? 15000 : YOUTUBE_STREAM_DISCOVERY_CACHE_TTL_MS
                }));
        
        if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
        if (manualTrigger && autoActivateAll && !ownerDiscoveryGroup && combinedStreams.length) {
            try {
                combinedStreams = await discoverYouTubeStreamsForManualAction(lookup, isShortDefault, isChannelName, {
                    includePageResults: true,
                    knownStreams: combinedStreams
                });
            } catch (error) {
                console.warn('YouTube channel page check failed; using the streams already found:', error);
            }
            if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
        }
        if (!combinedStreams.length) {
            const message = ownerDiscoveryGroup
                ? getYouTubeOwnerDiscoveryMessage(combinedStreams)
                : getYouTubeDiscoveryMessage(combinedStreams);
            if (showPrompts || manualTrigger) {
                Toast.warning("YouTube", message);
            }
            // Removed throw new Error to allow proceeding if user wants to manually add.
            // The function will return, and if showPrompts is true, it might offer manual add.
            return { type: 'no_streams_found', message };
        }
        
        let group = requestedGroup || stateManager.getGroups().find(g => g.username === username && g.target === groupTargetType);
        let groupId = group ? group.id : null;

        if (!group) {
            console.warn(`Group for ${username} (${groupTargetType}) not found. Creating now.`);
            groupId = stateManager.addGroup({
                target: groupTargetType,
                username: username,
                isChannel: isChannelName,
                autoActivate: autoActivateAll, 
                groupVisible: true, 
                groupMuted: false
            });
            // The groupAdded listener in index.html should handle DOM creation for the group.
            // We might need to wait for the DOM to update if we immediately need the group element.
            await Promise.resolve(); // Allow microtask queue to process (e.g., DOM updates from listeners)
        }
        const parentGroupData = stateManager.getGroup(groupId); 

        for (let stream of combinedStreams) {
            if (typeof stream.isShort !== 'boolean') {
                stream.isShort = isShortDefault; 
            }
            if (ownerDiscoveryGroup) {
                stream.groupId = groupId;
                stream.youtubeDiscoveryMode = 'owner';
                stream.youtubeAuthRef = ownerDiscoveryGroup.youtubeAuthRef;
                stream.channelId = stream.channelId || ownerDiscoveryGroup.channelId;
                stream.channelTitle = stream.channelTitle || ownerDiscoveryGroup.channelTitle || ownerDiscoveryGroup.username;
            }
             // Ensure statusDisplay is set for auto-activation logic
            if (!stream.statusDisplay) {
                stream.statusDisplay = YouTubeStreamSelector.prototype.getVideoStatus(stream.status, stream.viewers);
            }
        }

        if (!autoActivateAll) {
            if (!window.streamSelector) {
                console.log("Creating new YouTubeStreamSelector");
                window.streamSelector = new YouTubeStreamSelector();
            }
            console.log("Calling show() with streams:", combinedStreams.length);
            const selector = window.streamSelector;
            const selectionPromise = selector.show(combinedStreams, username, isShortDefault);
            if (!ownerDiscoveryGroup) {
                const pickerResolver = selector.resolvePromise;
                const pageStatus = document.createElement('div');
                pageStatus.className = 'yt-stream-discovery-message';
                pageStatus.textContent = 'Checking the channel page for more streams...';
                selector.streamList.appendChild(pageStatus);
                discoverYouTubeStreamsForManualAction(lookup, isShortDefault, isChannelName, {
                    includePageResults: true,
                    knownStreams: combinedStreams
                }).then(async streams => {
                    if (!requestIsCurrent() || selector.resolvePromise !== pickerResolver) return;
                    const additional = streams.filter(stream => isSelectableYouTubeStreamStatus(stream.status)
                        && !selector.streams.some(existing => existing.videoId === stream.videoId));
                    selector.streams.push(...additional);
                    // Preserve selections and Shorts edits already made while the page loaded.
                    await selector.createStreamElements(additional, username, false);
                    pageStatus.remove();
                }).catch(error => {
                    console.warn('YouTube channel page check failed:', error);
                    if (!requestIsCurrent() || selector.resolvePromise !== pickerResolver) return;
                    pageStatus.textContent = 'Could not finish checking the channel page. You can still select the streams listed.';
                });
            }
            const selectionResult = await selectionPromise;
            if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
            console.log("show() returned:", selectionResult);

            console.log("Selection result:", selectionResult);
            if (!selectionResult || selectionResult.cancelled || !Array.isArray(selectionResult) || selectionResult.length === 0) {
                console.log("YouTube stream selection cancelled or no streams selected.");
                return { type: 'cancelled_or_empty' };
            }

            let activatedCount = 0;
            let waitingCount = 0;
            for (const selectedStream of selectionResult) { 
                if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
                console.log("Processing selected stream:", selectedStream);
                if (selectedStream && !stateManager.isVideoIdAdded(selectedStream.videoId)) {
                    const sourceElement = await createYouTubeEntry(selectedStream, username, selectedStream.isShort);
                    console.log("Created source element:", sourceElement);
                    if (sourceElement) {
                        const activateButton = sourceElement.querySelector('[data-activatehtml]');
                        // Ensure parentGroupData is available for visibility/mute logic if needed before activation
                        console.log("Checking activation - activateButton:", !!activateButton, "parentGroupData:", !!parentGroupData);
                        if (activateButton && parentGroupData) { 
                            const sourceForActivation = stateManager.getSource(sourceElement.dataset.sourceId);
                            console.log("Source for activation:", sourceForActivation);
                            if (sourceForActivation && sourceForActivation.status !== 'active' && !sourceForActivation.vid && !sourceForActivation.wssId) {
                                const shouldOpenNow = typeof shouldActivateYouTubeStreamNow === 'function'
                                    ? shouldActivateYouTubeStreamNow(selectedStream, parentGroupData)
                                    : true;
                                if (!shouldOpenNow) {
                                    if (typeof setYouTubeSourceWaitingForChat === 'function') {
                                        setYouTubeSourceWaitingForChat(sourceForActivation.id, selectedStream);
                                    }
                                    waitingCount++;
                                    continue;
                                }
                                console.log("Creating window for source");
                                await createWindow(activateButton); 
                                activatedCount++;
                            }
                        } else if (!parentGroupData) {
                            console.warn("Parent group data not found during YouTube activation for:", username);
                        }
                    }
                }
            }
            return {
                type: 'multiple_selected',
                count: activatedCount,
                waitingCount,
                message: waitingCount > 0 ? getYouTubeOwnerNoAutoActivationMessage(selectionResult) : ''
            };
        } else { 
            let activatedCount = 0;
            let waitingCount = 0;
            for (const stream of combinedStreams) {
                if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
                const streamStatus = stream.statusDisplay; // Use pre-calculated statusDisplay
                // Only consider live or upcoming within the next 180 minutes
                if (streamStatus === 'ended') continue;
                let shouldActivate = streamStatus === 'live';
                let shouldAdd = shouldActivate;
                if (!shouldActivate && streamStatus === 'upcoming' && stream.scheduledStartTime) {
                    let startMs = getYouTubeStreamSortTimestamp(stream);
                    if (startMs === Number.MAX_SAFE_INTEGER) continue;
                    const startTime = new Date(startMs);
                    const now = new Date();
                    const diffMs = startTime - now;
                    const diffMins = diffMs / (1000 * 60);
                    const maxFutureMins = ownerDiscoveryGroup ? 24 * 60 : 180;
                    if (diffMins >= -15 && diffMins <= maxFutureMins) {
                        shouldAdd = true;
                        shouldActivate = ownerDiscoveryGroup
                            ? (typeof shouldActivateYouTubeStreamNow === 'function' && shouldActivateYouTubeStreamNow(stream, parentGroupData))
                            : true;
                    }
                } else if (ownerDiscoveryGroup && streamStatus === 'upcoming' && !stream.scheduledStartTime) {
                    shouldAdd = true;
                    shouldActivate = typeof shouldActivateYouTubeStreamNow === 'function' && shouldActivateYouTubeStreamNow(stream, parentGroupData);
                }
                if (!shouldAdd) continue;

                if (!stateManager.isVideoIdAdded(stream.videoId)) {
                    // Create the source and activate it
                    const sourceElement = await createYouTubeEntry(stream, username, stream.isShort, autoActivateAll);
                    if (sourceElement) {
                        const activateButton = sourceElement.querySelector('[data-activatehtml]');
                        if (activateButton && parentGroupData) {
                            const sourceForActivation = stateManager.getSource(sourceElement.dataset.sourceId);
                            if (sourceForActivation && sourceForActivation.status !== 'active' && !sourceForActivation.vid && !sourceForActivation.wssId) {
                                const shouldOpenNow = shouldActivate && (typeof shouldActivateYouTubeStreamNow !== 'function' || shouldActivateYouTubeStreamNow(stream, parentGroupData));
                                if (!shouldOpenNow) {
                                    if (typeof setYouTubeSourceWaitingForChat === 'function') {
                                        setYouTubeSourceWaitingForChat(sourceForActivation.id, stream);
                                    }
                                    waitingCount++;
                                    continue;
                                }
                                await createWindow(activateButton);
                                activatedCount++;
                            }
                        }
                    }
                } else {
                    // Already added: try to activate the existing source via UI button if not open
                    const existingSource = stateManager.getSources().find(s => s.videoId === stream.videoId);
                    if (existingSource && existingSource.status !== 'active' && !existingSource.vid && !existingSource.wssId) {
                        try {
                            if (typeof getYouTubeStreamMetadataUpdates === 'function') {
                                const updates = getYouTubeStreamMetadataUpdates(stream, parentGroupData);
                                if (Object.keys(updates).length) {
                                    stateManager.updateSource(existingSource.id, updates);
                                }
                            }
                            const shouldOpenNow = shouldActivate && (typeof shouldActivateYouTubeStreamNow !== 'function' || shouldActivateYouTubeStreamNow(stream, parentGroupData));
                            if (!shouldOpenNow) {
                                if (typeof setYouTubeSourceWaitingForChat === 'function') {
                                    setYouTubeSourceWaitingForChat(existingSource.id, stream);
                                }
                                waitingCount++;
                                continue;
                            }
                            // Ensure DOM element exists
                            let sourceElement = document.querySelector(`[data-source-id="${existingSource.id}"]`);
                            if (!sourceElement) {
                                sourceElement = createSourceElement(existingSource.id);
                                const groupElement = document.querySelector(`[data-group-id="${parentGroupData?.id}"]`);
                                const streamsContainer = groupElement?.querySelector('.stream-group');
                                if (sourceElement && streamsContainer) streamsContainer.appendChild(sourceElement);
                            }
                            const activateButton = sourceElement?.querySelector('[data-activatehtml]');
                            if (activateButton) {
                                const winId = await createWindow(activateButton);
                                if (winId) activatedCount++;
                            }
                        } catch (e) {
                            console.warn('Failed to activate existing YouTube source for', username, e);
                        }
                    }
                }
            }
            const emptyAutoMessage = activatedCount === 0
                ? (ownerDiscoveryGroup ? getYouTubeOwnerNoAutoActivationMessage(combinedStreams) : getYouTubeNoAutoActivationMessage(combinedStreams))
                : '';
            if (activatedCount === 0 && (showPrompts || manualTrigger)) {
                Toast.info("YouTube", emptyAutoMessage);
            }
            return { type: 'multiple_auto', count: activatedCount, waitingCount, message: emptyAutoMessage };
        }
    } catch (error) {
        if (!requestIsCurrent()) return { type: 'cancelled_or_empty' };
        console.error("Error in handleYouTubeActivation for " + username + ":", error);
        if (isYouTubeOwnerAuthError(error)) {
            const authMessage = 'YouTube sign-in expired or is unavailable. Use Manage sign-in to reconnect this channel.';
            if (showPrompts || manualTrigger) {
                Toast.warning('YouTube Sign-In', authMessage);
            }
            return { type: 'auth_error', message: authMessage };
        }
        if (isYouTubeDiscoveryNetworkError(error)) {
            const networkMessage = translateYouTubeMessage(
                'youtube.discovery.networkRetry',
                'Temporary YouTube network issue.'
            );
            if (showPrompts || manualTrigger) {
                Toast.warning("YouTube Network", networkMessage);
            }
            return { type: 'network_error', message: networkMessage };
        }
        if (showPrompts && error.message && !error.message.includes("No video ID found") && !error.message.includes("User cancelled")) {
            // Check if ipcRenderer and window.confirm are available
            if (typeof ipcRenderer !== 'undefined' && ipcRenderer && typeof window.confirm === 'function') {
                 const manual = window.confirm(
                    `⚠️ Error during YouTube stream discovery for ${username}.\n\n` +
                    "Would you like to manually add a stream by URL or Video ID instead?"
                );
                if (manual) await newOtherSourcePrompt(isShortDefault ? 'youtubeshorts' : 'youtube');
            } else {
                Toast.error("YouTube Error", `Error discovering streams for ${username}. Try adding manually.`);
            }
        }
        // Do not re-throw error if we handled it with a prompt or if it was a known non-error condition
        if (!(error.message && (error.message.includes("No video ID found") || error.message.includes("User cancelled")))) {
           // throw error; // Re-throw only if it's an unexpected error
        }
        return { type: 'error', message: error.message };
    }
}


class YouTubeStatusManager {
    constructor() {
        if (YouTubeStatusManager.instance) {
            return YouTubeStatusManager.instance;
        }
        this.cleanupInterval = null;
        this.initialized = false;
        this.init(); // Call init, it will retry if stateManager not ready
        YouTubeStatusManager.instance = this;
    }

    init() {
        if (this.initialized) return;
        // Wait for stateManager to be initialized
        if (!stateManager || !stateManager.initialized) {
            console.log("YouTubeStatusManager: stateManager not ready, retrying init in 200ms.");
            setTimeout(() => this.init(), 200);
            return;
        }
        console.log("YouTubeStatusManager initializing with stateManager...");
        this.settingsChanged(); 
        this.initialized = true;
    }
    
    settingsChanged(updates = null) {
        // Ensure stateManager and its global state are available
        if (!stateManager || !stateManager.state || !stateManager.state.global) {
            console.warn("YouTubeStatusManager: stateManager or global state not available for settingsChanged. Will retry.");
            // If called too early (e.g. by globalUpdated before full init), defer.
            if (!this.initialized) { // Only defer if not yet fully initialized
                 setTimeout(() => this.settingsChanged(updates), 500);
            }
            return;
        }

        const globalState = stateManager.state.global;
        // Hard-disable runtime scheduled checks regardless of saved flags
        this.checkInterval = null;
        this.autoCleanupEnabled = false;
        this.autoAddEnabled = false;

        this.stopScheduledChecks();
        console.log("YouTubeStatusManager: Scheduled checks are disabled by configuration.");
    }

    async periodicCheck() {
        console.log("YouTubeStatusManager: Performing periodic check for all groups.");
        const youtubeGroups = stateManager.getGroups().filter(g => g.target === "youtube" || g.target === "youtubeshorts");

        for (const group of youtubeGroups) {
            const username = group.username;
            const target = group.target;
            const isDefaultShorts = target === "youtubeshorts";
            const isChannel = group.isChannel;
            if (!username) continue;

            try {
                const liveStreams = await fetchYouTubeLiveStreams(username, { isChannelOnly: isChannel, isUsernameOnly: !isChannel && !isYouTubeChannelId(username) });

                if (this.autoAddEnabled) {
                    for (const stream of liveStreams) {
                        // Ensure stream.status is valid before checking
                        if (stream.status === 'live' && !stateManager.isVideoIdAdded(stream.videoId)) {
                            Toast.info("YouTube Sync", `Auto-adding new live stream "${stream.title}" for ${username}`);
                            const isStreamShort = typeof stream.isShort === 'boolean' ? stream.isShort : isDefaultShorts;
                            const newEntryElement = await createYouTubeEntry(stream, username, isStreamShort); 
                            if (newEntryElement) {
                                const activateBtn = newEntryElement.querySelector('[data-activatehtml]');
                                if (activateBtn) {
                                    const sourceData = stateManager.getSource(newEntryElement.dataset.sourceId);
                                    if (sourceData && group.autoActivate && !sourceData.vid && !sourceData.wssId) { 
                                         await createWindow(activateBtn); 
                                    }
                                }
                            }
                        }
                    }
                }

                // Runtime auto-cleanup disabled by design to preserve quota
            } catch (error) {
                console.warn(`Error during YouTube sync for ${username}:`, error);
            }
        }
    }

    startScheduledChecks() { 
        if (this.cleanupInterval) clearInterval(this.cleanupInterval); 
        if (this.checkInterval && this.checkInterval > 0) { // Ensure interval is valid
            this.cleanupInterval = setInterval(() => this.periodicCheck(), this.checkInterval);
            console.log(`YouTubeStatusManager: Scheduled checks started (Interval: ${this.checkInterval / 1000}s). Auto-add: ${this.autoAddEnabled}, Auto-cleanup: ${this.autoCleanupEnabled}`);
        } else {
            console.warn(`YouTubeStatusManager: Invalid checkInterval (${this.checkInterval}), scheduled checks not started.`);
        }
    }
    stopScheduledChecks() { 
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
            console.log("YouTubeStatusManager: Scheduled checks stopped.");
        }
    }

    showGlobalSettingsModal() {
        Toast.info("YouTube Auto-Discovery", "Use Auto-activate on each YouTube group to discover live streams. Global sync and cleanup settings are no longer supported.");
    }

}
YouTubeStatusManager.instance = null;

async function customPrompt(sources) { 
    return new Promise((resolve, reject) => {
        const modal = document.getElementById("modal");
        if (!modal) { reject(new Error("Modal element not found for customPrompt")); return; }

        const dropdown = modal.querySelector("[data-type='dropdown']");
        const submitButton = modal.querySelector("[data-type='submit']");
        const cancelButton = modal.querySelector("[data-type='cancel']");

        if (!dropdown || !submitButton || !cancelButton) {
            reject(new Error("Modal components not found for customPrompt"));
            return;
        }

        sources.sort();
        dropdown.innerHTML = ""; 
        sources.forEach(source => {
            const option = document.createElement("option");
            option.value = source; 
            option.textContent = source.replace("sources/","").replace(".js",""); 
            dropdown.appendChild(option);
        });

        modal.classList.remove("hidden");

        const handleSubmit = () => {
            modal.classList.add("hidden");
            cleanup();
            resolve(dropdown.value); 
        };
        const handleCancel = () => {
            modal.classList.add("hidden");
            cleanup();
            reject(new Error("User cancelled custom prompt.")); 
        };
        const cleanup = () => {
            submitButton.removeEventListener('click', handleSubmit);
            cancelButton.removeEventListener('click', handleCancel);
        };

        submitButton.addEventListener('click', handleSubmit, { once: true });
        cancelButton.addEventListener('click', handleCancel, { once: true });
    });
}
function searchWithContext(text, searchTerm, contextLength = 20) { 
    const regex = new RegExp(`(.{0,${contextLength}})${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(.{0,${contextLength}})`, 'gi');
    const matches = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
        const [fullMatch, before, after] = match;
        const start = Math.max(0, match.index - contextLength);
        const end = Math.min(text.length, regex.lastIndex + contextLength);
        matches.push({
            before: text.slice(start, match.index).padStart(contextLength, ' '),
            term: match[0].substring(before.length, match[0].length - after.length), 
            after: after.padEnd(contextLength, ' '),
            fullContext: text.slice(start, end)
        });
    }
    matches.forEach((result, index) => { 
        console.log(`Context Match ${index + 1}:`);
        console.log(`${result.before}[${result.term}]${result.after}`);
    });
    return matches;
}
function decodeUnicodeEscapes(str) { 
    if (!str || typeof str !== 'string') return str;
    return str.replace(/\\u([0-9a-fA-F]{4})/g, (match, hex) => {
        return String.fromCharCode(parseInt(hex, 16));
    });
}

function extractYouTubeInitialDataFromHtml(htmlData, variable = 'ytInitialData') {
    if (!htmlData || typeof htmlData !== 'string') return null;
    const markers = [variable + '"] = ', variable + "'] = ", 'var ' + variable + ' = ', variable + ' = '];
    let jsonStart = -1;
    for (const marker of markers) {
        const markerIndex = htmlData.indexOf(marker);
        if (markerIndex !== -1) {
            jsonStart = htmlData.indexOf('{', markerIndex + marker.length);
            break;
        }
    }
    if (jsonStart === -1) return null;

    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let index = jsonStart; index < htmlData.length; index++) {
        const char = htmlData[index];
        if (escaped) {
            escaped = false;
            continue;
        }
        if (char === '\\' && inString) {
            escaped = true;
            continue;
        }
        if (char === '"') {
            inString = !inString;
            continue;
        }
        if (inString) continue;
        if (char === '{') {
            depth++;
        } else if (char === '}') {
            depth--;
            if (depth === 0) {
                try {
                    return JSON.parse(htmlData.slice(jsonStart, index + 1));
                } catch (e) {
                    console.error("Error parsing " + variable + ":", e);
                    return null;
                }
            }
        }
    }
    return null;
}

function normalizeYouTubeLookupText(value) {
    return String(value || '').replace(/^@+/, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function getYouTubeFormattedText(value) {
    if (!value || typeof value !== 'object') return '';
    if (typeof value.simpleText === 'string') return value.simpleText;
    if (Array.isArray(value.runs)) {
        return value.runs.map(run => run && run.text ? run.text : '').join('');
    }
    return '';
}

function collectYouTubeChannelCandidates(node, candidates = []) {
    if (!node || typeof node !== 'object') return candidates;
    if (node.channelRenderer && typeof node.channelRenderer === 'object') {
        const renderer = node.channelRenderer;
        candidates.push({
            channelId: renderer.channelId || null,
            title: getYouTubeFormattedText(renderer.title),
            handle: getYouTubeFormattedText(renderer.subscriberCountText || renderer.videoCountText),
            url: renderer.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url || null
        });
    }
    Object.keys(node).forEach(key => {
        const value = node[key];
        if (value && typeof value === 'object') {
            if (Array.isArray(value)) {
                value.forEach(item => collectYouTubeChannelCandidates(item, candidates));
            } else {
                collectYouTubeChannelCandidates(value, candidates);
            }
        }
    });
    return candidates;
}

function collectYouTubeVideoRenderers(node, videos = []) {
    if (!node || typeof node !== 'object') return videos;
    if (node.videoRenderer && typeof node.videoRenderer === 'object') {
        videos.push({ type: 'videoRenderer', renderer: node.videoRenderer });
    }
    if (node.lockupViewModel && typeof node.lockupViewModel === 'object') {
        videos.push({ type: 'lockupViewModel', renderer: node.lockupViewModel });
    }
    Object.keys(node).forEach(key => {
        const value = node[key];
        if (value && typeof value === 'object') {
            if (Array.isArray(value)) {
                value.forEach(item => collectYouTubeVideoRenderers(item, videos));
            } else {
                collectYouTubeVideoRenderers(value, videos);
            }
        }
    });
    return videos;
}

function extractLockupThumbnails(lockup) {
    const sources = lockup?.contentImage?.thumbnailViewModel?.image?.sources;
    if (!Array.isArray(sources)) return null;
    const result = {};
    sources.forEach((thumb, index) => {
        if (!thumb || !thumb.url) return;
        let sizeName = `custom${index}`;
        if (thumb.width === 120) sizeName = 'default';
        else if (thumb.width === 320 || thumb.width === 336) sizeName = 'medium';
        else if (thumb.width === 480) sizeName = 'high';
        else if (thumb.width === 640) sizeName = 'standard';
        else if (thumb.width === 1280 && thumb.height === 720) sizeName = 'maxres';
        result[sizeName] = { url: thumb.url, width: thumb.width, height: thumb.height };
    });
    return Object.keys(result).length ? result : null;
}

function getLockupScheduledStartTime(textValues) {
    const scheduledText = textValues.find(text => /^scheduled for\s+/i.test(text));
    if (!scheduledText) return null;
    const time = scheduledText.replace(/^scheduled for\s+/i, '').trim();
    // Public discovery requests UTC. YouTube omits the zone on its English AM/PM labels.
    const parsed = Date.parse(/[ap]m$/i.test(time) ? time + ' UTC' : time);
    return Number.isNaN(parsed) ? null : parsed;
}

function getVideoStatusFromLockup(lockup, metadataRows) {
    const overlays = lockup.contentImage?.thumbnailViewModel?.overlays;
    const hasLiveBadge = overlays?.some(overlay => overlay?.thumbnailBottomOverlayViewModel?.badges?.some(
        badge => badge?.thumbnailBadgeViewModel?.badgeStyle === 'THUMBNAIL_OVERLAY_BADGE_STYLE_LIVE'
    ));
    // YouTube puts viewer counts and broadcast dates in metadata rows. Titles can contain the same words.
    const textValues = metadataRows.flatMap(row => (row?.metadataParts || []).map(part => part?.text?.content || ''));
    const isEnded = textValues.some(text => /^(streamed|premiered)\b/i.test(text));
    const isUpcoming = textValues.some(text => /^(?:upcoming$|scheduled for\s|[\d.,]+[KMB]?\s+waiting$)/i.test(text));
    const isLive = hasLiveBadge || textValues.some(text => /^(?:live(?: now)?|[\d.,]+[KMB]?\s+watching(?: now)?)$/i.test(text));
    return {
        status: isLive ? 'live' : isUpcoming ? 'upcoming' : isEnded ? 'ended' : 'video',
        scheduledStartTime: getLockupScheduledStartTime(textValues)
    };
}

function getVideoStatusFromAnyRenderer(videoEntry, fallbackRendererStatus) {
    if (!videoEntry || !videoEntry.renderer) return null;
    if (videoEntry.type === 'videoRenderer') {
        return fallbackRendererStatus(videoEntry.renderer);
    }
    const lockup = videoEntry.renderer;
    if (lockup.contentType && lockup.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') return null;
    const metadataRows = lockup.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows || [];
    if (metadataRows.some(row => row?.badges?.some(badge => badge?.badgeViewModel?.badgeStyle === 'BADGE_MEMBERS_ONLY'))) {
        return null;
    }
    const command = lockup.rendererContext?.commandContext?.onTap?.innertubeCommand;
    const videoId = lockup.contentId || command?.watchEndpoint?.videoId;
    if (typeof videoId !== 'string' || !/^[\w-]{11}$/.test(videoId)) return null;
    const status = getVideoStatusFromLockup(lockup, metadataRows);
    return {
        videoId,
        title: lockup?.metadata?.lockupMetadataViewModel?.title?.content || '',
        description: null,
        thumbnails: extractLockupThumbnails(lockup),
        tags: [],
        categoryId: null,
        defaultLanguage: null,
        defaultAudioLanguage: null,
        isShort: command?.commandMetadata?.webCommandMetadata?.url?.startsWith('/shorts/') === true,
        viewers: null,
        status: status.status,
        statusDisplay: status.status,
        scheduledStartTime: status.scheduledStartTime,
        actualStartTime: null,
        actualEndTime: null,
        channelId: null,
        channelTitle: null
    };
}

function selectYouTubeChannelCandidate(candidates, identifier) {
    if (!Array.isArray(candidates) || !candidates.length) return null;
    const query = normalizeYouTubeLookupText(identifier);
    if (!query) return null;
    const handleMatches = candidates.filter(candidate =>
        normalizeYouTubeLookupText(candidate.handle) === query
        || normalizeYouTubeLookupText(getYouTubeChannelUrlIdentifier(candidate.url)) === query);
    const matches = handleMatches.length ? handleMatches
        : candidates.filter(candidate => normalizeYouTubeLookupText(candidate.title) === query);
    const uniqueMatches = new Map(matches.map(candidate => [candidate.channelId || candidate.url, candidate]));
    return uniqueMatches.size === 1 ? uniqueMatches.values().next().value : null;
}

function getYouTubeChannelUrlIdentifier(channelUrl) {
    if (!channelUrl) return '';
    try {
        const parts = new URL(channelUrl, 'https://www.youtube.com').pathname.split('/').filter(Boolean);
        const identifier = ['channel', 'c', 'user'].includes(parts[0]) ? parts[1] : parts[0];
        // Compare the entire decoded handle, including non-ASCII characters.
        return decodeURIComponent(identifier || '');
    } catch (_) {
        return '';
    }
}

function matchesYouTubeChannelPage(fetchUrl, channelId, channelUrls) {
    if (!channelId) return false;
    const requested = getYouTubeChannelUrlIdentifier(fetchUrl);
    if (isYouTubeChannelId(requested)) return requested === channelId;
    return channelUrls.some(url => url && normalizeYouTubeLookupText(getYouTubeChannelUrlIdentifier(url))
        === normalizeYouTubeLookupText(requested));
}

function normalizeYouTubeChannelIdentifier(identifier) {
    let normalized = String(identifier || '').trim();
    if (!normalized) return '';
    if (normalized.startsWith('/')) {
        normalized = `https://www.youtube.com${normalized}`;
    }
    try {
        const parsed = parseYoutubeUrl(normalized);
        if (parsed?.type === 'channel_id' && parsed.id) return parsed.id;
        if (parsed?.username) return parsed.username;
        const url = new URL(normalized);
        const pathParts = url.pathname.split('/').filter(Boolean);
        if (pathParts[0] === 'channel' && pathParts[1]) return pathParts[1];
        if (pathParts[0] && pathParts[0].startsWith('@')) return pathParts[0];
        if ((pathParts[0] === 'c' || pathParts[0] === 'user') && pathParts[1]) return `${pathParts[0]}/${pathParts[1]}`;
    } catch (_) {}
    return normalized;
}

function isYouTubeChannelId(identifier) {
    return /^(?:UC|HC|UU)[\w-]{22}$/.test(identifier);
}

function shouldResolveYouTubeChannelBySearch(identifier) {
    const normalized = normalizeYouTubeChannelIdentifier(identifier);
    if (!normalized) return false;
    return !(
        isYouTubeChannelId(normalized) ||
        normalized.startsWith('@') ||
        normalized.startsWith('channel/') ||
        normalized.startsWith('c/') ||
        normalized.startsWith('user/')
    );
}

function needsPublicYouTubeChannelLookup(identifier, byName) {
    return /^(?:c|user)\//.test(normalizeYouTubeChannelIdentifier(identifier))
        || (byName && shouldResolveYouTubeChannelBySearch(identifier));
}

function buildYouTubeChannelScrapeUrl(identifier, alt = false) {
    const normalized = normalizeYouTubeChannelIdentifier(identifier);
    if (!normalized) return '';
    const section = alt ? 'live' : 'streams';
    if (isYouTubeChannelId(normalized)) {
        return `https://www.youtube.com/channel/${encodeURIComponent(normalized)}/${section}`;
    }
    if (normalized.startsWith('channel/')) {
        return `https://www.youtube.com/${normalized.split('/').map(encodeURIComponent).join('/')}/${section}`;
    }
    if (normalized.startsWith('c/') || normalized.startsWith('user/')) {
        return `https://www.youtube.com/${normalized.split('/').map(encodeURIComponent).join('/')}/${section}`;
    }
    if (/\s/.test(normalized)) {
        return '';
    }
    const handle = normalized.startsWith('@') ? normalized : '@' + normalized;
    return `https://www.youtube.com/${encodeURI(handle)}/${section}`;
}

function getYouTubeDiscoveryFetchHeaders() {
    return {
        'Accept-Language': YT_ACCEPT_LANGUAGE,
        'User-Agent': config?.global?.userAgent || getDefaultConfig().global.userAgent,
        'Cookie': 'SOCS=CAESNQgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjMxMTE0LjAzX3AwGgJlbiADGgYIgObvqgY; CONSENT=YES+ regione.lang; PREF=tz=UTC'
    };
}

const youtubePageRetryTimes = new Map();
const YOUTUBE_PAGE_RETRY_STORAGE = 'youtubePageRetryTimes';
try {
    for (const [url, until] of JSON.parse(localStorage.getItem(YOUTUBE_PAGE_RETRY_STORAGE) || '[]')) {
        if (Number.isSafeInteger(until) && until > Date.now()) youtubePageRetryTimes.set(url, until);
    }
} catch (_) { /* Storage may be unavailable. */ }

async function fetchYouTubeDiscoveryHtml(fetchUrl) {
    const retryAt = youtubePageRetryTimes.get(fetchUrl);
    if (retryAt > Date.now()) {
        throw Object.assign(new Error('YouTube asked SSApp to retry this page later.'), {
            code: 'SSAPP_YOUTUBE_DISCOVERY_NETWORK', temporaryHttpError: true, retryAt
        });
    }
    if (retryAt) youtubePageRetryTimes.delete(fetchUrl);
    const response = await ipcRenderer.invoke('nodefetch', {
        url: fetchUrl,
        youtubeDiscovery: true,
        headers: getYouTubeDiscoveryFetchHeaders(),
        timeout: 15000
    });
    if ([429, 500, 502, 503, 504].includes(response?.status)) {
        const raw = String(response.headers?.['retry-after'] || '').trim();
        const now = Date.now();
        const until = /^\d+$/.test(raw) ? now + Number(raw) * 1000 : (/[a-z]/i.test(raw) ? Date.parse(raw) : NaN);
        const retryAt = Number.isSafeInteger(until) && until > now ? until : 0;
        if (retryAt) {
            for (const [url, expires] of youtubePageRetryTimes) {
                if (expires <= now) youtubePageRetryTimes.delete(url);
            }
            youtubePageRetryTimes.set(fetchUrl, retryAt);
            try { localStorage.setItem(YOUTUBE_PAGE_RETRY_STORAGE, JSON.stringify([...youtubePageRetryTimes])); } catch (_) { }
        }
        throw Object.assign(new Error(`YouTube temporarily refused the page request (HTTP ${response.status}).`), {
            code: 'SSAPP_YOUTUBE_DISCOVERY_NETWORK', temporaryHttpError: true, retryAt
        });
    }
    if (isYouTubeTransientNetworkError(response)) {
        throw createYouTubeDiscoveryNetworkError(fetchUrl, response);
    }
    if (response?.status && response.status >= 400) {
        console.warn(`YouTube discovery fetch returned HTTP ${response.status}:`, fetchUrl);
    }
    const htmlData = response?.data || response;
    return typeof htmlData === 'string' ? htmlData : '';
}

async function hasPublicYouTubeBroadcastEnded(videoId) {
    const html = await fetchYouTubeDiscoveryHtml('https://www.youtube.com/watch?v=' + encodeURIComponent(videoId));
    const player = extractYouTubeInitialDataFromHtml(html, 'ytInitialPlayerResponse');
    if (player?.videoDetails?.videoId !== videoId) return false;
    const broadcast = player.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
    if (!broadcast?.endTimestamp || broadcast.isLiveNow || player.videoDetails.isLive || player.videoDetails.isUpcoming) return false;
    const endedAt = Date.parse(broadcast.endTimestamp);
    return endedAt <= Date.now() && (!broadcast.startTimestamp || Date.parse(broadcast.startTimestamp) <= endedAt);
}

async function resolvePublicYouTubeIdentifier(identifier) {
    const alias = normalizeYouTubeChannelIdentifier(identifier).match(/^(c|user)\/([^/]+)$/);
    if (alias) {
        // Legacy aliases need not match today's handle. YouTube supplies the owner on the channel page.
        const html = await fetchYouTubeDiscoveryHtml(`https://www.youtube.com/${alias[1]}/${encodeURIComponent(alias[2])}`);
        const id = extractYouTubeInitialDataFromHtml(html)?.metadata?.channelMetadataRenderer?.externalId;
        return isYouTubeChannelId(id) ? id : '';
    }
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(identifier)}&sp=EgIQAg%253D%253D`;
    console.log("Resolving YouTube channel by search:", searchUrl);
    const searchHtml = await fetchYouTubeDiscoveryHtml(searchUrl);
    const searchData = extractYouTubeInitialDataFromHtml(searchHtml);
    const candidates = collectYouTubeChannelCandidates(searchData);
    const selected = selectYouTubeChannelCandidate(candidates, identifier);
    return selected?.channelId || normalizeYouTubeChannelIdentifier(selected?.url);
}

async function fetchYouTubeStreamsFromPages(identifier, options = {}) {
    if (needsPublicYouTubeChannelLookup(identifier, options.forceSearch)) {
        identifier = await resolvePublicYouTubeIdentifier(identifier);
        if (!identifier) return [];
    }
    let listed = [], listingError;
    try {
        listed = await fetchYoutube(identifier, false) || [];
    } catch (error) {
        // Manual discovery reports a timeout immediately so the user can select an existing API result.
        if (!options.retryListingError || error.temporaryHttpError) throw error;
        listingError = error;
    }
    const eligible = options.eligible || (stream => isSelectableYouTubeStreamStatus(stream.status));
    const hasEligibleListing = listed.some(eligible);
    if (hasEligibleListing && (!options.checkForLive || listed.some(stream => stream.status === 'live' && eligible(stream)))) {
        return listed;
    }

    // A channel can list its next waiting room while /live is already showing a different broadcast.
    let fallback;
    try {
        fallback = await fetchYoutube(identifier, true) || [];
    } catch (error) {
        if (hasEligibleListing) return listed;
        throw error;
    }
    if (hasEligibleListing) {
        const confirmed = fallback.filter(stream => (stream.status === 'live' && eligible(stream))
            || (stream.status === 'ended' && listed.some(row => row.videoId === stream.videoId)));
        const updatedIds = new Set(confirmed.map(stream => stream.videoId));
        return [...confirmed, ...listed.filter(stream => !updatedIds.has(stream.videoId))];
    }
    if (fallback.some(eligible)) return fallback;
    if (listingError && !fallback.length) throw listingError;
    if (!listed.length) return fallback;
    return listed;
}

function isEligiblePublicYouTubeStream(stream, maxFutureMinutes) {
    return stream.status === 'live' || (stream.status === 'upcoming' && !!stream.scheduledStartTime
        && isYouTubeStreamWithinWindow(stream, maxFutureMinutes));
}

async function fetchPublicYouTubeGroupStreams(identifier, shorts, maxFutureMinutes) {
    const eligible = stream => (typeof stream.isShort !== 'boolean' || stream.isShort === shorts)
        && isEligiblePublicYouTubeStream(stream, maxFutureMinutes);
    const listed = await fetchYouTubeStreamsFromPages(identifier, { eligible, checkForLive: true, retryListingError: true });
    return mergeYouTubeStreams([], listed, shorts);
}

async function fetchYoutube(username, alt = false, options = {}) {
    function getVideoStatusFromRenderer(data) {
        if (data.badges?.some(badge => badge?.metadataBadgeRenderer?.style === 'BADGE_STYLE_TYPE_MEMBERS_ONLY')) {
            return null;
        }
			  const isLiveNow = checkIsLiveNow(data);
			  const isUpcoming = checkIsUpcoming(data);
			  const isEnded = checkIsEnded(data);
			  let streamStatus = isLiveNow ? 'live' : isUpcoming ? 'upcoming' : isEnded ? 'ended' : 'video';

			  return {
				videoId: data.videoId,
				title: data.title?.runs?.[0]?.text || data.title?.simpleText || '',
				description: data.descriptionSnippet?.runs?.[0]?.text || null,
				thumbnails: extractThumbnails(data.thumbnail?.thumbnails),
				tags: [], 
				categoryId: null,
				defaultLanguage: null,
				defaultAudioLanguage: null,
				isShort: data.navigationEndpoint?.commandMetadata?.webCommandMetadata?.url?.includes("/shorts/"), 
				viewers: extractViewerCount(data),
				status: streamStatus, // This is the crucial status for filtering
                statusDisplay: streamStatus, // Explicitly set for consistency
				scheduledStartTime: data.upcomingEventData?.startTime || null, 
				actualStartTime: null, 
				actualEndTime: null,
				channelId: data.ownerText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId
                    || data.longBylineText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId
                    || data.shortBylineText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId
                    || data.channelThumbnailSupportedRenderers?.channelThumbnailWithLinkRenderer?.navigationEndpoint?.browseEndpoint?.browseId || null,
				channelTitle: data.ownerText?.runs?.[0]?.text || data.longBylineText?.runs?.[0]?.text || null,
				queryIdentifier: username 
			  };
		}
		function extractViewerCount(data) {
			  if (data.viewCountText?.runs) { 
				const viewText = data.viewCountText.runs.map(r => r.text).join('').replace(/[^0-9.,KMB]/gi, '');
                return parseHumanReadableNumber(viewText);
			  }
			  if (data.viewCountText?.simpleText) { 
				const views = data.viewCountText.simpleText.replace(/[^0-9.,KMB]/gi, '');
				return parseHumanReadableNumber(views);
			  }
              if (data.shortViewCountText?.simpleText) { 
                const views = data.shortViewCountText.simpleText.replace(/[^0-9.,KMB]/gi, '');
                return parseHumanReadableNumber(views);
              }
               if (data.shortViewCountText?.accessibility?.accessibilityData?.label) { 
                const views = data.shortViewCountText.accessibility.accessibilityData.label.replace(/[^0-9.,KMB]/gi, '');
                return parseHumanReadableNumber(views);
              }
			  return null;
		}
        function parseHumanReadableNumber(numStr) {
            if (!numStr) return null;
            numStr = numStr.toUpperCase();
            let multiplier = 1;
            if (numStr.endsWith('K')) { multiplier = 1000; numStr = numStr.slice(0, -1); }
            else if (numStr.endsWith('M')) { multiplier = 1000000; numStr = numStr.slice(0, -1); }
            else if (numStr.endsWith('B')) { multiplier = 1000000000; numStr = numStr.slice(0, -1); }
            const num = parseFloat(numStr.replace(/,/g, ''));
            return isNaN(num) ? null : Math.round(num * multiplier);
        }
		function extractThumbnails(thumbnails) {
			  if (!thumbnails || !Array.isArray(thumbnails)) return null;
			  const result = {};
			  thumbnails.forEach((thumb, index) => {
                  let sizeName = `custom${index}`;
                  if (thumb.width === 120) sizeName = 'default';
                  else if (thumb.width === 320 || thumb.width === 336) sizeName = 'medium'; 
                  else if (thumb.width === 480) sizeName = 'high';
                  else if (thumb.width === 640) sizeName = 'standard';
                  else if (thumb.width === 1280 && thumb.height === 720) sizeName = 'maxres'; 

				result[sizeName] = { url: thumb.url, width: thumb.width, height: thumb.height };
			  });
			  return result;
		}
		function checkIsLiveNow(data) {
			  const badges = data.badges || [];
			  const hasLiveBadge = badges.some(badge => badge.metadataBadgeRenderer?.style?.includes('BADGE_STYLE_TYPE_LIVE_NOW'));
			  const hasUpcomingBadge = badges.some(badge => badge.metadataBadgeRenderer?.label === 'UPCOMING'); 
			  if (hasUpcomingBadge) return false;

			  const hasLiveThumbnailOverlay = data.thumbnailOverlays?.some(overlay => overlay.thumbnailOverlayTimeStatusRenderer?.style === 'LIVE');
			  const isStreamingText = data.viewCountText?.runs?.some(run => run.text?.toLowerCase().includes('watching'));
              const shortViewCountIsLive = data.shortViewCountText?.runs?.some(run => run.text?.toLowerCase().includes('watching'));
			  return hasLiveBadge || hasLiveThumbnailOverlay || isStreamingText || shortViewCountIsLive;
		}
		function checkIsUpcoming(data) {
			  const hasUpcomingEventData = !!data.upcomingEventData?.startTime;
			  const hasPremiereBadge = data.badges?.some(badge => badge.metadataBadgeRenderer?.label === 'PREMIERE');
              const hasUpcomingBadge = data.badges?.some(badge => badge.metadataBadgeRenderer?.label === 'UPCOMING');
			  const hasUpcomingThumbnailOverlay = data.thumbnailOverlays?.some(overlay => overlay.thumbnailOverlayTimeStatusRenderer?.style === 'UPCOMING');
			  const premieresText = data.publishedTimeText?.simpleText?.toLowerCase().includes('premieres');
			  return hasUpcomingEventData || hasPremiereBadge || hasUpcomingBadge || hasUpcomingThumbnailOverlay || premieresText;
		}
		function checkIsEnded(data) { 
			  const wasStreamText = data.publishedTimeText?.simpleText?.toLowerCase().includes('streamed') || data.publishedTimeText?.simpleText?.toLowerCase().includes('premiered');
			  const hasDefaultTimeOverlay = data.thumbnailOverlays?.some(overlay => overlay.thumbnailOverlayTimeStatusRenderer?.style === 'DEFAULT' && overlay.thumbnailOverlayTimeStatusRenderer.text?.simpleText); 
			  return wasStreamText && hasDefaultTimeOverlay && !checkIsLiveNow(data) && !checkIsUpcoming(data);
		}

        const scrapeOptions = options && typeof options === 'object' ? options : {};
        const forceSearch = !!scrapeOptions.forceSearch && shouldResolveYouTubeChannelBySearch(username);
        let fetchUrl = forceSearch ? '' : buildYouTubeChannelScrapeUrl(username, alt);

		try {
            if (!ipcRenderer) { // Guard against ipcRenderer not being available (e.g. web context)
                console.warn("ipcRenderer not available for fetchYoutube scrape.");
                return false;
            }
            if (!fetchUrl) {
                const identifier = await resolvePublicYouTubeIdentifier(username);
                fetchUrl = buildYouTubeChannelScrapeUrl(identifier, alt);
            }
            if (!fetchUrl) {
                console.warn("Unable to resolve YouTube channel scrape URL for:", username);
                return false;
            }

			console.log("Fetching YouTube URL (scrape):", fetchUrl);
			const htmlData = await fetchYouTubeDiscoveryHtml(fetchUrl);
			if (!htmlData || typeof htmlData !== 'string') {
				console.warn("No valid string data received from YouTube scrape for:", username);
				return false;
			}
            const ytInitialData = extractYouTubeInitialDataFromHtml(htmlData);
            if (!ytInitialData) {
                console.warn("Could not find ytInitialData in scrape for:", username);
            }

            const videos = [];
            if (ytInitialData) {
                const channel = ytInitialData.metadata?.channelMetadataRenderer;
                const tabs = ytInitialData.contents?.twoColumnBrowseResultsRenderer?.tabs;
                const channelUrls = [...(channel?.ownerUrls || []), channel?.channelUrl, channel?.vanityChannelUrl];
                // Legacy /c/ and /user/ aliases need not appear in the canonical metadata.
                const legacyChannelPage = /^\/(c|user)\//.test(new URL(fetchUrl).pathname) && channel?.externalId;
                if (Array.isArray(tabs) && (legacyChannelPage || matchesYouTubeChannelPage(fetchUrl, channel?.externalId, channelUrls))) {
                    const liveTab = tabs.find(tab => tab.tabRenderer?.title?.toLowerCase() === 'live' || tab.tabRenderer?.endpoint?.commandMetadata?.webCommandMetadata?.url?.endsWith('/live'));
                    const streamsTab = tabs.find(tab => tab.tabRenderer?.title?.toLowerCase() === 'streams' || tab.tabRenderer?.endpoint?.commandMetadata?.webCommandMetadata?.url?.endsWith('/streams'));
                    const videosTab = tabs.find(tab => tab.tabRenderer?.title?.toLowerCase() === 'videos' || tab.tabRenderer?.endpoint?.commandMetadata?.webCommandMetadata?.url?.endsWith('/videos'));
                    const targetTab = [liveTab, streamsTab, videosTab].find(tab => tab?.tabRenderer?.content)?.tabRenderer;
                    const tabChannelId = targetTab?.endpoint?.browseEndpoint?.browseId;
                    const targetTabContents = !tabChannelId || tabChannelId === channel.externalId ? targetTab?.content : null;
                    // Only direct upload cards may inherit the channel's ownership. Shelves,
                    // recommendations and cards elsewhere need their own matching owner ID.
                    const uploadItems = targetTabContents?.richGridRenderer?.contents
                        || (targetTabContents?.sectionListRenderer?.contents || []).flatMap(section =>
                            (section.itemSectionRenderer?.contents || []).flatMap(item => item.gridRenderer?.items || [item]));
                    const uploadRenderers = new Set(uploadItems.flatMap(item => {
                        const content = item.richItemRenderer?.content || item;
                        return [content.videoRenderer, content.lockupViewModel].filter(Boolean);
                    }));
                    const videoEntries = collectYouTubeVideoRenderers(targetTabContents || tabs[0]?.tabRenderer?.content);
                    videoEntries.forEach(entry => {
                        const video = getVideoStatusFromAnyRenderer(entry, getVideoStatusFromRenderer);
                        if (!video?.videoId) return;
                        if (video.channelId ? video.channelId !== channel.externalId : !uploadRenderers.has(entry.renderer)) return;
                        video.channelId = channel.externalId;
                        video.channelTitle = video.channelTitle || channel.title || null;
                        video.queryIdentifier = username;
                        videos.push(video);
                    });
                } else if (alt) {
                    // /live can redirect to a watch page. Read only the primary video,
                    // and verify its owner before considering it for activation.
                    const watchContents = ytInitialData.contents?.twoColumnWatchNextResults?.results?.results?.contents || [];
                    const primary = watchContents.find(item => item.videoPrimaryInfoRenderer)?.videoPrimaryInfoRenderer;
                    const owner = watchContents.find(item => item.videoSecondaryInfoRenderer)?.videoSecondaryInfoRenderer?.owner?.videoOwnerRenderer;
                    const ownerEndpoint = owner?.navigationEndpoint;
                    const ownerId = ownerEndpoint?.browseEndpoint?.browseId;
                    const ownerUrls = [ownerEndpoint?.browseEndpoint?.canonicalBaseUrl, ownerEndpoint?.commandMetadata?.webCommandMetadata?.url];
                    const videoId = ytInitialData.currentVideoEndpoint?.watchEndpoint?.videoId;
                    if (primary && videoId && matchesYouTubeChannelPage(fetchUrl, ownerId, ownerUrls)) {
                        const viewCount = primary.viewCount?.videoViewCountRenderer;
                        const video = getVideoStatusFromRenderer({
                            videoId,
                            title: primary.title,
                            viewCountText: viewCount?.viewCount,
                            upcomingEventData: primary.upcomingEventData,
                            badges: primary.badges,
                            navigationEndpoint: ytInitialData.currentVideoEndpoint
                        });
                        if (!video) return [];
                        // YouTube also marks the waiting-room viewer count as live.
                        const player = extractYouTubeInitialDataFromHtml(htmlData, 'ytInitialPlayerResponse');
                        const matchesPlayer = player?.videoDetails?.videoId === videoId && player.videoDetails.channelId === ownerId;
                        const broadcast = matchesPlayer ? player.microformat?.playerMicroformatRenderer?.liveBroadcastDetails : null;
                        const playability = matchesPlayer ? player.playabilityStatus : null;
                        if (playability?.status && !['OK', 'LIVE_STREAM_OFFLINE'].includes(playability.status)) return [];
                        const slate = playability?.liveStreamability?.liveStreamabilityRenderer?.offlineSlate?.liveStreamOfflineSlateRenderer;
                        if (broadcast?.endTimestamp) {
                            video.status = 'ended';
                        } else if (broadcast?.isLiveNow) {
                            video.status = 'live';
                        } else if (slate || (matchesPlayer && player.videoDetails.isUpcoming) || primary.upcomingEventData
                            || /\bwaiting\b/i.test(getYouTubeFormattedText(viewCount?.viewCount))) {
                            video.status = 'upcoming';
                            const startSeconds = Number(slate?.scheduledStartTime);
                            if (Number.isFinite(startSeconds) && startSeconds > 0) video.scheduledStartTime = startSeconds * 1000;
                            else if (broadcast?.startTimestamp) video.scheduledStartTime = broadcast.startTimestamp;
                        } else if (playability?.status === 'LIVE_STREAM_OFFLINE') {
                            return [];
                        } else if (viewCount?.isLive) {
                            video.status = 'live';
                        }
                        video.statusDisplay = video.status;
                        video.channelId = ownerId;
                        video.channelTitle = getYouTubeFormattedText(owner.title);
                        videos.push(video);
                    }
                }
            }

			if (videos.length > 0) {
                console.log(`Scraped ${videos.length} potential videos for ${username}. First:`, videos[0]);
                const liveOrUpcoming = videos.filter(v => v.status === 'live' || v.status === 'upcoming');
                if (liveOrUpcoming.length > 0) return liveOrUpcoming;
                const endedStreams = videos.filter(v => v.status === 'ended');
                if (endedStreams.length > 0) return endedStreams;
                console.warn(`YouTube scrape for ${username} returned videos, but none were live/upcoming broadcasts.`);
                return [];
            }
			console.warn("No video items extracted from YouTube scrape for:", username);
			return false;
		} catch (e) {
			console.error(`Error during YouTube scrape for ${username}:`, e);
            if (isYouTubeDiscoveryNetworkError(e)) {
                throw e;
            }
			return false;
		}
}

async function fetchRumble(username, alt = false, diagnostics = null) { 
    // Note: `alt` now indicates whether to prefer user-style URLs first (true) or channel-style first (false)
    const channelPreferredUrls = [
        `https://rumble.com/c/${username}/live`
    ];
    const userPreferredUrls = [
        `https://rumble.com/user/${username}/live`
		
    ];

    const seenUrls = new Set();
    const candidateUrls = (alt ? [...userPreferredUrls, ...channelPreferredUrls] : [...channelPreferredUrls, ...userPreferredUrls])
        .filter(url => {
            if (seenUrls.has(url)) return false;
            seenUrls.add(url);
            return true;
        });

    if (candidateUrls.length === 0) {
        console.warn("No Rumble URL candidates generated for:", username);
        return false;
    }
    console.log("Rumble candidate URL order:", candidateUrls);

    const diag = diagnostics && typeof diagnostics === 'object' ? diagnostics : null;
    const recordFetchOutcome = ({ url, success, sawHardNotFound = false }) => {
        if (!diag) return;
        diag.totalRequests = (diag.totalRequests || 0) + 1;
        if (success) {
            diag.successfulResponses = (diag.successfulResponses || 0) + 1;
        } else {
            diag.failedResponses = (diag.failedResponses || 0) + 1;
            if (sawHardNotFound) {
                diag.hardNotFoundResponses = (diag.hardNotFoundResponses || 0) + 1;
            }
            if (url) {
                if (!Array.isArray(diag.failedUrls)) {
                    diag.failedUrls = [];
                }
                diag.failedUrls.push(url);
            }
        }
    };

    try {
        if (!ipcRenderer) {
            console.warn("ipcRenderer not available for fetchRumble.");
            return false;
        }
        const commonHeaders = {
            'User-Agent': config?.global?.userAgent || getDefaultConfig().global.userAgent,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'Accept-Language': YT_ACCEPT_LANGUAGE,
            'Referer': 'https://rumble.com/',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
        };

        const tryFetchUrl = async (urlToFetch) => {
            // Try Node-side fetch first (explicit UA), then fallback to renderer fetch
            let htmlData = null;
            let sawHardNotFound = false;
            try {
                const response = await ipcRenderer.invoke('nodefetch', {
                    url: urlToFetch,
                    headers: commonHeaders,
                    timeout: 15000
                });
                if (response && response.status >= 200 && response.status < 400 && typeof response.data === 'string') {
                    htmlData = response.data;
                } else {
                    if (response && [404, 410].includes(response.status)) sawHardNotFound = true;
                    console.warn('Rumble nodefetch returned non-OK or non-text response:', response?.status, 'for URL:', urlToFetch);
                }
            } catch (e) {
                console.warn('Rumble nodefetch failed, will try renderer fetch:', e?.message || e);
            }

            if (!htmlData) {
                try {
                    const res = await fetch(urlToFetch, {
                        method: 'GET',
                        headers: {
                            // Cannot set User-Agent from renderer; rely on Chromium UA
                            'Accept': commonHeaders['Accept'],
                            'Accept-Language': commonHeaders['Accept-Language'],
                            'Referer': commonHeaders['Referer'],
                            'Cache-Control': commonHeaders['Cache-Control'],
                            'Pragma': commonHeaders['Pragma']
                        },
                        credentials: 'omit',
                        cache: 'no-store',
                        redirect: 'follow'
                    });
                    if (res.ok) {
                        htmlData = await res.text();
                    } else {
                        if ([404, 410].includes(res.status)) sawHardNotFound = true;
                        console.warn('Rumble renderer fetch returned non-OK status:', res.status, 'for URL:', urlToFetch);
                    }
                } catch (e) {
                    console.warn('Rumble renderer fetch failed:', e?.message || e);
                }
            }

            return { htmlData, sawHardNotFound };
        };

        const extractLiveVideo = (htmlDataResolved) => {
            if (htmlDataResolved && typeof htmlDataResolved === 'string') {
                const buildVideoInfoFromUrl = (candidate) => {
                    if (!candidate || typeof candidate !== 'string') return null;
                    try {
                        const parsed = candidate.startsWith('http')
                            ? new URL(candidate)
                            : new URL(candidate, 'https://rumble.com');
                        let pathname = (parsed.pathname || '').trim();
                        if (!pathname) return null;
                        const match = pathname.match(/\/((?:v|p)[a-zA-Z0-9]+[^\/]*\.html)/i);
                        if (!match || !match[1]) return null;
                        const fullPath = match[1];
                        const idMatch = fullPath.match(/^((?:v|p)[a-zA-Z0-9]+)/);
                        if (!idMatch || !idMatch[1]) return null;
                        return { videoId: idMatch[1], fullPath };
                    } catch (_) {
                        return null;
                    }
                };

                const hasChatMarkup = /chat\/popup\/\d+/i.test(htmlDataResolved) ||
                    /<aside[^>]+media-page-chat-aside-chat/i.test(htmlDataResolved) ||
                    /<[^>]+data-js=["']media_page_chat_aside_chat["']/i.test(htmlDataResolved);

                const findChatId = () => {
                    const directChatPatterns = [
                        /chat\/popup\/(\d+)/i,
                        /data-chat-id=["'](\d+)["']/i,
                        /["']chatId["']\s*[:=]\s*["']?(\d+)/i
                    ];
                    for (const regex of directChatPatterns) {
                        const match = htmlDataResolved.match(regex);
                        if (match && match[1] && /^\d+$/.test(match[1])) {
                            return match[1];
                        }
                    }
                    if (!hasChatMarkup) {
                        return null;
                    }
                    const fallbackPatterns = [
                        /data-video-id=["'](\d+)["']/i,
                        /["']video_id["']\s*[:=]\s*["']?(\d+)/i,
                        /["']cvid["']\s*:\s*(\d+)/i
                    ];
                    for (const regex of fallbackPatterns) {
                        const match = htmlDataResolved.match(regex);
                        if (match && match[1] && /^\d+$/.test(match[1])) {
                            return match[1];
                        }
                    }
                    return null;
                };

                const detectedChatId = findChatId();
                const withChatId = (info) => {
                    if (!info) return null;
                    if (hasChatMarkup && detectedChatId && /^\d+$/.test(detectedChatId)) {
                        return { ...info, chatId: info.chatId || detectedChatId };
                    }
                    return info;
                };

                const findLiveTileInfo = () => {
                    const liveTilePatterns = [
                        /<div[^>]+data-video-id=["'](\d+)["'][\s\S]{0,1800}?(?:thumbnail__thumb--live|videostream__footer--live)[\s\S]{0,1200}?href=["']\/([^"']+\.html)/i,
                        /<div[^>]+data-video-id=["'](\d+)["'][\s\S]{0,1800}?(?:thumbnail__thumb--live|videostream__status--live|videostream__footer--live)/i
                    ];

                    for (const regex of liveTilePatterns) {
                        const match = htmlDataResolved.match(regex);
                        if (!match || !match[1] || !/^\d+$/.test(match[1])) {
                            continue;
                        }

                        const info = match[2]
                            ? buildVideoInfoFromUrl(match[2])
                            : null;

                        return {
                            videoId: info?.videoId || null,
                            fullPath: info?.fullPath || null,
                            chatId: match[1]
                        };
                    }

                    return null;
                };

                const liveTileInfo = findLiveTileInfo();
                if (!hasChatMarkup && liveTileInfo) {
                    console.log("Found Rumble live video (listing tile):", liveTileInfo);
                    return liveTileInfo;
                }

                const canonicalRegex = /<link[^>]+rel=["']?canonical["']?[^>]*href=["']?([^"' >]+)/i;
                const canonicalMatch = htmlDataResolved.match(canonicalRegex);
                if (canonicalMatch && canonicalMatch[1]) {
                    const videoInfo = buildVideoInfoFromUrl(canonicalMatch[1]);
                    if (videoInfo) {
                        if (!hasChatMarkup) {
                            console.warn("Rumble page missing live chat markers; skipping canonical result.");
                            return null;
                        }
                        const enriched = withChatId(videoInfo);
                        console.log("Found Rumble live video (canonical):", enriched);
                        return enriched;
                    }
                }

                const metaPatterns = [
                    { regex: /<meta[^>]+property=["']?og:url["']?[^>]*content=["']?([^"' >]+)/i, label: "og:url" },
                    { regex: /<meta[^>]+name=["']?twitter:url["']?[^>]*content=["']?([^"' >]+)/i, label: "twitter:url" },
                    { regex: /<meta[^>]+itemprop=["']?url["']?[^>]*content=["']?([^"' >]+)/i, label: "itemprop:url" }
                ];
                for (const { regex, label } of metaPatterns) {
                    const metaMatch = htmlDataResolved.match(regex);
                    if (metaMatch && metaMatch[1]) {
                        const videoInfo = buildVideoInfoFromUrl(metaMatch[1]);
                        if (videoInfo) {
                            if (!hasChatMarkup) {
                                console.warn(`Rumble page missing live chat markers; skipping ${label} result.`);
                                continue;
                            }
                            const enriched = withChatId(videoInfo);
                            console.log(`Found Rumble live video (${label}):`, enriched);
                            return enriched;
                        }
                    }
                }

                const ldJsonRegex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
                let ldJsonMatch;
                while ((ldJsonMatch = ldJsonRegex.exec(htmlDataResolved))) {
                    const jsonText = ldJsonMatch[1]?.trim();
                    if (!jsonText) continue;
                    try {
                        const parsed = JSON.parse(jsonText);
                        const entries = Array.isArray(parsed) ? parsed : [parsed];
                        for (const entry of entries) {
                            if (!entry || typeof entry !== 'object') continue;
                            const type = entry['@type'];
                            const isVideoObject = Array.isArray(type)
                                ? type.includes('VideoObject')
                                : type === 'VideoObject';
                            if (!isVideoObject) continue;
                            const candidateUrls = [entry.url, entry.mainEntityOfPage, entry.embedUrl];
                            for (const candidateUrl of candidateUrls) {
                                const videoInfo = buildVideoInfoFromUrl(candidateUrl);
                                if (videoInfo) {
                                    if (!hasChatMarkup) {
                                        console.warn("Rumble page missing live chat markers; skipping ld+json result.");
                                        continue;
                                    }
                                    const enriched = withChatId(videoInfo);
                                    console.log("Found Rumble live video (ld+json):", enriched);
                                    return enriched;
                                }
                            }
                        }
                    } catch (e) {
                        console.warn("Failed to parse ld+json while searching for Rumble live video:", e);
                    }
                }

                // Try new method first (looking for href pattern)
                const altRegex = /videostream__status--live[\s\S]{0,500}?href=["']\/([^"']+\.html)/;
                const altMatch = htmlDataResolved.match(altRegex);
                
                if (altMatch && altMatch[1]) {
                    // Extract just the video ID for compatibility, but also save the full path
                    const fullPath = altMatch[1];
                    const videoIdMatch = fullPath.match(/^(v[a-zA-Z0-9]+)/);
                    const videoId = videoIdMatch ? videoIdMatch[1] : fullPath.replace('.html', '');
                    if (!hasChatMarkup) {
                        console.warn("Rumble page missing live chat markers; skipping new-method result.");
                        return null;
                    }
                    
                    const enriched = withChatId({ videoId, fullPath });
                    console.log("Found Rumble live video (new method):", enriched);
                    
                    // Return an object with both the video ID and full path
                    return enriched;
                }
                
                // Fallback to old method (looking for data-video-id pattern)
                console.log("Trying old rumble fetch method...");
                try {
                    const oldMethodMatch = htmlDataResolved.split('data-video-id="').slice(1).find(segment => segment.includes("videostream__status--live"));
                    if (oldMethodMatch) {
                        const videoId = oldMethodMatch.split('"')[0];
                        if (videoId) {
                            if (!hasChatMarkup) {
                                console.warn("Rumble page missing live chat markers; skipping old-method result.");
                                return null;
                            }
                            const enriched = withChatId({ videoId, fullPath: `${videoId}.html` });
                            console.log("Found Rumble live video (old method):", enriched);
                            // Return in same format as new method for consistency
                            return enriched;
                        }
                    }
                } catch (e) {
                    console.warn("Old rumble fetch method failed:", e);
                }

                // Attempt to parse embedded JSON-like data
                try {
                    const jsonLikeMatches = [...htmlDataResolved.matchAll(/"hash_id":"(v[a-zA-Z0-9]+)"/g)];
                    if (jsonLikeMatches.length > 0) {
                        for (const match of jsonLikeMatches) {
                            const surrounding = htmlDataResolved.slice(Math.max(0, match.index - 600), match.index + 600);
                            if (/\b(is_live|isLive|isLivestream|is_livestream|livestream|live_status|status)\b[^<>{}]{0,80}?(true|"live"|'live'|1)/i.test(surrounding)) {
                                const videoId = match[1];
                                let fullPath = null;
                                const urlMatch = surrounding.match(/"url":"\/([^"']+\.html)"/);
                                if (urlMatch && urlMatch[1]) {
                                    fullPath = urlMatch[1];
                                } else {
                                    const slugMatch = surrounding.match(/"slug":"([^"']+)"/);
                                    if (slugMatch && slugMatch[1]) {
                                        const slug = slugMatch[1].replace(/[^a-zA-Z0-9-]+/g, '-');
                                        fullPath = `${videoId}-${slug}.html`;
                                    }
                                }
                                if (!fullPath) {
                                    fullPath = `${videoId}.html`;
                                }
                                if (!hasChatMarkup) {
                                    console.warn("Rumble page missing live chat markers; skipping JSON heuristic result.");
                                    continue;
                                }
                                const enriched = withChatId({ videoId, fullPath });
                                console.log("Found Rumble live video (JSON heuristic):", enriched);
                                return enriched;
                            }
                        }
                    }
                } catch (e) {
                    console.warn("JSON heuristic for Rumble live video failed:", e);
                }

                // Fallback heuristic: scan hrefs for potential live videos
                const hrefMatches = [...htmlDataResolved.matchAll(/href=["']\/((?:v|p)[^"']+\.html)["']/g)];
                for (const hrefMatch of hrefMatches) {
                    const fullPath = hrefMatch[1];
                    const snippet = htmlDataResolved.slice(Math.max(0, hrefMatch.index - 400), hrefMatch.index + 400);
                    if (/\blive\b/i.test(snippet) || /\bstatus\b[^<>{}]{0,80}?(?:live|LIVE)/.test(snippet)) {
                        const videoIdMatch = fullPath.match(/^(v[a-zA-Z0-9]+)/);
                        const videoId = videoIdMatch ? videoIdMatch[1] : fullPath.replace('.html', '');
                        if (!hasChatMarkup) {
                            console.warn("Rumble page missing live chat markers; skipping href heuristic result.");
                            continue;
                        }
                        const enriched = withChatId({ videoId, fullPath });
                        console.log("Found Rumble live video (href heuristic):", enriched);
                        return enriched;
                    }
                }

                if (detectedChatId && hasChatMarkup) {
                    const fallbackInfo = { videoId: detectedChatId, fullPath: null, chatId: detectedChatId };
                    console.log("Falling back to chat-id-only Rumble detection:", fallbackInfo);
                    return fallbackInfo;
                }
            }
            return null;
        };

        for (let i = 0; i < candidateUrls.length; i++) {
            const urlToFetch = candidateUrls[i];
            console.log("Fetching Rumble URL:", urlToFetch);
            const { htmlData, sawHardNotFound } = await tryFetchUrl(urlToFetch);
            recordFetchOutcome({ url: urlToFetch, success: !!htmlData, sawHardNotFound });
            const videoInfo = extractLiveVideo(htmlData);
            if (videoInfo) {
                return videoInfo;
            }
            if (sawHardNotFound && i < candidateUrls.length - 1) {
                console.warn("Rumble fetch returned not-found status, attempting alternate URL...");
            }
        }

        console.warn("No live video found on Rumble page for:", username);
        return false;
    } catch (e) {
        console.error("Error fetching Rumble data for " + username + ":", e);
        if (diag) {
            diag.encounteredException = true;
            diag.lastException = e;
        }
        return false;
    }
}

function detectVideoOrientation(imgElement) { 
    if (!imgElement || (imgElement.src && imgElement.src.includes("/sources/images/"))) {
        return false; 
    }
    const naturalWidth = imgElement.naturalWidth;
    const naturalHeight = imgElement.naturalHeight;
    if (naturalWidth === 0 || naturalHeight === 0) return false; 
    const aspectRatio = naturalHeight / naturalWidth;
    if (aspectRatio >= 1.5) return true;
    const landscapeAspectRatio = naturalWidth / naturalHeight;
    const isStandardLandscape = (
        Math.abs(landscapeAspectRatio - 16/9) < 0.1 || 
        Math.abs(landscapeAspectRatio - 4/3) < 0.1    
    );
    if (isStandardLandscape && aspectRatio < 1.2) return false;
    return false;
}
function logDebugInfo(debug) { }
function hasYoutubeShortsMarker(urlInput) {
    if (!urlInput || typeof urlInput !== 'string') return false;
    try {
        const urlObj = new URL(urlInput);
        return urlObj.searchParams.has('shorts') || urlObj.pathname.toLowerCase().includes('/shorts/');
    } catch (_) {
        return /(?:[?&]shorts(?:[=&]|$)|\/shorts(?:\/|$))/i.test(urlInput);
    }
}

function extractYoutubeVideoId(url) { 
    if (!url || typeof url !== 'string') return null;
	try {
		const urlObj = new URL(url); 
		const hostname = urlObj.hostname.toLowerCase();
		const pathname = urlObj.pathname; 
		const searchParams = urlObj.searchParams;
        const youtubeDomains = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'music.youtube.com'];
        const youtubeContentDomain = 'googleusercontent.com'; 
        const validVideoId = (value) => /^[a-zA-Z0-9_-]{11}$/.test(value || '');

        if (youtubeDomains.includes(hostname)) {
            if (pathname.startsWith('/shorts/')) {
                const candidate = pathname.split('/shorts/')[1].split(/[?\/#]/)[0];
                return validVideoId(candidate) ? candidate : null;
            }
            if (pathname.startsWith('/live/')) {
                const candidate = pathname.split('/live/')[1].split(/[?\/#]/)[0];
                return validVideoId(candidate) ? candidate : null;
            }
            if (pathname.startsWith('/embed/')) {
                const candidate = pathname.split('/embed/')[1].split(/[?\/#]/)[0];
                return validVideoId(candidate) ? candidate : null;
            }
            if (pathname === '/live_chat' || pathname === '/live_chat_replay') {
                const candidate = searchParams.get('v') || searchParams.get('videoId') || searchParams.get('video_id');
                return validVideoId(candidate) ? candidate : null;
            }
            if (pathname === '/watch') {
                const candidate = searchParams.get('v');
                return validVideoId(candidate) ? candidate : null;
            }
            if (hostname === 'youtu.be') {
                const candidate = pathname.substring(1).split(/[?\/#]/)[0];
                return validVideoId(candidate) ? candidate : null;
            }
        } else if (hostname.endsWith(youtubeContentDomain) && pathname.startsWith('/youtube.com/')) {
            const pathParts = pathname.split('/');
            if (pathParts.length > 2) {
                const potentialIdSegment = pathParts[pathParts.length-1];
                if (potentialIdSegment.length === 11 && !potentialIdSegment.includes('?')) return potentialIdSegment; 
                let videoId = searchParams.get('v') || searchParams.get('embed_id');
                if (videoId) return videoId;
                 const idFromPathRegex = /\/youtube\.com\/\d*([a-zA-Z0-9_-]{11})/;
                 const pathMatch = pathname.match(idFromPathRegex);
                 if (pathMatch && pathMatch[1]) return pathMatch[1];
            }
        }
		return null; 
	} catch (e) {
        // Fallback for raw video IDs
        if (url.length === 11 && /^[a-zA-Z0-9_-]+$/.test(url)) return url;
		return null;
	}
}
function parseYoutubeUrl(url) { 
    const urlString = typeof url === 'string' ? url : url.toString();
	try {
		const parsedUrl = new URL(urlString); 
        const videoId = extractYoutubeVideoId(urlString); 
        if (videoId) {
            return { isYoutubeUrl: true, type: 'video', id: videoId, isShort: hasYoutubeShortsMarker(urlString) };
        }
        if (/(^|\.)youtube\.com$/.test(parsedUrl.hostname)) {
            const [, first, name] = parsedUrl.pathname.split('/');
            if (first.startsWith('@') && first.length > 1) {
                return { isYoutubeUrl: true, type: 'channel_username', username: decodeURIComponent(first) };
            }
            const route = first.toLowerCase();
            if ((route === 'user' || route === 'c') && name) {
                return { isYoutubeUrl: true, type: 'channel_username', username: route + '/' + decodeURIComponent(name) };
            }
            if (route === 'channel' && isYouTubeChannelId(name)) {
                return { isYoutubeUrl: true, type: 'channel_id', id: name };
            }
        }
        if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(parsedUrl.hostname)) {
            return { isYoutubeUrl: true, type: 'other_youtube_url' };
        }
	} catch (_) { 
		return { isYoutubeUrl: false };
	}
	return { isYoutubeUrl: false }; 
}

function extractYoutubeID(urlInput) { 
    if (!urlInput || typeof urlInput !== 'string') return null;
    const extracted = extractYoutubeVideoId(urlInput);
    if (extracted) {
        return { id: extracted, isShorts: hasYoutubeShortsMarker(urlInput) };
    }
    // If it's just an 11-char ID
    if (urlInput.length === 11 && /^[a-zA-Z0-9_-]+$/.test(urlInput)) {
        return { id: urlInput, isShorts: false }; 
    }
	return null; 
}
async function fetchYouTubeLiveStreams(identifier, options = {}) {
    const {
        isChannelOnly = false,
        isUsernameOnly = false,
        isShortDefault = false,
        cacheTtlMs = YOUTUBE_STREAM_DISCOVERY_CACHE_TTL_MS,
        allowScrapeFallback = true,
        bypassCache = false
    } = options;
    const cacheKey = getYouTubeStreamDiscoveryCacheKey(identifier, {
        isChannelOnly,
        isUsernameOnly,
        isShortDefault
    });
    const resolvedCacheTtl = (typeof cacheTtlMs === 'number' && cacheTtlMs >= 0)
        ? cacheTtlMs
        : YOUTUBE_STREAM_DISCOVERY_CACHE_TTL_MS;

    if (!bypassCache) {
        const cached = youtubeStreamDiscoveryCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
            return cloneYouTubeStreams(cached.streams);
        }
        if (youtubeStreamDiscoveryInflight.has(cacheKey)) {
            const pending = await youtubeStreamDiscoveryInflight.get(cacheKey);
            return cloneYouTubeStreams(pending);
        }
    }

    const request = (async () => {
        const streamsFromApi = await fetchYouTubeLiveStreamsFromApi(identifier, {
            isChannelOnly,
            isUsernameOnly
        });
        let streamsFromScrape = [];

        if (allowScrapeFallback && (!streamsFromApi || streamsFromApi.length === 0)) {
            streamsFromScrape = await fetchYouTubeStreamsFromPages(identifier, { forceSearch: isChannelOnly });
        }

        return mergeYouTubeStreams(streamsFromApi, streamsFromScrape, isShortDefault);
    })().finally(() => {
        youtubeStreamDiscoveryInflight.delete(cacheKey);
    });

    if (!bypassCache) {
        youtubeStreamDiscoveryInflight.set(cacheKey, request);
    }

    const streams = await request;

    if (!bypassCache) {
        youtubeStreamDiscoveryCache.set(cacheKey, {
            expiresAt: Date.now() + resolvedCacheTtl,
            streams: cloneYouTubeStreams(streams)
        });
    }

    return cloneYouTubeStreams(streams);
}
