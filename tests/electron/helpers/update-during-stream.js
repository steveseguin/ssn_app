'use strict';

const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const dgram = require('node:dgram');
const { setTimeout: delay } = require('node:timers/promises');

module.exports = async function quitWhileStreaming({ app, page, until, click, quit }) {
	const socket = dgram.createSocket('udp4');
	await new Promise(resolve => socket.bind(0, '127.0.0.1', resolve));
	const port = socket.address().port;
	await new Promise(resolve => socket.close(resolve));
	const status = () => page.evaluate(() => ipcRenderer.invoke('video-feed:restream', 'status', 'encoder-input'));
	await page.locator('a[data-page="multistream"]').click();
	assert((await status()).hasFFmpeg);
	await page.locator('[data-protocol]').selectOption('srt');
	await page.locator('[data-port]').fill(String(port));
	await page.locator('[data-toggle-encoder]').click();
	await until(async () => (await status()).encoder?.enabled);
	const sender = spawn('ffmpeg', [
		'-v', 'error', '-nostdin', '-re', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=30',
		'-f', 'lavfi', '-i', 'sine=frequency=800:sample_rate=48000', '-t', '45', '-c:v', 'libx264',
		'-preset', 'ultrafast', '-g', '30', '-c:a', 'aac', '-f', 'mpegts',
		'srt://127.0.0.1:' + port + '?mode=caller&pkt_size=1316',
	], { windowsHide: true, stdio: 'ignore', timeout: 50000 });
	try {
		await until(async () => (await status()).encoder?.message === 'Receiving');
		await page.locator('#main-navigation a').first().click();
		await click('Install when I quit');
		const buttons = await app.evaluate(() => global.updateFixture.dialogs.at(-1).buttons);
		assert(!buttons.includes('Restart and update'));
		await delay(2000);
		assert.equal((await status()).encoder.message, 'Receiving');
		assert.equal(sender.exitCode, null);
		await quit();
		await delay(1200);
	} finally {
		sender.kill();
	}
};
