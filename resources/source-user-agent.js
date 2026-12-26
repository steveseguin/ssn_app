'use strict';

// Classic sources and the dedicated YouTube player apply these settings at DOM ready.
function applySourceUserAgent(userAgent, data) {
	const userAgentData = {
		brands: data.brands,
		mobile: data.mobile,
		platform: data.platform,
		async getHighEntropyValues(hints) {
			const values = { brands: this.brands, mobile: this.mobile, platform: this.platform };
			if (hints.includes('fullVersionList') && data.fullVersionList) values.fullVersionList = data.fullVersionList;
			if (hints.includes('architecture')) values.architecture = data.architecture || 'x86';
			if (hints.includes('bitness')) values.bitness = data.bitness || '64';
			if (hints.includes('model')) values.model = data.model || '';
			if (hints.includes('platformVersion')) values.platformVersion = data.platformVersion || '19.0.0';
			if (hints.includes('uaFullVersion')) values.uaFullVersion = data.uaFullVersion || '142.0.7444.163';
			if (hints.includes('wow64')) values.wow64 = data.wow64 || false;
			return values;
		},
		toJSON() {
			return { brands: this.brands, mobile: this.mobile, platform: this.platform };
		},
	};
	const platform = data.platform === 'macOS' ? 'MacIntel' : data.platform === 'Linux' ? 'Linux x86_64' : 'Win32';
	Object.defineProperties(navigator, {
		userAgent: { get: () => userAgent, configurable: true },
		appVersion: { get: () => userAgent.replace('Mozilla/', ''), configurable: true },
		platform: { get: () => platform, configurable: true },
		vendor: { get: () => 'Google Inc.', configurable: true },
		userAgentData: { get: () => userAgentData, configurable: true },
	});
	return true;
}

module.exports = function sourceUserAgentScript(userAgent, data) {
	return '(' + applySourceUserAgent.toString() + ')(...' + JSON.stringify([userAgent, data]) + ')';
};
