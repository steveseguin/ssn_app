'use strict';

// Only the isolated multistream benchmark calls this helper. Each link feeds
// an FFmpeg listener on loopback. No external network or OS settings change.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const os = require('node:os');
const { setTimeout: delay } = require('node:timers/promises');

async function makeLink(url) {
	const link = { sink: new URL(url), connections: 0 };
	const server = net.createServer(client => {
		link.connections++;
		const target = net.connect(Number(link.sink.port), '127.0.0.1');
		link.client = client;
		link.target = target;
		// Resetting a test connection can race a final write in either direction.
		client.on('error', () => client.destroy());
		target.on('error', () => target.destroy());
		client.once('close', () => target.destroy());
		target.once('close', () => client.destroy());
		client.pipe(target);
		target.pipe(client);
	});
	await new Promise((resolve, reject) => {
		server.once('error', reject);
		server.listen(0, '127.0.0.1', resolve);
	});
	const local = new URL(url);
	local.port = server.address().port;
	link.url = local.href;
	link.close = () => {
		link.client?.destroy();
		link.target?.destroy();
		server.close();
	};
	return link;
}

function cpuTimes() {
	let idle = 0, total = 0;
	for (const { times } of os.cpus()) {
		idle += times.idle;
		total += Object.values(times).reduce((a, b) => a + b, 0);
	}
	return { idle, total };
}

class MultistreamStress {
	constructor(results, port, receiver) {
		this.links = [];
		this.results = results;
		this.port = port;
		this.receiver = receiver;
		this.log = results.stress = { events: [], load: [], processors: os.availableParallelism() };
		this.abort = new AbortController();
	}

	async destination(url) {
		const link = await makeLink(url);
		this.links.push(link);
		return link.url;
	}

	close() {
		this.abort.abort();
		for (const link of this.links) link.close();
		// The synthetic FFmpeg load can outlive SIGTERM on macOS. It has no output file to finalize.
		this.load?.kill('SIGKILL');
		clearInterval(this.meter);
	}

	async run(app, status, button, encoder, seconds) {
		const { outputs } = this.results;
		const started = Date.now();
		const elapsed = () => Date.now() - started;
		const sleep = ms => delay(ms, undefined, { signal: this.abort.signal });
		const siblingFrames = () => outputs.slice(2, Number(this.results.config.outputs)).map(([v]) => v.count);
		const checkSiblings = before => {
			for (const [i, frames] of siblingFrames().entries()) {
				assert(frames > before[i], 'Output ' + (i + 2) + ' stalled during a network fault');
			}
		};
		const event = name => {
			this.log.events.push({ name, ms: elapsed(), frames: outputs.map(([v]) => v.count) });
			console.log('[stress]', elapsed(), name);
		};
		const wait = async (predicate, label) => {
			const until = Date.now() + 20000;
			do {
				const { destinations } = await status();
				if (predicate(destinations)) return;
				await sleep(200);
			} while (Date.now() < until);
			throw Error('Timed out waiting for ' + label);
		};
		const threads = this.log.threads = Math.max(1, Math.floor(this.log.processors * 0.8));
		this.load = spawn('ffmpeg', [
			'-nostdin', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=1920x1080:rate=60',
			'-an', '-filter_threads', '1', '-c:v', 'libx264', '-threads', String(threads), '-preset', 'veryfast',
			'-f', 'null', '-',
		], { windowsHide: true, stdio: 'ignore', killSignal: 'SIGKILL', timeout: (seconds + 15) * 1000 });
		this.load.once('error', error => { this.log.error = error.message; });
		let prior = cpuTimes();
		this.meter = setInterval(() => {
			const next = cpuTimes();
			const total = next.total - prior.total;
			if (total > 0) this.log.load.push({ ms: elapsed(), cpu: 100 * (1 - (next.idle - prior.idle) / total) });
			prior = next;
		}, 500);
		event('CPU load started');
		await sleep(6200);
		for (const [index, ms] of [[0, 600], [1, 1300], [0, 2650], [1, 290]]) {
			const { client } = this.links[index];
			const before = siblingFrames();
			event('Pause output ' + index + ' for ' + ms + ' ms');
			client.pause();
			await sleep(ms);
			client.resume();
			await sleep(680);
			checkSiblings(before);
		}
		const streaming = ds => ds.every(d => d.message === 'Streaming');
		await wait(streaming, 'uploads after pauses');
		for (const [i, link] of this.links.entries()) {
			// Pre-arm a fresh receiver. FFmpeg's listener accepts only one stream,
			// and Auto may reconnect before the previous receiver has closed.
			const segment = outputs.length;
			link.sink.port = await this.port();
			this.receiver(link.sink.href);
			await sleep(650);
			const before = siblingFrames();
			event('Disconnect output ' + i);
			link.target.destroy();
			link.client.resetAndDestroy();
			if (i === 1) {
				await wait(ds => !ds[i].active, 'manual destination to stop');
				assert.equal(link.connections, 1, 'Manual destination retried without user action');
				await button('start', i).click();
			}
			await wait(ds => link.connections === 2 && streaming(ds) && outputs[segment][0].count > 24,
				'decoded video after reconnect on output ' + i);
			checkSiblings(before);
			event('Rejoined output ' + i);
			await sleep(2400);
		}
		if (encoder !== 'cpu') {
			// Select only the shared pipe-to-pipe child of this isolated app.
			// Never search the system for other FFmpeg processes.
			this.log.interruption = Date.now();
			const stopped = await app.evaluate((_, name) => {
				const matches = process._getActiveHandles().filter(child => {
					const args = child.spawnargs;
					return child.constructor.name === 'ChildProcess' && args?.includes('h264_' + name) &&
						args.includes('pipe:0') && args.includes('-mpegts_copyts') && args.at(-1) === 'pipe:1';
				});
				return matches.length === 1 && matches[0].kill('SIGKILL');
			}, encoder);
			assert(stopped, 'Expected one isolated hardware encoder');
			event('Interrupted shared encoder');
			await wait(ds => ds.slice(1).every(d => d.active && d.activeEncoder === 'cpu'), 'CPU fallback');
			const before = outputs[2][0].count;
			await wait(ds => streaming(ds) && outputs[2][0].count > before + 120, 'decoded CPU fallback');
			this.log.recovered = Date.now();
			event('CPU recovery verified');
		}
		await sleep(Math.max(0, seconds * 1000 - elapsed()));
		for (const link of this.links) assert.equal(link.connections, 2, 'Unexpected publisher restart');
		assert(!this.log.error && this.load.exitCode === null && !this.load.signalCode && !this.load.killed, 'CPU load stopped early');
		this.log.complete = true;
	}
}

module.exports = { MultistreamStress };
