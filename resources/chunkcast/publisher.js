import { createBroadcastPublisher } from './chunkcast-sdk.js';

window.addEventListener('message', event => {
	if (event.source !== window || event.data !== 'chunkcast-publisher' || !event.ports.length) return;
	const port = event.ports[0];
	const publisher = createBroadcastPublisher();
	let started = false;
	let live = false;
	let closed = false;
	let waitingSince;
	let timer;

	function report() {
		const { viewerCount, meshOpenPeers, signedChunksSent, meshBytesSent,
			relayIngestBytesSent, relayIngestQueuedBytes } = publisher.getStats();
		port.postMessage({ type: 'stats', viewerCount, meshOpenPeers, signedChunksSent,
			meshBytesSent, relayIngestBytesSent, relayIngestQueuedBytes });
	}

	async function stop(error) {
		if (closed) return;
		closed = true;
		clearInterval(timer);
		if (error) port.postMessage({ type: error });
		try { await publisher.stop(); } finally { port.close(); }
	}

	publisher.on('reconnecting', () => {
		live = false;
		waitingSince = null;
		port.postMessage({ type: 'reconnecting' });
	});
	publisher.on('reconnected', () => { waitingSince = performance.now(); });
	publisher.on('reconnect-failed', () => stop('connect-error'));
	port.onmessage = async ({ data }) => {
		if (closed) return;
		if (data === 'stop') return stop();
		try {
			if (!started) {
				await publisher.startFragmentedMp4(new Uint8Array(data));
				if (closed) return;
				started = true;
				waitingSince = performance.now();
				timer = setInterval(report, 1000);
			} else if (await publisher.writeFragment(new Uint8Array(data))) {
				if (!live && !closed) {
					live = true;
					report();
					port.postMessage({ type: 'live', link: publisher.getWatchUrl() });
				}
			} else if (waitingSince != null && performance.now() - waitingSince > 15000) {
				return stop('fragment-error');
			}
			if (!closed) port.postMessage({ type: 'ack' });
		} catch (error) {
			await stop(error.code === 'INVALID_MP4_INIT' ? 'format-error' : started ? 'publish-error' : 'connect-error');
		}
	};
}, { once: true });
