import { useCallback, useEffect, useRef, useState } from 'react';
import type { FinalizedVideoJob, RecordedPoetryVideoRaw } from '../lib/urduPoetryVideoEngine';
import {
  clearVideoChunks,
  isAndroidNativeVideoBridgeAvailable,
  requestDownloadNotificationPermission,
  startResilientVideoDownload,
  triggerBlobSave,
  triggerDirectUrlSave,
  type ActiveDownloadController,
} from '../lib/videoDownloadManager';
import {
  createInitialVideoDownloadState,
  type VideoDownloadState,
} from '../lib/videoDownloadTypes';

export interface StartDownloadJobParams {
  job: FinalizedVideoJob;
  videoId: string;
  title: string;
  poetLabel: string;
  aspect: '9:16' | '16:9';
  previewDataUrl?: string | null;
  chunkSizeBytes?: number;
}

export interface UseVideoDownloadManagerOptions {
  /** Maps machine error codes (OFFLINE, DOWNLOAD_EXPIRED, FINALIZE_SAFETY_TIMEOUT, etc.) to localized UI copy. */
  getErrorMessage: (code: string) => string;
  /** Called once a video finishes downloading or raw fallback saves cleanly. */
  onComplete?: (info: { videoId: string; fileName: string; durationSec?: number; isRawFallback: boolean }) => void;
  /** Called when the user cancels an active download. */
  onCancel?: () => void;
  /** Optional handler invoked when retrying after a server-encode failure (receives held raw recording if available). */
  onRetryFromRaw?: (raw: RecordedPoetryVideoRaw, controller: AbortController) => Promise<void>;
  /** Optional handler invoked when retrying with neither a live server job nor a held recording. */
  onRestartFullExport?: () => Promise<void>;
}

/**
 * Reusable AbortController-based hook managing the full 9:16 MP4 download state machine:
 * idle -> downloading (0-99%) -> processing ("Processing / Saving Video...") -> complete / error
 *
 * Handles online/offline detection, Service Worker notification clicks, throttled updates,
 * immediate memory/IndexedDB cleanup on cancel or completion, and direct raw-recording fallback.
 */
export function useVideoDownloadManager(options: UseVideoDownloadManagerOptions) {
  const { getErrorMessage, onComplete, onCancel, onRetryFromRaw, onRestartFullExport } = options;

  const [state, setState] = useState<VideoDownloadState>(() => createInitialVideoDownloadState());
  const stateRef = useRef<VideoDownloadState>(state);
  stateRef.current = state;

  const abortRef = useRef<AbortController | null>(null);
  const activeCtrlRef = useRef<ActiveDownloadController | null>(null);
  const rawRecordingRef = useRef<RecordedPoetryVideoRaw | null>(null);
  const isBusyRef = useRef(false);

  const patchState = useCallback((patch: Partial<VideoDownloadState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetState = useCallback((overrides: Partial<VideoDownloadState> = {}) => {
    setState(createInitialVideoDownloadState(overrides));
  }, []);

  const setRawRecording = useCallback(
    (raw: RecordedPoetryVideoRaw | null) => {
      rawRecordingRef.current = raw;
      patchState({ rawFallbackAvailable: Boolean(raw) });
    },
    [patchState]
  );

  const getRawRecording = useCallback(() => rawRecordingRef.current, []);

  const createController = useCallback((): AbortController => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    isBusyRef.current = true;
    return ctrl;
  }, []);

  const releaseController = useCallback(() => {
    abortRef.current = null;
    activeCtrlRef.current = null;
    isBusyRef.current = false;
  }, []);

  /** Runs the chunked Range / Background Fetch / Android DM download transfer for a finalized MP4 job. */
  const runTransferForJob = useCallback(
    async (
      job: FinalizedVideoJob,
      videoId: string,
      title: string,
      controller: AbortController,
      chunkSizeBytes?: number
    ) => {
      const dlCtrl = startResilientVideoDownload({
        job,
        title,
        chunkSizeBytes,
        signal: controller.signal,
        onUpdate: (patch) => patchState(patch),
      });
      activeCtrlRef.current = dlCtrl;
      await dlCtrl.promise;
      activeCtrlRef.current = null;
      rawRecordingRef.current = null;
      patchState({ rawFallbackAvailable: false });
      onComplete?.({
        videoId,
        fileName: job.fileName,
        durationSec: job.durationSec,
        isRawFallback: false,
      });
    },
    [onComplete, patchState]
  );

  /** Direct entry point when you already have a finalized MP4 URL/job to download cleanly. */
  const startJobDownload = useCallback(
    async (params: StartDownloadJobParams) => {
      if (isBusyRef.current) {
        patchState({ minimized: false });
        return;
      }
      const perm = await requestDownloadNotificationPermission();
      const controller = createController();
      resetState({
        phase: 'downloading',
        transport: isAndroidNativeVideoBridgeAvailable() ? 'android' : 'stream',
        videoId: params.videoId,
        title: params.title,
        poetLabel: params.poetLabel,
        aspect: params.aspect,
        previewDataUrl: params.previewDataUrl ?? null,
        fileName: params.job.fileName,
        job: params.job,
        totalBytes: params.job.sizeBytes,
        supportsRange: params.job.supportsRange !== false,
        notificationPermission: perm,
        minimized: false,
      });

      try {
        await runTransferForJob(
          params.job,
          params.videoId,
          params.title,
          controller,
          params.chunkSizeBytes
        );
      } catch (err) {
        if (controller.signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          patchState({ phase: 'cancelled', minimized: false, rawFallbackAvailable: false });
          onCancel?.();
        } else {
          const code = err instanceof Error ? err.message : 'DOWNLOAD_FAILED';
          patchState({
            phase: 'error',
            errorCode: code,
            errorMessage: getErrorMessage(code),
            speedBytesPerSec: 0,
            rawFallbackAvailable: Boolean(rawRecordingRef.current),
            minimized: false,
          });
        }
      } finally {
        releaseController();
      }
    },
    [createController, getErrorMessage, onCancel, patchState, releaseController, resetState, runTransferForJob]
  );

  /** Saves the held raw recording directly to disk if server MP4 conversion fails. */
  const saveRawFallback = useCallback(() => {
    const raw = rawRecordingRef.current;
    if (!raw) return;
    const baseName = raw.fileName.replace(/\.[^.]+$/, '');
    const fallbackName = `${baseName}.${raw.extension}`;
    triggerBlobSave(raw.rawBlob, fallbackName);
    const savedVideoId = stateRef.current.videoId;
    rawRecordingRef.current = null;
    patchState({
      phase: 'complete',
      processingSubstage: undefined,
      percent: 100,
      downloadedBytes: raw.rawBlob.size,
      totalBytes: raw.rawBlob.size,
      fileName: fallbackName,
      rawFallbackAvailable: false,
      savedLocally: true,
      errorCode: null,
      errorMessage: null,
    });
    onComplete?.({
      videoId: savedVideoId,
      fileName: fallbackName,
      durationSec: raw.durationSec,
      isRawFallback: true,
    });
  }, [onComplete, patchState]);

  /** Cancels active fetch/encoding controllers, clears chunk buffers, and frees held blobs. */
  const cancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const ctrl = activeCtrlRef.current;
    if (ctrl) {
      void ctrl.cancel();
      activeCtrlRef.current = null;
    }
    const activeJobId = stateRef.current.job?.jobId;
    if (activeJobId) {
      void clearVideoChunks(activeJobId);
    }
    rawRecordingRef.current = null;
    isBusyRef.current = false;
    patchState({
      phase: 'cancelled',
      processingSubstage: undefined,
      minimized: false,
      rawFallbackAvailable: false,
      speedBytesPerSec: 0,
    });
    onCancel?.();
  }, [onCancel, patchState]);

  /** Smart 3-tier retry: Range resume server job -> re-upload held raw blob -> restart full export. */
  const retry = useCallback(async () => {
    const snap = stateRef.current;

    // Tier 1: Resume directly from unexpired 30-min Range-cached server MP4
    if (snap.job && snap.job.expiresAt > Date.now() + 5_000 && snap.errorCode !== 'DOWNLOAD_EXPIRED') {
      const controller = createController();
      patchState({
        phase: 'downloading',
        processingSubstage: undefined,
        errorCode: null,
        errorMessage: null,
        attempt: 0,
        retryInSec: 0,
        minimized: false,
      });
      try {
        await runTransferForJob(snap.job, snap.videoId, snap.title, controller);
      } catch (err) {
        if (controller.signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          rawRecordingRef.current = null;
          patchState({ phase: 'cancelled', minimized: false, rawFallbackAvailable: false });
          onCancel?.();
        } else {
          const code = err instanceof Error ? err.message : 'DOWNLOAD_FAILED';
          patchState({
            phase: 'error',
            errorCode: code,
            errorMessage: getErrorMessage(code),
            speedBytesPerSec: 0,
            rawFallbackAvailable: Boolean(rawRecordingRef.current),
            minimized: false,
          });
        }
      } finally {
        releaseController();
      }
      return;
    }

    // Tier 2: Retry chunked upload + hardened server MP4 conversion without re-recording
    if (rawRecordingRef.current && onRetryFromRaw) {
      const controller = createController();
      try {
        await onRetryFromRaw(rawRecordingRef.current, controller);
      } finally {
        releaseController();
      }
      return;
    }

    // Tier 3: Full restart
    if (onRestartFullExport) {
      await onRestartFullExport();
    }
  }, [
    createController,
    getErrorMessage,
    onCancel,
    onRestartFullExport,
    onRetryFromRaw,
    patchState,
    releaseController,
    runTransferForJob,
  ]);

  const saveAgain = useCallback(() => {
    const job = stateRef.current.job;
    if (!job) return;
    if (isAndroidNativeVideoBridgeAvailable() && window.MasjidAndroidBridge?.downloadVideo) {
      const absUrl = new URL(job.downloadUrl, window.location.origin).toString();
      window.MasjidAndroidBridge.downloadVideo(absUrl, job.fileName, 'video/mp4', stateRef.current.title);
      return;
    }
    triggerDirectUrlSave(job.downloadUrl, job.fileName);
  }, []);

  const minimize = useCallback(() => patchState({ minimized: true }), [patchState]);
  const restore = useCallback(() => patchState({ minimized: false }), [patchState]);

  const close = useCallback(() => {
    rawRecordingRef.current = null;
    patchState({
      phase: 'idle',
      processingSubstage: undefined,
      minimized: false,
      errorCode: null,
      errorMessage: null,
      rawFallbackAvailable: false,
    });
  }, [patchState]);

  // Keep network status & Service Worker notification actions synced cleanly
  useEffect(() => {
    const onOnline = () => patchState({ isOnline: true });
    const onOffline = () => patchState({ isOnline: false });
    const onSwMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || !data.type) return;
      if (data.type === 'OPEN_VIDEO_DOWNLOAD') {
        patchState({ minimized: false });
      } else if (data.type === 'RETRY_VIDEO_DOWNLOAD') {
        void retry();
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    navigator.serviceWorker?.addEventListener('message', onSwMessage);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      navigator.serviceWorker?.removeEventListener('message', onSwMessage);
    };
  }, [patchState, retry]);

  // Clean up any in-flight controllers when unmounting
  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      if (activeCtrlRef.current) {
        void activeCtrlRef.current.cancel();
        activeCtrlRef.current = null;
      }
    };
  }, []);

  return {
    state,
    stateRef,
    patchState,
    resetState,
    createController,
    releaseController,
    setRawRecording,
    getRawRecording,
    runTransferForJob,
    startJobDownload,
    saveRawFallback,
    cancel,
    retry,
    saveAgain,
    minimize,
    restore,
    close,
  };
}
