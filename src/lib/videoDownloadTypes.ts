import type { FinalizedVideoJob } from './urduPoetryVideoEngine';

/**
 * High-level download state machine required for deterministic 9:16 MP4 handling:
 * idle -> downloading (0-99%) -> processing ("Processing / Saving Video...") -> complete / error
 *
 * Studio sub-stages ('preparing', 'recording', 'uploading', 'retrying', 'cancelled')
 * preserve full UX granularity while keeping download-to-processing transitions strict.
 */
export type VideoDownloadPhase =
  | 'idle'
  | 'preparing'
  | 'recording'
  | 'uploading'
  | 'downloading'
  | 'retrying'
  | 'processing'
  | 'complete'
  | 'error'
  | 'cancelled';

export type VideoDownloadTransport = 'android' | 'background-fetch' | 'stream';

export type VideoChunkStorageMode = 'indexeddb' | 'memory-fallback';

/** Strictly deterministic download & chunk buffer telemetry snapshot. */
export interface VideoDownloadState {
  phase: VideoDownloadPhase;
  /** Distinguishes server-side MP4 encoding vs. client-side Blob assembly inside 'processing'. */
  processingSubstage?: 'encoding' | 'assembling';
  transport: VideoDownloadTransport;
  storageMode: VideoChunkStorageMode;
  videoId: string;
  title: string;
  poetLabel: string;
  aspect: '9:16' | '16:9';
  previewDataUrl: string | null;
  fileName: string;
  job: FinalizedVideoJob | null;
  /** 0..99 while downloading bytes, 100 once completed. Never prematurely jumps to processing at 94%. */
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
  chunkSizeBytes: number;
  completedChunks: number;
  totalChunks: number;
  completedChunkIndices: number[];
  supportsRange: boolean;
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
  savedLocally: boolean;
  androidDownloadId: string | null;
  notificationPermission: NotificationPermission | 'unsupported';
}

export const DOWNLOAD_CHUNK_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB deterministic chunks
export const DOWNLOAD_MAX_RETRY_ATTEMPTS = 5;
export const DOWNLOAD_STALL_TIMEOUT_MS = 10_000; // 10s zero-byte stall timeout
export const DOWNLOAD_BACKOFF_DELAYS_MS = [1_000, 2_000, 4_000, 8_000, 16_000] as const;
export const FINALIZE_SAFETY_TIMEOUT_MS = 45_000; // 45s safety timeout during Blob assembly/save
export const NOTIF_THROTTLE_MS = 1_000; // Throttle live notifications: max every 1s...
export const NOTIF_THROTTLE_PERCENT = 5; // ...or every +5% progress step

export function createInitialVideoDownloadState(
  overrides: Partial<VideoDownloadState> = {}
): VideoDownloadState {
  return {
    phase: 'idle',
    processingSubstage: undefined,
    transport: 'stream',
    storageMode: 'indexeddb',
    videoId: '',
    title: '',
    poetLabel: '',
    aspect: '9:16',
    previewDataUrl: null,
    fileName: '',
    job: null,
    percent: 0,
    downloadedBytes: 0,
    totalBytes: 0,
    chunkSizeBytes: DOWNLOAD_CHUNK_SIZE_BYTES,
    completedChunks: 0,
    totalChunks: 0,
    completedChunkIndices: [],
    supportsRange: true,
    speedBytesPerSec: 0,
    currentSec: 0,
    totalSec: 0,
    completedSegments: 0,
    totalSegments: 0,
    attempt: 0,
    maxAttempts: DOWNLOAD_MAX_RETRY_ATTEMPTS,
    retryInSec: 0,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    errorCode: null,
    errorMessage: null,
    minimized: false,
    savedLocally: false,
    androidDownloadId: null,
    notificationPermission:
      typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : 'unsupported',
    ...overrides,
  };
}
