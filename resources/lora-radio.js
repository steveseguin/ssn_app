'use strict';

const meshCoreService = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const meshtasticService = "6ba1b218-15a8-461f-9fa8-5dcae273eafd";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function readName(bytes) {
	return decoder.decode(bytes).split("\0", 1)[0].trim();
}

// Read only the Meshtastic protobuf fields used by chat. Skip keys, positions and other configuration.
function fields(bytes, schema) {
	const reader = protobuf.Reader.create(bytes);
	const result = {};
	while (reader.pos < reader.len) {
		const tag = reader.uint32();
		const id = tag >>> 3;
		if (schema[id]) result[id] = reader[schema[id]]();
		else reader.skipType(tag & 7);
	}
	return result;
}

class LoRaRadio {
	constructor(protocol, receive, onError) {
		this.meshCore = protocol === "meshcore";
		this.receive = receive;
		this.onError = onError;
		this.channels = new Map();
		this.names = new Map();
		this.seen = new Set();
		this.limit = this.meshCore ? 140 : 233;
		this.slot = null;
		this.io = Promise.resolve();
		this.commands = Promise.resolve();
		this.closed = false;
	}

	async open(bluetooth, progress) {
		if (bluetooth) await this.openBluetooth();
		else await this.openSerial();
		progress("Reading channels...");
		if (this.meshCore) {
			const info = await this.command([22, 3], [13, 1]);
			const count = info[0] === 13 && info[3] ? info[3] : 64;
			const self = await this.command([1, 1, 0, 0, 0, 0, 0, 0, ...encoder.encode("Social Stream Ninja")], [5]);
			// The companion's public node ID stays the same across Bluetooth and USB.
			if (self.length >= 36) this.nodeId = "meshcore:" + self.subarray(4, 36).join(".");
			this.name = readName(self.subarray(58)) || this.name;
			for (let slot = 0; slot < count; slot++) {
				if (info[0] === 13) progress("Reading channel " + (slot + 1) + " of " + count + "...");
				const frame = await this.command([31, slot], [18, 1]);
				if (frame[0] === 1) break;
				if (frame[1] !== slot) throw new Error("Unexpected channel number. Reconnect the radio.");
				const name = readName(frame.subarray(2, 34));
				if (name) this.channels.set(slot, name);
			}
		} else {
			this.configId = crypto.getRandomValues(new Uint32Array(1))[0] || 1;
			const request = protobuf.Writer.create().uint32(24).uint32(this.configId).finish();
			await this.waitForResponse(request, 60000);
			if (this.self) this.nodeId = "meshtastic:" + this.self;
			this.heartbeat = setInterval(() => {
				this.write(Uint8Array.of(58, 0)).catch(error => this.fail(error));
			}, 30000);
		}
		this.nodeId ||= this.device?.id || crypto.randomUUID();
		if (!this.channels.size) throw new Error("No channels found. Set up a channel on your radio first.");
	}

	async openBluetooth() {
		const uuid = this.meshCore ? meshCoreService : meshtasticService;
		const filters = [{ services: [uuid] }];
		if (this.meshCore) filters.push({ namePrefix: "MeshCore-" });
		const device = this.device = await navigator.bluetooth.requestDevice({ filters });
		this.name = device.name;
		device.addEventListener("gattserverdisconnected", () => this.fail(new Error("Bluetooth disconnected.")));
		const server = await device.gatt.connect();
		const service = await server.getPrimaryService(uuid);
		const write = await service.getCharacteristic(this.meshCore ?
			"6e400002-b5a3-f393-e0a9-e50e24dcca9e" : "f75c76d2-129e-4dad-a1dd-7866124401e7");
		const notify = await service.getCharacteristic(this.meshCore ?
			"6e400003-b5a3-f393-e0a9-e50e24dcca9e" : "ed9da18c-a800-4f66-a670-aa7547e34453");
		this.sendFrame = bytes => write.writeValue(bytes);
		if (!this.meshCore) this.fromRadio = await service.getCharacteristic("2c55e69e-4993-11ed-b878-0242ac120002");
		notify.addEventListener("characteristicvaluechanged", event => {
			if (this.closed) return;
			const value = event.target.value;
			if (this.meshCore) this.frame(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
			else this.readBluetooth();
		});
		await notify.startNotifications();
	}

	// Meshtastic notifies a counter. Read until empty, including arrivals during the last read.
	async readBluetooth() {
		this.unread = true;
		if (this.reading) return;
		this.reading = true;
		try {
			do {
				this.unread = false;
				const value = await this.ioTask(() => this.fromRadio.readValue());
				if (value.byteLength) this.frame(new Uint8Array(value.buffer, value.byteOffset, value.byteLength));
				else if (!this.unread) break;
			} while (!this.closed);
		} catch (error) {
			this.fail(error);
		} finally {
			this.reading = false;
		}
	}

	async openSerial() {
		this.port = await navigator.serial.requestPort();
		await this.port.open({ baudRate: 115200 });
		this.reader = this.port.readable.getReader();
		this.writer = this.port.writable.getWriter();
		this.sendFrame = bytes => {
			const size = bytes.length;
			const header = this.meshCore ? [0x3c, size & 255, size >> 8] : [0x94, 0xc3, size >> 8, size & 255];
			return this.writer.write(new Uint8Array([...header, ...bytes]));
		};
		this.readSerial().catch(error => this.fail(error));
	}

	async readSerial() {
		let buffer = new Uint8Array();
		const start = this.meshCore ? 0x3e : 0x94;
		const header = this.meshCore ? 3 : 4;
		while (!this.closed) {
			const { value, done } = await this.reader.read();
			if (done) throw new Error("USB disconnected.");
			buffer = new Uint8Array([...buffer, ...value]);
			while (buffer.length >= header) {
				const size = this.meshCore ? buffer[1] + 256 * buffer[2] : 256 * buffer[2] + buffer[3];
				if (buffer[0] !== start || (!this.meshCore && buffer[1] !== 0xc3) || !size || size > 512) {
					buffer = buffer.subarray(1);
					continue;
				}
				if (buffer.length < header + size) break;
				this.frame(buffer.slice(header, header + size));
				buffer = buffer.subarray(header + size);
			}
		}
	}

	ioTask(task) {
		this.io = this.io.then(() => {
			if (this.closed) throw new Error("Radio disconnected.");
			return task();
		});
		return this.io;
	}

	write(bytes) {
		return this.ioTask(() => this.sendFrame(bytes));
	}

	// MeshCore replies carry no request ID. Keep exactly one command in flight, even during a burst.
	command(bytes, codes) {
		this.commands = this.commands.then(() => this.waitForResponse(Uint8Array.from(bytes), 8000, codes));
		return this.commands;
	}

	waitForResponse(bytes, timeout, codes) {
		return new Promise((resolve, reject) => {
			if (this.closed) return reject(new Error("Radio disconnected."));
			const timer = setTimeout(() => {
				this.fail(new Error("Radio timed out. Check the firmware selection and reconnect."));
			}, timeout);
			this.pending = { resolve, reject, codes, timer };
			this.write(bytes).then(() => {
				if (this.fromRadio) this.readBluetooth();
			}, error => this.fail(error));
		});
	}

	frame(bytes) {
		if (this.closed || !bytes.length) return;
		if (this.meshCore) {
			if (bytes[0] === 0x83) return this.drain();
			if (!this.pending || (!this.pending.codes.includes(bytes[0]) && bytes[0] !== 1)) return;
		} else {
			const data = fields(bytes, { 2: "bytes", 3: "bytes", 4: "bytes", 5: "bytes", 7: "uint32", 8: "bool", 10: "bytes" });
			if (data[8]) return this.fail(new Error("Radio restarted. Reconnect to refresh channels."));
			if (data[3]) this.self = fields(data[3], { 1: "uint32" })[1];
			if (data[4]) {
				const node = fields(data[4], { 1: "uint32", 2: "bytes" });
				if (node[2]) {
					const user = fields(node[2], { 2: "string", 3: "string" });
					this.names.set(node[1], user[2] || user[3]);
				}
			}
			if (data[5]) {
				const lora = fields(data[5], { 6: "bytes" })[6];
				if (lora) this.hopLimit = fields(lora, { 8: "uint32" })[8];
			}
			if (data[10]) {
				if (!this.pending) return this.fail(new Error("Radio channels changed. Reconnect to refresh them."));
				const channel = fields(data[10], { 1: "uint32", 2: "bytes", 3: "uint32" });
				if (channel[3] && channel[2]) {
					const name = fields(channel[2], { 3: "string" })[3];
					this.channels.set(channel[1] || 0, name || (channel[3] === 1 ? "Primary" : "Secondary"));
				}
			}
			if (data[2]) this.meshtasticPacket(data[2]);
			if (!this.pending || data[7] !== this.configId) return;
		}
		const { resolve, reject, codes, timer } = this.pending;
		this.pending = null;
		clearTimeout(timer);
		if (this.meshCore && !codes.includes(bytes[0])) reject(new Error("The radio rejected the command."));
		else resolve(bytes);
	}

	meshtasticPacket(bytes) {
		const packet = fields(bytes, { 1: "fixed32", 2: "fixed32", 3: "uint32", 4: "bytes", 6: "fixed32" });
		if (!packet[4] || packet[2] !== 0xffffffff || !packet[1] || packet[1] === this.self) return;
		const slot = packet[3] || 0;
		const data = fields(packet[4], { 1: "uint32", 2: "bytes" });
		if (data[1] !== 1 || !data[2]) return;
		const sender = "!" + packet[1].toString(16).padStart(8, "0");
		const id = packet[6] && [slot, sender, packet[6]].join(":");
		if (id) {
			if (this.seen.has(id)) return;
			this.seen.add(id);
			if (this.seen.size > 2048) this.seen.delete(this.seen.values().next().value);
		}
		if (slot === this.slot) this.receive(this.names.get(packet[1]) || sender, readName(data[2]), id);
	}

	select(slot) {
		this.slot = slot;
		if (slot === null) this.synced = false;
		else if (this.meshCore) return this.drain();
	}

	// Reading the companion queue consumes all message types. Only start after channel selection.
	async drain() {
		if (this.slot === null || this.closed) return;
		this.waiting = true;
		if (this.draining) return;
		this.draining = true;
		try {
			while (this.slot !== null && !this.closed) {
				this.waiting = false;
				const frame = await this.command([10], [7, 8, 10, 16, 17, 27]);
				if (frame[0] === 10) {
					this.synced = true;
					if (!this.waiting) break;
				}
				if (!this.synced || (frame[0] !== 8 && frame[0] !== 17)) continue;
				const offset = frame[0] === 8 ? 1 : 4;
				if (frame[offset] !== this.slot || frame[offset + 2] !== 0) continue;
				const text = readName(frame.subarray(offset + 7));
				const split = text.indexOf(": ");
				this.receive(split > 0 ? text.slice(0, split) : "Channel member", split > 0 ? text.slice(split + 2) : text);
			}
		} catch (error) {
			this.fail(error);
		} finally {
			this.draining = false;
		}
	}

	async send(text) {
		const bytes = encoder.encode(text);
		if (!this.channels.has(this.slot) || !bytes.length || bytes.length > this.limit) return false;
		if (this.meshCore) {
			const time = Math.floor(Date.now() / 1000);
			const response = await this.command([3, 0, this.slot, time, time >> 8, time >> 16, time >> 24, ...bytes], [0, 1]);
			return response[0] === 0;
		}
		const id = crypto.getRandomValues(new Uint32Array(1))[0] || 1;
		// ToRadio.packet with a broadcast MeshPacket and decoded TEXT_MESSAGE_APP payload.
		const writer = protobuf.Writer.create().uint32(10).fork();
		writer.uint32(21).fixed32(0xffffffff).uint32(24).uint32(this.slot);
		writer.uint32(34).fork().uint32(8).uint32(1).uint32(18).bytes(bytes).ldelim();
		writer.uint32(53).fixed32(id);
		if (this.hopLimit) writer.uint32(72).uint32(this.hopLimit);
		await this.write(writer.ldelim().finish());
		return true;
	}

	fail(error) {
		if (!this.closed) this.onError(error);
	}

	async close() {
		this.closed = true;
		clearInterval(this.heartbeat);
		if (this.pending) {
			clearTimeout(this.pending.timer);
			this.pending.reject(new Error("Radio disconnected."));
			this.pending = null;
		}
		this.device?.gatt.disconnect();
		if (this.reader) {
			try { await this.reader.cancel(); } catch (_) {}
			this.reader.releaseLock();
		}
		this.writer?.releaseLock();
		if (this.port) await this.port.close().catch(() => {});
	}
}
