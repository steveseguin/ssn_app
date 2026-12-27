'use strict';

window.createHeartRateSensor = function ({ onState, onEcg }) {
	const PMD = "fb005c80-02e7-f387-1cad-8acd2d8df0c8";
	const CONTROL = PMD.replace("5c80", "5c81");
	const DATA = PMD.replace("5c80", "5c82");
	const START_ECG = new Uint8Array([2, 0, 0, 1, 130, 0, 1, 1, 14, 0]);
	const idle = { phase: "idle", name: "", bpm: null, h10: false, ecg: "off", message: "" };
	let state = idle;
	let chooser, device, link, retry;
	let delay = 1000;
	let wantEcg = false;

	function update(changes) {
		state = { ...state, ...changes };
		// Count actual measurements, including equal consecutive values. Redrawing a
		// display or changing its color must not insert extra points in the trend.
		if ("bpm" in changes) state.trend = state.bpm ? (state.trend || []).slice(-39).concat(state.bpm) : [];
		onState({ ...state });
	}

	// A lost link can leave a GATT operation pending. Ignore late results after reconnecting.
	async function call(connection, task, ms = 15000) {
		const signal = connection?.events.signal;
		let timer, cancel;
		try {
			const timeout = new Promise((_, reject) => {
				timer = setTimeout(() => reject(Error("Bluetooth timed out")), ms);
				cancel = () => {
					clearTimeout(timer);
					reject(Error("Disconnected"));
				};
				if (signal?.aborted) cancel();
				else signal?.addEventListener("abort", cancel);
			});
			const result = await Promise.race([task, timeout]);
			if (signal?.aborted) throw Error("Disconnected");
			return result;
		} finally {
			clearTimeout(timer);
			signal?.removeEventListener("abort", cancel);
		}
	}

	async function subscribe(connection, service, id, signal, handler) {
		const characteristic = await call(connection, service.getCharacteristic(id));
		characteristic.addEventListener("characteristicvaluechanged", event => {
			if (connection === link && !signal.aborted) handler(event.target.value);
		}, { signal });
		await call(connection, characteristic.startNotifications());
		return characteristic;
	}

	function heart(packet) {
		if (!packet.byteLength) return;
		const flags = packet.getUint8(0);
		const end = (flags & 1 ? 3 : 2) + (flags & 8 ? 2 : 0);
		if (packet.byteLength < end || (flags & 16 && (packet.byteLength - end) % 2)) return;
		const bpm = flags & 1 ? packet.getUint16(1, true) : packet.getUint8(1);
		const noContact = (flags & 6) === 4;
		link.lastHeart = performance.now();
		delay = 1000;
		update({
			phase: "live",
			bpm: noContact || !bpm ? null : bpm,
			message: noContact ? "Check strap contact." : bpm ? "" : "Waiting for heart rate.",
		});
	}

	function frame(stream, packet) {
		if (!wantEcg || !stream.started || packet.byteLength < 13 || packet.getUint8(0) || packet.getUint8(9)) return;
		if ((packet.byteLength - 10) % 3) return;
		// Polar timestamps identify the last sample in each packet, in nanoseconds.
		const stamp = packet.getBigUint64(1, true);
		if (stream.stamp != null && stamp <= stream.stamp) return;
		const samples = [];
		for (let i = 10; i < packet.byteLength; i += 3) {
			samples.push(packet.getUint16(i, true) + (packet.getInt8(i + 2) << 16));
		}
		let gap = stream.stamp == null;
		if (!gap) {
			const elapsed = Number(stamp - stream.stamp) * 130 / 1e9;
			const count = Math.round(elapsed);
			gap = count > samples.length;
			// Trim partial retransmissions only when both the clock and the repeated values agree.
			const overlap = samples.length - count;
			if (count > 0 && overlap > 0 && overlap <= stream.tail.length && Math.abs(elapsed - count) < 0.1 &&
				stream.tail.slice(-overlap).every((value, i) => samples[i] === value)) {
				samples.splice(0, overlap);
			}
		}
		stream.tail = gap ? samples.slice() : stream.tail.concat(samples).slice(-512);
		stream.stamp = stamp;
		stream.lastFrame = performance.now();
		if (state.ecg !== "live") update({ ecg: "live" });
		onEcg({ samples, gap });
	}

	async function startEcg(connection, stream) {
		const service = await call(connection, device.gatt.getPrimaryService(PMD));
		const { signal } = stream.events;
		stream.control = await subscribe(connection, service, CONTROL, signal, packet => {
			if (packet.byteLength >= 4 && packet.getUint8(0) === 240 && packet.getUint8(1) === 2 && !packet.getUint8(2)) {
				stream.ack?.(packet.getUint8(3));
			}
		});
		stream.data = await subscribe(connection, service, DATA, signal, packet => frame(stream, packet));
		if (!wantEcg) return;
		// The control reply can arrive before the write promise settles. Code 6
		// means the stream was already running, so only code 0 gives us ownership.
		const response = new Promise(resolve => {
			stream.ack = code => {
				stream.ack = null;
				stream.owned = code === 0;
				stream.started = stream.owned || code === 6;
				stream.lastFrame = performance.now();
				resolve(stream.started);
			};
		});
		await call(connection, stream.control.writeValueWithResponse(START_ECG));
		if (!(await call(connection, response, 6000))) throw Error("ECG unavailable");
	}

	async function stopEcg(connection) {
		const stream = connection.stream;
		connection.stream = null;
		stream.events.abort();
		if (stream.owned) {
			try {
				await call(link, stream.control.writeValueWithResponse(new Uint8Array([3, 0])), 1500);
			} catch (_) {}
		}
		for (const characteristic of [stream.data, stream.control]) {
			if (connection !== link) return;
			if (characteristic) {
				try { await call(connection, characteristic.stopNotifications(), 1500); } catch (_) {}
			}
		}
	}

	// Serialize changes to the optional stream. A failed ECG request must never tear down heart rate.
	async function syncEcg(connection) {
		if (!connection?.ready || connection.busy) return;
		connection.busy = true;
		while (connection === link && wantEcg !== !!connection.stream) {
			if (wantEcg) {
				const stream = connection.stream = { events: new AbortController() };
				update({ ecg: "starting" });
				try {
					await startEcg(connection, stream);
				} catch (_) {
					if (connection === link && wantEcg) {
						wantEcg = false;
						update({ ecg: "unavailable" });
					}
				}
			} else {
				await stopEcg(connection);
			}
		}
		connection.busy = false;
	}

	function setEcgEnabled(enabled) {
		if (!device || !state.h10) return;
		wantEcg = !!enabled;
		if (!wantEcg && state.ecg !== "off") update({ ecg: "off" });
		return syncEcg(link);
	}

	function detach() {
		if (!link) return;
		clearInterval(link.watch);
		link.events.abort();
		link.stream?.events.abort();
		link = null;
	}

	function lost(connection, message) {
		if (connection !== link) return;
		detach();
		device.gatt.disconnect();
		retry = setTimeout(open, delay);
		delay = Math.min(8000, delay * 2);
		update({ phase: "reconnecting", bpm: null, ecg: "off", message });
	}

	async function open() {
		const strap = device;
		const connection = link = { events: new AbortController() };
		const { signal } = connection.events;
		strap.addEventListener("gattserverdisconnected", () => lost(connection, "Bluetooth disconnected."), { signal });
		try {
			const server = await call(connection, strap.gatt.connect().then(server => {
				if (strap !== device && server.connected) server.disconnect();
				return server;
			}), 30000);
			const service = await call(connection, server.getPrimaryService("heart_rate"));
			connection.lastHeart = performance.now();
			await subscribe(connection, service, "heart_rate_measurement", signal, heart);
			connection.ready = true;
			connection.watch = setInterval(() => {
				const now = performance.now();
				const age = now - connection.lastHeart;
				if (age > 10000) return lost(connection, "Heart rate stopped arriving.");
				if (age > 4000 && state.bpm != null) update({ bpm: null, message: "Waiting for heart rate." });
				if (wantEcg && now - connection.stream?.lastFrame > 6000) {
					wantEcg = false;
					update({ ecg: "unavailable" });
					syncEcg(connection);
				}
			}, 1000);
			syncEcg(connection);
		} catch (_) {
			lost(connection, "Wear the strap and close other apps using it.");
		}
	}

	async function connect() {
		if (state.phase !== "idle") return;
		if (!navigator.bluetooth?.requestDevice) return update({ message: "Bluetooth is unavailable on this computer." });
		const request = chooser = {};
		update({ phase: "choosing", message: "" });
		try {
			const strap = await navigator.bluetooth.requestDevice({
				filters: [{ namePrefix: "Polar H10" }, { services: ["heart_rate"] }],
				optionalServices: ["heart_rate", PMD],
			});
			if (request !== chooser) return;
			chooser = null;
			device = strap;
			delay = 1000;
			const name = strap.name || "Heart rate monitor";
			update({ phase: "connecting", name, h10: /^Polar H10(?:\s|$)/i.test(name) });
			return open();
		} catch (error) {
			if (request !== chooser) return;
			chooser = null;
			const cancelled = error.name === "NotFoundError" || error.name === "AbortError";
			update({ ...idle, message: cancelled ? "" : "Turn on Bluetooth and allow access to the strap." });
		}
	}

	async function disconnect() {
		if (!device && !chooser) return;
		chooser = null;
		clearTimeout(retry);
		wantEcg = false;
		const strap = device;
		device = null;
		const connection = link;
		detach();
		if (connection?.stream?.owned) await stopEcg(connection);
		strap?.gatt.disconnect();
		update(idle);
	}

	return { connect, disconnect, setEcgEnabled };
};
