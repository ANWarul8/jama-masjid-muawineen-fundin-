import type { VideoMeeting } from '../types';

const NOTIFIED_MEETINGS_KEY = 'mosque_notified_meeting_ids_v1';
const DECLINED_MEETINGS_KEY = 'mosque_declined_meeting_ids_v1';
const PUSH_DEVICE_ID_KEY = 'mosque_push_device_id_v1';
const NATIVE_FCM_TOKEN_KEY = 'mosque_native_fcm_token_v1';
const VAPID_PUB_KEY_STORAGE = 'mosque_vapid_pub_key_v1';
const PUSH_REGISTERED_KEY = 'mosque_push_registered_v1';
const FS_NAMAZ_SCHED_FP_KEY = 'mosque_fs_namaz_sched_fp_v1';
const FS_MIRROR_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function hasMatchingFreshMirrorFp(storageKey: string, fp: string): boolean {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { fp?: string; ts?: number };
    return (
      parsed?.fp === fp &&
      typeof parsed.ts === 'number' &&
      Date.now() - parsed.ts < FS_MIRROR_TTL_MS
    );
  } catch {
    return false;
  }
}

function saveMirrorFp(storageKey: string, fp: string): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ fp, ts: Date.now() }));
  } catch {
    // ignore storage quota errors
  }
}

let ringAudioCtx: AudioContext | null = null;
let ringHtmlAudio: HTMLAudioElement | null = null;
let ringStopTimer: number | null = null;
let ringFallbackTimer: number | null = null;
let ringVibrateTimer: number | null = null;
let cachedBellWavUrl: string | null = null;
let cachedSilentWavUrl: string | null = null;
let audioUnlocked = false;
let isRinging = false;

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function detectPlatform(): 'android' | 'ios' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

function hashEndpointToId(endpoint: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < endpoint.length; i++) {
    const c = endpoint.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i + 1) & 255);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(36);
  const partB = (h2 >>> 0).toString(36);
  return `sub_${partA}_${partB}_${endpoint.length}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
}

// ==================== CLASSIC LOUD TELEPHONE BELL WAV SYNTHESIZER ====================

function encodePcm16Wav(samples: Float32Array, sampleRate: number): Blob {
  const numSamples = samples.length;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function getSilentPrimeWavUrl(): string {
  if (cachedSilentWavUrl) return cachedSilentWavUrl;
  const samples = new Float32Array(441); // ~20ms silence at 22050Hz
  cachedSilentWavUrl = URL.createObjectURL(encodePcm16Wav(samples, 22050));
  return cachedSilentWavUrl;
}

/**
 * Generates a full-scale (0.94 peak) classic double-ring telephone bell WAV loop (2.25s).
 * Rich harmonic blend cuts clearly through mobile loudspeakers outdoors or inside a pocket.
 */
function getClassicPhoneBellWavUrl(): string {
  if (cachedBellWavUrl) return cachedBellWavUrl;
  const sampleRate = 22050;
  const durationSec = 2.25;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const samples = new Float32Array(totalSamples);

  const ringWindows: Array<[number, number]> = [
    [0.02, 0.44],
    [0.60, 1.04],
  ];

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    let activeEnv = 0;

    for (const [start, end] of ringWindows) {
      if (t >= start && t <= end) {
        const localT = t - start;
        const winLen = end - start;
        const attack = Math.min(1, localT / 0.015);
        const release = Math.min(1, (winLen - localT) / 0.025);
        // Classic 22Hz mechanical telephone hammer modulation
        const hammer = 0.62 + 0.38 * Math.sin(2 * Math.PI * 22 * localT);
        activeEnv = attack * release * hammer;
        break;
      }
    }

    if (activeEnv > 0) {
      // Rich bell spectrum: dual ring tones + harmonic brilliance
      const s1 = Math.sin(2 * Math.PI * 440 * t) * 0.30;
      const s2 = Math.sin(2 * Math.PI * 480 * t) * 0.30;
      const s3 = Math.sin(2 * Math.PI * 880 * t) * 0.24;
      const s4 = Math.sin(2 * Math.PI * 1318.5 * t) * 0.14;
      const s5 = Math.sin(2 * Math.PI * 1760 * t) * 0.10;
      // Soft peak saturation for crisp loudspeaker presence without harsh clipping
      const raw = (s1 + s2 + s3 + s4 + s5) * activeEnv;
      samples[i] = Math.tanh(raw * 1.65) * 0.94;
    } else {
      samples[i] = 0;
    }
  }

  cachedBellWavUrl = URL.createObjectURL(encodePcm16Wav(samples, sampleRate));
  return cachedBellWavUrl;
}

export function unlockCallRingAudio(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      if (!ringAudioCtx || ringAudioCtx.state === 'closed') {
        ringAudioCtx = new AudioCtx();
      }
      if (ringAudioCtx.state === 'suspended') {
        void ringAudioCtx.resume().catch(() => {});
      }
    }
  } catch {}

  if (!audioUnlocked) {
    try {
      if (!ringHtmlAudio) {
        ringHtmlAudio = new Audio(getSilentPrimeWavUrl());
        ringHtmlAudio.preload = 'auto';
      }
      ringHtmlAudio.volume = 0.01;
      const playPromise = ringHtmlAudio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        void playPromise
          .then(() => {
            if (!isRinging && ringHtmlAudio) {
              ringHtmlAudio.pause();
              ringHtmlAudio.currentTime = 0;
              ringHtmlAudio.src = getClassicPhoneBellWavUrl();
              ringHtmlAudio.volume = 1.0;
            }
            audioUnlocked = true;
          })
          .catch(() => {
            // Will retry on next user gesture
          });
      }
    } catch {}
  }
}

function playLoudWebAudioBellBurst(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ringAudioCtx || ringAudioCtx.state === 'closed') {
      ringAudioCtx = new AudioCtx();
    }
    if (ringAudioCtx.state === 'suspended') {
      void ringAudioCtx.resume().catch(() => {});
    }

    const ctx = ringAudioCtx;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-10, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.connect(ctx.destination);

    const now = ctx.currentTime;
    const rings = [0, 0.58];

    for (const offset of rings) {
      const start = now + offset;
      const dur = 0.42;
      const freqs = [440, 480, 880, 1318.5];
      for (const freq of freqs) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = freq < 600 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);
        const amp = freq < 600 ? 0.34 : 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(amp, start + 0.02);
        gain.gain.setValueAtTime(amp, start + dur - 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(compressor);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      }
    }
  } catch {
    // Autoplay guard fallback
  }
}

export function playTestCallRingtone(): void {
  if (typeof window === 'undefined') return;
  stopIncomingMeetingRingtone();
  unlockCallRingAudio();

  try {
    const bellUrl = getClassicPhoneBellWavUrl();
    const audio = ringHtmlAudio || new Audio(bellUrl);
    ringHtmlAudio = audio;
    audio.src = bellUrl;
    audio.loop = false;
    audio.volume = 1.0;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      playLoudWebAudioBellBurst();
    });
  } catch {
    playLoudWebAudioBellBurst();
  }
}

export function startIncomingMeetingRingtone(onStopCallback?: () => void): void {
  if (typeof window === 'undefined') return;
  stopIncomingMeetingRingtone();
  isRinging = true;

  const startHtmlAudio = () => {
    try {
      const bellUrl = getClassicPhoneBellWavUrl();
      if (!ringHtmlAudio) {
        ringHtmlAudio = new Audio(bellUrl);
      }
      ringHtmlAudio.src = bellUrl;
      ringHtmlAudio.loop = true;
      ringHtmlAudio.volume = 1.0;
      ringHtmlAudio.currentTime = 0;
      const playPromise = ringHtmlAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        void playPromise.catch(() => {
          // Fallback to Web Audio bell loop if HTMLAudio autoplay is blocked
          if (!isRinging) return;
          playLoudWebAudioBellBurst();
          ringFallbackTimer = window.setInterval(() => {
            if (!isRinging) return;
            playLoudWebAudioBellBurst();
          }, 2250);
        });
      }
    } catch {
      playLoudWebAudioBellBurst();
    }
  };

  startHtmlAudio();

  // Pair continuous telephone ringtone with mobile haptic vibration loop (WhatsApp-style)
  const triggerVibratePulse = () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([700, 250, 700, 600]);
      }
    } catch {}
  };
  triggerVibratePulse();
  ringVibrateTimer = window.setInterval(() => {
    if (!isRinging) return;
    triggerVibratePulse();
  }, 2400);

  // Ring continuously for up to 35 seconds until joined or declined
  ringStopTimer = window.setTimeout(() => {
    stopIncomingMeetingRingtone();
    onStopCallback?.();
  }, 35_000);
}

export function stopIncomingMeetingRingtone(): void {
  isRinging = false;
  if (ringStopTimer !== null) {
    window.clearTimeout(ringStopTimer);
    ringStopTimer = null;
  }
  if (ringFallbackTimer !== null) {
    window.clearInterval(ringFallbackTimer);
    ringFallbackTimer = null;
  }
  if (ringVibrateTimer !== null) {
    window.clearInterval(ringVibrateTimer);
    ringVibrateTimer = null;
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {}
  if (ringHtmlAudio) {
    try {
      ringHtmlAudio.pause();
      ringHtmlAudio.loop = false;
      ringHtmlAudio.currentTime = 0;
    } catch {}
  }
}

export function isMeetingDeclinedLocally(meetingId: string): boolean {
  if (!meetingId || typeof window === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(DECLINED_MEETINGS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    return list.includes(meetingId);
  } catch {
    return false;
  }
}

export function declineMeetingLocally(meetingId: string): void {
  stopIncomingMeetingRingtone();
  if (!meetingId || typeof window === 'undefined') return;
  try {
    const raw = sessionStorage.getItem(DECLINED_MEETINGS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(meetingId)) {
      sessionStorage.setItem(DECLINED_MEETINGS_KEY, JSON.stringify([...list.slice(-15), meetingId]));
    }
  } catch {}

  // Notify active Service Worker so subsequent ring pulses are ignored ONLY on this device
  try {
    void getActiveSwRegistration().then((reg) => {
      reg?.active?.postMessage({ type: 'DECLINE_MEETING_LOCAL', meetingId });
    });
  } catch {}
}

export function markNamazSentInSw(sentId: string): void {
  if (!sentId || typeof window === 'undefined') return;
  try {
    void getActiveSwRegistration().then((reg) => {
      reg?.active?.postMessage({ type: 'MARK_NAMAZ_SENT', sentId });
    });
  } catch {}
}

export function getOrCreatePushDeviceId(): string {
  if (typeof window === 'undefined') return 'dev_server';
  try {
    const existing = localStorage.getItem(PUSH_DEVICE_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,100}$/.test(existing)) {
      return existing;
    }
    const rand = Math.random().toString(36).slice(2, 10);
    const next = `dev_${Date.now().toString(36)}_${rand}`.slice(0, 80);
    localStorage.setItem(PUSH_DEVICE_ID_KEY, next);
    return next;
  } catch {
    return `dev_${Date.now().toString(36)}`;
  }
}

export function getRegisteredNativeFcmToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const tok = localStorage.getItem(NATIVE_FCM_TOKEN_KEY);
    return tok && tok.length >= 20 ? tok : null;
  } catch {
    return null;
  }
}

interface NativeAndroidBridge {
  syncNamazAlarms?: (payloadJson: string) => void;
  isNativeApk?: () => boolean;
}

export function isNativeAndroidApkBridgeAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  const bridge = (window as unknown as { MasjidAndroidBridge?: NativeAndroidBridge }).MasjidAndroidBridge;
  if (bridge && typeof bridge.syncNamazAlarms === 'function') return true;
  return typeof navigator !== 'undefined' && /MasjidAndroidAPK/i.test(navigator.userAgent || '');
}

// ==================== WEB PUSH & DURABLE FIRESTORE REGISTRATION ====================

export function markMeetingNotified(meetingId: string): boolean {
  if (!meetingId) return false;
  try {
    const raw = sessionStorage.getItem(NOTIFIED_MEETINGS_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (list.includes(meetingId)) return false;
    const next = [...list.slice(-15), meetingId];
    sessionStorage.setItem(NOTIFIED_MEETINGS_KEY, JSON.stringify(next));
    return true;
  } catch {
    return true;
  }
}

export type PushSubscriptionState =
  | 'checking'
  | 'unsupported'
  | 'ios_install_required'
  | 'iframe_blocked'
  | 'prompt'
  | 'subscribing'
  | 'active'
  | 'denied'
  | 'error';

export type PushErrorCode =
  | 'unsupported_browser'
  | 'insecure_context'
  | 'ios_not_standalone'
  | 'iframe_restricted'
  | 'permission_denied'
  | 'permission_dismissed'
  | 'sw_registration_failed'
  | 'sw_activation_timeout'
  | 'vapid_fetch_failed'
  | 'push_subscribe_failed'
  | 'server_sync_failed'
  | 'subscription_expired'
  | 'offline'
  | 'unknown';

export interface PushStatusDetails {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  subscribed: boolean;
  state: PushSubscriptionState;
  errorCode: PushErrorCode | null;
  subscriptionId?: string;
  serverVerified?: boolean;
  scheduledCount?: number;
  nextTriggerAtMs?: number | null;
}

export interface EnsurePushResult {
  ok: boolean;
  state: PushSubscriptionState;
  errorCode?: PushErrorCode;
  errorMessage?: string;
  subscriptionId?: string;
  endpoint?: string;
}

export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isIosBrowserNotStandalone(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  return !isStandalone;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.isSecureContext !== false &&
    'Notification' in window &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  );
}

/**
 * Waits reliably until the Service Worker registration actually has an ACTIVE worker.
 * Fixes the classic race condition where pushManager.subscribe() throws InvalidStateError
 * because the SW was still in 'installing' or 'waiting' state.
 */
async function waitForActivatedWorker(
  reg: ServiceWorkerRegistration,
  timeoutMs = 6000
): Promise<ServiceWorkerRegistration | null> {
  if (reg.active && reg.active.state === 'activated') {
    return reg;
  }

  const candidate = reg.installing || reg.waiting || reg.active;
  if (reg.waiting) {
    try {
      reg.waiting.postMessage({ type: 'SKIP_WAITING' });
    } catch {}
  }

  if (!candidate) {
    return reg.active ? reg : null;
  }

  return new Promise<ServiceWorkerRegistration | null>((resolve) => {
    let settled = false;
    const finish = (result: ServiceWorkerRegistration | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      candidate.removeEventListener('statechange', onStateChange);
      resolve(result);
    };

    const onStateChange = () => {
      if (reg.active && (reg.active.state === 'activated' || reg.active.state === 'activating')) {
        if (reg.active.state === 'activated') {
          finish(reg);
        }
      } else if (candidate.state === 'activated') {
        finish(reg);
      } else if (candidate.state === 'redundant') {
        finish(reg.active ? reg : null);
      }
    };

    const timer = window.setTimeout(() => {
      finish(reg.active ? reg : null);
    }, timeoutMs);

    candidate.addEventListener('statechange', onStateChange);
    onStateChange();
  });
}

export async function getActiveSwRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    let reg = await navigator.serviceWorker.getRegistration('/');
    if (!reg) {
      reg = await navigator.serviceWorker.register('/sw-namaz-alerts.js', { scope: '/' });
    }
    if (reg.active && reg.active.state === 'activated') {
      return reg;
    }

    const activated = await Promise.race<ServiceWorkerRegistration | null>([
      navigator.serviceWorker.ready,
      waitForActivatedWorker(reg, 5500),
    ]);

    if (activated?.active) {
      return activated;
    }
    return reg.active ? reg : null;
  } catch {
    try {
      const fallbackReg = await navigator.serviceWorker.register('/sw-namaz-alerts.js', { scope: '/' });
      return await waitForActivatedWorker(fallbackReg, 4500);
    } catch {
      return null;
    }
  }
}

export async function getPushRegistrationStatus(): Promise<PushStatusDetails> {
  if (typeof window === 'undefined') {
    return {
      supported: false,
      permission: 'unsupported',
      subscribed: false,
      state: 'unsupported',
      errorCode: 'unsupported_browser',
    };
  }

  if (window.isSecureContext === false) {
    return {
      supported: false,
      permission: 'Notification' in window ? Notification.permission : 'unsupported',
      subscribed: false,
      state: 'unsupported',
      errorCode: 'insecure_context',
    };
  }

  if (isIosBrowserNotStandalone() && !('PushManager' in window)) {
    return {
      supported: false,
      permission: 'Notification' in window ? Notification.permission : 'unsupported',
      subscribed: false,
      state: 'ios_install_required',
      errorCode: 'ios_not_standalone',
    };
  }

  if (!('Notification' in window)) {
    return {
      supported: false,
      permission: 'unsupported',
      subscribed: false,
      state: 'unsupported',
      errorCode: 'unsupported_browser',
    };
  }

  const permission = Notification.permission;
  if (!isWebPushSupported()) {
    return {
      supported: false,
      permission,
      subscribed: false,
      state: isIosBrowserNotStandalone() ? 'ios_install_required' : 'unsupported',
      errorCode: isIosBrowserNotStandalone() ? 'ios_not_standalone' : 'unsupported_browser',
    };
  }

  if (permission === 'denied') {
    return {
      supported: true,
      permission: 'denied',
      subscribed: false,
      state: 'denied',
      errorCode: 'permission_denied',
    };
  }

  if (permission === 'default') {
    return {
      supported: true,
      permission: 'default',
      subscribed: false,
      state: 'prompt',
      errorCode: null,
    };
  }

  try {
    const reg = await getActiveSwRegistration();
    if (!reg || !reg.pushManager) {
      return {
        supported: true,
        permission,
        subscribed: false,
        state: 'error',
        errorCode: 'sw_activation_timeout',
      };
    }

    const sub = await reg.pushManager.getSubscription();
    if (!sub || !sub.endpoint) {
      return {
        supported: true,
        permission,
        subscribed: false,
        state: 'prompt',
        errorCode: null,
      };
    }

    const subscriptionId = hashEndpointToId(sub.endpoint);
    const deviceId = getOrCreatePushDeviceId();
    const serverMarked = localStorage.getItem(PUSH_REGISTERED_KEY) === 'true';

    // Verify server-side registration & synced prayer schedule when online
    if (navigator.onLine !== false) {
      try {
        const res = await fetch(
          `/api/push/status?subscriptionId=${encodeURIComponent(subscriptionId)}&deviceId=${encodeURIComponent(deviceId)}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            ok?: boolean;
            subscribedOnServer?: boolean;
            scheduleSynced?: boolean;
            scheduledCount?: number;
            nextTriggerAtMs?: number | null;
          };
          const verified = Boolean(data?.ok && data?.subscribedOnServer);
          if (verified) {
            localStorage.setItem(PUSH_REGISTERED_KEY, 'true');
          }
          return {
            supported: true,
            permission,
            subscribed: verified,
            state: verified ? 'active' : 'prompt',
            errorCode: null,
            subscriptionId,
            serverVerified: verified,
            scheduledCount: typeof data?.scheduledCount === 'number' ? data.scheduledCount : 0,
            nextTriggerAtMs: data?.nextTriggerAtMs ?? null,
          };
        }
      } catch {
        // Offline / transient check fallback to local state
      }
    }

    return {
      supported: true,
      permission,
      subscribed: Boolean(sub) && serverMarked,
      state: Boolean(sub) && serverMarked ? 'active' : 'prompt',
      errorCode: null,
      subscriptionId,
      serverVerified: serverMarked,
    };
  } catch {
    return {
      supported: true,
      permission,
      subscribed: false,
      state: 'error',
      errorCode: 'unknown',
    };
  }
}

export async function ensureWebPushSubscriptionDetailed(
  language: 'ur' | 'hi' | 'en' = 'ur'
): Promise<EnsurePushResult> {
  if (typeof window === 'undefined') {
    return { ok: false, state: 'unsupported', errorCode: 'unsupported_browser' };
  }
  if (window.isSecureContext === false) {
    return { ok: false, state: 'unsupported', errorCode: 'insecure_context' };
  }
  if (isIosBrowserNotStandalone() && !('PushManager' in window)) {
    return { ok: false, state: 'ios_install_required', errorCode: 'ios_not_standalone' };
  }
  if (!isWebPushSupported()) {
    return { ok: false, state: 'unsupported', errorCode: 'unsupported_browser' };
  }
  if (Notification.permission === 'denied') {
    return { ok: false, state: 'denied', errorCode: 'permission_denied' };
  }
  if (Notification.permission !== 'granted') {
    return { ok: false, state: 'prompt', errorCode: 'permission_dismissed' };
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, state: 'error', errorCode: 'offline', errorMessage: 'No internet connection' };
  }

  try {
    const reg = await getActiveSwRegistration();
    if (!reg || !reg.active) {
      return {
        ok: false,
        state: 'error',
        errorCode: 'sw_activation_timeout',
        errorMessage: 'Service Worker did not activate in time',
      };
    }
    if (!reg.pushManager) {
      return { ok: false, state: 'unsupported', errorCode: 'unsupported_browser' };
    }

    let currentServerVapidKey = '';
    try {
      const keyRes = await fetch('/api/push/vapid-public-key', { cache: 'no-store' });
      if (!keyRes.ok) {
        return {
          ok: false,
          state: 'error',
          errorCode: 'vapid_fetch_failed',
          errorMessage: `VAPID endpoint returned HTTP ${keyRes.status}`,
        };
      }
      const keyData = (await keyRes.json()) as { ok?: boolean; publicKey?: string };
      currentServerVapidKey = String(keyData?.publicKey || '').trim();
      if (!keyData?.ok || !currentServerVapidKey) {
        return {
          ok: false,
          state: 'error',
          errorCode: 'vapid_fetch_failed',
          errorMessage: 'Server returned empty VAPID key',
        };
      }
    } catch (err: any) {
      return {
        ok: false,
        state: 'error',
        errorCode: 'vapid_fetch_failed',
        errorMessage: err?.message || 'Unable to reach push server',
      };
    }

    const prevVapidKey = localStorage.getItem(VAPID_PUB_KEY_STORAGE) || '';
    let sub = await reg.pushManager.getSubscription();

    // If server VAPID key changed (e.g. after rebuild), cleanly replace stale subscription
    if (sub && prevVapidKey && prevVapidKey !== currentServerVapidKey) {
      try {
        await sub.unsubscribe();
      } catch {}
      sub = null;
    }

    if (!sub) {
      const applicationServerKey = urlBase64ToUint8Array(currentServerVapidKey);
      try {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
        });
      } catch (subErr: any) {
        // Fallback: force unsubscribe if browser had an old applicationServerKey mismatch
        try {
          const oldSub = await reg.pushManager.getSubscription();
          if (oldSub) {
            await oldSub.unsubscribe();
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
            });
          } else {
            throw subErr;
          }
        } catch (retryErr: any) {
          const errName = String(retryErr?.name || subErr?.name || '');
          const errMsg = String(retryErr?.message || subErr?.message || 'Push subscription failed');
          if (errName === 'NotAllowedError') {
            return {
              ok: false,
              state: isRunningInIframe() ? 'iframe_blocked' : 'denied',
              errorCode: isRunningInIframe() ? 'iframe_restricted' : 'permission_denied',
              errorMessage: errMsg,
            };
          }
          return {
            ok: false,
            state: 'error',
            errorCode: 'push_subscribe_failed',
            errorMessage: errMsg,
          };
        }
      }
    }

    if (!sub) {
      return {
        ok: false,
        state: 'error',
        errorCode: 'push_subscribe_failed',
        errorMessage: 'Browser returned an empty push subscription',
      };
    }

    localStorage.setItem(VAPID_PUB_KEY_STORAGE, currentServerVapidKey);

    const jsonSub = sub.toJSON();
    const endpoint = String(jsonSub?.endpoint || '').trim();
    const p256dh = String(jsonSub?.keys?.p256dh || '').trim();
    const auth = String(jsonSub?.keys?.auth || '').trim();
    if (!endpoint || !p256dh || !auth) {
      return {
        ok: false,
        state: 'error',
        errorCode: 'push_subscribe_failed',
        errorMessage: 'Push subscription keys are incomplete',
      };
    }

    const platform = detectPlatform();
    const subId = hashEndpointToId(endpoint);
    const deviceId = getOrCreatePushDeviceId();

    // Persist VAPID key & deviceId inside Service Worker IndexedDB so pushsubscriptionchange can auto-renew when app is closed
    try {
      reg.active?.postMessage({
        type: 'SYNC_PUSH_META',
        payload: {
          vapidPublicKey: currentServerVapidKey,
          deviceId,
          platform,
          language,
        },
      });
    } catch {}

    // 1. Register on Express backend push registry (stored on server without consuming Firestore write quota)
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: jsonSub, platform }),
    });

    if (res.ok) {
      localStorage.setItem(PUSH_REGISTERED_KEY, 'true');
      return {
        ok: true,
        state: 'active',
        subscriptionId: subId,
        endpoint,
      };
    }

    return {
      ok: false,
      state: 'error',
      errorCode: 'server_sync_failed',
      errorMessage: `Push registration failed with HTTP ${res.status}`,
    };
  } catch (err: any) {
    return {
      ok: false,
      state: 'error',
      errorCode: 'unknown',
      errorMessage: err?.message || 'Unexpected push setup error',
    };
  }
}

export async function ensureWebPushSubscription(): Promise<boolean> {
  const result = await ensureWebPushSubscriptionDetailed();
  return result.ok;
}

export async function unsubscribeWebPush(): Promise<{ ok: boolean; error?: string }> {
  try {
    localStorage.removeItem(PUSH_REGISTERED_KEY);
    if (!isWebPushSupported()) {
      return { ok: true };
    }
    const reg = await getActiveSwRegistration();
    const sub = await reg?.pushManager?.getSubscription();
    if (sub) {
      const endpoint = sub.endpoint;
      try {
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint }),
        });
      } catch {}
      await sub.unsubscribe();
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'unsubscribe_failed' };
  }
}

export async function sendTestWebPushToThisDevice(): Promise<{ ok: boolean; error?: string }> {
  try {
    const subRes = await ensureWebPushSubscriptionDetailed();
    if (!subRes.ok) {
      return { ok: false, error: subRes.errorCode || 'push_not_subscribed' };
    }
    const reg = await getActiveSwRegistration();
    const sub = await reg?.pushManager?.getSubscription();
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub?.toJSON() }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    return { ok: Boolean(data?.ok), error: data?.error };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'push_failed' };
  }
}

export function notifyServerMeetingStarted(meeting: VideoMeeting): void {
  try {
    void fetch('/api/meeting/notify-started', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        meetingId: meeting.id,
        title: meeting.title,
        agenda: meeting.agenda || '',
        hostName: meeting.hostName,
        hostRole: meeting.hostRole,
        startedAt: meeting.startedAt,
      }),
    }).catch(() => {});
  } catch {
    // non-fatal
  }
}

export function notifyServerStopRing(meetingId: string): void {
  if (!meetingId) return;
  try {
    void fetch('/api/meeting/stop-ring', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ meetingId }),
    }).catch(() => {});
  } catch {
    // non-fatal
  }
}

export function notifyServerAnnouncementPublished(announcement: {
  id: string;
  titleUrdu?: string;
  titleEnglish?: string;
  messageUrdu?: string;
  messageEnglish?: string;
  priority?: string;
  authorName?: string;
}): void {
  if (!announcement?.id) return;
  try {
    void fetch('/api/announcements/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        id: announcement.id,
        titleUrdu: announcement.titleUrdu || '',
        titleEnglish: announcement.titleEnglish || '',
        messageUrdu: announcement.messageUrdu || '',
        messageEnglish: announcement.messageEnglish || '',
        priority: announcement.priority || 'general',
        authorName: announcement.authorName || 'Masjid Committee',
      }),
    }).catch(() => {});
  } catch {
    // non-fatal
  }
}

export interface NamazScheduleSyncItem {
  prayerKey: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  dateKey: string;
  dayIndex: number;
  hadithId: string;
  prayerTimeStr: string;
  triggerAtMs: number;
  prayerAtMs: number;
  title: string;
  body: string;
}

export async function syncNamazScheduleToServer(params: {
  enabled: boolean;
  userSilent: boolean;
  language: 'ur' | 'hi' | 'en';
  locationName: string;
  items: NamazScheduleSyncItem[];
}): Promise<{ ok: boolean; syncedAt: number }> {
  const deviceId = getOrCreatePushDeviceId();
  const fcmToken = getRegisteredNativeFcmToken();
  const cleanLocation = String(params.locationName || 'Daharpur').trim().slice(0, 120) || 'Daharpur';
  // Allow full 7-day rolling schedule (35 prayers + safety margin)
  const cleanItems = Array.isArray(params.items) ? params.items.slice(0, 40) : [];

  // 1. Always push exact pre-Namaz alarms into Native Android APK AlarmManager bridge if available
  try {
    const bridge = (window as unknown as { MasjidAndroidBridge?: NativeAndroidBridge }).MasjidAndroidBridge;
    if (bridge && typeof bridge.syncNamazAlarms === 'function') {
      bridge.syncNamazAlarms(
        JSON.stringify({
          enabled: params.enabled && !params.userSilent,
          locationName: cleanLocation,
          items: cleanItems.map((item) => ({
            ...item,
            voiceUrl: `/api/namaz-voice?prayerKey=${encodeURIComponent(item.prayerKey)}&language=ur&day=${item.dayIndex || 0}&v=5`,
          })),
        })
      );
    }
  } catch {
    // non-fatal native bridge call
  }

  // 2. Resolve active Web Push subscription (if permitted)
  let jsonSub: PushSubscriptionJSON | undefined;
  let subscriptionId = '';
  try {
    if (isWebPushSupported() && Notification.permission === 'granted') {
      const reg = await getActiveSwRegistration();
      const sub = await reg?.pushManager?.getSubscription();
      if (sub) {
        jsonSub = sub.toJSON();
        if (jsonSub?.endpoint) {
          subscriptionId = hashEndpointToId(jsonSub.endpoint);
        }
      }
    }
  } catch {}

  const syncedAt = Date.now();
  let serverOk = false;

  const scheduleContentFp = [
    deviceId,
    subscriptionId,
    fcmToken || '',
    params.enabled ? '1' : '0',
    params.userSilent ? '1' : '0',
    params.language,
    cleanLocation,
    cleanItems.length,
    cleanItems[0] ? `${cleanItems[0].dateKey}:${cleanItems[0].prayerKey}:${cleanItems[0].triggerAtMs}` : '',
    cleanItems[cleanItems.length - 1]
      ? `${cleanItems[cleanItems.length - 1].dateKey}:${cleanItems[cleanItems.length - 1].prayerKey}:${cleanItems[cleanItems.length - 1].triggerAtMs}`
      : '',
  ].join('|');

  if (hasMatchingFreshMirrorFp(FS_NAMAZ_SCHED_FP_KEY, scheduleContentFp)) {
    return { ok: true, syncedAt };
  }

  // 3. Register schedule on Express real-time background push scheduler
  try {
    const res = await fetch('/api/namaz/schedule', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        deviceId,
        subscriptionId: subscriptionId || undefined,
        subscription: jsonSub,
        fcmToken: fcmToken || undefined,
        enabled: params.enabled,
        userSilent: params.userSilent,
        language: params.language,
        locationName: cleanLocation,
        items: cleanItems,
      }),
    });
    serverOk = res.ok;
  } catch {
    serverOk = false;
  }

  if (serverOk) {
    saveMirrorFp(FS_NAMAZ_SCHED_FP_KEY, scheduleContentFp);
  }

  return { ok: serverOk, syncedAt };
}

export async function sendTestNamazPushToThisDevice(params: {
  prayerKey: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  dayIndex: number;
  hadithId: string;
  prayerTimeStr: string;
  locationName: string;
  title: string;
  body: string;
  delaySeconds?: number;
}): Promise<{ ok: boolean; error?: string; scheduled?: boolean; delaySeconds?: number; fireAtMs?: number }> {
  try {
    const fcmToken = getRegisteredNativeFcmToken();
    const resolveSubscription = async (forceRefresh = false): Promise<{
      jsonSub?: PushSubscriptionJSON;
      subscriptionId: string;
    }> => {
      if (!isWebPushSupported() || Notification.permission !== 'granted') {
        return { subscriptionId: '' };
      }
      if (forceRefresh) {
        await unsubscribeWebPush();
      }
      await ensureWebPushSubscriptionDetailed();
      const reg = await getActiveSwRegistration();
      const sub = await reg?.pushManager?.getSubscription();
      if (sub) {
        const j = sub.toJSON();
        return {
          jsonSub: j,
          subscriptionId: j?.endpoint ? hashEndpointToId(j.endpoint) : '',
        };
      }
      return { subscriptionId: '' };
    };

    const initial = await resolveSubscription(false);
    if (!initial.jsonSub && !fcmToken) {
      return { ok: false, error: 'push_not_subscribed' };
    }

    const postTest = async (subInfo: { jsonSub?: PushSubscriptionJSON; subscriptionId: string }) => {
      const res = await fetch('/api/namaz/test-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: subInfo.jsonSub,
          subscriptionId: subInfo.subscriptionId || undefined,
          fcmToken: fcmToken || undefined,
          prayerKey: params.prayerKey,
          dayIndex: params.dayIndex,
          hadithId: params.hadithId,
          prayerTimeStr: params.prayerTimeStr,
          locationName: params.locationName,
          title: params.title,
          body: params.body,
          delaySeconds: params.delaySeconds || 0,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        scheduled?: boolean;
        delaySeconds?: number;
        fireAtMs?: number;
      };
      return { status: res.status, data };
    };

    let attempt = await postTest(initial);

    // Auto-heal expired browser endpoint (HTTP 410) by re-subscribing once cleanly
    if (!attempt.data?.ok && (attempt.status === 410 || attempt.data?.error === 'subscription_expired')) {
      const refreshed = await resolveSubscription(true);
      if (refreshed.jsonSub) {
        attempt = await postTest(refreshed);
      }
    }

    return {
      ok: Boolean(attempt.data?.ok),
      error: attempt.data?.error,
      scheduled: Boolean(attempt.data?.scheduled),
      delaySeconds: attempt.data?.delaySeconds,
      fireAtMs: attempt.data?.fireAtMs,
    };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'namaz_push_failed' };
  }
}

export async function registerNativeAndroidFcmToken(
  fcmToken: string,
  deviceLabel = 'Android APK'
): Promise<boolean> {
  const cleanToken = String(fcmToken || '').trim();
  if (cleanToken.length < 20) return false;
  try {
    localStorage.setItem(NATIVE_FCM_TOKEN_KEY, cleanToken);
  } catch {}
  const cleanLabel = String(deviceLabel || 'Android APK').trim().slice(0, 100);
  try {
    const res = await fetch('/api/native/register-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fcmToken: cleanToken, deviceLabel: cleanLabel }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

if (typeof window !== 'undefined') {
  (
    window as unknown as {
      __MASJID_REGISTER_FCM_TOKEN__?: (token: string, deviceLabel?: string) => Promise<boolean>;
    }
  ).__MASJID_REGISTER_FCM_TOKEN__ = registerNativeAndroidFcmToken;
}

export async function showMeetingSwNotification(
  meeting: VideoMeeting,
  language: 'ur' | 'hi' | 'en'
): Promise<void> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }

  const title =
    language === 'ur'
      ? `لائیو ویڈیو کال: ${meeting.title}`
      : language === 'hi'
        ? `लाइव वीडियो कॉल: ${meeting.title}`
        : `Live Video Call: ${meeting.title}`;

  const body =
    language === 'ur'
      ? `${meeting.hostName} نے میٹنگ شروع کی ہے — فوراً شامل ہونے کے لیے دبائیں`
      : language === 'hi'
        ? `${meeting.hostName} ने मीटिंग शुरू की है — तुरंत जुड़ने के लिए टैप करें`
        : `${meeting.hostName} started a video call — tap to join with 1 tap`;

  const options: NotificationOptions & { vibrate?: number[]; renotify?: boolean } = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: `meeting-live-${meeting.id}`,
    renotify: true,
    requireInteraction: true,
    vibrate: [600, 200, 600, 200, 600, 200, 600],
    silent: false,
    data: {
      type: 'meeting_started',
      meetingId: meeting.id,
      url: '/?joinMeeting=1',
    },
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await getActiveSwRegistration();
      if (reg) {
        await reg.showNotification(title, options);
        return;
      }
    }
  } catch {
    // fallback to standard Notification
  }

  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      try {
        window.focus();
        window.dispatchEvent(
          new CustomEvent('open-video-meeting-request', { detail: { meetingId: meeting.id } })
        );
      } catch {}
    };
  } catch {
    // blocked by browser
  }
}
