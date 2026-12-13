const FRAME_HEADER = 0x00;
const FRAME_CHUNK = 0x01;
const FRAME_HEARTBEAT = 0x02;
const FRAME_SERVER_FEEDBACK = 0x03;
const FRAME_CHUNK_SIGNATURE = 0x04;
const FRAME_SIGNAL = 0x05;
const FRAME_MESH_FRAGMENT = 0x06;
const FRAME_MESH_CONTROL = 0x07;
const FRAME_MESH_DISPOSABLE_LIVE = 0x08;
const MESH_MEDIA_CHANNEL_LABEL = "chunkcast-media";
const MESH_DISPOSABLE_LIVE_CHANNEL_LABEL = "chunkcast-live-v1";
const MESH_BOUNDED_REPAIR_CHANNEL_LABEL = "chunkcast-repair-v1";
const MESH_EXACT_REPAIR_CHANNEL_LABEL = "chunkcast-exact-repair-v1";
const MESH_DISPOSABLE_LIVE_ENVELOPE_HEADER_BYTES = 5;
const DEFAULT_MESH_MAX_BUFFERED_AMOUNT = 4 * 1024 * 1024;
const DEFAULT_MESH_BUFFERED_LOW_THRESHOLD = 512 * 1024;
const DEFAULT_MESH_DISPOSABLE_LIVE_MAX_BUFFERED_AMOUNT = 512 * 1024;
const DEFAULT_MESH_DISPOSABLE_LIVE_MAX_PACKET_LIFETIME_MS = 1500;
const DEFAULT_MESH_DISPOSABLE_LIVE_REORDER_WAIT_MS = 75;
const DEFAULT_MESH_DISPOSABLE_LIVE_REORDER_MAX_PAIRS = 64;
const DEFAULT_MESH_STARTUP_REPLAY_MAX_BYTES = 8 * 1024 * 1024;
const DEFAULT_MESH_REPAIR_CACHE_MAX_BYTES = 8 * 1024 * 1024;
const DEFAULT_MESH_REPAIR_CACHE_MAX_AGE_MS = 60_000;
const DEFAULT_MESH_REPAIR_MAX_BUFFERED_AMOUNT = 512 * 1024;
const DEFAULT_MESH_REPAIR_MAX_RANGE = 16;
const DEFAULT_MESH_REPAIR_MAX_GAP = 64;
const DEFAULT_MESH_REPAIR_RESPONSE_GRACE_MS = 500;
const DEFAULT_MESH_REPAIR_HEDGE_MS = 500;
const MESH_REPAIR_MAX_EXHAUSTION_RETRIES = 2;
const MESH_REPAIR_HEDGE_MIN_MS = 100;
const MESH_REPAIR_MIN_TIMEOUT_MS = 500;
const MESH_REPAIR_BUFFER_RESERVE_MS = 750;
const DEFAULT_MESH_STANDBY_REFILL_MAX_RANGE = 4;
const MESH_STANDBY_REFILL_DEADLINE_MIN_STALE_MS = 500;
const MESH_STANDBY_BONDED_REFILL_TIMEOUT_MS = 6000;
const MESH_REPAIR_SETTLED_RESULT_TTL_MS = 10_000;
const MESH_REPAIR_SETTLED_RESULT_MAX_ENTRIES = 64;
const MESH_REPAIR_RECENT_PROACTIVE_RANGE_TTL_MS = 30_000;
const MESH_REPAIR_RECENT_PROACTIVE_RANGE_MAX_ENTRIES = 64;
const MESH_REPAIR_PEER_PERFORMANCE_TTL_MS = 120_000;
const MESH_REPAIR_PEER_FAILURE_PENALTY_MS = 30_000;
const MESH_REPAIR_PEER_PERFORMANCE_MAX_ENTRIES = 64;
const MESH_STARTUP_SIGNED_SUPPRESSION_MAX_ENTRIES = 64;
const MESH_REPAIR_REQUEST_MIN_INTERVAL_MS = 100;
const DEFAULT_MESH_STANDBY_BEACON_INTERVAL_MS = 500;
const DEFAULT_MESH_STANDBY_BEACON_FRESH_MS = 2000;
const MESH_STANDBY_NEW_SEGMENT_AHEAD_BY = 1;
const DEFAULT_MESH_STANDBY_FAST_FAILOVER_MS = 3000;
const DEFAULT_MESH_STANDBY_REFILL_MIN_STALE_MS = 750;
const MESH_MAX_STANDBY_UPSTREAMS = 2;
const DEFAULT_MESH_LIVE_ASSIST_LEASE_CHUNKS = 32;
const DEFAULT_MESH_LIVE_ASSIST_START_LEAD_CHUNKS = 8;
const MESH_LIVE_ASSIST_CRITICAL_CATCH_UP_CHUNKS = 4;
const DEFAULT_MESH_LIVE_ASSIST_ACTIVATION_WINDOW_MS = 1500;
const DEFAULT_MESH_LIVE_ASSIST_ACK_TIMEOUT_MS = 5000;
const DEFAULT_MESH_LIVE_ASSIST_RECOVERY_HOLD_MS = 1500;
const MESH_LIVE_ASSIST_CRITICAL_STOP_MARGIN_MS = 300;
const MESH_LIVE_ASSIST_MAX_LEASE_CHUNKS = 32;
const MESH_LIVE_ASSIST_MAX_LEASES_PER_PEER = 2;
const MESH_LIVE_ASSIST_MAX_FUTURE_LEAD_CHUNKS = 32;
const MESH_LIVE_ASSIST_LEASE_MAX_AGE_MS = 15_000;
const MESH_LIVE_ASSIST_BUFFER_SAMPLE_MAX_AGE_MS = 10_000;
const MESH_LIVE_ASSIST_BUFFER_SAMPLE_MAX_ENTRIES = 32;
const MESH_LIVE_ASSIST_SOURCE_PERFORMANCE_MAX_ENTRIES = 64;
const DEFAULT_MESH_FRAGMENT_MAX_BYTES = 16 * 1024;
const DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES = 16 * 1024 * 1024;
const PLAYBACK_DECODE_STALL_MIN_CHUNKS = 3;
const PLAYBACK_DECODE_STALL_MIN_AGE_MS = 5000;
const PLAYBACK_DECODE_STALL_MIN_BUFFERED_MS = 250;
const PLAYBACK_DECODE_STALL_THROTTLE_MS = 15000;
const PLAYBACK_LIVE_STALL_MIN_MS = 3000;
const PLAYBACK_LIVE_STALL_MAX_CHUNK_AGE_MS = 1500;
const PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS = 0.05;
const PLAYBACK_HEALTH_CHECK_INTERVAL_MS = 100;
const PLAYBACK_REFILL_RESUME_MIN_STALL_MS = 200;
const PLAYBACK_REFILL_STALLED_RANGE_MIN_MS = 1000;
const PLAYBACK_REFILL_RESUME_MIN_BUFFER_MS = 250;
const PLAYBACK_REFILL_RESUME_MAX_GAP_MS = 1000;
const PLAYBACK_RECOVERY_RESUME_WAIT_MS = 750;
const PLAYBACK_RECOVERY_RESUME_MIN_BUFFER_MS = 1000;
const PLAYBACK_RECOVERY_RESUME_MARGIN_MS = 250;
const PLAYBACK_RECOVERY_RESUME_MAX_DELAY_MS = 5000;
const PLAYBACK_START_GAP_JUMP_MAX_MS = 15000;
const PLAYBACK_START_GAP_JUMP_MIN_NEXT_BUFFER_MS = 250;
const PLAYBACK_START_GAP_JUMP_START_MAX_MS = 15000;
const PLAYBACK_START_GAP_JUMP_TARGET_OFFSET_MS = 5;
const PLAYBACK_QUOTA_MIN_RETAIN_BEHIND_MS = 30_000;
const PLAYBACK_QUOTA_MAX_RETAIN_BEHIND_MS = 300_000;
const PLAYBACK_QUOTA_MIN_EVICTION_MS = 1_000;
const MESH_FRAGMENTATION_MODE_OFF = "off";
const MESH_FRAGMENTATION_MODE_ON = "on";
const MESH_FRAGMENTATION_MODE_AUTO = "auto";
const MAX_PENDING_ICE_CANDIDATES = 64;
const SOURCE_SWITCH_TIMELINE_LIMIT = 64;
const SOURCE_REQUEST_HEALTH_POLICY_OFF = "off";
const SOURCE_REQUEST_HEALTH_POLICY_REPORT_ONLY = "report-only";
const SOURCE_REQUEST_HEALTH_POLICY_ENFORCE = "enforce";
const MIN_SOURCE_REQUEST_HEALTH_PEER_RATIO = 0.95;
const SOURCE_DECISION_FALLBACK_OFF = "off";
const SOURCE_DECISION_FALLBACK_REPORT_ONLY = "report-only";
const SOURCE_DECISION_FALLBACK_ENFORCE = "enforce";
const MESH_FANOUT_PLANNER_OFF = "off";
const MESH_FANOUT_PLANNER_REPORT_ONLY = "report-only";
const MESH_FANOUT_PLANNER_ENFORCE = "enforce";
const RELAY_MEDIA_MODE_OFF = "off";
const RELAY_MEDIA_MODE_ALL = "all";
const RELAY_MEDIA_MODE_FALLBACK = "fallback";
const MESH_TOPOLOGY_MODE_LEGACY = "legacy";
const MESH_TOPOLOGY_MODE_SERVER_ASSIGNED = "server-assigned";

export const PEER_TRUST_TIERS = Object.freeze({
  ORIGIN: "origin",
  TRUSTED_SEEDER: "trusted-seeder",
  PROMOTED_PEER: "promoted-peer",
  CANDIDATE_PEER: "candidate-peer",
  QUARANTINED_PEER: "quarantined-peer"
});

const SIGNING_VERSION = 1;
const SIGN_ALG_ED25519 = "Ed25519";
const SIGN_ALG_ECDSA_P256 = "ECDSA-P256-SHA256";

const DEFAULT_RELAY_URL = "wss://chunkcast.com";
const DEFAULT_MIME_CANDIDATES = [
  "video/webm;codecs=vp8,opus",
  "video/webm;codecs=vp9,opus",
  "video/webm"
];

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

class TinyEmitter {
  constructor() {
    this.handlers = new Map();
  }

  on(eventName, handler) {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, new Set());
    }
    this.handlers.get(eventName).add(handler);
    return () => this.off(eventName, handler);
  }

  off(eventName, handler) {
    const set = this.handlers.get(eventName);
    if (!set) {
      return;
    }
    set.delete(handler);
    if (set.size === 0) {
      this.handlers.delete(eventName);
    }
  }

  emit(eventName, payload) {
    const set = this.handlers.get(eventName);
    if (!set) {
      return;
    }
    for (const handler of set) {
      try {
        handler(payload);
      } catch (error) {
        console.error("chunkcast emitter handler failed", error);
      }
    }
  }
}

function parseNumber(value, fallback, min, max) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, parsed));
}

function cleanString(value) {
  return String(value || "").trim();
}

function normalizeMeshTopologyMode(value) {
  const normalized = cleanString(value).toLowerCase();
  if (normalized === "server-assigned" || normalized === "assigned" || normalized === "controller") {
    return MESH_TOPOLOGY_MODE_SERVER_ASSIGNED;
  }
  return MESH_TOPOLOGY_MODE_LEGACY;
}

function normalizeMeshSeedRole(value, fallback = "auto") {
  const normalized = cleanString(value || fallback).toLowerCase();
  if (normalized === "super-seeder" || normalized === "seeder" || normalized === "leecher") {
    return normalized;
  }
  if (normalized === "publisher") {
    return "publisher";
  }
  return "auto";
}

function clampNumber(value, fallback, min, max) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, parsed));
}

function nonNegativeInteger(value, fallback = 0, max = Number.MAX_SAFE_INTEGER) {
  return Math.round(clampNumber(value, fallback, 0, max));
}

function signedNumber(value, fallback = 0, min = -Number.MAX_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER) {
  return Math.round(clampNumber(value, fallback, min, max));
}

function uniqueMimeTypes(values = []) {
  const input = Array.isArray(values) ? values : [values];
  const seen = new Set();
  const output = [];
  for (const value of input) {
    const mimeType = cleanString(value);
    if (!mimeType || seen.has(mimeType)) {
      continue;
    }
    seen.add(mimeType);
    output.push(mimeType);
  }
  return output;
}

function mediaSourceTypeSupport(api, mimeTypes = []) {
  const available = typeof api === "function";
  const supportedMimeTypes = [];
  const unsupportedMimeTypes = [];
  let reason = available ? "" : "api-unavailable";
  if (!available) {
    return {
      available: false,
      supported: false,
      supportedMimeTypes,
      unsupportedMimeTypes,
      reason
    };
  }
  if (mimeTypes.length === 0) {
    return {
      available: true,
      supported: false,
      supportedMimeTypes,
      unsupportedMimeTypes,
      reason: "no-mime-candidates"
    };
  }
  if (typeof api.isTypeSupported !== "function") {
    return {
      available: true,
      supported: false,
      supportedMimeTypes,
      unsupportedMimeTypes: mimeTypes.slice(),
      reason: "is-type-supported-unavailable"
    };
  }
  for (const mimeType of mimeTypes) {
    try {
      if (api.isTypeSupported(mimeType)) {
        supportedMimeTypes.push(mimeType);
      } else {
        unsupportedMimeTypes.push(mimeType);
      }
    } catch {
      unsupportedMimeTypes.push(mimeType);
    }
  }
  if (supportedMimeTypes.length === 0) {
    reason = "unsupported-mime-type";
  }
  return {
    available: true,
    supported: supportedMimeTypes.length > 0,
    supportedMimeTypes,
    unsupportedMimeTypes,
    reason
  };
}

function htmlVideoSupport(runtime, mimeTypes = []) {
  const documentRef = runtime && runtime.document;
  const canCreateVideo = Boolean(documentRef && typeof documentRef.createElement === "function");
  const support = {};
  if (!canCreateVideo) {
    return {
      available: false,
      support,
      reason: "document-unavailable"
    };
  }
  let video = null;
  try {
    video = documentRef.createElement("video");
  } catch {
    return {
      available: false,
      support,
      reason: "video-element-unavailable"
    };
  }
  if (!video || typeof video.canPlayType !== "function") {
    return {
      available: false,
      support,
      reason: "can-play-type-unavailable"
    };
  }
  for (const mimeType of mimeTypes) {
    try {
      support[mimeType] = cleanString(video.canPlayType(mimeType));
    } catch {
      support[mimeType] = "";
    }
  }
  return {
    available: true,
    support,
    reason: ""
  };
}

export function getPlaybackCapabilities(options = {}) {
  const runtime = options.runtime || options.globalThis || globalThis;
  const mimeTypes = uniqueMimeTypes(options.mimeTypes || options.mimeTypeCandidates || options.mimeType || []);
  const mediaSource = mediaSourceTypeSupport(runtime && runtime.MediaSource, mimeTypes);
  const managedMediaSource = mediaSourceTypeSupport(runtime && runtime.ManagedMediaSource, mimeTypes);
  const videoTrackGeneratorAvailable = Boolean(runtime && typeof runtime.VideoTrackGenerator === "function");
  const mediaStreamTrackGeneratorAvailable = Boolean(runtime && typeof runtime.MediaStreamTrackGenerator === "function");
  const trackGeneratorName = videoTrackGeneratorAvailable
    ? "VideoTrackGenerator"
    : (mediaStreamTrackGeneratorAvailable ? "MediaStreamTrackGenerator" : "");
  const webCodecs = {
    videoDecoder: Boolean(runtime && typeof runtime.VideoDecoder === "function"),
    audioDecoder: Boolean(runtime && typeof runtime.AudioDecoder === "function"),
    encodedVideoChunk: Boolean(runtime && typeof runtime.EncodedVideoChunk === "function"),
    encodedAudioChunk: Boolean(runtime && typeof runtime.EncodedAudioChunk === "function"),
    videoFrame: Boolean(runtime && typeof runtime.VideoFrame === "function"),
    audioData: Boolean(runtime && typeof runtime.AudioData === "function"),
    videoTrackGenerator: videoTrackGeneratorAvailable,
    mediaStreamTrackGenerator: mediaStreamTrackGeneratorAvailable,
    trackGeneratorName
  };
  webCodecs.canDecodeToTrack = Boolean(
    webCodecs.videoDecoder
    && webCodecs.encodedVideoChunk
    && webCodecs.videoFrame
    && trackGeneratorName
  );
  const htmlVideo = htmlVideoSupport(runtime, mimeTypes);
  let preferredPlaybackPath = "none";
  let reason = "no-supported-playback-path";
  let supported = false;
  if (mediaSource.supported) {
    preferredPlaybackPath = "media-source";
    reason = "";
    supported = true;
  } else if (managedMediaSource.supported) {
    preferredPlaybackPath = "managed-media-source";
    reason = "";
    supported = true;
  } else if (webCodecs.canDecodeToTrack) {
    preferredPlaybackPath = "webcodecs-track-generator";
    reason = "candidate-not-implemented";
  }
  return {
    mimeTypes,
    supported,
    preferredPlaybackPath,
    reason,
    mediaSource,
    managedMediaSource,
    webCodecs,
    htmlVideo
  };
}

export const BUFFER_DELAY_PROFILES = Object.freeze({
  default: Object.freeze({
    name: "default",
    mode: "balanced-live",
    minDelayMs: 0,
    baseDelayMs: 1200,
    maxDelayMs: 180000,
    safetyMarginMs: 80,
    maxStepUpMs: 500,
    maxStepDownMs: 100,
    rebufferPenaltyMs: 500
  }),
  realtime: Object.freeze({
    name: "realtime",
    mode: "conversation",
    minDelayMs: 0,
    baseDelayMs: 350,
    maxDelayMs: 2500,
    safetyMarginMs: 60,
    maxStepUpMs: 250,
    maxStepDownMs: 80,
    rebufferPenaltyMs: 300
  }),
  "reliable-live": Object.freeze({
    name: "reliable-live",
    mode: "buffered-live",
    minDelayMs: 500,
    baseDelayMs: 1500,
    maxDelayMs: 15000,
    safetyMarginMs: 120,
    maxStepUpMs: 700,
    maxStepDownMs: 120,
    rebufferPenaltyMs: 800
  }),
  "delayed-live": Object.freeze({
    name: "delayed-live",
    mode: "delayed-broadcast",
    minDelayMs: 5000,
    baseDelayMs: 30000,
    maxDelayMs: 120000,
    safetyMarginMs: 250,
    maxStepUpMs: 2500,
    maxStepDownMs: 500,
    rebufferPenaltyMs: 2500
  }),
  "replay-safety": Object.freeze({
    name: "replay-safety",
    mode: "replay-or-safety-delay",
    minDelayMs: 10000,
    baseDelayMs: 60000,
    maxDelayMs: 300000,
    safetyMarginMs: 500,
    maxStepUpMs: 5000,
    maxStepDownMs: 1000,
    rebufferPenaltyMs: 5000
  })
});

const BUFFER_DELAY_PROFILE_ALIASES = Object.freeze({
  balanced: "default",
  live: "default",
  conversation: "realtime",
  "real-time": "realtime",
  rtc: "realtime",
  reliable: "reliable-live",
  buffered: "reliable-live",
  "buffered-live": "reliable-live",
  delayed: "delayed-live",
  "safety-delay": "replay-safety",
  replay: "replay-safety",
  production: "replay-safety"
});

function normalizeBufferDelayProfileName(value) {
  const name = cleanString(value).toLowerCase();
  if (!name) {
    return "default";
  }
  return BUFFER_DELAY_PROFILES[name]
    ? name
    : (BUFFER_DELAY_PROFILE_ALIASES[name] || "default");
}

export function normalizeBufferDelayProfile(profileInput = "default", overrides = {}) {
  const input = profileInput && typeof profileInput === "object"
    ? profileInput
    : { profile: profileInput };
  const explicit = overrides && typeof overrides === "object" ? overrides : {};
  const name = normalizeBufferDelayProfileName(
    explicit.profile || explicit.bufferProfile || explicit.mode || input.profile || input.name || input.mode
  );
  const base = BUFFER_DELAY_PROFILES[name] || BUFFER_DELAY_PROFILES.default;
  const source = { ...base, ...input, ...explicit };
  const minDelayMs = nonNegativeInteger(source.minDelayMs, base.minDelayMs, 24 * 60 * 60 * 1000);
  const maxDelayMs = Math.max(
    minDelayMs,
    nonNegativeInteger(source.maxDelayMs, base.maxDelayMs, 24 * 60 * 60 * 1000)
  );
  const requestedBaseDelayMs =
    explicit.baseDelayMs ??
    explicit.targetDelayMs ??
    input.baseDelayMs ??
    input.targetDelayMs ??
    base.baseDelayMs;
  const baseDelayMs = Math.round(clampNumber(requestedBaseDelayMs, base.baseDelayMs, minDelayMs, maxDelayMs));
  return {
    name,
    mode: base.mode,
    minDelayMs,
    baseDelayMs,
    maxDelayMs,
    safetyMarginMs: nonNegativeInteger(source.safetyMarginMs, base.safetyMarginMs, 60000),
    maxStepUpMs: nonNegativeInteger(source.maxStepUpMs, base.maxStepUpMs, 600000),
    maxStepDownMs: nonNegativeInteger(source.maxStepDownMs, base.maxStepDownMs, 600000),
    rebufferPenaltyMs: nonNegativeInteger(source.rebufferPenaltyMs, base.rebufferPenaltyMs, 600000)
  };
}

export function computePlaybackAdjustment(currentDelayMs, targetDelayMs, options = {}) {
  const current = nonNegativeInteger(currentDelayMs);
  const target = nonNegativeInteger(targetDelayMs);
  const toleranceMs = nonNegativeInteger(options.toleranceMs, 25, 60000);
  const skipThresholdMs = nonNegativeInteger(options.skipThresholdMs, 1500, 600000);
  const maxRateOffset = clampNumber(options.maxRateOffset, 0.03, 0.001, 0.25);
  const deltaMs = current - target;

  if (Math.abs(deltaMs) <= toleranceMs) {
    return {
      action: "hold",
      deltaMs,
      playbackRate: 1,
      targetDelayMs: target
    };
  }

  if (deltaMs > skipThresholdMs) {
    return {
      action: "skip",
      deltaMs,
      playbackRate: 1,
      targetDelayMs: target
    };
  }

  if (deltaMs > toleranceMs) {
    return {
      action: "speed-up",
      deltaMs,
      playbackRate: 1 + maxRateOffset,
      targetDelayMs: target
    };
  }

  return {
    action: "slow-down",
    deltaMs,
    playbackRate: Math.max(0.5, 1 - maxRateOffset),
    targetDelayMs: target
  };
}

function getSeekableEndSeconds(mediaElement) {
  const seekable = mediaElement && mediaElement.seekable;
  if (!seekable || !Number.isFinite(Number(seekable.length)) || Number(seekable.length) <= 0) {
    return null;
  }
  if (typeof seekable.end !== "function") {
    return null;
  }
  try {
    const end = seekable.end(Number(seekable.length) - 1);
    return Number.isFinite(Number(end)) ? Number(end) : null;
  } catch {
    return null;
  }
}

function setMediaPlaybackRate(mediaElement, playbackRate) {
  try {
    mediaElement.playbackRate = playbackRate;
    return true;
  } catch {
    return false;
  }
}

export function applyPlaybackAdjustmentToMediaElement(mediaElement, adjustment = {}, options = {}) {
  const action = cleanString(adjustment.action).toLowerCase() || "hold";
  const restoreRateOnHold = options.restoreRateOnHold !== false;
  const allowSeek = Boolean(options.allowSeek);
  const maxSeekMs = nonNegativeInteger(options.maxSeekMs, 5000, 600000);
  const playbackRate = clampNumber(adjustment.playbackRate, 1, 0.25, 4);
  const result = {
    ok: false,
    action,
    appliedAction: "none",
    playbackRate: mediaElement && Number.isFinite(Number(mediaElement.playbackRate))
      ? Number(mediaElement.playbackRate)
      : null,
    seekedMs: 0,
    currentTime: mediaElement && Number.isFinite(Number(mediaElement.currentTime))
      ? Number(mediaElement.currentTime)
      : null,
    reason: ""
  };

  if (!mediaElement || typeof mediaElement !== "object") {
    return { ...result, reason: "invalid-media-element" };
  }

  if (action === "speed-up" || action === "slow-down") {
    if (!setMediaPlaybackRate(mediaElement, playbackRate)) {
      return { ...result, reason: "playback-rate-write-failed" };
    }
    return {
      ...result,
      ok: true,
      appliedAction: "playback-rate",
      playbackRate: Number(mediaElement.playbackRate),
      currentTime: Number.isFinite(Number(mediaElement.currentTime)) ? Number(mediaElement.currentTime) : null
    };
  }

  if (action === "hold") {
    if (restoreRateOnHold && !setMediaPlaybackRate(mediaElement, 1)) {
      return { ...result, reason: "playback-rate-write-failed" };
    }
    return {
      ...result,
      ok: true,
      appliedAction: restoreRateOnHold ? "playback-rate" : "none",
      playbackRate: Number.isFinite(Number(mediaElement.playbackRate)) ? Number(mediaElement.playbackRate) : null,
      currentTime: Number.isFinite(Number(mediaElement.currentTime)) ? Number(mediaElement.currentTime) : null
    };
  }

  if (action !== "skip") {
    return { ...result, reason: "unknown-action" };
  }

  if (!allowSeek) {
    return { ...result, reason: "seek-disabled" };
  }

  const currentTime = Number(mediaElement.currentTime);
  if (!Number.isFinite(currentTime)) {
    return { ...result, reason: "invalid-current-time" };
  }
  const deltaMs = signedNumber(adjustment.deltaMs, 0, -600000, 600000);
  const seekMs = Math.min(Math.max(deltaMs, 0), maxSeekMs);
  if (seekMs <= 0) {
    return { ...result, reason: "skip-delta-not-positive" };
  }

  const seekableEnd = getSeekableEndSeconds(mediaElement);
  const targetTime = seekableEnd === null
    ? currentTime + (seekMs / 1000)
    : Math.min(currentTime + (seekMs / 1000), seekableEnd);
  if (!(targetTime > currentTime)) {
    return { ...result, reason: "seek-target-not-after-current" };
  }

  try {
    mediaElement.currentTime = targetTime;
  } catch {
    return { ...result, reason: "seek-write-failed" };
  }
  if (restoreRateOnHold && !setMediaPlaybackRate(mediaElement, 1)) {
    return { ...result, reason: "playback-rate-write-failed" };
  }

  return {
    ...result,
    ok: true,
    appliedAction: "seek",
    playbackRate: Number.isFinite(Number(mediaElement.playbackRate)) ? Number(mediaElement.playbackRate) : null,
    seekedMs: Math.round((Number(mediaElement.currentTime) - currentTime) * 1000),
    currentTime: Number.isFinite(Number(mediaElement.currentTime)) ? Number(mediaElement.currentTime) : null
  };
}

export class BufferController {
  constructor(options = {}) {
    const profile = normalizeBufferDelayProfile(options.profile || options.bufferProfile || options.mode, options);
    this.profile = profile.name;
    this.mode = profile.mode;
    this.syncGroup = cleanString(options.syncGroup);
    this.minDelayMs = profile.minDelayMs;
    this.maxDelayMs = profile.maxDelayMs;
    this.baseDelayMs = profile.baseDelayMs;
    this.safetyMarginMs = profile.safetyMarginMs;
    this.maxStepUpMs = profile.maxStepUpMs;
    this.maxStepDownMs = profile.maxStepDownMs;
    this.rebufferPenaltyMs = profile.rebufferPenaltyMs;
    this.manualOffsetMs = signedNumber(options.manualOffsetMs, 0, -this.maxDelayMs, this.maxDelayMs);
    this.targetDelayMs = this._clampDelay(options.targetDelayMs ?? this.baseDelayMs);
    this.observation = null;
  }

  _clampDelay(value) {
    return Math.round(clampNumber(value, this.baseDelayMs, this.minDelayMs, this.maxDelayMs));
  }

  setBaseDelayMs(value) {
    this.baseDelayMs = this._clampDelay(value);
    this.targetDelayMs = this._clampDelay(Math.max(this.targetDelayMs, this.baseDelayMs + this.manualOffsetMs));
    return this.getState();
  }

  setManualOffsetMs(value) {
    this.manualOffsetMs = signedNumber(value, 0, -this.maxDelayMs, this.maxDelayMs);
    this.targetDelayMs = this._clampDelay(this.baseDelayMs + this.manualOffsetMs);
    return this.getState();
  }

  updateObservation(observation = {}) {
    const latencyMs = nonNegativeInteger(observation.latencyMs);
    const jitterMs = nonNegativeInteger(observation.jitterMs);
    const decodeBacklogMs = nonNegativeInteger(observation.decodeBacklogMs);
    const bufferLevelMs = Number.isFinite(Number(observation.bufferLevelMs))
      ? nonNegativeInteger(observation.bufferLevelMs)
      : null;
    const droppedLateFrames = nonNegativeInteger(observation.droppedLateFrames);
    const rebuffering = Boolean(observation.rebuffering);

    const networkFloorMs = latencyMs + (jitterMs * 2) + decodeBacklogMs + this.safetyMarginMs;
    let desiredMs = Math.max(this.baseDelayMs + this.manualOffsetMs, networkFloorMs);

    if (rebuffering) {
      desiredMs += this.rebufferPenaltyMs;
    }
    if (droppedLateFrames > 0) {
      desiredMs += Math.min(this.rebufferPenaltyMs, droppedLateFrames * 50);
    }
    if (bufferLevelMs !== null && bufferLevelMs < Math.max(50, this.targetDelayMs * 0.5)) {
      desiredMs += Math.min(this.rebufferPenaltyMs, this.targetDelayMs - bufferLevelMs);
    }

    desiredMs = this._clampDelay(desiredMs);
    const delta = desiredMs - this.targetDelayMs;
    if (delta > this.maxStepUpMs) {
      this.targetDelayMs += this.maxStepUpMs;
    } else if (delta < -this.maxStepDownMs) {
      this.targetDelayMs -= this.maxStepDownMs;
    } else {
      this.targetDelayMs = desiredMs;
    }
    this.targetDelayMs = this._clampDelay(this.targetDelayMs);

    this.observation = {
      latencyMs,
      jitterMs,
      decodeBacklogMs,
      bufferLevelMs,
      droppedLateFrames,
      rebuffering,
      networkFloorMs,
      desiredMs,
      updatedAtMs: nonNegativeInteger(observation.nowMs, Date.now())
    };

    return this.getState();
  }

  getTargetDelayMs() {
    return this.targetDelayMs;
  }

  getState() {
    return {
      profile: this.profile,
      mode: this.mode,
      syncGroup: this.syncGroup,
      minDelayMs: this.minDelayMs,
      maxDelayMs: this.maxDelayMs,
      baseDelayMs: this.baseDelayMs,
      manualOffsetMs: this.manualOffsetMs,
      targetDelayMs: this.targetDelayMs,
      effectiveTargetDelayMs: this.targetDelayMs,
      observation: this.observation
    };
  }

  computePlaybackAdjustment(currentDelayMs, options = {}) {
    return computePlaybackAdjustment(currentDelayMs, this.targetDelayMs, options);
  }
}

function hasFiniteNumber(value) {
  return Number.isFinite(Number(value));
}

function firstFiniteNumber(...values) {
  for (const value of values) {
    if (hasFiniteNumber(value)) {
      return Number(value);
    }
  }
  return null;
}

export function computeSyncGroupAlignment(streams = [], options = {}) {
  const input = Array.isArray(streams) ? streams : [];
  const toleranceMs = nonNegativeInteger(options.toleranceMs, 25, 60000);
  const skipThresholdMs = nonNegativeInteger(options.skipThresholdMs, 1500, 600000);
  const maxRateOffset = clampNumber(options.maxRateOffset, 0.03, 0.001, 0.25);
  const requestedSyncGroup = cleanString(options.syncGroup);
  const candidates = [];
  const skipped = [];
  let selectedSyncGroup = requestedSyncGroup;

  if (!selectedSyncGroup) {
    for (const stream of input) {
      if (!stream || typeof stream !== "object") {
        continue;
      }
      const state = stream.state && typeof stream.state === "object" ? stream.state : stream;
      selectedSyncGroup = cleanString(stream.syncGroup || state.syncGroup);
      if (selectedSyncGroup) {
        break;
      }
    }
  }

  for (let i = 0; i < input.length; i += 1) {
    const stream = input[i];
    if (!stream || typeof stream !== "object") {
      skipped.push({ index: i, reason: "invalid-stream" });
      continue;
    }
    const state = stream.state && typeof stream.state === "object" ? stream.state : stream;
    const syncGroup = cleanString(stream.syncGroup || state.syncGroup);
    if (selectedSyncGroup && !syncGroup) {
      skipped.push({
        index: i,
        streamId: cleanString(stream.streamId || state.streamId || stream.id || state.id),
        syncGroup,
        reason: "missing-sync-group"
      });
      continue;
    }
    if (selectedSyncGroup && syncGroup !== selectedSyncGroup) {
      skipped.push({
        index: i,
        streamId: cleanString(stream.streamId || state.streamId || stream.id || state.id),
        syncGroup,
        reason: "sync-group-mismatch"
      });
      continue;
    }

    const currentDelayRaw = firstFiniteNumber(
      stream.currentDelayMs,
      state.currentDelayMs,
      stream.delayMs,
      state.delayMs
    );
    const targetDelayRaw = firstFiniteNumber(
      stream.effectiveTargetDelayMs,
      state.effectiveTargetDelayMs,
      stream.targetDelayMs,
      state.targetDelayMs
    );
    if (currentDelayRaw === null || targetDelayRaw === null) {
      skipped.push({
        index: i,
        streamId: cleanString(stream.streamId || state.streamId || stream.id || state.id),
        syncGroup,
        reason: currentDelayRaw === null ? "missing-current-delay" : "missing-target-delay"
      });
      continue;
    }

    const manualOffsetMs = signedNumber(
      firstFiniteNumber(stream.manualOffsetMs, state.manualOffsetMs),
      0,
      -24 * 60 * 60 * 1000,
      24 * 60 * 60 * 1000
    );
    const currentDelayMs = nonNegativeInteger(currentDelayRaw, 0, 24 * 60 * 60 * 1000);
    const targetDelayMs = nonNegativeInteger(targetDelayRaw, 0, 24 * 60 * 60 * 1000);
    const minDelayMs = nonNegativeInteger(
      firstFiniteNumber(stream.minDelayMs, state.minDelayMs),
      0,
      24 * 60 * 60 * 1000
    );
    const maxDelayMs = Math.max(
      minDelayMs,
      nonNegativeInteger(
        firstFiniteNumber(stream.maxDelayMs, state.maxDelayMs),
        24 * 60 * 60 * 1000,
        24 * 60 * 60 * 1000
      )
    );

    candidates.push({
      index: i,
      streamId: cleanString(stream.streamId || state.streamId || stream.id || state.id) || `stream-${i + 1}`,
      trackId: cleanString(stream.trackId || state.trackId),
      syncGroup,
      currentDelayMs,
      targetDelayMs,
      manualOffsetMs,
      minDelayMs,
      maxDelayMs,
      baseTargetDelayMs: Math.max(0, targetDelayMs - manualOffsetMs)
    });
  }

  if (!candidates.length) {
    return {
      syncGroup: selectedSyncGroup,
      streamCount: 0,
      skipped,
      groupBaseDelayMs: 0,
      aligned: false,
      maxAbsoluteDriftMs: 0,
      streams: []
    };
  }

  const explicitGroupBaseDelayMs = firstFiniteNumber(options.groupBaseDelayMs, options.referenceBaseDelayMs);
  const groupBaseDelayMs = explicitGroupBaseDelayMs === null
    ? Math.max(...candidates.map((stream) => stream.baseTargetDelayMs))
    : nonNegativeInteger(explicitGroupBaseDelayMs, 0, 24 * 60 * 60 * 1000);
  let maxAbsoluteDriftMs = 0;
  const alignedStreams = candidates.map((stream) => {
    const requestedTargetDelayMs = groupBaseDelayMs + stream.manualOffsetMs;
    const effectiveTargetDelayMs = Math.round(clampNumber(
      requestedTargetDelayMs,
      stream.targetDelayMs,
      stream.minDelayMs,
      stream.maxDelayMs
    ));
    const adjustment = computePlaybackAdjustment(stream.currentDelayMs, effectiveTargetDelayMs, {
      toleranceMs,
      skipThresholdMs,
      maxRateOffset
    });
    const absoluteDriftMs = Math.abs(adjustment.deltaMs);
    maxAbsoluteDriftMs = Math.max(maxAbsoluteDriftMs, absoluteDriftMs);

    return {
      index: stream.index,
      streamId: stream.streamId,
      trackId: stream.trackId,
      syncGroup: stream.syncGroup,
      currentDelayMs: stream.currentDelayMs,
      controllerTargetDelayMs: stream.targetDelayMs,
      baseTargetDelayMs: stream.baseTargetDelayMs,
      manualOffsetMs: stream.manualOffsetMs,
      effectiveTargetDelayMs,
      clamped: effectiveTargetDelayMs !== requestedTargetDelayMs,
      driftMs: adjustment.deltaMs,
      absoluteDriftMs,
      action: adjustment.action,
      playbackRate: adjustment.playbackRate
    };
  });

  return {
    syncGroup: selectedSyncGroup,
    streamCount: alignedStreams.length,
    skipped,
    groupBaseDelayMs,
    aligned: alignedStreams.every((stream) => stream.absoluteDriftMs <= toleranceMs),
    maxAbsoluteDriftMs,
    streams: alignedStreams
  };
}

function normalizeSourceRequestHealthPolicy(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "report-only" || raw === "report" || raw === "dry-run" || raw === "observe") {
    return SOURCE_REQUEST_HEALTH_POLICY_REPORT_ONLY;
  }
  if (raw === "enforce" || raw === "strict") {
    return SOURCE_REQUEST_HEALTH_POLICY_ENFORCE;
  }
  return SOURCE_REQUEST_HEALTH_POLICY_OFF;
}

function normalizeMeshFanoutPlanner(value) {
  if (value === true) {
    return MESH_FANOUT_PLANNER_REPORT_ONLY;
  }
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "report-only" || raw === "report" || raw === "dry-run" || raw === "observe") {
    return MESH_FANOUT_PLANNER_REPORT_ONLY;
  }
  if (raw === "enforce" || raw === "apply" || raw === "strict") {
    return MESH_FANOUT_PLANNER_ENFORCE;
  }
  return MESH_FANOUT_PLANNER_OFF;
}

function normalizeSourceDecisionFallbackMode(value) {
  if (value === true) {
    return SOURCE_DECISION_FALLBACK_ENFORCE;
  }
  if (value === false) {
    return SOURCE_DECISION_FALLBACK_OFF;
  }
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) {
    return SOURCE_DECISION_FALLBACK_REPORT_ONLY;
  }
  if (raw === "off" || raw === "none" || raw === "false" || raw === "0") {
    return SOURCE_DECISION_FALLBACK_OFF;
  }
  if (raw === "report-only" || raw === "report" || raw === "dry-run" || raw === "observe") {
    return SOURCE_DECISION_FALLBACK_REPORT_ONLY;
  }
  if (raw === "enforce" || raw === "apply" || raw === "strict" || raw === "fallback") {
    return SOURCE_DECISION_FALLBACK_ENFORCE;
  }
  return SOURCE_DECISION_FALLBACK_REPORT_ONLY;
}

function normalizeRelayMediaMode(value, fallback = RELAY_MEDIA_MODE_ALL) {
  if (value === false) {
    return RELAY_MEDIA_MODE_OFF;
  }
  if (value === true) {
    return RELAY_MEDIA_MODE_ALL;
  }
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "off" || raw === "none" || raw === "false" || raw === "0") {
    return RELAY_MEDIA_MODE_OFF;
  }
  if (raw === "fallback" || raw === "selective" || raw === "on-demand") {
    return RELAY_MEDIA_MODE_FALLBACK;
  }
  if (raw === "all" || raw === "relay" || raw === "true" || raw === "1") {
    return RELAY_MEDIA_MODE_ALL;
  }
  return fallback;
}

function normalizePlaybackSyncMode(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "report-only" || raw === "report" || raw === "dry-run" || raw === "observe") {
    return "report-only";
  }
  if (raw === "apply" || raw === "apply-rate" || raw === "rate-control" || raw === "enforce") {
    return "apply";
  }
  return "off";
}

function sourceRequestHealthPolicyEnabled(value) {
  return value === SOURCE_REQUEST_HEALTH_POLICY_REPORT_ONLY
    || value === SOURCE_REQUEST_HEALTH_POLICY_ENFORCE;
}

function toArrayBuffer(data) {
  if (data instanceof ArrayBuffer) {
    return data;
  }
  if (ArrayBuffer.isView(data)) {
    return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength);
  }
  return null;
}

async function readUint8(data) {
  const direct = toArrayBuffer(data);
  if (direct) {
    return new Uint8Array(direct);
  }
  if (data && typeof data.arrayBuffer === "function") {
    try {
      return new Uint8Array(await data.arrayBuffer());
    } catch {
      return null;
    }
  }
  return null;
}

const MESH_FRAGMENT_MAGIC_A = 0x43;
const MESH_FRAGMENT_MAGIC_B = 0x46;
const MESH_FRAGMENT_VERSION = 1;
const MESH_FRAGMENT_FLAG_FIRST = 1;
const MESH_FRAGMENT_FLAG_LAST = 2;
const MESH_FRAGMENT_HEADER_BYTES = 17;
const MESH_CONTROL_MAGIC_A = 0x43;
const MESH_CONTROL_MAGIC_B = 0x41;
const MESH_CONTROL_VERSION = 1;
const MESH_CONTROL_DELIVERY_ACK = 1;
const MESH_CONTROL_REPAIR_REQUEST = 2;
const MESH_CONTROL_STANDBY_BEACON = 3;
const MESH_CONTROL_REPAIR_RESULT = 4;
const MESH_CONTROL_LIVE_ASSIST_LEASE = 5;
const MESH_CONTROL_LIVE_ASSIST_ACK = 6;
const MESH_DELIVERY_ACK_BYTES = 17;
const MESH_REPAIR_REQUEST_BYTES = 21;
const MESH_REPAIR_EXACT_REQUEST_BYTES = 22;
const MESH_REPAIR_REQUEST_FLAG_RELIABLE_EXACT = 1;
const MESH_STANDBY_BEACON_BYTES = 17;
const MESH_REPAIR_RESULT_BYTES = 22;
const MESH_LIVE_ASSIST_CONTROL_BYTES = 28;
const MESH_LIVE_ASSIST_ACK_BYTES = 29;
const MESH_REPAIR_RESULT_UNAVAILABLE = 0;
const MESH_REPAIR_RESULT_COMPLETE = 1;
const MESH_LIVE_ASSIST_ROLE_PRIMARY = 0;
const MESH_LIVE_ASSIST_ROLE_ASSIST = 1;
const MESH_LIVE_ASSIST_ACTION_CANCEL = 0;
const MESH_LIVE_ASSIST_ACTION_PREPARE = 1;
const MESH_LIVE_ASSIST_ACTION_COMMIT = 2;
const MESH_LIVE_ASSIST_ACK_REJECTED = 0;
const MESH_LIVE_ASSIST_ACK_ACCEPTED = 1;
const MESH_LIVE_ASSIST_ACK_CANCELLED = 2;
const MESH_LIVE_ASSIST_ACK_STALE_TOPOLOGY = 3;

function normalizeMeshLiveAssistModulus(value) {
  const modulus = toSafeInteger(value);
  return modulus === 1 || modulus === 3 ? modulus : 2;
}

function meshLiveAssistAssignmentModulus(value) {
  return normalizeMeshLiveAssistModulus(value) === 1 ? 1 : 2;
}

function meshLiveAssistUsesBoundedRepairChannel(value) {
  const modulus = normalizeMeshLiveAssistModulus(value);
  return modulus === 1 || modulus === 3;
}

function encodeMeshDeliveryAck(framesReceived, bytesReceived) {
  const out = new Uint8Array(MESH_DELIVERY_ACK_BYTES);
  const view = new DataView(out.buffer);
  out[0] = FRAME_MESH_CONTROL;
  out[1] = MESH_CONTROL_MAGIC_A;
  out[2] = MESH_CONTROL_MAGIC_B;
  out[3] = MESH_CONTROL_VERSION;
  out[4] = MESH_CONTROL_DELIVERY_ACK;
  view.setUint32(5, toSafeInteger(framesReceived), true);
  view.setFloat64(9, toSafeInteger(bytesReceived), true);
  return out;
}

function decodeMeshDeliveryAck(input) {
  const bytes = toUint8(input);
  if (
    bytes.byteLength !== MESH_DELIVERY_ACK_BYTES
    || bytes[0] !== FRAME_MESH_CONTROL
    || bytes[1] !== MESH_CONTROL_MAGIC_A
    || bytes[2] !== MESH_CONTROL_MAGIC_B
    || bytes[3] !== MESH_CONTROL_VERSION
    || bytes[4] !== MESH_CONTROL_DELIVERY_ACK
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const framesReceived = view.getUint32(5, true);
  const rawBytesReceived = view.getFloat64(9, true);
  if (!Number.isFinite(rawBytesReceived) || rawBytesReceived < 0) {
    return null;
  }
  return {
    framesReceived,
    bytesReceived: toSafeInteger(rawBytesReceived)
  };
}

function encodeMeshRepairRequest(
  requestId,
  segmentId,
  startSequence,
  endSequence,
  options = {}
) {
  const reliableExact = options && options.reliableExact === true;
  const out = new Uint8Array(
    reliableExact ? MESH_REPAIR_EXACT_REQUEST_BYTES : MESH_REPAIR_REQUEST_BYTES
  );
  const view = new DataView(out.buffer);
  out[0] = FRAME_MESH_CONTROL;
  out[1] = MESH_CONTROL_MAGIC_A;
  out[2] = MESH_CONTROL_MAGIC_B;
  out[3] = MESH_CONTROL_VERSION;
  out[4] = MESH_CONTROL_REPAIR_REQUEST;
  view.setUint32(5, toUint32(requestId), true);
  view.setUint32(9, toUint32(segmentId), true);
  view.setUint32(13, toUint32(startSequence), true);
  view.setUint32(17, toUint32(endSequence), true);
  if (reliableExact) {
    out[21] = MESH_REPAIR_REQUEST_FLAG_RELIABLE_EXACT;
  }
  return out;
}

function decodeMeshRepairRequest(input) {
  const bytes = toUint8(input);
  if (
    (
      bytes.byteLength !== MESH_REPAIR_REQUEST_BYTES
      && bytes.byteLength !== MESH_REPAIR_EXACT_REQUEST_BYTES
    )
    || bytes[0] !== FRAME_MESH_CONTROL
    || bytes[1] !== MESH_CONTROL_MAGIC_A
    || bytes[2] !== MESH_CONTROL_MAGIC_B
    || bytes[3] !== MESH_CONTROL_VERSION
    || bytes[4] !== MESH_CONTROL_REPAIR_REQUEST
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const request = {
    requestId: view.getUint32(5, true),
    segmentId: view.getUint32(9, true),
    startSequence: view.getUint32(13, true),
    endSequence: view.getUint32(17, true)
  };
  if (bytes.byteLength === MESH_REPAIR_EXACT_REQUEST_BYTES) {
    if (bytes[21] !== MESH_REPAIR_REQUEST_FLAG_RELIABLE_EXACT) {
      return null;
    }
    request.reliableExact = true;
  }
  return request;
}

function encodeMeshRepairResult(requestId, segmentId, startSequence, endSequence, status) {
  const out = new Uint8Array(MESH_REPAIR_RESULT_BYTES);
  const view = new DataView(out.buffer);
  out[0] = FRAME_MESH_CONTROL;
  out[1] = MESH_CONTROL_MAGIC_A;
  out[2] = MESH_CONTROL_MAGIC_B;
  out[3] = MESH_CONTROL_VERSION;
  out[4] = MESH_CONTROL_REPAIR_RESULT;
  view.setUint32(5, toUint32(requestId), true);
  view.setUint32(9, toUint32(segmentId), true);
  view.setUint32(13, toUint32(startSequence), true);
  view.setUint32(17, toUint32(endSequence), true);
  out[21] = status === MESH_REPAIR_RESULT_COMPLETE
    ? MESH_REPAIR_RESULT_COMPLETE
    : MESH_REPAIR_RESULT_UNAVAILABLE;
  return out;
}

function decodeMeshRepairResult(input) {
  const bytes = toUint8(input);
  if (
    bytes.byteLength !== MESH_REPAIR_RESULT_BYTES
    || bytes[0] !== FRAME_MESH_CONTROL
    || bytes[1] !== MESH_CONTROL_MAGIC_A
    || bytes[2] !== MESH_CONTROL_MAGIC_B
    || bytes[3] !== MESH_CONTROL_VERSION
    || bytes[4] !== MESH_CONTROL_REPAIR_RESULT
    || (
      bytes[21] !== MESH_REPAIR_RESULT_UNAVAILABLE
      && bytes[21] !== MESH_REPAIR_RESULT_COMPLETE
    )
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    requestId: view.getUint32(5, true),
    segmentId: view.getUint32(9, true),
    startSequence: view.getUint32(13, true),
    endSequence: view.getUint32(17, true),
    status: bytes[21]
  };
}

function encodeMeshStandbyBeacon(segmentId, sequence) {
  const out = new Uint8Array(MESH_STANDBY_BEACON_BYTES);
  const view = new DataView(out.buffer);
  out[0] = FRAME_MESH_CONTROL;
  out[1] = MESH_CONTROL_MAGIC_A;
  out[2] = MESH_CONTROL_MAGIC_B;
  out[3] = MESH_CONTROL_VERSION;
  out[4] = MESH_CONTROL_STANDBY_BEACON;
  view.setFloat64(5, toSafeInteger(segmentId), true);
  view.setUint32(13, toUint32(sequence), true);
  return out;
}

function decodeMeshStandbyBeacon(input) {
  const bytes = toUint8(input);
  if (
    bytes.byteLength !== MESH_STANDBY_BEACON_BYTES
    || bytes[0] !== FRAME_MESH_CONTROL
    || bytes[1] !== MESH_CONTROL_MAGIC_A
    || bytes[2] !== MESH_CONTROL_MAGIC_B
    || bytes[3] !== MESH_CONTROL_VERSION
    || bytes[4] !== MESH_CONTROL_STANDBY_BEACON
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const segmentId = view.getFloat64(5, true);
  if (!Number.isSafeInteger(segmentId) || segmentId < 0) {
    return null;
  }
  return {
    segmentId,
    sequence: view.getUint32(13, true)
  };
}

function encodeMeshLiveAssistLease(
  planId,
  topologyEpoch,
  segmentId,
  startSequence,
  endSequence,
  role,
  action = MESH_LIVE_ASSIST_ACTION_PREPARE,
  modulus = 2
) {
  const out = new Uint8Array(MESH_LIVE_ASSIST_CONTROL_BYTES);
  const view = new DataView(out.buffer);
  out[0] = FRAME_MESH_CONTROL;
  out[1] = MESH_CONTROL_MAGIC_A;
  out[2] = MESH_CONTROL_MAGIC_B;
  out[3] = MESH_CONTROL_VERSION;
  out[4] = MESH_CONTROL_LIVE_ASSIST_LEASE;
  view.setUint32(5, toUint32(planId), true);
  view.setUint32(9, toUint32(topologyEpoch), true);
  view.setUint32(13, toUint32(segmentId), true);
  view.setUint32(17, toUint32(startSequence), true);
  view.setUint32(21, toUint32(endSequence), true);
  out[25] = role === MESH_LIVE_ASSIST_ROLE_ASSIST
    ? MESH_LIVE_ASSIST_ROLE_ASSIST
    : MESH_LIVE_ASSIST_ROLE_PRIMARY;
  out[26] = normalizeMeshLiveAssistModulus(modulus);
  out[27] = action === MESH_LIVE_ASSIST_ACTION_CANCEL
    ? MESH_LIVE_ASSIST_ACTION_CANCEL
    : (
        action === MESH_LIVE_ASSIST_ACTION_COMMIT
          ? MESH_LIVE_ASSIST_ACTION_COMMIT
          : MESH_LIVE_ASSIST_ACTION_PREPARE
      );
  return out;
}

function decodeMeshLiveAssistLease(input) {
  const bytes = toUint8(input);
  if (
    bytes.byteLength !== MESH_LIVE_ASSIST_CONTROL_BYTES
    || bytes[0] !== FRAME_MESH_CONTROL
    || bytes[1] !== MESH_CONTROL_MAGIC_A
    || bytes[2] !== MESH_CONTROL_MAGIC_B
    || bytes[3] !== MESH_CONTROL_VERSION
    || bytes[4] !== MESH_CONTROL_LIVE_ASSIST_LEASE
    || (bytes[25] !== MESH_LIVE_ASSIST_ROLE_PRIMARY && bytes[25] !== MESH_LIVE_ASSIST_ROLE_ASSIST)
    || (bytes[26] !== 1 && bytes[26] !== 2 && bytes[26] !== 3)
    || (
      bytes[27] !== MESH_LIVE_ASSIST_ACTION_CANCEL
      && bytes[27] !== MESH_LIVE_ASSIST_ACTION_PREPARE
      && bytes[27] !== MESH_LIVE_ASSIST_ACTION_COMMIT
    )
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    planId: view.getUint32(5, true),
    topologyEpoch: view.getUint32(9, true),
    segmentId: view.getUint32(13, true),
    startSequence: view.getUint32(17, true),
    endSequence: view.getUint32(21, true),
    role: bytes[25],
    modulus: bytes[26],
    action: bytes[27]
  };
}

function encodeMeshLiveAssistAck(lease, status) {
  const input = lease && typeof lease === "object" ? lease : {};
  const leaseFrame = encodeMeshLiveAssistLease(
    input.planId,
    input.topologyEpoch,
    input.segmentId,
    input.startSequence,
    input.endSequence,
    input.role,
    input.action,
    input.modulus
  );
  const out = new Uint8Array(MESH_LIVE_ASSIST_ACK_BYTES);
  out.set(leaseFrame);
  out[4] = MESH_CONTROL_LIVE_ASSIST_ACK;
  out[28] = status === MESH_LIVE_ASSIST_ACK_ACCEPTED
    ? MESH_LIVE_ASSIST_ACK_ACCEPTED
    : (
        status === MESH_LIVE_ASSIST_ACK_CANCELLED
          ? MESH_LIVE_ASSIST_ACK_CANCELLED
          : (
              status === MESH_LIVE_ASSIST_ACK_STALE_TOPOLOGY
                ? MESH_LIVE_ASSIST_ACK_STALE_TOPOLOGY
                : MESH_LIVE_ASSIST_ACK_REJECTED
            )
      );
  return out;
}

function decodeMeshLiveAssistAck(input) {
  const bytes = toUint8(input);
  if (
    bytes.byteLength !== MESH_LIVE_ASSIST_ACK_BYTES
    || bytes[0] !== FRAME_MESH_CONTROL
    || bytes[1] !== MESH_CONTROL_MAGIC_A
    || bytes[2] !== MESH_CONTROL_MAGIC_B
    || bytes[3] !== MESH_CONTROL_VERSION
    || bytes[4] !== MESH_CONTROL_LIVE_ASSIST_ACK
    || (bytes[25] !== MESH_LIVE_ASSIST_ROLE_PRIMARY && bytes[25] !== MESH_LIVE_ASSIST_ROLE_ASSIST)
    || (bytes[26] !== 1 && bytes[26] !== 2 && bytes[26] !== 3)
    || (
      bytes[27] !== MESH_LIVE_ASSIST_ACTION_CANCEL
      && bytes[27] !== MESH_LIVE_ASSIST_ACTION_PREPARE
      && bytes[27] !== MESH_LIVE_ASSIST_ACTION_COMMIT
    )
    || (
      bytes[28] !== MESH_LIVE_ASSIST_ACK_REJECTED
      && bytes[28] !== MESH_LIVE_ASSIST_ACK_ACCEPTED
      && bytes[28] !== MESH_LIVE_ASSIST_ACK_CANCELLED
      && bytes[28] !== MESH_LIVE_ASSIST_ACK_STALE_TOPOLOGY
    )
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    planId: view.getUint32(5, true),
    topologyEpoch: view.getUint32(9, true),
    segmentId: view.getUint32(13, true),
    startSequence: view.getUint32(17, true),
    endSequence: view.getUint32(21, true),
    role: bytes[25],
    modulus: bytes[26],
    action: bytes[27],
    status: bytes[28]
  };
}

function recordMeshDeliveryAck(owner, peerId, entry, ack, now = Date.now()) {
  if (!owner || !owner.stats || !entry || entry.direction !== "outbound" || !ack) {
    return false;
  }
  const framesSent = toSafeInteger(entry.framesSent);
  const bytesSent = toSafeInteger(entry.bytesSent);
  const acknowledgedFrames = Math.min(framesSent, toSafeInteger(ack.framesReceived));
  const acknowledgedBytes = Math.min(bytesSent, toSafeInteger(ack.bytesReceived));
  const previousFrames = toSafeInteger(entry.acknowledgedFrames);
  const previousBytes = toSafeInteger(entry.acknowledgedBytes);
  if (acknowledgedFrames < previousFrames || acknowledgedBytes < previousBytes) {
    return false;
  }
  const previousAt = toSafeInteger(entry.lastDeliveryAckAt);
  if (previousAt > 0 && now > previousAt && acknowledgedBytes > previousBytes) {
    entry.acknowledgedBitrateBps = Math.round(
      ((acknowledgedBytes - previousBytes) * 8 * 1000) / (now - previousAt)
    );
  }
  entry.acknowledgedFrames = acknowledgedFrames;
  entry.acknowledgedBytes = acknowledgedBytes;
  const unacknowledgedBytes = Math.max(0, bytesSent - acknowledgedBytes);
  entry.routeHealthUnacknowledgedFloorBytes = Math.min(
    entry.routeHealthUnacknowledgedFloorBytes ?? unacknowledgedBytes,
    unacknowledgedBytes
  );
  entry.lastDeliveryAckAt = now;
  entry.deliveryAckSupported = true;
  entry.deliveryAcksReceived = toSafeInteger(entry.deliveryAcksReceived) + 1;
  owner.stats.meshDeliveryAcksReceived = toSafeInteger(owner.stats.meshDeliveryAcksReceived) + 1;
  owner.stats.meshDeliveryAckLastReceivedAt = now;
  if (owner.emitter) {
    owner.emitter.emit("mesh-delivery-ack", {
      peerId: String(peerId || ""),
      acknowledgedFrames,
      acknowledgedBytes,
      unacknowledgedBytes: Math.max(0, bytesSent - acknowledgedBytes),
      acknowledgedBitrateBps: finiteBitrateOrNull(entry.acknowledgedBitrateBps)
    });
  }
  return true;
}

async function handleMeshControlMessage(owner, peerId, entry, data) {
  const bytes = await readUint8(data);
  if (!bytes) {
    return false;
  }
  const ack = decodeMeshDeliveryAck(bytes);
  if (ack) {
    return recordMeshDeliveryAck(owner, peerId, entry, ack);
  }
  const repairRequest = decodeMeshRepairRequest(bytes);
  if (repairRequest && owner && typeof owner._handleMeshRepairRequest === "function") {
    return owner._handleMeshRepairRequest(peerId, entry, repairRequest);
  }
  const repairResult = decodeMeshRepairResult(bytes);
  if (repairResult && owner && typeof owner._handleMeshRepairResult === "function") {
    return owner._handleMeshRepairResult(peerId, entry, repairResult);
  }
  const liveAssistLease = decodeMeshLiveAssistLease(bytes);
  if (liveAssistLease && owner && typeof owner._handleMeshLiveAssistLease === "function") {
    return owner._handleMeshLiveAssistLease(peerId, entry, liveAssistLease);
  }
  return false;
}

function maybeSendMeshDeliveryAck(owner, peerId, entry, now = Date.now()) {
  if (
    !owner
    || !owner.stats
    || !entry
    || entry.closed
    || entry.direction !== "inbound"
    || !entry.remoteMeshDeliveryAck
    || !entry.channel
    || entry.channel.readyState !== "open"
  ) {
    return false;
  }
  const intervalMs = Math.max(100, toSafeInteger(owner.meshDeliveryAckIntervalMs) || 250);
  if (entry.lastDeliveryAckSentAt && now - entry.lastDeliveryAckSentAt < intervalMs) {
    // A burst can end before the next ACK is due. Flush its final counters
    // without waiting for more media or turning an idle peer into a heartbeat.
    if (!entry.deliveryAckTimer) {
      entry.deliveryAckTimer = setTimeout(() => {
        entry.deliveryAckTimer = null;
        if (!entry.closed && owner.peerConnections?.get(peerId) === entry) {
          maybeSendMeshDeliveryAck(owner, peerId, entry);
        }
      }, intervalMs - (now - entry.lastDeliveryAckSentAt));
    }
    return false;
  }
  if (entry.deliveryAckTimer) {
    clearTimeout(entry.deliveryAckTimer);
    entry.deliveryAckTimer = null;
  }
  try {
    entry.channel.send(encodeMeshDeliveryAck(entry.framesReceived, entry.bytesReceived));
    entry.lastDeliveryAckSentAt = now;
    entry.deliveryAcksSent = toSafeInteger(entry.deliveryAcksSent) + 1;
    owner.stats.meshDeliveryAcksSent = toSafeInteger(owner.stats.meshDeliveryAcksSent) + 1;
    owner.stats.meshDeliveryAckLastSentAt = now;
    return true;
  } catch {
    owner.stats.meshDeliveryAckSendFailures = toSafeInteger(owner.stats.meshDeliveryAckSendFailures) + 1;
    return false;
  }
}

function isMeshFragmentFrame(bytes) {
  return bytes instanceof Uint8Array
    && bytes.byteLength >= MESH_FRAGMENT_HEADER_BYTES
    && bytes[0] === FRAME_MESH_FRAGMENT
    && bytes[1] === MESH_FRAGMENT_MAGIC_A
    && bytes[2] === MESH_FRAGMENT_MAGIC_B
    && bytes[3] === MESH_FRAGMENT_VERSION;
}

function fragmentMeshFrame(frame, options = {}) {
  const bytes = toUint8(frame);
  const maxFragmentBytes = nonNegativeInteger(
    options.maxFragmentBytes,
    DEFAULT_MESH_FRAGMENT_MAX_BYTES,
    DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES
  );
  if (maxFragmentBytes <= MESH_FRAGMENT_HEADER_BYTES) {
    throw new Error("mesh fragment size is too small");
  }
  const maxFrameBytes = nonNegativeInteger(
    options.maxFrameBytes,
    DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES,
    64 * 1024 * 1024
  );
  if (bytes.byteLength > maxFrameBytes) {
    throw new Error("mesh frame exceeds maximum reassembly size");
  }
  if (bytes.byteLength <= maxFragmentBytes) {
    return [bytes];
  }

  const payloadCapacity = maxFragmentBytes - MESH_FRAGMENT_HEADER_BYTES;
  const fragmentCount = Math.ceil(bytes.byteLength / payloadCapacity);
  if (fragmentCount > 0xffff) {
    throw new Error("mesh frame requires too many fragments");
  }
  const messageId = toSafeInteger(options.messageId) >>> 0;
  const fragments = [];
  let offset = 0;
  for (let index = 0; index < fragmentCount; index += 1) {
    const remaining = bytes.byteLength - offset;
    const partLength = Math.min(payloadCapacity, remaining);
    const out = new Uint8Array(MESH_FRAGMENT_HEADER_BYTES + partLength);
    const view = new DataView(out.buffer, out.byteOffset, out.byteLength);
    out[0] = FRAME_MESH_FRAGMENT;
    out[1] = MESH_FRAGMENT_MAGIC_A;
    out[2] = MESH_FRAGMENT_MAGIC_B;
    out[3] = MESH_FRAGMENT_VERSION;
    out[4] = (index === 0 ? MESH_FRAGMENT_FLAG_FIRST : 0)
      | (index === fragmentCount - 1 ? MESH_FRAGMENT_FLAG_LAST : 0);
    view.setUint32(5, messageId, true);
    view.setUint16(9, index, true);
    view.setUint16(11, fragmentCount, true);
    view.setUint32(13, bytes.byteLength, true);
    out.set(bytes.slice(offset, offset + partLength), MESH_FRAGMENT_HEADER_BYTES);
    fragments.push(out);
    offset += partLength;
  }
  return fragments;
}

function decodeMeshFragmentFrame(input) {
  const bytes = toUint8(input);
  if (!isMeshFragmentFrame(bytes)) {
    return { ok: false, reason: "not-mesh-fragment" };
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const flags = bytes[4];
  const messageId = view.getUint32(5, true);
  const fragmentIndex = view.getUint16(9, true);
  const fragmentCount = view.getUint16(11, true);
  const originalBytes = view.getUint32(13, true);
  if (fragmentCount < 1) {
    return { ok: false, reason: "invalid-fragment-count" };
  }
  if (fragmentIndex >= fragmentCount) {
    return { ok: false, reason: "invalid-fragment-index" };
  }
  if ((flags & MESH_FRAGMENT_FLAG_FIRST) && fragmentIndex !== 0) {
    return { ok: false, reason: "invalid-first-flag" };
  }
  if ((flags & MESH_FRAGMENT_FLAG_LAST) && fragmentIndex !== fragmentCount - 1) {
    return { ok: false, reason: "invalid-last-flag" };
  }
  if (fragmentIndex === 0 && !(flags & MESH_FRAGMENT_FLAG_FIRST)) {
    return { ok: false, reason: "missing-first-flag" };
  }
  if (fragmentIndex === fragmentCount - 1 && !(flags & MESH_FRAGMENT_FLAG_LAST)) {
    return { ok: false, reason: "missing-last-flag" };
  }
  return {
    ok: true,
    reason: "",
    messageId,
    fragmentIndex,
    fragmentCount,
    originalBytes,
    payload: bytes.slice(MESH_FRAGMENT_HEADER_BYTES)
  };
}

class MeshFrameReassembler {
  constructor(options = {}) {
    this.maxFrameBytes = nonNegativeInteger(
      options.maxFrameBytes,
      DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES,
      64 * 1024 * 1024
    );
    this.maxBufferedMessages = nonNegativeInteger(options.maxBufferedMessages, 128, 100000);
    this.maxAgeMs = nonNegativeInteger(options.maxAgeMs, 30000, 24 * 60 * 60 * 1000);
    this.messages = new Map();
  }

  prune(nowMs = Date.now()) {
    for (const [key, entry] of this.messages.entries()) {
      if (nowMs - entry.createdAtMs > this.maxAgeMs) {
        this.messages.delete(key);
      }
    }
  }

  pushFragment(input, options = {}) {
    const nowMs = nonNegativeInteger(options.nowMs, Date.now());
    this.prune(nowMs);
    const decoded = decodeMeshFragmentFrame(input);
    if (!decoded.ok) {
      return decoded;
    }
    if (decoded.originalBytes > this.maxFrameBytes) {
      return { ok: false, reason: "mesh-frame-exceeds-max-bytes" };
    }

    const key = String(decoded.messageId);
    let entry = this.messages.get(key);
    if (!entry) {
      if (this.messages.size >= this.maxBufferedMessages) {
        const oldestKey = this.messages.keys().next().value;
        if (oldestKey !== undefined) {
          this.messages.delete(oldestKey);
        }
      }
      entry = {
        createdAtMs: nowMs,
        fragmentCount: decoded.fragmentCount,
        originalBytes: decoded.originalBytes,
        fragments: new Array(decoded.fragmentCount),
        received: 0,
        totalBytes: 0
      };
      this.messages.set(key, entry);
    }

    if (entry.fragmentCount !== decoded.fragmentCount || entry.originalBytes !== decoded.originalBytes) {
      this.messages.delete(key);
      return { ok: false, reason: "mesh-fragment-metadata-changed" };
    }
    if (entry.fragments[decoded.fragmentIndex]) {
      return { ok: false, reason: "duplicate-mesh-fragment" };
    }

    entry.fragments[decoded.fragmentIndex] = decoded.payload;
    entry.received += 1;
    entry.totalBytes += decoded.payload.byteLength;
    if (entry.totalBytes > this.maxFrameBytes || entry.totalBytes > entry.originalBytes) {
      this.messages.delete(key);
      return { ok: false, reason: "reassembled-mesh-frame-exceeds-max-bytes" };
    }
    if (entry.received < entry.fragmentCount) {
      return {
        ok: true,
        complete: false,
        reason: "",
        messageId: decoded.messageId,
        received: entry.received,
        fragmentCount: entry.fragmentCount
      };
    }

    if (entry.totalBytes !== entry.originalBytes) {
      this.messages.delete(key);
      return { ok: false, reason: "reassembled-mesh-frame-size-mismatch" };
    }
    const payload = new Uint8Array(entry.totalBytes);
    let offset = 0;
    for (const fragment of entry.fragments) {
      payload.set(fragment, offset);
      offset += fragment.byteLength;
    }
    this.messages.delete(key);
    return {
      ok: true,
      complete: true,
      reason: "",
      messageId: decoded.messageId,
      fragmentCount: entry.fragmentCount,
      payload
    };
  }
}

function normalizeMeshFragmentationMode(options = {}) {
  const raw = cleanString(
    options.meshFragmentationMode
    || options.meshDataChannelFragmentationMode
    || options.meshFragmentation
    || options.meshDataChannelFragmentation
  ).toLowerCase();
  if (!raw) {
    return MESH_FRAGMENTATION_MODE_AUTO;
  }
  if (raw === "auto" || raw === "capability" || raw === "capability-gated") {
    return MESH_FRAGMENTATION_MODE_AUTO;
  }
  if (raw === "1" || raw === "true" || raw === "yes" || raw === "on" || raw === "enabled") {
    return MESH_FRAGMENTATION_MODE_ON;
  }
  return MESH_FRAGMENTATION_MODE_OFF;
}

function meshCapabilityPayload(owner = null) {
  return {
    ...(meshParallelAllowed(owner) ? { meshParallel: { version: 1, connections: owner.meshParallelConnections } } : {}),
    meshResume: owner && owner.signingEnabled && !owner.waitingForInitSegment
      && Number.isSafeInteger(owner.expectedSequence) ? {
        sid: owner.signingStreamId, sg: owner.signingSegmentId, seq: owner.expectedSequence
      } : undefined,
    version: 1,
    meshFragmentReassembly: true,
    meshFragmentFrameType: FRAME_MESH_FRAGMENT,
    meshDeliveryAck: true,
    meshRepair: true,
    meshExactRepairLane: true,
    meshStandbyBeacon: true,
    meshControlFrameType: FRAME_MESH_CONTROL,
    meshDisposableLiveLane: Boolean(owner && owner.meshDisposableLiveLaneEnabled),
    meshDisposableLiveFrameType: FRAME_MESH_DISPOSABLE_LIVE,
    meshLiveAssist: Boolean(
      owner
      && owner.meshLiveAssistEnabled
      && owner.meshDisposableLiveLaneEnabled
    )
  };
}

function normalizeMeshCapabilities(value) {
  const input = value && typeof value === "object" ? value : {};
  return {
    ...(input.meshParallel?.version === 1 && Number.isInteger(input.meshParallel.connections)
      && input.meshParallel.connections >= 2 && input.meshParallel.connections <= 32
      ? { meshParallel: { version: 1, connections: input.meshParallel.connections } } : {}),
    meshResume: normalizeMeshResume(input.meshResume),
    version: toSafeInteger(input.version),
    meshFragmentReassembly: input.meshFragmentReassembly === true
      || input.meshFragments === true
      || input.fragmentedMeshFrames === true,
    meshFragmentFrameType: toSafeInteger(input.meshFragmentFrameType),
    meshDeliveryAck: input.meshDeliveryAck === true,
    meshRepair: input.meshRepair === true,
    meshExactRepairLane: input.meshExactRepairLane === true,
    meshStandbyBeacon: input.meshStandbyBeacon === true,
    meshControlFrameType: toSafeInteger(input.meshControlFrameType),
    meshDisposableLiveLane: input.meshDisposableLiveLane === true,
    meshDisposableLiveFrameType: toSafeInteger(input.meshDisposableLiveFrameType),
    meshLiveAssist: input.meshLiveAssist === true
  };
}

function normalizeMeshResume(value) {
  return value && typeof value.sid === 'string' && value.sid.length > 0 && value.sid.length <= 256
    && Number.isSafeInteger(value.sg) && value.sg >= 0
    && Number.isSafeInteger(value.seq) && value.seq >= 0 && value.seq <= 0xffff_ffff
    ? { sid: value.sid, sg: value.sg, seq: value.seq } : null;
}

function meshResumeForOwner(owner, entry) {
  // This receiver hint only avoids replaying media it already has. It grants
  // no route readiness or trust; the receiver still verifies every new pair.
  const resume = normalizeMeshResume(entry && entry.remoteCapabilities && entry.remoteCapabilities.meshResume);
  return resume && meshStartupReplayIsSigned(owner)
    && resume.sid === (owner.signingStreamId || owner.streamId)
    && resume.sg === owner.signingSegmentId ? resume : null;
}

function meshResumeReplayFrames(owner, entry, frames, includeRepairPrefix = false, repairCursor = null) {
  const resume = meshResumeForOwner(owner, entry);
  if (!resume) return frames;
  const selected = [];
  for (let index = 0; index < frames.length - 1; index++) {
    const signature = parseSignatureFrame(frames[index]);
    if (signature && signature.sid === resume.sid && signature.sg === resume.sg
      && signature.seq >= resume.seq && frames[index + 1][0] === FRAME_CHUNK) {
      selected.push(frames[index], frames[++index]);
    }
  }
  if (includeRepairPrefix && selected.length > 0) {
    // A reconnect can be behind the short startup cache while the exact repair
    // cache still has its next signed pair. Preserve that contiguous prefix
    // within the existing startup queue budget instead of manufacturing a gap.
    const first = parseSignatureFrame(selected[0]);
    const prefix = [];
    const limit = Math.max(owner.meshStartupReplayMaxBytes, owner.meshMaxBufferedAmount);
    let bytes = selected.reduce((sum, frame) => sum + frame.byteLength, 0);
    let oversized = false;
    for (let sequence = resume.seq; sequence < first.seq; sequence += 1) {
      const cached = getMeshRepairCacheEntry(owner, resume.sg, sequence);
      if (!cached) {
        if (repairCursor) repairCursor.unavailable = true;
        return selected;
      }
      bytes += cached.bytes;
      if (bytes > limit) {
        if (!repairCursor) return selected;
        oversized = true;
        prefix.length = 0;
      }
      if (!oversized) prefix.push(cached.signatureFrame, cached.chunkFrame);
    }
    if (repairCursor && first.seq > resume.seq) {
      // Keep a resuming backlog in the existing bounded repair cache. Even a
      // small initial prefix can outgrow a second queue as new live media
      // arrives faster than this reconnect can drain it.
      repairCursor.segmentId = resume.sg;
      repairCursor.sequence = resume.seq;
      return [];
    }
    return prefix.concat(selected);
  }
  return selected;
}

function meshResumeSkipsPair(owner, entry, frames) {
  const resume = meshResumeForOwner(owner, entry);
  const signature = resume && frames.length === 2 && parseSignatureFrame(frames[0]);
  return Boolean(signature && frames[1][0] === FRAME_CHUNK
    && signature.sid === resume.sid && signature.sg === resume.sg && signature.seq < resume.seq);
}

function recordMeshPeerCapabilities(entry, capabilities) {
  if (!entry) {
    return normalizeMeshCapabilities(capabilities);
  }
  const normalized = normalizeMeshCapabilities(capabilities);
  entry.remoteCapabilities = normalized;
  entry.remoteMeshFragmentReassembly = normalized.meshFragmentReassembly
    && normalized.meshFragmentFrameType === FRAME_MESH_FRAGMENT;
  entry.remoteMeshDeliveryAck = normalized.meshDeliveryAck
    && normalized.meshControlFrameType === FRAME_MESH_CONTROL;
  entry.remoteMeshRepair = normalized.meshRepair
    && normalized.meshControlFrameType === FRAME_MESH_CONTROL;
  entry.remoteMeshExactRepairLane = normalized.meshExactRepairLane
    && entry.remoteMeshRepair;
  entry.remoteMeshStandbyBeacon = normalized.meshStandbyBeacon
    && normalized.meshControlFrameType === FRAME_MESH_CONTROL;
  entry.remoteMeshDisposableLiveLane = normalized.meshDisposableLiveLane
    && normalized.meshDisposableLiveFrameType === FRAME_MESH_DISPOSABLE_LIVE;
  entry.remoteMeshLiveAssist = normalized.meshLiveAssist
    && entry.remoteMeshDisposableLiveLane
    && normalized.meshControlFrameType === FRAME_MESH_CONTROL;
  entry.remoteCapabilitiesAt = Date.now();
  return normalized;
}

function meshPeerSupportsFragmentReassembly(entry) {
  return Boolean(entry && entry.remoteMeshFragmentReassembly);
}

function meshPeerSupportsDisposableLiveLane(entry) {
  return Boolean(entry && entry.remoteMeshDisposableLiveLane);
}

function meshPeerSupportsLiveAssist(entry) {
  return Boolean(entry && entry.remoteMeshLiveAssist && entry.remoteMeshDisposableLiveLane);
}

function meshPeerSupportsExactRepairLane(entry) {
  return Boolean(entry && entry.remoteMeshExactRepairLane && entry.remoteMeshRepair);
}

function encodeMeshDisposableLiveEnvelope(signatureFrame, chunkFrame) {
  const signature = toUint8(signatureFrame);
  const chunk = toUint8(chunkFrame);
  if (
    signature.byteLength < 2
    || signature[0] !== FRAME_CHUNK_SIGNATURE
    || chunk.byteLength < 2
    || chunk[0] !== FRAME_CHUNK
  ) {
    throw new Error("Disposable live envelope requires one signature frame and one chunk frame");
  }
  const output = new Uint8Array(
    MESH_DISPOSABLE_LIVE_ENVELOPE_HEADER_BYTES + signature.byteLength + chunk.byteLength
  );
  const view = new DataView(output.buffer);
  output[0] = FRAME_MESH_DISPOSABLE_LIVE;
  view.setUint32(1, signature.byteLength, true);
  output.set(signature, MESH_DISPOSABLE_LIVE_ENVELOPE_HEADER_BYTES);
  output.set(chunk, MESH_DISPOSABLE_LIVE_ENVELOPE_HEADER_BYTES + signature.byteLength);
  return output;
}

function decodeMeshDisposableLiveEnvelope(frame) {
  const bytes = toUint8(frame);
  if (
    bytes.byteLength < MESH_DISPOSABLE_LIVE_ENVELOPE_HEADER_BYTES + 4
    || bytes[0] !== FRAME_MESH_DISPOSABLE_LIVE
  ) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const signatureLength = view.getUint32(1, true);
  const signatureStart = MESH_DISPOSABLE_LIVE_ENVELOPE_HEADER_BYTES;
  const chunkStart = signatureStart + signatureLength;
  if (
    signatureLength < 2
    || chunkStart + 2 > bytes.byteLength
    || bytes[signatureStart] !== FRAME_CHUNK_SIGNATURE
    || bytes[chunkStart] !== FRAME_CHUNK
  ) {
    return null;
  }
  return {
    signatureFrame: bytes.slice(signatureStart, chunkStart),
    chunkFrame: bytes.slice(chunkStart)
  };
}

function isMeshDisposableLivePair(frames) {
  return Array.isArray(frames)
    && frames.length === 2
    && toUint8(frames[0])[0] === FRAME_CHUNK_SIGNATURE
    && toUint8(frames[1])[0] === FRAME_CHUNK;
}

function meshDataChannelFrames(owner, entry, frame) {
  const bytes = toUint8(frame);
  if (!owner || !owner.meshFragmentationEnabled || bytes.byteLength <= owner.meshFragmentMaxBytes) {
    return [bytes];
  }
  if (owner.meshFragmentationRequiresCapability && !meshPeerSupportsFragmentReassembly(entry)) {
    if (owner.stats) {
      owner.stats.meshFragmentationCapabilitySkips += 1;
    }
    return [bytes];
  }
  owner.meshFragmentMessageId = (toSafeInteger(owner.meshFragmentMessageId) + 1) >>> 0;
  return fragmentMeshFrame(bytes, {
    messageId: owner.meshFragmentMessageId,
    maxFragmentBytes: owner.meshFragmentMaxBytes,
    maxFrameBytes: owner.meshFragmentMaxFrameBytes
  });
}

function meshDataChannelBatchBytes(owner, entry, frames) {
  let total = 0;
  for (const frame of frames) {
    const bytes = toUint8(frame);
    if (
      !owner
      || !owner.meshFragmentationEnabled
      || bytes.byteLength <= owner.meshFragmentMaxBytes
      || (
        owner.meshFragmentationRequiresCapability
        && !meshPeerSupportsFragmentReassembly(entry)
      )
    ) {
      total += bytes.byteLength;
      continue;
    }
    const payloadCapacity = owner.meshFragmentMaxBytes - MESH_FRAGMENT_HEADER_BYTES;
    const fragmentCount = Math.max(1, Math.ceil(bytes.byteLength / payloadCapacity));
    total += bytes.byteLength + (fragmentCount * MESH_FRAGMENT_HEADER_BYTES);
  }
  return total;
}

// Read element boundaries, never search compressed media for EBML magic bytes.
function readWebMElement(bytes, offset = 0) {
  const vint = (at, keepMarker) => {
    if (at >= bytes.length) return null;
    let length = 1, mask = 0x80;
    while (length <= 8 && !(bytes[at] & mask)) { length++; mask >>= 1; }
    if (length > (keepMarker ? 4 : 8)) throw new Error("Invalid WebM element header");
    if (at + length > bytes.length) return null;
    let value = keepMarker ? bytes[at] : bytes[at] & (mask - 1);
    let unknown = !keepMarker && value === mask - 1;
    for (let i = 1; i < length; i++) {
      value = value * 256 + bytes[at + i];
      unknown = unknown && bytes[at + i] === 255;
    }
    if (!unknown && !Number.isSafeInteger(value)) throw new Error("WebM element size exceeds safe range");
    return { length, value: unknown ? Infinity : value };
  };
  const id = vint(offset, true);
  if (!id) return null;
  const size = vint(offset + id.length, false);
  if (!size) return null;
  return { id: id.value, size: size.value, header: id.length + size.length,
    body: offset + id.length + size.length, end: offset + id.length + size.length + size.value };
}

function webMTrackNumbers(bytes) {
  const tracks = [];
  for (let at = 0; at < bytes.length;) {
    const entry = readWebMElement(bytes, at);
    if (!entry || entry.end > bytes.length) return null;
    if (entry.id === 0xae) {
      for (let pos = entry.body; pos < entry.end;) {
        const field = readWebMElement(bytes, pos);
        if (!field || field.end > entry.end) return null;
        if (field.id === 0xd7 && field.size > 0 && field.size <= 4) {
          let number = 0;
          for (let i = field.body; i < field.end; i++) number = number * 256 + bytes[i];
          if (number) tracks.push(number);
        }
        pos = field.end;
      }
    }
    at = entry.end;
  }
  return tracks.length ? tracks : null;
}

function webMInitializationTracks(bytes) {
  try {
    if (readWebMElement(bytes)?.id !== 0x1a45dfa3) return null;
    let tracks = null;
    for (let at = 0; at < bytes.length;) {
      const element = readWebMElement(bytes, at);
      if (!element || element.id === 0x1f43b675) return null;
      if (element.id === 0x18538067) { at = element.body; continue; }
      if (element.end > bytes.length) return null;
      if (element.id === 0x1654ae6b) tracks = webMTrackNumbers(bytes.subarray(element.body, element.end));
      at = element.end;
    }
    return tracks;
  } catch { return null; }
}

// A random access cluster starts with a keyframe for every declared track.
// null means the prefix is incomplete; false means it is not a startup point.
function webMRandomAccess(bytes, tracks) {
  try {
    const cluster = readWebMElement(bytes);
    if (!cluster) return null;
    if (cluster.id !== 0x1f43b675 || !tracks?.length) return false;
    const unseen = new Set(tracks);
    let timecode = false;
    for (let at = cluster.body; at < Math.min(bytes.length, cluster.end);) {
      const element = readWebMElement(bytes, at);
      if (!element || element.end > bytes.length) return null;
      if (element.id === 0xe7) timecode = true;
      if (element.id === 0x1f43b675) return false;
      let block = element;
      let groupKeyframe = false;
      if (element.id === 0xa0) {
        // BlockGroup keyframes have no ReferenceBlock. The keyframe bit is
        // defined only for SimpleBlock, not the nested Block's flags.
        block = null;
        let referenced = false;
        for (let pos = element.body; pos < element.end;) {
          const child = readWebMElement(bytes, pos);
          if (!child || child.end > element.end) return false;
          if (child.id === 0xa1) {
            if (block) return false;
            block = child;
          }
          if (child.id === 0xfb) referenced = true;
          if (child.id === 0xa4) return false; // CodecState changes need separate support.
          pos = child.end;
        }
        if (!block) return false;
        groupKeyframe = !referenced;
      }
      if (element.id === 0xa3 || element.id === 0xa0) {
        let length = 1, mask = 0x80;
        while (length <= 8 && !(bytes[block.body] & mask)) { length++; mask >>= 1; }
        if (length > 8 || block.size < length + 3 || !timecode) return false;
        let track = bytes[block.body] & (mask - 1);
        for (let i = 1; i < length; i++) track = track * 256 + bytes[block.body + i];
        if (unseen.has(track)) {
          if (!(element.id === 0xa0 ? groupKeyframe : (bytes[block.body + length + 2] & 0x80))) return false;
          unseen.delete(track);
          if (!unseen.size) return true;
        }
      }
      at = element.end;
    }
    return null;
  } catch { return false; }
}

const isFirefox = /Gecko\/\d+.*Firefox\//.test(globalThis.navigator?.userAgent || "");

// Firefox MSE skips dependent video at the start of a new WebM cluster.
// Chromium opens clusters between keyframes at recorder timeslice boundaries.
// Continue the previous open cluster with the same absolute block timestamps
// in the decoder copy only. Signed frames, repair and forwarding stay intact.
function firefoxWebMAppend(bytes, state) {
  const prior = state.base;
  state.base = null;
  try {
    const cluster = readWebMElement(bytes);
    if (cluster?.id === 0x1a45dfa3) {
      state.tracks = webMInitializationTracks(bytes);
      return bytes;
    }
    if (!state.tracks || cluster?.id !== 0x1f43b675 || cluster.size !== Infinity) return bytes;
    const time = readWebMElement(bytes, cluster.body);
    if (time?.id !== 0xe7 || !time.size || time.size > 6 || time.end >= bytes.length) return bytes;
    let base = 0;
    for (let i = time.body; i < time.end; i++) base = base * 256 + bytes[i];
    const randomAccess = webMRandomAccess(bytes, state.tracks);
    if (randomAccess === true) state.base = base;
    if (randomAccess !== false || prior === null || base < prior || base - prior > 32767) return bytes;

    const blocks = new Uint8Array(bytes.subarray(time.end));
    const view = new DataView(blocks.buffer);
    for (let at = 0; at < blocks.length;) {
      const block = readWebMElement(blocks, at);
      // Only Chromium's single-byte track numbers and complete SimpleBlocks.
      if (block?.id !== 0xa3 || block.end > blocks.length || block.size < 4
        || !(blocks[block.body] & 0x80)) return bytes;
      const pos = block.body + 1;
      const relative = view.getInt16(pos) + base - prior;
      if (relative > 32767) return bytes;
      view.setInt16(pos, relative);
      at = block.end;
    }
    state.base = prior;
    return blocks;
  } catch { return bytes; }
}

// MediaRecorder audio timestamps include capture-clock jitter. Opus packets carry
// their exact sample duration; keep small timestamp corrections on that clock.
// Sort corrected blocks in each append for MSE. Encoded payloads stay intact.
class WebMAudioClock {
  constructor(init) {
    this.scale = 1000000;
    this.audio = new Set();
    this.next = new Map();
    const fields = (bytes, start, end, visit) => {
      for (let at = start; at < end;) {
        const e = readWebMElement(bytes, at);
        if (!e || e.end > end) throw new Error("Incomplete WebM clock metadata");
        visit(e); at = e.end;
      }
    };
    const uint = e => {
      if (e.size < 1 || e.size > 6) throw new Error("Invalid WebM clock metadata");
      let n = 0; for (let i = e.body; i < e.end; i++) n = n * 256 + init[i];
      return n;
    };
    for (let at = 0; at < init.length;) {
      const e = readWebMElement(init, at);
      if (e.id === 0x18538067) { at = e.body; continue; }
      if (e.id === 0x1549a966) fields(init, e.body, e.end, f => {
        if (f.id === 0x2ad7b1) this.scale = uint(f);
      });
      if (e.id === 0x1654ae6b) fields(init, e.body, e.end, entry => {
        if (entry.id !== 0xae) return;
        let track = 0, codec = "";
        fields(init, entry.body, entry.end, f => {
          if (f.id === 0xd7) track = uint(f);
          if (f.id === 0x86) codec = textDecoder.decode(init.subarray(f.body, f.end));
        });
        if (track && codec === "A_OPUS") this.audio.add(track);
      });
      at = e.end;
    }
    if (!(this.scale > 0)) throw new Error("Invalid WebM timecode scale");
  }

  cluster(input) {
    const data = input.slice(), cluster = readWebMElement(data);
    // Firefox writes multiple timeslices into one long cluster. Carry its
    // timestamp across complete SimpleBlock runs until the next cluster.
    let base = this.continuationBase;
    this.continuationBase = null;
    const metadata = [], blocks = [];
    let at = 0;
    if (cluster?.id === 0x1f43b675) {
      base = null;
      at = cluster.body;
      metadata.push(data.subarray(0, at));
    } else if (cluster?.id !== 0xa3 || base == null) return data;
    for (; at < data.length;) {
      const e = readWebMElement(data, at);
      if (!e || e.end > data.length) throw new Error("Incomplete WebM audio cluster");
      if (e.id === 0xe7) {
        base = 0;
        if (!e.size || e.size > 6) throw new Error("Invalid WebM cluster timestamp");
        for (let i = e.body; i < e.end; i++) base = base * 256 + data[i];
      }
      if (e.id === 0xa3) {
        let n = 1, mask = 128;
        while (n <= 8 && !(data[e.body] & mask)) { n++; mask >>= 1; }
        if (base === null || n > 8 || e.size < n + 4) throw new Error("Invalid WebM audio block");
        let track = data[e.body] & (mask - 1);
        for (let i = 1; i < n; i++) track = track * 256 + data[e.body + i];
        const pos = e.body + n;
        let relative = (data[pos] << 8) | data[pos + 1];
        if (relative & 32768) relative -= 65536;
        if (this.audio.has(track)) {
          if (data[pos + 2] & 6) {
            this.next.clear(); return input;
          }
          const toc = data[pos + 3], config = toc >> 3, code = toc & 3;
          const samples = config >= 16 ? 120 << (config & 3)
            : config >= 12 ? 480 << (config & 1) : [480, 960, 1920, 2880][config & 3];
          if (code === 3 && e.end <= pos + 4) throw new Error("Incomplete Opus packet");
          const count = code === 0 ? 1 : code < 3 ? 2 : data[pos + 4] & 63;
          if (!count || samples * count > 5760) throw new Error("Invalid Opus packet duration");
          const original = base + relative;
          let stamp = this.next.get(track) ?? original;
          if (Math.abs(stamp - original) * this.scale > 100000000) stamp = original;
          relative = Math.round(stamp) - base;
          if (relative < -32768 || relative > 32767) throw new Error("WebM audio timestamp exceeds block range");
          data[pos] = (relative >> 8) & 255; data[pos + 1] = relative & 255;
          this.next.set(track, stamp + samples * count * 1000000000 / (48000 * this.scale));
        }
        blocks.push({ relative, bytes: data.subarray(at, e.end) });
      } else {
        // Keep other muxers' lacing, CRCs and BlockGroups byte-for-byte intact.
        // Do not carry a corrected clock across an unmodified cluster.
        if (e.id !== 0xe7 && e.id !== 0xec) {
          this.next.clear(); return input;
        }
        metadata.push(data.subarray(at, e.end));
      }
      at = e.end;
    }
    if (isFirefox) this.continuationBase = base;
    blocks.sort((a, b) => a.relative - b.relative);
    const result = new Uint8Array(data.length);
    let offset = 0;
    for (const part of [...metadata, ...blocks.map(b => b.bytes)]) {
      result.set(part, offset); offset += part.length;
    }
    return result;
  }
}

class WebMChunkFramer {
  constructor(maxBytes = 8 * 1024 * 1024, normalizeAudio = false) {
    this.normalizeAudio = normalizeAudio;
    this.audioClock = null;
    this.maxBytes = maxBytes;
    this.pending = new Uint8Array(0);
    this.parts = [];
    this.bytes = 0;
    this.initialized = false;
    this.clusterPrefix = false;
    this.tracks = null;
  }

  push(input, final = false) {
    if (this.pending.length + this.bytes + input.length > this.maxBytes) {
      throw new Error("WebM recorder fragment exceeds bounded framing buffer");
    }
    const data = new Uint8Array(this.pending.length + input.length);
    data.set(this.pending); data.set(input, this.pending.length);
    const output = [];
    const joined = () => {
      const result = new Uint8Array(this.bytes);
      let at = 0;
      for (const part of this.parts) { result.set(part, at); at += part.length; }
      return result;
    };
    const flush = () => {
      if (this.bytes) output.push(this.audioClock ? this.audioClock.cluster(joined()) : joined());
      this.parts = []; this.bytes = 0;
    };
    let at = 0;
    while (at < data.length) {
      const element = readWebMElement(data, at);
      if (!element) break;
      const container = element.id === 0x18538067 || element.id === 0x1f43b675;
      const end = container ? element.body : element.end;
      if (!container && !Number.isFinite(element.size)) throw new Error("Unsupported unknown-size WebM element");
      if (end > data.length) break;
      if (element.id === 0x1f43b675) {
        if (!this.initialized) {
          this.tracks = webMInitializationTracks(joined());
          if (!this.tracks) throw new Error("WebM initialization lacks complete tracks");
          if (this.normalizeAudio) this.audioClock = new WebMAudioClock(joined());
          this.initialized = true;
        }
        flush();
        this.clusterPrefix = true;
      }
      const part = data.slice(at, end);
      this.parts.push(part); this.bytes += part.length;
      at = end;
    }
    this.pending = data.slice(at);
    if (final && this.pending.length) throw new Error("Incomplete final WebM recorder fragment");
    if (this.initialized && this.bytes && (!this.normalizeAudio || isFirefox || final)) {
      if (final || !this.clusterPrefix || webMRandomAccess(joined(), this.tracks) !== null) {
        flush(); this.clusterPrefix = false;
      }
    }
    return output;
  }
}

class Mp4InitFramer {
  constructor(maxBytes = 8 * 1024 * 1024) {
    this.maxBytes = maxBytes;
    this.pending = new Uint8Array(0);
    this.initialized = false;
  }

  push(input) {
    if (!input.length) return [];
    if (this.initialized) return [input];
    if (this.pending.length + input.length > this.maxBytes) {
      throw new Error("MP4 initialization exceeds bounded framing buffer");
    }
    const bytes = new Uint8Array(this.pending.length + input.length);
    bytes.set(this.pending); bytes.set(input, this.pending.length);
    this.pending = bytes;
    for (let at = 0; at + 8 <= bytes.length;) {
      let size = mp4Uint32(bytes, at), header = 8;
      if (size === 1) {
        if (at + 16 > bytes.length) return [];
        size = mp4Uint32(bytes, at + 8) * 0x100000000 + mp4Uint32(bytes, at + 12);
        header = 16;
      }
      if (!Number.isSafeInteger(size) || size < header || size > this.maxBytes) {
        throw new Error("Invalid streaming MP4 initialization box");
      }
      const type = String.fromCharCode(...bytes.subarray(at + 4, at + 8));
      if ((at === 0 && type !== "ftyp") || type === "moof" || type === "mdat") {
        throw new Error("MP4 media arrived before complete initialization");
      }
      if (at + size > bytes.length) return [];
      at += size;
      if (type === "moov") {
        // Chrome may emit ftyp and moov as separate recorder events. Sign and
        // retain their complete prefix as one init; subsequent bytes are intact.
        this.initialized = true;
        this.pending = new Uint8Array(0);
        return at === bytes.length ? [bytes] : [bytes.slice(0, at), bytes.slice(at)];
      }
    }
    return [];
  }
}


function mp4Uint32(bytes, at, end = bytes.length) {
  if (at < 0 || at + 4 > end) throw new Error("Truncated MP4 field");
  return bytes[at] * 0x1000000 + bytes[at + 1] * 0x10000 + bytes[at + 2] * 0x100 + bytes[at + 3];
}

function mp4Boxes(bytes, start = 0, end = bytes.length) {
  const boxes = [];
  for (let at = start; at < end;) {
    let size = mp4Uint32(bytes, at, end), header = 8;
    if (at + header > end) throw new Error("Truncated MP4 box");
    if (size === 1) {
      size = mp4Uint32(bytes, at + 8, end) * 0x100000000 + mp4Uint32(bytes, at + 12, end);
      header = 16;
    }
    // An EOF-sized box is not a complete bounded streaming startup fragment.
    if (!Number.isSafeInteger(size) || size < header || at + size > end || boxes.length >= 1024) {
      throw new Error("Invalid or incomplete MP4 box");
    }
    boxes.push({ type: String.fromCharCode(...bytes.subarray(at + 4, at + 8)),
      start: at, body: at + header, end: at + size });
    at += size;
  }
  return boxes;
}

function mp4InitializationTracks(bytes) {
  try {
    const top = mp4Boxes(bytes);
    if (top[0]?.type !== "ftyp" || top.filter(b => b.type === "ftyp").length !== 1 || top.filter(b => b.type === "moov").length !== 1
      || top.some(b => !["ftyp", "moov", "free", "sidx", "pdin"].includes(b.type))) return null;
    const moov = top.find(b => b.type === "moov");
    const children = mp4Boxes(bytes, moov.body, moov.end);
    const mvex = children.find(b => b.type === "mvex");
    if (!mvex) return null;
    const defaults = new Map();
    for (const box of mp4Boxes(bytes, mvex.body, mvex.end)) {
      if (box.type === "trex") defaults.set(mp4Uint32(bytes, box.body + 4, box.end), {
        size: mp4Uint32(bytes, box.body + 16, box.end), flags: mp4Uint32(bytes, box.body + 20, box.end) });
    }
    const tracks = [];
    for (const trak of children.filter(b => b.type === "trak")) {
      const fields = mp4Boxes(bytes, trak.body, trak.end);
      const tkhd = fields.find(b => b.type === "tkhd"), mdia = fields.find(b => b.type === "mdia");
      if (!tkhd || !mdia || bytes[tkhd.body] > 1) return null;
      const id = mp4Uint32(bytes, tkhd.body + (bytes[tkhd.body] === 1 ? 20 : 12), tkhd.end);
      const hdlr = mp4Boxes(bytes, mdia.body, mdia.end).find(b => b.type === "hdlr");
      if (!hdlr || hdlr.body + 12 > hdlr.end || !id || !defaults.has(id) || tracks.some(t => t.id === id)) return null;
      const handler = String.fromCharCode(...bytes.subarray(hdlr.body + 8, hdlr.body + 12));
      if (!["vide", "soun"].includes(handler)) return null;
      tracks.push({ id, handler, ...defaults.get(id) });
    }
    return tracks.length ? tracks : null;
  } catch { return null; }
}

// An external muxer supplies a complete ftyp/moov and then moof/mdat pairs.
// Use the actual AVC profile/level from the initialization, including on reconnect.
function avcFragmentSource(init) {
  if (!(init instanceof Uint8Array) || init.byteLength > 1024 * 1024) throw new Error("Invalid MP4 initialization");
  const tracks = mp4InitializationTracks(init);
  const invalid = () => { throw new Error("Expected fragmented MP4 with H.264 video and optional AAC-LC audio"); };
  if (!tracks || tracks.filter(t => t.handler === "vide").length !== 1 || tracks.length > 2) invalid();
  const child = (box, type, skip = 0) => {
    const result = mp4Boxes(init, box.body + skip, box.end).find(b => b.type === type);
    if (!result) invalid();
    return result;
  };
  const moov = child({body: 0, end: init.length}, "moov");
  let codec;
  for (const trak of mp4Boxes(init, moov.body, moov.end).filter(b => b.type === "trak")) {
    const mdia = child(trak, "mdia");
    const stsd = child(child(child(mdia, "minf"), "stbl"), "stsd");
    if (mp4Uint32(init, stsd.body + 4, stsd.end) !== 1) invalid();
    if (mp4Uint32(init, child(mdia, "hdlr").body + 8) === 0x76696465) {
      const avc = child(child(stsd, "avc1", 8), "avcC", 78);
      if (avc.end - avc.body < 7 || init[avc.body] !== 1) invalid();
      codec = Array.from(init.subarray(avc.body + 1, avc.body + 4), b => b.toString(16).padStart(2, "0")).join("");
    } else {
      child(stsd, "mp4a", 8);
    }
  }
  return { init: new Uint8Array(init), tracks, mimeType: 'video/mp4;codecs="avc1.' + codec +
    (tracks.length === 2 ? ',mp4a.40.2' : '') + '"' };
}

function mp4RandomAccess(bytes, tracks) {
  try {
    const top = mp4Boxes(bytes);
    if (!tracks?.length || top.filter(b => b.type === "moof").length !== 1
      || top.some(b => !["styp", "moof", "mdat"].includes(b.type))) return false;
    const moof = top.find(b => b.type === "moof"), mdats = top.filter(b => b.type === "mdat");
    if (!moof || !mdats.length || mdats.some(b => b.start < moof.end)) return false;
    const trafs = mp4Boxes(bytes, moof.body, moof.end).filter(b => b.type === "traf");
    const seen = new Set();
    for (const traf of trafs) {
      const fields = mp4Boxes(bytes, traf.body, traf.end);
      const tfhd = fields.find(b => b.type === "tfhd"), tfdt = fields.find(b => b.type === "tfdt");
      if (!tfhd || !tfdt || bytes[tfhd.body] !== 0 || bytes[tfdt.body] > 1
        || tfdt.body + (bytes[tfdt.body] === 1 ? 12 : 8) > tfdt.end) return false;
      const flags = mp4Uint32(bytes, tfhd.body, tfhd.end) & 0xffffff;
      const id = mp4Uint32(bytes, tfhd.body + 4, tfhd.end), track = tracks.find(t => t.id === id);
      if (!track || seen.has(id) || (flags & 1) || (trafs.length > 1 && !(flags & 0x20000))) return false;
      let at = tfhd.body + 8, size = track.size, sampleFlags = track.flags;
      if (flags & 2) at += 4;
      if (flags & 8) at += 4;
      if (flags & 0x10) { size = mp4Uint32(bytes, at, tfhd.end); at += 4; }
      if (flags & 0x20) { sampleFlags = mp4Uint32(bytes, at, tfhd.end); at += 4; }
      if (at !== tfhd.end) return false;
      let dataAt = null, hasSample = false;
      for (const run of fields.filter(b => b.type === "trun")) {
        const runFlags = mp4Uint32(bytes, run.body, run.end) & 0xffffff;
        if (bytes[run.body] > 1 || (runFlags & ~0xf05)) return false;
        const count = mp4Uint32(bytes, run.body + 4, run.end);
        if (count > 100000 || ((runFlags & 4) && (runFlags & 0x400))) return false;
        at = run.body + 8;
        if (runFlags & 1) {
          const offset = mp4Uint32(bytes, at, run.end);
          dataAt = moof.start + (offset >= 0x80000000 ? offset - 0x100000000 : offset); at += 4;
        }
        if (dataAt === null) return false;
        let firstFlags = sampleFlags;
        if (runFlags & 4) { firstFlags = mp4Uint32(bytes, at, run.end); at += 4; }
        const begin = dataAt;
        for (let i = 0; i < count; i++) {
          if (runFlags & 0x100) at += 4;
          let sampleSize = size, currentFlags = i === 0 ? firstFlags : sampleFlags;
          if (runFlags & 0x200) { sampleSize = mp4Uint32(bytes, at, run.end); at += 4; }
          if (runFlags & 0x400) { currentFlags = mp4Uint32(bytes, at, run.end); at += 4; }
          if (runFlags & 0x800) at += 4;
          if (!hasSample) {
            const dependency = (currentFlags >>> 24) & 3;
            if ((currentFlags & 0x10000) || dependency === 1 || (track.handler === "vide" && dependency !== 2)) return false;
            hasSample = true;
          }
          if (!sampleSize) return false;
          dataAt += sampleSize;
        }
        if (at !== run.end || !mdats.some(b => begin >= b.body && dataAt <= b.end)) return false;
      }
      if (!hasSample) return false;
      seen.add(id);
    }
    return tracks.every(t => seen.has(t.id));
  } catch { return false; }
}

function mediaStartupInitialization(bytes) {
  const webm = webMInitializationTracks(bytes);
  if (webm) return { format: "webm", tracks: webm };
  const mp4 = mp4InitializationTracks(bytes);
  return mp4 ? { format: "mp4", tracks: mp4 } : null;
}

function mediaStartupRandomAccess(bytes, info) {
  return info?.format === "webm" ? webMRandomAccess(bytes, info.tracks)
    : info?.format === "mp4" ? mp4RandomAccess(bytes, info.tracks) : false;
}

function isLikelyInitSegment(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 4) {
    return false;
  }

  // WebM EBML header
  if (
    bytes[0] === 0x1a
    && bytes[1] === 0x45
    && bytes[2] === 0xdf
    && bytes[3] === 0xa3
  ) {
    return true;
  }

  // ISO BMFF init (ftyp box)
  if (
    bytes.byteLength >= 8
    && bytes[4] === 0x66
    && bytes[5] === 0x74
    && bytes[6] === 0x79
    && bytes[7] === 0x70
  ) {
    return true;
  }

  return false;
}

function isIsoBmffMimeType(mimeType) {
  const normalized = cleanString(mimeType).toLowerCase();
  return normalized.startsWith("video/mp4")
    || normalized.startsWith("audio/mp4")
    || normalized.startsWith("application/mp4");
}

function concatFrame(type, payloadBytes) {
  const payload = payloadBytes instanceof Uint8Array ? payloadBytes : new Uint8Array(payloadBytes || 0);
  const output = new Uint8Array(1 + payload.byteLength);
  output[0] = type;
  output.set(payload, 1);
  return output;
}

function parseFeedbackFrame(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 10 || bytes[0] !== FRAME_SERVER_FEEDBACK) {
    return null;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    viewerCount: view.getUint32(1, true),
    newViewers: view.getUint32(5, true),
    keyframeRequested: bytes[9] === 1
  };
}

function isCryptoSupported() {
  return Boolean(
    typeof crypto !== "undefined"
    && crypto
    && crypto.subtle
    && typeof crypto.subtle.digest === "function"
  );
}

function toBase64(bytes) {
  const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  let binary = "";
  const block = 8192;
  for (let i = 0; i < input.length; i += block) {
    const chunk = input.subarray(i, Math.min(i + block, input.length));
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

function fromBase64(value) {
  const text = String(value || "").trim();
  if (!text) {
    return new Uint8Array(0);
  }
  const binary = atob(text);
  const output = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    output[i] = binary.charCodeAt(i);
  }
  return output;
}

function toUint8(data) {
  if (data instanceof Uint8Array) {
    return data;
  }
  if (data instanceof ArrayBuffer) {
    return new Uint8Array(data);
  }
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  return new Uint8Array(0);
}

function toUint32(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    return 0;
  }
  return Math.floor(n) >>> 0;
}

function toUint64BigInt(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    return 0n;
  }
  return BigInt(Math.floor(n));
}

function toSafeInteger(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) {
    return 0;
  }
  return Math.floor(n);
}

function finiteNumberOrNull(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function normalizeSourcePathType(value, fallback = "unknown") {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (raw === "peer" || raw === "p2p" || raw === "rtc-datachannel") {
    return "peer-datachannel";
  }
  if (raw === "server" || raw === "websocket" || raw === "ws" || raw === "chunkcast") {
    return "chunkcast-ws";
  }
  if (raw === "relay" || raw === "relay-peer" || raw === "fastcast-peer") {
    return "relay-peer";
  }
  return raw;
}

function isPeerAssistedSourcePathType(value) {
  const pathType = normalizeSourcePathType(value, "");
  return pathType === "peer-datachannel" || pathType === "relay-peer";
}

function sourcePeerAssistedChunks(health) {
  return toSafeInteger(health && health.sourcePeerChunks)
    + toSafeInteger(health && health.sourceRelayPeerChunks);
}

function sourcePeerAssistedRatio(health) {
  const peerRatio = Number(health && health.sourcePeerRatio);
  const relayPeerRatio = Number(health && health.sourceRelayPeerRatio);
  const total = (Number.isFinite(peerRatio) ? peerRatio : 0)
    + (Number.isFinite(relayPeerRatio) ? relayPeerRatio : 0);
  return Math.max(0, Math.min(1, total));
}

function normalizeFrameSource(source = null, fallbackPathType = "chunkcast-ws") {
  if (typeof source === "string") {
    return {
      pathType: normalizeSourcePathType(source, fallbackPathType),
      sourcePeerId: null,
      fallbackReason: "",
      deliveryRole: ""
    };
  }
  const info = source && typeof source === "object" ? source : {};
  return {
    pathType: normalizeSourcePathType(info.pathType || info.transport || info.source, fallbackPathType),
    sourcePeerId: String(info.sourcePeerId || info.peerId || info.id || "").trim() || null,
    fallbackReason: String(info.fallbackReason || "").trim(),
    sourceConnectionId: String(info.sourceConnectionId || info.connectionId || "").trim(),
    deliveryRole: String(info.deliveryRole || "").trim()
  };
}

function frameSourceKey(source) {
  const info = source && typeof source === "object" ? source : {};
  const base = [
    String(info.pathType || ""),
    String(info.sourcePeerId || ""),
    String(info.fallbackReason || ""),
    String(info.sourceConnectionId || "")
  ].join("|");
  const deliveryRole = String(info.deliveryRole || "");
  return deliveryRole ? `${base}|${deliveryRole}` : base;
}

function recordChunkSourceStats(stats, source, byteLength) {
  const pathType = normalizeSourcePathType(source && source.pathType, "unknown");
  const bytes = toSafeInteger(byteLength);
  stats.sourceTotalChunks += 1;
  stats.sourceTotalBytes += bytes;
  stats.sourcePathCounts[pathType] = (stats.sourcePathCounts[pathType] || 0) + 1;
  stats.sourcePathBytes[pathType] = (stats.sourcePathBytes[pathType] || 0) + bytes;
  if (!source || source.deliveryRole !== "mesh-live-assist") {
    stats.lastSourcePathType = pathType;
    stats.lastSourcePeerId = source && source.sourcePeerId ? source.sourcePeerId : null;
  }

  if (pathType === "peer-datachannel") {
    stats.sourcePeerChunks += 1;
    stats.sourcePeerBytes += bytes;
  } else if (pathType === "relay-peer") {
    stats.sourceRelayPeerChunks += 1;
    stats.sourceRelayPeerBytes += bytes;
  } else if (pathType === "chunkcast-ws" || pathType.startsWith("chunkcast-ws-")) {
    stats.sourceServerChunks += 1;
    stats.sourceServerBytes += bytes;
  } else {
    stats.sourceUnknownChunks += 1;
    stats.sourceUnknownBytes += bytes;
  }

  stats.sourcePeerRatio = stats.sourceTotalBytes > 0 ? stats.sourcePeerBytes / stats.sourceTotalBytes : 0;
  stats.sourceServerRatio = stats.sourceTotalBytes > 0 ? stats.sourceServerBytes / stats.sourceTotalBytes : 0;
  stats.sourceRelayPeerRatio = stats.sourceTotalBytes > 0 ? stats.sourceRelayPeerBytes / stats.sourceTotalBytes : 0;
}

function sourceSwitchReason(previous, next) {
  if (!previous) {
    return "initial";
  }
  if (String(previous.pathType || "") !== String(next.pathType || "")) {
    return "path-change";
  }
  if (String(previous.sourcePeerId || "") !== String(next.sourcePeerId || "")) {
    return "peer-change";
  }
  if (String(previous.fallbackReason || "") !== String(next.fallbackReason || "")) {
    return "fallback-change";
  }
  return "";
}

export function normalizePeerTrustTier(value, fallback = PEER_TRUST_TIERS.CANDIDATE_PEER) {
  const raw = cleanString(value).toLowerCase();
  if (!raw) {
    return fallback;
  }
  if (raw === "publisher" || raw === "origin" || raw === "source") {
    return PEER_TRUST_TIERS.ORIGIN;
  }
  if (raw === "trusted" || raw === "trusted-seeder" || raw === "operator-seeder") {
    return PEER_TRUST_TIERS.TRUSTED_SEEDER;
  }
  if (raw === "promoted" || raw === "promoted-peer" || raw === "reliable-peer") {
    return PEER_TRUST_TIERS.PROMOTED_PEER;
  }
  if (raw === "candidate" || raw === "candidate-peer" || raw === "viewer") {
    return PEER_TRUST_TIERS.CANDIDATE_PEER;
  }
  if (raw === "quarantined" || raw === "quarantined-peer" || raw === "blocked" || raw === "bad-peer") {
    return PEER_TRUST_TIERS.QUARANTINED_PEER;
  }
  return fallback;
}

function routeTargetIndex(route = {}) {
  const value = Number(route.targetIndex ?? route.viewerIndex ?? route.index);
  return Number.isFinite(value) ? Math.floor(value) : Number.POSITIVE_INFINITY;
}

function numericArrayFrom(value) {
  const raw = Array.isArray(value) ? value : [value];
  const output = [];
  const seen = new Set();
  for (const entry of raw) {
    const parsed = Number(entry);
    if (!Number.isFinite(parsed)) {
      continue;
    }
    const index = Math.floor(parsed);
    if (index < 0 || seen.has(index)) {
      continue;
    }
    seen.add(index);
    output.push(index);
  }
  return output;
}

function routeCoverageTargetIndexes(route = {}) {
  const fields = [
    route.targetIndexes,
    route.coveredTargetIndexes,
    route.coverageTargetIndexes,
    route.coverage,
    route.targets
  ];
  for (const field of fields) {
    const explicit = numericArrayFrom(field);
    if (explicit.length > 0) {
      return explicit;
    }
  }
  const targetIndex = routeTargetIndex(route);
  return Number.isFinite(targetIndex) && targetIndex >= 0 ? [targetIndex] : [];
}

function routeIdentifier(route = {}, fallbackIndex) {
  return cleanString(route.id || route.routeId || route.peerId || route.targetPeerId || `route-${fallbackIndex}`);
}

function routeSourceIdentifier(route = {}, fallback = "") {
  return cleanString(
    route.sourceId ||
    route.sourcePeerId ||
    route.fromPeerId ||
    route.fromId ||
    route.from ||
    route.senderId ||
    route.senderPeerId ||
    fallback
  );
}

function routeTargetIdentifier(route = {}, fallbackIndex) {
  return cleanString(
    route.targetId ||
    route.targetPeerId ||
    route.toPeerId ||
    route.toId ||
    route.to ||
    route.peerId ||
    route.viewerId ||
    routeIdentifier(route, fallbackIndex)
  );
}

function routeTargetStats(route = {}, targetStats) {
  if (route.targetStats && typeof route.targetStats === "object") {
    return route.targetStats;
  }
  const targetIndex = routeTargetIndex(route);
  if (!targetStats || !Number.isFinite(targetIndex)) {
    return null;
  }
  if (Array.isArray(targetStats)) {
    const stats = targetStats[targetIndex];
    return stats && typeof stats === "object" ? stats : null;
  }
  if (typeof targetStats === "object") {
    const byIndex = targetStats[targetIndex] || targetStats[String(targetIndex)];
    if (byIndex && typeof byIndex === "object") {
      return byIndex;
    }
    const routeId = routeIdentifier(route, targetIndex);
    const byId = routeId ? targetStats[routeId] : null;
    return byId && typeof byId === "object" ? byId : null;
  }
  return null;
}

function routeChannel(route = {}) {
  return route.channel || route.dataChannel || route.transport || null;
}

function routeIsAvailable(route = {}) {
  const channel = routeChannel(route);
  if (route.available === false || route.connected === false || route.closed === true) {
    return false;
  }
  if (channel && channel.readyState && channel.readyState !== "open") {
    return false;
  }
  return true;
}

function numberFromFirst(values, fallback = 0) {
  for (const value of values) {
    if (value === null || value === undefined || value === "") {
      continue;
    }
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

function booleanFromFirst(values, fallback = false) {
  for (const value of values) {
    if (value === null || value === undefined || value === "") {
      continue;
    }
    if (typeof value === "boolean") {
      return value;
    }
    if (typeof value === "number") {
      return value !== 0;
    }
    const normalized = String(value).trim().toLowerCase();
    if (normalized === "true" || normalized === "1" || normalized === "yes") {
      return true;
    }
    if (normalized === "false" || normalized === "0" || normalized === "no") {
      return false;
    }
  }
  return fallback;
}

function routeDerivedLossRate(stats = {}) {
  const chunks = nonNegativeInteger(stats.chunks ?? stats.acceptedChunks ?? stats.receivedChunks);
  const drops = nonNegativeInteger(stats.droppedOnReceive ?? stats.droppedChunks ?? stats.dropCount);
  if (chunks + drops <= 0) {
    return 0;
  }
  return drops / (chunks + drops);
}

const NEARBY_DIRECT_RTT_MS = 30;

function candidatePairType(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return normalized === "host" || normalized === "srflx" || normalized === "prflx" || normalized === "relay"
    ? normalized
    : "";
}

function selectedCandidatePairDirectness(pair) {
  if (!pair || typeof pair !== "object" || pair.available === false) {
    return "unknown";
  }
  const local = candidatePairType(pair.localCandidateType);
  const remote = candidatePairType(pair.remoteCandidateType);
  if (!local && !remote) {
    return String(pair.candidatePairDirectness || "").trim() || "unknown";
  }
  if (local === "relay" || remote === "relay") {
    return "relay-involved";
  }
  if (local === "host" && remote === "host") {
    return "host-host";
  }
  if ((local === "host" && (remote === "srflx" || remote === "prflx"))
    || (remote === "host" && (local === "srflx" || local === "prflx"))) {
    return "host-reflexive";
  }
  if ((local === "srflx" || local === "prflx") && (remote === "srflx" || remote === "prflx")) {
    return "reflexive-reflexive";
  }
  return "direct-other";
}

function selectedCandidatePairNearbyDirect(pair) {
  if (!pair || typeof pair !== "object") {
    return false;
  }
  if (pair.nearbyDirect === true) {
    return true;
  }
  if (selectedCandidatePairDirectness(pair) !== "host-host") {
    return false;
  }
  const rttMs = finiteNumberOrNull(pair.currentRoundTripTimeMs);
  return rttMs !== null && rttMs <= NEARBY_DIRECT_RTT_MS;
}

function selectedCandidatePairFromRoute(route = {}, stats = {}) {
  const directPair = route.selectedCandidatePair || stats.selectedCandidatePair;
  if (directPair && typeof directPair === "object") {
    return directPair;
  }
  const routeIce = route.iceDiagnostics && typeof route.iceDiagnostics === "object"
    ? route.iceDiagnostics.selectedCandidatePair
    : null;
  if (routeIce && typeof routeIce === "object") {
    return routeIce;
  }
  const statsIce = stats.iceDiagnostics && typeof stats.iceDiagnostics === "object"
    ? stats.iceDiagnostics.selectedCandidatePair
    : null;
  return statsIce && typeof statsIce === "object" ? statsIce : null;
}

function routeHealthSnapshot(route = {}, targetStats) {
  const channel = routeChannel(route);
  const stats = routeTargetStats(route, targetStats) || {};
  const bufferedAmountBytes = nonNegativeInteger(
    route.bufferedAmountBytes
      ?? route.bufferedAmount
      ?? stats.bufferedAmountBytes
      ?? stats.bufferedAmount
      ?? channel?.bufferedAmount
  );
  const latencyMs = nonNegativeInteger(numberFromFirst([
    route.latencyMs,
    stats.latencyMs,
    stats.latestLatencyMs,
    stats.p95LatencyMs,
    stats.avgLatencyMs
  ]));
  const jitterMs = nonNegativeInteger(numberFromFirst([route.jitterMs, stats.jitterMs]));
  const decodeBacklogMs = nonNegativeInteger(numberFromFirst([route.decodeBacklogMs, stats.decodeBacklogMs]));
  const lossRate = clampNumber(numberFromFirst([
    route.lossRate,
    stats.lossRate,
    routeDerivedLossRate(stats)
  ]), 0, 0, 1);
  const recentFailures = nonNegativeInteger(numberFromFirst([route.recentFailures, stats.recentFailures]));
  const sendFailures = nonNegativeInteger(numberFromFirst([
    route.sendFailures,
    route.failedSends,
    stats.sendFailures,
    stats.failedSends
  ]));
  const droppedBytes = nonNegativeInteger(numberFromFirst([route.droppedBytes, stats.droppedBytes]));
  const capacityScore = clampNumber(numberFromFirst([route.capacityScore, stats.capacityScore]), 0, 0, 1);
  const rtcFallbackAttempts = nonNegativeInteger(numberFromFirst([
    route.rtcFallbackAttempts,
    route.meshRtcFallbacks,
    route.rtcFallbackAttempt,
    stats.rtcFallbackAttempts,
    stats.meshRtcFallbacks,
    stats.rtcFallbackAttempt
  ]));
  const rtcFallbackFailures = nonNegativeInteger(numberFromFirst([
    route.rtcFallbackFailures,
    route.meshRtcFallbackFailures,
    stats.rtcFallbackFailures,
    stats.meshRtcFallbackFailures
  ]));
  const rtcFallbackActive = booleanFromFirst([
    route.rtcFallbackActive,
    route.rtcFallbackAttempted,
    route.rtcFallbackSucceeded,
    stats.rtcFallbackActive,
    stats.rtcFallbackAttempted,
    stats.rtcFallbackSucceeded
  ]);
  const sourceRelayPeerChunks = nonNegativeInteger(numberFromFirst([
    route.sourceRelayPeerChunks,
    stats.sourceRelayPeerChunks
  ]));
  const sourcePeerChunks = nonNegativeInteger(numberFromFirst([
    route.sourcePeerChunks,
    stats.sourcePeerChunks
  ]));
  let sourceRelayPeerRatio = numberFromFirst([
    route.sourceRelayPeerRatio,
    stats.sourceRelayPeerRatio
  ], null);
  if (!Number.isFinite(sourceRelayPeerRatio) && sourcePeerChunks + sourceRelayPeerChunks > 0) {
    sourceRelayPeerRatio = sourceRelayPeerChunks / (sourcePeerChunks + sourceRelayPeerChunks);
  }
  sourceRelayPeerRatio = clampNumber(sourceRelayPeerRatio, 0, 0, 1);
  const selectedPair = selectedCandidatePairFromRoute(route, stats);
  const explicitDirectness = String(route.candidatePairDirectness || stats.candidatePairDirectness || "").trim();
  const candidatePairDirectness = explicitDirectness || selectedCandidatePairDirectness(selectedPair);
  const nearbyDirect = booleanFromFirst([
    route.nearbyDirect,
    stats.nearbyDirect,
    selectedCandidatePairNearbyDirect(selectedPair)
  ], false);
  let score = latencyMs;
  score += jitterMs * 2;
  score += Math.round(lossRate * 1200);
  score += decodeBacklogMs;
  score += Math.ceil(bufferedAmountBytes / 16384);
  score += recentFailures * 250;
  score += sendFailures * 250;
  score += Math.ceil(droppedBytes / 16384);
  score -= Math.round(capacityScore * 100);
  score += rtcFallbackAttempts * 80;
  score += rtcFallbackFailures * 250;
  score += rtcFallbackActive ? 80 : 0;
  score += Math.round(sourceRelayPeerRatio * 120);
  if (candidatePairDirectness === "relay-involved") {
    score += 60;
  } else if (candidatePairDirectness === "host-host") {
    score -= 40;
  }
  if (nearbyDirect) {
    score -= 60;
  }
  return {
    score,
    bufferedAmountBytes,
    latencyMs,
    jitterMs,
    decodeBacklogMs,
    lossRate,
    recentFailures,
    sendFailures,
    droppedBytes,
    capacityScore,
    rtcFallbackAttempts,
    rtcFallbackFailures,
    rtcFallbackActive,
    sourceRelayPeerChunks,
    sourceRelayPeerRatio,
    candidatePairDirectness,
    nearbyDirect
  };
}

function seededTargetIndexSet(options = {}) {
  const seeded = new Set(numericArrayFrom(
    options.seededTargetIndexes
      ?? options.coveredTargetIndexes
      ?? options.initialCoveredTargetIndexes
  ));
  const seedCount = nonNegativeInteger(options.seedCount, 0, 1000000);
  for (let index = 0; index < seedCount; index++) {
    seeded.add(index);
  }
  return seeded;
}

function targetChunksAt(index, targetStats) {
  if (!targetStats || !Number.isFinite(index)) {
    return 0;
  }
  if (Array.isArray(targetStats)) {
    const stats = targetStats[index];
    if (Number.isFinite(Number(stats))) {
      return nonNegativeInteger(stats);
    }
    return nonNegativeInteger(stats && (stats.chunks ?? stats.sourcePeerChunks ?? stats.sourceTotalChunks));
  }
  if (typeof targetStats === "object") {
    const stats = targetStats[index] || targetStats[String(index)];
    if (Number.isFinite(Number(stats))) {
      return nonNegativeInteger(stats);
    }
    return nonNegativeInteger(stats && (stats.chunks ?? stats.sourcePeerChunks ?? stats.sourceTotalChunks));
  }
  return 0;
}

function fanoutLimitForTrustTier(trustTier, candidateFanout, promotedFanout) {
  if (trustTier === PEER_TRUST_TIERS.QUARANTINED_PEER) {
    return 0;
  }
  if (
    trustTier === PEER_TRUST_TIERS.ORIGIN ||
    trustTier === PEER_TRUST_TIERS.TRUSTED_SEEDER ||
    trustTier === PEER_TRUST_TIERS.PROMOTED_PEER
  ) {
    return promotedFanout;
  }
  return candidateFanout;
}

function sourceConfigMapFrom(value) {
  const map = new Map();
  const add = (id, config = {}) => {
    const sourceId = cleanString(id || config.id || config.peerId || config.sourceId || config.sourcePeerId);
    if (!sourceId) {
      return;
    }
    if (config && typeof config === "object") {
      map.set(sourceId, { ...config, id: sourceId });
    } else {
      map.set(sourceId, { id: sourceId, fanoutLimit: config });
    }
  };
  if (Array.isArray(value)) {
    for (const config of value) {
      if (config && typeof config === "object") {
        add(null, config);
      }
    }
  } else if (value && typeof value === "object") {
    for (const [id, config] of Object.entries(value)) {
      if (config && typeof config === "object") {
        add(id, config);
      } else {
        add(id, { fanoutLimit: config });
      }
    }
  }
  return map;
}

function sourceFanoutLimit(sourceId, sourceConfigs, options = {}) {
  const config = sourceConfigs.get(sourceId) || {};
  const explicitLimit = numberFromFirst([
    config.fanoutLimit,
    config.meshFanoutLimit,
    config.maxFanout,
    config.forwardFanoutLimit
  ], Number.NaN);
  if (Number.isFinite(explicitLimit)) {
    return nonNegativeInteger(explicitLimit, 0, 64);
  }
  const candidateFanout = nonNegativeInteger(
    config.candidateFanout ?? options.candidateFanout,
    nonNegativeInteger(options.candidateFanout, 1, 64),
    64
  );
  const promotedFanout = nonNegativeInteger(
    config.promotedFanout ?? options.promotedFanout,
    Math.max(1, candidateFanout),
    64
  );
  const trustTier = normalizePeerTrustTier(
    config.trustTier ?? config.peerTrustTier ?? options.sourceTrustTier ?? options.trustTier
  );
  return fanoutLimitForTrustTier(trustTier, candidateFanout, promotedFanout);
}

function routeTargetCanForward(route = {}) {
  return booleanFromFirst([
    route.targetCanForward,
    route.canForward,
    route.forwardingEnabled,
    route.meshForwardingEnabled,
    route.forwarding,
    route.seeder,
    route.targetIsSeeder
  ], false);
}

function routeTargetSourceConfig(route = {}, targetId = "") {
  const config = {
    id: targetId,
    trustTier: route.targetTrustTier ?? route.peerTrustTier ?? route.trustTier,
    fanoutLimit: route.targetFanoutLimit ?? route.forwardFanoutLimit ?? route.meshForwardFanoutLimit,
    candidateFanout: route.targetCandidateFanout,
    promotedFanout: route.targetPromotedFanout
  };
  return Object.fromEntries(
    Object.entries(config).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );
}

function assignmentDecisionFromEntry(entry, selectedSet) {
  const route = entry.route || {};
  const routeId = routeIdentifier(route, entry.order);
  const selected = selectedSet.has(route);
  let skipReason = "";
  if (!entry.available) {
    skipReason = "unavailable";
  } else if (!selected && entry.coverageDebt <= 0) {
    skipReason = "no-uncovered-targets";
  } else if (!selected) {
    skipReason = "fanout-limit";
  }
  return {
    id: routeId,
    order: entry.order,
    selected,
    skipReason,
    available: Boolean(entry.available),
    coverageTargetIndexes: entry.coverageTargetIndexes.slice(),
    uncoveredTargetIndexes: entry.uncoveredTargetIndexes.slice(),
    coverageDebt: entry.coverageDebt,
    healthScore: entry.healthScore,
    latencyMs: entry.health.latencyMs,
    jitterMs: entry.health.jitterMs,
    lossRate: entry.health.lossRate,
    decodeBacklogMs: entry.health.decodeBacklogMs,
    bufferedAmountBytes: entry.health.bufferedAmountBytes,
    recentFailures: entry.health.recentFailures,
    sendFailures: entry.health.sendFailures,
    droppedBytes: entry.health.droppedBytes,
    capacityScore: entry.health.capacityScore,
    rtcFallbackAttempts: entry.health.rtcFallbackAttempts,
    rtcFallbackFailures: entry.health.rtcFallbackFailures,
    rtcFallbackActive: entry.health.rtcFallbackActive,
    sourceRelayPeerChunks: entry.health.sourceRelayPeerChunks,
    sourceRelayPeerRatio: entry.health.sourceRelayPeerRatio,
    candidatePairDirectness: entry.health.candidatePairDirectness,
    nearbyDirect: entry.health.nearbyDirect
  };
}

export function planPeerFanoutAssignments(routes = [], options = {}) {
  const availableRoutes = Array.isArray(routes) ? routes.filter(Boolean) : [];
  const trustTier = normalizePeerTrustTier(options.trustTier ?? options.source?.trustTier);
  const candidateFanout = nonNegativeInteger(options.candidateFanout, 1, 64);
  const promotedFanout = nonNegativeInteger(options.promotedFanout, Math.max(1, candidateFanout), 64);
  const fanoutLimit = fanoutLimitForTrustTier(trustTier, candidateFanout, promotedFanout);
  const minTargetChunks = nonNegativeInteger(options.minTargetChunks, 1, 1000000);
  const targetCount = nonNegativeInteger(options.targetCount ?? options.totalTargets ?? options.viewerCount, 0, 1000000);
  const targetStats = options.targetStats && typeof options.targetStats === "object" ? options.targetStats : null;
  const covered = seededTargetIndexSet(options);
  const selected = [];
  const entries = availableRoutes.map((route, order) => {
    const coverageTargetIndexes = routeCoverageTargetIndexes(route);
    const health = routeHealthSnapshot(route, targetStats);
    return {
      route,
      order,
      available: routeIsAvailable(route) ? 1 : 0,
      coverageTargetIndexes,
      uncoveredTargetIndexes: [],
      coverageDebt: 0,
      healthScore: health.score,
      health
    };
  });

  for (let slot = 0; slot < fanoutLimit; slot++) {
    let best = null;
    for (const entry of entries) {
      if (!entry.available || selected.includes(entry.route)) {
        continue;
      }
      const uncoveredTargetIndexes = [];
      let coverageDebt = 0;
      for (const targetIndex of entry.coverageTargetIndexes) {
        if (covered.has(targetIndex)) {
          continue;
        }
        const chunks = targetChunksAt(targetIndex, targetStats);
        const debt = Math.max(0, minTargetChunks - chunks);
        if (debt > 0) {
          uncoveredTargetIndexes.push(targetIndex);
          coverageDebt += debt;
        }
      }
      const candidate = {
        ...entry,
        uncoveredTargetIndexes,
        coverageDebt
      };
      if (coverageDebt <= 0) {
        continue;
      }
      if (
        !best ||
        candidate.uncoveredTargetIndexes.length > best.uncoveredTargetIndexes.length ||
        (
          candidate.uncoveredTargetIndexes.length === best.uncoveredTargetIndexes.length &&
          candidate.coverageDebt > best.coverageDebt
        ) ||
        (
          candidate.uncoveredTargetIndexes.length === best.uncoveredTargetIndexes.length &&
          candidate.coverageDebt === best.coverageDebt &&
          candidate.healthScore < best.healthScore
        ) ||
        (
          candidate.uncoveredTargetIndexes.length === best.uncoveredTargetIndexes.length &&
          candidate.coverageDebt === best.coverageDebt &&
          candidate.healthScore === best.healthScore &&
          candidate.order < best.order
        )
      ) {
        best = candidate;
      }
    }
    if (!best) {
      break;
    }
    const entry = entries[best.order];
    entry.uncoveredTargetIndexes = best.uncoveredTargetIndexes;
    entry.coverageDebt = best.coverageDebt;
    selected.push(entry.route);
    for (const targetIndex of best.uncoveredTargetIndexes) {
      covered.add(targetIndex);
    }
  }

  const selectedSet = new Set(selected);
  for (const entry of entries) {
    if (selectedSet.has(entry.route) || !entry.available) {
      continue;
    }
    const uncoveredTargetIndexes = [];
    let coverageDebt = 0;
    for (const targetIndex of entry.coverageTargetIndexes) {
      if (covered.has(targetIndex)) {
        continue;
      }
      const debt = Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats));
      if (debt > 0) {
        uncoveredTargetIndexes.push(targetIndex);
        coverageDebt += debt;
      }
    }
    entry.uncoveredTargetIndexes = uncoveredTargetIndexes;
    entry.coverageDebt = coverageDebt;
  }

  const decisions = entries.map((entry) => assignmentDecisionFromEntry(entry, selectedSet));
  const coveredTargetIndexes = Array.from(covered).sort((a, b) => a - b);
  const routeTargetIndexes = new Set();
  for (let index = 0; index < targetCount; index++) {
    routeTargetIndexes.add(index);
  }
  for (const entry of entries) {
    for (const targetIndex of entry.coverageTargetIndexes) {
      routeTargetIndexes.add(targetIndex);
    }
  }
  const uncoveredTargetIndexes = Array.from(routeTargetIndexes)
    .filter((targetIndex) => !covered.has(targetIndex) && targetChunksAt(targetIndex, targetStats) < minTargetChunks)
    .sort((a, b) => a - b);

  return {
    selected,
    decisions,
    selectedCount: selected.length,
    skippedCount: Math.max(0, entries.length - selected.length),
    fanoutLimit,
    trustTier,
    minTargetChunks,
    coveredTargetIndexes,
    uncoveredTargetIndexes
  };
}

export function planCompleteStreamTopology(routes = [], options = {}) {
  const defaultSourceId = cleanString(options.defaultSourceId || options.sourceId || "publisher");
  const sourceConfigs = sourceConfigMapFrom(options.sourceConfigs || options.sources);
  const originSourceIds = Array.isArray(options.originSourceIds || options.originPeerIds)
    ? (options.originSourceIds || options.originPeerIds)
    : [options.originSourceIds || options.originPeerIds || defaultSourceId];
  const activeSources = new Set();
  for (const id of originSourceIds) {
    const sourceId = cleanString(id);
    if (sourceId) {
      activeSources.add(sourceId);
      if (!sourceConfigs.has(sourceId)) {
        sourceConfigs.set(sourceId, {
          id: sourceId,
          trustTier: PEER_TRUST_TIERS.ORIGIN,
          fanoutLimit: options.originFanoutLimit ?? options.fanoutLimit
        });
      }
    }
  }

  const minTargetChunks = nonNegativeInteger(options.minTargetChunks, 1, 1000000);
  const targetCount = nonNegativeInteger(options.targetCount ?? options.totalTargets ?? options.viewerCount, 0, 1000000);
  const targetStats = options.targetStats && typeof options.targetStats === "object" ? options.targetStats : null;
  const covered = seededTargetIndexSet(options);
  const selected = [];
  const usedBySource = new Map();
  const entries = (Array.isArray(routes) ? routes : [])
    .filter(Boolean)
    .map((route, order) => {
      const sourceId = routeSourceIdentifier(route, defaultSourceId);
      const targetId = routeTargetIdentifier(route, order);
      if (!sourceConfigs.has(sourceId)) {
        sourceConfigs.set(sourceId, {
          id: sourceId,
          trustTier: route.sourceTrustTier ?? route.trustTier,
          fanoutLimit: route.sourceFanoutLimit ?? route.fanoutLimit,
          candidateFanout: route.sourceCandidateFanout,
          promotedFanout: route.sourcePromotedFanout
        });
      }
      if (routeTargetCanForward(route) && targetId && !sourceConfigs.has(targetId)) {
        sourceConfigs.set(targetId, routeTargetSourceConfig(route, targetId));
      }
      const coverageTargetIndexes = routeCoverageTargetIndexes(route);
      const health = routeHealthSnapshot(route, targetStats);
      return {
        route,
        order,
        sourceId,
        targetId,
        targetCanForward: routeTargetCanForward(route),
        available: routeIsAvailable(route),
        coverageTargetIndexes,
        uncoveredTargetIndexes: [],
        downstreamTargetIndexes: [],
        coverageDebt: 0,
        downstreamDebt: 0,
        totalDebt: 0,
        healthScore: health.score,
        health
      };
    });

  const directTargetIndexesFor = (entry) => {
    const indexes = [];
    for (const targetIndex of entry.coverageTargetIndexes) {
      if (covered.has(targetIndex)) {
        continue;
      }
      const debt = Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats));
      if (debt > 0) {
        indexes.push(targetIndex);
      }
    }
    return indexes;
  };

  const downstreamTargetIndexesFor = (entry) => {
    if (!entry.targetCanForward || !entry.targetId) {
      return [];
    }
    const limit = sourceFanoutLimit(entry.targetId, sourceConfigs, options);
    if (limit <= 0) {
      return [];
    }
    const seen = new Set(entry.coverageTargetIndexes);
    const downstream = [];
    let downstreamRoutes = 0;
    const candidates = entries
      .filter((candidate) => (
        candidate.available &&
        candidate.sourceId === entry.targetId &&
        candidate !== entry
      ))
      .sort((left, right) => (
        left.healthScore - right.healthScore ||
        left.order - right.order
      ));
    for (const candidate of candidates) {
      if (downstreamRoutes >= limit) {
        break;
      }
      let addsTarget = false;
      for (const targetIndex of candidate.coverageTargetIndexes) {
        if (seen.has(targetIndex) || covered.has(targetIndex)) {
          continue;
        }
        const debt = Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats));
        if (debt <= 0) {
          continue;
        }
        seen.add(targetIndex);
        downstream.push(targetIndex);
        addsTarget = true;
      }
      if (!addsTarget) {
        continue;
      }
      downstreamRoutes += 1;
    }
    return downstream;
  };

  while (true) {
    let best = null;
    for (const entry of entries) {
      if (!entry.available || selected.includes(entry)) {
        continue;
      }
      if (!activeSources.has(entry.sourceId)) {
        continue;
      }
      const limit = sourceFanoutLimit(entry.sourceId, sourceConfigs, options);
      const used = usedBySource.get(entry.sourceId) || 0;
      if (used >= limit) {
        continue;
      }
      const uncoveredTargetIndexes = directTargetIndexesFor(entry);
      const coverageDebt = uncoveredTargetIndexes.reduce((sum, targetIndex) => (
        sum + Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats))
      ), 0);
      if (coverageDebt <= 0) {
        continue;
      }
      const downstreamTargetIndexes = downstreamTargetIndexesFor(entry);
      const downstreamDebt = downstreamTargetIndexes.reduce((sum, targetIndex) => (
        sum + Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats))
      ), 0);
      const candidate = {
        ...entry,
        uncoveredTargetIndexes,
        downstreamTargetIndexes,
        coverageDebt,
        downstreamDebt,
        totalDebt: coverageDebt + downstreamDebt
      };
      if (
        !best ||
        candidate.totalDebt > best.totalDebt ||
        (
          candidate.totalDebt === best.totalDebt &&
          candidate.downstreamTargetIndexes.length > best.downstreamTargetIndexes.length
        ) ||
        (
          candidate.totalDebt === best.totalDebt &&
          candidate.downstreamTargetIndexes.length === best.downstreamTargetIndexes.length &&
          candidate.coverageTargetIndexes.length > best.coverageTargetIndexes.length
        ) ||
        (
          candidate.totalDebt === best.totalDebt &&
          candidate.downstreamTargetIndexes.length === best.downstreamTargetIndexes.length &&
          candidate.coverageTargetIndexes.length === best.coverageTargetIndexes.length &&
          candidate.healthScore < best.healthScore
        ) ||
        (
          candidate.totalDebt === best.totalDebt &&
          candidate.downstreamTargetIndexes.length === best.downstreamTargetIndexes.length &&
          candidate.coverageTargetIndexes.length === best.coverageTargetIndexes.length &&
          candidate.healthScore === best.healthScore &&
          candidate.order < best.order
        )
      ) {
        best = candidate;
      }
    }
    if (!best) {
      break;
    }

    const entry = entries[best.order];
    entry.uncoveredTargetIndexes = best.uncoveredTargetIndexes;
    entry.downstreamTargetIndexes = best.downstreamTargetIndexes;
    entry.coverageDebt = best.coverageDebt;
    entry.downstreamDebt = best.downstreamDebt;
    entry.totalDebt = best.totalDebt;
    selected.push(entry);
    usedBySource.set(entry.sourceId, (usedBySource.get(entry.sourceId) || 0) + 1);
    for (const targetIndex of entry.uncoveredTargetIndexes) {
      covered.add(targetIndex);
    }
    if (entry.targetCanForward && entry.targetId) {
      activeSources.add(entry.targetId);
    }
  }

  const selectedSet = new Set(selected);
  for (const entry of entries) {
    if (selectedSet.has(entry) || !entry.available || !activeSources.has(entry.sourceId)) {
      continue;
    }
    entry.uncoveredTargetIndexes = directTargetIndexesFor(entry);
    entry.coverageDebt = entry.uncoveredTargetIndexes.reduce((sum, targetIndex) => (
      sum + Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats))
    ), 0);
    entry.downstreamTargetIndexes = downstreamTargetIndexesFor(entry);
    entry.downstreamDebt = entry.downstreamTargetIndexes.reduce((sum, targetIndex) => (
      sum + Math.max(0, minTargetChunks - targetChunksAt(targetIndex, targetStats))
    ), 0);
    entry.totalDebt = entry.coverageDebt + entry.downstreamDebt;
  }

  const routeTargetIndexes = new Set();
  for (let index = 0; index < targetCount; index++) {
    routeTargetIndexes.add(index);
  }
  for (const entry of entries) {
    for (const targetIndex of entry.coverageTargetIndexes) {
      routeTargetIndexes.add(targetIndex);
    }
  }
  const uncoveredTargetIndexes = Array.from(routeTargetIndexes)
    .filter((targetIndex) => !covered.has(targetIndex) && targetChunksAt(targetIndex, targetStats) < minTargetChunks)
    .sort((a, b) => a - b);

  const decisions = entries.map((entry) => {
    const selectedEntry = selectedSet.has(entry);
    const sourceLimit = sourceFanoutLimit(entry.sourceId, sourceConfigs, options);
    const sourceUsed = usedBySource.get(entry.sourceId) || 0;
    let skipReason = "";
    if (!entry.available) {
      skipReason = "unavailable";
    } else if (!activeSources.has(entry.sourceId)) {
      skipReason = "source-unreached";
    } else if (!selectedEntry && entry.coverageDebt <= 0) {
      skipReason = "no-uncovered-targets";
    } else if (!selectedEntry && sourceUsed >= sourceLimit) {
      skipReason = "fanout-limit";
    } else if (!selectedEntry) {
      skipReason = "not-selected";
    }
    return {
      id: routeIdentifier(entry.route, entry.order),
      order: entry.order,
      selected: selectedEntry,
      skipReason,
      available: Boolean(entry.available),
      sourceId: entry.sourceId,
      targetId: entry.targetId,
      targetCanForward: entry.targetCanForward,
      sourceFanoutLimit: sourceLimit,
      sourceSelectedCount: sourceUsed,
      coverageTargetIndexes: entry.coverageTargetIndexes.slice(),
      uncoveredTargetIndexes: entry.uncoveredTargetIndexes.slice(),
      downstreamTargetIndexes: entry.downstreamTargetIndexes.slice(),
      coverageDebt: entry.coverageDebt,
      downstreamDebt: entry.downstreamDebt,
      totalDebt: entry.totalDebt,
      healthScore: entry.healthScore
    };
  });
  const sourcePlans = Array.from(sourceConfigs.keys()).sort().map((sourceId) => ({
    sourceId,
    reached: activeSources.has(sourceId),
    fanoutLimit: sourceFanoutLimit(sourceId, sourceConfigs, options),
    selectedCount: usedBySource.get(sourceId) || 0
  }));

  return {
    selected: selected.map((entry) => entry.route),
    assignments: selected.map((entry) => ({
      id: routeIdentifier(entry.route, entry.order),
      sourceId: entry.sourceId,
      targetId: entry.targetId,
      targetCanForward: entry.targetCanForward,
      coverageTargetIndexes: entry.coverageTargetIndexes.slice(),
      downstreamTargetIndexes: entry.downstreamTargetIndexes.slice()
    })),
    decisions,
    sourcePlans,
    selectedCount: selected.length,
    skippedCount: Math.max(0, entries.length - selected.length),
    coveredTargetIndexes: Array.from(covered).sort((a, b) => a - b),
    uncoveredTargetIndexes,
    fallbackTargetIndexes: uncoveredTargetIndexes.slice(),
    complete: uncoveredTargetIndexes.length === 0,
    minTargetChunks
  };
}

function ageMs(timestamp, now = Date.now()) {
  const value = toSafeInteger(timestamp);
  if (!value) {
    return null;
  }
  return Math.max(0, now - value);
}

function isWebSocketOpen(ws) {
  if (!ws) {
    return false;
  }
  const openState = typeof WebSocket !== "undefined" && WebSocket ? WebSocket.OPEN : 1;
  return ws.readyState === openState;
}

function webSocketReadyStateName(state) {
  switch (Number(state)) {
    case 0:
      return "CONNECTING";
    case 1:
      return "OPEN";
    case 2:
      return "CLOSING";
    case 3:
      return "CLOSED";
    default:
      return "UNKNOWN";
  }
}

function webSocketOpenFailureMessage(url, ws, eventName, closeEvent = null) {
  const readyState = ws ? ws.readyState : "";
  const parts = [
    `WebSocket connection failed before open: ${url}`,
    `event=${String(eventName || "unknown")}`,
    `readyState=${webSocketReadyStateName(readyState)}(${readyState})`
  ];
  if (closeEvent && typeof closeEvent === "object") {
    if ("code" in closeEvent) {
      parts.push(`closeCode=${Number(closeEvent.code)}`);
    }
    if ("wasClean" in closeEvent) {
      parts.push(`closeClean=${Boolean(closeEvent.wasClean)}`);
    }
    const reason = String(closeEvent.reason || "").trim();
    if (reason) {
      parts.push(`closeReason=${JSON.stringify(reason.slice(0, 120))}`);
    }
  }
  return parts.join("; ");
}

function ratioOrZero(numerator, denominator) {
  const top = Number(numerator);
  const bottom = Number(denominator);
  if (!Number.isFinite(top) || !Number.isFinite(bottom) || bottom <= 0) {
    return 0;
  }
  return top / bottom;
}

function recordMeshPeerDrop(entry, byteLength, reason, now = Date.now()) {
  if (!entry) {
    return;
  }
  const bytes = toSafeInteger(byteLength);
  entry.framesDropped = (entry.framesDropped || 0) + 1;
  entry.bytesDropped = (entry.bytesDropped || 0) + bytes;
  entry.lastDropAt = now;
  entry.lastDropReason = String(reason || "drop");
  if (reason === "backpressure") {
    entry.backpressureEvents = (entry.backpressureEvents || 0) + 1;
  }
}

function meshPeerTrustTierSnapshot(value, fallback = PEER_TRUST_TIERS.CANDIDATE_PEER, source = "default") {
  const raw = String(value || "").trim();
  return {
    trustTier: normalizePeerTrustTier(raw || fallback),
    source: raw ? source : "default"
  };
}

function meshPeerTargetTrustTier(entry) {
  if (!entry) {
    return meshPeerTrustTierSnapshot("", PEER_TRUST_TIERS.CANDIDATE_PEER);
  }
  const value = entry.targetTrustTier ?? entry.peerTrustTier ?? entry.trustTier;
  const source = entry.targetTrustTierSource ?? entry.peerTrustTierSource ?? entry.trustTierSource ?? "explicit";
  return meshPeerTrustTierSnapshot(value, PEER_TRUST_TIERS.CANDIDATE_PEER, source);
}

function meshPeerSourceTrustTier(peerId, entry, options = {}) {
  if (!entry) {
    return meshPeerTrustTierSnapshot("", PEER_TRUST_TIERS.CANDIDATE_PEER);
  }
  if (entry.sourceTrustTier) {
    return meshPeerTrustTierSnapshot(entry.sourceTrustTier, PEER_TRUST_TIERS.CANDIDATE_PEER, "explicit");
  }
  const publisherPeerId = String(options.publisherPeerId || "").trim();
  if (entry.direction === "inbound" && publisherPeerId && String(peerId || "") === publisherPeerId) {
    return meshPeerTrustTierSnapshot(PEER_TRUST_TIERS.ORIGIN, PEER_TRUST_TIERS.ORIGIN, "publisher-peer");
  }
  if (options.sourceTrustTier) {
    return meshPeerTrustTierSnapshot(options.sourceTrustTier, PEER_TRUST_TIERS.CANDIDATE_PEER, "local-source");
  }
  return meshPeerTrustTierSnapshot("", PEER_TRUST_TIERS.CANDIDATE_PEER);
}

function setMeshPeerTargetTrust(peerConnections, peerId, trustTier, options = {}) {
  const id = cleanString(peerId);
  const entry = peerConnections && typeof peerConnections.get === "function"
    ? peerConnections.get(id)
    : null;
  if (!id || !entry) {
    return null;
  }
  entry.targetTrustTier = normalizePeerTrustTier(trustTier);
  entry.targetTrustTierSource = cleanString(options.source) || "runtime";
  entry.targetTrustTierUpdatedAt = Date.now();
  return {
    peerId: id,
    targetTrustTier: entry.targetTrustTier,
    targetTrustTierSource: entry.targetTrustTierSource,
    targetTrustTierUpdatedAt: entry.targetTrustTierUpdatedAt
  };
}

function recordMeshFanoutPeerDecision(entry, decision, reason, fanout, now) {
  if (!entry || !fanout) {
    return;
  }
  entry.lastFanoutDecision = String(decision || "");
  entry.lastFanoutDecisionReason = String(reason || "");
  entry.lastFanoutDecisionAt = now;
  entry.lastFanoutDecisionCandidateCount = toSafeInteger(fanout.available);
  entry.lastFanoutDecisionSelectedCount = Array.isArray(fanout.selected)
    ? fanout.selected.length
    : toSafeInteger(fanout.selected);
  entry.lastFanoutDecisionLimit = toSafeInteger(fanout.limit);
  entry.lastFanoutDecisionPlannerMode = fanout.planner
    ? String(fanout.planner.mode || MESH_FANOUT_PLANNER_OFF)
    : MESH_FANOUT_PLANNER_OFF;
  entry.lastFanoutDecisionPlannerApplied = Boolean(fanout.planner && fanout.planner.applied);
}

function meshPeerRouteDecision(peerId, entry) {
  if (!entry) {
    return {
      decision: "unknown",
      reason: "missing-peer",
      candidate: false,
      selected: false
    };
  }
  if (entry.closed) {
    return {
      decision: "closed",
      reason: String(entry.closeReason || "closed"),
      candidate: false,
      selected: false
    };
  }
  if (entry.direction !== "outbound") {
    return {
      decision: "inbound-only",
      reason: "receive-only",
      candidate: false,
      selected: false
    };
  }
  const channel = entry.channel || null;
  const channelState = channel ? String(channel.readyState || "") : "";
  if (channelState !== "open") {
    return {
      decision: "not-open",
      reason: channelState || "missing-channel",
      candidate: false,
      selected: false
    };
  }
  const lastDecision = String(entry.lastFanoutDecision || "").trim();
  if (lastDecision) {
    return {
      decision: lastDecision,
      reason: String(entry.lastFanoutDecisionReason || entry.lastFanoutSkipReason || ""),
      candidate: true,
      selected: lastDecision === "selected"
    };
  }
  if (entry.fanoutActive) {
    return {
      decision: "active",
      reason: "sticky-active",
      candidate: true,
      selected: true
    };
  }
  return {
    decision: "candidate",
    reason: "awaiting-fanout-decision",
    candidate: true,
    selected: false
  };
}

function meshPeerBufferedAmount(entry) {
  const value = Number(meshMediaChannel(entry)?.bufferedAmount);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function meshPeerFanoutScore(peerId, entry) {
  return {
    backpressured: entry && entry.lastBackpressureAt ? 1 : 0,
    backpressureEvents: toSafeInteger(entry && entry.backpressureEvents),
    droppedFrames: toSafeInteger(entry && entry.framesDropped),
    bufferedAmount: meshPeerBufferedAmount(entry),
    maxBufferedAmount: toSafeInteger(entry && entry.maxBufferedAmount),
    targetTrustPriority: meshPeerTargetTrustPriority(entry),
    lastSendAt: toSafeInteger(entry && entry.lastSendAt),
    peerId: String(peerId || "")
  };
}

function meshPeerTargetTrustPriority(entry) {
  const trustTier = meshPeerTargetTrustTier(entry).trustTier;
  if (
    trustTier === PEER_TRUST_TIERS.ORIGIN ||
    trustTier === PEER_TRUST_TIERS.TRUSTED_SEEDER ||
    trustTier === PEER_TRUST_TIERS.PROMOTED_PEER
  ) {
    return 0;
  }
  if (trustTier === PEER_TRUST_TIERS.QUARANTINED_PEER) {
    return 1000;
  }
  return 1;
}

function isMeshFanoutQuarantined(entry) {
  return meshPeerTargetTrustTier(entry).trustTier === PEER_TRUST_TIERS.QUARANTINED_PEER;
}

function compareMeshFanoutEntries(left, right) {
  const leftScore = meshPeerFanoutScore(left[0], left[1]);
  const rightScore = meshPeerFanoutScore(right[0], right[1]);
  return leftScore.backpressured - rightScore.backpressured ||
    leftScore.backpressureEvents - rightScore.backpressureEvents ||
    leftScore.droppedFrames - rightScore.droppedFrames ||
    leftScore.bufferedAmount - rightScore.bufferedAmount ||
    leftScore.lastSendAt - rightScore.lastSendAt ||
    leftScore.targetTrustPriority - rightScore.targetTrustPriority ||
    leftScore.maxBufferedAmount - rightScore.maxBufferedAmount ||
    leftScore.peerId.localeCompare(rightScore.peerId);
}

function isMeshFanoutActiveCandidate(entry) {
  return Boolean(entry && entry.fanoutActive && !entry.lastBackpressureAt);
}

function meshFanoutPlannerRoute(peerId, entry, targetIndex) {
  const framesSent = toSafeInteger(entry && entry.framesSent);
  const framesDropped = toSafeInteger(entry && entry.framesDropped);
  const backpressureEvents = toSafeInteger(entry && entry.backpressureEvents);
  const channel = meshMediaChannel(entry) || null;
  const targetTrustTier = meshPeerTargetTrustTier(entry).trustTier;
  return {
    id: String(peerId || ""),
    peerId: String(peerId || ""),
    targetId: String(peerId || ""),
    targetTrustTier,
    peerTrustTier: targetTrustTier,
    targetIndex,
    coverageTargetIndexes: [targetIndex],
    available: true,
    channel,
    bufferedAmountBytes: meshPeerBufferedAmount(entry),
    sendFailures: framesDropped + backpressureEvents,
    droppedBytes: toSafeInteger(entry && entry.bytesDropped),
    recentFailures: entry && entry.lastBackpressureAt ? 1 : 0,
    capacityScore: framesSent > 0 && framesDropped === 0 && backpressureEvents === 0 ? 1 : 0,
    targetStats: {
      chunks: framesSent,
      bufferedAmountBytes: meshPeerBufferedAmount(entry),
      sendFailures: framesDropped + backpressureEvents,
      droppedBytes: toSafeInteger(entry && entry.bytesDropped)
    }
  };
}

function samePeerOrder(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
    return false;
  }
  for (let i = 0; i < left.length; i++) {
    if (String(left[i] || "") !== String(right[i] || "")) {
      return false;
    }
  }
  return true;
}

function meshFanoutPlannerSelection(candidates, limit) {
  const routeEntries = candidates.slice().sort(compareMeshFanoutEntries).map(([peerId, entry], targetIndex) => ({
    peerId,
    entry,
    route: meshFanoutPlannerRoute(peerId, entry, targetIndex)
  }));
  const maxChunks = routeEntries.reduce((max, routeEntry) => (
    Math.max(max, toSafeInteger(routeEntry.entry && routeEntry.entry.framesSent))
  ), 0);
  const targetStats = routeEntries.map((routeEntry) => routeEntry.route.targetStats);
  const plan = planPeerFanoutAssignments(routeEntries.map((routeEntry) => routeEntry.route), {
    candidateFanout: limit,
    promotedFanout: limit,
    minTargetChunks: maxChunks + 1,
    targetCount: routeEntries.length,
    targetStats
  });
  const selectedRoutes = new Set(plan.selected || []);
  return routeEntries
    .filter((routeEntry) => selectedRoutes.has(routeEntry.route))
    .map((routeEntry) => [routeEntry.peerId, routeEntry.entry]);
}

function selectMeshFanoutEntries(peerConnections, options = {}) {
  const limit = Math.max(0, Math.floor(Number(options.limit || 0)));
  const direction = cleanString(options.direction);
  const plannerMode = normalizeMeshFanoutPlanner(options.plannerMode ?? options.planner);
  const candidates = [];
  const blockedEntries = [];
  if (peerConnections && typeof peerConnections.entries === "function") {
    for (const [peerId, entry] of Array.from(peerConnections.entries())) {
      if (!entry || entry.closed) {
        continue;
      }
      if (direction && entry.direction !== direction) {
        continue;
      }
      const channel = entry.channel;
      if (!channel || channel.readyState !== "open") {
        continue;
      }
      if (entry.standbyOnly) {
        blockedEntries.push([peerId, entry, "standby-idle"]);
        continue;
      }
      if (isMeshFanoutQuarantined(entry)) {
        blockedEntries.push([peerId, entry, "quarantined"]);
        continue;
      }
      candidates.push([peerId, entry]);
    }
  }
  let selected = [];
  if (limit > 0) {
    const activeCandidates = candidates
      .filter(([, entry]) => isMeshFanoutActiveCandidate(entry))
      .sort(compareMeshFanoutEntries);
    for (let i = 0; i < activeCandidates.length && selected.length < limit; i++) {
      selected.push(activeCandidates[i]);
    }
    const selectedPeerIds = new Set(selected.map(([peerId]) => peerId));
    const inactiveCandidates = candidates
      .filter(([peerId]) => !selectedPeerIds.has(peerId))
      .sort(compareMeshFanoutEntries);
    for (let i = 0; i < inactiveCandidates.length && selected.length < limit; i++) {
      selected.push(inactiveCandidates[i]);
    }
  }
  const heuristicPeerIds = selected.map(([peerId]) => String(peerId || ""));
  const plannerSelected = plannerMode === MESH_FANOUT_PLANNER_OFF || limit <= 0
    ? []
    : meshFanoutPlannerSelection(candidates, limit);
  const plannerPeerIds = plannerSelected.map(([peerId]) => String(peerId || ""));
  const plannerApplied = plannerMode === MESH_FANOUT_PLANNER_ENFORCE && plannerSelected.length > 0;
  if (plannerApplied) {
    selected = plannerSelected;
  }
  const selectedPeerIds = new Set(selected.map(([peerId]) => peerId));
  const skippedEntries = candidates
    .filter(([peerId]) => !selectedPeerIds.has(peerId))
    .map(([peerId, entry]) => [peerId, entry, "fanout-limit"])
    .concat(blockedEntries);
  return {
    limit,
    available: candidates.length,
    selected,
    skippedEntries,
    skipped: Math.max(0, candidates.length - selected.length) + blockedEntries.length,
    planner: plannerMode === MESH_FANOUT_PLANNER_OFF ? null : {
      mode: plannerMode,
      applied: plannerApplied,
      selectedCount: plannerPeerIds.length,
      heuristicSelectedCount: heuristicPeerIds.length,
      matchedHeuristic: samePeerOrder(plannerPeerIds, heuristicPeerIds)
    }
  };
}

function recordMeshFanoutDecision(stats, fanout) {
  if (
    !stats ||
    !fanout ||
    (fanout.available <= 0 && (!Array.isArray(fanout.skippedEntries) || fanout.skippedEntries.length <= 0))
  ) {
    return;
  }
  stats.meshFanoutDecisions = (stats.meshFanoutDecisions || 0) + 1;
  stats.meshFanoutSkipped = (stats.meshFanoutSkipped || 0) + fanout.skipped;
  stats.meshFanoutLastAvailable = fanout.available;
  stats.meshFanoutLastSelected = fanout.selected.length;
  if (fanout.planner) {
    stats.meshFanoutPlannerDecisions = (stats.meshFanoutPlannerDecisions || 0) + 1;
    stats.meshFanoutPlannerLastSelected = fanout.planner.selectedCount;
    stats.meshFanoutPlannerLastHeuristicSelected = fanout.planner.heuristicSelectedCount;
    if (fanout.planner.applied) {
      stats.meshFanoutPlannerApplied = (stats.meshFanoutPlannerApplied || 0) + 1;
    }
    if (!fanout.planner.matchedHeuristic) {
      stats.meshFanoutPlannerMismatches = (stats.meshFanoutPlannerMismatches || 0) + 1;
    }
  }
  const now = Date.now();
  for (const [, entry] of fanout.selected || []) {
    if (!entry) {
      continue;
    }
    entry.fanoutSelected = (entry.fanoutSelected || 0) + 1;
    entry.fanoutActive = true;
    entry.lastFanoutSelectedAt = now;
    recordMeshFanoutPeerDecision(entry, "selected", "", fanout, now);
  }
  for (const [, entry, skipReason] of fanout.skippedEntries || []) {
    if (!entry) {
      continue;
    }
    const reason = cleanString(skipReason) || "fanout-limit";
    entry.fanoutSkipped = (entry.fanoutSkipped || 0) + 1;
    entry.fanoutActive = false;
    entry.lastFanoutSkippedAt = now;
    entry.lastFanoutSkipReason = reason;
    recordMeshFanoutPeerDecision(entry, "skipped", reason, fanout, now);
  }
}

function emptyIceCandidateSummary() {
  return {
    total: 0,
    types: {},
    protocols: {},
    tcpTypes: {},
    lastAt: 0,
    lastType: "",
    lastProtocol: "",
    lastTcpType: ""
  };
}

function emptySelectedCandidatePairSummary() {
  return {
    available: false,
    state: "",
    nominated: false,
    selected: false,
    bytesSent: 0,
    bytesReceived: 0,
    packetsSent: 0,
    packetsReceived: 0,
    currentRoundTripTimeMs: null,
    availableOutgoingBitrateBps: null,
    availableIncomingBitrateBps: null,
    localCandidateType: "",
    localProtocol: "",
    localRelayProtocol: "",
    localNetworkType: "",
    remoteCandidateType: "",
    remoteProtocol: "",
    remoteRelayProtocol: "",
    remoteNetworkType: "",
    candidatePairDirectness: "unknown",
    nearbyDirect: false,
    sampledAt: 0
  };
}

function meshPeerIceDiagnostics(entry) {
  if (!entry.iceDiagnostics || typeof entry.iceDiagnostics !== "object") {
    entry.iceDiagnostics = {
      localCandidates: emptyIceCandidateSummary(),
      remoteCandidates: emptyIceCandidateSummary(),
      lastCandidateAt: 0
    };
  }
  if (!entry.iceDiagnostics.localCandidates) {
    entry.iceDiagnostics.localCandidates = emptyIceCandidateSummary();
  }
  if (!entry.iceDiagnostics.remoteCandidates) {
    entry.iceDiagnostics.remoteCandidates = emptyIceCandidateSummary();
  }
  if (!entry.iceDiagnostics.selectedCandidatePair) {
    entry.iceDiagnostics.selectedCandidatePair = emptySelectedCandidatePairSummary();
  }
  return entry.iceDiagnostics;
}

function iceCandidateField(candidate, key) {
  if (!candidate || typeof candidate !== "object") {
    return "";
  }
  return String(candidate[key] || "").trim().toLowerCase();
}

function parseIceCandidateSummary(candidate) {
  const raw = typeof candidate === "string"
    ? candidate
    : String((candidate && candidate.candidate) || "");
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  let type = iceCandidateField(candidate, "type") || iceCandidateField(candidate, "candidateType");
  let protocol = iceCandidateField(candidate, "protocol");
  let tcpType = iceCandidateField(candidate, "tcpType") || iceCandidateField(candidate, "tcptype");

  const typIndex = parts.indexOf("typ");
  if (!type && typIndex >= 0 && parts[typIndex + 1]) {
    type = String(parts[typIndex + 1]).toLowerCase();
  }
  if (!protocol && parts[2]) {
    protocol = String(parts[2]).toLowerCase();
  }
  const tcpTypeIndex = parts.indexOf("tcptype");
  if (!tcpType && tcpTypeIndex >= 0 && parts[tcpTypeIndex + 1]) {
    tcpType = String(parts[tcpTypeIndex + 1]).toLowerCase();
  }

  return {
    type: type || "unknown",
    protocol: protocol || "unknown",
    tcpType: tcpType || ""
  };
}

function incrementCounter(counter, key) {
  const normalized = String(key || "unknown");
  counter[normalized] = toSafeInteger(counter[normalized]) + 1;
}

function recordMeshPeerIceCandidate(entry, direction, candidate, now = Date.now()) {
  if (!entry || !candidate) {
    return;
  }
  const diagnostics = meshPeerIceDiagnostics(entry);
  const summary = direction === "remote"
    ? diagnostics.remoteCandidates
    : diagnostics.localCandidates;
  const parsed = parseIceCandidateSummary(candidate);
  summary.total = toSafeInteger(summary.total) + 1;
  incrementCounter(summary.types, parsed.type);
  incrementCounter(summary.protocols, parsed.protocol);
  if (parsed.tcpType) {
    incrementCounter(summary.tcpTypes, parsed.tcpType);
  }
  summary.lastAt = now;
  summary.lastType = parsed.type;
  summary.lastProtocol = parsed.protocol;
  summary.lastTcpType = parsed.tcpType;
  diagnostics.lastCandidateAt = now;
  scheduleMeshPeerRtcStatsSnapshot(entry);
}

function cloneIceCandidateSummary(summary) {
  const input = summary && typeof summary === "object" ? summary : {};
  return {
    total: toSafeInteger(input.total),
    types: cloneNumericCounters(input.types),
    protocols: cloneNumericCounters(input.protocols),
    tcpTypes: cloneNumericCounters(input.tcpTypes),
    lastAt: toSafeInteger(input.lastAt),
    lastType: String(input.lastType || ""),
    lastProtocol: String(input.lastProtocol || ""),
    lastTcpType: String(input.lastTcpType || "")
  };
}

function finiteMillisecondsOrNull(seconds) {
  const value = Number(seconds);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 1000);
}

function finiteBitrateOrNull(bitsPerSecond) {
  const value = Number(bitsPerSecond);
  // Chromium can expose this optional candidate-pair field as zero while an
  // SCTP/DataChannel is actively sending. Treat that as unavailable rather
  // than a measured zero-capacity route.
  if (!Number.isFinite(value) || value <= 0) {
    return null;
  }
  return Math.round(value);
}

function cloneSelectedCandidatePairSummary(summary) {
  const input = summary && typeof summary === "object" ? summary : {};
  const rawRtt = input.currentRoundTripTimeMs;
  const rttValue = rawRtt === null || rawRtt === undefined ? NaN : Number(rawRtt);
  const rtt = Number.isFinite(rttValue) && rttValue >= 0
    ? toSafeInteger(rttValue)
    : null;
  return {
    available: Boolean(input.available),
    state: String(input.state || ""),
    nominated: Boolean(input.nominated),
    selected: Boolean(input.selected),
    bytesSent: toSafeInteger(input.bytesSent),
    bytesReceived: toSafeInteger(input.bytesReceived),
    packetsSent: toSafeInteger(input.packetsSent),
    packetsReceived: toSafeInteger(input.packetsReceived),
    currentRoundTripTimeMs: rtt,
    availableOutgoingBitrateBps: finiteBitrateOrNull(input.availableOutgoingBitrateBps),
    availableIncomingBitrateBps: finiteBitrateOrNull(input.availableIncomingBitrateBps),
    localCandidateType: String(input.localCandidateType || ""),
    localProtocol: String(input.localProtocol || ""),
    localRelayProtocol: String(input.localRelayProtocol || ""),
    localNetworkType: String(input.localNetworkType || ""),
    remoteCandidateType: String(input.remoteCandidateType || ""),
    remoteProtocol: String(input.remoteProtocol || ""),
    remoteRelayProtocol: String(input.remoteRelayProtocol || ""),
    remoteNetworkType: String(input.remoteNetworkType || ""),
    candidatePairDirectness: selectedCandidatePairDirectness(input),
    nearbyDirect: selectedCandidatePairNearbyDirect(input),
    sampledAt: toSafeInteger(input.sampledAt)
  };
}

function statsReportToMap(report) {
  const out = new Map();
  if (!report || typeof report.forEach !== "function") {
    return out;
  }
  report.forEach((value, key) => {
    if (value && typeof value === "object") {
      out.set(String(key || value.id || ""), value);
    }
  });
  return out;
}

function selectedCandidatePairFromStats(reportMap) {
  let selectedPair = null;
  for (const stat of reportMap.values()) {
    if (!stat || stat.type !== "transport" || !stat.selectedCandidatePairId) {
      continue;
    }
    const pair = reportMap.get(String(stat.selectedCandidatePairId));
    if (pair && pair.type === "candidate-pair") {
      selectedPair = pair;
      break;
    }
  }
  for (const stat of reportMap.values()) {
    if (!stat || stat.type !== "candidate-pair") {
      continue;
    }
    if (stat.selected === true) {
      return stat;
    }
    if (!selectedPair && stat.nominated === true && stat.state === "succeeded") {
      selectedPair = stat;
    } else if (!selectedPair && stat.state === "succeeded") {
      selectedPair = stat;
    }
  }
  return selectedPair;
}

function candidateStatValue(stat, key) {
  if (!stat || typeof stat !== "object") {
    return "";
  }
  return String(stat[key] || "").trim().toLowerCase();
}

function candidatePairSummaryFromStats(report, sampledAt = Date.now()) {
  const reportMap = statsReportToMap(report);
  const pair = selectedCandidatePairFromStats(reportMap);
  if (!pair) {
    return {
      ...emptySelectedCandidatePairSummary(),
      sampledAt
    };
  }
  const local = reportMap.get(String(pair.localCandidateId || ""));
  const remote = reportMap.get(String(pair.remoteCandidateId || ""));
  const summary = {
    available: true,
    state: String(pair.state || ""),
    nominated: Boolean(pair.nominated),
    selected: Boolean(pair.selected),
    bytesSent: toSafeInteger(pair.bytesSent),
    bytesReceived: toSafeInteger(pair.bytesReceived),
    packetsSent: toSafeInteger(pair.packetsSent),
    packetsReceived: toSafeInteger(pair.packetsReceived),
    currentRoundTripTimeMs: finiteMillisecondsOrNull(pair.currentRoundTripTime),
    availableOutgoingBitrateBps: finiteBitrateOrNull(pair.availableOutgoingBitrate),
    availableIncomingBitrateBps: finiteBitrateOrNull(pair.availableIncomingBitrate),
    localCandidateType: candidateStatValue(local, "candidateType"),
    localProtocol: candidateStatValue(local, "protocol"),
    localRelayProtocol: candidateStatValue(local, "relayProtocol"),
    localNetworkType: candidateStatValue(local, "networkType"),
    remoteCandidateType: candidateStatValue(remote, "candidateType"),
    remoteProtocol: candidateStatValue(remote, "protocol"),
    remoteRelayProtocol: candidateStatValue(remote, "relayProtocol"),
    remoteNetworkType: candidateStatValue(remote, "networkType"),
    sampledAt
  };
  summary.candidatePairDirectness = selectedCandidatePairDirectness(summary);
  summary.nearbyDirect = selectedCandidatePairNearbyDirect(summary);
  return summary;
}

function scheduleMeshPeerRtcStatsSnapshot(entry) {
  if (!entry || !entry.pc || typeof entry.pc.getStats !== "function" || entry.rtcStatsSnapshotPending) {
    return;
  }
  entry.rtcStatsSnapshotPending = true;
  Promise.resolve().then(async () => {
    try {
      const report = await entry.pc.getStats();
      const diagnostics = meshPeerIceDiagnostics(entry);
      diagnostics.selectedCandidatePair = candidatePairSummaryFromStats(report);
    } catch {
      // Some browsers reject getStats while ICE is closing; candidate counts
      // and connection states remain available in the same diagnostic snapshot.
    } finally {
      entry.rtcStatsSnapshotPending = false;
    }
  });
}

function snapshotMeshPeerIceDiagnostics(entry) {
  const pc = entry && entry.pc ? entry.pc : null;
  const diagnostics = entry && entry.iceDiagnostics && typeof entry.iceDiagnostics === "object"
    ? entry.iceDiagnostics
    : {};
  return {
    iceGatheringState: pc ? String(pc.iceGatheringState || "") : "",
    localDescriptionType: pc && pc.localDescription ? String(pc.localDescription.type || "") : "",
    remoteDescriptionType: pc && pc.remoteDescription ? String(pc.remoteDescription.type || "") : "",
    localCandidates: cloneIceCandidateSummary(diagnostics.localCandidates),
    remoteCandidates: cloneIceCandidateSummary(diagnostics.remoteCandidates),
    selectedCandidatePair: cloneSelectedCandidatePairSummary(diagnostics.selectedCandidatePair),
    lastCandidateAt: toSafeInteger(diagnostics.lastCandidateAt)
  };
}

function candidateSummaryOnlyRelay(summary) {
  const total = toSafeInteger(summary && summary.total);
  if (total < 1) {
    return false;
  }
  return toSafeInteger(summary && summary.types && summary.types.relay) === total;
}

function selectedCandidatePairUsesRelay(pair) {
  if (!pair || typeof pair !== "object" || !pair.available) {
    return false;
  }
  return String(pair.localCandidateType || "").toLowerCase() === "relay"
    || String(pair.remoteCandidateType || "").toLowerCase() === "relay";
}

function meshPeerFrameSourcePathType(entry) {
  const diagnostics = entry && entry.iceDiagnostics && typeof entry.iceDiagnostics === "object"
    ? entry.iceDiagnostics
    : null;
  const pair = diagnostics && diagnostics.selectedCandidatePair;
  if (selectedCandidatePairUsesRelay(pair)) {
    return "relay-peer";
  }
  if (
    diagnostics
    && candidateSummaryOnlyRelay(diagnostics.localCandidates)
    && candidateSummaryOnlyRelay(diagnostics.remoteCandidates)
  ) {
    return "relay-peer";
  }
  return "peer-datachannel";
}

function meshPeerFailureEvent(peerId, entry, reason, now = Date.now()) {
  const channel = meshMediaChannel(entry) || null;
  const pc = entry && entry.pc ? entry.pc : null;
  const framesSent = toSafeInteger(entry && entry.framesSent);
  const bytesSent = toSafeInteger(entry && entry.bytesSent);
  const framesDropped = toSafeInteger(entry && entry.framesDropped);
  const bytesDropped = toSafeInteger(entry && entry.bytesDropped);
  return {
    peerId: String(peerId || (entry && entry.peerId) || ""),
    direction: String((entry && entry.direction) || ""),
    reason: String(reason || "unknown"),
    at: now,
    channelState: channel ? String(channel.readyState || "") : "",
    connectionState: pc ? String(pc.connectionState || "") : "",
    iceConnectionState: pc ? String(pc.iceConnectionState || "") : "",
    signalingState: pc ? String(pc.signalingState || "") : "",
    framesSent,
    bytesSent,
    framesReceived: toSafeInteger(entry && entry.framesReceived),
    bytesReceived: toSafeInteger(entry && entry.bytesReceived),
    framesDropped,
    bytesDropped,
    sendAttempts: framesSent + framesDropped,
    bufferedAmount: toSafeInteger(channel && channel.bufferedAmount),
    iceDiagnostics: snapshotMeshPeerIceDiagnostics(entry),
    lastSendAt: toSafeInteger(entry && entry.lastSendAt),
    lastReceiveAt: toSafeInteger(entry && entry.lastReceiveAt),
    lastDropAt: toSafeInteger(entry && entry.lastDropAt),
    lastDropReason: String((entry && entry.lastDropReason) || ""),
    startupSent: Boolean(entry && entry.startupSent),
    rtcConfigMode: String((entry && entry.rtcConfigMode) || "primary"),
    rtcFallbackAttempted: Boolean(entry && entry.rtcFallbackAttempted),
    rtcFallbackActive: Boolean(entry && entry.rtcFallbackActive),
    rtcFallbackSucceeded: Boolean(entry && entry.rtcFallbackSucceeded),
    rtcFallbackAttempt: toSafeInteger(entry && entry.rtcFallbackAttempt),
    rtcFallbackReason: String((entry && entry.rtcFallbackReason) || ""),
    rtcFallbackStartedAt: toSafeInteger(entry && entry.rtcFallbackStartedAt),
    rtcFallbackSucceededAt: toSafeInteger(entry && entry.rtcFallbackSucceededAt),
    closeReason: String((entry && entry.closeReason) || "")
  };
}

function recordMeshPeerFailureEvent(stats, peerId, entry, reason, now = Date.now()) {
  if (!stats || !reason || reason === "channel-close") {
    return;
  }
  if (!Array.isArray(stats.meshPeerFailureEvents)) {
    stats.meshPeerFailureEvents = [];
  }
  stats.meshPeerFailureEvents.push(meshPeerFailureEvent(peerId, entry, reason, now));
  while (stats.meshPeerFailureEvents.length > 32) {
    stats.meshPeerFailureEvents.shift();
  }
}

function cloneMeshPeerFailureEvents(events) {
  if (!Array.isArray(events)) {
    return [];
  }
  return events.map((entry) => ({
    peerId: String((entry && entry.peerId) || ""),
    direction: String((entry && entry.direction) || ""),
    reason: String((entry && entry.reason) || ""),
    at: toSafeInteger(entry && entry.at),
    channelState: String((entry && entry.channelState) || ""),
    connectionState: String((entry && entry.connectionState) || ""),
    iceConnectionState: String((entry && entry.iceConnectionState) || ""),
    signalingState: String((entry && entry.signalingState) || ""),
    framesSent: toSafeInteger(entry && entry.framesSent),
    bytesSent: toSafeInteger(entry && entry.bytesSent),
    framesReceived: toSafeInteger(entry && entry.framesReceived),
    bytesReceived: toSafeInteger(entry && entry.bytesReceived),
    framesDropped: toSafeInteger(entry && entry.framesDropped),
    bytesDropped: toSafeInteger(entry && entry.bytesDropped),
    sendAttempts: toSafeInteger(entry && entry.sendAttempts),
    bufferedAmount: toSafeInteger(entry && entry.bufferedAmount),
    iceDiagnostics: {
      iceGatheringState: String((entry && entry.iceDiagnostics && entry.iceDiagnostics.iceGatheringState) || ""),
      localDescriptionType: String((entry && entry.iceDiagnostics && entry.iceDiagnostics.localDescriptionType) || ""),
      remoteDescriptionType: String((entry && entry.iceDiagnostics && entry.iceDiagnostics.remoteDescriptionType) || ""),
      localCandidates: cloneIceCandidateSummary(entry && entry.iceDiagnostics && entry.iceDiagnostics.localCandidates),
      remoteCandidates: cloneIceCandidateSummary(entry && entry.iceDiagnostics && entry.iceDiagnostics.remoteCandidates),
      selectedCandidatePair: cloneSelectedCandidatePairSummary(
        entry && entry.iceDiagnostics && entry.iceDiagnostics.selectedCandidatePair
      ),
      lastCandidateAt: toSafeInteger(entry && entry.iceDiagnostics && entry.iceDiagnostics.lastCandidateAt)
    },
    lastSendAt: toSafeInteger(entry && entry.lastSendAt),
    lastReceiveAt: toSafeInteger(entry && entry.lastReceiveAt),
    lastDropAt: toSafeInteger(entry && entry.lastDropAt),
    lastDropReason: String((entry && entry.lastDropReason) || ""),
    startupSent: Boolean(entry && entry.startupSent),
    rtcConfigMode: String((entry && entry.rtcConfigMode) || "primary"),
    rtcFallbackAttempted: Boolean(entry && entry.rtcFallbackAttempted),
    rtcFallbackActive: Boolean(entry && entry.rtcFallbackActive),
    rtcFallbackSucceeded: Boolean(entry && entry.rtcFallbackSucceeded),
    rtcFallbackAttempt: toSafeInteger(entry && entry.rtcFallbackAttempt),
    rtcFallbackReason: String((entry && entry.rtcFallbackReason) || ""),
    rtcFallbackStartedAt: toSafeInteger(entry && entry.rtcFallbackStartedAt),
    rtcFallbackSucceededAt: toSafeInteger(entry && entry.rtcFallbackSucceededAt),
    closeReason: String((entry && entry.closeReason) || "")
  }));
}

function cloneNumericCounters(input) {
  const out = {};
  if (!input || typeof input !== "object") {
    return out;
  }
  for (const [key, value] of Object.entries(input)) {
    out[key] = toSafeInteger(value);
  }
  return out;
}

function cloneErrorDiagnosticEvent(event) {
  if (!event || typeof event !== "object") {
    return null;
  }
  return {
    at: toSafeInteger(event.at),
    reason: String(event.reason || ""),
    message: String(event.message || ""),
    name: String(event.name || ""),
    peerId: String(event.peerId || ""),
    direction: String(event.direction || "")
  };
}

function recordSdkError(owner, reason, error = null, details = {}) {
  if (!owner || !owner.stats) {
    return null;
  }
  const reasonKey = String(reason || "error");
  const message = String(
    (details && details.message)
    || (error && error.message)
    || error
    || reasonKey
  );
  const event = cloneErrorDiagnosticEvent({
    ...(details && typeof details === "object" ? details : {}),
    at: Date.now(),
    reason: reasonKey,
    message,
    name: String((error && error.name) || (details && details.name) || "")
  });
  owner.stats.errors = toSafeInteger(owner.stats.errors) + 1;
  if (!owner.stats.errorReasons || typeof owner.stats.errorReasons !== "object") {
    owner.stats.errorReasons = {};
  }
  owner.stats.errorReasons[reasonKey] = toSafeInteger(owner.stats.errorReasons[reasonKey]) + 1;
  owner.stats.lastError = event;
  return event;
}

function sourceRequestHealthSnapshot(input) {
  const health = input && typeof input === "object" ? input : null;
  if (!health) {
    return null;
  }
  const sourcePeerRatio = Number(health.sourcePeerRatio);
  const sourceServerRatio = Number(health.sourceServerRatio);
  const sourceRelayPeerRatio = Number(health.sourceRelayPeerRatio);
  return {
    pathType: normalizeSourcePathType(health.pathType || health.lastSourcePathType || "", ""),
    sourcePeerId: String(health.sourcePeerId || health.lastSourcePeerId || "").trim(),
    publisherPeerId: String(health.publisherPeerId || "").trim(),
    isPeerSource: Boolean(health.isPeerSource),
    isPublisherSource: Boolean(health.isPublisherSource),
    chunksReceived: toSafeInteger(health.chunksReceived),
    sourceTotalChunks: toSafeInteger(health.sourceTotalChunks),
    sourcePeerChunks: toSafeInteger(health.sourcePeerChunks),
    sourceServerChunks: toSafeInteger(health.sourceServerChunks),
    sourceRelayPeerChunks: toSafeInteger(health.sourceRelayPeerChunks),
    sourceUnknownChunks: toSafeInteger(health.sourceUnknownChunks),
    sourcePeerRatio: Number.isFinite(sourcePeerRatio) ? sourcePeerRatio : 0,
    sourceServerRatio: Number.isFinite(sourceServerRatio) ? sourceServerRatio : 0,
    sourceRelayPeerRatio: Number.isFinite(sourceRelayPeerRatio) ? sourceRelayPeerRatio : 0,
    sourceSwitches: toSafeInteger(health.sourceSwitches),
    lastChunkAgeMs: health.lastChunkAgeMs === null ? null : toSafeInteger(health.lastChunkAgeMs),
    sourceRequestMinStaleMs: toSafeInteger(health.sourceRequestMinStaleMs),
    sourceRequestRequiredStaleMs: toSafeInteger(health.sourceRequestRequiredStaleMs),
    sourceRequestDownstreamGraceMs: toSafeInteger(health.sourceRequestDownstreamGraceMs),
    isDownstreamPeerSource: Boolean(health.isDownstreamPeerSource),
    isStaleForSourceRequest: Boolean(health.isStaleForSourceRequest),
    sourceRequestPending: Boolean(health.sourceRequestPending),
    sourceRequestPendingMs: toSafeInteger(health.sourceRequestPendingMs),
    sourceRequestCooldownRemainingMs: toSafeInteger(health.sourceRequestCooldownRemainingMs),
    sourceRequestDecision: String(health.sourceRequestDecision || ""),
    sourceRequestBlockReason: String(health.sourceRequestBlockReason || ""),
    canRequestPublisherSource: Boolean(health.canRequestPublisherSource)
  };
}

function evaluateSourceRequestHealthPolicy(decision = {}, options = {}) {
  const health = sourceRequestHealthSnapshot(decision.requestSourceHealth);
  if (!health) {
    return { decision: "blocked", reason: "missing-source-health" };
  }

  const sourcePeerId = String(health.sourcePeerId || "");
  const staleSourcePeerId = String(decision.lastSourcePeerId || "").trim();
  const publisherPeerId = String(health.publisherPeerId || "");
  const lastChunkAgeMs = health.lastChunkAgeMs === null
    ? toSafeInteger(decision.lastChunkAgeMs)
    : toSafeInteger(health.lastChunkAgeMs);
  const minStaleMs = toSafeInteger(options.minStaleMs);

  if (!sourcePeerId) {
    return { decision: "blocked", reason: "missing-source" };
  }
  if (!isPeerAssistedSourcePathType(health.pathType) || !health.isPeerSource) {
    return { decision: "blocked", reason: "non-peer-source" };
  }
  if (!publisherPeerId) {
    return { decision: "blocked", reason: "missing-publisher" };
  }
  if (health.isPublisherSource || sourcePeerId === publisherPeerId) {
    return { decision: "blocked", reason: "already-publisher-source" };
  }
  if (staleSourcePeerId && sourcePeerId !== staleSourcePeerId) {
    return { decision: "blocked", reason: "source-peer-mismatch" };
  }
  if (sourcePeerAssistedChunks(health) < 1) {
    return { decision: "blocked", reason: "no-peer-chunks" };
  }
  if (health.sourceServerChunks > toSafeInteger(options.maxServerChunks)) {
    return { decision: "blocked", reason: "server-chunks" };
  }
  if (sourcePeerAssistedRatio(health) < MIN_SOURCE_REQUEST_HEALTH_PEER_RATIO) {
    return { decision: "blocked", reason: "low-peer-ratio" };
  }
  if (lastChunkAgeMs < minStaleMs || !health.isStaleForSourceRequest) {
    return { decision: "blocked", reason: "not-stale" };
  }
  if (health.sourceRequestPending || health.sourceRequestPendingMs > 0) {
    return { decision: "blocked", reason: "pending" };
  }
  if (health.sourceRequestCooldownRemainingMs > 0) {
    return { decision: "blocked", reason: "cooldown" };
  }
  if (health.sourceRequestDecision !== "eligible" || health.sourceRequestBlockReason) {
    return {
      decision: "blocked",
      reason: health.sourceRequestBlockReason || health.sourceRequestDecision || "not-eligible"
    };
  }
  if (!health.canRequestPublisherSource) {
    return { decision: "blocked", reason: "not-eligible" };
  }

  return { decision: "eligible", reason: "eligible" };
}

function snapshotMeshPeerStats(peerConnections, now = Date.now(), options = {}) {
  const peers = [];
  if (!peerConnections || typeof peerConnections.entries !== "function") {
    return peers;
  }
  for (const [peerId, entry] of peerConnections.entries()) {
    const channel = meshMediaChannel(entry) || null;
    const liveChannel = entry && entry.liveChannel ? entry.liveChannel : null;
    const repairChannel = entry && entry.repairChannel ? entry.repairChannel : null;
    const exactRepairChannel = entry && entry.exactRepairChannel
      ? entry.exactRepairChannel
      : null;
    const pc = entry && entry.pc ? entry.pc : null;
    const framesSent = toSafeInteger(entry && entry.framesSent);
    const bytesSent = toSafeInteger(entry && entry.bytesSent);
    const framesDropped = toSafeInteger(entry && entry.framesDropped);
    const bytesDropped = toSafeInteger(entry && entry.bytesDropped);
    const sendAttempts = framesSent + framesDropped;
    const byteSendAttempts = bytesSent + bytesDropped;
    const routeDecision = meshPeerRouteDecision(peerId, entry);
    const targetTrust = meshPeerTargetTrustTier(entry);
    const sourceTrust = meshPeerSourceTrustTier(peerId, entry, options);
    const selectedPairSummary = cloneSelectedCandidatePairSummary(
      entry && entry.iceDiagnostics && entry.iceDiagnostics.selectedCandidatePair
    );
    peers.push({
      peerId: String(peerId || ""),
      direction: String((entry && entry.direction) || "outbound"),
      trustTier: targetTrust.trustTier,
      trustTierSource: targetTrust.source,
      targetTrustTier: targetTrust.trustTier,
      targetTrustTierSource: targetTrust.source,
      targetTrustTierUpdatedAt: toSafeInteger(entry && entry.targetTrustTierUpdatedAt),
      targetTrustTierUpdatedAgeMs: ageMs(entry && entry.targetTrustTierUpdatedAt, now),
      sourceTrustTier: sourceTrust.trustTier,
      sourceTrustTierSource: sourceTrust.source,
      sourcePathType: meshPeerFrameSourcePathType(entry),
      candidatePairDirectness: selectedPairSummary.candidatePairDirectness,
      nearbyDirect: selectedPairSummary.nearbyDirect,
      availableOutgoingBitrateBps: selectedPairSummary.availableOutgoingBitrateBps,
      availableIncomingBitrateBps: selectedPairSummary.availableIncomingBitrateBps,
      remoteMeshFragmentReassembly: Boolean(entry && entry.remoteMeshFragmentReassembly),
      remoteMeshDeliveryAck: Boolean(entry && entry.remoteMeshDeliveryAck),
      remoteMeshRepair: Boolean(entry && entry.remoteMeshRepair),
      remoteMeshExactRepairLane: Boolean(entry && entry.remoteMeshExactRepairLane),
      remoteMeshDisposableLiveLane: Boolean(entry && entry.remoteMeshDisposableLiveLane),
      remoteMeshLiveAssist: Boolean(entry && entry.remoteMeshLiveAssist),
      meshLiveAssistProviderLeases: entry && entry.meshLiveAssistLeases instanceof Map
        ? entry.meshLiveAssistLeases.size
        : 0,
      ...(entry?.parallel ? { parallel: meshParallelPeerStats(entry.parallel) } : {}),
      remoteCapabilitiesAt: toSafeInteger(entry && entry.remoteCapabilitiesAt),
      remoteCapabilitiesAgeMs: ageMs(entry && entry.remoteCapabilitiesAt, now),
      routeCandidate: routeDecision.candidate,
      routeSelected: routeDecision.selected,
      routeDecision: routeDecision.decision,
      routeDecisionReason: routeDecision.reason,
      channelState: channel ? String(channel.readyState || "") : "",
      liveChannelState: liveChannel ? String(liveChannel.readyState || "") : "",
      liveChannelOrdered: liveChannel ? liveChannel.ordered === true : null,
      liveChannelMaxRetransmits: liveChannel && liveChannel.maxRetransmits !== null
        ? toSafeInteger(liveChannel.maxRetransmits)
        : null,
      liveChannelMaxPacketLifeTimeMs: liveChannel && liveChannel.maxPacketLifeTime !== null
        ? toSafeInteger(liveChannel.maxPacketLifeTime)
        : null,
      repairChannelState: repairChannel ? String(repairChannel.readyState || "") : "",
      repairChannelOrdered: repairChannel ? repairChannel.ordered === true : null,
      repairChannelMaxRetransmits: repairChannel && repairChannel.maxRetransmits !== null
        ? toSafeInteger(repairChannel.maxRetransmits)
        : null,
      repairChannelMaxPacketLifeTimeMs: repairChannel && repairChannel.maxPacketLifeTime !== null
        ? toSafeInteger(repairChannel.maxPacketLifeTime)
        : null,
      exactRepairChannelState: exactRepairChannel
        ? String(exactRepairChannel.readyState || "")
        : "",
      exactRepairChannelOrdered: exactRepairChannel
        ? exactRepairChannel.ordered === true
        : null,
      exactRepairChannelMaxRetransmits: exactRepairChannel
        && exactRepairChannel.maxRetransmits !== null
          ? toSafeInteger(exactRepairChannel.maxRetransmits)
          : null,
      exactRepairChannelMaxPacketLifeTimeMs: exactRepairChannel
        && exactRepairChannel.maxPacketLifeTime !== null
          ? toSafeInteger(exactRepairChannel.maxPacketLifeTime)
          : null,
      connectionState: pc ? String(pc.connectionState || "") : "",
      iceConnectionState: pc ? String(pc.iceConnectionState || "") : "",
      signalingState: pc ? String(pc.signalingState || "") : "",
      framesSent,
      bytesSent,
      framesReceived: toSafeInteger(entry && entry.framesReceived),
      bytesReceived: toSafeInteger(entry && entry.bytesReceived),
      acceptedMediaBytes: toSafeInteger(entry && entry.acceptedMediaBytes),
      acceptedMediaChunks: toSafeInteger(entry && entry.acceptedMediaChunks),
      framesDropped,
      bytesDropped,
      sendAttempts,
      sendSuccessRatio: ratioOrZero(framesSent, sendAttempts),
      byteSendSuccessRatio: ratioOrZero(bytesSent, byteSendAttempts),
      backpressureEvents: toSafeInteger(entry && entry.backpressureEvents),
      deliveryAckSupported: Boolean(entry && (entry.deliveryAckSupported || entry.remoteMeshDeliveryAck)),
      deliveryAcksSent: toSafeInteger(entry && entry.deliveryAcksSent),
      deliveryAcksReceived: toSafeInteger(entry && entry.deliveryAcksReceived),
      acknowledgedFrames: toSafeInteger(entry && entry.acknowledgedFrames),
      acknowledgedBytes: toSafeInteger(entry && entry.acknowledgedBytes),
      unacknowledgedBytes: Math.max(0, bytesSent - toSafeInteger(entry && entry.acknowledgedBytes)),
      acknowledgedBitrateBps: finiteBitrateOrNull(entry && entry.acknowledgedBitrateBps),
      lastDeliveryAckAt: toSafeInteger(entry && entry.lastDeliveryAckAt),
      lastDeliveryAckAgeMs: ageMs(entry && entry.lastDeliveryAckAt, now),
      lastDeliveryAckSentAt: toSafeInteger(entry && entry.lastDeliveryAckSentAt),
      lastDeliveryAckSentAgeMs: ageMs(entry && entry.lastDeliveryAckSentAt, now),
      fanoutSelected: toSafeInteger(entry && entry.fanoutSelected),
      fanoutSkipped: toSafeInteger(entry && entry.fanoutSkipped),
      fanoutActive: Boolean(entry && entry.fanoutActive),
      lastFanoutSelectedAt: toSafeInteger(entry && entry.lastFanoutSelectedAt),
      lastFanoutSelectedAgeMs: ageMs(entry && entry.lastFanoutSelectedAt, now),
      lastFanoutSkippedAt: toSafeInteger(entry && entry.lastFanoutSkippedAt),
      lastFanoutSkippedAgeMs: ageMs(entry && entry.lastFanoutSkippedAt, now),
      lastFanoutSkipReason: String((entry && entry.lastFanoutSkipReason) || ""),
      fanoutCandidateRounds: toSafeInteger(entry && entry.fanoutSelected)
        + toSafeInteger(entry && entry.fanoutSkipped),
      lastFanoutDecision: String((entry && entry.lastFanoutDecision) || ""),
      lastFanoutDecisionReason: String((entry && entry.lastFanoutDecisionReason) || ""),
      lastFanoutDecisionAt: toSafeInteger(entry && entry.lastFanoutDecisionAt),
      lastFanoutDecisionAgeMs: ageMs(entry && entry.lastFanoutDecisionAt, now),
      lastFanoutDecisionCandidateCount: toSafeInteger(entry && entry.lastFanoutDecisionCandidateCount),
      lastFanoutDecisionSelectedCount: toSafeInteger(entry && entry.lastFanoutDecisionSelectedCount),
      lastFanoutDecisionLimit: toSafeInteger(entry && entry.lastFanoutDecisionLimit),
      lastFanoutDecisionPlannerMode: String((entry && entry.lastFanoutDecisionPlannerMode) || ""),
      lastFanoutDecisionPlannerApplied: Boolean(entry && entry.lastFanoutDecisionPlannerApplied),
      bufferedAmount: toSafeInteger(channel && channel.bufferedAmount),
      maxBufferedAmount: toSafeInteger(entry && entry.maxBufferedAmount),
      liveBufferedAmount: toSafeInteger(liveChannel && liveChannel.bufferedAmount),
      maxLiveBufferedAmount: toSafeInteger(entry && entry.maxLiveBufferedAmount),
      repairBufferedAmount: toSafeInteger(repairChannel && repairChannel.bufferedAmount),
      maxRepairBufferedAmount: toSafeInteger(entry && entry.maxRepairBufferedAmount),
      exactRepairBufferedAmount: toSafeInteger(
        exactRepairChannel && exactRepairChannel.bufferedAmount
      ),
      maxExactRepairBufferedAmount: toSafeInteger(entry && entry.maxExactRepairBufferedAmount),
      liveFramesSent: toSafeInteger(entry && entry.liveFramesSent),
      liveBytesSent: toSafeInteger(entry && entry.liveBytesSent),
      liveFramesReceived: toSafeInteger(entry && entry.liveFramesReceived),
      liveBytesReceived: toSafeInteger(entry && entry.liveBytesReceived),
      repairFramesSent: toSafeInteger(entry && entry.repairFramesSent),
      repairBytesSent: toSafeInteger(entry && entry.repairBytesSent),
      repairFramesReceived: toSafeInteger(entry && entry.repairFramesReceived),
      repairBytesReceived: toSafeInteger(entry && entry.repairBytesReceived),
      exactRepairFramesSent: toSafeInteger(entry && entry.exactRepairFramesSent),
      exactRepairBytesSent: toSafeInteger(entry && entry.exactRepairBytesSent),
      exactRepairFramesReceived: toSafeInteger(entry && entry.exactRepairFramesReceived),
      exactRepairBytesReceived: toSafeInteger(entry && entry.exactRepairBytesReceived),
      iceDiagnostics: snapshotMeshPeerIceDiagnostics(entry),
      firstSendAt: toSafeInteger(entry && entry.firstSendAt),
      firstSendAgeMs: ageMs(entry && entry.firstSendAt, now),
      lastSendAt: toSafeInteger(entry && entry.lastSendAt),
      lastSendAgeMs: ageMs(entry && entry.lastSendAt, now),
      lastReceiveAt: toSafeInteger(entry && entry.lastReceiveAt),
      lastReceiveAgeMs: ageMs(entry && entry.lastReceiveAt, now),
      lastBackpressureAt: toSafeInteger(entry && entry.lastBackpressureAt),
      lastBackpressureAgeMs: ageMs(entry && entry.lastBackpressureAt, now),
      lastDropAt: toSafeInteger(entry && entry.lastDropAt),
      lastDropAgeMs: ageMs(entry && entry.lastDropAt, now),
      lastDropReason: String((entry && entry.lastDropReason) || ""),
      rtcConfigMode: String((entry && entry.rtcConfigMode) || "primary"),
      rtcFallbackAttempted: Boolean(entry && entry.rtcFallbackAttempted),
      rtcFallbackActive: Boolean(entry && entry.rtcFallbackActive),
      rtcFallbackSucceeded: Boolean(entry && entry.rtcFallbackSucceeded),
      rtcFallbackAttempt: toSafeInteger(entry && entry.rtcFallbackAttempt),
      rtcFallbackReason: String((entry && entry.rtcFallbackReason) || ""),
      rtcFallbackStartedAt: toSafeInteger(entry && entry.rtcFallbackStartedAt),
      rtcFallbackStartedAgeMs: ageMs(entry && entry.rtcFallbackStartedAt, now),
      rtcFallbackSucceededAt: toSafeInteger(entry && entry.rtcFallbackSucceededAt),
      rtcFallbackSucceededAgeMs: ageMs(entry && entry.rtcFallbackSucceededAt, now),
      statsAt: now,
      startupSent: Boolean(entry && entry.startupSent),
      closed: Boolean(entry && entry.closed),
      closeReason: String((entry && entry.closeReason) || "")
    });
  }
  peers.sort((a, b) => a.peerId.localeCompare(b.peerId));
  return peers;
}

function attachMeshDisposableLiveChannel(owner, peerId, entry, channel, onMessage = null) {
  if (!owner || !owner.stats || !entry || !channel) {
    return false;
  }
  channel.binaryType = "arraybuffer";
  channel.bufferedAmountLowThreshold = Math.min(
    owner.meshBufferedAmountLowThreshold,
    owner.meshDisposableLiveMaxBufferedAmount
  );
  entry.liveChannel = channel;
  let opened = false;
  const markOpen = () => {
    if (opened || entry.closed || entry.liveChannel !== channel) {
      return;
    }
    opened = true;
    owner.stats.meshDisposableLiveChannelsOpened += 1;
    owner.emitter.emit("mesh-live-lane-open", { peerId });
  };
  channel.addEventListener("open", markOpen);
  channel.addEventListener("bufferedamountlow", () => {
    owner.emitter.emit("mesh-live-lane-drain", {
      peerId,
      bufferedAmount: Number(channel.bufferedAmount || 0)
    });
  });
  channel.addEventListener("close", () => {
    if (entry.liveChannel === channel) {
      entry.liveChannel = null;
    }
    owner.stats.meshDisposableLiveChannelsClosed += 1;
    owner.emitter.emit("mesh-live-lane-closed", { peerId });
  });
  channel.addEventListener("error", () => {
    owner.stats.meshDisposableLiveChannelErrors += 1;
    owner.emitter.emit("mesh-live-lane-error", { peerId });
  });
  if (typeof onMessage === "function") {
    channel.addEventListener("message", (event) => {
      onMessage(event.data);
    });
  }
  if (channel.readyState === "open") {
    markOpen();
  }
  return true;
}

function attachMeshBoundedRepairChannel(owner, peerId, entry, channel, onMessage = null) {
  if (!owner || !owner.stats || !entry || !channel) {
    return false;
  }
  channel.binaryType = "arraybuffer";
  channel.bufferedAmountLowThreshold = owner.meshBufferedAmountLowThreshold;
  entry.repairChannel = channel;
  let opened = false;
  const markOpen = () => {
    if (opened || entry.closed || entry.repairChannel !== channel) {
      return;
    }
    opened = true;
    owner.stats.meshBoundedRepairChannelsOpened += 1;
    owner.emitter.emit("mesh-repair-lane-open", { peerId });
  };
  channel.addEventListener("open", markOpen);
  channel.addEventListener("bufferedamountlow", () => {
    owner.emitter.emit("mesh-repair-lane-drain", {
      peerId,
      bufferedAmount: Number(channel.bufferedAmount || 0)
    });
  });
  channel.addEventListener("close", () => {
    if (entry.repairChannel === channel) {
      entry.repairChannel = null;
    }
    owner.stats.meshBoundedRepairChannelsClosed += 1;
    owner.emitter.emit("mesh-repair-lane-closed", { peerId });
  });
  channel.addEventListener("error", () => {
    owner.stats.meshBoundedRepairChannelErrors += 1;
    owner.emitter.emit("mesh-repair-lane-error", { peerId });
  });
  if (typeof onMessage === "function") {
    channel.addEventListener("message", (event) => {
      const byteLength = event && event.data && typeof event.data.byteLength === "number"
        ? event.data.byteLength
        : 0;
      entry.repairFramesReceived = toSafeInteger(entry.repairFramesReceived) + 1;
      entry.repairBytesReceived = toSafeInteger(entry.repairBytesReceived) + byteLength;
      owner.stats.meshBoundedRepairFramesReceived += 1;
      owner.stats.meshBoundedRepairBytesReceived += byteLength;
      onMessage(event.data);
    });
  }
  if (channel.readyState === "open") {
    markOpen();
  }
  return true;
}

function attachMeshExactRepairChannel(owner, peerId, entry, channel, onMessage = null) {
  if (!owner || !owner.stats || !entry || !channel) {
    return false;
  }
  channel.binaryType = "arraybuffer";
  channel.bufferedAmountLowThreshold = owner.meshBufferedAmountLowThreshold;
  entry.exactRepairChannel = channel;
  let opened = false;
  const markOpen = () => {
    if (opened || entry.closed || entry.exactRepairChannel !== channel) {
      return;
    }
    opened = true;
    owner.stats.meshExactRepairChannelsOpened += 1;
    owner.emitter.emit("mesh-exact-repair-lane-open", { peerId });
  };
  channel.addEventListener("open", markOpen);
  channel.addEventListener("bufferedamountlow", () => {
    owner.emitter.emit("mesh-exact-repair-lane-drain", {
      peerId,
      bufferedAmount: Number(channel.bufferedAmount || 0)
    });
  });
  channel.addEventListener("close", () => {
    if (entry.exactRepairChannel === channel) {
      entry.exactRepairChannel = null;
    }
    owner.stats.meshExactRepairChannelsClosed += 1;
    owner.emitter.emit("mesh-exact-repair-lane-closed", { peerId });
  });
  channel.addEventListener("error", () => {
    owner.stats.meshExactRepairChannelErrors += 1;
    owner.emitter.emit("mesh-exact-repair-lane-error", { peerId });
  });
  if (typeof onMessage === "function") {
    channel.addEventListener("message", (event) => {
      const byteLength = event && event.data && typeof event.data.byteLength === "number"
        ? event.data.byteLength
        : 0;
      entry.exactRepairFramesReceived = toSafeInteger(entry.exactRepairFramesReceived) + 1;
      entry.exactRepairBytesReceived = toSafeInteger(entry.exactRepairBytesReceived) + byteLength;
      owner.stats.meshExactRepairFramesReceived += 1;
      owner.stats.meshExactRepairBytesReceived += byteLength;
      onMessage(event.data);
    });
  }
  if (channel.readyState === "open") {
    markOpen();
  }
  return true;
}

function takeMeshSeederBytes(owner, bytes) {
  return !owner.meshSeederBudget || owner.meshSeederBudget.take(bytes);
}

function trySendMeshBoundedRepairPair(owner, peerId, entry, frames, options = {}) {
  if (
    !owner
    || !owner.meshLiveAssistEnabled
    || !entry
    || entry.closed
    || !entry.startupSent
    || !isMeshDisposableLivePair(frames)
    || !meshPeerSupportsLiveAssist(entry)
    || !entry.repairChannel
    || entry.repairChannel.readyState !== "open"
  ) {
    return null;
  }
  const channel = entry.repairChannel;
  let envelope;
  let channelFrames;
  try {
    envelope = encodeMeshDisposableLiveEnvelope(frames[0], frames[1]);
    channelFrames = meshDataChannelFrames(owner, entry, envelope);
  } catch (error) {
    owner.stats.meshBoundedRepairChannelErrors += 1;
    recordSdkError(owner, "mesh-bounded-repair-encode-failed", error, { peerId });
    return false;
  }
  const now = Date.now();
  const sendBytes = channelFrames.reduce((sum, frame) => sum + frame.byteLength, 0);
  const bufferedAmount = Number(channel.bufferedAmount || 0);
  const projectedBufferedAmount = bufferedAmount + sendBytes;
  entry.maxRepairBufferedAmount = Math.max(
    toSafeInteger(entry.maxRepairBufferedAmount),
    projectedBufferedAmount
  );
  if (projectedBufferedAmount > owner.meshMaxBufferedAmount || meshParallelSendFull(owner, entry, sendBytes)) {
    owner.stats.meshBoundedRepairBackpressureRejects += 1;
    return false;
  }
  if (!takeMeshSeederBytes(owner, sendBytes)) return false;
  try {
    for (const frame of channelFrames) {
      channel.send(frame);
    }
  } catch (error) {
    owner.stats.meshBoundedRepairChannelErrors += 1;
    recordSdkError(owner, "mesh-bounded-repair-send-failed", error, { peerId });
    return false;
  }
  entry.framesSent = toSafeInteger(entry.framesSent) + channelFrames.length;
  entry.bytesSent = toSafeInteger(entry.bytesSent) + sendBytes;
  entry.repairFramesSent = toSafeInteger(entry.repairFramesSent) + channelFrames.length;
  entry.repairBytesSent = toSafeInteger(entry.repairBytesSent) + sendBytes;
  entry.firstSendAt = entry.firstSendAt || now;
  entry.lastSendAt = now;
  owner.stats.meshBoundedRepairPairsSent += 1;
  owner.stats.meshBoundedRepairFramesSent += channelFrames.length;
  owner.stats.meshBoundedRepairBytesSent += sendBytes;
  const frameCounter = options.forwarding ? "meshFramesForwarded" : "meshFramesSent";
  const byteCounter = options.forwarding ? "meshBytesForwarded" : "meshBytesSent";
  owner.stats[frameCounter] = toSafeInteger(owner.stats[frameCounter]) + channelFrames.length;
  owner.stats[byteCounter] = toSafeInteger(owner.stats[byteCounter]) + sendBytes;
  if (channelFrames.length > 1) {
    owner.stats.meshFramesFragmented += 1;
    owner.stats.meshFragmentsSent += channelFrames.length;
    owner.stats.meshFragmentBytesSent += sendBytes;
  }
  return true;
}

function trySendMeshExactRepairPair(owner, peerId, entry, frames, options = {}) {
  if (
    !owner
    || !entry
    || entry.closed
    || options.repair !== true
    || !isMeshDisposableLivePair(frames)
    || !meshPeerSupportsExactRepairLane(entry)
    || !entry.exactRepairChannel
    || entry.exactRepairChannel.readyState !== "open"
  ) {
    return null;
  }
  const channel = entry.exactRepairChannel;
  let channelFrames;
  try {
    const envelope = encodeMeshDisposableLiveEnvelope(frames[0], frames[1]);
    channelFrames = meshDataChannelFrames(owner, entry, envelope);
  } catch (error) {
    owner.stats.meshExactRepairChannelErrors += 1;
    recordSdkError(owner, "mesh-exact-repair-encode-failed", error, { peerId });
    return false;
  }
  const now = Date.now();
  const sendBytes = channelFrames.reduce((sum, frame) => sum + frame.byteLength, 0);
  const bufferedAmount = Number(channel.bufferedAmount || 0);
  const projectedBufferedAmount = bufferedAmount + sendBytes;
  const bufferedAmountLimit = Math.min(
    toSafeInteger(owner.meshMaxBufferedAmount) || DEFAULT_MESH_MAX_BUFFERED_AMOUNT,
    toSafeInteger(owner.meshRepairMaxBufferedAmount)
      || DEFAULT_MESH_REPAIR_MAX_BUFFERED_AMOUNT
  );
  entry.maxExactRepairBufferedAmount = Math.max(
    toSafeInteger(entry.maxExactRepairBufferedAmount),
    projectedBufferedAmount
  );
  if (projectedBufferedAmount > bufferedAmountLimit || meshParallelSendFull(owner, entry, sendBytes)) {
    owner.stats.meshExactRepairBackpressureRejects += 1;
    return false;
  }
  if (!takeMeshSeederBytes(owner, sendBytes)) return false;
  try {
    for (const frame of channelFrames) {
      channel.send(frame);
    }
  } catch (error) {
    owner.stats.meshExactRepairChannelErrors += 1;
    recordSdkError(owner, "mesh-exact-repair-send-failed", error, { peerId });
    return false;
  }
  entry.framesSent = toSafeInteger(entry.framesSent) + channelFrames.length;
  entry.bytesSent = toSafeInteger(entry.bytesSent) + sendBytes;
  entry.exactRepairFramesSent = toSafeInteger(entry.exactRepairFramesSent)
    + channelFrames.length;
  entry.exactRepairBytesSent = toSafeInteger(entry.exactRepairBytesSent) + sendBytes;
  entry.firstSendAt = entry.firstSendAt || now;
  entry.lastSendAt = now;
  owner.stats.meshExactRepairPairsSent += 1;
  owner.stats.meshExactRepairFramesSent += channelFrames.length;
  owner.stats.meshExactRepairBytesSent += sendBytes;
  const frameCounter = options.forwarding ? "meshFramesForwarded" : "meshFramesSent";
  const byteCounter = options.forwarding ? "meshBytesForwarded" : "meshBytesSent";
  owner.stats[frameCounter] = toSafeInteger(owner.stats[frameCounter]) + channelFrames.length;
  owner.stats[byteCounter] = toSafeInteger(owner.stats[byteCounter]) + sendBytes;
  if (channelFrames.length > 1) {
    owner.stats.meshFramesFragmented += 1;
    owner.stats.meshFragmentsSent += channelFrames.length;
    owner.stats.meshFragmentBytesSent += sendBytes;
  }
  return true;
}

function trySendMeshDisposableLivePair(owner, peerId, entry, frames, options = {}) {
  if (
    !owner
    || !owner.meshDisposableLiveLaneEnabled
    || !entry
    || entry.closed
    || !entry.startupSent
    || options.repair
    || !isMeshDisposableLivePair(frames)
    || !meshPeerSupportsDisposableLiveLane(entry)
    || !entry.liveChannel
    || entry.liveChannel.readyState !== "open"
  ) {
    return null;
  }
  const channel = entry.liveChannel;
  let envelope;
  let channelFrames;
  try {
    envelope = encodeMeshDisposableLiveEnvelope(frames[0], frames[1]);
    channelFrames = meshDataChannelFrames(owner, entry, envelope);
  } catch (error) {
    owner.stats.meshDisposableLiveEncodeFailures += 1;
    recordSdkError(owner, "mesh-disposable-live-encode-failed", error, { peerId });
    return false;
  }
  const now = Date.now();
  const sendBytes = channelFrames.reduce((sum, frame) => sum + frame.byteLength, 0);
  const bufferedAmount = Number(channel.bufferedAmount || 0);
  const projectedBufferedAmount = bufferedAmount + sendBytes;
  entry.maxLiveBufferedAmount = Math.max(
    toSafeInteger(entry.maxLiveBufferedAmount),
    projectedBufferedAmount
  );
  owner.stats.meshDisposableLiveMaxBufferedAmount = Math.max(
    toSafeInteger(owner.stats.meshDisposableLiveMaxBufferedAmount),
    entry.maxLiveBufferedAmount
  );
  if (projectedBufferedAmount > owner.meshDisposableLiveMaxBufferedAmount || meshParallelSendFull(owner, entry, sendBytes)) {
    owner.stats.meshDisposableLiveBackpressureDrops += 1;
    owner.stats.meshDisposableLivePairsDropped += 1;
    owner.stats.meshDisposableLiveBytesDropped += envelope.byteLength;
    return false;
  }
  if (!takeMeshSeederBytes(owner, sendBytes)) return false;
  try {
    for (const frame of channelFrames) {
      channel.send(frame);
    }
  } catch {
    owner.stats.meshDisposableLiveSendFailures += 1;
    return false;
  }
  entry.framesSent = toSafeInteger(entry.framesSent) + channelFrames.length;
  entry.bytesSent = toSafeInteger(entry.bytesSent) + sendBytes;
  entry.liveFramesSent = toSafeInteger(entry.liveFramesSent) + channelFrames.length;
  entry.liveBytesSent = toSafeInteger(entry.liveBytesSent) + sendBytes;
  entry.firstSendAt = entry.firstSendAt || now;
  entry.lastSendAt = now;
  owner.stats.meshDisposableLivePairsSent += 1;
  owner.stats.meshDisposableLiveFramesSent += channelFrames.length;
  owner.stats.meshDisposableLiveBytesSent += sendBytes;
  const frameCounter = options.forwarding ? "meshFramesForwarded" : "meshFramesSent";
  const byteCounter = options.forwarding ? "meshBytesForwarded" : "meshBytesSent";
  owner.stats[frameCounter] = toSafeInteger(owner.stats[frameCounter]) + channelFrames.length;
  owner.stats[byteCounter] = toSafeInteger(owner.stats[byteCounter]) + sendBytes;
  if (channelFrames.length > 1) {
    owner.stats.meshFramesFragmented += 1;
    owner.stats.meshFragmentsSent += channelFrames.length;
    owner.stats.meshFragmentBytesSent += sendBytes;
  }
  return true;
}

function meshDisposableLiveChannelOptions(owner) {
  const options = { ordered: false };
  if (owner && owner.meshDisposableLiveMaxRetransmits !== null) {
    options.maxRetransmits = owner.meshDisposableLiveMaxRetransmits;
  } else {
    options.maxPacketLifeTime = owner
      ? owner.meshDisposableLiveMaxPacketLifeTimeMs
      : DEFAULT_MESH_DISPOSABLE_LIVE_MAX_PACKET_LIFETIME_MS;
  }
  return options;
}

function ensureMeshDisposableLiveChannel(owner, peerId, entry) {
  if (
    !owner
    || !owner.meshDisposableLiveLaneEnabled
    || !entry
    || entry.closed
    || entry.direction !== "outbound"
    || !entry.pc
    || entry.liveChannel
    || !meshPeerSupportsDisposableLiveLane(entry)
  ) {
    return false;
  }
  try {
    const channel = entry.pc.createDataChannel(
      MESH_DISPOSABLE_LIVE_CHANNEL_LABEL,
      meshDisposableLiveChannelOptions(owner)
    );
    attachMeshDisposableLiveChannel(owner, peerId, entry, channel);
    return true;
  } catch (error) {
    owner.stats.meshDisposableLiveChannelErrors += 1;
    owner.emitter.emit("mesh-live-lane-error", {
      peerId,
      phase: "setup",
      message: String(error && error.message || error)
    });
    return false;
  }
}

function ensureMeshBoundedRepairChannel(owner, peerId, entry) {
  if (
    !owner
    || !owner.meshLiveAssistEnabled
    || !entry
    || entry.closed
    || entry.direction !== "outbound"
    || !entry.pc
    || entry.repairChannel
    || !meshPeerSupportsLiveAssist(entry)
  ) {
    return false;
  }
  try {
    const channel = entry.pc.createDataChannel(
      MESH_BOUNDED_REPAIR_CHANNEL_LABEL,
      {
        ordered: false,
        // A fully reliable SCTP stream retains cancelled live ranges until
        // delivery and can accumulate seconds of stale transport debt under
        // loss. Signed exact-repair already restores an expired pair, so keep
        // this independent catch-up stream bounded in time as well as order.
        maxPacketLifeTime: DEFAULT_MESH_DISPOSABLE_LIVE_MAX_PACKET_LIFETIME_MS
      }
    );
    attachMeshBoundedRepairChannel(owner, peerId, entry, channel);
    return true;
  } catch (error) {
    owner.stats.meshBoundedRepairChannelErrors += 1;
    owner.emitter.emit("mesh-repair-lane-error", {
      peerId,
      phase: "setup",
      message: String(error && error.message || error)
    });
    return false;
  }
}

function ensureMeshExactRepairChannel(owner, peerId, entry) {
  if (
    !owner
    || !entry
    || entry.closed
    || entry.direction !== "outbound"
    || !entry.pc
    || entry.exactRepairChannel
    || !meshPeerSupportsExactRepairLane(entry)
  ) {
    return false;
  }
  try {
    const channel = entry.pc.createDataChannel(
      MESH_EXACT_REPAIR_CHANNEL_LABEL,
      { ordered: false }
    );
    attachMeshExactRepairChannel(owner, peerId, entry, channel);
    return true;
  } catch (error) {
    owner.stats.meshExactRepairChannelErrors += 1;
    owner.emitter.emit("mesh-exact-repair-lane-error", {
      peerId,
      phase: "setup",
      message: String(error && error.message || error)
    });
    return false;
  }
}

function snapshotMeshSourceRequestPeerStats(sourceRequestPeers, now = Date.now()) {
  const peers = [];
  if (!sourceRequestPeers || typeof sourceRequestPeers.entries !== "function") {
    return peers;
  }
  for (const [peerId, entry] of sourceRequestPeers.entries()) {
    const lastRequestSourceHealth = sourceRequestHealthSnapshot(entry && entry.lastRequestSourceHealth);
    peers.push({
      peerId: String(peerId || ""),
      received: toSafeInteger(entry && entry.received),
      accepted: toSafeInteger(entry && entry.accepted),
      rejected: toSafeInteger(entry && entry.rejected),
      acceptancesByReason: cloneNumericCounters(entry && entry.acceptancesByReason),
      rejectionsByReason: cloneNumericCounters(entry && entry.rejectionsByReason),
      lastDecision: String((entry && entry.lastDecision) || ""),
      lastReason: String((entry && entry.lastReason) || ""),
      lastRequestReason: String((entry && entry.lastRequestReason) || ""),
      lastRequestId: String((entry && entry.lastRequestId) || ""),
      lastRequestSentAt: toSafeInteger(entry && entry.lastRequestSentAt),
      lastRequestReceivedAt: toSafeInteger(entry && entry.lastRequestReceivedAt),
      lastRequestTransitMs: finiteNumberOrNull(entry && entry.lastRequestTransitMs),
      lastSourcePeerId: String((entry && entry.lastSourcePeerId) || ""),
      lastChunkAgeMs: toSafeInteger(entry && entry.lastChunkAgeMs),
      lastRequestedChunksReceived: toSafeInteger(entry && entry.lastRequestedChunksReceived),
      lastRequestSourceHealth,
      lastRequestHealthPolicyDecision: String((entry && entry.lastRequestHealthPolicyDecision) || ""),
      lastRequestHealthPolicyReason: String((entry && entry.lastRequestHealthPolicyReason) || ""),
      replacedPeerId: String((entry && entry.replacedPeerId) || ""),
      lastDecisionAt: toSafeInteger(entry && entry.lastDecisionAt),
      lastDecisionAgeMs: ageMs(entry && entry.lastDecisionAt, now),
      statsAt: now
    });
  }
  peers.sort((a, b) => a.peerId.localeCompare(b.peerId));
  return peers;
}

function snapshotViewerSourceHealth(input) {
  const stats = input && input.stats ? input.stats : {};
  const now = toSafeInteger(input && input.now) || Date.now();
  const pathType = normalizeSourcePathType(stats.lastSourcePathType || "", "");
  const sourcePeerId = String(stats.lastSourcePeerId || "");
  const publisherPeerId = String((input && input.meshPublisherPeerId) || "");
  const lastChunkAt = toSafeInteger(input && input.lastChunkAt);
  const lastChunkAgeMs = ageMs(lastChunkAt, now);
  const minStaleMs = toSafeInteger(input && input.meshSourceRequestMinStaleMs);
  const lastRequestAt = toSafeInteger(input && input.lastMeshSourceRequestAt);
  const cooldownMs = toSafeInteger(input && input.meshSourceRequestCooldownMs);
  const cooldownUntil = lastRequestAt && cooldownMs ? lastRequestAt + cooldownMs : 0;
  const pendingUntil = toSafeInteger(input && input.meshSourceRequestPendingUntil);
  const sourceRequestPendingMs = pendingUntil > now ? pendingUntil - now : 0;
  const sourceRequestCooldownRemainingMs = cooldownUntil > now ? cooldownUntil - now : 0;
  const isPeerSource = isPeerAssistedSourcePathType(pathType);
  const isPublisherSource = Boolean(publisherPeerId && sourcePeerId === publisherPeerId);
  const isDownstreamPeerSource = Boolean(isPeerSource && !isPublisherSource && !(input && input.meshForwardingEnabled));
  const downstreamGraceMs = isDownstreamPeerSource
    ? toSafeInteger(input && input.meshSourceRequestDownstreamGraceMs)
    : 0;
  const requiredStaleMs = minStaleMs + downstreamGraceMs;
  const isStaleForSourceRequest =
    lastChunkAgeMs !== null && requiredStaleMs > 0 && lastChunkAgeMs >= requiredStaleMs;
  const sourceSwitchTimeline = Array.isArray(stats.sourceSwitchTimeline) ? stats.sourceSwitchTimeline : [];
  const lastSourceSwitch = sourceSwitchTimeline.length
    ? { ...sourceSwitchTimeline[sourceSwitchTimeline.length - 1] }
    : null;
  let sourceRequestBlockReason = "";
  if (!input || !input.meshEnabled) {
    sourceRequestBlockReason = "mesh-disabled";
  } else if (!input.meshSourceRequestsEnabled) {
    sourceRequestBlockReason = "source-requests-disabled";
  } else if (!input.connected) {
    sourceRequestBlockReason = "not-connected";
  } else if (sourceRequestPendingMs > 0) {
    sourceRequestBlockReason = "pending";
  } else if (!publisherPeerId) {
    sourceRequestBlockReason = "missing-publisher";
  } else if (!sourcePeerId) {
    sourceRequestBlockReason = "missing-source";
  } else if (sourcePeerId === publisherPeerId) {
    sourceRequestBlockReason = "already-publisher-source";
  } else if (!isPeerSource) {
    sourceRequestBlockReason = "non-peer-source";
  } else if (!isStaleForSourceRequest) {
    sourceRequestBlockReason = "not-stale";
  } else if (sourceRequestCooldownRemainingMs > 0) {
    sourceRequestBlockReason = "cooldown";
  }

  return {
    hasSource: toSafeInteger(stats.chunksReceived) > 0,
    pathType,
    sourcePeerId,
    publisherPeerId,
    isPeerSource,
    isPublisherSource,
    chunksReceived: toSafeInteger(stats.chunksReceived),
    bytesReceived: toSafeInteger(stats.bytesReceived),
    sourceTotalChunks: toSafeInteger(stats.sourceTotalChunks),
    sourcePeerChunks: toSafeInteger(stats.sourcePeerChunks),
    sourceServerChunks: toSafeInteger(stats.sourceServerChunks),
    sourceRelayPeerChunks: toSafeInteger(stats.sourceRelayPeerChunks),
    sourceUnknownChunks: toSafeInteger(stats.sourceUnknownChunks),
    sourcePeerRatio: Number.isFinite(Number(stats.sourcePeerRatio)) ? Number(stats.sourcePeerRatio) : 0,
    sourceServerRatio: Number.isFinite(Number(stats.sourceServerRatio)) ? Number(stats.sourceServerRatio) : 0,
    sourceRelayPeerRatio: Number.isFinite(Number(stats.sourceRelayPeerRatio)) ? Number(stats.sourceRelayPeerRatio) : 0,
    sourceSwitches: toSafeInteger(stats.sourceSwitches),
    sourceRouteHoldMs: toSafeInteger(stats.meshSourceRouteHoldMs),
    sourceRouteSuppressedChunks: toSafeInteger(stats.meshSourceRouteSuppressedChunks),
    lastSourceSwitch,
    lastChunkAt,
    lastChunkAgeMs,
    sourceRequestMinStaleMs: minStaleMs,
    sourceRequestRequiredStaleMs: requiredStaleMs,
    sourceRequestDownstreamGraceMs: downstreamGraceMs,
    isDownstreamPeerSource,
    isStaleForSourceRequest,
    sourceRequestPending: sourceRequestPendingMs > 0,
    sourceRequestPendingMs,
    sourceRequestCooldownRemainingMs,
    sourceRequestDecision: sourceRequestBlockReason ? "blocked" : "eligible",
    sourceRequestBlockReason,
    canRequestPublisherSource: !sourceRequestBlockReason
  };
}

const SOURCE_DECISION_PEER_PREFERENCE_SCORE_MARGIN = 500;

function sourceDecisionEntry(candidate, rank = null, selectedRole = "") {
  const pathType = normalizeSourcePathType(candidate && candidate.pathType, "unknown");
  const score = Number(candidate && candidate.score);
  return {
    id: String((candidate && candidate.id) || ""),
    pathType,
    eligible: Boolean(candidate && candidate.eligible),
    reason: String((candidate && candidate.reason) || ""),
    score: Number.isFinite(score) ? score : null,
    trustTier: String((candidate && candidate.trustTier) || ""),
    trusted: !(candidate && candidate.trusted === false),
    latencyMs: toSafeInteger(candidate && candidate.latencyMs),
    jitterMs: toSafeInteger(candidate && candidate.jitterMs),
    lossRate: Math.max(0, Math.min(1, Number(candidate && candidate.lossRate) || 0)),
    decodeBacklogMs: toSafeInteger(candidate && candidate.decodeBacklogMs),
    bufferedAmountBytes: toSafeInteger(candidate && candidate.bufferedAmountBytes),
    recentFailures: toSafeInteger(candidate && candidate.recentFailures),
    capacityScore: Math.max(0, Math.min(1, Number(candidate && candidate.capacityScore) || 0)),
    fallbackPressureRatio: Math.max(0, Math.min(1, Number(candidate && candidate.fallbackPressureRatio) || 0)),
    candidatePairDirectness: String((candidate && candidate.candidatePairDirectness) || "unknown"),
    nearbyDirect: Boolean(candidate && candidate.nearbyDirect),
    selectedCandidatePairRttMs: finiteNumberOrNull(candidate && candidate.selectedCandidatePairRttMs),
    updatedAtMs: toSafeInteger(candidate && candidate.updatedAtMs),
    ageMs: toSafeInteger(candidate && candidate.ageMs),
    rank,
    selectedRole
  };
}

function sourceDecisionScore(candidate) {
  if (!candidate || !candidate.eligible) {
    return Number.POSITIVE_INFINITY;
  }
  const pathType = normalizeSourcePathType(candidate.pathType, "unknown");
  let score = toSafeInteger(candidate.latencyMs);
  score += toSafeInteger(candidate.jitterMs) * 2;
  score += Math.round(Math.max(0, Math.min(1, Number(candidate.lossRate) || 0)) * 1200);
  score += toSafeInteger(candidate.decodeBacklogMs);
  score += Math.ceil(toSafeInteger(candidate.bufferedAmountBytes) / 16384);
  score += toSafeInteger(candidate.recentFailures) * 250;
  score += Math.round(Math.max(0, Math.min(1, Number(candidate.fallbackPressureRatio) || 0)) * 80);
  score -= Math.round(Math.max(0, Math.min(1, Number(candidate.capacityScore) || 0)) * 100);
  if (candidate.trusted === false) {
    score += 1000;
  }
  if (candidate.trustTier === "origin") {
    score -= 300;
  } else if (candidate.trustTier === "promoted-peer") {
    score -= 150;
  } else if (candidate.trustTier === "trusted-seeder") {
    score -= 120;
  }
  if (pathType === "chunkcast-ws") {
    score += 250;
  } else if (pathType === "relay-peer") {
    score += 80;
  }
  if (candidate.candidatePairDirectness === "relay-involved") {
    score += 80;
  } else if (candidate.candidatePairDirectness === "host-host") {
    score -= 40;
  }
  if (candidate.nearbyDirect === true) {
    score -= 80;
  }
  return score;
}

function sourceDecisionCurrentCandidate(health) {
  if (!health || !health.hasSource) {
    return null;
  }
  const pathType = normalizeSourcePathType(health.pathType, "unknown");
  const sourcePeerId = String(health.sourcePeerId || "").trim();
  const id = isPeerAssistedSourcePathType(pathType)
    ? sourcePeerId || "current-peer-source"
    : "server-fallback";
  const stale = Boolean(health.isStaleForSourceRequest);
  const peerAssistedRatio = sourcePeerAssistedRatio(health);
  const fallbackPressureRatio = Math.max(0, Math.min(
    1,
    (Number(health.sourceServerRatio) || 0) + (Number(health.sourceRelayPeerRatio) || 0)
  ));
  return {
    id,
    pathType,
    eligible: Boolean(id && pathType !== "unknown" && !stale),
    reason: stale ? "stale" : id && pathType !== "unknown" ? "" : "missing-source",
    trustTier: health.isPublisherSource ? "origin" : isPeerAssistedSourcePathType(pathType) ? "promoted-peer" : "",
    trusted: true,
    latencyMs: health.lastChunkAgeMs === null ? 0 : Math.min(5000, toSafeInteger(health.lastChunkAgeMs)),
    capacityScore: peerAssistedRatio,
    fallbackPressureRatio,
    updatedAtMs: 0,
    ageMs: health.lastChunkAgeMs === null ? 0 : toSafeInteger(health.lastChunkAgeMs)
  };
}

function sourceDecisionPublisherCandidate(health) {
  const sourceHealth = health || {};
  const publisherPeerId = String(sourceHealth.publisherPeerId || "").trim();
  if (!publisherPeerId || sourceHealth.isPublisherSource) {
    return null;
  }
  const current = sourceDecisionCurrentCandidate(sourceHealth);
  const needsRecovery = Boolean(
    sourceHealth.canRequestPublisherSource
    || sourceHealth.isStaleForSourceRequest
    || (current && !current.eligible)
  );
  if (!needsRecovery) {
    return null;
  }
  return {
    id: publisherPeerId,
    pathType: "peer-datachannel",
    eligible: true,
    reason: "",
    trustTier: "origin",
    trusted: true,
    latencyMs: 30,
    capacityScore: 1,
    updatedAtMs: 0,
    ageMs: 0
  };
}

function sourceDecisionPeerStatsDetails(peerStats, peerId) {
  const id = String(peerId || "").trim();
  if (!id || !Array.isArray(peerStats)) {
    return null;
  }
  for (const peer of peerStats) {
    if (String(peer && peer.peerId || "").trim() !== id) {
      continue;
    }
    const selectedPair = peer
      && peer.iceDiagnostics
      && peer.iceDiagnostics.selectedCandidatePair
      && typeof peer.iceDiagnostics.selectedCandidatePair === "object"
      ? peer.iceDiagnostics.selectedCandidatePair
      : null;
    const rttMs = finiteNumberOrNull(selectedPair && selectedPair.currentRoundTripTimeMs);
    const candidatePairDirectness = String(peer && peer.candidatePairDirectness || "").trim()
      || selectedCandidatePairDirectness(selectedPair);
    return {
      candidatePairDirectness,
      nearbyDirect: peer && peer.nearbyDirect === true
        ? true
        : selectedCandidatePairNearbyDirect(selectedPair),
      selectedCandidatePairRttMs: rttMs,
      fallbackPressureRatio: peer && peer.rtcFallbackActive ? 1 : 0
    };
  }
  return null;
}

function enrichSourceDecisionCandidateWithPeerStats(candidate, peerStats) {
  if (!candidate || !isPeerAssistedSourcePathType(candidate.pathType)) {
    return candidate;
  }
  const peerDetails = sourceDecisionPeerStatsDetails(peerStats, candidate.id);
  if (!peerDetails) {
    return candidate;
  }
  return {
    ...candidate,
    candidatePairDirectness: peerDetails.candidatePairDirectness,
    nearbyDirect: peerDetails.nearbyDirect,
    selectedCandidatePairRttMs: peerDetails.selectedCandidatePairRttMs,
    fallbackPressureRatio: Math.max(
      Math.max(0, Math.min(1, Number(candidate.fallbackPressureRatio) || 0)),
      peerDetails.fallbackPressureRatio
    )
  };
}

function sourceDecisionPeerCandidatesFromStats(peerStats, health) {
  if (!Array.isArray(peerStats) || peerStats.length === 0) {
    return [];
  }
  const sourceHealth = health || {};
  const currentSourcePeerId = String(sourceHealth.sourcePeerId || "").trim();
  const freshnessBudgetMs = Math.max(
    1000,
    toSafeInteger(sourceHealth.sourceRequestRequiredStaleMs)
    || toSafeInteger(sourceHealth.sourceRequestMinStaleMs)
    || 5000
  );
  const candidates = [];
  for (const peer of peerStats) {
    const peerId = String(peer && peer.peerId || "").trim();
    if (!peerId || peerId === currentSourcePeerId) {
      continue;
    }
    const channelState = String(peer && peer.channelState || "").trim().toLowerCase();
    const connectionState = String(peer && peer.connectionState || "").trim().toLowerCase();
    const iceConnectionState = String(peer && peer.iceConnectionState || "").trim().toLowerCase();
    if (channelState && channelState !== "open") {
      continue;
    }
    if (connectionState === "failed" || connectionState === "closed" || connectionState === "disconnected") {
      continue;
    }
    if (iceConnectionState === "failed" || iceConnectionState === "closed" || iceConnectionState === "disconnected") {
      continue;
    }
    if (toSafeInteger(peer && peer.framesReceived) < 1 || toSafeInteger(peer && peer.bytesReceived) < 1) {
      continue;
    }
    const lastReceiveAgeMs = peer && peer.lastReceiveAgeMs === null
      ? null
      : toSafeInteger(peer && peer.lastReceiveAgeMs);
    if (lastReceiveAgeMs === null || lastReceiveAgeMs > freshnessBudgetMs) {
      continue;
    }
    const trustTier = normalizePeerTrustTier(
      peer && (peer.sourceTrustTier || peer.trustTier),
      PEER_TRUST_TIERS.CANDIDATE_PEER
    );
    if (trustTier === PEER_TRUST_TIERS.QUARANTINED_PEER) {
      continue;
    }
    const selectedPair = peer
      && peer.iceDiagnostics
      && peer.iceDiagnostics.selectedCandidatePair
      && typeof peer.iceDiagnostics.selectedCandidatePair === "object"
      ? peer.iceDiagnostics.selectedCandidatePair
      : null;
    const rttMs = finiteNumberOrNull(selectedPair && selectedPair.currentRoundTripTimeMs);
    const candidatePairDirectness = String(peer && peer.candidatePairDirectness || "").trim()
      || selectedCandidatePairDirectness(selectedPair);
    const nearbyDirect = peer && peer.nearbyDirect === true
      ? true
      : selectedCandidatePairNearbyDirect(selectedPair);
    const sendSuccessRatio = Number(peer && peer.sendSuccessRatio);
    const byteSendSuccessRatio = Number(peer && peer.byteSendSuccessRatio);
    const capacityScore = Math.max(0, Math.min(
      1,
      Number.isFinite(byteSendSuccessRatio)
        ? byteSendSuccessRatio
        : Number.isFinite(sendSuccessRatio)
          ? sendSuccessRatio
          : 0.5
    ));
    candidates.push({
      id: peerId,
      pathType: normalizeSourcePathType(
        peer && (peer.sourcePathType || (peer.rtcFallbackActive ? "relay-peer" : "peer-datachannel")),
        "peer-datachannel"
      ),
      eligible: true,
      reason: "",
      trustTier,
      trusted: true,
      latencyMs: rttMs === null ? lastReceiveAgeMs : rttMs,
      jitterMs: 0,
      lossRate: 0,
      decodeBacklogMs: 0,
      bufferedAmountBytes: toSafeInteger(peer && peer.bufferedAmount),
      recentFailures: toSafeInteger(peer && peer.framesDropped)
        + toSafeInteger(peer && peer.backpressureEvents),
      capacityScore,
      fallbackPressureRatio: peer && peer.rtcFallbackActive ? 1 : 0,
      candidatePairDirectness,
      nearbyDirect,
      selectedCandidatePairRttMs: rttMs,
      updatedAtMs: toSafeInteger(peer && peer.lastReceiveAt),
      ageMs: lastReceiveAgeMs
    });
  }
  return candidates;
}

function snapshotViewerSourceDecision(health, options = {}) {
  const candidates = [];
  const current = enrichSourceDecisionCandidateWithPeerStats(
    sourceDecisionCurrentCandidate(health),
    options.peerStats
  );
  if (current) {
    candidates.push(current);
  }
  const publisher = enrichSourceDecisionCandidateWithPeerStats(
    sourceDecisionPublisherCandidate(health || {}),
    options.peerStats
  );
  if (publisher) {
    candidates.push(publisher);
  }
  for (const candidate of sourceDecisionPeerCandidatesFromStats(options.peerStats, health || {})) {
    candidates.push(candidate);
  }
  candidates.push({
    id: "server-fallback",
    pathType: "chunkcast-ws",
    eligible: true,
    reason: "",
    trusted: true,
    latencyMs: 100,
    capacityScore: 1,
    updatedAtMs: 0,
    ageMs: 0
  });

  const deduped = [];
  const seen = new Set();
  for (const candidate of candidates) {
    const id = String(candidate.id || "").trim();
    const pathType = normalizeSourcePathType(candidate.pathType, "unknown");
    const key = `${id}:${pathType}`;
    if (!id || seen.has(key)) {
      continue;
    }
    seen.add(key);
    deduped.push({
      ...candidate,
      id,
      pathType,
      score: sourceDecisionScore(candidate)
    });
  }

  const eligibleByScore = deduped
    .filter((candidate) => candidate.eligible)
    .sort((a, b) => {
      return a.score - b.score || a.id.localeCompare(b.id);
    });
  const peerCandidates = eligibleByScore.filter((candidate) => isPeerAssistedSourcePathType(candidate.pathType));
  const nonPeerCandidates = eligibleByScore.filter((candidate) => !isPeerAssistedSourcePathType(candidate.pathType));
  const bestOverall = eligibleByScore[0] || null;
  const bestPeer = peerCandidates[0] || null;
  let peerPreferenceApplied = false;
  let peerPreferenceBypassed = false;
  let peerPreferenceBypassReason = "";
  let eligible = eligibleByScore;
  if (bestPeer) {
    if (
      !bestOverall ||
      isPeerAssistedSourcePathType(bestOverall.pathType) ||
      bestPeer.score <= bestOverall.score + SOURCE_DECISION_PEER_PREFERENCE_SCORE_MARGIN
    ) {
      eligible = peerCandidates.concat(nonPeerCandidates);
      peerPreferenceApplied = true;
    } else {
      peerPreferenceBypassed = true;
      peerPreferenceBypassReason = "peer-score-margin";
    }
  }
  const primary = eligible[0] || null;
  const standby = eligible.filter((candidate) => !primary || candidate.id !== primary.id).slice(0, 2);
  const standbyKeys = new Set(standby.map((candidate) => `${candidate.id}:${candidate.pathType}`));
  const ranked = eligible.map((candidate, rank) => sourceDecisionEntry(
    candidate,
    rank,
    primary && candidate.id === primary.id && candidate.pathType === primary.pathType
      ? "primary"
      : standbyKeys.has(`${candidate.id}:${candidate.pathType}`)
        ? "standby"
        : ""
  ));
  const blocked = deduped
    .filter((candidate) => !candidate.eligible)
    .map((candidate) => sourceDecisionEntry(candidate))
    .sort((a, b) => a.reason.localeCompare(b.reason) || a.id.localeCompare(b.id));

  return {
    mode: "report-only",
    origin: "viewer-runtime",
    peerPreferred: true,
    peerPreferenceApplied,
    peerPreferenceBypassed,
    peerPreferenceBypassReason,
    peerPreferenceScoreMargin: SOURCE_DECISION_PEER_PREFERENCE_SCORE_MARGIN,
    bestPeerScore: bestPeer ? bestPeer.score : null,
    bestOverallScore: bestOverall ? bestOverall.score : null,
    sourceCount: deduped.length,
    eligibleCount: ranked.length,
    blockedCount: blocked.length,
    primary: ranked.find((entry) => entry.selectedRole === "primary") || null,
    standby: ranked.filter((entry) => entry.selectedRole === "standby"),
    ranked,
    blocked,
    contributionStats: {
      totalChunks: toSafeInteger(health && health.sourceTotalChunks),
      peerChunks: toSafeInteger(health && health.sourcePeerChunks),
      relayPeerChunks: toSafeInteger(health && health.sourceRelayPeerChunks),
      serverChunks: toSafeInteger(health && health.sourceServerChunks),
      peerAssistedChunks: sourcePeerAssistedChunks(health),
      peerAssistedRatio: sourcePeerAssistedRatio(health)
    }
  };
}

function snapshotTimeRanges(ranges) {
  if (!ranges || !Number.isFinite(Number(ranges.length)) || Number(ranges.length) <= 0) {
    return [];
  }
  if (typeof ranges.start !== "function" || typeof ranges.end !== "function") {
    return [];
  }
  const output = [];
  const length = Math.min(Number(ranges.length), 16);
  for (let i = 0; i < length; i += 1) {
    try {
      const start = finiteNumberOrNull(ranges.start(i));
      const end = finiteNumberOrNull(ranges.end(i));
      if (start === null || end === null || end < start) {
        continue;
      }
      output.push({ start, end });
    } catch {
      // TimeRanges can throw if the underlying media state changes mid-read.
    }
  }
  return output;
}

function bufferedWindowAtTime(ranges, currentTime) {
  if (!Number.isFinite(Number(currentTime))) {
    return {
      bufferedAheadMs: null,
      bufferedBehindMs: null
    };
  }
  for (const range of ranges) {
    if (currentTime >= range.start && currentTime <= range.end) {
      return {
        bufferedAheadMs: Math.round(Math.max(0, range.end - currentTime) * 1000),
        bufferedBehindMs: Math.round(Math.max(0, currentTime - range.start) * 1000)
      };
    }
  }
  return {
    bufferedAheadMs: 0,
    bufferedBehindMs: 0
  };
}

function snapshotViewerPlaybackStats(input = {}) {
  const videoElement = input.videoElement || null;
  const mediaSource = input.mediaSource || null;
  const sourceBuffer = input.sourceBuffer || null;
  const videoError = videoElement && videoElement.error ? videoElement.error : null;
  const bufferedRanges = snapshotTimeRanges(videoElement && videoElement.buffered);
  const seekableRanges = snapshotTimeRanges(videoElement && videoElement.seekable);
  const currentTime = finiteNumberOrNull(videoElement && videoElement.currentTime);
  const bufferWindow = bufferedWindowAtTime(bufferedRanges, currentTime);

  return {
    hasVideoElement: Boolean(videoElement),
    hasMediaSource: Boolean(mediaSource),
    mediaSourceType: String(input.mediaSourceType || ""),
    mediaSourceReadyState: mediaSource && typeof mediaSource.readyState === "string"
      ? mediaSource.readyState
      : "",
    hasSourceBuffer: Boolean(sourceBuffer),
    sourceBufferUpdating: Boolean(sourceBuffer && sourceBuffer.updating),
    sourceBufferMode: sourceBuffer && typeof sourceBuffer.mode === "string" ? sourceBuffer.mode : "",
    videoReadyState: videoElement ? toSafeInteger(videoElement.readyState) : 0,
    videoNetworkState: videoElement ? toSafeInteger(videoElement.networkState) : 0,
    videoErrorCode: videoError ? toSafeInteger(videoError.code) : 0,
    videoErrorMessage: videoError ? String(videoError.message || "") : "",
    paused: videoElement ? Boolean(videoElement.paused) : true,
    ended: videoElement ? Boolean(videoElement.ended) : false,
    currentTime,
    duration: finiteNumberOrNull(videoElement && videoElement.duration),
    playbackRate: finiteNumberOrNull(videoElement && videoElement.playbackRate),
    bufferedRanges,
    seekableRanges,
    bufferedAheadMs: bufferWindow.bufferedAheadMs,
    bufferedBehindMs: bufferWindow.bufferedBehindMs,
    queueLength: Array.isArray(input.chunkQueue) ? input.chunkQueue.length : 0,
    queuedBytes: toSafeInteger(input.queuedBytes),
    recovering: Boolean(input.recoveringPlayback),
    waitingForInitSegment: Boolean(input.waitingForInitSegment),
    playbackGeneration: toSafeInteger(input.playbackGeneration)
  };
}

function clonePlaybackSyncDecision(decision) {
  if (!decision || typeof decision !== "object") {
    return null;
  }
  return {
    ...decision,
    applyResult: decision.applyResult && typeof decision.applyResult === "object"
      ? { ...decision.applyResult }
      : null,
    controller: decision.controller && typeof decision.controller === "object"
      ? { ...decision.controller }
      : null,
    playback: decision.playback && typeof decision.playback === "object"
      ? {
          ...decision.playback,
          bufferedRanges: Array.isArray(decision.playback.bufferedRanges)
            ? decision.playback.bufferedRanges.map((range) => ({ ...range }))
            : [],
          seekableRanges: Array.isArray(decision.playback.seekableRanges)
            ? decision.playback.seekableRanges.map((range) => ({ ...range }))
            : []
        }
      : null
  };
}

function clonePlaybackDiagnosticEvent(event) {
  if (!event || typeof event !== "object") {
    return null;
  }
  return {
    type: String(event.type || ""),
    at: toSafeInteger(event.at),
    reason: String(event.reason || ""),
    message: String(event.message || ""),
    action: String(event.action || ""),
    startupReplayRequested: Boolean(event.startupReplayRequested),
    cachedInitChunks: toSafeInteger(event.cachedInitChunks),
    cachedInitBytes: toSafeInteger(event.cachedInitBytes),
    sourcePathType: String(event.sourcePathType || ""),
    sourcePeerId: String(event.sourcePeerId || ""),
    publisherPeerId: String(event.publisherPeerId || ""),
    chunksReceived: toSafeInteger(event.chunksReceived),
    bytesReceived: toSafeInteger(event.bytesReceived),
    sourcePeerChunks: toSafeInteger(event.sourcePeerChunks),
    sourceRelayPeerChunks: toSafeInteger(event.sourceRelayPeerChunks),
    sourceServerChunks: toSafeInteger(event.sourceServerChunks),
    segmentGeneration: toSafeInteger(event.segmentGeneration),
    playbackGeneration: toSafeInteger(event.playbackGeneration),
    lastChunkAgeMs: event.lastChunkAgeMs === null ? null : toSafeInteger(event.lastChunkAgeMs),
    waitingForInitSegment: Boolean(event.waitingForInitSegment),
    queueLength: toSafeInteger(event.queueLength),
    queuedBytes: toSafeInteger(event.queuedBytes),
    hasMediaSource: Boolean(event.hasMediaSource),
    mediaSourceType: String(event.mediaSourceType || ""),
    mediaSourceReadyState: String(event.mediaSourceReadyState || ""),
    hasSourceBuffer: Boolean(event.hasSourceBuffer),
    sourceBufferUpdating: Boolean(event.sourceBufferUpdating),
    videoReadyState: toSafeInteger(event.videoReadyState),
    videoNetworkState: toSafeInteger(event.videoNetworkState),
    videoErrorCode: toSafeInteger(event.videoErrorCode),
    videoErrorMessage: String(event.videoErrorMessage || ""),
    currentTime: finiteNumberOrNull(event.currentTime),
    bufferedAheadMs: event.bufferedAheadMs === null ? null : toSafeInteger(event.bufferedAheadMs),
    bufferedBehindMs: event.bufferedBehindMs === null ? null : toSafeInteger(event.bufferedBehindMs)
  };
}

function fixedHash32(input) {
  const bytes = toUint8(input);
  if (bytes.length === 32) {
    return bytes;
  }
  const out = new Uint8Array(32);
  out.set(bytes.subarray(0, 32), 0);
  return out;
}

function bytesEqual(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array) || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= (a[i] ^ b[i]);
  }
  return diff === 0;
}

function copyFrameBytes(frame) {
  if (frame instanceof Uint8Array) {
    return frame.slice();
  }
  if (frame instanceof ArrayBuffer) {
    return new Uint8Array(frame).slice();
  }
  if (ArrayBuffer.isView(frame)) {
    return new Uint8Array(frame.buffer, frame.byteOffset, frame.byteLength).slice();
  }
  return null;
}

function resetMeshStartupReplayCache(owner) {
  owner.meshStartupReplayFrames = [];
  owner.meshStartupReplayBytes = 0;
  owner.meshStartupReplayBaseFrameCount = 0;
  owner.meshStartupReplayNeedsBoundary = false;
  owner.meshStartupMediaInfo = null;
}

function meshStartupReplayIsSigned(owner) {
  return Boolean(
    owner
    && (
      owner.signingEnabled === true
      || (owner.signChunks === true && owner.signingContext)
    )
  );
}

function setMeshStartupReplayBase(owner) {
  resetMeshStartupReplayCache(owner);
  const frames = [];
  if (owner.lastHeaderFrame) {
    frames.push(owner.lastHeaderFrame);
  }
  if (Array.isArray(owner.lastInitFrames)) {
    for (const frame of owner.lastInitFrames) {
      frames.push(frame);
    }
  }
  for (const frame of frames) {
    appendMeshStartupReplayFrame(owner, frame, { base: true });
  }
  owner.meshStartupReplayBaseFrameCount = owner.meshStartupReplayFrames.length;
  const init = frames.find(frame => frame[0] === FRAME_CHUNK);
  owner.meshStartupMediaInfo = init ? mediaStartupInitialization(init.subarray(1)) : null;
}

function appendMeshStartupReplayFrame(owner, frame, options = {}) {
  const bytes = copyFrameBytes(frame);
  if (!bytes) {
    return false;
  }
  const maxBytes = Math.max(0, Number(owner.meshStartupReplayMaxBytes || 0));
  if (!options.base && maxBytes <= 0) {
    return false;
  }
  if (hasMeshStartupReplayFrame(owner, bytes)) {
    return false;
  }
  if (options.base && owner.meshSeederBudget && maxBytes > 0
    && owner.meshStartupReplayBytes + bytes.byteLength > maxBytes) {
    owner.meshSeederBudget.stop("startup-cache-limit");
    return false;
  }
  owner.meshStartupReplayFrames.push(bytes);
  owner.meshStartupReplayBytes += bytes.byteLength;
  if (options.base) {
    owner.meshStartupReplayBaseFrameCount = owner.meshStartupReplayFrames.length;
    return true;
  }
  pruneMeshStartupReplayCache(owner);
  return true;
}

function pruneMeshStartupReplayCache(owner) {
  const maxBytes = Math.max(0, Number(owner.meshStartupReplayMaxBytes || 0));
  if (maxBytes <= 0) {
    return;
  }
  const baseCount = Math.max(0, Number(owner.meshStartupReplayBaseFrameCount || 0));
  while (
    owner.meshStartupReplayBytes > maxBytes
    && owner.meshStartupReplayFrames.length > baseCount
  ) {
    const removed = owner.meshStartupReplayFrames.splice(baseCount, 1)[0];
    owner.meshStartupReplayBytes -= removed ? removed.byteLength : 0;
    owner.meshStartupReplayNeedsBoundary = true;
  }
  if (
    meshStartupReplayIsSigned(owner)
    && owner.meshStartupReplayFrames.length > baseCount
    && owner.meshStartupReplayFrames[baseCount][0] === FRAME_CHUNK
  ) {
    // Signed media is cached as signature/chunk pairs. Byte eviction may land
    // between the pair; never retain or replay the orphaned chunk.
    const orphanedChunk = owner.meshStartupReplayFrames.splice(baseCount, 1)[0];
    owner.meshStartupReplayBytes -= orphanedChunk ? orphanedChunk.byteLength : 0;
  }
  if (owner.meshStartupMediaInfo && owner.meshStartupReplayNeedsBoundary) {
    const frames = owner.meshStartupReplayFrames;
    while (frames.length > baseCount) {
      const pairSize = frames[baseCount][0] === FRAME_CHUNK_SIGNATURE ? 2 : 1;
      if (frames.length < baseCount + pairSize) break;
      const chunk = frames[baseCount + pairSize - 1];
      if (chunk[0] === FRAME_CHUNK && mediaStartupRandomAccess(chunk.subarray(1), owner.meshStartupMediaInfo) === true) {
        owner.meshStartupReplayNeedsBoundary = false;
        break;
      }
      for (const removed of frames.splice(baseCount, pairSize)) owner.meshStartupReplayBytes -= removed.byteLength;
    }
  }
}

function meshStartupReplayFramesForSend(owner) {
  if (Array.isArray(owner.meshStartupReplayFrames) && owner.meshStartupReplayFrames.length > 0) {
    return owner.meshStartupReplayFrames;
  }
  const frames = [];
  if (owner.lastHeaderFrame) {
    frames.push(owner.lastHeaderFrame);
  }
  if (Array.isArray(owner.lastInitFrames)) {
    for (const frame of owner.lastInitFrames) {
      frames.push(frame);
    }
  }
  return frames;
}

function selectMeshStartupReplayFramesForBudget(owner, entry, frames, maxBytes) {
  const replayFrames = Array.isArray(frames) ? frames : [];
  const byteLimit = Math.max(0, toSafeInteger(maxBytes));
  const fullBytes = meshDataChannelBatchBytes(owner, entry, replayFrames);
  const reject = () => ({ frames: [], bytes: 0,
    omittedFrames: replayFrames.length, omittedBytes: fullBytes });
  // Eviction may leave only init while the next keyframe is still pending.
  // Sending that base would reopen playback onto arbitrary live continuations.
  if (owner.meshStartupMediaInfo && owner.meshStartupReplayNeedsBoundary) return reject();
  if (fullBytes <= byteLimit) {
    return {
      frames: replayFrames,
      bytes: fullBytes,
      omittedFrames: 0,
      omittedBytes: 0
    };
  }
  const configuredBaseCount = Math.max(
    0,
    Math.min(replayFrames.length, toSafeInteger(owner.meshStartupReplayBaseFrameCount))
  );
  // The fallback form contains only the current header/init frames and has no
  // cached base count. Treat all of it as mandatory rather than trimming init.
  const baseCount = configuredBaseCount > 0
    ? configuredBaseCount
    : replayFrames.length;
  const baseFrames = replayFrames.slice(0, baseCount);
  const baseBytes = meshDataChannelBatchBytes(owner, entry, baseFrames);
  if (baseBytes > byteLimit) {
    return {
      frames: [],
      bytes: 0,
      omittedFrames: replayFrames.length,
      omittedBytes: fullBytes
    };
  }
  const tailFrames = replayFrames.slice(baseCount);
  const units = [];
  for (let index = 0; index < tailFrames.length;) {
    if (meshStartupReplayIsSigned(owner)) {
      const signatureFrame = toUint8(tailFrames[index]);
      const chunkFrame = index + 1 < tailFrames.length
        ? toUint8(tailFrames[index + 1])
        : null;
      if (
        signatureFrame[0] !== FRAME_CHUNK_SIGNATURE
        || !chunkFrame
        || chunkFrame[0] !== FRAME_CHUNK
      ) {
        index += 1;
        continue;
      }
      units.push([tailFrames[index], tailFrames[index + 1]]);
      index += 2;
      continue;
    }
    units.push([tailFrames[index]]);
    index += 1;
  }
  let selectedTail = [];
  let selectedBytes = baseBytes;
  for (let index = units.length - 1; index >= 0; index -= 1) {
    const unit = units[index];
    const unitBytes = meshDataChannelBatchBytes(owner, entry, unit);
    if (selectedBytes + unitBytes > byteLimit) {
      break;
    }
    selectedTail = [...unit, ...selectedTail];
    selectedBytes += unitBytes;
  }
  if (selectedTail.length < tailFrames.length) {
    // Signed pairs alone do not make a suffix decodable. A trimmed replay
    // must begin at a container/keyframe boundary the receiver can authenticate.
    // Unknown init formats can only use the complete contiguous replay.
    if (!owner.meshStartupMediaInfo) return reject();
    const pairSize = meshStartupReplayIsSigned(owner) ? 2 : 1;
    let start = 0;
    while (start < selectedTail.length) {
      const chunk = selectedTail[start + pairSize - 1];
      if (chunk?.[0] === FRAME_CHUNK
        && mediaStartupRandomAccess(chunk.subarray(1), owner.meshStartupMediaInfo) === true) break;
      start += pairSize;
    }
    if (start >= selectedTail.length) return reject();
    selectedBytes -= meshDataChannelBatchBytes(owner, entry, selectedTail.slice(0, start));
    selectedTail = selectedTail.slice(start);
  }
  const selectedFrames = [...baseFrames, ...selectedTail];
  return {
    frames: selectedFrames,
    bytes: selectedBytes,
    omittedFrames: Math.max(0, replayFrames.length - selectedFrames.length),
    omittedBytes: Math.max(0, fullBytes - selectedBytes)
  };
}

function clearMeshStartupDelivery(entry) {
  if (entry.startupReplayTimer) clearTimeout(entry.startupReplayTimer);
  entry.startupReplayTimer = null;
  entry.startupReplayPending = null;
}

function deferMeshLivePairForBackpressure(owner, peerId, entry, frames, sendBytes) {
  if (owner.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
    || !meshStartupReplayIsSigned(owner) || owner.meshDisposableLiveLaneEnabled
    || entry.direction !== "outbound" || entry.standbyOnly
    || !owner.lastHeaderFrame || !owner.lastInitFrames.length) return false;
  const bufferedAmount = Number(meshMediaChannel(entry).bufferedAmount || 0);
  if (!entry.startupReplayPending?.liveBackpressure) {
    if (!entry.startupSent || frames.length !== 2 || frames[1][0] !== FRAME_CHUNK
      || sendBytes > owner.meshMaxBufferedAmount
      || (bufferedAmount + sendBytes <= owner.meshMaxBufferedAmount
        && !meshParallelSendFull(owner, entry, sendBytes))) return false;
    const signature = parseSignatureFrame(frames[0]);
    if (!signature || signature.sid !== (owner.signingStreamId || owner.streamId)
      || signature.sg !== owner.signingSegmentId) return false;
    const cached = getMeshRepairCacheEntry(owner, signature.sg, signature.seq);
    if (!cached || !bytesEqual(cached.signatureFrame, frames[0])
      || !bytesEqual(cached.chunkFrame, frames[1])) return false;
    // Keep the unsent ordered suffix in the existing bounded repair cache.
    // The paced sender closes this edge if its next pair expires or stops
    // draining; it must never skip that pair and send newer live media.
    entry.startupReplayPending = { header: owner.lastHeaderFrame, frames: [], offset: 0, bytes: 0,
      repairCursor: { segmentId: signature.sg, sequence: signature.seq }, liveBackpressure: true,
      stalledAt: Date.now(), lastBufferedAmount: bufferedAmount };
    entry.startupSent = false;
    owner.stats.meshBackpressureEvents += 1;
    owner.emitter.emit("mesh-backpressure", { peerId, bufferedAmount,
      projectedBufferedAmount: bufferedAmount + sendBytes, maxBufferedAmount: owner.meshMaxBufferedAmount });
  }
  owner._sendMeshStartupFrames(peerId, entry);
  return true;
}

function sendMeshInitialStartup(owner, peerId, entry) {
  if (entry.startupReplayPending?.liveBackpressure) {
    const fanout = selectMeshFanoutEntries(owner.peerConnections, {
      limit: owner.meshForwardFanoutLimit ?? owner.meshFanoutLimit,
      direction: "outbound", plannerMode: owner.meshFanoutPlanner
    });
    if (!owner.meshEnabled || !fanout.selected.some(([, selected]) => selected === entry)) return 0;
  }
  // An evicted media prefix is not decodable. Wait for the next bounded random
  // access point instead of admitting a joiner to arbitrary live continuations.
  if (owner.meshStartupMediaInfo && owner.meshStartupReplayNeedsBoundary && !entry.startupReplayPending) return 0;
  const cached = meshStartupReplayFramesForSend(owner);
  let pending = entry.startupReplayPending;
  if (!pending || pending.header !== owner.lastHeaderFrame) {
    clearMeshStartupDelivery(entry);
    const repairCursor = {};
    const frames = meshResumeReplayFrames(owner, entry, cached, true, repairCursor);
    if (repairCursor.unavailable && owner.signingEnabled
      && owner.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && !owner.meshDisposableLiveLaneEnabled && !owner.meshLiveAssistEnabled
      && entry.direction === "outbound" && !entry.standbyOnly
      && owner.peerConnections.get(peerId) === entry
      && owner.meshAssignedDownstreamPeerIds.has(peerId)
      && isWebSocketOpen(owner.ws)
      && owner._sendSignal({ type: "mesh-peer-unreachable", peerId,
        topologyEpoch: owner.meshTopologyEpoch, reason: "resume-history-unavailable" })) {
      // A newly assigned forwarder may have joined after this receiver's head.
      // Let the controller replace this edge before sending an unusable suffix.
      // Other sources, buffered playback and downstream branches stay intact.
      owner._removeMeshPeer(peerId, { reason: "resume-history-unavailable" });
      return 0;
    }
    pending = { header: owner.lastHeaderFrame, frames: frames.slice(), offset: 0,
      lastCached: cached.at(-1), bytes: frames.reduce((sum, frame) => sum + frame.byteLength, 0),
      repairCursor: Number.isSafeInteger(repairCursor.sequence) ? repairCursor : null,
      stalledAt: Date.now() };
    entry.startupReplayPending = pending;
  } else if (!pending.repairCursor) {
    const lastIndex = cached.indexOf(pending.lastCached);
    const tail = lastIndex < 0 ? [] : meshResumeReplayFrames(owner, entry, cached.slice(lastIndex + 1));
    const tailBytes = tail.reduce((sum, frame) => sum + frame.byteLength, 0);
    if (lastIndex < 0 || pending.bytes + tailBytes > Math.max(owner.meshStartupReplayMaxBytes, owner.meshMaxBufferedAmount)) {
      owner._removeMeshPeer(peerId, { scheduleReconnect: true, reason: 'startup-replay-overflow' });
      return 0;
    }
    pending.frames.push(...tail);
    pending.bytes += tailBytes;
    pending.lastCached = cached.at(-1);
  }
  let sent = 0;
  let resumeWaiting = false;
  // Startup must stay contiguous. Pace the cached stream instead of trimming
  // its beginning or letting individual sends drop an arbitrary signed suffix.
  entry.startupSent = true;
  while (true) {
    if (pending.offset >= pending.frames.length) {
      if (!pending.repairCursor) break;
      const cursor = pending.repairCursor;
      const head = meshLiveAssistOwnerHeadSequence(owner);
      if (head === null) { resumeWaiting = true; break; }
      if (cursor.sequence >= head) break;
      const pair = getMeshRepairCacheEntry(owner, cursor.segmentId, cursor.sequence);
      if (!pair && owner.signChunks === true && cursor.sequence === head - 1) {
        // The publisher advances its sequence before asynchronous signing.
        resumeWaiting = true;
        break;
      }
      if (!pair || pair.bytes > Math.max(owner.meshStartupReplayMaxBytes, owner.meshMaxBufferedAmount)) {
        entry.startupSent = false;
        owner._removeMeshPeer(peerId, { scheduleReconnect: true, reason: 'startup-replay-overflow' });
        return sent;
      }
      pending.frames = [pair.signatureFrame, pair.chunkFrame];
      pending.offset = 0;
      pending.bytes = pair.bytes;
      cursor.sequence += 1;
    }
    const first = pending.frames[pending.offset];
    const count = meshStartupReplayIsSigned(owner) && first[0] === FRAME_CHUNK_SIGNATURE ? 2 : 1;
    if (pending.offset + count > pending.frames.length) break;
    const unit = pending.frames.slice(pending.offset, pending.offset + count);
    const bytes = meshDataChannelBatchBytes(owner, entry, unit);
    // A large cached burst can stall SCTP even on a local forwarding link.
    // Pace startup to 64 KiB, allowing one larger atomic signed unit to drain.
    const startupBufferLimit = Math.min(owner.meshMaxBufferedAmount,
      Math.max(Math.min(owner.meshBufferedAmountLowThreshold, 64 * 1024), bytes));
    if (Number(meshMediaChannel(entry).bufferedAmount || 0) + bytes > startupBufferLimit
      || meshParallelSendFull(owner, entry, bytes)) break;
    for (const frame of unit) {
      if (!owner._sendMeshChannelFrame(peerId, entry, frame)) {
        clearMeshStartupDelivery(entry);
        entry.startupSent = false;
        return sent;
      }
      sent += 1;
      pending.bytes -= frame.byteLength;
    }
    pending.offset += count;
    pending.stalledAt = Date.now();
  }
  const bufferedAfterSend = Number(meshMediaChannel(entry).bufferedAmount || 0);
  if (pending.lastBufferedAmount != null && bufferedAfterSend < pending.lastBufferedAmount) {
    pending.stalledAt = Date.now();
  }
  pending.lastBufferedAmount = bufferedAfterSend;
  // Enqueuing the last startup frame does not mean the channel has drained.
  // Keep new live media in the existing bounded replay queue until there is
  // headroom, instead of immediately dropping the next signed live pairs.
  const admissionBufferLimit = Math.min(owner.meshBufferedAmountLowThreshold, owner.meshMaxBufferedAmount / 2);
  if (!resumeWaiting && pending.offset === pending.frames.length && bufferedAfterSend <= admissionBufferLimit) {
    clearMeshStartupDelivery(entry);
    return sent;
  }
  entry.startupSent = false;
  // Release sent references while retaining only the bounded unsent suffix.
  pending.frames = pending.frames.slice(pending.offset);
  pending.offset = 0;
  if (owner.meshBackpressureCloseMs > 0 && Date.now() - pending.stalledAt >= owner.meshBackpressureCloseMs) {
    owner._removeMeshPeer(peerId, { scheduleReconnect: true, reason: 'startup-replay-stalled' });
    return sent;
  }
  if (!entry.startupReplayTimer) {
    entry.startupReplayTimer = setTimeout(() => {
      entry.startupReplayTimer = null;
      if (!entry.closed) owner._sendMeshStartupFrames(peerId, entry);
    }, 25);
    if (typeof entry.startupReplayTimer.unref === 'function') entry.startupReplayTimer.unref();
  }
  return sent;
}

function hasMeshStartupReplayFrame(owner, frame) {
  const bytes = frame instanceof Uint8Array ? frame : copyFrameBytes(frame);
  if (!bytes || !Array.isArray(owner.meshStartupReplayFrames)) {
    return false;
  }
  for (const cachedFrame of owner.meshStartupReplayFrames) {
    if (bytesEqual(bytes, cachedFrame)) {
      return true;
    }
  }
  return false;
}

function resetMeshRepairCache(owner) {
  owner.meshRepairCache = new Map();
  owner.meshRepairCacheBytes = 0;
}

function meshRepairCacheKey(segmentId, sequence) {
  return `${toUint32(segmentId)}:${toUint32(sequence)}`;
}

function pruneMeshRepairCache(owner, now = Date.now()) {
  if (!owner || !(owner.meshRepairCache instanceof Map)) {
    return;
  }
  const maxBytes = Math.max(0, toSafeInteger(owner.meshRepairCacheMaxBytes));
  const maxAgeMs = Math.max(0, toSafeInteger(owner.meshRepairCacheMaxAgeMs));
  for (const [key, entry] of owner.meshRepairCache.entries()) {
    const expired = maxAgeMs > 0 && now - toSafeInteger(entry.cachedAt) > maxAgeMs;
    if (!expired && owner.meshRepairCacheBytes <= maxBytes) {
      break;
    }
    owner.meshRepairCache.delete(key);
    owner.meshRepairCacheBytes = Math.max(
      0,
      owner.meshRepairCacheBytes - toSafeInteger(entry.bytes)
    );
    if (owner.stats) {
      owner.stats.meshRepairCacheEvictions = toSafeInteger(owner.stats.meshRepairCacheEvictions) + 1;
    }
  }
}

function appendMeshRepairCacheEntry(owner, details = {}) {
  if (!owner || !(owner.meshRepairCache instanceof Map) || owner.meshRepairCacheMaxBytes <= 0) {
    return false;
  }
  const signatureFrame = copyFrameBytes(details.signatureFrame);
  const chunkFrame = copyFrameBytes(details.chunkFrame);
  if (!signatureFrame || !chunkFrame) {
    return false;
  }
  const segmentId = toUint32(details.segmentId);
  const sequence = toUint32(details.sequence);
  const key = meshRepairCacheKey(segmentId, sequence);
  const bytes = signatureFrame.byteLength + chunkFrame.byteLength;
  if (bytes > owner.meshRepairCacheMaxBytes) {
    return false;
  }
  const previous = owner.meshRepairCache.get(key);
  if (previous) {
    owner.meshRepairCacheBytes = Math.max(0, owner.meshRepairCacheBytes - previous.bytes);
    owner.meshRepairCache.delete(key);
  }
  owner.meshRepairCache.set(key, {
    segmentId,
    sequence,
    signatureFrame,
    chunkFrame,
    bytes,
    cachedAt: Date.now()
  });
  owner.meshRepairCacheBytes += bytes;
  pruneMeshRepairCache(owner);
  if (owner.stats) {
    owner.stats.meshRepairChunksCached = toSafeInteger(owner.stats.meshRepairChunksCached) + 1;
  }
  return true;
}

function getMeshRepairCacheEntry(owner, segmentId, sequence, now = Date.now()) {
  pruneMeshRepairCache(owner, now);
  if (!owner || !(owner.meshRepairCache instanceof Map)) {
    return null;
  }
  return owner.meshRepairCache.get(meshRepairCacheKey(segmentId, sequence)) || null;
}

function sendMeshRepairResult(owner, entry, request, status) {
  if (!owner || !owner.stats || !entry || !entry.channel || entry.channel.readyState !== "open") {
    return false;
  }
  // A negative response must not wait behind the media queue that prevented
  // serving it. The negotiated exact lane already accepts repair control.
  // Keep completion on the original ordered path for older response ordering.
  const exact = entry.exactRepairChannel;
  const channel = status === MESH_REPAIR_RESULT_UNAVAILABLE
    && meshPeerSupportsExactRepairLane(entry)
    && exact?.readyState === "open"
    && Number(exact.bufferedAmount || 0) + MESH_REPAIR_RESULT_BYTES <= Math.min(
      toSafeInteger(owner.meshRepairMaxBufferedAmount) || DEFAULT_MESH_REPAIR_MAX_BUFFERED_AMOUNT,
      toSafeInteger(owner.meshMaxBufferedAmount) || DEFAULT_MESH_MAX_BUFFERED_AMOUNT
    ) ? exact : entry.channel;
  try {
    channel.send(encodeMeshRepairResult(
      request.requestId,
      request.segmentId,
      request.startSequence,
      request.endSequence,
      status
    ));
    owner.stats.meshRepairResultsSent = toSafeInteger(owner.stats.meshRepairResultsSent) + 1;
    if (status === MESH_REPAIR_RESULT_UNAVAILABLE) {
      owner.stats.meshRepairUnavailableResultsSent = toSafeInteger(owner.stats.meshRepairUnavailableResultsSent) + 1;
    }
    return true;
  } catch {
    owner.stats.meshRepairResultSendFailures = toSafeInteger(owner.stats.meshRepairResultSendFailures) + 1;
    return false;
  }
}

function handleMeshRepairRequest(owner, peerId, entry, request = {}) {
  if (!owner || !owner.stats) {
    return false;
  }
  owner.stats.meshRepairRequestsReceived = toSafeInteger(owner.stats.meshRepairRequestsReceived) + 1;
  const startSequence = toUint32(request.startSequence);
  const endSequence = toUint32(request.endSequence);
  const range = endSequence >= startSequence ? endSequence - startSequence + 1 : 0;
  const now = Date.now();
  if (
    !entry
    || entry.closed
    || entry.direction !== "outbound"
    || !entry.channel
    || entry.channel.readyState !== "open"
    || range < 1
    || range > owner.meshRepairMaxRange
    || (
      toSafeInteger(entry.lastMeshRepairRequestAt) > 0
      && now - toSafeInteger(entry.lastMeshRepairRequestAt) < MESH_REPAIR_REQUEST_MIN_INTERVAL_MS
    )
  ) {
    owner.stats.meshRepairRequestsRejected = toSafeInteger(owner.stats.meshRepairRequestsRejected) + 1;
    return false;
  }
  entry.lastMeshRepairRequestAt = now;
  const cachedEntries = [];
  for (let sequence = startSequence; sequence <= endSequence; sequence += 1) {
    const cached = getMeshRepairCacheEntry(owner, request.segmentId, sequence);
    if (!cached) {
      owner.stats.meshRepairRequestsRejected = toSafeInteger(owner.stats.meshRepairRequestsRejected) + 1;
      sendMeshRepairResult(owner, entry, request, MESH_REPAIR_RESULT_UNAVAILABLE);
      owner.emitter.emit("mesh-repair-unavailable-sent", {
        peerId,
        requestId: toUint32(request.requestId),
        startSequence,
        endSequence
      });
      return false;
    }
    cachedEntries.push(cached);
  }
  // A reserved standby deliberately sends no startup replay. An explicit
  // exact-range request can use its negotiated repair lane; receiver-side
  // segment/signature/admission checks still decide whether media is accepted.
  const dedicatedExactRepairChannel = Boolean(
    request.reliableExact === true
    && meshPeerSupportsExactRepairLane(entry)
    && entry.exactRepairChannel
    && entry.exactRepairChannel.readyState === "open"
  ) ? entry.exactRepairChannel : null;
  const dedicatedBoundedRepairChannel = Boolean(
    request.reliableExact !== true
    && entry.startupSent
    && meshPeerSupportsExactRepairLane(entry)
    && meshPeerSupportsLiveAssist(entry)
    && entry.repairChannel
    && entry.repairChannel.readyState === "open"
  ) ? entry.repairChannel : null;
  const dedicatedRepairChannel = dedicatedExactRepairChannel
    || dedicatedBoundedRepairChannel;
  const repairSendBytes = cachedEntries.reduce((sum, cached) => {
    const frames = dedicatedRepairChannel
      ? [encodeMeshDisposableLiveEnvelope(cached.signatureFrame, cached.chunkFrame)]
      : [cached.signatureFrame, cached.chunkFrame];
    return sum + meshDataChannelBatchBytes(owner, entry, frames);
  }, 0);
  const repairTransportChannel = dedicatedRepairChannel || entry.channel;
  const bufferedAmount = Number(repairTransportChannel.bufferedAmount || 0);
  const repairBufferedAmountLimit = Math.min(
    toSafeInteger(owner.meshMaxBufferedAmount) || DEFAULT_MESH_MAX_BUFFERED_AMOUNT,
    toSafeInteger(owner.meshRepairMaxBufferedAmount)
      || DEFAULT_MESH_REPAIR_MAX_BUFFERED_AMOUNT
  );
  if (bufferedAmount + repairSendBytes > repairBufferedAmountLimit) {
    owner.stats.meshRepairRequestsRejected = toSafeInteger(owner.stats.meshRepairRequestsRejected) + 1;
    owner.stats.meshRepairBackpressureRejects =
      toSafeInteger(owner.stats.meshRepairBackpressureRejects) + 1;
    owner.stats.meshRepairBackpressureBytesRejected =
      toSafeInteger(owner.stats.meshRepairBackpressureBytesRejected) + repairSendBytes;
    sendMeshRepairResult(owner, entry, request, MESH_REPAIR_RESULT_UNAVAILABLE);
    owner.emitter.emit("mesh-repair-backpressure", {
      peerId,
      requestId: toUint32(request.requestId),
      startSequence,
      endSequence,
      bufferedAmount,
      projectedBufferedAmount: bufferedAmount + repairSendBytes,
      maxBufferedAmount: repairBufferedAmountLimit
    });
    return false;
  }
  let chunksSent = 0;
  for (const cached of cachedEntries) {
    const pairSent = typeof owner._sendMeshChannelFramesAtomic === "function"
      && owner._sendMeshChannelFramesAtomic(
        peerId,
        entry,
        [cached.signatureFrame, cached.chunkFrame],
        {
          repair: true,
          reliableExact: request.reliableExact === true
        }
      );
    if (pairSent) {
      chunksSent += 1;
    }
  }
  owner.stats.meshRepairChunksSent = toSafeInteger(owner.stats.meshRepairChunksSent) + chunksSent;
  if (chunksSent !== cachedEntries.length) {
    owner.stats.meshRepairRequestsRejected = toSafeInteger(owner.stats.meshRepairRequestsRejected) + 1;
    owner.stats.meshRepairPartialResponses =
      toSafeInteger(owner.stats.meshRepairPartialResponses) + 1;
    sendMeshRepairResult(owner, entry, request, MESH_REPAIR_RESULT_UNAVAILABLE);
    return false;
  }
  owner.stats.meshRepairResponsesSent = toSafeInteger(owner.stats.meshRepairResponsesSent) + 1;
  sendMeshRepairResult(owner, entry, request, MESH_REPAIR_RESULT_COMPLETE);
  owner.emitter.emit("mesh-repair-sent", {
    peerId,
    requestId: toUint32(request.requestId),
    startSequence,
    endSequence,
    chunksSent
  });
  return true;
}

function meshLiveAssistOwnerHeadSequence(owner) {
  if (!owner) {
    return null;
  }
  if (owner.signChunks === true) {
    return toUint32(owner.signingSequence);
  }
  if (owner.signingEnabled === true && owner.expectedSequence !== null) {
    return toUint32(owner.expectedSequence);
  }
  return null;
}

function clearMeshLiveAssistProviderLeases(owner, entry = null) {
  const entries = entry
    ? [entry]
    : Array.from(owner && owner.peerConnections instanceof Map
      ? owner.peerConnections.values()
      : []);
  let cleared = 0;
  for (const candidate of entries) {
    if (!(candidate && candidate.meshLiveAssistLeases instanceof Map)) {
      continue;
    }
    cleared += candidate.meshLiveAssistLeases.size;
    candidate.meshLiveAssistLeases.clear();
  }
  if (owner && owner.stats && cleared > 0) {
    owner.stats.meshLiveAssistProviderLeasesCleared =
      toSafeInteger(owner.stats.meshLiveAssistProviderLeasesCleared) + cleared;
  }
  return cleared;
}

function pruneMeshLiveAssistProviderLeases(owner, entry, now = Date.now(), sequence = null) {
  if (!(entry && entry.meshLiveAssistLeases instanceof Map)) {
    return 0;
  }
  const currentSegmentId = owner ? toUint32(owner.signingSegmentId) : 0;
  const normalizedSequence = sequence === null ? null : toUint32(sequence);
  let pruned = 0;
  for (const [planId, lease] of entry.meshLiveAssistLeases.entries()) {
    if (
      !lease
      || toUint32(lease.segmentId) !== currentSegmentId
      || toSafeInteger(lease.expiresAt) <= now
      || (
        normalizedSequence !== null
        && lease.committed === true
        && normalizedSequence > toUint32(lease.endSequence)
      )
    ) {
      entry.meshLiveAssistLeases.delete(planId);
      pruned += 1;
    }
  }
  if (owner && owner.stats && pruned > 0) {
    owner.stats.meshLiveAssistProviderLeasesCompleted =
      toSafeInteger(owner.stats.meshLiveAssistProviderLeasesCompleted) + pruned;
  }
  return pruned;
}

function sendMeshLiveAssistCachedLease(owner, peerId, entry, lease, now = Date.now()) {
  if (
    !owner
    || !owner.stats
    || !entry
    || !lease
    || lease.committed !== true
    || typeof owner._sendMeshChannelFramesAtomic !== "function"
  ) {
    return 0;
  }
  const headSequence = meshLiveAssistOwnerHeadSequence(owner);
  if (headSequence === null) {
    return 0;
  }
  const lastCachedSequence = headSequence > 0 ? headSequence - 1 : -1;
  const endSequence = Math.min(toUint32(lease.endSequence), lastCachedSequence);
  let sent = 0;
  let failed = 0;
  for (let sequence = toUint32(lease.startSequence); sequence <= endSequence; sequence += 1) {
    const assignmentModulus = meshLiveAssistAssignmentModulus(lease.modulus);
    const assigned = assignmentModulus === 1
      || (sequence - lease.startSequence) % assignmentModulus === lease.role;
    if (!assigned) {
      continue;
    }
    const cached = getMeshRepairCacheEntry(owner, lease.segmentId, sequence, now);
    const pairSent = Boolean(
      cached
      && owner._sendMeshChannelFramesAtomic(
        peerId,
        entry,
        [cached.signatureFrame, cached.chunkFrame],
        { liveAssistOnly: entry.standbyOnly === true, liveAssistCached: true }
      )
    );
    if (pairSent) {
      sent += 1;
    } else {
      failed += 1;
    }
  }
  owner.stats.meshLiveAssistCachedPairsSent =
    toSafeInteger(owner.stats.meshLiveAssistCachedPairsSent) + sent;
  owner.stats.meshLiveAssistCachedPairSendFailures =
    toSafeInteger(owner.stats.meshLiveAssistCachedPairSendFailures) + failed;
  if (sent > 0 || failed > 0) {
    owner.emitter.emit("mesh-live-assist-cache-flushed", {
      peerId,
      planId: toUint32(lease.planId),
      startSequence: toUint32(lease.startSequence),
      endSequence,
      sent,
      failed
    });
  }
  return sent;
}

function meshLiveAssistConnectionId(entry) {
  if (!entry) {
    return "";
  }
  return String(
    entry.direction === "outbound"
      ? entry.meshConnectionId || ""
      : entry.remoteMeshConnectionId || ""
  ).trim();
}

function sendMeshLiveAssistControlSignal(owner, peerId, entry, field, value) {
  const connectionId = meshLiveAssistConnectionId(entry);
  if (
    !owner
    || typeof owner._sendSignal !== "function"
    || !peerId
    || !connectionId
    || !field
  ) {
    return false;
  }
  const sent = owner._sendSignal({
    type: "signal",
    to: peerId,
    data: {
      connectionId,
      [field]: value
    }
  });
  if (owner.stats) {
    if (sent) {
      owner.stats.meshLiveAssistControlSignalsSent =
        toSafeInteger(owner.stats.meshLiveAssistControlSignalsSent) + 1;
    } else {
      owner.stats.meshLiveAssistControlSignalSendFailures =
        toSafeInteger(owner.stats.meshLiveAssistControlSignalSendFailures) + 1;
    }
  }
  return sent;
}

function meshLiveAssistControlSignalEntry(owner, peerId, data, direction) {
  const entry = owner && owner.peerConnections instanceof Map
    ? owner.peerConnections.get(peerId)
    : null;
  const incomingConnectionId = String(data && data.connectionId || "").trim();
  const expectedConnectionId = meshLiveAssistConnectionId(entry);
  if (
    !entry
    || entry.closed
    || entry.direction !== direction
    || !incomingConnectionId
    || !expectedConnectionId
    || incomingConnectionId !== expectedConnectionId
  ) {
    if (owner && owner.stats) {
      owner.stats.meshLiveAssistControlSignalsRejected =
        toSafeInteger(owner.stats.meshLiveAssistControlSignalsRejected) + 1;
    }
    return null;
  }
  if (owner && owner.stats) {
    owner.stats.meshLiveAssistControlSignalsReceived =
      toSafeInteger(owner.stats.meshLiveAssistControlSignalsReceived) + 1;
  }
  return entry;
}

function sendMeshLiveAssistAck(owner, peerId, entry, lease, status) {
  if (!owner || !owner.stats || !entry || !entry.channel || entry.channel.readyState !== "open") {
    return false;
  }
  const ack = {
    planId: toUint32(lease && lease.planId),
    topologyEpoch: toUint32(lease && lease.topologyEpoch),
    segmentId: toUint32(lease && lease.segmentId),
    startSequence: toUint32(lease && lease.startSequence),
    endSequence: toUint32(lease && lease.endSequence),
    role: lease && lease.role === MESH_LIVE_ASSIST_ROLE_ASSIST
      ? MESH_LIVE_ASSIST_ROLE_ASSIST
      : MESH_LIVE_ASSIST_ROLE_PRIMARY,
    modulus: normalizeMeshLiveAssistModulus(lease && lease.modulus),
    action: lease && lease.action === MESH_LIVE_ASSIST_ACTION_CANCEL
      ? MESH_LIVE_ASSIST_ACTION_CANCEL
      : (
          lease && lease.action === MESH_LIVE_ASSIST_ACTION_COMMIT
            ? MESH_LIVE_ASSIST_ACTION_COMMIT
            : MESH_LIVE_ASSIST_ACTION_PREPARE
        ),
    status
  };
  if (sendMeshLiveAssistControlSignal(owner, peerId, entry, "meshLiveAssistAck", ack)) {
    owner.stats.meshLiveAssistAcksSent = toSafeInteger(owner.stats.meshLiveAssistAcksSent) + 1;
    return true;
  }
  try {
    entry.channel.send(encodeMeshLiveAssistAck(ack, status));
    owner.stats.meshLiveAssistAcksSent = toSafeInteger(owner.stats.meshLiveAssistAcksSent) + 1;
    owner.stats.meshLiveAssistDataChannelControlFallbacks =
      toSafeInteger(owner.stats.meshLiveAssistDataChannelControlFallbacks) + 1;
    return true;
  } catch {
    owner.stats.meshLiveAssistAckSendFailures =
      toSafeInteger(owner.stats.meshLiveAssistAckSendFailures) + 1;
    owner.emitter.emit("mesh-live-assist-ack-failed", {
      peerId,
      planId: toUint32(lease && lease.planId)
    });
    return false;
  }
}

function handleMeshLiveAssistLease(owner, peerId, entry, input = {}) {
  if (!owner || !owner.stats) {
    return false;
  }
  owner.stats.meshLiveAssistLeaseRequestsReceived =
    toSafeInteger(owner.stats.meshLiveAssistLeaseRequestsReceived) + 1;
  const lease = {
    planId: toUint32(input.planId),
    topologyEpoch: toUint32(input.topologyEpoch),
    segmentId: toUint32(input.segmentId),
    startSequence: toUint32(input.startSequence),
    endSequence: toUint32(input.endSequence),
    role: input.role === MESH_LIVE_ASSIST_ROLE_ASSIST
      ? MESH_LIVE_ASSIST_ROLE_ASSIST
      : MESH_LIVE_ASSIST_ROLE_PRIMARY,
    modulus: toSafeInteger(input.modulus),
    action: input.action === MESH_LIVE_ASSIST_ACTION_CANCEL
      ? MESH_LIVE_ASSIST_ACTION_CANCEL
      : (
          input.action === MESH_LIVE_ASSIST_ACTION_COMMIT
            ? MESH_LIVE_ASSIST_ACTION_COMMIT
            : MESH_LIVE_ASSIST_ACTION_PREPARE
        )
  };
  const reject = (reason, status = MESH_LIVE_ASSIST_ACK_REJECTED) => {
    owner.stats.meshLiveAssistLeaseRequestsRejected =
      toSafeInteger(owner.stats.meshLiveAssistLeaseRequestsRejected) + 1;
    owner.stats.meshLiveAssistLastLeaseRejectReason = String(reason || "rejected");
    owner.stats.meshLiveAssistLastLeaseRejectAt = Date.now();
    sendMeshLiveAssistAck(owner, peerId, entry, lease, status);
    owner.emitter.emit("mesh-live-assist-lease-rejected", {
      peerId,
      planId: lease.planId,
      reason
    });
    return false;
  };
  if (
    !entry
    || entry.closed
    || entry.direction !== "outbound"
    || !entry.channel
    || entry.channel.readyState !== "open"
  ) {
    return reject("invalid-peer");
  }
  if (lease.action === MESH_LIVE_ASSIST_ACTION_CANCEL) {
    const removed = entry.meshLiveAssistLeases instanceof Map
      ? entry.meshLiveAssistLeases.delete(lease.planId)
      : false;
    if (removed) {
      owner.stats.meshLiveAssistLeaseCancellationsReceived =
        toSafeInteger(owner.stats.meshLiveAssistLeaseCancellationsReceived) + 1;
    }
    sendMeshLiveAssistAck(owner, peerId, entry, lease, MESH_LIVE_ASSIST_ACK_CANCELLED);
    return removed;
  }
  if (lease.topologyEpoch !== toUint32(owner.meshTopologyEpoch)) {
    owner.stats.meshLiveAssistStaleLeaseRequestsRejected =
      toSafeInteger(owner.stats.meshLiveAssistStaleLeaseRequestsRejected) + 1;
    return reject("stale-topology", MESH_LIVE_ASSIST_ACK_STALE_TOPOLOGY);
  }
  const roleAssigned = lease.role === MESH_LIVE_ASSIST_ROLE_ASSIST
    ? Boolean(
        owner.meshAssignedStandbyDownstreamPeerIds instanceof Set
        && owner.meshAssignedStandbyDownstreamPeerIds.has(peerId)
        && entry.standbyOnly === true
      )
    : Boolean(
        owner.meshAssignedDownstreamPeerIds instanceof Set
        && owner.meshAssignedDownstreamPeerIds.has(peerId)
        && entry.standbyOnly !== true
      );
  if (
    !owner.meshLiveAssistEnabled
    || !owner.meshDisposableLiveLaneEnabled
    || owner.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
    || !meshPeerSupportsLiveAssist(entry)
    || !entry.liveChannel
    || entry.liveChannel.readyState !== "open"
    || !roleAssigned
    || lease.planId === 0
    || (lease.modulus !== 1 && lease.modulus !== 2 && lease.modulus !== 3)
    || lease.segmentId !== toUint32(owner.signingSegmentId)
  ) {
    return reject("invalid-lease");
  }
  if (!(entry.meshLiveAssistLeases instanceof Map)) {
    entry.meshLiveAssistLeases = new Map();
  }
  const now = Date.now();
  pruneMeshLiveAssistProviderLeases(owner, entry, now);
  const existing = entry.meshLiveAssistLeases.get(lease.planId);
  const matchesExisting = Boolean(
    existing
    && existing.topologyEpoch === lease.topologyEpoch
    && existing.segmentId === lease.segmentId
    && existing.startSequence === lease.startSequence
    && existing.endSequence === lease.endSequence
    && existing.role === lease.role
    && existing.modulus === lease.modulus
  );
  if (lease.action === MESH_LIVE_ASSIST_ACTION_COMMIT) {
    if (!matchesExisting) {
      return reject("not-prepared");
    }
    if (existing.committed !== true) {
      existing.committed = true;
      existing.committedAt = now;
      owner.stats.meshLiveAssistLeaseCommitsAccepted =
        toSafeInteger(owner.stats.meshLiveAssistLeaseCommitsAccepted) + 1;
    }
    existing.expiresAt = now + MESH_LIVE_ASSIST_LEASE_MAX_AGE_MS;
    // Only a committed standby may bypass startup replay. Preparing a lease
    // must never change media delivery on either source.
    entry.startupSent = true;
    entry.awaitingFreshSegment = false;
    sendMeshLiveAssistAck(owner, peerId, entry, lease, MESH_LIVE_ASSIST_ACK_ACCEPTED);
    // A viewer may already be behind the providers' live heads when a standby
    // opens or a topology epoch changes. The signed repair cache lets the same
    // bounded lease deliver that exact historical window immediately instead
    // of excluding the viewer from future-only assist forever.
    sendMeshLiveAssistCachedLease(owner, peerId, entry, existing, now);
    owner.emitter.emit("mesh-live-assist-lease-committed", {
      peerId,
      planId: lease.planId,
      role: lease.role,
      startSequence: lease.startSequence,
      endSequence: lease.endSequence
    });
    return true;
  }
  const headSequence = meshLiveAssistOwnerHeadSequence(owner);
  const range = lease.endSequence >= lease.startSequence
    ? lease.endSequence - lease.startSequence + 1
    : 0;
  if (
    headSequence === null
    || range < 1
    || range > MESH_LIVE_ASSIST_MAX_LEASE_CHUNKS
    || lease.startSequence > headSequence + MESH_LIVE_ASSIST_MAX_FUTURE_LEAD_CHUNKS
  ) {
    return reject("invalid-range");
  }
  for (
    let sequence = lease.startSequence;
    sequence < headSequence && sequence <= lease.endSequence;
    sequence += 1
  ) {
    const assignmentModulus = meshLiveAssistAssignmentModulus(lease.modulus);
    const assigned = assignmentModulus === 1
      || (sequence - lease.startSequence) % assignmentModulus === lease.role;
    if (assigned && !getMeshRepairCacheEntry(owner, lease.segmentId, sequence, now)) {
      return reject("uncached-range");
    }
  }
  if (existing && !matchesExisting) {
    return reject("plan-conflict");
  }
  if (
    !existing
    && entry.meshLiveAssistLeases.size >= MESH_LIVE_ASSIST_MAX_LEASES_PER_PEER
  ) {
    return reject("lease-limit");
  }
  if (!existing) {
    entry.meshLiveAssistLeases.set(lease.planId, {
      ...lease,
      committed: false,
      preparedAt: now,
      acceptedAt: now,
      expiresAt: now + MESH_LIVE_ASSIST_LEASE_MAX_AGE_MS
    });
    owner.stats.meshLiveAssistLeasesAccepted =
      toSafeInteger(owner.stats.meshLiveAssistLeasesAccepted) + 1;
  } else {
    existing.expiresAt = now + MESH_LIVE_ASSIST_LEASE_MAX_AGE_MS;
  }
  owner.stats.meshLiveAssistProviderMaxLeasesActive = Math.max(
    toSafeInteger(owner.stats.meshLiveAssistProviderMaxLeasesActive),
    entry.meshLiveAssistLeases.size
  );
  sendMeshLiveAssistAck(owner, peerId, entry, lease, MESH_LIVE_ASSIST_ACK_ACCEPTED);
  owner.emitter.emit("mesh-live-assist-lease-accepted", {
    peerId,
    planId: lease.planId,
    role: lease.role,
    startSequence: lease.startSequence,
    endSequence: lease.endSequence
  });
  return true;
}

function meshLiveAssistPairMetadata(frames) {
  if (!isMeshDisposableLivePair(frames)) {
    return null;
  }
  const signature = parseSignatureFrame(toUint8(frames[0]));
  if (!signature) {
    return null;
  }
  return {
    segmentId: toUint32(signature.sg),
    sequence: toUint32(signature.seq)
  };
}

function meshLiveAssistSendDecision(owner, entry, frames, now = Date.now()) {
  const metadata = meshLiveAssistPairMetadata(frames);
  if (!metadata || !(entry && entry.meshLiveAssistLeases instanceof Map)) {
    return null;
  }
  pruneMeshLiveAssistProviderLeases(owner, entry, now, metadata.sequence);
  let selected = null;
  for (const lease of entry.meshLiveAssistLeases.values()) {
    if (
      lease
      && lease.committed === true
      && lease.segmentId === metadata.segmentId
      && metadata.sequence >= lease.startSequence
      && metadata.sequence <= lease.endSequence
      && (!selected || lease.committedAt > selected.committedAt)
    ) {
      selected = lease;
    }
  }
  if (!selected) {
    return null;
  }
  return {
    ...metadata,
    planId: selected.planId,
    role: selected.role,
    modulus: normalizeMeshLiveAssistModulus(selected.modulus),
    deliveryMode: selected.modulus === 1
      ? "redundant-bounded-repair"
      : selected.modulus === 3
        ? "striped-bounded-repair"
        : "striped-partial-reliable",
    assigned: meshLiveAssistAssignmentModulus(selected.modulus) === 1
      || (
        (metadata.sequence - selected.startSequence)
        % meshLiveAssistAssignmentModulus(selected.modulus)
      ) === selected.role
  };
}

async function digestSha256(bytes) {
  const input = toUint8(bytes);
  if (!isCryptoSupported()) {
    throw new Error("WebCrypto SHA-256 is not available");
  }
  const digest = await crypto.subtle.digest("SHA-256", input);
  return new Uint8Array(digest);
}

function normalizeSigningAlgorithm(value) {
  const alg = String(value || "").trim();
  if (!alg) {
    return "";
  }
  if (alg === SIGN_ALG_ED25519) {
    return SIGN_ALG_ED25519;
  }
  if (alg === SIGN_ALG_ECDSA_P256) {
    return SIGN_ALG_ECDSA_P256;
  }
  return "";
}

async function generateSigningContext(preferred = "") {
  if (!isCryptoSupported()) {
    throw new Error("WebCrypto signing is not available in this browser");
  }

  const order = [];
  const requested = normalizeSigningAlgorithm(preferred);
  if (requested) {
    order.push(requested);
  }
  if (!order.includes(SIGN_ALG_ED25519)) {
    order.push(SIGN_ALG_ED25519);
  }
  if (!order.includes(SIGN_ALG_ECDSA_P256)) {
    order.push(SIGN_ALG_ECDSA_P256);
  }

  let lastError = null;
  for (let i = 0; i < order.length; i++) {
    const alg = order[i];
    try {
      if (alg === SIGN_ALG_ED25519) {
        const keyPair = await crypto.subtle.generateKey(
          { name: "Ed25519" },
          true,
          ["sign", "verify"]
        );
        const publicKeyRaw = new Uint8Array(await crypto.subtle.exportKey("raw", keyPair.publicKey));
        return {
          alg,
          privateKey: keyPair.privateKey,
          publicKeyB64: toBase64(publicKeyRaw)
        };
      }
      if (alg === SIGN_ALG_ECDSA_P256) {
        const keyPair = await crypto.subtle.generateKey(
          { name: "ECDSA", namedCurve: "P-256" },
          true,
          ["sign", "verify"]
        );
        const publicKeyRaw = new Uint8Array(await crypto.subtle.exportKey("raw", keyPair.publicKey));
        return {
          alg,
          privateKey: keyPair.privateKey,
          publicKeyB64: toBase64(publicKeyRaw)
        };
      }
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Unable to generate signing key pair");
}

async function importVerifyKey(alg, publicKeyBytes) {
  if (!isCryptoSupported()) {
    throw new Error("WebCrypto verify is not available");
  }
  const publicKey = toUint8(publicKeyBytes);
  if (alg === SIGN_ALG_ED25519) {
    return crypto.subtle.importKey(
      "raw",
      publicKey,
      { name: "Ed25519" },
      false,
      ["verify"]
    );
  }
  if (alg === SIGN_ALG_ECDSA_P256) {
    return crypto.subtle.importKey(
      "raw",
      publicKey,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );
  }
  throw new Error(`Unsupported signature algorithm: ${alg}`);
}

async function signPayload(alg, privateKey, payloadBytes) {
  if (!isCryptoSupported()) {
    throw new Error("WebCrypto sign is not available");
  }
  const payload = toUint8(payloadBytes);
  if (alg === SIGN_ALG_ED25519) {
    return new Uint8Array(
      await crypto.subtle.sign({ name: "Ed25519" }, privateKey, payload)
    );
  }
  if (alg === SIGN_ALG_ECDSA_P256) {
    return new Uint8Array(
      await crypto.subtle.sign(
        { name: "ECDSA", hash: "SHA-256" },
        privateKey,
        payload
      )
    );
  }
  throw new Error(`Unsupported signature algorithm: ${alg}`);
}

async function verifyPayloadSignature(alg, publicKey, signatureBytes, payloadBytes) {
  if (!isCryptoSupported()) {
    throw new Error("WebCrypto verify is not available");
  }
  const signature = toUint8(signatureBytes);
  const payload = toUint8(payloadBytes);
  if (alg === SIGN_ALG_ED25519) {
    return crypto.subtle.verify({ name: "Ed25519" }, publicKey, signature, payload);
  }
  if (alg === SIGN_ALG_ECDSA_P256) {
    return crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      signature,
      payload
    );
  }
  return false;
}

function buildSignedChunkPayload({
  room,
  streamId,
  segmentId,
  sequence,
  timestampMs,
  chunkHash,
  previousHash
}) {
  const roomBytes = textEncoder.encode(String(room || ""));
  const streamBytes = textEncoder.encode(String(streamId || ""));
  if (roomBytes.length > 65535 || streamBytes.length > 65535) {
    throw new Error("Room or stream ID is too long for signing payload");
  }
  const currentHash = fixedHash32(chunkHash);
  const previous = fixedHash32(previousHash);
  const size =
    1
    + 2
    + 2
    + 8
    + 4
    + 8
    + 32
    + 32
    + roomBytes.length
    + streamBytes.length;
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);

  let offset = 0;
  out[offset++] = SIGNING_VERSION;
  view.setUint16(offset, roomBytes.length, true);
  offset += 2;
  view.setUint16(offset, streamBytes.length, true);
  offset += 2;
  view.setBigUint64(offset, toUint64BigInt(segmentId), true);
  offset += 8;
  view.setUint32(offset, toUint32(sequence), true);
  offset += 4;
  view.setBigUint64(offset, toUint64BigInt(timestampMs), true);
  offset += 8;
  out.set(currentHash, offset);
  offset += 32;
  out.set(previous, offset);
  offset += 32;
  out.set(roomBytes, offset);
  offset += roomBytes.length;
  out.set(streamBytes, offset);
  return out;
}

function encodeSignatureFrame(payload) {
  const json = JSON.stringify(payload || {});
  return concatFrame(FRAME_CHUNK_SIGNATURE, textEncoder.encode(json));
}

function encodeSignalFrame(payload) {
  const json = JSON.stringify(payload || {});
  return concatFrame(FRAME_SIGNAL, textEncoder.encode(json));
}

function parseSignalFrame(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 2 || bytes[0] !== FRAME_SIGNAL) {
    return null;
  }
  try {
    const parsed = JSON.parse(textDecoder.decode(bytes.slice(1)));
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseSignatureFrame(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 2 || bytes[0] !== FRAME_CHUNK_SIGNATURE) {
    return null;
  }
  try {
    const parsed = JSON.parse(textDecoder.decode(bytes.slice(1)));
    if (!parsed || typeof parsed !== "object") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Returns the error a signature's byte fields would produce, or "" when they
// decode cleanly. Used to tell "this entry can never pair with any chunk" apart
// from "this chunk does not belong to this signature".
function signatureMetadataDecodeError(metadata) {
  if (!metadata || typeof metadata !== "object") {
    return "Invalid signature metadata";
  }
  let chunkHash;
  let previousHash;
  let signature;
  try {
    chunkHash = fromBase64(metadata.ch);
    previousHash = fromBase64(metadata.ph);
    signature = fromBase64(metadata.sig);
  } catch {
    return "Invalid base64 signature metadata";
  }
  if (chunkHash.length !== 32 || previousHash.length !== 32 || !signature.length) {
    return "Invalid signature metadata length";
  }
  return "";
}

// Viewers build their decoder from the recorded type, and browsers refuse an
// initialization segment that lacks a listed codec's track. Name only codecs
// for tracks the stream really has, such as video without a microphone.
function mimeCandidatesForStream(candidates, stream) {
  const hasAudio = Boolean(stream?.getAudioTracks?.().length);
  const hasVideo = Boolean(stream?.getVideoTracks?.().length);
  if (!stream || (hasAudio && hasVideo)) return candidates;
  const audioCodec = /^(opus|vorbis|flac|aac|mp4a(\..*)?|[au]law|pcm.*)$/i;
  const fitted = [];
  for (const candidate of candidates) {
    const match = /^([^;]+);\s*codecs\s*=\s*["']?([^"']*)["']?\s*$/i.exec(String(candidate).trim());
    if (!match) { fitted.push(candidate); continue; }
    const codecs = match[2].split(",").map(codec => codec.trim()).filter(Boolean)
      .filter(codec => (audioCodec.test(codec) ? hasAudio : hasVideo));
    if (codecs.length) fitted.push(`${match[1].trim()};codecs=${codecs.join(",")}`);
  }
  return fitted.length ? uniqueMimeTypes(fitted) : candidates;
}

function chooseRecorderMimeType(candidates) {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("MediaRecorder is not available in this browser");
  }

  const mimeCandidates = Array.isArray(candidates) && candidates.length
    ? candidates
    : DEFAULT_MIME_CANDIDATES;

  if (typeof MediaRecorder.isTypeSupported !== "function") {
    return mimeCandidates[0] || "video/webm";
  }

  for (let i = 0; i < mimeCandidates.length; i++) {
    if (MediaRecorder.isTypeSupported(mimeCandidates[i])) {
      return mimeCandidates[i];
    }
  }

  // Keep the existing WebM fallback, but name its supported codecs so viewers
  // can select a MediaSource buffer even when the requested format is absent.
  for (const fallback of DEFAULT_MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(fallback)) {
      return fallback;
    }
  }

  return "video/webm";
}

function randomRoomSuffix() {
  return Math.floor(Math.random() * 1000000000)
    .toString(36)
    .padStart(6, "0");
}

export function createRoomId(prefix = "live") {
  const safePrefix = String(prefix || "live").trim().replace(/[^a-zA-Z0-9_-]+/g, "-") || "live";
  return `${safePrefix}-${Date.now().toString(36)}-${randomRoomSuffix()}`;
}

export function normalizeRelayUrl(input, fallback = DEFAULT_RELAY_URL) {
  const raw = String(input || "").trim();
  const value = raw || fallback;
  return value.replace(/\/+$/, "");
}

export function buildRoleUrl(relayUrl, room, role, authQuery = "") {
  const base = normalizeRelayUrl(relayUrl).split("#", 1)[0];
  const queryIndex = base.indexOf("?");
  const basePath = queryIndex >= 0 ? base.slice(0, queryIndex).replace(/\/+$/, "") : base;
  const baseQuery = queryIndex >= 0 ? base.slice(queryIndex + 1) : "";
  const safeRoom = encodeURIComponent(String(room || "room").trim() || "room");
  const safeRole = role === "publisher" ? "publisher" : "viewer";
  const query = new URLSearchParams(baseQuery);
  for (const [key, value] of new URLSearchParams(
    String(authQuery || "").trim().replace(/^\?/, "")
  )) {
    query.set(key, value);
  }
  const suffix = query.toString() ? `?${query}` : "";
  return `${basePath}/${safeRoom}/${safeRole}${suffix}`;
}

function appendRoleUrlQuery(url, additions = {}) {
  const entries = Object.entries(additions)
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim());
  if (entries.length === 0) {
    return url;
  }
  const separator = String(url).includes("?") ? "&" : "?";
  const query = entries
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");
  return `${url}${separator}${query}`;
}

export function encodeHeaderFrame(payload) {
  const json = JSON.stringify(payload || {});
  return concatFrame(FRAME_HEADER, textEncoder.encode(json));
}

export function encodeChunkFrame(bytes) {
  const payload = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  return concatFrame(FRAME_CHUNK, payload);
}

export function encodeHeartbeatFrame(payload = null) {
  if (!payload) {
    return new Uint8Array([FRAME_HEARTBEAT]);
  }
  const json = JSON.stringify(payload);
  return concatFrame(FRAME_HEARTBEAT, textEncoder.encode(json));
}

function defaultRtcConfig() {
  return {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" }
    ]
  };
}

function optionalRtcConfig(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : null;
}

function clearMeshPeerRtcFallbackTimer(entry) {
  if (entry && entry.rtcFallbackTimer) {
    clearTimeout(entry.rtcFallbackTimer);
    entry.rtcFallbackTimer = null;
  }
}

function meshPeerChannelOpen(entry) {
  return Boolean(entry && entry.channel && entry.channel.readyState === "open");
}

function allocateMeshConnectionId(owner, peerId) {
  owner.meshSignalConnectionSequence =
    toSafeInteger(owner && owner.meshSignalConnectionSequence) + 1;
  return `${String(owner && owner.peerId || "mesh")}:${owner.meshSignalConnectionSequence}:${String(peerId || "peer")}`;
}

function meshPeerRtcFallbackPayload(entry, reason) {
  return {
    enabled: true,
    reason: String(reason || (entry && entry.rtcFallbackReason) || "connect-timeout"),
    attempt: toSafeInteger(entry && entry.rtcFallbackAttempt)
  };
}

function markMeshPeerRtcFallbackSucceeded(owner, peerId, entry) {
  clearMeshPeerRtcFallbackTimer(entry);
  if (!entry || !entry.rtcFallbackActive || entry.rtcFallbackSucceeded) {
    return;
  }
  entry.rtcFallbackSucceeded = true;
  entry.rtcFallbackSucceededAt = Date.now();
  if (owner && owner.stats) {
    owner.stats.meshRtcFallbackSuccesses = toSafeInteger(owner.stats.meshRtcFallbackSuccesses) + 1;
  }
  if (owner && owner.emitter) {
    owner.emitter.emit("mesh-rtc-fallback-open", {
      peerId,
      reason: entry.rtcFallbackReason || "",
      attempt: toSafeInteger(entry.rtcFallbackAttempt)
    });
  }
}

function scheduleMeshPeerRtcFallback(owner, peerId, entry, reason = "connect-timeout") {
  if (
    !owner
    || !owner.rtcFallbackConfig
    || toSafeInteger(owner.rtcFallbackAfterMs) <= 0
    || !entry
    || entry.direction !== "outbound"
    || entry.rtcFallbackAttempted
    || entry.rtcFallbackTimer
  ) {
    return;
  }
  entry.rtcFallbackTimer = setTimeout(() => {
    entry.rtcFallbackTimer = null;
    void startMeshPeerRtcFallback(owner, peerId, entry, reason);
  }, owner.rtcFallbackAfterMs);
}

async function startMeshPeerRtcFallback(owner, peerId, entry, reason = "connect-timeout") {
  if (
    !owner
    || !owner.rtcFallbackConfig
    || !entry
    || entry.closed
    || entry.rtcFallbackAttempted
    || meshPeerChannelOpen(entry)
    || !owner.peerConnections
    || owner.peerConnections.get(peerId) !== entry
    || !entry.pc
  ) {
    return false;
  }
  if (typeof entry.pc.setConfiguration !== "function") {
    return false;
  }

  const now = Date.now();
  entry.rtcFallbackAttempted = true;
  entry.rtcFallbackActive = true;
  entry.rtcConfigMode = "fallback";
  entry.rtcFallbackReason = String(reason || "connect-timeout");
  entry.rtcFallbackStartedAt = now;
  entry.rtcFallbackAttempt = toSafeInteger(entry.rtcFallbackAttempt) + 1;
  if (owner.stats) {
    owner.stats.meshRtcFallbacks = toSafeInteger(owner.stats.meshRtcFallbacks) + 1;
  }
  if (owner.emitter) {
    owner.emitter.emit("mesh-rtc-fallback", {
      peerId,
      reason: entry.rtcFallbackReason,
      attempt: entry.rtcFallbackAttempt
    });
  }

  try {
    entry.pc.setConfiguration(owner.rtcFallbackConfig);
    const offer = await entry.pc.createOffer({ iceRestart: true });
    await entry.pc.setLocalDescription(offer);
    owner._sendSignal({
      type: "signal",
      to: peerId,
      data: {
        description: entry.pc.localDescription ? entry.pc.localDescription.toJSON() : offer,
        connectionId: entry.meshConnectionId || undefined,
        rtcFallback: meshPeerRtcFallbackPayload(entry, entry.rtcFallbackReason),
        capabilities: meshCapabilityPayload(owner)
      }
    });
    scheduleMeshPeerRtcStatsSnapshot(entry);
    return true;
  } catch (error) {
    if (owner.stats) {
      owner.stats.meshRtcFallbackFailures = toSafeInteger(owner.stats.meshRtcFallbackFailures) + 1;
      owner.stats.meshPeerFailures = toSafeInteger(owner.stats.meshPeerFailures) + 1;
      recordSdkError(owner, "mesh-rtc-fallback-failed", error, { peerId });
    }
    if (owner.emitter) {
      owner.emitter.emit("error", new Error(`Mesh RTC fallback failed for ${peerId}: ${error.message || error}`));
    }
    if (typeof owner._removeMeshPeer === "function") {
      owner._removeMeshPeer(peerId, {
        scheduleReconnect: true,
        reason: "rtc-fallback-failed"
      });
    }
    return false;
  }
}

function applyRemoteMeshRtcFallback(owner, peerId, entry, fallbackInfo = {}) {
  if (!owner || !owner.rtcFallbackConfig || !entry || !entry.pc || entry.rtcFallbackActive) {
    return false;
  }
  if (typeof entry.pc.setConfiguration !== "function") {
    return false;
  }
  entry.pc.setConfiguration(owner.rtcFallbackConfig);
  entry.rtcFallbackAttempted = true;
  entry.rtcFallbackActive = true;
  entry.rtcConfigMode = "fallback";
  entry.rtcFallbackReason = String(fallbackInfo.reason || "remote-fallback-offer");
  entry.rtcFallbackStartedAt = Date.now();
  entry.rtcFallbackAttempt = toSafeInteger(fallbackInfo.attempt) || 1;
  if (owner.stats) {
    owner.stats.meshRtcFallbacks = toSafeInteger(owner.stats.meshRtcFallbacks) + 1;
  }
  if (owner.emitter) {
    owner.emitter.emit("mesh-rtc-fallback", {
      peerId,
      reason: entry.rtcFallbackReason,
      attempt: entry.rtcFallbackAttempt,
      remote: true
    });
  }
  scheduleMeshPeerRtcStatsSnapshot(entry);
  return true;
}

function clearRelayIngestQueue(owner) {
  const state = owner.relayIngestQueue;
  if (!state) return;
  owner.relayIngestQueue = null;
  clearTimeout(state.timer);
  const current = state.jobs[0];
  if (owner.ws === state.socket && current?.started && current.replay?.targetPeerId) {
    try {
      owner._sendSignal({ type: "relay-ingest-replay", action: "end",
        targetPeerId: current.replay.targetPeerId, replayId: current.replay.replayId });
    } catch { /* A failed socket must not prevent releasing retained media. */ }
  }
  state.jobs.length = 0;
  state.bytes = 0;
  state.frames = 0;
}

function queueRelayIngestFrames(owner, frames, replay = null) {
  if (!frames.length) return true;
  let state = owner.relayIngestQueue;
  const bytes = frames.reduce((total, frame) => total + frame.byteLength, 0);
  // Keep catch-up and media arriving during it bounded. Cached replay frames
  // are immutable SDK-owned bytes; only references are retained here.
  if ((state?.bytes || 0) + bytes > 32 * 1048576
    || (state?.frames || 0) + frames.length > 8192) {
    const socket = owner.ws;
    clearRelayIngestQueue(owner);
    const error = new Error("Relay catch-up queue exceeds bounded buffer");
    recordSdkError(owner, "publisher-relay-ingest-backpressure", error);
    owner.emitter.emit("error", error);
    socket?.close(1013, "relay-ingest-backpressure");
    return false;
  }
  if (!state) {
    state = { socket: owner.ws, jobs: [], bytes: 0, frames: 0, timer: null };
    owner.relayIngestQueue = state;
  }
  state.jobs.push({ frames: frames.slice(), index: 0, replay, started: false });
  state.bytes += bytes;
  state.frames += frames.length;
  owner.stats.relayIngestMaxQueuedBytes = Math.max(owner.stats.relayIngestMaxQueuedBytes || 0, state.bytes);
  if (!state.timer) pumpRelayIngestQueue(owner, state);
  return !state.failed;
}

function pumpRelayIngestQueue(owner, state) {
  if (owner.relayIngestQueue !== state) return;
  state.timer = null;
  if (owner.ws !== state.socket || state.socket.readyState !== WebSocket.OPEN
    || !owner.relayIngestDemandActive) {
    clearRelayIngestQueue(owner);
    return;
  }
  let sentBytes = 0;
  try {
    while (state.jobs.length && sentBytes < 128 * 1024
      && Number(state.socket.bufferedAmount || 0) < 256 * 1024) {
      const job = state.jobs[0], replay = job.replay;
      if (!job.started) {
        if (replay?.targetPeerId && !owner._sendSignal({ type: "relay-ingest-replay",
          action: "start", targetPeerId: replay.targetPeerId, replayId: replay.replayId })) {
          throw new Error("Relay catch-up target unavailable");
        }
        job.started = true;
        if (replay?.baseOnly) owner.stats.relayIngestBaseOnlyReplays += 1;
        if (replay?.exactCount) owner.stats.relayIngestExactResumeReplays += 1;
      }
      if (job.index < job.frames.length) {
        const frame = job.frames[job.index];
        state.socket.send(frame);
        owner.stats.relayIngestFramesSent += 1;
        owner.stats.relayIngestBytesSent += frame.byteLength;
        if (replay) {
          owner.stats.relayIngestReplayFramesSent += 1;
          owner.stats.relayIngestReplayBytesSent += frame.byteLength;
          const group = job.index < replay.baseCount ? "BaseOnly" : "ExactResume";
          if (replay.baseOnly && (group === "BaseOnly" || replay.exactCount)) {
            owner.stats["relayIngest" + group + "FramesSent"] += 1;
            owner.stats["relayIngest" + group + "BytesSent"] += frame.byteLength;
          }
        }
        sentBytes += frame.byteLength;
        state.bytes -= frame.byteLength;
        state.frames -= 1;
        job.frames[job.index++] = null;
      }
      if (job.index === job.frames.length) {
        if (replay?.targetPeerId) owner._sendSignal({ type: "relay-ingest-replay",
          action: "end", targetPeerId: replay.targetPeerId, replayId: replay.replayId });
        state.jobs.shift();
      }
    }
  } catch (error) {
    state.failed = true;
    clearRelayIngestQueue(owner);
    recordSdkError(owner, "publisher-relay-ingest-replay", error);
    owner.emitter.emit("error", error);
    state.socket.close(1013, "relay-ingest-send-failed");
    return;
  }
  if (state.jobs.length) state.timer = setTimeout(() => pumpRelayIngestQueue(owner, state), 10);
  else clearRelayIngestQueue(owner);
}

// Parallel RTC is negotiated per existing, signed mesh edge before startup.
// It never creates a new topology neighbor or carries media over signaling.
function configureMeshParallel(owner, options) {
  owner.meshParallelConnections = Math.trunc(parseNumber(options.meshParallelConnections, 0, 0, 32));
  if (!owner.meshParallelConnections) return;
  if (owner.meshParallelConnections < 2) throw new Error("Parallel RTC requires at least two auxiliary connections");
  if (options.meshDisposableLiveLane === true || options.meshLiveAssist === true) {
    throw new Error("Parallel RTC cannot be combined with disposable live or live-assist lanes");
  }
  owner.meshParallelMaxConnections = Math.trunc(parseNumber(options.meshParallelMaxConnections, 24, 2, 192));
  if (owner.meshMaxTotalPeers > 0) {
    owner.meshParallelMaxConnections = Math.min(owner.meshParallelMaxConnections, owner.meshMaxTotalPeers);
  }
  owner.meshParallelMaxBufferedBytes = parseNumber(options.meshParallelMaxBufferedBytes, 8 * 1048576, 65536, 64 * 1048576);
  owner.meshParallelMaxReorderBytes = parseNumber(options.meshParallelMaxReorderBytes, 8 * 1048576, 65536, 64 * 1048576);
  owner.meshParallelCooldowns = new Map();
  owner.meshParallelEvents = [];
}

function meshParallelAllowed(owner) {
  return Boolean(owner && owner.meshParallelConnections && (owner.signChunks === true
    || (owner.requireSigned && owner.verifySignatures)));
}

function meshParallelEvent(owner, entry, reason) {
  owner.meshParallelEvents.push({ peerId: entry.peerId, reason, at: Date.now() });
  if (owner.meshParallelEvents.length > 16) owner.meshParallelEvents.shift();
  owner.emitter.emit("mesh-parallel", { peerId: entry.peerId, reason });
}

function meshParallelConnectionSlots(owner) {
  let count = owner.peerConnections.size;
  for (const entry of owner.peerConnections.values()) {
    if (entry.parallel && !entry.parallel.closed) count += entry.parallel.count;
  }
  return count;
}

function meshParallelBaseCapacity(owner) {
  return !owner.meshParallelConnections
    || meshParallelConnectionSlots(owner) < owner.meshParallelMaxConnections;
}

function meshParallelCapacity(owner) {
  // Reserve ordinary upstream/standby and downstream slots before auxiliaries.
  const baseReserve = owner.meshMaxPeers ?? (owner.meshForwardMaxPeers + 2);
  return Math.max(0, owner.meshParallelMaxConnections - meshParallelConnectionSlots(owner)
    - Math.max(0, baseReserve - owner.peerConnections.size));
}

function meshParallelPeerLimit(owner, peerId) {
  const recent = owner.meshParallelCooldowns.get(peerId);
  return recent && recent.until > Date.now()
    ? Math.min(owner.meshParallelConnections, recent.count) : owner.meshParallelConnections;
}

function meshParallelBuffered(state) {
  return state && !state.closed ? state.queuedBytes
    + state.lanes.reduce((n, lane) => n + Number(lane.channel?.bufferedAmount || 0), 0) : 0;
}

function meshParallelTotals(owner) {
  let bufferedBytes = 0, reorderBytes = 0, connections = owner.peerConnections.size;
  for (const entry of owner.peerConnections.values()) {
    for (const channel of [entry.channel, entry.liveChannel, entry.repairChannel, entry.exactRepairChannel]) {
      bufferedBytes += Number(channel?.bufferedAmount || 0);
    }
    const state = entry.parallel;
    if (!state || state.closed) continue;
    bufferedBytes += meshParallelBuffered(state);
    reorderBytes += state.pendingBytes + (state.assembly?.data.byteLength || 0);
    connections += state.lanes.filter(lane => lane.pc && lane.pc.signalingState !== "closed").length;
  }
  return { bufferedBytes, reorderBytes, connections };
}

function meshParallelStats(owner) {
  return { ...meshParallelTotals(owner), reservedConnections: meshParallelConnectionSlots(owner),
    maxConnections: owner.meshParallelMaxConnections,
    maxBufferedBytes: owner.meshParallelMaxBufferedBytes, maxReorderBytes: owner.meshParallelMaxReorderBytes,
    events: owner.meshParallelEvents.map(event => ({ ...event })) };
}

function meshParallelPeerStats(state) {
  return { active: state.active && !state.closed, count: state.closed ? 0 : state.count,
    open: state.lanes.filter(lane => lane.channel?.readyState === "open").length,
    queuedBytes: meshParallelBuffered(state), pendingBytes: state.pendingBytes,
    assemblyBytes: state.assembly?.data.byteLength || 0,
    packetsSent: state.sent, packetsReceived: state.received, framesReassembled: state.frames,
    maxQueuedBytes: state.maxQueuedBytes, maxReorderBytes: state.maxReorderBytes,
    reason: state.reason || "" };
}

function meshMediaChannel(entry) {
  return entry?.parallel?.active && !entry.parallel.closed && entry.direction === "outbound"
    ? entry.parallel.sender : entry?.channel;
}

function meshParallelSendFull(owner, entry, bytes) {
  return Boolean(owner.meshParallelConnections
    && meshParallelTotals(owner).bufferedBytes + bytes + (entry?.parallel?.active ? 16400 : 0)
      > owner.meshParallelMaxBufferedBytes);
}

function closeMeshParallel(entry) {
  const state = entry && entry.parallel;
  if (!state || state.closed) return;
  state.closed = true;
  clearInterval(state.timer);
  for (const lane of state.lanes) {
    if (!lane) continue;
    try { lane.pc?.close(); } catch { /* Already closed. */ }
    lane.pendingCandidates.length = 0;
  }
  state.queue.length = 0;
  state.queuedBytes = 0;
  state.pending.clear();
  state.pendingBytes = 0;
  state.assembly = null;
}

function sendMeshParallelSignal(owner, entry, message) {
  if (entry.closed || owner.peerConnections.get(entry.peerId) !== entry) return false;
  return owner._sendSignal({ type: "signal", to: entry.peerId, data: {
    connectionId: entry.meshConnectionId || entry.remoteMeshConnectionId,
    meshParallel: { version: 1, ...message }
  } });
}

function failMeshParallel(owner, entry, reason, notify = true) {
  const state = entry.parallel;
  if (!state || state.closed || entry.closed || owner.peerConnections.get(entry.peerId) !== entry) return;
  state.reason = reason;
  if (notify) sendMeshParallelSignal(owner, entry, { kind: "abort" });
  const active = state.active;
  closeMeshParallel(entry);
  meshParallelEvent(owner, entry, reason);
  if (active) {
    if (owner.meshParallelCooldowns.size >= 128) owner.meshParallelCooldowns.delete(owner.meshParallelCooldowns.keys().next().value);
    owner.meshParallelCooldowns.set(entry.peerId, {
      until: Date.now() + 30000, count: state.count > 2 ? state.count - 1 : 0
    });
    // Never continue after losing part of a striped signed frame. Reopen this
    // owned edge through the existing signed resume/cache path.
    owner._removeMeshPeer(entry.peerId, { reason: "parallel-" + reason,
      suppressEstablishedFailure: true, scheduleReconnect: entry.direction === "outbound" });
  } else if (entry.direction === "outbound") {
    owner._sendMeshStartupFrames(entry.peerId, entry);
  }
}

function createMeshParallelState(owner, entry, count) {
  const state = { count, lanes: [], queue: [], queuedBytes: 0, nextPacket: 0, nextFrame: 0,
    head: 0, frameHead: 0, pending: new Map(), pendingBytes: 0, assembly: null,
    active: false, closed: false, busy: false, sent: 0, received: 0, frames: 0,
    maxQueuedBytes: 0, maxReorderBytes: 0, started: Date.now(), progressAt: Date.now() };
  entry.parallel = state;
  state.sender = {
    get readyState() { return entry.channel?.readyState || "closed"; },
    get bufferedAmount() { return Number(entry.channel?.bufferedAmount || 0) + meshParallelBuffered(state); },
    send(frame) {
      if (state.closed || !state.active) throw new Error("Parallel edge closed");
      const bytes = toUint8(frame);
      if (!bytes.byteLength || bytes.byteLength > 2 * 1048576 || state.nextFrame >= 0xffffffff) {
        throw new Error("Parallel frame limit exceeded");
      }
      if (meshParallelSendFull(owner, entry, bytes.byteLength)) throw new Error("Parallel send budget exceeded");
      // Idle time is not stalled delivery. Start a deadline for new work, but
      // never extend it just because more frames join an existing backlog.
      if (!state.queue.length) state.progressAt = Date.now();
      state.queue.push({ id: state.nextFrame++, data: bytes.slice(), offset: 0 });
      state.queuedBytes += bytes.byteLength;
      state.maxQueuedBytes = Math.max(state.maxQueuedBytes, meshParallelBuffered(state));
      pumpMeshParallel(owner, entry);
    }
  };
  state.timer = setInterval(() => {
    if (entry.closed || owner.peerConnections.get(entry.peerId) !== entry) { closeMeshParallel(entry); return; }
    if (!state.active && Date.now() - state.started > 5000) { failMeshParallel(owner, entry, "setup-timeout"); return; }
    pumpMeshParallel(owner, entry);
    if (state.active && (state.pendingBytes || state.assembly || state.queue.length)
      && Date.now() - state.progressAt > 5000) failMeshParallel(owner, entry, "media-timeout");
  }, 10);
  return state;
}

function meshParallelStartupPending(owner, entry) {
  if (entry.parallel) return !entry.parallel.closed && !entry.parallel.active;
  if (!meshParallelAllowed(owner) || entry.direction !== "outbound" || entry.startupSent
    || entry.remoteCapabilities?.meshParallel?.version !== 1) return false;
  const count = Math.min(meshParallelPeerLimit(owner, entry.peerId),
    entry.remoteCapabilities.meshParallel.connections, meshParallelCapacity(owner));
  if (count < 2) return false;
  createMeshParallelState(owner, entry, count);
  if (!sendMeshParallelSignal(owner, entry, { kind: "prepare", count })) {
    failMeshParallel(owner, entry, "signaling-unavailable", false);
  }
  return !entry.parallel.closed;
}

function attachMeshParallelChannel(owner, entry, lane, channel) {
  const state = entry.parallel;
  if (state.closed || entry.closed || lane.channel || channel.label !== "chunkcast-parallel-v1") {
    channel.close(); return;
  }
  lane.channel = channel;
  channel.binaryType = "arraybuffer";
  channel.bufferedAmountLowThreshold = 16384;
  channel.addEventListener("close", () => failMeshParallel(owner, entry, "channel-close"));
  channel.addEventListener("error", () => failMeshParallel(owner, entry, "channel-error"));
  channel.addEventListener("bufferedamountlow", () => pumpMeshParallel(owner, entry));
  channel.addEventListener("message", event => {
    if (entry.direction === "inbound") receiveMeshParallel(owner, entry, event.data);
    else failMeshParallel(owner, entry, "unexpected-media");
  });
  channel.addEventListener("open", () => {
    if (state.closed || entry.closed) return;
    if (state.lanes.filter(item => item.channel?.readyState === "open").length === state.count) {
      state.active = true;
      state.progressAt = Date.now();
      meshParallelEvent(owner, entry, "active");
      if (entry.direction === "outbound") owner._sendMeshStartupFrames(entry.peerId, entry);
    }
  });
}

function createMeshParallelLane(owner, entry, index) {
  const state = entry.parallel;
  if (state.lanes[index]) return state.lanes[index];
  const pc = new RTCPeerConnection(entry.rtcFallbackActive && owner.rtcFallbackConfig
    ? owner.rtcFallbackConfig : owner.rtcConfig);
  const lane = { pc, pendingCandidates: [], channel: null };
  state.lanes[index] = lane;
  pc.addEventListener("icecandidate", event => {
    if (event.candidate && !state.closed) sendMeshParallelSignal(owner, entry,
      { kind: "candidate", index, candidate: event.candidate.toJSON() });
  });
  pc.addEventListener("connectionstatechange", () => {
    if (pc.connectionState === "failed" || pc.connectionState === "closed") failMeshParallel(owner, entry, "connection-failed");
  });
  if (entry.direction === "outbound") attachMeshParallelChannel(owner, entry, lane,
    pc.createDataChannel("chunkcast-parallel-v1", { ordered: true }));
  else pc.addEventListener("datachannel", event => attachMeshParallelChannel(owner, entry, lane, event.channel));
  return lane;
}

async function handleMeshParallelSignal(owner, peerId, data) {
  const entry = owner.peerConnections.get(peerId), message = data.meshParallel;
  if (!entry || entry.closed || !meshParallelAllowed(owner) || !message || message.version !== 1
    || entry.remoteCapabilities?.meshParallel?.version !== 1
    || !data.connectionId || data.connectionId !== (entry.meshConnectionId || entry.remoteMeshConnectionId)) return;
  let state = entry.parallel;
  if (message.kind === "prepare") {
    if (entry.direction !== "inbound" || state || !Number.isInteger(message.count)
      || message.count < 2 || message.count > 32) return;
    const count = Math.min(message.count, meshParallelPeerLimit(owner, peerId), meshParallelCapacity(owner));
    if (count < 2) {
      sendMeshParallelSignal(owner, entry, { kind: "abort" }); return;
    }
    state = createMeshParallelState(owner, entry, count);
    sendMeshParallelSignal(owner, entry, { kind: "accept", count });
    return;
  }
  if (!state || state.closed) return;
  if (message.kind === "abort") { failMeshParallel(owner, entry, "remote-abort", false); return; }
  try {
    if (message.kind === "accept") {
      if (entry.direction !== "outbound" || state.lanes.length || !Number.isInteger(message.count)
        || message.count < 2 || message.count > state.count) return;
      state.count = message.count;
      // Reserve every lane before awaiting; early trickled candidates cannot
      // allocate additional associations or escape the negotiated budget.
      for (let i = 0; i < state.count; i++) createMeshParallelLane(owner, entry, i);
      await Promise.all(state.lanes.map(async (lane, index) => {
        const description = await lane.pc.createOffer();
        if (state.closed) return;
        await lane.pc.setLocalDescription(description);
        if (!state.closed) sendMeshParallelSignal(owner, entry,
          { kind: "description", index, description: lane.pc.localDescription.toJSON() });
      }));
      return;
    }
    const index = message.index;
    if (!Number.isInteger(index) || index < 0 || index >= state.count
      || !["candidate", "description"].includes(message.kind)) return;
    const lane = createMeshParallelLane(owner, entry, index);
    if (message.kind === "candidate" && message.candidate) {
      await addOrQueueIceCandidate(lane, message.candidate);
    } else if (message.kind === "description" && message.description) {
      const expected = entry.direction === "inbound" ? "offer" : "answer";
      if (message.description.type !== expected || lane.pc.remoteDescription || lane.descriptionPending) return;
      const sdp = message.description.sdp;
      const sections = typeof sdp === "string" && sdp.length <= 65536 ? sdp.match(/^m=.*$/gm) : null;
      if (!sections || sections.length !== 1 || !sections[0].startsWith("m=application ")) {
        throw new Error("Parallel RTC requires a single data-only description");
      }
      lane.descriptionPending = true;
      await lane.pc.setRemoteDescription(message.description);
      if (state.closed) return;
      await flushQueuedIceCandidates(lane);
      if (state.closed) return;
      if (expected === "offer") {
        const answer = await lane.pc.createAnswer();
        if (state.closed) return;
        await lane.pc.setLocalDescription(answer);
        if (!state.closed) sendMeshParallelSignal(owner, entry,
          { kind: "description", index, description: lane.pc.localDescription.toJSON() });
      }
    }
  } catch {
    if (!state.closed) failMeshParallel(owner, entry, "negotiation-failed");
  }
}

function pumpMeshParallel(owner, entry) {
  const state = entry.parallel;
  if (!state || state.closed || !state.active || entry.direction !== "outbound") return;
  try {
    let batch = 0;
    while (state.queue.length && batch++ < 64) {
      const channels = state.lanes.map(lane => lane.channel);
      if (channels.some(channel => channel?.readyState !== "open")) return;
      if (channels.reduce((n, channel) => n + channel.bufferedAmount, 0) >= 512 * 1024) return;
      let chosen = channels[state.nextPacket % channels.length];
      for (const channel of channels) if (channel.bufferedAmount < chosen.bufferedAmount) chosen = channel;
      const frame = state.queue[0], size = Math.min(16384, frame.data.byteLength - frame.offset);
      if (state.nextPacket >= 0xffffffff) { failMeshParallel(owner, entry, "sequence-limit"); return; }
      if (meshParallelTotals(owner).bufferedBytes + size + 16 > owner.meshParallelMaxBufferedBytes) return;
      const packet = new Uint8Array(16 + size), view = new DataView(packet.buffer);
      view.setUint32(0, state.nextPacket++); view.setUint32(4, frame.id);
      view.setUint32(8, frame.data.byteLength); view.setUint32(12, frame.offset);
      packet.set(frame.data.subarray(frame.offset, frame.offset + size), 16);
      chosen.send(packet);
      frame.offset += size; state.sent++;
      state.progressAt = Date.now();
      if (frame.offset === frame.data.byteLength) { state.queue.shift(); state.queuedBytes -= frame.data.byteLength; }
      state.maxQueuedBytes = Math.max(state.maxQueuedBytes, meshParallelBuffered(state));
    }
  } catch { failMeshParallel(owner, entry, "send-failed"); }
}

function receiveMeshParallel(owner, entry, data) {
  const state = entry.parallel;
  if (!state || state.closed || entry.closed) return;
  if (!(data instanceof ArrayBuffer) || data.byteLength < 17 || data.byteLength > 16400) {
    failMeshParallel(owner, entry, "packet-bounds"); return;
  }
  const sequence = new DataView(data).getUint32(0);
  if (sequence < state.head || state.pending.has(sequence)) return;
  if (sequence - state.head > 4096 || meshParallelTotals(owner).reorderBytes + data.byteLength > owner.meshParallelMaxReorderBytes) {
    failMeshParallel(owner, entry, "reorder-limit"); return;
  }
  state.active = true;
  // A first packet may arrive on a faster lane after a quiet stream interval.
  // Give its missing head a full deadline; later out-of-order packets must not
  // keep a genuinely stalled head alive.
  if (!state.pendingBytes && !state.assembly) state.progressAt = Date.now();
  state.pending.set(sequence, data); state.pendingBytes += data.byteLength; state.received++;
  state.maxReorderBytes = Math.max(state.maxReorderBytes, state.pendingBytes + (state.assembly?.data.byteLength || 0));
  void drainMeshParallel(owner, entry);
}

async function drainMeshParallel(owner, entry) {
  const state = entry.parallel;
  if (state.busy) return;
  state.busy = true;
  try {
    while (!state.closed && !entry.closed && state.pending.has(state.head)) {
      const packet = state.pending.get(state.head), view = new DataView(packet);
      const id = view.getUint32(4), total = view.getUint32(8), offset = view.getUint32(12), part = new Uint8Array(packet, 16);
      if (id !== state.frameHead || total < 1 || total > 2 * 1048576) throw new Error("frame-bounds");
      if (!state.assembly) {
        if (offset !== 0 || meshParallelTotals(owner).reorderBytes + total > owner.meshParallelMaxReorderBytes) throw new Error("assembly-limit");
        state.assembly = { data: new Uint8Array(total), offset: 0 };
      }
      if (state.assembly.data.byteLength !== total || state.assembly.offset !== offset || offset + part.length > total) throw new Error("fragment-range");
      state.pending.delete(state.head++); state.pendingBytes -= packet.byteLength;
      state.assembly.data.set(part, offset); state.assembly.offset += part.length; state.progressAt = Date.now();
      state.maxReorderBytes = Math.max(state.maxReorderBytes, state.pendingBytes + total);
      if (state.assembly.offset === total) {
        const frame = state.assembly.data;
        // Retain the assembly reservation until bounded SDK ingress finishes.
        await owner._queueMeshChannelMessage(entry.peerId, entry, frame.buffer);
        state.assembly = null; state.frameHead++; state.frames++;
      }
    }
  } catch (error) { failMeshParallel(owner, entry, String(error.message || "receive-failed")); }
  finally { state.busy = false; }
}

function closePeerConnection(entry) {
  if (!entry) {
    return;
  }
  entry.closed = true;
  if (entry.deliveryAckTimer) {
    clearTimeout(entry.deliveryAckTimer);
    entry.deliveryAckTimer = null;
  }
  closeMeshParallel(entry);
  clearMeshStartupDelivery(entry);
  clearMeshPeerRtcFallbackTimer(entry);
  if (entry.meshDisposableLiveReorderTimer) {
    clearTimeout(entry.meshDisposableLiveReorderTimer);
    entry.meshDisposableLiveReorderTimer = null;
  }
  if (entry.meshDisposableLivePendingPairs instanceof Map) {
    entry.meshDisposableLivePendingPairs.clear();
  }
  if (entry.meshLiveAssistLeases instanceof Map) {
    entry.meshLiveAssistLeases.clear();
  }
  entry.meshDisposableLivePendingBytes = 0;
  if (entry.channel) {
    try {
      entry.channel.close();
    } catch {
      // ignore
    }
  }
  if (entry.liveChannel) {
    try {
      entry.liveChannel.close();
    } catch {
      // ignore
    }
  }
  if (entry.repairChannel) {
    try {
      entry.repairChannel.close();
    } catch {
      // ignore
    }
  }
  if (entry.exactRepairChannel) {
    try {
      entry.exactRepairChannel.close();
    } catch {
      // ignore
    }
  }
  if (entry.pc) {
    try {
      entry.pc.close();
    } catch {
      // ignore
    }
  }
}

function hasRemoteDescription(pc) {
  return Boolean(pc && pc.remoteDescription && pc.remoteDescription.type);
}

async function addOrQueueIceCandidate(entry, candidate) {
  if (!entry || !entry.pc || !candidate) {
    return;
  }
  recordMeshPeerIceCandidate(entry, "remote", candidate);
  if (!hasRemoteDescription(entry.pc)) {
    if (!entry.pendingCandidates) {
      entry.pendingCandidates = [];
    }
    if (entry.pendingCandidates.length < MAX_PENDING_ICE_CANDIDATES) {
      entry.pendingCandidates.push(candidate);
    }
    return;
  }
  await entry.pc.addIceCandidate(candidate);
}

async function flushQueuedIceCandidates(entry) {
  if (!entry || !entry.pc || !entry.pendingCandidates || !entry.pendingCandidates.length) {
    return;
  }
  const pending = entry.pendingCandidates.splice(0, entry.pendingCandidates.length);
  for (let i = 0; i < pending.length; i++) {
    try {
      await entry.pc.addIceCandidate(pending[i]);
    } catch {
      // ICE candidates can become stale after reconnect or peer cleanup.
    }
  }
}

function reconnectBackoffDelay(baseMs, maxMs, attempt) {
  const exponential = baseMs * Math.pow(2, Math.max(0, attempt - 1));
  const capped = Math.min(maxMs, exponential);
  // Jitter avoids synchronized reconnect storms when a relay restarts.
  return capped + Math.random() * 150;
}

function peerSortValue(peerId) {
  const text = String(peerId || "");
  const match = text.match(/-(\d+)$/);
  if (match) {
    return Number(match[1]) || 0;
  }
  return text ? Number.MAX_SAFE_INTEGER : 0;
}

function shouldInitiateViewerMesh(localPeerId, remotePeerId) {
  const localValue = peerSortValue(localPeerId);
  const remoteValue = peerSortValue(remotePeerId);
  if (localValue !== remoteValue) {
    return localValue > 0 && remoteValue > 0 && localValue < remoteValue;
  }
  return String(localPeerId || "") < String(remotePeerId || "");
}

const CHANNEL_GRACE_MS = 300000;
const CHANNEL_SESSION_MS = 180000;
const CHANNEL_AUTH_MS = 30 * 86400000;
// Experimental local policy, never taken from a watch URL or an untrusted relay.
// Tightening this ceiling requires startup/repair measurements on target devices.
const CHANNEL_FRESHNESS_MAX_MS = 60000;
// Channel times follow the relay's clock. Devices are often minutes off, and
// viewers already trust the relay for current authorization. Larger offsets
// are not believable from a relay and are ignored.
const CHANNEL_CLOCK_MAX_OFFSET_MS = 24 * 3600000;
function channelClockOffset(relayNow) {
  const offset = Number.isSafeInteger(relayNow) ? relayNow - Date.now() : NaN;
  return Math.abs(offset) <= CHANNEL_CLOCK_MAX_OFFSET_MS ? offset : null;
}
const CHANNEL_ID_RE = /^ch-[a-z2-7]{32}$/;

function channelBytes(value, length = 0) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("channel-encoding-invalid");
  const bytes = fromBase64(value.replace(/-/g, "+").replace(/_/g, "/"));
  if ((length && bytes.length !== length) || channelBase64(bytes) !== value) throw new Error("channel-encoding-invalid");
  return bytes;
}

function channelBase64(bytes) {
  return toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function channelInteger(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error("channel-integer-invalid");
  return value;
}

function channelString(value, max = 256) {
  if (typeof value !== "string" || !value.length || value.length > max || !/^[\x21-\x7e]+$/.test(value)
    || /["\\]/.test(value)) throw new Error("channel-string-invalid");
  return value;
}

function channelPoint(point) {
  if (point === null) return null;
  if (!point || typeof point !== "object") throw new Error("channel-checkpoint-invalid");
  channelBytes(point.h, 32);
  return { sg: channelInteger(point.sg), seq: channelInteger(point.seq, 0, 0xffffffff),
    h: point.h, ts: channelInteger(point.ts) };
}

function channelBody(kind, body) {
  if (!body || body.v !== 1 || !CHANNEL_ID_RE.test(body.ch)) throw new Error("channel-body-invalid");
  const rev = channelInteger(body.rev, 1);
  if (kind === "everyday-auth") {
    if (!body.root || body.root.alg !== "Ed25519") throw new Error("channel-root-invalid");
    channelBytes(body.root.pk, 32);
    if (body.pk === null) {
      if (body.alg !== null) throw new Error("channel-key-invalid");
    } else {
      if (body.alg !== "Ed25519") throw new Error("channel-key-invalid");
      channelBytes(body.pk, 32);
    }
    return { v: 1, ch: body.ch, root: { alg: "Ed25519", pk: body.root.pk }, rev,
      alg: body.alg, pk: body.pk, iat: channelInteger(body.iat), exp: channelInteger(body.exp) };
  }
  if (kind === "session") {
    if (body.alg !== SIGN_ALG_ED25519 && body.alg !== SIGN_ALG_ECDSA_P256) throw new Error("channel-key-invalid");
    channelBytes(body.pk, body.alg === SIGN_ALG_ED25519 ? 32 : 65);
    return { v: 1, ch: body.ch, rev, sid: channelString(body.sid, 128), alg: body.alg, pk: body.pk,
      n: channelInteger(body.n), iat: channelInteger(body.iat), exp: channelInteger(body.exp),
      cp: channelPoint(body.cp), init: channelPoint(body.init) };
  }
  if (kind !== "admission" || !["publish", "replace"].includes(body.op)) throw new Error("channel-operation-invalid");
  channelBytes(body.sessionRef, 32);
  channelBytes(body.nonce, 32);
  return { v: 1, op: body.op, relay: channelString(body.relay), ch: body.ch, rev,
    sid: channelString(body.sid, 128), sessionRef: body.sessionRef, nonce: body.nonce };
}

function channelParse(kind, envelope) {
  if (!envelope || typeof envelope.body !== "string" || envelope.body.length > 5500) throw new Error("channel-envelope-invalid");
  if (Object.keys(envelope).length !== 2 || !Object.hasOwn(envelope, "body") || !Object.hasOwn(envelope, "sig")) throw new Error("channel-envelope-invalid");
  const bytes = channelBytes(envelope.body);
  const json = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  const body = channelBody(kind, JSON.parse(json));
  if (JSON.stringify(body) !== json) throw new Error("channel-noncanonical-body");
  channelBytes(envelope.sig, 64);
  return { body, bytes };
}

function channelPayload(kind, bytes) {
  const domain = textEncoder.encode(`chunkcast/v1/${kind}\0`);
  const out = new Uint8Array(domain.length + bytes.length);
  out.set(domain); out.set(bytes, domain.length);
  return out;
}

async function channelSign(kind, body, privateKey) {
  const bytes = textEncoder.encode(JSON.stringify(channelBody(kind, body)));
  const sig = await crypto.subtle.sign("Ed25519", privateKey, channelPayload(kind, bytes));
  return { body: channelBase64(bytes), sig: channelBase64(new Uint8Array(sig)) };
}

async function channelVerify(kind, envelope, publicKey) {
  const parsed = channelParse(kind, envelope);
  const key = await crypto.subtle.importKey("raw", channelBytes(publicKey, 32), "Ed25519", false, ["verify"]);
  if (!await crypto.subtle.verify("Ed25519", key, channelBytes(envelope.sig, 64), channelPayload(kind, parsed.bytes))) {
    throw new Error("channel-signature-invalid");
  }
  return parsed.body;
}

async function channelId(publicKey) {
  const digest = await digestSha256(channelPayload("channel-id\0Ed25519", channelBytes(publicKey, 32)));
  let bits = 0, value = 0, id = "ch-";
  const alphabet = "abcdefghijklmnopqrstuvwxyz234567";
  for (const byte of digest.slice(0, 20)) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { bits -= 5; id += alphabet[(value >>> bits) & 31]; }
  }
  return id;
}

async function channelSessionRef(envelope) {
  return channelBase64(await digestSha256(channelPayload("session-ref", channelParse("session", envelope).bytes)));
}

function channelTime(body, maxLifetime, now, allowExpired = false) {
  if (body.exp <= body.iat || body.exp - body.iat > maxLifetime || body.iat > now + CHANNEL_GRACE_MS
    || (!allowExpired && body.exp + CHANNEL_GRACE_MS <= now)) throw new Error("channel-certificate-expired");
}

async function channelAuthorization(envelope, expectedChannel, now = Date.now(), allowExpired = false) {
  const parsed = channelParse("everyday-auth", envelope).body;
  if (parsed.ch !== expectedChannel || await channelId(parsed.root.pk) !== expectedChannel) throw new Error("channel-id-mismatch");
  const auth = await channelVerify("everyday-auth", envelope, parsed.root.pk);
  channelTime(auth, CHANNEL_AUTH_MS, now, allowExpired);
  return auth;
}

async function channelSession(envelope, auth, now = Date.now()) {
  if (!auth.pk) throw new Error("channel-suspended");
  const session = await channelVerify("session", envelope, auth.pk);
  channelTime(session, CHANNEL_SESSION_MS, now);
  if (session.ch !== auth.ch || session.rev !== auth.rev || session.exp > auth.exp) throw new Error("channel-parent-mismatch");
  if (session.n === 0 && (session.cp || session.init)) throw new Error("channel-start-invalid");
  if (session.cp && (!session.init || session.cp.sg !== session.init.sg || session.cp.seq < session.init.seq)) throw new Error("channel-segment-mismatch");
  return session;
}

// Experimental channel protocol primitives. Keys stay with the caller; only signed
// public envelopes travel to the relay. Storage/backup UX is a separate adapter.
export const ChunkcastChannel = Object.freeze({
  isChannelId: value => CHANNEL_ID_RE.test(value),
  freshnessMaxMs: CHANNEL_FRESHNESS_MAX_MS,
  channelId,
  sessionRef: channelSessionRef,
  parse: (kind, envelope) => channelParse(kind, envelope).body,
  sign: channelSign,
  verifyAuthorization: channelAuthorization,
  verifySession: channelSession,
  async createRoot() {
    const keys = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
    const publicKey = channelBase64(new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey)));
    return { privateKey: keys.privateKey, publicKey, channelId: await channelId(publicKey) };
  },
  async authorize(root, publicKey, revision, now = Date.now()) {
    return channelSign("everyday-auth", { v: 1, ch: root.channelId,
      root: { alg: "Ed25519", pk: root.publicKey }, rev: revision,
      alg: publicKey === null ? null : "Ed25519", pk: publicKey,
      iat: now, exp: now + CHANNEL_AUTH_MS }, root.privateKey);
  },
  async createIdentity(root, revision = 1, now = Date.now()) {
    const keys = await crypto.subtle.generateKey("Ed25519", false, ["sign", "verify"]);
    const publicKey = channelBase64(new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey)));
    return { channelId: root.channelId, publicKey, privateKey: keys.privateKey,
      authorization: await this.authorize(root, publicKey, revision, now) };
  }
});

// Browser and Electron hosts already own their capture. Use the studio's
// peer-first defaults without changing the low-level constructor's behavior.
export function createBroadcastPublisher(options = {}) {
  const { signChunks = true, meshEnabled = true, meshTopologyMode = options.topologyMode || "server-assigned",
    relayMediaMode = options.relayMedia ?? (meshEnabled ? "fallback" : "all"),
    watchPageUrl = "https://chunkcast.com/watch.html" } = options;
  return new ChunkcastPublisher({
    // Older Safari supports MP4 recording but cannot create WebM.
    mimeTypeCandidates: [...DEFAULT_MIME_CANDIDATES, 'video/mp4;codecs="avc1.42E01E,mp4a.40.2"'],
    stopOnSourceEnd: true, ...options, signChunks, meshEnabled, meshTopologyMode, relayMediaMode, watchPageUrl
  });
}

function checkBroadcastStream(stream) {
  const tracks = stream?.getTracks?.();
  if (!tracks?.length || tracks.some(track => track.readyState !== "live")) {
    throw new Error("Choose a live media source before broadcasting.");
  }
  if (stream.getVideoTracks().length > 1 || stream.getAudioTracks().length > 1) {
    throw new Error("Combine sources into one video track and one audio track before broadcasting.");
  }
}

export class ChunkcastPublisher {
  constructor(options = {}) {
    this.relayUrl = normalizeRelayUrl(options.relayUrl);
    this.watchPageUrl = options.watchPageUrl || "";
    this.stopOnSourceEnd = options.stopOnSourceEnd === true;
    this.remoteAudio = options.remoteAudio === true;
    this.room = String(options.room || createRoomId("live"));
    this.authQuery = String(options.authQuery || "");
    this.streamId = String(options.streamId || createRoomId("stream"));
    this.signChunks = options.signChunks === true;
    this.channelIdentity = options.channelIdentity || null;
    this.channelReplace = options.channelReplace === true;
    this.channelCertificate = null;
    this.channelCounter = 0;
    this.channelCheckpoint = null;
    this.channelInit = null;
    this.channelRenewAt = 0;
    this.channelRenewPending = null;
    this.channelDeadline = 0;
    this.channelLeaseTimer = null;
    this.channelCertificateDeadlines = new WeakMap();
    this.channelPendingInit = null;
    this.channelDurability = null;
    if (this.channelIdentity) {
      if (!CHANNEL_ID_RE.test(this.channelIdentity.channelId) || !this.channelIdentity.privateKey) throw new Error("channel-identity-invalid");
      this.room = this.channelIdentity.channelId;
      this.signChunks = true;
    } else if (CHANNEL_ID_RE.test(this.room)) {
      throw new Error("channel-identity-required");
    }
    // Experimental WebM shared presentation timeline. Zero preserves normal playback.
    this.sharedPlaybackDelayMs = parseNumber(options.sharedPlaybackDelayMs, 0, 0, 30000);
    if (this.sharedPlaybackDelayMs && (!this.signChunks || options.meshEnabled !== true)) {
      throw new Error("Shared playback requires signed mesh publishing");
    }
    this.sharedPlaybackOriginMs = null;
    this.preferredSigningAlg = normalizeSigningAlgorithm(options.signingAlgorithm);
    this.timesliceMs = parseNumber(options.timesliceMs, 600, 150, 10000);
    this.heartbeatMs = parseNumber(options.heartbeatMs, 2000, 300, 15000);
    this.videoBitsPerSecond = parseNumber(options.videoBitsPerSecond, 1500000, 100000,
      options.signChunks === true && parseNumber(options.meshParallelConnections, 0, 0, 32) >= 2
        ? 20000000 : 10000000);
    // A new MediaRecorder segment is a distinct byte stream. Splicing its
    // header/init into an existing viewer SourceBuffer can be accepted without
    // error while permanently stopping the playable range from advancing.
    // Serve the bounded startup replay cache to joiners by default so audience
    // churn never resets the stream already feeding existing viewers.
    this.restartOnViewerJoin = options.restartOnViewerJoin === true;
    this.restartOnViewerJoinMinIntervalMs = parseNumber(
      options.restartOnViewerJoinMinIntervalMs,
      2000,
      0,
      60000
    );
    this.meshEnabled = options.meshEnabled === true;
    this.meshTopologyMode = normalizeMeshTopologyMode(options.meshTopologyMode || options.topologyMode);
    this.meshSeedRole = "publisher";
    this.relayMediaMode = normalizeRelayMediaMode(
      Object.prototype.hasOwnProperty.call(options, "relayMediaMode")
        ? options.relayMediaMode
        : options.relayMedia
    );
    this.relayMedia = this.relayMediaMode !== RELAY_MEDIA_MODE_OFF;
    this.relayIngestDemandControlled = this.relayMediaMode === RELAY_MEDIA_MODE_FALLBACK
      && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED;
    this.relayIngestDemandActive = !this.relayIngestDemandControlled;
    this.relayIngestStopGraceMs = parseNumber(options.relayIngestStopGraceMs, 5000, 0, 60000);
    this.relayIngestStopTimer = null;
    this.meshMaxPeers = parseNumber(options.meshMaxPeers, 5, 0, 64);
    this.meshRecoveryReservePeers = Math.trunc(parseNumber(options.meshRecoveryReservePeers, 0, 0, 63));
    if (this.meshRecoveryReservePeers > 0 && (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || this.meshRecoveryReservePeers >= this.meshMaxPeers)) {
      throw new Error("Mesh recovery reserve requires assigned topology and a larger total peer cap");
    }
    this.meshFanoutLimit = parseNumber(
      options.meshFanoutLimit ?? options.meshFanout,
      this.meshMaxPeers,
      0,
      64
    );
    this.meshFanoutPlanner = normalizeMeshFanoutPlanner(options.meshFanoutPlanner || options.meshFanoutPlannerMode);
    configureMeshParallel(this, options);
    this.meshMaxBufferedAmount = parseNumber(
      options.meshMaxBufferedAmount,
      DEFAULT_MESH_MAX_BUFFERED_AMOUNT,
      64 * 1024,
      64 * 1024 * 1024
    );
    this.meshBufferedAmountLowThreshold = parseNumber(
      options.meshBufferedAmountLowThreshold,
      DEFAULT_MESH_BUFFERED_LOW_THRESHOLD,
      0,
      this.meshMaxBufferedAmount
    );
    this.meshRepairMaxBufferedAmount = parseNumber(
      options.meshRepairMaxBufferedAmount,
      Math.min(DEFAULT_MESH_REPAIR_MAX_BUFFERED_AMOUNT, this.meshMaxBufferedAmount),
      64 * 1024,
      this.meshMaxBufferedAmount
    );
    this.meshBackpressureCloseMs = parseNumber(options.meshBackpressureCloseMs, 8000, 0, 60000);
    this.meshDisposableLiveLaneEnabled = options.meshDisposableLiveLane === true;
    const meshDisposableLiveRetransmitConfigured = Object.prototype.hasOwnProperty.call(
      options,
      "meshDisposableLiveMaxRetransmits"
    );
    const meshDisposableLiveLifetimeConfigured = Object.prototype.hasOwnProperty.call(
      options,
      "meshDisposableLiveMaxPacketLifeTimeMs"
    );
    // Live assist relies on exact repair and independent peer lanes, so one
    // retransmission is a better default than a time-based retry window: it
    // sharply lowers residual loss without creating an unbounded ordered tail.
    // An explicit packet lifetime still wins when the caller prefers it.
    const meshDisposableLiveUsesRetransmitLimit = meshDisposableLiveRetransmitConfigured
      || (options.meshLiveAssist === true && !meshDisposableLiveLifetimeConfigured);
    this.meshDisposableLiveMaxRetransmits = meshDisposableLiveUsesRetransmitLimit
      ? Math.trunc(parseNumber(options.meshDisposableLiveMaxRetransmits, 1, 0, 10))
      : null;
    this.meshDisposableLiveMaxPacketLifeTimeMs = meshDisposableLiveUsesRetransmitLimit
      ? null
      : Math.trunc(parseNumber(
          options.meshDisposableLiveMaxPacketLifeTimeMs,
          DEFAULT_MESH_DISPOSABLE_LIVE_MAX_PACKET_LIFETIME_MS,
          1,
          60_000
        ));
    this.meshDisposableLiveMaxBufferedAmount = parseNumber(
      options.meshDisposableLiveMaxBufferedAmount,
      DEFAULT_MESH_DISPOSABLE_LIVE_MAX_BUFFERED_AMOUNT,
      64 * 1024,
      this.meshMaxBufferedAmount
    );
    this.meshDisposableLiveReorderWaitMs = parseNumber(
      options.meshDisposableLiveReorderWaitMs,
      DEFAULT_MESH_DISPOSABLE_LIVE_REORDER_WAIT_MS,
      0,
      1000
    );
    this.meshDisposableLiveReorderMaxPairs = Math.trunc(parseNumber(
      options.meshDisposableLiveReorderMaxPairs,
      DEFAULT_MESH_DISPOSABLE_LIVE_REORDER_MAX_PAIRS,
      1,
      256
    ));
    this.meshLiveAssistEnabled = Boolean(
      options.meshLiveAssist === true
      && this.meshDisposableLiveLaneEnabled
      && this.signChunks
      && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
    );
    this.meshStartupReplayMaxBytes = parseNumber(
      options.meshStartupReplayMaxBytes,
      DEFAULT_MESH_STARTUP_REPLAY_MAX_BYTES,
      0,
      128 * 1024 * 1024
    );
    this.meshRepairCacheMaxBytes = parseNumber(
      options.meshRepairCacheMaxBytes,
      DEFAULT_MESH_REPAIR_CACHE_MAX_BYTES,
      0,
      128 * 1024 * 1024
    );
    this.meshRepairCacheMaxAgeMs = parseNumber(
      options.meshRepairCacheMaxAgeMs,
      DEFAULT_MESH_REPAIR_CACHE_MAX_AGE_MS,
      1000,
      120_000
    );
    this.meshRepairMaxRange = parseNumber(
      options.meshRepairMaxRange,
      DEFAULT_MESH_REPAIR_MAX_RANGE,
      1,
      64
    );
    this.meshFragmentationMode = normalizeMeshFragmentationMode(options);
    this.meshFragmentationEnabled = this.meshFragmentationMode !== MESH_FRAGMENTATION_MODE_OFF;
    this.meshFragmentationRequiresCapability = this.meshFragmentationMode === MESH_FRAGMENTATION_MODE_AUTO
      || options.meshFragmentationRequireCapability === true
      || options.meshDataChannelFragmentationRequireCapability === true;
    this.meshFragmentMaxBytes = parseNumber(
      options.meshFragmentMaxBytes ?? options.meshDataChannelMaxFrameBytes,
      DEFAULT_MESH_FRAGMENT_MAX_BYTES,
      MESH_FRAGMENT_HEADER_BYTES + 1,
      DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES
    );
    this.meshFragmentMaxFrameBytes = parseNumber(
      options.meshFragmentMaxFrameBytes,
      DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES,
      this.meshFragmentMaxBytes,
      64 * 1024 * 1024
    );
    this.meshFragmentMessageId = 0;
    this.meshReconnectDelayMs = parseNumber(options.meshReconnectDelayMs, 1200, 100, 30000);
    this.meshReconnectMaxDelayMs = parseNumber(options.meshReconnectMaxDelayMs, 10000, 500, 60000);
    this.meshMaxReconnectAttempts = parseNumber(options.meshMaxReconnectAttempts, 8, 0, 100);
    this.meshSourceRequestsEnabled = options.meshSourceRequestsEnabled !== false;
    this.meshSourceRequestReplaceStalePeer = options.meshSourceRequestReplaceStalePeer === true;
    this.meshSourceRequestMinStaleMs = parseNumber(options.meshSourceRequestMinStaleMs, 3000, 500, 120000);
    this.meshSourceRequestCooldownMs = parseNumber(options.meshSourceRequestCooldownMs, 8000, 500, 300000);
    this.meshSourceRequestHealthPolicy = Object.prototype.hasOwnProperty.call(options, "meshSourceRequestHealthPolicy")
      ? normalizeSourceRequestHealthPolicy(options.meshSourceRequestHealthPolicy)
      : SOURCE_REQUEST_HEALTH_POLICY_REPORT_ONLY;
    this.rtcConfig = optionalRtcConfig(options.rtcConfig) || defaultRtcConfig();
    this.rtcFallbackConfig = optionalRtcConfig(options.rtcFallbackConfig);
    this.rtcFallbackAfterMs = this.rtcFallbackConfig
      ? parseNumber(options.rtcFallbackAfterMs ?? options.meshRtcFallbackAfterMs, 2500, 0, 60000)
      : 0;
    this.autoReconnect = options.autoReconnect !== false;
    this.reconnectBaseDelayMs = parseNumber(options.reconnectBaseDelayMs, 600, 100, 10000);
    this.reconnectMaxDelayMs = parseNumber(options.reconnectMaxDelayMs, 8000, 500, 60000);
    this.reconnectMaxAttempts = parseNumber(options.reconnectMaxAttempts, 15, 0, 1000);
    this.socketOpenTimeoutMs = parseNumber(options.socketOpenTimeoutMs, 12000, 1000, 120000);
    this.defaultSourcePathType = normalizeSourcePathType(
      (options.source && options.source.defaultPathType) || options.defaultSourcePathType,
      "chunkcast-ws"
    );
    // A reconnect only "counts" as recovered once it survives this long; a relay
    // that accepts then immediately drops must still exhaust the attempt budget.
    this.reconnectStableMs = parseNumber(options.reconnectStableMs, 5000, 0, 60000);
    this.mimeTypeCandidates = Array.isArray(options.mimeTypeCandidates)
      ? options.mimeTypeCandidates.slice()
      : DEFAULT_MIME_CANDIDATES.slice();

    this.emitter = new TinyEmitter();
    this.stream = null;
    this.ws = null;
    this.recorder = null;
    this.running = false;
    this.stopping = false;
    this.restartPending = false;
    this.lastRecorderRestartAt = 0;
    this.recorderSizeTimer = null;
    this.recorderVideoSize = "";
    this.pendingRecorderVideoSize = null;
    this.lastRecorderSizeRestartAt = -Infinity;
    this.userClosed = false;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
    this.heartbeatTimer = null;
    this.currentMimeType = "";
    this.signingContext = null;
    this.signingSegmentId = 0;
    this.signingSequence = 0;
    this.previousChunkHash = new Uint8Array(32);
    this.waitingForRecorderInitSegment = true;
    this.peerId = "";
    this.meshSignalConnectionSequence = 0;
    this.peerConnections = new Map();
    this.meshKnownViewers = new Map();
    this.meshAssignedDownstreamPeerIds = new Set();
    this.meshTopologyEpoch = 0;
    this.meshReconnectTimers = new Map();
    this.meshSourceRequestLastAcceptedAt = new Map();
    this.meshSourceRequestPeerStats = new Map();
    this.meshSourceRequestPromotedPeers = new Set();
    this.lastHeaderFrame = null;
    this.lastInitFrames = [];
    resetMeshStartupReplayCache(this);
    resetMeshRepairCache(this);

    this.stats = {
      connectedAt: 0,
      chunksSent: 0,
      bytesSent: 0,
      viewerCount: 0,
      feedbackCount: 0,
      signedChunksSent: 0,
      signatureErrors: 0,
      meshPeers: 0,
      meshOpenPeers: 0,
      meshTopologyAssignmentsReceived: 0,
      meshTopologyCapacityAdvertisements: 0,
      meshFramesSent: 0,
      meshBytesSent: 0,
      meshFramesDropped: 0,
      meshBytesDropped: 0,
      meshFanoutLimit: this.meshFanoutLimit,
      meshFanoutPlannerMode: this.meshFanoutPlanner,
      meshFanoutDecisions: 0,
      meshFanoutSkipped: 0,
      meshFanoutLastAvailable: 0,
      meshFanoutLastSelected: 0,
      meshFanoutPlannerDecisions: 0,
      meshFanoutPlannerApplied: 0,
      meshFanoutPlannerMismatches: 0,
      meshFanoutPlannerLastSelected: 0,
      meshFanoutPlannerLastHeuristicSelected: 0,
      meshBackpressureEvents: 0,
      meshDisposableLiveLaneEnabled: this.meshDisposableLiveLaneEnabled,
      meshDisposableLiveMaxRetransmits: this.meshDisposableLiveMaxRetransmits,
      meshDisposableLiveMaxPacketLifeTimeMs: this.meshDisposableLiveMaxPacketLifeTimeMs,
      meshDisposableLiveBufferedAmountLimit: this.meshDisposableLiveMaxBufferedAmount,
      meshDisposableLiveReorderWaitMs: this.meshDisposableLiveReorderWaitMs,
      meshDisposableLiveReorderMaxPairs: this.meshDisposableLiveReorderMaxPairs,
      meshDisposableLiveMaxBufferedAmount: 0,
      meshDisposableLiveChannelsOpened: 0,
      meshDisposableLiveChannelsClosed: 0,
      meshDisposableLiveChannelErrors: 0,
      meshDisposableLiveChannelsRejected: 0,
      meshBoundedRepairChannelsOpened: 0,
      meshBoundedRepairChannelsClosed: 0,
      meshBoundedRepairChannelErrors: 0,
      meshBoundedRepairChannelsRejected: 0,
      meshBoundedRepairPairsSent: 0,
      meshBoundedRepairFramesSent: 0,
      meshBoundedRepairBytesSent: 0,
      meshBoundedRepairFramesReceived: 0,
      meshBoundedRepairBytesReceived: 0,
      meshBoundedRepairBackpressureRejects: 0,
      meshExactRepairChannelsOpened: 0,
      meshExactRepairChannelsClosed: 0,
      meshExactRepairChannelErrors: 0,
      meshExactRepairPairsSent: 0,
      meshExactRepairFramesSent: 0,
      meshExactRepairBytesSent: 0,
      meshExactRepairFramesReceived: 0,
      meshExactRepairBytesReceived: 0,
      meshExactRepairBackpressureRejects: 0,
      meshDisposableLivePairsSent: 0,
      meshDisposableLivePairsReceived: 0,
      meshDisposableLivePairsDropped: 0,
      meshDisposableLiveFramesSent: 0,
      meshDisposableLiveFramesReceived: 0,
      meshDisposableLiveBytesSent: 0,
      meshDisposableLiveBytesReceived: 0,
      meshDisposableLiveBytesDropped: 0,
      meshDisposableLiveBackpressureDrops: 0,
      meshDisposableLiveEncodeFailures: 0,
      meshDisposableLiveDecodeFailures: 0,
      meshDisposableLiveSendFailures: 0,
      meshDisposableLivePairsBuffered: 0,
      meshDisposableLivePairsReordered: 0,
      meshDisposableLiveGapReleases: 0,
      meshDisposableLiveEarlyRepairRequests: 0,
      meshDisposableLiveLatePairsDropped: 0,
      meshDisposableLiveDuplicatePairsDropped: 0,
      meshDisposableLivePendingOverflows: 0,
      meshDisposableLivePendingPairs: 0,
      meshDisposableLivePendingBytes: 0,
      meshDisposableLiveMaxPendingPairs: 0,
      meshDisposableLiveMaxPendingBytes: 0,
      meshLiveAssistEnabled: this.meshLiveAssistEnabled,
      meshLiveAssistLeaseRequestsReceived: 0,
      meshLiveAssistLeaseRequestsRejected: 0,
      meshLiveAssistStaleLeaseRequestsRejected: 0,
      meshLiveAssistLastLeaseRejectReason: "",
      meshLiveAssistLastLeaseRejectAt: 0,
      meshLiveAssistLeasesAccepted: 0,
      meshLiveAssistLeaseCommitsAccepted: 0,
      meshLiveAssistLeaseCancellationsReceived: 0,
      meshLiveAssistControlSignalsSent: 0,
      meshLiveAssistControlSignalsReceived: 0,
      meshLiveAssistControlSignalSendFailures: 0,
      meshLiveAssistControlSignalsRejected: 0,
      meshLiveAssistDataChannelControlFallbacks: 0,
      meshLiveAssistAcksSent: 0,
      meshLiveAssistAckSendFailures: 0,
      meshLiveAssistProviderLeasesCompleted: 0,
      meshLiveAssistProviderLeasesCleared: 0,
      meshLiveAssistProviderMaxLeasesActive: 0,
      meshLiveAssistPairsSent: 0,
      meshLiveAssistPairsSkipped: 0,
      meshLiveAssistSendFailures: 0,
      meshLiveAssistCachedPairsSent: 0,
      meshLiveAssistCachedPairSendFailures: 0,
      meshLiveAssistBoundedRepairPairsSent: 0,
      meshLiveAssistOrderedFallbackPairs: 0,
      meshLiveAssistLastPlanId: 0,
      meshLiveAssistLastSequenceSent: null,
      meshDeliveryAcksReceived: 0,
      meshDeliveryAckLastReceivedAt: 0,
      meshPeerReconnects: 0,
      meshPeerFailures: 0,
      meshRtcFallbacks: 0,
      meshRtcFallbackSuccesses: 0,
      meshRtcFallbackFailures: 0,
      meshSourceRequestsReceived: 0,
      meshSourceRequestsAccepted: 0,
      meshSourceRequestLastReceivedAt: 0,
      meshSourceRequestLastId: "",
      meshSourceRequestResponsesSent: 0,
      meshSourceRequestResponseSendFailures: 0,
      meshSourceRequestAcceptancesByReason: {},
      meshSourceRequestsRejected: 0,
      meshSourceRequestRejectionsByReason: {},
      meshSourceRequestHealthPolicyDecisions: 0,
      meshSourceRequestHealthPolicyEligible: 0,
      meshSourceRequestHealthPolicyBlocked: 0,
      meshSourceRequestHealthPolicyBlocksByReason: {},
      meshStartupRequestsReceived: 0,
      meshStartupRequestsRejected: 0,
      meshStartupReplaysSent: 0,
      meshStartupReplayFramesSent: 0,
      meshStartupReplayBufferedAmountLimit: this.meshRepairMaxBufferedAmount,
      meshStartupReplayBackpressureRejects: 0,
      meshStartupReplayBackpressureBytesRejected: 0,
      meshStartupReplayTrims: 0,
      meshStartupReplayFramesTrimmed: 0,
      meshStartupReplayBytesTrimmed: 0,
      meshStartupDuplicateFramesSuppressed: 0,
      meshStartupDuplicateChunksSuppressed: 0,
      meshStartupDuplicateBytesSuppressed: 0,
      meshRepairRequestsReceived: 0,
      meshRepairRequestsRejected: 0,
      meshRepairResponsesSent: 0,
      meshRepairChunksSent: 0,
      meshRepairBufferedAmountLimit: this.meshRepairMaxBufferedAmount,
      meshRepairBackpressureRejects: 0,
      meshRepairBackpressureBytesRejected: 0,
      meshRepairPartialResponses: 0,
      meshRepairResultsSent: 0,
      meshRepairResultSendFailures: 0,
      meshRepairUnavailableResultsSent: 0,
      meshRepairChunksCached: 0,
      meshRepairCacheEvictions: 0,
      meshFragmentationEnabled: this.meshFragmentationEnabled,
      meshFragmentationMode: this.meshFragmentationMode,
      meshFragmentationRequiresCapability: this.meshFragmentationRequiresCapability,
      meshFragmentMaxBytes: this.meshFragmentMaxBytes,
      meshFramesFragmented: 0,
      meshFragmentsSent: 0,
      meshFragmentBytesSent: 0,
      meshFragmentationCapabilitySkips: 0,
      meshFragmentationFailures: 0,
      meshPeerFailureEvents: [],
      meshMaxBufferedAmount: 0,
      meshSignalsSent: 0,
      meshSignalsReceived: 0,
      meshSignalSendFailures: 0,
      meshStaleSignalsIgnored: 0,
      relayIngestDemandSignals: 0,
      relayIngestDemandActivations: 0,
      relayIngestDemandIdleTransitions: 0,
      relayIngestReplayFramesSent: 0,
      relayIngestFreshSegments: 0,
      relayIngestReplayBytesSent: 0,
      relayIngestMaxQueuedBytes: 0,
      relayIngestBaseOnlyReplays: 0,
      relayIngestBaseOnlyFramesSent: 0,
      relayIngestBaseOnlyBytesSent: 0,
      relayIngestExactResumeReplays: 0,
      relayIngestExactResumeFramesSent: 0,
      relayIngestExactResumeBytesSent: 0,
      relayIngestExactResumeMisses: 0,
      relayIngestFramesSent: 0,
      relayIngestBytesSent: 0,
      relayIngestFramesSkipped: 0,
      relayIngestBytesSkipped: 0,
      errors: 0,
      errorReasons: {},
      lastError: null
    };
  }

  on(eventName, handler) {
    return this.emitter.on(eventName, handler);
  }

  setRoom(room) {
    this.room = String(room || "").trim() || createRoomId("live");
  }

  setStreamId(streamId) {
    this.streamId = String(streamId || "").trim() || createRoomId("stream");
  }

  setRelayUrl(relayUrl) {
    this.relayUrl = normalizeRelayUrl(relayUrl);
  }

  setMeshPeerTargetTrust(peerId, trustTier, options = {}) {
    return setMeshPeerTargetTrust(this.peerConnections, peerId, trustTier, options);
  }

  getPublishUrl() {
    const url = buildRoleUrl(this.relayUrl, this.room, "publisher", this.authQuery);
    return appendRoleUrlQuery(url, {
      channelReplace: this.channelIdentity && this.channelReplace ? "1" : null,
      relayMedia: this.relayMediaMode === RELAY_MEDIA_MODE_FALLBACK ? RELAY_MEDIA_MODE_FALLBACK : null,
      meshBootstrap: this.meshEnabled && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
        ? "assigned" : null
    });
  }

  getWatchUrl(watchPageUrl = this.watchPageUrl) {
    const base = String(watchPageUrl || "").trim();
    if (!base) {
      return "";
    }
    if (this.watchPageUrl && this.signChunks && !this.channelIdentity &&
        (!this.running || (!this.recorder && !this.mp4Source) || !this.signingContext)) return "";
    const url = new URL(base, globalThis.location?.href);
    url.searchParams.delete("channel");
    url.searchParams.set("room", this.room);
    url.searchParams.set("relay", this.relayUrl);
    url.searchParams.set("autoplay", "1");
    if (this.channelIdentity) {
      url.searchParams.delete("room");
      url.searchParams.delete("sig");
      url.searchParams.set("channel", this.room);
      url.searchParams.delete("channelwindow");
      url.hash = "";
      return url.toString();
    }
    if (this.signChunks && this.signingContext) {
      url.searchParams.set("sig", "1");
      const signerHash = new URLSearchParams();
      signerHash.set("pk", this.signingContext.publicKeyB64);
      signerHash.set("alg", this.signingContext.alg);
      signerHash.set("sid", this.streamId);
      url.hash = signerHash.toString();
    } else {
      url.searchParams.delete("sig");
      url.hash = "";
    }
    return url.toString();
  }

  async start(stream) {
    return this._start(stream, null);
  }

  // One-time broadcasts from an external H.264/AAC-LC muxer. Callers must
  // await each write. Never queue stale live fragments through a reconnect.
  async startFragmentedMp4(init) {
    if (this.channelIdentity || this.sharedPlaybackDelayMs || this.remoteAudio) {
      throw new Error("Incompatible fragmented MP4 publisher options");
    }
    let source;
    try {
      source = avcFragmentSource(init);
    } catch (error) {
      error.code = "INVALID_MP4_INIT";
      throw error;
    }
    return this._start(null, source);
  }

  async writeFragment(fragment) {
    const source = this.mp4Source;
    if (!source || !this.running) throw new Error("Start a fragmented MP4 broadcast first");
    if (source.writing) throw new Error("Await the previous MP4 fragment");
    if (!(fragment instanceof Uint8Array) || !fragment.length || fragment.length > 8 * 1024 * 1024) {
      throw new Error("Invalid MP4 fragment size");
    }
    const boxes = mp4Boxes(fragment);
    if (boxes.length !== 2 || boxes[0].type !== "moof" || boxes[1].type !== "mdat") {
      throw new Error("Expected one complete MP4 moof/mdat pair");
    }
    if (this.ws?.readyState !== WebSocket.OPEN) return false;
    const segment = this.signingSegmentId;
    source.writing = true;
    try {
      if (this.waitingForRecorderInitSegment) {
        if (!mp4RandomAccess(fragment, source.tracks)) return false;
        if (!await this._publishPayload(source.init)) return false;
      }
      if (source !== this.mp4Source || segment !== this.signingSegmentId) return false;
      return await this._publishPayload(fragment);
    } finally {
      source.writing = false;
    }
  }

  async _start(stream, mp4Source) {
    if (this.running) {
      throw new Error("Publisher is already running");
    }
    if (!stream && !mp4Source) {
      throw new Error("Publisher requires a MediaStream");
    }
    if (!mp4Source && this.stopOnSourceEnd) checkBroadcastStream(stream);

    const controller = new AbortController();
    this.publishController = controller;
    const checkActive = () => {
      if (controller.signal.aborted) throw new Error("Publisher startup cancelled");
    };
    this.stream = stream;
    this.mp4Source = mp4Source;
    if (this.channelIdentity) {
      this.streamId = createRoomId("stream");
      this.channelCounter = 0;
      this.channelCertificate = null;
      this.channelCheckpoint = null;
      this.channelInit = null;
      this.channelPendingInit = null;
      this.channelDeadline = 0;
    }
    this.stopping = false;
    this.running = true;
    this.userClosed = false;
    this.reconnectAttempts = 0;
    this._clearReconnectTimer();
    this._clearRelayIngestStopTimer();
    clearRelayIngestQueue(this);
    if (this.relayIngestDemandControlled) {
      this.relayIngestDemandActive = false;
    }

    try {
      if (!mp4Source && this.stopOnSourceEnd) this._watchSource(stream);
      if (this.remoteAudio) {
        await this._playRemoteAudio(stream);
        checkActive();
      }
      if (this.signChunks) {
        const signingContext = await generateSigningContext(this.preferredSigningAlg);
        checkActive();
        this.signingContext = signingContext;
      } else {
        this.signingContext = null;
      }

      const wsUrl = this.getPublishUrl();
      checkActive();
      const ws = await this._connectWebSocket(wsUrl, controller.signal);
      if (controller.signal.aborted) {
        ws.close(1000, "publisher-stopped-during-start");
        checkActive();
      }
      this.ws = ws;
      if (this.channelIdentity) await this._admitChannel(ws, controller.signal);
      checkActive();
      this.stats.connectedAt = Date.now();

      if (!mp4Source && this.stopOnSourceEnd) checkBroadcastStream(stream);
      if (mp4Source) this.currentMimeType = mp4Source.mimeType;
      else this._createRecorder();
      if (!this._startRecorder()) {
        throw new Error(mp4Source ? "MP4 broadcast failed to start" : "MediaRecorder failed to start");
      }
      this._startHeartbeat();

      this.emitter.emit("started", {
        room: this.room,
        streamId: this.streamId,
        relayUrl: this.relayUrl,
        publishUrl: wsUrl,
        mimeType: this.currentMimeType,
        signed: this.signChunks,
        signingAlgorithm: this.signingContext ? this.signingContext.alg : ""
      });
    } catch (error) {
      if (this.publishController !== controller) throw error;
      controller.abort();
      this.publishController = null;
      this.unwatchSource?.();
      this.unwatchSource = null;
      this._releaseRemoteAudio();
      this.running = false;
      this.stopping = false;
      clearTimeout(this.channelLeaseTimer);
      this._stopHeartbeat();
      this._stopRecorderSizeMonitor();
      this._clearRelayIngestStopTimer();
      clearRelayIngestQueue(this);
      if (this.recorder && this.recorder.state !== "inactive") {
        try {
          this.recorder.stop();
        } catch {
          // ignore
        }
      }
      this.recorder = null;
      this._closeMeshPeers();
      if (this.ws) {
        try {
          this.ws.close(1000, "publisher-start-failed");
        } catch {
          // ignore
        }
      }
      this.ws = null;
      this.stream = null;
      this.mp4Source = null;
      throw error;
    }
  }

  _watchSource(stream) {
    const ended = () => {
      if (this.stream === stream && this.running) void this.stop("source-ended");
    };
    stream.addEventListener("inactive", ended);
    // Closing a screen picker can end the video while its microphone is live.
    const primary = stream.getVideoTracks()[0] || stream.getAudioTracks()[0];
    primary.addEventListener("ended", ended);
    this.unwatchSource = () => {
      stream.removeEventListener("inactive", ended);
      primary.removeEventListener("ended", ended);
    };
  }

  // Chromium can receive RTP packets without pulling the decoded remote
  // audio. In that case a combined MediaRecorder never emits its first chunk.
  _playRemoteAudio(stream) {
    const track = stream.getAudioTracks()[0];
    if (!track) return;
    const audio = document.createElement("audio");
    audio.muted = true;
    audio.srcObject = new MediaStream([track]);
    this.remoteAudioElement = audio;
    return audio.play();
  }

  _releaseRemoteAudio() {
    if (!this.remoteAudioElement) return;
    this.remoteAudioElement.pause();
    this.remoteAudioElement.srcObject = null;
    this.remoteAudioElement = null;
  }

  // Keep the room, signing key and peer links when a host changes inputs.
  // MediaRecorder cannot change its track set while recording.
  replaceStream(stream) {
    if (!this.running || this.restartPending || this.recorder?.state !== "recording"
      || this.ws?.readyState !== WebSocket.OPEN) {
      throw new Error("Wait for the broadcast to connect before switching sources.");
    }
    checkBroadcastStream(stream);
    if (stream === this.stream) return;
    const next = this._newRecorder(stream);
    const previous = this.recorder;
    // Keep the original recording if the new source cannot start.
    next.recorder.start(this.timesliceMs);
    this.unwatchSource?.();
    this.stream = stream;
    if (this.stopOnSourceEnd) this._watchSource(stream);
    if (this.remoteAudio) {
      this._releaseRemoteAudio();
      const playback = this._playRemoteAudio(stream);
      const element = this.remoteAudioElement;
      playback?.catch(error => {
        if (element !== this.remoteAudioElement) return;
        this.emitter.emit("error", error);
        void this.stop("source-error");
      });
    }
    this._createRecorder(next);
    previous.stop();
    if (!this._startRecorder({ alreadyRecording: true })) {
      void this.stop("source-error");
      throw new Error("Could not switch the broadcast source.");
    }
  }

  async stop(reason = "") {
    clearTimeout(this.channelLeaseTimer);
    this.channelLeaseTimer = null;
    if (!this.running && !this.ws) {
      return;
    }

    this.publishController?.abort();
    this.publishController = null;
    this.unwatchSource?.();
    this.unwatchSource = null;
    this._releaseRemoteAudio();
    this.stopping = true;
    this.running = false;
    this._stopRecorderSizeMonitor();
    this.userClosed = true;
    this._clearReconnectTimer();
    this._stopHeartbeat();
    this._clearRelayIngestStopTimer();
    clearRelayIngestQueue(this);
    if (this.relayIngestDemandControlled) {
      this.relayIngestDemandActive = false;
    }
    this._closeMeshPeers();

    if (this.recorder && this.recorder.state !== "inactive") {
      try {
        this.recorder.stop();
      } catch {
        // ignore
      }
    }
    this.recorder = null;

    if (this.ws) {
      if (this.channelIdentity) await this._stopChannel(this.ws);
      try {
        this.ws.close(1000, "publisher-stop");
      } catch {
        // ignore
      }
    }
    this.ws = null;

    this.stream = null;
    this.mp4Source = null;
    this.emitter.emit("stopped", reason ? { room: this.room, reason } : { room: this.room });
  }

  async _stopChannel(ws) {
    if (ws.readyState !== WebSocket.OPEN || typeof ws.addEventListener !== "function") return;
    const sid = this.streamId;
    await new Promise(resolve => {
      const done = () => {
        clearTimeout(timer);
        ws.removeEventListener("message", message);
        ws.removeEventListener("close", done);
        resolve();
      };
      const message = async event => {
        try {
          const signal = parseSignalFrame(await readUint8(event.data));
          if (signal?.type === "channel-stopped" && signal.sid === sid) done();
        } catch { /* A malformed frame is not an acknowledgement. */ }
      };
      const timer = setTimeout(done, 500);
      ws.addEventListener("message", message);
      ws.addEventListener("close", done);
      try { ws.send(encodeSignalFrame({ type: "channel-stop", v: 1, sid })); }
      catch { done(); }
    });
  }

  getStats() {
    const statsAt = Date.now();
    return {
      ...this.stats,
      ...(this.channelIdentity ? { channelDurability: this.channelDurability ? { ...this.channelDurability } : null } : {}),
      meshSourceRequestAcceptancesByReason: {
        ...this.stats.meshSourceRequestAcceptancesByReason
      },
      meshSourceRequestRejectionsByReason: {
        ...this.stats.meshSourceRequestRejectionsByReason
      },
      meshSourceRequestHealthPolicyBlocksByReason: {
        ...this.stats.meshSourceRequestHealthPolicyBlocksByReason
      },
      meshPeerFailureEvents: cloneMeshPeerFailureEvents(this.stats.meshPeerFailureEvents),
      errorReasons: cloneNumericCounters(this.stats.errorReasons),
      lastError: cloneErrorDiagnosticEvent(this.stats.lastError),
      statsAt,
      ...(this.meshParallelConnections ? { meshParallel: meshParallelStats(this) } : {}),
      running: this.running,
      room: this.room,
      relayUrl: this.relayUrl,
      publishUrl: this.getPublishUrl(),
      streamId: this.streamId,
      signed: this.signChunks,
      signingAlgorithm: this.signingContext ? this.signingContext.alg : "",
      mimeType: this.currentMimeType,
      relayMediaMode: this.relayMediaMode,
      relayIngestDemandControlled: this.relayIngestDemandControlled,
      relayIngestDemandActive: this.relayIngestDemandActive,
      relayIngestStopGraceMs: this.relayIngestStopGraceMs,
      relayIngestQueuedBytes: this.relayIngestQueue?.bytes || 0,
      relayIngestQueuedFrames: this.relayIngestQueue?.frames || 0,
      meshTopologyMode: this.meshTopologyMode,
      meshTopologyEpoch: this.meshTopologyEpoch,
      meshAssignedDownstreamPeerIds: Array.from(this.meshAssignedDownstreamPeerIds),
      meshSourceRequestHealthPolicy: this.meshSourceRequestHealthPolicy,
      meshSourceRequestReplaceStalePeer: this.meshSourceRequestReplaceStalePeer,
      meshSourceRequestLastReceivedAgeMs: ageMs(this.stats.meshSourceRequestLastReceivedAt, statsAt),
      meshStartupReplayFramesCached: this.meshStartupReplayFrames.length,
      meshStartupReplayBytesCached: this.meshStartupReplayBytes,
      meshStartupReplayMaxBytes: this.meshStartupReplayMaxBytes,
      meshRepairCacheEntries: this.meshRepairCache.size,
      meshRepairCacheBytes: this.meshRepairCacheBytes,
      meshRepairCacheMaxBytes: this.meshRepairCacheMaxBytes,
      meshRepairCacheMaxAgeMs: this.meshRepairCacheMaxAgeMs,
      meshPeerStats: snapshotMeshPeerStats(this.peerConnections, statsAt, {
        sourceTrustTier: PEER_TRUST_TIERS.ORIGIN
      }),
      meshSourceRequestPeerStats: snapshotMeshSourceRequestPeerStats(this.meshSourceRequestPeerStats, statsAt)
    };
  }

  async _channelCertificate() {
    const identity = this.channelIdentity;
    const controller = this.publishController;
    const auth = await channelAuthorization(identity.authorization, this.room, this._channelNow());
    if (controller !== this.publishController || controller?.signal.aborted) throw new Error("channel-signing-cancelled");
    if (!auth.pk || !this.signingContext) throw new Error("channel-publisher-not-authorized");
    const now = this._channelNow();
    if (auth.exp <= now + 1000) throw new Error("authorization-expired");
    const session = { v: 1, ch: this.room, rev: auth.rev, sid: this.streamId,
      alg: this.signingContext.alg, pk: channelBase64(fromBase64(this.signingContext.publicKeyB64)),
      n: this.channelCounter++, iat: now, exp: Math.min(now + CHANNEL_SESSION_MS, auth.exp),
      cp: this.channelCheckpoint, init: this.channelInit };
    const deadline = performance.now() + Math.max(0, session.exp - now);
    const envelope = await channelSign("session", session, identity.privateKey);
    this.channelCertificateDeadlines.set(envelope, deadline);
    return envelope;
  }

  async _acceptChannelAuthorization(authorization, ws, durable = null) {
    if (!this.channelIdentity || !ws || this.ws !== ws || this.userClosed) return false;
    const identity = this.channelIdentity;
    const auth = await channelAuthorization(authorization, this.room, this._channelNow());
    if (this.ws !== ws || this.userClosed) return false;
    const previous = channelParse("everyday-auth", this.channelIdentity.authorization).body;
    if (auth.rev < previous.rev) return false;
    if (auth.rev === previous.rev) {
      if (authorization.body === this.channelIdentity.authorization.body) this._reportChannelDurability(auth.rev, durable);
      return false;
    }
    if (auth.pk !== previous.pk || auth.alg !== previous.alg || auth.exp <= previous.exp
      || identity.privateKey !== this.channelIdentity.privateKey) throw new Error("channel-extension-invalid");
    this.channelIdentity = { ...this.channelIdentity, authorization };
    this.channelRenewAt = 0;
    this._reportChannelDurability(auth.rev, durable);
    this.emitter.emit("channel-authorization", { authorization, revision: auth.rev });
    return true;
  }

  _reportChannelDurability(revision, durable) {
    if (!this.channelIdentity || typeof durable !== "boolean"
      || channelParse("everyday-auth", this.channelIdentity.authorization).body.rev !== revision) return;
    if (this.channelDurability?.revision === revision && this.channelDurability.durable === durable) return;
    this.channelDurability = { revision, durable,
      warning: durable ? null : "authorization-not-durable" };
    this.emitter.emit("channel-durability", { ...this.channelDurability,
      message: durable ? "Channel authorization saved"
        : "Channel authorization is active in memory only. Repair relay storage and re-upload it after restart." });
  }

  _commitChannelCertificate(session) {
    this.channelCertificate = session;
    this.channelDeadline = this.channelCertificateDeadlines.get(session) || 0;
    // Monotonic, like the lease it protects: a wall-clock step must not stall renewal.
    this.channelRenewAt = performance.now() + 60000;
    clearTimeout(this.channelLeaseTimer);
    const expire = () => {
      this.channelLeaseTimer = null;
      if (!this.running) return;
      if (this._channelPublisherLive()) {
        this.channelLeaseTimer = setTimeout(expire, Math.max(1, this.channelDeadline - performance.now()));
        return;
      }
      // Stop queued repair/startup work as well as fresh recorder data.
      this._closeMeshPeers();
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.close(4001, "channel-lease-expired");
    };
    this.channelLeaseTimer = setTimeout(expire, Math.max(1, this.channelDeadline - performance.now()));
  }

  _channelNow() {
    return Date.now() + (this.channelClockOffset || 0);
  }

  _channelPublisherLive() {
    if (!this.channelIdentity) return true;
    return this.running && this.channelCertificate && performance.now() < this.channelDeadline
      && this._channelNow() < channelParse("session", this.channelCertificate).body.exp + CHANNEL_GRACE_MS;
  }

  _releaseChannelStart() {
    const pending = this.channelPendingInit;
    if (!pending || !this._channelPublisherLive()) return false;
    const certificate = channelParse("session", this.channelCertificate).body;
    const commitment = pending.isInit ? certificate.init : certificate.cp;
    if (certificate.sid !== this.streamId || JSON.stringify(commitment) !== JSON.stringify(pending.point)) return false;
    this.channelPendingInit = null;
    const [signatureFrame, chunkFrame] = pending.frames;
    appendMeshRepairCacheEntry(this, { segmentId: pending.point.sg, sequence: pending.point.seq, signatureFrame, chunkFrame });
    this.previousChunkHash = pending.hash;
    this.stats.signedChunksSent += 1;
    if (pending.isInit) {
      this.lastInitFrames = pending.frames;
      setMeshStartupReplayBase(this);
      if (this.lastHeaderFrame) this._sendRelayFrame(this.lastHeaderFrame);
      this._sendRelayFrame(signatureFrame);
      this._sendRelayFrame(chunkFrame);
      this._sendMeshStartupFramesToOutbound({ force: true });
    } else {
      appendMeshStartupReplayFrame(this, signatureFrame);
      appendMeshStartupReplayFrame(this, chunkFrame);
      this._sendMediaFrames(pending.frames);
    }
    return true;
  }

  async _admitChannel(ws, abortSignal = null) {
    let session;
    let sessionRef;
    let acknowledgement;
    await new Promise((resolve, reject) => {
      const finish = error => {
        clearTimeout(timer);
        ws.removeEventListener("message", message);
        ws.removeEventListener("close", closed);
        abortSignal?.removeEventListener("abort", cancelled);
        if (error) reject(error); else resolve();
      };
      let sent = false;
      const message = async event => {
        try {
          const signal = parseSignalFrame(await readUint8(event.data));
          if (this.ws !== ws || abortSignal?.aborted) return finish(new Error("channel-admission-cancelled"));
          if (signal?.type === "channel-challenge" && !sent) {
            sent = true;
            const relay = new URL(this.relayUrl).origin;
            const op = this.channelReplace ? "replace" : "publish";
            const offset = channelClockOffset(Number.isSafeInteger(signal.now) ? signal.now : signal.expiresAt - 3000);
            if (offset !== null) this.channelClockOffset = offset;
            if (signal.ch !== this.room || signal.relay !== relay || signal.op !== op
              || !Number.isSafeInteger(signal.expiresAt) || signal.expiresAt + CHANNEL_GRACE_MS <= this._channelNow()) throw new Error("channel-challenge-invalid");
            if (signal.authorization) await this._acceptChannelAuthorization(signal.authorization, ws, signal.durable);
            session = await this._channelCertificate();
            const identity = this.channelIdentity;
            const sessionBody = channelParse("session", session).body;
            sessionRef = await channelSessionRef(session);
            const proof = await channelSign("admission", { v: 1, op, relay, ch: this.room,
              rev: sessionBody.rev, sid: this.streamId, sessionRef, nonce: signal.nonce }, identity.privateKey);
            if (this.ws !== ws || abortSignal?.aborted) throw new Error("channel-admission-cancelled");
            ws.send(encodeSignalFrame({ type: "channel-admit", v: 1, authorization: identity.authorization, session, proof }));
          } else if (signal?.type === "channel-admitted" && sent) {
            if (signal.sessionRef && signal.sessionRef !== sessionRef) throw new Error("channel-session-mismatch");
            // A confirmed replacement applies once. Reconnects must not take the
            // channel back from a broadcast that later replaced this one.
            this.channelReplace = false;
            acknowledgement = signal;
            finish();
          } else if (signal?.type === "channel-error") throw new Error(signal.reason || "channel-admission-rejected");
        } catch (error) { finish(error); }
      };
      const closed = () => finish(new Error("channel-admission-closed"));
      const cancelled = () => finish(new Error("channel-admission-cancelled"));
      const timer = setTimeout(() => finish(new Error("channel-admission-timeout")), 10000);
      ws.addEventListener("message", message);
      ws.addEventListener("close", closed);
      abortSignal?.addEventListener("abort", cancelled, { once: true });
      if (abortSignal?.aborted) cancelled();
      else if (ws.channelChallenge) void message({ data: encodeSignalFrame(ws.channelChallenge) });
    });
    if (this.ws !== ws || abortSignal?.aborted) throw new Error("channel-admission-cancelled");
    this._commitChannelCertificate(session);
    this._reportChannelDurability(channelParse("session", session).body.rev, acknowledgement?.durable);
  }

  async _renewChannel() {
    if (this.channelRenewPending) return this.channelRenewPending;
    const ws = this.ws;
    if (!ws || ws.readyState !== WebSocket.OPEN) throw new Error("channel-control-unavailable");
    const generation = this.publishController;
    const run = async (retry = true) => {
      const authorization = this.channelIdentity.authorization;
      const session = await this._channelCertificate();
      const sessionRef = await channelSessionRef(session);
      let acknowledgement;
      if (this.ws !== ws || generation?.signal.aborted) throw new Error("channel-renewal-cancelled");
      try { await new Promise((resolve, reject) => {
        const finish = error => {
          clearTimeout(timer); ws.removeEventListener("message", message); ws.removeEventListener("close", closed);
          if (error) reject(error); else resolve();
        };
        const closed = () => finish(new Error("channel-renewal-closed"));
        const message = async event => {
          try {
            const signal = parseSignalFrame(await readUint8(event.data));
            if (signal?.type === "channel-renewed" && signal.sessionRef === sessionRef) { acknowledgement = signal; finish(); }
            if (signal?.type === "channel-error") {
              if (signal.authorization) await this._acceptChannelAuthorization(signal.authorization, ws, signal.durable);
              finish(new Error(signal.reason || "channel-renewal-rejected"));
            }
          } catch (error) { finish(error); }
        };
        const timer = setTimeout(() => finish(new Error("channel-renewal-timeout")), 10000);
        ws.addEventListener("message", message); ws.addEventListener("close", closed);
        try { ws.send(encodeSignalFrame({ type: "channel-renew", v: 1, authorization, session })); }
        catch (error) { finish(error); }
      }); } catch (error) {
        if (retry && error.message === "authorization-stale" && this.ws === ws && !generation?.signal.aborted
          && this.channelIdentity.authorization.body !== authorization.body) return run(false);
        throw error;
      }
      if (this.ws !== ws || generation?.signal.aborted) throw new Error("channel-renewal-cancelled");
      this._commitChannelCertificate(session);
      this._reportChannelDurability(channelParse("session", session).body.rev, acknowledgement?.durable);
    };
    const pending = run().finally(() => { if (this.channelRenewPending === pending) this.channelRenewPending = null; });
    this.channelRenewPending = pending;
    return pending;
  }

  async renewChannelAuthorization(authorization) {
    if (!this.channelIdentity) throw new Error("channel-identity-required");
    const auth = await channelAuthorization(authorization, this.room);
    const previous = channelParse("everyday-auth", this.channelIdentity.authorization).body;
    if (auth.pk !== previous.pk || auth.rev <= previous.rev) throw new Error("channel-renewal-conflict");
    if (this.channelRenewPending) await this.channelRenewPending;
    if (auth.rev <= channelParse("everyday-auth", this.channelIdentity.authorization).body.rev) throw new Error("channel-renewal-conflict");
    this.channelIdentity = { ...this.channelIdentity, authorization };
    if (this.running) await this._renewChannel();
  }

  _startHeartbeat() {
    this._stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      // track.stop() does not fire ended, and a live microphone can keep
      // the stream active after a host stops just its video track.
      if (this.stopOnSourceEnd && this.stream?.getVideoTracks()[0]?.readyState === "ended") {
        void this.stop("source-ended");
        return;
      }
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return;
      }
      try {
        this.ws.send(encodeHeartbeatFrame());
        // While a restarted recorder has not yet produced its init, a renewal
        // would drop the committed init and the relay would refuse it.
        const awaitingInit = this.channelIdentity && this.channelInit === null && this.channelCertificate
          && channelParse("session", this.channelCertificate).body.init !== null;
        if (this.channelIdentity && !this.channelRenewPending && !awaitingInit && performance.now() >= this.channelRenewAt) {
          const ws = this.ws;
          void this._renewChannel().catch(error => {
            this.emitter.emit("error", error);
            if (this.ws === ws) ws.close(4001, "channel-renewal-failed");
          });
        }
      } catch {
        // ignore
      }
    }, this.heartbeatMs);
  }

  _stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  _clearReconnectTimer() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  _handleUnexpectedClose(ws = null) {
    if (ws && this.ws !== ws) return;
    const wasStable = this.stats.connectedAt > 0
      && Date.now() - this.stats.connectedAt >= this.reconnectStableMs;
    this.ws = null;
    this._clearRelayIngestStopTimer();
    clearRelayIngestQueue(this);
    if (this.relayIngestDemandControlled) {
      this.relayIngestDemandActive = false;
    }
    this.emitter.emit("closed", { room: this.room });
    if (this.stopping || !this.running || this.userClosed) {
      return;
    }
    if (!this.autoReconnect) {
      const error = new Error("Publisher socket closed unexpectedly");
      recordSdkError(this, "publisher-socket-closed", error);
      this.emitter.emit("error", error);
      return;
    }
    if (wasStable) {
      this.reconnectAttempts = 0;
    }
    this._scheduleReconnect();
  }

  _scheduleReconnect() {
    if (this.reconnectTimer || this.stopping || !this.running || this.userClosed) {
      return;
    }
    this.reconnectAttempts += 1;
    if (this.reconnectMaxAttempts && this.reconnectAttempts > this.reconnectMaxAttempts) {
      const error = new Error("Publisher reconnect attempts exhausted");
      recordSdkError(this, "publisher-reconnect-exhausted", error);
      this.emitter.emit("error", error);
      this.emitter.emit("reconnect-failed", { attempts: this.reconnectAttempts - 1 });
      return;
    }
    const delay = reconnectBackoffDelay(this.reconnectBaseDelayMs, this.reconnectMaxDelayMs, this.reconnectAttempts);
    this.emitter.emit("reconnecting", { attempt: this.reconnectAttempts, delayMs: Math.round(delay) });
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      const controller = this.publishController;
      this._reconnect().catch((error) => {
        if (controller?.signal.aborted) return;
        recordSdkError(this, "publisher-reconnect-failed", error);
        this.emitter.emit("error", error);
        // Another broadcast now owns the channel, or the owner paused or
        // replaced this publishing access. Retrying cannot succeed.
        if (this.channelIdentity && /replacement-required|channel-extension-invalid|channel-publisher-not-authorized|authorization-expired/.test(String(error?.message))) {
          this.emitter.emit("channel-ended", { reason: String(error.message) });
          return;
        }
        // The session itself is exhausted (too many recorder restarts) or its
        // committed init no longer matches: start a fresh session at once.
        if (this.channelIdentity && /segment-regressed-or-limit|checkpoint-invalid/.test(String(error?.message))) this.channelDeadline = 0;
        this._scheduleReconnect();
      });
    }, delay);
  }

  async _reconnect() {
    if (this.stopping || !this.running || this.userClosed) {
      return;
    }

    if (this.channelIdentity && this.channelCertificate && !this._channelPublisherLive()) {
      // Once the lease ends, old checkpoints cannot bootstrap a fresh join.
      // Restart the recorder under a new session with a fresh init commitment.
      clearTimeout(this.channelLeaseTimer);
      this.channelLeaseTimer = null;
      this.streamId = createRoomId("stream");
      this.channelCounter = 0;
      this.channelCertificate = null;
      this.channelDeadline = 0;
      this.channelCheckpoint = null;
      this.channelInit = null;
      this.channelPendingInit = null;
      resetMeshStartupReplayCache(this);
      resetMeshRepairCache(this);
    }

    if (this.channelIdentity && this._channelPublisherLive() && this.recorder?.state === "recording") {
      const ws = await this._connectWebSocket(this.getPublishUrl(), this.publishController?.signal);
      if (this.userClosed || this.publishController?.signal.aborted) { ws.close(); return; }
      if (!this._channelPublisherLive()) {
        ws.close(1000, "channel-lease-ended-during-reconnect");
        return this._reconnect();
      }
      this.ws = ws;
      await this._admitChannel(ws, this.publishController?.signal);
      const pendingInit = this.channelPendingInit?.isInit;
      if (!pendingInit) {
        if (this.lastHeaderFrame) this._sendRelayFrame(this.lastHeaderFrame);
        for (const frame of this.lastInitFrames) this._sendRelayFrame(frame);
      }
      this._releaseChannelStart();
      this.stats.connectedAt = Date.now();
      this.emitter.emit("reconnected", { room: this.room, publishUrl: this.getPublishUrl() });
      return;
    }

    this._stopRecorderSizeMonitor();

    if (this.recorder && this.recorder.state !== "inactive") {
      try {
        this.recorder.stop();
      } catch {
        // ignore
      }
    }
    this.recorder = null;
    this.restartPending = false;
    // Rejoining may create a new room epoch and reuse peer IDs. The recorder
    // also starts a new segment, so old assignments cannot survive this join.
    this._closeMeshPeers();

    const wsUrl = this.getPublishUrl();
    const controller = this.publishController;
    const ws = await this._connectWebSocket(wsUrl, controller?.signal);
    if (controller?.signal.aborted || this.stopping || !this.running || this.userClosed) {
      try {
        ws.close(1000, "publisher-stopped-during-reconnect");
      } catch {
        // ignore
      }
      return;
    }

    this.ws = ws;
    if (this.channelIdentity) await this._admitChannel(ws, controller?.signal);
    this.stats.connectedAt = Date.now();
    if (!this.mp4Source) this._createRecorder();
    if (!this._startRecorder()) {
      throw new Error("Publisher failed to restart after reconnect");
    }

    // reconnectAttempts is cleared on the next stable close, not here, so a
    // relay that drops us again immediately still counts toward the budget.
    this.emitter.emit("reconnected", { room: this.room, publishUrl: wsUrl });
  }

  _newRecorder(stream) {
    const mimeType = chooseRecorderMimeType(mimeCandidatesForStream(this.mimeTypeCandidates, stream));
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: this.videoBitsPerSecond,
      videoKeyFrameIntervalDuration: 2000
    });
    return { recorder, mimeType };
  }

  _createRecorder({ recorder, mimeType } = this._newRecorder(this.stream)) {
    this._stopRecorderSizeMonitor();
    this.restartPending = false;
    this.recorder = recorder;
    this.currentMimeType = String(recorder.mimeType || "").trim() || mimeType;
    this.recorderVideoSize = isIsoBmffMimeType(this.currentMimeType) ? this._captureVideoSize() : "";
    this.pendingRecorderVideoSize = null;
    if (this.recorderVideoSize) {
      this.recorderSizeTimer = setInterval(() => this._checkRecorderVideoSize(), 100);
      this.recorderSizeTimer.unref?.();
    }

    const framer = /webm/i.test(this.currentMimeType) ? new WebMChunkFramer(8 * 1024 * 1024,
      this.signChunks && !this.sharedPlaybackDelayMs && /^video\/webm/i.test(this.currentMimeType) && /opus/i.test(this.currentMimeType))
      : isIsoBmffMimeType(this.currentMimeType) ? new Mp4InitFramer() : null;
    let sendQueue = Promise.resolve();
    let pendingBytes = 0;
    const channelPayloads = [];
    let channelPayloadBytes = 0;
    const sendFragment = (data, finalFragment = false) => {
      if (recorder !== this.recorder) {
        return;
      }
      // Do not append media encoded with changed AVC parameters to the old
      // MP4 segment, including data emitted while a new size is settling.
      if (this._checkRecorderVideoSize() || (this.recorderVideoSize && this.restartPending)) return;
      if (!data || (data.size === 0 && !finalFragment)) {
        return;
      }
      // An admitted channel can keep feeding existing peers during signaling
      // loss; _sendChunk still checks its certificate before signing media.
      if ((!this.ws || this.ws.readyState !== WebSocket.OPEN) && !this.channelIdentity) return;
      if (pendingBytes + channelPayloadBytes + data.size > 8 * 1024 * 1024) {
        const error = new Error("Recorder signing queue exceeds bounded buffer");
        recordSdkError(this, "publisher-dataavailable-failed", error);
        this.emitter.emit("error", error);
        return;
      }
      pendingBytes += data.size;
      sendQueue = sendQueue.then(async () => {
        if (recorder !== this.recorder) return;
        const bytes = new Uint8Array(await data.arrayBuffer());
        if (recorder !== this.recorder) return;
        if (this._checkRecorderVideoSize() || (this.recorderVideoSize && this.restartPending)) return;
        const framed = framer ? framer.push(bytes, finalFragment) : [bytes];
        if (this.channelIdentity) {
          // Keep the remaining framed payloads when a control renewal fails.
          // The signed pending start pair already owns its original payload;
          // subsequent recorder events must not discard or sign that pair twice.
          for (const payload of framed) {
            channelPayloads.push(payload);
            channelPayloadBytes += payload.byteLength;
          }
          while (channelPayloads.length && recorder === this.recorder) {
            const payload = channelPayloads[0];
            const priorPending = this.channelPendingInit;
            try {
              if (!await this._sendChunk(payload)) return;
            } catch (error) {
              if (this.channelPendingInit && this.channelPendingInit !== priorPending) {
                channelPayloads.shift();
                channelPayloadBytes -= payload.byteLength;
              }
              throw error;
            }
            channelPayloads.shift();
            channelPayloadBytes -= payload.byteLength;
            this.stats.chunksSent += 1;
            this.stats.bytesSent += payload.byteLength;
            this.emitter.emit("chunk", { chunksSent: this.stats.chunksSent,
              bytesSent: this.stats.bytesSent, size: payload.byteLength });
          }
          return;
        }
        for (const payload of framed) {
          if (recorder !== this.recorder || !await this._publishPayload(payload)) return;
        }
      }).catch(error => {
        if (recorder !== this.recorder) return;
        recordSdkError(this, "publisher-dataavailable-failed", error);
        this.emitter.emit("error", error);
      }).finally(() => { pendingBytes -= data.size; });
    };
    recorder.addEventListener("dataavailable", (event) => sendFragment(event.data));
    // Inactive state can precede several queued data events. Only stop marks
    // the end of that ordered stream, after its final dataavailable event.
    recorder.addEventListener("stop", () => {
      if (framer) sendFragment(new Blob([]), true);
      if (this.stopOnSourceEnd && recorder === this.recorder && !this.restartPending && this.running) {
        void this.stop("source-ended");
      }
    });

    recorder.addEventListener("error", (event) => {
      if (recorder !== this.recorder) {
        return;
      }
      const error = event.error || new Error("MediaRecorder error");
      recordSdkError(this, "publisher-mediarecorder-error", error);
      this.emitter.emit("error", error);
    });
  }

  async _publishPayload(payload) {
    if (!await this._sendChunk(payload)) return false;
    this.stats.chunksSent += 1;
    this.stats.bytesSent += payload.byteLength;
    this.emitter.emit("chunk", { chunksSent: this.stats.chunksSent,
      bytesSent: this.stats.bytesSent, size: payload.byteLength });
    return true;
  }

  _startRecorder({ alreadyRecording = false } = {}) {
    if ((!this.recorder && !this.mp4Source) || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }

    if (this.sharedPlaybackDelayMs && !/^video\/webm/i.test(this.currentMimeType)) {
      throw new Error("Shared playback currently requires WebM video");
    }
    this.sharedPlaybackOriginMs = performance.now();
    clearRelayIngestQueue(this);
    clearMeshLiveAssistProviderLeases(this);
    this.signingSegmentId = Math.max(Date.now(), (this.signingSegmentId || 0) + 1);
    this.signingSequence = 0;
    this.previousChunkHash = new Uint8Array(32);
    if (this.channelIdentity) { this.channelInit = null; this.channelCheckpoint = null; this.channelPendingInit = null; }
    this.waitingForRecorderInitSegment = true;

    const header = {
      type: "chunkcast-webm",
      version: 1,
      room: this.room,
      streamId: this.streamId,
      mimeType: this.currentMimeType,
      timestamp: Date.now()
    };
    if (this.mp4Source) {
      header.hasAudio = this.mp4Source.tracks.length === 2;
      header.hasVideo = true;
    } else if (this.stream?.getAudioTracks && this.stream?.getVideoTracks) {
      header.hasAudio = this.stream.getAudioTracks().length > 0;
      header.hasVideo = this.stream.getVideoTracks().length > 0;
    }
    if (!this.mp4Source && this.recorderVideoSize) {
      const [width, height] = this.recorderVideoSize.split("x").map(Number);
      header.videoWidth = width;
      header.videoHeight = height;
    }
    if (this.signChunks && this.signingContext) {
      header.signature = {
        enabled: true,
        version: SIGNING_VERSION,
        alg: this.signingContext.alg,
        publicKey: this.signingContext.publicKeyB64,
        streamId: this.streamId,
        segmentId: this.signingSegmentId
      };
    } else {
      header.signature = { enabled: false };
    }

    if (header.signature.enabled && !this.sharedPlaybackDelayMs && /^video\/webm/i.test(this.currentMimeType) && /opus/i.test(this.currentMimeType)) {
      header.webmTimestampMode = "sample-clock";
    }
    const headerFrame = encodeHeaderFrame(header);
    this.lastHeaderFrame = headerFrame;
    this.lastInitFrames = [];
    setMeshStartupReplayBase(this);

    try {
      this._sendRelayFrame(headerFrame);
      if (!this.mp4Source && !alreadyRecording) this.recorder.start(this.timesliceMs);
      return true;
    } catch (error) {
      recordSdkError(this, "publisher-recorder-start-failed", error);
      this.emitter.emit("error", error);
      return false;
    }
  }

  _handleFeedback(feedback) {
    this.stats.feedbackCount += 1;
    this.stats.viewerCount = feedback.viewerCount;
    this.emitter.emit("feedback", feedback);

    if (!this.recorder || this.recorder.state !== "recording") {
      return;
    }

    const canForceRecorderFeedback = !isIsoBmffMimeType(this.currentMimeType);
    if (canForceRecorderFeedback && (feedback.keyframeRequested || feedback.newViewers > 0)) {
      try {
        this.recorder.requestData();
      } catch {
        // ignore
      }
    }

    if (canForceRecorderFeedback && this.restartOnViewerJoin && feedback.newViewers > 0) {
      this._restartRecorderSegment();
    }
  }

  async _sendChunk(payload) {
    if ((!this.ws || this.ws.readyState !== WebSocket.OPEN) && !this.channelIdentity) {
      return false;
    }
    if (this.channelIdentity && !this._channelPublisherLive()) return false;
    if (this.channelPendingInit) {
      await this._renewChannel();
      if (!this._releaseChannelStart()) return false;
    }

    const isInitSegment = isLikelyInitSegment(payload);
    if (this.waitingForRecorderInitSegment) {
      if (!isInitSegment) {
        return false;
      }
      this.waitingForRecorderInitSegment = false;
    }

    if (!this.signChunks || !this.signingContext) {
      const chunkFrame = encodeChunkFrame(payload);
      if (this.lastInitFrames.length === 0 && isInitSegment) {
        this.lastInitFrames = [chunkFrame.slice()];
        setMeshStartupReplayBase(this);
        this._sendRelayFrame(chunkFrame);
        this._sendMeshStartupFramesToOutbound({ force: true });
        return true;
      }
      appendMeshStartupReplayFrame(this, chunkFrame);
      this._sendMediaFrame(chunkFrame);
      return true;
    }

    // Crypto can finish after stop/reconnect or a recorder segment replacement.
    const socket = this.ws;
    const recorder = this.recorder;
    const signingContext = this.signingContext;
    const segmentId = this.signingSegmentId;
    const controller = this.publishController;
    const isCurrent = () => (this.channelIdentity || this.ws === socket) && this.recorder === recorder
      && this.signingContext === signingContext && this.signingSegmentId === segmentId
      && !controller?.signal.aborted;
    let signed = false;
    try {
      const sequence = this.signingSequence;
      this.signingSequence += 1;
      // Channel checkpoints and session times share the relay-aligned clock.
      const timestampMs = this.channelIdentity ? this._channelNow() : Date.now();
      const chunkHash = await digestSha256(payload);
      if (!isCurrent()) return false;
      const previousHash = this.previousChunkHash.slice();
      const signedPayload = buildSignedChunkPayload({
        room: this.room,
        streamId: this.streamId,
        segmentId: this.signingSegmentId,
        sequence,
        timestampMs,
        chunkHash,
        previousHash
      });
      const signature = await signPayload(
        this.signingContext.alg,
        this.signingContext.privateKey,
        signedPayload
      );

      if (!isCurrent()) return false;
      const signatureFrame = encodeSignatureFrame({
        v: SIGNING_VERSION,
        alg: this.signingContext.alg,
        sid: this.streamId,
        sg: this.signingSegmentId,
        seq: sequence,
        ts: timestampMs,
        ch: toBase64(chunkHash),
        ph: toBase64(previousHash),
        sig: toBase64(signature)
      });
      const chunkFrame = encodeChunkFrame(payload);
      signed = true;
      if (this.channelIdentity) {
        const point = { sg: segmentId, seq: sequence, h: channelBase64(chunkHash), ts: timestampMs };
        const firstMedia = this.channelCheckpoint === null && !isInitSegment;
        if (isInitSegment) this.channelInit = point;
        else this.channelCheckpoint = point;
        if (isInitSegment || firstMedia) {
          // Retain the exact signed pair privately before awaiting control.
          // It must not enter peer startup/repair caches until admitted.
          this.channelPendingInit = { point, isInit: isInitSegment,
            frames: [signatureFrame.slice(), chunkFrame.slice()], hash: chunkHash };
          if (this.channelRenewPending) await this.channelRenewPending;
          await this._renewChannel();
          if (!isCurrent()) return false;
          return this._releaseChannelStart();
        }
      }
      appendMeshRepairCacheEntry(this, {
        segmentId: this.signingSegmentId,
        sequence,
        signatureFrame,
        chunkFrame
      });
      if (this.lastInitFrames.length === 0 && isInitSegment) {
        this.lastInitFrames = [signatureFrame.slice(), chunkFrame.slice()];
        setMeshStartupReplayBase(this);
        if (this.channelIdentity && this.lastHeaderFrame) this._sendRelayFrame(this.lastHeaderFrame);
        this._sendRelayFrame(signatureFrame);
        this._sendRelayFrame(chunkFrame);
        this._sendMeshStartupFramesToOutbound({ force: true });
        this.previousChunkHash = chunkHash;
        this.stats.signedChunksSent += 1;
        return true;
      }
      appendMeshStartupReplayFrame(this, signatureFrame);
      appendMeshStartupReplayFrame(this, chunkFrame);
      this._sendMediaFrames([signatureFrame, chunkFrame]);
      this.previousChunkHash = chunkHash;
      this.stats.signedChunksSent += 1;
      return true;
    } catch (error) {
      if (!isCurrent()) return false;
      if (!this.channelIdentity || !signed) this.stats.signatureErrors += 1;
      throw error;
    }
  }

  _sendMediaFrame(frame) {
    this._sendMediaFrames([frame]);
  }

  _sendMediaFrames(frames) {
    const mediaFrames = frames.map(toUint8);
    for (const bytes of mediaFrames) {
      this._sendRelayFrame(bytes);
    }
    if (this.meshEnabled) {
      this._sendMeshFrames(mediaFrames);
    }
  }

  _sendRelayFrame(frame) {
    const bytes = toUint8(frame);
    if (this.relayMediaMode === RELAY_MEDIA_MODE_OFF || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    if (this.relayIngestDemandControlled && !this.relayIngestDemandActive) {
      this.stats.relayIngestFramesSkipped += 1;
      this.stats.relayIngestBytesSkipped += bytes.byteLength;
      return false;
    }
    if (this.relayIngestQueue) return queueRelayIngestFrames(this, [bytes]);
    this.ws.send(bytes);
    this.stats.relayIngestFramesSent += 1;
    this.stats.relayIngestBytesSent += bytes.byteLength;
    return true;
  }

  _clearRelayIngestStopTimer() {
    if (this.relayIngestStopTimer) {
      clearTimeout(this.relayIngestStopTimer);
      this.relayIngestStopTimer = null;
    }
  }

  _deactivateRelayIngest(reason = "idle") {
    this._clearRelayIngestStopTimer();
    clearRelayIngestQueue(this);
    if (!this.relayIngestDemandActive) {
      return false;
    }
    this.relayIngestDemandActive = false;
    this.stats.relayIngestDemandIdleTransitions += 1;
    this.emitter.emit("relay-ingest-idle", { reason: String(reason || "idle") });
    return true;
  }

  _sendRelayIngestReplay(targetPeerId = "", options = {}) {
    if (!this.relayIngestDemandActive || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return 0;
    }
    const paced = this.signChunks && this.relayIngestDemandControlled;
    const safeTargetPeerId = String(targetPeerId || "").trim();
    const baseOnly = options && options.baseOnly === true
      && !(this.signChunks && this.signingContext
        && Number.isSafeInteger(options.replaySegmentId)
        && options.replaySegmentId !== this.signingSegmentId);
    const replayId = safeTargetPeerId
      ? `relay-replay-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
      : "";
    if (!paced && safeTargetPeerId && !this._sendSignal({
      type: "relay-ingest-replay",
      action: "start",
      targetPeerId: safeTargetPeerId,
      replayId
    })) {
      return 0;
    }
    let sent = 0;
    let sentBytes = 0;
    try {
      const replayFrames = meshStartupReplayFramesForSend(this);
      const baseFrameCount = Math.max(
        0,
        Math.min(
          replayFrames.length,
          toSafeInteger(this.meshStartupReplayBaseFrameCount)
        )
      );
      const replaySegmentId = Number(options && options.replaySegmentId);
      const replayFromSequence = Number(options && options.replayFromSequence);
      const exactResumeRequested = Boolean(
        baseOnly
        && this.signChunks
        && this.signingContext
        && Number.isSafeInteger(replaySegmentId)
        && replaySegmentId === this.signingSegmentId
        && Number.isSafeInteger(replayFromSequence)
        && replayFromSequence >= 0
      );
      const exactResumeFrames = [];
      if (exactResumeRequested) {
        pruneMeshRepairCache(this);
        for (
          let sequence = replayFromSequence;
          sequence < this.signingSequence;
          sequence += 1
        ) {
          const entry = getMeshRepairCacheEntry(this, replaySegmentId, sequence);
          if (!entry) {
            break;
          }
          exactResumeFrames.push(entry.signatureFrame, entry.chunkFrame);
        }
        if (exactResumeFrames.length === 0 && replayFromSequence < this.signingSequence) {
          this.stats.relayIngestExactResumeMisses += 1;
        }
      }
      // A viewer that already received media from a peer needs the current
      // header/init pair plus only the signed gap after its last accepted
      // sequence. Replaying the entire cached segment can consume a constrained
      // fallback lane for many seconds, while sending only fresh media leaves a
      // MediaRecorder byte-stream gap that Android rejects.
      const baseFrames = baseOnly && baseFrameCount > 0
        ? replayFrames.slice(0, baseFrameCount)
        : [];
      const frames = baseOnly
        ? [...baseFrames, ...exactResumeFrames]
        : replayFrames;
      if (paced) {
        return queueRelayIngestFrames(this, frames.map(toUint8), {
          targetPeerId: safeTargetPeerId, replayId, baseOnly,
          baseCount: baseFrames.length, exactCount: exactResumeFrames.length
        }) ? frames.length : 0;
      }
      for (const frame of frames) {
        const bytes = toUint8(frame);
        this.ws.send(bytes);
        this.stats.relayIngestFramesSent += 1;
        this.stats.relayIngestBytesSent += bytes.byteLength;
        this.stats.relayIngestReplayFramesSent += 1;
        this.stats.relayIngestReplayBytesSent += bytes.byteLength;
        sent += 1;
        sentBytes += bytes.byteLength;
      }
      if (baseOnly) {
        this.stats.relayIngestBaseOnlyReplays += 1;
        this.stats.relayIngestBaseOnlyFramesSent += baseFrames.length;
        this.stats.relayIngestBaseOnlyBytesSent += baseFrames.reduce(
          (sum, frame) => sum + toUint8(frame).byteLength,
          0
        );
      }
      if (exactResumeFrames.length > 0) {
        this.stats.relayIngestExactResumeReplays += 1;
        this.stats.relayIngestExactResumeFramesSent += exactResumeFrames.length;
        this.stats.relayIngestExactResumeBytesSent += exactResumeFrames.reduce(
          (sum, frame) => sum + toUint8(frame).byteLength,
          0
        );
      }
    } catch (error) {
      recordSdkError(this, "publisher-relay-ingest-replay", error);
    } finally {
      if (!paced && safeTargetPeerId) {
        this._sendSignal({
          type: "relay-ingest-replay",
          action: "end",
          targetPeerId: safeTargetPeerId,
          replayId
        });
      }
    }
    return sent;
  }

  _handleRelayIngestDemand(message = {}) {
    if (!this.relayIngestDemandControlled) {
      return false;
    }
    this.stats.relayIngestDemandSignals += 1;
    const demand = message.demand === true;
    if (demand) {
      this._clearRelayIngestStopTimer();
      const replayTargetPeerId = String(message.replayTargetPeerId || "").trim();
      const replayBaseOnly = message.replayBaseOnly === true;
      const replaySegmentId = Number.isSafeInteger(message.replaySegmentId)
        ? message.replaySegmentId
        : null;
      const replayFromSequence = Number.isSafeInteger(message.replayFromSequence)
        ? message.replayFromSequence
        : null;
      if (this.relayIngestDemandActive) {
        if (replayTargetPeerId) {
          this._sendRelayIngestReplay(replayTargetPeerId, {
            baseOnly: replayBaseOnly,
            replaySegmentId,
            replayFromSequence
          });
        }
        return true;
      }
      this.relayIngestDemandActive = true;
      this.stats.relayIngestDemandActivations += 1;
      // Replay and then continue the same recorder segment. Gaps within one
      // MediaRecorder stream remain decodable, while restarting here would hand
      // every already-watching peer a second EBML/ISO-BMFF byte stream and can
      // freeze its otherwise healthy SourceBuffer.
      const replayFrames = this._sendRelayIngestReplay(replayTargetPeerId, {
        baseOnly: replayBaseOnly,
        replaySegmentId,
        replayFromSequence
      });
      this.emitter.emit("relay-ingest-active", {
        reason: String(message.reason || "relay-seed-demand"),
        activeRelaySeeders: toSafeInteger(message.activeRelaySeeders),
        replayFrames
      });
      return true;
    }
    const reason = String(message.reason || "idle");
    this._clearRelayIngestStopTimer();
    if (!this.relayIngestDemandActive) {
      return true;
    }
    if (this.relayIngestStopGraceMs <= 0) {
      this._deactivateRelayIngest(reason);
      return true;
    }
    this.relayIngestStopTimer = setTimeout(() => {
      this.relayIngestStopTimer = null;
      this._deactivateRelayIngest(reason);
    }, this.relayIngestStopGraceMs);
    return true;
  }

  _sendMeshFrame(frame) {
    this._sendMeshFrames([frame]);
  }

  _sendMeshFrames(frames) {
    if (this.channelIdentity && !this._channelPublisherLive()) return;
    const fanout = selectMeshFanoutEntries(this.peerConnections, {
      limit: this.meshFanoutLimit,
      plannerMode: this.meshFanoutPlanner
    });
    recordMeshFanoutDecision(this.stats, fanout);
    for (const [peerId, entry] of fanout.selected) {
      if (
        !entry.startupSent
        && frames.length > 1
        && frames.every((frame) => this._isMeshStartupFrame(frame))
      ) {
        // The first frame makes _sendMeshChannelFrame flush the complete
        // startup replay, which already contains this signed frame pair. Do
        // not then send the second half of the pair again without its
        // signature.
        this._sendMeshChannelFrame(peerId, entry, frames[0]);
        continue;
      }
      this._sendMeshChannelFramesAtomic(peerId, entry, frames);
    }
    for (const [peerId, entry] of this.peerConnections.entries()) {
      if (
        !entry
        || entry.closed
        || entry.direction !== "outbound"
        || entry.standbyOnly !== true
        || !(entry.meshLiveAssistLeases instanceof Map)
        || entry.meshLiveAssistLeases.size < 1
      ) {
        continue;
      }
      this._sendMeshChannelFramesAtomic(peerId, entry, frames, { liveAssistOnly: true });
    }
  }

  _sendMeshChannelFramesAtomic(peerId, entry, frames, options = {}) {
    if (!Array.isArray(frames) || frames.length < 1) {
      return false;
    }
    if (!options.repair && meshResumeSkipsPair(this, entry, frames)) return true;
    if (frames.length === 1) {
      return this._sendMeshChannelFrame(peerId, entry, frames[0], options);
    }
    if (options.repair) {
      const repairResult = options.reliableExact
        ? trySendMeshExactRepairPair(
            this,
            peerId,
            entry,
            frames,
            options
          )
        : trySendMeshBoundedRepairPair(
        this,
        peerId,
        entry,
        frames,
        options
      );
      if (repairResult !== null) {
        return repairResult;
      }
    }
    const liveAssist = options.repair
      ? null
      : meshLiveAssistSendDecision(this, entry, frames);
    if (options.liveAssistOnly && !liveAssist) {
      return false;
    }
    if (liveAssist && !liveAssist.assigned) {
      this.stats.meshLiveAssistPairsSkipped += 1;
      return true;
    }
    // Critical catch-up uses a dedicated unordered, bounded-lifetime stream
    // when both peers support live assist. Exact repair uses a separate
    // reliable stream above, with the ordered media channel as compatibility
    // fallback for peers that do not advertise it.
    const boundedRepairLiveAssist = Boolean(
      liveAssist && meshLiveAssistUsesBoundedRepairChannel(liveAssist.modulus)
    );
    if (boundedRepairLiveAssist) {
      const repairResult = trySendMeshBoundedRepairPair(
        this,
        peerId,
        entry,
        frames,
        options
      );
      if (repairResult !== null) {
        if (repairResult) {
          this.stats.meshLiveAssistPairsSent += 1;
          this.stats.meshLiveAssistBoundedRepairPairsSent += 1;
          this.stats.meshLiveAssistLastPlanId = liveAssist.planId;
          this.stats.meshLiveAssistLastSequenceSent = liveAssist.sequence;
        } else {
          this.stats.meshLiveAssistSendFailures += 1;
        }
        return repairResult;
      }
    }
    const liveResult = boundedRepairLiveAssist
      ? null
      : trySendMeshDisposableLivePair(this, peerId, entry, frames, {
          ...options,
          liveAssist: Boolean(liveAssist)
        });
    if (liveAssist && liveResult === true) {
      this.stats.meshLiveAssistPairsSent += 1;
      this.stats.meshLiveAssistLastPlanId = liveAssist.planId;
      this.stats.meshLiveAssistLastSequenceSent = liveAssist.sequence;
    }
    if (liveResult !== null) {
      return liveResult;
    }
    if (
      !boundedRepairLiveAssist
      && (options.liveAssistOnly || (liveAssist && liveAssist.role === MESH_LIVE_ASSIST_ROLE_ASSIST))
    ) {
      this.stats.meshLiveAssistSendFailures += 1;
      return false;
    }
    if (liveAssist) {
      if (boundedRepairLiveAssist) {
        this.stats.meshLiveAssistBoundedRepairPairsSent += 1;
      } else {
        this.stats.meshLiveAssistOrderedFallbackPairs += 1;
      }
    }
    const channel = meshMediaChannel(entry);
    if (!entry || entry.closed || !channel || channel.readyState !== "open") {
      return false;
    }
    let fallbackFrames = frames;
    if (boundedRepairLiveAssist) {
      try {
        fallbackFrames = [encodeMeshDisposableLiveEnvelope(frames[0], frames[1])];
      } catch (error) {
        this.stats.meshLiveAssistSendFailures += 1;
        recordSdkError(this, "publisher-mesh-live-assist-envelope-failed", error, { peerId });
        return false;
      }
    }
    const now = Date.now();
    const bufferedAmount = Number(channel.bufferedAmount || 0);
    const sendBytes = meshDataChannelBatchBytes(this, entry, fallbackFrames);
    const projectedBufferedAmount = bufferedAmount + sendBytes;
    if (!options.repair && !liveAssist
      && deferMeshLivePairForBackpressure(this, peerId, entry, frames, sendBytes)) return false;
    if (projectedBufferedAmount > this.meshMaxBufferedAmount || meshParallelSendFull(this, entry, sendBytes)) {
      const droppedBytes = fallbackFrames.reduce(
        (sum, frame) => sum + toUint8(frame).byteLength,
        0
      );
      this.stats.meshBackpressureEvents += 1;
      recordMeshPeerDrop(entry, droppedBytes, "backpressure", now);
      for (const frame of fallbackFrames) {
        this._recordMeshFrameDrop(toUint8(frame));
      }
      if (!entry.lastBackpressureAt) {
        entry.lastBackpressureAt = now;
      }
      this.emitter.emit("mesh-backpressure", {
        peerId,
        bufferedAmount,
        projectedBufferedAmount,
        maxBufferedAmount: this.meshMaxBufferedAmount
      });
      if (
        this.meshBackpressureCloseMs > 0
        && now - entry.lastBackpressureAt >= this.meshBackpressureCloseMs
      ) {
        this._removeMeshPeer(peerId, {
          scheduleReconnect: true,
          reason: "backpressure-timeout"
        });
      }
      return false;
    }
    for (const frame of fallbackFrames) {
      if (!this._sendMeshChannelFrame(peerId, entry, frame, options)) {
        return false;
      }
    }
    if (liveAssist) {
      this.stats.meshLiveAssistPairsSent += 1;
      this.stats.meshLiveAssistLastPlanId = liveAssist.planId;
      this.stats.meshLiveAssistLastSequenceSent = liveAssist.sequence;
    }
    return true;
  }

  _sendMeshChannelFrame(peerId, entry, frame, options = {}) {
    if (!entry || entry.closed) {
      return false;
    }
    const now = Date.now();
    const channel = meshMediaChannel(entry);
    if (!channel || channel.readyState !== "open") {
      return false;
    }
    const startupPending = !entry.startupSent;
    if (startupPending && !options.repair) {
      const startupSegmentGeneration = toSafeInteger(entry.startupSegmentGeneration);
      const currentSegmentGeneration = toSafeInteger(this.signingSegmentId);
      const freshSegmentReady = startupSegmentGeneration <= 0
        || currentSegmentGeneration <= 0
        || currentSegmentGeneration > startupSegmentGeneration;
      if (
        entry.awaitingFreshSegment
        && freshSegmentReady
        && this.lastHeaderFrame
        && this.lastInitFrames.length > 0
      ) {
        entry.awaitingFreshSegment = false;
      }
      if (entry.awaitingFreshSegment) {
        return false;
      } else {
        this._sendMeshStartupFrames(peerId, entry);
        if (!entry.startupSent) {
          return false;
        }
        if (this._isMeshStartupFrame(frame)) {
          return true;
        }
      }
    }
    let channelFrames = null;
    try {
      channelFrames = meshDataChannelFrames(this, entry, frame);
    } catch (error) {
      recordSdkError(this, "publisher-mesh-fragmentation-failed", error, { peerId });
      this.stats.meshFragmentationFailures += 1;
      this._recordMeshFrameDrop(frame);
      this.emitter.emit("error", new Error(`Mesh fragmentation failed for ${peerId}: ${error.message || error}`));
      return false;
    }
    const sendBytes = channelFrames.reduce((sum, item) => sum + item.byteLength, 0);
    const bufferedAmount = Number(channel.bufferedAmount || 0);
    const projectedBufferedAmount = bufferedAmount + sendBytes;
    entry.maxBufferedAmount = Math.max(entry.maxBufferedAmount || 0, projectedBufferedAmount);
    this.stats.meshMaxBufferedAmount = Math.max(this.stats.meshMaxBufferedAmount || 0, entry.maxBufferedAmount);

    if (projectedBufferedAmount > this.meshMaxBufferedAmount || meshParallelSendFull(this, entry, sendBytes)) {
      this.stats.meshBackpressureEvents += 1;
      recordMeshPeerDrop(entry, frame.byteLength, "backpressure", now);
      this._recordMeshFrameDrop(frame);
      if (!entry.lastBackpressureAt) {
        entry.lastBackpressureAt = now;
      }
      this.emitter.emit("mesh-backpressure", {
        peerId,
        bufferedAmount,
        projectedBufferedAmount,
        maxBufferedAmount: this.meshMaxBufferedAmount
      });
      if (
        this.meshBackpressureCloseMs > 0
        && now - entry.lastBackpressureAt >= this.meshBackpressureCloseMs
      ) {
        this._removeMeshPeer(peerId, {
          scheduleReconnect: true,
          reason: "backpressure-timeout"
        });
      }
      return false;
    }

    if (bufferedAmount <= this.meshBufferedAmountLowThreshold) {
      entry.lastBackpressureAt = 0;
    }

    try {
      for (let i = 0; i < channelFrames.length; i += 1) {
        channel.send(channelFrames[i]);
      }
      entry.framesSent = (entry.framesSent || 0) + channelFrames.length;
      entry.bytesSent = (entry.bytesSent || 0) + sendBytes;
      entry.firstSendAt = entry.firstSendAt || now;
      entry.lastSendAt = now;
      if (options.repair) {
        entry.lastMeshRepairSendAt = now;
      }
      this.stats.meshFramesSent += channelFrames.length;
      this.stats.meshBytesSent += sendBytes;
      if (channelFrames.length > 1) {
        this.stats.meshFramesFragmented += 1;
        this.stats.meshFragmentsSent += channelFrames.length;
        this.stats.meshFragmentBytesSent += sendBytes;
      }
      return true;
    } catch (error) {
      recordSdkError(this, "publisher-mesh-send-failed", error, { peerId });
      this.stats.meshPeerFailures += 1;
      recordMeshPeerDrop(entry, frame.byteLength, "send-failed", Date.now());
      this._recordMeshFrameDrop(frame);
      this.emitter.emit("error", new Error(`Mesh send failed for ${peerId}: ${error.message || error}`));
      this._removeMeshPeer(peerId, {
        scheduleReconnect: true,
        reason: "send-failed"
      });
      return false;
    }
  }

  _recordMeshFrameDrop(frame) {
    this.stats.meshFramesDropped += 1;
    this.stats.meshBytesDropped += frame.byteLength || 0;
  }

  _sendMeshStartupFrames(peerId, entry, options = {}) {
    if (this.channelIdentity && !this._channelPublisherLive()) return 0;
    if (!entry || entry.closed || (entry.startupSent && !options.force)) {
      return 0;
    }
    const channel = meshMediaChannel(entry);
    if (!channel || channel.readyState !== "open") {
      return 0;
    }
    if (meshParallelStartupPending(this, entry)) return 0;
    if (!this.lastHeaderFrame || this.lastInitFrames.length === 0) {
      return 0;
    }
    if (options.force && entry.startupReplayPending?.liveBackpressure) {
      // A receiver rebuilding playback needs startup headers, not the old
      // live cursor. Keep the existing forced-replay budget checks below.
      clearMeshStartupDelivery(entry);
      entry.startupSent = true;
    }
    if (!entry.startupSent) {
      return sendMeshInitialStartup(this, peerId, entry);
    }
    let replayFrames = meshStartupReplayFramesForSend(this);
    if (options.force) {
      const bufferedAmount = Number(channel.bufferedAmount || 0);
      const availableBytes = Math.max(
        0,
        this.meshRepairMaxBufferedAmount - bufferedAmount
      );
      const selection = selectMeshStartupReplayFramesForBudget(
        this,
        entry,
        replayFrames,
        availableBytes
      );
      if (selection.frames.length < 1) {
        this.stats.meshStartupReplayBackpressureRejects += 1;
        this.stats.meshStartupReplayBackpressureBytesRejected += selection.omittedBytes;
        this.emitter.emit("mesh-startup-replay-backpressure", {
          peerId,
          bufferedAmount,
          projectedBufferedAmount: bufferedAmount + selection.omittedBytes,
          maxBufferedAmount: this.meshRepairMaxBufferedAmount
        });
        return 0;
      }
      replayFrames = selection.frames;
      if (selection.omittedFrames > 0) {
        this.stats.meshStartupReplayTrims += 1;
        this.stats.meshStartupReplayFramesTrimmed += selection.omittedFrames;
        this.stats.meshStartupReplayBytesTrimmed += selection.omittedBytes;
        this.emitter.emit("mesh-startup-replay-trimmed", {
          peerId,
          framesSent: replayFrames.length,
          bytesSent: selection.bytes,
          framesTrimmed: selection.omittedFrames,
          bytesTrimmed: selection.omittedBytes,
          maxBufferedAmount: this.meshRepairMaxBufferedAmount
        });
      }
    }
    let sent = 0;
    entry.startupSent = true;
    for (const frame of replayFrames) {
      sent += this._sendMeshChannelFrame(peerId, entry, frame) ? 1 : 0;
    }
    return sent;
  }

  _sendMeshStartupFramesToOutbound(options = {}) {
    if (this.channelIdentity && !this._channelPublisherLive()) return;
    let sent = 0;
    for (const [peerId, entry] of this.peerConnections.entries()) {
      if (!entry || entry.closed || entry.direction !== "outbound") {
        continue;
      }
      sent += this._sendMeshStartupFrames(peerId, entry, options);
    }
    return sent;
  }

  _handleMeshStartupRequest(peerId, request = {}) {
    this.stats.meshStartupRequestsReceived += 1;
    const entry = this.peerConnections.get(peerId);
    if (!entry || entry.closed || entry.direction !== "outbound") {
      this.stats.meshStartupRequestsRejected += 1;
      return false;
    }
    if (!this.lastHeaderFrame || this.lastInitFrames.length === 0) {
      this.stats.meshStartupRequestsRejected += 1;
      return false;
    }
    const framesSent = this._sendMeshStartupFrames(peerId, entry, { force: true });
    if (framesSent < 1) {
      this.stats.meshStartupRequestsRejected += 1;
      return false;
    }
    this.stats.meshStartupReplaysSent += 1;
    this.stats.meshStartupReplayFramesSent += framesSent;
    this.emitter.emit("mesh-startup-replayed", {
      peerId,
      reason: String(request && request.reason || ""),
      framesSent
    });
    return true;
  }

  _handleMeshRepairRequest(peerId, entry, request = {}) {
    if (this.channelIdentity && !this._channelPublisherLive()) return false;
    return handleMeshRepairRequest(this, peerId, entry, request);
  }

  _handleMeshLiveAssistLease(peerId, entry, lease = {}) {
    return handleMeshLiveAssistLease(this, peerId, entry, lease);
  }

  _isMeshStartupFrame(frame) {
    const bytes = frame instanceof Uint8Array ? frame : new Uint8Array(frame || 0);
    if (this.lastHeaderFrame && bytesEqual(bytes, this.lastHeaderFrame)) {
      return true;
    }
    if (hasMeshStartupReplayFrame(this, bytes)) {
      return true;
    }
    for (const cachedFrame of this.lastInitFrames) {
      if (bytesEqual(bytes, cachedFrame)) {
        return true;
      }
    }
    return false;
  }

  _sendSignal(payload) {
    if (!this.meshEnabled || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    try {
      this.ws.send(encodeSignalFrame(payload));
    } catch {
      this.stats.meshSignalSendFailures += 1;
      return false;
    }
    this.stats.meshSignalsSent += 1;
    return true;
  }

  _advertiseMeshCapacity() {
    if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
      return false;
    }
    const sent = this._sendSignal({
      type: "mesh-capacity",
      topologyMode: this.meshTopologyMode,
      seedRole: "publisher",
      maxDownstreamPeers: this.meshMaxPeers,
      ...(this.meshRecoveryReservePeers ? { recoveryReservePeers: this.meshRecoveryReservePeers } : {})
    });
    if (sent) {
      this.stats.meshTopologyCapacityAdvertisements += 1;
    }
    return sent;
  }

  async _handleMeshTopology(message) {
    if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
      return false;
    }
    const epoch = toSafeInteger(message && message.epoch);
    if (epoch <= this.meshTopologyEpoch || String(message && message.peerId || "") !== this.peerId) {
      return false;
    }
    clearMeshLiveAssistProviderLeases(this);
    this.meshTopologyEpoch = epoch;
    this.stats.meshTopologyAssignmentsReceived += 1;
    const assigned = new Set(
      (Array.isArray(message.downstreamPeerIds) ? message.downstreamPeerIds : [])
        .map((peerId) => String(peerId || "").trim())
        .filter(Boolean)
        .slice(0, this.meshMaxPeers)
    );
    this.meshAssignedDownstreamPeerIds = assigned;
    for (const [peerId, entry] of Array.from(this.peerConnections.entries())) {
      if (entry && entry.direction === "outbound" && !assigned.has(peerId)) {
        this._removeMeshPeer(peerId, { reason: "topology-reassigned" });
      }
    }
    for (const peerId of assigned) {
      this._registerMeshViewer(peerId, "viewer");
    }
    await this._fillMeshPeerSlots();
    this.emitter.emit("mesh-topology", {
      epoch,
      downstreamPeerIds: Array.from(assigned),
      assignedViewers: toSafeInteger(message.assignedViewers),
      unassignedViewers: toSafeInteger(message.unassignedViewers)
    });
    return true;
  }

  _closeMeshPeers() {
    for (const timer of this.meshReconnectTimers.values()) {
      clearTimeout(timer);
    }
    this.meshReconnectTimers.clear();
    this.meshKnownViewers.clear();
    this.meshAssignedDownstreamPeerIds.clear();
    this.meshTopologyEpoch = 0;
    for (const entry of this.peerConnections.values()) {
      entry.closed = true;
      closePeerConnection(entry);
    }
    this.peerConnections.clear();
    this.meshSourceRequestPromotedPeers.clear();
    this.meshSourceRequestPeerStats.clear();
    this.meshSourceRequestLastAcceptedAt.clear();
    this.stats.meshPeers = 0;
    this.stats.meshOpenPeers = 0;
    this.lastHeaderFrame = null;
    this.lastInitFrames = [];
  }

  _registerMeshViewer(peerId, role = "viewer") {
    if (!peerId || role !== "viewer") {
      return;
    }
    const existing = this.meshKnownViewers.get(peerId) || {};
    this.meshKnownViewers.set(peerId, {
      role,
      firstSeenAt: existing.firstSeenAt || Date.now(),
      lastSeenAt: Date.now(),
      reconnectAttempts: existing.reconnectAttempts || 0
    });
  }

  _forgetMeshViewer(peerId) {
    if (!peerId) {
      return;
    }
    this.meshKnownViewers.delete(peerId);
    this._clearMeshReconnectTimer(peerId);
    this.meshSourceRequestPromotedPeers.delete(peerId);
    this.meshSourceRequestPeerStats.delete(peerId);
    this.meshSourceRequestLastAcceptedAt.delete(peerId);
  }

  _clearMeshReconnectTimer(peerId) {
    const timer = this.meshReconnectTimers.get(peerId);
    if (timer) {
      clearTimeout(timer);
      this.meshReconnectTimers.delete(peerId);
    }
  }

  _scheduleMeshReconnect(peerId, reason) {
    if (!this.meshEnabled || this.stopping || !this.running || this.userClosed || !peerId) {
      return;
    }
    if (this.peerConnections.has(peerId) || this.meshReconnectTimers.has(peerId)) {
      return;
    }
    if (
      this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && !this.meshAssignedDownstreamPeerIds.has(peerId)
    ) {
      return;
    }
    const known = this.meshKnownViewers.get(peerId);
    if (!known || known.role !== "viewer") {
      return;
    }
    known.reconnectAttempts = (known.reconnectAttempts || 0) + 1;
    if (this.meshMaxReconnectAttempts && known.reconnectAttempts > this.meshMaxReconnectAttempts) {
      this.stats.meshPeerFailures += 1;
      recordMeshPeerFailureEvent(this.stats, peerId, {
        peerId,
        direction: "outbound"
      }, "max-reconnect-attempts");
      this.emitter.emit("mesh-peer-failed", {
        peerId,
        reason,
        attempts: known.reconnectAttempts - 1
      });
      return;
    }
    const delay = reconnectBackoffDelay(
      this.meshReconnectDelayMs,
      this.meshReconnectMaxDelayMs,
      known.reconnectAttempts
    );
    const timer = setTimeout(() => {
      this.meshReconnectTimers.delete(peerId);
      if (!this.meshKnownViewers.has(peerId) || this.peerConnections.has(peerId)) {
        return;
      }
      this.stats.meshPeerReconnects += 1;
      void this._connectMeshViewer(peerId);
    }, delay);
    this.meshReconnectTimers.set(peerId, timer);
    this.emitter.emit("mesh-peer-reconnecting", {
      peerId,
      reason,
      attempt: known.reconnectAttempts,
      delayMs: Math.round(delay)
    });
  }

  _refreshMeshStats() {
    let open = 0;
    for (const entry of this.peerConnections.values()) {
      if (entry.channel && entry.channel.readyState === "open") {
        open += 1;
      }
    }
    this.stats.meshPeers = this.peerConnections.size;
    this.stats.meshOpenPeers = open;
  }

  async _fillMeshPeerSlots() {
    if (!this.meshEnabled || this.stopping || !this.running || this.userClosed) {
      return;
    }
    const candidates = this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      ? Array.from(this.meshAssignedDownstreamPeerIds).map((peerId) => [peerId, this.meshKnownViewers.get(peerId)])
      : Array.from(this.meshKnownViewers.entries());
    for (const [peerId, known] of candidates) {
      if (this.peerConnections.size >= this.meshMaxPeers) {
        return;
      }
      if (!known || known.role !== "viewer" || this.peerConnections.has(peerId) || this.meshReconnectTimers.has(peerId)) {
        continue;
      }
      await this._connectMeshViewer(peerId);
    }
  }

  async _handleMeshSignal(message) {
    if (!message || typeof message !== "object") {
      return;
    }
    if (message.type === "relay-ingest") {
      this.stats.meshSignalsReceived += 1;
      this._handleRelayIngestDemand(message);
      return;
    }
    if (!this.meshEnabled) {
      return;
    }
    this.stats.meshSignalsReceived += 1;
    if (message.type === "welcome") {
      this.peerId = String(message.peerId || "");
      this.meshKnownViewers.clear();
      for (const peerId of Array.from(this.meshReconnectTimers.keys())) {
        this._clearMeshReconnectTimer(peerId);
      }
      const peers = Array.isArray(message.peers) ? message.peers : [];
      for (let i = 0; i < peers.length; i++) {
        if (peers[i] && peers[i].role === "viewer") {
          const viewerPeerId = String(peers[i].peerId || "");
          this._registerMeshViewer(viewerPeerId, peers[i].role);
          if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
            await this._connectMeshViewer(viewerPeerId);
          }
        }
      }
      this._advertiseMeshCapacity();
      this.emitter.emit("mesh-welcome", { peerId: this.peerId, peers });
      return;
    }
    if (message.type === "peer-joined" && message.peer && message.peer.role === "viewer") {
      const viewerPeerId = String(message.peer.peerId || "");
      this._registerMeshViewer(viewerPeerId, message.peer.role);
      if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
        await this._connectMeshViewer(viewerPeerId);
      }
      return;
    }
    if (message.type === "mesh-topology") {
      await this._handleMeshTopology(message);
      return;
    }
    if (message.type === "peer-left") {
      const viewerPeerId = String(message.peerId || "");
      this._forgetMeshViewer(viewerPeerId);
      this._removeMeshPeer(viewerPeerId);
      void this._fillMeshPeerSlots();
      return;
    }
    if (message.type === "signal") {
      const request = message.data && message.data.sharedClockRequest;
      if (request) {
        const peer = this.meshKnownViewers.get(String(message.from || ""));
        const now = performance.now();
        if (this.sharedPlaybackDelayMs && this.recorder?.state === "recording" && peer
          && typeof request.nonce === "string" && request.nonce.length <= 64
          && (peer.sharedClockReplyAt == null || now - peer.sharedClockReplyAt >= 500)) {
          peer.sharedClockReplyAt = now;
          this._sendSignal({ type: "signal", to: message.from, data: { sharedClockReply: {
            nonce: request.nonce, receivedMs: now, sentMs: performance.now(),
            originMs: this.sharedPlaybackOriginMs, delayMs: this.sharedPlaybackDelayMs,
            streamId: this.streamId, segmentId: this.signingSegmentId
          } } });
        }
        return;
      }
      await this._handleMeshPeerSignal(String(message.from || ""), message.data || {});
    }
  }

  _recordMeshSourceRequestDecision(peerId, decision = {}) {
    const safePeerId = String(peerId || "").trim() || "unknown";
    const accepted = decision.decision === "accepted";
    const safeReason = String(decision.reason || "unknown");
    const requestId = String(decision.requestId || "");
    const requestSentAt = toSafeInteger(decision.requestedAt);
    const requestReceivedAt = toSafeInteger(decision.requestReceivedAt || decision.at || Date.now());
    const requestTransitMs = requestSentAt && requestReceivedAt >= requestSentAt
      ? requestReceivedAt - requestSentAt
      : null;
    const healthPolicy = sourceRequestHealthPolicyEnabled(this.meshSourceRequestHealthPolicy)
      ? evaluateSourceRequestHealthPolicy(decision, {
          minStaleMs: this.meshSourceRequestMinStaleMs,
          maxServerChunks: 0
        })
      : null;
    const entry = this.meshSourceRequestPeerStats.get(safePeerId) || {
      peerId: safePeerId,
      received: 0,
      accepted: 0,
      rejected: 0,
      acceptancesByReason: {},
      rejectionsByReason: {}
    };
    entry.received += 1;
    if (accepted) {
      entry.accepted += 1;
      entry.acceptancesByReason[safeReason] = (entry.acceptancesByReason[safeReason] || 0) + 1;
      entry.lastDecision = "accepted";
    } else {
      entry.rejected += 1;
      entry.rejectionsByReason[safeReason] = (entry.rejectionsByReason[safeReason] || 0) + 1;
      entry.lastDecision = "rejected";
    }
    entry.lastReason = safeReason;
    entry.lastRequestReason = String(decision.requestReason || "");
    entry.lastRequestId = requestId;
    entry.lastRequestSentAt = requestSentAt;
    entry.lastRequestReceivedAt = requestReceivedAt;
    entry.lastRequestTransitMs = requestTransitMs;
    entry.lastSourcePeerId = String(decision.lastSourcePeerId || "");
    entry.lastChunkAgeMs = toSafeInteger(decision.lastChunkAgeMs);
    entry.lastRequestedChunksReceived = toSafeInteger(decision.chunksReceived);
    entry.lastRequestSourceHealth = sourceRequestHealthSnapshot(decision.requestSourceHealth);
    if (healthPolicy) {
      this.stats.meshSourceRequestHealthPolicyDecisions += 1;
      entry.lastRequestHealthPolicyDecision = healthPolicy.decision;
      entry.lastRequestHealthPolicyReason = healthPolicy.reason;
      if (healthPolicy.decision === "eligible") {
        this.stats.meshSourceRequestHealthPolicyEligible += 1;
      } else {
        this.stats.meshSourceRequestHealthPolicyBlocked += 1;
        this.stats.meshSourceRequestHealthPolicyBlocksByReason[healthPolicy.reason] =
          (this.stats.meshSourceRequestHealthPolicyBlocksByReason[healthPolicy.reason] || 0) + 1;
      }
    }
    entry.replacedPeerId = String(decision.replacedPeerId || "");
    entry.lastDecisionAt = toSafeInteger(decision.at || Date.now());
    this.meshSourceRequestPeerStats.set(safePeerId, entry);
    return entry;
  }

  _rejectMeshSourceRequest(peerId, reason, request = {}) {
    const safePeerId = String(peerId || "").trim();
    const safeReason = String(reason || "unknown");
    this.stats.meshSourceRequestsRejected += 1;
    this.stats.meshSourceRequestRejectionsByReason[safeReason] =
      (this.stats.meshSourceRequestRejectionsByReason[safeReason] || 0) + 1;
    if (safePeerId && this.meshKnownViewers.has(safePeerId)) {
      this._recordMeshSourceRequestDecision(safePeerId, {
        decision: "rejected",
        reason: safeReason,
        requestId: request && (request.requestId || request.id),
        requestedAt: request && request.requestedAt,
        requestReceivedAt: request && request.receivedAt,
        requestReason: request && request.reason,
        lastSourcePeerId: request && request.lastSourcePeerId,
        lastChunkAgeMs: request && request.lastChunkAgeMs,
        chunksReceived: request && request.chunksReceived,
        requestSourceHealth: request && request.sourceHealth
      });
    }
    this._sendMeshSourceRequestResponse(safePeerId, request, {
      accepted: false,
      reason: safeReason
    });
    this.emitter.emit("mesh-source-request-rejected", { peerId: safePeerId, reason: safeReason });
    return false;
  }

  _sendMeshSourceRequestResponse(peerId, request = {}, response = {}) {
    const safePeerId = String(peerId || "").trim();
    if (!safePeerId || !this.meshEnabled || !isWebSocketOpen(this.ws)) {
      return false;
    }
    const sent = this._sendSignal({
      type: "signal",
      to: safePeerId,
      data: {
        sourceRequestResponse: {
          requestId: String((request && (request.requestId || request.id)) || ""),
          accepted: response && response.accepted === true,
          reason: String((response && response.reason) || ""),
          requestedAt: toSafeInteger(request && request.requestedAt),
          receivedAt: toSafeInteger(request && request.receivedAt),
          respondedAt: Date.now()
        }
      }
    });
    if (sent) {
      this.stats.meshSourceRequestResponsesSent += 1;
    } else {
      this.stats.meshSourceRequestResponseSendFailures += 1;
    }
    return sent;
  }

  _handleMeshSourceRequest(peerId, request = {}) {
    const receivedAt = Date.now();
    request = request && typeof request === "object" ? request : {};
    request.receivedAt = receivedAt;
    this.stats.meshSourceRequestsReceived += 1;
    this.stats.meshSourceRequestLastReceivedAt = receivedAt;
    this.stats.meshSourceRequestLastId = String(request.requestId || request.id || "");
    if (!this.meshSourceRequestsEnabled) {
      return this._rejectMeshSourceRequest(peerId, "disabled", request);
    }
    if (!peerId || !this.meshKnownViewers.has(peerId)) {
      return this._rejectMeshSourceRequest(peerId, "unknown-peer", request);
    }
    if (this.peerConnections.has(peerId)) {
      return this._rejectMeshSourceRequest(peerId, "already-connected", request);
    }
    if (this.meshMaxPeers < 1) {
      return this._rejectMeshSourceRequest(peerId, "mesh-cap-zero", request);
    }

    const now = Date.now();
    const previousAcceptedAt = Number(this.meshSourceRequestLastAcceptedAt.get(peerId) || 0);
    if (previousAcceptedAt && now - previousAcceptedAt < this.meshSourceRequestCooldownMs) {
      return this._rejectMeshSourceRequest(peerId, "cooldown", request);
    }

    const lastChunkAgeMs = Number(request && request.lastChunkAgeMs);
    if (!Number.isFinite(lastChunkAgeMs) || lastChunkAgeMs < this.meshSourceRequestMinStaleMs) {
      return this._rejectMeshSourceRequest(peerId, "not-stale", request);
    }

    const staleSourcePeerId = String(request && request.lastSourcePeerId || "").trim();
    if (this.meshSourceRequestHealthPolicy === SOURCE_REQUEST_HEALTH_POLICY_ENFORCE) {
      const healthPolicy = evaluateSourceRequestHealthPolicy({
        lastSourcePeerId: staleSourcePeerId,
        lastChunkAgeMs,
        requestSourceHealth: request && request.sourceHealth
      }, {
        minStaleMs: this.meshSourceRequestMinStaleMs,
        maxServerChunks: 0
      });
      if (healthPolicy.decision !== "eligible") {
        return this._rejectMeshSourceRequest(peerId, `health-policy-${healthPolicy.reason || "blocked"}`, request);
      }
    }

    let replacedPeerId = "";
    let acceptanceReason = "open-slot";
    if (this.peerConnections.size >= this.meshMaxPeers) {
      if (!this.meshSourceRequestReplaceStalePeer) {
        return this._rejectMeshSourceRequest(peerId, "source-replacement-disabled", request);
      }
      if (!staleSourcePeerId || !this.peerConnections.has(staleSourcePeerId)) {
        return this._rejectMeshSourceRequest(peerId, "source-peer-not-connected", request);
      }
      replacedPeerId = staleSourcePeerId;
      acceptanceReason = "replace-stale-source";
      this._removeMeshPeer(replacedPeerId);
    }
    if (this.peerConnections.size >= this.meshMaxPeers) {
      return this._rejectMeshSourceRequest(peerId, "mesh-cap-full", request);
    }

    this.meshSourceRequestLastAcceptedAt.set(peerId, now);
    this.meshSourceRequestPromotedPeers.add(peerId);
    if (staleSourcePeerId && this.peerConnections.has(staleSourcePeerId)) {
      const staleEntry = this.peerConnections.get(staleSourcePeerId);
      if (staleEntry) {
        staleEntry.fanoutActive = false;
      }
    }
    this.stats.meshSourceRequestsAccepted += 1;
    this.stats.meshSourceRequestAcceptancesByReason[acceptanceReason] =
      (this.stats.meshSourceRequestAcceptancesByReason[acceptanceReason] || 0) + 1;
    this._recordMeshSourceRequestDecision(peerId, {
      decision: "accepted",
      reason: acceptanceReason,
      requestId: request && (request.requestId || request.id),
      requestedAt: request && request.requestedAt,
      requestReceivedAt: receivedAt,
      requestReason: request && request.reason,
      lastSourcePeerId: staleSourcePeerId,
      lastChunkAgeMs,
      chunksReceived: request && request.chunksReceived,
      requestSourceHealth: request && request.sourceHealth,
      replacedPeerId,
      at: now
    });
    this._sendMeshSourceRequestResponse(peerId, request, {
      accepted: true,
      reason: acceptanceReason
    });
    this.emitter.emit("mesh-source-request-accepted", {
      peerId,
      replacedPeerId,
      reason: acceptanceReason,
      lastChunkAgeMs
    });
    void this._connectMeshViewer(peerId);
    return true;
  }

  async _connectMeshViewer(peerId) {
    if (
      !peerId
      || this.peerConnections.has(peerId)
      || this.peerConnections.size >= this.meshMaxPeers
      || !meshParallelBaseCapacity(this)
      || (
        this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
        && !this.meshAssignedDownstreamPeerIds.has(peerId)
      )
    ) {
      return;
    }
    if (typeof RTCPeerConnection !== "function") {
      return;
    }
    this._clearMeshReconnectTimer(peerId);
    this._registerMeshViewer(peerId, "viewer");

    let pc = null;
    let channel = null;
    try {
      pc = new RTCPeerConnection(this.rtcConfig);
      channel = pc.createDataChannel(MESH_MEDIA_CHANNEL_LABEL, { ordered: true });
      channel.binaryType = "arraybuffer";
      channel.bufferedAmountLowThreshold = this.meshBufferedAmountLowThreshold;
    } catch (error) {
      this.stats.meshPeerFailures += 1;
      recordSdkError(this, "publisher-mesh-setup-failed", error, { peerId, direction: "outbound" });
      recordMeshPeerFailureEvent(this.stats, peerId, {
        peerId,
        direction: "outbound"
      }, "setup-failed");
      this.emitter.emit("error", new Error(`Mesh peer setup failed for ${peerId}: ${error.message || error}`));
      if (pc) {
        try {
          pc.close();
        } catch {
          // ignore
        }
      }
      this._scheduleMeshReconnect(peerId, "setup-failed");
      return;
    }
    const entry = {
      pc,
      channel,
      liveChannel: null,
      repairChannel: null,
      exactRepairChannel: null,
      peerId,
      meshConnectionId: allocateMeshConnectionId(this, peerId),
      direction: "outbound",
      pendingCandidates: [],
      closed: false,
      startupSent: false,
      awaitingFreshSegment: false,
      startupSegmentGeneration: this.signingSegmentId,
      fanoutActive: this.meshSourceRequestPromotedPeers.has(peerId),
      framesSent: 0,
      bytesSent: 0,
      lastBackpressureAt: 0,
      maxBufferedAmount: 0,
      rtcConfigMode: "primary"
    };
    this.peerConnections.set(peerId, entry);
    this.meshSourceRequestPromotedPeers.delete(peerId);
    this._refreshMeshStats();

    const removeForFailure = (reason) => {
      if (this.peerConnections.get(peerId) !== entry) {
        return;
      }
      this._removeMeshPeer(peerId, {
        scheduleReconnect: true,
        reason
      });
    };

    channel.addEventListener("open", () => {
      const known = this.meshKnownViewers.get(peerId);
      if (known) {
        known.reconnectAttempts = 0;
      }
      markMeshPeerRtcFallbackSucceeded(this, peerId, entry);
      entry.lastBackpressureAt = 0;
      scheduleMeshPeerRtcStatsSnapshot(entry);
      this._refreshMeshStats();
      if (
        this.restartOnViewerJoin
        && this.recorder
        && (this.recorder.state === "recording" || this.restartPending)
      ) {
        entry.awaitingFreshSegment = true;
        entry.startupSegmentGeneration = this.signingSegmentId;
        if (!this._restartRecorderSegment()) {
          entry.awaitingFreshSegment = false;
          this._sendMeshStartupFrames(peerId, entry);
        }
      } else {
        this._sendMeshStartupFrames(peerId, entry);
      }
      this.emitter.emit("mesh-peer-open", { peerId });
    });
    channel.addEventListener("bufferedamountlow", () => {
      entry.lastBackpressureAt = 0;
      this.emitter.emit("mesh-peer-drain", {
        peerId,
        bufferedAmount: Number(channel.bufferedAmount || 0)
      });
    });
    channel.addEventListener("close", () => {
      removeForFailure("channel-close");
      this.emitter.emit("mesh-peer-closed", { peerId });
    });
    channel.addEventListener("error", () => {
      this.stats.meshPeerFailures += 1;
      removeForFailure("channel-error");
    });
    channel.addEventListener("message", (messageEvent) => {
      void handleMeshControlMessage(this, peerId, entry, messageEvent.data);
    });
    pc.addEventListener("icecandidate", (event) => {
      if (event.candidate) {
        recordMeshPeerIceCandidate(entry, "local", event.candidate);
        this._sendSignal({
          type: "signal",
          to: peerId,
          data: {
            candidate: event.candidate.toJSON(),
            connectionId: entry.meshConnectionId,
            capabilities: meshCapabilityPayload(this)
          }
        });
      }
    });
    const handleConnectionState = () => {
      const state = pc.connectionState || pc.iceConnectionState;
      scheduleMeshPeerRtcStatsSnapshot(entry);
      if (state === "failed" || state === "closed") {
        removeForFailure(`connection-${state}`);
        return;
      }
      if (state === "disconnected") {
        this._refreshMeshStats();
      }
    };
    pc.addEventListener("connectionstatechange", handleConnectionState);
    pc.addEventListener("iceconnectionstatechange", handleConnectionState);

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      this._sendSignal({
        type: "signal",
        to: peerId,
        data: {
          description: pc.localDescription ? pc.localDescription.toJSON() : offer,
          connectionId: entry.meshConnectionId,
          capabilities: meshCapabilityPayload(this)
        }
      });
      scheduleMeshPeerRtcFallback(this, peerId, entry, "connect-timeout");
    } catch (error) {
      this.stats.meshPeerFailures += 1;
      recordSdkError(this, "publisher-mesh-offer-failed", error, { peerId, direction: "outbound" });
      this.emitter.emit("error", new Error(`Mesh offer failed for ${peerId}: ${error.message || error}`));
      removeForFailure("offer-failed");
    }
  }

  async _handleMeshPeerSignal(peerId, data) {
    if (data && typeof data === "object" && data.meshParallel) {
      await handleMeshParallelSignal(this, peerId, data);
      return;
    }
    if (data && typeof data === "object" && data.meshLiveAssistLease) {
      const entry = meshLiveAssistControlSignalEntry(this, peerId, data, "outbound");
      if (entry) {
        this._handleMeshLiveAssistLease(peerId, entry, data.meshLiveAssistLease);
      }
      return;
    }
    if (data && typeof data === "object" && data.startupRequest) {
      this._handleMeshStartupRequest(peerId, data.startupRequest);
      return;
    }
    if (data && typeof data === "object" && data.sourceRequest) {
      this._handleMeshSourceRequest(peerId, data.sourceRequest);
      return;
    }
    const entry = this.peerConnections.get(peerId);
    if (!entry || !entry.pc || !data || typeof data !== "object") {
      return;
    }
    const incomingConnectionId = String(data.connectionId || "").trim();
    if (
      incomingConnectionId
      && entry.meshConnectionId
      && incomingConnectionId !== entry.meshConnectionId
    ) {
      this.stats.meshStaleSignalsIgnored += 1;
      this.emitter.emit("mesh-signal-ignored", {
        peerId,
        connectionId: incomingConnectionId,
        expectedConnectionId: entry.meshConnectionId,
        reason: "stale-connection"
      });
      return;
    }
    if (
      data.description
      && data.description.type === "answer"
      && entry.pc.signalingState !== "have-local-offer"
    ) {
      this.stats.meshStaleSignalsIgnored += 1;
      this.emitter.emit("mesh-signal-ignored", {
        peerId,
        descriptionType: "answer",
        signalingState: String(entry.pc.signalingState || ""),
        reason: "stale-answer"
      });
      return;
    }
    if (data.capabilities) {
      recordMeshPeerCapabilities(entry, data.capabilities);
      ensureMeshDisposableLiveChannel(this, peerId, entry);
      ensureMeshBoundedRepairChannel(this, peerId, entry);
      ensureMeshExactRepairChannel(this, peerId, entry);
    }
    try {
      if (data.description) {
        await entry.pc.setRemoteDescription(data.description);
        await flushQueuedIceCandidates(entry);
      }
      if (data.candidate) {
        try {
          await addOrQueueIceCandidate(entry, data.candidate);
        } catch {
          // ICE candidates can arrive after a peer has already closed.
        }
      }
    } catch (error) {
      this.stats.meshPeerFailures += 1;
      recordSdkError(this, "publisher-mesh-signal-failed", error, { peerId });
      this.emitter.emit("error", new Error(`Mesh signal failed for ${peerId}: ${error.message || error}`));
      this._removeMeshPeer(peerId, {
        scheduleReconnect: true,
        reason: "signal-failed"
      });
    }
  }

  _removeMeshPeer(peerId, options = {}) {
    const entry = this.peerConnections.get(peerId);
    if (!entry) {
      return;
    }
    entry.closed = true;
    entry.closeReason = String(options.reason || entry.closeReason || "");
    recordMeshPeerFailureEvent(this.stats, peerId, entry, options.reason || "");
    this.peerConnections.delete(peerId);
    closePeerConnection(entry);
    this._refreshMeshStats();
    if (options.scheduleReconnect) {
      this._scheduleMeshReconnect(peerId, options.reason || "peer-removed");
    }
  }

  _captureVideoSize() {
    const settings = this.stream?.getVideoTracks?.()[0]?.getSettings?.();
    return settings?.width > 0 && settings?.height > 0 ? `${settings.width}x${settings.height}` : "";
  }

  _stopRecorderSizeMonitor() {
    clearInterval(this.recorderSizeTimer);
    this.recorderSizeTimer = null;
  }

  _checkRecorderVideoSize(now = performance.now()) {
    if (!this.recorderVideoSize || this.stopping || !this.running) return false;
    const size = this._captureVideoSize();
    if (!size) return Boolean(this.pendingRecorderVideoSize);
    if (size === this.recorderVideoSize && !this.pendingRecorderVideoSize) return false;
    if (this.pendingRecorderVideoSize?.size !== size) {
      this.pendingRecorderVideoSize = { size, since: now };
    }
    // A brief oscillation back to the original size still needs a fresh init.
    // Wait for stable track settings and cap resize restarts at one per second.
    if (now - this.pendingRecorderVideoSize.since >= 250
      && now - this.lastRecorderSizeRestartAt >= 1000
      && this._restartRecorderSegment("resolution-change")) {
      this.lastRecorderSizeRestartAt = now;
    }
    return true;
  }

  _restartRecorderSegment(reason = "") {
    if (this.stopping || !this.running || this.restartPending || !this.recorder) {
      return false;
    }
    if (this.recorder.state !== "recording") {
      return false;
    }
    const now = Date.now();
    if (
      this.lastRecorderRestartAt
      && reason !== "resolution-change"
      && this.restartOnViewerJoinMinIntervalMs > 0
      && now - this.lastRecorderRestartAt < this.restartOnViewerJoinMinIntervalMs
    ) {
      return false;
    }

    this.restartPending = true;
    this.lastRecorderRestartAt = now;
    const oldRecorder = this.recorder;

    const onStopped = () => {
      if (this.recorder !== oldRecorder) return;
      this.restartPending = false;
      if (this.stopping || !this.running) {
        return;
      }
      this._createRecorder();
      this._startRecorder();
    };

    oldRecorder.addEventListener("stop", onStopped, { once: true });
    try {
      oldRecorder.stop();
    } catch {
      onStopped();
    }
    return true;
  }

  _connectWebSocket(url, signal = null) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.binaryType = "arraybuffer";

      let settled = false;
      let failureTimer = null;
      let closeBeforeOpenEvent = null;
      const cancel = () => {
        failBeforeOpen("cancelled");
        try { ws.close(1000, "publisher-connect-cancelled"); } catch {}
      };
      const failBeforeOpen = (eventName, event = null) => {
        if (settled) {
          return;
        }
        settled = true;
        if (failureTimer) {
          clearTimeout(failureTimer);
          failureTimer = null;
        }
        clearTimeout(timeout);
        signal?.removeEventListener("abort", cancel);
        reject(new Error(webSocketOpenFailureMessage(url, ws, eventName, event || closeBeforeOpenEvent)));
      };
      const timeout = setTimeout(() => {
        try {
          ws.close();
        } catch {
          // ignore
        }
        failBeforeOpen("timeout");
      }, this.socketOpenTimeoutMs);

      signal?.addEventListener("abort", cancel, { once: true });
      if (signal?.aborted) cancel();
      ws.addEventListener("open", () => {
        if (settled) {
          return;
        }
        settled = true;
        if (failureTimer) {
          clearTimeout(failureTimer);
          failureTimer = null;
        }
        clearTimeout(timeout);
        signal?.removeEventListener("abort", cancel);

        ws.addEventListener("message", async (event) => {
          const binary = await readUint8(event.data);
          if (this.ws !== ws || this.userClosed) return;
          if (!binary) {
            return;
          }
          if (binary[0] === FRAME_SIGNAL) {
            const signal = parseSignalFrame(binary);
            if (signal) {
              if (this.channelIdentity && signal.type === "channel-challenge") ws.channelChallenge = signal;
              if (this.channelIdentity && signal.type === "channel-authorization") {
                try { await this._acceptChannelAuthorization(signal.authorization, ws, signal.durable); }
                catch (error) { this.emitter.emit("error", error); }
                return;
              }
              await this._handleMeshSignal(signal);
            }
            return;
          }
          const feedback = parseFeedbackFrame(binary);
          if (feedback) {
            this._handleFeedback(feedback);
          }
        });

        ws.addEventListener("close", () => {
          this._handleUnexpectedClose(ws);
        });

        ws.addEventListener("error", () => {
          if (this.ws !== ws || this.userClosed) return;
          const error = new Error("Publisher socket error");
          recordSdkError(this, "publisher-socket-error", error);
          this.emitter.emit("error", error);
        });

        resolve(ws);
      });

      ws.addEventListener("close", (event) => {
        if (settled) {
          return;
        }
        closeBeforeOpenEvent = event;
        failBeforeOpen("close", event);
      });

      ws.addEventListener("error", () => {
        if (settled || failureTimer) {
          return;
        }
        failureTimer = setTimeout(() => {
          failBeforeOpen("error");
        }, 100);
      });
    });
  }
}

export class ChunkcastViewer {
  constructor(options = {}) {
    this.relayUrl = normalizeRelayUrl(options.relayUrl);
    this.room = String(options.room || "").trim();
    const requestedChannel = options.channelId || (CHANNEL_ID_RE.test(this.room) ? this.room : "");
    this.channel = null;
    if (requestedChannel) {
      if (!CHANNEL_ID_RE.test(requestedChannel) || (this.room && this.room !== requestedChannel)) throw new Error("channel-id-invalid");
      const windowMs = options.channelFreshnessWindowMs == null ? CHANNEL_FRESHNESS_MAX_MS
        : channelInteger(options.channelFreshnessWindowMs, 1000, CHANNEL_FRESHNESS_MAX_MS);
      this.room = requestedChannel;
      this.channel = { id: requestedChannel, windowMs, authorization: null, session: null,
        ref: "", deadline: 0, revision: 0, rootBody: "", head: null, joined: false,
        resyncs: 0, recoveryUntil: 0, healthySince: 0, lastProgressAt: 0,
        blocked: false, generation: 0, timer: null, seen: new Map(), epoch: null, stateSeq: -1 };
    }
    this.authQuery = String(options.authQuery || "");
    this.playbackEnabled = options.playback !== false;
    this.meshSeederBudget = !this.playbackEnabled ? options.meshSeederBudget || null : null;
    this.meshMaxTotalPeers = !this.playbackEnabled
      ? parseNumber(options.meshMaxTotalPeers, 0, 0, 128) : 0;
    this.playbackRecoveryFromCache = options.playbackRecoveryFromCache === true;
    this.videoElement = this.playbackEnabled ? options.videoElement || null : null;
    this.playbackUserPaused = false;
    this.playbackInternalPauses = 0;
    this.playbackIntentElement = null;
    this.maxQueueBytes = parseNumber(options.maxQueueBytes, 16 * 1024 * 1024, 1024 * 256, 256 * 1024 * 1024);
    this.requireSigned = this.channel !== null || options.requireSigned === true;
    this.sharedPlayback = this.playbackEnabled && options.sharedPlayback === true;
    if (this.sharedPlayback && (!this.requireSigned || options.verifySignatures === false
      || options.meshEnabled !== true)) {
      throw new Error("Shared playback requires verified signed mesh media");
    }
    this.sharedClock = null;
    this.sharedClockPending = null;
    this.sharedClockLastRequestMs = -Infinity;
    this.sharedPlaybackTimer = null;
    this.sharedPlaybackState = { enabled: this.sharedPlayback, status: "waiting-clock", seeks: 0 };
    this.verifySignatures = this.channel !== null || options.verifySignatures !== false;
    this.expectedSignerPublicKey = String(options.signerPublicKey || "").trim();
    this.expectedSignerAlgorithm = normalizeSigningAlgorithm(options.signerAlgorithm);
    this.expectedStreamId = String(options.signerStreamId || "").trim();
    this.defaultSourcePathType = normalizeSourcePathType(
      (options.source && options.source.defaultPathType) || options.defaultSourcePathType,
      "chunkcast-ws"
    );
    this.autoReconnect = options.autoReconnect !== false;
    this.reconnectBaseDelayMs = parseNumber(options.reconnectBaseDelayMs, 600, 100, 10000);
    this.reconnectMaxDelayMs = parseNumber(options.reconnectMaxDelayMs, 8000, 500, 60000);
    this.reconnectMaxAttempts = parseNumber(options.reconnectMaxAttempts, 15, 0, 1000);
    if (this.channel) { this.reconnectMaxAttempts = 0; this.reconnectMaxDelayMs = 60000; }
    this.socketOpenTimeoutMs = parseNumber(options.socketOpenTimeoutMs, 12000, 1000, 120000);
    // A reconnect only "counts" as recovered once it survives this long; a relay
    // that accepts then immediately drops must still exhaust the attempt budget.
    this.reconnectStableMs = parseNumber(options.reconnectStableMs, 5000, 0, 60000);
    // Bound how long a mesh viewer can remain connected without receiving its
    // first media chunk. This is separate from stall recovery because a viewer
    // that was never assigned a peer source has no lastChunkAt timestamp.
    this.firstMediaTimeoutMs = parseNumber(options.firstMediaTimeoutMs, 12000, 0, 120000);
    // After media has started, force a rejoin if no chunk arrives for this long
    // (0 disables). Catches a stalled publisher or a half-open socket where TCP
    // stays up but no media progresses.
    this.stallTimeoutMs = parseNumber(options.stallTimeoutMs, 12000, 0, 120000);
    this.meshEnabled = options.meshEnabled === true;
    this.meshForwardingEnabled = options.meshForwardingEnabled === true;
    this.meshTopologyMode = normalizeMeshTopologyMode(options.meshTopologyMode || options.topologyMode);
    this.meshSeedRole = normalizeMeshSeedRole(
      options.meshSeedRole || options.seedRole,
      this.meshForwardingEnabled ? "auto" : "leecher"
    );
    this.meshForwardMaxPeers = parseNumber(options.meshForwardMaxPeers, 2, 0, 16);
    this.meshForwardFanoutLimit = parseNumber(
      options.meshForwardFanoutLimit ?? options.meshForwardFanout,
      this.meshForwardMaxPeers,
      0,
      16
    );
    this.meshReconnectDelayMs = parseNumber(options.meshReconnectDelayMs, 1200, 100, 30000);
    this.meshReconnectMaxDelayMs = parseNumber(options.meshReconnectMaxDelayMs, 10000, 500, 60000);
    this.meshMaxReconnectAttempts = parseNumber(options.meshMaxReconnectAttempts, 8, 0, 100);
    this.meshFanoutPlanner = normalizeMeshFanoutPlanner(
      options.meshForwardFanoutPlanner || options.meshFanoutPlanner || options.meshFanoutPlannerMode
    );
    this.meshSourceRequestsEnabled = options.meshSourceRequestsEnabled !== false;
    this.meshSourceRequestMinStaleMs = parseNumber(options.meshSourceRequestMinStaleMs, 3000, 500, 120000);
    this.meshSourceRequestCooldownMs = parseNumber(options.meshSourceRequestCooldownMs, 8000, 500, 300000);
    this.meshSourceRequestRecoveryMs = parseNumber(options.meshSourceRequestRecoveryMs, 5000, 500, 120000);
    this.meshSourceRequestAcceptedRecoveryMs = parseNumber(
      options.meshSourceRequestAcceptedRecoveryMs,
      Math.max(10000, this.meshSourceRequestRecoveryMs * 2),
      500,
      120000
    );
    this.meshSourceRequestDownstreamGraceMs = parseNumber(
      options.meshSourceRequestDownstreamGraceMs,
      this.meshForwardingEnabled ? 0 : 2000,
      0,
      120000
    );
    this.meshSourceDecisionFallbackMode = normalizeSourceDecisionFallbackMode(
      options.meshSourceDecisionFallback
      ?? options.meshSourceDecisionFallbackMode
      ?? options.sourceDecisionFallbackMode
    );
    this.meshSourceRouteHoldMs = parseNumber(
      options.meshSourceRouteHoldMs ?? options.sourceRouteHoldMs,
      1000,
      0,
      60000
    );
    // Default on in assigned mode: the relay is the bootstrap and recovery path,
    // and with it off a viewer the controller cannot cover has no source at all
    // and does not even record a first-media timeout. The controller gates who
    // may actually use it, so this does not open server media to every viewer.
    // Legacy mode has no such gate, so it stays opt-in and peer-only by default.
    this.meshRelayFallbackEnabled = options.meshRelayFallbackEnabled === undefined
      ? (this.meshEnabled && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED)
      : options.meshRelayFallbackEnabled === true;
    this.meshRelayFallbackDurationMs = parseNumber(
      options.meshRelayFallbackDurationMs,
      10000,
      1000,
      120000
    );
    // A confirmed close of the established active DataChannel is stronger
    // evidence than the ordinary stale-media watchdog. Start exact peer repair
    // immediately, then hedge to the controller-authorized relay before a
    // near-live playback buffer can drain.
    this.meshActiveRecoveryHedgeMs = parseNumber(
      options.meshActiveRecoveryHedgeMs,
      250,
      0,
      5000
    );
    this.meshRouteHealthIntervalMs = parseNumber(options.meshRouteHealthIntervalMs, 2000, 1000, 30000);
    // How long an assigned upstream may stay unconnected before the controller
    // is told to re-parent this viewer. Long enough that a slow ICE negotiation
    // is not mistaken for an unreachable peer.
    this.meshUpstreamUnreachableTimeoutMs = parseNumber(
      options.meshUpstreamUnreachableTimeoutMs,
      9000,
      0,
      120000
    );
    this.meshUpstreamReachabilityTimer = null;
    this.meshStandbyReachabilityTimers = new Map();
    this.meshStandbyBeaconIntervalMs = parseNumber(
      options.meshStandbyBeaconIntervalMs,
      DEFAULT_MESH_STANDBY_BEACON_INTERVAL_MS,
      250,
      5000
    );
    this.meshStandbyBeaconFreshMs = parseNumber(
      options.meshStandbyBeaconFreshMs,
      DEFAULT_MESH_STANDBY_BEACON_FRESH_MS,
      500,
      10000
    );
    this.meshStandbyFastFailoverMs = parseNumber(
      options.meshStandbyFastFailoverMs,
      DEFAULT_MESH_STANDBY_FAST_FAILOVER_MS,
      1500,
      15000
    );
    this.meshStandbyRefillEnabled = options.meshStandbyRefillEnabled !== false;
    this.meshStandbyRefillMinStaleMs = parseNumber(
      options.meshStandbyRefillMinStaleMs,
      DEFAULT_MESH_STANDBY_REFILL_MIN_STALE_MS,
      250,
      5000
    );
    this.meshDeliveryAckIntervalMs = parseNumber(options.meshDeliveryAckIntervalMs, 250, 100, 60000);
    this.meshDeliveryAckStaleMs = parseNumber(
      options.meshDeliveryAckStaleMs,
      Math.max(3000, this.meshRouteHealthIntervalMs * 2),
      1000,
      60000
    );
    this.meshStartupRequestCooldownMs = parseNumber(options.meshStartupRequestCooldownMs, 1000, 100, 30000);
    configureMeshParallel(this, options);
    this.meshMaxBufferedAmount = parseNumber(
      options.meshMaxBufferedAmount,
      DEFAULT_MESH_MAX_BUFFERED_AMOUNT,
      64 * 1024,
      64 * 1024 * 1024
    );
    this.meshBufferedAmountLowThreshold = parseNumber(
      options.meshBufferedAmountLowThreshold,
      DEFAULT_MESH_BUFFERED_LOW_THRESHOLD,
      0,
      this.meshMaxBufferedAmount
    );
    this.meshRepairMaxBufferedAmount = parseNumber(
      options.meshRepairMaxBufferedAmount,
      Math.min(DEFAULT_MESH_REPAIR_MAX_BUFFERED_AMOUNT, this.meshMaxBufferedAmount),
      64 * 1024,
      this.meshMaxBufferedAmount
    );
    this.meshBackpressureCloseMs = parseNumber(options.meshBackpressureCloseMs, 8000, 0, 60000);
    this.meshDisposableLiveLaneEnabled = options.meshDisposableLiveLane === true;
    const meshDisposableLiveRetransmitConfigured = Object.prototype.hasOwnProperty.call(
      options,
      "meshDisposableLiveMaxRetransmits"
    );
    const meshDisposableLiveLifetimeConfigured = Object.prototype.hasOwnProperty.call(
      options,
      "meshDisposableLiveMaxPacketLifeTimeMs"
    );
    const meshDisposableLiveUsesRetransmitLimit = meshDisposableLiveRetransmitConfigured
      || (options.meshLiveAssist === true && !meshDisposableLiveLifetimeConfigured);
    this.meshDisposableLiveMaxRetransmits = meshDisposableLiveUsesRetransmitLimit
      ? Math.trunc(parseNumber(options.meshDisposableLiveMaxRetransmits, 1, 0, 10))
      : null;
    this.meshDisposableLiveMaxPacketLifeTimeMs = meshDisposableLiveUsesRetransmitLimit
      ? null
      : Math.trunc(parseNumber(
          options.meshDisposableLiveMaxPacketLifeTimeMs,
          DEFAULT_MESH_DISPOSABLE_LIVE_MAX_PACKET_LIFETIME_MS,
          1,
          60_000
        ));
    this.meshDisposableLiveMaxBufferedAmount = parseNumber(
      options.meshDisposableLiveMaxBufferedAmount,
      DEFAULT_MESH_DISPOSABLE_LIVE_MAX_BUFFERED_AMOUNT,
      64 * 1024,
      this.meshMaxBufferedAmount
    );
    this.meshDisposableLiveReorderWaitMs = parseNumber(
      options.meshDisposableLiveReorderWaitMs,
      DEFAULT_MESH_DISPOSABLE_LIVE_REORDER_WAIT_MS,
      0,
      1000
    );
    this.meshDisposableLiveReorderMaxPairs = Math.trunc(parseNumber(
      options.meshDisposableLiveReorderMaxPairs,
      DEFAULT_MESH_DISPOSABLE_LIVE_REORDER_MAX_PAIRS,
      1,
      256
    ));
    this.meshLiveAssistEnabled = Boolean(
      options.meshLiveAssist === true
      && this.meshDisposableLiveLaneEnabled
      && this.verifySignatures
      && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
    );
    this.meshLiveAssistLeaseChunks = Math.trunc(parseNumber(
      options.meshLiveAssistLeaseChunks,
      DEFAULT_MESH_LIVE_ASSIST_LEASE_CHUNKS,
      2,
      MESH_LIVE_ASSIST_MAX_LEASE_CHUNKS
    ));
    this.meshLiveAssistStartLeadChunks = Math.trunc(parseNumber(
      options.meshLiveAssistStartLeadChunks,
      DEFAULT_MESH_LIVE_ASSIST_START_LEAD_CHUNKS,
      1,
      Math.min(16, MESH_LIVE_ASSIST_MAX_FUTURE_LEAD_CHUNKS)
    ));
    this.meshLiveAssistActivationWindowMs = parseNumber(
      options.meshLiveAssistActivationWindowMs,
      DEFAULT_MESH_LIVE_ASSIST_ACTIVATION_WINDOW_MS,
      250,
      10_000
    );
    this.meshLiveAssistAckTimeoutMs = parseNumber(
      options.meshLiveAssistAckTimeoutMs,
      DEFAULT_MESH_LIVE_ASSIST_ACK_TIMEOUT_MS,
      250,
      5000
    );
    this.meshLiveAssistRecoveryHoldMs = parseNumber(
      options.meshLiveAssistRecoveryHoldMs,
      DEFAULT_MESH_LIVE_ASSIST_RECOVERY_HOLD_MS,
      0,
      10_000
    );
    this.meshStartupReplayMaxBytes = parseNumber(
      options.meshStartupReplayMaxBytes,
      DEFAULT_MESH_STARTUP_REPLAY_MAX_BYTES,
      0,
      128 * 1024 * 1024
    );
    this.meshRepairCacheMaxBytes = parseNumber(
      options.meshRepairCacheMaxBytes,
      DEFAULT_MESH_REPAIR_CACHE_MAX_BYTES,
      0,
      128 * 1024 * 1024
    );
    this.meshRepairCacheMaxAgeMs = parseNumber(
      options.meshRepairCacheMaxAgeMs,
      DEFAULT_MESH_REPAIR_CACHE_MAX_AGE_MS,
      1000,
      120_000
    );
    this.meshRepairMaxRange = parseNumber(
      options.meshRepairMaxRange,
      DEFAULT_MESH_REPAIR_MAX_RANGE,
      1,
      64
    );
    this.meshRepairMaxGap = parseNumber(
      options.meshRepairMaxGap,
      DEFAULT_MESH_REPAIR_MAX_GAP,
      this.meshRepairMaxRange,
      256
    );
    this.meshRepairPendingMaxBytes = parseNumber(
      options.meshRepairPendingMaxBytes,
      Math.min(
        DEFAULT_MESH_REPAIR_CACHE_MAX_BYTES,
        this.meshRepairCacheMaxBytes || DEFAULT_MESH_REPAIR_CACHE_MAX_BYTES
      ),
      64 * 1024,
      128 * 1024 * 1024
    );
    this.meshRepairTimeoutMs = parseNumber(options.meshRepairTimeoutMs, 2000, 250, 10000);
    this.meshRepairHedgeMs = parseNumber(
      options.meshRepairHedgeMs,
      DEFAULT_MESH_REPAIR_HEDGE_MS,
      0,
      5000
    );
    this.meshRepairResponseGraceMs = parseNumber(
      options.meshRepairResponseGraceMs,
      DEFAULT_MESH_REPAIR_RESPONSE_GRACE_MS,
      0,
      2000
    );
    this.meshFragmentationMode = normalizeMeshFragmentationMode(options);
    this.meshFragmentationEnabled = this.meshFragmentationMode !== MESH_FRAGMENTATION_MODE_OFF;
    this.meshFragmentationRequiresCapability = this.meshFragmentationMode === MESH_FRAGMENTATION_MODE_AUTO
      || options.meshFragmentationRequireCapability === true
      || options.meshDataChannelFragmentationRequireCapability === true;
    this.meshFragmentMaxBytes = parseNumber(
      options.meshFragmentMaxBytes ?? options.meshDataChannelMaxFrameBytes,
      DEFAULT_MESH_FRAGMENT_MAX_BYTES,
      MESH_FRAGMENT_HEADER_BYTES + 1,
      DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES
    );
    this.meshFragmentMaxFrameBytes = parseNumber(
      options.meshFragmentMaxFrameBytes,
      DEFAULT_MESH_FRAGMENT_MAX_FRAME_BYTES,
      this.meshFragmentMaxBytes,
      64 * 1024 * 1024
    );
    this.meshFragmentMessageId = 0;
    this.rtcConfig = optionalRtcConfig(options.rtcConfig) || defaultRtcConfig();
    this.rtcFallbackConfig = optionalRtcConfig(options.rtcFallbackConfig);
    this.rtcFallbackAfterMs = this.rtcFallbackConfig
      ? parseNumber(options.rtcFallbackAfterMs ?? options.meshRtcFallbackAfterMs, 2500, 0, 60000)
      : 0;
    // Depth costs a startup offset, not delivery latency. Measured on a
    // five-hop chain, every viewer holds an identical buffered range â€” the
    // media reaches depth 5 as fast as depth 1 â€” but each hop starts playing
    // roughly a quarter second later than the one above it, because it can only
    // begin once its upstream is serving. Nothing reclaims that: playback runs
    // at 1.0x, so the offset measured at startup is still there minutes later,
    // and a deep viewer sits on more than a second of buffer it never plays.
    // Converging to the live edge is therefore the default for mesh viewers.
    // Seeking stays opt-in, so the default correction is a bounded rate nudge
    // with no visible jump.
    this.playbackSyncMode = normalizePlaybackSyncMode(
      options.playbackSyncMode ?? options.playbackSync ?? (this.meshEnabled ? "apply" : "off")
    );
    this.playbackSyncToleranceMs = parseNumber(options.playbackSyncToleranceMs, 50, 0, 10000);
    this.playbackSyncMaxRateOffset = parseNumber(options.playbackSyncMaxRateOffset, 0.03, 0.001, 0.25);
    const playbackBufferProfileName = normalizeBufferDelayProfile(
      options.playbackBufferProfile || options.bufferProfile || options.playbackSyncProfile
    ).name;
    this.playbackBufferProfileName = playbackBufferProfileName;
    // Opt-in reliable-live history retention. Existing delayed/replay/shared
    // playback and deployments without this option keep their current policy.
    this.playbackHistoryRetentionMs = parseNumber(options.playbackHistoryRetentionMs, 0, 0, 600000);
    const criticalSlowdownDefault = (
      playbackBufferProfileName === "reliable-live"
      || playbackBufferProfileName === "delayed-live"
      || playbackBufferProfileName === "replay-safety"
    ) ? 0.25 : 0.15;
    this.playbackSyncCriticalSlowdownMaxRateOffset = parseNumber(
      options.playbackSyncCriticalSlowdownMaxRateOffset,
      criticalSlowdownDefault,
      this.playbackSyncMaxRateOffset,
      0.25
    );
    this.playbackSyncTimelineLimit = parseNumber(options.playbackSyncTimelineLimit, 32, 1, 256);
    this.playbackSyncAllowSeek = options.playbackSyncAllowSeek === true;
    this.playbackSyncMaxSeekMs = parseNumber(
      options.playbackSyncMaxSeekMs ?? options.playbackSyncApplyMaxSeekMs,
      5000,
      0,
      600000
    );
    this.playbackSyncRestoreRateOnHold = options.playbackSyncRestoreRateOnHold !== false;
    this.playbackSyncController = new BufferController({
      profile: options.playbackBufferProfile || options.bufferProfile || options.playbackSyncProfile,
      targetDelayMs: options.playbackTargetDelayMs ?? options.targetDelayMs,
      minDelayMs: options.playbackMinDelayMs,
      maxDelayMs: options.playbackMaxDelayMs,
      manualOffsetMs: options.playbackManualOffsetMs,
      syncGroup: options.playbackSyncGroup || options.syncGroup
    });
    const liveAssistTargetBufferMs = Math.max(
      1000,
      toSafeInteger(this.playbackSyncController.baseDelayMs)
    );
    const liveAssistStartHeadroomMs = Math.min(
      1000,
      Math.max(250, Math.round(liveAssistTargetBufferMs * 0.2))
    );
    this.meshLiveAssistStartBufferMs = parseNumber(
      options.meshLiveAssistStartBufferMs,
      Math.max(750, liveAssistTargetBufferMs - liveAssistStartHeadroomMs),
      250,
      60_000
    );
    this.meshLiveAssistStopBufferMs = parseNumber(
      options.meshLiveAssistStopBufferMs,
      Math.max(this.meshLiveAssistStartBufferMs + 250, liveAssistTargetBufferMs),
      this.meshLiveAssistStartBufferMs,
      60_000
    );
    this.meshLiveAssistCriticalStopBufferMs = Math.min(
      60_000,
      this.meshLiveAssistStopBufferMs + MESH_LIVE_ASSIST_CRITICAL_STOP_MARGIN_MS
    );
    const explicitPlaybackTargetMs = Number(
      options.playbackTargetDelayMs ?? options.targetDelayMs
    );
    const defaultMeshRepairWindowSize = Number.isFinite(explicitPlaybackTargetMs)
      ? Math.min(
          DEFAULT_MESH_STANDBY_REFILL_MAX_RANGE,
          Math.max(1, Math.ceil(
            this.meshLiveAssistStopBufferMs / MESH_REPAIR_BUFFER_RESERVE_MS
          ))
        )
      : DEFAULT_MESH_STANDBY_REFILL_MAX_RANGE;
    this.meshRepairWindowSize = Math.trunc(parseNumber(
      options.meshRepairWindowSize,
      defaultMeshRepairWindowSize,
      1,
      Math.min(this.meshRepairMaxRange, DEFAULT_MESH_STANDBY_REFILL_MAX_RANGE)
    ));
    if (Number.isFinite(explicitPlaybackTargetMs)) {
      // A lease is accepted ahead of playback and may arrive behind one missing
      // pair. Keep its release burst proportional to the requested live buffer;
      // otherwise the default 32-pair lease can turn recovery into seconds of
      // avoidable latency on low-delay profiles.
      this.meshLiveAssistLeaseChunks = Math.min(
        this.meshLiveAssistLeaseChunks,
        Math.max(2, this.meshRepairWindowSize)
      );
    }
    this.playbackStartupBufferTargetMs = parseNumber(
      options.playbackStartupBufferMs,
      this.playbackSyncController.baseDelayMs,
      0,
      300000
    );
    this.playbackStartupBuffering = false;
    this.playbackSyncDecisionCount = 0;
    this.playbackSyncActionCounts = {};
    this.playbackSyncBlockReasonCounts = {};
    this.playbackSyncDecisions = [];
    this.playbackSyncLastDecision = null;
    this.playbackSyncAppliedCount = 0;
    this.playbackSyncApplyFailures = 0;
    this.playbackSyncApplyActionCounts = {};
    this.playbackSyncSeekSuppressedSpeedups = 0;

    this.emitter = new TinyEmitter();
    this.ws = null;
    this.userClosed = false;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
    this.lastChunkAt = 0;
    this.lastChunkMonotonicAt = null;
    this.firstPlaybackChunkAt = 0;
    this.firstMediaTimeoutPendingRecovery = false;
    this.stallTimer = null;
    this.playbackGeneration = 0;
    this.lastPlaybackDecodeStallAt = 0;
    this.lastPlaybackDecodeStallGeneration = 0;
    this.lastPlaybackProgressAt = 0;
    this.lastPlaybackObservedCurrentTime = 0;
    this.lastPlaybackRefillResumeAt = 0;
    this.playbackHealthTimer = null;
    this.playbackGapFrameCancel = null;
    this.playbackRecoveryResumePending = null;
    this.playbackRecoveryAwaitingStartup = false;
    this.lastPlaybackStartGapJumpAt = 0;
    this.lastPlaybackStartGapJumpGeneration = 0;
    this.mediaSource = null;
    this.mediaSourceType = "";
    this.sourceBuffer = null;
    this.pendingPlaybackTimestampOffset = false;
    this.objectUrl = "";
    this.mimeType = "";
    this.playbackUnsupported = false;
    this.playbackUnsupportedReason = "";
    this.header = null;

    this.chunkQueue = [];
    this.queuedBytes = 0;
    this.recoveringPlayback = false;
    this.lastRecoveryAt = 0;
    this.waitingForInitSegment = true;
    this.processingPromise = Promise.resolve();
    this.frameIngress = { bytes: 0, frames: 0 };
    this.meshIngress = { bytes: 0, frames: 0 };
    this.pendingSignatureQueues = new Map();
    this.pendingSignatureCount = 0;
    this.meshSignalConnectionSequence = 0;
    this.meshSourceConnectionSequence = 0;
    this.meshRepairPendingChunks = new Map();
    this.meshRepairPendingBytes = 0;
    this.meshRepairRequestSequence = 0;
    this.meshRepairRequestsByPeer = new Map();
    this.meshRepairSettledRequests = new Map();
    this.meshRepairRecentProactiveRanges = [];
    this.meshRepairPeerPerformance = new Map();
    this.meshDeliverySample = null;
    this.meshDeliveryState = null;
    this.meshRepairDrainPromise = null;
    this.meshLiveAssistPlanSequence = 0;
    this.meshLiveAssistPlans = new Map();
    this.meshLiveAssistRearmPending = false;
    this.meshLiveAssistAwaitingTopologyEpoch = 0;
    this.meshLiveAssistSourcePerformance = new Map();
    this.meshLiveAssistBufferSamples = [];
    this.meshLiveAssistBufferRecoveredAt = 0;
    this.meshDisposableLiveGlobalDrainActive = false;
    this.meshDisposableLiveGlobalDrainRequested = false;
    this.signingEnabled = false;
    this.signingAlgorithm = "";
    this.signingStreamId = "";
    this.signingSegmentId = 0;
    this.signerPublicKeyRaw = new Uint8Array(0);
    this.signerKey = null;
    this.expectedSequence = null;
    this.lastAcceptedChunkHash = null;
    this.startupMediaInfo = null;
    this.pendingAuthenticatedStartPosition = false;
    this.peerId = "";
    this.meshPublisherPeerId = "";
    this.peerConnections = new Map();
    this.meshKnownViewers = new Map();
    this.meshPeerReconnectTimers = new Map();
    this.meshAssignedUpstreamPeerId = "";
    this.meshAssignedStandbyUpstreamPeerId = "";
    this.meshAssignedStandbyUpstreamPeerIds = new Set();
    this.meshAssignedDownstreamPeerIds = new Set();
    this.meshAssignedStandbyDownstreamPeerIds = new Set();
    this.meshPendingDownstreamPeerIds = new Set();
    this.meshPendingUpstreamTransition = null;
    this.meshRouteCatchUpTimer = null;
    this.meshTopologyEpoch = 0;
    this.meshRelaySeedEligible = false;
    this.meshRelayFallbackEligible = false;
    this.meshTopologyDepth = null;
    this.meshTopologyUncovered = false;
    this.meshRelayRooted = false;
    this.meshRelaySeederCount = 0;
    this.meshSourceRequestSequence = 0;
    this.lastMeshSourceRequestAt = 0;
    this.meshSourceRequestPendingUntil = 0;
    this.meshRelayFallbackActiveUntil = 0;
    this.meshRelayFallbackReason = "";
    this.meshRelayFallbackRecovered = false;
    this.meshRelayFallbackAwaitingHeader = false;
    this.meshRelayFallbackSawPeerFrame = false;
    this.meshRelayFallbackStopPending = false;
    this.meshActiveRecovery = null;
    this.meshActiveRecoveryTimer = null;
    this.lastMeshRouteHealthAt = 0;
    this.meshRouteHealthTopologyGraceUntil = 0;
    this.meshStandbyLiveness = null;
    this.meshStandbyLivenessByPeer = new Map();
    this.meshTopologyRefillPendingPeerIds = new Set();
    this.meshRouteHealthOutboundPeakBufferedAmount = 0;
    this.lastMeshStartupRequestAt = 0;
    this.lastHeaderFrame = null;
    this.lastInitFrames = [];
    this.duplicateStartupReplaySourceKeys = new Set();
    this.meshStartupSignedFrameSuppressions = new Map();
    resetMeshStartupReplayCache(this);
    resetMeshRepairCache(this);
    this.segmentGeneration = 0;
    this.pendingInitSourceKey = "";
    this.lastAcceptedSourceKey = "";
    this.lastAcceptedSource = null;

    this.stats = {
      connectedAt: 0,
      chunksReceived: 0,
      bytesReceived: 0,
      droppedBytes: 0,
      signedChunksVerified: 0,
      signedDuplicateChunks: 0,
      signatureErrors: 0,
      signatureLastError: null,
      missingChunks: 0,
      outOfOrderChunks: 0,
      sourceTotalChunks: 0,
      sourceTotalBytes: 0,
      sourceServerChunks: 0,
      sourceServerBytes: 0,
      sourcePeerChunks: 0,
      sourcePeerBytes: 0,
      sourceRelayPeerChunks: 0,
      sourceRelayPeerBytes: 0,
      sourceUnknownChunks: 0,
      sourceUnknownBytes: 0,
      sourcePeerRatio: 0,
      sourceServerRatio: 0,
      sourceRelayPeerRatio: 0,
      sourcePathCounts: {},
      sourcePathBytes: {},
      lastSourcePathType: "",
      lastSourcePeerId: null,
      sourceSwitches: 0,
      sourceSwitchesByPath: {},
      sourceSwitchesByReason: {},
      sourceSwitchTimeline: [],
      meshPeers: 0,
      meshOpenPeers: 0,
      meshPeerReconnects: 0,
      meshTopologyAssignmentsReceived: 0,
      meshTopologyCapacityAdvertisements: 0,
      meshRouteHealthReportsSent: 0,
      meshRouteHealthReportSendFailures: 0,
      meshRouteHealthTopologyGraceSkips: 0,
      meshRouteTransitionsPrepared: 0,
      meshRouteTransitionPrepareDuplicates: 0,
      meshRouteTransitionStandbyRestores: 0,
      meshRouteTransitionStartupReplaySkips: 0,
      meshTopologyPromotionStartupReplaySkips: 0,
      meshRouteTransitionAcksSent: 0,
      meshRouteTransitionAckRetries: 0,
      meshRouteTransitionAckSendFailures: 0,
      meshStandbyAssignmentsReceived: 0,
      meshStandbyConnectionsOpened: 0,
      meshStandbyActivations: 0,
      meshStandbyMediaSuppressed: 0,
      meshUnassignedMediaSuppressed: 0,
      meshStandbyBeaconsSent: 0,
      meshStandbyBeaconBytesSent: 0,
      meshStandbyBeaconsReceived: 0,
      meshStandbyBeaconAdvances: 0,
      meshStandbyBeaconRejected: 0,
      meshStandbyFastFailoverReports: 0,
      meshStandbyFastFailoverLastAt: 0,
      meshStandbyRefillRequestsSent: 0,
      meshStandbyBondedRefillRequests: 0,
      meshTopologyRefillRequestsSent: 0,
      meshStandbyRefillChunksRecovered: 0,
      meshStandbyRefillRecoveriesCompleted: 0,
      meshStandbyRefillFailures: 0,
      meshStandbyRefillLastAt: 0,
      meshStandbyRefillLastRecoveryMs: null,
      meshStandbyRefillLastRange: null,
      meshFramesReceived: 0,
      meshBytesReceived: 0,
      meshUpstreamUnreachableReports: 0,
      meshEstablishedUpstreamFailureReports: 0,
      meshConnectionReplacements: 0,
      meshActiveRecoveriesStarted: 0,
      meshActiveRecoveriesCompleted: 0,
      meshActiveRecoveryPeerWins: 0,
      meshActiveRecoveryRelayWins: 0,
      meshActiveRecoveryRelayHedges: 0,
      meshActiveRecoveryLastStartedAt: 0,
      meshActiveRecoveryLastCompletedAt: 0,
      meshActiveRecoveryLastRecoveryMs: null,
      meshActiveRecoveryLastBufferAtFailureMs: null,
      meshActiveRecoveryLastOutcome: "",
      meshActiveRecoveryLastReason: "",
      meshStandbyUnreachableReports: 0,
      meshStandbyReconnectRequestsSent: 0,
      meshStandbyReconnectRequestSendFailures: 0,
      meshPeerReconnectRequestsReceived: 0,
      meshPeerReconnectRequestsAccepted: 0,
      meshPeerReconnectRequestsRejected: 0,
      meshFramesForwarded: 0,
      meshBytesForwarded: 0,
      meshFramesDropped: 0,
      meshBytesDropped: 0,
      meshFanoutLimit: this.meshForwardFanoutLimit,
      meshFanoutPlannerMode: this.meshFanoutPlanner,
      meshFanoutDecisions: 0,
      meshFanoutSkipped: 0,
      meshFanoutLastAvailable: 0,
      meshFanoutLastSelected: 0,
      meshFanoutPlannerDecisions: 0,
      meshFanoutPlannerApplied: 0,
      meshFanoutPlannerMismatches: 0,
      meshFanoutPlannerLastSelected: 0,
      meshFanoutPlannerLastHeuristicSelected: 0,
      meshBackpressureEvents: 0,
      meshDisposableLiveLaneEnabled: this.meshDisposableLiveLaneEnabled,
      meshDisposableLiveMaxRetransmits: this.meshDisposableLiveMaxRetransmits,
      meshDisposableLiveMaxPacketLifeTimeMs: this.meshDisposableLiveMaxPacketLifeTimeMs,
      meshDisposableLiveBufferedAmountLimit: this.meshDisposableLiveMaxBufferedAmount,
      meshDisposableLiveReorderWaitMs: this.meshDisposableLiveReorderWaitMs,
      meshDisposableLiveReorderMaxPairs: this.meshDisposableLiveReorderMaxPairs,
      meshDisposableLiveMaxBufferedAmount: 0,
      meshDisposableLiveChannelsOpened: 0,
      meshDisposableLiveChannelsClosed: 0,
      meshDisposableLiveChannelErrors: 0,
      meshDisposableLiveChannelsRejected: 0,
      meshBoundedRepairChannelsOpened: 0,
      meshBoundedRepairChannelsClosed: 0,
      meshBoundedRepairChannelErrors: 0,
      meshBoundedRepairChannelsRejected: 0,
      meshBoundedRepairPairsSent: 0,
      meshBoundedRepairFramesSent: 0,
      meshBoundedRepairBytesSent: 0,
      meshBoundedRepairFramesReceived: 0,
      meshBoundedRepairBytesReceived: 0,
      meshBoundedRepairBackpressureRejects: 0,
      meshExactRepairChannelsOpened: 0,
      meshExactRepairChannelsClosed: 0,
      meshExactRepairChannelErrors: 0,
      meshExactRepairPairsSent: 0,
      meshExactRepairFramesSent: 0,
      meshExactRepairBytesSent: 0,
      meshExactRepairFramesReceived: 0,
      meshExactRepairBytesReceived: 0,
      meshExactRepairBackpressureRejects: 0,
      meshDisposableLivePairsSent: 0,
      meshDisposableLivePairsReceived: 0,
      meshDisposableLivePairsDropped: 0,
      meshDisposableLiveFramesSent: 0,
      meshDisposableLiveFramesReceived: 0,
      meshDisposableLiveBytesSent: 0,
      meshDisposableLiveBytesReceived: 0,
      meshDisposableLiveBytesDropped: 0,
      meshDisposableLiveBackpressureDrops: 0,
      meshDisposableLiveEncodeFailures: 0,
      meshDisposableLiveDecodeFailures: 0,
      meshDisposableLiveSendFailures: 0,
      meshDisposableLivePairsBuffered: 0,
      meshDisposableLivePairsReordered: 0,
      meshDisposableLiveGapReleases: 0,
      meshDisposableLiveEarlyRepairRequests: 0,
      meshDisposableLiveLatePairsDropped: 0,
      meshDisposableLiveDuplicatePairsDropped: 0,
      meshDisposableLivePendingOverflows: 0,
      meshDisposableLivePendingPairs: 0,
      meshDisposableLivePendingBytes: 0,
      meshDisposableLiveMaxPendingPairs: 0,
      meshDisposableLiveMaxPendingBytes: 0,
      meshLiveAssistEnabled: this.meshLiveAssistEnabled,
      meshLiveAssistLeaseChunks: this.meshLiveAssistLeaseChunks,
      meshLiveAssistStartLeadChunks: this.meshLiveAssistStartLeadChunks,
      meshLiveAssistStartBufferMs: this.meshLiveAssistStartBufferMs,
      meshLiveAssistStopBufferMs: this.meshLiveAssistStopBufferMs,
      meshLiveAssistCriticalStopBufferMs: this.meshLiveAssistCriticalStopBufferMs,
      meshRepairWindowSize: this.meshRepairWindowSize,
      meshLiveAssistLeaseRequestsSent: 0,
      meshLiveAssistLeaseRequestSendFailures: 0,
      meshLiveAssistLeaseRequestsReceived: 0,
      meshLiveAssistLeaseRequestsRejected: 0,
      meshLiveAssistStaleLeaseRequestsRejected: 0,
      meshLiveAssistLastLeaseRejectReason: "",
      meshLiveAssistLastLeaseRejectAt: 0,
      meshLiveAssistLeasesAccepted: 0,
      meshLiveAssistLeaseCommitsAccepted: 0,
      meshLiveAssistLeaseCancellationsReceived: 0,
      meshLiveAssistControlSignalsSent: 0,
      meshLiveAssistControlSignalsReceived: 0,
      meshLiveAssistControlSignalSendFailures: 0,
      meshLiveAssistControlSignalsRejected: 0,
      meshLiveAssistDataChannelControlFallbacks: 0,
      meshLiveAssistAcksSent: 0,
      meshLiveAssistAckSendFailures: 0,
      meshLiveAssistAcksReceived: 0,
      meshLiveAssistCommitAcksReceived: 0,
      meshLiveAssistAcksRejected: 0,
      meshLiveAssistStaleAcksReceived: 0,
      meshLiveAssistLastAckRejectReason: "",
      meshLiveAssistLastAckRejectAt: 0,
      meshLiveAssistAcksIgnored: 0,
      meshLiveAssistPlansStarted: 0,
      meshLiveAssistRedundantPlansStarted: 0,
      meshLiveAssistStripedPlansStarted: 0,
      meshLiveAssistCatchUpPlansStarted: 0,
      meshLiveAssistPlansActivated: 0,
      meshLiveAssistPlansCompleted: 0,
      meshLiveAssistPlansCancelled: 0,
      meshLiveAssistPlansFailed: 0,
      meshLiveAssistLeaseExpirations: 0,
      meshLiveAssistCriticalCatchUpPlansStarted: 0,
      meshLiveAssistBoundedStripedPlansStarted: 0,
      meshLiveAssistCriticalRedundantPlansStarted: 0,
      meshLiveAssistCriticalUpgrades: 0,
      meshLiveAssistCriticalRecoveryStops: 0,
      meshLiveAssistPlanRenewals: 0,
      meshLiveAssistRearmsRequested: 0,
      meshLiveAssistRearmsCompleted: 0,
      meshLiveAssistTopologyWaitDeferrals: 0,
      meshLiveAssistUsefulChunks: 0,
      meshLiveAssistUsefulBytes: 0,
      meshLiveAssistPrimaryUsefulChunks: 0,
      meshLiveAssistAssistUsefulChunks: 0,
      meshLiveAssistRepairRequestsSent: 0,
      meshLiveAssistFarFuturePairsDeferred: 0,
      meshLiveAssistSourceSwitchesSuppressed: 0,
      meshRepairEnvelopesReceived: 0,
      meshLiveAssistProviderLeasesCompleted: 0,
      meshLiveAssistProviderLeasesCleared: 0,
      meshLiveAssistProviderMaxLeasesActive: 0,
      meshLiveAssistPairsSent: 0,
      meshLiveAssistPairsSkipped: 0,
      meshLiveAssistSendFailures: 0,
      meshLiveAssistCachedPairsSent: 0,
      meshLiveAssistCachedPairSendFailures: 0,
      meshLiveAssistBoundedRepairPairsSent: 0,
      meshLiveAssistOrderedFallbackPairs: 0,
      meshLiveAssistLastPlanId: 0,
      meshLiveAssistLastSequenceSent: null,
      meshLiveAssistLastStartedAt: 0,
      meshLiveAssistLastActivatedAt: 0,
      meshLiveAssistLastCompletedAt: 0,
      meshLiveAssistLastCancelledAt: 0,
      meshLiveAssistLastCancelReason: "",
      meshLiveAssistLastUsefulAt: 0,
      meshDeliveryAcksSent: 0,
      meshDeliveryAckSendFailures: 0,
      meshDeliveryAckLastSentAt: 0,
      meshDeliveryAcksReceived: 0,
      meshDeliveryAckLastReceivedAt: 0,
      meshSourceRequestsSent: 0,
      meshSourceRequestSignalsSent: 0,
      meshSourceRequestSendFailures: 0,
      meshSourceRequestLastAttemptAt: 0,
      meshSourceRequestLastSentAt: 0,
      meshSourceRequestLastFailedAt: 0,
      meshSourceRequestLastRecoveredAt: 0,
      meshSourceRequestLastTimeoutAt: 0,
      meshSourceRequestLastRecoveryMs: null,
      meshSourceRequestLastTimeoutMs: null,
      meshSourceRequestLastId: "",
      meshSourceRequestResponsesReceived: 0,
      meshSourceRequestResponsesAccepted: 0,
      meshSourceRequestResponsesRejected: 0,
      meshSourceRequestResponsesIgnored: 0,
      meshSourceRequestAcceptedRecoveryExtensions: 0,
      meshSourceRequestLastResponseAt: 0,
      meshSourceRequestLastResponseId: "",
      meshSourceRequestLastResponseFromPeerId: "",
      meshSourceRequestLastResponseAccepted: false,
      meshSourceRequestLastResponseReason: "",
      meshSourceRequestLastAcceptedRecoveryMs: null,
      meshSourceRequestRecoveries: 0,
      meshSourceRequestTimeouts: 0,
      meshStallAssignedRecoveryAttempts: 0,
      meshStallControllerRecoveryRequests: 0,
      meshStallReconnectsSuppressed: 0,
      firstMediaTimeouts: 0,
      firstMediaTimeoutLastAt: 0,
      firstMediaTimeoutFallbackRequests: 0,
      firstMediaTimeoutReconnects: 0,
      firstMediaTimeoutRecoveries: 0,
      firstMediaTimeoutLastRecoveryAt: 0,
      firstMediaTimeoutLastRecoveryMs: null,
      meshSourceDecisionFallbackRequests: 0,
      meshSourceDecisionFallbackSkips: 0,
      meshSourceDecisionFallbackLastAt: 0,
      meshSourceDecisionFallbackLastPeerId: "",
      meshSourceDecisionFallbackLastScoreDelta: null,
      meshSourceDecisionFallbackLastReason: "",
      meshSourceRouteHoldMs: this.meshSourceRouteHoldMs,
      meshSourceRouteSuppressedChunks: 0,
      meshSourceRouteSuppressedBytes: 0,
      meshSourceRouteSuppressionsByReason: {},
      meshSourceRouteLastSuppression: null,
      meshRelayFallbackRequestsSent: 0,
      meshRelayFallbackStartsAcked: 0,
      meshRelayFallbackLastRequestAt: 0,
      meshRelayFallbackLastStartedAt: 0,
      meshRelayFallbackLastStartAckDelayMs: null,
      meshRelayFallbackEligibilitySkips: 0,
      meshRelayRootedAssignments: 0,
      signatureQueueResyncs: 0,
      signatureQueueSkippedSignatures: 0,
      signatureQueueReinjections: 0,
      meshRelayFallbackDenied: 0,
      meshRelayFallbackRecoveries: 0,
      meshRelayFallbackChunks: 0,
      meshRelayFallbackStopsSent: 0,
      meshRelayFallbackStopSendFailures: 0,
      meshRelayFallbackStopsAcked: 0,
      meshRelayFallbackSuppressedStartupFrames: 0,
      meshRelayFallbackSuppressedStartupChunks: 0,
      meshRelayFallbackSuppressedStartupBytes: 0,
      meshRelayFallbackSuppressedPeerFrames: 0,
      meshRelayFallbackSuppressedPeerChunks: 0,
      meshRelayFallbackSuppressedPeerBytes: 0,
      meshStartupRequestsSent: 0,
      meshStartupHistoricalChunksSkipped: 0,
      meshStartupRequestsReceived: 0,
      meshStartupRequestsRejected: 0,
      meshStartupReplaysSent: 0,
      meshStartupReplayFramesSent: 0,
      meshStartupReplayBufferedAmountLimit: this.meshRepairMaxBufferedAmount,
      meshStartupReplayBackpressureRejects: 0,
      meshStartupReplayBackpressureBytesRejected: 0,
      meshStartupReplayTrims: 0,
      meshStartupReplayFramesTrimmed: 0,
      meshStartupReplayBytesTrimmed: 0,
      meshStartupDuplicateFramesSuppressed: 0,
      meshStartupDuplicateChunksSuppressed: 0,
      meshStartupDuplicateBytesSuppressed: 0,
      meshRepairRequestsSent: 0,
      meshRepairRequestSendFailures: 0,
      meshRepairRequestsReceived: 0,
      meshRepairRequestsRejected: 0,
      meshRepairResponsesSent: 0,
      meshRepairChunksSent: 0,
      meshRepairBufferedAmountLimit: this.meshRepairMaxBufferedAmount,
      meshRepairBackpressureRejects: 0,
      meshRepairBackpressureBytesRejected: 0,
      meshRepairPartialResponses: 0,
      meshRepairResultsSent: 0,
      meshRepairResultSendFailures: 0,
      meshRepairUnavailableResultsSent: 0,
      meshRepairResultsReceived: 0,
      meshRepairResultsRejected: 0,
      meshRepairUnavailableResultsReceived: 0,
      meshRepairAlternateRequestsSent: 0,
      meshRepairHedgesSent: 0,
      meshRepairImmediateDeadlineHedges: 0,
      meshRepairCriticalHeadPreemptions: 0,
      meshRepairCriticalHeadRequestsSent: 0,
      meshRepairHedgesCancelled: 0,
      meshRepairLastHedgeAt: 0,
      meshRepairLastHedgeDelayMs: null,
      meshRepairLateResultsIgnored: 0,
      meshRepairLateChunksAdmitted: 0,
      meshRepairUnpairedDuplicatesSuppressed: 0,
      meshUnsignedStandbyChunksSuppressed: 0,
      meshMismatchedStandbyChunksSuppressed: 0,
      meshRepairCandidatesExhausted: 0,
      meshRepairRetryRounds: 0,
      meshRepairProactiveGapPromotions: 0,
      meshRepairPromotedTimeoutsTightened: 0,
      meshRepairChunksCached: 0,
      meshRepairCacheEvictions: 0,
      meshRepairGapsDetected: 0,
      meshRepairChunksHeld: 0,
      meshRepairChunksRecovered: 0,
      meshRepairRecoveriesCompleted: 0,
      meshRepairPendingOverflows: 0,
      meshRepairFutureChunksDeferred: 0,
      meshRepairPendingChunksPreservedOnExhaustion: 0,
      meshRepairTimeouts: 0,
      meshRepairPeerSuccesses: 0,
      meshRepairPeerFailures: 0,
      meshRepairRequestsAbortedOnPeerRemoval: 0,
      meshRepairStaleRequestsCleared: 0,
      meshRepairLastSelectedPeerId: "",
      meshRepairResponseGraceExtensions: 0,
      meshRepairFallbackStartupRequests: 0,
      meshRepairLastTimeoutBudgetMs: null,
      meshRepairLastRequestAt: 0,
      meshRepairLastRecoveredAt: 0,
      meshRepairLastRecoveryMs: null,
      meshFragmentationEnabled: this.meshFragmentationEnabled,
      meshFragmentationMode: this.meshFragmentationMode,
      meshFragmentationRequiresCapability: this.meshFragmentationRequiresCapability,
      meshFragmentMaxBytes: this.meshFragmentMaxBytes,
      meshFramesFragmented: 0,
      meshFragmentsSent: 0,
      meshFragmentBytesSent: 0,
      meshFragmentsReceived: 0,
      meshFragmentBytesReceived: 0,
      meshFragmentReassemblies: 0,
      meshFragmentReassemblyFailures: 0,
      meshFragmentationCapabilitySkips: 0,
      meshFragmentationFailures: 0,
      meshPeerFailureEvents: [],
      meshMaxBufferedAmount: 0,
      meshPeerFailures: 0,
      meshRtcFallbacks: 0,
      meshRtcFallbackSuccesses: 0,
      meshRtcFallbackFailures: 0,
      meshSignalsSent: 0,
      meshSignalsReceived: 0,
      meshSignalSendFailures: 0,
      meshStaleSignalsIgnored: 0,
      playbackRecoverableErrors: 0,
      playbackRecoveries: 0,
      playbackHistoryPrunes: 0,
      playbackHistorySecondsRemoved: 0,
      playbackHistoryPruneFailures: 0,
      playbackRecoveryChunksSuppressed: 0,
      playbackRecoveryBytesSuppressed: 0,
      playbackStartupBufferReleases: 0,
      playbackAuthenticatedStartPositionSets: 0,
      playbackStartupBufferTargetMs: this.playbackStartupBufferTargetMs,
      playbackRecoveryResumeSeeks: 0,
      playbackLastRecoveryResume: null,
      playbackRefillResumes: 0,
      playbackRefillGapJumps: 0,
      playbackRefillFrameAlignments: 0,
      playbackLastRefillResume: null,
      playbackHealthChecks: 0,
      playbackHealthCheckResumes: 0,
      playbackRecoverableErrorReasons: {},
      playbackRecoveryReasons: {},
      playbackRecoveryEvents: [],
      playbackLastRecoverableError: null,
      playbackLastRecovery: null,
      errors: 0,
      errorReasons: {},
      lastError: null
    };
  }

  on(eventName, handler) {
    return this.emitter.on(eventName, handler);
  }

  setRoom(room) {
    this.room = String(room || "").trim();
  }

  setRelayUrl(relayUrl) {
    this.relayUrl = normalizeRelayUrl(relayUrl);
  }

  setMeshPeerTargetTrust(peerId, trustTier, options = {}) {
    return setMeshPeerTargetTrust(this.peerConnections, peerId, trustTier, options);
  }

  async setMeshForwarding(options = {}) {
    options = options && typeof options === "object" ? options : {};
    const hasEnabled = Object.prototype.hasOwnProperty.call(options, "enabled");
    const hasMaxPeers =
      Object.prototype.hasOwnProperty.call(options, "maxPeers") ||
      Object.prototype.hasOwnProperty.call(options, "meshForwardMaxPeers");
    const hasFanoutLimit =
      Object.prototype.hasOwnProperty.call(options, "fanoutLimit") ||
      Object.prototype.hasOwnProperty.call(options, "meshForwardFanoutLimit") ||
      Object.prototype.hasOwnProperty.call(options, "meshForwardFanout");

    if (hasEnabled) {
      this.meshForwardingEnabled = options.enabled === true;
    }
    if (hasMaxPeers) {
      this.meshForwardMaxPeers = parseNumber(
        options.maxPeers ?? options.meshForwardMaxPeers,
        this.meshForwardMaxPeers,
        0,
        16
      );
    }
    if (hasFanoutLimit) {
      this.meshForwardFanoutLimit = parseNumber(
        options.fanoutLimit ?? options.meshForwardFanoutLimit ?? options.meshForwardFanout,
        this.meshForwardFanoutLimit,
        0,
        16
      );
    }
    this.stats.meshFanoutLimit = this.meshForwardFanoutLimit;
    this._advertiseMeshCapacity();
    if (this.meshForwardingEnabled && this.meshForwardMaxPeers > 0) {
      await this._fillMeshPeerSlots();
    }
    return this.getStats();
  }

  getViewUrl() {
    return appendRoleUrlQuery(buildRoleUrl(this.relayUrl, this.room, "viewer", this.authQuery), {
      meshBootstrap: this.meshEnabled && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
        ? "assigned" : null
    });
  }

  async connect(videoElement = null) {
    if (this.playbackEnabled && videoElement) {
      this.videoElement = videoElement;
    }
    if (this.playbackEnabled && !this.videoElement) {
      throw new Error("ChunkcastViewer.connect requires a video element");
    }
    if (!this.room) {
      throw new Error("ChunkcastViewer requires a room");
    }

    this._bindPlaybackIntent();
    this.userClosed = false;
    this.reconnectAttempts = 0;
    this._clearReconnectTimer();
    this._resetPlaybackState();

    const viewUrl = this.getViewUrl();
    this.initialConnectController?.abort();
    const controller = new AbortController();
    this.initialConnectController = controller;
    const cancelled = () => new Error("Viewer connection cancelled");
    try {
      for (let attempt = 0; ; attempt += 1) {
        let ws;
        try {
          ws = await this._connectWebSocket(viewUrl, controller.signal);
        } catch (error) {
          if (controller.signal.aborted) throw cancelled();
          if (!this.autoReconnect || error.code !== "CHUNKCAST_SOCKET_OPEN_FAILED"
            || (this.reconnectMaxAttempts && attempt >= this.reconnectMaxAttempts)) throw error;
          this.reconnectAttempts = attempt + 1;
          const delay = reconnectBackoffDelay(this.reconnectBaseDelayMs, this.reconnectMaxDelayMs, attempt + 1);
          await new Promise((resolve, reject) => {
            const cancel = () => { clearTimeout(timer); reject(cancelled()); };
            const timer = setTimeout(() => {
              controller.signal.removeEventListener("abort", cancel);
              resolve();
            }, delay);
            controller.signal.addEventListener("abort", cancel, { once: true });
            this.emitter.emit("reconnecting", { attempt: attempt + 1, delayMs: Math.round(delay),
              initial: true, reason: error.message });
          });
          continue;
        }
        if (controller.signal.aborted) { ws.close(1000, "viewer-stopped-during-connect"); throw cancelled(); }
        this.ws = ws;
        break;
      }
    } finally {
      if (this.initialConnectController === controller) this.initialConnectController = null;
    }
    this.stats.connectedAt = Date.now();
    this.lastChunkAt = 0;
    this.lastChunkMonotonicAt = null;
    this._startStallWatchdog();

    this.emitter.emit("connected", {
      room: this.room,
      viewUrl
    });
  }

  async disconnect() {
    this._unbindPlaybackIntent();
    this.userClosed = true;
    if (this.channel) {
      clearTimeout(this.channel.timer);
      this.channel.timer = null;
      this.channel.generation += 1;
    }
    this.initialConnectController?.abort();
    this._clearReconnectTimer();
    this._stopStallWatchdog();
    this._closeMeshPeers();

    if (this.ws) {
      try {
        this.ws.close(1000, "viewer-stop");
      } catch {
        // ignore
      }
    }
    this.ws = null;

    this._teardownMediaSource();
    this._resetPlaybackState();

    this.emitter.emit("disconnected", {
      room: this.room
    });
  }

  getStats() {
    const statsAt = Date.now();
    const sourceHealth = this._sourceHealthSnapshot(statsAt);
    this._pruneMeshRepairPeerPerformance(statsAt);
    const meshPeerStats = snapshotMeshPeerStats(this.peerConnections, statsAt, {
      publisherPeerId: this.meshPublisherPeerId,
      sourceTrustTier: PEER_TRUST_TIERS.CANDIDATE_PEER
    });
    return {
      ...this.stats,
      statsAt,
      ...(this.meshParallelConnections ? { meshParallel: meshParallelStats(this) } : {}),
      sourcePathCounts: { ...this.stats.sourcePathCounts },
      frameIngressQueuedBytes: this.frameIngress.bytes,
      frameIngressQueuedFrames: this.frameIngress.frames,
      meshIngressQueuedBytes: this.meshIngress.bytes,
      meshIngressQueuedFrames: this.meshIngress.frames,
      ingressQueueOverflows: this.ingressQueueOverflows || 0,
      sourcePathBytes: { ...this.stats.sourcePathBytes },
      sourceSwitchesByPath: { ...this.stats.sourceSwitchesByPath },
      sourceSwitchesByReason: { ...this.stats.sourceSwitchesByReason },
      sourceSwitchTimeline: this.stats.sourceSwitchTimeline.map((entry) => ({ ...entry })),
      meshSourceRouteSuppressionsByReason: { ...this.stats.meshSourceRouteSuppressionsByReason },
      meshSourceRouteLastSuppression: this.stats.meshSourceRouteLastSuppression
        ? { ...this.stats.meshSourceRouteLastSuppression }
        : null,
      meshPeerFailureEvents: cloneMeshPeerFailureEvents(this.stats.meshPeerFailureEvents),
      playbackRecoverableErrorReasons: cloneNumericCounters(this.stats.playbackRecoverableErrorReasons),
      playbackRecoveryReasons: cloneNumericCounters(this.stats.playbackRecoveryReasons),
      playbackRecoveryEvents: Array.isArray(this.stats.playbackRecoveryEvents)
        ? this.stats.playbackRecoveryEvents.map(clonePlaybackDiagnosticEvent).filter(Boolean)
        : [],
      playbackLastRecoverableError: clonePlaybackDiagnosticEvent(this.stats.playbackLastRecoverableError),
      playbackLastRecovery: clonePlaybackDiagnosticEvent(this.stats.playbackLastRecovery),
      errorReasons: cloneNumericCounters(this.stats.errorReasons),
      lastError: cloneErrorDiagnosticEvent(this.stats.lastError),
      room: this.room,
      relayUrl: this.relayUrl,
      mimeType: this.mimeType,
      playbackUnsupported: this.playbackUnsupported,
      playbackUnsupportedReason: this.playbackUnsupportedReason,
      queuedBytes: this.queuedBytes,
      lastChunkAt: toSafeInteger(this.lastChunkAt),
      lastChunkAgeMs: ageMs(this.lastChunkAt, statsAt),
      firstMediaTimeoutMs: this.firstMediaTimeoutMs,
      firstMediaTimeoutLastAgeMs: ageMs(this.stats.firstMediaTimeoutLastAt, statsAt),
      firstMediaTimeoutPendingRecovery: this.firstMediaTimeoutPendingRecovery,
      connected: isWebSocketOpen(this.ws),
      meshTopologyMode: this.meshTopologyMode,
      meshSeedRole: this.meshSeedRole,
      meshTopologyEpoch: this.meshTopologyEpoch,
      meshAssignedUpstreamPeerId: this.meshAssignedUpstreamPeerId,
      meshAssignedStandbyUpstreamPeerId: this.meshAssignedStandbyUpstreamPeerId,
      meshAssignedStandbyUpstreamPeerIds: Array.from(this.meshAssignedStandbyUpstreamPeerIds),
      meshAssignedDownstreamPeerIds: Array.from(this.meshAssignedDownstreamPeerIds),
      meshAssignedStandbyDownstreamPeerIds: Array.from(this.meshAssignedStandbyDownstreamPeerIds),
      meshPendingDownstreamPeerIds: Array.from(this.meshPendingDownstreamPeerIds),
      meshPendingUpstreamTransition: this.meshPendingUpstreamTransition
        ? { ...this.meshPendingUpstreamTransition }
        : null,
      meshRelaySeedEligible: this.meshRelaySeedEligible,
      meshRelaySeederCount: this.meshRelaySeederCount,
      meshRouteHealthLastSentAgeMs: ageMs(this.lastMeshRouteHealthAt, statsAt),
      meshStandbyBeaconIntervalMs: this.meshStandbyBeaconIntervalMs,
      meshStandbyBeaconFreshMs: this.meshStandbyBeaconFreshMs,
      meshStandbyFastFailoverMs: this.meshStandbyFastFailoverMs,
      meshStandbyRefillEnabled: this.meshStandbyRefillEnabled,
      meshStandbyRefillMinStaleMs: this.meshStandbyRefillMinStaleMs,
      meshStandbyRefillLastRange: this.stats.meshStandbyRefillLastRange
        ? { ...this.stats.meshStandbyRefillLastRange }
        : null,
      meshStandbyLiveness: this.meshStandbyLiveness
        ? {
            peerId: this.meshStandbyLiveness.peerId,
            segmentId: this.meshStandbyLiveness.segmentId,
            sequence: this.meshStandbyLiveness.sequence,
            consecutiveAdvances: this.meshStandbyLiveness.consecutiveAdvances,
            aheadBy: this._meshStandbyAheadBy(this.meshStandbyLiveness),
            lastReceiveAgeMs: ageMs(this.meshStandbyLiveness.receivedAt, statsAt)
          }
        : null,
      meshStandbyLivenessByPeer: Array.from(this.meshStandbyLivenessByPeer.values())
        .map((liveness) => ({
          peerId: liveness.peerId,
          segmentId: liveness.segmentId,
          sequence: liveness.sequence,
          consecutiveAdvances: liveness.consecutiveAdvances,
          aheadBy: this._meshStandbyAheadBy(liveness),
          lastReceiveAgeMs: ageMs(liveness.receivedAt, statsAt)
        })),
      meshDeliveryAckIntervalMs: this.meshDeliveryAckIntervalMs,
      meshDeliveryAckStaleMs: this.meshDeliveryAckStaleMs,
      meshSourceRequestPendingMs: this.meshSourceRequestPendingUntil > statsAt
        ? this.meshSourceRequestPendingUntil - statsAt
        : 0,
      meshSourceRequestLastAttemptAgeMs: ageMs(this.stats.meshSourceRequestLastAttemptAt, statsAt),
      meshSourceRequestLastSentAgeMs: ageMs(this.stats.meshSourceRequestLastSentAt, statsAt),
      meshSourceRequestLastFailedAgeMs: ageMs(this.stats.meshSourceRequestLastFailedAt, statsAt),
      meshSourceRequestLastRecoveredAgeMs: ageMs(this.stats.meshSourceRequestLastRecoveredAt, statsAt),
      meshSourceRequestLastTimeoutAgeMs: ageMs(this.stats.meshSourceRequestLastTimeoutAt, statsAt),
      meshSourceRequestLastResponseAgeMs: ageMs(this.stats.meshSourceRequestLastResponseAt, statsAt),
      meshSourceRequestRecoveryMs: this.meshSourceRequestRecoveryMs,
      meshSourceRequestAcceptedRecoveryMs: this.meshSourceRequestAcceptedRecoveryMs,
      meshRelayFallbackEnabled: this.meshRelayFallbackEnabled,
      meshRelayFallbackEligible: this.meshRelayFallbackEligible,
      meshRelayRooted: this.meshRelayRooted,
      meshTopologyDepth: this.meshTopologyDepth,
      meshTopologyUncovered: this.meshTopologyUncovered,
      meshRelayFallbackActive: this.meshRelayFallbackActiveUntil > statsAt,
      meshRelayFallbackActiveUntil: toSafeInteger(this.meshRelayFallbackActiveUntil),
      meshRelayFallbackActiveMs: this.meshRelayFallbackActiveUntil > statsAt
        ? this.meshRelayFallbackActiveUntil - statsAt
        : 0,
      meshRelayFallbackReason: this.meshRelayFallbackReason,
      meshRelayFallbackStopPending: this.meshRelayFallbackStopPending,
      meshActiveRecoveryHedgeMs: this.meshActiveRecoveryHedgeMs,
      meshActiveRecovery: this.meshActiveRecovery
        ? {
            upstreamPeerId: this.meshActiveRecovery.upstreamPeerId,
            topologyEpoch: this.meshActiveRecovery.topologyEpoch,
            reason: this.meshActiveRecovery.reason,
            startedAt: this.meshActiveRecovery.startedAt,
            elapsedMs: Math.max(0, statsAt - this.meshActiveRecovery.startedAt),
            bufferAtFailureMs: this.meshActiveRecovery.bufferAtFailureMs,
            peerCandidateCount: this.meshActiveRecovery.peerCandidateCount,
            peerRepairRequested: this.meshActiveRecovery.peerRepairRequested,
            relayRequested: this.meshActiveRecovery.relayRequested
          }
        : null,
      meshRelayFallbackAwaitingHeader: this.meshRelayFallbackActiveUntil > statsAt
        ? this.meshRelayFallbackAwaitingHeader
        : false,
      meshSourceDecisionFallbackMode: this.meshSourceDecisionFallbackMode,
      meshSourceDecisionFallbackLastAgeMs: ageMs(this.stats.meshSourceDecisionFallbackLastAt, statsAt),
      meshStartupReplayFramesCached: this.meshStartupReplayFrames.length,
      meshStartupReplayBytesCached: this.meshStartupReplayBytes,
      meshStartupReplayMaxBytes: this.meshStartupReplayMaxBytes,
      meshRepairCacheEntries: this.meshRepairCache.size,
      meshDelivery: this.meshDeliveryState ? { ...this.meshDeliveryState } : null,
      meshRepairCacheBytes: this.meshRepairCacheBytes,
      meshRepairCacheMaxBytes: this.meshRepairCacheMaxBytes,
      meshRepairCacheMaxAgeMs: this.meshRepairCacheMaxAgeMs,
      meshRepairPendingChunks: this.meshRepairPendingChunks.size,
      meshRepairPendingBytes: this.meshRepairPendingBytes,
      meshRepairSettledRequests: this.meshRepairSettledRequests.size,
      meshRepairRecentProactiveRanges: this.meshRepairRecentProactiveRanges.length,
      meshRepairActiveRequests: Array.from(this.meshRepairRequestsByPeer.entries())
        .map(([peerId, request]) => ({
          peerId,
          requestId: toUint32(request && request.requestId),
          segmentId: toUint32(request && request.segmentId),
          startSequence: toUint32(request && request.startSequence),
          endSequence: toUint32(request && request.endSequence),
          proactive: Boolean(request && request.proactive),
          gapWindow: Boolean(request && request.gapWindow),
          elapsedMs: request
            ? Math.max(0, statsAt - toSafeInteger(request.startedAt || request.requestedAt))
            : 0,
          timeoutRemainingMs: request
            ? Math.max(0, toSafeInteger(request.timeoutDeadlineAt) - statsAt)
            : 0
        })),
      meshRepairPeerPerformance: Array.from(this.meshRepairPeerPerformance.values())
        .map((performance) => ({
          peerId: performance.peerId,
          successes: performance.successes,
          failures: performance.failures,
          consecutiveFailures: performance.consecutiveFailures,
          ewmaLatencyMs: performance.ewmaLatencyMs,
          lastSuccessAgeMs: ageMs(performance.lastSuccessAt, statsAt),
          lastFailureAgeMs: ageMs(performance.lastFailureAt, statsAt),
          lastOutcomeAgeMs: ageMs(performance.lastOutcomeAt, statsAt),
          lastFailureReason: performance.lastFailureReason
        })),
      meshLiveAssistPlans: Array.from(this.meshLiveAssistPlans.values())
        .map((plan) => ({
          planId: plan.planId,
          status: plan.status,
          topologyEpoch: plan.topologyEpoch,
          segmentId: plan.segmentId,
          startSequence: plan.startSequence,
          endSequence: plan.endSequence,
          modulus: normalizeMeshLiveAssistModulus(plan.modulus),
          deliveryMode: plan.deliveryMode || "striped-partial-reliable",
          catchUp: plan.catchUp === true,
          criticalCatchUp: plan.criticalCatchUp === true,
          primaryPeerId: plan.primaryPeerId,
          assistPeerId: plan.assistPeerId,
          primaryPrepared: plan.primaryPrepared === true,
          assistPrepared: plan.assistPrepared === true,
          primaryCommitRequested: plan.primaryCommitRequested === true,
          assistCommitRequested: plan.assistCommitRequested === true,
          primaryCommitted: plan.primaryCommitted === true,
          assistCommitted: plan.assistCommitted === true,
          usefulChunks: toSafeInteger(plan.usefulChunks),
          usefulBytes: toSafeInteger(plan.usefulBytes),
          ageMs: Math.max(0, statsAt - toSafeInteger(plan.startedAt))
        })),
      meshLiveAssistRearmPending: this.meshLiveAssistRearmPending,
      meshLiveAssistAwaitingTopologyEpoch: this.meshLiveAssistAwaitingTopologyEpoch,
      meshLiveAssistSourcePerformance: Array.from(this.meshLiveAssistSourcePerformance.values())
        .map((performance) => ({
          peerId: performance.peerId,
          usefulChunks: toSafeInteger(performance.usefulChunks),
          usefulBytes: toSafeInteger(performance.usefulBytes),
          primaryUsefulChunks: toSafeInteger(performance.primaryUsefulChunks),
          assistUsefulChunks: toSafeInteger(performance.assistUsefulChunks),
          lastUsefulAgeMs: ageMs(performance.lastUsefulAt, statsAt)
        })),
      meshLiveAssistBufferSamples: this.meshLiveAssistBufferSamples.map((sample) => ({
        bufferedAheadMs: sample.bufferedAheadMs,
        ageMs: Math.max(0, statsAt - sample.at)
      })),
      meshRepairTimeoutMs: this.meshRepairTimeoutMs,
      meshRepairHedgeMs: this.meshRepairHedgeMs,
      meshRepairResponseGraceMs: this.meshRepairResponseGraceMs,
      sourceHealth,
      sourceDecision: snapshotViewerSourceDecision(sourceHealth, {
        peerStats: meshPeerStats
      }),
      playback: this._playbackStatsSnapshot(),
      playbackHistoryRetentionMs: this.playbackHistoryRetentionMs,
      playbackCapabilities: this._playbackCapabilitiesSnapshot(),
      playbackSync: this._playbackSyncStatsSnapshot(),
      meshPeerStats
    };
  }

  _playbackStatsSnapshot() {
    const playback = {
      ...(this.playbackEnabled === false ? { enabled: false } : {}),
      ...snapshotViewerPlaybackStats({
        videoElement: this.videoElement,
        mediaSource: this.mediaSource,
        mediaSourceType: this.mediaSourceType,
        sourceBuffer: this.sourceBuffer,
        chunkQueue: this.chunkQueue,
        queuedBytes: this.queuedBytes,
        recoveringPlayback: this.recoveringPlayback,
        waitingForInitSegment: this.waitingForInitSegment,
        playbackGeneration: this.playbackGeneration
      }),
      startupBuffering: this.playbackStartupBuffering,
      startupBufferTargetMs: this.playbackStartupBufferTargetMs
    };
    const target = this.sharedPlayback && this.sharedPlaybackState?.targetTime;
    // Shared playback may be paused behind its deadline. Bytes ahead of that
    // old playhead are not reserve for the picture that is due now.
    return { ...playback, deadlineBufferedAheadMs:
      this.sharedPlayback && Number.isFinite(target) && target >= 0
        ? bufferedWindowAtTime(playback.bufferedRanges, target).bufferedAheadMs
        : null };
  }

  _playbackMimeCandidates() {
    if (this.mimeType) {
      return uniqueMimeTypes([this.mimeType]);
    }
    return uniqueMimeTypes(DEFAULT_MIME_CANDIDATES);
  }

  _playbackCapabilitiesSnapshot() {
    return getPlaybackCapabilities({
      mimeTypes: this._playbackMimeCandidates()
    });
  }

  _recordPlaybackDiagnosticEvent(type, reason, details = {}) {
    const reasonKey = String(reason || "playback-recovery");
    const playback = details.playback && typeof details.playback === "object"
      ? details.playback
      : this._playbackStatsSnapshot();
    const at = Date.now();
    const event = clonePlaybackDiagnosticEvent({
      type,
      at,
      reason: reasonKey,
      message: String(details.message || ""),
      action: String(details.action || ""),
      startupReplayRequested: Boolean(details.startupReplayRequested),
      cachedInitChunks: details.cachedInitChunks,
      cachedInitBytes: details.cachedInitBytes,
      sourcePathType: this.stats.lastSourcePathType,
      sourcePeerId: this.stats.lastSourcePeerId,
      publisherPeerId: this.meshPublisherPeerId,
      chunksReceived: this.stats.chunksReceived,
      bytesReceived: this.stats.bytesReceived,
      sourcePeerChunks: this.stats.sourcePeerChunks,
      sourceRelayPeerChunks: this.stats.sourceRelayPeerChunks,
      sourceServerChunks: this.stats.sourceServerChunks,
      segmentGeneration: this.segmentGeneration,
      playbackGeneration: playback.playbackGeneration,
      lastChunkAgeMs: ageMs(this.lastChunkAt, at),
      waitingForInitSegment: playback.waitingForInitSegment,
      queueLength: playback.queueLength,
      queuedBytes: playback.queuedBytes,
      hasMediaSource: playback.hasMediaSource,
      mediaSourceType: playback.mediaSourceType,
      mediaSourceReadyState: playback.mediaSourceReadyState,
      hasSourceBuffer: playback.hasSourceBuffer,
      sourceBufferUpdating: playback.sourceBufferUpdating,
      videoReadyState: playback.videoReadyState,
      videoNetworkState: playback.videoNetworkState,
      videoErrorCode: playback.videoErrorCode,
      videoErrorMessage: playback.videoErrorMessage,
      currentTime: playback.currentTime,
      bufferedAheadMs: playback.bufferedAheadMs,
      bufferedBehindMs: playback.bufferedBehindMs
    });
    if (!event) {
      return null;
    }
    if (!Array.isArray(this.stats.playbackRecoveryEvents)) {
      this.stats.playbackRecoveryEvents = [];
    }
    this.stats.playbackRecoveryEvents.push(event);
    while (this.stats.playbackRecoveryEvents.length > 16) {
      this.stats.playbackRecoveryEvents.shift();
    }
    if (type === "recoverable-error") {
      this.stats.playbackLastRecoverableError = event;
    } else if (type === "recovery") {
      this.stats.playbackLastRecovery = event;
    }
    return event;
  }

  _acceptSharedClock(from, reply) {
    const pending = this.sharedClockPending;
    const now = performance.now();
    if (!this.sharedPlayback || !pending || from !== this.meshPublisherPeerId
      || from !== pending.peerId || reply.nonce !== pending.nonce) return false;
    this.sharedClockPending = null;
    if (![reply.receivedMs, reply.sentMs, reply.originMs, reply.delayMs].every(Number.isFinite)
      || now - pending.sentMs > 2000 || now < pending.sentMs
      || reply.sentMs < reply.receivedMs || reply.originMs < 0 || reply.originMs > reply.receivedMs
      || reply.delayMs <= 0 || reply.delayMs > 30000
      || reply.streamId !== this.header?.streamId
      || reply.segmentId !== this.header?.signature?.segmentId) return false;
    const rttMs = now - pending.sentMs - (reply.sentMs - reply.receivedMs);
    if (rttMs < 0 || rttMs > 1000) return false;
    const sample = { peerId: from, streamId: reply.streamId, segmentId: reply.segmentId, originMs: reply.originMs,
      delayMs: reply.delayMs, rttMs, at: now,
      offsetMs: ((reply.receivedMs - pending.sentMs) + (reply.sentMs - now)) / 2 };
    // Select the least delayed recent sample; discard old estimates after 10 seconds.
    if (!this.sharedClock || now - this.sharedClock.at > 10000
      || sample.rttMs <= this.sharedClock.rttMs) this.sharedClock = sample;
    return true;
  }

  _unbindPlaybackIntent() {
    this.playbackIntentElement?.removeEventListener?.("pause", this.playbackPauseListener);
    this.playbackIntentElement?.removeEventListener?.("play", this.playbackPlayListener);
    this.playbackIntentElement = null;
    this.playbackInternalPauses = 0;
  }

  _bindPlaybackIntent() {
    if (this.playbackIntentElement === this.videoElement) return;
    this._unbindPlaybackIntent();
    const video = this.videoElement;
    this.playbackIntentElement = video;
    this.playbackUserPaused = false;
    this.playbackPauseListener = () => {
      if (this.playbackInternalPauses > 0) {
        this.playbackInternalPauses -= 1;
        return;
      }
      // load() can leave an old queued pause event that reaches listeners
      // installed by an immediate reconnect. An empty resource is not a user pause.
      if (!video.paused || video.ended || video.readyState === 0) return;
      this.playbackUserPaused = true;
      video.autoplay = false;
    };
    this.playbackPlayListener = () => { this.playbackUserPaused = false; };
    video?.addEventListener?.("pause", this.playbackPauseListener);
    video?.addEventListener?.("play", this.playbackPlayListener);
  }

  _pausePlaybackInternally() {
    const video = this.videoElement;
    // pause events are queued, so consume our event when it arrives instead of
    // using a synchronous flag that has already cleared by then.
    if (video && !video.paused && this.playbackIntentElement === video) {
      this.playbackInternalPauses += 1;
    }
    video?.pause();
  }

  _tickSharedPlayback() {
    if (!this.sharedPlayback || this.userClosed) return false;
    const now = performance.now();
    const video = this.videoElement;
    if (this.meshPublisherPeerId && isWebSocketOpen(this.ws)
      && now - this.sharedClockLastRequestMs >= 2000) {
      const nonce = createRoomId("clock");
      this.sharedClockPending = { nonce, sentMs: now, peerId: this.meshPublisherPeerId };
      this.sharedClockLastRequestMs = now;
      this._sendSignal({ type: "signal", to: this.meshPublisherPeerId,
        data: { sharedClockRequest: { nonce } } });
    }
    const clock = this.sharedClock;
    let status = "waiting-clock", target = null;
    if (clock && clock.peerId === this.meshPublisherPeerId
      && clock.streamId === this.header?.streamId
      && clock.segmentId === this.header?.signature?.segmentId && now - clock.at <= 15000) {
      target = (now + clock.offsetMs - clock.originMs - clock.delayMs) / 1000;
      status = target < 0 ? "waiting-deadline" : "waiting-media";
      if (video && this.sourceBuffer && !this.waitingForInitSegment && this.signingEnabled) {
        const ranges = video.buffered;
        for (let i = 0; i < ranges.length; i++) {
          if (target >= ranges.start(i) && target + 0.2 <= ranges.end(i)) status = "playing";
        }
      }
    }
    this.sharedPlaybackState = { ...this.sharedPlaybackState, enabled: true, status,
      targetTime: target, delayMs: clock?.delayMs ?? null, rttMs: clock?.rttMs ?? null,
      clockAgeMs: clock ? now - clock.at : null,
      driftMs: video && target !== null ? (video.currentTime - target) * 1000 : null };
    if (!video) return false;
    if (this.playbackUserPaused) {
      this.sharedPlaybackState.status = "paused";
      return false;
    }
    if (status !== "playing") {
      this.playbackStartupBuffering = true;
      this._pausePlaybackInternally();
      video.playbackRate = 1;
      return false;
    }
    const drift = video.currentTime - target;
    if (!video.seeking && (this.playbackStartupBuffering || Math.abs(drift) > 0.25)) {
      video.currentTime = target;
      this.sharedPlaybackState.seeks += 1;
    }
    this.playbackStartupBuffering = false;
    this.playbackRecoveryResumePending = null;
    video.playbackRate = Math.abs(drift) < 0.025 ? 1 : Math.max(0.97, Math.min(1.03, 1 - drift * 0.2));
    if (video.paused) video.play().catch(() => {});
    if (video.paused) this.sharedPlaybackState.status = "awaiting-play";
    return true;
  }

  _playbackSyncStatsSnapshot() {
    return {
      shared: { ...this.sharedPlaybackState },
      mode: this.playbackSyncMode,
      enabled: this.playbackSyncMode !== "off",
      controller: this.playbackSyncController.getState(),
      decisionCount: this.playbackSyncDecisionCount,
      appliedCount: this.playbackSyncAppliedCount,
      applyFailures: this.playbackSyncApplyFailures,
      seekSuppressedSpeedups: this.playbackSyncSeekSuppressedSpeedups,
      applyAllowSeek: this.playbackSyncAllowSeek,
      applyMaxSeekMs: this.playbackSyncMaxSeekMs,
      criticalSlowdownMaxRateOffset: this.playbackSyncCriticalSlowdownMaxRateOffset,
      timelineCount: this.playbackSyncDecisions.length,
      actionCounts: { ...this.playbackSyncActionCounts },
      applyActionCounts: { ...this.playbackSyncApplyActionCounts },
      blockReasonCounts: { ...this.playbackSyncBlockReasonCounts },
      lastDecision: clonePlaybackSyncDecision(this.playbackSyncLastDecision),
      timeline: this.playbackSyncDecisions.map(clonePlaybackSyncDecision)
    };
  }

  _recordPlaybackSyncDecision(reason = "sample") {
    if (this.playbackUserPaused) return null;
    if (this.sharedPlayback) return this._tickSharedPlayback();
    if (this.playbackSyncMode === "off") {
      return null;
    }
    const now = Date.now();
    const playback = this._playbackStatsSnapshot();
    const controllerState = this.playbackSyncController.getState();
    const decision = {
      mode: this.playbackSyncMode,
      reason: String(reason || "sample"),
      at: now,
      applied: false,
      action: "blocked",
      requestedAction: "blocked",
      seekSuppressed: false,
      blockReason: "",
      currentBufferMs: playback.bufferedAheadMs,
      targetDelayMs: controllerState.targetDelayMs,
      effectiveTargetDelayMs: controllerState.effectiveTargetDelayMs,
      driftMs: null,
      playbackRate: 1,
      slowdownDeficitRatio: null,
      slowdownRateOffset: null,
      applyResult: null,
      controller: controllerState,
      playback
    };

    if (!playback.hasVideoElement) {
      decision.blockReason = "missing-video-element";
    } else if (!Number.isFinite(Number(playback.bufferedAheadMs))) {
      decision.blockReason = "missing-buffered-ahead";
    } else {
      const updatedController = this.playbackSyncController.updateObservation({
        bufferLevelMs: playback.bufferedAheadMs,
        rebuffering: Boolean(playback.paused && this.stats.chunksReceived > 0),
        nowMs: now
      });
      let adjustment = this.playbackSyncController.computePlaybackAdjustment(playback.bufferedAheadMs, {
        toleranceMs: this.playbackSyncToleranceMs,
        maxRateOffset: this.playbackSyncMaxRateOffset
      });
      decision.requestedAction = adjustment.action;
      if (adjustment.action === "skip" && !this.playbackSyncAllowSeek) {
        // A viewer can first slow down to rebuild its reserve, then receive a
        // repair or live-assist burst that pushes it beyond the seek threshold.
        // Leaving the rejected skip as a no-op preserves the slow playback
        // rate and makes the oversized buffer grow. Keep seeking opt-in, but
        // always reverse the feedback with the configured bounded speed-up.
        adjustment = {
          ...adjustment,
          action: "speed-up",
          playbackRate: 1 + this.playbackSyncMaxRateOffset
        };
        decision.seekSuppressed = true;
        this.playbackSyncSeekSuppressedSpeedups += 1;
      }
      if (adjustment.action === "slow-down") {
        const targetBufferMs = Math.max(
          1,
          Number(updatedController.effectiveTargetDelayMs) || Number(updatedController.targetDelayMs) || 1
        );
        const deficitRatio = Math.max(
          0,
          Math.min(1, (targetBufferMs - playback.bufferedAheadMs) / targetBufferMs)
        );
        // A fixed 3% nudge cannot rebuild the reserve when a live encoder,
        // transport, or decoder is temporarily producing playable media more
        // slowly than wall clock. Increase the slowdown smoothly as the reserve
        // approaches empty, while preserving the subtle configured correction
        // near the target and a hard upper bound for intelligibility.
        const bufferedReliabilityProfile = (
          this.playbackBufferProfileName === "reliable-live"
          || this.playbackBufferProfileName === "delayed-live"
          || this.playbackBufferProfileName === "replay-safety"
        );
        const weightedDeficit = Math.pow(deficitRatio, bufferedReliabilityProfile ? 1 : 1.5);
        const slowdownRateOffset = this.playbackSyncMaxRateOffset
          + (
            this.playbackSyncCriticalSlowdownMaxRateOffset - this.playbackSyncMaxRateOffset
          ) * weightedDeficit;
        adjustment = {
          ...adjustment,
          playbackRate: Math.max(0.5, 1 - slowdownRateOffset)
        };
        decision.slowdownDeficitRatio = deficitRatio;
        decision.slowdownRateOffset = slowdownRateOffset;
      }
      decision.action = adjustment.action;
      decision.currentBufferMs = playback.bufferedAheadMs;
      decision.targetDelayMs = updatedController.targetDelayMs;
      decision.effectiveTargetDelayMs = updatedController.effectiveTargetDelayMs;
      decision.driftMs = adjustment.deltaMs;
      decision.playbackRate = adjustment.playbackRate;
      decision.controller = updatedController;
      if (this.playbackSyncMode === "apply") {
        const applyResult = applyPlaybackAdjustmentToMediaElement(this.videoElement, adjustment, {
          allowSeek: this.playbackSyncAllowSeek,
          maxSeekMs: this.playbackSyncMaxSeekMs,
          restoreRateOnHold: this.playbackSyncRestoreRateOnHold
        });
        decision.applyResult = applyResult;
        decision.applied = Boolean(applyResult.ok && applyResult.appliedAction !== "none");
        if (decision.applied) {
          this.playbackSyncAppliedCount += 1;
          this.playbackSyncApplyActionCounts[applyResult.appliedAction] =
            (this.playbackSyncApplyActionCounts[applyResult.appliedAction] || 0) + 1;
        } else if (!applyResult.ok) {
          decision.blockReason = applyResult.reason || "apply-failed";
          if (decision.blockReason !== "seek-disabled") {
            this.playbackSyncApplyFailures += 1;
          }
        }
      }
    }

    this.playbackSyncLastDecision = decision;
    this.playbackSyncDecisionCount += 1;
    this.playbackSyncActionCounts[decision.action] = (this.playbackSyncActionCounts[decision.action] || 0) + 1;
    if (decision.blockReason) {
      this.playbackSyncBlockReasonCounts[decision.blockReason] =
        (this.playbackSyncBlockReasonCounts[decision.blockReason] || 0) + 1;
    }
    this.playbackSyncDecisions.push(decision);
    const maxTimeline = Math.max(1, Math.floor(this.playbackSyncTimelineLimit));
    if (this.playbackSyncDecisions.length > maxTimeline) {
      this.playbackSyncDecisions.splice(0, this.playbackSyncDecisions.length - maxTimeline);
    }
    return decision;
  }

  _sourceHealthSnapshot(now = Date.now()) {
    return snapshotViewerSourceHealth({
      stats: this.stats,
      now,
      lastChunkAt: this.lastChunkAt,
      connected: isWebSocketOpen(this.ws),
      meshEnabled: this.meshEnabled,
      meshSourceRequestsEnabled: this.meshSourceRequestsEnabled,
      meshPublisherPeerId: this.meshPublisherPeerId,
      meshSourceRequestPendingUntil: this.meshSourceRequestPendingUntil,
      lastMeshSourceRequestAt: this.lastMeshSourceRequestAt,
      meshSourceRequestMinStaleMs: this.meshSourceRequestMinStaleMs,
      meshSourceRequestCooldownMs: this.meshSourceRequestCooldownMs,
      meshSourceRequestDownstreamGraceMs: this.meshSourceRequestDownstreamGraceMs,
      meshForwardingEnabled: this.meshForwardingEnabled
    });
  }

  _reserveIngress(queue, data) {
    const bytes = typeof data === "string" ? data.length * 3
      : Math.max(0, Number(data && (data.byteLength ?? data.size)) || 0);
    if (queue.bytes + bytes > this.maxQueueBytes || queue.frames >= 1024) {
      this.ingressQueueOverflows = (this.ingressQueueOverflows || 0) + 1;
      const error = new Error("Incoming frame queue exceeded its byte or frame budget");
      error.code = "CHUNKCAST_INGRESS_OVERFLOW";
      throw error;
    }
    queue.bytes += bytes;
    queue.frames += 1;
    return () => {
      queue.bytes -= bytes;
      queue.frames -= 1;
    };
  }

  async _queueFrameProcessing(data, source = {}, isCurrent = null, relaySocket = null) {
    const release = this._reserveIngress(this.frameIngress, data);
    const next = this.processingPromise.then(() => {
      if (isCurrent && !isCurrent()) return;
      const resolvedSource = typeof source === "function" ? source() : source;
      const attribution = normalizeFrameSource(resolvedSource, "peer-datachannel");
      return this._handleSocketMessage(data, attribution, relaySocket);
    }).finally(release);
    this.processingPromise = next.catch(() => {});
    return next;
  }

  async acceptFrame(data, source = {}, isCurrent = null, relaySocket = null) {
    await this._queueFrameProcessing(data, source, isCurrent, relaySocket);
  }

  _sendSignal(payload) {
    if (!this.meshEnabled || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    try {
      this.ws.send(encodeSignalFrame(payload));
    } catch {
      this.stats.meshSignalSendFailures += 1;
      return false;
    }
    this.stats.meshSignalsSent += 1;
    return true;
  }

  _advertiseMeshCapacity() {
    if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
      return false;
    }
    const maxDownstreamPeers = this.meshForwardingEnabled && this.meshSeedRole !== "leecher"
      ? this.meshForwardMaxPeers
      : 0;
    const sent = this._sendSignal({
      type: "mesh-capacity",
      topologyMode: this.meshTopologyMode,
      seedRole: this.meshSeedRole,
      maxDownstreamPeers
    });
    if (sent) {
      this.stats.meshTopologyCapacityAdvertisements += 1;
    }
    return sent;
  }

  async _handleMeshTopology(message) {
    if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
      return false;
    }
    const epoch = toSafeInteger(message && message.epoch);
    if (epoch <= this.meshTopologyEpoch || String(message && message.peerId || "") !== this.peerId) {
      return false;
    }
    const liveAssistRearmWasPending = this.meshLiveAssistRearmPending === true;
    const liveAssistNeedsRearm = Boolean(
      liveAssistRearmWasPending
      || this.meshLiveAssistPlans.size > 0
    );
    this._cancelMeshLiveAssist("topology-changed");
    clearMeshLiveAssistProviderLeases(this);
    this.meshTopologyEpoch = epoch;
    if (epoch > toUint32(this.meshLiveAssistAwaitingTopologyEpoch)) {
      this.meshLiveAssistAwaitingTopologyEpoch = 0;
    }
    this.stats.meshTopologyAssignmentsReceived += 1;
    const previousUpstreamPeerId = this.meshAssignedUpstreamPeerId;
    this.meshAssignedUpstreamPeerId = String(message.upstreamPeerId || "").trim();
    this._armMeshUpstreamReachabilityWatchdog(
      this.meshAssignedUpstreamPeerId !== previousUpstreamPeerId
    );
    const previousStandbyUpstreamPeerIds = new Set(this.meshAssignedStandbyUpstreamPeerIds);
    const legacyStandbyUpstreamPeerId = String(message.standbyUpstreamPeerId || "").trim();
    const receivedStandbyUpstreamPeerIds = Array.isArray(message.standbyUpstreamPeerIds)
      ? message.standbyUpstreamPeerIds
      : [];
    const standbyUpstreamPeerIds = Array.from(new Set(
      [legacyStandbyUpstreamPeerId, ...receivedStandbyUpstreamPeerIds]
        .map((peerId) => String(peerId || "").trim())
        .filter((peerId) => peerId && peerId !== this.meshAssignedUpstreamPeerId)
    )).slice(0, MESH_MAX_STANDBY_UPSTREAMS);
    this.meshAssignedStandbyUpstreamPeerIds = new Set(standbyUpstreamPeerIds);
    this.meshAssignedStandbyUpstreamPeerId = standbyUpstreamPeerIds[0] || "";
    this.meshLiveAssistRearmPending = Boolean(
      liveAssistNeedsRearm
      && this.meshAssignedUpstreamPeerId
      && this.meshAssignedStandbyUpstreamPeerIds.size > 0
    );
    if (this.meshLiveAssistRearmPending && !liveAssistRearmWasPending) {
      this.stats.meshLiveAssistRearmsRequested += 1;
    }
    this.meshTopologyRefillPendingPeerIds = (
      previousUpstreamPeerId
      && this.meshAssignedUpstreamPeerId
      && previousUpstreamPeerId !== this.meshAssignedUpstreamPeerId
    )
      ? new Set(standbyUpstreamPeerIds)
      : new Set(
          Array.from(this.meshTopologyRefillPendingPeerIds)
            .filter((peerId) => this.meshAssignedStandbyUpstreamPeerIds.has(peerId))
        );
    for (const peerId of Array.from(this.meshStandbyLivenessByPeer.keys())) {
      if (!this.meshAssignedStandbyUpstreamPeerIds.has(peerId)) {
        this.meshStandbyLivenessByPeer.delete(peerId);
      }
    }
    this._syncMeshStandbyReachabilityWatchdogs(previousStandbyUpstreamPeerIds);
    this.meshStandbyLiveness = this._meshBestStandbyLiveness();
    const assignedInboundPeerIds = new Set([
      this.meshAssignedUpstreamPeerId,
      ...this.meshAssignedStandbyUpstreamPeerIds
    ].filter(Boolean));
    for (const [peerId, entry] of Array.from(this.peerConnections.entries())) {
      if (
        entry
        && entry.direction === "inbound"
        && !assignedInboundPeerIds.has(peerId)
      ) {
        // Close a removed parent from the receiver side while the controller's
        // reason is still known. Waiting for the former upstream to close its
        // DataChannel races the topology signal and misclassifies an expected
        // route withdrawal as channel-error.
        this._removeMeshPeer(peerId, { reason: "topology-reassigned" });
      }
    }
    if (this.meshAssignedStandbyUpstreamPeerId) {
      this.stats.meshStandbyAssignmentsReceived += 1;
    }
    this.meshRelaySeedEligible = message.relaySeedEligible === true;
    // A relay that predates relayFallbackEligible only signals seed eligibility,
    // so fall back to it rather than blocking every stalled viewer.
    this.meshRelayFallbackEligible = message.relayFallbackEligible === undefined
      ? this.meshRelaySeedEligible
      : message.relayFallbackEligible === true;
    this.meshTopologyDepth = message.depth === null || message.depth === undefined
      ? null
      : toSafeInteger(message.depth);
    this.meshTopologyUncovered = this.meshTopologyDepth === null;
    this.meshRelayRooted = message.relayRooted === true;
    this.meshRelaySeederCount = toSafeInteger(message.relaySeederCount);
    const assigned = new Set(
      (Array.isArray(message.downstreamPeerIds) ? message.downstreamPeerIds : [])
        .map((peerId) => String(peerId || "").trim())
        .filter(Boolean)
        .slice(0, this.meshForwardMaxPeers)
    );
    this.meshAssignedDownstreamPeerIds = assigned;
    const standbyAssigned = new Set(
      (Array.isArray(message.standbyDownstreamPeerIds) ? message.standbyDownstreamPeerIds : [])
        .map((peerId) => String(peerId || "").trim())
        .filter((peerId) => peerId && !assigned.has(peerId))
        .slice(0, Math.max(0, this.meshForwardMaxPeers - assigned.size))
    );
    this.meshAssignedStandbyDownstreamPeerIds = standbyAssigned;
    this.meshPendingDownstreamPeerIds.clear();
    this.meshPendingUpstreamTransition = null;
    for (const [peerId, entry] of Array.from(this.peerConnections.entries())) {
      if (
        entry
        && entry.direction === "outbound"
        && !assigned.has(peerId)
        && !standbyAssigned.has(peerId)
      ) {
        this._removeMeshPeer(peerId, { reason: "topology-reassigned" });
      } else if (entry && entry.direction === "outbound") {
        const promotedOpenStandby = Boolean(
          entry.standbyOnly === true
          && assigned.has(peerId)
          && entry.channel
          && entry.channel.readyState === "open"
        );
        entry.standbyOnly = standbyAssigned.has(peerId) && !assigned.has(peerId);
        if (promotedOpenStandby) {
          // Capacity withdrawal performs an immediate topology replan rather
          // than the staged health-transition path. This child already has the
          // stream header/init and an open idle lane, so putting the cached
          // startup window ahead of live media on that ordered DataChannel
          // needlessly consumes its remaining playback reserve.
          entry.awaitingFreshSegment = false;
          entry.startupSent = true;
          this.stats.meshTopologyPromotionStartupReplaySkips += 1;
        }
      }
    }
    for (const peerId of new Set([...assigned, ...standbyAssigned])) {
      this._registerMeshViewer(peerId, "viewer");
    }
    await this._fillMeshPeerSlots();
    // A room-wide epoch change can invalidate a healthy assisted range even
    // when this viewer's active edge was preserved. Re-arm while its playback
    // reserve is still useful instead of waiting for that reserve to drain
    // below the ordinary low-buffer trigger.
    this._advanceMeshLiveAssist(Date.now());
    for (const peerId of Array.from(this.meshTopologyRefillPendingPeerIds)) {
      const liveness = this.meshStandbyLivenessByPeer.get(peerId);
      if (liveness) {
        this._requestMeshTopologyRefill(liveness, Date.now());
      }
    }
    this._advanceMeshActiveRecovery(Date.now(), "topology");
    // A relay-rooted viewer is the head of a peer subtree the publisher's tree
    // could not reach; it is expected to pull relay media and forward it. Ask
    // for it now instead of waiting out a first-media timeout, which would stall
    // everyone hanging off it.
    if (this.meshRelayRooted) {
      this.stats.meshRelayRootedAssignments += 1;
      this._requestRelayFallbackOnStall(Date.now(), "relay-rooted-subtree");
    } else if (this.meshTopologyUncovered && this.meshRelayFallbackEligible
      && !this.lastChunkAt && this._canResumeSignedMesh()) {
      // A resumed signed viewer already has playable media but no assigned
      // path. Use its controller-admitted fallback before that reserve drains.
      this._requestRelayFallbackOnStall(Date.now(), "uncovered-signed-resume");
    }
    const topologyHandledAt = Date.now();
    if (this.meshAssignedUpstreamPeerId !== previousUpstreamPeerId) {
      this.meshDeliverySample = null;
      this.meshDeliveryState = null;
      // Evidence collected before a changed parent has opened or delivered
      // media describes the old route. Give the new edge one ordinary health
      // interval to establish itself before the controller can move it again.
      this.lastMeshRouteHealthAt = topologyHandledAt;
      this.meshRouteHealthTopologyGraceUntil =
        topologyHandledAt + this.meshRouteHealthIntervalMs;
      this.stats.meshRouteHealthTopologyGraceSkips += 1;
    } else {
      // A room-wide replan that preserves this receiver's parent may still
      // change its forwarding pressure, so publish that fresh state now.
      this._maybeSendMeshRouteHealth(topologyHandledAt, true);
    }
    this.emitter.emit("mesh-topology", {
      epoch,
      upstreamPeerId: this.meshAssignedUpstreamPeerId,
      standbyUpstreamPeerId: this.meshAssignedStandbyUpstreamPeerId,
      standbyUpstreamPeerIds: Array.from(this.meshAssignedStandbyUpstreamPeerIds),
      downstreamPeerIds: Array.from(assigned),
      standbyDownstreamPeerIds: Array.from(standbyAssigned),
      depth: this.meshTopologyDepth,
      maxDepth: message.maxDepth === undefined ? null : toSafeInteger(message.maxDepth),
      relaySeedEligible: this.meshRelaySeedEligible,
      relayFallbackEligible: this.meshRelayFallbackEligible,
      relayRooted: this.meshRelayRooted,
      uncovered: this.meshTopologyUncovered,
      relaySeederCount: this.meshRelaySeederCount,
      assignedViewers: toSafeInteger(message.assignedViewers),
      unassignedViewers: toSafeInteger(message.unassignedViewers)
    });
    return true;
  }

  async _handleMeshRouteTransition(message) {
    if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
      return false;
    }
    const action = String(message && message.action || "").trim().toLowerCase();
    const transitionId = String(message && message.transitionId || "").trim();
    const topologyEpoch = toSafeInteger(message && message.topologyEpoch);
    const childPeerId = String(message && message.childPeerId || "").trim();
    const newUpstreamPeerId = String(message && message.newUpstreamPeerId || "").trim();
    if (!transitionId || topologyEpoch !== this.meshTopologyEpoch || !childPeerId || !newUpstreamPeerId) {
      return false;
    }
    if (action === "cancel") {
      if (childPeerId === this.peerId && this.meshPendingUpstreamTransition
        && this.meshPendingUpstreamTransition.transitionId === transitionId) {
        this.meshPendingUpstreamTransition = null;
      }
      if (newUpstreamPeerId === this.peerId) {
        this.meshPendingDownstreamPeerIds.delete(childPeerId);
        const entry = this.peerConnections.get(childPeerId);
        if (this.meshAssignedStandbyDownstreamPeerIds.has(childPeerId)) {
          // A failed promotion does not revoke the controller's original
          // standby assignment. Return an existing lane to media-idle service,
          // or refill the assigned slot if the candidate connection already
          // failed, so a later active-edge failure can still use it.
          if (entry && entry.direction === "outbound") {
            entry.standbyOnly = true;
            entry.awaitingFreshSegment = false;
            entry.startupSent = true;
          } else {
            this._registerMeshViewer(childPeerId, "viewer");
            await this._fillMeshPeerSlots();
          }
          this.stats.meshRouteTransitionStandbyRestores += 1;
        } else if (!this.meshAssignedDownstreamPeerIds.has(childPeerId)) {
          this._removeMeshPeer(childPeerId, { reason: "route-transition-cancelled" });
        }
      }
      return true;
    }
    if (action !== "prepare") {
      return false;
    }
    if (String(message.role || "") === "upstream" && newUpstreamPeerId === this.peerId) {
      if (this.meshPendingDownstreamPeerIds.has(childPeerId)) {
        // The relay retries transition control while it is pending. Do not put
        // another startup replay ahead of live media when the first prepare was
        // already accepted; just retry the idempotent connection operation.
        this.stats.meshRouteTransitionPrepareDuplicates += 1;
        await this._connectMeshViewer(childPeerId);
        return true;
      }
      this.meshPendingDownstreamPeerIds.add(childPeerId);
      this._registerMeshViewer(childPeerId, "viewer");
      this.stats.meshRouteTransitionsPrepared += 1;
      const existing = this.peerConnections.get(childPeerId);
      if (existing && existing.direction === "outbound") {
        this.stats.meshStandbyActivations += 1;
        const preconnectedStandby = Boolean(
          message.standbyPreconnected === true
          && existing.standbyOnly === true
          && existing.channel
          && existing.channel.readyState === "open"
        );
        const repairFirst = Boolean(
          message.recoveryReserve !== true
          && this.signingEnabled
          && this.expectedSequence !== null
          && existing.remoteMeshRepair
          && existing.remoteMeshStandbyBeacon
        );
        if (repairFirst) {
          // The viewer already has this signed stream from its old upstream.
          // Keep the warm standby idle and advertise the exact latest sequence
          // so it can pull only its missing tail before acknowledging the move.
          // Sending the entire startup replay here creates head-of-line delay
          // precisely when the playback buffer is already draining.
          existing.standbyOnly = true;
          existing.awaitingFreshSegment = false;
          existing.startupSent = true;
          this._sendMeshStandbyBeaconToPeer(
            childPeerId,
            existing,
            this.signingSegmentId,
            Math.max(0, toUint32(this.expectedSequence) - 1),
            Date.now(),
            { force: true }
          );
        } else if (preconnectedStandby) {
          // The child is already playing this exact live stream and this open
          // lane was deliberately kept media-idle. Replaying the entire cached
          // startup window here puts dozens of old frames ahead of the next
          // live chunk on the ordered DataChannel. Preserve the established
          // stream state and let the next live frame prove the replacement;
          // a non-preconnected candidate still receives normal startup replay.
          existing.standbyOnly = false;
          existing.awaitingFreshSegment = false;
          existing.startupSent = true;
          this.stats.meshRouteTransitionStartupReplaySkips += 1;
        } else {
          existing.standbyOnly = false;
          existing.awaitingFreshSegment = false;
          existing.startupSent = false;
          this._sendMeshStartupFrames(childPeerId, existing, { force: true });
        }
      }
      await this._connectMeshViewer(childPeerId);
      return true;
    }
    if (String(message.role || "") === "downstream" && childPeerId === this.peerId) {
      const pending = this.meshPendingUpstreamTransition;
      if (
        pending
        && pending.transitionId === transitionId
        && pending.topologyEpoch === topologyEpoch
        && pending.newUpstreamPeerId === newUpstreamPeerId
      ) {
        this.stats.meshRouteTransitionPrepareDuplicates += 1;
        if (pending.mediaAccepted || pending.ackSent) {
          this.stats.meshRouteTransitionAckRetries += 1;
          this._sendMeshRouteTransitionAck(pending);
        } else {
          const transitionLiveness = this.meshStandbyLivenessByPeer.get(
            newUpstreamPeerId
          );
          if (transitionLiveness) {
            this._maybeRequestMeshStandbyRefill(
              transitionLiveness,
              Date.now(),
              { force: true }
            );
          }
        }
        return true;
      }
      this.meshPendingUpstreamTransition = {
        transitionId,
        topologyEpoch,
        oldUpstreamPeerId: String(message.oldUpstreamPeerId || "").trim(),
        newUpstreamPeerId,
        ackSent: false,
        mediaAccepted: false
      };
      this.stats.meshRouteTransitionsPrepared += 1;
      const transitionLiveness = this.meshStandbyLivenessByPeer.get(
        newUpstreamPeerId
      );
      if (transitionLiveness) {
        this._maybeRequestMeshStandbyRefill(
          transitionLiveness,
          Date.now(),
          { force: true }
        );
      }
      return true;
    }
    return false;
  }

  _meshStandbyAheadBy(liveness = this.meshStandbyLiveness) {
    if (!liveness || this.expectedSequence === null) {
      return 0;
    }
    const beaconSegmentId = toSafeInteger(liveness.segmentId);
    const localSegmentId = toSafeInteger(this.signingSegmentId);
    if (beaconSegmentId !== localSegmentId) {
      // Segment ids are publisher wall-clock stamps minted per recorder start,
      // so a strictly newer id means the standby already followed the publisher
      // into a segment this viewer has not seen. A cut-off viewer can only learn
      // the new id through the upstream link that just died, so refusing to
      // compare across segments pinned aheadBy at 0 exactly when the standby was
      // the only live source. Sequence numbers restart per segment and are not
      // comparable across one, so report the minimum "definitely ahead" value.
      return beaconSegmentId > localSegmentId ? MESH_STANDBY_NEW_SEGMENT_AHEAD_BY : 0;
    }
    return Math.max(0, toSafeInteger(liveness.sequence) - Math.max(0, toSafeInteger(this.expectedSequence) - 1));
  }

  _meshRankedStandbyLiveness(now = Date.now()) {
    const candidates = [];
    for (const peerId of this.meshAssignedStandbyUpstreamPeerIds) {
      const liveness = this.meshStandbyLivenessByPeer.get(peerId);
      const entry = this.peerConnections.get(peerId);
      if (
        !liveness
        || !entry
        || entry.closed
        || entry.direction !== "inbound"
        || !entry.channel
        || entry.channel.readyState !== "open"
      ) {
        continue;
      }
      candidates.push(liveness);
    }
    candidates.sort((left, right) => {
      const leftFresh = now - toSafeInteger(left.receivedAt) <= this.meshStandbyBeaconFreshMs;
      const rightFresh = now - toSafeInteger(right.receivedAt) <= this.meshStandbyBeaconFreshMs;
      const leftAdvancing = left.consecutiveAdvances >= 2 && this._meshStandbyAheadBy(left) > 0;
      const rightAdvancing = right.consecutiveAdvances >= 2 && this._meshStandbyAheadBy(right) > 0;
      return Number(rightFresh) - Number(leftFresh)
        || Number(rightAdvancing) - Number(leftAdvancing)
        || this._meshStandbyAheadBy(right) - this._meshStandbyAheadBy(left)
        || toSafeInteger(right.receivedAt) - toSafeInteger(left.receivedAt)
        || Number(right.peerId === this.meshAssignedStandbyUpstreamPeerId)
          - Number(left.peerId === this.meshAssignedStandbyUpstreamPeerId)
        || String(left.peerId).localeCompare(String(right.peerId));
    });
    return candidates;
  }

  _meshBestStandbyLiveness(now = Date.now()) {
    return this._meshRankedStandbyLiveness(now)[0] || null;
  }

  _meshStandbyFastEvidence(now = Date.now(), liveness = this.meshStandbyLiveness) {
    if (
      !liveness
      || !this.lastChunkAt
      || now - this.lastChunkAt < this.meshStandbyFastFailoverMs
      || now - liveness.receivedAt > this.meshStandbyBeaconFreshMs
      || !this.meshAssignedStandbyUpstreamPeerIds.has(liveness.peerId)
      || liveness.consecutiveAdvances < 2
      || this._meshStandbyAheadBy(liveness) < 1
      || this.meshPendingUpstreamTransition
    ) {
      return false;
    }
    const entry = this.peerConnections.get(liveness.peerId);
    return Boolean(entry && entry.direction === "inbound" && entry.channel?.readyState === "open");
  }

  _pruneMeshRepairRecentProactiveRanges(now = Date.now()) {
    this.meshRepairRecentProactiveRanges = this.meshRepairRecentProactiveRanges
      .filter((range) => (
        range
        && now - toSafeInteger(range.settledAt) <= MESH_REPAIR_RECENT_PROACTIVE_RANGE_TTL_MS
      ))
      .slice(-MESH_REPAIR_RECENT_PROACTIVE_RANGE_MAX_ENTRIES);
  }

  _rememberMeshRepairRecentProactiveRange(request, now = Date.now()) {
    if (!request || !request.proactive) {
      return false;
    }
    this._pruneMeshRepairRecentProactiveRanges(now);
    this.meshRepairRecentProactiveRanges.push({
      segmentId: toUint32(request.segmentId),
      startSequence: toUint32(request.startSequence),
      endSequence: toUint32(request.endSequence),
      peerIds: Array.from(new Set([
        this.meshAssignedUpstreamPeerId,
        ...this.meshAssignedStandbyUpstreamPeerIds,
        ...(request.attemptedPeerIds || [])
      ].map((peerId) => String(peerId || "").trim()).filter(Boolean))),
      settledAt: now
    });
    this._pruneMeshRepairRecentProactiveRanges(now);
    return true;
  }

  _meshRepairDuplicateAllowed(peerId, segmentId, sequence, now = Date.now()) {
    const safePeerId = String(peerId || "").trim();
    const normalizedSegmentId = toUint32(segmentId);
    const normalizedSequence = toUint32(sequence);
    for (const request of this.meshRepairRequestsByPeer.values()) {
      if (
        request
        && request.proactive
        && request.segmentId === normalizedSegmentId
        && normalizedSequence >= request.startSequence
        && normalizedSequence <= request.endSequence
        && (
          safePeerId === this.meshAssignedUpstreamPeerId
          || (request.attemptedPeerIds || []).includes(safePeerId)
        )
      ) {
        return true;
      }
    }
    if (this._meshRepairSettledAllowsSequence(
      safePeerId,
      normalizedSegmentId,
      normalizedSequence,
      now
    )) {
      return true;
    }
    this._pruneMeshRepairRecentProactiveRanges(now);
    return this.meshRepairRecentProactiveRanges.some((range) => (
      range.segmentId === normalizedSegmentId
      && normalizedSequence >= range.startSequence
      && normalizedSequence <= range.endSequence
      && range.peerIds.includes(safePeerId)
    ));
  }

  _meshCachedSignedDuplicateByHash(wantedChunkHash) {
    const safeChunkHash = String(wantedChunkHash || "").trim();
    if (!safeChunkHash) {
      return null;
    }
    // A byte-identical payload that is still in the verified repair cache is
    // safe to discard even when it arrives from the losing relay/peer lane
    // after a hedged recovery has settled. The cache is bounded and reset with
    // the signed stream, so this does not admit unknown historical replays.
    pruneMeshRepairCache(this);
    for (const cached of this.meshRepairCache.values()) {
      const signature = cached && parseSignatureFrame(cached.signatureFrame);
      if (
        !signature
        || String(signature.ch || "") !== safeChunkHash
        || this.expectedSequence === null
        || toSafeInteger(signature.sg) !== toSafeInteger(this.signingSegmentId)
        || toUint32(signature.seq) >= toUint32(this.expectedSequence)
      ) {
        continue;
      }
      return {
        segmentId: toSafeInteger(signature.sg),
        sequence: toUint32(signature.seq)
      };
    }
    return null;
  }

  _meshCachedSignedDuplicateAllowed(segmentId, sequence, wantedChunkHash) {
    const cached = getMeshRepairCacheEntry(this, segmentId, sequence);
    const signature = cached && parseSignatureFrame(cached.signatureFrame);
    if (!signature) {
      return false;
    }
    return (
      toUint32(signature.sg) === toUint32(segmentId)
      && toUint32(signature.seq) === toUint32(sequence)
      && String(signature.ch || "") === String(wantedChunkHash || "")
    );
  }

  _recordMeshLiveAssistBufferSample(now = Date.now(), playback = null) {
    const snapshot = playback && typeof playback === "object"
      ? playback
      : this._playbackStatsSnapshot();
    const bufferedAheadMs = Number(snapshot && (snapshot.deadlineBufferedAheadMs ?? snapshot.bufferedAheadMs));
    if (!Number.isFinite(bufferedAheadMs) || bufferedAheadMs < 0) {
      return null;
    }
    const sample = {
      at: now,
      bufferedAheadMs: Math.max(0, Math.round(bufferedAheadMs))
    };
    const previous = this.meshLiveAssistBufferSamples.at(-1);
    if (previous && previous.at === now) {
      this.meshLiveAssistBufferSamples[this.meshLiveAssistBufferSamples.length - 1] = sample;
    } else {
      this.meshLiveAssistBufferSamples.push(sample);
    }
    const oldestAllowed = now - MESH_LIVE_ASSIST_BUFFER_SAMPLE_MAX_AGE_MS;
    this.meshLiveAssistBufferSamples = this.meshLiveAssistBufferSamples
      .filter((candidate) => candidate && candidate.at >= oldestAllowed)
      .slice(-MESH_LIVE_ASSIST_BUFFER_SAMPLE_MAX_ENTRIES);
    return sample.bufferedAheadMs;
  }

  _meshLiveAssistBufferTrend(
    now = Date.now(),
    windowMs = this.meshLiveAssistActivationWindowMs
  ) {
    const samples = this.meshLiveAssistBufferSamples.filter((sample) => (
      sample
      && sample.at >= now - MESH_LIVE_ASSIST_BUFFER_SAMPLE_MAX_AGE_MS
    ));
    if (samples.length < 2) {
      return { spanMs: 0, deltaMs: 0, first: null, last: samples[0] || null };
    }
    const last = samples[samples.length - 1];
    const windowStart = last.at - Math.max(0, Number(windowMs) || 0);
    const windowSamples = samples.filter((sample) => sample.at >= windowStart);
    const first = windowSamples[0] || samples[0];
    return {
      spanMs: Math.max(0, last.at - first.at),
      deltaMs: last.bufferedAheadMs - first.bufferedAheadMs,
      first,
      last
    };
  }

  _meshLiveAssistCandidate(now = Date.now()) {
    if (
      !this.meshLiveAssistEnabled
      || !this.signingEnabled
      || this.expectedSequence === null
      || this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || !this.meshTopologyEpoch
      || !this.meshAssignedUpstreamPeerId
    ) {
      return null;
    }
    const primaryPeerId = this.meshAssignedUpstreamPeerId;
    const primaryEntry = this.peerConnections.get(primaryPeerId);
    if (
      !primaryEntry
      || primaryEntry.closed
      || primaryEntry.direction !== "inbound"
      || !primaryEntry.channel
      || primaryEntry.channel.readyState !== "open"
      || !primaryEntry.liveChannel
      || primaryEntry.liveChannel.readyState !== "open"
      || !meshPeerSupportsLiveAssist(primaryEntry)
    ) {
      return null;
    }
    const activeAssistPlanCounts = new Map();
    for (const plan of this.meshLiveAssistPlans.values()) {
      if (
        !plan
        || plan.topologyEpoch !== toUint32(this.meshTopologyEpoch)
        || plan.segmentId !== toUint32(this.signingSegmentId)
        || plan.status === "cancelling"
      ) {
        continue;
      }
      const planAssistPeerId = String(plan.assistPeerId || "").trim();
      if (planAssistPeerId) {
        activeAssistPlanCounts.set(
          planAssistPeerId,
          toSafeInteger(activeAssistPlanCounts.get(planAssistPeerId)) + 1
        );
      }
    }
    const candidates = [];
    for (const assistPeerId of this.meshAssignedStandbyUpstreamPeerIds) {
      if (!assistPeerId || assistPeerId === primaryPeerId) {
        continue;
      }
      const entry = this.peerConnections.get(assistPeerId);
      const liveness = this.meshStandbyLivenessByPeer.get(assistPeerId);
      if (
        !entry
        || entry.closed
        || entry.direction !== "inbound"
        || !entry.channel
        || entry.channel.readyState !== "open"
        || !entry.liveChannel
        || entry.liveChannel.readyState !== "open"
        || !meshPeerSupportsLiveAssist(entry)
        || !liveness
        || toUint32(liveness.segmentId) !== toUint32(this.signingSegmentId)
        || now - toSafeInteger(liveness.receivedAt) > this.meshStandbyBeaconFreshMs
      ) {
        continue;
      }
      const performance = this.meshLiveAssistSourcePerformance.get(assistPeerId) || null;
      candidates.push({
        assistPeerId,
        entry,
        liveness,
        activePlanCount: toSafeInteger(activeAssistPlanCounts.get(assistPeerId)),
        usefulChunks: toSafeInteger(performance && performance.usefulChunks)
      });
    }
    candidates.sort((left, right) => (
      left.activePlanCount - right.activePlanCount
      || right.usefulChunks - left.usefulChunks
      || right.liveness.sequence - left.liveness.sequence
      || right.liveness.receivedAt - left.liveness.receivedAt
      || left.assistPeerId.localeCompare(right.assistPeerId)
    ));
    if (candidates.length < 1) {
      return null;
    }
    return {
      primaryPeerId,
      primaryEntry,
      ...candidates[0]
    };
  }

  _meshLiveAssistInboundRole(peerId, segmentId, sequence) {
    const normalizedPeerId = String(peerId || "").trim();
    const normalizedSegmentId = toUint32(segmentId);
    const normalizedSequence = toUint32(sequence);
    for (const plan of this.meshLiveAssistPlans.values()) {
      if (
        !plan
        || plan.topologyEpoch !== toUint32(this.meshTopologyEpoch)
        || plan.segmentId !== normalizedSegmentId
        || normalizedSequence < plan.startSequence
        || normalizedSequence > plan.endSequence
      ) {
        continue;
      }
      const planModulus = meshLiveAssistAssignmentModulus(plan.modulus);
      if (planModulus === 1) {
        if (
          normalizedPeerId === plan.primaryPeerId
          && plan.primaryCommitRequested
        ) {
          return MESH_LIVE_ASSIST_ROLE_PRIMARY;
        }
        if (
          normalizedPeerId === plan.assistPeerId
          && plan.assistCommitRequested
        ) {
          return MESH_LIVE_ASSIST_ROLE_ASSIST;
        }
        continue;
      }
      const role = (normalizedSequence - plan.startSequence) % planModulus;
      if (
        role === MESH_LIVE_ASSIST_ROLE_PRIMARY
        && normalizedPeerId === plan.primaryPeerId
        && plan.primaryCommitRequested
      ) {
        return MESH_LIVE_ASSIST_ROLE_PRIMARY;
      }
      if (
        role === MESH_LIVE_ASSIST_ROLE_ASSIST
        && normalizedPeerId === plan.assistPeerId
        && plan.assistCommitRequested
      ) {
        return MESH_LIVE_ASSIST_ROLE_ASSIST;
      }
    }
    return null;
  }

  _meshLiveAssistCoversSequence(segmentId, sequence) {
    const normalizedSegmentId = toUint32(segmentId);
    const normalizedSequence = toUint32(sequence);
    for (const plan of this.meshLiveAssistPlans.values()) {
      if (
        plan
        && plan.topologyEpoch === toUint32(this.meshTopologyEpoch)
        && plan.segmentId === normalizedSegmentId
        && normalizedSequence >= plan.startSequence
        && normalizedSequence <= plan.endSequence
        && plan.assistCommitRequested
        && (
          plan.status === "active"
          || plan.status === "draining"
        )
      ) {
        return true;
      }
    }
    return false;
  }

  _sendMeshLiveAssistLease(peerId, plan, role, action = MESH_LIVE_ASSIST_ACTION_PREPARE) {
    const entry = this.peerConnections.get(peerId);
    if (
      !entry
      || entry.closed
      || entry.direction !== "inbound"
      || !entry.channel
      || entry.channel.readyState !== "open"
      || !meshPeerSupportsLiveAssist(entry)
    ) {
      this.stats.meshLiveAssistLeaseRequestSendFailures += 1;
      return false;
    }
    const lease = {
      planId: toUint32(plan.planId),
      topologyEpoch: toUint32(plan.topologyEpoch),
      segmentId: toUint32(plan.segmentId),
      startSequence: toUint32(plan.startSequence),
      endSequence: toUint32(plan.endSequence),
      role: role === MESH_LIVE_ASSIST_ROLE_ASSIST
        ? MESH_LIVE_ASSIST_ROLE_ASSIST
        : MESH_LIVE_ASSIST_ROLE_PRIMARY,
      modulus: normalizeMeshLiveAssistModulus(plan.modulus),
      action
    };
    if (sendMeshLiveAssistControlSignal(this, peerId, entry, "meshLiveAssistLease", lease)) {
      this.stats.meshLiveAssistLeaseRequestsSent += 1;
      return true;
    }
    try {
      entry.channel.send(encodeMeshLiveAssistLease(
        lease.planId,
        lease.topologyEpoch,
        lease.segmentId,
        lease.startSequence,
        lease.endSequence,
        lease.role,
        lease.action,
        lease.modulus
      ));
      this.stats.meshLiveAssistLeaseRequestsSent += 1;
      this.stats.meshLiveAssistDataChannelControlFallbacks += 1;
      return true;
    } catch {
      this.stats.meshLiveAssistLeaseRequestSendFailures += 1;
      return false;
    }
  }

  _armMeshLiveAssistPlanTimeout(plan) {
    if (!plan) {
      return;
    }
    if (plan.timeoutId) {
      clearTimeout(plan.timeoutId);
    }
    plan.ackDeadlineAt = Date.now() + this.meshLiveAssistAckTimeoutMs;
    plan.timeoutId = setTimeout(() => {
      const current = this.meshLiveAssistPlans.get(plan.planId);
      if (
        current === plan
        && current.status !== "active"
        && current.status !== "draining"
        && current.status !== "cancelling"
        && Date.now() >= current.ackDeadlineAt
      ) {
        this._cancelMeshLiveAssistPlan(current, "ack-timeout", { failed: true });
      }
    }, this.meshLiveAssistAckTimeoutMs + 10);
  }

  _cancelMeshLiveAssistPlan(plan, reason = "cancelled", options = {}) {
    if (!plan || this.meshLiveAssistPlans.get(plan.planId) !== plan) {
      return false;
    }
    this.meshLiveAssistPlans.delete(plan.planId);
    if (plan.timeoutId) {
      clearTimeout(plan.timeoutId);
      plan.timeoutId = null;
    }
    if (options.sendCancel !== false) {
      if (plan.assistRequested && plan.assistPeerId !== options.skipPeerId) {
        this._sendMeshLiveAssistLease(
          plan.assistPeerId,
          plan,
          MESH_LIVE_ASSIST_ROLE_ASSIST,
          MESH_LIVE_ASSIST_ACTION_CANCEL
        );
      }
      if (plan.primaryRequested && plan.primaryPeerId !== options.skipPeerId) {
        this._sendMeshLiveAssistLease(
          plan.primaryPeerId,
          plan,
          MESH_LIVE_ASSIST_ROLE_PRIMARY,
          MESH_LIVE_ASSIST_ACTION_CANCEL
        );
      }
    }
    const now = Date.now();
    if (options.completed === true) {
      this.stats.meshLiveAssistPlansCompleted += 1;
      this.stats.meshLiveAssistLastCompletedAt = now;
    } else if (options.failed === true) {
      this.stats.meshLiveAssistPlansFailed += 1;
      this.stats.meshLiveAssistLastCancelledAt = now;
      this.stats.meshLiveAssistLastCancelReason = String(reason || "failed");
    } else {
      this.stats.meshLiveAssistPlansCancelled += 1;
      this.stats.meshLiveAssistLastCancelledAt = now;
      this.stats.meshLiveAssistLastCancelReason = String(reason || "cancelled");
    }
    this.emitter.emit("mesh-live-assist-plan-ended", {
      planId: plan.planId,
      reason,
      completed: options.completed === true,
      failed: options.failed === true,
      usefulChunks: toSafeInteger(plan.usefulChunks),
      usefulBytes: toSafeInteger(plan.usefulBytes)
    });
    return true;
  }

  _cancelMeshLiveAssist(reason = "cancelled", options = {}) {
    let cancelled = 0;
    for (const plan of Array.from(this.meshLiveAssistPlans.values())) {
      cancelled += this._cancelMeshLiveAssistPlan(plan, reason, options) ? 1 : 0;
    }
    this.meshLiveAssistBufferRecoveredAt = 0;
    this.meshLiveAssistBufferSamples = [];
    return cancelled;
  }

  _drainMeshLiveAssistPlan(plan, reason = "draining", options = {}) {
    if (!plan || this.meshLiveAssistPlans.get(plan.planId) !== plan) {
      return false;
    }
    if (
      plan.status !== "active"
      && plan.status !== "draining"
      && plan.status !== "cancelling"
    ) {
      return this._cancelMeshLiveAssistPlan(plan, reason, {
        ...options,
        sendCancel: options.precommitSendCancel !== false
      });
    }
    if (plan.status === "cancelling") {
      return true;
    }
    if (plan.status === "draining" && options.sendCancel !== true) {
      return true;
    }
    if (plan.timeoutId) {
      clearTimeout(plan.timeoutId);
      plan.timeoutId = null;
    }
    plan.status = options.sendCancel === true ? "cancelling" : "draining";
    plan.drainReason = String(reason || "draining");
    plan.drainFailed = options.failed === true;
    plan.drainDeadlineAt = Date.now() + MESH_LIVE_ASSIST_LEASE_MAX_AGE_MS + 1000;
    if (options.sendCancel === true) {
      if (plan.assistPeerId !== options.skipPeerId) {
        this._sendMeshLiveAssistLease(
          plan.assistPeerId,
          plan,
          MESH_LIVE_ASSIST_ROLE_ASSIST,
          MESH_LIVE_ASSIST_ACTION_CANCEL
        );
      }
      // A cancelling plan remains briefly so already-queued signed pairs can
      // settle safely. Mark each original request released now; otherwise the
      // later range/deadline cleanup sends a duplicate cancel and can count a
      // peer that is already gone as a fresh control failure.
      plan.assistRequested = false;
      if (plan.primaryPeerId !== options.skipPeerId) {
        this._sendMeshLiveAssistLease(
          plan.primaryPeerId,
          plan,
          MESH_LIVE_ASSIST_ROLE_PRIMARY,
          MESH_LIVE_ASSIST_ACTION_CANCEL
        );
      }
      plan.primaryRequested = false;
    }
    this.emitter.emit("mesh-live-assist-plan-draining", {
      planId: plan.planId,
      reason: plan.drainReason,
      cancelling: plan.status === "cancelling"
    });
    return true;
  }

  _drainMeshLiveAssist(reason = "draining", options = {}) {
    let draining = 0;
    for (const plan of Array.from(this.meshLiveAssistPlans.values())) {
      draining += this._drainMeshLiveAssistPlan(plan, reason, options) ? 1 : 0;
    }
    return draining;
  }

  _startMeshLiveAssistPlan(now = Date.now(), options = {}) {
    if (this.meshLiveAssistPlans.size >= MESH_LIVE_ASSIST_MAX_LEASES_PER_PEER) {
      return false;
    }
    const candidate = this._meshLiveAssistCandidate(now);
    if (!candidate) {
      return false;
    }
    const existingPlans = Array.from(this.meshLiveAssistPlans.values())
      .filter((plan) => plan && plan.segmentId === toUint32(this.signingSegmentId));
    const expectedSequence = toUint32(this.expectedSequence);
    const sortedPlans = existingPlans.slice().sort(
      (left, right) => toUint32(left.startSequence) - toUint32(right.startSequence)
    );
    let nextUncoveredSequence = expectedSequence;
    let nextCoveredSequence = null;
    for (const existing of sortedPlans) {
      const existingStart = toUint32(existing.startSequence);
      const existingEnd = toUint32(existing.endSequence);
      if (existingEnd < nextUncoveredSequence) {
        continue;
      }
      if (existingStart > nextUncoveredSequence) {
        nextCoveredSequence = existingStart;
        break;
      }
      nextUncoveredSequence = existingEnd + 1;
    }
    const providerLastSequence = toUint32(candidate.liveness.sequence);
    const providerCanCatchUp = nextUncoveredSequence <= providerLastSequence;
    const boundedCatchUp = options.boundedCatchUp === true && providerCanCatchUp;
    const redundantBoundedCatchUp = Boolean(
      boundedCatchUp && options.redundantBoundedCatchUp === true
    );
    const redundant = options.redundant === true;
    // A bounded-repair head hedge takes four validated control stages before either
    // provider may send. Startup replay can advance expectedSequence through a
    // cached range faster than that handshake, even when the control path is
    // healthy. Reserve redundant work beyond both the receiver's configured
    // lead and the provider's advertised live head so verified active replay
    // cannot make the two-pair lease obsolete before commit. Ordinary striped
    // catch-up still begins at the first uncovered cached sequence.
    const startSequence = boundedCatchUp
      ? nextUncoveredSequence
      : providerCanCatchUp && !redundant
        ? nextUncoveredSequence
        : Math.max(
          nextUncoveredSequence,
          expectedSequence + this.meshLiveAssistStartLeadChunks,
          providerLastSequence + 2
        );
    const catchUp = startSequence <= providerLastSequence;
    if (
      !catchUp
      && startSequence > expectedSequence + MESH_LIVE_ASSIST_MAX_FUTURE_LEAD_CHUNKS
    ) {
      return false;
    }
    const leaseChunks = boundedCatchUp
      ? Math.min(MESH_LIVE_ASSIST_CRITICAL_CATCH_UP_CHUNKS, this.meshLiveAssistLeaseChunks)
      : redundant
        ? Math.min(2, this.meshLiveAssistLeaseChunks)
      : this.meshLiveAssistLeaseChunks;
    // Exact signed recovery may need to hold every later pair until the head
    // gap arrives. Never lease farther ahead than that bounded holding window;
    // leave its final slot available for the ordinary active path racing the
    // two assisted lanes.
    const maximumEndSequence = expectedSequence + Math.max(1, this.meshRepairMaxGap - 1);
    if (startSequence > maximumEndSequence) {
      return false;
    }
    const endSequence = Math.min(
      startSequence + leaseChunks - 1,
      maximumEndSequence,
      nextCoveredSequence === null
        ? maximumEndSequence
        : Math.max(0, nextCoveredSequence - 1)
    );
    if (endSequence < startSequence) {
      return false;
    }
    this.meshLiveAssistPlanSequence = toUint32(this.meshLiveAssistPlanSequence + 1) || 1;
    const plan = {
      planId: this.meshLiveAssistPlanSequence,
      topologyEpoch: toUint32(this.meshTopologyEpoch),
      segmentId: toUint32(this.signingSegmentId),
      startSequence: toUint32(startSequence),
      endSequence: toUint32(endSequence),
      // Redundancy spends twice the bytes, so it is only a two-pair head hedge
      // when the receiver's exact next sequence is otherwise uncovered. The
      // following bounded range is striped across two independent bounded-
      // lifetime DataChannels so their useful throughput combines without
      // unbounded head-of-line blocking.
      modulus: boundedCatchUp
        ? redundantBoundedCatchUp ? 1 : 3
        : redundant ? 1 : 2,
      deliveryMode: boundedCatchUp
        ? redundantBoundedCatchUp ? "redundant-bounded-repair" : "striped-bounded-repair"
        : redundant
          ? "redundant-bounded-repair"
          : "striped-partial-reliable",
      catchUp,
      criticalCatchUp: boundedCatchUp,
      primaryPeerId: candidate.primaryPeerId,
      assistPeerId: candidate.assistPeerId,
      status: "awaiting-assist-prepare",
      assistRequested: false,
      assistPrepared: false,
      assistCommitRequested: false,
      assistCommitted: false,
      primaryRequested: false,
      primaryPrepared: false,
      primaryCommitRequested: false,
      primaryCommitted: false,
      usefulChunks: 0,
      usefulBytes: 0,
      startedAt: now,
      activatedAt: 0,
      ackDeadlineAt: 0,
      timeoutId: null
    };
    this.meshLiveAssistPlans.set(plan.planId, plan);
    plan.assistRequested = this._sendMeshLiveAssistLease(
      plan.assistPeerId,
      plan,
      MESH_LIVE_ASSIST_ROLE_ASSIST
    );
    if (!plan.assistRequested) {
      this._cancelMeshLiveAssistPlan(plan, "assist-request-send-failed", {
        failed: true,
        sendCancel: false
      });
      return false;
    }
    this._armMeshLiveAssistPlanTimeout(plan);
    this.stats.meshLiveAssistPlansStarted += 1;
    if (plan.modulus === 1) {
      this.stats.meshLiveAssistRedundantPlansStarted += 1;
    } else {
      this.stats.meshLiveAssistStripedPlansStarted += 1;
    }
    if (boundedCatchUp) {
      this.stats.meshLiveAssistCriticalCatchUpPlansStarted += 1;
      if (redundantBoundedCatchUp) {
        this.stats.meshLiveAssistCriticalRedundantPlansStarted += 1;
      } else {
        this.stats.meshLiveAssistBoundedStripedPlansStarted += 1;
      }
    }
    if (plan.catchUp) {
      this.stats.meshLiveAssistCatchUpPlansStarted += 1;
    }
    if (existingPlans.length > 0) {
      this.stats.meshLiveAssistPlanRenewals += 1;
    }
    this.stats.meshLiveAssistLastPlanId = plan.planId;
    this.stats.meshLiveAssistLastStartedAt = now;
    this.emitter.emit("mesh-live-assist-plan-started", {
      planId: plan.planId,
      primaryPeerId: plan.primaryPeerId,
      assistPeerId: plan.assistPeerId,
      segmentId: plan.segmentId,
      startSequence: plan.startSequence,
      endSequence: plan.endSequence,
      deliveryMode: plan.deliveryMode,
      catchUp: plan.catchUp
    });
    return true;
  }

  _handleMeshLiveAssistAck(peerId, entry, ack) {
    this.stats.meshLiveAssistAcksReceived += 1;
    const plan = ack ? this.meshLiveAssistPlans.get(toUint32(ack.planId)) : null;
    const expectedPeerId = ack && ack.role === MESH_LIVE_ASSIST_ROLE_ASSIST
      ? plan && plan.assistPeerId
      : plan && plan.primaryPeerId;
    if (
      !plan
      || !entry
      || entry.direction !== "inbound"
      || String(peerId || "") !== expectedPeerId
      || toUint32(ack.topologyEpoch) !== plan.topologyEpoch
      || toUint32(ack.segmentId) !== plan.segmentId
      || toUint32(ack.startSequence) !== plan.startSequence
      || toUint32(ack.endSequence) !== plan.endSequence
      || toSafeInteger(ack.modulus) !== normalizeMeshLiveAssistModulus(plan.modulus)
    ) {
      this.stats.meshLiveAssistAcksIgnored += 1;
      return false;
    }
    if (ack.status === MESH_LIVE_ASSIST_ACK_STALE_TOPOLOGY) {
      this.stats.meshLiveAssistStaleAcksReceived += 1;
      this.meshLiveAssistAwaitingTopologyEpoch = Math.max(
        toUint32(this.meshLiveAssistAwaitingTopologyEpoch),
        toUint32(plan.topologyEpoch)
      );
      if (!this.meshLiveAssistRearmPending) {
        this.meshLiveAssistRearmPending = true;
        this.stats.meshLiveAssistRearmsRequested += 1;
      }
      this._cancelMeshLiveAssistPlan(plan, "stale-topology-ack");
      return false;
    }
    const failCurrentStage = (reason) => {
      this.stats.meshLiveAssistAcksRejected += 1;
      this.stats.meshLiveAssistLastAckRejectReason = String(reason || "rejected");
      this.stats.meshLiveAssistLastAckRejectAt = Date.now();
      this._cancelMeshLiveAssistPlan(plan, reason, { failed: true });
      return false;
    };
    if (
      ack.role === MESH_LIVE_ASSIST_ROLE_ASSIST
      && ack.action === MESH_LIVE_ASSIST_ACTION_PREPARE
      && plan.status === "awaiting-assist-prepare"
    ) {
      if (ack.status !== MESH_LIVE_ASSIST_ACK_ACCEPTED) {
        return failCurrentStage("assist-prepare-rejected");
      }
      plan.assistPrepared = true;
      plan.status = "awaiting-primary-prepare";
      plan.primaryRequested = this._sendMeshLiveAssistLease(
        plan.primaryPeerId,
        plan,
        MESH_LIVE_ASSIST_ROLE_PRIMARY,
        MESH_LIVE_ASSIST_ACTION_PREPARE
      );
      if (!plan.primaryRequested) {
        this._cancelMeshLiveAssistPlan(plan, "primary-prepare-send-failed", { failed: true });
        return false;
      }
      this._armMeshLiveAssistPlanTimeout(plan);
      return true;
    }
    if (
      ack.role === MESH_LIVE_ASSIST_ROLE_PRIMARY
      && ack.action === MESH_LIVE_ASSIST_ACTION_PREPARE
      && plan.status === "awaiting-primary-prepare"
      && plan.assistPrepared
    ) {
      if (ack.status !== MESH_LIVE_ASSIST_ACK_ACCEPTED) {
        return failCurrentStage("primary-prepare-rejected");
      }
      plan.primaryPrepared = true;
      plan.status = "awaiting-assist-commit";
      plan.assistCommitRequested = this._sendMeshLiveAssistLease(
        plan.assistPeerId,
        plan,
        MESH_LIVE_ASSIST_ROLE_ASSIST,
        MESH_LIVE_ASSIST_ACTION_COMMIT
      );
      if (!plan.assistCommitRequested) {
        this._cancelMeshLiveAssistPlan(plan, "assist-commit-send-failed", { failed: true });
        return false;
      }
      this._armMeshLiveAssistPlanTimeout(plan);
      return true;
    }
    if (
      ack.role === MESH_LIVE_ASSIST_ROLE_ASSIST
      && ack.action === MESH_LIVE_ASSIST_ACTION_COMMIT
      && plan.status === "awaiting-assist-commit"
      && plan.primaryPrepared
    ) {
      if (ack.status !== MESH_LIVE_ASSIST_ACK_ACCEPTED) {
        return failCurrentStage("assist-commit-rejected");
      }
      plan.assistCommitted = true;
      this.stats.meshLiveAssistCommitAcksReceived += 1;
      plan.primaryCommitRequested = this._sendMeshLiveAssistLease(
        plan.primaryPeerId,
        plan,
        MESH_LIVE_ASSIST_ROLE_PRIMARY,
        MESH_LIVE_ASSIST_ACTION_COMMIT
      );
      if (!plan.primaryCommitRequested) {
        this._cancelMeshLiveAssistPlan(plan, "primary-commit-send-failed", { failed: true });
        return false;
      }
      plan.status = "active";
      plan.activatedAt = Date.now();
      if (plan.timeoutId) {
        clearTimeout(plan.timeoutId);
        plan.timeoutId = null;
      }
      this.stats.meshLiveAssistPlansActivated += 1;
      this.stats.meshLiveAssistLastActivatedAt = plan.activatedAt;
      this.emitter.emit("mesh-live-assist-plan-activated", {
        planId: plan.planId,
        primaryPeerId: plan.primaryPeerId,
        assistPeerId: plan.assistPeerId,
        startSequence: plan.startSequence,
        endSequence: plan.endSequence
      });
      return true;
    }
    if (
      ack.role === MESH_LIVE_ASSIST_ROLE_PRIMARY
      && ack.action === MESH_LIVE_ASSIST_ACTION_COMMIT
      && plan.primaryCommitRequested
      && (
        plan.status === "active"
        || plan.status === "draining"
        || plan.status === "cancelling"
      )
    ) {
      if (ack.status !== MESH_LIVE_ASSIST_ACK_ACCEPTED) {
        return failCurrentStage("primary-commit-rejected");
      }
      if (!plan.primaryCommitted) {
        plan.primaryCommitted = true;
        this.stats.meshLiveAssistCommitAcksReceived += 1;
      }
      return true;
    }
    this.stats.meshLiveAssistAcksIgnored += 1;
    return false;
  }

  _recordMeshLiveAssistUsefulChunk(attribution, byteLength, verification, now = Date.now()) {
    const deliveryRole = String(attribution && attribution.deliveryRole || "");
    const peerId = String(attribution && attribution.sourcePeerId || "").trim();
    if (!peerId) {
      return false;
    }
    const explicitRole = deliveryRole === "mesh-live-assist"
      ? MESH_LIVE_ASSIST_ROLE_ASSIST
      : deliveryRole === "mesh-live-primary"
        ? MESH_LIVE_ASSIST_ROLE_PRIMARY
        : null;
    const ordinaryPrimaryPath = explicitRole === null
      && String(attribution && attribution.pathType || "") === "peer-datachannel";
    if (explicitRole === null && !ordinaryPrimaryPath) {
      return false;
    }
    const segmentId = toUint32(verification && verification.segmentId);
    const sequence = toUint32(verification && verification.sequence);
    let matchedPlan = null;
    let role = explicitRole;
    for (const plan of this.meshLiveAssistPlans.values()) {
      const ordinaryPrimaryMatch = Boolean(
        plan
        && ordinaryPrimaryPath
        && peerId === plan.primaryPeerId
        && plan.primaryCommitRequested
        && plan.assistCommitRequested
        && (
          plan.status === "active"
          || plan.status === "draining"
        )
      );
      if (
        plan
        && plan.segmentId === segmentId
        && sequence >= plan.startSequence
        && sequence <= plan.endSequence
        && (
          (explicitRole === MESH_LIVE_ASSIST_ROLE_PRIMARY && peerId === plan.primaryPeerId)
          || (explicitRole === MESH_LIVE_ASSIST_ROLE_ASSIST && peerId === plan.assistPeerId)
          || ordinaryPrimaryMatch
        )
      ) {
        matchedPlan = plan;
        if (ordinaryPrimaryMatch) {
          role = MESH_LIVE_ASSIST_ROLE_PRIMARY;
        }
        break;
      }
    }
    if (!matchedPlan) {
      return false;
    }
    const bytes = toSafeInteger(byteLength);
    matchedPlan.usefulChunks = toSafeInteger(matchedPlan.usefulChunks) + 1;
    matchedPlan.usefulBytes = toSafeInteger(matchedPlan.usefulBytes) + bytes;
    const performance = this.meshLiveAssistSourcePerformance.get(peerId) || {
      peerId,
      usefulChunks: 0,
      usefulBytes: 0,
      primaryUsefulChunks: 0,
      assistUsefulChunks: 0,
      lastUsefulAt: 0
    };
    performance.usefulChunks += 1;
    performance.usefulBytes += bytes;
    performance.lastUsefulAt = now;
    if (role === MESH_LIVE_ASSIST_ROLE_ASSIST) {
      performance.assistUsefulChunks += 1;
      this.stats.meshLiveAssistAssistUsefulChunks += 1;
    } else {
      performance.primaryUsefulChunks += 1;
      this.stats.meshLiveAssistPrimaryUsefulChunks += 1;
    }
    this.meshLiveAssistSourcePerformance.delete(peerId);
    this.meshLiveAssistSourcePerformance.set(peerId, performance);
    while (this.meshLiveAssistSourcePerformance.size > MESH_LIVE_ASSIST_SOURCE_PERFORMANCE_MAX_ENTRIES) {
      const oldestPeerId = this.meshLiveAssistSourcePerformance.keys().next().value;
      this.meshLiveAssistSourcePerformance.delete(oldestPeerId);
    }
    this.stats.meshLiveAssistUsefulChunks += 1;
    this.stats.meshLiveAssistUsefulBytes += bytes;
    this.stats.meshLiveAssistLastUsefulAt = now;
    return true;
  }

  _advanceMeshLiveAssist(now = Date.now()) {
    if (!this.meshLiveAssistEnabled || !this.signingEnabled || this.expectedSequence === null) {
      this.meshLiveAssistRearmPending = false;
      this.meshLiveAssistAwaitingTopologyEpoch = 0;
      if (this.meshLiveAssistPlans.size > 0) {
        this._cancelMeshLiveAssist("not-eligible");
      }
      return false;
    }
    if (
      this.meshLiveAssistAwaitingTopologyEpoch
      && toUint32(this.meshTopologyEpoch) <= toUint32(this.meshLiveAssistAwaitingTopologyEpoch)
    ) {
      this.stats.meshLiveAssistTopologyWaitDeferrals += 1;
      return this.meshLiveAssistPlans.size > 0;
    }
    this.meshLiveAssistAwaitingTopologyEpoch = 0;
    for (const plan of Array.from(this.meshLiveAssistPlans.values())) {
      if (
        plan.topologyEpoch !== toUint32(this.meshTopologyEpoch)
        || plan.segmentId !== toUint32(this.signingSegmentId)
      ) {
        this._cancelMeshLiveAssistPlan(plan, "stream-or-topology-changed");
      } else if (toUint32(this.expectedSequence) > plan.endSequence) {
        const failed = plan.drainFailed === true || !plan.activatedAt;
        this._cancelMeshLiveAssistPlan(
          plan,
          failed && !plan.activatedAt ? "range-passed-before-activation" : "range-complete",
          {
          completed: !failed,
          failed,
          // A striped range can complete entirely from the other provider.
          // Explicitly release both leases instead of assuming each provider's
          // own live head will advance far enough to prune its copy. Otherwise
          // a slower source can retain two completed leases and reject the
          // receiver's next bounded renewal at the per-peer lease limit.
          sendCancel: true
          }
        );
      } else if (
        plan.status === "active"
        && plan.activatedAt
        && now - plan.activatedAt >= MESH_LIVE_ASSIST_LEASE_MAX_AGE_MS
      ) {
        // Providers expire committed leases after the same fixed lifetime. An
        // impaired receiver can remain inside an incomplete range after both
        // providers have stopped serving it; retaining that plan then blocks
        // a useful renewal indefinitely. Release both sides and let the
        // current low-buffer pass schedule a fresh range from expectedSequence.
        this.stats.meshLiveAssistLeaseExpirations += 1;
        this._cancelMeshLiveAssistPlan(plan, "lease-expired", {
          failed: true,
          sendCancel: true
        });
      } else if (
        (plan.status === "draining" || plan.status === "cancelling")
        && plan.drainDeadlineAt
        && now >= plan.drainDeadlineAt
      ) {
        this._cancelMeshLiveAssistPlan(plan, plan.drainReason || "drain-deadline", {
          failed: plan.drainFailed === true,
          sendCancel: false
        });
      } else if (
        plan.status !== "active"
        && plan.status !== "draining"
        && plan.status !== "cancelling"
        && plan.ackDeadlineAt
        && now >= plan.ackDeadlineAt
      ) {
        this._cancelMeshLiveAssistPlan(plan, "ack-timeout", { failed: true });
      }
    }
    const playback = this._playbackStatsSnapshot();
    const bufferedAheadMs = this._recordMeshLiveAssistBufferSample(now, playback);
    if (bufferedAheadMs === null) {
      return this.meshLiveAssistPlans.size > 0;
    }
    const rearmPending = this.meshLiveAssistRearmPending === true;
    if (bufferedAheadMs >= this.meshLiveAssistStopBufferMs && !rearmPending) {
      if (!this.meshLiveAssistBufferRecoveredAt) {
        this.meshLiveAssistBufferRecoveredAt = now;
      }
      const recoveryMarginReached = bufferedAheadMs >= this.meshLiveAssistCriticalStopBufferMs;
      const recoveryHeld = now - this.meshLiveAssistBufferRecoveredAt
        >= this.meshLiveAssistRecoveryHoldMs;
      if (recoveryMarginReached || recoveryHeld) {
        let criticalRecoveryStops = 0;
        for (const plan of Array.from(this.meshLiveAssistPlans.values())) {
          const criticalCatchUp = plan && plan.criticalCatchUp === true;
          const stopped = this._cancelMeshLiveAssistPlan(
            plan,
            criticalCatchUp ? "critical-buffer-recovered" : "buffer-recovered",
            { sendCancel: true }
          );
          if (stopped && criticalCatchUp) {
            criticalRecoveryStops += 1;
          }
        }
        this.stats.meshLiveAssistCriticalRecoveryStops += criticalRecoveryStops;
      }
      return this.meshLiveAssistPlans.size > 0;
    }
    this.meshLiveAssistBufferRecoveredAt = 0;
    for (const plan of this.meshLiveAssistPlans.values()) {
      if (plan && plan.status === "draining") {
        plan.status = "active";
        plan.drainReason = "";
        plan.drainFailed = false;
        plan.drainDeadlineAt = 0;
      }
    }
    const trend = this._meshLiveAssistBufferTrend(now);
    const decliningWindowMs = Math.min(500, this.meshLiveAssistActivationWindowMs);
    const decliningTrend = this._meshLiveAssistBufferTrend(now, decliningWindowMs);
    const critical = bufferedAheadMs <= MESH_REPAIR_BUFFER_RESERVE_MS;
    // A rising startup buffer is not evidence that one impaired source can
    // sustain playback. Establish the bounded second-source lease while the
    // viewer is still accumulating its reserve, including after a topology
    // epoch change cancels an earlier lease. Waiting for that reserve to drain
    // can leave the receiver too far behind the providers' live heads for a
    // future-range lease to help.
    const startupReserveBuilding = Boolean(
      playback
      && playback.startupBuffering === true
      && bufferedAheadMs < this.meshLiveAssistStopBufferMs
    );
    const sustainedLow = Boolean(
      bufferedAheadMs <= this.meshLiveAssistStartBufferMs
      && trend.spanMs >= this.meshLiveAssistActivationWindowMs
      && trend.deltaMs <= 250
    );
    const decliningLow = Boolean(
      bufferedAheadMs <= this.meshLiveAssistStartBufferMs
      && decliningTrend.spanMs >= decliningWindowMs
      && decliningTrend.deltaMs <= -200
    );
    if (
      !critical
      && !startupReserveBuilding
      && !sustainedLow
      && !decliningLow
      && !rearmPending
      && this.meshLiveAssistPlans.size < 1
    ) {
      return false;
    }
    const expectedSequence = toUint32(this.expectedSequence);
    let plans = Array.from(this.meshLiveAssistPlans.values());
    if (critical) {
      const criticalPrimaryStaleMs = Math.min(
        this.meshStandbyRefillMinStaleMs,
        MESH_STANDBY_REFILL_DEADLINE_MIN_STALE_MS
      );
      const criticalPrimaryStale = !this.lastChunkAt
        || now - this.lastChunkAt >= criticalPrimaryStaleMs;
      let upgraded = 0;
      for (const plan of plans) {
        const acceptableCriticalPlan = Boolean(
          plan
          && plan.criticalCatchUp === true
          && (
            plan.modulus === 1
            || (!criticalPrimaryStale && plan.modulus === 3)
          )
        );
        if (
          plan
          && !acceptableCriticalPlan
          && plan.status !== "cancelling"
          && toUint32(plan.endSequence) >= expectedSequence
        ) {
          upgraded += this._cancelMeshLiveAssistPlan(
            plan,
            "critical-bounded-repair-upgrade",
            { sendCancel: true }
          ) ? 1 : 0;
        }
      }
      if (upgraded > 0) {
        // A partial-reliability range that covered the head while the reserve
        // was healthy must not suppress an emergency bounded-repair lease after the
        // buffer falls. Replace it at the exact expected sequence rather than
        // waiting for packet-loss repair or the provider lease expiry.
        this.stats.meshLiveAssistCriticalUpgrades += upgraded;
        plans = Array.from(this.meshLiveAssistPlans.values());
      }
    }
    const furthestEnd = plans.reduce(
      (maximum, plan) => Math.max(maximum, toUint32(plan.endSequence)),
      toUint32(this.expectedSequence) - 1
    );
    const expectedCovered = plans.some((plan) => (
      plan
      && toUint32(plan.startSequence) <= expectedSequence
      && toUint32(plan.endSequence) >= expectedSequence
    ));
    const futureBoundedHeadPending = plans.some((plan) => (
      plan
      && plan.modulus === 1
      && toUint32(plan.startSequence) > expectedSequence
      && plan.status !== "draining"
      && plan.status !== "cancelling"
    ));
    if (
      plans.length < MESH_LIVE_ASSIST_MAX_LEASES_PER_PEER
      && (
        plans.length < 1
        || !expectedCovered
        || furthestEnd - expectedSequence <= this.meshLiveAssistStartLeadChunks
      )
    ) {
      // At the playback deadline, spend both bounded plan slots on disjoint
      // bounded repair ranges. Healthy active delivery uses striping for
      // unique catch-up throughput. Once accepted media is stale, preserve
      // full-range redundancy so a failed active parent cannot own one parity.
      const preferBoundedCatchUp = critical;
      const preferRedundantBoundedCatchUp = critical && (
        !this.lastChunkAt
        || now - this.lastChunkAt >= Math.min(
          this.meshStandbyRefillMinStaleMs,
          MESH_STANDBY_REFILL_DEADLINE_MIN_STALE_MS
        )
        || plans.some((plan) => (
          plan && plan.criticalCatchUp === true && plan.modulus === 1
        ))
      );
      const preferBoundedHead = (startupReserveBuilding || rearmPending)
        && !expectedCovered
        && !futureBoundedHeadPending;
      let started = this._startMeshLiveAssistPlan(now, {
        // One future bounded-repair hedge already reserves the not-yet-generated
        // head. Use the second bounded plan slot to stripe only the uncovered
        // catch-up gap before it; _startMeshLiveAssistPlan clamps that range at
        // the future lease boundary so the two plans cannot overlap.
        redundant: preferBoundedHead,
        boundedCatchUp: preferBoundedCatchUp,
        redundantBoundedCatchUp: preferRedundantBoundedCatchUp
      });
      if (!started && (preferBoundedHead || preferBoundedCatchUp)) {
        // A receiver can be farther behind than the exact-repair holding
        // window after churn. In that case a bounded-repair lease beyond the
        // provider's advertised head is intentionally impossible. Do not
        // leave topology rearm wedged on that shape: stripe the bounded cached
        // range first so the receiver can catch up and a later head hedge can
        // fit inside the window.
        started = this._startMeshLiveAssistPlan(now, { redundant: false });
      }
      if (started && rearmPending) {
        this.meshLiveAssistRearmPending = false;
        this.stats.meshLiveAssistRearmsCompleted += 1;
      }
    }
    return this.meshLiveAssistPlans.size > 0;
  }

  _maybeRequestMeshStandbyRefill(liveness, now = Date.now(), options = {}) {
    const force = options && options.force === true;
    const pendingTransitionPeer = Boolean(
      this.meshPendingUpstreamTransition
      && this.meshPendingUpstreamTransition.newUpstreamPeerId === liveness?.peerId
    );
    if (
      !this.meshStandbyRefillEnabled
      || !this.signingEnabled
      || this.expectedSequence === null
      || !liveness
      || (
        !this.meshAssignedStandbyUpstreamPeerIds.has(liveness.peerId)
        && !pendingTransitionPeer
      )
      || toSafeInteger(liveness.segmentId) !== toSafeInteger(this.signingSegmentId)
      || !this.lastChunkAt
      || (pendingTransitionPeer && now < (this.meshPendingUpstreamTransition.catchUpAfter || 0))
    ) {
      return false;
    }
    this._pruneMeshRepairRequestsBehindHead("standby-refill-head-advanced");
    const activeRequests = Array.from(this.meshRepairRequestsByPeer.entries());
    if (
      activeRequests.some(([, request]) => !request || !request.proactive)
      || this.meshRepairRequestsByPeer.has(liveness.peerId)
    ) {
      return false;
    }
    const activeRangeKeys = new Set(activeRequests.map(([, request]) => (
      `${request.segmentId}:${request.startSequence}:${request.endSequence}`
    )));
    const refillSourceCount = this.meshAssignedStandbyUpstreamPeerIds.size
      + (
        pendingTransitionPeer
        && !this.meshAssignedStandbyUpstreamPeerIds.has(liveness.peerId)
          ? 1
          : 0
      );
    const maxParallelRanges = Math.min(
      MESH_MAX_STANDBY_UPSTREAMS,
      refillSourceCount
    );
    if (activeRangeKeys.size >= maxParallelRanges) {
      return false;
    }
    const primaryAgeMs = Math.max(0, now - this.lastChunkAt);
    let startSequence = toUint32(this.expectedSequence);
    const activeProactiveRanges = activeRequests
      .map(([, request]) => request)
      .filter((request) => (
        request
        && request.proactive
        && request.segmentId === toUint32(liveness.segmentId)
      ))
      .sort((a, b) => a.startSequence - b.startSequence);
    const availableEndSequence = toUint32(liveness.sequence);
    // Pending signed chunks are already available locally. Fill holes around
    // them rather than paying for another copy while the ordered head repairs.
    const coveredThrough = (sequence) => {
      const active = activeProactiveRanges.find(request =>
        request.startSequence <= sequence && request.endSequence >= sequence);
      if (active) return active.endSequence;
      const pending = this.meshRepairPendingChunks.get(sequence);
      return pending && pending.segmentId === toUint32(liveness.segmentId)
        ? sequence : null;
    };
    while (startSequence <= availableEndSequence) {
      const covered = coveredThrough(startSequence);
      if (covered === null) break;
      startSequence = covered + 1;
    }
    if (availableEndSequence < startSequence) {
      return false;
    }
    const playback = this._playbackStatsSnapshot();
    const bufferedAheadMs = Number(playback && (playback.deadlineBufferedAheadMs ?? playback.bufferedAheadMs));
    const playbackDeadlineAtRisk = !Number.isFinite(bufferedAheadMs)
      || bufferedAheadMs <= this.meshRepairTimeoutMs + MESH_REPAIR_BUFFER_RESERVE_MS;
    const playbackBondingAtRisk = Number.isFinite(bufferedAheadMs)
      && bufferedAheadMs >= 0
      && bufferedAheadMs <= this.meshRepairTimeoutMs + MESH_REPAIR_BUFFER_RESERVE_MS;
    if (
      !force
      && primaryAgeMs < Math.min(
        this.meshStandbyRefillMinStaleMs,
        MESH_STANDBY_REFILL_DEADLINE_MIN_STALE_MS
      )
      && !playbackBondingAtRisk
    ) {
      // Keep healthy-buffer playback single-source. Once the reserve is
      // critically low, however, a fresh-but-under-capacity active path is not
      // enough: stripe adjacent exact ranges across warm standbys so their
      // combined delivery can refill playback before it freezes.
      return false;
    }
    if (
      !force
      && primaryAgeMs < this.meshStandbyRefillMinStaleMs
      && !playbackDeadlineAtRisk
    ) {
      return false;
    }
    const routeTransitionDeadlineAtRisk =
      primaryAgeMs + this.meshRepairTimeoutMs >= this.meshStandbyFastFailoverMs;
    if (!force && !playbackDeadlineAtRisk && !routeTransitionDeadlineAtRisk) {
      return false;
    }
    // A disposable live lane keeps new media moving while exact ranges repair
    // on the dedicated bounded-lifetime channel. Keep those repairs in short,
    // independently
    // schedulable windows even at the playback deadline: a full-range burst
    // can fill a repair channel with stale work, consume the shared SCTP
    // congestion window, and starve the very live lane it is meant to protect.
    // The ordinary single-channel path retains its larger emergency refill.
    const refillRange = playbackBondingAtRisk && !this.meshDisposableLiveLaneEnabled
      && this.meshDeliveryState?.state !== "deficit"
      && !pendingTransitionPeer
      ? this.meshRepairMaxRange
      : this.meshRepairWindowSize;
    let endSequence = Math.min(
      availableEndSequence,
      startSequence + refillRange - 1
    );
    for (let sequence = startSequence + 1; sequence <= endSequence; sequence += 1) {
      if (coveredThrough(sequence) !== null) {
        endSequence = sequence - 1;
        break;
      }
    }
    const requested = this._requestMeshRepair(
      liveness.segmentId,
      startSequence,
      endSequence,
      {
        proactive: true,
        preferredPeerId: liveness.peerId,
        noHedge: activeProactiveRanges.length > 0,
        timeoutMs: playbackBondingAtRisk
          ? Math.max(this.meshRepairTimeoutMs, MESH_STANDBY_BONDED_REFILL_TIMEOUT_MS)
          : this.meshRepairTimeoutMs
      }
    );
    if (!requested) {
      return false;
    }
    this.stats.meshStandbyRefillRequestsSent += 1;
    const bonded = playbackBondingAtRisk && maxParallelRanges > 1;
    if (bonded) {
      this.stats.meshStandbyBondedRefillRequests += 1;
    }
    this.stats.meshStandbyRefillLastAt = now;
    this.stats.meshStandbyRefillLastRange = {
      peerId: liveness.peerId,
      segmentId: toSafeInteger(liveness.segmentId),
      startSequence,
      endSequence,
      primaryAgeMs,
      bonded,
      bufferedAheadMs: Number.isFinite(bufferedAheadMs)
        ? Math.max(0, Math.round(bufferedAheadMs))
        : null,
      requestedAt: now
    };
    this.emitter.emit("mesh-standby-refill-requested", {
      ...this.stats.meshStandbyRefillLastRange
    });
    return true;
  }

  _requestMeshTopologyRefill(liveness, now = Date.now()) {
    if (
      !liveness
      || !this.meshTopologyRefillPendingPeerIds.has(liveness.peerId)
      || !this._maybeRequestMeshStandbyRefill(liveness, now, { force: true })
    ) {
      return false;
    }
    this.meshTopologyRefillPendingPeerIds.delete(liveness.peerId);
    this.stats.meshTopologyRefillRequestsSent += 1;
    return true;
  }

  _handleMeshStandbyBeacon(peerId, beacon, now = Date.now()) {
    const pendingTransitionPeer = Boolean(
      this.meshPendingUpstreamTransition
      && this.meshPendingUpstreamTransition.newUpstreamPeerId === peerId
    );
    if (
      !beacon
      || (
        !this.meshAssignedStandbyUpstreamPeerIds.has(peerId)
        && !pendingTransitionPeer
      )
      || (
        peerId === this.meshAssignedUpstreamPeerId
        && !pendingTransitionPeer
      )
    ) {
      this.stats.meshStandbyBeaconRejected += 1;
      return false;
    }
    const previous = this.meshStandbyLivenessByPeer.get(peerId) || null;
    if (
      previous
      && previous.peerId === peerId
      && previous.segmentId === beacon.segmentId
      && beacon.sequence < previous.sequence
    ) {
      this.stats.meshStandbyBeaconRejected += 1;
      return false;
    }
    const advanced = Boolean(
      !previous
      || previous.peerId !== peerId
      || previous.segmentId !== beacon.segmentId
      || beacon.sequence > previous.sequence
    );
    const consecutiveAdvances = advanced
      ? Number(
          previous
          && previous.peerId === peerId
          && previous.segmentId === beacon.segmentId
            ? previous.consecutiveAdvances
            : 0
        ) + 1
      : Number(previous && previous.consecutiveAdvances || 0);
    const liveness = {
      peerId,
      segmentId: toSafeInteger(beacon.segmentId),
      sequence: toUint32(beacon.sequence),
      consecutiveAdvances,
      receivedAt: now
    };
    this.meshStandbyLivenessByPeer.set(peerId, liveness);
    this.meshStandbyLiveness = pendingTransitionPeer
      ? liveness
      : this._meshBestStandbyLiveness(now);
    this.stats.meshStandbyBeaconsReceived += 1;
    if (advanced) {
      this.stats.meshStandbyBeaconAdvances += 1;
    }
    const topologyRefillRequested = this._requestMeshTopologyRefill(liveness, now);
    // Exact topology refill and bounded live assist address different parts of
    // the same deadline: refill restores the existing gap while assist keeps
    // new signed chunks arriving. Running them together prevents the live head
    // from outrunning a low-buffer receiver during a replan.
    const liveAssistActive = this._advanceMeshLiveAssist(now);
    if (!topologyRefillRequested && !liveAssistActive) {
      // A prepared replacement must finish bounded catch-up even while the old
      // path stays fresh. Waiting for the relay's prepare retry can deliver
      // fewer chunks per second than the live source produces and never commit.
      this._maybeRequestMeshStandbyRefill(liveness, now, {
        force: pendingTransitionPeer && advanced && !this.meshPendingUpstreamTransition.ackSent
      });
    }
    if (
      (this.meshStandbyLiveness?.peerId === peerId || pendingTransitionPeer)
      &&
      this._meshStandbyFastEvidence(now)
      && now - toSafeInteger(this.stats.meshStandbyFastFailoverLastAt) >= 1000
    ) {
      // The report itself is what counts; _maybeSendMeshRouteHealth owns the
      // counter so a periodic tick that carries the evidence first is recorded
      // too. Beacons arrive every 500 ms and health ticks every 2 s, both gated
      // on the same staleness threshold, so either can be the one that arms it.
      this._maybeSendMeshRouteHealth(now, true);
      this.emitter.emit("mesh-standby-fast-failover", {
        peerId,
        segmentId: beacon.segmentId,
        sequence: beacon.sequence,
        aheadBy: this._meshStandbyAheadBy(),
        primaryAgeMs: now - this.lastChunkAt
      });
    }
    return true;
  }

  _sendMeshStandbyBeaconToPeer(
    peerId,
    entry,
    segmentId,
    sequence,
    now = Date.now(),
    options = {}
  ) {
    const frame = encodeMeshStandbyBeacon(segmentId, sequence);
    const channel = entry && entry.channel;
    if (
      !entry
      || entry.direction !== "outbound"
      || !entry.standbyOnly
      || !entry.remoteMeshStandbyBeacon
      || !channel
      || channel.readyState !== "open"
      || Number(channel.bufferedAmount || 0) + frame.byteLength > this.meshMaxBufferedAmount
      || (
        options.force !== true
        && toSafeInteger(entry.lastStandbyBeaconAt) > 0
        && now - toSafeInteger(entry.lastStandbyBeaconAt) < this.meshStandbyBeaconIntervalMs
      )
    ) {
      return false;
    }
    try {
      channel.send(frame);
      entry.lastStandbyBeaconAt = now;
      entry.lastStandbyBeaconSequence = toUint32(sequence);
      this.stats.meshStandbyBeaconsSent += 1;
      this.stats.meshStandbyBeaconBytesSent += frame.byteLength;
      return true;
    } catch {
      this.stats.meshStandbyBeaconRejected += 1;
      return false;
    }
  }

  _sendMeshStandbyBeacons(segmentId, sequence, now = Date.now()) {
    if (!this.meshEnabled || !this.meshForwardingEnabled) {
      return 0;
    }
    let sent = 0;
    for (const peerId of this.meshAssignedStandbyDownstreamPeerIds) {
      const entry = this.peerConnections.get(peerId);
      if (this._sendMeshStandbyBeaconToPeer(
        peerId,
        entry,
        segmentId,
        sequence,
        now
      )) {
        sent += 1;
      }
    }
    return sent;
  }

  _sendMeshRouteTransitionAck(transition) {
    if (!transition) {
      return false;
    }
    const sent = this._sendSignal({
      type: "mesh-route-transition-ack",
      transitionId: transition.transitionId,
      topologyEpoch: transition.topologyEpoch,
      newUpstreamPeerId: transition.newUpstreamPeerId,
      mediaReceived: true
    });
    transition.ackSent = sent;
    if (sent) {
      this.stats.meshRouteTransitionAcksSent += 1;
    } else {
      this.stats.meshRouteTransitionAckSendFailures += 1;
    }
    return sent;
  }

  _maybeAcknowledgeMeshRouteTransition(attribution) {
    const transition = this.meshPendingUpstreamTransition;
    const source = normalizeFrameSource(attribution, this.defaultSourcePathType);
    if (
      !transition
      || transition.ackSent
      || source.pathType !== "peer-datachannel"
      || source.sourcePeerId !== transition.newUpstreamPeerId
      || this.meshTopologyEpoch !== transition.topologyEpoch
    ) {
      return false;
    }
    const transitionLiveness = this.meshStandbyLivenessByPeer.get(
      transition.newUpstreamPeerId
    );
    const maxCommitCatchUp = Math.min(
      this.meshRepairMaxRange,
      this.meshRepairWindowSize
    );
    if (
      this.signingEnabled
      && this.meshStandbyRefillEnabled
      && transitionLiveness
      && this._meshStandbyAheadBy(transitionLiveness) > maxCommitCatchUp
    ) {
      // A verified repair chunk proves the lane works, but a replacement that
      // is still more than one proactive refill window ahead is not ready for
      // cutover. Committing earlier turns every new live chunk into more held
      // repair backlog and can drain playback while the viewer catches up.
      // Exact-zero catch-up is unnecessary; the final short tail remains
      // bounded while live delivery starts.
      return false;
    }
    transition.mediaAccepted = true;
    return this._sendMeshRouteTransitionAck(transition);
  }

  _sampleMeshDelivery(now = performance.now()) {
    // This is receiver-observed accepted media, not a transport capacity estimate.
    // Keep one bounded sample per assigned signed stream/parent/playback generation.
    if (!this.meshEnabled || !this.signingEnabled || this.sharedPlayback
      || this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
      this.meshDeliverySample = null;
      this.meshDeliveryState = null;
      return null;
    }
    const p = this._playbackStatsSnapshot();
    if (!p || p.paused !== false || p.recovering || p.startupBuffering
      || p.waitingForInitSegment || p.queuedBytes > 0
      || !Number.isFinite(p.currentTime) || !Number.isFinite(p.bufferedAheadMs)) {
      this.meshDeliverySample = null;
      this.meshDeliveryState = null;
      return null;
    }
    const parent = this.meshAssignedUpstreamPeerId;
    const entry = this.peerConnections.get(parent);
    // Contiguous playback reserve stops at a timeline gap even when later
    // media keeps arriving. Measure delivery at the furthest buffered edge;
    // keep the contiguous reserve below for playback urgency.
    let mediaEndMs = p.currentTime * 1000 + p.bufferedAheadMs;
    for (const range of p.bufferedRanges || []) {
      if (Number.isFinite(range.end)) mediaEndMs = Math.max(mediaEndMs, range.end * 1000);
    }
    const sample = { at: now, parent, segment: this.signingSegmentId,
      generation: p.playbackGeneration, timeMs: p.currentTime * 1000,
      bufferMs: p.bufferedAheadMs, mediaEndMs, acceptedBytes: this.stats.bytesReceived,
      parentAcceptedBytes: toSafeInteger(entry?.acceptedMediaBytes),
      rate: Number(p.playbackRate) || 1 };
    const previous = this.meshDeliverySample;
    if (previous && now - previous.at < 1000) return this.meshDeliveryState;
    this.meshDeliverySample = sample;
    const elapsedMs = previous ? now - previous.at : 0;
    const playedMs = previous ? sample.timeMs - previous.timeMs : 0;
    const acceptedBytes = previous ? sample.acceptedBytes - previous.acceptedBytes : 0;
    const comparable = previous && parent && previous.parent === parent
      && previous.segment === sample.segment && previous.generation === sample.generation
      && elapsedMs >= 1000 && elapsedMs <= 10000 && acceptedBytes >= 0
      // Exclude seeks, backwards time and deliberate pauses/slowdown changes.
      && playedMs >= 0 && playedMs <= elapsedMs * Math.max(previous.rate, sample.rate) + 250;
    if (!comparable) {
      this.meshDeliveryState = null;
      return null;
    }
    const deliveredMs = Math.max(0, sample.mediaEndMs - previous.mediaEndMs);
    const deliveryRatio = Math.min(10, deliveredMs / elapsedMs);
    const reserveMs = Math.min(3000, Math.max(750, this.playbackStartupBufferTargetMs * 0.7));
    // The playback controller may slow consumption enough to flatten a low
    // reserve. Delivery below wall-clock production still cannot rebuild it.
    const deficit = sample.bufferMs < reserveMs && deliveryRatio < 0.85;
    const consecutiveDeficit = deficit
      ? Math.min(10, (this.meshDeliveryState?.consecutiveDeficit || 0) + 1) : 0;
    const state = consecutiveDeficit >= 2 ? "deficit" : deficit ? "observing" : "normal";
    const priorState = this.meshDeliveryState?.state;
    this.meshDeliveryState = {
      state, windowMs: Math.round(elapsedMs), consecutiveDeficit,
      bufferedAheadMs: Math.round(sample.bufferMs), deliveryRatio,
      acceptedMediaBps: Math.round(acceptedBytes * 8000 / elapsedMs),
      upstreamAcceptedMediaBps: Math.round(Math.max(0,
        sample.parentAcceptedBytes - previous.parentAcceptedBytes) * 8000 / elapsedMs)
    };
    if (state !== priorState) this.emitter.emit("mesh-delivery-state", { ...this.meshDeliveryState });
    return this.meshDeliveryState;
  }

  _maybeSendMeshRouteHealth(now = Date.now(), force = false) {
    if (
      this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || !this.meshAssignedUpstreamPeerId
      || !isWebSocketOpen(this.ws)
    ) {
      return false;
    }
    if (this.meshRouteHealthTopologyGraceUntil) {
      if (now < this.meshRouteHealthTopologyGraceUntil) {
        if (force) {
          this.stats.meshRouteHealthTopologyGraceSkips += 1;
        }
        return false;
      }
      this.meshRouteHealthTopologyGraceUntil = 0;
    }
    if (!force && this.lastMeshRouteHealthAt && now - this.lastMeshRouteHealthAt < this.meshRouteHealthIntervalMs) {
      return false;
    }
    const delivery = this._sampleMeshDelivery();
    let meshOutboundOpenPeers = 0;
    let meshOutboundCurrentMaxBufferedAmount = 0;
    let meshOutboundAvailableBitrateBps = null;
    let meshOutboundAvailableBitrateSamples = 0;
    let meshOutboundDeliveryAckPeers = 0;
    let meshOutboundDeliveryAckFreshPeers = 0;
    let meshOutboundDeliveryAckStalePeers = 0;
    let meshOutboundAcknowledgedBytes = 0;
    let meshOutboundUnacknowledgedBytes = 0;
    let meshOutboundUnacknowledgedFloorBytes = 0;
    const deliveryAckEntries = [];
    let meshOutboundMinAcknowledgedBitrateBps = null;
    let meshOutboundRepairActivePeers = 0;
    for (const [peerId, entry] of this.peerConnections.entries()) {
      if (!entry || entry.direction !== "outbound" || !entry.channel) {
        continue;
      }
      if (entry.channel.readyState === "open") {
        meshOutboundOpenPeers += 1;
      }
      meshOutboundCurrentMaxBufferedAmount = Math.max(
        meshOutboundCurrentMaxBufferedAmount,
        meshPeerBufferedAmount(entry)
      );
      // Refresh outbound candidate-pair diagnostics at the route-health cadence.
      // Incoming media already refreshes inbound entries; without this, a pure
      // forwarding connection retains only its connection-setup snapshot.
      scheduleMeshPeerRtcStatsSnapshot(entry);
      const candidatePair = entry.iceDiagnostics && entry.iceDiagnostics.selectedCandidatePair;
      const availableOutgoingBitrateBps = finiteBitrateOrNull(
        candidatePair && candidatePair.availableOutgoingBitrateBps
      );
      if (
        this.meshAssignedDownstreamPeerIds.has(peerId)
        && entry.channel.readyState === "open"
        && availableOutgoingBitrateBps !== null
      ) {
        meshOutboundAvailableBitrateSamples += 1;
        meshOutboundAvailableBitrateBps = meshOutboundAvailableBitrateBps === null
          ? availableOutgoingBitrateBps
          : Math.min(meshOutboundAvailableBitrateBps, availableOutgoingBitrateBps);
      }
      if (
        this.meshAssignedDownstreamPeerIds.has(peerId)
        && entry.channel.readyState === "open"
        && (entry.remoteMeshDeliveryAck || entry.deliveryAckSupported)
      ) {
        meshOutboundDeliveryAckPeers += 1;
        const acknowledgedBytes = Math.min(
          toSafeInteger(entry.bytesSent),
          toSafeInteger(entry.acknowledgedBytes)
        );
        meshOutboundAcknowledgedBytes += acknowledgedBytes;
        const unacknowledgedBytes = Math.max(0, toSafeInteger(entry.bytesSent) - acknowledgedBytes);
        meshOutboundUnacknowledgedBytes += unacknowledgedBytes;
        // Compare backlog that survives ACKs, rather than the arbitrary point
        // within a chunk burst at which this report happens to be sampled.
        meshOutboundUnacknowledgedFloorBytes += Math.min(
          entry.routeHealthUnacknowledgedFloorBytes ?? unacknowledgedBytes,
          unacknowledgedBytes
        );
        deliveryAckEntries.push([entry, unacknowledgedBytes]);
        const ackAgeMs = ageMs(entry.lastDeliveryAckAt, now);
        if (ackAgeMs !== null && ackAgeMs <= this.meshDeliveryAckStaleMs) {
          meshOutboundDeliveryAckFreshPeers += 1;
        } else if (
          entry.firstSendAt
          && now - entry.firstSendAt >= this.meshDeliveryAckStaleMs
        ) {
          meshOutboundDeliveryAckStalePeers += 1;
        }
        const acknowledgedBitrateBps = finiteBitrateOrNull(entry.acknowledgedBitrateBps);
        if (acknowledgedBitrateBps !== null) {
          meshOutboundMinAcknowledgedBitrateBps = meshOutboundMinAcknowledgedBitrateBps === null
            ? acknowledgedBitrateBps
            : Math.min(meshOutboundMinAcknowledgedBitrateBps, acknowledgedBitrateBps);
        }
      }
      if (
        this.meshAssignedDownstreamPeerIds.has(peerId)
        && entry.channel.readyState === "open"
        && toSafeInteger(entry.lastMeshRepairSendAt) > 0
        && now - toSafeInteger(entry.lastMeshRepairSendAt) <= this.meshDeliveryAckStaleMs
      ) {
        meshOutboundRepairActivePeers += 1;
      }
    }
    const meshOutboundMaxBufferedAmount = Math.max(
      meshOutboundCurrentMaxBufferedAmount,
      toSafeInteger(this.meshRouteHealthOutboundPeakBufferedAmount)
    );
    const standbyLiveness = this._meshBestStandbyLiveness(now)
      || this.meshStandbyLiveness;
    this.meshStandbyLiveness = standbyLiveness;
    const reportedStandbyUpstreamPeerId = String(
      standbyLiveness?.peerId || this.meshAssignedStandbyUpstreamPeerId || ""
    );
    const standbyEntry = reportedStandbyUpstreamPeerId
      ? this.peerConnections.get(reportedStandbyUpstreamPeerId)
      : null;
    const standbyUpstreamOpen = Boolean(
      standbyEntry
      && standbyEntry.direction === "inbound"
      && standbyEntry.channel
      && standbyEntry.channel.readyState === "open"
    );
    const standbyBeaconAgeMs = standbyLiveness
      ? Math.max(0, now - standbyLiveness.receivedAt)
      : null;
    const standbyAheadBy = this._meshStandbyAheadBy(standbyLiveness);
    const fastStandbyEvidence = this._meshStandbyFastEvidence(now);
    const sent = this._sendSignal({
      type: "mesh-route-health",
      topologyEpoch: this.meshTopologyEpoch,
      upstreamPeerId: this.meshAssignedUpstreamPeerId,
      standbyUpstreamPeerId: reportedStandbyUpstreamPeerId,
      standbyUpstreamOpen,
      standbyBeaconSegmentId: standbyLiveness ? standbyLiveness.segmentId : null,
      standbyBeaconSequence: standbyLiveness ? standbyLiveness.sequence : null,
      standbyBeaconAgeMs,
      standbyBeaconConsecutiveAdvances: standbyLiveness
        ? standbyLiveness.consecutiveAdvances
        : 0,
      standbyAheadBy,
      fastStandbyEvidence,
      delivery,
      lastSourcePeerId: String(this.stats.lastSourcePeerId || ""),
      lastSourcePathType: String(this.stats.lastSourcePathType || ""),
      chunksReceived: toSafeInteger(this.stats.chunksReceived),
      lastChunkAgeMs: this.lastChunkAt ? Math.max(0, now - this.lastChunkAt) : null,
      connectedAgeMs: this.stats.connectedAt ? Math.max(0, now - this.stats.connectedAt) : 0,
      meshOpenPeers: toSafeInteger(this.stats.meshOpenPeers),
      meshUpstreamUnreachableReports: toSafeInteger(this.stats.meshUpstreamUnreachableReports),
      meshFramesForwarded: toSafeInteger(this.stats.meshFramesForwarded),
      meshBytesForwarded: toSafeInteger(this.stats.meshBytesForwarded),
      meshFramesDropped: toSafeInteger(this.stats.meshFramesDropped),
      meshBytesDropped: toSafeInteger(this.stats.meshBytesDropped),
      meshBackpressureEvents: toSafeInteger(this.stats.meshBackpressureEvents),
      meshOutboundAssignedPeers: this.meshAssignedDownstreamPeerIds.size,
      meshOutboundOpenPeers,
      meshOutboundMaxBufferedAmount,
      meshOutboundAvailableBitrateBps,
      meshOutboundAvailableBitrateSamples,
      meshOutboundDeliveryAckPeers,
      meshOutboundDeliveryAckFreshPeers,
      meshOutboundDeliveryAckStalePeers,
      meshOutboundAcknowledgedBytes,
      meshOutboundUnacknowledgedBytes,
      meshOutboundUnacknowledgedFloorBytes,
      meshOutboundMinAcknowledgedBitrateBps,
      meshOutboundRepairActivePeers,
      meshDeliveryAckStaleMs: this.meshDeliveryAckStaleMs,
      meshMaxBufferedAmount: toSafeInteger(this.meshMaxBufferedAmount),
      errors: toSafeInteger(this.stats.errors)
    });
    this.lastMeshRouteHealthAt = now;
    if (sent) {
      for (const [entry, unacknowledgedBytes] of deliveryAckEntries) {
        entry.routeHealthUnacknowledgedFloorBytes = unacknowledgedBytes;
      }
      this.stats.meshRouteHealthReportsSent += 1;
      this.meshRouteHealthOutboundPeakBufferedAmount = meshOutboundCurrentMaxBufferedAmount;
      if (fastStandbyEvidence) {
        this.stats.meshStandbyFastFailoverReports += 1;
        this.stats.meshStandbyFastFailoverLastAt = now;
      }
    } else {
      this.stats.meshRouteHealthReportSendFailures += 1;
    }
    return sent;
  }

  _closeMeshPeers(options = {}) {
    this._cancelMeshLiveAssist("mesh-closed");
    this.meshLiveAssistAwaitingTopologyEpoch = 0;
    this.meshLiveAssistSourcePerformance.clear();
    clearMeshLiveAssistProviderLeases(this);
    this._clearMeshActiveRecovery();
    this._clearMeshUpstreamReachabilityWatchdog();
    this._clearMeshStandbyReachabilityWatchdogs();
    for (const timer of this.meshPeerReconnectTimers.values()) {
      clearTimeout(timer);
    }
    this.meshPeerReconnectTimers.clear();
    for (const entry of this.peerConnections.values()) {
      closePeerConnection(entry);
    }
    this.peerConnections.clear();
    this.meshAssignedUpstreamPeerId = "";
    this.meshAssignedStandbyUpstreamPeerId = "";
    this.meshAssignedStandbyUpstreamPeerIds.clear();
    this.meshStandbyLiveness = null;
    this.meshStandbyLivenessByPeer.clear();
    this.meshAssignedDownstreamPeerIds.clear();
    this.meshAssignedStandbyDownstreamPeerIds.clear();
    this.meshPendingDownstreamPeerIds.clear();
    this.meshPendingUpstreamTransition = null;
    clearTimeout(this.meshRouteCatchUpTimer);
    this.meshRouteCatchUpTimer = null;
    this.meshRouteHealthOutboundPeakBufferedAmount = 0;
    this.meshDeliverySample = null;
    this.meshDeliveryState = null;
    this.meshTopologyEpoch = 0;
    this.meshRelaySeedEligible = false;
    this.meshRelayFallbackEligible = false;
    this.meshTopologyDepth = null;
    this.meshTopologyUncovered = false;
    this.meshRelayRooted = false;
    this.meshRelaySeederCount = 0;
    this.meshKnownViewers.clear();
    this.meshPublisherPeerId = "";
    this.meshSourceRequestPendingUntil = 0;
    this.meshRelayFallbackActiveUntil = 0;
    this.meshRelayFallbackReason = "";
    this.meshRelayFallbackRecovered = false;
    this.meshRelayFallbackAwaitingHeader = false;
    this.meshRelayFallbackSawPeerFrame = false;
    this.meshRelayFallbackStopPending = false;
    this.stats.meshPeers = 0;
    this.stats.meshOpenPeers = 0;
    if (!options.preserveStartup) {
      this.lastHeaderFrame = null;
      this.lastInitFrames = [];
    }
  }

  _refreshMeshStats() {
    let open = 0;
    for (const entry of this.peerConnections.values()) {
      if (entry.channel && entry.channel.readyState === "open") {
        open += 1;
      }
    }
    this.stats.meshPeers = this.peerConnections.size;
    this.stats.meshOpenPeers = open;
  }

  _registerMeshViewer(peerId, role = "viewer") {
    if (!peerId || role !== "viewer" || peerId === this.peerId) {
      return;
    }
    const existing = this.meshKnownViewers.get(peerId) || {};
    this.meshKnownViewers.set(peerId, {
      role,
      firstSeenAt: existing.firstSeenAt || Date.now(),
      lastSeenAt: Date.now(),
      reconnectAttempts: toSafeInteger(existing.reconnectAttempts)
    });
  }

  _clearMeshPeerReconnectTimer(peerId) {
    const timer = this.meshPeerReconnectTimers.get(peerId);
    if (timer) {
      clearTimeout(timer);
      this.meshPeerReconnectTimers.delete(peerId);
    }
  }

  _scheduleMeshPeerReconnect(peerId, reason) {
    if (
      !this.meshEnabled
      || !this.meshForwardingEnabled
      || this.userClosed
      || !isWebSocketOpen(this.ws)
      || !peerId
      || this.peerConnections.has(peerId)
      || this.meshPeerReconnectTimers.has(peerId)
    ) {
      return false;
    }
    if (
      this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && !this.meshAssignedDownstreamPeerIds.has(peerId)
      && !this.meshAssignedStandbyDownstreamPeerIds.has(peerId)
      && !this.meshPendingDownstreamPeerIds.has(peerId)
    ) {
      return false;
    }
    const known = this.meshKnownViewers.get(peerId);
    if (!known || known.role !== "viewer") {
      return false;
    }
    known.reconnectAttempts = toSafeInteger(known.reconnectAttempts) + 1;
    if (
      this.meshMaxReconnectAttempts
      && known.reconnectAttempts > this.meshMaxReconnectAttempts
    ) {
      recordMeshPeerFailureEvent(this.stats, peerId, {
        peerId,
        direction: "outbound"
      }, "max-reconnect-attempts");
      this.emitter.emit("mesh-peer-failed", {
        peerId,
        reason,
        attempts: known.reconnectAttempts - 1
      });
      return false;
    }
    const delay = reconnectBackoffDelay(
      this.meshReconnectDelayMs,
      this.meshReconnectMaxDelayMs,
      known.reconnectAttempts
    );
    const timer = setTimeout(() => {
      this.meshPeerReconnectTimers.delete(peerId);
      if (
        !this.meshKnownViewers.has(peerId)
        || this.peerConnections.has(peerId)
        || (
          this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
          && !this.meshAssignedDownstreamPeerIds.has(peerId)
          && !this.meshAssignedStandbyDownstreamPeerIds.has(peerId)
          && !this.meshPendingDownstreamPeerIds.has(peerId)
        )
      ) {
        return;
      }
      this.stats.meshPeerReconnects += 1;
      void this._connectMeshViewer(peerId);
    }, delay);
    this.meshPeerReconnectTimers.set(peerId, timer);
    this.emitter.emit("mesh-peer-reconnecting", {
      peerId,
      reason,
      attempt: known.reconnectAttempts,
      delayMs: Math.round(delay)
    });
    return true;
  }

  _registerMeshPublisher(peerId, role = "publisher") {
    if (!peerId || role !== "publisher" || peerId === this.peerId) {
      return;
    }
    this.meshPublisherPeerId = peerId;
  }

  _shouldConnectMeshViewer(peerId) {
    if (
      !this.meshEnabled
      || !this.meshForwardingEnabled
      || !this.peerId
      || !peerId
      || peerId === this.peerId
      || this.peerConnections.has(peerId)
      || (this.meshMaxTotalPeers > 0 && meshParallelConnectionSlots(this) >= this.meshMaxTotalPeers)
      || !meshParallelBaseCapacity(this)
      || typeof RTCPeerConnection !== "function"
    ) {
      return false;
    }
    if (
      this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && !this.meshAssignedDownstreamPeerIds.has(peerId)
      && !this.meshAssignedStandbyDownstreamPeerIds.has(peerId)
      && !this.meshPendingDownstreamPeerIds.has(peerId)
    ) {
      return false;
    }
    if (
      this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && !shouldInitiateViewerMesh(this.peerId, peerId)
    ) {
      return false;
    }
    let outboundCount = 0;
    for (const entry of this.peerConnections.values()) {
      if (entry && entry.direction === "outbound") {
        outboundCount += 1;
      }
    }
    return outboundCount < this.meshForwardMaxPeers;
  }

  async _fillMeshPeerSlots() {
    if (!this.meshEnabled || !this.meshForwardingEnabled || this.userClosed) {
      return;
    }
    const candidates = this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      ? Array.from(new Set([
          ...this.meshAssignedDownstreamPeerIds,
          ...this.meshAssignedStandbyDownstreamPeerIds
        ])).map((peerId) => [peerId, this.meshKnownViewers.get(peerId)])
      : Array.from(this.meshKnownViewers.entries());
    for (const [peerId, known] of candidates) {
      if (
        !known
        || known.role !== "viewer"
        || this.peerConnections.has(peerId)
        || this.meshPeerReconnectTimers.has(peerId)
      ) {
        continue;
      }
      await this._connectMeshViewer(peerId);
    }
  }

  async _connectMeshViewer(peerId) {
    if (!this._shouldConnectMeshViewer(peerId)) {
      return;
    }

    let pc = null;
    let channel = null;
    try {
      pc = new RTCPeerConnection(this.rtcConfig);
      channel = pc.createDataChannel(MESH_MEDIA_CHANNEL_LABEL, { ordered: true });
      channel.binaryType = "arraybuffer";
      channel.bufferedAmountLowThreshold = this.meshBufferedAmountLowThreshold;
    } catch (error) {
      this.stats.meshPeerFailures += 1;
      recordSdkError(this, "viewer-mesh-outbound-setup-failed", error, { peerId, direction: "outbound" });
      recordMeshPeerFailureEvent(this.stats, peerId, {
        peerId,
        direction: "outbound"
      }, "setup-failed");
      this.emitter.emit("error", new Error(`Mesh viewer setup failed for ${peerId}: ${error.message || error}`));
      if (pc) {
        try {
          pc.close();
        } catch {
          // ignore
        }
      }
      this._scheduleMeshPeerReconnect(peerId, "setup-failed");
      return;
    }

    const entry = {
      pc,
      channel,
      liveChannel: null,
      repairChannel: null,
      exactRepairChannel: null,
      peerId,
      meshConnectionId: allocateMeshConnectionId(this, peerId),
      direction: "outbound",
      pendingCandidates: [],
      closed: false,
      startupSent: false,
      awaitingFreshSegment: true,
      startupSegmentGeneration: this.segmentGeneration,
      standbyOnly: this.meshAssignedStandbyDownstreamPeerIds.has(peerId)
        && !this.meshPendingDownstreamPeerIds.has(peerId)
        && !this.meshAssignedDownstreamPeerIds.has(peerId),
      framesSent: 0,
      bytesSent: 0,
      lastBackpressureAt: 0,
      maxBufferedAmount: 0,
      rtcConfigMode: "primary"
    };
    this.peerConnections.set(peerId, entry);
    this._refreshMeshStats();

    const removeForFailure = (reason) => {
      if (this.peerConnections.get(peerId) !== entry) {
        return;
      }
      if (reason && reason !== "channel-close") {
        this.stats.meshPeerFailures += 1;
      }
      this._removeMeshPeer(peerId, {
        reason,
        scheduleReconnect: true
      });
    };

    channel.addEventListener("open", () => {
      const known = this.meshKnownViewers.get(peerId);
      if (known) {
        known.reconnectAttempts = 0;
      }
      markMeshPeerRtcFallbackSucceeded(this, peerId, entry);
      entry.lastBackpressureAt = 0;
      scheduleMeshPeerRtcStatsSnapshot(entry);
      this._refreshMeshStats();
      if (entry.standbyOnly) {
        this.stats.meshStandbyConnectionsOpened += 1;
      }
      if (this.lastHeaderFrame && this.lastInitFrames.length > 0) {
        if (!entry.standbyOnly) {
          entry.awaitingFreshSegment = false;
          this._sendMeshStartupFrames(peerId, entry);
        }
      } else if (this.segmentGeneration > entry.startupSegmentGeneration) {
        entry.awaitingFreshSegment = false;
      }
      this.emitter.emit("mesh-peer-open", { peerId });
    });
    channel.addEventListener("bufferedamountlow", () => {
      entry.lastBackpressureAt = 0;
      this.emitter.emit("mesh-peer-drain", {
        peerId,
        bufferedAmount: Number(channel.bufferedAmount || 0)
      });
    });
    channel.addEventListener("close", () => {
      removeForFailure("channel-close");
      this.emitter.emit("mesh-peer-closed", { peerId });
    });
    channel.addEventListener("error", () => {
      removeForFailure("channel-error");
    });
    channel.addEventListener("message", (messageEvent) => {
      void handleMeshControlMessage(this, peerId, entry, messageEvent.data);
    });
    pc.addEventListener("icecandidate", (event) => {
      if (event.candidate) {
        recordMeshPeerIceCandidate(entry, "local", event.candidate);
        this._sendSignal({
          type: "signal",
          to: peerId,
          data: {
            candidate: event.candidate.toJSON(),
            connectionId: entry.meshConnectionId,
            capabilities: meshCapabilityPayload(this)
          }
        });
      }
    });
    const handleConnectionState = () => {
      const state = pc.connectionState || pc.iceConnectionState;
      scheduleMeshPeerRtcStatsSnapshot(entry);
      if (state === "failed" || state === "closed") {
        removeForFailure(`connection-${state}`);
        return;
      }
      if (state === "disconnected") {
        this._refreshMeshStats();
      }
    };
    pc.addEventListener("connectionstatechange", handleConnectionState);
    pc.addEventListener("iceconnectionstatechange", handleConnectionState);

    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      this._sendSignal({
        type: "signal",
        to: peerId,
        data: {
          description: pc.localDescription ? pc.localDescription.toJSON() : offer,
          connectionId: entry.meshConnectionId,
          capabilities: meshCapabilityPayload(this)
        }
      });
      scheduleMeshPeerRtcFallback(this, peerId, entry, "connect-timeout");
    } catch (error) {
      this.stats.meshPeerFailures += 1;
      recordSdkError(this, "viewer-mesh-outbound-offer-failed", error, { peerId, direction: "outbound" });
      this.emitter.emit("error", new Error(`Mesh viewer offer failed for ${peerId}: ${error.message || error}`));
      this._removeMeshPeer(peerId, {
        reason: "offer-failed"
      });
    }
  }

  _sendMeshChannelFramesAtomic(peerId, entry, frames, options = {}) {
    if (!Array.isArray(frames) || frames.length < 1) {
      return false;
    }
    if (!options.repair && meshResumeSkipsPair(this, entry, frames)) return true;
    if (frames.length === 1) {
      return this._sendMeshChannelFrame(peerId, entry, frames[0], options);
    }
    if (options.repair) {
      const repairResult = options.reliableExact
        ? trySendMeshExactRepairPair(
            this,
            peerId,
            entry,
            frames,
            { ...options, forwarding: true }
          )
        : trySendMeshBoundedRepairPair(
        this,
        peerId,
        entry,
        frames,
        { ...options, forwarding: true }
      );
      if (repairResult !== null) {
        return repairResult;
      }
    }
    const liveAssist = options.repair
      ? null
      : meshLiveAssistSendDecision(this, entry, frames);
    if (options.liveAssistOnly && !liveAssist) {
      return false;
    }
    if (liveAssist && !liveAssist.assigned) {
      this.stats.meshLiveAssistPairsSkipped += 1;
      return true;
    }
    // Critical catch-up uses a dedicated unordered, bounded-lifetime stream
    // when both peers support live assist. Exact repair uses a separate
    // reliable stream above, with the ordered media channel as compatibility
    // fallback for peers that do not advertise it.
    const boundedRepairLiveAssist = Boolean(
      liveAssist && meshLiveAssistUsesBoundedRepairChannel(liveAssist.modulus)
    );
    if (boundedRepairLiveAssist) {
      const repairResult = trySendMeshBoundedRepairPair(
        this,
        peerId,
        entry,
        frames,
        { ...options, forwarding: true }
      );
      if (repairResult !== null) {
        if (repairResult) {
          this.stats.meshLiveAssistPairsSent += 1;
          this.stats.meshLiveAssistBoundedRepairPairsSent += 1;
          this.stats.meshLiveAssistLastPlanId = liveAssist.planId;
          this.stats.meshLiveAssistLastSequenceSent = liveAssist.sequence;
        } else {
          this.stats.meshLiveAssistSendFailures += 1;
        }
        return repairResult;
      }
    }
    const liveResult = boundedRepairLiveAssist
      ? null
      : trySendMeshDisposableLivePair(this, peerId, entry, frames, {
          ...options,
          forwarding: true,
          liveAssist: Boolean(liveAssist)
        });
    if (liveAssist && liveResult === true) {
      this.stats.meshLiveAssistPairsSent += 1;
      this.stats.meshLiveAssistLastPlanId = liveAssist.planId;
      this.stats.meshLiveAssistLastSequenceSent = liveAssist.sequence;
    }
    if (liveResult !== null) {
      return liveResult;
    }
    if (
      !boundedRepairLiveAssist
      && (options.liveAssistOnly || (liveAssist && liveAssist.role === MESH_LIVE_ASSIST_ROLE_ASSIST))
    ) {
      this.stats.meshLiveAssistSendFailures += 1;
      return false;
    }
    if (liveAssist) {
      if (boundedRepairLiveAssist) {
        this.stats.meshLiveAssistBoundedRepairPairsSent += 1;
      } else {
        this.stats.meshLiveAssistOrderedFallbackPairs += 1;
      }
    }
    const channel = meshMediaChannel(entry);
    if (
      !entry
      || entry.closed
      || entry.direction !== "outbound"
      || !channel
      || channel.readyState !== "open"
    ) {
      return false;
    }
    let fallbackFrames = frames;
    if (boundedRepairLiveAssist) {
      try {
        fallbackFrames = [encodeMeshDisposableLiveEnvelope(frames[0], frames[1])];
      } catch (error) {
        this.stats.meshLiveAssistSendFailures += 1;
        recordSdkError(this, "viewer-mesh-live-assist-envelope-failed", error, { peerId });
        return false;
      }
    }
    const now = Date.now();
    const bufferedAmount = Number(channel.bufferedAmount || 0);
    const sendBytes = meshDataChannelBatchBytes(this, entry, fallbackFrames);
    const projectedBufferedAmount = bufferedAmount + sendBytes;
    if (!options.repair && !liveAssist
      && deferMeshLivePairForBackpressure(this, peerId, entry, frames, sendBytes)) return false;
    if (projectedBufferedAmount > this.meshMaxBufferedAmount || meshParallelSendFull(this, entry, sendBytes)) {
      const droppedBytes = fallbackFrames.reduce(
        (sum, frame) => sum + toUint8(frame).byteLength,
        0
      );
      this.stats.meshBackpressureEvents += 1;
      this.stats.meshFramesDropped += fallbackFrames.length;
      this.stats.meshBytesDropped += droppedBytes;
      recordMeshPeerDrop(entry, droppedBytes, "backpressure", now);
      if (!entry.lastBackpressureAt) {
        entry.lastBackpressureAt = now;
      }
      this.emitter.emit("mesh-backpressure", {
        peerId,
        bufferedAmount,
        projectedBufferedAmount,
        maxBufferedAmount: this.meshMaxBufferedAmount
      });
      if (
        this.meshBackpressureCloseMs > 0
        && now - entry.lastBackpressureAt >= this.meshBackpressureCloseMs
      ) {
        this._removeMeshPeer(peerId, {
          reason: "backpressure-timeout"
        });
      }
      return false;
    }
    for (const frame of fallbackFrames) {
      if (!this._sendMeshChannelFrame(peerId, entry, frame, options)) {
        return false;
      }
    }
    if (liveAssist) {
      this.stats.meshLiveAssistPairsSent += 1;
      this.stats.meshLiveAssistLastPlanId = liveAssist.planId;
      this.stats.meshLiveAssistLastSequenceSent = liveAssist.sequence;
    }
    return true;
  }

  _sendMeshChannelFrame(peerId, entry, frame, options = {}) {
    if (!entry || entry.closed || entry.direction !== "outbound") {
      return false;
    }
    const channel = meshMediaChannel(entry);
    if (!channel || channel.readyState !== "open") {
      return false;
    }
    const startupPending = !entry.startupSent;
    if (startupPending && !options.repair) {
      if (
        entry.awaitingFreshSegment
        && this.lastHeaderFrame
        && this.lastInitFrames.length > 0
      ) {
        entry.awaitingFreshSegment = false;
      }
      if (entry.awaitingFreshSegment) {
        return false;
      } else {
        this._sendMeshStartupFrames(peerId, entry);
        if (!entry.startupSent) {
          return false;
        }
        if (this._isMeshStartupFrame(frame)) {
          return true;
        }
      }
    }

    const bytes = toUint8(frame);
    let channelFrames = null;
    try {
      channelFrames = meshDataChannelFrames(this, entry, bytes);
    } catch (error) {
      recordSdkError(this, "viewer-mesh-forward-fragmentation-failed", error, { peerId, direction: "outbound" });
      this.stats.meshFragmentationFailures += 1;
      this.stats.meshFramesDropped += 1;
      this.stats.meshBytesDropped += bytes.byteLength;
      recordMeshPeerDrop(entry, bytes.byteLength, "fragmentation-failed", Date.now());
      this.emitter.emit("error", new Error(`Mesh forward fragmentation failed for ${peerId}: ${error.message || error}`));
      return false;
    }
    const sendBytes = channelFrames.reduce((sum, item) => sum + item.byteLength, 0);
    const now = Date.now();
    const bufferedAmount = Number(channel.bufferedAmount || 0);
    const projectedBufferedAmount = bufferedAmount + sendBytes;
    this.meshRouteHealthOutboundPeakBufferedAmount = Math.max(
      this.meshRouteHealthOutboundPeakBufferedAmount,
      projectedBufferedAmount
    );
    entry.maxBufferedAmount = Math.max(entry.maxBufferedAmount || 0, projectedBufferedAmount);
    this.stats.meshMaxBufferedAmount = Math.max(this.stats.meshMaxBufferedAmount || 0, entry.maxBufferedAmount);

    if (projectedBufferedAmount > this.meshMaxBufferedAmount || meshParallelSendFull(this, entry, sendBytes)) {
      this.stats.meshBackpressureEvents += 1;
      this.stats.meshFramesDropped += 1;
      this.stats.meshBytesDropped += bytes.byteLength;
      recordMeshPeerDrop(entry, bytes.byteLength, "backpressure", now);
      if (!entry.lastBackpressureAt) {
        entry.lastBackpressureAt = now;
      }
      this.emitter.emit("mesh-backpressure", {
        peerId,
        bufferedAmount,
        projectedBufferedAmount,
        maxBufferedAmount: this.meshMaxBufferedAmount
      });
      if (
        this.meshBackpressureCloseMs > 0
        && now - entry.lastBackpressureAt >= this.meshBackpressureCloseMs
      ) {
        this._removeMeshPeer(peerId, {
          reason: "backpressure-timeout"
        });
      }
      return false;
    }

    if (bufferedAmount <= this.meshBufferedAmountLowThreshold) {
      entry.lastBackpressureAt = 0;
    }

    if (!takeMeshSeederBytes(this, sendBytes)) return false;
    try {
      for (let i = 0; i < channelFrames.length; i += 1) {
        channel.send(channelFrames[i]);
      }
      entry.framesSent = (entry.framesSent || 0) + channelFrames.length;
      entry.bytesSent = (entry.bytesSent || 0) + sendBytes;
      entry.firstSendAt = entry.firstSendAt || now;
      entry.lastSendAt = now;
      if (options.repair) {
        entry.lastMeshRepairSendAt = now;
      }
      this.stats.meshFramesForwarded += channelFrames.length;
      this.stats.meshBytesForwarded += sendBytes;
      if (channelFrames.length > 1) {
        this.stats.meshFramesFragmented += 1;
        this.stats.meshFragmentsSent += channelFrames.length;
        this.stats.meshFragmentBytesSent += sendBytes;
      }
      return true;
    } catch (error) {
      recordSdkError(this, "viewer-mesh-forward-send-failed", error, { peerId, direction: "outbound" });
      this.stats.meshPeerFailures += 1;
      this.stats.meshFramesDropped += 1;
      this.stats.meshBytesDropped += bytes.byteLength;
      recordMeshPeerDrop(entry, bytes.byteLength, "send-failed", Date.now());
      this.emitter.emit("error", new Error(`Mesh forward failed for ${peerId}: ${error.message || error}`));
      this._removeMeshPeer(peerId, {
        reason: "send-failed"
      });
      return false;
    }
  }

  _queueMeshChannelMessage(peerId, entry, data) {
    return this._queueMeshIngress(peerId, entry, data, false);
  }

  _queueMeshDisposableLiveChannelMessage(peerId, entry, data) {
    return this._queueMeshIngress(peerId, entry, data, true);
  }

  _queueMeshIngress(peerId, entry, data, disposable) {
    if (!entry || entry.closed) {
      return Promise.resolve();
    }
    let release;
    try {
      release = this._reserveIngress(this.meshIngress, data);
    } catch (error) {
      // Retire the overflowing source and use the existing peer-repair path;
      // dropping individual signed frames while continuing would lose pairing.
      this._removeMeshPeer(peerId, { reason: "ingress-overflow" });
      entry.closed = true;
      recordSdkError(this, "viewer-mesh-ingress-overflow", error, { peerId });
      this.emitter.emit("error", error);
      return Promise.resolve();
    }
    const previous = entry.meshMessageProcessingPromise || Promise.resolve();
    const next = previous.then(() => {
      if (entry.closed) return;
      return disposable
        ? this._handleMeshDisposableLiveChannelMessage(peerId, entry, data)
        : this._handleMeshChannelMessage(peerId, entry, data);
    }).finally(release);
    const settled = next.catch((error) => {
      recordSdkError(this, disposable ? "viewer-mesh-disposable-live-processing-failed"
        : "viewer-mesh-channel-message-processing-failed", error, { peerId });
      this.emitter.emit("error", error);
    });
    entry.meshMessageProcessingPromise = settled;
    return settled;
  }

  _updateMeshDisposableLivePendingStats(entry) {
    let pendingPairs = 0;
    let pendingBytes = 0;
    const entries = this.peerConnections && typeof this.peerConnections.values === "function"
      ? this.peerConnections.values()
      : [entry];
    for (const peerEntry of entries) {
      if (peerEntry && peerEntry.meshDisposableLivePendingPairs instanceof Map) {
        pendingPairs += peerEntry.meshDisposableLivePendingPairs.size;
        pendingBytes += Math.max(0, toSafeInteger(peerEntry.meshDisposableLivePendingBytes));
      }
    }
    this.stats.meshDisposableLivePendingPairs = pendingPairs;
    this.stats.meshDisposableLivePendingBytes = pendingBytes;
    this.stats.meshDisposableLiveMaxPendingPairs = Math.max(
      toSafeInteger(this.stats.meshDisposableLiveMaxPendingPairs),
      pendingPairs
    );
    this.stats.meshDisposableLiveMaxPendingBytes = Math.max(
      toSafeInteger(this.stats.meshDisposableLiveMaxPendingBytes),
      pendingBytes
    );
  }

  _takeMeshDisposableLivePendingPair(entry, key) {
    if (!entry || !(entry.meshDisposableLivePendingPairs instanceof Map)) {
      return null;
    }
    const pending = entry.meshDisposableLivePendingPairs.get(key) || null;
    if (!pending) {
      return null;
    }
    entry.meshDisposableLivePendingPairs.delete(key);
    entry.meshDisposableLivePendingBytes = Math.max(
      0,
      toSafeInteger(entry.meshDisposableLivePendingBytes) - toSafeInteger(pending.bytes)
    );
    this._updateMeshDisposableLivePendingStats(entry);
    return pending;
  }

  _clearMeshDisposableLiveReorderTimer(entry) {
    if (!entry || !entry.meshDisposableLiveReorderTimer) {
      return;
    }
    clearTimeout(entry.meshDisposableLiveReorderTimer);
    entry.meshDisposableLiveReorderTimer = null;
  }

  _scheduleMeshDisposableLiveReorderDrain(peerId, entry, delayMs = null) {
    if (
      !entry
      || entry.closed
      || entry.meshDisposableLiveReorderTimer
      || !(entry.meshDisposableLivePendingPairs instanceof Map)
      || entry.meshDisposableLivePendingPairs.size < 1
    ) {
      return false;
    }
    const delay = delayMs === null
      ? this.meshDisposableLiveReorderWaitMs
      : Math.max(0, Number(delayMs) || 0);
    entry.meshDisposableLiveReorderTimer = setTimeout(() => {
      entry.meshDisposableLiveReorderTimer = null;
      if (entry.closed) {
        return;
      }
      const previous = entry.meshMessageProcessingPromise || Promise.resolve();
      const next = previous.then(() => (
        this._drainMeshDisposableLivePendingPairs(peerId, entry, { force: true })
      ));
      const settled = next.catch((error) => {
        recordSdkError(this, "viewer-mesh-disposable-live-reorder-failed", error, { peerId });
        this.emitter.emit("error", error);
      });
      entry.meshMessageProcessingPromise = settled;
    }, delay);
    return true;
  }

  _bufferMeshDisposableLivePair(peerId, entry, envelope, signature, receivedAt) {
    if (!(entry.meshDisposableLivePendingPairs instanceof Map)) {
      entry.meshDisposableLivePendingPairs = new Map();
      entry.meshDisposableLivePendingBytes = 0;
    }
    const segmentId = toUint32(signature.sg);
    const sequence = toUint32(signature.seq);
    const meshLiveAssistRole = this._meshLiveAssistInboundRole(
      peerId,
      segmentId,
      sequence
    );
    const key = `${segmentId}:${sequence}`;
    if (entry.meshDisposableLivePendingPairs.has(key)) {
      this.stats.meshDisposableLiveDuplicatePairsDropped += 1;
      return false;
    }
    const bytes = envelope.signatureFrame.byteLength + envelope.chunkFrame.byteLength;
    if (
      entry.meshDisposableLivePendingPairs.size >= this.meshDisposableLiveReorderMaxPairs
      || toSafeInteger(entry.meshDisposableLivePendingBytes) + bytes
        > this.meshDisposableLiveMaxBufferedAmount
    ) {
      this.stats.meshDisposableLivePendingOverflows += 1;
      return false;
    }
    entry.meshDisposableLivePendingPairs.set(key, {
      key,
      segmentId,
      sequence,
      signatureFrame: envelope.signatureFrame.slice(),
      chunkFrame: envelope.chunkFrame.slice(),
      meshLiveAssistRole,
      transportAccounted: true,
      receivedAt,
      bytes
    });
    entry.meshDisposableLivePendingBytes = toSafeInteger(entry.meshDisposableLivePendingBytes) + bytes;
    this.stats.meshDisposableLivePairsBuffered += 1;
    this._updateMeshDisposableLivePendingStats(entry);
    if (
      this.signingEnabled
      && segmentId === toUint32(this.signingSegmentId)
      && this.expectedSequence !== null
      && sequence > this.expectedSequence
    ) {
      const coveredByLiveAssist = this._meshLiveAssistCoversSequence(
        segmentId,
        this.expectedSequence
      );
      const requestsBefore = toSafeInteger(this.stats.meshRepairRequestsSent);
      this._requestMeshRepairGapWindows(segmentId, sequence);
      const requestsSent = Math.max(
        0,
        toSafeInteger(this.stats.meshRepairRequestsSent) - requestsBefore
      );
      this.stats.meshDisposableLiveEarlyRepairRequests += requestsSent;
      if (coveredByLiveAssist) {
        this.stats.meshLiveAssistRepairRequestsSent += requestsSent;
      }
    }
    this._scheduleMeshDisposableLiveReorderDrain(peerId, entry);
    return true;
  }

  async _acceptMeshDisposableLivePair(peerId, entry, pair) {
    const options = {};
    if (
      pair
      && (
        pair.meshLiveAssistRole === MESH_LIVE_ASSIST_ROLE_PRIMARY
        || pair.meshLiveAssistRole === MESH_LIVE_ASSIST_ROLE_ASSIST
      )
    ) {
      options.meshLiveAssistRole = pair.meshLiveAssistRole;
    }
    if (pair && pair.transportAccounted === true) {
      options.skipMeshTransportAccounting = true;
    }
    await this._handleMeshChannelMessage(peerId, entry, pair.signatureFrame, options);
    await this._handleMeshChannelMessage(peerId, entry, pair.chunkFrame, options);
  }

  async _drainMeshDisposableLivePendingPairsAcrossPeers() {
    if (this.meshDisposableLiveGlobalDrainActive) {
      this.meshDisposableLiveGlobalDrainRequested = true;
      return false;
    }
    this.meshDisposableLiveGlobalDrainActive = true;
    let progressed = false;
    try {
      do {
        this.meshDisposableLiveGlobalDrainRequested = false;
        while (this.signingEnabled && this.expectedSequence !== null) {
          const key = `${toUint32(this.signingSegmentId)}:${toUint32(this.expectedSequence)}`;
          let selectedPeerId = "";
          let selectedEntry = null;
          let pending = null;
          for (const [candidatePeerId, candidateEntry] of this.peerConnections.entries()) {
            if (
              !candidateEntry
              || candidateEntry.closed
              || !(candidateEntry.meshDisposableLivePendingPairs instanceof Map)
            ) {
              continue;
            }
            const candidate = candidateEntry.meshDisposableLivePendingPairs.get(key) || null;
            if (!candidate) {
              continue;
            }
            selectedPeerId = candidatePeerId;
            selectedEntry = candidateEntry;
            pending = candidate;
            break;
          }
          if (!pending || !selectedEntry) {
            break;
          }
          this._takeMeshDisposableLivePendingPair(selectedEntry, pending.key);
          this.stats.meshDisposableLivePairsReordered += 1;
          const beforeSequence = this.expectedSequence;
          await this._acceptMeshDisposableLivePair(selectedPeerId, selectedEntry, pending);
          progressed = true;
          if (this.expectedSequence === beforeSequence) {
            break;
          }
          if (selectedEntry.meshDisposableLivePendingPairs.size < 1) {
            this._clearMeshDisposableLiveReorderTimer(selectedEntry);
          }
        }
      } while (this.meshDisposableLiveGlobalDrainRequested);
    } finally {
      this.meshDisposableLiveGlobalDrainActive = false;
    }
    return progressed;
  }

  async _drainMeshDisposableLivePendingPairs(peerId, entry, options = {}) {
    if (
      !entry
      || entry.closed
      || !(entry.meshDisposableLivePendingPairs instanceof Map)
      || entry.meshDisposableLivePendingPairs.size < 1
    ) {
      this._clearMeshDisposableLiveReorderTimer(entry);
      this._updateMeshDisposableLivePendingStats(entry);
      return options.skipGlobal === true
        ? false
        : this._drainMeshDisposableLivePendingPairsAcrossPeers();
    }
    this._clearMeshDisposableLiveReorderTimer(entry);
    const force = options.force === true;
    const now = Date.now();
    const currentSegmentId = toUint32(this.signingSegmentId);
    let progressed = false;

    for (const pending of Array.from(entry.meshDisposableLivePendingPairs.values())) {
      const pendingMaxAgeMs = this.signingEnabled && this.verifySignatures
        ? Math.max(
            1000,
            toSafeInteger(this.meshDisposableLiveMaxPacketLifeTimeMs),
            toSafeInteger(this.meshRepairTimeoutMs) + toSafeInteger(this.meshRepairResponseGraceMs),
            MESH_STANDBY_BONDED_REFILL_TIMEOUT_MS
          )
        : Math.max(1000, toSafeInteger(this.meshDisposableLiveMaxPacketLifeTimeMs));
      const expired = now - toSafeInteger(pending.receivedAt) > pendingMaxAgeMs;
      const staleSegment = this.signingEnabled && pending.segmentId < currentSegmentId;
      const lateSequence = this.signingEnabled
        && pending.segmentId === currentSegmentId
        && this.expectedSequence !== null
        && pending.sequence < this.expectedSequence;
      if (!expired && !staleSegment && !lateSequence) {
        continue;
      }
      this._takeMeshDisposableLivePendingPair(entry, pending.key);
      this.stats.meshDisposableLiveLatePairsDropped += 1;
      progressed = true;
    }

    while (
      this.signingEnabled
      && entry.meshDisposableLivePendingPairs.size > 0
    ) {
      const expectedSequence = this.expectedSequence;
      let pending = null;
      if (expectedSequence !== null) {
        pending = entry.meshDisposableLivePendingPairs.get(
          `${currentSegmentId}:${toUint32(expectedSequence)}`
        ) || null;
      }
      const holdForExactRepair = Boolean(
        expectedSequence !== null
        && this.signingEnabled
        && this.verifySignatures
      );
      if (!pending && force && !holdForExactRepair) {
        pending = Array.from(entry.meshDisposableLivePendingPairs.values())
          .filter(candidate => (
            candidate.segmentId === currentSegmentId
            && (expectedSequence === null || candidate.sequence > expectedSequence)
            && now - toSafeInteger(candidate.receivedAt) >= this.meshDisposableLiveReorderWaitMs
          ))
          .sort((left, right) => left.sequence - right.sequence)[0] || null;
      }
      if (!pending) {
        break;
      }
      this._takeMeshDisposableLivePendingPair(entry, pending.key);
      if (expectedSequence !== null && pending.sequence > expectedSequence) {
        this.stats.meshDisposableLiveGapReleases += 1;
      } else {
        this.stats.meshDisposableLivePairsReordered += 1;
      }
      const beforeSequence = this.expectedSequence;
      await this._acceptMeshDisposableLivePair(peerId, entry, pending);
      progressed = true;
      if (this.expectedSequence === beforeSequence) {
        break;
      }
    }

    if (entry.meshDisposableLivePendingPairs.size > 0) {
      this._scheduleMeshDisposableLiveReorderDrain(peerId, entry);
    }
    if (options.skipGlobal !== true) {
      progressed = await this._drainMeshDisposableLivePendingPairsAcrossPeers() || progressed;
    }
    return progressed;
  }

  async _handleMeshDisposableLiveChannelMessage(peerId, entry, data, options = {}) {
    const bytes = await readUint8(data);
    if (!bytes || bytes.byteLength < 1 || !entry || entry.closed) {
      return;
    }
    const receivedAt = Date.now();
    if (options.alreadyCounted !== true) {
      entry.liveFramesReceived = toSafeInteger(entry.liveFramesReceived) + 1;
      entry.liveBytesReceived = toSafeInteger(entry.liveBytesReceived) + bytes.byteLength;
      this.stats.meshDisposableLiveFramesReceived += 1;
      this.stats.meshDisposableLiveBytesReceived += bytes.byteLength;
      entry.framesReceived = toSafeInteger(entry.framesReceived) + 1;
      entry.bytesReceived = toSafeInteger(entry.bytesReceived) + bytes.byteLength;
      this.stats.meshFramesReceived += 1;
      this.stats.meshBytesReceived += bytes.byteLength;
      maybeSendMeshDeliveryAck(this, peerId, entry, receivedAt);
    }
    entry.lastReceiveAt = receivedAt;

    let envelopeBytes = bytes;
    if (isMeshFragmentFrame(bytes)) {
      this.stats.meshFragmentsReceived += 1;
      this.stats.meshFragmentBytesReceived += bytes.byteLength;
      if (!entry.meshLiveFrameReassembler) {
        entry.meshLiveFrameReassembler = new MeshFrameReassembler({
          maxFrameBytes: this.meshFragmentMaxFrameBytes
        });
      }
      const result = entry.meshLiveFrameReassembler.pushFragment(bytes);
      if (!result.ok) {
        this.stats.meshDisposableLiveDecodeFailures += 1;
        this.stats.meshFragmentReassemblyFailures += 1;
        throw new Error(`Disposable live fragment reassembly failed for ${peerId}: ${result.reason || "unknown"}`);
      }
      if (!result.complete) {
        scheduleMeshPeerRtcStatsSnapshot(entry);
        return;
      }
      this.stats.meshFragmentReassemblies += 1;
      envelopeBytes = result.payload;
    }

    const envelope = decodeMeshDisposableLiveEnvelope(envelopeBytes);
    if (!envelope) {
      this.stats.meshDisposableLiveDecodeFailures += 1;
      throw new Error(`Invalid disposable live envelope from ${peerId}`);
    }
    this.stats.meshDisposableLivePairsReceived += 1;
    const signature = parseSignatureFrame(envelope.signatureFrame);
    if (!signature) {
      this.stats.meshDisposableLiveDecodeFailures += 1;
      throw new Error(`Invalid disposable live signature from ${peerId}`);
    }
    this._noteMeshRepairMediaActivity(peerId, signature);
    const segmentId = toUint32(signature.sg);
    const sequence = toUint32(signature.seq);
    if (
      this.signingEnabled
      && segmentId === toUint32(this.signingSegmentId)
      && this.expectedSequence !== null
      && sequence < this.expectedSequence
    ) {
      this.stats.meshDisposableLiveLatePairsDropped += 1;
      return;
    }
    if (
      !this.signingEnabled
      || segmentId !== toUint32(this.signingSegmentId)
      || this.expectedSequence === null
      || sequence > this.expectedSequence
    ) {
      this._bufferMeshDisposableLivePair(peerId, entry, envelope, signature, receivedAt);
      return;
    }
    await this._acceptMeshDisposableLivePair(peerId, entry, {
      ...envelope,
      meshLiveAssistRole: this._meshLiveAssistInboundRole(peerId, segmentId, sequence),
      transportAccounted: true
    });
    await this._drainMeshDisposableLivePendingPairs(peerId, entry);
  }

  async _handleMeshChannelMessage(peerId, entry, data, options = {}) {
    const bytes = await readUint8(data);
    if (!bytes || bytes.byteLength < 1 || !entry || entry.closed) {
      return;
    }
    if (!entry.meshSourceConnectionId) {
      this.meshSourceConnectionSequence += 1;
      entry.meshSourceConnectionId = `${peerId}:${this.meshSourceConnectionSequence}`;
    }
    let frameSource = {
      pathType: meshPeerFrameSourcePathType(entry),
      sourcePeerId: peerId,
      sourceConnectionId: entry.meshSourceConnectionId
    };
    const deliveryAck = decodeMeshDeliveryAck(bytes);
    if (deliveryAck) {
      recordMeshDeliveryAck(this, peerId, entry, deliveryAck);
      return;
    }
    const liveAssistAck = decodeMeshLiveAssistAck(bytes);
    if (liveAssistAck) {
      this._handleMeshLiveAssistAck(peerId, entry, liveAssistAck);
      return;
    }
    const standbyBeacon = decodeMeshStandbyBeacon(bytes);
    if (standbyBeacon) {
      this._handleMeshStandbyBeacon(peerId, standbyBeacon);
      return;
    }
    const repairResult = decodeMeshRepairResult(bytes);
    if (repairResult) {
      // Browser DataChannel callbacks are not awaited. Process all media
      // frames queued ahead of this ordered result before settling its request,
      // or the final chunk can be separated from its signature.
      await this.processingPromise;
      this._handleMeshRepairResult(peerId, entry, repairResult);
      return;
    }
    const standbyTransitionActive = Boolean(
      this.meshPendingUpstreamTransition
      && this.meshPendingUpstreamTransition.newUpstreamPeerId === peerId
    );
    const byteLength = bytes.byteLength;
    const receivedAt = Date.now();
    if (options.skipMeshTransportAccounting !== true) {
      entry.framesReceived = toSafeInteger(entry.framesReceived) + 1;
      entry.bytesReceived = toSafeInteger(entry.bytesReceived) + byteLength;
      this.stats.meshFramesReceived += 1;
      this.stats.meshBytesReceived += byteLength;
      maybeSendMeshDeliveryAck(this, peerId, entry, receivedAt);
    }
    entry.lastReceiveAt = receivedAt;

    let frameBytes = bytes;
    if (isMeshFragmentFrame(bytes)) {
      this.stats.meshFragmentsReceived += 1;
      this.stats.meshFragmentBytesReceived += byteLength;
      if (!entry.meshFrameReassembler) {
        entry.meshFrameReassembler = new MeshFrameReassembler({
          maxFrameBytes: this.meshFragmentMaxFrameBytes
        });
      }
      const result = entry.meshFrameReassembler.pushFragment(bytes);
      if (!result.ok) {
        recordSdkError(this, "viewer-mesh-fragment-reassembly-failed", null, {
          peerId,
          message: result.reason || "fragment-reassembly-failed"
        });
        this.stats.meshFragmentReassemblyFailures += 1;
        this.stats.meshFramesDropped += 1;
        this.stats.meshBytesDropped += byteLength;
        recordMeshPeerDrop(entry, byteLength, result.reason || "fragment-reassembly-failed", Date.now());
        this.emitter.emit("error", new Error(`Mesh fragment reassembly failed for ${peerId}: ${result.reason || "unknown"}`));
        return;
      }
      if (!result.complete) {
        scheduleMeshPeerRtcStatsSnapshot(entry);
        return;
      }
      this.stats.meshFragmentReassemblies += 1;
      frameBytes = result.payload;
    }

    const frameType = frameBytes[0];
    if (frameType === FRAME_MESH_DISPOSABLE_LIVE) {
      this.stats.meshRepairEnvelopesReceived += 1;
      await this._handleMeshDisposableLiveChannelMessage(peerId, entry, frameBytes, {
        alreadyCounted: true,
        boundedRepair: true
      });
      return;
    }
    const repairResponseActive = Boolean(
      this.meshRepairRequestsByPeer.has(peerId)
      && (
        frameType === FRAME_CHUNK_SIGNATURE
        || frameType === FRAME_CHUNK
      )
    );
    if (frameType === FRAME_CHUNK_SIGNATURE) {
      this._noteMeshRepairMediaActivity(peerId, parseSignatureFrame(frameBytes));
    }
    const standbyMedia = (
      peerId === this.meshAssignedStandbyUpstreamPeerId
      || this.meshAssignedStandbyUpstreamPeerIds.has(peerId)
    ) && peerId !== this.meshAssignedUpstreamPeerId;
    const unassignedInboundMedia = Boolean(
      this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && entry.direction === "inbound"
      && peerId !== this.meshAssignedUpstreamPeerId
      && !this.meshAssignedStandbyUpstreamPeerIds.has(peerId)
      && !standbyTransitionActive
    );
    let pairedAdmission = null;
    let pairedChunkHash = "";
    let pairedSignatureFrame = null;
    let pairedSettledRepair = false;
    let pairedLiveAssistRole = null;
    if (this.signingEnabled && frameType === FRAME_CHUNK_SIGNATURE) {
      if (!Array.isArray(entry.meshSignedFrameAdmissions)) {
        entry.meshSignedFrameAdmissions = [];
      }
      const signature = parseSignatureFrame(frameBytes);
      const optionLiveAssistRole = options.meshLiveAssistRole === MESH_LIVE_ASSIST_ROLE_PRIMARY
        || options.meshLiveAssistRole === MESH_LIVE_ASSIST_ROLE_ASSIST
        ? options.meshLiveAssistRole
        : null;
      const currentLiveAssistRole = signature
        ? this._meshLiveAssistInboundRole(peerId, signature.sg, signature.seq)
        : null;
      const liveAssistRole = optionLiveAssistRole === currentLiveAssistRole
        ? optionLiveAssistRole
        : currentLiveAssistRole;
      const settledRepairAdmission = Boolean(
        signature
        && this._meshRepairSettledAllowsSequence(
          peerId,
          signature.sg,
          signature.seq,
          receivedAt
        )
      );
      pairedAdmission = (!standbyMedia && !unassignedInboundMedia)
        || standbyTransitionActive
        || repairResponseActive
        || settledRepairAdmission
        || liveAssistRole !== null;
      pairedSettledRepair = settledRepairAdmission;
      pairedLiveAssistRole = liveAssistRole;
      entry.meshSignedFrameAdmissions.push({
        allowed: pairedAdmission,
        settledRepair: settledRepairAdmission,
        liveAssistRole,
        chunkHash: String(signature && signature.ch || ""),
        signatureFrame: frameBytes.slice()
      });
      if (entry.meshSignedFrameAdmissions.length > 64) {
        entry.meshSignedFrameAdmissions.shift();
      }
    } else if (
      this.signingEnabled
      && frameType === FRAME_CHUNK
      && Array.isArray(entry.meshSignedFrameAdmissions)
      && entry.meshSignedFrameAdmissions.length > 0
    ) {
      const wantedChunkHash = toBase64(await digestSha256(frameBytes.slice(1)));
      pairedChunkHash = wantedChunkHash;
      const matchIndex = entry.meshSignedFrameAdmissions.findIndex((admission) => (
        admission
        && typeof admission === "object"
        && admission.chunkHash === wantedChunkHash
      ));
      if (matchIndex >= 0) {
        const admission = entry.meshSignedFrameAdmissions.splice(matchIndex, 1)[0];
        pairedAdmission = Boolean(admission && admission.allowed);
        pairedSettledRepair = Boolean(admission && admission.settledRepair);
        pairedLiveAssistRole = admission && (
          admission.liveAssistRole === MESH_LIVE_ASSIST_ROLE_PRIMARY
          || admission.liveAssistRole === MESH_LIVE_ASSIST_ROLE_ASSIST
        )
          ? admission.liveAssistRole
          : null;
        pairedSignatureFrame = admission && admission.signatureFrame instanceof Uint8Array
          ? admission.signatureFrame
          : null;
      } else {
        // If an admitted signature exists but the payload does not match it,
        // pass the chunk into normal signature verification so corruption is
        // still reported. A chunk matching only a suppressed standby
        // signature must remain suppressed.
        const allowedIndex = entry.meshSignedFrameAdmissions.findIndex((admission) => (
          admission && typeof admission === "object" && admission.allowed
        ));
        if (allowedIndex >= 0) {
          const admission = entry.meshSignedFrameAdmissions.splice(allowedIndex, 1)[0];
          pairedAdmission = true;
          pairedSettledRepair = Boolean(admission && admission.settledRepair);
          pairedLiveAssistRole = admission && (
            admission.liveAssistRole === MESH_LIVE_ASSIST_ROLE_PRIMARY
            || admission.liveAssistRole === MESH_LIVE_ASSIST_ROLE_ASSIST
          )
            ? admission.liveAssistRole
            : null;
        } else {
          pairedAdmission = false;
        }
      }
    }
    const standbyWindowActive = (
      standbyTransitionActive
      || repairResponseActive
      || pairedSettledRepair
      || pairedLiveAssistRole === MESH_LIVE_ASSIST_ROLE_ASSIST
    );
    const standbyMediaAllowed = pairedAdmission === null
      ? standbyWindowActive
      : pairedAdmission && standbyWindowActive;
    const signedPairSuppressed = Boolean(
      this.signingEnabled
      && frameType === FRAME_CHUNK
      && pairedAdmission === false
    );
    if (
      (unassignedInboundMedia && !pairedSettledRepair)
      || signedPairSuppressed
      || (standbyMedia && !standbyMediaAllowed)
    ) {
      if (pairedAdmission && pairedChunkHash) {
        const sourceKey = frameSourceKey(normalizeFrameSource(frameSource, "peer-datachannel"));
        const signatureQueue = this.pendingSignatureQueues.get(sourceKey);
        if (Array.isArray(signatureQueue)) {
          const matchIndex = signatureQueue.findIndex((signatureEntry) => (
            String(signatureEntry && signatureEntry.metadata && signatureEntry.metadata.ch || "")
              === pairedChunkHash
          ));
          if (matchIndex >= 0) {
            signatureQueue.splice(matchIndex, 1);
            this.pendingSignatureCount = Math.max(0, this.pendingSignatureCount - 1);
            if (signatureQueue.length === 0) {
              this.pendingSignatureQueues.delete(sourceKey);
            }
          }
        }
      }
      if (unassignedInboundMedia) {
        this.stats.meshUnassignedMediaSuppressed += 1;
      } else {
        this.stats.meshStandbyMediaSuppressed += 1;
      }
      return;
    }
    if (frameType === FRAME_CHUNK && pairedSettledRepair) {
      this.stats.meshRepairLateChunksAdmitted += 1;
    }
    if (pairedLiveAssistRole === MESH_LIVE_ASSIST_ROLE_ASSIST) {
      frameSource = { ...frameSource, deliveryRole: "mesh-live-assist" };
    } else if (pairedLiveAssistRole === MESH_LIVE_ASSIST_ROLE_PRIMARY) {
      frameSource = { ...frameSource, deliveryRole: "mesh-live-primary" };
    }

    scheduleMeshPeerRtcStatsSnapshot(entry);
    let pairedSignatureInjected = false;
    let pairedSignatureSourceKey = "";
    if (
      this.signingEnabled
      && frameType === FRAME_CHUNK
      && pairedAdmission === true
      && pairedChunkHash
      && pairedSignatureFrame
    ) {
      pairedSignatureSourceKey = frameSourceKey(
        normalizeFrameSource(frameSource, "peer-datachannel")
      );
      const signatureQueue = this.pendingSignatureQueues.get(pairedSignatureSourceKey);
      const signatureQueued = Array.isArray(signatureQueue) && signatureQueue.some(
        (signatureEntry) => (
          String(signatureEntry && signatureEntry.metadata && signatureEntry.metadata.ch || "")
            === pairedChunkHash
        )
      );
      if (!signatureQueued) {
        const pendingBefore = this.pendingSignatureCount;
        this._handleChunkSignature(pairedSignatureFrame, frameSource);
        pairedSignatureInjected = this.pendingSignatureCount > pendingBefore;
        if (pairedSignatureInjected) {
          this.stats.signatureQueueReinjections += 1;
        }
      }
    }
    try {
      if (!entry.closed) {
        await this.acceptFrame(frameBytes, frameSource, () => !entry.closed);
      }
    } catch (error) {
      if (error.code === "CHUNKCAST_INGRESS_OVERFLOW") {
        this._removeMeshPeer(peerId, { reason: "ingress-overflow" });
      }
      recordSdkError(this, "viewer-peer-frame-processing-failed", error);
      this.emitter.emit("error", error);
    } finally {
      if (pairedSignatureInjected) {
        // If a duplicate/startup filter suppressed the payload before normal
        // verification, remove the ingress-restored signature. A verified or
        // rejected payload already consumed it.
        const signatureQueue = this.pendingSignatureQueues.get(
          pairedSignatureSourceKey
        );
        if (Array.isArray(signatureQueue)) {
          const matchIndex = signatureQueue.findIndex((signatureEntry) => (
            String(signatureEntry && signatureEntry.metadata && signatureEntry.metadata.ch || "")
              === pairedChunkHash
          ));
          if (matchIndex >= 0) {
            signatureQueue.splice(matchIndex, 1);
            this.pendingSignatureCount = Math.max(0, this.pendingSignatureCount - 1);
            if (signatureQueue.length === 0) {
              this.pendingSignatureQueues.delete(pairedSignatureSourceKey);
            }
          }
        }
      }
    }
  }

  _forwardMeshFrame(frame) {
    this._forwardMeshFrames([frame]);
  }

  _forwardMeshFrames(frames) {
    if (!this.meshEnabled || !this.meshForwardingEnabled) {
      return;
    }
    const fanout = selectMeshFanoutEntries(this.peerConnections, {
      limit: this.meshForwardFanoutLimit,
      direction: "outbound",
      plannerMode: this.meshFanoutPlanner
    });
    recordMeshFanoutDecision(this.stats, fanout);
    for (const [peerId, entry] of fanout.selected) {
      if (
        !entry.startupSent
        && frames.length > 1
        && frames.every((frame) => this._isMeshStartupFrame(frame))
      ) {
        // Startup replay contains the whole signed pair. Sending the second
        // batch frame again would create an unpaired duplicate chunk.
        this._sendMeshChannelFrame(peerId, entry, frames[0]);
        continue;
      }
      this._sendMeshChannelFramesAtomic(peerId, entry, frames);
    }
    for (const [peerId, entry] of this.peerConnections.entries()) {
      if (
        !entry
        || entry.closed
        || entry.direction !== "outbound"
        || entry.standbyOnly !== true
        || !(entry.meshLiveAssistLeases instanceof Map)
        || entry.meshLiveAssistLeases.size < 1
      ) {
        continue;
      }
      this._sendMeshChannelFramesAtomic(peerId, entry, frames, { liveAssistOnly: true });
    }
  }

  _sendMeshStartupFrames(peerId, entry, options = {}) {
    // A paced replay timer or a downstream recovery request can outlive the
    // forwarding setting. Honor the same opt-out as the live forwarding path.
    if (!this.meshEnabled || !this.meshForwardingEnabled) return 0;
    if (!entry || entry.closed || (entry.startupSent && !options.force)) {
      return 0;
    }
    const channel = meshMediaChannel(entry);
    if (!channel || channel.readyState !== "open") {
      return 0;
    }
    if (meshParallelStartupPending(this, entry)) return 0;
    if (!this.lastHeaderFrame || this.lastInitFrames.length === 0) {
      return 0;
    }
    if (options.force && entry.startupReplayPending?.liveBackpressure) {
      clearMeshStartupDelivery(entry);
      entry.startupSent = true;
    }
    if (!entry.startupSent) {
      return sendMeshInitialStartup(this, peerId, entry);
    }
    let replayFrames = meshStartupReplayFramesForSend(this);
    if (options.force) {
      const bufferedAmount = Number(channel.bufferedAmount || 0);
      const availableBytes = Math.max(
        0,
        this.meshRepairMaxBufferedAmount - bufferedAmount
      );
      const selection = selectMeshStartupReplayFramesForBudget(
        this,
        entry,
        replayFrames,
        availableBytes
      );
      if (selection.frames.length < 1) {
        this.stats.meshStartupReplayBackpressureRejects += 1;
        this.stats.meshStartupReplayBackpressureBytesRejected += selection.omittedBytes;
        this.emitter.emit("mesh-startup-replay-backpressure", {
          peerId,
          bufferedAmount,
          projectedBufferedAmount: bufferedAmount + selection.omittedBytes,
          maxBufferedAmount: this.meshRepairMaxBufferedAmount
        });
        return 0;
      }
      replayFrames = selection.frames;
      if (selection.omittedFrames > 0) {
        this.stats.meshStartupReplayTrims += 1;
        this.stats.meshStartupReplayFramesTrimmed += selection.omittedFrames;
        this.stats.meshStartupReplayBytesTrimmed += selection.omittedBytes;
        this.emitter.emit("mesh-startup-replay-trimmed", {
          peerId,
          framesSent: replayFrames.length,
          bytesSent: selection.bytes,
          framesTrimmed: selection.omittedFrames,
          bytesTrimmed: selection.omittedBytes,
          maxBufferedAmount: this.meshRepairMaxBufferedAmount
        });
      }
    }
    let sent = 0;
    entry.startupSent = true;
    for (const frame of replayFrames) {
      sent += this._sendMeshChannelFrame(peerId, entry, frame) ? 1 : 0;
    }
    return sent;
  }

  _sendMeshStartupFramesToOutbound(options = {}) {
    let sent = 0;
    for (const [peerId, entry] of this.peerConnections.entries()) {
      if (!entry || entry.closed || entry.direction !== "outbound") {
        continue;
      }
      sent += this._sendMeshStartupFrames(peerId, entry, options);
    }
    return sent;
  }

  _handleMeshStartupRequest(peerId, request = {}) {
    this.stats.meshStartupRequestsReceived += 1;
    const entry = this.peerConnections.get(peerId);
    if (!entry || entry.closed || entry.direction !== "outbound") {
      this.stats.meshStartupRequestsRejected += 1;
      return false;
    }
    if (!this.lastHeaderFrame || this.lastInitFrames.length === 0) {
      this.stats.meshStartupRequestsRejected += 1;
      return false;
    }
    const framesSent = this._sendMeshStartupFrames(peerId, entry, { force: true });
    if (framesSent < 1) {
      this.stats.meshStartupRequestsRejected += 1;
      return false;
    }
    this.stats.meshStartupReplaysSent += 1;
    this.stats.meshStartupReplayFramesSent += framesSent;
    this.emitter.emit("mesh-startup-replayed", {
      peerId,
      reason: String(request && request.reason || ""),
      framesSent
    });
    return true;
  }

  _handleMeshRepairRequest(peerId, entry, request = {}) {
    return handleMeshRepairRequest(this, peerId, entry, request);
  }

  _handleMeshLiveAssistLease(peerId, entry, lease = {}) {
    return handleMeshLiveAssistLease(this, peerId, entry, lease);
  }

  _isMeshStartupFrame(frame) {
    const bytes = frame instanceof Uint8Array ? frame : new Uint8Array(frame || 0);
    if (this.lastHeaderFrame && bytesEqual(bytes, this.lastHeaderFrame)) {
      return true;
    }
    if (hasMeshStartupReplayFrame(this, bytes)) {
      return true;
    }
    for (const cachedFrame of this.lastInitFrames) {
      if (bytesEqual(bytes, cachedFrame)) {
        return true;
      }
    }
    return false;
  }

  async _handleMeshSignal(message) {
    if (!message || typeof message !== "object") {
      return;
    }
    if (!this.meshEnabled) {
      if (message.type === "welcome") {
        this.peerId = String(message.peerId || "");
        const peers = Array.isArray(message.peers) ? message.peers : [];
        const publisher = peers.find((peer) => peer && peer.role === "publisher");
        this.meshPublisherPeerId = publisher ? String(publisher.peerId || "") : "";
      } else if (message.type === "peer-joined" && message.peer && message.peer.role === "publisher") {
        this.meshPublisherPeerId = String(message.peer.peerId || "");
      } else if (
        message.type === "peer-left"
        && String(message.peerId || "") === this.meshPublisherPeerId
      ) {
        this.meshPublisherPeerId = "";
      }
      return;
    }
    this.stats.meshSignalsReceived += 1;
    if (message.type === "welcome") {
      this.peerId = String(message.peerId || "");
      this.meshKnownViewers.clear();
      const peers = Array.isArray(message.peers) ? message.peers : [];
      for (let i = 0; i < peers.length; i++) {
        if (peers[i] && peers[i].role === "viewer") {
          const viewerPeerId = String(peers[i].peerId || "");
          this._registerMeshViewer(viewerPeerId, peers[i].role);
          if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
            await this._connectMeshViewer(viewerPeerId);
          }
        } else if (peers[i] && peers[i].role === "publisher") {
          this._registerMeshPublisher(String(peers[i].peerId || ""), peers[i].role);
        }
      }
      this._advertiseMeshCapacity();
      this.emitter.emit("mesh-welcome", {
        peerId: this.peerId,
        peers
      });
      return;
    }
    if (message.type === "peer-joined" && message.peer && message.peer.role === "viewer") {
      const viewerPeerId = String(message.peer.peerId || "");
      this._registerMeshViewer(viewerPeerId, message.peer.role);
      if (this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED) {
        await this._connectMeshViewer(viewerPeerId);
      }
      return;
    }
    if (message.type === "peer-joined" && message.peer && message.peer.role === "publisher") {
      this._registerMeshPublisher(String(message.peer.peerId || ""), message.peer.role);
      return;
    }
    if (message.type === "peer-left") {
      const viewerPeerId = String(message.peerId || "");
      if (viewerPeerId && viewerPeerId === this.meshPublisherPeerId) {
        this.meshPublisherPeerId = "";
      }
      this.meshKnownViewers.delete(viewerPeerId);
      this._clearMeshPeerReconnectTimer(viewerPeerId);
      this._removeMeshPeer(viewerPeerId);
      await this._fillMeshPeerSlots();
      return;
    }
    if (message.type === "mesh-topology") {
      await this._handleMeshTopology(message);
      return;
    }
    if (message.type === "mesh-route-transition") {
      await this._handleMeshRouteTransition(message);
      return;
    }
    if (message.type === "relay-fallback") {
      this._handleRelayFallbackStatus(message);
      return;
    }
    if (message.type === "signal") {
      if (message.data && message.data.sharedClockReply) {
        this._acceptSharedClock(String(message.from || ""), message.data.sharedClockReply);
        return;
      }
      await this._handleMeshPeerSignal(String(message.from || ""), message.data || {});
    }
  }

  _handleRelayFallbackStatus(message) {
    const status = String(message && message.status || "").trim().toLowerCase();
    if (status === "started") {
      const now = Date.now();
      const durationMs = parseNumber(
        message && message.durationMs,
        this.meshRelayFallbackDurationMs,
        1000,
        30000
      );
      // The request can sit behind a constrained viewer uplink before the relay
      // starts its own lease. Anchor the browser lease to the relay's start ACK,
      // not to the local send time, or the browser can expire fallback before
      // the first acknowledged fallback frame arrives.
      this.meshRelayFallbackActiveUntil = now + durationMs;
      this.stats.meshRelayFallbackStartsAcked += 1;
      this.stats.meshRelayFallbackLastStartedAt = now;
      this.stats.meshRelayFallbackLastStartAckDelayMs =
        this.stats.meshRelayFallbackLastRequestAt
          ? Math.max(0, now - this.stats.meshRelayFallbackLastRequestAt)
          : null;
      this.emitter.emit("mesh-relay-fallback-started", {
        durationMs,
        activeUntil: this.meshRelayFallbackActiveUntil,
        renewal: message && message.renewal === true,
        ackDelayMs: this.stats.meshRelayFallbackLastStartAckDelayMs
      });
      return;
    }
    if (status === "denied") {
      this.meshRelayFallbackActiveUntil = 0;
      this.meshRelayFallbackReason = "";
      this.meshRelayFallbackRecovered = false;
      this.meshRelayFallbackAwaitingHeader = false;
      this.meshRelayFallbackSawPeerFrame = false;
      this.meshRelayFallbackStopPending = false;
      this.stats.meshRelayFallbackDenied += 1;
      this.emitter.emit("mesh-relay-fallback-denied", {
        reason: String(message && message.reason || "server-denied")
      });
      return;
    }
    if (status === "stopped") {
      const wasPending = this.meshRelayFallbackStopPending;
      this.meshRelayFallbackActiveUntil = 0;
      this.meshRelayFallbackReason = "";
      this.meshRelayFallbackRecovered = false;
      this.meshRelayFallbackAwaitingHeader = false;
      this.meshRelayFallbackSawPeerFrame = false;
      this.meshRelayFallbackStopPending = false;
      if (wasPending) {
        this.stats.meshRelayFallbackStopsAcked += 1;
      }
      this.emitter.emit("mesh-relay-fallback-stopped", {
        acknowledged: wasPending,
        reason: String(message && message.reason || "server-ack")
      });
    }
  }

  async _handleMeshPeerSignal(peerId, data) {
    if (data && typeof data === "object" && data.meshParallel) {
      await handleMeshParallelSignal(this, peerId, data);
      return;
    }
    if (data && typeof data === "object" && data.meshLiveAssistLease) {
      const entry = meshLiveAssistControlSignalEntry(this, peerId, data, "outbound");
      if (entry) {
        this._handleMeshLiveAssistLease(peerId, entry, data.meshLiveAssistLease);
      }
      return;
    }
    if (data && typeof data === "object" && data.meshLiveAssistAck) {
      const entry = meshLiveAssistControlSignalEntry(this, peerId, data, "inbound");
      if (entry) {
        this._handleMeshLiveAssistAck(peerId, entry, data.meshLiveAssistAck);
      }
      return;
    }
    if (data && typeof data === "object" && data.startupRequest) {
      this._handleMeshStartupRequest(peerId, data.startupRequest);
      return;
    }
    if (data && typeof data === "object" && data.sourceRequestResponse) {
      this._handleMeshSourceRequestResponse(peerId, data.sourceRequestResponse);
      return;
    }
    if (data && typeof data === "object" && data.meshReconnectRequest) {
      this._handleMeshPeerReconnectRequest(peerId, data.meshReconnectRequest);
      return;
    }
    if (!peerId || !data || typeof data !== "object" || typeof RTCPeerConnection !== "function") {
      return;
    }
    let entry = this.peerConnections.get(peerId);
    const incomingConnectionId = String(data.connectionId || "").trim();
    if (
      entry
      && data.description
      && data.description.type === "offer"
      && entry.direction === "inbound"
      && incomingConnectionId
      && incomingConnectionId !== String(entry.remoteMeshConnectionId || "")
    ) {
      // A parent can tear down and recreate its outbound RTCPeerConnection
      // before this receiver observes the old channel close. Applying the new
      // offer to the stale PC mixes ICE generations and leaves the replacement
      // stuck in checking. Replace it atomically and let the new offer build a
      // clean ordered DataChannel.
      this._removeMeshPeer(peerId, {
        reason: "replacement-offer",
        suppressEstablishedFailure: true
      });
      this.stats.meshConnectionReplacements += 1;
      entry = null;
    }
    const expectedConnectionId = entry
      ? String(
          entry.direction === "outbound"
            ? entry.meshConnectionId || ""
            : entry.remoteMeshConnectionId || ""
        )
      : "";
    if (
      entry
      && incomingConnectionId
      && expectedConnectionId
      && incomingConnectionId !== expectedConnectionId
    ) {
      this.stats.meshStaleSignalsIgnored += 1;
      this.emitter.emit("mesh-signal-ignored", {
        peerId,
        connectionId: incomingConnectionId,
        expectedConnectionId,
        reason: "stale-connection"
      });
      return;
    }
    if (data.description && data.description.type === "answer") {
      const signalingState = entry && entry.pc ? String(entry.pc.signalingState || "") : "";
      if (!entry || !entry.pc || entry.direction !== "outbound" || signalingState !== "have-local-offer") {
        this.stats.meshStaleSignalsIgnored += 1;
        this.emitter.emit("mesh-signal-ignored", {
          peerId,
          descriptionType: "answer",
          signalingState,
          reason: "stale-answer"
        });
        return;
      }
    }
    if (!entry) {
      if ((this.meshMaxTotalPeers > 0 && meshParallelConnectionSlots(this) >= this.meshMaxTotalPeers)
        || !meshParallelBaseCapacity(this)) {
        this._sendSignal({ type: "mesh-peer-unreachable", peerId,
          topologyEpoch: this.meshTopologyEpoch, reason: "local-connection-limit" });
        return;
      }
      let pc = null;
      try {
        pc = new RTCPeerConnection(this.rtcConfig);
      } catch (error) {
        this.stats.meshPeerFailures += 1;
        recordSdkError(this, "viewer-mesh-inbound-setup-failed", error, { peerId, direction: "inbound" });
        recordMeshPeerFailureEvent(this.stats, peerId, {
          peerId,
          direction: "inbound"
        }, "setup-failed");
        this.emitter.emit("error", new Error(`Mesh peer setup failed for ${peerId}: ${error.message || error}`));
        return;
      }
      entry = {
        pc,
        channel: null,
        liveChannel: null,
        repairChannel: null,
        exactRepairChannel: null,
        peerId,
        remoteMeshConnectionId: incomingConnectionId,
        direction: "inbound",
        pendingCandidates: [],
        closed: false,
        framesReceived: 0,
        bytesReceived: 0,
        rtcConfigMode: "primary"
      };
      this.peerConnections.set(peerId, entry);
      this._refreshMeshStats();
      const removeForFailure = (reason) => {
        if (this.peerConnections.get(peerId) !== entry) {
          return;
        }
        if (reason && reason !== "channel-close") {
          this.stats.meshPeerFailures += 1;
        }
        this._removeMeshPeer(peerId, {
          reason
        });
      };
      pc.addEventListener("datachannel", (event) => {
        const channel = event.channel;
        const label = String(channel && channel.label || "");
        if (label === MESH_EXACT_REPAIR_CHANNEL_LABEL) {
          attachMeshExactRepairChannel(this, peerId, entry, channel, (data) => {
            void this._queueMeshChannelMessage(peerId, entry, data);
          });
          return;
        }
        if (label === MESH_BOUNDED_REPAIR_CHANNEL_LABEL) {
          if (!this.meshLiveAssistEnabled) {
            this.stats.meshBoundedRepairChannelsRejected += 1;
            try {
              channel.close();
            } catch {
              // ignore
            }
            return;
          }
          attachMeshBoundedRepairChannel(this, peerId, entry, channel, (data) => {
            void this._queueMeshChannelMessage(peerId, entry, data);
          });
          return;
        }
        if (label === MESH_DISPOSABLE_LIVE_CHANNEL_LABEL) {
          if (!this.meshDisposableLiveLaneEnabled) {
            this.stats.meshDisposableLiveChannelsRejected += 1;
            try {
              channel.close();
            } catch {
              // ignore
            }
            return;
          }
          attachMeshDisposableLiveChannel(this, peerId, entry, channel, (data) => {
            void this._queueMeshDisposableLiveChannelMessage(peerId, entry, data);
          });
          return;
        }
        if (label && label !== MESH_MEDIA_CHANNEL_LABEL) {
          try {
            channel.close();
          } catch {
            // ignore
          }
          return;
        }
        if (entry.channel && entry.channel !== channel) {
          try {
            channel.close();
          } catch {
            // ignore
          }
          return;
        }
        channel.binaryType = "arraybuffer";
        entry.channel = channel;
        channel.addEventListener("open", () => {
          markMeshPeerRtcFallbackSucceeded(this, peerId, entry);
          this._markMeshUpstreamReachable(peerId);
          scheduleMeshPeerRtcStatsSnapshot(entry);
          this._refreshMeshStats();
          this.emitter.emit("mesh-peer-open", { peerId });
        });
        channel.addEventListener("close", () => {
          removeForFailure("channel-close");
          this.emitter.emit("mesh-peer-closed", { peerId });
        });
        channel.addEventListener("error", () => {
          removeForFailure("channel-error");
        });
        channel.addEventListener("message", (messageEvent) => {
          void this._queueMeshChannelMessage(peerId, entry, messageEvent.data);
        });
      });
      pc.addEventListener("icecandidate", (event) => {
        if (event.candidate) {
          recordMeshPeerIceCandidate(entry, "local", event.candidate);
          this._sendSignal({
            type: "signal",
            to: peerId,
            data: {
              candidate: event.candidate.toJSON(),
              connectionId: entry.remoteMeshConnectionId || undefined,
              capabilities: meshCapabilityPayload(this)
            }
          });
        }
      });
      pc.addEventListener("connectionstatechange", () => {
        const state = pc.connectionState || pc.iceConnectionState;
        scheduleMeshPeerRtcStatsSnapshot(entry);
        if (state === "failed" || state === "closed") {
          removeForFailure(`connection-${state}`);
          return;
        }
        if (state === "disconnected") {
          this._refreshMeshStats();
        }
      });
      pc.addEventListener("iceconnectionstatechange", () => {
        const state = pc.connectionState || pc.iceConnectionState;
        scheduleMeshPeerRtcStatsSnapshot(entry);
        if (state === "failed" || state === "closed") {
          removeForFailure(`ice-${state}`);
          return;
        }
        if (state === "disconnected") {
          this._refreshMeshStats();
        }
      });
    }

    if (data.capabilities) {
      recordMeshPeerCapabilities(entry, data.capabilities);
      ensureMeshDisposableLiveChannel(this, peerId, entry);
      ensureMeshBoundedRepairChannel(this, peerId, entry);
      ensureMeshExactRepairChannel(this, peerId, entry);
    }

    try {
      if (data.description) {
        if (data.description.type === "offer" && data.rtcFallback && data.rtcFallback.enabled) {
          applyRemoteMeshRtcFallback(this, peerId, entry, data.rtcFallback);
        }
        await entry.pc.setRemoteDescription(data.description);
        await flushQueuedIceCandidates(entry);
        if (data.description.type === "offer") {
          const answer = await entry.pc.createAnswer();
          await entry.pc.setLocalDescription(answer);
          const capabilities = meshCapabilityPayload(this);
          const sent = this._sendSignal({
            type: "signal",
            to: peerId,
            data: {
              description: entry.pc.localDescription ? entry.pc.localDescription.toJSON() : answer,
              connectionId: entry.remoteMeshConnectionId || undefined,
              rtcFallback: entry.rtcFallbackActive
                ? meshPeerRtcFallbackPayload(entry, entry.rtcFallbackReason)
                : undefined,
              capabilities
            }
          });
          if (sent) entry.localMeshResume = normalizeMeshResume(capabilities.meshResume);
        }
      }
      if (data.candidate) {
        try {
          await addOrQueueIceCandidate(entry, data.candidate);
        } catch {
          // ICE candidates can arrive after reconnect cleanup.
        }
      }
    } catch (error) {
      this.stats.meshPeerFailures += 1;
      recordSdkError(this, "viewer-mesh-signal-failed", error, { peerId });
      this.emitter.emit("error", new Error(`Mesh signal failed for ${peerId}: ${error.message || error}`));
      this._removeMeshPeer(peerId, {
        reason: "signal-failed"
      });
    }
  }

  _handleMeshSourceRequestResponse(peerId, response = {}) {
    const now = Date.now();
    const requestId = String((response && (response.requestId || response.id)) || "");
    const accepted = response && response.accepted === true;
    const reason = String((response && response.reason) || "");
    this.stats.meshSourceRequestResponsesReceived += 1;
    this.stats.meshSourceRequestLastResponseAt = now;
    this.stats.meshSourceRequestLastResponseId = requestId;
    this.stats.meshSourceRequestLastResponseFromPeerId = String(peerId || "");
    this.stats.meshSourceRequestLastResponseAccepted = accepted;
    this.stats.meshSourceRequestLastResponseReason = reason;

    if (this.meshPublisherPeerId && peerId !== this.meshPublisherPeerId) {
      this.stats.meshSourceRequestResponsesIgnored += 1;
      this.emitter.emit("mesh-source-request-response-ignored", {
        requestId,
        peerId,
        reason: "non-publisher"
      });
      return false;
    }
    if (requestId && this.stats.meshSourceRequestLastId && requestId !== this.stats.meshSourceRequestLastId) {
      this.stats.meshSourceRequestResponsesIgnored += 1;
      this.emitter.emit("mesh-source-request-response-ignored", {
        requestId,
        peerId,
        reason: "stale-request"
      });
      return false;
    }

    if (accepted) {
      this.stats.meshSourceRequestResponsesAccepted += 1;
      this.stats.meshSourceRequestLastAcceptedRecoveryMs = this.meshSourceRequestAcceptedRecoveryMs;
      if (this.meshSourceRequestPendingUntil > now) {
        const acceptedPendingUntil = now + this.meshSourceRequestAcceptedRecoveryMs;
        if (acceptedPendingUntil > this.meshSourceRequestPendingUntil) {
          this.meshSourceRequestPendingUntil = acceptedPendingUntil;
          this.stats.meshSourceRequestAcceptedRecoveryExtensions += 1;
        }
      }
      this.emitter.emit("mesh-source-request-response", {
        requestId,
        accepted: true,
        reason,
        peerId
      });
      return true;
    }

    this.stats.meshSourceRequestResponsesRejected += 1;
    if (this.meshSourceRequestPendingUntil > now) {
      this.meshSourceRequestPendingUntil = 0;
    }
    const sourceHealth = this._sourceHealthSnapshot(now);
    if (
      sourceHealth.hasSource
      && sourceHealth.isPeerSource
      && !sourceHealth.isPublisherSource
      && sourceHealth.isStaleForSourceRequest
      && this._requestRelayFallbackOnStall(now, "source-request-rejected")
    ) {
      this.emitter.emit("stalled", {
        room: this.room,
        recovery: "relay-fallback"
      });
    }
    this.emitter.emit("mesh-source-request-response", {
      requestId,
      accepted: false,
      reason,
      peerId
    });
    return false;
  }

  _removeMeshPeer(peerId, options = {}) {
    const entry = this.peerConnections.get(peerId);
    if (!entry) {
      return;
    }
    for (const plan of Array.from(this.meshLiveAssistPlans.values())) {
      if (plan && (plan.primaryPeerId === peerId || plan.assistPeerId === peerId)) {
        if (
          plan.status === "active"
          || plan.status === "draining"
          || plan.status === "cancelling"
        ) {
          this._drainMeshLiveAssistPlan(plan, "plan-peer-removed", {
            failed: true,
            sendCancel: true,
            skipPeerId: peerId
          });
        } else {
          this._cancelMeshLiveAssistPlan(plan, "plan-peer-removed", {
            failed: true,
            skipPeerId: peerId
          });
        }
      }
    }
    this._failMeshRepairPeer(
      peerId,
      options.reason || entry.closeReason || "peer-removed"
    );
    if (options.suppressEstablishedFailure !== true) {
      this._requestMeshStandbyReconnect(
        peerId,
        entry,
        options.reason || entry.closeReason || ""
      );
    }
    const establishedUpstreamFailed = options.suppressEstablishedFailure === true
      ? false
      : this._reportMeshEstablishedUpstreamFailure(
          peerId,
          entry,
          options.reason || entry.closeReason || ""
        );
    if (establishedUpstreamFailed) {
      this._beginMeshActiveRecovery(
        peerId,
        options.reason || entry.closeReason || "established-edge-failed"
      );
    }
    entry.closed = true;
    entry.closeReason = String(options.reason || entry.closeReason || "");
    recordMeshPeerFailureEvent(this.stats, peerId, entry, options.reason || "");
    this.peerConnections.delete(peerId);
    this.meshLiveAssistSourcePerformance.delete(peerId);
    closePeerConnection(entry);
    this._updateMeshDisposableLivePendingStats(null);
    this._refreshMeshStats();
    if (options.scheduleReconnect) {
      this._scheduleMeshPeerReconnect(peerId, options.reason || "peer-removed");
    }
  }

  _requestMeshStandbyReconnect(peerId, entry, failureReason = "") {
    const connectionId = String(entry && entry.remoteMeshConnectionId || "").trim();
    if (
      this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || failureReason !== "channel-error"
      || !peerId
      || !this.meshAssignedStandbyUpstreamPeerIds.has(peerId)
      || !entry
      || entry.direction !== "inbound"
      || !connectionId
      || !isWebSocketOpen(this.ws)
    ) {
      return false;
    }
    const sent = this._sendSignal({
      type: "signal",
      to: peerId,
      data: {
        meshReconnectRequest: {
          connectionId,
          topologyEpoch: this.meshTopologyEpoch,
          reason: String(failureReason || "standby-edge-failed").slice(0, 64)
        }
      }
    });
    if (!sent) {
      this.stats.meshStandbyReconnectRequestSendFailures += 1;
      return false;
    }
    this.stats.meshStandbyReconnectRequestsSent += 1;
    this.emitter.emit("mesh-standby-reconnect-requested", {
      peerId,
      connectionId,
      topologyEpoch: this.meshTopologyEpoch,
      reason: String(failureReason || "")
    });
    return true;
  }

  _handleMeshPeerReconnectRequest(peerId, request = {}) {
    this.stats.meshPeerReconnectRequestsReceived += 1;
    const connectionId = String(request.connectionId || "").trim();
    const topologyEpoch = toSafeInteger(request.topologyEpoch);
    const entry = this.peerConnections.get(peerId);
    const assignedDownstream = this.meshAssignedDownstreamPeerIds.has(peerId)
      || this.meshAssignedStandbyDownstreamPeerIds.has(peerId)
      || this.meshPendingDownstreamPeerIds.has(peerId);
    if (
      this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || !assignedDownstream
      || topologyEpoch !== this.meshTopologyEpoch
      || !entry
      || entry.direction !== "outbound"
      || !connectionId
      || connectionId !== String(entry.meshConnectionId || "")
    ) {
      this.stats.meshPeerReconnectRequestsRejected += 1;
      this.emitter.emit("mesh-peer-reconnect-request-rejected", {
        peerId,
        connectionId,
        topologyEpoch,
        reason: "stale-or-unassigned"
      });
      return false;
    }
    this.stats.meshPeerReconnectRequestsAccepted += 1;
    this._removeMeshPeer(peerId, {
      reason: "remote-reconnect-request",
      suppressEstablishedFailure: true,
      scheduleReconnect: true
    });
    this.emitter.emit("mesh-peer-reconnect-request-accepted", {
      peerId,
      connectionId,
      topologyEpoch,
      reason: String(request.reason || "")
    });
    return true;
  }

  _clearReconnectTimer() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  _handleUnexpectedClose(expectedSocket = null) {
    if (expectedSocket && this.ws !== expectedSocket) {
      return false;
    }
    const wasStable = this.stats.connectedAt > 0
      && Date.now() - this.stats.connectedAt >= this.reconnectStableMs;
    this.ws = null;
    this._stopStallWatchdog();
    if (!this.channel || !this._channelIsLive()) this._closeMeshPeers({ preserveStartup: this._canResumeSignedMesh() });
    this.emitter.emit("closed", { room: this.room });
    if (this.userClosed || !this.autoReconnect) {
      return true;
    }
    if (wasStable) {
      this.reconnectAttempts = 0;
    }
    this._scheduleReconnect();
    return true;
  }

  _startStallWatchdog() {
    this._stopStallWatchdog();
    if (this.sharedPlayback) {
      this.sharedPlaybackTimer = setInterval(() => this._tickSharedPlayback(), 100);
    }
    if (!this.stallTimeoutMs && !this.firstMediaTimeoutMs) {
      return;
    }
    const watchdogTimeouts = [this.stallTimeoutMs, this.firstMediaTimeoutMs]
      .filter((value) => value > 0);
    const tick = Math.max(1000, Math.min(2000, ...watchdogTimeouts));
    // Wall timestamps remain available for diagnostics and protocol deadlines.
    // Local silence/first-media durations must survive OS clock corrections.
    const watchdogStartedAt = performance.now();
    let firstMediaAttemptAt = watchdogStartedAt;
    this.stallTimer = setInterval(() => {
      if (this.userClosed || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return;
      }
      if (this.channel?.blocked) {
        // A paused, expired or offline channel is idle until its next session,
        // not stalled. Restart the first-media wait when that session begins.
        firstMediaAttemptAt = performance.now();
        return;
      }
      const now = Date.now();
      const routeHealthSent = this._maybeSendMeshRouteHealth(now);
      if (this.meshSourceRequestPendingUntil && now < this.meshSourceRequestPendingUntil) {
        return;
      }
      if (this.meshRelayFallbackActiveUntil && now < this.meshRelayFallbackActiveUntil) {
        return;
      }
      // Fresh arrivals can still fall behind production. Use the existing
      // sustained low-buffer evidence, only at controller-selected seeders.
      if (routeHealthSent && this.signingEnabled && this.verifySignatures
        && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
        && this.meshRelaySeedEligible && this.meshRelayFallbackEligible
        && this.meshDeliveryState?.state === "deficit"
        && this.stats.lastSourcePathType === "peer-datachannel"
        && this._requestRelayFallbackOnStall(now, "peer-delivery-deficit")) {
        return;
      }
      if (!this.lastChunkAt) {
        const timeoutsBefore = this.stats.firstMediaTimeouts;
        this._handleFirstMediaTimeout(now, performance.now() - firstMediaAttemptAt, performance.now() - watchdogStartedAt);
        if (this.stats.firstMediaTimeouts !== timeoutsBefore) firstMediaAttemptAt = performance.now();
        return;
      }
      if (!this.stallTimeoutMs || performance.now() - (this.lastChunkMonotonicAt ?? watchdogStartedAt) < this.stallTimeoutMs) {
        return;
      }
      this._handleStall();
    }, tick);
  }

  _stopStallWatchdog() {
    if (this.sharedPlaybackTimer) clearInterval(this.sharedPlaybackTimer);
    this.sharedPlaybackTimer = null;
    this.sharedClock = null;
    this.sharedClockPending = null;
    this.sharedClockLastRequestMs = -Infinity;
    if (this.stallTimer) {
      clearInterval(this.stallTimer);
      this.stallTimer = null;
    }
    this._clearPlaybackHealthCheck();
  }

  _handleFirstMediaTimeout(now = Date.now(), elapsedMs = null, connectedElapsedMs = elapsedMs) {
    // Deliberately not gated on lifetime chunksReceived. Reconnecting clears
    // lastChunkAt but not the chunk counter, so a viewer that had media, lost
    // its socket, and never resumed used to fall into a dead zone: the stall
    // watchdog skips it because lastChunkAt is 0, and this path skipped it
    // because it had received media once. Nothing ran, and the viewer sat dark
    // forever. What matters is whether media has arrived on *this* connection,
    // which is exactly what lastChunkAt tracks.
    if (
      !this.firstMediaTimeoutMs
      || this.lastChunkAt
      || !this.ws
      || this.ws.readyState !== WebSocket.OPEN
    ) {
      return false;
    }
    const connectedAt = toSafeInteger(this.stats.connectedAt);
    const lastAttemptAt = toSafeInteger(this.stats.firstMediaTimeoutLastAt);
    const waitStartedAt = Math.max(connectedAt, lastAttemptAt);
    const waitedMs = elapsedMs === null ? now - waitStartedAt : elapsedMs;
    if (!waitStartedAt || waitedMs < this.firstMediaTimeoutMs) {
      return false;
    }
    if (
      (!this.meshEnabled && (!this.autoReconnect || !this.meshPublisherPeerId))
      || (this.meshEnabled && !this.meshRelayFallbackEnabled)
    ) {
      return false;
    }

    this.stats.firstMediaTimeouts += 1;
    this.stats.firstMediaTimeoutLastAt = now;
    this.emitter.emit("first-media-timeout", {
      room: this.room,
      connectedAt,
      waitedMs: Math.max(0, connectedElapsedMs === null ? now - connectedAt : connectedElapsedMs),
      publisherPeerId: this.meshPublisherPeerId
    });
    if (!this.meshEnabled) {
      const staleSocket = this.ws;
      this.firstMediaTimeoutPendingRecovery = true;
      this.stats.firstMediaTimeoutReconnects += 1;
      this.emitter.emit("stalled", {
        room: this.room,
        recovery: "reconnect",
        reason: "first-media-timeout"
      });
      try {
        staleSocket.close(4000, "first-media-timeout");
      } catch {
        // Route through the reconnect path even when a half-open browser socket
        // cannot complete its close handshake.
      }
      this._handleUnexpectedClose(staleSocket);
      return true;
    }
    if (!this._requestRelayFallbackOnStall(now, "first-media-timeout")) {
      return false;
    }
    this.firstMediaTimeoutPendingRecovery = true;
    this.stats.firstMediaTimeoutFallbackRequests += 1;
    this.emitter.emit("stalled", {
      room: this.room,
      recovery: "relay-fallback",
      reason: "first-media-timeout"
    });
    return true;
  }

  _handleStall() {
    if (!this.ws) {
      return;
    }
    const now = Date.now();
    const sourceHealth = this._sourceHealthSnapshot(now);
    const sourceRequestTimedOut = this.meshSourceRequestPendingUntil > 0
      && now >= this.meshSourceRequestPendingUntil;
    if (sourceRequestTimedOut) {
      this.meshSourceRequestPendingUntil = 0;
      this.stats.meshSourceRequestTimeouts += 1;
      this.stats.meshSourceRequestLastTimeoutAt = now;
      this.stats.meshSourceRequestLastTimeoutMs = this.lastMeshSourceRequestAt
        ? now - this.lastMeshSourceRequestAt
        : null;
      this.emitter.emit("mesh-source-request-timeout", {
        publisherPeerId: this.meshPublisherPeerId,
        lastSourcePeerId: this.stats.lastSourcePeerId,
        chunksReceived: this.stats.chunksReceived
      });
      const assignedRecovery = this._requestAssignedMeshRecoveryOnStall(now);
      if (assignedRecovery) {
        this.stats.meshStallReconnectsSuppressed += 1;
        this.emitter.emit("stalled", {
          room: this.room,
          recovery: assignedRecovery,
          reason: "source-request-timeout"
        });
        return;
      }
      if (this._requestRelayFallbackOnStall(now, "source-request-timeout")) {
        this.emitter.emit("stalled", {
          room: this.room,
          recovery: "relay-fallback"
        });
        return;
      }
    }
    const assignedRecovery = !sourceRequestTimedOut
      ? this._requestAssignedMeshRecoveryOnStall(now)
      : "";
    if (assignedRecovery) {
      this.stats.meshStallReconnectsSuppressed += 1;
      this.emitter.emit("stalled", {
        room: this.room,
        recovery: assignedRecovery,
        reason: "peer-source-stall"
      });
      return;
    }
    if (
      !sourceRequestTimedOut
      && sourceHealth.isPeerSource
      && !sourceHealth.isStaleForSourceRequest
    ) {
      if (this._requestSourceDecisionFallbackOnStall(now, sourceHealth)) {
        this.emitter.emit("stalled", {
          room: this.room,
          recovery: "relay-fallback",
          reason: "source-decision-peer-bypass"
        });
        return;
      }
      return;
    }
    if (!sourceRequestTimedOut && this._requestPublisherSourceOnStall(now, sourceHealth)) {
      this.emitter.emit("stalled", {
        room: this.room,
        recovery: "mesh-source-request"
      });
      return;
    }
    if (
      !sourceRequestTimedOut
      && sourceHealth.hasSource
      && sourceHealth.isPeerSource
      && !sourceHealth.isPublisherSource
      && sourceHealth.isStaleForSourceRequest
      && this._requestRelayFallbackOnStall(now, "peer-source-stall")
    ) {
      this.emitter.emit("stalled", {
        room: this.room,
        recovery: "relay-fallback"
      });
      return;
    }
    if (
      !sourceRequestTimedOut
      && sourceHealth.hasSource
      && !sourceHealth.isPeerSource
      && sourceHealth.pathType === "chunkcast-ws-fallback"
      && sourceHealth.isStaleForSourceRequest
      && this._requestRelayFallbackOnStall(now, "relay-fallback-stall")
    ) {
      this.emitter.emit("stalled", {
        room: this.room,
        recovery: "relay-fallback"
      });
      return;
    }
    // Reset so the watchdog does not retrigger before the rejoin completes;
    // closing the socket routes through the reconnect path for a fresh segment.
    this.lastChunkAt = 0;
    this.lastChunkMonotonicAt = null;
    recordSdkError(this, "viewer-stall", null, {
      message: "Viewer stalled without source request or relay fallback recovery"
    });
    this.emitter.emit("stalled", { room: this.room });
    try {
      this.ws.close(4000, "viewer-stall");
    } catch {
      // ignore
    }
  }

  _requestAssignedMeshRecoveryOnStall(now = Date.now()) {
    if (
      this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || !this.meshEnabled
      || !this.meshAssignedUpstreamPeerId
      || !isWebSocketOpen(this.ws)
    ) {
      return false;
    }
    let requested = false;
    let viableStandbys = 0;
    if (this.signingEnabled && this.expectedSequence !== null) {
      for (const peerId of this.meshAssignedStandbyUpstreamPeerIds) {
        const entry = this.peerConnections.get(peerId);
        const liveness = this.meshStandbyLivenessByPeer.get(peerId);
        if (
          !entry
          || entry.closed
          || entry.direction !== "inbound"
          || !entry.remoteMeshRepair
          || !entry.channel
          || entry.channel.readyState !== "open"
          || !liveness
        ) {
          continue;
        }
        viableStandbys += 1;
        requested = this._maybeRequestMeshStandbyRefill(
          liveness,
          now,
          { force: true }
        ) || requested;
      }
    }
    if (
      viableStandbys > 0
      && (requested || this.meshRepairRequestsByPeer.size > 0)
    ) {
      this.stats.meshStallAssignedRecoveryAttempts += 1;
      // An observed stall is current-route evidence, not evidence inherited
      // from the prior parent. Do not let topology grace suppress this forced
      // controller report.
      this.meshRouteHealthTopologyGraceUntil = 0;
      this._maybeSendMeshRouteHealth(now, true);
      return "mesh-multi-source";
    }

    // A transient topology can leave an assigned viewer with no usable
    // standby. Closing the healthy signaling socket here discards its peer id,
    // assignments, MediaSource, and any newly arriving path while the
    // controller is already able to replan or grant bounded relay rescue.
    // Report the stalled assigned edge and preserve the session.
    this.meshRouteHealthTopologyGraceUntil = 0;
    this._maybeSendMeshRouteHealth(now, true);
    if (this.meshRelayFallbackEnabled && this.meshRelayFallbackEligible) {
      return false;
    }
    this.stats.meshStallControllerRecoveryRequests += 1;
    return "mesh-controller";
  }

  _requestPublisherSourceOnStall(now = Date.now(), sourceHealth = null) {
    sourceHealth = sourceHealth || this._sourceHealthSnapshot(now);
    if (!sourceHealth.canRequestPublisherSource) {
      return false;
    }
    const lastChunkAgeMs = sourceHealth.lastChunkAgeMs;
    const requestId = `${this.peerId || "viewer"}-${this.meshSourceRequestSequence + 1}`;
    const request = {
      requestId,
      requestedAt: now,
      reason: "stall",
      lastSourcePeerId: sourceHealth.sourcePeerId,
      lastChunkAgeMs,
      chunksReceived: this.stats.chunksReceived,
      sourceHealth: sourceRequestHealthSnapshot(sourceHealth)
    };

    this.stats.meshSourceRequestLastAttemptAt = now;
    this.stats.meshSourceRequestLastId = requestId;
    const sent = this._sendSignal({
      type: "signal",
      to: this.meshPublisherPeerId,
      data: {
        sourceRequest: request
      }
    });
    if (!sent) {
      this.stats.meshSourceRequestSendFailures += 1;
      this.stats.meshSourceRequestLastFailedAt = now;
      this.emitter.emit("mesh-source-request-send-failed", {
        requestId,
        publisherPeerId: this.meshPublisherPeerId,
        lastSourcePeerId: sourceHealth.sourcePeerId,
        lastChunkAgeMs
      });
      return false;
    }

    this.meshSourceRequestSequence += 1;
    this.lastMeshSourceRequestAt = now;
    this.meshSourceRequestPendingUntil = now + this.meshSourceRequestRecoveryMs;
    this.stats.meshSourceRequestsSent += 1;
    this.stats.meshSourceRequestSignalsSent += 1;
    this.stats.meshSourceRequestLastSentAt = now;
    this.stats.meshSourceRequestLastRecoveryMs = null;
    this.stats.meshSourceRequestLastTimeoutMs = null;
    this.emitter.emit("mesh-source-requested", {
      requestId,
      publisherPeerId: this.meshPublisherPeerId,
      lastSourcePeerId: sourceHealth.sourcePeerId,
      lastChunkAgeMs
    });
    return true;
  }

  _requestSourceDecisionFallbackOnStall(now = Date.now(), sourceHealth = null) {
    if (this.meshSourceDecisionFallbackMode !== SOURCE_DECISION_FALLBACK_ENFORCE) {
      return false;
    }
    sourceHealth = sourceHealth || this._sourceHealthSnapshot(now);
    const decision = snapshotViewerSourceDecision(sourceHealth);
    const primaryPathType = decision && decision.primary
      ? normalizeSourcePathType(decision.primary.pathType, "")
      : "";
    const sourcePeerId = String(sourceHealth && sourceHealth.sourcePeerId || "");
    if (
      !decision
      || decision.peerPreferenceBypassed !== true
      || primaryPathType !== "chunkcast-ws"
      || !sourceHealth
      || sourceHealth.isPeerSource !== true
      || !sourcePeerId
    ) {
      this.stats.meshSourceDecisionFallbackSkips += 1;
      return false;
    }
    const scoreDelta = Number(decision.bestPeerScore) - Number(decision.bestOverallScore);
    if (this._requestRelayFallbackOnStall(now, "source-decision-peer-bypass")) {
      this.stats.meshSourceDecisionFallbackRequests += 1;
      this.stats.meshSourceDecisionFallbackLastAt = now;
      this.stats.meshSourceDecisionFallbackLastPeerId = sourcePeerId;
      this.stats.meshSourceDecisionFallbackLastScoreDelta = Number.isFinite(scoreDelta) ? scoreDelta : null;
      this.stats.meshSourceDecisionFallbackLastReason = decision.peerPreferenceBypassReason || "peer-score-margin";
      this.emitter.emit("mesh-source-decision-fallback-requested", {
        sourcePeerId,
        reason: this.stats.meshSourceDecisionFallbackLastReason,
        scoreDelta: this.stats.meshSourceDecisionFallbackLastScoreDelta,
        peerPreferenceScoreMargin: decision.peerPreferenceScoreMargin
      });
      return true;
    }
    this.stats.meshSourceDecisionFallbackSkips += 1;
    return false;
  }

  // A viewer the controller assigned an upstream to is "covered" as far as the
  // plan is concerned, so it is not relay-fallback eligible. If that peer link
  // never actually forms â€” a signaling blip, a blocked ICE path â€” it has no
  // upstream that works and no way to ask for one, and the controller cannot
  // help either once it runs out of replacement peers. Having received nothing
  // at all past the first-media deadline is the narrow, self-limiting signal
  // that this peer genuinely cannot be served by peers, so let it ask. The relay
  // still decides whether to admit it.
  /**
   * Reports an assigned upstream this viewer cannot reach, so the controller can
   * hand it a different parent.
   *
   * Nothing did this before. The only connect-timeout in the SDK exists to
   * trigger the TURN fallback and is gated on `rtcFallbackConfig` being set â€”
   * which production deliberately does not set, since Fastcast already relays
   * and TURN would only relay the same bytes on someone else's machine. So when
   * ICE stalled in `checking`, no timer fired at all: the viewer sat dark until
   * it gave up and pulled relay media, and the controller went on believing the
   * edge was fine. Re-parenting costs no server bandwidth, which is why it is
   * worth a signal of its own.
   */
  _armMeshUpstreamReachabilityWatchdog(upstreamChanged = true) {
    const upstreamPeerId = this.meshAssignedUpstreamPeerId;
    if (
      !upstreamPeerId
      || !this.meshEnabled
      || this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || this.meshUpstreamUnreachableTimeoutMs <= 0
    ) {
      this._clearMeshUpstreamReachabilityWatchdog();
      return;
    }
    const entry = this.peerConnections.get(upstreamPeerId);
    if (entry && entry.channel && entry.channel.readyState === "open") {
      this._clearMeshUpstreamReachabilityWatchdog();
      return;
    }
    // Room-wide replans can advance the topology epoch without changing this
    // viewer's parent. Keep the original deadline in that case; otherwise a
    // busy room whose membership changes every few seconds could postpone the
    // report forever.
    if (!upstreamChanged && this.meshUpstreamReachabilityTimer) {
      return;
    }
    this._clearMeshUpstreamReachabilityWatchdog();
    this.meshUpstreamReachabilityTimer = setTimeout(() => {
      this.meshUpstreamReachabilityTimer = null;
      // Use the latest epoch for an unchanged assignment. The server validates
      // reports against its current plan, and unrelated replans should not make
      // a genuinely dead edge's report stale.
      this._reportMeshUpstreamUnreachable(upstreamPeerId, this.meshTopologyEpoch);
    }, this.meshUpstreamUnreachableTimeoutMs);
  }

  _clearMeshUpstreamReachabilityWatchdog() {
    if (this.meshUpstreamReachabilityTimer) {
      clearTimeout(this.meshUpstreamReachabilityTimer);
      this.meshUpstreamReachabilityTimer = null;
    }
  }

  _syncMeshStandbyReachabilityWatchdogs(previousPeerIds = new Set()) {
    if (
      !this.meshEnabled
      || this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || this.meshUpstreamUnreachableTimeoutMs <= 0
    ) {
      this._clearMeshStandbyReachabilityWatchdogs();
      return;
    }
    for (const [peerId, timer] of this.meshStandbyReachabilityTimers) {
      if (!this.meshAssignedStandbyUpstreamPeerIds.has(peerId)) {
        clearTimeout(timer);
        this.meshStandbyReachabilityTimers.delete(peerId);
      }
    }
    for (const peerId of this.meshAssignedStandbyUpstreamPeerIds) {
      const entry = this.peerConnections.get(peerId);
      if (entry && entry.channel && entry.channel.readyState === "open") {
        const timer = this.meshStandbyReachabilityTimers.get(peerId);
        if (timer) {
          clearTimeout(timer);
          this.meshStandbyReachabilityTimers.delete(peerId);
        }
        continue;
      }
      // Preserve the original deadline across unrelated room-wide replans.
      if (previousPeerIds.has(peerId) && this.meshStandbyReachabilityTimers.has(peerId)) {
        continue;
      }
      const previousTimer = this.meshStandbyReachabilityTimers.get(peerId);
      if (previousTimer) {
        clearTimeout(previousTimer);
      }
      const timer = setTimeout(() => {
        if (this.meshStandbyReachabilityTimers.get(peerId) !== timer) {
          return;
        }
        this.meshStandbyReachabilityTimers.delete(peerId);
        this._reportMeshStandbyUnreachable(peerId, this.meshTopologyEpoch);
      }, this.meshUpstreamUnreachableTimeoutMs);
      this.meshStandbyReachabilityTimers.set(peerId, timer);
    }
  }

  _clearMeshStandbyReachabilityWatchdogs() {
    for (const timer of this.meshStandbyReachabilityTimers.values()) {
      clearTimeout(timer);
    }
    this.meshStandbyReachabilityTimers.clear();
  }

  _markMeshUpstreamReachable(peerId) {
    if (
      peerId
      && peerId === this.meshAssignedUpstreamPeerId
    ) {
      this._clearMeshUpstreamReachabilityWatchdog();
      return true;
    }
    const standbyTimer = peerId && this.meshStandbyReachabilityTimers.get(peerId);
    if (standbyTimer) {
      clearTimeout(standbyTimer);
      this.meshStandbyReachabilityTimers.delete(peerId);
      return true;
    }
    return false;
  }

  _reportMeshUpstreamUnreachable(upstreamPeerId, epoch) {
    // Anything that changed since the timer was armed makes the report stale:
    // a newer plan, a different parent, or a link that came up after all.
    if (
      epoch !== this.meshTopologyEpoch
      || upstreamPeerId !== this.meshAssignedUpstreamPeerId
      || !this.ws
      || this.ws.readyState !== WebSocket.OPEN
    ) {
      return false;
    }
    const entry = this.peerConnections.get(upstreamPeerId);
    const channelOpen = Boolean(entry && entry.channel && entry.channel.readyState === "open");
    if (channelOpen) {
      return false;
    }
    const sent = this._sendSignal({
      type: "mesh-peer-unreachable",
      peerId: upstreamPeerId,
      topologyEpoch: epoch,
      reason: entry ? "connect-stalled" : "no-offer"
    });
    if (sent) {
      this.stats.meshUpstreamUnreachableReports += 1;
      this.emitter.emit("mesh-upstream-unreachable", {
        peerId: upstreamPeerId,
        topologyEpoch: epoch
      });
    }
    return sent;
  }

  _reportMeshEstablishedUpstreamFailure(peerId, entry, failureReason = "") {
    if (
      this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || !peerId
      || peerId !== this.meshAssignedUpstreamPeerId
      || !entry
      || entry.direction !== "inbound"
      || (
        toSafeInteger(entry.framesReceived) < 1
        && toSafeInteger(entry.lastReceiveAt) < 1
      )
      || !isWebSocketOpen(this.ws)
    ) {
      return false;
    }
    const sent = this._sendSignal({
      type: "mesh-peer-unreachable",
      peerId,
      topologyEpoch: this.meshTopologyEpoch,
      reason: "established-edge-failed",
      failureReason: String(failureReason || "").slice(0, 64),
      framesReceived: toSafeInteger(entry.framesReceived)
    });
    if (sent) {
      this.stats.meshEstablishedUpstreamFailureReports += 1;
      this.emitter.emit("mesh-upstream-failed", {
        peerId,
        topologyEpoch: this.meshTopologyEpoch,
        reason: String(failureReason || "")
      });
    }
    return sent;
  }

  _clearMeshActiveRecovery() {
    if (this.meshActiveRecoveryTimer) {
      clearTimeout(this.meshActiveRecoveryTimer);
      this.meshActiveRecoveryTimer = null;
    }
    this.meshActiveRecovery = null;
  }

  _meshActiveRecoveryPeerCandidates(now = Date.now()) {
    let peerCandidateCount = 0;
    let peerRepairRequested = false;
    const assignedPeerIds = new Set([
      this.meshAssignedUpstreamPeerId,
      ...this.meshAssignedStandbyUpstreamPeerIds
    ].filter(Boolean));
    for (const peerId of assignedPeerIds) {
      if (
        this.meshActiveRecovery
        && peerId === this.meshActiveRecovery.upstreamPeerId
      ) {
        continue;
      }
      const entry = this.peerConnections.get(peerId);
      if (
        !entry
        || entry.closed
        || entry.direction !== "inbound"
        || !entry.channel
        || entry.channel.readyState !== "open"
      ) {
        continue;
      }
      peerCandidateCount += 1;
      const liveness = this.meshStandbyLivenessByPeer.get(peerId);
      if (
        peerId !== this.meshAssignedUpstreamPeerId
        && entry.remoteMeshRepair
        && liveness
      ) {
        peerRepairRequested = this._maybeRequestMeshStandbyRefill(
          liveness,
          now,
          { force: true }
        ) || peerRepairRequested;
      }
    }
    return {
      peerCandidateCount,
      peerRepairRequested: peerRepairRequested || this.meshRepairRequestsByPeer.size > 0
    };
  }

  _meshActiveRecoveryRelayDelayMs(state) {
    if (!state || state.peerCandidateCount < 1) {
      return 0;
    }
    let delayMs = this.meshActiveRecoveryHedgeMs;
    const bufferedAheadMs = Number(state.bufferAtFailureMs);
    if (Number.isFinite(bufferedAheadMs) && bufferedAheadMs >= 0) {
      delayMs = Math.min(
        delayMs,
        Math.max(0, Math.round(bufferedAheadMs - MESH_REPAIR_BUFFER_RESERVE_MS))
      );
    }
    return Math.max(0, delayMs);
  }

  _scheduleMeshActiveRecoveryAdvance(delayMs) {
    if (!this.meshActiveRecovery || this.meshActiveRecoveryTimer) {
      return false;
    }
    const safeDelayMs = Math.max(0, toSafeInteger(delayMs));
    this.meshActiveRecoveryTimer = setTimeout(() => {
      this.meshActiveRecoveryTimer = null;
      this._advanceMeshActiveRecovery(Date.now(), "hedge-deadline");
    }, safeDelayMs);
    return true;
  }

  _beginMeshActiveRecovery(upstreamPeerId, reason = "established-edge-failed", now = Date.now()) {
    if (
      this.meshActiveRecovery
      || this.meshTopologyMode !== MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      || !this.meshEnabled
      || !isWebSocketOpen(this.ws)
    ) {
      return false;
    }
    const playback = this._playbackStatsSnapshot();
    const bufferedAheadMs = Number(playback && (playback.deadlineBufferedAheadMs ?? playback.bufferedAheadMs));
    this.meshActiveRecovery = {
      upstreamPeerId: String(upstreamPeerId || ""),
      topologyEpoch: this.meshTopologyEpoch,
      reason: String(reason || "established-edge-failed").slice(0, 64),
      startedAt: now,
      bufferAtFailureMs: Number.isFinite(bufferedAheadMs)
        ? Math.max(0, Math.round(bufferedAheadMs))
        : null,
      peerCandidateCount: 0,
      peerRepairRequested: false,
      relayRequested: false
    };
    this.stats.meshActiveRecoveriesStarted += 1;
    this.stats.meshActiveRecoveryLastStartedAt = now;
    this.stats.meshActiveRecoveryLastBufferAtFailureMs =
      this.meshActiveRecovery.bufferAtFailureMs;
    this.stats.meshActiveRecoveryLastReason = this.meshActiveRecovery.reason;
    this.emitter.emit("mesh-active-recovery-started", {
      ...this.meshActiveRecovery
    });
    this._advanceMeshActiveRecovery(now, "established-edge-failed");
    return true;
  }

  _advanceMeshActiveRecovery(now = Date.now(), trigger = "") {
    const state = this.meshActiveRecovery;
    if (!state || !isWebSocketOpen(this.ws)) {
      return false;
    }
    const candidates = this._meshActiveRecoveryPeerCandidates(now);
    state.peerCandidateCount = candidates.peerCandidateCount;
    state.peerRepairRequested = state.peerRepairRequested || candidates.peerRepairRequested;
    if (state.relayRequested || this.meshRelayFallbackRecovered) {
      return true;
    }
    const relayDelayMs = this._meshActiveRecoveryRelayDelayMs(state);
    const elapsedMs = Math.max(0, now - state.startedAt);
    if (!this.meshRelayFallbackEligible) {
      return state.peerCandidateCount > 0 || state.peerRepairRequested;
    }
    if (elapsedMs < relayDelayMs) {
      this._scheduleMeshActiveRecoveryAdvance(relayDelayMs - elapsedMs);
      return true;
    }
    if (!this._requestRelayFallbackOnStall(now, "established-edge-failed")) {
      return state.peerCandidateCount > 0 || state.peerRepairRequested;
    }
    state.relayRequested = true;
    state.relayRequestedAt = now;
    state.relayTrigger = String(trigger || "");
    this.stats.meshActiveRecoveryRelayHedges += 1;
    this.emitter.emit("mesh-active-recovery-relay-hedged", {
      upstreamPeerId: state.upstreamPeerId,
      topologyEpoch: state.topologyEpoch,
      elapsedMs,
      bufferAtFailureMs: state.bufferAtFailureMs,
      peerCandidateCount: state.peerCandidateCount,
      peerRepairRequested: state.peerRepairRequested,
      trigger: state.relayTrigger
    });
    return true;
  }

  _completeMeshActiveRecovery(attribution, now = Date.now()) {
    const state = this.meshActiveRecovery;
    if (!state || !attribution) {
      return false;
    }
    const source = normalizeFrameSource(attribution, this.defaultSourcePathType);
    const relayWon = source.pathType.startsWith("chunkcast-ws")
      && Boolean(source.fallbackReason);
    // A frame already queued from the failed ordered DataChannel can finish
    // verification after its close event. It adds useful buffered media but
    // does not prove that recovery succeeded; require a different live peer.
    const peerWon = source.pathType === "peer-datachannel"
      && Boolean(source.sourcePeerId)
      && source.sourcePeerId !== state.upstreamPeerId;
    if (!relayWon && !peerWon) {
      return false;
    }
    if (this.meshActiveRecoveryTimer) {
      clearTimeout(this.meshActiveRecoveryTimer);
      this.meshActiveRecoveryTimer = null;
    }
    const outcome = relayWon ? "relay" : "peer";
    const recoveryMs = Math.max(0, now - state.startedAt);
    this.meshActiveRecovery = null;
    this.stats.meshActiveRecoveriesCompleted += 1;
    this.stats.meshActiveRecoveryLastCompletedAt = now;
    this.stats.meshActiveRecoveryLastRecoveryMs = recoveryMs;
    this.stats.meshActiveRecoveryLastOutcome = outcome;
    if (relayWon) {
      this.stats.meshActiveRecoveryRelayWins += 1;
    } else {
      this.stats.meshActiveRecoveryPeerWins += 1;
      this._requestRelayFallbackStopForPeerReturn(now, attribution);
    }
    this.emitter.emit("mesh-active-recovery-completed", {
      upstreamPeerId: state.upstreamPeerId,
      topologyEpoch: state.topologyEpoch,
      outcome,
      recoveryMs,
      pathType: source.pathType,
      sourcePeerId: source.sourcePeerId,
      bufferAtFailureMs: state.bufferAtFailureMs
    });
    return true;
  }

  _reportMeshStandbyUnreachable(peerId, epoch) {
    if (
      epoch !== this.meshTopologyEpoch
      || !this.meshAssignedStandbyUpstreamPeerIds.has(peerId)
      || !this.ws
      || this.ws.readyState !== WebSocket.OPEN
    ) {
      return false;
    }
    const entry = this.peerConnections.get(peerId);
    const channelOpen = Boolean(entry && entry.channel && entry.channel.readyState === "open");
    if (channelOpen) {
      return false;
    }
    const sent = this._sendSignal({
      type: "mesh-peer-unreachable",
      peerId,
      topologyEpoch: epoch,
      reason: entry ? "standby-connect-stalled" : "standby-no-offer"
    });
    if (sent) {
      this.stats.meshStandbyUnreachableReports += 1;
      this.emitter.emit("mesh-standby-unreachable", {
        peerId,
        topologyEpoch: epoch
      });
    }
    return sent;
  }

  _meshAssignedStartupStalled(now = Date.now()) {
    if (!this.meshAssignedUpstreamPeerId || !this.firstMediaTimeoutMs) {
      return false;
    }
    if (this.lastChunkAt) {
      // Media is arriving on this connection; a brief gap is the stall path's
      // problem, not a coverage problem.
      return false;
    }
    const connectedAt = toSafeInteger(this.stats.connectedAt);
    return Boolean(connectedAt && now - connectedAt >= this.firstMediaTimeoutMs);
  }

  _requestRelayFallbackOnStall(now = Date.now(), reason = "stall", options = null) {
    if (
      !this.meshRelayFallbackEnabled
      || !this.meshEnabled
      || !this.ws
      || this.ws.readyState !== WebSocket.OPEN
    ) {
      return false;
    }
    if (
      this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && !this.meshRelayFallbackEligible
      && !this._meshAssignedStartupStalled(now)
    ) {
      this.stats.meshRelayFallbackEligibilitySkips += 1;
      this.emitter.emit("mesh-relay-fallback-blocked", {
        reason: "peer-redistribution-required",
        seedRole: this.meshSeedRole,
        topologyEpoch: this.meshTopologyEpoch
      });
      return false;
    }
    const renew = Boolean(options && options.renew);
    if (!renew && this.meshRelayFallbackActiveUntil && now < this.meshRelayFallbackActiveUntil) {
      return true;
    }
    const durationMs = Math.max(1000, Math.floor(this.meshRelayFallbackDurationMs));
    const fallbackReason = String(reason || "stall");
    const replayBaseOnly = Boolean(
      (this.signingEnabled && this.expectedSequence !== null)
      || (this.header && !this.waitingForInitSegment)
    );
    const sent = this._sendSignal({
      type: "relay-fallback",
      action: "start",
      reason: fallbackReason,
      durationMs,
      lastSourcePeerId: this.stats.lastSourcePeerId,
      chunksReceived: this.stats.chunksReceived,
      replayBaseOnly,
      replaySegmentId: this.signingEnabled && Number.isSafeInteger(this.signingSegmentId)
        ? this.signingSegmentId
        : null,
      replayFromSequence: this.signingEnabled && this.expectedSequence !== null
        ? toUint32(this.expectedSequence)
        : null
    });
    if (!sent) {
      return false;
    }
    this.meshRelayFallbackActiveUntil = now + durationMs;
    this.meshRelayFallbackReason = fallbackReason;
    this.meshRelayFallbackRecovered = false;
    this.meshRelayFallbackAwaitingHeader = !renew;
    this.meshRelayFallbackSawPeerFrame = false;
    this.meshRelayFallbackStopPending = false;
    this.stats.meshRelayFallbackRequestsSent += 1;
    this.stats.meshRelayFallbackLastRequestAt = now;
    this.emitter.emit("mesh-relay-fallback-requested", {
      reason: this.meshRelayFallbackReason,
      durationMs,
      activeUntil: this.meshRelayFallbackActiveUntil,
      lastSourcePeerId: this.stats.lastSourcePeerId,
      chunksReceived: this.stats.chunksReceived,
      renewal: renew
    });
    return true;
  }

  _renewRelayFallbackIfNeeded(now = Date.now(), reason = "") {
    if (
      !this.meshRelayFallbackRecovered
      || this.meshRelayFallbackSawPeerFrame
      || this.meshRelayFallbackStopPending
      || !this.meshRelayFallbackActiveUntil
      || now >= this.meshRelayFallbackActiveUntil
    ) {
      return false;
    }
    const durationMs = Math.max(1000, Math.floor(this.meshRelayFallbackDurationMs));
    const renewLeadMs = Math.max(1000, Math.min(5000, Math.floor(durationMs / 2)));
    if (this.meshRelayFallbackActiveUntil - now > renewLeadMs) {
      return false;
    }
    return this._requestRelayFallbackOnStall(
      now,
      reason || this.meshRelayFallbackReason || "relay-fallback",
      { renew: true }
    );
  }

  _requestRelayFallbackStopForPeerReturn(now = Date.now(), attribution = null) {
    if (
      this.meshRelayFallbackStopPending
      || !this.meshRelayFallbackActiveUntil
      || now >= this.meshRelayFallbackActiveUntil
      || !this.ws
      || this.ws.readyState !== WebSocket.OPEN
    ) {
      return false;
    }
    const source = normalizeFrameSource(attribution, "peer-datachannel");
    const sent = this._sendSignal({
      type: "relay-fallback",
      action: "stop",
      reason: "peer-source-returned",
      lastSourcePeerId: source.sourcePeerId || this.stats.lastSourcePeerId,
      chunksReceived: this.stats.chunksReceived
    });
    if (!sent) {
      this.stats.meshRelayFallbackStopSendFailures += 1;
      return false;
    }
    this.meshRelayFallbackStopPending = true;
    this.stats.meshRelayFallbackStopsSent += 1;
    this.emitter.emit("mesh-relay-fallback-stop-requested", {
      reason: "peer-source-returned",
      lastSourcePeerId: source.sourcePeerId || this.stats.lastSourcePeerId,
      chunksReceived: this.stats.chunksReceived
    });
    return true;
  }

  _shouldSuppressRelayFallbackStartupFrame(frameType, attribution, byteLength = 0, now = Date.now()) {
    if (
      !this.meshRelayFallbackAwaitingHeader
      || !this.meshRelayFallbackActiveUntil
      || now >= this.meshRelayFallbackActiveUntil
    ) {
      return false;
    }
    const pathType = normalizeSourcePathType(attribution && attribution.pathType, "");
    if (pathType !== "chunkcast-ws-fallback") {
      return false;
    }
    if (frameType === FRAME_HEADER) {
      return false;
    }
    if (frameType !== FRAME_CHUNK && frameType !== FRAME_CHUNK_SIGNATURE) {
      return false;
    }
    this.stats.meshRelayFallbackSuppressedStartupFrames += 1;
    this.stats.meshRelayFallbackSuppressedStartupBytes += Math.max(0, Number(byteLength) || 0);
    if (frameType === FRAME_CHUNK) {
      this.stats.meshRelayFallbackSuppressedStartupChunks += 1;
    }
    return true;
  }

  _relayFallbackAttribution(now = Date.now()) {
    if (!this.meshRelayFallbackActiveUntil || now >= this.meshRelayFallbackActiveUntil) {
      return null;
    }
    return {
      pathType: "chunkcast-ws-fallback",
      sourcePeerId: null,
      fallbackReason: this.meshRelayFallbackReason || "relay-fallback"
    };
  }

  _shouldSuppressRelayFallbackPeerFrame(frameType, attribution, byteLength = 0, now = Date.now()) {
    if (
      !this.meshRelayFallbackRecovered
      || !this.meshRelayFallbackActiveUntil
      || now >= this.meshRelayFallbackActiveUntil
    ) {
      return false;
    }
    const pathType = normalizeSourcePathType(attribution && attribution.pathType, "");
    if (pathType !== "peer-datachannel") {
      return false;
    }
    if (
      frameType !== FRAME_HEADER
      && frameType !== FRAME_CHUNK
      && frameType !== FRAME_CHUNK_SIGNATURE
    ) {
      return false;
    }
    const verifiedAssigned = this.signingEnabled && this.verifySignatures
      && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED;
    // Queued peer replay is not proof that the peer has caught up to fallback.
    // Let the assigned peer's signed pairs reach verification; keep headers and
    // other peers suppressed until current verified media proves the handoff.
    if (verifiedAssigned && attribution.sourcePeerId === this.meshAssignedUpstreamPeerId
      && frameType !== FRAME_HEADER) return false;
    this.stats.meshRelayFallbackSuppressedPeerFrames += 1;
    this.stats.meshRelayFallbackSuppressedPeerBytes += Math.max(0, Number(byteLength) || 0);
    if (frameType === FRAME_CHUNK) {
      this.stats.meshRelayFallbackSuppressedPeerChunks += 1;
    }
    if (!verifiedAssigned) {
      this.meshRelayFallbackSawPeerFrame = true;
      this._requestRelayFallbackStopForPeerReturn(now, attribution);
    }
    return true;
  }

  _recordRelayFallbackHeader(attribution) {
    const pathType = normalizeSourcePathType(attribution && attribution.pathType, "");
    if (pathType !== "chunkcast-ws-fallback") {
      return;
    }
    this.meshRelayFallbackAwaitingHeader = false;
  }

  _shouldSuppressDuplicateStartupFrame(frameType, bytes, attribution = null) {
    if (this.waitingForInitSegment || !(bytes instanceof Uint8Array)) {
      return false;
    }
    const sourceKey = frameSourceKey(normalizeFrameSource(attribution, this.defaultSourcePathType));
    const replaySourceActive = this.duplicateStartupReplaySourceKeys.has(sourceKey);
    let pairedSuppression = null;
    if (
      this.signingEnabled
      && frameType === FRAME_CHUNK
      && this.meshStartupSignedFrameSuppressions.has(sourceKey)
    ) {
      const queue = this.meshStartupSignedFrameSuppressions.get(sourceKey);
      if (Array.isArray(queue) && queue.length > 0) {
        pairedSuppression = queue.shift();
      }
      if (!queue || queue.length === 0) {
        this.meshStartupSignedFrameSuppressions.delete(sourceKey);
      }
    }
    let signedReplaySuppression = null;
    if (
      pairedSuppression === null
      && replaySourceActive
      && this.signingEnabled
      && frameType === FRAME_CHUNK_SIGNATURE
      && this.expectedSequence !== null
    ) {
      const signature = parseSignatureFrame(bytes);
      const rawSequence = Number(signature && signature.seq);
      if (
        signature
        && String(signature.sid || "") === this.signingStreamId
        && toSafeInteger(signature.sg) === toSafeInteger(this.signingSegmentId)
        && Number.isSafeInteger(rawSequence)
        && rawSequence >= 0
        && rawSequence <= 0xffff_ffff
      ) {
        const sequence = toUint32(rawSequence);
        const expectedSequence = toUint32(this.expectedSequence);
        signedReplaySuppression = sequence !== expectedSequence;
        if (sequence > expectedSequence) {
          // A forced startup replay contains a recent cached suffix, not
          // necessarily the receiver's exact next pair. Never turn that suffix
          // into an artificial signed gap on an already-running stream. Ask the
          // existing exact repair scheduler for the missing prefix and keep
          // suppressing this source's replay until it reaches continuity.
          this._requestMeshRepairGapWindows(this.signingSegmentId, sequence);
        }
      }
    }
    const duplicateBaseFrame = pairedSuppression === null ? (
      frameType === FRAME_HEADER
      && this.lastHeaderFrame
      && bytesEqual(bytes, this.lastHeaderFrame)
    ) || (
      (frameType === FRAME_CHUNK || frameType === FRAME_CHUNK_SIGNATURE)
      && replaySourceActive
      && hasMeshStartupReplayFrame(this, bytes)
    ) || (
      signedReplaySuppression === true
    ) || (
      frameType === FRAME_CHUNK
      && this.lastInitFrames.some(frame => bytesEqual(bytes, frame))
    ) || (
      frameType === FRAME_CHUNK_SIGNATURE
      && this.lastInitFrames.some(frame => bytesEqual(bytes, frame))
    ) : pairedSuppression;
    if (this.signingEnabled && frameType === FRAME_CHUNK_SIGNATURE) {
      let queue = this.meshStartupSignedFrameSuppressions.get(sourceKey);
      if (!Array.isArray(queue)) {
        while (
          this.meshStartupSignedFrameSuppressions.size
          >= MESH_STARTUP_SIGNED_SUPPRESSION_MAX_ENTRIES
        ) {
          const oldestSourceKey = this.meshStartupSignedFrameSuppressions.keys().next().value;
          this.meshStartupSignedFrameSuppressions.delete(oldestSourceKey);
        }
        queue = [];
        this.meshStartupSignedFrameSuppressions.set(sourceKey, queue);
      }
      queue.push(Boolean(duplicateBaseFrame));
      if (queue.length > MESH_STARTUP_SIGNED_SUPPRESSION_MAX_ENTRIES) {
        queue.shift();
      }
    }

    if (!duplicateBaseFrame) {
      if (
        replaySourceActive
        && (
          frameType !== FRAME_CHUNK
          || pairedSuppression === null
        )
      ) {
        this.duplicateStartupReplaySourceKeys.delete(sourceKey);
      }
      return false;
    }
    if (frameType === FRAME_HEADER) {
      this.duplicateStartupReplaySourceKeys.add(sourceKey);
      if (this.duplicateStartupReplaySourceKeys.size > 64) {
        this.duplicateStartupReplaySourceKeys.delete(
          this.duplicateStartupReplaySourceKeys.values().next().value
        );
      }
    }
    this.stats.meshStartupDuplicateFramesSuppressed += 1;
    this.stats.meshStartupDuplicateBytesSuppressed += bytes.byteLength;
    if (frameType === FRAME_CHUNK) {
      this.stats.meshStartupDuplicateChunksSuppressed += 1;
      // A prepared replacement commonly begins with cached startup media that
      // the current upstream already delivered. Receiving an exact cached
      // chunk must stay out of playback. For signed streams, old cached bytes
      // do not establish catch-up: only current verified media may acknowledge
      // the staged replacement. Unsigned compatibility keeps the old behavior.
      const currentPair = this.signingEnabled && this.expectedSequence > 0
        ? getMeshRepairCacheEntry(this, this.signingSegmentId, this.expectedSequence - 1)
        : null;
      if (!this.signingEnabled || (currentPair && bytesEqual(currentPair.chunkFrame, bytes))) {
        this._maybeAcknowledgeMeshRouteTransition(attribution);
      }
    }
    return true;
  }

  _recordMeshSourceRequestRecovery(attribution) {
    if (!this.meshSourceRequestPendingUntil || !attribution || attribution.sourcePeerId !== this.meshPublisherPeerId) {
      return;
    }
    const now = Date.now();
    this.meshSourceRequestPendingUntil = 0;
    this.stats.meshSourceRequestRecoveries += 1;
    this.stats.meshSourceRequestLastRecoveredAt = now;
    this.stats.meshSourceRequestLastRecoveryMs = this.lastMeshSourceRequestAt
      ? now - this.lastMeshSourceRequestAt
      : null;
    this.emitter.emit("mesh-source-recovered", {
      publisherPeerId: this.meshPublisherPeerId,
      chunksReceived: this.stats.chunksReceived
    });
  }

  _recordRelayFallbackChunk(attribution, verification = null, isInitSegment = false) {
    const pathType = normalizeSourcePathType(attribution && attribution.pathType, "");
    if (pathType === "peer-datachannel" && this.signingEnabled && this.verifySignatures
      && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && attribution.sourcePeerId === this.meshAssignedUpstreamPeerId
      && this.meshRelayFallbackRecovered && !isInitSegment && verification
      && verification.segmentId === this.signingSegmentId
      && verification.sequence >= this.expectedSequence - 1) {
      this.meshRelayFallbackSawPeerFrame = true;
      this._requestRelayFallbackStopForPeerReturn(Date.now(), attribution);
    }
    if (!pathType.startsWith("chunkcast-ws") || !(attribution && attribution.fallbackReason)) {
      return;
    }
    const now = Date.now();
    this.stats.meshRelayFallbackChunks += 1;
    if (!this.meshRelayFallbackRecovered) {
      this.meshRelayFallbackRecovered = true;
      this.stats.meshRelayFallbackRecoveries += 1;
      if (this.meshSourceRequestPendingUntil) {
        this.meshSourceRequestPendingUntil = 0;
      }
      this.emitter.emit("mesh-relay-fallback-recovered", {
        reason: attribution.fallbackReason,
        chunksReceived: this.stats.chunksReceived
      });
    }
    this._renewRelayFallbackIfNeeded(now, attribution.fallbackReason);
  }

  _sourceRoutePeerPriority(peerId) {
    const safePeerId = String(peerId || "").trim();
    if (safePeerId && safePeerId === this.meshPublisherPeerId) {
      return 100;
    }
    return 0;
  }

  _shouldSuppressAlternatePeerChunk(attribution, byteLength) {
    const holdMs = toSafeInteger(this.meshSourceRouteHoldMs);
    if (holdMs <= 0 || !this.lastAcceptedSource || this.signingEnabled || this.requireSigned) {
      return false;
    }

    const active = this.lastAcceptedSource;
    const next = normalizeFrameSource(attribution, this.defaultSourcePathType);
    if (
      this.meshPendingUpstreamTransition
      && next.sourcePeerId === this.meshPendingUpstreamTransition.newUpstreamPeerId
    ) {
      return false;
    }
    if (
      normalizeSourcePathType(active.pathType, "") !== "peer-datachannel"
      || next.pathType !== "peer-datachannel"
    ) {
      return false;
    }

    const activePeerId = String(active.sourcePeerId || "").trim();
    const nextPeerId = String(next.sourcePeerId || "").trim();
    if (!activePeerId || !nextPeerId || activePeerId === nextPeerId) {
      return false;
    }

    const now = Date.now();
    const lastChunkAgeMs = ageMs(this.lastChunkAt, now);
    if (lastChunkAgeMs === null || lastChunkAgeMs >= holdMs) {
      return false;
    }

    const activePriority = this._sourceRoutePeerPriority(activePeerId);
    const nextPriority = this._sourceRoutePeerPriority(nextPeerId);
    if (nextPriority > activePriority) {
      return false;
    }

    const reason = nextPriority < activePriority ? "lower-priority-peer-held" : "active-peer-fresh";
    const bytes = toSafeInteger(byteLength);
    const event = {
      at: now,
      chunkIndex: toSafeInteger(this.stats.chunksReceived) + 1,
      activePeerId,
      suppressedPeerId: nextPeerId,
      activePriority,
      suppressedPriority: nextPriority,
      lastChunkAgeMs,
      holdMs,
      reason,
      bytes
    };
    this.stats.meshSourceRouteSuppressedChunks += 1;
    this.stats.meshSourceRouteSuppressedBytes += bytes;
    this.stats.meshSourceRouteSuppressionsByReason[reason] =
      (this.stats.meshSourceRouteSuppressionsByReason[reason] || 0) + 1;
    this.stats.meshSourceRouteLastSuppression = event;
    this.emitter.emit("source-route-suppressed", event);
    return true;
  }

  _recordAcceptedSource(attribution, byteLength) {
    const source = normalizeFrameSource(attribution, this.defaultSourcePathType);
    const sourceKey = frameSourceKey(source);
    if (sourceKey === this.lastAcceptedSourceKey) {
      return;
    }

    const previous = this.lastAcceptedSource;
    const reason = sourceSwitchReason(previous, source);
    const isInitial = !previous;
    const event = {
      at: Date.now(),
      chunkIndex: toSafeInteger(this.stats.chunksReceived),
      fromPathType: previous ? previous.pathType : "",
      fromPeerId: previous ? previous.sourcePeerId : null,
      toPathType: source.pathType,
      toPeerId: source.sourcePeerId,
      fallbackReason: source.fallbackReason,
      reason,
      bytes: toSafeInteger(byteLength)
    };

    if (!isInitial) {
      this.stats.sourceSwitches += 1;
      this.stats.sourceSwitchesByPath[source.pathType] =
        (this.stats.sourceSwitchesByPath[source.pathType] || 0) + 1;
      this.stats.sourceSwitchesByReason[reason] =
        (this.stats.sourceSwitchesByReason[reason] || 0) + 1;
    }
    this.stats.sourceSwitchTimeline.push(event);
    while (this.stats.sourceSwitchTimeline.length > SOURCE_SWITCH_TIMELINE_LIMIT) {
      this.stats.sourceSwitchTimeline.shift();
    }

    this.lastAcceptedSourceKey = sourceKey;
    this.lastAcceptedSource = {
      pathType: source.pathType,
      sourcePeerId: source.sourcePeerId,
      fallbackReason: source.fallbackReason
    };
    this.emitter.emit("source-switch", event);
  }

  _scheduleReconnect() {
    if (this.reconnectTimer || this.userClosed) {
      return;
    }
    this.reconnectAttempts += 1;
    if (this.reconnectMaxAttempts && this.reconnectAttempts > this.reconnectMaxAttempts) {
      const error = new Error("Viewer reconnect attempts exhausted");
      recordSdkError(this, "viewer-reconnect-exhausted", error);
      this.emitter.emit("error", error);
      this.emitter.emit("reconnect-failed", { attempts: this.reconnectAttempts - 1 });
      return;
    }
    const delay = Math.max(reconnectBackoffDelay(this.reconnectBaseDelayMs, this.reconnectMaxDelayMs, this.reconnectAttempts),
      this.channel ? this.channel.recoveryUntil - performance.now() : 0);
    this.emitter.emit("reconnecting", { attempt: this.reconnectAttempts, delayMs: Math.round(delay) });
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this._reconnect().catch((error) => {
        recordSdkError(this, "viewer-reconnect-failed", error);
        this.emitter.emit("error", error);
        this._scheduleReconnect();
      });
    }, delay);
  }

  _canResumeSignedMesh() {
    return this.meshEnabled && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && this.signingEnabled && !this.waitingForInitSegment
      && Number.isSafeInteger(this.expectedSequence) && this.signerKey
      && this.lastHeaderFrame && this.lastInitFrames.length > 0
      && this.mediaSource && this.mediaSource.readyState === "open";
  }

  async _reconnect() {
    if (this.userClosed) {
      return;
    }

    if (this.channel && this._channelIsLive()) {
      const ws = await this._connectWebSocket(this.getViewUrl());
      if (this.userClosed) { ws.close(); return; }
      this.ws = ws;
      this.stats.connectedAt = Date.now();
      this._startStallWatchdog();
      this.emitter.emit("reconnected", { room: this.room, viewUrl: this.getViewUrl() });
      return;
    }

    const firstMediaTimeoutPendingRecovery = this.firstMediaTimeoutPendingRecovery;
    this.ws = null;
    const resumeSignedMesh = this._canResumeSignedMesh();
    this._closeMeshPeers({ preserveStartup: resumeSignedMesh });
    if (resumeSignedMesh) {
      // Signaling loss does not invalidate accepted signed media or its decoder.
      // Remove obsolete transport work, retaining the verified sequence/hash.
      this.pendingSignatureQueues.clear();
      this.pendingSignatureCount = 0;
      this.meshStartupSignedFrameSuppressions.clear();
      this.duplicateStartupReplaySourceKeys.clear();
      this._clearMeshRepairRequests();
    } else {
      this._teardownMediaSource();
      this._resetPlaybackState();
    }
    this.firstMediaTimeoutPendingRecovery = firstMediaTimeoutPendingRecovery;

    const viewUrl = this.getViewUrl();
    const ws = await this._connectWebSocket(viewUrl);
    if (this.userClosed) {
      try {
        ws.close(1000, "viewer-stopped-during-reconnect");
      } catch {
        // ignore
      }
      return;
    }

    this.ws = ws;
    this.stats.connectedAt = Date.now();
    this.lastChunkAt = 0;
    this.lastChunkMonotonicAt = null;
    this._startStallWatchdog();
    // reconnectAttempts is cleared on the next stable close, not here, so a
    // relay that drops us again immediately still counts toward the budget.
    this.emitter.emit("reconnected", { room: this.room, viewUrl });
    this.emitter.emit("connected", { room: this.room, viewUrl });
  }

  _resetPlaybackState() {
    this.playbackCacheRecoveryFirstGeneration = null;
    this.playbackCacheRecoveryGeneration = null;
    this._cancelMeshLiveAssist("playback-reset");
    this.meshLiveAssistRearmPending = false;
    this.meshLiveAssistAwaitingTopologyEpoch = 0;
    this.meshLiveAssistSourcePerformance.clear();
    clearMeshLiveAssistProviderLeases(this);
    this._clearMeshActiveRecovery();
    this.mimeType = "";
    this.header = null;
    this.chunkQueue = [];
    this.queuedBytes = 0;
    this.waitingForInitSegment = true;
    this.pendingSignatureQueues.clear();
    this.pendingSignatureCount = 0;
    this.meshRepairPendingChunks.clear();
    this.meshRepairPendingBytes = 0;
    this._clearMeshRepairRequests();
    this.meshRepairRecentProactiveRanges = [];
    this.meshRepairDrainPromise = null;
    this.signingEnabled = false;
    this.signingAlgorithm = "";
    this.signingStreamId = "";
    this.signingSegmentId = 0;
    this.signerPublicKeyRaw = new Uint8Array(0);
    this.signerKey = null;
    this.expectedSequence = null;
    this.lastAcceptedChunkHash = null;
    this.lastHeaderFrame = null;
    this.lastInitFrames = [];
    this.duplicateStartupReplaySourceKeys.clear();
    this.meshStartupSignedFrameSuppressions.clear();
    resetMeshStartupReplayCache(this);
    resetMeshRepairCache(this);
    this.segmentGeneration = 0;
    this.pendingInitSourceKey = "";
    this.firstPlaybackChunkAt = 0;
    this.firstMediaTimeoutPendingRecovery = false;
    this.lastPlaybackDecodeStallAt = 0;
    this.lastPlaybackDecodeStallGeneration = 0;
    this.lastPlaybackProgressAt = 0;
    this.lastPlaybackObservedCurrentTime = 0;
    this.lastPlaybackRefillResumeAt = 0;
    this._clearPlaybackHealthCheck();
    this.playbackRecoveryResumePending = null;
    this.playbackStartupBuffering = false;
    this.lastPlaybackStartGapJumpAt = 0;
    this.lastPlaybackStartGapJumpGeneration = 0;
    this.lastMeshStartupRequestAt = 0;
    this.meshRelayFallbackAwaitingHeader = false;
    this.playbackRecoveryAwaitingStartup = false;
    this.meshRelayFallbackSawPeerFrame = false;
    this.meshRelayFallbackStopPending = false;
  }

  _recordSignatureError(message, details = {}) {
    this.stats.signatureErrors += 1;
    this.stats.signatureLastError = {
      at: Date.now(),
      message: String(message || "signature-error"),
      ...details
    };
    const error = new Error(message);
    recordSdkError(this, "viewer-signature-error", error);
    this.emitter.emit("error", error);
    return false;
  }

  _channelClearMedia(preservePeers = false) {
    this.channel.generation += 1;
    this.channel.joined = false;
    this.channel.head = null;
    this.channel.healthySince = 0;
    this.channel.lastProgressAt = 0;
    if (this.channel.session && !preservePeers) this._closeMeshPeers();
    if (preservePeers) {
      for (const entry of this.peerConnections.values()) {
        clearMeshStartupDelivery(entry);
        entry.startupSent = false;
      }
    }
    this._teardownMediaSource();
    this._resetPlaybackState();
  }

  _channelStop(reason) {
    const channel = this.channel;
    if (!channel) return;
    clearTimeout(channel.timer);
    channel.timer = null;
    if (!channel.blocked) this._channelClearMedia();
    channel.blocked = true;
    // The next session starts like a fresh connection, not a late chunk.
    this.lastChunkAt = 0;
    this.lastChunkMonotonicAt = null;
    this.emitter.emit("channel-state", { status: reason, channelId: channel.id });
  }

  _channelNow() {
    return Date.now() + (this.channelClockOffset || 0);
  }

  _channelIsLive() {
    const channel = this.channel;
    if (!channel) return true;
    const now = this._channelNow();
    return !channel.blocked && channel.session && performance.now() < channel.deadline
      && now < channel.session.exp + CHANNEL_GRACE_MS
      && now < channel.authorization.exp + CHANNEL_GRACE_MS;
  }

  _channelArmDeadline() {
    const channel = this.channel;
    clearTimeout(channel.timer);
    channel.timer = setTimeout(() => {
      if (this.userClosed) return;
      if (this._channelIsLive()) { this._channelArmDeadline(); return; }
      this._channelStop(this._channelNow() >= channel.authorization.exp + CHANNEL_GRACE_MS ? "authorization-expired" : "lease-expired");
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.close(4001, "channel-lease-expired");
      else this._scheduleReconnect();
    }, Math.max(1, Math.min(1000, channel.deadline - performance.now())));
  }

  async _handleChannelState(message, socket) {
    const channel = this.channel;
    if (!channel || socket !== this.ws || !socket || this.userClosed) return;
    if (message.v !== 1 || message.ch !== channel.id || !Number.isSafeInteger(message.stateSeq)) throw new Error("channel-state-invalid");
    const offset = channelClockOffset(message.now);
    if (offset !== null) this.channelClockOffset = offset;
    const generation = channel.generation;
    const isCurrent = () => this.ws === socket && !this.userClosed && channel.generation === generation;
    if (channel.epoch === message.stateEpoch && message.stateSeq < channel.stateSeq) return;
    if (!message.authorization) {
      if (message.status !== "unknown" && message.status !== "offline") throw new Error("channel-state-invalid");
      if (message.status === "offline") this._channelStop("offline");
      return;
    }
    const auth = await channelAuthorization(message.authorization, channel.id, this._channelNow(), true);
    if (!isCurrent()) return;
    if (auth.rev < channel.revision || (auth.rev === channel.revision && channel.rootBody && channel.rootBody !== message.authorization.body)) {
      this._channelStop("authorization-conflict");
      return;
    }
    if (!auth.pk || auth.exp + CHANNEL_GRACE_MS <= this._channelNow() || ["suspended", "expired", "offline"].includes(message.status)) {
      channel.revision = auth.rev; channel.rootBody = message.authorization.body;
      this._channelStop(!auth.pk ? "suspended" : auth.exp + CHANNEL_GRACE_MS <= this._channelNow() ? "expired" : message.status);
      return;
    }
    if (message.status === "unknown" || !message.session) {
      if (channel.authorization && (auth.pk !== channel.authorization.pk
        || (auth.rev > channel.authorization.rev && auth.exp <= channel.authorization.exp))) this._channelStop("authorization-changed");
      channel.revision = auth.rev; channel.rootBody = message.authorization.body;
      return;
    }
    const session = await channelSession(message.session, auth, this._channelNow());
    const ref = await channelSessionRef(message.session);
    if (!isCurrent()) return;
    // Verification yields to other control work. Recheck the high-water marks
    // before committing so a slower old verification cannot undo a new state.
    if (auth.rev < channel.revision || (auth.rev === channel.revision && channel.rootBody && channel.rootBody !== message.authorization.body)
      || (channel.epoch === message.stateEpoch && message.stateSeq < channel.stateSeq)) return;
    if (message.sessionRef !== ref) throw new Error("channel-session-mismatch");
    const prior = channel.session;
    const sameSession = prior?.sid === session.sid;
    if (sameSession && (prior.pk !== session.pk || prior.alg !== session.alg)) throw new Error("channel-session-conflict");
    if (sameSession && (session.n < prior.n || (session.n === prior.n && ref !== channel.ref))) throw new Error("channel-renewal-conflict");
    if (sameSession && performance.now() < channel.recoveryUntil) return;
    const now = this._channelNow();
    for (const [key, value] of channel.seen) if (value.until <= now) channel.seen.delete(key);
    let seen = channel.seen.get(ref);
    if (!seen) {
      if (channel.seen.size >= 128) {
        // Bound memory without refusing a valid newer certificate. Forgetting
        // the record nearest expiry cannot extend it: its deadline is still
        // capped by the certificate's own expiry.
        let oldest = null;
        for (const [key, value] of channel.seen) if (key !== channel.ref && (!oldest || value.until < oldest[1].until)) oldest = [key, value];
        if (oldest) channel.seen.delete(oldest[0]);
      }
      seen = { until: session.exp + CHANNEL_GRACE_MS,
        deadline: performance.now() + Math.max(0, Math.min(session.exp - session.iat,
          session.exp + CHANNEL_GRACE_MS - now, auth.exp + CHANNEL_GRACE_MS - now)) };
      channel.seen.set(ref, seen);
    }
    if (seen.deadline <= performance.now()) { this._channelStop("lease-expired"); return; }
    if (sameSession && ref === channel.ref) return;
    if (session.cp && (session.cp.ts > session.iat + CHANNEL_GRACE_MS || session.iat - session.cp.ts > channel.windowMs)) {
      throw new Error("channel-checkpoint-stale");
    }
    if (sameSession && prior.init && !session.init) throw new Error("channel-init-conflict");
    if (sameSession && prior.cp && !session.cp && session.init?.sg === prior.cp.sg) throw new Error("channel-checkpoint-regressed");
    if (sameSession && prior.cp && session.cp?.sg === prior.cp.sg
      && (session.cp.seq < prior.cp.seq || (session.cp.seq === prior.cp.seq && JSON.stringify(session.cp) !== JSON.stringify(prior.cp)))) throw new Error("channel-checkpoint-regressed");
    if (sameSession && prior.init && session.init?.sg === prior.init.sg
      && JSON.stringify(prior.init) !== JSON.stringify(session.init)) throw new Error("channel-init-conflict");
    const segmentChanged = sameSession && prior.init && session.init && prior.init.sg !== session.init.sg;
    if (!sameSession) channel.retiredSegments = new Set();
    if (segmentChanged) {
      if (channel.retiredSegments?.has(session.init.sg)) throw new Error("channel-segment-regressed");
      if (!channel.retiredSegments) channel.retiredSegments = new Set();
      if (channel.retiredSegments.size >= 128) throw new Error("channel-segment-limit");
      channel.retiredSegments.add(prior.init.sg);
    }
    if (!sameSession || segmentChanged) {
      this._channelClearMedia(Boolean(segmentChanged));
      channel.resyncs = 0;
      channel.recoveryUntil = 0;
    }
    channel.authorization = auth; channel.revision = auth.rev; channel.rootBody = message.authorization.body;
    channel.session = session; channel.ref = ref; channel.deadline = seen.deadline;
    channel.blocked = false; channel.epoch = message.stateEpoch; channel.stateSeq = message.stateSeq;
    this.expectedSignerPublicKey = toBase64(channelBytes(session.pk));
    this.expectedSignerAlgorithm = session.alg;
    this.expectedStreamId = session.sid;
    this._channelArmDeadline();
    if (!sameSession || segmentChanged || (!prior.cp && session.cp)) channel.progressAt = performance.now();
    const missingProgress = sameSession && !segmentChanged && prior.cp && session.cp && !channel.head
      && performance.now() - channel.progressAt >= 60000;
    if (missingProgress || (channel.head && session.cp?.sg === channel.head.sg && session.cp.ts - channel.head.ts > channel.windowMs)) {
      channel.resyncs += 1;
      channel.progressAt = performance.now();
      this._channelClearMedia();
      if (channel.resyncs > 2) {
        channel.recoveryUntil = performance.now() + 60000;
        channel.resyncs = 0;
        this._channelStop("source-stalled");
      }
      if (this.ws?.readyState === WebSocket.OPEN) this.ws.close(4002, "channel-source-stalled");
      if (channel.blocked) return;
    }
    this.emitter.emit("channel-state", { status: message.status, channelId: channel.id,
      revision: auth.rev, streamId: session.sid, expiresAt: session.exp });
  }

  _channelRecordProgress(segmentId, sequence, timestampMs) {
    const channel = this.channel;
    const now = performance.now();
    if (!channel.healthySince || !channel.lastProgressAt || now - channel.lastProgressAt > 10000) channel.healthySince = now;
    channel.joined = true;
    channel.head = { sg: segmentId, seq: sequence, ts: timestampMs };
    channel.progressAt = now;
    channel.lastProgressAt = now;
    // A minute of uninterrupted, recent verified arrivals ends this failure
    // episode. Isolated lucky chunks cannot reset an exhausted recovery budget.
    if (now - channel.healthySince >= 60000
      && channel.session.cp && channel.session.cp.ts - timestampMs <= channel.windowMs) channel.resyncs = 0;
  }

  async _handleSocketMessage(data, source = null, relaySocket = null) {
    const bytes = await readUint8(data);
    if (!bytes || bytes.length < 1) {
      return;
    }

    const type = bytes[0];
    if (type === FRAME_SIGNAL) {
      const signal = parseSignalFrame(bytes);
      if (signal) {
        if (String(signal.type || "").startsWith("channel-")) {
          if (signal.type === "channel-state" && this.channel && relaySocket === this.ws && relaySocket) {
            await this._handleChannelState(signal, relaySocket);
          }
          return;
        }
        await this._handleMeshSignal(signal);
      }
      return;
    }

    if (this.channel && !this._channelIsLive()) return;
    const attribution = normalizeFrameSource(source, this.defaultSourcePathType);
    if (this._shouldSuppressRelayFallbackStartupFrame(type, attribution, bytes.byteLength)) {
      return;
    }
    if (this._shouldSuppressRelayFallbackPeerFrame(type, attribution, bytes.byteLength)) {
      return;
    }
    // A cached fallback header may be byte-identical to the peer header already
    // accepted by this viewer. It still satisfies the server-recovery ordering
    // barrier even when duplicate-startup suppression keeps it out of playback.
    if (type === FRAME_HEADER) {
      this._recordRelayFallbackHeader(attribution);
    }
    if (this._shouldSuppressDuplicateStartupFrame(type, bytes, attribution)) {
      return;
    }

    if (type === FRAME_HEADER) {
      const accepted = this._handleHeader(bytes.slice(1), attribution);
      if (accepted) {
        this.lastHeaderFrame = bytes.slice();
        setMeshStartupReplayBase(this);
        this._recordRelayFallbackHeader(attribution);
      }
      return;
    }

    if (type === FRAME_CHUNK_SIGNATURE) {
      this._handleChunkSignature(bytes, attribution);
      return;
    }

    if (type === FRAME_CHUNK) {
      const result = await this._handleChunk(bytes.slice(1), attribution, bytes);
      if (result && result.accepted && Array.isArray(result.forwardFrames)) {
        if (result.isInitSegment) {
          setMeshStartupReplayBase(this);
          this._sendMeshStartupFramesToOutbound({ force: true });
          return;
        }
        for (let i = 0; i < result.forwardFrames.length; i++) {
          appendMeshStartupReplayFrame(this, result.forwardFrames[i]);
        }
        this._forwardMeshFrames(result.forwardFrames);
      }
      return;
    }

    if (type === FRAME_SERVER_FEEDBACK) {
      const feedback = parseFeedbackFrame(bytes);
      if (feedback) {
        this.emitter.emit("feedback", feedback);
      }
    }
  }

  _handleHeader(payloadBytes, source = null) {
    try {
      const headerString = textDecoder.decode(payloadBytes);
      const header = JSON.parse(headerString);
      if (this.channel) {
        const session = this.channel.session;
        if (!this._channelIsLive() || !session.init || header.room !== this.room
          || header.streamId !== session.sid || header.signature?.streamId !== session.sid
          || header.signature?.alg !== session.alg || header.signature?.publicKey !== this.expectedSignerPublicKey
          || header.signature?.segmentId !== session.init.sg) return false;
      }
      const attribution = normalizeFrameSource(source, this.defaultSourcePathType);

      const nextMimeType = String(header.mimeType || "").trim();
      if (this.sharedPlayback && !/^video\/webm/i.test(nextMimeType)) {
        throw new Error("Shared playback currently requires WebM video");
      }
      if (this.sharedPlayback && (header.signature?.segmentId !== this.header?.signature?.segmentId
        || header.streamId !== this.header?.streamId)) {
        this.sharedClock = null;
        this.sharedClockPending = null;
        this.sharedClockLastRequestMs = -Infinity;
      }
      const currentMimeType = String(this.mimeType || "").trim();
      const changedMp4Dimensions = isIsoBmffMimeType(nextMimeType)
        && (header.videoWidth !== this.header?.videoWidth || header.videoHeight !== this.header?.videoHeight);
      const canReusePlaybackPipeline = Boolean(
        this.mediaSource
        && this.sourceBuffer
        && !changedMp4Dimensions
        && header.webmTimestampMode === this.header?.webmTimestampMode
        && !(isIsoBmffMimeType(nextMimeType) && this.videoElement?.error)
        && nextMimeType
        && currentMimeType
        && nextMimeType === currentMimeType
        && (!this.sharedPlayback || (header.signature?.segmentId === this.header?.signature?.segmentId
          && header.streamId === this.header?.streamId))
      );

      // A signed WebM recorder restart resets its timestamps. Defer the offset
      // until the previous append finishes; preserve the existing playback clock.
      if (canReusePlaybackPipeline && !this.sharedPlayback
        && this.sourceBuffer.mode === "segments" && this.verifySignatures
        && /^video\/webm/i.test(nextMimeType) && header.signature?.enabled
        && header.webmTimestampMode === "sample-clock"
        && (header.signature.segmentId !== this.header?.signature?.segmentId
          || header.streamId !== this.header?.streamId)) {
        this.pendingPlaybackTimestampOffset = true;
      }

      // Recorder restarts produce new init segments. Preserve a compatible MSE
      // pipeline so existing viewers do not reset playback at every restart.
      if (!canReusePlaybackPipeline && (this.mediaSource || this.sourceBuffer || this.objectUrl)) {
        this._teardownMediaSource();
      }
      this.chunkQueue = [];
      this.queuedBytes = 0;
      this.waitingForInitSegment = true;

      this.header = header;
      this.mimeType = nextMimeType;
      if (nextMimeType && nextMimeType !== currentMimeType) {
        this.playbackUnsupported = false;
        this.playbackUnsupportedReason = "";
      }
      this.segmentGeneration += 1;
      this.lastInitFrames = [];
      this.pendingInitSourceKey = frameSourceKey(attribution);
      this._configureSigningFromHeader(header);
      this.emitter.emit("header", {
        ...header,
        source: attribution
      });

      if (!this.mediaSource) {
        this._initMediaSource();
      }
      return true;
    } catch (error) {
      recordSdkError(this, "viewer-header-parse-failed", error);
      this.emitter.emit("error", error);
      return false;
    }
  }

  _configureSigningFromHeader(header) {
    this.startupMediaInfo = null;
    this.pendingAuthenticatedStartPosition = false;
    this._cancelMeshLiveAssist("signed-stream-reset");
    this.meshLiveAssistRearmPending = false;
    this.meshLiveAssistAwaitingTopologyEpoch = 0;
    this.meshLiveAssistSourcePerformance.clear();
    clearMeshLiveAssistProviderLeases(this);
    const signature = header && header.signature && typeof header.signature === "object"
      ? header.signature
      : null;
    const enabled = Boolean(signature && signature.enabled);
    this.signingEnabled = enabled;
    this.pendingSignatureQueues.clear();
    this.pendingSignatureCount = 0;
    this.meshStartupSignedFrameSuppressions.clear();
    this.duplicateStartupReplaySourceKeys.clear();
    this.meshRepairPendingChunks.clear();
    this.meshRepairPendingBytes = 0;
    this._clearMeshRepairRequests();
    this.meshRepairRecentProactiveRanges = [];
    this.meshRepairDrainPromise = null;
    resetMeshRepairCache(this);
    this.expectedSequence = null;
    this.lastAcceptedChunkHash = null;
    // A reset signed cursor is a fresh join. Its first media must again fall
    // within the freshness window of the current checkpoint, or a peer could
    // resend the header and replay the segment from its start.
    if (this.channel) this.channel.joined = false;
    this.signerKey = null;
    this.signerPublicKeyRaw = new Uint8Array(0);
    this.signingAlgorithm = "";
    this.signingStreamId = "";
    this.signingSegmentId = 0;

    if (!enabled) {
      if (this.requireSigned) {
        this._recordSignatureError("Signed playback is required but stream is not signed");
      }
      return;
    }

    const headerAlg = normalizeSigningAlgorithm(signature.alg);
    const headerPublicKey = String(signature.publicKey || "").trim();
    const headerStreamId = String(signature.streamId || header.streamId || "").trim();
    const headerSegmentId = toSafeInteger(signature.segmentId);

    const pinnedAlg = this.expectedSignerAlgorithm;
    const pinnedPublicKey = this.expectedSignerPublicKey;
    const pinnedStreamId = this.expectedStreamId;

    if (this.requireSigned && !pinnedPublicKey) {
      this._recordSignatureError("Signed playback requires a pinned signer public key");
      return;
    }

    const finalAlg = pinnedAlg || headerAlg;
    const finalPublicKey = pinnedPublicKey || headerPublicKey;
    const finalStreamId = pinnedStreamId || headerStreamId;

    if (!finalAlg || !finalPublicKey || !finalStreamId) {
      this._recordSignatureError("Signed stream metadata is incomplete");
      return;
    }

    if (pinnedAlg && headerAlg && pinnedAlg !== headerAlg) {
      this._recordSignatureError("Signer algorithm mismatch");
      return;
    }
    if (pinnedPublicKey && headerPublicKey && pinnedPublicKey !== headerPublicKey) {
      this._recordSignatureError("Signer public key mismatch");
      return;
    }
    if (pinnedStreamId && headerStreamId && pinnedStreamId !== headerStreamId) {
      this._recordSignatureError("Signer stream ID mismatch");
      return;
    }

    this.signingAlgorithm = finalAlg;
    this.signingStreamId = finalStreamId;
    this.signingSegmentId = headerSegmentId;
    this.signerPublicKeyRaw = fromBase64(finalPublicKey);
  }

  _handleChunkSignature(fullFrameBytes, source = null) {
    const signature = parseSignatureFrame(fullFrameBytes);
    if (!signature) {
      this._recordSignatureError("Invalid signature frame");
      return;
    }
    const sourceKey = frameSourceKey(normalizeFrameSource(source, this.defaultSourcePathType));
    while (this.pendingSignatureCount >= 256) {
      const oldest = this.pendingSignatureQueues.entries().next().value;
      if (!oldest) {
        break;
      }
      const [oldestKey, oldestQueue] = oldest;
      if (oldestQueue.length > 0) {
        oldestQueue.shift();
        this.pendingSignatureCount -= 1;
      }
      if (oldestQueue.length === 0) {
        this.pendingSignatureQueues.delete(oldestKey);
      }
      this._recordSignatureError("Signature queue overflow");
    }
    // Eviction can delete this source's last entry. Resolve its queue only
    // afterwards so the new signature remains reachable by chunk verification.
    let queue = this.pendingSignatureQueues.get(sourceKey);
    if (!queue) {
      queue = [];
      this.pendingSignatureQueues.set(sourceKey, queue);
    }
    queue.push({
      metadata: signature,
      frame: fullFrameBytes instanceof Uint8Array ? fullFrameBytes.slice() : null
    });
    this.pendingSignatureCount += 1;
  }

  async _handleChunk(payloadBytes, source = null, fullFrameBytes = null) {
    if (!(payloadBytes instanceof Uint8Array) || payloadBytes.byteLength === 0) {
      return { accepted: false, forwardFrames: [] };
    }

    // Channel authority can reset startup while old peer media is still queued.
    // Only an accepted session-bound header can enable this generation's media.
    if (this.channel && !this.header) {
      return { accepted: false, forwardFrames: [], suppressed: true };
    }

    const attribution = normalizeFrameSource(source, this.defaultSourcePathType);
    const liveAssistSource = attribution.deliveryRole === "mesh-live-assist";
    const isInitSegment = this.waitingForInitSegment && this._isLikelyInitSegment(payloadBytes);
    if (this.playbackRecoveryAwaitingStartup && this.waitingForInitSegment && !isInitSegment) {
      // Old live/repair payload cannot help a decoder awaiting replacement init.
      // Do not verify it into the old cursor or schedule more obsolete gaps.
      this.stats.playbackRecoveryChunksSuppressed += 1;
      this.stats.playbackRecoveryBytesSuppressed += payloadBytes.byteLength;
      this._requestMeshStartupReplay("missing-init-segment");
      return { accepted: false, forwardFrames: [], suppressed: true };
    }
    if (
      (this.waitingForInitSegment || this.startupMediaInfo)
      && this.pendingInitSourceKey
      && frameSourceKey(attribution) !== this.pendingInitSourceKey
    ) {
      return { accepted: false, forwardFrames: [] };
    }

    const repairSourceActive = this.meshRepairRequestsByPeer.has(
      String(attribution.sourcePeerId || "").trim()
    );
    if (
      !isInitSegment
      && !repairSourceActive
      && !liveAssistSource
      && this._shouldSuppressAlternatePeerChunk(attribution, payloadBytes.byteLength)
    ) {
      return { accepted: false, forwardFrames: [] };
    }

    let signatureFrame = null;
    let verification = null;
    if (this.signingEnabled || this.requireSigned) {
      const playbackGeneration = this.playbackGeneration;
      const segmentGeneration = this.segmentGeneration;
      verification = await this._verifySignedChunk(payloadBytes, attribution);
      if (!this._isPlaybackVerificationCurrent(playbackGeneration, segmentGeneration)) {
        return { accepted: false, forwardFrames: [], suppressed: true };
      }
      if (!verification) {
        this.stats.droppedBytes += payloadBytes.byteLength;
        return { accepted: false, forwardFrames: [] };
      }
      if (verification.suppressed) {
        return { accepted: false, forwardFrames: [], suppressed: true };
      }
      if (verification.duplicate) {
        this.stats.signedDuplicateChunks += 1;
        // _verifySignedChunk only marks a lower sequence as a duplicate after
        // verifying its hash/signature and tying it to an active transition,
        // repair window, or exact previously verified cache entry. It may be
        // route-readiness evidence, but stays excluded from playback/forwarding.
        if (verification.sequence >= this.expectedSequence - 1) {
          this._maybeAcknowledgeMeshRouteTransition(attribution);
          this._recordRelayFallbackChunk(attribution, verification, isInitSegment);
        }
        return { accepted: false, forwardFrames: [], duplicate: true };
      }
      if (verification.sequenceGap) {
        if (this._holdMeshRepairChunk(verification, payloadBytes, attribution, fullFrameBytes)) {
          return { accepted: false, forwardFrames: [], repairPending: true };
        }
        const gap = verification.sequence - verification.expectedSequence;
        const peerId = attribution.sourcePeerId;
        const replacement = this.peerConnections.get(peerId);
        if (gap > this.meshRepairMaxGap
          && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
          && this.meshEnabled && this.signingEnabled
          && !this.meshDisposableLiveLaneEnabled && !this.meshLiveAssistEnabled
          && this.meshRepairRequestsByPeer.size === 0 && this.meshRepairPendingChunks.size === 0
          && attribution.pathType === "peer-datachannel"
          && peerId === this.meshAssignedUpstreamPeerId
          && replacement && !replacement.closed && replacement.direction === "inbound"
          && replacement.remoteMeshConnectionId && isWebSocketOpen(this.ws)) {
          if (peerId === this.meshPublisherPeerId) {
            const resume = replacement.localMeshResume;
            const unavailable = resume && resume.sid === this.signingStreamId
              && resume.sg === this.signingSegmentId && resume.seq === verification.expectedSequence
              && toSafeInteger(replacement.acceptedMediaChunks) === 0;
            // A fresh publisher connection has already received our resume
            // head. A verified future suffix means that prefix was unavailable;
            // let the controller select another source without skipping media.
            const reason = unavailable ? "resume-history-unavailable" : "resume-history-gap";
            if (!unavailable || this._sendSignal({ type: "mesh-peer-unreachable", peerId,
              topologyEpoch: this.meshTopologyEpoch, reason })) {
              // The publisher reoffers after its DataChannel closes. It does
              // not implement the viewer-to-viewer reconnect request below.
              this._removeMeshPeer(peerId, { reason, suppressEstablishedFailure: true });
            }
            return { accepted: false, forwardFrames: [], suppressed: true };
          }
          if (this._sendSignal({ type: "signal", to: peerId, data: { meshReconnectRequest: {
            connectionId: replacement.remoteMeshConnectionId,
            topologyEpoch: this.meshTopologyEpoch, reason: "resume-history-gap"
          } } })) {
            // An assigned source can jump beyond the repair window even after
            // its first replayed chunks completed active-recovery bookkeeping.
            // Reopen only this edge with our current resume head in offer/answer.
            // Available history uses paced replay; an unavailable parent declines.
            this._removeMeshPeer(peerId, { reason: "resume-history-gap", suppressEstablishedFailure: true });
            return { accepted: false, forwardFrames: [], suppressed: true };
          }
        }
        // A prepared route must not count a discontinuity as accepted
        // replacement media and acknowledge cutover before its history arrives.
        if ((this.meshLiveAssistEnabled && gap > this.meshRepairMaxGap)
          || (this.meshEnabled && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
            && !this.meshDisposableLiveLaneEnabled && !this.meshLiveAssistEnabled
            && attribution.pathType === "peer-datachannel"
            && this.meshPendingUpstreamTransition?.topologyEpoch === this.meshTopologyEpoch
            && this.meshPendingUpstreamTransition.newUpstreamPeerId === peerId)
          || (this.meshEnabled && (this.meshRepairRequestsByPeer.size > 0
            || this.meshRepairPendingChunks.size > 0))) {
          // Multi-source delivery can continue producing valid signed media
          // while an older exact range is still recovering. Advancing here
          // would convert bounded look-ahead into a permanent discontinuity.
          // Discard this recoverable far-future copy and keep requesting the
          // ordered head; providers retain it in their bounded repair caches.
          const requestsBefore = toSafeInteger(this.stats.meshRepairRequestsSent);
          this._requestMeshRepairGapWindows(verification.segmentId,
            Math.min(verification.sequence, this.expectedSequence + this.meshRepairMaxGap));
          const repairRequested = this.stats.meshRepairRequestsSent > requestsBefore
            || this.meshRepairRequestsByPeer.size > 0;
          this.stats.meshRepairFutureChunksDeferred += 1;
          if (this.meshLiveAssistEnabled) this.stats.meshLiveAssistFarFuturePairsDeferred += 1;
          this.emitter.emit("chunk-gap", {
            missing: gap,
            expected: verification.expectedSequence,
            received: verification.sequence,
            repairRequested,
            deferred: true
          });
          return {
            accepted: false,
            forwardFrames: [],
            repairPending: true,
            deferred: true
          };
        }
        // Channel freshness is measured at a contiguous verified receive head.
        // Keep the head behind this unrepaired gap; the next checkpoint drives
        // bounded resync instead of blessing an arbitrary future chunk.
        if (this.channel) return { accepted: false, forwardFrames: [], suppressed: true };
        this.stats.missingChunks += gap;
        this.emitter.emit("chunk-gap", {
          missing: gap,
          expected: verification.expectedSequence,
          received: verification.sequence,
          repairRequested: false
        });
        this.expectedSequence = verification.sequence + 1;
        this.lastAcceptedChunkHash = verification.actualChunkHash;
        this.stats.signedChunksVerified += 1;
      }
      signatureFrame = verification.signatureFrame || null;
    }

    if (this.waitingForInitSegment) {
      if (!isInitSegment) {
        this.stats.droppedBytes += payloadBytes.byteLength;
        this._requestMeshStartupReplay("missing-init-segment", attribution);
        return { accepted: false, forwardFrames: [] };
      }
      this.waitingForInitSegment = false;
    }

    // Only a complete, authenticated, media-free init opens this one-time
    // startup window. A gap after the first media chunk remains a real loss.
    this.startupMediaInfo = isInitSegment ? mediaStartupInitialization(payloadBytes) : null;
    if (this.channel && !isInitSegment && verification) {
      const metadata = parseSignatureFrame(verification.signatureFrame);
      this._channelRecordProgress(verification.segmentId, verification.sequence, Number(metadata?.ts));
    }
    // A delayed alternate repair must not consume the one-time historical
    // start between this source's init and keyframe. Release the existing
    // source lock only when its first media chunk has been accepted.
    if (!this.startupMediaInfo) {
      this.pendingInitSourceKey = "";
      this.playbackRecoveryAwaitingStartup = false;
    }

    // Seeders keep the verified repair/startup caches without allocating a
    // second queue for a decoder that will never consume it.
    if (this.playbackEnabled !== false) {
      const chunk = payloadBytes.buffer.slice(payloadBytes.byteOffset, payloadBytes.byteOffset + payloadBytes.byteLength);
      this.chunkQueue.push(chunk);
      this.queuedBytes += payloadBytes.byteLength;
    }
    this.stats.chunksReceived += 1;
    this.stats.bytesReceived += payloadBytes.byteLength;
    const acceptedPeer = this.peerConnections.get(attribution.sourcePeerId);
    if (acceptedPeer?.direction === "inbound") {
      // This point follows integrity, ordering and duplicate admission. Counts
      // describe accepted bytes in this connection's lifetime, including any
      // accepted replay after recovery; they are not globally unique playback.
      acceptedPeer.acceptedMediaBytes = toSafeInteger(acceptedPeer.acceptedMediaBytes) + payloadBytes.byteLength;
      acceptedPeer.acceptedMediaChunks = toSafeInteger(acceptedPeer.acceptedMediaChunks) + 1;
    }
    if (liveAssistSource) {
      this.stats.meshLiveAssistSourceSwitchesSuppressed += 1;
    } else {
      this._recordAcceptedSource(attribution, payloadBytes.byteLength);
    }
    this._maybeAcknowledgeMeshRouteTransition(attribution);
    recordChunkSourceStats(this.stats, attribution, payloadBytes.byteLength);
    this._recordRelayFallbackChunk(attribution, verification, isInitSegment);
    const acceptedAt = Date.now();
    if (acceptedPeer?.direction === "inbound" && acceptedPeer.parallel?.active
      && !acceptedPeer.parallel.closed && this.lastChunkAt
      && acceptedAt - this.lastChunkAt > PLAYBACK_LIVE_STALL_MAX_CHUNK_AGE_MS) {
      // A parallel transport refill is not evidence of a stalled decoder yet.
      // Observe playback anew after starvation; continuous arrivals cannot
      // keep extending this grace or hide a genuine decode stall.
      this.lastPlaybackProgressAt = acceptedAt;
    }
    this.lastChunkAt = acceptedAt;
    this.lastChunkMonotonicAt = performance.now();
    this._recordMeshLiveAssistUsefulChunk(
      attribution,
      payloadBytes.byteLength,
      verification,
      this.lastChunkAt
    );
    this._completeMeshActiveRecovery(attribution, this.lastChunkAt);
    if (!this.firstPlaybackChunkAt) {
      this.firstPlaybackChunkAt = this.lastChunkAt;
      if (this.firstMediaTimeoutPendingRecovery) {
        this.firstMediaTimeoutPendingRecovery = false;
        this.stats.firstMediaTimeoutRecoveries += 1;
        this.stats.firstMediaTimeoutLastRecoveryAt = this.lastChunkAt;
        this.stats.firstMediaTimeoutLastRecoveryMs = this.stats.firstMediaTimeoutLastAt
          ? Math.max(0, this.lastChunkAt - this.stats.firstMediaTimeoutLastAt)
          : null;
        this.emitter.emit("first-media-recovered", {
          room: this.room,
          recoveryMs: this.stats.firstMediaTimeoutLastRecoveryMs,
          pathType: attribution.pathType,
          sourcePeerId: attribution.sourcePeerId
        });
      }
    }
    this._recordMeshSourceRequestRecovery(attribution);
    this.emitter.emit("chunk", {
      bytes: payloadBytes.byteLength,
      chunksReceived: this.stats.chunksReceived,
      segmentId: verification ? toUint32(verification.segmentId) : null,
      sequence: verification ? toUint32(verification.sequence) : null,
      pathType: attribution.pathType,
      sourcePeerId: attribution.sourcePeerId,
      fallbackReason: attribution.fallbackReason,
      deliveryRole: attribution.deliveryRole
    });

    const forwardFrames = this._acceptedForwardFrames(signatureFrame, fullFrameBytes);
    if (this.signingEnabled && signatureFrame && fullFrameBytes) {
      const signature = parseSignatureFrame(signatureFrame);
      if (signature) {
        appendMeshRepairCacheEntry(this, {
          segmentId: signature.sg,
          sequence: signature.seq,
          signatureFrame,
          chunkFrame: fullFrameBytes
        });
        this._sendMeshStandbyBeacons(signature.sg, signature.seq);
        this._recordMeshRepairChunkRecovered(attribution, signature.seq);
      }
    }
    if (isInitSegment && forwardFrames.length) {
      if (this.signingEnabled && this.verifySignatures && !this.sharedPlayback
        && this.header?.webmTimestampMode === "sample-clock") {
        this.pendingAuthenticatedStartPosition = true;
      }
      this.lastInitFrames = forwardFrames.map(frame => frame.slice());
    }
    this._scheduleMeshRepairDrain();
    this._advanceMeshLiveAssist(this.lastChunkAt);

    while (this.queuedBytes > this.maxQueueBytes && this.chunkQueue.length > 1) {
      const dropped = this.chunkQueue.shift();
      const droppedSize = dropped ? dropped.byteLength : 0;
      this.queuedBytes -= droppedSize;
      this.stats.droppedBytes += droppedSize;
    }

    if (!this.mediaSource) {
      if (!this.header) {
        return { accepted: true, forwardFrames, isInitSegment };
      }
      this._initMediaSource();
      return { accepted: true, forwardFrames, isInitSegment };
    }

    this._appendNextChunk();
    return { accepted: true, forwardFrames, isInitSegment };
  }

  _requestMeshRepairGapWindows(segmentId, targetSequence) {
    if (this.expectedSequence === null) {
      return false;
    }
    this._pruneMeshRepairRequestsBehindHead("gap-window-head-advanced");
    const normalizedSegmentId = toUint32(segmentId);
    const target = toUint32(targetSequence);
    const expected = toUint32(this.expectedSequence);
    const activeGapRanges = Array.from(this.meshRepairRequestsByPeer.values())
      .filter((request) => (
        request
        && !request.proactive
        && request.segmentId === normalizedSegmentId
        && request.endSequence >= expected
        && request.startSequence < target
      ))
      .sort((a, b) => a.startSequence - b.startSequence);
    let activeWindows = activeGapRanges.length;
    let requested = false;
    const windowSize = this.meshRepairWindowSize;
    const sequenceCovered = (sequence) => (
      this.meshRepairPendingChunks.has(sequence)
      || activeGapRanges.some((request) => (
        sequence >= request.startSequence
        && sequence <= request.endSequence
      ))
    );
    const nextMissingRange = () => {
      let startSequence = null;
      let endSequence = null;
      for (let sequence = expected; sequence < target; sequence += 1) {
        if (sequenceCovered(sequence)) {
          if (startSequence !== null) {
            break;
          }
          continue;
        }
        if (startSequence === null) {
          startSequence = sequence;
        }
        endSequence = sequence;
        if (endSequence - startSequence + 1 >= windowSize) {
          break;
        }
      }
      return startSequence === null
        ? null
        : { startSequence, endSequence };
    };
    const playback = this._playbackStatsSnapshot();
    const rawBufferedAheadMs = playback && (playback.deadlineBufferedAheadMs ?? playback.bufferedAheadMs);
    const bufferedAheadMs = rawBufferedAheadMs === null
      || rawBufferedAheadMs === undefined
      ? null
      : Number(rawBufferedAheadMs);
    const playbackDeadlineCritical = Number.isFinite(bufferedAheadMs)
      && bufferedAheadMs >= 0
      && bufferedAheadMs <= MESH_REPAIR_BUFFER_RESERVE_MS;
    if (playbackDeadlineCritical) {
      // Keep the exact head first, but pipeline its bounded missing suffix.
      // A single-chunk round trip per head cannot rebuild reserve when RTT is
      // longer than a chunk's media duration. Retain useful in-flight suffixes
      // as the head advances instead of cancelling and requesting them again.
      // Peers that advertise the exact lane receive this request on their
      // reliable unordered stream; older peers retain the ordered fallback.
      let preempted = 0;
      for (const [peerId, request] of Array.from(this.meshRepairRequestsByPeer.entries())) {
        if (
          !request
          || request.segmentId !== normalizedSegmentId
          || (
            request.proactive !== true
            && request.gapWindow === true
            && request.reliableExact === true
            && request.startSequence <= expected
            && request.endSequence >= expected
            && request.endSequence - request.startSequence < windowSize
          )
        ) {
          continue;
        }
        if (request.timeoutId) {
          clearTimeout(request.timeoutId);
        }
        if (request.hedgeTimeoutId) {
          clearTimeout(request.hedgeTimeoutId);
        }
        if (request.proactive) {
          this._rememberMeshRepairRecentProactiveRange(request);
        }
        this._rememberMeshRepairSettledRequest(peerId, request);
        this.meshRepairRequestsByPeer.delete(peerId);
        preempted += 1;
      }
      this.stats.meshRepairCriticalHeadPreemptions += preempted;
      let headRequests = Array.from(this.meshRepairRequestsByPeer.values())
        .filter((request) => (
          request
          && request.proactive !== true
          && request.gapWindow === true
          && request.reliableExact === true
          && request.segmentId === normalizedSegmentId
          && request.startSequence <= expected
          && request.endSequence >= expected
          && request.endSequence - request.startSequence < windowSize
        )).length;
      let headRequestsSent = 0;
      let hedgedFromPeerId = headRequests > 0
        ? String(this.stats.meshRepairLastSelectedPeerId || "")
        : "";
      let headEndSequence = Math.min(target - 1, expected + windowSize - 1);
      for (let sequence = expected + 1; sequence <= headEndSequence; sequence += 1) {
        if (this.meshRepairPendingChunks.has(sequence)) {
          headEndSequence = sequence - 1;
          break;
        }
      }
      while (headRequests < MESH_MAX_STANDBY_UPSTREAMS) {
        const hedge = headRequests > 0;
        if (!this._requestMeshRepair(
          normalizedSegmentId,
          expected,
          headEndSequence,
          {
            gapWindow: true,
            reliableExact: true,
            noHedge: true,
            retry: hedge,
            hedge,
            hedgeDelayMs: 0,
            hedgedFromPeerId
          }
        )) {
          break;
        }
        if (!hedgedFromPeerId) {
          hedgedFromPeerId = String(this.stats.meshRepairLastSelectedPeerId || "");
        }
        if (hedge) {
          this.stats.meshRepairImmediateDeadlineHedges += 1;
        }
        headRequests += 1;
        headRequestsSent += 1;
      }
      this.stats.meshRepairCriticalHeadRequestsSent += headRequestsSent;
      return headRequests > 0;
    }
    while (activeWindows < MESH_MAX_STANDBY_UPSTREAMS) {
      const range = nextMissingRange();
      if (!range) {
        break;
      }
      if (!this._requestMeshRepair(
        normalizedSegmentId,
        range.startSequence,
        range.endSequence,
        {
          // Stripe adjacent windows immediately. Only the head window may
          // hedge onto a third source; duplicating every stripe turns scarce
          // impaired-link capacity into late copies instead of useful media.
          gapWindow: true,
          noHedge: activeWindows > 0
        }
      )) {
        break;
      }
      requested = true;
      activeWindows += 1;
      activeGapRanges.push({
        segmentId: normalizedSegmentId,
        startSequence: range.startSequence,
        endSequence: range.endSequence
      });
    }
    return requested || activeGapRanges.length > 0;
  }

  _continueMeshRepairGapWindows() {
    if (this.expectedSequence === null || this.meshRepairPendingChunks.size < 1) {
      return false;
    }
    if (this.meshRepairPendingChunks.has(this.expectedSequence)) {
      this._scheduleMeshRepairDrain();
      return true;
    }
    let nextPending = null;
    for (const pending of this.meshRepairPendingChunks.values()) {
      if (
        !pending
        || pending.sequence <= this.expectedSequence
        || (
          nextPending
          && pending.sequence >= nextPending.sequence
        )
      ) {
        continue;
      }
      nextPending = pending;
    }
    if (!nextPending) {
      return false;
    }
    return this._requestMeshRepairGapWindows(
      nextPending.segmentId,
      nextPending.sequence
    );
  }

  _holdMeshRepairChunk(verification, payloadBytes, attribution, fullFrameBytes) {
    if (
      !verification
      || !verification.signatureFrame
      || !(fullFrameBytes instanceof Uint8Array)
      || !this.meshEnabled
      || verification.sequence - verification.expectedSequence > this.meshRepairMaxGap
    ) {
      return false;
    }
    const sequence = toUint32(verification.sequence);
    if (this.meshRepairPendingChunks.has(sequence)) {
      return true;
    }
    const bytes = verification.signatureFrame.byteLength + fullFrameBytes.byteLength;
    if (this.meshRepairPendingBytes + bytes > this.meshRepairPendingMaxBytes) {
      this.stats.meshRepairPendingOverflows += 1;
      return false;
    }
    const gapPromotedAt = Date.now();
    for (const [peerId, request] of this.meshRepairRequestsByPeer.entries()) {
      if (!request || !request.proactive) {
        continue;
      }
      // The speculative refill already asks for the exact ordered head that
      // this later live chunk proves is missing. Keep its in-flight response
      // admissible and promote it to a real gap window; canceling it here
      // discards useful repair frames and starts the same request over.
      request.proactive = false;
      request.gapWindow = true;
      request.gapPromotedAt = gapPromotedAt;
      const gapTimeoutMs = this._meshRepairTimeoutBudgetMs();
      const gapDeadlineAt = gapPromotedAt + gapTimeoutMs;
      const currentDeadlineAt = toSafeInteger(request.timeoutDeadlineAt);
      const tightenedDeadlineAt = currentDeadlineAt > 0
        ? Math.min(currentDeadlineAt, gapDeadlineAt)
        : gapDeadlineAt;
      if (
        gapTimeoutMs < toSafeInteger(request.timeoutMs)
        || tightenedDeadlineAt < currentDeadlineAt
      ) {
        if (request.timeoutId) {
          clearTimeout(request.timeoutId);
        }
        request.timeoutMs = gapTimeoutMs;
        request.timeoutDeadlineAt = tightenedDeadlineAt;
        request.timeoutId = setTimeout(() => {
          this._handleMeshRepairTimeout(peerId, request.requestId);
        }, Math.max(0, tightenedDeadlineAt - gapPromotedAt));
        this.stats.meshRepairPromotedTimeoutsTightened += 1;
      }
      this.stats.meshRepairProactiveGapPromotions += 1;
    }
    if (!this._requestMeshRepairGapWindows(verification.segmentId, sequence)) {
      return false;
    }
    this.meshRepairPendingChunks.set(sequence, {
      sequence,
      segmentId: toUint32(verification.segmentId),
      signatureFrame: verification.signatureFrame.slice(),
      chunkFrame: fullFrameBytes.slice(),
      attribution: { ...attribution },
      bytes,
      heldAt: Date.now()
    });
    this.meshRepairPendingBytes += bytes;
    this.stats.meshRepairGapsDetected += 1;
    this.stats.meshRepairChunksHeld += 1;
    this.emitter.emit("chunk-gap", {
      missing: verification.sequence - verification.expectedSequence,
      expected: verification.expectedSequence,
      received: verification.sequence,
      repairRequested: true
    });
    return true;
  }

  _noteMeshRepairMediaActivity(peerId, signature) {
    const request = this.meshRepairRequestsByPeer.get(peerId);
    // Unrelated live traffic and delayed copies are not progress on this repair.
    // Metadata is only a bounded activity hint; normal integrity checks still
    // decide acceptance. Incomplete fragments cannot identify the requested range.
    if (!request || !signature
      || !Number.isSafeInteger(signature.sg) || signature.sg < 0
      || !Number.isSafeInteger(signature.seq) || signature.seq < 0
      || toUint32(signature.sg) !== request.segmentId
      || signature.seq < Math.max(request.startSequence, this.expectedSequence ?? request.startSequence)
      || signature.seq > request.endSequence) {
      return false;
    }
    return this._noteMeshRepairResponseActivity(peerId);
  }

  _noteMeshRepairResponseActivity(peerId, now = Date.now()) {
    const request = this.meshRepairRequestsByPeer.get(peerId);
    if (request && request.hedgeTimeoutId) {
      clearTimeout(request.hedgeTimeoutId);
      request.hedgeTimeoutId = null;
      request.hedgeDeadlineAt = 0;
      this.stats.meshRepairHedgesCancelled += 1;
      this.emitter.emit("mesh-repair-hedge-cancelled", {
        peerId,
        requestId: request.requestId,
        reason: "response-active"
      });
    }
    if (
      !request
      || request.responseGraceApplied
      || this.meshRepairResponseGraceMs <= 0
    ) {
      return false;
    }
    request.responseGraceApplied = true;
    const requestTimeoutMs = Math.max(
      MESH_REPAIR_MIN_TIMEOUT_MS,
      toSafeInteger(request.timeoutMs) || this.meshRepairTimeoutMs
    );
    const timeoutBaseAt = Math.max(
      toSafeInteger(request.requestedAt),
      toSafeInteger(request.gapPromotedAt)
    );
    request.timeoutDeadlineAt = timeoutBaseAt
      + requestTimeoutMs
      + this.meshRepairResponseGraceMs;
    if (request.timeoutId) {
      clearTimeout(request.timeoutId);
    }
    request.timeoutId = setTimeout(() => {
      this._handleMeshRepairTimeout(peerId, request.requestId);
    }, Math.max(0, request.timeoutDeadlineAt - now));
    this.stats.meshRepairResponseGraceExtensions += 1;
    this.emitter.emit("mesh-repair-response-active", {
      peerId,
      requestId: request.requestId,
      graceMs: this.meshRepairResponseGraceMs,
      timeoutDeadlineAt: request.timeoutDeadlineAt
    });
    return true;
  }

  _meshRepairSettledRequestKey(peerId, requestId) {
    return `${String(peerId || "").trim()}:${toUint32(requestId)}`;
  }

  _pruneMeshRepairSettledRequests(now = Date.now()) {
    for (const [key, settled] of this.meshRepairSettledRequests.entries()) {
      if (
        !settled
        || now - toSafeInteger(settled.settledAt) > MESH_REPAIR_SETTLED_RESULT_TTL_MS
      ) {
        this.meshRepairSettledRequests.delete(key);
      }
    }
    while (this.meshRepairSettledRequests.size > MESH_REPAIR_SETTLED_RESULT_MAX_ENTRIES) {
      const oldestKey = this.meshRepairSettledRequests.keys().next().value;
      if (oldestKey === undefined) {
        break;
      }
      this.meshRepairSettledRequests.delete(oldestKey);
    }
  }

  _rememberMeshRepairSettledRequest(peerId, request, settledAt = Date.now()) {
    const safePeerId = String(peerId || "").trim();
    if (!request || !safePeerId) {
      return false;
    }
    this._pruneMeshRepairSettledRequests(settledAt);
    this.meshRepairSettledRequests.set(
      this._meshRepairSettledRequestKey(safePeerId, request.requestId),
      {
        peerId: safePeerId,
        segmentId: toUint32(request.segmentId),
        startSequence: toUint32(request.startSequence),
        endSequence: toUint32(request.endSequence),
        settledAt
      }
    );
    this._pruneMeshRepairSettledRequests(settledAt);
    return true;
  }

  _meshRepairSettledAllowsSequence(peerId, segmentId, sequence, now = Date.now()) {
    const safePeerId = String(peerId || "").trim();
    const normalizedSegmentId = toUint32(segmentId);
    const normalizedSequence = toUint32(sequence);
    if (!safePeerId) {
      return false;
    }
    this._pruneMeshRepairSettledRequests(now);
    for (const settled of this.meshRepairSettledRequests.values()) {
      if (
        settled
        && settled.peerId === safePeerId
        && settled.segmentId === normalizedSegmentId
        && normalizedSequence >= settled.startSequence
        && normalizedSequence <= settled.endSequence
      ) {
        return true;
      }
    }
    return false;
  }

  _clearMeshRepairRequestRange(request) {
    if (!request) {
      return 0;
    }
    const settledAt = Date.now();
    let cleared = 0;
    for (const [peerId, activeRequest] of Array.from(this.meshRepairRequestsByPeer.entries())) {
      if (!this._meshRepairRequestMatches(
        activeRequest,
        request.segmentId,
        request.startSequence,
        request.endSequence
      )) {
        continue;
      }
      if (activeRequest.timeoutId) {
        clearTimeout(activeRequest.timeoutId);
      }
      if (activeRequest.hedgeTimeoutId) {
        clearTimeout(activeRequest.hedgeTimeoutId);
      }
      this._rememberMeshRepairSettledRequest(peerId, activeRequest, settledAt);
      this.meshRepairRequestsByPeer.delete(peerId);
      cleared += 1;
    }
    return cleared;
  }

  _completeMeshProactiveRepair(peerId, request, recoveredAt = Date.now()) {
    if (
      !request
      || !request.proactive
      || this.expectedSequence === null
      || toUint32(this.expectedSequence) <= request.endSequence
    ) {
      return false;
    }
    this._rememberMeshRepairRecentProactiveRange(request, recoveredAt);
    this.stats.meshRepairRecoveriesCompleted += 1;
    this.stats.meshRepairLastRecoveredAt = recoveredAt;
    this.stats.meshRepairLastRecoveryMs = Math.max(
      0,
      recoveredAt - (request.startedAt || request.requestedAt)
    );
    this.stats.meshStandbyRefillRecoveriesCompleted += 1;
    this.stats.meshStandbyRefillLastRecoveryMs = this.stats.meshRepairLastRecoveryMs;
    this._clearMeshRepairRequestRange(request);
    this.emitter.emit("mesh-repair-complete", {
      recoveryMs: this.stats.meshRepairLastRecoveryMs,
      proactive: true
    });
    this.emitter.emit("mesh-standby-refill-complete", {
      peerId,
      segmentId: request.segmentId,
      startSequence: request.startSequence,
      endSequence: request.endSequence,
      recoveryMs: this.stats.meshRepairLastRecoveryMs
    });
    const transition = this.meshPendingUpstreamTransition;
    if (transition && !transition.ackSent && transition.newUpstreamPeerId === peerId) {
      // Continue short batches after head progress while respecting the
      // provider's existing request rate limit. Beacons/prepares share this
      // cooldown; neither may immediately duplicate the completed work.
      transition.catchUpAfter = recoveredAt + MESH_REPAIR_REQUEST_MIN_INTERVAL_MS;
      const current = () => this.meshPendingUpstreamTransition === transition
        && !transition.ackSent && this.meshTopologyEpoch === transition.topologyEpoch;
      Promise.resolve(this.meshRepairDrainPromise).then(() => {
        if (!current()) return;
        clearTimeout(this.meshRouteCatchUpTimer);
        this.meshRouteCatchUpTimer = setTimeout(() => {
          this.meshRouteCatchUpTimer = null;
          const liveness = this.meshStandbyLivenessByPeer.get(peerId);
          const now = Date.now();
          if (!current() || this.meshRepairDrainPromise || !liveness
            || now < liveness.receivedAt || now - liveness.receivedAt > this.meshStandbyBeaconFreshMs) return;
          this._maybeRequestMeshStandbyRefill(liveness, now, { force: true });
        }, MESH_REPAIR_REQUEST_MIN_INTERVAL_MS);
      }).catch(error => {
        recordSdkError(this, "viewer-mesh-route-catch-up-failed", error);
        this.emitter.emit("error", error);
      });
    }
    return true;
  }

  _handleMeshRepairResult(peerId, entry, result = {}) {
    const request = this.meshRepairRequestsByPeer.get(peerId);
    if (!request && entry && entry.direction === "inbound") {
      this._pruneMeshRepairSettledRequests();
      const settledKey = this._meshRepairSettledRequestKey(peerId, result.requestId);
      const settled = this.meshRepairSettledRequests.get(settledKey);
      if (
        settled
        && toUint32(result.segmentId) === settled.segmentId
        && toUint32(result.startSequence) === settled.startSequence
        && toUint32(result.endSequence) === settled.endSequence
      ) {
        // The result may overtake delayed media on a different SCTP stream.
        // Retain the exact admission range until its original bounded expiry.
        this.stats.meshRepairLateResultsIgnored += 1;
        this.emitter.emit("mesh-repair-late-result", {
          peerId,
          requestId: toUint32(result.requestId),
          status: result.status
        });
        return true;
      }
    }
    if (
      !entry
      || entry.direction !== "inbound"
      || !request
      || toUint32(result.requestId) !== request.requestId
      || toUint32(result.segmentId) !== request.segmentId
      || toUint32(result.startSequence) !== request.startSequence
      || toUint32(result.endSequence) !== request.endSequence
    ) {
      this.stats.meshRepairResultsRejected += 1;
      return false;
    }
    this.stats.meshRepairResultsReceived += 1;
    if (result.status === MESH_REPAIR_RESULT_COMPLETE) {
      this._noteMeshRepairResponseActivity(peerId);
      if (request.proactive) {
        this._completeMeshProactiveRepair(peerId, request);
        return true;
      }
      if (
        this.expectedSequence !== null
        && toUint32(this.expectedSequence) > request.endSequence
      ) {
        this._clearMeshRepairRequestRange(request);
      }
      // A result is a provider claim. On the unordered repair lane it can
      // overtake media; keep admission and the bounded timeout until the
      // ordered head advances through the requested range.
      this._scheduleMeshRepairDrain();
      this._continueMeshRepairGapWindows();
      return true;
    }
    if (result.status !== MESH_REPAIR_RESULT_UNAVAILABLE) {
      this.stats.meshRepairResultsRejected += 1;
      return false;
    }

    this.stats.meshRepairUnavailableResultsReceived += 1;
    if (this._settleStaleMeshRepairRequest(
      peerId,
      request,
      "unavailable-after-head-advanced"
    )) {
      this.emitter.emit("mesh-repair-unavailable", {
        peerId,
        requestId: request.requestId,
        startSequence: request.startSequence,
        endSequence: request.endSequence,
        retried: false,
        alternateActive: false,
        stale: true
      });
      return true;
    }
    const attemptedPeerIds = this._meshRepairAttemptedPeerIds(request);
    if (request.timeoutId) {
      clearTimeout(request.timeoutId);
    }
    if (request.hedgeTimeoutId) {
      clearTimeout(request.hedgeTimeoutId);
    }
    this.meshRepairRequestsByPeer.delete(peerId);
    const alternateActive = this._hasActiveMeshRepairRequest(request);
    if (alternateActive) {
      this.emitter.emit("mesh-repair-unavailable", {
        peerId,
        requestId: request.requestId,
        startSequence: request.startSequence,
        endSequence: request.endSequence,
        retried: false,
        alternateActive: true
      });
      return true;
    }
    const retryStartSequence = this.expectedSequence !== null
      ? Math.max(request.startSequence, toUint32(this.expectedSequence))
      : request.startSequence;
    const retried = retryStartSequence <= request.endSequence && this._requestMeshRepair(
      request.segmentId,
      retryStartSequence,
      request.endSequence,
      {
        attemptedPeerIds,
        startedAt: request.startedAt,
        proactive: request.proactive,
        gapWindow: request.gapWindow,
        reliableExact: request.reliableExact,
        timeoutMs: request.timeoutMs,
        exhaustionRound: request.exhaustionRound,
        retry: true
      }
    );
    this.emitter.emit("mesh-repair-unavailable", {
      peerId,
      requestId: request.requestId,
      startSequence: request.startSequence,
      endSequence: request.endSequence,
      retried,
      alternateActive: false
    });
    if (retried) {
      return true;
    }
    return this._exhaustMeshRepairCandidates(peerId, request, "repair-unavailable");
  }

  _meshRepairRequestMatches(request, segmentId, startSequence, endSequence) {
    return Boolean(
      request
      && request.segmentId === toUint32(segmentId)
      && request.startSequence === toUint32(startSequence)
      && request.endSequence === toUint32(endSequence)
    );
  }

  _meshRepairRequestBehindHead(request) {
    return Boolean(
      request
      && this.expectedSequence !== null
      && toUint32(this.expectedSequence) > toUint32(request.endSequence)
    );
  }

  _meshRepairRequestNoLongerNeeded(request) {
    if (request && this.expectedSequence !== null
      && request.endSequence >= request.startSequence
      && request.endSequence - request.startSequence < this.meshRepairMaxRange) {
      let available = true;
      for (let sequence = Math.max(request.startSequence, this.expectedSequence);
        sequence <= request.endSequence; sequence += 1) {
        const pending = this.meshRepairPendingChunks.get(sequence);
        if (!pending || pending.segmentId !== request.segmentId) {
          available = false;
          break;
        }
      }
      // Verified look-ahead can be complete while an earlier gap still holds
      // playback. Retire its network work without advancing the ordered head.
      if (available) return true;
    }
    return Boolean(
      this._meshRepairRequestBehindHead(request)
      || (
        request
        && !request.proactive
        && this.expectedSequence !== null
        && this.meshRepairPendingChunks.size < 1
      )
    );
  }

  _settleStaleMeshRepairRequest(peerId, request, reason = "head-advanced") {
    if (!request || !this._meshRepairRequestNoLongerNeeded(request)) {
      return false;
    }
    const cleared = this._clearMeshRepairRequestRange(request);
    if (cleared < 1) {
      return false;
    }
    this.stats.meshRepairStaleRequestsCleared += cleared;
    this.emitter.emit("mesh-repair-stale-cleared", {
      peerId: String(peerId || ""),
      requestId: request.requestId,
      startSequence: request.startSequence,
      endSequence: request.endSequence,
      expectedSequence: this.expectedSequence === null
        ? null
        : toUint32(this.expectedSequence),
      cleared,
      reason: this._meshRepairRequestBehindHead(request)
        ? String(reason || "head-advanced") : "range-no-longer-needed"
    });
    return true;
  }

  _pruneMeshRepairRequestsBehindHead(reason = "head-advanced") {
    if (this.expectedSequence === null || this.meshRepairRequestsByPeer.size < 1) {
      return 0;
    }
    let cleared = 0;
    for (const [peerId, request] of Array.from(this.meshRepairRequestsByPeer.entries())) {
      if (
        this.meshRepairRequestsByPeer.get(peerId) !== request
        || !this._meshRepairRequestBehindHead(request)
      ) {
        continue;
      }
      const before = this.stats.meshRepairStaleRequestsCleared;
      if (this._settleStaleMeshRepairRequest(peerId, request, reason)) {
        cleared += this.stats.meshRepairStaleRequestsCleared - before;
      }
    }
    return cleared;
  }

  _meshRepairAttemptedPeerIds(request) {
    const attemptedPeerIds = new Set(
      request && Array.isArray(request.attemptedPeerIds)
        ? request.attemptedPeerIds.map(String)
        : []
    );
    if (!request) {
      return Array.from(attemptedPeerIds);
    }
    for (const [activePeerId, activeRequest] of this.meshRepairRequestsByPeer.entries()) {
      if (!this._meshRepairRequestMatches(
        activeRequest,
        request.segmentId,
        request.startSequence,
        request.endSequence
      )) {
        continue;
      }
      attemptedPeerIds.add(String(activePeerId));
      for (const attemptedPeerId of activeRequest.attemptedPeerIds || []) {
        attemptedPeerIds.add(String(attemptedPeerId));
      }
    }
    return Array.from(attemptedPeerIds);
  }

  _hasActiveMeshRepairRequest(request) {
    if (!request) {
      return false;
    }
    for (const activeRequest of this.meshRepairRequestsByPeer.values()) {
      if (this._meshRepairRequestMatches(
        activeRequest,
        request.segmentId,
        request.startSequence,
        request.endSequence
      )) {
        return true;
      }
    }
    return false;
  }

  _failMeshRepairPeer(peerId, reason = "peer-removed") {
    const request = this.meshRepairRequestsByPeer.get(peerId);
    if (!request) {
      return false;
    }
    const failedAt = Date.now();
    const staleRequest = this._meshRepairRequestNoLongerNeeded(request);
    const attemptedPeerIds = this._meshRepairAttemptedPeerIds(request);
    if (request.timeoutId) {
      clearTimeout(request.timeoutId);
    }
    if (request.hedgeTimeoutId) {
      clearTimeout(request.hedgeTimeoutId);
    }
    this._rememberMeshRepairSettledRequest(peerId, request, failedAt);
    if (request.proactive) {
      this._rememberMeshRepairRecentProactiveRange(request, failedAt);
    }
    this.meshRepairRequestsByPeer.delete(peerId);
    this.stats.meshRepairRequestsAbortedOnPeerRemoval += 1;
    this._recordMeshRepairPeerFailure(peerId, reason, failedAt);

    if (staleRequest) {
      const cleared = 1 + this._clearMeshRepairRequestRange(request);
      this.stats.meshRepairStaleRequestsCleared += cleared;
      this.emitter.emit("mesh-repair-stale-cleared", {
        peerId,
        requestId: request.requestId,
        startSequence: request.startSequence,
        endSequence: request.endSequence,
        expectedSequence: this.expectedSequence === null
          ? null
          : toUint32(this.expectedSequence),
        cleared,
        reason: "peer-removed-after-head-advanced"
      });
      this.emitter.emit("mesh-repair-peer-removed", {
        peerId,
        requestId: request.requestId,
        retried: false,
        alternateActive: false,
        stale: true,
        cleared,
        reason: String(reason || "peer-removed")
      });
      return true;
    }

    if (this._hasActiveMeshRepairRequest(request)) {
      this.emitter.emit("mesh-repair-peer-removed", {
        peerId,
        requestId: request.requestId,
        retried: false,
        alternateActive: true,
        reason: String(reason || "peer-removed")
      });
      return true;
    }

    const retryStartSequence = this.expectedSequence !== null
      ? Math.max(request.startSequence, toUint32(this.expectedSequence))
      : request.startSequence;
    const retried = retryStartSequence <= request.endSequence && this._requestMeshRepair(
      request.segmentId,
      retryStartSequence,
      request.endSequence,
      {
        attemptedPeerIds,
        startedAt: request.startedAt,
        proactive: request.proactive,
        gapWindow: request.gapWindow,
        reliableExact: request.reliableExact,
        timeoutMs: request.timeoutMs,
        exhaustionRound: request.exhaustionRound,
        retry: true
      }
    );
    this.emitter.emit("mesh-repair-peer-removed", {
      peerId,
      requestId: request.requestId,
      retried,
      alternateActive: false,
      reason: String(reason || "peer-removed")
    });
    if (retried) {
      return true;
    }
    return this._exhaustMeshRepairCandidates(peerId, request, reason);
  }

  _pruneMeshRepairPeerPerformance(now = Date.now()) {
    for (const [peerId, performance] of this.meshRepairPeerPerformance.entries()) {
      if (
        !performance
        || now - toSafeInteger(performance.lastOutcomeAt) > MESH_REPAIR_PEER_PERFORMANCE_TTL_MS
      ) {
        this.meshRepairPeerPerformance.delete(peerId);
      }
    }
    if (this.meshRepairPeerPerformance.size <= MESH_REPAIR_PEER_PERFORMANCE_MAX_ENTRIES) {
      return;
    }
    const oldest = Array.from(this.meshRepairPeerPerformance.entries())
      .sort((left, right) => (
        toSafeInteger(left[1] && left[1].lastOutcomeAt)
        - toSafeInteger(right[1] && right[1].lastOutcomeAt)
      ));
    while (
      this.meshRepairPeerPerformance.size > MESH_REPAIR_PEER_PERFORMANCE_MAX_ENTRIES
      && oldest.length > 0
    ) {
      this.meshRepairPeerPerformance.delete(oldest.shift()[0]);
    }
  }

  _recordMeshRepairPeerFailure(peerId, reason, failedAt = Date.now()) {
    const safePeerId = String(peerId || "").trim();
    if (!safePeerId) {
      return false;
    }
    this._pruneMeshRepairPeerPerformance(failedAt);
    const existing = this.meshRepairPeerPerformance.get(safePeerId) || {};
    this.meshRepairPeerPerformance.set(safePeerId, {
      peerId: safePeerId,
      successes: toSafeInteger(existing.successes),
      failures: toSafeInteger(existing.failures) + 1,
      consecutiveFailures: toSafeInteger(existing.consecutiveFailures) + 1,
      ewmaLatencyMs: Number.isFinite(existing.ewmaLatencyMs)
        ? Math.max(0, Math.round(existing.ewmaLatencyMs))
        : null,
      lastSuccessAt: toSafeInteger(existing.lastSuccessAt),
      lastFailureAt: failedAt,
      lastOutcomeAt: failedAt,
      lastFailureReason: String(reason || "repair-failed")
    });
    this.stats.meshRepairPeerFailures += 1;
    this._pruneMeshRepairPeerPerformance(failedAt);
    return true;
  }

  _recordMeshRepairPeerSuccess(peerId, request, succeededAt = Date.now()) {
    const safePeerId = String(peerId || "").trim();
    if (!safePeerId || !request || request.peerSuccessRecorded) {
      return false;
    }
    request.peerSuccessRecorded = true;
    this._pruneMeshRepairPeerPerformance(succeededAt);
    const existing = this.meshRepairPeerPerformance.get(safePeerId) || {};
    const latencyMs = Math.max(0, succeededAt - toSafeInteger(request.requestedAt));
    const previousLatencyMs = existing.ewmaLatencyMs;
    const ewmaLatencyMs = Number.isFinite(previousLatencyMs)
      ? Math.round((previousLatencyMs * 0.75) + (latencyMs * 0.25))
      : latencyMs;
    this.meshRepairPeerPerformance.set(safePeerId, {
      peerId: safePeerId,
      successes: toSafeInteger(existing.successes) + 1,
      failures: toSafeInteger(existing.failures),
      consecutiveFailures: 0,
      ewmaLatencyMs,
      lastSuccessAt: succeededAt,
      lastFailureAt: toSafeInteger(existing.lastFailureAt),
      lastOutcomeAt: succeededAt,
      lastFailureReason: ""
    });
    this.stats.meshRepairPeerSuccesses += 1;
    this._pruneMeshRepairPeerPerformance(succeededAt);
    return true;
  }

  _meshRepairPreferredPeerIds(now = Date.now(), preferredPeerId = "") {
    const rankedStandbyPeerIds = this._meshRankedStandbyLiveness(now)
      .map((liveness) => liveness.peerId);
    const basePeerIds = [
      preferredPeerId,
      ...rankedStandbyPeerIds,
      ...this.meshAssignedStandbyUpstreamPeerIds,
      this.meshAssignedStandbyUpstreamPeerId,
      this.meshAssignedUpstreamPeerId,
      this.stats.lastSourcePeerId
    ].map(value => String(value || "").trim()).filter(Boolean);
    const uniquePeerIds = Array.from(new Set(basePeerIds));
    const standbyPeerIds = new Set([
      ...rankedStandbyPeerIds,
      ...this.meshAssignedStandbyUpstreamPeerIds,
      this.meshAssignedStandbyUpstreamPeerId
    ].map(value => String(value || "").trim()).filter(Boolean));
    this._pruneMeshRepairPeerPerformance(now);
    return uniquePeerIds
      .map((peerId, index) => {
        const performance = this.meshRepairPeerPerformance.get(peerId);
        const recentFailure = Boolean(
          performance
          && performance.lastFailureAt > 0
          && now - performance.lastFailureAt < MESH_REPAIR_PEER_FAILURE_PENALTY_MS
          && performance.lastFailureAt > performance.lastSuccessAt
        );
        const provenSuccess = Boolean(
          performance
          && performance.successes > 0
          && performance.lastSuccessAt >= performance.lastFailureAt
        );
        return {
          peerId,
          index,
          recentFailure,
          role: standbyPeerIds.has(peerId)
            ? 0
            : (peerId === this.meshAssignedUpstreamPeerId ? 1 : 2),
          provenSuccess,
          ewmaLatencyMs: performance && Number.isFinite(performance.ewmaLatencyMs)
            ? performance.ewmaLatencyMs
            : Number.POSITIVE_INFINITY
        };
      })
      .sort((left, right) => (
        Number(left.recentFailure) - Number(right.recentFailure)
        || left.role - right.role
        || Number(right.provenSuccess) - Number(left.provenSuccess)
        || left.ewmaLatencyMs - right.ewmaLatencyMs
        || left.index - right.index
      ))
      .map(({ peerId }) => peerId);
  }

  _hasMeshRepairCandidate(attemptedPeerIds = []) {
    const attempted = new Set(attemptedPeerIds.map(String));
    const seen = new Set();
    for (const peerId of this._meshRepairPreferredPeerIds()) {
      if (seen.has(peerId) || attempted.has(peerId)) {
        continue;
      }
      seen.add(peerId);
      const entry = this.peerConnections.get(peerId);
      if (
        entry
        && !entry.closed
        && entry.direction === "inbound"
        && entry.remoteMeshRepair
        && entry.channel
        && entry.channel.readyState === "open"
      ) {
        return true;
      }
    }
    return false;
  }

  _meshRepairObservedLatencyMs(peerId = "") {
    this._pruneMeshRepairPeerPerformance();
    const safePeerId = String(peerId || "").trim();
    if (safePeerId) {
      const performance = this.meshRepairPeerPerformance.get(safePeerId);
      if (
        performance
        && performance.successes > 0
        && Number.isFinite(performance.ewmaLatencyMs)
        && performance.ewmaLatencyMs > 0
      ) {
        return performance.ewmaLatencyMs;
      }
      return null;
    }
    let fastestObservedRepairMs = Number.POSITIVE_INFINITY;
    for (const performance of this.meshRepairPeerPerformance.values()) {
      if (
        performance
        && performance.successes > 0
        && Number.isFinite(performance.ewmaLatencyMs)
        && performance.ewmaLatencyMs > 0
      ) {
        fastestObservedRepairMs = Math.min(
          fastestObservedRepairMs,
          performance.ewmaLatencyMs
        );
      }
    }
    return Number.isFinite(fastestObservedRepairMs)
      ? fastestObservedRepairMs
      : null;
  }

  _meshRepairHedgeDelayMs(timeoutMs = this.meshRepairTimeoutMs, peerId = "") {
    if (this.meshRepairHedgeMs <= 0) {
      return 0;
    }
    const timeoutCeilingMs = Math.max(
      MESH_REPAIR_HEDGE_MIN_MS,
      Math.max(MESH_REPAIR_MIN_TIMEOUT_MS, timeoutMs) - 1
    );
    let delayMs = Math.min(
      Math.max(MESH_REPAIR_HEDGE_MIN_MS, this.meshRepairHedgeMs),
      timeoutCeilingMs
    );
    const observedLatencyMs = this._meshRepairObservedLatencyMs(peerId);
    if (Number.isFinite(observedLatencyMs)) {
      delayMs = Math.min(
        timeoutCeilingMs,
        Math.max(delayMs, Math.round(observedLatencyMs * 0.75))
      );
    }
    const playback = this._playbackStatsSnapshot();
    const bufferedAheadMs = Number(playback && (playback.deadlineBufferedAheadMs ?? playback.bufferedAheadMs));
    if (Number.isFinite(bufferedAheadMs) && bufferedAheadMs >= 0) {
      // Preserve enough queued playback to cover one ordinary repair RTT.
      // When the buffer is already close to that reserve, hedge promptly.
      delayMs = Math.min(
        delayMs,
        Math.max(
          MESH_REPAIR_HEDGE_MIN_MS,
          Math.round(bufferedAheadMs - MESH_REPAIR_BUFFER_RESERVE_MS)
        )
      );
    }
    return Math.max(MESH_REPAIR_HEDGE_MIN_MS, Math.min(delayMs, timeoutCeilingMs));
  }

  _meshRepairTimeoutBudgetMs() {
    const fastestObservedRepairMs = this._meshRepairObservedLatencyMs();
    let timeoutMs = this.meshRepairTimeoutMs;
    if (Number.isFinite(fastestObservedRepairMs)) {
      timeoutMs = Math.max(
        timeoutMs,
        Math.ceil(fastestObservedRepairMs * 2)
      );
    }
    const playback = this._playbackStatsSnapshot();
    const rawBufferedAheadMs = playback && (playback.deadlineBufferedAheadMs ?? playback.bufferedAheadMs);
    if (rawBufferedAheadMs === null || rawBufferedAheadMs === undefined) {
      return Math.min(10_000, timeoutMs);
    }
    const bufferedAheadMs = Number(rawBufferedAheadMs);
    if (!Number.isFinite(bufferedAheadMs) || bufferedAheadMs < 0) {
      return Math.min(10_000, timeoutMs);
    }
    // An ordinary exact gap blocks every later signed chunk. Its deadline must
    // fit inside the remaining playback reserve; the longer six-second lease
    // is only appropriate while a refill is still proactive. Otherwise a
    // promoted refill can strand low-buffer playback far past its freeze point.
    timeoutMs = Math.min(
      timeoutMs,
      Math.max(
        MESH_REPAIR_MIN_TIMEOUT_MS,
        Math.round(bufferedAheadMs - MESH_REPAIR_BUFFER_RESERVE_MS)
      )
    );
    return Math.min(10_000, timeoutMs);
  }

  _scheduleMeshRepairHedge(peerId, request) {
    const delayMs = this._meshRepairHedgeDelayMs(
      request && request.timeoutMs,
      peerId
    );
    if (
      !request
      || delayMs <= 0
      || !this._hasMeshRepairCandidate(this._meshRepairAttemptedPeerIds(request))
    ) {
      return false;
    }
    request.hedgeDelayMs = delayMs;
    request.hedgeDeadlineAt = Date.now() + delayMs;
    request.hedgeTimeoutId = setTimeout(() => {
      this._handleMeshRepairHedge(peerId, request.requestId);
    }, delayMs);
    return true;
  }

  _handleMeshRepairHedge(peerId, requestId) {
    const request = this.meshRepairRequestsByPeer.get(peerId);
    if (
      !request
      || request.requestId !== requestId
      || !request.hedgeTimeoutId
    ) {
      return false;
    }
    if (
      this._completeMeshProactiveRepair(peerId, request)
      || this._settleStaleMeshRepairRequest(peerId, request, "hedge-after-head-advanced")
    ) {
      return true;
    }
    request.hedgeTimeoutId = null;
    request.hedgeDeadlineAt = 0;
    return this._requestMeshRepair(
      request.segmentId,
      request.startSequence,
      request.endSequence,
      {
        attemptedPeerIds: this._meshRepairAttemptedPeerIds(request),
        startedAt: request.startedAt,
        retry: true,
        hedge: true,
        proactive: request.proactive,
        gapWindow: request.gapWindow,
        reliableExact: request.reliableExact,
        timeoutMs: request.timeoutMs,
        exhaustionRound: request.exhaustionRound,
        hedgedFromPeerId: peerId,
        hedgeDelayMs: request.hedgeDelayMs
      }
    );
  }

  _requestMeshRepair(segmentId, startSequence, endSequence, options = {}) {
    if (this.playbackRecoveryAwaitingStartup) return false;
    const range = endSequence >= startSequence ? endSequence - startSequence + 1 : 0;
    if (range < 1 || range > this.meshRepairMaxRange) {
      return false;
    }
    if (options.retry || options.hedge) {
      // Progress can consume a prefix while the original request is in flight.
      // A hedge/retry needs the remaining hole, not those delivered chunks.
      if (this.expectedSequence !== null) startSequence = Math.max(startSequence, this.expectedSequence);
      const buffered = sequence => this.meshRepairPendingChunks.get(sequence)?.segmentId === toUint32(segmentId);
      while (startSequence <= endSequence && buffered(startSequence)) startSequence += 1;
      if (startSequence > endSequence) return false;
      for (let sequence = startSequence + 1; sequence <= endSequence; sequence += 1) {
        if (buffered(sequence)) {
          endSequence = sequence - 1;
          break;
        }
      }
    }
    const attemptedPeerIds = new Set(
      Array.isArray(options.attemptedPeerIds) ? options.attemptedPeerIds.map(String) : []
    );
    for (const [activePeerId, activeRequest] of this.meshRepairRequestsByPeer.entries()) {
      if (!this._meshRepairRequestMatches(
        activeRequest,
        segmentId,
        startSequence,
        endSequence
      )) {
        continue;
      }
      attemptedPeerIds.add(String(activePeerId));
      for (const attemptedPeerId of activeRequest.attemptedPeerIds || []) {
        attemptedPeerIds.add(String(attemptedPeerId));
      }
    }
    const preferredPeerId = String(options.preferredPeerId || "").trim();
    const preferredPeerIds = this._meshRepairPreferredPeerIds(Date.now(), preferredPeerId);
    const seen = new Set();
    for (const peerId of preferredPeerIds) {
      if (seen.has(peerId) || attemptedPeerIds.has(peerId)) {
        continue;
      }
      seen.add(peerId);
      const entry = this.peerConnections.get(peerId);
      const peerActiveRequest = this.meshRepairRequestsByPeer.get(peerId);
      if (
        peerActiveRequest
        ||
        !entry
        || entry.closed
        || entry.direction !== "inbound"
        || !entry.remoteMeshRepair
        || !entry.channel
        || entry.channel.readyState !== "open"
      ) {
        continue;
      }
      this.meshRepairRequestSequence = (toUint32(this.meshRepairRequestSequence) + 1) >>> 0;
      const requestId = this.meshRepairRequestSequence;
      // Urgent gaps must not queue behind the delayed live stream they repair.
      // Proactive refill keeps its existing policy; older peers retain fallback.
      const reliableExact = (options.reliableExact === true || options.proactive !== true)
        && meshPeerSupportsExactRepairLane(entry);
      const frame = encodeMeshRepairRequest(
        requestId,
        segmentId,
        startSequence,
        endSequence,
        { reliableExact }
      );
      try {
        entry.channel.send(frame);
      } catch {
        this.stats.meshRepairRequestSendFailures += 1;
        this._recordMeshRepairPeerFailure(peerId, "repair-send-failed");
        continue;
      }
      const requestedAt = Date.now();
      const startedAt = toSafeInteger(options.startedAt) || requestedAt;
      const requestedTimeoutMs = toSafeInteger(options.timeoutMs);
      const timeoutMs = requestedTimeoutMs > 0
        ? Math.min(60_000, Math.max(MESH_REPAIR_MIN_TIMEOUT_MS, requestedTimeoutMs))
        : (
            options.proactive === true
              ? this.meshRepairTimeoutMs
              : this._meshRepairTimeoutBudgetMs()
          );
      attemptedPeerIds.add(peerId);
      const request = {
        requestId,
        segmentId: toUint32(segmentId),
        startSequence: toUint32(startSequence),
        endSequence: toUint32(endSequence),
        requestedAt,
        startedAt,
        attemptedPeerIds: Array.from(attemptedPeerIds),
        proactive: options.proactive === true,
        gapWindow: options.gapWindow === true,
        reliableExact,
        exhaustionRound: toSafeInteger(options.exhaustionRound),
        responseGraceApplied: false,
        hedgeDelayMs: 0,
        hedgeDeadlineAt: 0,
        hedgeTimeoutId: null,
        timeoutMs,
        timeoutDeadlineAt: requestedAt + timeoutMs,
        timeoutId: setTimeout(() => {
          this._handleMeshRepairTimeout(peerId, requestId);
        }, timeoutMs)
      };
      this.meshRepairRequestsByPeer.set(peerId, request);
      this.stats.meshRepairLastSelectedPeerId = peerId;
      if (!options.hedge && options.noHedge !== true) {
        this._scheduleMeshRepairHedge(peerId, request);
      }
      this.stats.meshRepairRequestsSent += 1;
      if (options.retry) {
        this.stats.meshRepairAlternateRequestsSent += 1;
      }
      if (options.hedge) {
        this.stats.meshRepairHedgesSent += 1;
        this.stats.meshRepairLastHedgeAt = requestedAt;
        this.stats.meshRepairLastHedgeDelayMs = toSafeInteger(options.hedgeDelayMs);
        this.emitter.emit("mesh-repair-hedged", {
          peerId,
          requestId,
          fromPeerId: String(options.hedgedFromPeerId || ""),
          startSequence,
          endSequence,
          delayMs: this.stats.meshRepairLastHedgeDelayMs
        });
      }
      this.stats.meshRepairLastRequestAt = requestedAt;
      this.stats.meshRepairLastTimeoutBudgetMs = timeoutMs;
      this.emitter.emit("mesh-repair-requested", {
        peerId,
        requestId,
        startSequence,
        endSequence,
        retry: Boolean(options.retry),
        hedge: Boolean(options.hedge),
        attempt: attemptedPeerIds.size
      });
      return true;
    }
    this.stats.meshRepairRequestSendFailures += 1;
    return false;
  }

  _recordMeshRepairChunkRecovered(attribution, sequence) {
    const peerId = String(attribution && attribution.sourcePeerId || "").trim();
    const request = this.meshRepairRequestsByPeer.get(peerId);
    const normalizedSequence = toUint32(sequence);
    if (
      !request
      || normalizedSequence < request.startSequence
      || normalizedSequence > request.endSequence
    ) {
      return false;
    }
    this.stats.meshRepairChunksRecovered += 1;
    if (request.proactive) {
      this.stats.meshStandbyRefillChunksRecovered += 1;
    }
    this.stats.meshRepairLastRecoveredAt = Date.now();
    this.emitter.emit("mesh-repair-chunk", {
      peerId,
      requestId: request.requestId,
      sequence: normalizedSequence
    });
    // Credit the first accepted contribution, not a completion claim after
    // another source advanced the range. Subsequent chunks cannot inflate it.
    this._recordMeshRepairPeerSuccess(peerId, request, this.stats.meshRepairLastRecoveredAt);
    if (request.proactive) {
      this._completeMeshProactiveRepair(peerId, request, this.stats.meshRepairLastRecoveredAt);
    }
    return true;
  }

  _clearMeshRepairRequests() {
    const settledAt = Date.now();
    for (const [peerId, request] of this.meshRepairRequestsByPeer.entries()) {
      if (request && request.timeoutId) {
        clearTimeout(request.timeoutId);
      }
      if (request && request.hedgeTimeoutId) {
        clearTimeout(request.hedgeTimeoutId);
      }
      this._rememberMeshRepairSettledRequest(peerId, request, settledAt);
    }
    this.meshRepairRequestsByPeer.clear();
  }

  _exhaustMeshRepairCandidates(peerId, request, reason = "repair-unavailable") {
    this.stats.meshRepairCandidatesExhausted += 1;
    if (request && request.proactive) {
      // A timed-out response can still have verified frames queued behind the
      // control result. Preserve its exact bounded range briefly so those late
      // copies remain harmless duplicates rather than signature failures.
      this._rememberMeshRepairRecentProactiveRange(request);
    }
    // Gap windows are independent. Exhausting one must not cancel adjacent
    // ranges already in flight on other sources: doing so can orphan their
    // late media, fill the pending window, and turn one transient timeout into
    // a room-long head-of-line stall.
    if (request) {
      this._clearMeshRepairRequestRange(request);
    } else {
      this._clearMeshRepairRequests();
    }
    if (request && request.proactive) {
      this.stats.meshStandbyRefillFailures += 1;
      this.emitter.emit("mesh-standby-refill-failed", {
        peerId,
        requestId: request.requestId,
        startSequence: request.startSequence,
        endSequence: request.endSequence,
        reason: String(reason || "repair-unavailable")
      });
      return true;
    }
    const exhaustionRound = toSafeInteger(request && request.exhaustionRound);
    const timedOut = String(reason || "") === "repair-timeout";
    const retryStartSequence = request && this.expectedSequence !== null
      ? Math.max(toUint32(request.startSequence), toUint32(this.expectedSequence))
      : toUint32(request && request.startSequence);
    if (
      request
      && request.gapWindow
      && this.meshRepairPendingChunks.size > 0
      && retryStartSequence <= toUint32(request.endSequence)
      && (
        timedOut
        || exhaustionRound < MESH_REPAIR_MAX_EXHAUSTION_RETRIES
      )
      && this._hasMeshRepairCandidate([])
      && this._requestMeshRepair(
        request.segmentId,
        retryStartSequence,
        request.endSequence,
        {
          startedAt: request.startedAt,
          retry: true,
          gapWindow: true,
          reliableExact: request.reliableExact,
          timeoutMs: request.timeoutMs,
          exhaustionRound: exhaustionRound + 1
        }
      )
    ) {
      this.stats.meshRepairRetryRounds += 1;
      this.emitter.emit("mesh-repair-retry-round", {
        peerId,
        startSequence: retryStartSequence,
        endSequence: request.endSequence,
        round: exhaustionRound + 1,
        reason: String(reason || "repair-unavailable")
      });
      return true;
    }
    this.stats.meshRepairPendingChunksPreservedOnExhaustion +=
      this.meshRepairPendingChunks.size;
    const replacement = this.peerConnections.get(peerId);
    if (
      reason === "repair-unavailable"
      && request && request.gapWindow
      && exhaustionRound >= MESH_REPAIR_MAX_EXHAUSTION_RETRIES
      && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
      && this.signingEnabled && this.expectedSequence !== null
      && toUint32(request.segmentId) === toUint32(this.signingSegmentId)
      && this.expectedSequence >= request.startSequence
      && this.expectedSequence <= request.endSequence
      && this.meshActiveRecovery
      && this.meshActiveRecovery.upstreamPeerId !== peerId
      && peerId === this.meshAssignedUpstreamPeerId
      && replacement && !replacement.closed && replacement.direction === "inbound"
      && toSafeInteger(replacement.framesReceived) > 0
      && toSafeInteger(replacement.acceptedMediaChunks) === 0
      && isWebSocketOpen(this.ws)
    ) {
      // A late replacement can have live media but none of the history this
      // receiver needs. After bounded explicit refusals, let the controller
      // choose another parent while preserving the ordered pending chunks.
      this._removeMeshPeer(peerId, { reason: "resume-history-unavailable" });
      return true;
    }
    const requested = this._requestMeshStartupReplay(reason, {
      pathType: "peer-datachannel",
      sourcePeerId: this.meshAssignedUpstreamPeerId || this.stats.lastSourcePeerId
    });
    if (requested) {
      this.stats.meshRepairFallbackStartupRequests += 1;
    }
    this.emitter.emit("mesh-repair-exhausted", {
      peerId,
      requestId: request ? request.requestId : 0,
      startSequence: request ? request.startSequence : null,
      endSequence: request ? request.endSequence : null,
      startupReplayRequested: requested
    });
    return true;
  }

  _handleMeshRepairTimeout(peerId, requestId) {
    const request = this.meshRepairRequestsByPeer.get(peerId);
    if (!request || request.requestId !== requestId) {
      return false;
    }
    if (
      this._completeMeshProactiveRepair(peerId, request)
      || this._settleStaleMeshRepairRequest(peerId, request, "timeout-after-head-advanced")
    ) {
      return true;
    }
    this.stats.meshRepairTimeouts += 1;
    this._recordMeshRepairPeerFailure(peerId, "repair-timeout");
    const attemptedPeerIds = this._meshRepairAttemptedPeerIds(request);
    if (request.timeoutId) {
      clearTimeout(request.timeoutId);
    }
    if (request.hedgeTimeoutId) {
      clearTimeout(request.hedgeTimeoutId);
    }
    this._rememberMeshRepairSettledRequest(peerId, request);
    if (request.proactive) {
      this._rememberMeshRepairRecentProactiveRange(request);
    }
    this.meshRepairRequestsByPeer.delete(peerId);
    if (this._hasActiveMeshRepairRequest(request)) {
      this.emitter.emit("mesh-repair-timeout", {
        peerId,
        requestId,
        retried: false,
        alternateActive: true,
        startupReplayRequested: false
      });
      return true;
    }
    // A silent repair source is not evidence that the requested range is
    // unavailable everywhere. Preserve the held ordered chunks and try the
    // next already-open upstream before discarding the gap and asking for a
    // full startup replay. This is the timeout counterpart to the explicit
    // MESH_REPAIR_RESULT_UNAVAILABLE retry path.
    const retryStartSequence = this.expectedSequence !== null
      ? Math.max(request.startSequence, toUint32(this.expectedSequence))
      : request.startSequence;
    const retried = retryStartSequence <= request.endSequence && this._requestMeshRepair(
      request.segmentId,
      retryStartSequence,
      request.endSequence,
      {
        attemptedPeerIds,
        startedAt: request.startedAt,
        proactive: request.proactive,
        gapWindow: request.gapWindow,
        reliableExact: request.reliableExact,
        timeoutMs: request.timeoutMs,
        exhaustionRound: request.exhaustionRound,
        retry: true
      }
    );
    if (retried) {
      this.emitter.emit("mesh-repair-timeout", {
        peerId,
        requestId,
        retried: true,
        alternateActive: false,
        startupReplayRequested: false
      });
      return true;
    }
    const fallbackRequestsBefore = this.stats.meshRepairFallbackStartupRequests;
    const exhausted = this._exhaustMeshRepairCandidates(peerId, request, "repair-timeout");
    this.emitter.emit("mesh-repair-timeout", {
      peerId,
      requestId,
      retried: false,
      alternateActive: false,
      startupReplayRequested:
        this.stats.meshRepairFallbackStartupRequests > fallbackRequestsBefore
    });
    return exhausted;
  }

  _scheduleMeshRepairDrain() {
    if (this.playbackRecoveryAwaitingStartup || this.meshRepairDrainPromise || this.meshRepairPendingChunks.size < 1) {
      return;
    }
    const playbackGeneration = this.playbackGeneration;
    const segmentGeneration = this.segmentGeneration;
    const isCurrent = () => !this.playbackRecoveryAwaitingStartup
      && this._isPlaybackVerificationCurrent(playbackGeneration, segmentGeneration);
    const drain = Promise.resolve().then(async () => {
      while (isCurrent() && this.expectedSequence !== null) {
        const pending = this.meshRepairPendingChunks.get(this.expectedSequence);
        if (!pending) {
          break;
        }
        this.meshRepairPendingChunks.delete(pending.sequence);
        this.meshRepairPendingBytes = Math.max(0, this.meshRepairPendingBytes - pending.bytes);
        await this.acceptFrame(pending.signatureFrame, pending.attribution, isCurrent);
        await this.acceptFrame(pending.chunkFrame, pending.attribution, isCurrent);
      }
      if (!isCurrent()) return;
      if (this.meshRepairPendingChunks.size === 0 && this.meshRepairRequestsByPeer.size > 0) {
        let requestedAt = Date.now();
        for (const request of this.meshRepairRequestsByPeer.values()) {
          requestedAt = Math.min(requestedAt, request.startedAt || request.requestedAt);
        }
        const recoveredAt = Date.now();
        this.stats.meshRepairRecoveriesCompleted += 1;
        this.stats.meshRepairLastRecoveredAt = recoveredAt;
        this.stats.meshRepairLastRecoveryMs = Math.max(0, recoveredAt - requestedAt);
        this._clearMeshRepairRequests();
        this.emitter.emit("mesh-repair-complete", {
          recoveryMs: this.stats.meshRepairLastRecoveryMs
        });
      }
    }).catch((error) => {
      recordSdkError(this, "viewer-mesh-repair-drain-failed", error);
      this.emitter.emit("error", error);
    }).finally(() => {
      // A new header may already own a different drain. A retired task must
      // neither clear that promise nor report its ranges as repaired.
      if (this.meshRepairDrainPromise !== drain) return;
      this.meshRepairDrainPromise = null;
      if (this.meshRepairPendingChunks.has(this.expectedSequence)) {
        this._scheduleMeshRepairDrain();
      } else {
        this._continueMeshRepairGapWindows();
      }
    });
    this.meshRepairDrainPromise = drain;
  }

  _acceptedForwardFrames(signatureFrame, fullFrameBytes) {
    const frames = [];
    if (signatureFrame instanceof Uint8Array) {
      frames.push(signatureFrame);
    }
    if (fullFrameBytes instanceof Uint8Array) {
      frames.push(fullFrameBytes.slice());
    }
    return frames;
  }

  async _verifySignedChunk(payloadBytes, source = null) {
    const playbackGeneration = this.playbackGeneration;
    const segmentGeneration = this.segmentGeneration;
    const channelGeneration = this.channel?.generation;
    const normalizedSource = normalizeFrameSource(source, this.defaultSourcePathType);
    const sourceEntry = normalizedSource.sourceConnectionId
      ? this.peerConnections.get(normalizedSource.sourcePeerId) : null;
    // Native verification can finish after this peer has been replaced. Its
    // old result must not advance the cursor or act on the replacement edge.
    const isCurrent = () => this._isPlaybackVerificationCurrent(playbackGeneration, segmentGeneration)
      && (!this.channel || (this.channel.generation === channelGeneration && this._channelIsLive()))
      && (!sourceEntry || (!sourceEntry.closed
        && this.peerConnections.get(normalizedSource.sourcePeerId) === sourceEntry
        && (!sourceEntry.meshSourceConnectionId
          || sourceEntry.meshSourceConnectionId === normalizedSource.sourceConnectionId)));
    if (!this.signingEnabled) {
      if (this.requireSigned) {
        return this._recordSignatureError("Signed stream required but signature metadata is missing");
      }
      return { signatureFrame: null };
    }
    const sourceKey = frameSourceKey(normalizedSource);
    const signatureQueue = this.pendingSignatureQueues.get(sourceKey);
    const takeSignatureEntries = (count) => {
      const taken = signatureQueue.splice(0, count);
      this.pendingSignatureCount = Math.max(0, this.pendingSignatureCount - taken.length);
      if (signatureQueue.length === 0) {
        this.pendingSignatureQueues.delete(sourceKey);
      }
      return taken;
    };

    if (!this.verifySignatures) {
      const entry = signatureQueue && signatureQueue.length ? takeSignatureEntries(1)[0] : null;
      return { signatureFrame: entry && entry.frame instanceof Uint8Array ? entry.frame : null };
    }
    const actualChunkHash = await digestSha256(payloadBytes);
    if (!isCurrent()) return { suppressed: true };
    const wantedChunkHash = toBase64(actualChunkHash);
    const cachedDuplicate = this._meshCachedSignedDuplicateByHash(wantedChunkHash);
    if (!signatureQueue || signatureQueue.length === 0) {
      if (cachedDuplicate) {
        this.stats.meshRepairUnpairedDuplicatesSuppressed += 1;
        return {
          signatureFrame: null,
          duplicate: true,
          sequence: cachedDuplicate.sequence,
          segmentId: cachedDuplicate.segmentId,
          actualChunkHash
        };
      }
      if (
        normalizedSource.pathType === "peer-datachannel"
        && normalizedSource.sourcePeerId
        && normalizedSource.sourcePeerId !== this.meshAssignedUpstreamPeerId
        && this.meshAssignedStandbyUpstreamPeerIds.has(normalizedSource.sourcePeerId)
      ) {
        // Standby lanes are speculative, never authoritative. An orphaned
        // redundant payload is discarded and counted without poisoning the
        // active stream; no unsigned bytes are accepted, cached, forwarded, or
        // rendered. Missing signatures on the active upstream remain fatal.
        this.stats.meshUnsignedStandbyChunksSuppressed += 1;
        return {
          signatureFrame: null,
          suppressed: true
        };
      }
      return this._recordSignatureError("Missing signature metadata for chunk", {
        sourcePeerId: normalizedSource.sourcePeerId,
        sourceConnectionId: normalizedSource.sourceConnectionId,
        sourcePathType: normalizedSource.pathType,
        activeRepairPeers: Array.from(this.meshRepairRequestsByPeer.keys()),
        assignedUpstreamPeerId: this.meshAssignedUpstreamPeerId,
        assignedStandbyUpstreamPeerIds: Array.from(this.meshAssignedStandbyUpstreamPeerIds),
        repairCacheEntries: this.meshRepairCache.size,
        repairPendingChunks: this.meshRepairPendingChunks.size,
        wantedChunkHash
      });
    }

    // Pair the chunk with its signature by chunk hash rather than by queue
    // position. Positional pairing silently desynchronizes whenever a chunk and
    // its signature are filtered differently â€” startup-replay suppression, a
    // header that resets the queues, or a single dropped frame â€” and from then
    // on every chunk verifies against the previous chunk's signature, so one
    // lost frame turns into an unbounded run of hash mismatches.
    const matchIndex = signatureQueue.findIndex((entry) => (
      String(entry && entry.metadata && entry.metadata.ch || "") === wantedChunkHash
    ));
    if (matchIndex < 0) {
      const head = signatureQueue[0];
      const headError = signatureMetadataDecodeError(head && head.metadata);
      if (headError) {
        // Structurally invalid metadata can never pair with any chunk, so
        // dropping it is what keeps the queue aligned.
        takeSignatureEntries(1);
        return this._recordSignatureError(headError);
      }
      if (cachedDuplicate) {
        // A repair response and the newly promoted live lane can overlap on
        // the same ordered DataChannel. If the payload is an exact chunk that
        // was already authenticated and cached, it does not belong to the
        // different valid signature currently at the queue head. Suppress the
        // proven duplicate without consuming that signature; an unknown
        // mismatched payload on the active lane remains a hard error below.
        this.stats.meshRepairUnpairedDuplicatesSuppressed += 1;
        return {
          signatureFrame: null,
          duplicate: true,
          sequence: cachedDuplicate.sequence,
          segmentId: cachedDuplicate.segmentId,
          actualChunkHash
        };
      }
      if (
        normalizedSource.pathType === "peer-datachannel"
        && normalizedSource.sourcePeerId
        && normalizedSource.sourcePeerId !== this.meshAssignedUpstreamPeerId
        && this.meshAssignedStandbyUpstreamPeerIds.has(normalizedSource.sourcePeerId)
      ) {
        // Multiple speculative copies can overlap while a standby repair is
        // settling. A payload that does not match this standby connection's
        // queued signature is not authoritative: discard and count it without
        // affecting the valid active stream.
        this.stats.meshMismatchedStandbyChunksSuppressed += 1;
        return {
          signatureFrame: null,
          suppressed: true
        };
      }
      // Otherwise leave the queue untouched: consuming a valid signature here
      // would misalign the chunks that follow, which is exactly the failure this
      // pairing avoids.
      return this._recordSignatureError("Chunk hash mismatch", {
        sourcePeerId: normalizedSource.sourcePeerId,
        sourcePathType: normalizedSource.pathType,
        signatureQueueLength: signatureQueue.length,
        signatureQueueSequences: signatureQueue
          .slice(0, 8)
          .map((entry) => toSafeInteger(entry && entry.metadata && entry.metadata.seq)),
        wantedChunkHash
      });
    }
    // Remove only the matching signature. Fragment reassembly and repair/live
    // overlap can finish a later payload first even on one ordered channel.
    // Discarding every earlier signature makes those delayed authenticated
    // payloads look unsigned when they arrive.
    const [signatureEntry] = signatureQueue.splice(matchIndex, 1);
    this.pendingSignatureCount = Math.max(0, this.pendingSignatureCount - 1);
    if (signatureQueue.length === 0) {
      this.pendingSignatureQueues.delete(sourceKey);
    }
    if (matchIndex > 0) {
      this.stats.signatureQueueResyncs += 1;
      this.stats.signatureQueueSkippedSignatures += matchIndex;
    }
    const signatureFrame = signatureEntry && signatureEntry.frame instanceof Uint8Array
      ? signatureEntry.frame
      : null;

    const metadata = signatureEntry.metadata || signatureEntry;
    const sequence = toUint32(metadata.seq);
    const timestampMs = Number(metadata.ts || 0);
    const segmentId = toSafeInteger(metadata.sg);
    const streamId = String(metadata.sid || "").trim();
    const alg = normalizeSigningAlgorithm(metadata.alg);
    let decodedChunkHash;
    let decodedPreviousHash;
    let signature;
    try {
      decodedChunkHash = fromBase64(metadata.ch);
      decodedPreviousHash = fromBase64(metadata.ph);
      signature = fromBase64(metadata.sig);
    } catch {
      return this._recordSignatureError("Invalid base64 signature metadata");
    }
    if (decodedChunkHash.length !== 32 || decodedPreviousHash.length !== 32 || !signature.length) {
      return this._recordSignatureError("Invalid signature metadata length");
    }
    const chunkHash = fixedHash32(decodedChunkHash);
    const previousHash = fixedHash32(decodedPreviousHash);

    if (!alg || alg !== this.signingAlgorithm) {
      return this._recordSignatureError("Signature algorithm mismatch");
    }
    if (!streamId || streamId !== this.signingStreamId) {
      return this._recordSignatureError("Signature stream mismatch");
    }
    if (segmentId !== this.signingSegmentId) {
      // Fallback owns segment changes while its assigned peer drains replay.
      // This peer's header is suppressed above, so its other-segment payload
      // must also stay excluded from verification errors and handoff evidence.
      if (this.meshRelayFallbackRecovered && Date.now() < this.meshRelayFallbackActiveUntil
        && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
        && normalizedSource.pathType === "peer-datachannel"
        && normalizedSource.sourcePeerId === this.meshAssignedUpstreamPeerId) {
        return { suppressed: true };
      }
      return this._recordSignatureError("Signature segment mismatch");
    }

    let sequenceGap = false;
    let duplicateSequence = false;
    // The first signed sequence is only a candidate until authentication and
    // connection ownership checks finish. Commit it with the accepted chunk.
    const expectedSequence = this.expectedSequence === null ? sequence : this.expectedSequence;
    if (sequence < expectedSequence) {
      const duplicateSource = normalizeFrameSource(source, this.defaultSourcePathType);
      const transitionDuplicateAllowed = Boolean(
        this.meshPendingUpstreamTransition
        && duplicateSource.pathType === "peer-datachannel"
        && duplicateSource.sourcePeerId === this.meshPendingUpstreamTransition.newUpstreamPeerId
      );
      const proactiveRepairDuplicateAllowed = Boolean(
        duplicateSource.pathType === "peer-datachannel"
        && this._meshRepairDuplicateAllowed(
          duplicateSource.sourcePeerId,
          segmentId,
          sequence
        )
      );
      const cachedSignedDuplicateAllowed = Boolean(
        this._meshCachedSignedDuplicateAllowed(
          segmentId,
          sequence,
          wantedChunkHash
        )
      );
      // A recovering assigned peer may still drain replay older than our cache.
      // Verify it below, but never deliver it or use it as current-head proof.
      const fallbackReplayDuplicateAllowed = this.meshRelayFallbackRecovered
        && Date.now() < this.meshRelayFallbackActiveUntil
        && this.meshTopologyMode === MESH_TOPOLOGY_MODE_SERVER_ASSIGNED
        && duplicateSource.pathType === "peer-datachannel"
        && duplicateSource.sourcePeerId === this.meshAssignedUpstreamPeerId;
      if (
        !transitionDuplicateAllowed
        && !proactiveRepairDuplicateAllowed
        && !cachedSignedDuplicateAllowed
        && !fallbackReplayDuplicateAllowed
      ) {
        this.stats.outOfOrderChunks += 1;
        return this._recordSignatureError("Out-of-order signed chunk detected", {
          sourcePeerId: duplicateSource.sourcePeerId,
          sourceConnectionId: duplicateSource.sourceConnectionId,
          sourcePathType: duplicateSource.pathType,
          segmentId,
          sequence,
          expectedSequence: this.expectedSequence
        });
      }
      duplicateSequence = true;
    }
    if (sequence > expectedSequence) {
      sequenceGap = true;
    }

    // The queue match above is on the base64 hash string; re-check the decoded
    // bytes so a malformed encoding cannot slip past as a match.
    if (!bytesEqual(actualChunkHash, chunkHash)) {
      return this._recordSignatureError("Chunk hash mismatch");
    }
    if (
      !duplicateSequence
      && !sequenceGap
      && this.lastAcceptedChunkHash
      && !bytesEqual(this.lastAcceptedChunkHash, previousHash)
    ) {
      return this._recordSignatureError("Chunk chain hash mismatch");
    }

    if (!this.signerKey) {
      const signerKey = await importVerifyKey(this.signingAlgorithm, this.signerPublicKeyRaw);
      if (!isCurrent()) return { suppressed: true };
      this.signerKey = signerKey;
    }

    const signedPayload = buildSignedChunkPayload({
      room: this.room,
      streamId: this.signingStreamId,
      segmentId: this.signingSegmentId,
      sequence,
      timestampMs,
      chunkHash,
      previousHash
    });

    const verified = await verifyPayloadSignature(
      this.signingAlgorithm,
      this.signerKey,
      signature,
      signedPayload
    );
    if (!isCurrent()) return { suppressed: true };
    if (!verified) {
      return this._recordSignatureError("Chunk signature verification failed");
    }

    if (this.channel) {
      const channel = this.channel;
      const session = channel.session;
      if (!this._channelIsLive() || !session?.init || session.sid !== streamId
        || session.init.sg !== segmentId) return false;
      const init = session.init;
      const isInit = isLikelyInitSegment(payloadBytes);
      if (isInit) {
        if (!mediaStartupInitialization(payloadBytes) || sequence !== init.seq || timestampMs !== init.ts
          || channelBase64(actualChunkHash) !== init.h) return this._recordSignatureError("Channel init commitment mismatch");
      } else {
        const cp = session.cp;
        if (!cp || cp.sg !== segmentId || !Number.isSafeInteger(timestampMs)) return false;
        if (sequence === cp.seq && (timestampMs !== cp.ts || channelBase64(actualChunkHash) !== cp.h)) {
          return this._recordSignatureError("Channel checkpoint commitment mismatch");
        }
        if ((!channel.joined || sequenceGap) && timestampMs < cp.ts - channel.windowMs) {
          return this._recordSignatureError("Channel startup is behind its checkpoint");
        }
      }
    }

    if (sequenceGap && this.startupMediaInfo
      && mediaStartupRandomAccess(payloadBytes, this.startupMediaInfo) === true) {
      const skipped = sequence - this.expectedSequence;
      this.pendingAuthenticatedStartPosition = this.startupMediaInfo.format === "mp4" || (this.startupMediaInfo.format === "webm" && this.header?.webmTimestampMode === "sample-clock");
      this.stats.meshStartupHistoricalChunksSkipped = toSafeInteger(this.stats.meshStartupHistoricalChunksSkipped) + skipped;
      this.emitter.emit("mesh-startup-boundary", { sequence, historicalChunksSkipped: skipped });
      sequenceGap = false;
    }
    if (sequenceGap && this.channel && !this.channel.joined && this.startupMediaInfo) {
      // Joining skips history only at an authenticated fresh keyframe. Repairing
      // the init-to-live gap would replay expired history or repeatedly close a
      // healthy upstream before its next keyframe can arrive.
      return { suppressed: true };
    }
    if (sequenceGap) {
      return {
        signatureFrame,
        sequenceGap: true,
        sequence,
        expectedSequence: this.expectedSequence,
        segmentId,
        actualChunkHash
      };
    }
    if (!duplicateSequence) {
      this.expectedSequence = sequence + 1;
      this.lastAcceptedChunkHash = actualChunkHash;
      this.stats.signedChunksVerified += 1;
    }
    return {
      signatureFrame,
      duplicate: duplicateSequence,
      sequence,
      segmentId,
      actualChunkHash
    };
  }

  _initMediaSource() {
    if (this.playbackEnabled === false || !this.videoElement || this.mediaSource) {
      return;
    }
    if (this.playbackUnsupported) {
      return;
    }
    const mediaSourceApi = this._selectMediaSourceApi();
    if (!mediaSourceApi) {
      const error = new Error("No supported MediaSource API is available for this stream");
      this._recordUnsupportedPlayback("mediasource-unsupported", error);
      return;
    }

    if (this.playbackCacheRecoveryGeneration === this.playbackGeneration) {
      this.playbackCacheRecoveryGeneration += 1;
    }
    this.playbackGeneration += 1;
    const generation = this.playbackGeneration;
    this.lastPlaybackProgressAt = 0;
    this.lastPlaybackObservedCurrentTime = 0;
    this.lastPlaybackRefillResumeAt = 0;
    this.playbackStartupBuffering = this.sharedPlayback || this.playbackStartupBufferTargetMs > 0;
    const mediaSource = new mediaSourceApi.Ctor();
    this.mediaSource = mediaSource;
    this.mediaSourceType = mediaSourceApi.type;
    this.objectUrl = URL.createObjectURL(this.mediaSource);
    if (mediaSourceApi.type === "managed-media-source" && "disableRemotePlayback" in this.videoElement) {
      this.videoElement.disableRemotePlayback = true;
    }
    this.videoElement.src = this.objectUrl;
    this.videoElement.autoplay = !this.playbackUserPaused && !this.playbackStartupBuffering;
    this.videoElement.playsInline = true;

    mediaSource.addEventListener("sourceopen", () => {
      if (generation !== this.playbackGeneration || this.mediaSource !== mediaSource) {
        return;
      }
      try {
        const mimeType = this._selectSupportedMimeType(mediaSourceApi.Ctor);
        const sourceBuffer = mediaSource.addSourceBuffer(mimeType);
        this.sourceBuffer = sourceBuffer;
        this.mimeType = mimeType;
        sourceBuffer.mode = this.sharedPlayback || (this.signingEnabled && this.verifySignatures && this.header?.webmTimestampMode === "sample-clock" && /^video\/webm/i.test(mimeType)) ? "segments" : "sequence";
        this.firefoxWebM = isFirefox && !this.sharedPlayback && sourceBuffer.mode === "segments"
          ? { tracks: null, base: null } : null;
        sourceBuffer.addEventListener("updateend", () => {
          if (generation === this.playbackGeneration && this.sourceBuffer === sourceBuffer) {
            this._maybeReleasePlaybackStartupBuffer();
            this._recordPlaybackSyncDecision("sourcebuffer-updateend");
            this._recordPlaybackAppendHealth("sourcebuffer-updateend");
            this._appendNextChunk();
          }
        });
        sourceBuffer.addEventListener("error", () => {
          if (generation !== this.playbackGeneration || this.sourceBuffer !== sourceBuffer) {
            return;
          }
          this._recordRecoverablePlaybackError("sourcebuffer-error", new Error("SourceBuffer error"));
          this._recoverPlaybackPipeline("sourcebuffer-error");
        });

        this.emitter.emit("playback-ready", {
          mimeType
        });
        this._recordPlaybackSyncDecision("playback-ready");

        this._appendNextChunk();
      } catch (error) {
        this._recordUnsupportedPlayback("mediasource-sourceopen", error);
      }
    }, { once: true });
  }

  _recordUnsupportedPlayback(reason, error) {
    const reasonKey = String(reason || "mediasource-unsupported");
    if (this.playbackUnsupported && this.playbackUnsupportedReason === reasonKey) {
      return;
    }
    this.playbackUnsupported = true;
    this.playbackUnsupportedReason = reasonKey;
    recordSdkError(this, reasonKey, error);
    this.emitter.emit("error", error);
  }

  _selectMediaSourceApi() {
    const runtime = typeof globalThis === "object" ? globalThis : {};
    const candidates = [
      { type: "media-source", Ctor: typeof runtime.MediaSource === "function" ? runtime.MediaSource : null },
      { type: "managed-media-source", Ctor: typeof runtime.ManagedMediaSource === "function" ? runtime.ManagedMediaSource : null }
    ];
    for (const candidate of candidates) {
      if (!candidate.Ctor) {
        continue;
      }
      const mimeType = this._selectSupportedMimeType(candidate.Ctor);
      if (mimeType) {
        return candidate;
      }
    }
    return null;
  }

  _selectSupportedMimeType(mediaSourceApi = null) {
    const runtime = typeof globalThis === "object" ? globalThis : {};
    const api = mediaSourceApi || (typeof runtime.MediaSource === "function" ? runtime.MediaSource : null);
    if (!api || typeof api.isTypeSupported !== "function") {
      return "";
    }
    const unique = this._playbackMimeCandidates();
    for (let i = 0; i < unique.length; i++) {
      if (api.isTypeSupported(unique[i])) {
        return unique[i];
      }
    }

    return "";
  }

  _appendNextChunk() {
    if (!this.sourceBuffer || !this.mediaSource) {
      return;
    }
    if (this.sourceBuffer.updating || this.chunkQueue.length === 0) {
      return;
    }
    if (this._maybeTrimPlaybackHistory()) return;

    const nextChunk = this.chunkQueue.shift();
    if (!nextChunk) {
      return;
    }
    this.queuedBytes -= nextChunk.byteLength;

    try {
      if (this.pendingPlaybackTimestampOffset) {
        // Unknown-size WebM clusters leave the parser inside a media segment
        // even after updateend. Reset it before rebasing the new recorder.
        this.sourceBuffer.abort();
        const ranges = this.sourceBuffer.buffered;
        this.sourceBuffer.timestampOffset = Math.max(
          Number(this.videoElement?.currentTime) || 0,
          ranges.length ? ranges.end(ranges.length - 1) : 0
        );
        this.pendingPlaybackTimestampOffset = false;
      }
      this.sourceBuffer.appendBuffer(this.firefoxWebM ? firefoxWebMAppend(toUint8(nextChunk), this.firefoxWebM) : nextChunk);
      if (this.videoElement && !this.playbackUserPaused && this.videoElement.paused && !this.playbackStartupBuffering) {
        this.videoElement.play().catch(() => {
          // ignore autoplay block; user can click play
        });
      }
    } catch (error) {
      if (this._isSourceBufferDetachedError(error)) {
        this._recordRecoverablePlaybackError("appendbuffer-detached", error);
        this._recoverPlaybackPipeline("appendbuffer-detached");
        return;
      }
      if (this._isSourceBufferQuotaError(error)) {
        this.chunkQueue.unshift(nextChunk);
        this.queuedBytes += nextChunk.byteLength;
        this._recordRecoverablePlaybackError("appendbuffer-quota", error);
        if (!this._evictSourceBufferHistoryForQuota()) {
          this._recoverPlaybackPipeline("appendbuffer-quota");
        }
        return;
      }
      recordSdkError(this, "appendbuffer-fatal", error);
      this.emitter.emit("error", error);
    }
  }

  _isSourceBufferQuotaError(error) {
    const name = String((error && error.name) || "").toLowerCase();
    const message = String((error && error.message) || error || "").toLowerCase();
    return name === "quotaexceedederror"
      || message.includes("quotaexceedederror")
      || message.includes("sourcebuffer is full");
  }

  _maybeTrimPlaybackHistory() {
    const sourceBuffer = this.sourceBuffer;
    const video = this.videoElement;
    if (!(this.playbackHistoryRetentionMs > 0) || this.playbackBufferProfileName !== "reliable-live"
      || this.sharedPlayback || this.playbackUserPaused || this.playbackStartupBuffering || this.recoveringPlayback
      || !video || video.paused || video.seeking || !Number.isFinite(video.currentTime)
      || !sourceBuffer || sourceBuffer.updating || typeof sourceBuffer.remove !== "function") return false;
    const ranges = snapshotTimeRanges(sourceBuffer.buffered);
    if (!ranges.length) return false;
    const retainMs = Math.max(PLAYBACK_QUOTA_MIN_RETAIN_BEHIND_MS,
      this.playbackHistoryRetentionMs, toSafeInteger(this.playbackSyncController.getState().maxDelayMs));
    const start = ranges[0].start;
    const end = Math.min(video.currentTime - retainMs / 1000, ranges.at(-1).end);
    // Batch removal in ten-second steps and preserve current/future media.
    // updateend resumes the untouched append queue after removal completes.
    if (!Number.isFinite(end) || end - start < 10) return false;
    try { sourceBuffer.remove(start, end); }
    catch {
      this.stats.playbackHistoryPruneFailures = toSafeInteger(this.stats.playbackHistoryPruneFailures) + 1;
      return false;
    }
    this.stats.playbackHistoryPrunes = toSafeInteger(this.stats.playbackHistoryPrunes) + 1;
    this.stats.playbackHistorySecondsRemoved = (this.stats.playbackHistorySecondsRemoved || 0) + end - start;
    return true;
  }

  _evictSourceBufferHistoryForQuota() {
    const sourceBuffer = this.sourceBuffer;
    const currentTime = Number(this.videoElement && this.videoElement.currentTime);
    if (
      !sourceBuffer
      || sourceBuffer.updating
      || typeof sourceBuffer.remove !== "function"
      || !Number.isFinite(currentTime)
    ) {
      return false;
    }
    const bufferedRanges = snapshotTimeRanges(sourceBuffer.buffered);
    if (bufferedRanges.length === 0) {
      return false;
    }
    const controllerState = this.playbackSyncController.getState();
    const retainBehindMs = Math.max(
      PLAYBACK_QUOTA_MIN_RETAIN_BEHIND_MS,
      Math.min(
        PLAYBACK_QUOTA_MAX_RETAIN_BEHIND_MS,
        toSafeInteger(controllerState.maxDelayMs)
      )
    );
    const removeStart = bufferedRanges[0].start;
    const removeEnd = Math.min(
      currentTime - (retainBehindMs / 1000),
      bufferedRanges[bufferedRanges.length - 1].end
    );
    if (
      !Number.isFinite(removeStart)
      || !Number.isFinite(removeEnd)
      || (removeEnd - removeStart) * 1000 < PLAYBACK_QUOTA_MIN_EVICTION_MS
    ) {
      return false;
    }
    const playbackBeforeEviction = this._playbackStatsSnapshot();
    try {
      sourceBuffer.remove(removeStart, removeEnd);
    } catch {
      return false;
    }
    const reasonKey = "appendbuffer-quota";
    this.stats.playbackRecoveries += 1;
    this.stats.playbackRecoveryReasons[reasonKey] =
      toSafeInteger(this.stats.playbackRecoveryReasons[reasonKey]) + 1;
    this._recordPlaybackDiagnosticEvent("recovery", reasonKey, {
      action: "evict-buffer-history",
      playback: playbackBeforeEviction
    });
    return true;
  }

  _maybeJumpPlaybackStartGap(playback) {
    if (this.playbackUserPaused) return false;
    if (
      !this.videoElement
      || !isIsoBmffMimeType(this.mimeType)
      || !playback
      || !Array.isArray(playback.bufferedRanges)
      || playback.bufferedRanges.length < 2
      || playback.videoReadyState >= 2
    ) {
      return false;
    }
    const currentTime = Number(playback.currentTime);
    if (
      !Number.isFinite(currentTime)
      || currentTime < -0.001
      || currentTime * 1000 > PLAYBACK_START_GAP_JUMP_START_MAX_MS
      || this.lastPlaybackStartGapJumpGeneration === this.playbackGeneration
    ) {
      return false;
    }

    let currentRangeEnd = currentTime;
    let bufferedAheadMs = 0;
    let nextUsableRange = null;
    for (const range of playback.bufferedRanges) {
      if (!range) {
        continue;
      }
      const start = Number(range.start);
      const end = Number(range.end);
      if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
        continue;
      }
      if (currentTime >= start - 0.001 && currentTime <= end + 0.001) {
        currentRangeEnd = end;
        bufferedAheadMs = Math.max(0, end - currentTime) * 1000;
        continue;
      }
      if (end <= currentTime + 0.001) {
        continue;
      }
      if ((end - start) * 1000 >= PLAYBACK_START_GAP_JUMP_MIN_NEXT_BUFFER_MS) {
        nextUsableRange = { start, end };
        break;
      }
    }

    if (!nextUsableRange) {
      return false;
    }

    const gapMs = Math.max(0, nextUsableRange.start - currentRangeEnd) * 1000;
    if (
      bufferedAheadMs >= PLAYBACK_DECODE_STALL_MIN_BUFFERED_MS
      || gapMs <= 0
      || gapMs > PLAYBACK_START_GAP_JUMP_MAX_MS
    ) {
      return false;
    }

    const targetTime = nextUsableRange.start + (PLAYBACK_START_GAP_JUMP_TARGET_OFFSET_MS / 1000);
    try {
      this.videoElement.currentTime = Math.min(targetTime, nextUsableRange.end);
      if (
        !this.playbackStartupBuffering
        && this.videoElement.paused
        && typeof this.videoElement.play === "function"
      ) {
        this.videoElement.play().catch(() => {
          // Autoplay may still be blocked by browser policy.
        });
      }
    } catch {
      return false;
    }

    this.lastPlaybackStartGapJumpAt = Date.now();
    this.lastPlaybackStartGapJumpGeneration = this.playbackGeneration;
    const reasonKey = "startup-buffer-gap-jump";
    this.stats.playbackRecoveries += 1;
    this.stats.playbackRecoveryReasons[reasonKey] =
      toSafeInteger(this.stats.playbackRecoveryReasons[reasonKey]) + 1;
    this._recordPlaybackDiagnosticEvent("recovery", reasonKey, {
      action: "seek",
      playback
    });
    return true;
  }

  _maybeSetAuthenticatedStartPosition(playback) {
    if (!this.pendingAuthenticatedStartPosition || !this.videoElement || !playback) return false;
    // This is the first position in an authenticated late-start stream, not a
    // recovery seek. Never reposition a viewer that has already progressed.
    if (Number(playback.currentTime) > 0.001) {
      this.pendingAuthenticatedStartPosition = false;
      return false;
    }
    // A recorder can begin with a short fragment followed by a capture gap.
    // Timestamped WebM must start in a range that can satisfy its startup buffer.
    const timestampedWebM = this.signingEnabled && this.verifySignatures
      && this.header?.webmTimestampMode === "sample-clock";
    const minimumRange = timestampedWebM && this.playbackStartupBuffering
      ? Math.max(0.25, this.playbackStartupBufferTargetMs / 1000 + 0.005) : 0.25;
    const range = timestampedWebM
      ? playback.bufferedRanges?.find(r => r.end - r.start >= minimumRange)
      : playback.bufferedRanges?.[0];
    if (!range || !Number.isFinite(range.start) || !Number.isFinite(range.end)
      || range.start < 0 || range.end - range.start < 0.25) return false;
    if (range.start === 0) {
      // ManagedMediaSource can change its initial buffered range while the
      // decoder is still starting. Wait for actual playback progress before
      // closing this window. Even a sub-millisecond positive gap needs a seek.
      return false;
    }
    try {
      this.videoElement.currentTime = Math.min(range.start + 0.005, range.end);
    } catch { return false; }
    this.pendingAuthenticatedStartPosition = false;
    this.stats.playbackAuthenticatedStartPositionSets += 1;
    this.emitter.emit("playback-start-position", { currentTime: this.videoElement.currentTime,
      reason: "authenticated-media-start" });
    return true;
  }

  _recordPlaybackAppendHealth(reason = "sourcebuffer-updateend") {
    if (this.sharedPlayback) return this._tickSharedPlayback();
    if (!this.mediaSource || !this.sourceBuffer || this.waitingForInitSegment) {
      return null;
    }
    const now = Date.now();
    const playback = this._playbackStatsSnapshot();
    this._schedulePlaybackHealthCheck();
    if (this._maybeSetAuthenticatedStartPosition(playback)) {
      this._maybeReleasePlaybackStartupBuffer();
      return null;
    }
    if (this._maybeResumePlaybackAfterRecovery(playback, now)) {
      return this.stats.playbackLastRecoveryResume;
    }
    if (this._maybeJumpPlaybackStartGap(playback)) {
      return this.stats.playbackLastRecovery;
    }
    if (this._maybeResumeLivePlaybackAfterRefill(playback, now)) {
      return this.stats.playbackLastRefillResume;
    }
    if (this._maybeRecoverLivePlaybackStall(playback, now)) {
      return this.stats.playbackLastRecovery;
    }
    const hasUsableBuffer = Number.isFinite(Number(playback.bufferedAheadMs))
      && Number(playback.bufferedAheadMs) >= PLAYBACK_DECODE_STALL_MIN_BUFFERED_MS;
    // Authenticated WebM can decode ahead of its initial position while the
    // startup cushion fills. That future range is already decoder progress.
    const hasAuthenticatedStartupBuffer = this.pendingAuthenticatedStartPosition
      && this.playbackStartupBuffering && this.signingEnabled && this.verifySignatures
      && this.header?.webmTimestampMode === "sample-clock"
      && playback.bufferedRanges?.some(range => Number.isFinite(range.start)
        && Number.isFinite(range.end) && range.start >= 0
        && (range.end - range.start) * 1000 >= PLAYBACK_DECODE_STALL_MIN_BUFFERED_MS);
    const hasPlaybackProgress = playback.videoReadyState >= 2
      || (Number.isFinite(Number(playback.currentTime)) && Number(playback.currentTime) > 0)
      || hasUsableBuffer || hasAuthenticatedStartupBuffer;
    if (hasPlaybackProgress) {
      return null;
    }
    if (
      playback.sourceBufferUpdating
      || playback.queueLength > 0
      || playback.queuedBytes > 0
      || this.stats.chunksReceived < PLAYBACK_DECODE_STALL_MIN_CHUNKS
      || !this.lastChunkAt
      || !this.firstPlaybackChunkAt
      || now - this.firstPlaybackChunkAt < PLAYBACK_DECODE_STALL_MIN_AGE_MS
    ) {
      return null;
    }
    if (
      this.lastPlaybackDecodeStallGeneration === this.playbackGeneration
      && this.lastPlaybackDecodeStallAt
      && now - this.lastPlaybackDecodeStallAt < PLAYBACK_DECODE_STALL_THROTTLE_MS
    ) {
      return null;
    }
    this.lastPlaybackDecodeStallAt = now;
    this.lastPlaybackDecodeStallGeneration = this.playbackGeneration;
    const message = "SourceBuffer accepted media chunks but playback did not create a usable buffered range";
    this._recordRecoverablePlaybackError("sourcebuffer-decode-stall", new Error(message));
    return this.stats.playbackLastRecoverableError;
  }

  _maybeReleasePlaybackStartupBuffer() {
    if (this.sharedPlayback) return this._tickSharedPlayback();
    if (
      !this.playbackStartupBuffering
      || this.playbackRecoveryResumePending
      || !this.videoElement
    ) {
      return false;
    }
    const playback = this._playbackStatsSnapshot();
    const bufferedAheadMs = Number(playback.bufferedAheadMs);
    if (
      !Number.isFinite(bufferedAheadMs)
      || bufferedAheadMs < this.playbackStartupBufferTargetMs
    ) {
      return false;
    }
    this.playbackStartupBuffering = false;
    this.videoElement.autoplay = !this.playbackUserPaused;
    if (!this.playbackUserPaused && this.videoElement.paused && typeof this.videoElement.play === "function") {
      this.videoElement.play().catch(() => {
        // Autoplay may still be blocked by browser policy.
      });
    }
    this.stats.playbackStartupBufferReleases += 1;
    this.emitter.emit("playback-buffer-ready", {
      bufferedAheadMs,
      targetMs: this.playbackStartupBufferTargetMs
    });
    return true;
  }

  _maybeResumePlaybackAfterRecovery(playback, now = Date.now()) {
    if (this.playbackUserPaused) return false;
    const pending = this.playbackRecoveryResumePending;
    if (
      !pending
      || !playback
      || !this.videoElement
      || !this.firstPlaybackChunkAt
      || now - this.firstPlaybackChunkAt < PLAYBACK_RECOVERY_RESUME_WAIT_MS
      || playback.sourceBufferUpdating
      || playback.queueLength > 0
      || playback.queuedBytes > 0
      || !Array.isArray(playback.bufferedRanges)
      || playback.bufferedRanges.length === 0
    ) {
      return false;
    }
    const range = playback.bufferedRanges[playback.bufferedRanges.length - 1];
    const rangeStart = Number(range && range.start);
    const rangeEnd = Number(range && range.end);
    const currentTime = Number(playback.currentTime);
    if (
      !Number.isFinite(rangeStart)
      || !Number.isFinite(rangeEnd)
      || rangeEnd <= rangeStart
      || !Number.isFinite(currentTime)
    ) {
      return false;
    }
    const controllerState = this.playbackSyncController.getState();
    const targetDelayMs = Math.min(
      PLAYBACK_RECOVERY_RESUME_MAX_DELAY_MS,
      Math.max(
        PLAYBACK_RECOVERY_RESUME_MIN_BUFFER_MS,
        toSafeInteger(controllerState.effectiveTargetDelayMs || controllerState.targetDelayMs)
      )
    );
    if ((rangeEnd - rangeStart) * 1000 < targetDelayMs + PLAYBACK_RECOVERY_RESUME_MARGIN_MS) {
      return false;
    }
    const targetTime = Math.max(rangeStart, rangeEnd - (targetDelayMs / 1000));
    if (targetTime <= currentTime + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS) {
      this.playbackRecoveryResumePending = null;
      return false;
    }
    try {
      this.videoElement.currentTime = targetTime;
      this.playbackStartupBuffering = false;
      this.videoElement.autoplay = !this.playbackUserPaused;
      if (!this.playbackUserPaused && this.videoElement.paused && typeof this.videoElement.play === "function") {
        this.videoElement.play().catch(() => {
          // Autoplay may still be blocked by browser policy.
        });
      }
    } catch {
      return false;
    }
    this.playbackRecoveryResumePending = null;
    const event = {
      at: now,
      reason: pending.reason,
      fromCurrentTime: currentTime,
      toCurrentTime: targetTime,
      bufferedRangeStart: rangeStart,
      bufferedRangeEnd: rangeEnd,
      targetDelayMs
    };
    this.stats.playbackRecoveryResumeSeeks += 1;
    this.stats.playbackLastRecoveryResume = event;
    this._recordPlaybackDiagnosticEvent("recovery-resume", pending.reason, {
      action: "seek-live-edge",
      playback
    });
    this.emitter.emit("playback-recovery-resumed", event);
    this.lastPlaybackObservedCurrentTime = targetTime;
    this.lastPlaybackProgressAt = now;
    return true;
  }

  _maybeResumeLivePlaybackAfterRefill(playback, now = Date.now()) {
    if (!playback || !this.videoElement) {
      return false;
    }
    const currentTime = Number(playback.currentTime);
    const bufferedAheadMs = Number(playback.bufferedAheadMs);
    const captureGapSeekAllowed = this.playbackSyncMode === "apply" && this.playbackSyncAllowSeek
      && !this.playbackUserPaused && !this.sharedPlayback
      && this.signingEnabled && this.verifySignatures
      && this.header?.webmTimestampMode === "sample-clock"
      && this.sourceBuffer?.mode === "segments";
    // Chromium can advance its clock into the next range while holding the
    // last picture before a capture gap. Cross only an actual small gap, with
    // explicit seek permission, before clock-only stall detection misses it.
    const captureGapRange = captureGapSeekAllowed && /^video\/webm/i.test(this.mimeType) && !this.playbackStartupBuffering
      && !this.videoElement.seeking && Array.isArray(playback.bufferedRanges)
      ? playback.bufferedRanges.find((range, index, ranges) => {
        if (!index) return false;
        const previousEnd = Number(ranges[index - 1].end);
        const start = Number(range.start), end = Number(range.end);
        const gapMs = (start - previousEnd) * 1000;
        return Number.isFinite(previousEnd) && Number.isFinite(start) && Number.isFinite(end)
          && gapMs > 0 && gapMs <= PLAYBACK_REFILL_RESUME_MAX_GAP_MS
          && currentTime >= previousEnd - PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS
          && currentTime < start
          && (start + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS - currentTime) * 1000 <= this.playbackSyncMaxSeekMs
          && (end - start) * 1000 >= PLAYBACK_REFILL_RESUME_MIN_BUFFER_MS;
      }) : null;
    if (
      !Number.isFinite(currentTime)
      || currentTime <= 0
      || (playback.videoReadyState > 2 && !captureGapRange)
      || playback.paused
      || playback.ended
      || playback.sourceBufferUpdating
      || playback.queueLength > 0
      || playback.queuedBytes > 0
      || !this.lastPlaybackProgressAt
      || (now - this.lastPlaybackProgressAt < PLAYBACK_REFILL_RESUME_MIN_STALL_MS && !captureGapRange)
      || !this.lastChunkAt
      || now - this.lastChunkAt > PLAYBACK_LIVE_STALL_MAX_CHUNK_AGE_MS
      || !Array.isArray(playback.bufferedRanges)
    ) {
      return false;
    }
    let selectedRange = captureGapRange || playback.bufferedRanges.find((range) => (
      Number(range && range.start) <= currentTime + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS
      && Number(range && range.end) >= currentTime + (
        PLAYBACK_REFILL_RESUME_MIN_BUFFER_MS / 1000
      )
    ));
    // Chromium can stop before the reported end of a short buffered range.
    // After a sustained stall, a real later range may be usable even though
    // the old range still claims a small amount of media ahead of the playhead.
    const stalledBufferedTail = selectedRange && captureGapSeekAllowed
      && now - this.lastPlaybackProgressAt >= PLAYBACK_REFILL_STALLED_RANGE_MIN_MS
      && (Number(selectedRange.end) - currentTime) * 1000 <= PLAYBACK_REFILL_RESUME_MAX_GAP_MS;
    let gapJumpMs = captureGapRange ? Math.max(0, Math.round((Number(captureGapRange.start) - currentTime) * 1000)) : 0;
    if (!selectedRange || stalledBufferedTail) {
      // Honor the explicitly enabled seek budget for authenticated timestamped
      // WebM, without resetting the decoder or seeking in continuous media.
      const maxGapMs = captureGapSeekAllowed
        ? Math.max(PLAYBACK_REFILL_RESUME_MAX_GAP_MS,
          this.playbackSyncMaxSeekMs - PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS * 1000)
        : PLAYBACK_REFILL_RESUME_MAX_GAP_MS;
      const nextRange = playback.bufferedRanges.find((range) => {
        const rangeStart = Number(range && range.start);
        const rangeEnd = Number(range && range.end);
        const gapMs = (rangeStart - currentTime) * 1000;
        return Number.isFinite(rangeStart)
          && Number.isFinite(rangeEnd)
          && gapMs > 0
          && gapMs <= maxGapMs
          && (!stalledBufferedTail || (rangeStart > Number(selectedRange.end)
            && gapMs + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS * 1000 <= this.playbackSyncMaxSeekMs))
          && (rangeEnd - rangeStart) * 1000 >= PLAYBACK_REFILL_RESUME_MIN_BUFFER_MS;
      });
      if (nextRange) {
        selectedRange = nextRange;
        gapJumpMs = Math.max(0, Math.round(
          (Number(selectedRange.start) - currentTime) * 1000
        ));
      }
    }
    // Corrected, timestamped WebM resumes when more media arrives. Repeated
    // tiny seeks inside its continuous range restart the audio renderer while
    // it is refilling. Keep bounded jumps across actual gaps available.
    if (gapJumpMs === 0 && this.signingEnabled && this.verifySignatures
      && this.header?.webmTimestampMode === "sample-clock"
      && this.sourceBuffer?.mode === "segments" && !this.sharedPlayback) return false;
    const rangeStart = Number(selectedRange && selectedRange.start);
    const rangeEnd = Number(selectedRange && selectedRange.end);
    const availableBufferMs = gapJumpMs > 0
      ? Math.max(0, (rangeEnd - rangeStart) * 1000)
      : bufferedAheadMs;
    if (
      !Number.isFinite(rangeStart)
      || !Number.isFinite(rangeEnd)
      || !Number.isFinite(availableBufferMs)
      || availableBufferMs < PLAYBACK_REFILL_RESUME_MIN_BUFFER_MS
    ) {
      return false;
    }
    const targetTime = Math.min(
      gapJumpMs > 0
        ? rangeStart + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS
        : currentTime + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS,
      rangeEnd - 0.01
    );
    if (targetTime <= currentTime) {
      return false;
    }
    try {
      this.videoElement.currentTime = targetTime;
      if (typeof this.videoElement.play === "function") {
        const playResult = this.videoElement.play();
        if (playResult && typeof playResult.catch === "function") {
          playResult.catch(() => {
            // Autoplay may still be blocked by browser policy.
          });
        }
      }
    } catch {
      return false;
    }
    const event = {
      at: now,
      fromCurrentTime: currentTime,
      toCurrentTime: targetTime,
      bufferedAheadMs: availableBufferMs,
      gapJumpMs
    };
    this.lastPlaybackRefillResumeAt = now;
    this.lastPlaybackObservedCurrentTime = targetTime;
    this.lastPlaybackProgressAt = now;
    this.stats.playbackRefillResumes += 1;
    if (gapJumpMs > 0) {
      this.stats.playbackRefillGapJumps += 1;
    }
    this.stats.playbackLastRefillResume = event;
    if (gapJumpMs > 0 && captureGapSeekAllowed && /^video\/webm/i.test(this.mimeType)) {
      this._alignPlaybackGapFrame(event);
    }
    this.emitter.emit("playback-refill-resumed", event);
    return true;
  }

  _alignPlaybackGapFrame(event) {
    this._clearPlaybackGapFrame();
    const video = this.videoElement;
    if (typeof video?.requestVideoFrameCallback !== "function") return;
    const generation = this.playbackGeneration, sourceBuffer = this.sourceBuffer;
    let callbackId = null;
    const cancel = () => {
      if (this.playbackGapFrameCancel === cancel) this.playbackGapFrameCancel = null;
      if (callbackId !== null && typeof video.cancelVideoFrameCallback === "function") {
        try { video.cancelVideoFrameCallback(callbackId); } catch { /* Already detached. */ }
      }
      callbackId = null;
    };
    this.playbackGapFrameCancel = cancel;
    const frame = (_now, metadata) => {
      if (this.playbackGapFrameCancel !== cancel) return;
      callbackId = null;
      const currentTime = Number(video.currentTime), frameTime = Number(metadata?.mediaTime);
      if (this.userClosed || this.waitingForInitSegment || this.videoElement !== video
        || this.playbackGeneration !== generation || this.sourceBuffer !== sourceBuffer
        || this.stats.playbackLastRefillResume !== event || Date.now() - event.at > 2000
        || video.paused || video.ended || this.playbackUserPaused || this.sharedPlayback
        || this.playbackSyncMode !== "apply" || !this.playbackSyncAllowSeek
        || !this.signingEnabled || !this.verifySignatures
        || this.header?.webmTimestampMode !== "sample-clock" || sourceBuffer?.mode !== "segments"
        || !/^video\/webm/i.test(this.mimeType) || !Number.isFinite(currentTime) || !Number.isFinite(frameTime)
        || Math.abs(currentTime - event.toCurrentTime) > 2 * PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS) {
        cancel(); return;
      }
      // A callback already queued for the picture before the seek can arrive first.
      if (frameTime < event.toCurrentTime) {
        try { callbackId = video.requestVideoFrameCallback(frame); } catch { cancel(); }
        return;
      }
      cancel();
      if ((frameTime - currentTime) * 1000 < PLAYBACK_REFILL_RESUME_MIN_BUFFER_MS
        || (frameTime - event.fromCurrentTime) * 1000 > this.playbackSyncMaxSeekMs) return;
      let buffered = false;
      for (let i = 0; i < video.buffered.length; i++) {
        if (video.buffered.start(i) <= event.toCurrentTime && video.buffered.end(i) > frameTime) buffered = true;
      }
      if (!buffered) return;
      // MSE can report the next range from its audio timestamp but only decode a
      // later video keyframe. Align once to that presented frame, within the total
      // authorized gap seek, instead of holding it while the audio clock catches up.
      try { video.currentTime = frameTime; } catch { return; }
      this.lastPlaybackObservedCurrentTime = frameTime;
      this.lastPlaybackProgressAt = Date.now();
      this.stats.playbackRefillFrameAlignments += 1;
      event.decodedFrameTime = frameTime;
      this.emitter.emit("playback-refill-frame-aligned", {
        at: this.lastPlaybackProgressAt, fromCurrentTime: currentTime, toCurrentTime: frameTime,
        gapFromCurrentTime: event.fromCurrentTime
      });
    };
    try { callbackId = video.requestVideoFrameCallback(frame); } catch { cancel(); }
  }

  _clearPlaybackGapFrame() {
    if (this.playbackGapFrameCancel) this.playbackGapFrameCancel();
  }

  _clearPlaybackHealthCheck() {
    this._clearPlaybackGapFrame();
    if (!this.playbackHealthTimer) {
      return false;
    }
    clearTimeout(this.playbackHealthTimer);
    this.playbackHealthTimer = null;
    return true;
  }

  _schedulePlaybackHealthCheck() {
    if (
      this.playbackHealthTimer
      || this.userClosed
      || !this.ws
      || this.ws.readyState !== WebSocket.OPEN
      || !this.videoElement
      || !this.mediaSource
      || this.waitingForInitSegment
    ) {
      return false;
    }
    this.playbackHealthTimer = setTimeout(() => {
      this.playbackHealthTimer = null;
      this._runPlaybackHealthCheck();
      this._schedulePlaybackHealthCheck();
    }, PLAYBACK_HEALTH_CHECK_INTERVAL_MS);
    return true;
  }

  _runPlaybackHealthCheck(now = Date.now()) {
    if (
      this.userClosed
      || !this.videoElement
      || !this.mediaSource
      || this.waitingForInitSegment
    ) {
      return false;
    }
    this.stats.playbackHealthChecks += 1;
    const playback = this._playbackStatsSnapshot();
    if (this._maybeResumeLivePlaybackAfterRefill(playback, now)) {
      this.stats.playbackHealthCheckResumes += 1;
      return true;
    }
    return this._maybeRecoverLivePlaybackStall(playback, now);
  }

  _maybeRecoverLivePlaybackStall(playback, now = Date.now()) {
    if (!playback || !this.videoElement) {
      return false;
    }
    const currentTime = Number(playback.currentTime);
    if (!Number.isFinite(currentTime)) {
      return false;
    }
    if (
      currentTime + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS
        < this.lastPlaybackObservedCurrentTime
    ) {
      // An intentional seek or a fresh timeline invalidates the old baseline.
      this.lastPlaybackObservedCurrentTime = currentTime;
      this.lastPlaybackProgressAt = now;
      return false;
    }
    if (
      !this.lastPlaybackProgressAt
      || currentTime >= (
        this.lastPlaybackObservedCurrentTime
        + PLAYBACK_LIVE_PROGRESS_EPSILON_SECONDS
      )
    ) {
      this.lastPlaybackObservedCurrentTime = currentTime;
      this.lastPlaybackProgressAt = now;
      return false;
    }
    if (
      currentTime <= 0
      || playback.paused
      || playback.ended
      || playback.sourceBufferUpdating
      || playback.queueLength > 0
      || playback.queuedBytes > 0
      || !Number.isFinite(Number(playback.bufferedAheadMs))
      || Number(playback.bufferedAheadMs) >= PLAYBACK_DECODE_STALL_MIN_BUFFERED_MS
      || now - this.lastPlaybackProgressAt < PLAYBACK_LIVE_STALL_MIN_MS
      || !this.lastChunkAt
      || now - this.lastChunkAt > PLAYBACK_LIVE_STALL_MAX_CHUNK_AGE_MS
    ) {
      return false;
    }
    const reasonKey = "sourcebuffer-live-stall";
    const message = "Live chunks are arriving but playback and its near-empty buffer stopped advancing";
    this._recordRecoverablePlaybackError(reasonKey, new Error(message));
    this._recoverPlaybackPipeline(reasonKey);
    return true;
  }

  _isSourceBufferDetachedError(error) {
    const name = String((error && error.name) || "").toLowerCase();
    if (name === "invalidstateerror") {
      return !(this.videoElement && this.videoElement.error);
    }
    const message = String((error && error.message) || error || "").toLowerCase();
    if (!message || !message.includes("sourcebuffer")) {
      return false;
    }
    return message.includes("removed")
      || message.includes("detached")
      || message.includes("invalidstateerror")
      || message.includes("htmlmediaelement.error")
      || message.includes("mediaelement.error");
  }

  _recordRecoverablePlaybackError(reason, error = null) {
    const message = String((error && error.message) || error || reason || "playback recovery");
    const reasonKey = String(reason || "playback-recovery");
    this.stats.playbackRecoverableErrors += 1;
    this.stats.playbackRecoverableErrorReasons[reasonKey] =
      toSafeInteger(this.stats.playbackRecoverableErrorReasons[reasonKey]) + 1;
    this._recordPlaybackDiagnosticEvent("recoverable-error", reasonKey, {
      message
    });
    this.emitter.emit("playback-error", {
      reason: reasonKey,
      message
    });
  }

  _recoverPlaybackPipeline(reason) {
    const now = Date.now();
    if (this.recoveringPlayback) {
      return;
    }
    if (this.lastRecoveryAt && now - this.lastRecoveryAt < 500) {
      return;
    }
    this.recoveringPlayback = true;
    this.lastRecoveryAt = now;
    this.stats.playbackRecoveries += 1;
    const reasonKey = String(reason || "playback-recovery");
    this.stats.playbackRecoveryReasons[reasonKey] =
      toSafeInteger(this.stats.playbackRecoveryReasons[reasonKey]) + 1;
    const playbackBeforeRecovery = this._playbackStatsSnapshot();
    const previousCurrentTime = Number(playbackBeforeRecovery.currentTime);
    this.playbackRecoveryResumePending = Number.isFinite(previousCurrentTime)
      && previousCurrentTime > 0
      ? {
          reason: reasonKey,
          requestedAt: now,
          previousCurrentTime
        }
      : null;
    // A rebuilt pipeline gets a fresh startup-health grace. Reusing the old
    // first-chunk timestamp reports a false decode stall on the first replayed
    // media append before the new buffer has had time to become usable.
    this.firstPlaybackChunkAt = 0;
    this.lastPlaybackDecodeStallAt = 0;
    this.lastPlaybackDecodeStallGeneration = 0;

    const cachedStartup = this._cachedStartupPayloadsForPlayback();
    this._teardownMediaSource({ preserveSignedIngress: Boolean(cachedStartup) });
    this.emitter.emit("playback-recovering", {
      reason: reasonKey
    });

    if (cachedStartup) {
      // These bytes were already admitted and forwarded. Replay only the
      // decoder queue; reception, repair and downstream sequence stay intact.
      this.chunkQueue = cachedStartup;
      this.queuedBytes = cachedStartup.reduce((sum, chunk) => sum + chunk.byteLength, 0);
      this.playbackRecoveryAwaitingStartup = false;
      this._recordPlaybackDiagnosticEvent("recovery", reasonKey, {
        action: "cached-startup",
        startupReplayRequested: false,
        cachedInitChunks: cachedStartup.length,
        cachedInitBytes: this.queuedBytes,
        playback: playbackBeforeRecovery
      });
      this._initMediaSource();
      this.recoveringPlayback = false;
      return;
    }

    // Peer-delivered live chunks may be too far ahead of the cached init after a
    // SourceBuffer reset. Prefer a coherent startup replay from the active peer.
    const startupReplayRequested = this._requestMeshStartupReplay(reasonKey);
    if (startupReplayRequested) {
      this.playbackRecoveryAwaitingStartup = true;
      this._cancelMeshLiveAssist("playback-recovery");
      this._clearMeshRepairRequests();
      this.meshRepairPendingChunks.clear();
      this.meshRepairPendingBytes = 0;
      this.pendingSignatureQueues.clear();
      this.pendingSignatureCount = 0;
      this.chunkQueue = [];
      this.queuedBytes = 0;
      this.waitingForInitSegment = true;
      this.pendingInitSourceKey = "";
      this.duplicateStartupReplaySourceKeys.clear();
      this._recordPlaybackDiagnosticEvent("recovery", reasonKey, {
        action: "startup-replay",
        startupReplayRequested: true,
        playback: playbackBeforeRecovery
      });
      this.recoveringPlayback = false;
      return;
    }

    // Fall back to local cached init when no peer replay can be requested.
    const cachedInitChunks = this._cachedInitPayloadsForPlayback();
    const cachedInitBytes = cachedInitChunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
    this.chunkQueue = cachedInitChunks;
    this.queuedBytes = cachedInitBytes;
    this.waitingForInitSegment = cachedInitChunks.length === 0;
    if (cachedInitChunks.length > 0) {
      this.pendingInitSourceKey = "";
    }
    this._recordPlaybackDiagnosticEvent("recovery", reasonKey, {
      action: cachedInitChunks.length > 0 ? "cached-init" : "wait-for-init",
      startupReplayRequested: false,
      cachedInitChunks: cachedInitChunks.length,
      cachedInitBytes,
      playback: playbackBeforeRecovery
    });

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this._initMediaSource();
    }

    this.recoveringPlayback = false;
  }

  _cachedInitPayloadsForPlayback() {
    const chunks = [];
    for (const frame of this.lastInitFrames) {
      const bytes = frame instanceof Uint8Array ? frame : new Uint8Array(frame || 0);
      if (bytes.byteLength < 2 || bytes[0] !== FRAME_CHUNK) {
        continue;
      }
      const payload = bytes.slice(1);
      chunks.push(payload.buffer.slice(payload.byteOffset, payload.byteOffset + payload.byteLength));
    }
    return chunks;
  }

  _cachedStartupPayloadsForPlayback() {
    if (!this.playbackRecoveryFromCache || !this.playbackEnabled
      || !this.meshEnabled || !this.meshForwardingEnabled
      || !this.signingEnabled || !this.verifySignatures
      || this.waitingForInitSegment || this.expectedSequence === null
      || !["webm", "mp4"].includes(this.meshStartupMediaInfo?.format)
      || this.meshStartupReplayNeedsBoundary) return null;
    const selection = selectMeshStartupReplayFramesForBudget(
      this, {}, meshStartupReplayFramesForSend(this), this.maxQueueBytes
    );
    const chunks = [];
    let signature = null;
    let lastSequence = null;
    let lastHash = "";
    for (const frame of selection.frames) {
      if (frame[0] === FRAME_HEADER) continue;
      if (frame[0] === FRAME_CHUNK_SIGNATURE) {
        if (signature) return null;
        signature = parseSignatureFrame(frame);
        if (!signature || signature.sid !== this.signingStreamId
          || signature.sg !== this.signingSegmentId) return null;
        continue;
      }
      if (frame[0] !== FRAME_CHUNK || !signature) return null;
      const payload = frame.subarray(1);
      if (chunks.length === 0) {
        if (!mediaStartupInitialization(payload)) return null;
      } else if (chunks.length === 1) {
        if (mediaStartupRandomAccess(payload, this.meshStartupMediaInfo) !== true) {
          // Already verified cached media may precede the first independently
          // decodable fragment. Keep initialization and use a contiguous suffix.
          signature = null;
          continue;
        }
      } else if (signature.seq !== lastSequence + 1) return null;
      lastSequence = signature.seq;
      lastHash = signature.ch;
      chunks.push(payload.slice().buffer);
      signature = null;
    }
    if (signature || chunks.length < 2 || lastSequence !== this.expectedSequence - 1
      || !this.lastAcceptedChunkHash || lastHash !== toBase64(this.lastAcceptedChunkHash)) return null;
    return chunks;
  }

  _isPlaybackVerificationCurrent(playbackGeneration, segmentGeneration) {
    return segmentGeneration === this.segmentGeneration && (
      playbackGeneration === this.playbackGeneration
      || (this.playbackCacheRecoveryGeneration === this.playbackGeneration
        && Number.isInteger(this.playbackCacheRecoveryFirstGeneration)
        && playbackGeneration >= this.playbackCacheRecoveryFirstGeneration
        && playbackGeneration < this.playbackGeneration)
    );
  }

  _requestMeshStartupReplay(reason, source = null) {
    const attribution = source && typeof source === "object"
      ? normalizeFrameSource(source, this.defaultSourcePathType)
      : null;
    const sourcePeerId = String(
      (attribution && attribution.sourcePeerId)
      || this.stats.lastSourcePeerId
      || ""
    );
    const sourcePathType = attribution && attribution.pathType
      ? attribution.pathType
      : this.stats.lastSourcePathType;
    if (
      !this.meshEnabled
      || !sourcePeerId
      || !isWebSocketOpen(this.ws)
      || !isPeerAssistedSourcePathType(sourcePathType)
    ) {
      return false;
    }
    const now = Date.now();
    if (
      this.lastMeshStartupRequestAt
      && now - this.lastMeshStartupRequestAt < this.meshStartupRequestCooldownMs
    ) {
      return false;
    }
    const sent = this._sendSignal({
      type: "signal",
      to: sourcePeerId,
      data: {
        startupRequest: {
          reason: String(reason || "playback-recovery"),
          chunksReceived: this.stats.chunksReceived,
          segmentGeneration: this.segmentGeneration
        }
      }
    });
    if (!sent) {
      return false;
    }
    this.lastMeshStartupRequestAt = now;
    this.stats.meshStartupRequestsSent += 1;
    this.emitter.emit("mesh-startup-requested", {
      peerId: sourcePeerId,
      reason: String(reason || "playback-recovery")
    });
    return true;
  }

  _isLikelyInitSegment(bytes) {
    return isLikelyInitSegment(bytes);
  }

  _teardownMediaSource(options = {}) {
    this._clearPlaybackGapFrame();
    if (options.preserveSignedIngress === true) {
      if (this.playbackCacheRecoveryGeneration !== this.playbackGeneration) {
        this.playbackCacheRecoveryFirstGeneration = this.playbackGeneration;
      }
      this.playbackCacheRecoveryGeneration = this.playbackGeneration + 1;
    } else {
      this.playbackCacheRecoveryFirstGeneration = null;
      this.playbackCacheRecoveryGeneration = null;
    }
    this.playbackGeneration += 1;
    const sourceBuffer = this.sourceBuffer;
    const mediaSource = this.mediaSource;
    const objectUrl = this.objectUrl;

    if (sourceBuffer) {
      try {
        if (sourceBuffer.updating) {
          sourceBuffer.abort();
        }
      } catch {
        // ignore
      }
    }

    if (mediaSource && mediaSource.readyState === "open") {
      try {
        mediaSource.endOfStream();
      } catch {
        // ignore
      }
    }

    if (this.videoElement) {
      try {
        this._pausePlaybackInternally();
      } catch {
        // ignore
      }
      if (objectUrl) {
        this.videoElement.removeAttribute("src");
      }
      this.videoElement.load();
    }

    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }

    this.sourceBuffer = null;
    this.pendingPlaybackTimestampOffset = false;
    this.mediaSource = null;
    this.mediaSourceType = "";
    this.objectUrl = "";
  }

  _connectWebSocket(url, signal = null) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(url);
      ws.binaryType = "arraybuffer";

      let settled = false;
      const cancel = () => {
        failBeforeOpen("cancelled");
        try { ws.close(); } catch { /* already closed */ }
      };
      let failureTimer = null;
      let closeBeforeOpenEvent = null;
      const failBeforeOpen = (eventName, event = null) => {
        if (settled) {
          return;
        }
        settled = true;
        if (failureTimer) {
          clearTimeout(failureTimer);
          failureTimer = null;
        }
        clearTimeout(timeout);
        signal?.removeEventListener("abort", cancel);
        const error = new Error(webSocketOpenFailureMessage(url, ws, eventName, event || closeBeforeOpenEvent));
        error.code = "CHUNKCAST_SOCKET_OPEN_FAILED";
        reject(error);
      };
      const timeout = setTimeout(() => {
        try {
          ws.close();
        } catch {
          // ignore
        }
        failBeforeOpen("timeout");
      }, this.socketOpenTimeoutMs);

      signal?.addEventListener("abort", cancel, { once: true });
      if (signal?.aborted) cancel();
      ws.addEventListener("open", () => {
        if (settled) {
          return;
        }
        settled = true;
        if (failureTimer) {
          clearTimeout(failureTimer);
          failureTimer = null;
        }
        clearTimeout(timeout);
        signal?.removeEventListener("abort", cancel);

        ws.addEventListener("message", (event) => {
          // Frames arriving on this socket came from the relay. acceptFrame is
          // the shared entry point for both transports and assumes a peer
          // DataChannel when it is given no attribution, so relay media has to
          // name itself or it is counted as peer-delivered â€” which is the exact
          // number used to judge how little the relay is doing.
          // Resolve fallback attribution only when the ordered processing queue
          // reaches this frame. A replay header can be dispatched immediately
          // behind its start acknowledgement; capturing source state here
          // races the acknowledgement and leaves the startup barrier closed.
          void this.acceptFrame(event.data, () => (
            this._relayFallbackAttribution() || {
              pathType: this.defaultSourcePathType,
              sourcePeerId: null
            }
          ), () => this.ws === ws && ws.readyState === WebSocket.OPEN, ws)
            .catch((error) => {
              if (error.code === "CHUNKCAST_INGRESS_OVERFLOW") {
                ws.close(1013, "ingress-overflow");
              }
              recordSdkError(this, "viewer-socket-message-failed", error);
              this.emitter.emit("error", error);
            });
        });

        ws.addEventListener("close", () => {
          this._handleUnexpectedClose(ws);
        });

        ws.addEventListener("error", () => {
          const error = new Error("Viewer socket error");
          recordSdkError(this, "viewer-socket-error", error);
          this.emitter.emit("error", error);
        });

        resolve(ws);
      });

      ws.addEventListener("close", (event) => {
        if (settled) {
          return;
        }
        closeBeforeOpenEvent = event;
        failBeforeOpen("close", event);
      });

      ws.addEventListener("error", () => {
        if (settled || failureTimer) {
          return;
        }
        failureTimer = setTimeout(() => {
          failBeforeOpen("error");
        }, 100);
      });
    });
  }
}

export const ChunkcastProtocol = Object.freeze({
  FRAME_HEADER,
  FRAME_CHUNK,
  FRAME_HEARTBEAT,
  FRAME_SERVER_FEEDBACK,
  FRAME_CHUNK_SIGNATURE,
  FRAME_SIGNAL,
  FRAME_MESH_FRAGMENT,
  FRAME_MESH_CONTROL,
  FRAME_MESH_DISPOSABLE_LIVE,
  MESH_DISPOSABLE_LIVE_CHANNEL_LABEL,
  MESH_BOUNDED_REPAIR_CHANNEL_LABEL,
  MESH_EXACT_REPAIR_CHANNEL_LABEL,
  encodeMeshDisposableLiveEnvelope,
  decodeMeshDisposableLiveEnvelope,
  encodeMeshRepairRequest,
  decodeMeshRepairRequest,
  encodeMeshRepairResult,
  decodeMeshRepairResult,
  encodeMeshStandbyBeacon,
  decodeMeshStandbyBeacon,
  encodeMeshLiveAssistLease,
  decodeMeshLiveAssistLease,
  encodeMeshLiveAssistAck,
  decodeMeshLiveAssistAck
});

export default {
  ChunkcastChannel,
  createBroadcastPublisher,
  ChunkcastPublisher,
  ChunkcastViewer,
  ChunkcastProtocol,
  BUFFER_DELAY_PROFILES,
  PEER_TRUST_TIERS,
  normalizeBufferDelayProfile,
  getPlaybackCapabilities,
  normalizePeerTrustTier,
  BufferController,
  computePlaybackAdjustment,
  computeSyncGroupAlignment,
  applyPlaybackAdjustmentToMediaElement,
  planPeerFanoutAssignments,
  planCompleteStreamTopology,
  createRoomId,
  normalizeRelayUrl,
  buildRoleUrl,
  encodeHeaderFrame,
  encodeChunkFrame,
  encodeHeartbeatFrame
};
