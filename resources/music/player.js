"use strict";

window.musicLibrary = (() => {
	const $ = (id) => document.getElementById("ml-" + id);
	const bar = document.getElementById("music-player");
	const library = document.getElementById("music-library");
	const paths = {
		play: "M6 4v16l14-8z",
		pause: "M6 4h4v16H6z M14 4h4v16h-4z",
		stop: "M5 5h14v14H5z",
		prev: "M5 4v16 M19 5v14L7 12z",
		next: "M19 4v16 M5 5v14l12-7z",
		shuffle: "M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3m4-6c1-2 3-3 5-3h2m-3-3 3 3-3 3",
		repeat: "M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3m4 5v2a4 4 0 0 1-4 4H4l3-3m-3 3 3 3",
		one: "M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3m4 5v2a4 4 0 0 1-4 4H4l3-3m-3 3 3 3M10 11l2-2v6",
		songs: "M9 17V5l12-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m12-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0",
		mixes: "M3 10v4m4-8v12m5-16v20M17 6v12m4-8v4",
		star: "m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3-5.7-3-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z",
		more: "M4 12h.5m7.25 0h.5m7.25 0h.5",
		plus: "M12 4v16M4 12h16",
		download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
		check: "M4 12l5 5L20 6",
		volume: "M4 9h4l5-5v16l-5-5H4zM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12",
		mute: "M4 9h4l5-5v16l-5-5H4zM17 10l5 5m0-5-5 5",
		external: "M14 4h6v6M20 4 10 14M10 5H4v15h15v-6",
		folder: "M3 5h7l2 3h9v11H3z",
		file: "M6 3h8l4 4v14H6z M14 3v5h4",
		list: "M3 6h17M3 12h10M3 18h8m5-6v9l6-4.5z",
		queue: "M3 5h18M3 11h12M3 17h8m5 0 2 2 4-5",
		remove: "m6 6 12 12M6 18 18 6",
		up: "m6 11 6-6 6 6m-6-6v14",
		down: "m6 13 6 6 6-6m-6 6V5",
		settings: "M3 6h6m4 0h8M3 12h11m4 0h3M3 18h4m4 0h10M9 4v4m9 2v4M7 16v4",
	};
	function icon(el, name, label) {
		el.dataset.icon = name;
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("viewBox", "0 0 24 24");
		svg.setAttribute("aria-hidden", "true");
		const path = document.createElementNS(svg.namespaceURI, "path");
		path.setAttribute("d", paths[name]);
		svg.append(path);
		el.querySelector("svg")?.remove();
		el.prepend(svg);
		if (label) {
			el.title = label;
			el.setAttribute("aria-label", label);
		}
	}
	function make(tag, cls, text) {
		const el = document.createElement(tag);
		if (cls) el.className = cls;
		if (text != null) el.textContent = text;
		return el;
	}
	function button(symbol, label, run, visible = false) {
		const el = make("button");
		el.type = "button";
		if (visible) el.append(make("span", "", label));
		icon(el, symbol, label);
		el.onclick = () => {
			if (el.parentNode === $("menu")) $("menu").hidePopover();
			run(el);
		};
		return el;
	}
	for (const root of [bar, library]) {
		for (const el of root.querySelectorAll("[data-icon]")) icon(el, el.dataset.icon, el.getAttribute("aria-label"));
	}
	function clock(seconds) {
		const n = Math.max(0, Math.floor(seconds || 0));
		const pad = (x) => String(x).padStart(2, "0");
		return (
			(n >= 3600 ? Math.floor(n / 3600) + ":" + pad(Math.floor(n / 60) % 60) : Math.floor(n / 60)) + ":" + pad(n % 60)
		);
	}
	function art(el, track) {
		el.replaceChildren();
		if (!track || track.local) {
			el.className = "ml-art ml-note";
			el.style.backgroundPosition = "";
			icon(el, "songs");
			return;
		}
		const effects = track.art >= 9;
		const tile = track.art - (effects ? 9 : 0);
		const cols = effects ? 4 : 3;
		el.className = effects ? "ml-art ml-effect" : "ml-art";
		el.style.backgroundPosition =
			((tile % cols) * 100) / (cols - 1) + "% " + (Math.floor(tile / cols) * 100) / (effects ? 11 : 2) + "%";
	}
	const call = (action, id) => ipcRenderer.invoke("music:library", action, id);
	const catalog = new Map();
	const storage = "ssappMusicV1";
	const state = { volume: 35, fade: 0, shuffle: false, repeat: "off", lists: [], favorites: [], files: [] };
	let section = "songs",
		filtered = [],
		initialized = false,
		ready = false,
		notice;
	const sections = {
		songs: ["songs", "Stream music"],
		mixes: ["mixes", "DJ mixes"],
		favorites: ["star", "Favorites"],
		offline: ["download", "Downloads"],
		local: ["folder", "My files"],
		queue: ["queue", "Play queue"],
	};
	const player = new MusicPlayback(state, changed, playbackError);
	const playlist = () => state.lists.find((list) => list.id === section);
	const playable = (track) => !track.preview || !!track.saved;
	function save() {
		try {
			localStorage.setItem(storage, JSON.stringify(state));
		} catch (_) {
			message("Music settings could not be saved. Try a smaller folder.");
		}
	}
	async function playbackError(text, download) {
		message(text);
		if (!download) return;
		try {
			// A file may have been moved while the library was open.
			download.saved = await call("saved", download.id);
			render();
		} catch (error) {
			message(error);
		}
	}
	function message(text) {
		clearTimeout(notice);
		$("message").hidden = false;
		$("message").textContent = String(text.message || text).replace(/^Error invoking remote method .*?: Error: /, "");
		notice = setTimeout(() => ($("message").hidden = true), 6500);
		if (!library.offsetWidth) Toast.error("Music", $("message").textContent);
	}
	function menu(anchor, items) {
		const panel = $("menu");
		panel.replaceChildren(...items);
		panel.showPopover();
		const box = anchor.getBoundingClientRect();
		panel.style.left = Math.max(8, Math.min(box.left, innerWidth - panel.offsetWidth - 12)) + "px";
		panel.style.top = Math.max(8, Math.min(box.bottom + 4, innerHeight - panel.offsetHeight - 10)) + "px";
		panel.querySelector("button:not(:disabled)")?.focus();
	}
	$("cancel").onclick = () => $("dialog").close();
	function ask(text, action, value, accept) {
		const dialog = $("dialog"),
			field = $("input");
		$("prompt").textContent = text;
		$("confirm").textContent = action;
		field.hidden = value == null;
		field.value = value || "";
		field.oninput = () => ($("confirm").disabled = !field.hidden && !field.value.trim());
		field.oninput();
		dialog.returnValue = "";
		dialog.onclose = () => {
			if (dialog.returnValue === "ok") accept(field.value.trim());
		};
		dialog.showModal();
		if (!field.hidden) {
			field.focus();
			field.select();
		}
	}
	function openSection(id) {
		section = id;
		$("search").value = "";
		$("category").value = "";
		$("results").scrollTop = 0;
		$("message").hidden = true;
		render();
		$("playlists").querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
	}
	function createList(track) {
		ask("New playlist", "Create", "", (name) => {
			const list = { id: crypto.randomUUID(), name, tracks: track ? [track.id] : [] };
			state.lists.push(list);
			save();
			if (track) {
				sidebar();
				message("Added to " + name);
			} else openSection(list.id);
		});
	}
	function addToList(anchor, track) {
		const buttons = state.lists.map((list) => {
			const exists = list.tracks.includes(track.id);
			const item = button(
				exists ? "check" : "list",
				list.name,
				() => {
					list.tracks.push(track.id);
					save();
					sidebar();
					message("Added to " + list.name);
				},
				true
			);
			item.disabled = exists;
			return item;
		});
		const choices = [button("plus", "New playlist", () => createList(track), true), ...buttons];
		if (player.current && player.current !== track) {
			choices.push(
				button(
					"next",
					"Play next",
					() => {
						const others = player.order.filter((item) => item !== track);
						player.editQueue(track, others.indexOf(player.current) + 1);
						message(track.title + " plays next");
					},
					true
				)
			);
			if (!player.order.includes(track))
				choices.push(
					button(
						"queue",
						"Add to queue",
						() => {
							player.editQueue(track, player.order.length);
							message("Added to play queue");
						},
						true
					)
				);
		}
		menu(anchor, choices);
	}
	$("create").onclick = () => createList();
	$("section").onchange = () => openSection($("section").value);
	$("manage").onclick = () => {
		const list = playlist();
		const items = [
			button(
				"list",
				"Rename playlist",
				() =>
					ask("Rename playlist", "Save", list.name, (name) => {
						list.name = name;
						save();
						render();
					}),
				true
			),
			button(
				"remove",
				"Delete playlist",
				() =>
					ask('Delete playlist "' + list.name + '"?', "Delete", null, () => {
						state.lists.splice(state.lists.indexOf(list), 1);
						save();
						openSection("songs");
					}),
				true
			),
		];
		const missing = collection().filter((t) => !t.local && !t.saved && t.received == null);
		if (missing.length) {
			const mb = Math.ceil(missing.reduce((sum, t) => sum + t.bytes, 0) / 1000000);
			items.unshift(button("download", "Download playlist (" + mb + " MB)", () => enqueue(missing), true));
		}
		menu($("manage"), items);
	};
	function listMenu(anchor, track) {
		const list = playlist();
		const i = list ? list.tracks.indexOf(track.id) : player.order.indexOf(track);
		function move(to) {
			if (!list) return player.editQueue(track, to);
			list.tracks.splice(i, 1);
			if (to >= 0) list.tracks.splice(to, 0, track.id);
			save();
			render();
		}
		const items = [];
		if (i > 0) items.push(button("up", "Move up", () => move(i - 1), true));
		if (i < (list ? list.tracks : player.order).length - 1)
			items.push(button("down", "Move down", () => move(i + 1), true));
		if (list || track !== player.current) {
			items.push(button("remove", list ? "Remove from playlist" : "Remove from queue", () => move(-1), true));
		}
		if (!list) items.push(button("plus", "Add to playlist", () => addToList(anchor, track), true));
		menu(anchor, items);
	}

	async function importMusic(type) {
		try {
			const files = await call(type);
			if (!files.length) return;
			let added = 0;
			for (const track of files) {
				if (catalog.has(track.id)) continue;
				catalog.set(track.id, track);
				state.files.push(track);
				added++;
			}
			save();
			openSection("local");
			if (added < files.length) message(added ? "Added " + added + " new tracks." : "Already in My files.");
		} catch (error) {
			message(error);
		}
	}
	$("import").onclick = () =>
		menu($("import"), [
			button("file", "Add files", () => importMusic("files"), true),
			button("folder", "Add folder", () => importMusic("folder"), true),
		]);
	$("effects").onclick = async () => {
		try {
			const page = await resolveSocialStreamPage("audio-library.html");
			if (!page?.url) throw new Error("The sound library is unavailable.");
			window.open(new URL("audio-library.html", page.url).href, "_blank", "noopener");
		} catch (error) {
			message(error);
		}
	};
	function forget(track) {
		if (player.queue.includes(track)) {
			message("Remove this track from the queue or stop playback first.");
			return;
		}
		ask('Remove "' + track.title + '" from My files and playlists? The file stays on disk.', "Remove", null, () => {
			state.files = state.files.filter((t) => t.id !== track.id);
			state.favorites = state.favorites.filter((id) => id !== track.id);
			for (const list of state.lists) list.tracks = list.tracks.filter((id) => id !== track.id);
			catalog.delete(track.id);
			save();
			render();
		});
	}
	// One transfer at a time, even for a whole playlist.
	const pending = [];
	let downloading = false;
	async function enqueue(tracks) {
		for (const track of tracks) {
			if (track.received == null) track.received = -1;
			pending.push(track);
		}
		render();
		if (downloading) return;
		downloading = true;
		while (pending.length) {
			const track = pending.shift();
			if (track.received < 0) track.received = 0;
			render();
			try {
				track.saved = await call("download", track.id);
			} catch (error) {
				message(error);
			}
			delete track.received;
			render();
		}
		downloading = false;
	}
	function cancel(track) {
		const i = pending.indexOf(track);
		if (i === -1) return call("cancel", track.id).catch(message);
		pending.splice(i, 1);
		delete track.received;
		render();
	}
	function downloadProgress(el, track) {
		const percent = track.received < 0 ? "Queued" : Math.floor((track.received / track.bytes) * 100) + "%";
		el.querySelector("span").textContent = percent;
		el.title = "Cancel download of " + track.title + " (" + percent + ")";
		el.setAttribute("aria-label", el.title);
	}
	function savedMenu(anchor, track) {
		const show = button(
			"folder",
			"Show in folder",
			async () => {
				try {
					await call("reveal", track.id);
				} catch (error) {
					track.saved = "";
					render();
					message(error);
				}
			},
			true
		);
		const remove = button(
			"remove",
			"Remove download",
			() => {
				if (player.queue.includes(track)) {
					message("Stop the play queue before removing this download.");
					return;
				}
				ask('Move the downloaded copy of "' + track.title + '" to the trash?', "Remove", null, async () => {
					try {
						await call("remove", track.id);
						track.saved = "";
						render();
					} catch (error) {
						message(error);
					}
				});
			},
			true
		);
		menu(anchor, [show, remove]);
	}
	function downloadButton(track) {
		if (track.local) return button("remove", "Remove from My files", () => forget(track));
		if (track.saved) {
			const el = button("check", "Downloaded • Show or remove " + track.title, (b) => savedMenu(b, track));
			el.className = "ml-saved";
			return el;
		}
		if (track.received != null) {
			const el = button("remove", "Cancel", () => cancel(track), true);
			el.id = "ml-job-" + track.id;
			el.className = "ml-job";
			downloadProgress(el, track);
			return el;
		}
		const mb = (track.bytes / 1000000).toFixed(track.preview ? 0 : 1) + " MB";
		const el = button("download", "Download " + track.title + " (" + mb + ")", () => enqueue([track]));
		if (track.preview) el.append(mb);
		return el;
	}
	function sidebar() {
		const focused = $("sidebar").contains(document.activeElement) && document.activeElement.dataset.section;
		function nav(id, symbol, name, count) {
			const link = button(symbol, name, () => openSection(id), true);
			link.dataset.section = id;
			if (id === section) link.setAttribute("aria-current", "page");
			if (count) link.append(make("small", "", count));
			return link;
		}
		const items = [...catalog.values()];
		const active = items.filter((t) => t.received != null).length;
		const counts = {
			offline: active ? active + " ↓" : items.filter((t) => t.saved).length,
			local: state.files.length,
			favorites: state.favorites.length,
			queue: player.order.length,
		};
		$("browse").replaceChildren(
			...Object.entries(sections).map(([id, [symbol, name]]) => nav(id, symbol, name, counts[id]))
		);
		$("playlists").replaceChildren(...state.lists.map((list) => nav(list.id, "list", list.name, list.tracks.length)));
		const playlists = make("optgroup");
		playlists.label = "Playlists";
		playlists.append(...state.lists.map((list) => new Option(list.name, list.id)));
		$("section").replaceChildren(...Object.entries(sections).map(([id, [, name]]) => new Option(name, id)));
		if (state.lists.length) $("section").append(playlists);
		$("section").value = section;
		if (focused)
			$("sidebar")
				.querySelector('[data-section="' + CSS.escape(focused) + '"]')
				?.focus({ preventScroll: true });
	}
	function collection() {
		const items = [...catalog.values()];
		switch (section) {
			case "songs":
				return items.filter((t) => !t.preview && !t.local);
			case "mixes":
				return items.filter((t) => t.preview);
			case "offline":
				return items.filter((t) => t.saved || t.received != null);
			case "local":
				return state.files;
			case "favorites":
				return state.favorites.map((id) => catalog.get(id)).filter(Boolean);
			case "queue":
				return player.order;
			default:
				return playlist()
					.tracks.map((id) => catalog.get(id))
					.filter(Boolean);
		}
	}
	function play(track) {
		if (section === "queue" && track) player.load(player.order.indexOf(track));
		else player.start(filtered.filter(playable), track);
	}
	function row(track) {
		const el = make("div", "ml-row");
		el.dataset.track = track.id;
		const preview = !playable(track);
		const start = button("play", "Play " + track.title, () => {
			if (preview || player.previewTrack === track) player.listen(track);
			else if (player.current === track && !player.preview) player.toggle();
			else play(track);
		});
		start.className = "ml-start";
		const cover = make("span");
		art(cover, track);
		const metadata = make("span", "ml-title");
		metadata.append(make("strong", "", track.title), make("small", "", track.category));
		const title = make("button", "ml-info");
		title.title = track.description || track.title;
		title.onclick = () => start.click();
		title.append(cover, metadata);
		if (track.preview) {
			el.classList.add("ml-mix");
			metadata.querySelector("small").textContent = track.category + " · " + clock(track.seconds);
			metadata.append(make("span", "ml-description", track.description));
		}
		el.append(start, title);
		if (preview) {
			const sample = make("button", "ml-sample", "Preview 45s");
			sample.onclick = () => start.click();
			el.append(sample);
		} else if (!track.preview) {
			el.append(make("span", "ml-bpm", track.bpm ? track.bpm + " BPM" : ""));
			el.append(make("time", "", track.seconds ? clock(track.seconds) : ""));
		}
		const fav = button("star", "Favorite " + track.title, (b) => {
			const i = state.favorites.indexOf(track.id);
			if (i >= 0) state.favorites.splice(i, 1);
			else state.favorites.push(track.id);
			save();
			if (section === "favorites") render();
			else {
				b.setAttribute("aria-pressed", String(i < 0));
				sidebar();
			}
		});
		fav.setAttribute("aria-pressed", String(state.favorites.includes(track.id)));
		el.append(fav, downloadButton(track));
		if (playlist() || section === "queue")
			el.append(button("more", "Track options for " + track.title, (b) => listMenu(b, track)));
		else if (!preview)
			el.append(button("plus", "Add " + track.title + " to playlist or queue", (b) => addToList(b, track)));
		return el;
	}
	function render() {
		sidebar();
		$("name").textContent = playlist()?.name || sections[section][1];
		$("manage").hidden = !playlist();
		const all = collection();
		const categories = [...new Set(all.map((t) => t.category))].sort();
		const filter = $("category");
		const previous = filter.value;
		filter.replaceChildren(
			new Option(section === "local" ? "All folders" : "All styles", ""),
			...categories.map((v) => new Option(v, v))
		);
		filter.hidden = categories.length < 2 || section === "mixes";
		filter.value = !filter.hidden && categories.includes(previous) ? previous : "";
		const terms = $("search").value.toLowerCase().trim().split(/\s+/);
		filtered = all.filter((t) => {
			const data = [t.title, t.category, t.tags, t.description].join(" ").toLowerCase();
			return (!filter.value || t.category === filter.value) && terms.every((word) => data.includes(word));
		});
		const n = filtered.length;
		const length = filtered.reduce((sum, t) => sum + (t.seconds || 0), 0);
		let info = n + (section === "mixes" ? (n === 1 ? " mix" : " mixes") : n === 1 ? " track" : " tracks");
		if (n && filtered.every((t) => t.seconds)) info += " · " + clock(length);
		if (section === "offline" && n) {
			const bytes = filtered.reduce((sum, t) => sum + (t.saved ? t.bytes : 0), 0);
			info += " · " + Math.round(bytes / 1000000) + " MB saved";
		}
		$("summary").textContent = info;
		$("play-all").hidden = !filtered.some(playable);
		$("play-all").querySelector("span").textContent = filtered.some((t) => !playable(t))
			? "Play available"
			: "Play all";
		$("filters").hidden = !all.length;
		const results = $("results");
		results.replaceChildren();
		if (!n) {
			const hints = {
				favorites: "Star tracks to keep them here.",
				offline: "Download tracks or mixes to play them offline.",
				local: "Add music from your computer. Your files stay where they are.",
				queue: "Play a track to see what's coming up.",
			};
			const empty = make("div", "ml-empty");
			empty.append(
				make(
					"p",
					"",
					all.length ? "No matching tracks." : hints[section] || "Use + beside a track to add it to this playlist."
				)
			);
			if (!all.length) {
				if (section === "local") empty.append(button("folder", "Add folder", () => importMusic("folder"), true));
				else empty.append(button("songs", "Browse music", () => openSection("songs"), true));
			}
			results.append(empty);
		}
		let count = 0;
		function more() {
			const batch = filtered.slice(count, count + 100);
			count += batch.length;
			results.append(...batch.map(row));
			if (count < n)
				results.append(
					button(
						"plus",
						"Show more",
						(btn) => {
							btn.remove();
							more();
						},
						true
					)
				);
			updateRows();
		}
		more();
	}
	$("search").oninput = $("category").onchange = () => {
		$("results").scrollTop = 0;
		render();
	};
	$("play-all").onclick = () => play();

	function paintTime() {
		const audio = player.preview || player.audio;
		const seconds = audio?.currentTime || 0;
		const duration = Number.isFinite(audio?.duration) ? audio.duration : 0;
		const seek = $("seek");
		seek.disabled = !duration;
		seek.max = duration || 1;
		seek.value = seconds;
		$("time").textContent = clock(seconds);
		$("duration").textContent = clock(Math.round(duration));
		seek.setAttribute("aria-valuetext", clock(seconds) + " of " + clock(duration));
	}
	function updateRows() {
		for (const el of $("results").querySelectorAll(".ml-row")) {
			const track = catalog.get(el.dataset.track) || player.order.find((t) => t.id === el.dataset.track);
			if (!track) continue;
			const isPreview = track === player.previewTrack;
			const current = isPreview || (!player.preview && track === player.current);
			const action = !playable(track) ? "Preview" : "Play";
			const pause = current && player.playing;
			const disabled = player.playing && !playable(track);
			el.classList.toggle("ml-current", current);
			const btn = el.querySelector(".ml-start");
			btn.disabled = disabled;
			const label = disabled
				? "Pause music to preview a mix"
				: (isPreview ? "Stop preview of" : pause ? "Pause" : action) + " " + track.title;
			icon(btn, isPreview ? "stop" : pause ? "pause" : "play", label);
			const sample = el.querySelector(".ml-sample");
			if (sample) {
				sample.disabled = disabled;
				sample.title = label;
				sample.textContent = isPreview ? "Stop preview" : "Preview 45s";
			}
		}
	}
	function paintVolume() {
		player.updateVolume();
		const off = player.muted || !player.volume;
		$("volume").value = player.volume;
		$("level").textContent = (off ? 0 : player.volume) + "%";
		icon($("mute"), off ? "mute" : "volume", off ? "Unmute music" : "Mute music");
	}
	let previousOrder, timer;
	function changed() {
		const preview = player.previewTrack;
		const track = preview || player.current;
		bar.hidden = !track;
		document.body.classList.toggle("ml-active", !!track);
		$("playing").disabled = !track;
		$("title").textContent = track?.title || "Choose a track";
		$("subtitle").textContent = preview
			? "45s preview"
			: track
				? track.category + " · " + (player.index + 1) + " of " + player.order.length
				: "Music plays on this device";
		art($("playing").firstElementChild, track);
		$("toggle").disabled = !track;
		$("next").disabled = $("prev").disabled = !!preview || player.order.length < 2;
		$("stop").disabled = !track;
		$("repeat").disabled = $("shuffle").disabled = !!preview;
		const action = preview ? "Stop preview" : player.playing ? "Pause" : "Play";
		icon($("toggle"), preview ? "stop" : player.playing ? "pause" : "play", action);
		$("shuffle").setAttribute("aria-pressed", String(state.shuffle));
		$("repeat").setAttribute("aria-pressed", String(state.repeat !== "off"));
		const repeats = { off: "Repeat off", one: "Repeat track", all: "Repeat queue" };
		icon($("repeat"), state.repeat === "one" ? "one" : "repeat", repeats[state.repeat]);
		$("repeat").title = repeats[state.repeat] + ". Click to change.";
		$("sleep").value = player.sleepUntil ? $("sleep").value : "0";
		$("until").textContent = player.sleepUntil
			? "Stops at " + new Date(player.sleepUntil).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
			: "";
		$("settings").classList.toggle("ml-timed", !!player.sleepUntil);
		paintVolume();
		paintTime();
		clearInterval(timer);
		if (track) timer = setInterval(paintTime, 250);
		if (previousOrder !== player.order) {
			previousOrder = player.order;
			if (section === "queue") render();
			else sidebar();
		}
		updateRows();
	}
	$("playing").onclick = () => {
		document.querySelector('#main-navigation a[data-page="music"]').click();
		openSection(player.preview ? "mixes" : "queue");
		$("results").querySelector(".ml-current")?.scrollIntoView({ block: "nearest" });
	};
	$("toggle").onclick = () => player.toggle();
	$("prev").onclick = () => player.skip(-1);
	$("next").onclick = () => player.skip(1);
	$("stop").onclick = () => player.stop();
	$("seek").oninput = () => {
		player.seek(Number($("seek").value));
		paintTime();
	};
	$("mute").onclick = () => {
		if (!player.volume) {
			state.volume = player.volume = 35;
			player.muted = false;
			save();
		} else player.muted = !player.muted;
		paintVolume();
	};
	$("volume").oninput = () => {
		state.volume = player.volume = Number($("volume").value);
		player.muted = false;
		paintVolume();
		save();
	};
	$("shuffle").onclick = () => {
		state.shuffle = !state.shuffle;
		player.updateMode(true);
		save();
	};
	$("repeat").onclick = () => {
		state.repeat = { off: "all", all: "one", one: "off" }[state.repeat];
		player.updateMode(false);
		save();
	};
	$("fade").oninput = () => {
		state.fade = Number($("fade").value);
		$("seconds").textContent = state.fade ? state.fade + "s" : "Off";
		player.stopFade();
		save();
	};
	$("sleep").onchange = () => player.sleep(Number($("sleep").value));
	async function open() {
		if (initialized) return;
		initialized = true;
		try {
			const tracks = await call("list");
			try {
				Object.assign(state, JSON.parse(localStorage.getItem(storage) || "{}"));
			} catch (_) {}
			for (const track of tracks.concat(state.files)) catalog.set(track.id, track);
			player.volume = state.volume;
			$("fade").value = state.fade;
			$("seconds").textContent = state.fade ? state.fade + "s" : "Off";
			ipcRenderer.on("music:progress", (_event, id, received) => {
				const track = catalog.get(id);
				if (!track || track.received == null) return;
				track.received = received;
				const el = $("job-" + id);
				if (el) downloadProgress(el, track);
			});
			render();
			changed();
			const unfinished = tracks.filter((track) => track.received != null);
			ready = true;
			if (unfinished.length) enqueue(unfinished);
		} catch (error) {
			initialized = false;
			message(error);
		}
	}
	function control({ operation, volume, muted, playlistId }) {
		// A status check must not open the library or resume unfinished downloads.
		if (!ready) return operation ? null : { ready: false };
		if (operation === "volume") {
			state.volume = player.volume = volume;
			save();
			paintVolume();
		} else if (operation === "mute") {
			player.muted = muted;
			paintVolume();
		} else if (operation) {
			if (player.preview) return null;
			if (operation === "play" && playlistId) {
				const list = state.lists.find(item => item.id === playlistId);
				const tracks = list?.tracks.map(id => catalog.get(id)).filter(track => track && playable(track));
				if (!tracks?.length) return null;
				player.start(tracks);
			} else {
				if (!player.current) return null;
				if (operation === "skip") {
					if (player.order.length < 2) return null;
					player.skip(1);
				} else if ((operation === "play" && !player.playing) || (operation === "pause" && player.playing)) {
					player.toggle();
				}
			}
		}
		const track = player.previewTrack || player.current;
		return { ready, playing: !!(player.preview ? !player.preview.paused : player.playing), preview: !!player.preview,
			title: track?.title || null, volume: player.volume, muted: player.muted, queueLength: player.order.length,
			playlists: state.lists.map(({ id, name, tracks }) => ({ id, name, count: tracks.length })) };
	}
	return { open, control };
})();
