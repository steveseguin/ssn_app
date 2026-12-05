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

// Only map a live watch page or its own chat popout. VODs, clips, dashboards
// and account pages have different navigation and authentication workflows.
function getSocialVideoSource(source) {
	let url;
	try { url = new URL(source.url); } catch (_) { return null; }
	if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
	const host = url.hostname.replace(/^www\./, '');
	const path = url.pathname.replace(/\/$/, '');
	if (['youtube', 'youtubeshorts'].includes(source.target) && ['youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
		let id;
		if (host === 'youtu.be') id = path.slice(1);
		else if (['/watch', '/live_chat'].includes(path)) id = url.searchParams.get('v');
		else id = /^\/(?:live|shorts)\/([\w-]+)$/.exec(path)?.[1];
		if (!/^[\w-]{11}$/.test(id || '')) return null;
		const chat = 'https://www.youtube.com/live_chat?is_popout=1&v=' + id + (source.target === 'youtubeshorts' ? '&shorts' : '');
		return { platform: 'youtube', id, watch: 'https://www.youtube.com/watch?v=' + id, chat: path === '/live_chat' ? url.href : chat };
	}
	const twitch = source.target === 'twitch' && host === 'twitch.tv';
	const kick = source.target === 'kick' && host === 'kick.com';
	if (!twitch && !kick) return null;
	const popout = /^\/popout\/([\w-]+)\/chat$/.exec(path);
	const legacy = kick && /^\/([\w-]+)\/chatroom$/.exec(path);
	const id = (popout || legacy || /^\/([\w-]+)$/.exec(path))?.[1]?.toLowerCase();
	if (!id || ['browse', 'category', 'categories', 'directory', 'downloads', 'following', 'login', 'search', 'settings', 'subscriptions', 'videos', 'wallet'].includes(id)) return null;
	const origin = twitch ? 'https://www.twitch.tv' : 'https://kick.com';
	return { platform: source.target, id, watch: origin + '/' + id, chat: popout ? url.href : origin + '/popout/' + id + '/chat' + (twitch ? '?popout=' : '') };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { getMeshcastPlayback, getSocialVideoSource };
