"use strict";

// The library, queue and compact player share one transport for the lifetime of the main window.
class MusicPlayback {
	constructor(settings, change, error) {
		this.settings = settings;
		this.change = change;
		this.error = error;
		this.order = [];
		this.queue = [];
		this.index = -1;
		this.volume = settings.volume;
		this.muted = false;
	}

	get current() {
		return this.order[this.index];
	}

	get playing() {
		return this.audio && !this.audio.paused && !this.audio.ended;
	}

	get next() {
		if (this.index + 1 < this.order.length) return this.index + 1;
		return this.settings.repeat === "all" && this.order.length ? 0 : -1;
	}

	get looping() {
		return this.settings.repeat === "one" || (this.settings.repeat === "all" && this.order.length === 1);
	}

	get gain() {
		return this.muted ? 0 : this.volume / 100;
	}

	updateVolume() {
		const fraction = this.fade ? this.fade.progress : 0;
		if (this.audio) this.audio.volume = this.gain * Math.cos((fraction * Math.PI) / 2);
		if (this.fade) this.fade.audio.volume = this.gain * Math.sin((fraction * Math.PI) / 2);
		if (this.preview) this.preview.volume = this.gain;
	}

	dispose(audio) {
		if (!audio) return;
		audio.onended = audio.onerror = audio.onplaying = audio.onloadedmetadata = audio.ontimeupdate = null;
		audio.pause();
		audio.removeAttribute("src");
		audio.load();
	}

	stopFade() {
		if (!this.fade) return;
		clearInterval(this.timer);
		this.dispose(this.fade.audio);
		this.fade = null;
		this.updateVolume();
	}

	stopPreview() {
		if (!this.preview) return;
		this.dispose(this.preview);
		this.preview = null;
		this.previewTrack = null;
		this.change();
	}

	listen(track) {
		if (this.playing) return;
		const same = this.previewTrack === track;
		this.stopPreview();
		if (same) return;
		const audio = new Audio(track.url);
		this.preview = audio;
		this.previewTrack = track;
		this.updateVolume();
		audio.onended = () => this.stopPreview();
		audio.play().catch(() => {
			if (this.preview !== audio) return;
			this.stopPreview();
			this.error("Preview unavailable. Check your connection.");
		});
		this.change();
	}

	setQueue(tracks, first) {
		this.queue = tracks.slice();
		this.order = this.queue.slice();
		if (this.settings.shuffle) {
			for (let i = this.order.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[this.order[i], this.order[j]] = [this.order[j], this.order[i]];
			}
			if (first) {
				const i = this.order.indexOf(first);
				[this.order[0], this.order[i]] = [this.order[i], this.order[0]];
			}
		}
		this.index = first ? this.order.indexOf(first) : 0;
	}

	start(tracks, first) {
		if (!tracks.length) return;
		this.setQueue(tracks, first);
		this.load(this.index);
	}

	updateMode(shuffleChanged) {
		if (shuffleChanged && this.current) this.setQueue(this.queue, this.current);
		if (this.fade && (this.looping || this.order[this.next] !== this.fade.track)) this.stopFade();
		if (this.audio) this.audio.loop = this.looping;
		this.change();
	}

	// Reorder the running queue without disturbing the audio or the saved playlist.
	editQueue(track, position) {
		if (!this.current || (position < 0 && track === this.current)) return;
		const current = this.current;
		this.order = this.order.filter((item) => item !== track);
		if (position >= 0) this.order.splice(position, 0, track);
		if (!this.settings.shuffle) this.queue = this.order.slice();
		else if (position < 0) this.queue = this.queue.filter((item) => item !== track);
		else if (!this.queue.includes(track)) this.queue.push(track);
		this.index = this.order.indexOf(current);
		this.updateMode(false);
	}

	create(track) {
		const audio = new Audio(track.local || track.saved || track.url);
		audio.volume = this.gain;
		return audio;
	}

	attach(audio, index) {
		this.fadeFailed = false;
		this.index = index;
		this.audio = audio;
		audio.loop = this.looping;
		audio.volume = this.gain;
		audio.onended = () => {
			if (this.audio !== audio) return;
			if (this.fade) this.finishFade();
			else if (this.next >= 0) this.load(this.next);
			else this.stop();
		};
		audio.onerror = () => this.failed(audio);
		audio.onplaying = () => this.change();
		audio.ontimeupdate = () => {
			if (!this.fade) this.crossfade();
		};
		if (audio.readyState >= 1) this.current.seconds = Math.round(audio.duration);
		else
			audio.onloadedmetadata = () => {
				if (this.audio === audio && Number.isFinite(audio.duration)) this.current.seconds = Math.round(audio.duration);
			};
	}

	failed(audio) {
		if (audio !== this.audio) return;
		const track = this.current;
		const fromDisk = track.saved && audio.src === track.saved;
		this.stop();
		if (track.local) this.error("Cannot play this file. Check its location or format.");
		else if (fromDisk) this.error("Cannot open the download. Check the file or download it again.", track);
		else this.error("Cannot stream this track. Check your connection or use a download.");
	}

	load(index) {
		if (!this.order[index]) return;
		this.stopPreview();
		this.stopFade();
		this.dispose(this.audio);
		this.attach(this.create(this.order[index]), index);
		this.resume();
	}

	resume() {
		this.stopPreview();
		const audio = this.audio;
		if (!audio) return;
		audio.play().catch((error) => {
			if (error.name !== "AbortError") this.failed(audio);
		});
		if (this.fade) {
			if (this.fade.started) this.playFade(this.fade);
			this.timer = setInterval(() => this.crossfade(), 30);
		}
		this.change();
	}

	toggle() {
		if (this.preview) return this.stopPreview();
		if (!this.playing) return this.resume();
		this.audio.pause();
		if (this.fade) {
			clearInterval(this.timer);
			this.fade.audio.pause();
		}
		this.change();
	}

	skip(delta) {
		if (!this.current) return;
		const index = (this.index + delta + this.order.length) % this.order.length;
		this.load(index);
	}

	seek(time) {
		if (!this.preview) this.stopFade();
		const audio = this.preview || this.audio;
		if (audio && Number.isFinite(audio.duration)) audio.currentTime = Math.min(time, audio.duration);
	}

	stop() {
		clearTimeout(this.sleepTimer);
		this.sleepUntil = 0;
		this.stopFade();
		this.dispose(this.audio);
		this.audio = null;
		this.index = -1;
		this.order = [];
		this.queue = [];
		this.stopPreview();
		this.change();
	}

	sleep(minutes) {
		clearTimeout(this.sleepTimer);
		this.sleepUntil = minutes ? Date.now() + minutes * 60000 : 0;
		if (minutes) this.sleepTimer = setTimeout(() => this.stop(), minutes * 60000);
		this.change();
	}

	// Prepare near the end of the track. Never overlap more than half of either
	// track, including short local clips. Only run the fast timer during a fade.
	crossfade() {
		if (!this.playing || this.looping || this.next < 0 || !this.settings.fade || this.fadeFailed) return;
		const left = this.audio.duration - this.audio.currentTime;
		const length = Math.min(this.settings.fade, this.audio.duration / 2);
		if (!Number.isFinite(left) || left <= 0 || left > length + 0.5) return;
		if (!this.fade) {
			const audio = this.create(this.order[this.next]);
			audio.volume = 0;
			this.fade = { audio, track: this.order[this.next], progress: 0 };
			this.timer = setInterval(() => this.crossfade(), 30);
		}
		const fade = this.fade;
		const audio = fade.audio;
		if (!fade.started) {
			if (!audio.readyState || left > Math.min(length, audio.duration / 2)) return;
			this.playFade(fade);
		} else if (fade.length) {
			fade.progress = Math.max(0, Math.min(1, 1 - left / fade.length));
			this.updateVolume();
		}
	}

	playFade(fade) {
		fade.started = true;
		fade.audio
			.play()
			.then(() => {
				// Keep the original envelope when resuming both tracks after a pause.
				if (this.fade === fade && !fade.length)
					fade.length = Math.max(0.01, this.audio.duration - this.audio.currentTime);
			})
			.catch((error) => {
				if (error.name === "AbortError") return;
				if (this.fade === fade) {
					this.fadeFailed = true;
					this.stopFade();
				} else if (this.audio === fade.audio) this.failed(fade.audio);
			});
	}

	finishFade() {
		const { audio } = this.fade;
		clearInterval(this.timer);
		this.fade = null;
		this.dispose(this.audio);
		this.attach(audio, this.next);
		if (audio.error) return this.failed(audio);
		if (audio.ended) return audio.onended();
		if (audio.paused) return this.resume();
		this.change();
	}
}
