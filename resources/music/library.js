"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { pipeline } = require("node:stream/promises");
const { pathToFileURL } = require("node:url");
const { app, dialog, ipcMain, net, shell } = require("electron");
const catalog = require("./catalog.json");

const tracks = new Map(catalog.map((track) => [track.id, track]));
const raw = "https://raw.githubusercontent.com/steveseguin/social_stream/music-long-play/audio/";
const release = "https://github.com/steveseguin/social_stream/releases/download/music-long-play/";
const formats = ["mp3", "wav", "ogg", "flac", "m4a", "opus", "aac"];
const jobs = new Map();

function locationFor(track) {
	return path.join(app.getPath("userData"), "Music", track.file);
}

function remote(track) {
	return track.preview ? release + track.file : raw + "studio/music/" + track.file;
}

async function savedURL(track) {
	const file = locationFor(track);
	try {
		const stat = await fs.promises.lstat(file);
		if (stat.isFile() && stat.size === track.bytes) return pathToFileURL(file).href;
	} catch (error) {
		if (error.code !== "ENOENT") throw error;
	}
	return "";
}

// Only catalog IDs can become downloads. Never accept a destination or remote URL from a renderer.
async function download(track, job) {
	const file = locationFor(track);
	const partial = file + ".part";
	const hash = crypto.createHash("sha256");
	const { signal } = job.controller;
	await fs.promises.mkdir(path.dirname(file), { recursive: true });
	await fs.promises.rm(partial, { force: true });
	try {
		const response = await net.fetch(remote(track), { signal, cache: "no-store" });
		if (!response.ok || !response.body) throw new Error("Download unavailable (" + response.status + ").");
		let lastUpdate = 0;
		async function* read() {
			for await (const data of response.body) {
				job.received += data.length;
				if (job.received > track.bytes) throw new Error("Unexpected file size.");
				hash.update(data);
				if (Date.now() - lastUpdate > 240) {
					job.report();
					lastUpdate = Date.now();
				}
				yield data;
			}
		}
		await pipeline(read(), fs.createWriteStream(partial, { flags: "wx" }), { signal });
		if (job.received !== track.bytes || hash.digest("hex") !== track.sha256) {
			throw new Error("File verification failed. Try downloading again.");
		}
		signal.throwIfAborted();
		await fs.promises.rename(partial, file);
		return pathToFileURL(file).href;
	} finally {
		await fs.promises.rm(partial, { force: true }).catch(() => {});
	}
}

function startDownload(track, sender) {
	if (jobs.has(track.id)) return jobs.get(track.id).promise;
	const job = {
		controller: new AbortController(),
		received: 0,
		report() {
			if (!sender.isDestroyed()) sender.send("music:progress", track.id, job.received);
		},
	};
	jobs.set(track.id, job);
	job.report();
	job.promise = download(track, job)
		.catch((error) => {
			if (job.controller.signal.aborted) return "";
			throw error;
		})
		.finally(() => jobs.delete(track.id));
	return job.promise;
}

async function chooseMusic(folder) {
	const result = await dialog.showOpenDialog({
		title: folder ? "Add music folder" : "Add music files",
		properties: folder ? ["openDirectory"] : ["openFile", "multiSelections"],
		filters: folder ? [] : [{ name: "Audio", extensions: formats }],
	});
	if (result.canceled) return [];
	const paths = [];
	function add(file) {
		if (formats.includes(path.extname(file).slice(1).toLowerCase())) paths.push(file);
	}
	async function scan(root) {
		for await (const entry of await fs.promises.opendir(root)) {
			if (entry.name.startsWith(".")) continue;
			const file = path.join(root, entry.name);
			if (entry.isFile()) add(file);
			else if (entry.isDirectory()) await scan(file);
		}
	}
	if (folder) {
		await scan(result.filePaths[0]);
		paths.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
	} else result.filePaths.forEach(add);
	if (!paths.length) throw new Error("No supported audio files found.");
	return paths.map((file) => ({
		id: "local-" + crypto.createHash("sha256").update(file).digest("hex").slice(0, 24),
		title: path.parse(file).name,
		category: path.basename(path.dirname(file)),
		local: pathToFileURL(file).href,
	}));
}

function setupMusicLibrary(requireSourceListFrame) {
	ipcMain.handle("music:library", async (event, action, id) => {
		requireSourceListFrame(event);
		if (action === "list") {
			const items = [];
			for (const track of catalog) {
				items.push({
					...track,
					saved: await savedURL(track),
					url: track.preview ? raw + "catalog/" + track.preview : remote(track),
					received: jobs.get(track.id)?.received,
				});
			}
			return items;
		}
		if (action === "files" || action === "folder") return chooseMusic(action === "folder");
		const track = tracks.get(id);
		if (!track) throw new Error("Choose a library track.");
		if (action === "cancel") return jobs.get(id)?.controller.abort();
		if (action === "download") {
			const saved = await savedURL(track);
			if (saved) return saved;
			return startDownload(track, event.sender);
		}
		if (jobs.has(id)) throw new Error("Wait for the download to finish.");
		const saved = await savedURL(track);
		if (action === "saved") return saved;
		if (action === "reveal") {
			if (!saved) throw new Error("File missing. Download it again.");
			return shell.showItemInFolder(locationFor(track));
		}
		if (action === "remove" && saved) await shell.trashItem(locationFor(track));
	});
}

module.exports = { setupMusicLibrary };
