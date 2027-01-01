'use strict';

(function () {
	const directoryPath = "settings/sites.json";
	const types = {
		setup: "Choose setup", username: "Username or URL", roomId: "Room ID or URL", channelId: "Channel ID or URL", fixed: "No URL needed",
		connection: "Set up on activation",
		channel: "Channel URL", room: "Chat room URL", event: "Event URL", meeting: "Meeting URL",
		stream: "Live stream URL", chat: "Chat URL", popout: "Chat pop-out URL", overlay: "Overlay URL",
		widget: "Alert Box URL", dock: "OBS Dock URL", page: "Page URL", video: "Playback URL"
	};
	const hints = {
		popout: "Pop out the chat and copy the address of the new window.",
		stream: "Open the live stream with chat visible and copy the address.",
		meeting: "Copy the meeting link. Join in the source window and open chat.",
		event: "Open the live event with chat visible and copy its address.",
		room: "Open the chat room and copy its address."
	};
	// One choice can have several page scripts. Keep their actual matches intact at save time.
	const grouped = { bilibilicom: "bilibili", telegramk: "telegram", discordstreamkit: "discord", "x-studio": "x", wix2: "wix" };
	const customHosts = new Set(["owncast", "peertube", "openstreamingplatform", "nextcloud"]);
	const extraHosts = {
		youtube: ["youtu.be", "youtube.com"], slack: ["slack.com"], restream: ["restream.io"],
		whatsapp: ["whatsapp.com"], bilibili: ["bilibili.com"], discord: ["discord.com"],
		tikfinity: ["tikfinity.com"], twitch: ["twitch.tv"], x: ["twitter.com"]
	};
	let loadedManifest, directory;

	async function loadDirectory(current) {
		if (current === loadedManifest && directory) return directory;
		if (!current.content_scripts?.length) return {};
		const url = current.url || getManifestUrl();
		const bundled = /^bundled:(beta|main):/.exec(url);
		let data;
		if (!bundled) {
			try {
				data = await fetchJsonResource(new URL(directoryPath, url).href, { timeoutMs: 3500 });
			} catch (_) { }
		}
		// Never pair a local override or beta manifest with an unrelated directory.
		const branch = bundled?.[1] || ["main", "beta"].find(b => url === getSsappStaticUrl("manifest.json", b));
		if (!data && branch && window.ssappFallback?.readJson) {
			try { data = await window.ssappFallback.readJson(directoryPath, { branch }); } catch (_) { }
		}
		if (!data || typeof data !== "object" || Array.isArray(data)) return {};
		if (manifest === current) {
			loadedManifest = current;
			directory = data;
		}
		return data;
	}

	// The saved-source finder uses the same names as Browse sites, including after a restart.
	window.loadSourceDirectory = () => loadDirectory(manifest);
	window.getSourceDirectoryEntry = function (platform) {
		if (!directory || loadedManifest !== manifest) return;
		const id = { instagramlive: "instagram", bilibilitv: "bilibili", youtubeshorts: "youtube" }[platform];
		const entry = directory[id || grouped[platform] || platform];
		if (entry && ["bilibilicom", "bilibilitv", "youtubeshorts"].includes(platform)) {
			return { ...entry, name: getSourcePlatformLabel(platform) };
		}
		return entry;
	};

	window.isLocalRadioSource = target => target === "lora" || target === "netlogger";

	window.isSourceConnectionPage = function (source) {
		return isLocalRadioSource(source?.target) ||
			(source?.connectionMode === "websocket" && ["irc", "lumni", "nostr"].includes(source.target));
	};

	function buildSites(current, data) {
		const sites = new Map();
		const shortcuts = new Map();
		for (const button of document.querySelectorAll(".addnew button[data-source-type]")) {
			if (button.dataset.sourceType !== "other") shortcuts.set(button.dataset.sourceType, button);
		}
		function siteFor(id) {
			if (sites.has(id)) return sites.get(id);
			const item = {};
			for (const key of ["name", "aliases", "group", "kind", "example", "url", "hint", "guide", "icon"]) {
				if (typeof data[id]?.[key] === "string") item[key] = data[id][key];
			}
			const shortcut = shortcuts.get(id);
			const name = item.name || shortcut?.textContent.trim() || getSourcePlatformLabel(id);
			const kind = Object.hasOwn(types, item.kind) ? item.kind : shortcut ? "setup" : "page";
			const site = { id, name, kind, shortcut, item, rules: [], hosts: new Set(extraHosts[id] || []) };
			sites.set(id, site);
			return site;
		}
		for (const id of shortcuts.keys()) siteFor(id);
		for (const entry of current.content_scripts || []) {
			for (const path of entry.js || []) {
				const script = normalizeSourceScriptPath(path);
				const connection = /^sources\/websocket\/(irc|lumni|nostr)\.js$/.exec(script)?.[1];
				if (connection && data[connection]?.kind === "connection") {
					const site = siteFor(connection);
					site.connection = true;
					for (const rule of entry.matches || []) site.rules.push({ rule, file: connection });
					continue;
				}
				const file = /^sources\/([\w-]+)\.js$/.exec(script)?.[1];
				if (!file || ["autoreload", "capturevideo", "generic", "vercel"].includes(file)) continue;
				const site = siteFor(grouped[file] || file);
				for (const rule of entry.matches || []) {
					const host = /^(?:https?|\*):\/\/(?:\*\.)?([\w.-]+)\//.exec(rule)?.[1];
					if (host && host !== "localhost") site.hosts.add(host.replace(/^www\./, ""));
					site.rules.push({ rule, file });
				}
			}
		}
		const aim = siteFor("netlogger");
		aim.kind = "connection";
		aim.item.group ||= "messages";
		aim.item.aliases ||= "AIM ham radio amateur radio";
		const radio = siteFor("lora");
		radio.kind = "connection";
		radio.item.group ||= "messages";
		radio.item.aliases ||= "MeshCore Meshtastic Bluetooth USB Serial";
		const meshcast = siteFor("meshcast");
		meshcast.kind = "video";
		meshcast.hosts.add("app.meshcast.io");
		meshcast.item = { hint: "Paste a public viewer, embed, HLS or WHEP link. Enable Local video feed in the source settings." };
		for (const site of sites.values()) {
			site.search = [site.name, site.id, ...site.hosts, site.item.aliases].join(" ").toLowerCase();
		}
		return [...sites.values()].sort((a, b) => a.name.localeCompare(b.name));
	}

	function matches(site, url) {
		return site.rules.filter(({ rule }) => matchRuleShort(url.href, rule));
	}

	function identify(sites, url) {
		if (isTikfinitySiteUrl(url.href)) return sites.filter(s => s.id === "tikfinity");
		const exact = sites.filter(s => matches(s, url).length);
		if (exact.length) return exact;
		// A domain alone is enough to offer instructions, never to select a capture script.
		return sites.filter(s => [...s.hosts].some(host => url.hostname === host || url.hostname.endsWith("." + host)));
	}

	function useShortcut(site, value) {
		if (!site?.shortcut) return false;
		if (!value) return true;
		if (site.id === "shareplay") return false;
		if (site.id === "tiktok" && isTikTokLiveCenterPage(value)) return false;
		// Some chat pop-outs match the capture script but aren't channel handles.
		// Keep those URLs intact in the page form.
		try { normalizeSimpleSourceInput(site.id, value); }
		catch (_) { return false; }
		return true;
	}

	function isChannelPrompt(site) {
		return site?.shortcut && site.item.example && ["username", "channelId"].includes(site.kind)
			&& !["bigo", "loco", "vkvideo"].includes(site.id);
	}

	function openSetup(site, value) {
		closeModal();
		if (site.id === "tikfinity") showTikfinityDockSetup();
		else if (isChannelPrompt(site)) {
			return newSourcePrompt(site.id === "instagram" ? "instagramlive" : site.id, value, site.item.example);
		} else if (!value) return site.shortcut.click();
		else if (site.id === "youtube") return showYouTubeAddSourcePrompt("youtube", value);
		else if (site.id === "discord") return showDiscordAddSourcePrompt(null, value);
		else if (site.id === "rumble") {
			return /^https?:\/\/(?:www\.)?rumble\.com\/-livestream-api\/get-data\?/i.test(value)
				? newRumbleApiTrackerPrompt(value) : showRumbleAddSourcePrompt(value);
		} else if (["bilibili", "bigo", "loco", "vkvideo", "ebay", "whatnot", "houla"].includes(site.id)) {
			site.shortcut.click();
		} else {
			return newSourcePrompt(site.id === "instagram" ? "instagramlive" : site.id, value);
		}
		const input = document.getElementById("source-setup-input");
		if (input) input.value = value;
		const region = document.getElementById("bilibili-site");
		if (region && value && /(?:^|\.)bilibili\.tv$/.test(new URL(value).hostname)) region.value = "bilibilitv";
	}

	function checkPage(site, url) {
		const path = url.pathname;
		if (isChannelPrompt(site) && path === "/" && !url.search && !url.hash)
			return "Open the channel or chat and copy its address.";
		// Some scripts only start on a particular page within a broad manifest match.
		switch (site.id) {
			case "circle":
				if (!url.href.includes("/live/")) return "Open the Circle live event. Its address includes /live/.";
				break;
			case "linkedin":
				if (!/^\/(?:events\/|video\/(?:live|event|golive\/))/.test(path))
					return "Open the LinkedIn event or live video with comments visible.";
				break;
			case "pilled":
				if (!/^\/(?:comment|livechat)\/[^/]+\/?$/.test(path)) return "Copy the Pilled chat link with /livechat/ or /comment/.";
				break;
			case "rooter":
				if (!path.startsWith("/stream/")) return "Choose a Rooter stream. Its address includes /stream/.";
				break;
			case "substack":
				if (!/(?:liveStream=|\/live-stream\/)/i.test(url.href))
					return "Copy the live video link with /live-stream/ or liveStream= in the address.";
				break;
			case "rplay":
				if (!/^\/live\/chat\/box\/[a-f0-9]{24}\/?$/i.test(path))
					return "Copy the RPLAY chat box link including the full 24-character ID.";
				break;
			case "streamate":
				if (!/^\/cam\/[a-z0-9_-]+\/?$/i.test(path)) return "Include the room name after /cam/.";
				break;
			case "livejasmin":
				if (!/^\/[a-z]{2}\/chat\/[a-z0-9_-]+\/?$/i.test(path)) return "Include the language code and the name after /chat/.";
				break;
			case "prime":
				if (!/^\/[^/]+\/?$/.test(path) || url.searchParams.get("chat_popout") !== "1")
					return "Copy the channel pop-out link including chat_popout=1.";
				break;
			case "razo":
				if (!/^\/(?:watch\/[^/]+|dashboard\/chat-popout|overlay\/chat\/[^/]+|obs\/chat)\/?$/.test(path))
					return "Copy the Razo watch page, chat pop-out or overlay link.";
				break;
			case "starvios":
				if (!/^\/popout\/chat\/[^/]+\/?$/.test(path)) return "Include the channel name after /popout/chat/.";
				break;
			case "livacha":
				if (!/^\/chat\/[^/]+\/?$/.test(path)) return "Include the room name after /chat/.";
				break;
			case "wtv":
				if (!/^\/[^/]+\/chat\/?$/.test(path)) return "Copy the w.tv channel address ending in /chat.";
				break;
			case "slack":
				if (!/^\/client\/[^/]+\/[^/]+/.test(path)) return "This link is missing the channel. Select a channel first.";
				break;
			case "ftjmedia":
				if (!/^\/live-watch\/?$/.test(path) || !/^\d+$/.test(url.searchParams.get("id") || ""))
					return "Copy the live stream link including the number after id=.";
				break;
			case "mixlr":
				if (!/^\/events\/.+/.test(path)) return "Choose a specific Mixlr event. Its address includes /events/.";
				break;
			case "altstream":
				if (!/^\/[^/]+(?:\/chat)?\/?$/.test(path) || /^\/(login|signup|discover)\/?$/i.test(path))
					return "Open a channel or enter its username.";
				break;
			case "peertube":
				if (!/^\/plugins\/livechat\/.*router\/webchat\/room\/.+/.test(path) &&
					!(path === "/p/livechat/room" && url.searchParams.get("room")))
					return "Pop out the PeerTube chat and copy the full room address.";
				break;
			case "robotstreamer":
				if (!/^\d+$/.test(url.searchParams.get("c") || "")) return "Copy the chat link including the channel number after c=.";
				break;
			case "meshcast":
				if (!getMeshcastPlayback(url.href)) return site.item.hint;
				break;
			default:
				if (site.kind === "meeting" && path === "/" && !url.search) return "Copy the link for a specific meeting.";
		}
		return "";
	}

	function icon(site, current) {
		const image = document.createElement("img");
		image.alt = "";
		image.width = image.height = 32;
		image.loading = "lazy";
		const file = /^[\w-]+\.png$/.test(site.item.icon) ? site.item.icon : site.id + ".png";
		const base = current.url || getManifestUrl();
		const fallback = () => {
			const initials = document.createElement("span");
			initials.className = "site-initial";
			initials.textContent = site.name[0];
			image.replaceWith(initials);
		};
		image.onerror = fallback;
		if (site.id === "meshcast" || isLocalRadioSource(site.id)) image.src = getSourceIconUrl(site.id);
		else if (base.startsWith("bundled:")) {
			window.ssappFallback.resolveUrl("sources/images/" + file, { branch: base.split(":")[1] })
				.then(url => { if (url?.url) image.src = url.url; else fallback(); }).catch(fallback);
		} else image.src = new URL("sources/images/" + file, base).href;
		return image;
	}

	window.showSourcePicker = async function (initialValue = "") {
		const current = manifest;
		const modal = showModal(`<div class="modal-content source-setup site-picker" role="dialog" aria-labelledby="site-title">
			<div class="site-heading">
				<button type="button" data-back hidden>← ${translate("sites.all")}</button>
				<h2 id="site-title">${translate("setup.addSource")}</h2>
				<button type="button" data-close aria-label="${translate("setup.cancel")}">×</button>
			</div>
			<div class="site-directory">
				<input type="search" autocomplete="off" spellcheck="false" placeholder="${translate("sites.search")}"
					aria-label="${translate("sites.search")}" aria-controls="site-results">
				<div class="site-filters"></div>
				<div id="site-results"></div>
				<div class="site-footer"><button type="button" data-custom>${translate("sites.custom")}</button>
					<span role="status">Loading sites...</span></div>
			</div>
			<form hidden></form>
		</div>`);
		const find = selector => modal.querySelector(selector);
		const search = find("input");
		const status = find('[role="status"]');
		const results = find("#site-results");
		const back = find("[data-back]");
		const form = find("form");
		const custom = find("[data-custom]");
		const title = find("h2");
		const panel = find(".site-picker");
		let category = "all", previous, position = 0, pendingUrl = "", promoted;
		find("[data-close]").onclick = () => closeModal();
		search.focus();
		search.value = initialValue;
		// Include addresses the picker accepts without a scheme, such as localhost/chat.
		const privacy = { ...getSourceSetupPrivacy(), isPageUrl: value => !!parseSourcePageUrl(value.trim()) };
		protectSourceUrlInput(search, privacy);
		custom.disabled = true;
		const data = await loadDirectory(current);
		if (!modal.isConnected) return;
		if (manifest !== current) return showSourcePicker(search.value);
		const sites = buildSites(current, data);
		const buttons = new Map();
		const filters = find(".site-filters");

		function draw() {
			const query = search.value.trim().toLowerCase();
			const words = query.split(/\s+/);
			const url = parseSourcePageUrl(search.value.trim());
			const suggestions = url ? identify(sites, url) : [];
			const isUrl = query.includes("/") || query.includes(":");
			pendingUrl = isUrl && url ? url.href : "";
			// Keep keyboard navigation in the same order as the visible cards.
			if (promoted) {
				results.insertBefore(promoted.button, promoted.next);
				promoted = null;
			}
			let count = 0;
			for (const [site, button] of buttons) {
				const include = suggestions.length ? suggestions.includes(site)
					: !isUrl && words.every(word => site.search.includes(word));
				button.hidden = !include || category !== "all" && (site.item.group || "live") !== category;
				if (button.hidden) continue;
				if (count && !promoted && (query === site.name.toLowerCase() || query === site.id)) {
					promoted = { button, next: button.nextSibling };
					results.prepend(button);
				}
				count++;
			}
			for (const button of filters.children) button.setAttribute("aria-pressed", String(button.dataset.category === category));
			results.scrollTop = 0;
			status.textContent = count ? (pendingUrl && count > 1 ? "Choose a matching site" : translateTemplate("sites.count", { count }))
				: isUrl && !url ? "Enter a full http:// or https:// URL."
					: pendingUrl ? "Unknown domain. Choose Custom URL." : translate("sites.noMatches");
		}

		function fromSearch() {
			const value = search.value.trim();
			const url = parseSourcePageUrl(value);
			if (url && /[/:]/.test(value)) {
				const choices = identify(sites, url);
				if (choices.length <= 1) return select(choices[0], url.href);
			}
			results.querySelector("button:not([hidden])")?.focus();
		}

		const groups = new Set(sites.map(site => site.item.group || "live"));
		for (const key of ["all", "live", "messages", "meetings", "alerts"]) {
			if (key !== "all" && !groups.has(key)) continue;
			const button = document.createElement("button");
			button.type = "button";
			button.dataset.category = key;
			button.textContent = translate("sites." + key);
			button.onclick = () => { category = key; draw(); };
			filters.append(button);
		}
		filters.hidden = groups.size < 2;
		for (const site of sites) {
			const button = document.createElement("button");
			button.type = "button";
			button.dataset.site = site.id;
			const text = document.createElement("span");
			text.textContent = site.name;
			const label = document.createElement("small");
			label.textContent = types[site.kind];
			text.append(label);
			button.append(icon(site, current), text);
			button.onclick = () => select(site, pendingUrl);
			buttons.set(site, button);
			results.append(button);
		}
		search.oninput = event => {
			category = "all";
			draw();
			if (event.inputType === "insertFromPaste" && pendingUrl) fromSearch();
		};
		find(".site-directory").onkeydown = event => {
			if (event.isComposing || event.keyCode === 229) return;
			const visible = [...results.querySelectorAll("button:not([hidden])")];
			if (event.target === search && event.key === "Enter") {
				event.preventDefault();
				if (pendingUrl) fromSearch();
				else if (visible.length === 1) visible[0].click();
				else visible[0]?.focus();
			} else if (event.target === search && event.key === "ArrowDown") {
				event.preventDefault();
				visible[0]?.focus();
			} else if (results.contains(event.target) && event.key.startsWith("Arrow")) {
				event.preventDefault();
				const cols = getComputedStyle(results).gridTemplateColumns.split(" ").length;
				const dir = getComputedStyle(results).direction === "rtl" ? -1 : 1;
				const offset = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -dir, ArrowRight: dir }[event.key];
				const index = visible.indexOf(event.target) + offset;
				(index < 0 ? search : visible[index])?.focus();
			}
		};
		custom.disabled = false;
		custom.onclick = () => select(null, pendingUrl);
		back.onclick = () => {
			form.hidden = true;
			form.replaceChildren();
			panel.classList.remove("editing");
			back.hidden = true;
			title.textContent = translate("setup.addSource");
			find(".site-directory").hidden = false;
			results.scrollTop = position;
			(previous || search).focus({ preventScroll: true });
		};

		function select(site, value = "") {
			if (isLocalRadioSource(site?.id)) {
				closeModal();
				const address = site.id === "netlogger" ? "netlogger://aim/" : "lora://radio/";
				return newOtherSource(site.id, address, false, { username: site.name })
					.then(revealAddedSource).catch(error => Toast.error("Unable to add source", error.message));
			}
			if (useShortcut(site, value) || site?.id === "tikfinity") {
				return openSetup(site, value);
			}
			if (form.hidden) {
				previous = document.activeElement;
				position = results.scrollTop;
			}
			find(".site-directory").hidden = true;
			panel.classList.add("editing");
			back.hidden = false;
			title.textContent = site ? site.name : translate("sites.custom");
			if (site) title.prepend(icon(site, current));
			form.hidden = false;
			setup(site, value);
		}

		function setup(site, value) {
			const item = site?.item || {};
			const alt = site?.id === "altstream";
			// Only the built-in page on this channel is interchangeable with choosing the card.
			const connectionUrl = site?.connection
				? getSsappHostedBase(isBetaMode ? "beta" : "main") + "/sources/websocket/" + site.id + ".html" : "";
			const connection = connectionUrl && (!value || value === connectionUrl);
			const fixed = site?.kind === "fixed" && !value && !!item.url;
			const label = alt ? types.username : !site || site.shortcut || site.connection || site.kind === "fixed" ? types.page : types[site.kind];
			form.innerHTML = `<p data-instruction></p>
				<label for="site-input"></label>
				<input id="site-input" type="text" autocomplete="off" spellcheck="false" aria-describedby="site-feedback">
				<button type="button" data-edit hidden>Use a different URL</button>
				<div data-manual hidden><label for="site-manual">Site on this domain</label>
					<select id="site-manual"><option value="">Choose a site</option></select></div>
				<div id="site-feedback" role="status"></div>
				<button type="button" data-switch hidden></button>
				<details class="source-setup-help" hidden><summary></summary>
					<div data-steps></div><div class="site-example" dir="ltr"></div>
				</details>
				<div class="source-setup-buttons"><button type="button" data-type="cancel">${translate("setup.cancel")}</button>
					<button type="submit">${translate("setup.addSource")}</button></div>`;
			const input = find("#site-input");
			const feedback = find("#site-feedback");
			const manual = find("#site-manual");
			const submit = find('[type="submit"]');
			const change = find("[data-switch]");
			const help = find("details");
			const fieldLabel = find('label[for="site-input"]');
			fieldLabel.textContent = label;
			if (connection) fieldLabel.hidden = input.hidden = true;
			input.value = fixed ? item.url : value;
			protectSourceUrlInput(input, privacy);
			input.readOnly = fixed;
			find("[data-edit]").hidden = !fixed;
			find("[data-edit]").onclick = () => { setup(site, input.value); find("#site-input").select(); };
			find('[data-type="cancel"]').onclick = () => closeModal();
			if (!site) {
				find("[data-manual]").hidden = false;
				for (const choice of sites) {
					if (choice.rules.length && !choice.connection) manual.add(new Option(choice.name, choice.id));
				}
			}
			function showInstructions(choice) {
				const info = choice?.item || {};
				const hint = choice?.connection && !connection ? "Use the full address of the connection page."
					: info.hint || hints[choice?.kind] || "Copy the address of the page showing your chat.";
				find("[data-instruction]").textContent = choice ? hint : "Choose the software behind this page. If it isn't listed, SSApp has no matching setup.";
				input.placeholder = alt ? "Channel username or URL" : info.example || "https://...";
				const steps = find("[data-steps]");
				const example = find(".site-example");
				const url = info.example || "";
				const guide = /^[\w-]+\.html(#[\w-]+)?$/.test(info.guide);
				help.hidden = !url;
				help.open = false;
				find("summary").textContent = alt ? "Which username?" : guide ? "Example and setup guide" : "Example URL";
				find("[data-guide]")?.remove();
				example.replaceChildren();
				const highlight = url.match(/\/client\/.+|\?id=.+|\/events\/.+|USERNAME|CHANNEL|ROOM|CHURCH|EVENT/)?.[0];
				if (alt) steps.textContent = "Use the name between the site address and /chat.";
				if (!highlight) example.textContent = url;
				else {
					const start = url.indexOf(highlight);
					const part = document.createElement("mark");
					part.textContent = highlight;
					example.append(url.slice(0, start), part, url.slice(start + part.textContent.length));
				}
				if (guide) {
					const link = document.createElement("a");
					link.dataset.guide = "";
					link.href = getSsappHostedBase(isBetaMode ? "beta" : "main") + "/docs/" + info.guide;
					link.target = "_blank";
					link.rel = "noopener";
					link.textContent = "Setup guide";
					if (url) help.append(link);
					else help.after(link);
				}
			}
			showInstructions(site);

			function validate(typing = false) {
				const raw = input.value.trim();
				const generated = alt && /^@?[\w-]+$/.test(raw);
				const url = parseSourcePageUrl(generated ? "https://altstream.online/" + raw.replace(/^@/, "") + "/chat" : raw);
				const chosen = site || sites.find(s => s.id === manual.value);
				let error = "", message = "", switchTo, target, manualOption = false, homepage = false, channel = false;
				if (manifest !== current) error = "The source list changed. Reopen Browse sites.";
				else if (raw && !url) error = alt ? "Enter an Altstream username or channel URL." : "Enter a full http:// or https:// URL.";
				else if (url && chosen) {
					const routes = matches(chosen, url);
					const candidates = routes.length ? [] : identify(sites, url);
					const other = candidates.find(s => s !== chosen);
					if (other && !candidates.includes(chosen) && (site || matches(other, url).length)) {
						error = "This looks like a " + other.name + " link.";
						switchTo = other;
					} else if (isChannelPrompt(site) && useShortcut(site, url.href)) {
						// A corrected channel link can be valid even when only the chat URL matches the script.
						channel = true;
						message = site.name + " channel recognized";
					} else {
						if (site) error = checkPage(site, url);
						if (!error && site && !routes.length && !customHosts.has(site.id) && site.id !== "meshcast") {
							error = item.url ? "Use the " + site.name + " chat page." : "This URL doesn't match a known " + site.name + " page.";
							manualOption = true;
						}
						if (error) {
							if (!typing && !help.hidden) help.open = true;
						} else {
							target = chosen.id === "meshcast" ? "" : routes[0]?.file || chosen.id;
							if (generated) message = privacy.hideLinks ? chosen.name + " channel recognized" : url.href;
							else if (!routes.length && target) message = "Use " + chosen.name + (privacy.hideLinks ? " on this site" : " on " + url.hostname);
							else if (url.pathname === "/" && !url.search && !url.hash && ["stream", "event"].includes(chosen.kind)
								&& !["megaphonetv", "onlinechurch"].includes(chosen.id)) {
								homepage = true;
								message = "This looks like a homepage. Check that the live chat is visible.";
							} else if (!fixed) message = chosen.name + " URL recognized";
						}
					}
				}
				feedback.textContent = typing && error ? "" : error || message;
				feedback.classList.toggle("site-error", !!error);
				feedback.classList.toggle("site-warning", homepage);
				input.setAttribute("aria-invalid", String(!typing && !!error));
				submit.disabled = (!url && !connection) || !chosen || !!error;
				change.hidden = typing || (!switchTo && !manualOption);
				change.textContent = switchTo ? "Switch to " + switchTo.name : item.url ? "Use " + site?.name + " URL" : translate("sites.custom");
				change.onclick = () => select(switchTo || (item.url ? site : null), switchTo ? url.href : item.url ? "" : raw);
				return submit.disabled ? null : { url, target, name: chosen.name, channel };
			}
			manual.onchange = () => {
				showInstructions(sites.find(s => s.id === manual.value));
				validate();
			};
			input.oninput = event => validate(event.inputType === "insertText" && event.data?.length === 1);
			input.onkeydown = event => {
				if (event.key === "Enter" && !event.isComposing && submit.disabled) validate();
			};
			input.onblur = () => validate();
			form.onsubmit = async event => {
				event.preventDefault();
				const result = validate();
				if (!result) { input.focus(); return; }
				submit.disabled = true;
				closeModal();
				try {
					let row;
					if (connection || result.url?.href === connectionUrl) {
						row = await newOtherSource(site.id, connectionUrl, false, {
							connectionMode: "websocket", sourceFile: "sources/websocket/" + site.id + ".js", username: site.name
						});
					} else if (result.channel) {
						row = await newSource(site.id, result.url.href);
					} else {
						row = await addOtherSourceFromUrl(result.target, result.url.href, result.name);
					}
					revealAddedSource(row);
				} catch (error) {
					Toast.error("Unable to add source", error.message);
				}
			};
			validate();
			if (fixed || connection) submit.focus();
			else if (!site && value) manual.focus();
			else input.focus();
		}

		draw();
		if (search.value && pendingUrl) fromSearch();
	};
})();
