/**
 * Private browser-local IndexedDB store for user-recorded and uploaded human
 * voice takes. Recordings never leave the user's device and persist across
 * page reloads.
 */

export type VoiceTakeSource = 'recorded' | 'uploaded';

export interface VoiceTakeRecord {
  key: string; // `${storyId}:${lang}:${sceneIndex}:${lineIndex}` or `${storyId}:${lang}:full`
  storyId: string;
  lang: string;
  kind: 'line' | 'full';
  sceneIndex?: number;
  lineIndex?: number;
  speakerId?: string;
  source: VoiceTakeSource;
  mimeType: string;
  durationSec: number;
  fileName?: string;
  blob: Blob;
  updatedAt: number;
}

const DB_NAME = 'muawineen_nasihat_voices_v1';
const DB_VERSION = 1;
const STORE_NAME = 'voice_takes';

function openVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('INDEXEDDB_UNAVAILABLE'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
        store.createIndex('by_story_lang', ['storyId', 'lang'], { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('INDEXEDDB_OPEN_FAILED'));
  });
}

export function makeLineTakeKey(
  storyId: string,
  lang: string,
  sceneIndex: number,
  lineIndex: number
): string {
  return `${storyId}:${lang}:${sceneIndex}:${lineIndex}`;
}

export function makeFullTakeKey(storyId: string, lang: string): string {
  return `${storyId}:${lang}:full`;
}

export async function saveVoiceTake(record: VoiceTakeRecord): Promise<void> {
  const db = await openVoiceDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('VOICE_SAVE_FAILED'));
    };
  });
}

export async function getStoryVoiceTakes(
  storyId: string,
  lang: string
): Promise<Map<string, VoiceTakeRecord>> {
  const result = new Map<string, VoiceTakeRecord>();
  try {
    const db = await openVoiceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const idx = tx.objectStore(STORE_NAME).index('by_story_lang');
      const req = idx.getAll([storyId, lang]);
      req.onsuccess = () => {
        const rows = (req.result || []) as VoiceTakeRecord[];
        for (const row of rows) {
          result.set(row.key, row);
        }
        resolve();
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    // Gracefully return empty map if IndexedDB is blocked
  }
  return result;
}

export async function deleteVoiceTake(key: string): Promise<void> {
  const db = await openVoiceDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('VOICE_DELETE_FAILED'));
    };
  });
}

export async function clearStoryVoiceTakes(storyId: string, lang: string): Promise<void> {
  const map = await getStoryVoiceTakes(storyId, lang);
  if (map.size === 0) return;
  const db = await openVoiceDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    map.forEach((_, key) => store.delete(key));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('VOICE_CLEAR_FAILED'));
    };
  });
}

export async function measureAudioBlobDuration(blob: Blob): Promise<number> {
  try {
    const arr = await blob.arrayBuffer();
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtxCtor();
    try {
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      return Number(Math.max(0.1, decoded.duration).toFixed(2));
    } finally {
      void ctx.close().catch(() => {});
    }
  } catch {
    return 0;
  }
}
