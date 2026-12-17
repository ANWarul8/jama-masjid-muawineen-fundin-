import { CtetLanguageOrder } from './types';
import { resolveCtetProgressScopeKey } from './progressStorage';

export const CTET_ACTIVE_SESSION_PREFIX = 'ctet_active_session_v2::';

function getScopedSessionStorageKey(scopeKey?: string): string {
  const resolved = scopeKey && scopeKey.trim() ? scopeKey.trim() : resolveCtetProgressScopeKey(null);
  return `${CTET_ACTIVE_SESSION_PREFIX}${resolved}`;
}

export type CtetSessionMode = 'timed_cbt' | 'practice';

export interface CtetActiveSessionSnapshot {
  version: 1;
  paperId: string;
  languageOrder: CtetLanguageOrder;
  mode: CtetSessionMode;
  currentIndex: number;
  answers: Record<number, number>;
  visited: Record<number, boolean>;
  markedForReview: Record<number, boolean>;
  startedAtMs: number;
  endTimeMs: number;
  totalDurationSeconds: number;
  pausedAtMs: number | null;
  totalPausedMs: number;
  savedElapsedSeconds: number;
  lastSavedAtMs: number;
}

export interface WallClockComputation {
  remainingSeconds: number;
  elapsedSeconds: number;
  isExpired: boolean;
}

function sanitizeNumberMap(input: unknown): Record<number, number> {
  if (!input || typeof input !== 'object') return {};
  const out: Record<number, number> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && typeof v === 'number' && v >= 0 && v <= 3) {
      out[idx] = v;
    }
  }
  return out;
}

function sanitizeBoolMap(input: unknown): Record<number, boolean> {
  if (!input || typeof input !== 'object') return {};
  const out: Record<number, boolean> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    const idx = Number(k);
    if (Number.isInteger(idx) && idx >= 0 && v === true) {
      out[idx] = true;
    }
  }
  return out;
}

export function createActiveCtetSession(params: {
  paperId: string;
  languageOrder: CtetLanguageOrder;
  mode: CtetSessionMode;
  startAtIndex: number;
  durationMinutes: number;
  nowMs?: number;
}): CtetActiveSessionSnapshot {
  const now = params.nowMs ?? Date.now();
  const totalDurationSeconds = Math.max(60, Math.round(params.durationMinutes * 60));
  return {
    version: 1,
    paperId: params.paperId,
    languageOrder: params.languageOrder,
    mode: params.mode,
    currentIndex: Math.max(0, params.startAtIndex),
    answers: {},
    visited: { [Math.max(0, params.startAtIndex)]: true },
    markedForReview: {},
    startedAtMs: now,
    endTimeMs: now + totalDurationSeconds * 1000,
    totalDurationSeconds,
    pausedAtMs: null,
    totalPausedMs: 0,
    savedElapsedSeconds: 0,
    lastSavedAtMs: now,
  };
}

export function loadActiveCtetSession(scopeKey?: string): CtetActiveSessionSnapshot | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(getScopedSessionStorageKey(scopeKey));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CtetActiveSessionSnapshot>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      typeof parsed.paperId !== 'string' ||
      !parsed.paperId ||
      (parsed.mode !== 'timed_cbt' && parsed.mode !== 'practice') ||
      typeof parsed.startedAtMs !== 'number' ||
      !Number.isFinite(parsed.startedAtMs) ||
      typeof parsed.endTimeMs !== 'number' ||
      !Number.isFinite(parsed.endTimeMs) ||
      typeof parsed.totalDurationSeconds !== 'number' ||
      parsed.totalDurationSeconds <= 0
    ) {
      return null;
    }

    const languageOrder: CtetLanguageOrder =
      parsed.languageOrder === 'hi_ur' ? 'hi_ur' : 'ur_hi';
    const currentIndex =
      typeof parsed.currentIndex === 'number' && Number.isInteger(parsed.currentIndex) && parsed.currentIndex >= 0
        ? parsed.currentIndex
        : 0;
    const pausedAtMs =
      typeof parsed.pausedAtMs === 'number' && Number.isFinite(parsed.pausedAtMs)
        ? parsed.pausedAtMs
        : null;
    const totalPausedMs =
      typeof parsed.totalPausedMs === 'number' && Number.isFinite(parsed.totalPausedMs) && parsed.totalPausedMs >= 0
        ? parsed.totalPausedMs
        : 0;
    const savedElapsedSeconds =
      typeof parsed.savedElapsedSeconds === 'number' && Number.isFinite(parsed.savedElapsedSeconds) && parsed.savedElapsedSeconds >= 0
        ? parsed.savedElapsedSeconds
        : 0;

    return {
      version: 1,
      paperId: parsed.paperId,
      languageOrder,
      mode: parsed.mode,
      currentIndex,
      answers: sanitizeNumberMap(parsed.answers),
      visited: { [currentIndex]: true, ...sanitizeBoolMap(parsed.visited) },
      markedForReview: sanitizeBoolMap(parsed.markedForReview),
      startedAtMs: parsed.startedAtMs,
      endTimeMs: parsed.endTimeMs,
      totalDurationSeconds: parsed.totalDurationSeconds,
      pausedAtMs,
      totalPausedMs,
      savedElapsedSeconds,
      lastSavedAtMs:
        typeof parsed.lastSavedAtMs === 'number' && Number.isFinite(parsed.lastSavedAtMs)
          ? parsed.lastSavedAtMs
          : parsed.startedAtMs,
    };
  } catch {
    return null;
  }
}

export function saveActiveCtetSession(
  snapshot: CtetActiveSessionSnapshot,
  scopeKey?: string
): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(getScopedSessionStorageKey(scopeKey), JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export function clearActiveCtetSession(scopeKey?: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(getScopedSessionStorageKey(scopeKey));
  } catch {
    // ignore
  }
}

export function hasActiveCtetSession(scopeKey?: string): boolean {
  return loadActiveCtetSession(scopeKey) !== null;
}

/**
 * Computes exact remaining & elapsed seconds from true wall-clock timestamps.
 * Immune to mobile OS setInterval throttling, screen-off sleep, or tab suspension.
 */
export function computeWallClockState(
  snapshot: CtetActiveSessionSnapshot,
  nowMs: number = Date.now()
): WallClockComputation {
  const effectiveNow = snapshot.pausedAtMs !== null ? snapshot.pausedAtMs : nowMs;

  if (snapshot.mode === 'timed_cbt') {
    const remainingMs = snapshot.endTimeMs - effectiveNow;
    const isExpired = snapshot.pausedAtMs === null && remainingMs <= 0;
    const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
    const rawElapsed = Math.floor((effectiveNow - snapshot.startedAtMs - snapshot.totalPausedMs) / 1000);
    const elapsedSeconds = isExpired
      ? snapshot.totalDurationSeconds
      : Math.max(0, Math.min(snapshot.totalDurationSeconds, rawElapsed));
    return {
      remainingSeconds,
      elapsedSeconds,
      isExpired,
    };
  }

  // Practice mode: elapsed wall-clock timer without timeout expiration
  const rawElapsed = Math.floor((effectiveNow - snapshot.startedAtMs - snapshot.totalPausedMs) / 1000);
  return {
    remainingSeconds: snapshot.totalDurationSeconds,
    elapsedSeconds: Math.max(snapshot.savedElapsedSeconds, Math.max(0, rawElapsed)),
    isExpired: false,
  };
}

export function applyManualPause(
  snapshot: CtetActiveSessionSnapshot,
  nowMs: number = Date.now()
): CtetActiveSessionSnapshot {
  if (snapshot.pausedAtMs !== null) return snapshot;
  const clock = computeWallClockState(snapshot, nowMs);
  return {
    ...snapshot,
    pausedAtMs: nowMs,
    savedElapsedSeconds: clock.elapsedSeconds,
    lastSavedAtMs: nowMs,
  };
}

export function applyManualResume(
  snapshot: CtetActiveSessionSnapshot,
  nowMs: number = Date.now()
): CtetActiveSessionSnapshot {
  if (snapshot.pausedAtMs === null) return snapshot;
  const pauseDeltaMs = Math.max(0, nowMs - snapshot.pausedAtMs);
  return {
    ...snapshot,
    pausedAtMs: null,
    totalPausedMs: snapshot.totalPausedMs + pauseDeltaMs,
    endTimeMs: snapshot.endTimeMs + pauseDeltaMs,
    lastSavedAtMs: nowMs,
  };
}
