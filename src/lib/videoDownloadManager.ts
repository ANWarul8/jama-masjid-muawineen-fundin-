import type { FinalizedVideoJob } from './urduPoetryVideoEngine';
import './apkConfig';

export type VideoDownloadPhase =
  | 'idle'
  | 'preparing'
  | 'recording'
  | 'uploading'
  | 'processing'
  | 'downloading'
  | 'retrying'
  | 'saving'
  | 'complete'
  | 'error'
  | 'cancelled';

export type VideoDownloadTransport = 'android' | 'background-fetch' | 'stream';

export interface VideoDownloadState {
  phase: VideoDownloadPhase;
  transport: VideoDownloadTransport;
  videoId: string;
  title: string;
  poetLabel: string;
  aspect: '9:16' | '16:9';
  previewDataUrl: string | null;
  fileName: string;
  job: FinalizedVideoJob | null;
  /** 0..100 smooth overall progress for the current stage */
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
  speedBytesPerSec: number;
  uploadDoneBytes?: number;
  uploadTotalBytes?: number;
  encodePercent?: number;
  rawFallbackAvailable?: boolean;
  currentSec: number;
  totalSec: number;
  completedSegments: number;
  totalSegments: number;
  attempt: number;
  maxAttempts: number;
  retryInSec: number;
  isOnline: boolean;
  errorCode: string | null;
  errorMessage: string | null;
  minimized: boolean;
  /** Keep downloadUrl ready for "Open / Save Again" while 30-min cache lasts */
  savedLocally: boolean;
  androidDownloadId: string | null;
  notificationPermission: NotificationPermission | 'unsupported';
}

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

const CHUNK_DB_NAME = 'muawineen-video-chunks-v1';
const CHUNK_STORE_NAME = 'chunks';
const META_STORE_NAME = 'meta';
const VIDEO_BG_CACHE_NAME = 'muawineen-video-downloads-v1';
const MAX_RETRY_ATTEMPTS = 3;
const CHUNK_STALL_TIMEOUT_MS = 28_000;
const RETRY_DELAYS_MS = [1500, 3000, 6000];

interface StoredChunkRecord {
  key: string;
  jobId: string;
  index: number;
  bytes: ArrayBuffer;
}

interface StoredMetaRecord {
  jobId: string;
  downloadedBytes: number;
  totalBytes: number;
  chunkCount: number;
  updatedAt: number;
}

function openChunkDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IDB_UNAVAILABLE'));
      return;
    }
    const req = indexedDB.open(CHUNK_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(CHUNK_STORE_NAME)) {
        const store = db.createObjectStore(CHUNK_STORE_NAME, { keyPath: 'key' });
        store.createIndex('by_jobId', 'jobId', { unique: false });
      }
      if (!db.objectStoreNames.contains(META_STORE_NAME)) {
        db.createObjectStore(META_STORE_NAME, { keyPath: 'jobId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IDB_OPEN_ERROR'));
  });
}

async function putChunkToIdb(jobId: string, index: number, chunk: Uint8Array, totalBytes: number, downloadedBytes: number): Promise<void> {
  try {
    const db = await openChunkDb();
    const copy = chunk.slice().buffer;
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([CHUNK_STORE_NAME, META_STORE_NAME], 'readwrite');
      const chunkStore = tx.objectStore(CHUNK_STORE_NAME);
      const metaStore = tx.objectStore(META_STORE_NAME);
      const rec: StoredChunkRecord = {
        key: `${jobId}:${String(index).padStart(8, '0')}`,
        jobId,
        index,
        bytes: copy,
      };
      const meta: StoredMetaRecord = {
        jobId,
        downloadedBytes,
        totalBytes,
        chunkCount: index + 1,
        updatedAt: Date.now(),
      };
      chunkStore.put(rec);
      metaStore.put(meta);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('IDB_WRITE_ERROR'));
      };
    });
  } catch {
    // Non-fatal fallback handled by caller memory tracker if IDB quota is unavailable
  }
}

async function getChunkMetaFromIdb(jobId: string): Promise<StoredMetaRecord | null> {
  try {
    const db = await openChunkDb();
    return await new Promise<StoredMetaRecord | null>((resolve) => {
      const tx = db.transaction(META_STORE_NAME, 'readonly');
      const req = tx.objectStore(META_STORE_NAME).get(jobId);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredMetaRecord | undefined) || null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

async function assembleBlobFromIdb(jobId: string, mimeType = 'video/mp4'): Promise<Blob | null> {
  try {
    const db = await openChunkDb();
    const records = await new Promise<StoredChunkRecord[]>((resolve, reject) => {
      const tx = db.transaction(CHUNK_STORE_NAME, 'readonly');
      const idx = tx.objectStore(CHUNK_STORE_NAME).index('by_jobId');
      const req = idx.getAll(IDBKeyRange.only(jobId));
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredChunkRecord[]) || []);
      };
      req.onerror = () => {
        db.close();
        reject(req.error || new Error('IDB_READ_ERROR'));
      };
    });
    if (!records.length) return null;
    records.sort((a, b) => a.index - b.index);
    const parts: BlobPart[] = records.map((r) => new Uint8Array(r.bytes));
    return new Blob(parts, { type: mimeType });
  } catch {
    return null;
  }
}

export async function clearVideoChunks(jobId: string): Promise<void> {
  if (!jobId) return;
  try {
    const db = await openChunkDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction([CHUNK_STORE_NAME, META_STORE_NAME], 'readwrite');
      const chunkStore = tx.objectStore(CHUNK_STORE_NAME);
      const idx = chunkStore.index('by_jobId');
      const keysReq = idx.getAllKeys(IDBKeyRange.only(jobId));
      keysReq.onsuccess = () => {
        const keys = keysReq.result || [];
        for (const k of keys) chunkStore.delete(k);
        tx.objectStore(META_STORE_NAME).delete(jobId);
      };
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    // ignore cleanup failure
  }
}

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
  // Keep URL alive 60s so Android download managers finish saving full MP4 files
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

export async function sendDownloadNotification(payload: {
  id: string;
  status: 'downloading' | 'complete' | 'error';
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
      const notifOpts: NotificationOptions & { renotify?: boolean } = {
        body: payload.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `video-dl-${payload.id}`,
        silent: payload.status === 'downloading',
        renotify: payload.status !== 'downloading',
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
    // Non-fatal: notifications are enhancement only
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

function toAbsoluteUrl(relativeOrAbsolute: string): string {
  if (/^https?:\/\//i.test(relativeOrAbsolute)) return relativeOrAbsolute;
  return new URL(relativeOrAbsolute, window.location.origin).toString();
}

export interface StartResilientDownloadOptions {
  job: FinalizedVideoJob;
  title: string;
  onUpdate: (patch: Partial<VideoDownloadState>) => void;
  signal: AbortSignal;
}

export interface ActiveDownloadController {
  transport: VideoDownloadTransport;
  cancel: () => Promise<void>;
  promise: Promise<{ savedLocally: boolean; transport: VideoDownloadTransport }>;
}

/**
 * Starts the best available background-safe download transport for a finalized
 * 9:16 video job:
 *   1. Native Android APK DownloadManager bridge (when running in APK WebView)
 *   2. Service Worker Background Fetch API (when supported by PWA browser)
 *   3. Chunked Streaming Fetch + ReadableStream + IndexedDB buffer + HTTP Range resume
 */
export function startResilientVideoDownload(
  options: StartResilientDownloadOptions
): ActiveDownloadController {
  const { job, title, onUpdate, signal } = options;
  const absoluteUrl = toAbsoluteUrl(job.downloadUrl);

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
            androidDownloadId,
            downloadedBytes: 0,
            totalBytes: job.sizeBytes,
            percent: 0,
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
                isFinal?: boolean;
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

              const pct = total > 0 ? Math.min(99, Math.round((downloaded / total) * 100)) : 0;

              if (ev.status === 'complete') {
                cleanupAndroid?.();
                onUpdate({
                  phase: 'complete',
                  percent: 100,
                  downloadedBytes: total,
                  totalBytes: total,
                  speedBytesPerSec: 0,
                  savedLocally: true,
                });
                void sendDownloadNotification({
                  id: job.jobId,
                  status: 'complete',
                  title: 'Download Complete – Tap to open',
                  body: `${title} (${formatBytes(total)})`,
                  fileName: job.fileName,
                });
                resolve({ savedLocally: true, transport: 'android' });
                return;
              }

              if (ev.status === 'error') {
                cleanupAndroid?.();
                void sendDownloadNotification({
                  id: job.jobId,
                  status: 'error',
                  title: 'Video Download Interrupted',
                  body: `Error ${ev.reason || ''}. Tap to retry.`.trim(),
                  fileName: job.fileName,
                });
                reject(new Error('ANDROID_DOWNLOAD_FAILED'));
                return;
              }

              onUpdate({
                phase: pct >= 94 ? 'saving' : 'downloading',
                percent: pct,
                downloadedBytes: downloaded,
                totalBytes: total,
                speedBytesPerSec: speed,
              });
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
      },
      promise,
    };
  }

  // ── 2. SERVICE WORKER BACKGROUND FETCH (with automatic fallback to Streaming) ──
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
          downloadedBytes: 0,
          totalBytes: job.sizeBytes,
          percent: 0,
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
              const pct = total > 0 ? Math.min(99, Math.round((downloaded / total) * 100)) : 0;
              onUpdate({
                phase: pct >= 94 ? 'saving' : 'downloading',
                percent: pct,
                downloadedBytes: downloaded,
                totalBytes: total,
                speedBytesPerSec: speed,
              });
            };

            const onSwMessage = async (event: MessageEvent) => {
              const data = event.data;
              if (!data || data.id !== bgId || settled) return;

              if (data.type === 'VIDEO_BG_FETCH_SUCCESS') {
                settled = true;
                cleanup();
                onUpdate({
                  phase: 'saving',
                  percent: 98,
                  downloadedBytes: job.sizeBytes,
                  totalBytes: job.sizeBytes,
                  speedBytesPerSec: 0,
                });
                try {
                  const cache = await caches.open(data.cacheName || VIDEO_BG_CACHE_NAME);
                  const cachedResp = await cache.match(absoluteUrl);
                  if (cachedResp) {
                    const blob = await cachedResp.blob();
                    triggerBlobSave(blob, job.fileName);
                    await cache.delete(absoluteUrl).catch(() => {});
                  } else {
                    triggerDirectUrlSave(absoluteUrl, job.fileName);
                  }
                } catch {
                  triggerDirectUrlSave(absoluteUrl, job.fileName);
                }
                onUpdate({
                  phase: 'complete',
                  percent: 100,
                  downloadedBytes: job.sizeBytes,
                  totalBytes: job.sizeBytes,
                  speedBytesPerSec: 0,
                  savedLocally: true,
                });
                resolve({ savedLocally: true, transport: 'background-fetch' });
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
                reject(new Error('CANCELLED'));
              }
            };

            const onAbort = () => {
              if (settled) return;
              settled = true;
              cleanup();
              void reg.abort().catch(() => {});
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
        // Gracefully fall through to chunked streaming with Range resume
        activeBgReg = null;
      }
    }

    // ── 3. STREAMING FETCH + READABLESTREAM + IDB CHUNKS + RANGE AUTO-RETRY ──
    return await runChunkedStreamingDownload({ job, title, absoluteUrl, onUpdate, signal });
  };

  return {
    transport: 'stream',
    cancel: async () => {
      if (activeBgReg) {
        await activeBgReg.abort().catch(() => {});
        activeBgReg = null;
      }
      await clearVideoChunks(job.jobId);
      await closeDownloadNotification(job.jobId);
    },
    promise: runStreamOrBgFetch(),
  };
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

async function runChunkedStreamingDownload(options: {
  job: FinalizedVideoJob;
  title: string;
  absoluteUrl: string;
  onUpdate: (patch: Partial<VideoDownloadState>) => void;
  signal: AbortSignal;
}): Promise<{ savedLocally: boolean; transport: VideoDownloadTransport }> {
  const { job, title, absoluteUrl, onUpdate, signal } = options;

  onUpdate({
    transport: 'stream',
    phase: 'downloading',
    downloadedBytes: 0,
    totalBytes: job.sizeBytes,
    attempt: 0,
    maxAttempts: MAX_RETRY_ATTEMPTS,
  });

  // Check if any chunks were already cached for a resumable retry
  const existingMeta = await getChunkMetaFromIdb(job.jobId);
  let downloadedBytes = existingMeta && existingMeta.downloadedBytes < job.sizeBytes ? existingMeta.downloadedBytes : 0;
  let chunkIndex = existingMeta && downloadedBytes > 0 ? existingMeta.chunkCount : 0;
  let totalBytes = job.sizeBytes;
  // In-memory backup only used when IndexedDB is unavailable (e.g., strict private mode)
  let fallbackChunks: BlobPart[] | null = null;

  let lastNotifWall = 0;
  let lastNotifPct = -1;

  for (let attempt = 0; attempt <= MAX_RETRY_ATTEMPTS; attempt += 1) {
    if (signal.aborted) {
      await clearVideoChunks(job.jobId);
      throw new Error('CANCELLED');
    }

    if (attempt > 0) {
      const delayMs = RETRY_DELAYS_MS[Math.min(attempt - 1, RETRY_DELAYS_MS.length - 1)];
      let remainingSec = Math.max(1, Math.ceil(delayMs / 1000));
      onUpdate({
        phase: 'retrying',
        attempt,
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

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        onUpdate({ isOnline: false });
        if (attempt === MAX_RETRY_ATTEMPTS) {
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
      }, CHUNK_STALL_TIMEOUT_MS);
    };
    const onParentAbort = () => chunkAbort.abort(new Error('CANCELLED'));
    signal.addEventListener('abort', onParentAbort, { once: true });

    try {
      const headers: Record<string, string> = {};
      if (downloadedBytes > 0 && job.supportsRange) {
        headers.Range = `bytes=${downloadedBytes}-`;
      }

      resetStallTimer();
      const resp = await fetch(absoluteUrl, {
        method: 'GET',
        headers,
        cache: 'no-store',
        signal: chunkAbort.signal,
      });

      if (resp.status === 404 || resp.status === 410) {
        await clearVideoChunks(job.jobId);
        throw new Error('DOWNLOAD_EXPIRED');
      }
      if (resp.status === 416) {
        // Range past end or stale partial buffer: clear and restart cleanly once
        await clearVideoChunks(job.jobId);
        downloadedBytes = 0;
        chunkIndex = 0;
        fallbackChunks = null;
        continue;
      }
      if (!resp.ok) {
        throw new Error(`HTTP_${resp.status}`);
      }

      if (resp.status === 200 && downloadedBytes > 0) {
        // Server returned full file instead of 206 partial content; reset buffer cleanly
        await clearVideoChunks(job.jobId);
        downloadedBytes = 0;
        chunkIndex = 0;
        fallbackChunks = null;
      }

      const contentLength = Number(resp.headers.get('content-length') || 0);
      if (resp.status === 200 && contentLength > 0) {
        totalBytes = contentLength;
      } else if (resp.status === 206) {
        const rangeHeader = resp.headers.get('content-range') || '';
        const totalMatch = /\/(\d+)$/.exec(rangeHeader);
        if (totalMatch) {
          totalBytes = Number(totalMatch[1]);
        }
      }

      if (!resp.body) {
        // Fallback when ReadableStream is unavailable
        const blob = await resp.blob();
        onUpdate({
          phase: 'saving',
          percent: 97,
          downloadedBytes: blob.size,
          totalBytes: blob.size,
          speedBytesPerSec: 0,
        });
        triggerBlobSave(blob, job.fileName);
        await clearVideoChunks(job.jobId);
        onUpdate({
          phase: 'complete',
          percent: 100,
          downloadedBytes: blob.size,
          totalBytes: blob.size,
          speedBytesPerSec: 0,
          savedLocally: true,
        });
        void sendDownloadNotification({
          id: job.jobId,
          status: 'complete',
          title: 'Download Complete – Tap to open',
          body: `${title} (${formatBytes(blob.size)})`,
          fileName: job.fileName,
        });
        return { savedLocally: true, transport: 'stream' };
      }

      const reader = resp.body.getReader();
      let speedWindowBytes = 0;
      let speedWindowStart = performance.now();
      let lastUiUpdate = 0;
      let currentSpeed = 0;
      let pendingBatchParts: Uint8Array[] = [];
      let pendingBatchLen = 0;
      const FLUSH_BATCH_BYTES = 512 * 1024; // 512 KB chunk writes keep IDB super fast

      const flushPendingBatch = async () => {
        if (pendingBatchLen === 0) return;
        const merged = new Uint8Array(pendingBatchLen);
        let offset = 0;
        for (const p of pendingBatchParts) {
          merged.set(p, offset);
          offset += p.byteLength;
        }
        pendingBatchParts = [];
        pendingBatchLen = 0;

        if (fallbackChunks) {
          fallbackChunks.push(merged);
        } else {
          try {
            await putChunkToIdb(job.jobId, chunkIndex, merged, totalBytes, downloadedBytes);
          } catch {
            fallbackChunks = [merged];
          }
        }
        chunkIndex += 1;
      };

      while (true) {
        resetStallTimer();
        const { done, value } = await reader.read();
        if (done) break;
        if (signal.aborted) {
          await reader.cancel().catch(() => {});
          throw new Error('CANCELLED');
        }
        if (!value || value.byteLength === 0) continue;

        downloadedBytes += value.byteLength;
        speedWindowBytes += value.byteLength;
        pendingBatchParts.push(value);
        pendingBatchLen += value.byteLength;

        if (pendingBatchLen >= FLUSH_BATCH_BYTES) {
          await flushPendingBatch();
        }

        const now = performance.now();
        if (now - speedWindowStart >= 600) {
          currentSpeed = speedWindowBytes / ((now - speedWindowStart) / 1000);
          speedWindowBytes = 0;
          speedWindowStart = now;
        }

        if (now - lastUiUpdate >= 160) {
          lastUiUpdate = now;
          const pct =
            totalBytes > 0 ? Math.min(96, Math.round((downloadedBytes / totalBytes) * 100)) : 50;
          onUpdate({
            phase: pct >= 94 ? 'saving' : 'downloading',
            percent: pct,
            downloadedBytes,
            totalBytes: Math.max(totalBytes, downloadedBytes),
            speedBytesPerSec: currentSpeed,
          });

          // Throttled live background notification (at most every 2s or +10%)
          if (now - lastNotifWall >= 2000 && pct >= lastNotifPct + 8) {
            lastNotifWall = now;
            lastNotifPct = pct;
            void sendDownloadNotification({
              id: job.jobId,
              status: 'downloading',
              title: `Downloading Video · ${pct}%`,
              body: `${formatBytes(downloadedBytes)} / ${formatBytes(totalBytes)} · ${formatSpeed(currentSpeed)}`,
              fileName: job.fileName,
            });
          }
        }
      }

      await flushPendingBatch();

      // Distinct client-side assembly/saving state (prevents perceived 94% freeze)
      onUpdate({
        phase: 'saving',
        percent: 98,
        downloadedBytes,
        totalBytes: Math.max(totalBytes, downloadedBytes),
        speedBytesPerSec: 0,
      });

      // Yield briefly so the spinner animates smoothly before Blob assembly
      await new Promise((resolve) => window.setTimeout(resolve, 60));

      let finalBlob: Blob | null = null;
      const bufferedFallback = fallbackChunks as BlobPart[] | null;
      if (bufferedFallback && bufferedFallback.length > 0) {
        finalBlob = new Blob(bufferedFallback, { type: 'video/mp4' });
        fallbackChunks = null;
      } else {
        finalBlob = await assembleBlobFromIdb(job.jobId, 'video/mp4');
      }

      if (finalBlob && finalBlob.size >= 1024) {
        triggerBlobSave(finalBlob, job.fileName);
        finalBlob = null;
      } else {
        triggerDirectUrlSave(absoluteUrl, job.fileName);
      }

      // Immediately purge temporary IndexedDB chunks to free mobile storage/RAM
      await clearVideoChunks(job.jobId);

      onUpdate({
        phase: 'complete',
        percent: 100,
        downloadedBytes: Math.max(downloadedBytes, totalBytes),
        totalBytes: Math.max(downloadedBytes, totalBytes),
        speedBytesPerSec: 0,
        savedLocally: true,
      });

      void sendDownloadNotification({
        id: job.jobId,
        status: 'complete',
        title: 'Download Complete – Tap to open',
        body: `${title} (${formatBytes(Math.max(downloadedBytes, totalBytes))})`,
        fileName: job.fileName,
      });

      return { savedLocally: true, transport: 'stream' };
    } catch (err) {
      if (signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
        await clearVideoChunks(job.jobId);
        await closeDownloadNotification(job.jobId);
        throw new Error('CANCELLED');
      }
      if (err instanceof Error && err.message === 'DOWNLOAD_EXPIRED') {
        throw err;
      }
      if (attempt === MAX_RETRY_ATTEMPTS) {
        void sendDownloadNotification({
          id: job.jobId,
          status: 'error',
          title: 'Video Download Failed',
          body: 'Connection interrupted. Tap Retry to resume your 9:16 video.',
          fileName: job.fileName,
        });
        throw err instanceof Error ? err : new Error('DOWNLOAD_FAILED');
      }
    } finally {
      if (stallTimer !== null) window.clearTimeout(stallTimer);
      signal.removeEventListener('abort', onParentAbort);
    }
  }

  throw new Error('DOWNLOAD_FAILED');
}
