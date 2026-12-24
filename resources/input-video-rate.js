'use strict';

// Count H.264 pictures separately from audio and transport overhead. Each
// publisher (and each WHIP layer) owns its samples for the current resolution.
class InputVideoRate {
	constructor() {
		this.samples = [];
	}

	add(bytes, format) {
		if (!format || bytes <= 0) return;
		const second = Math.floor(performance.now() / 1000);
		const last = this.samples.at(-1);
		if (!last || format.width !== this.width || format.height !== this.height || second - last.second > 2) {
			this.width = format.width;
			this.height = format.height;
			this.started = second;
			this.samples.length = 0;
		}
		if (this.samples.at(-1)?.second !== second) {
			if (this.samples.length === 11) this.samples.shift();
			this.samples.push({ second, bytes: 0, frames: 0 });
		}
		const sample = this.samples.at(-1);
		sample.bytes += bytes;
		sample.frames++;
	}

	read(now) {
		// Exclude the partial first and current seconds. Require two consecutive
		// five-second averages before warning about a sustained excess.
		const end = Math.floor(now / 1000);
		const elapsed = end - this.started - 1;
		if (!this.samples.length || elapsed < 3 || end - this.samples.at(-1).second > 2) return null;
		const seconds = Math.min(5, elapsed);
		let frames = 0, recent = 0, previous = 0;
		for (const sample of this.samples) {
			const age = end - sample.second;
			if (age < 1 || age > 10 || sample.second === this.started) continue;
			if (age <= 5) {
				recent += sample.bytes;
				frames += sample.frames;
			} else previous += sample.bytes;
		}
		return {
			fps: Math.round(frames / seconds),
			kbps: Math.round(recent * 8 / seconds / 1000),
			sustainedKbps: elapsed >= 10 ? Math.round(Math.min(previous, recent) * 8 / 5000) : 0,
		};
	}
}

module.exports = { InputVideoRate };
