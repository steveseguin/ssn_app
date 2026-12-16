// state-manager.js
class StateManager {
    constructor() {
        this.state = {
            sources: new Map(), // Map of sourceId -> source state
            groups: new Map(),  // Map of groupId -> group state
            global: {
                betaMode: false,
                forceTikTokClassic: false,
                preferTikTokLegacy: false,
                tiktokModeExplicitlySelected: false,
                lastTikTokMode: 'tiktok-legacy',
                youtubeAutoAdd: false,
                youtubeAutoCleanup: false,
                youtubeCheckInterval: 300000,
                currentPage: 'streams',
                // Order of top-level entries in #sources: ["g:<groupId>", "s:<sourceId>"]
                rootOrder: [],
                sessionBindings: {}
            }
        };
        
        this.listeners = new Map(); // event -> Set of callbacks
        this.initialized = false;
        this.persistenceKey = 'socialStreamState';
        this.persistenceBatchDepth = 0;
        this.settingsImportPendingReload = false;
    }

    // Helper to check if platform supports WebSockets
    checkWebSocketSupport(target) {
        if (!target) return false;

        if (target === 'bilibilicom') return this.checkWebSocketSupport('bilibili');
        if (target === 'bilibilitv') return false;

        // These platforms have dedicated Electron or shared WebSocket handling.
        if (target === 'tiktok' || target === 'youtube' || target === 'youtubeshorts' || target === 'velora' || target === 'vpzone') {
            return true;
        }

        // Check if a websocket file exists in the manifest
        if (typeof manifest !== 'undefined' && manifest?.content_scripts) {
            const manifestTarget = target === 'youtubeshorts' ? 'youtube' : target;
            return manifest.content_scripts.some(cs =>
                cs.js?.some(jsFile => jsFile.includes(`websocket/${manifestTarget}.js`))
            );
        }

        return false;
    }

    normalizeSavedSource(source) {
        if (!source || typeof source !== 'object') return source;
        const url = String(source.url || source.URL || '');
        if (source.target === 'loco-history' && /^https:\/\/(?:[\w-]+\.)*loco\.(?:com|gg)\//i.test(url) &&
            Array.isArray(source.sourceFiles) && source.sourceFiles.some(file => file === 'sources/loco.js' || file === './sources/loco.js')) {
            source.target = 'loco';
        }
        if (source.target === 'bilibili' && /(^https?:\/\/)?([^\/]+\.)?bilibili\.tv\//i.test(url)) {
            source.target = 'bilibilitv';
            if (!source.sourceFile || source.sourceFile === 'sources/bilibilitv.js') {
                source.sourceFile = 'sources/bilibili.js';
            }
            source.supportsWSS = false;
        } else if (source.target === 'bilibilicom') {
            source.sourceFile = 'sources/bilibilicom.js';
            if (source.supportsWSS === undefined) {
                source.supportsWSS = this.checkWebSocketSupport(source.target);
            }
        } else if (source.target === 'bilibilitv') {
            source.sourceFile = 'sources/bilibili.js';
            source.supportsWSS = false;
        }
        return source;
    }

    normalizeAccountRole(role) {
        const value = String(role || 'normal').trim().toLowerCase();
        return ['host', 'bot', 'relay'].includes(value) ? value : 'normal';
    }

    // Initialize state from localStorage
    async init() {
        if (this.initialized) return;
        
        try {
            const saved = localStorage.getItem(this.persistenceKey);
            let loadedCurrentState = false;
            if (saved) {
                const parsed = JSON.parse(saved);
                loadedCurrentState = Array.isArray(parsed.sources) && Array.isArray(parsed.groups);
                // Convert arrays back to Maps
                if (parsed.sources) {
                    this.state.sources = new Map(parsed.sources);
                    // Add supportsWSS to existing sources if missing
                    this.state.sources.forEach((source, id) => {
                        source = this.normalizeSavedSource(source);
                        this.state.sources.set(id, source);
                        if (source.supportsWSS === undefined) {
                            source.supportsWSS = this.checkWebSocketSupport(source.target);
                        }
                        source.accountRole = this.normalizeAccountRole(source.accountRole);
                        if (source.activeConnectionMode === undefined) {
                            source.activeConnectionMode = null;
                        }
                        if (source.disableTikTokAutoFallback === undefined) {
                            source.disableTikTokAutoFallback = false;
                        }
                        if (source.tiktokSigningApiKey === undefined) {
                            source.tiktokSigningApiKey = null;
                        }
                        if (source.tiktokSigningServiceUrl === undefined) {
                            source.tiktokSigningServiceUrl = null;
                        }
                        if (source.tiktokSigningParameters === undefined) {
                            source.tiktokSigningParameters = null;
                        }
                        if (source.showTikTokSigningTools === undefined) {
                            source.showTikTokSigningTools = false;
                        }
                        if (source.tiktokSigningRoomId === undefined) {
                            source.tiktokSigningRoomId = null;
                        }
                        if (source.tiktokSigningEmail === undefined) {
                            source.tiktokSigningEmail = null;
                        }
                        if (source.tiktokSigningAutoValidate === undefined) {
                            source.tiktokSigningAutoValidate = false;
                        }
                        if (source.tiktokSigningProvider === undefined || !source.tiktokSigningProvider) {
                            source.tiktokSigningProvider = 'auto';
                        }
                        if (source.target === 'tiktok' && source.connectionMode === 'tiktok-legacy' && source.tiktokSigningProvider === 'tikfinity') {
                            source.tiktokSigningProvider = 'auto';
                        }
                        if ((source.tiktokSigningProvider === 'custom' || source.tiktokSigningProvider === 'euler-ws' || source.tiktokSigningProvider === 'local') && source.showTikTokSigningTools !== true) {
                            source.showTikTokSigningTools = true;
                        }
                    });
                }
                if (parsed.groups) {
                    this.state.groups = new Map(parsed.groups);
                }
                if (parsed.global) {
                    this.state.global = { ...this.state.global, ...parsed.global };
                }

                if (!this.state.global.sessionBindings || typeof this.state.global.sessionBindings !== 'object') {
                    this.state.global.sessionBindings = {};
                }
                if (typeof this.state.global.tiktokModeExplicitlySelected !== 'boolean') {
                    this.state.global.tiktokModeExplicitlySelected = false;
                }

                const allowedLastModes = new Set(['classic', 'tiktok-websocket', 'tiktok-legacy']);
                let resolvedLastMode = this.state.global.lastTikTokMode;
                if (!allowedLastModes.has(resolvedLastMode)) {
                    const storedLast = localStorage.getItem('lastTikTokMode');
                    if (storedLast && allowedLastModes.has(storedLast)) {
                        resolvedLastMode = storedLast;
                    } else if (this.state.global.forceTikTokClassic) {
                        resolvedLastMode = 'classic';
                    } else {
                        resolvedLastMode = 'tiktok-legacy';
                    }
                }

                if (!this.state.global.tiktokModeExplicitlySelected && resolvedLastMode === 'tiktok-websocket') {
                    resolvedLastMode = 'tiktok-legacy';
                }
                this.state.global.lastTikTokMode = resolvedLastMode;
                try {
                    localStorage.setItem('lastTikTokMode', resolvedLastMode);
                    localStorage.setItem('tiktokModeExplicitlySelected', this.state.global.tiktokModeExplicitlySelected ? 'true' : 'false');
                } catch (_) {
                    // Ignore storage errors
                }
            }
            
            // An empty source list is still a saved configuration. Its legacy copy
            // omits newer group fields, so importing it again would lose settings.
            if (!loadedCurrentState) this.migrateOldSettings();
            
        } catch (e) {
            console.error('Error loading state:', e);
        }
        
        this.initialized = true;
        this.emit('initialized');
    }

    // Migrate from old settings format
    migrateOldSettings() {
        try {
            const oldSettings = localStorage.getItem('settings');
            if (!oldSettings) return;
            
            // Don't migrate if we already have sources in the new format
            if (this.state.sources.size > 0) {
                console.log('Skipping migration - already have sources in new format');
                return;
            }
            
            const parsed = JSON.parse(oldSettings);
            
            // Migrate URLs (sources)
            if (parsed.urls?.length) {
                parsed.urls.forEach(source => {
                    const id = this.generateSourceId(source);
                    // Sources in the old settings format are manually added sources
                    // Auto-discovered sources were never saved to the old format
                    this.state.sources.set(id, this.normalizeSavedSource({
                        id,
                        target: source.target,
                        url: source.URL || '',
                        username: source.username || '',
                        videoId: source.videoId || '',
                        isAutoDiscovered: false, // Old format only stored manual sources
                        connectionMode: source.state?.connectionMode || (source.target === 'tiktok'
                            ? (this.state.global.forceTikTokClassic
                                ? 'classic'
                                : (this.state.global.lastTikTokMode || 'tiktok-legacy'))
                            : 'classic'),
                        isVisible: source.state?.togglehtml !== "false",
                        isMuted: source.state?.togglemute === "true",
                        autoActivate: source.state?.togglelock === "true",
                        vid: null, // Window ID when active
                        wssId: null, // Generic WebSocket ID when active
                        tiktokWssId: null,
                        status: 'inactive',
                        supportsWSS: this.checkWebSocketSupport(source.target),
                        activeConnectionMode: null,
                        disableTikTokAutoFallback: false,
                        tiktokSigningApiKey: null,
                        tiktokSigningServiceUrl: null,
                        showTikTokSigningTools: false,
                        tiktokSigningParameters: null,
                        tiktokSigningRoomId: null,
                        tiktokSigningEmail: null,
                        tiktokSigningAutoValidate: false,
                        tiktokSigningProvider: 'auto'
                    }));
                });
            }
            
            // Migrate groups
            if (parsed.groups?.length) {
                parsed.groups.forEach(group => {
                    const sellerGroup = group.target === 'ebay' || group.target === 'whatnot';
                    const id = sellerGroup && group.id ? group.id : `${group.target}-${group.username}`;
                    this.state.groups.set(id, {
                        id,
                        target: group.target,
                        username: group.username,
                        ...(sellerGroup ? { sellerId: group.sellerId || group.username,
                            sellerOrigin: group.sellerOrigin || (group.target === 'ebay' ? 'https://www.ebay.com' : 'https://www.whatnot.com') } : {}),
                        isChannel: group.isChannel !== "false",
                        connectionMode: group.state?.connectionMode || (group.target === 'tiktok'
                            ? (this.state.global.forceTikTokClassic
                                ? 'classic'
                                : (this.state.global.lastTikTokMode || 'tiktok-legacy'))
                            : 'classic'),
                        autoActivate: group.state?.togglelock === "true",
                        groupVisible: group.state?.groupVisible !== "false",
                        groupMuted: group.state?.groupMuted === "true",
                        streams: [] // Will be populated with source IDs
                    });
                });
            }
            
            // Migrate global settings
            this.state.global.betaMode = localStorage.getItem('betaMode') === 'true';
            this.state.global.youtubeAutoAdd = localStorage.getItem('youtubeAutoAdd') === 'true';
            this.state.global.youtubeAutoCleanup = localStorage.getItem('youtubeAutoCleanup') === 'true';
            this.state.global.forceTikTokClassic = localStorage.getItem('forceTikTokClassic') === 'true';
            this.state.global.preferTikTokLegacy = localStorage.getItem('preferTikTokLegacy') === 'true';
            const explicitDefault = localStorage.getItem('tiktokModeExplicitlySelected');
            if (explicitDefault !== null) {
                this.state.global.tiktokModeExplicitlySelected = explicitDefault === 'true';
            }
            const allowedLastModes = new Set(['classic', 'tiktok-websocket', 'tiktok-legacy']);
            const storedLast = localStorage.getItem('lastTikTokMode');
            if (storedLast && allowedLastModes.has(storedLast)) {
                this.state.global.lastTikTokMode = storedLast;
            }
            if (!this.state.global.tiktokModeExplicitlySelected && this.state.global.lastTikTokMode === 'tiktok-websocket') {
                this.state.global.lastTikTokMode = 'tiktok-legacy';
            }
            if (!allowedLastModes.has(this.state.global.lastTikTokMode)) {
                this.state.global.lastTikTokMode = this.state.global.forceTikTokClassic
                    ? 'classic'
                    : 'tiktok-legacy';
            }
            localStorage.setItem('lastTikTokMode', this.state.global.lastTikTokMode);
            localStorage.setItem('tiktokModeExplicitlySelected', this.state.global.tiktokModeExplicitlySelected ? 'true' : 'false');
            const checkInterval = localStorage.getItem('youtubeCheckInterval');
            if (checkInterval) {
                this.state.global.youtubeCheckInterval = parseInt(checkInterval);
            }
            
            this.persist();
            
            // Optionally remove old settings after successful migration
            // localStorage.removeItem('settings');
            
        } catch (e) {
            console.error('Error migrating old settings:', e);
        }
    }

    // Generate unique ID for a source
    hashSourceKey(value) {
        const input = String(value || '');
        let hash = 5381;
        for (let i = 0; i < input.length; i++) {
            hash = ((hash << 5) + hash) ^ input.charCodeAt(i);
        }
        return (hash >>> 0).toString(36);
    }

    generateSourceId(source) {
        if (source.videoId) {
            return `${source.target}-vid-${source.videoId}`;
        } else if (source.username) {
            return `${source.target}-user-${source.username}`;
        } else if (source.url || source.URL) {
            const url = source.url || source.URL;
            const normalizedUrl = this.normalizeUrlForSession(url);
            return `${source.target}-url-${this.hashSourceKey(normalizedUrl)}`;
        }
        return `${source.target}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    ensureSessionBindings() {
        if (!this.state.global.sessionBindings || typeof this.state.global.sessionBindings !== 'object') {
            this.state.global.sessionBindings = {};
        }
        return this.state.global.sessionBindings;
    }

    normalizeUrlForSession(url) {
        try {
            const parsed = new URL(url);
            const normalizedPath = parsed.pathname.replace(/\/+$/, '') || '/';
            return `${parsed.origin.toLowerCase()}${normalizedPath}`;
        } catch (_) {
            return (url || '').trim().toLowerCase();
        }
    }

    buildSessionBindingKeys(source) {
        if (!source || typeof source !== 'object') return [];

        const keys = [];
        const target = typeof source.target === 'string' ? source.target.trim().toLowerCase() : '';
        if (!target) return keys;

        const append = (type, value) => {
            if (!value) return;
            keys.push(`${target}::${type}::${value}`);
        };

        const groupId = typeof source.groupId === 'string' ? source.groupId.trim().toLowerCase() : '';
        if (groupId) append('group', groupId);

        const username = typeof source.username === 'string' ? source.username.trim().toLowerCase() : '';
        if (username) append('user', username);

        const channelId = typeof source.channelId === 'string' ? source.channelId.trim().toLowerCase() : '';
        if (channelId) append('channel', channelId);

        const videoId = typeof source.videoId === 'string' ? source.videoId.trim() : '';
        if (videoId) append('video', videoId);

        const normalizedUrl = typeof source.url === 'string' && source.url.trim()
            ? this.normalizeUrlForSession(source.url.trim())
            : '';
        if (normalizedUrl) append('url', normalizedUrl);

        // Include explicit sessionBindingKey hint when available
        const explicitKey = typeof source.sessionBindingKey === 'string' ? source.sessionBindingKey.trim().toLowerCase() : '';
        if (explicitKey) append('explicit', explicitKey);

        // Ensure uniqueness while preserving order
        return Array.from(new Set(keys));
    }

    getRememberedSessionForSource(source) {
        const bindings = this.ensureSessionBindings();
        const keys = this.buildSessionBindingKeys(source);
        for (const key of keys) {
            const value = bindings[key];
            if (typeof value === 'string' && value.trim()) {
                if (this.isAutoOrDefaultSession(value)) {
                    delete bindings[key];
                    continue;
                }
                return value;
            }
        }
        return null;
    }

    applyRememberedSessionToSource(source) {
        if (!source || typeof source !== 'object') return;
        const hasMeaningfulSession = typeof source.customSession === 'string'
            && source.customSession.trim()
            && !this.isAutoOrDefaultSession(source.customSession);
        if (hasMeaningfulSession) return;

        const remembered = this.getRememberedSessionForSource(source);
        if (typeof remembered === 'string' && remembered.trim() && !this.isAutoOrDefaultSession(remembered)) {
            source.customSession = remembered;
        }
    }

    sessionBindingKeysChanged(newSource, oldSource) {
        if (!oldSource) return true;
        const newKeys = this.buildSessionBindingKeys(newSource);
        const oldKeys = this.buildSessionBindingKeys(oldSource);
        if (newKeys.length !== oldKeys.length) return true;

        const newSet = new Set(newKeys);
        if (newSet.size !== oldKeys.length) return true;

        for (const key of oldKeys) {
            if (!newSet.has(key)) return true;
        }
        return false;
    }

    isAutoOrDefaultSession(value) {
        if (typeof value !== 'string') return false;
        const normalized = value.trim().toLowerCase();
        if (!normalized) return true;
        return normalized === 'auto' || normalized === 'default';
    }

    updateSessionBindingsForSource(source, sessionValue, previousState = null) {
        const bindings = this.ensureSessionBindings();
        const trimmedValue = typeof sessionValue === 'string' ? sessionValue.trim() : '';
        const newKeys = this.buildSessionBindingKeys(source);

        if (!trimmedValue || this.isAutoOrDefaultSession(trimmedValue)) {
            newKeys.forEach(key => {
                delete bindings[key];
            });
        } else {
            newKeys.forEach(key => {
                bindings[key] = trimmedValue;
            });
        }

        if (previousState) {
            const oldKeys = this.buildSessionBindingKeys(previousState);
            const previousValue = typeof previousState.customSession === 'string'
                ? previousState.customSession.trim()
                : '';

            oldKeys.forEach(oldKey => {
                if (newKeys.includes(oldKey)) {
                    return;
                }
                if (!trimmedValue || this.isAutoOrDefaultSession(trimmedValue)) {
                    if (!previousValue || this.isAutoOrDefaultSession(previousValue) || bindings[oldKey] === previousValue) {
                        delete bindings[oldKey];
                    }
                } else if (previousValue && bindings[oldKey] === previousValue) {
                    delete bindings[oldKey];
                }
            });
        }
    }

    // Add a new source
    addSource(sourceData) {
        let id = sourceData.id || this.generateSourceId(sourceData);
        const defaultTikTokMode = this.state.global.forceTikTokClassic
            ? 'classic'
            : (this.state.global.lastTikTokMode || 'tiktok-legacy');
        const source = {
            id,
            target: sourceData.target,
            url: sourceData.url || '',
            username: sourceData.username || '',
            videoId: sourceData.videoId || '',
            isAutoDiscovered: sourceData.isAutoDiscovered || false,
            connectionMode: sourceData.connectionMode || (sourceData.target === 'tiktok' ? defaultTikTokMode : 'classic'),
            isVisible: sourceData.isVisible !== false,
            isMuted: sourceData.isMuted || false,
            autoActivate: sourceData.autoActivate || false,
            vid: null,
            wssId: null,
            tiktokWssId: null,
            status: 'inactive',
            groupId: sourceData.groupId || null,
            // New: reply-only mode (do not capture messages)
            replyOnly: !!sourceData.replyOnly,
            accountRole: this.normalizeAccountRole(sourceData.accountRole),
            ...sourceData // Allow additional properties
        };
        source.accountRole = this.normalizeAccountRole(source.accountRole);
        if (source.activeConnectionMode === undefined) {
            source.activeConnectionMode = null;
        }
        if (source.disableTikTokAutoFallback === undefined) {
            source.disableTikTokAutoFallback = false;
        }
        if (source.tiktokSigningApiKey === undefined) {
            source.tiktokSigningApiKey = null;
        }
        if (source.tiktokSigningServiceUrl === undefined) {
            source.tiktokSigningServiceUrl = null;
        }
        if (source.tiktokSigningParameters === undefined) {
            source.tiktokSigningParameters = null;
        }
        if (source.showTikTokSigningTools === undefined) {
            source.showTikTokSigningTools = false;
        }
        if (source.tiktokSigningProvider === undefined || !source.tiktokSigningProvider) {
            source.tiktokSigningProvider = 'auto';
        }
        if (source.target === 'tiktok' && source.connectionMode === 'tiktok-legacy' && source.tiktokSigningProvider === 'tikfinity') {
            source.tiktokSigningProvider = 'auto';
        }
        if (source.tiktokSigningProvider === 'custom') {
            source.showTikTokSigningTools = true;
        }

        this.applyRememberedSessionToSource(source);
        const initialSession = typeof source.customSession === 'string' ? source.customSession.trim() : '';
        if (initialSession && initialSession !== 'AUTO') {
            this.updateSessionBindingsForSource(source, initialSession);
        }

        // Ensure unique ID when duplicates exist (allow multiple entries for same videoId/URL)
        if (this.state.sources.has(id)) {
            // Append a short random suffix to avoid collision
            const base = id;
            let suffix = 1;
            while (this.state.sources.has(`${base}-dup-${suffix}`)) {
                suffix++;
            }
            id = `${base}-dup-${suffix}`;
            source.id = id;
        }

        this.state.sources.set(id, source);
        
        // If part of a group, add to group's streams
        if (source.groupId) {
            const group = this.state.groups.get(source.groupId);
            if (group && !group.streams.includes(id)) {
                group.streams.push(id);
            }
        }
        
        // Listeners can update the saved display order. Flush both changes together.
        this.batchPersistence(() => this.emit('sourceAdded', { source }));
        return id;
    }

    // Update source state
    updateSource(sourceId, updates, options = {}) {
        const source = this.state.sources.get(sourceId);
        if (!source) {
            console.error('Source not found:', sourceId);
            return false;
        }
        
        const oldState = { ...source };
        Object.assign(source, updates);
        source.accountRole = this.normalizeAccountRole(source.accountRole);

        const providerValue = typeof source.tiktokSigningProvider === 'string' && source.tiktokSigningProvider.trim()
            ? source.tiktokSigningProvider.trim()
            : 'auto';
        source.tiktokSigningProvider = providerValue;
        if (source.target === 'tiktok' && source.connectionMode === 'tiktok-legacy' && source.tiktokSigningProvider === 'tikfinity') {
            source.tiktokSigningProvider = 'auto';
        }
        if ((providerValue === 'custom' || providerValue === 'euler-ws' || providerValue === 'local') && source.showTikTokSigningTools !== true) {
            source.showTikTokSigningTools = true;
        }

        const sessionUpdated = Object.prototype.hasOwnProperty.call(updates, 'customSession');
        const keysChanged = this.sessionBindingKeysChanged(source, oldState);
        if (sessionUpdated || (keysChanged && typeof source.customSession === 'string')) {
            this.updateSessionBindingsForSource(source, source.customSession, oldState);
        }
        
        this.emit('sourceUpdated', { sourceId, updates, oldState });
        if (!options.skipPersist) {
            this.persist();
        }
        return true;
    }

    // Remove a source
    removeSource(sourceId) {
        const source = this.state.sources.get(sourceId);
        if (!source) return false;
        
        // Remove from group if part of one
        if (source.groupId) {
            const group = this.state.groups.get(source.groupId);
            if (group) {
                group.streams = group.streams.filter(id => id !== sourceId);
            }
        }
        
        this.state.sources.delete(sourceId);
        this.emit('sourceRemoved', { sourceId, source });
        this.persist();
        return true;
    }

    // Add a new group
    addGroup(groupData) {
        const id = groupData.id || `${groupData.target}-${groupData.username}`;
        const group = {
            id,
            target: groupData.target,
            username: groupData.username,
            isChannel: groupData.isChannel !== false,
            connectionMode: groupData.connectionMode || (groupData.target === 'tiktok'
                ? (this.state.global.forceTikTokClassic
                    ? 'classic'
                    : (this.state.global.lastTikTokMode || 'tiktok-legacy'))
                : 'classic'),
            autoActivate: groupData.autoActivate || false,
            groupVisible: groupData.groupVisible !== false,
            groupMuted: groupData.groupMuted || false,
            streams: groupData.streams || [],
            ...groupData
        };
        
        this.state.groups.set(id, group);
        this.batchPersistence(() => this.emit('groupAdded', { group }));
        return id;
    }

    // Update group state
    updateGroup(groupId, updates) {
        const group = this.state.groups.get(groupId);
        if (!group) return false;
        
        const oldState = { ...group };
        Object.assign(group, updates);
        
        // If visibility/mute changed, update all child streams
        if ('groupVisible' in updates || 'groupMuted' in updates) {
            group.streams.forEach(sourceId => {
                const source = this.state.sources.get(sourceId);
                if (source) {
                    const sourceUpdates = {};
                    if ('groupVisible' in updates) {
                        sourceUpdates.isVisible = updates.groupVisible;
                    }
                    if ('groupMuted' in updates) {
                        sourceUpdates.isMuted = updates.groupMuted;
                    }
                    this.updateSource(sourceId, sourceUpdates, { skipPersist: true });
                }
            });
        }
        
        this.emit('groupUpdated', { groupId, updates, oldState });
        this.persist();
        return true;
    }

    // Remove a group
    removeGroup(groupId) {
        const group = this.state.groups.get(groupId);
        if (!group) return false;
        
        return this.batchPersistence(() => {
            // Remove all sources in the group
            group.streams.forEach(sourceId => {
                this.removeSource(sourceId);
            });

            this.state.groups.delete(groupId);
            this.emit('groupRemoved', { groupId, group });
            return true;
        });
    }

    // Remove every source and group
    clearAllSourcesAndGroups() {
        this.batchPersistence(() => {
            const groupIds = Array.from(this.state.groups.keys());
            groupIds.forEach(groupId => {
                if (this.state.groups.has(groupId)) {
                    this.removeGroup(groupId);
                }
            });

            const remainingSourceIds = Array.from(this.state.sources.keys());
            remainingSourceIds.forEach(sourceId => {
                if (this.state.sources.has(sourceId)) {
                    this.removeSource(sourceId);
                }
            });

            const hasRootOrderEntries = Array.isArray(this.state.global.rootOrder) && this.state.global.rootOrder.length > 0;
            if (hasRootOrderEntries) {
                this.updateGlobal({ rootOrder: [] });
            }
        });

        this.emit('allSourcesCleared');
    }

    // Update global settings
    updateGlobal(updates) {
        const oldState = { ...this.state.global };
        Object.assign(this.state.global, updates);
        
        // Update individual localStorage items for compatibility
        if ('betaMode' in updates) {
            localStorage.setItem('betaMode', updates.betaMode.toString());
        }
        if ('youtubeAutoAdd' in updates) {
            localStorage.setItem('youtubeAutoAdd', updates.youtubeAutoAdd.toString());
        }
        if ('youtubeAutoCleanup' in updates) {
            localStorage.setItem('youtubeAutoCleanup', updates.youtubeAutoCleanup.toString());
        }
        if ('youtubeCheckInterval' in updates) {
            localStorage.setItem('youtubeCheckInterval', updates.youtubeCheckInterval.toString());
        }
        if ('forceTikTokClassic' in updates) {
            localStorage.setItem('forceTikTokClassic', updates.forceTikTokClassic ? 'true' : 'false');
        }
        if ('preferTikTokLegacy' in updates) {
            localStorage.setItem('preferTikTokLegacy', updates.preferTikTokLegacy ? 'true' : 'false');
        }
        if ('tiktokModeExplicitlySelected' in updates) {
            const explicit = !!updates.tiktokModeExplicitlySelected;
            this.state.global.tiktokModeExplicitlySelected = explicit;
            localStorage.setItem('tiktokModeExplicitlySelected', explicit ? 'true' : 'false');
        }
        if ('lastTikTokMode' in updates) {
            const allowed = new Set(['classic', 'tiktok-websocket', 'tiktok-legacy']);
            const requested = updates.lastTikTokMode;
            const sanitized = allowed.has(requested)
                ? requested
                : (this.state.global.forceTikTokClassic ? 'classic' : 'tiktok-legacy');
            this.state.global.lastTikTokMode = sanitized;
            localStorage.setItem('lastTikTokMode', sanitized);
            if (!('tiktokModeExplicitlySelected' in updates)) {
                this.state.global.tiktokModeExplicitlySelected = true;
                localStorage.setItem('tiktokModeExplicitlySelected', 'true');
            }
        }
        
        this.emit('globalUpdated', { updates, oldState });
        this.persist();
    }

    // Get source by various criteria
    getSource(criteria) {
        if (typeof criteria === 'string') {
            return this.state.sources.get(criteria);
        }
        
        for (const [id, source] of this.state.sources) {
            let matches = true;
            for (const [key, value] of Object.entries(criteria)) {
                if (source[key] !== value) {
                    matches = false;
                    break;
                }
            }
            if (matches) return source;
        }
        return null;
    }

    // Get all sources matching criteria
    getSources(criteria = {}) {
        const results = [];
        for (const [id, source] of this.state.sources) {
            let matches = true;
            for (const [key, value] of Object.entries(criteria)) {
                if (source[key] !== value) {
                    matches = false;
                    break;
                }
            }
            if (matches) results.push(source);
        }
        return results;
    }

    // Get group
    getGroup(groupId) {
        return this.state.groups.get(groupId);
    }

    // Get all groups
    getGroups() {
        return Array.from(this.state.groups.values());
    }
    
    // Get all sources that belong to a specific group
    getSourcesByGroup(groupId) {
        const group = this.getGroup(groupId);
        if (!group) return [];
        
        return group.streams.map(sourceId => this.getSource(sourceId)).filter(Boolean);
    }

    // Check if a video ID is already added
    isVideoIdAdded(videoId) {
        for (const source of this.state.sources.values()) {
            if (source.videoId === videoId) return true;
        }
        return false;
    }
    
    // Move source to a different group
    moveSourceToGroup(sourceId, newGroupId) {
        const source = this.getSource(sourceId);
        if (!source) return false;
        
        const newGroup = this.getGroup(newGroupId);
        if (!newGroup) return false;
        
        const oldGroupId = source.groupId; // Store old group ID before updating
        
        // Remove from old group if it has one
        if (oldGroupId) {
            const oldGroup = this.getGroup(oldGroupId);
            if (oldGroup) {
                const index = oldGroup.streams.indexOf(sourceId);
                if (index > -1) {
                    oldGroup.streams.splice(index, 1);
                }
            }
        }
        
        // Update source's group ID
        source.groupId = newGroupId;
        
        // Add to new group
        if (!newGroup.streams.includes(sourceId)) {
            newGroup.streams.push(sourceId);
        }
        
        this.emit('sourceMoved', { sourceId, oldGroupId, newGroupId });
        this.persist();
        return true;
    }

    // Bulk operations still emit each lifecycle event immediately, but write the
    // complete configuration once after all synchronous changes and listeners finish.
    batchPersistence(callback) {
        this.persistenceBatchDepth++;
        try {
            return callback();
        } finally {
            this.persistenceBatchDepth--;
            if (this.persistenceBatchDepth === 0) this.persist();
        }
    }

    // Persist state to localStorage
    persist() {
        // Startup callbacks can still change the page or source order after
        // import. Only the new renderer owns the imported source list.
        if (this.settingsImportPendingReload || this.persistenceBatchDepth > 0) return;
        try {
            const toSave = {
                sources: Array.from(this.state.sources.entries()),
                groups: Array.from(this.state.groups.entries()),
                global: this.state.global
            };
            localStorage.setItem(this.persistenceKey, JSON.stringify(toSave));
            
            // Also save in old format for compatibility
            this.saveOldFormat();
            // Chromium can otherwise leave these writes buffered until normal quit.
            // Flush the main page's session after saving both representations.
            if (typeof ipcRenderer !== 'undefined' && ipcRenderer) {
                ipcRenderer.send('user-session:flush-source-storage');
            }
            
        } catch (e) {
            console.error('Error persisting state:', e);
        }
    }

    // Save in old format for compatibility
    saveOldFormat() {
        const settings = {
            urls: [],
            groups: []
        };
        
        // Convert sources
        for (const [id, source] of this.state.sources) {
            if (!source.isAutoDiscovered && !source.groupId) {
                settings.urls.push({
                    target: source.target,
                    URL: source.url,
                    username: source.username,
                    videoId: source.videoId,
                    state: {
                        connectionMode: source.connectionMode,
                        togglehtml: source.isVisible ? "true" : "false",
                        togglemute: source.isMuted ? "true" : "false",
                        togglelock: source.autoActivate ? "true" : "false"
                    }
                });
            }
        }
        
        // Convert groups
        for (const [id, group] of this.state.groups) {
            settings.groups.push({
                target: group.target,
                username: group.username,
                ...((group.target === 'ebay' || group.target === 'whatnot') ? {
                    id: group.id, sellerId: group.sellerId, sellerOrigin: group.sellerOrigin
                } : {}),
                isChannel: group.isChannel ? "true" : "false",
                state: {
                    connectionMode: group.connectionMode,
                    togglelock: group.autoActivate ? "true" : "false",
                    groupVisible: group.groupVisible ? "true" : "false",
                    groupMuted: group.groupMuted ? "true" : "false"
                }
            });
        }
        
        localStorage.setItem('settings', JSON.stringify(settings));
    }

    // Event handling
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event).add(callback);
        return () => this.off(event, callback); // Return unsubscribe function
    }

    off(event, callback) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.delete(callback);
        }
    }

    emit(event, data = {}) {
        const callbacks = this.listeners.get(event);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(data);
                } catch (e) {
                    console.error(`Error in ${event} listener:`, e);
                }
            });
        }
    }

    // Export current state (for debugging)
    exportState() {
        return {
            sources: Object.fromEntries(this.state.sources),
            groups: Object.fromEntries(this.state.groups),
            global: { ...this.state.global }
        };
    }

    // Import state (for debugging/testing)
    importState(stateData) {
        if (stateData.sources) {
            this.state.sources = new Map(Object.entries(stateData.sources));
        }
        if (stateData.groups) {
            this.state.groups = new Map(Object.entries(stateData.groups));
        }
        if (stateData.global) {
            this.state.global = { ...this.state.global, ...stateData.global };
        }
        this.persist();
        this.emit('stateImported');
    }
}

// Create singleton instance
const stateManager = new StateManager();

// Export for use in other files
window.stateManager = stateManager;
