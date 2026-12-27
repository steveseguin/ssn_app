'use strict';

// The setup preview, gameplay window and OBS use the same transparent display.
function createHeartRateDisplay(canvas) {
	const ctx = canvas.getContext("2d");
	const heart = new Path2D("M0 31C-5 26-33 9-33-10A18 18 0 0 1 0-20A18 18 0 0 1 33-10C33 9 5 26 0 31Z");
	const trace = [];
	let reading = {};
	let animation, stale, lastPaint = 0, cursor = 0, advancedAt = 0, lastBeat = 0;

	// A brief spike shouldn't shrink the next three seconds of ECG to a flat line.
	// Leave ordinary peaks linear. Only compress extreme excursions on the display copy.
	function scaleEcg(points) {
		const sorted = Int32Array.from(points).sort();
		const trim = Math.min(6, Math.floor(points.length / 8));
		const low = sorted[trim], high = sorted[sorted.length - 1 - trim];
		const margin = Math.max(250, high - low);
		if (sorted[0] >= low - margin && sorted.at(-1) <= high + margin) return;
		for (let i = 0; i < points.length; i++) {
			const edge = Math.max(low - margin, Math.min(high + margin, points[i]));
			const excess = points[i] - edge;
			points[i] = edge + excess / (1 + 2 * Math.abs(excess) / margin);
		}
	}

	function graph(points, min, max, filled) {
		if (points.length < 2) return;
		// Keep the time scale fixed as the first three seconds of ECG fill in.
		const step = 210 / (filled ? points.length - 1 : 389);
		const left = 342 - step * (points.length - 1);
		const y = value => 96 - 72 * Math.min(1, Math.max(0, (value - min) / (max - min)));
		ctx.beginPath();
		points.forEach((value, i) => ctx.lineTo(left + i * step, y(value)));
		ctx.strokeStyle = reading.color;
		ctx.lineWidth = filled ? 3.5 : 2;
		ctx.lineJoin = ctx.lineCap = "round";
		ctx.stroke();
		if (!filled) return;
		const gradient = ctx.createLinearGradient(0, 20, 0, 108);
		gradient.addColorStop(0, reading.color + "88");
		gradient.addColorStop(1, reading.color + "00");
		ctx.lineTo(342, 108);
		ctx.lineTo(132, 108);
		ctx.closePath();
		ctx.fillStyle = gradient;
		ctx.fill();
		ctx.fillStyle = reading.color;
		ctx.beginPath();
		ctx.arc(342, y(points.at(-1)), 5, 0, 2 * Math.PI);
		ctx.fill();
	}

	function paint(now) {
		animation = null;
		const { bpm, style, color, background } = reading;
		const pulse = bpm && style === "heart";
		const ecg = bpm && style === "ecg" && trace.length > 0;
		if (pulse || ecg) {
			animation = requestAnimationFrame(paint);
			if (now - lastPaint < 1000 / 32) return;
		}
		lastPaint = now;
		const { width, height } = canvas;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, width, height);
		if (!bpm && !window.onHeartRate && canvas.id === "overlay") return;
		const scale = Math.min(width / 360, height / 120);
		ctx.setTransform(scale, 0, 0, scale, width / 2 - 180 * scale, height / 2 - 60 * scale);
		if (background) {
			ctx.fillStyle = "rgba(12, 15, 24, .86)";
			ctx.beginPath();
			ctx.roundRect(2, 2, 356, 116, 23);
			ctx.fill();
		}
		ctx.shadowColor = "#0009";
		ctx.shadowBlur = 5 * scale;
		ctx.shadowOffsetY = 2 * scale;
		const chart = style === "trend" || ecg;
		const icon = style === "heart";
		if (icon) {
			const interval = 60000 / bpm;
			if (bpm && now - lastBeat >= interval) lastBeat = now - (now - lastBeat) % interval;
			const size = 1 + (bpm ? 0.23 * Math.max(0, 1 - (now - lastBeat) / 220) ** 2 : 0);
			ctx.save();
			ctx.translate(63, 61);
			ctx.scale(size, size);
			ctx.fillStyle = color;
			ctx.fill(heart);
			ctx.restore();
		}
		ctx.textAlign = "center";
		ctx.fillStyle = style === "bpm" ? color : "#ffffff";
		ctx.font = "800 " + (chart ? 55 : 87) + "px system-ui";
		ctx.fillText(bpm || "--", chart ? 65 : icon ? 187 : 147, chart ? 70 : 89, chart ? 106 : 154);
		ctx.font = "700 " + (chart ? 18 : 25) + "px system-ui";
		ctx.fillStyle = "#ffffff";
		ctx.fillText("BPM", chart ? 65 : icon ? 299 : 263, chart ? 96 : 86);
		if (style === "trend" && bpm) {
			const points = reading.sample ? [74, 75, 73, 77, 76, 79, 82, 80, 81, 77, 78] : reading.trend || [];
			graph(points, Math.min(...points) - 4, Math.max(...points) + 4, true);
		} else if (ecg) {
			// Polar sends a batch at a time. Scroll at 130 samples/sec between notifications.
			cursor = Math.min(trace.length, cursor + Math.max(0, now - advancedAt) * .13);
			advancedAt = now;
			const end = Math.floor(cursor);
			if (end < 2) return;
			const points = trace.slice(Math.max(0, end - 390), end);
			scaleEcg(points);
			const low = Math.min(...points), high = Math.max(...points);
			const center = (low + high) / 2;
			const span = Math.max(250, (high - low) * .55);
			graph(points, center - span, center + span, false);
		}
	}

	function redraw() {
		cancelAnimationFrame(animation);
		lastPaint = -Infinity;
		paint(performance.now());
	}
	new ResizeObserver(() => {
		canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
		canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
		redraw();
	}).observe(canvas);

	function receive(value) {
		if (value.samples) {
			if (reading.style !== "ecg" || !reading.bpm) return;
			if (value.gap || !trace.length) {
				trace.length = 0;
				cursor = 0;
				advancedAt = performance.now();
			}
			trace.push(...value.samples);
			if (trace.length > 650) {
				cursor = Math.max(0, cursor - (trace.length - 650));
				trace.splice(0, trace.length - 650);
			}
		} else {
			clearTimeout(stale);
			if (!value.bpm || value.style !== reading.style) trace.length = 0;
			reading = value;
			if (value.bpm && !value.sample) stale = setTimeout(() => receive({ ...reading, bpm: null }), 5500);
			canvas.setAttribute("aria-label", value.bpm ? value.bpm + " BPM" : "Waiting for heart rate");
		}
		redraw();
	}
	return receive;
}

const overlay = document.getElementById("overlay");
if (overlay) {
	const display = createHeartRateDisplay(overlay);
	if (window.onHeartRate) {
		window.onHeartRate(display);
	} else {
		const stream = new EventSource("events");
		stream.onmessage = event => display(JSON.parse(event.data));
		stream.onerror = () => display({ bpm: null });
	}
}
