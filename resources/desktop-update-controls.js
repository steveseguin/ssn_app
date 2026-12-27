'use strict';

// Reading status must not start the updater or expose installer paths, release notes or raw errors.
function updateStatus(updater, installedVersion) {
	const state = updater?.state;
	const phase = state?.phase || 'unavailable';
	const busy = !!updater?.busy();
	const reviewing = !!updater?.showing;
	const canReview = !!updater && !updater.closing && !updater.sessionEnding && !busy && !reviewing &&
		!['idle', 'checking', 'downloading', 'verifying'].includes(phase);
	return {
		supported: !!updater, installedVersion, platform: process.platform, arch: process.arch,
		phase, version: state?.version ?? null, prerelease: state?.prerelease ?? null,
		minimumSystemVersion: state?.minimumSystemVersion ?? null, percent: state?.percent ?? null,
		automatic: updater?.automatic ?? null, prereleases: updater?.prereleases ?? null,
		onQuit: !!state?.onQuit, deferred: !!state?.deferred, skipped: state?.skipped ?? null,
		busy, reviewing, canCheck: canReview && !updater.pending && phase !== 'ready', canReview,
	};
}

function executeDesktopUpdateCommand(updater, action, value, installedVersion) {
	const status = () => ({ ok: true, payload: updateStatus(updater, installedVersion) });
	if (action === 'getDesktopUpdates') return status();
	if (action !== 'controlDesktopUpdates' || !['check', 'review'].includes(value?.operation)) {
		return { ok: false, error: { code: 'INVALID_VALUE', message: 'Choose check or review.' } };
	}
	if (value.confirm !== true) {
		return { ok: false, error: { code: 'CONFIRMATION_REQUIRED', message: 'Confirm the desktop update action.' } };
	}
	if (!updater) {
		return { ok: false, error: { code: 'TARGET_UNAVAILABLE', message: 'Desktop updates are unavailable in this instance.' } };
	}
	const current = updateStatus(updater, installedVersion);
	const check = value.operation === 'check';
	if (!(check ? current.canCheck : current.canReview)) {
		return { ok: false, error: { code: 'STATE_CONFLICT', message: 'Read desktop update status before continuing.' } };
	}
	// Return the new state immediately. Only the operator can choose an action in the native dialog.
	if (check) updater.check(false, { metadataOnly: true });
	else updater.review().catch(() => console.warn('[Desktop updates] Could not complete the update review.'));
	return status();
}

module.exports = { executeDesktopUpdateCommand };
