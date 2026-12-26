import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  EmailAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateEmail,
  updatePassword,
  verifyBeforeUpdateEmail,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  linkWithCredential,
  signOut,
  type ConfirmationResult,
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  memoryLocalCache,
  enableNetwork,
  doc,
  getDoc,
  getDocFromServer,
  type DocumentReference,
  type DocumentSnapshot,
  type DocumentData,
  type Firestore
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Downgrade only Firestore SDK's benign offline-transition notice ("Could not reach Cloud Firestore backend")
// to console.warn so slow/offline mobile devices operate smoothly via local cache without triggering false fatal errors.
// All real Firestore errors (permission-denied, missing index, handleFirestoreError, etc.) continue to log as console.error.
if (typeof console !== 'undefined' && typeof console.error === 'function') {
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    const first = typeof args[0] === 'string' ? args[0] : '';
    const second = typeof args[1] === 'string' ? args[1] : '';
    const combined = `${first} ${second}`;
    if (
      combined.includes('@firebase/firestore') &&
      combined.includes('Could not reach Cloud Firestore backend')
    ) {
      console.warn(...args);
      return;
    }
    originalConsoleError(...args);
  };
}

// One-time cleanup of any legacy stuck Firestore IndexedDB offline write queue from prior versions
// so old failed background mutations cannot replay in a backoff loop on page load.
const LEGACY_IDB_PURGED_KEY = 'firestore_legacy_idb_purged_v1';
if (typeof window !== 'undefined' && typeof indexedDB !== 'undefined') {
  try {
    if (!localStorage.getItem(LEGACY_IDB_PURGED_KEY)) {
      const legacyDbName = `firestore/[DEFAULT]/${firebaseConfig.projectId}/${firebaseConfig.firestoreDatabaseId}/main`;
      indexedDB.deleteDatabase(legacyDbName);
      localStorage.setItem(LEGACY_IDB_PURGED_KEY, '1');
    }
  } catch {
    // ignore storage/IDB restriction in private iframes
  }
}

// 1. Initialize Firebase App
const app = initializeApp(firebaseConfig);

// 2. Initialize Firestore Database with memoryLocalCache + fast auto-detect transport.
// App data caches already persist in localStorage via MosqueContext; using memoryLocalCache prevents
// stale IndexedDB write queues from replaying across sessions and eliminates IndexedDB startup lock stalls.
function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        localCache: memoryLocalCache(),
        experimentalForceLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();

// 3. Initialize Firebase Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const QUOTA_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes
const QUOTA_COOLDOWN_KEY = 'firestore_quota_cooldown_until';
let memoryQuotaCooldownUntil = 0;

export function isQuotaExhaustedError(error: unknown): boolean {
  if (!error) return false;
  const code = String((error as { code?: string })?.code || '').toLowerCase();
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    code.includes('resource-exhausted') ||
    msg.includes('resource-exhausted') ||
    msg.includes('quota limit exceeded') ||
    msg.includes('quota exceeded')
  );
}

export function isOfflineFirestoreError(error: unknown): boolean {
  if (!error) return false;
  const code = String((error as { code?: string })?.code || '').toLowerCase();
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('client is offline') ||
    msg.includes('could not reach cloud firestore backend') ||
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    (code === 'failed-precondition' && msg.includes('offline'))
  );
}

export async function ensureFirestoreNetwork(): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  try {
    await enableNetwork(db);
  } catch {
    // Ignore transient network re-enable failures
  }
}

export async function getDocWithRetry<T = DocumentData>(
  docRef: DocumentReference<T>,
  maxAttempts: number = 3
): Promise<DocumentSnapshot<T>> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await getDoc(docRef);
    } catch (err) {
      lastError = err;
      const isOffline = isOfflineFirestoreError(err);
      const browserOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      if (!isOffline || browserOffline || attempt >= maxAttempts - 1) {
        throw err;
      }
      await ensureFirestoreNetwork();
      const delayMs = attempt === 0 ? 500 : attempt === 1 ? 1200 : 2200;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

export function markFirestoreQuotaExhausted(error?: unknown): void {
  if (error && !isQuotaExhaustedError(error)) return;
  const until = Date.now() + QUOTA_COOLDOWN_MS;
  memoryQuotaCooldownUntil = until;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(QUOTA_COOLDOWN_KEY, String(until));
    }
  } catch {
    // ignore storage errors
  }
}

export function isFirestoreQuotaExhausted(): boolean {
  const now = Date.now();
  if (memoryQuotaCooldownUntil > now) return true;
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = Number(sessionStorage.getItem(QUOTA_COOLDOWN_KEY) || '0');
      if (Number.isFinite(raw) && raw > now) {
        memoryQuotaCooldownUntil = raw;
        return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  if (isQuotaExhaustedError(error)) {
    markFirestoreQuotaExhausted(error);
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function sanitizeForFirestore(obj: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
        clean[key] = sanitizeForFirestore(value);
      } else {
        clean[key] = value;
      }
    }
  }
  return clean;
}

export async function testConnection() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      console.warn(
        'Client currently offline or initial connection pending:',
        error instanceof Error ? error.message : String(error)
      );
    }
  }
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    void testConnection();
  }, 1200);
} else {
  void testConnection();
}

export {
  EmailAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateEmail,
  updatePassword,
  verifyBeforeUpdateEmail,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  linkWithCredential,
  signOut,
};
export type { ConfirmationResult };
export default app;
