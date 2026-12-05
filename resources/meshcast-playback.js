'use strict';

function getMeshcastPlayback(value) {
	let url;
	try { url = new URL(value); } catch (_) { return null; }
	if (url.origin !== 'https://app.meshcast.io' || url.username || url.password) return null;
	const page = /^\/(view|embed|hls-player|api\/gateway\/whep)\/(st_[\w-]+)\/?$/.exec(url.pathname);
	const playlist = /^\/hls\/(st_[\w-]+)\/index\.m3u8$/.exec(url.pathname);
	if (!page && !playlist) return null;
	const stream = page ? page[2] : playlist[1];
	const hint = url.searchParams.get('server') || url.searchParams.get('meshcast') || url.searchParams.get('node');
	const query = hint && /^[\w-]+$/.test(hint) ? '?server=' + hint : '';
	const directory = url.origin + '/hls/' + stream + '/';
	const viewer = playlist || page[1] === 'hls-player' ? 'hls-player' : 'view';
	return { stream, viewerUrl: url.origin + '/' + viewer + '/' + stream + query, directory, playlist: directory + 'index.m3u8' + query };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { getMeshcastPlayback };
