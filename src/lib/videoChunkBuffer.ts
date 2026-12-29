import type { VideoChunkStorageMode } from './videoDownloadTypes';

const CHUNK_DB_NAME = 'muawineen-video-chunks-v2';
const CHUNK_STORE_NAME = 'chunks';
const META_STORE_NAME = 'meta';

export interface StoredChunkRecord {
  key: string;
  jobId: string;
  index: number;
  startByte: number;
  endByte: number;
  bytes: ArrayBuffer;
}

export interface StoredChunkMeta {
  jobId: string;
  bytesReceived: number;
  totalBytes: number;
  chunkSizeBytes: number;
  completedChunkIndices: number[];
  updatedAt: number;
}

function makeChunkKey(jobId: string, index: number): string {
  return `${jobId}:${String(index).padStart(8, '0')}`;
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

/**
 * Deterministic 1–2 MB binary chunk buffer backed by IndexedDB with automatic
 * in-memory Blob parts array fallback when IndexedDB is unavailable or quota-limited.
 */
export class VideoChunkBuffer {
  readonly jobId: string;
  readonly chunkSizeBytes: number;
  totalBytes: number;
  bytesReceived = 0;
  storageMode: VideoChunkStorageMode = 'indexeddb';

  private completedSet = new Set<number>();
  private memoryChunks = new Map<number, Uint8Array>();

  constructor(jobId: string, totalBytes: number, chunkSizeBytes: number) {
    this.jobId = jobId;
    this.totalBytes = Math.max(0, totalBytes);
    this.chunkSizeBytes = Math.max(256 * 1024, chunkSizeBytes);
  }

  get completedChunkIndices(): number[] {
    return Array.from(this.completedSet).sort((a, b) => a - b);
  }

  get completedCount(): number {
    return this.completedSet.size;
  }

  get totalChunks(): number {
    if (this.totalBytes <= 0) return 0;
    return Math.ceil(this.totalBytes / this.chunkSizeBytes);
  }

  hasChunk(index: number): boolean {
    return this.completedSet.has(index);
  }

  /** Restores previously persisted chunk metadata so Range retries resume at exact byte offset. */
  async restore(): Promise<StoredChunkMeta | null> {
    try {
      const db = await openChunkDb();
      const meta = await new Promise<StoredChunkMeta | null>((resolve) => {
        const tx = db.transaction(META_STORE_NAME, 'readonly');
        const req = tx.objectStore(META_STORE_NAME).get(this.jobId);
        req.onsuccess = () => {
          db.close();
          resolve((req.result as StoredChunkMeta | undefined) || null);
        };
        req.onerror = () => {
          db.close();
          resolve(null);
        };
      });
      if (
        meta &&
        meta.chunkSizeBytes === this.chunkSizeBytes &&
        meta.bytesReceived > 0 &&
        meta.bytesReceived <= (this.totalBytes > 0 ? this.totalBytes : Number.MAX_SAFE_INTEGER)
      ) {
        this.bytesReceived = meta.bytesReceived;
        if (meta.totalBytes > 0) this.totalBytes = meta.totalBytes;
        this.completedSet = new Set(Array.isArray(meta.completedChunkIndices) ? meta.completedChunkIndices : []);
        this.storageMode = 'indexeddb';
        return meta;
      }
      return null;
    } catch {
      this.storageMode = 'memory-fallback';
      return null;
    }
  }

  /** Writes a single verified binary chunk and updates deterministic progress metadata. */
  async writeChunk(index: number, data: Uint8Array, startByte: number, endByte: number): Promise<void> {
    if (data.byteLength === 0) return;

    const alreadyHad = this.completedSet.has(index);
    if (!alreadyHad) {
      this.completedSet.add(index);
      this.bytesReceived += data.byteLength;
    }

    if (this.storageMode === 'memory-fallback') {
      this.memoryChunks.set(index, data);
      return;
    }

    try {
      const db = await openChunkDb();
      const copy = data.slice().buffer;
      const meta: StoredChunkMeta = {
        jobId: this.jobId,
        bytesReceived: this.bytesReceived,
        totalBytes: this.totalBytes,
        chunkSizeBytes: this.chunkSizeBytes,
        completedChunkIndices: this.completedChunkIndices,
        updatedAt: Date.now(),
      };
      const record: StoredChunkRecord = {
        key: makeChunkKey(this.jobId, index),
        jobId: this.jobId,
        index,
        startByte,
        endByte,
        bytes: copy,
      };
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction([CHUNK_STORE_NAME, META_STORE_NAME], 'readwrite');
        tx.objectStore(CHUNK_STORE_NAME).put(record);
        tx.objectStore(META_STORE_NAME).put(meta);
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
      // Gracefully fall back to Blob parts array without stalling the download
      this.storageMode = 'memory-fallback';
      this.memoryChunks.set(index, data);
    }
  }

  /** Resets all buffered chunks (e.g. when server lacks Range support or returns HTTP 416). */
  async reset(): Promise<void> {
    this.completedSet.clear();
    this.memoryChunks.clear();
    this.bytesReceived = 0;
    await clearVideoChunks(this.jobId);
  }

  /** Assembles ordered binary chunks from IndexedDB and/or memory fallback into the final MP4 Blob. */
  async assembleBlob(mimeType = 'video/mp4'): Promise<Blob | null> {
    const mergedByIndex = new Map<number, BlobPart>();

    try {
      const db = await openChunkDb();
      const records = await new Promise<StoredChunkRecord[]>((resolve, reject) => {
        const tx = db.transaction(CHUNK_STORE_NAME, 'readonly');
        const idx = tx.objectStore(CHUNK_STORE_NAME).index('by_jobId');
        const req = idx.getAll(IDBKeyRange.only(this.jobId));
        req.onsuccess = () => {
          db.close();
          resolve((req.result as StoredChunkRecord[]) || []);
        };
        req.onerror = () => {
          db.close();
          reject(req.error || new Error('IDB_READ_ERROR'));
        };
      });
      for (const r of records) {
        mergedByIndex.set(r.index, new Uint8Array(r.bytes));
      }
    } catch {
      // Proceed with any in-memory fallback chunks already captured
    }

    for (const [idx, chunk] of this.memoryChunks.entries()) {
      mergedByIndex.set(idx, chunk.slice());
    }

    if (mergedByIndex.size === 0) return null;
    const orderedKeys = Array.from(mergedByIndex.keys()).sort((a, b) => a - b);
    const parts: BlobPart[] = [];
    for (const k of orderedKeys) {
      const part = mergedByIndex.get(k);
      if (part) parts.push(part);
    }
    if (parts.length === 0) return null;
    return new Blob(parts, { type: mimeType });
  }

  /** Releases both IndexedDB records and in-memory chunk buffers immediately. */
  async dispose(): Promise<void> {
    this.completedSet.clear();
    this.memoryChunks.clear();
    await clearVideoChunks(this.jobId);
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
    // Non-fatal cleanup
  }
}
