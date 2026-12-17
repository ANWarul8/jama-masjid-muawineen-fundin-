import { collection, doc, getDocs, limit, query, setDoc, where } from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isFirestoreQuotaExhausted,
  isQuotaExhaustedError,
  markFirestoreQuotaExhausted,
  OperationType,
} from '../firebase';
import { CtetExamYear, CtetLanguageOrder, CtetStream } from './types';

export type CtetAttemptMode = 'timed_cbt' | 'practice';

export interface CtetSavedAttemptRecord {
  id: string;
  paperId: string;
  examYear: CtetExamYear;
  sessionName: string;
  classLevel: string;
  stream: CtetStream;
  languageOrder?: CtetLanguageOrder;
  languagePairLabel?: string;
  mode: CtetAttemptMode;
  score: number;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  timeTakenSeconds: number;
  completedAt: string;
  autoSubmitted?: boolean;
  /** Compact chosen-option map (questionIndex -> 0..3) so saved Result Review reopens completely */
  answers: Record<number, number>;
}

const DEVICE_ID_STORAGE_KEY = 'ctet_device_id_v1';
const SCOPED_PROGRESS_PREFIX = 'ctet_user_progress_v3::';
const DURABLE_USER_MIRROR_PREFIX = 'ctet_user_results_durable_v1::';

const IDB_NAME = 'muh_ctet_results_db';
const IDB_VERSION = 1;
const IDB_STORE = 'attempts';

interface IndexedDbAttemptEntry {
  storageKey: string;
  namespace: string;
  paperId: string;
  record: CtetSavedAttemptRecord;
  updatedAt: string;
}

function generateDeviceId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    }
  } catch {
    // fallback below
  }
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${ts}_${rand}`;
}

/**
 * Returns a persistent identifier unique to this browser/device.
 * Never cleared on logout so each device retains its own isolated guest & user namespaces.
 */
export function getOrCreateCtetDeviceId(): string {
  try {
    if (typeof localStorage === 'undefined') return 'ephemeral_device';
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{6,64}$/.test(existing)) {
      return existing;
    }
    const fresh = `dev_${generateDeviceId()}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return 'ephemeral_device';
  }
}

function extractUserNamespace(scopeKey: string, uid?: string | null): string {
  const cleanUid = typeof uid === 'string' ? uid.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
  if (cleanUid.length > 0) return `u_${cleanUid}`;
  const splitIdx = scopeKey.indexOf('__d_');
  if (splitIdx > 0) return scopeKey.slice(0, splitIdx);
  return 'guest';
}

function toSafePaperDocId(paperId: string): string {
  const cleaned = paperId.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : 'paper_unknown';
}

/**
 * Resolves a strict User + Device namespace key.
 * - Authenticated user: `u_<uid>__d_<deviceId>`
 * - Guest / signed-out user: `guest__d_<deviceId>`
 */
export function resolveCtetProgressScopeKey(uid?: string | null): string {
  const deviceId = getOrCreateCtetDeviceId();
  const cleanUid = typeof uid === 'string' ? uid.trim().replace(/[^a-zA-Z0-9_-]/g, '') : '';
  const userSegment = cleanUid.length > 0 ? `u_${cleanUid}` : 'guest';
  return `${userSegment}__d_${deviceId}`;
}

function sanitizeAnswersMap(raw: unknown): Record<number, number> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<number, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 200) break;
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && typeof v === 'number' && v >= 0 && v <= 3) {
      out[idx] = v;
      count += 1;
    }
  }
  return out;
}

function sanitizeRecord(raw: unknown): CtetSavedAttemptRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<CtetSavedAttemptRecord>;
  if (
    typeof r.paperId !== 'string' ||
    !r.paperId ||
    typeof r.score !== 'number' ||
    typeof r.total !== 'number' ||
    r.total <= 0
  ) {
    return null;
  }
  const safeTotal = Math.max(1, Math.min(300, Math.round(r.total)));
  const safeScore = Math.max(0, Math.min(safeTotal, Math.round(r.score)));
  const safeCorrect =
    typeof r.correct === 'number' ? Math.max(0, Math.min(safeTotal, Math.round(r.correct))) : safeScore;
  const safeWrong =
    typeof r.wrong === 'number' ? Math.max(0, Math.min(safeTotal, Math.round(r.wrong))) : 0;
  const safeSkipped =
    typeof r.skipped === 'number' ? Math.max(0, Math.min(safeTotal, Math.round(r.skipped))) : 0;

  return {
    id: (typeof r.id === 'string' && r.id ? r.id : `att_${r.paperId}`).slice(0, 128),
    paperId: r.paperId.slice(0, 128),
    examYear: (typeof r.examYear === 'number' && r.examYear >= 2015 && r.examYear <= 2050
      ? r.examYear
      : 2026) as CtetExamYear,
    sessionName: (typeof r.sessionName === 'string' ? r.sessionName : '').slice(0, 200),
    classLevel: (typeof r.classLevel === 'string' ? r.classLevel : '').slice(0, 120),
    stream: (typeof r.stream === 'string' && r.stream ? r.stream.slice(0, 40) : 'sst') as CtetStream,
    languageOrder: r.languageOrder === 'hi_ur' ? 'hi_ur' : 'ur_hi',
    languagePairLabel:
      typeof r.languagePairLabel === 'string' ? r.languagePairLabel.slice(0, 160) : undefined,
    mode: r.mode === 'practice' ? 'practice' : 'timed_cbt',
    score: safeScore,
    total: safeTotal,
    correct: safeCorrect,
    wrong: safeWrong,
    skipped: safeSkipped,
    timeTakenSeconds:
      typeof r.timeTakenSeconds === 'number' && Number.isFinite(r.timeTakenSeconds)
        ? Math.max(0, Math.min(86400, Math.round(r.timeTakenSeconds)))
        : 0,
    completedAt: (
      typeof r.completedAt === 'string' && r.completedAt
        ? r.completedAt
        : new Date().toISOString()
    ).slice(0, 50),
    autoSubmitted: Boolean(r.autoSubmitted),
    answers: sanitizeAnswersMap(r.answers),
  };
}

function parseAttemptsMapFromJson(raw: string | null): Record<string, CtetSavedAttemptRecord> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, CtetSavedAttemptRecord> = {};
    for (const [paperId, entry] of Object.entries(parsed)) {
      const clean = sanitizeRecord(entry);
      if (clean) {
        out[paperId] = clean;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function mergeAttemptMaps(
  primary: Record<string, CtetSavedAttemptRecord>,
  secondary: Record<string, CtetSavedAttemptRecord>
): Record<string, CtetSavedAttemptRecord> {
  const merged: Record<string, CtetSavedAttemptRecord> = { ...primary };
  for (const [paperId, candidate] of Object.entries(secondary)) {
    const existing = merged[paperId];
    if (!existing) {
      merged[paperId] = candidate;
      continue;
    }
    const cmp = candidate.completedAt.localeCompare(existing.completedAt);
    if (cmp > 0) {
      merged[paperId] = candidate;
    } else if (cmp === 0) {
      const candidateAnsCount = Object.keys(candidate.answers || {}).length;
      const existingAnsCount = Object.keys(existing.answers || {}).length;
      if (candidateAnsCount > existingAnsCount) {
        merged[paperId] = candidate;
      }
    }
  }
  return merged;
}

function writeAttemptsMapToLocalKey(
  storageKey: string,
  map: Record<string, CtetSavedAttemptRecord>
): Record<string, CtetSavedAttemptRecord> {
  try {
    if (typeof localStorage !== 'undefined' && storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(map));
    }
    return map;
  } catch {
    // Graceful quota fallback: keep metadata for older entries, keep full answers for newest 15
    try {
      const sortedIds = Object.values(map)
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
        .map((item) => item.paperId);
      const compact: Record<string, CtetSavedAttemptRecord> = {};
      sortedIds.forEach((pid, idx) => {
        compact[pid] = idx < 15 ? map[pid] : { ...map[pid], answers: {} };
      });
      localStorage.setItem(storageKey, JSON.stringify(compact));
      return compact;
    } catch {
      return map;
    }
  }
}

// ============================================================================
// DURABLE INDEXEDDB MIRROR (Survives PWA Service Worker / Cache Updates)
// ============================================================================

function openAttemptsIndexedDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const dbInst = req.result;
        if (!dbInst.objectStoreNames.contains(IDB_STORE)) {
          const store = dbInst.createObjectStore(IDB_STORE, { keyPath: 'storageKey' });
          store.createIndex('by_namespace', 'namespace', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveRecordsToIndexedDb(
  namespace: string,
  records: CtetSavedAttemptRecord[]
): Promise<void> {
  if (!namespace || records.length === 0) return;
  const dbInst = await openAttemptsIndexedDb();
  if (!dbInst) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = dbInst.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const nowIso = new Date().toISOString();
      for (const rec of records) {
        const entry: IndexedDbAttemptEntry = {
          storageKey: `${namespace}::${rec.paperId}`,
          namespace,
          paperId: rec.paperId,
          record: rec,
          updatedAt: nowIso,
        };
        store.put(entry);
      }
      tx.oncomplete = () => {
        dbInst.close();
        resolve();
      };
      tx.onerror = () => {
        dbInst.close();
        resolve();
      };
      tx.onabort = () => {
        dbInst.close();
        resolve();
      };
    } catch {
      try {
        dbInst.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

async function loadRecordsFromIndexedDb(
  namespaces: string[]
): Promise<Record<string, CtetSavedAttemptRecord>> {
  const uniqueNamespaces = Array.from(new Set(namespaces.filter(Boolean)));
  if (uniqueNamespaces.length === 0) return {};
  const dbInst = await openAttemptsIndexedDb();
  if (!dbInst) return {};

  return new Promise((resolve) => {
    let result: Record<string, CtetSavedAttemptRecord> = {};
    try {
      const tx = dbInst.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const index = store.index('by_namespace');
      let remaining = uniqueNamespaces.length;

      const finishIfDone = () => {
        remaining -= 1;
        if (remaining <= 0) {
          dbInst.close();
          resolve(result);
        }
      };

      for (const ns of uniqueNamespaces) {
        const req = index.getAll(IDBKeyRange.only(ns));
        req.onsuccess = () => {
          const rows = (req.result || []) as IndexedDbAttemptEntry[];
          const batch: Record<string, CtetSavedAttemptRecord> = {};
          for (const row of rows) {
            const clean = sanitizeRecord(row?.record);
            if (clean) {
              batch[clean.paperId] = clean;
            }
          }
          result = mergeAttemptMaps(result, batch);
          finishIfDone();
        };
        req.onerror = () => finishIfDone();
      }
    } catch {
      try {
        dbInst.close();
      } catch {
        // ignore
      }
      resolve(result);
    }
  });
}

// ============================================================================
// SYNCHRONOUS LOCAL LOAD & SAVE (Instant zero-flicker reads + dual local mirror)
// ============================================================================

/**
 * Loads all completed test records for the given User + Device scope synchronously,
 * automatically recovering from the durable user-level localStorage mirror if needed.
 */
export function loadScopedAttempts(scopeKey: string): Record<string, CtetSavedAttemptRecord> {
  try {
    if (typeof localStorage === 'undefined' || !scopeKey) return {};
    const scopedMap = parseAttemptsMapFromJson(
      localStorage.getItem(`${SCOPED_PROGRESS_PREFIX}${scopeKey}`)
    );
    const userNamespace = extractUserNamespace(scopeKey);
    const mirrorMap = parseAttemptsMapFromJson(
      localStorage.getItem(`${DURABLE_USER_MIRROR_PREFIX}${userNamespace}`)
    );
    return mergeAttemptMaps(scopedMap, mirrorMap);
  } catch {
    return {};
  }
}

/**
 * Saves or overwrites the latest completed result for a specific paperId inside
 * localStorage (both scoped and durable mirror) AND IndexedDB.
 */
export function saveScopedPaperAttempt(
  scopeKey: string,
  record: CtetSavedAttemptRecord
): Record<string, CtetSavedAttemptRecord> {
  const cleanRecord = sanitizeRecord(record) || {
    ...record,
    answers: sanitizeAnswersMap(record.answers),
  };
  const existing = loadScopedAttempts(scopeKey);
  const next: Record<string, CtetSavedAttemptRecord> = {
    ...existing,
    [cleanRecord.paperId]: cleanRecord,
  };

  const userNamespace = extractUserNamespace(scopeKey);
  writeAttemptsMapToLocalKey(`${SCOPED_PROGRESS_PREFIX}${scopeKey}`, next);
  writeAttemptsMapToLocalKey(`${DURABLE_USER_MIRROR_PREFIX}${userNamespace}`, next);
  void saveRecordsToIndexedDb(userNamespace, [cleanRecord]);

  return next;
}

// ============================================================================
// CLOUD FIRESTORE SYNC (Survives App Updates, Cache Clears & Device Switches)
// ============================================================================

function buildFirestoreAttemptPayload(uid: string, record: CtetSavedAttemptRecord) {
  const clean = sanitizeRecord(record) || record;
  const paperDocId = toSafePaperDocId(clean.paperId);
  const answersStringKeyed: Record<string, number> = {};
  let count = 0;
  for (const [k, v] of Object.entries(clean.answers || {})) {
    if (count >= 200) break;
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && typeof v === 'number' && v >= 0 && v <= 3) {
      answersStringKeyed[String(idx)] = v;
      count += 1;
    }
  }

  const payload: Record<string, unknown> = {
    id: clean.id.slice(0, 128),
    userId: uid,
    paperId: clean.paperId.slice(0, 128),
    paperDocId,
    examYear: clean.examYear,
    sessionName: clean.sessionName.slice(0, 200),
    classLevel: clean.classLevel.slice(0, 120),
    stream: String(clean.stream || 'sst').slice(0, 40),
    languageOrder: clean.languageOrder === 'hi_ur' ? 'hi_ur' : 'ur_hi',
    mode: clean.mode === 'practice' ? 'practice' : 'timed_cbt',
    score: clean.score,
    total: clean.total,
    correct: clean.correct,
    wrong: clean.wrong,
    skipped: clean.skipped,
    timeTakenSeconds: clean.timeTakenSeconds,
    completedAt: clean.completedAt.slice(0, 50),
    autoSubmitted: Boolean(clean.autoSubmitted),
    answers: answersStringKeyed,
    updatedAt: new Date().toISOString().slice(0, 50),
  };

  if (clean.languagePairLabel) {
    payload.languagePairLabel = clean.languagePairLabel.slice(0, 160);
  }

  return { paperDocId, payload };
}

export async function syncPaperAttemptToCloud(
  uid: string | null | undefined,
  record: CtetSavedAttemptRecord
): Promise<void> {
  if (!uid || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (isFirestoreQuotaExhausted()) return;

  const { paperDocId, payload } = buildFirestoreAttemptPayload(uid, record);
  const docPath = `user_ctet_attempts/${uid}/papers/${paperDocId}`;

  try {
    await setDoc(doc(db, 'user_ctet_attempts', uid, 'papers', paperDocId), payload);
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      markFirestoreQuotaExhausted(error);
      return;
    }
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes('permission') || msg.includes('insufficient')) {
      try {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      } catch {
        // Logged structured FirestoreErrorInfo; local + IndexedDB copy remains safe
      }
      return;
    }
    console.warn('CTET cloud attempt sync deferred (offline/transient):', error);
  }
}

async function fetchCloudAttemptsForUser(
  uid: string
): Promise<Record<string, CtetSavedAttemptRecord>> {
  if (!uid || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) return {};
  if (typeof navigator !== 'undefined' && !navigator.onLine) return {};
  if (isFirestoreQuotaExhausted()) return {};

  const collectionPath = `user_ctet_attempts/${uid}/papers`;
  try {
    const q = query(
      collection(db, 'user_ctet_attempts', uid, 'papers'),
      where('userId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(q);
    const cloudMap: Record<string, CtetSavedAttemptRecord> = {};
    snap.forEach((docSnap) => {
      const clean = sanitizeRecord(docSnap.data());
      if (clean) {
        cloudMap[clean.paperId] = clean;
      }
    });
    return cloudMap;
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      markFirestoreQuotaExhausted(error);
      return {};
    }
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes('permission') || msg.includes('insufficient')) {
      try {
        handleFirestoreError(error, OperationType.LIST, collectionPath);
      } catch {
        // Logged structured FirestoreErrorInfo; continue with local/IndexedDB records
      }
      return {};
    }
    console.warn('CTET cloud attempt fetch skipped (offline/transient):', error);
    return {};
  }
}

/**
 * Hydrates and merges saved CTET results across localStorage, IndexedDB, and Cloud Firestore.
 * Guarantees results are never lost on app updates, cache clears, or sign-in transitions.
 */
export async function hydrateDurableCtetAttempts(
  scopeKey: string,
  uid?: string | null
): Promise<Record<string, CtetSavedAttemptRecord>> {
  const userNamespace = extractUserNamespace(scopeKey, uid);
  const localMap = loadScopedAttempts(scopeKey);

  // Also check durable IndexedDB (and merge any guest attempts taken on this device before login)
  const namespacesToRead = uid ? [userNamespace, 'guest'] : [userNamespace];
  const idbMap = await loadRecordsFromIndexedDb(namespacesToRead);

  // Also include same-device guest localStorage attempts when signed in so pre-login results carry over
  let deviceGuestLocal: Record<string, CtetSavedAttemptRecord> = {};
  if (uid && typeof localStorage !== 'undefined') {
    const guestScope = resolveCtetProgressScopeKey(null);
    deviceGuestLocal = loadScopedAttempts(guestScope);
  }

  let merged = mergeAttemptMaps(mergeAttemptMaps(localMap, deviceGuestLocal), idbMap);

  let cloudMap: Record<string, CtetSavedAttemptRecord> = {};
  if (uid) {
    cloudMap = await fetchCloudAttemptsForUser(uid);
    merged = mergeAttemptMaps(merged, cloudMap);
  }

  // Persist merged truth back to both localStorage mirrors + IndexedDB
  if (Object.keys(merged).length > 0) {
    writeAttemptsMapToLocalKey(`${SCOPED_PROGRESS_PREFIX}${scopeKey}`, merged);
    writeAttemptsMapToLocalKey(`${DURABLE_USER_MIRROR_PREFIX}${userNamespace}`, merged);
    void saveRecordsToIndexedDb(userNamespace, Object.values(merged));
  }

  // Back up any local-only or newer device attempts to Cloud Firestore once
  if (uid) {
    const recordsToUpload = Object.values(merged).filter((localRec) => {
      const remoteRec = cloudMap[localRec.paperId];
      if (!remoteRec) return true;
      return localRec.completedAt.localeCompare(remoteRec.completedAt) > 0;
    });

    if (recordsToUpload.length > 0) {
      for (const rec of recordsToUpload) {
        await syncPaperAttemptToCloud(uid, rec);
      }
    }
  }

  return merged;
}

export function listScopedAttemptsSorted(
  map: Record<string, CtetSavedAttemptRecord>
): CtetSavedAttemptRecord[] {
  return Object.values(map).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
}
