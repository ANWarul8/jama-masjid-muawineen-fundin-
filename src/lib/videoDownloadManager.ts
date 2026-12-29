import type { FinalizedVideoJob } from './urduPoetryVideoEngine';
import './apkConfig';
import {
  DOWNLOAD_BACKOFF_DELAYS_MS,
  DOWNLOAD_CHUNK_SIZE_BYTES,
  DOWNLOAD_MAX_RETRY_ATTEMPTS,
  DOWNLOAD_STALL_TIMEOUT_MS,
  FINALIZE_SAFETY_TIMEOUT_MS,
  NOTIF_THROTTLE_MS,
  NOTIF_THROTTLE_PERCENT,
  type VideoDownloadPhase,
  type VideoDownloadState,
  type VideoDownloadTransport,
} from './videoDownloadTypes';
import { VideoChunkBuffer, clearVideoChunks } from './videoChunkBuffer';

export type { VideoDownloadPhase, VideoDownloadState, VideoDownloadTransport };
export { clearVideoChunks };

interface BackgroundFetchRegistrationLike extends EventTarget {
  id: string;
  downloaded: number;
  downloadTotal: number;
  failureReason: string;
  result: string;
  abort: () => Promise<boolean>;
}

interface BackgroundFetchManagerLike {
  fetch: (
    id: string,
    requests: RequestInfo[] | RequestInfo,
    options?: {
      title?: string;
      icons?: Array<{ src: string; sizes?: string; type?: string }>;
      downloadTotal?: number;
    }
  ) => Promise<BackgroundFetchRegistrationLike>;
  get: (id: string) => Promise<BackgroundFetchRegistrationLike | undefined>;
}

declare global {
  interface Window {
    __MASJID_VIDEO_DOWNLOAD_EVENT__?: (payloadJson: string) => void;
  }
}

const VIDEO_BG_CACHE_NAME = 'muawineen-video-downloads-v1';

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0.0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.max(1, Math.round(kb))} KB`;
}

export function formatSpeed(bytesPerSec: number): string {
  if (!Number.isFinite(bytesPerSec) || bytesPerSec <= 0) return '0 KB/s';
  const mbps = bytesPerSec / (1024 * 1024);
  if (mbps >= 1) return `${mbps.toFixed(2)} MB/s`;
  return `${Math.max(1, Math.round(bytesPerSec / 1024))} KB/s`;
}

export function triggerDirectUrlSave(url: string, fileName: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function triggerBlobSave(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Keep URL alive 60s so mobile browsers & download managers finish writing the full MP4
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function getNotificationPermissionState(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestDownloadNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted' || Notification.permission === 'denied') {
    return Notification.permission;
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function isAndroidNativeVideoBridgeAvailable(): boolean {
  return Boolean(
    typeof window !== 'undefined' &&
      window.MasjidAndroidBridge &&
      typeof window.MasjidAndroidBridge.downloadVideo === 'function'
  );
}

async function getActiveServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    return reg || (await navigator.serviceWorker.ready.catch(() => null));
  } catch {
    return null;
  }
}

export type DownloadNotifStatus = 'downloading' | 'processing' | 'complete' | 'error' | 'cancelled';

export async function sendDownloadNotification(payload: {
  id: string;
  status: DownloadNotifStatus;
  title: string;
  body: string;
  fileName: string;
}): Promise<void> {
  if (getNotificationPermissionState() !== 'granted') return;
  try {
    const reg = await getActiveServiceWorkerRegistration();
    if (reg?.active) {
      reg.active.postMessage({ type: 'VIDEO_DOWNLOAD_NOTIFY', payload });
      return;
    }
    if (reg && typeof reg.showNotification === 'function') {
      const silent = payload.status === 'downloading' || payload.status === 'processing';
      const notifOpts: NotificationOptions & { renotify?: boolean } = {
        body: payload.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `video-dl-${payload.id}`,
        silent,
        renotify: !silent,
      };
      await reg.showNotification(payload.title, notifOpts);
      return;
    }
    if (payload.status !== 'downloading' && typeof Notification !== 'undefined') {
      new Notification(payload.title, {
        body: payload.body,
        icon: '/pwa-192x192.png',
        tag: `video-dl-${payload.id}`,
      });
    }
  } catch {
    // Non-fatal: notifications enhance background visibility only
  }
}

export async function closeDownloadNotification(id: string): Promise<void> {
  if (!id) return;
  try {
    const reg = await getActiveServiceWorkerRegistration();
    if (reg?.active) {
      reg.active.postMessage({ type: 'VIDEO_DOWNLOAD_CLOSE_NOTIF', id });
    }
  } catch {
    // ignore
  }
}

/** Throttles live progress notifications to at most every 5% step or 1s elapsed. */
class ProgressNotificationThrottler {
  private lastWallMs = 0;
  private lastPercent = -NOTIF_THROTTLE_PERCENT;
  private readonly jobId: string;
  private readonly fileName: string;

  constructor(jobId: string, fileName: string) {
    this.jobId = jobId;
    this.fileName = fileName;
  }

  emitProgress(percent: number, downloadedBytes: number, totalBytes: number, speedBytesPerSec: number): void {
    const now = performance.now();
    const hitTime = now - this.lastWallMs >= NOTIF_THROTTLE_MS;
    const hitStep = percent >= this.lastPercent + NOTIF_THROTTLE_PERCENT;
    if (!hitTime && !hitStep) return;

    this.lastWallMs = now;
    this.lastPercent = percent;
    void sendDownloadNotification({
      id: this.jobId,
      status: 'downloading',
      title: `Downloading Video · ${percent}%`,
      body: `${formatBytes(downloadedBytes)} / ${formatBytes(totalBytes)} · ${formatSpeed(speedBytesPerSec)}`,
      fileName: this.fileName,
    });
  }

  emitProcessing(title: string): void {
    this.lastWallMs = performance.now();
    void sendDownloadNotification({
      id: this.jobId,
      status: 'processing',
      title: 'Processing / Saving Video...',
      body: `Assembling ${title} on your device...`,
      fileName: this.fileName,
    });
  }

  emitComplete(title: string, totalBytes: number): void {
    void sendDownloadNotification({
      id: this.jobId,
      status: 'complete',
      title: 'Download Complete – Tap to open',
      body: `${title} (${formatBytes(totalBytes)})`,
      fileName: this.fileName,
    });
  }

  emitError(body = 'Connection interrupted. Tap Retry to resume your 9:16 video.'): void {
    void sendDownloadNotification({
      id: this.jobId,
      status: 'error',
      title: 'Video Download Failed',
      body,
      fileName: this.fileName,
    });
  }

  emitCancelled(title: string): void {
    void sendDownloadNotification({
      id: this.jobId,
      status: 'cancelled',
      title: 'Download Canceled',
      body: `${title} was canceled and temporary chunks were cleared.`,
      fileName: this.fileName,
    });
  }
}

function toAbsoluteUrl(relativeOrAbsolute: string): string {
  if (/^https?:\/\//i.test(relativeOrAbsolute)) return relativeOrAbsolute;
  return new URL(relativeOrAbsolute, window.location.origin).toString();
}

function parseContentRangeTotal(header: string | null): number {
  if (!header) return 0;
  const match = /\/(\d+)$/.exec(header.trim());
  return match ? Number(match[1]) : 0;
}

function isRetryableHttpStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || (status >= 500 && status <= 599);
}

async function waitWithAbortAndOnline(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) throw new Error('CANCELLED');
  await new Promise<void>((resolve, reject) => {
    let done = false;
    const finish = (err?: Error) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
      window.removeEventListener('online', onOnline);
      if (err) reject(err);
      else resolve();
    };
    const onAbort = () => finish(new Error('CANCELLED'));
    const onOnline = () => finish();
    const timer = window.setTimeout(() => finish(), ms);
    signal.addEventListener('abort', onAbort, { once: true });
    window.addEventListener('online', onOnline, { once: true });
  });
}

async function withSafetyTimeout<T>(
  work: () => Promise<T>,
  timeoutMs: number,
  timeoutCode: string,
  signal: AbortSignal
): Promise<T> {
  if (signal.aborted) throw new Error('CANCELLED');
  return await new Promise<T>((resolve, reject) => {
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      signal.removeEventListener('abort', onAbort);
      fn();
    };
    const onAbort = () => finish(() => reject(new Error('CANCELLED')));
    const timer = window.setTimeout(() => finish(() => reject(new Error(timeoutCode))), timeoutMs);
    signal.addEventListener('abort', onAbort, { once: true });
    work().then(
      (res) => finish(() => resolve(res)),
      (err) => finish(() => reject(err))
    );
  });
}

/** Reads an entire response body stream into a Uint8Array while enforcing a 10s zero-byte stall timeout. */
async function readStreamWithStallTimeout(options: {
  resp: Response;
  chunkAbort: AbortController;
  resetStallTimer: () => void;
  signal: AbortSignal;
  onBytes: (delta: number, chunkSoFar: number) => void;
}): Promise<Uint8Array> {
  const { resp, resetStallTimer, signal, onBytes } = options;
  if (!resp.body) {
    resetStallTimer();
    const ab = await resp.arrayBuffer();
    const bytes = new Uint8Array(ab);
    onBytes(bytes.byteLength, bytes.byteLength);
    return bytes;
  }

  const reader = resp.body.getReader();
  const parts: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      resetStallTimer();
      const { done, value } = await reader.read();
      if (done) break;
      if (signal.aborted) {
        await reader.cancel().catch(() => {});
        throw new Error('CANCELLED');
      }
      if (!value || value.byteLength === 0) continue;
      parts.push(value);
      total += value.byteLength;
      onBytes(value.byteLength, total);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // ignore if already released
    }
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    merged.set(part, offset);
    offset += part.byteLength;
  }
  return merged;
}

export interface StartResilientDownloadOptions {
  job: FinalizedVideoJob;
  title: string;
  onUpdate: (patch: Partial<VideoDownloadState>) => void;
  signal: AbortSignal;
  /** Chunk size in bytes for Range buffering (default 1 MB, clamped 256 KB–2 MB). */
  chunkSizeBytes?: number;
}

export interface ActiveDownloadController {
  transport: VideoDownloadTransport;
  cancel: () => Promise<void>;
  promise: Promise<{ savedLocally: boolean; transport: VideoDownloadTransport }>;
}

/**
 * Starts the best available background-safe download transport for a finalized
 * 9:16 MP4 job:
 *   1. Native Android APK DownloadManager bridge (when running inside WebView wrapper)
 *   2. Service Worker Background Fetch API (when supported by PWA browser)
 *   3. Fixed 1–2 MB Range-chunked Fetch + IndexedDB buffer (Blob parts fallback)
 *      with 10s stall timeout and 5-retry exponential backoff (1s, 2s, 4s, 8s, 16s).
 */
export function startResilientVideoDownload(
  options: StartResilientDownloadOptions
): ActiveDownloadController {
  const { job, title, onUpdate, signal } = options;
  const chunkSizeBytes = Math.max(
    256 * 1024,
    Math.min(2 * 1024 * 1024, options.chunkSizeBytes ?? DOWNLOAD_CHUNK_SIZE_BYTES)
  );
  const absoluteUrl = toAbsoluteUrl(job.downloadUrl);
  const notifier = new ProgressNotificationThrottler(job.jobId, job.fileName);

  // ── 1. NATIVE ANDROID DOWNLOAD MANAGER BRIDGE ──
  if (isAndroidNativeVideoBridgeAvailable()) {
    let cleanupAndroid: (() => void) | null = null;
    let androidDownloadId: string | null = null;

    const promise = new Promise<{ savedLocally: boolean; transport: VideoDownloadTransport }>(
      (resolve, reject) => {
        try {
          const rawReply = window.MasjidAndroidBridge!.downloadVideo!(
            absoluteUrl,
            job.fileName,
            'video/mp4',
            title
          );
          const parsed = JSON.parse(rawReply || '{}') as {
            ok?: boolean;
            downloadId?: string;
            error?: string;
          };
          if (!parsed.ok || !parsed.downloadId) {
            throw new Error(parsed.error || 'ANDROID_DM_FAILED');
          }
          androidDownloadId = String(parsed.downloadId);
          onUpdate({
            transport: 'android',
            phase: 'downloading',
            processingSubstage: undefined,
            androidDownloadId,
            downloadedBytes: 0,
            totalBytes: job.sizeBytes,
            percent: 0,
            maxAttempts: DOWNLOAD_MAX_RETRY_ATTEMPTS,
          });

          let lastBytes = 0;
          let lastTime = performance.now();

          const onAbort = () => {
            if (androidDownloadId && window.MasjidAndroidBridge?.cancelVideoDownload) {
              try {
                window.MasjidAndroidBridge.cancelVideoDownload(androidDownloadId);
              } catch {
                // ignore
              }
            }
            cleanupAndroid?.();
            notifier.emitCancelled(title);
            reject(new Error('CANCELLED'));
          };
          signal.addEventListener('abort', onAbort, { once: true });

          const prevHandler = window.__MASJID_VIDEO_DOWNLOAD_EVENT__;
          window.__MASJID_VIDEO_DOWNLOAD_EVENT__ = (payloadJson: string) => {
            try {
              const ev = JSON.parse(payloadJson || '{}') as {
                downloadId?: string;
                status?: string;
                downloadedBytes?: number;
                totalBytes?: number;
                reason?: number;
              };
              if (ev.downloadId !== androidDownloadId) {
                prevHandler?.(payloadJson);
                return;
              }
              const downloaded = Math.max(0, Number(ev.downloadedBytes || 0));
              const total = Math.max(job.sizeBytes, Number(ev.totalBytes || 0));
              const now = performance.now();
              const dtSec = Math.max(0.1, (now - lastTime) / 1000);
              const speed = Math.max(0, (downloaded - lastBytes) / dtSec);
              if (downloaded >= lastBytes) {
                lastBytes = downloaded;
                lastTime = now;
              }

              const pct = total > 0 ? Math.min(99, Math.floor((downloaded / total) * 100)) : 0;

              if (ev.status === 'complete') {
                cleanupAndroid?.();
                onUpdate({
                  phase: 'complete',
                  processingSubstage: undefined,
                  percent: 100,
                  downloadedBytes: total,
                  totalBytes: total,
                  speedBytesPerSec: 0,
                  savedLocally: true,
                });
                notifier.emitComplete(title, total);
                resolve({ savedLocally: true, transport: 'android' });
                return;
              }

              if (ev.status === 'error') {
                cleanupAndroid?.();
                notifier.emitError(`Error ${ev.reason || ''}. Tap Retry to resume.`.trim());
                reject(new Error('ANDROID_DOWNLOAD_FAILED'));
                return;
              }

              // Strictly stay in 'downloading' (0-99%) until 100% of bytes are received
              const allBytesReceived = total > 0 && downloaded >= total;
              onUpdate({
                phase: allBytesReceived ? 'processing' : 'downloading',
                processingSubstage: allBytesReceived ? 'assembling' : undefined,
                percent: allBytesReceived ? 100 : pct,
                downloadedBytes: downloaded,
                totalBytes: total,
                speedBytesPerSec: allBytesReceived ? 0 : speed,
              });
              if (allBytesReceived) {
                notifier.emitProcessing(title);
              } else {
                notifier.emitProgress(pct, downloaded, total, speed);
              }
            } catch {
              // ignore malformed event
            }
          };

          cleanupAndroid = () => {
            signal.removeEventListener('abort', onAbort);
            if (window.__MASJID_VIDEO_DOWNLOAD_EVENT__) {
              window.__MASJID_VIDEO_DOWNLOAD_EVENT__ = prevHandler;
            }
          };
        } catch (err) {
          cleanupAndroid?.();
          reject(err instanceof Error ? err : new Error('ANDROID_DM_FAILED'));
        }
      }
    );

    return {
      transport: 'android',
      cancel: async () => {
        if (androidDownloadId && window.MasjidAndroidBridge?.cancelVideoDownload) {
          try {
            window.MasjidAndroidBridge.cancelVideoDownload(androidDownloadId);
          } catch {
            // ignore
          }
        }
        cleanupAndroid?.();
        notifier.emitCancelled(title);
      },
      promise,
    };
  }

  // ── 2. SERVICE WORKER BACKGROUND FETCH (graceful fallback to fixed-chunk Range download) ──
  let activeBgReg: BackgroundFetchRegistrationLike | null = null;
  const runStreamOrBgFetch = async (): Promise<{
    savedLocally: boolean;
    transport: VideoDownloadTransport;
  }> => {
    const swReg = await getActiveServiceWorkerRegistration();
    const bgFetchManager = (
      swReg as (ServiceWorkerRegistration & { backgroundFetch?: BackgroundFetchManagerLike }) | null
    )?.backgroundFetch;

    if (swReg && bgFetchManager && typeof bgFetchManager.fetch === 'function') {
      try {
        const bgId = `poetry-video-${job.jobId}`;
        const reg = await bgFetchManager.fetch(bgId, [absoluteUrl], {
          title: `Downloading ${title}`,
          icons: [{ src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
          downloadTotal: job.sizeBytes,
        });
        activeBgReg = reg;
        onUpdate({
          transport: 'background-fetch',
          phase: 'downloading',
          processingSubstage: undefined,
          downloadedBytes: 0,
          totalBytes: job.sizeBytes,
          percent: 0,
          maxAttempts: DOWNLOAD_MAX_RETRY_ATTEMPTS,
        });

        return await new Promise<{ savedLocally: boolean; transport: VideoDownloadTransport }>(
          (resolve, reject) => {
            let settled = false;
            let lastBytes = 0;
            let lastTime = performance.now();

            const cleanup = () => {
              reg.removeEventListener('progress', onProgress);
              navigator.serviceWorker?.removeEventListener('message', onSwMessage);
              signal.removeEventListener('abort', onAbort);
            };

            const onProgress = () => {
              if (settled) return;
              const downloaded = Math.max(0, Number(reg.downloaded || 0));
              const total = Math.max(job.sizeBytes, Number(reg.downloadTotal || 0));
              const now = performance.now();
              const dtSec = Math.max(0.1, (now - lastTime) / 1000);
              const speed = Math.max(0, (downloaded - lastBytes) / dtSec);
              if (downloaded > lastBytes) {
                lastBytes = downloaded;
                lastTime = now;
              }
              const pct = total > 0 ? Math.min(99, Math.floor((downloaded / total) * 100)) : 0;
              // Never switch to 'processing' before 100% arrives
              onUpdate({
                phase: 'downloading',
                processingSubstage: undefined,
                percent: pct,
                downloadedBytes: downloaded,
                totalBytes: total,
                speedBytesPerSec: speed,
              });
              notifier.emitProgress(pct, downloaded, total, speed);
            };

            const onSwMessage = async (event: MessageEvent) => {
              const data = event.data;
              if (!data || data.id !== bgId || settled) return;

              if (data.type === 'VIDEO_BG_FETCH_SUCCESS') {
                settled = true;
                cleanup();
                onUpdate({
                  phase: 'processing',
                  processingSubstage: 'assembling',
                  percent: 100,
                  downloadedBytes: job.sizeBytes,
                  totalBytes: job.sizeBytes,
                  speedBytesPerSec: 0,
                });
                notifier.emitProcessing(title);
                try {
                  await withSafetyTimeout(
                    async () => {
                      const cache = await caches.open(data.cacheName || VIDEO_BG_CACHE_NAME);
                      const cachedResp = await cache.match(absoluteUrl);
                      if (cachedResp) {
                        const blob = await cachedResp.blob();
                        triggerBlobSave(blob, job.fileName);
                        await cache.delete(absoluteUrl).catch(() => {});
                      } else {
                        triggerDirectUrlSave(absoluteUrl, job.fileName);
                      }
                    },
                    FINALIZE_SAFETY_TIMEOUT_MS,
                    'FINALIZE_SAFETY_TIMEOUT',
                    signal
                  );
                  onUpdate({
                    phase: 'complete',
                    processingSubstage: undefined,
                    percent: 100,
                    downloadedBytes: job.sizeBytes,
                    totalBytes: job.sizeBytes,
                    speedBytesPerSec: 0,
                    savedLocally: true,
                  });
                  notifier.emitComplete(title, job.sizeBytes);
                  resolve({ savedLocally: true, transport: 'background-fetch' });
                } catch (err) {
                  reject(err instanceof Error ? err : new Error('FINALIZE_SAFETY_TIMEOUT'));
                }
                return;
              }

              if (data.type === 'VIDEO_BG_FETCH_FAIL') {
                settled = true;
                cleanup();
                reject(new Error('BG_FETCH_FAILED'));
                return;
              }

              if (data.type === 'VIDEO_BG_FETCH_ABORT') {
                settled = true;
                cleanup();
                notifier.emitCancelled(title);
                reject(new Error('CANCELLED'));
              }
            };

            const onAbort = () => {
              if (settled) return;
              settled = true;
              cleanup();
              void reg.abort().catch(() => {});
              notifier.emitCancelled(title);
              reject(new Error('CANCELLED'));
            };

            reg.addEventListener('progress', onProgress);
            navigator.serviceWorker?.addEventListener('message', onSwMessage);
            signal.addEventListener('abort', onAbort, { once: true });
          }
        );
      } catch (err) {
        if (signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          throw new Error('CANCELLED');
        }
        activeBgReg = null;
        // Fall through cleanly to fixed-chunk Range streaming
      }
    }

    // ── 3. FIXED 1–2 MB RANGE-CHUNKED BUFFER + INDEXEDDB + 5-RETRY EXPONENTIAL BACKOFF ──
    return await runFixedChunkRangeDownload({
      job,
      title,
      absoluteUrl,
      chunkSizeBytes,
      notifier,
      onUpdate,
      signal,
    });
  };

  return {
    transport: 'stream',
    cancel: async () => {
      if (activeBgReg) {
        await activeBgReg.abort().catch(() => {});
        activeBgReg = null;
      }
      await clearVideoChunks(job.jobId);
      notifier.emitCancelled(title);
    },
    promise: runStreamOrBgFetch(),
  };
}

/**
 * Deterministic fixed-size (1–2 MB) HTTP Range chunk downloader.
 * - Tracks exact bytesReceived, totalBytes, and completedChunkIndices in IndexedDB (Blob fallback).
 * - Uses 10s zero-byte stall timeout per chunk.
 * - Retries failed chunks up to 5 times with exponential backoff (1s, 2s, 4s, 8s, 16s).
 * - Gracefully falls back when a server does not support Range/206 responses.
 * - Transitions out of 'downloading' (0–99%) to 'processing' ONLY after 100% of bytes are received.
 */
async function runFixedChunkRangeDownload(options: {
  job: FinalizedVideoJob;
  title: string;
  absoluteUrl: string;
  chunkSizeBytes: number;
  notifier: ProgressNotificationThrottler;
  onUpdate: (patch: Partial<VideoDownloadState>) => void;
  signal: AbortSignal;
}): Promise<{ savedLocally: boolean; transport: VideoDownloadTransport }> {
  const { job, title, absoluteUrl, chunkSizeBytes, notifier, onUpdate, signal } = options;

  const buffer = new VideoChunkBuffer(job.jobId, job.sizeBytes, chunkSizeBytes);
  await buffer.restore();

  let totalBytes = buffer.totalBytes > 0 ? buffer.totalBytes : Math.max(0, job.sizeBytes);
  let supportsRange = job.supportsRange !== false;
  let currentSpeed = 0;
  let speedWindowBytes = 0;
  let speedWindowStart = performance.now();

  const emitDownloadProgress = (liveBytesOverride?: number) => {
    const bytes = Math.min(
      totalBytes > 0 ? totalBytes : Number.MAX_SAFE_INTEGER,
      Math.max(buffer.bytesReceived, liveBytesOverride ?? buffer.bytesReceived)
    );
    const pct = totalBytes > 0 ? Math.min(99, Math.floor((bytes / totalBytes) * 100)) : 0;
    const totalChunks = totalBytes > 0 ? Math.ceil(totalBytes / chunkSizeBytes) : 0;
    onUpdate({
      phase: 'downloading',
      processingSubstage: undefined,
      transport: 'stream',
      storageMode: buffer.storageMode,
      percent: pct,
      downloadedBytes: bytes,
      totalBytes: Math.max(totalBytes, bytes),
      chunkSizeBytes,
      completedChunks: buffer.completedCount,
      totalChunks,
      completedChunkIndices: buffer.completedChunkIndices,
      supportsRange,
      speedBytesPerSec: currentSpeed,
      maxAttempts: DOWNLOAD_MAX_RETRY_ATTEMPTS,
    });
    notifier.emitProgress(pct, bytes, Math.max(totalBytes, bytes), currentSpeed);
  };

  const trackSpeed = (delta: number) => {
    speedWindowBytes += delta;
    const now = performance.now();
    if (now - speedWindowStart >= 500) {
      currentSpeed = speedWindowBytes / ((now - speedWindowStart) / 1000);
      speedWindowBytes = 0;
      speedWindowStart = now;
    }
  };

  emitDownloadProgress();

  const fetchSingleFallbackStream = async (): Promise<void> => {
    let lastError: Error | null = null;
    for (let attempt = 0; attempt <= DOWNLOAD_MAX_RETRY_ATTEMPTS; attempt += 1) {
      if (signal.aborted) throw new Error('CANCELLED');
      if (attempt > 0) {
        const delayMs =
          DOWNLOAD_BACKOFF_DELAYS_MS[Math.min(attempt - 1, DOWNLOAD_BACKOFF_DELAYS_MS.length - 1)];
        await waitBackoffWithCountdown(delayMs, attempt, signal, onUpdate);
      }

      const reqAbort = new AbortController();
      let stallTimer: number | null = null;
      const resetStallTimer = () => {
        if (stallTimer !== null) window.clearTimeout(stallTimer);
        stallTimer = window.setTimeout(() => {
          reqAbort.abort(new Error('STALL_TIMEOUT'));
        }, DOWNLOAD_STALL_TIMEOUT_MS);
      };
      const onParentAbort = () => reqAbort.abort(new Error('CANCELLED'));
      signal.addEventListener('abort', onParentAbort, { once: true });

      try {
        await buffer.reset();
        resetStallTimer();
        const resp = await fetch(absoluteUrl, {
          method: 'GET',
          cache: 'no-store',
          signal: reqAbort.signal,
        });
        if (resp.status === 404 || resp.status === 410) {
          throw new Error('DOWNLOAD_EXPIRED');
        }
        if (!resp.ok) {
          if (!isRetryableHttpStatus(resp.status)) {
            throw new Error(`HTTP_${resp.status}`);
          }
          throw new Error(`RETRYABLE_HTTP_${resp.status}`);
        }
        const cl = Number(resp.headers.get('content-length') || 0);
        if (cl > 0) {
          totalBytes = cl;
          buffer.totalBytes = cl;
        }
        const reader = resp.body ? resp.body.getReader() : null;
        if (!reader) {
          const allBytes = new Uint8Array(await resp.arrayBuffer());
          totalBytes = allBytes.byteLength;
          buffer.totalBytes = totalBytes;
          await buffer.writeChunk(0, allBytes, 0, Math.max(0, totalBytes - 1));
          emitDownloadProgress();
          return;
        }

        let partBuf: Uint8Array[] = [];
        let partLen = 0;
        let idx = 0;
        let streamOffset = 0;

        const flushPart = async () => {
          if (partLen === 0) return;
          const merged = new Uint8Array(partLen);
          let off = 0;
          for (const p of partBuf) {
            merged.set(p, off);
            off += p.byteLength;
          }
          partBuf = [];
          partLen = 0;
          await buffer.writeChunk(idx, merged, streamOffset, streamOffset + merged.byteLength - 1);
          streamOffset += merged.byteLength;
          idx += 1;
          emitDownloadProgress();
        };

        try {
          while (true) {
            resetStallTimer();
            const { done, value } = await reader.read();
            if (done) break;
            if (signal.aborted) {
              await reader.cancel().catch(() => {});
              throw new Error('CANCELLED');
            }
            if (!value || value.byteLength === 0) continue;
            partBuf.push(value);
            partLen += value.byteLength;
            trackSpeed(value.byteLength);
            if (partLen >= chunkSizeBytes) {
              await flushPart();
            } else {
              emitDownloadProgress(streamOffset + partLen);
            }
          }
          await flushPart();
        } finally {
          try {
            reader.releaseLock();
          } catch {
            // ignore
          }
        }
        if (totalBytes <= 0) {
          totalBytes = buffer.bytesReceived;
          buffer.totalBytes = totalBytes;
        }
        return;
      } catch (err) {
        if (signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          throw new Error('CANCELLED');
        }
        lastError = err instanceof Error ? err : new Error('DOWNLOAD_FAILED');
        if (lastError.message === 'DOWNLOAD_EXPIRED' || lastError.message.startsWith('HTTP_')) {
          throw lastError;
        }
        if (attempt === DOWNLOAD_MAX_RETRY_ATTEMPTS) throw lastError;
      } finally {
        if (stallTimer !== null) window.clearTimeout(stallTimer);
        signal.removeEventListener('abort', onParentAbort);
      }
    }
    throw lastError || new Error('DOWNLOAD_FAILED');
  };

  try {
    // Unknown total size or Range unsupported → graceful single-stream chunked fallback
    if (totalBytes <= 0 || !supportsRange) {
      await fetchSingleFallbackStream();
    } else {
      const totalChunks = Math.ceil(totalBytes / chunkSizeBytes);
      let chunkIndex = 0;

      while (chunkIndex < totalChunks) {
        if (signal.aborted) throw new Error('CANCELLED');
        if (buffer.hasChunk(chunkIndex)) {
          chunkIndex += 1;
          continue;
        }

        const startByte = chunkIndex * chunkSizeBytes;
        const endByte = Math.min(totalBytes - 1, startByte + chunkSizeBytes - 1);
        let chunkSucceeded = false;
        let switchedToFullStream = false;

        for (let attempt = 0; attempt <= DOWNLOAD_MAX_RETRY_ATTEMPTS; attempt += 1) {
          if (signal.aborted) throw new Error('CANCELLED');
          if (attempt > 0) {
            const delayMs =
              DOWNLOAD_BACKOFF_DELAYS_MS[Math.min(attempt - 1, DOWNLOAD_BACKOFF_DELAYS_MS.length - 1)];
            await waitBackoffWithCountdown(delayMs, attempt, signal, onUpdate);
            if (typeof navigator !== 'undefined' && !navigator.onLine) {
              onUpdate({ isOnline: false });
              if (attempt === DOWNLOAD_MAX_RETRY_ATTEMPTS) {
                throw new Error('OFFLINE');
              }
              continue;
            }
            onUpdate({ phase: 'downloading', retryInSec: 0, isOnline: true });
          }

          const chunkAbort = new AbortController();
          let stallTimer: number | null = null;
          const resetStallTimer = () => {
            if (stallTimer !== null) window.clearTimeout(stallTimer);
            stallTimer = window.setTimeout(() => {
              chunkAbort.abort(new Error('STALL_TIMEOUT'));
            }, DOWNLOAD_STALL_TIMEOUT_MS);
          };
          const onParentAbort = () => chunkAbort.abort(new Error('CANCELLED'));
          signal.addEventListener('abort', onParentAbort, { once: true });

          try {
            resetStallTimer();
            const resp = await fetch(absoluteUrl, {
              method: 'GET',
              headers: {
                Range: `bytes=${startByte}-${endByte}`,
              },
              cache: 'no-store',
              signal: chunkAbort.signal,
            });

            if (resp.status === 404 || resp.status === 410) {
              throw new Error('DOWNLOAD_EXPIRED');
            }
            if (resp.status === 416) {
              // Stale range metadata: reset cleanly and restart via fallback stream
              supportsRange = false;
              await fetchSingleFallbackStream();
              switchedToFullStream = true;
              break;
            }
            if (!resp.ok) {
              if (!isRetryableHttpStatus(resp.status)) {
                throw new Error(`HTTP_${resp.status}`);
              }
              throw new Error(`RETRYABLE_HTTP_${resp.status}`);
            }

            const acceptRanges = (resp.headers.get('accept-ranges') || '').toLowerCase();
            if (resp.status === 200 || (resp.status !== 206 && !acceptRanges.includes('bytes'))) {
              // Server ignored Range header (no 206 Partial Content); read the full stream cleanly once
              supportsRange = false;
              await buffer.reset();
              const cl = Number(resp.headers.get('content-length') || 0);
              if (cl > 0) {
                totalBytes = cl;
                buffer.totalBytes = cl;
              }
              const fullBytes = await readStreamWithStallTimeout({
                resp,
                chunkAbort,
                resetStallTimer,
                signal,
                onBytes: (delta, soFar) => {
                  trackSpeed(delta);
                  emitDownloadProgress(soFar);
                },
              });
              totalBytes = fullBytes.byteLength;
              buffer.totalBytes = totalBytes;
              for (let off = 0, i = 0; off < fullBytes.byteLength; off += chunkSizeBytes, i += 1) {
                const slice = fullBytes.subarray(off, Math.min(off + chunkSizeBytes, fullBytes.byteLength));
                await buffer.writeChunk(i, slice, off, off + slice.byteLength - 1);
              }
              switchedToFullStream = true;
              break;
            }

            const rangeTotal = parseContentRangeTotal(resp.headers.get('content-range'));
            if (rangeTotal > 0 && rangeTotal !== totalBytes) {
              totalBytes = rangeTotal;
              buffer.totalBytes = rangeTotal;
            }

            const baseReceived = buffer.bytesReceived;
            const chunkBytes = await readStreamWithStallTimeout({
              resp,
              chunkAbort,
              resetStallTimer,
              signal,
              onBytes: (delta, chunkSoFar) => {
                trackSpeed(delta);
                emitDownloadProgress(baseReceived + chunkSoFar);
              },
            });

            if (chunkBytes.byteLength === 0) {
              throw new Error('EMPTY_CHUNK');
            }

            await buffer.writeChunk(chunkIndex, chunkBytes, startByte, startByte + chunkBytes.byteLength - 1);
            emitDownloadProgress();
            chunkSucceeded = true;
            break;
          } catch (err) {
            if (signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
              throw new Error('CANCELLED');
            }
            const errObj = err instanceof Error ? err : new Error('DOWNLOAD_FAILED');
            if (errObj.message === 'DOWNLOAD_EXPIRED' || errObj.message.startsWith('HTTP_')) {
              throw errObj;
            }
            if (attempt === DOWNLOAD_MAX_RETRY_ATTEMPTS) {
              throw errObj;
            }
          } finally {
            if (stallTimer !== null) window.clearTimeout(stallTimer);
            signal.removeEventListener('abort', onParentAbort);
          }
        }

        if (switchedToFullStream) break;
        if (!chunkSucceeded) throw new Error('DOWNLOAD_FAILED');
        chunkIndex += 1;
      }
    }

    // ── 100% BYTES RECEIVED -> STRICT TRANSITION TO "Processing / Saving Video..." ──
    const finalByteCount = Math.max(buffer.bytesReceived, totalBytes);
    onUpdate({
      phase: 'processing',
      processingSubstage: 'assembling',
      percent: 100,
      downloadedBytes: finalByteCount,
      totalBytes: finalByteCount,
      completedChunks: buffer.completedCount,
      totalChunks: buffer.totalChunks,
      completedChunkIndices: buffer.completedChunkIndices,
      speedBytesPerSec: 0,
      retryInSec: 0,
    });
    notifier.emitProcessing(title);

    // Yield one frame so the indeterminate gold spinner paints cleanly before Blob assembly
    await new Promise((resolve) => window.setTimeout(resolve, 40));

    await withSafetyTimeout(
      async () => {
        const finalBlob = await buffer.assembleBlob('video/mp4');
        if (finalBlob && finalBlob.size >= 1024) {
          triggerBlobSave(finalBlob, job.fileName);
        } else {
          triggerDirectUrlSave(absoluteUrl, job.fileName);
        }
      },
      FINALIZE_SAFETY_TIMEOUT_MS,
      'FINALIZE_SAFETY_TIMEOUT',
      signal
    );

    // Immediately purge temporary IndexedDB & memory buffers
    await buffer.dispose();

    onUpdate({
      phase: 'complete',
      processingSubstage: undefined,
      percent: 100,
      downloadedBytes: finalByteCount,
      totalBytes: finalByteCount,
      speedBytesPerSec: 0,
      savedLocally: true,
    });
    notifier.emitComplete(title, finalByteCount);

    return { savedLocally: true, transport: 'stream' };
  } catch (err) {
    if (signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
      await buffer.dispose();
      notifier.emitCancelled(title);
      throw new Error('CANCELLED');
    }
    const code = err instanceof Error ? err.message : 'DOWNLOAD_FAILED';
    if (code === 'DOWNLOAD_EXPIRED') {
      await buffer.dispose();
    }
    notifier.emitError(
      code === 'FINALIZE_SAFETY_TIMEOUT'
        ? 'Saving the video timed out. Tap Retry or save the recorded file directly.'
        : 'Connection interrupted. Tap Retry to resume your 9:16 video.'
    );
    throw err instanceof Error ? err : new Error('DOWNLOAD_FAILED');
  }
}

async function waitBackoffWithCountdown(
  delayMs: number,
  attempt: number,
  signal: AbortSignal,
  onUpdate: (patch: Partial<VideoDownloadState>) => void
): Promise<void> {
  let remainingSec = Math.max(1, Math.ceil(delayMs / 1000));
  onUpdate({
    phase: 'retrying',
    attempt,
    maxAttempts: DOWNLOAD_MAX_RETRY_ATTEMPTS,
    retryInSec: remainingSec,
    speedBytesPerSec: 0,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  });

  const countdown = window.setInterval(() => {
    remainingSec = Math.max(0, remainingSec - 1);
    onUpdate({ retryInSec: remainingSec });
  }, 1000);
  try {
    await waitWithAbortAndOnline(delayMs, signal);
  } finally {
    window.clearInterval(countdown);
  }
}
