/**
 * Strict Per-Device Download Status Store (LOCAL ONLY — NEVER synced to Firestore/Cloud).
 * Persists video download status strictly on the current device using IndexedDB
 * with synchronous localStorage mirror/fallback so cards reliably show:
 *   not_downloaded (play/download icon) -> downloading (progress ring %) -> downloaded (green tick ✓)
 * Downloading on Device A NEVER marks the video downloaded on Device B.
 */

export type DeviceDownloadState = 'not_downloaded' | 'downloading' | 'downloaded';

export interface PerDeviceDownloadRecord {
  videoId: string;
  deviceId: string;
  status: DeviceDownloadState;
  progressPct: number;
  downloadedAt?: number;
  fileSizeBytes?: number;
}

const DEVICE_ID_KEY = 'noorframe_device_id_v1';
const LOCAL_INDEX_KEY = 'noorframe_per_device_downloads_v1';
const LEGACY_DOWNLOADED_KEY = 'urdu_poetry_video_downloaded_v2';

const IDB_NAME = 'noorframe_device_downloads_db';
const IDB_VERSION = 1;
const IDB_STORE = 'download_status';

let cachedDeviceId: string | null = null;
let cachedRecords: Map<string, PerDeviceDownloadRecord> | null = null;
const listeners = new Set<(records: Map<string, PerDeviceDownloadRecord>) => void>();

export function getLocalDeviceId(): string {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing && existing.length >= 8) {
      cachedDeviceId = existing;
      return existing;
    }
    const generated = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(DEVICE_ID_KEY, generated);
    cachedDeviceId = generated;
    return generated;
  } catch {
    cachedDeviceId = `ephemeral_${Math.random().toString(36).slice(2, 10)}`;
    return cachedDeviceId;
  }
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'videoId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function notifyListeners(): void {
  if (!cachedRecords) return;
  const snapshot = new Map(cachedRecords);
  for (const cb of listeners) {
    try {
      cb(snapshot);
    } catch {
      // keep notifying other listeners
    }
  }
}

function persistLocalStorageMirror(map: Map<string, PerDeviceDownloadRecord>): void {
  try {
    const serialized: PerDeviceDownloadRecord[] = [];
    const downloadedIds: string[] = [];
    for (const rec of map.values()) {
      if (rec.status === 'downloaded') {
        serialized.push(rec);
        downloadedIds.push(rec.videoId);
      }
    }
    window.localStorage.setItem(LOCAL_INDEX_KEY, JSON.stringify(serialized));
    window.localStorage.setItem(LEGACY_DOWNLOADED_KEY, JSON.stringify(downloadedIds));
  } catch {
    // ignore storage quota errors
  }
}

async function putIdbRecord(record: PerDeviceDownloadRecord): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function deleteIdbRecord(videoId: string): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(videoId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function loadPerDeviceDownloadsSync(): Map<string, PerDeviceDownloadRecord> {
  if (cachedRecords) return new Map(cachedRecords);
  const deviceId = getLocalDeviceId();
  const map = new Map<string, PerDeviceDownloadRecord>();

  try {
    const raw = window.localStorage.getItem(LOCAL_INDEX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (
            item &&
            typeof item === 'object' &&
            typeof (item as PerDeviceDownloadRecord).videoId === 'string' &&
            (item as PerDeviceDownloadRecord).status === 'downloaded'
          ) {
            const rec = item as PerDeviceDownloadRecord;
            if (!rec.deviceId || rec.deviceId === deviceId) {
              map.set(rec.videoId, { ...rec, deviceId, progressPct: 100 });
            }
          }
        }
      }
    }

    // Migrate any legacy per-device downloaded IDs seamlessly
    const legacyRaw = window.localStorage.getItem(LEGACY_DOWNLOADED_KEY);
    if (legacyRaw) {
      const legacyIds = JSON.parse(legacyRaw) as unknown;
      if (Array.isArray(legacyIds)) {
        for (const id of legacyIds) {
          if (typeof id === 'string' && id && !map.has(id)) {
            map.set(id, {
              videoId: id,
              deviceId,
              status: 'downloaded',
              progressPct: 100,
              downloadedAt: Date.now(),
            });
          }
        }
      }
    }
  } catch {
    // ignore corrupted local storage
  }

  cachedRecords = map;
  return new Map(map);
}

export async function hydratePerDeviceDownloadsFromIdb(): Promise<Map<string, PerDeviceDownloadRecord>> {
  const base = loadPerDeviceDownloadsSync();
  const deviceId = getLocalDeviceId();
  const db = await openDb();
  if (!db) return base;

  const idbItems = await new Promise<PerDeviceDownloadRecord[]>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve((req.result as PerDeviceDownloadRecord[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });

  let changed = false;
  for (const rec of idbItems) {
    if (rec && rec.videoId && rec.status === 'downloaded' && (!rec.deviceId || rec.deviceId === deviceId)) {
      if (!base.has(rec.videoId)) {
        base.set(rec.videoId, { ...rec, deviceId, progressPct: 100 });
        changed = true;
      }
    }
  }

  if (changed) {
    cachedRecords = base;
    persistLocalStorageMirror(base);
    notifyListeners();
  }
  return new Map(base);
}

export function subscribePerDeviceDownloads(
  cb: (records: Map<string, PerDeviceDownloadRecord>) => void
): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function setDeviceDownloadProgress(videoId: string, progressPct: number): void {
  if (!videoId) return;
  const map = cachedRecords ?? loadPerDeviceDownloadsSync();
  const existing = map.get(videoId);
  if (existing?.status === 'downloaded' && progressPct >= 100) return;

  map.set(videoId, {
    videoId,
    deviceId: getLocalDeviceId(),
    status: 'downloading',
    progressPct: Math.max(0, Math.min(99, Math.round(progressPct))),
  });
  cachedRecords = map;
  notifyListeners();
}

export function clearDeviceDownloadingState(videoId: string): void {
  if (!videoId) return;
  const map = cachedRecords ?? loadPerDeviceDownloadsSync();
  const existing = map.get(videoId);
  if (existing && existing.status === 'downloading') {
    map.delete(videoId);
    cachedRecords = map;
    notifyListeners();
  }
}

export async function markVideoDownloadedOnThisDevice(
  videoId: string,
  fileSizeBytes?: number
): Promise<void> {
  if (!videoId) return;
  const map = cachedRecords ?? loadPerDeviceDownloadsSync();
  const record: PerDeviceDownloadRecord = {
    videoId,
    deviceId: getLocalDeviceId(),
    status: 'downloaded',
    progressPct: 100,
    downloadedAt: Date.now(),
    ...(typeof fileSizeBytes === 'number' && fileSizeBytes > 0 ? { fileSizeBytes } : {}),
  };
  map.set(videoId, record);
  cachedRecords = map;
  persistLocalStorageMirror(map);
  notifyListeners();
  await putIdbRecord(record);
}

export async function removeVideoDownloadFromThisDevice(videoId: string): Promise<void> {
  if (!videoId) return;
  const map = cachedRecords ?? loadPerDeviceDownloadsSync();
  map.delete(videoId);
  cachedRecords = map;
  persistLocalStorageMirror(map);
  notifyListeners();
  await deleteIdbRecord(videoId);
}
