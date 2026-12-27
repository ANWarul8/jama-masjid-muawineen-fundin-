import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Film,
  Loader2,
  Mic,
  Monitor,
  Music2,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Smartphone,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import type { PoetryAudioStyle } from '../lib/urduPoetryData';
import { getPoetryTtsErrorMessage } from '../lib/urduPoetryAudio';
import {
  VIDEO_POETRY_CATEGORIES,
  type VideoPoetryCategoryId,
} from '../lib/poetryVideos';
import {
  ALL_POETRY_VIDEOS,
  formatVideoDuration,
  getExclusiveVideoPenNames,
  type PoetryVideoAspectRatio,
  type PoetryVideoItem,
} from '../lib/urduPoetryVideoCatalog';
import {
  buildBrowserSpeechTimeline,
  ensureNastaleeqFontLoaded,
  getCanvasDimensions,
  preloadVideoSceneImages,
  preparePoetryVideo,
  recordPoetryVideoRaw,
  renderPoetryVideoFrame,
  selectBestBrowserUrduVoice,
  uploadAndEncodePoetryVideo,
  VIDEO_INTRO_SEC,
  type PreparedPoetryVideo,
  type RecordedPoetryVideoRaw,
  type VideoExportProgress,
} from '../lib/urduPoetryVideoEngine';
import {
  clearVideoChunks,
  getNotificationPermissionState,
  isAndroidNativeVideoBridgeAvailable,
  requestDownloadNotificationPermission,
  startResilientVideoDownload,
  triggerBlobSave,
  triggerDirectUrlSave,
  type ActiveDownloadController,
  type VideoDownloadState,
} from '../lib/videoDownloadManager';
import { VideoDownloadModal } from './VideoDownloadModal';
import {
  buildMushairaVoiceChain,
  detectSpeechWindows,
  loadMushairaWarmthPref,
  saveMushairaWarmthPref,
  startMehfilAmbienceBed,
  type MushairaMasteringGraph,
} from '../lib/urduPoetryMastering';
import {
  buildFacebookCaption,
  type FacebookCaptionLang,
} from '../lib/poetryFacebookCaptions';

const VIDEO_BOOKMARKS_KEY = 'urdu_poetry_video_bookmarks_v2';
const VIDEO_DOWNLOADED_KEY = 'urdu_poetry_video_downloaded_v2';
const VIDEO_ASPECT_KEY = 'urdu_poetry_video_aspect_v1';
const VIDEO_STYLE_KEY = 'urdu_poetry_video_style_v1';

type CategoryFilter = 'all' | 'saved' | VideoPoetryCategoryId;
type StudioStatus = 'idle' | 'loading' | 'playing' | 'paused';

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadAspect(): PoetryVideoAspectRatio {
  try {
    return localStorage.getItem(VIDEO_ASPECT_KEY) === '16:9' ? '16:9' : '9:16';
  } catch {
    return '9:16';
  }
}

function loadStyle(): PoetryAudioStyle {
  try {
    return localStorage.getItem(VIDEO_STYLE_KEY) === 'tarannum' ? 'tarannum' : 'taht_ul_lafz';
  } catch {
    return 'taht_ul_lafz';
  }
}

export const UrduPoetryVideoStudio: React.FC = () => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPoet, setSelectedPoet] = useState<string>('all');
  const [visibleCount, setVisibleCount] = useState(24);

  const [activeVideoId, setActiveVideoId] = useState<string>(ALL_POETRY_VIDEOS[0]?.id || 'vp-001');
  const [aspect, setAspect] = useState<PoetryVideoAspectRatio>(loadAspect);
  const [audioStyle, setAudioStyle] = useState<PoetryAudioStyle>(
    () => ALL_POETRY_VIDEOS[0]?.defaultStyle || loadStyle()
  );
  const [mushairaWarmth, setMushairaWarmth] = useState<boolean>(loadMushairaWarmthPref);
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadStringArray(VIDEO_BOOKMARKS_KEY));
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() =>
    loadStringArray(VIDEO_DOWNLOADED_KEY)
  );

  const [status, setStatus] = useState<StudioStatus>('idle');
  const [loadProgress, setLoadProgress] = useState<{ done: number; total: number } | null>(null);
  const [currentSec, setCurrentSec] = useState(0);
  const [totalSec, setTotalSec] = useState(ALL_POETRY_VIDEOS[0]?.estimatedSeconds || 60);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<VideoExportProgress | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [downloadState, setDownloadState] = useState<VideoDownloadState>(() => ({
    phase: 'idle',
    transport: isAndroidNativeVideoBridgeAvailable() ? 'android' : 'stream',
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
    speedBytesPerSec: 0,
    currentSec: 0,
    totalSec: 0,
    completedSegments: 0,
    totalSegments: 0,
    attempt: 0,
    maxAttempts: 3,
    retryInSec: 0,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    errorCode: null,
    errorMessage: null,
    minimized: false,
    savedLocally: false,
    androidDownloadId: null,
    notificationPermission: getNotificationPermissionState(),
  }));
  const [isQuotaBlocked, setIsQuotaBlocked] = useState(false);
  const [activeVoiceSource, setActiveVoiceSource] = useState<'studio' | 'browser'>('studio');
  const [captionLang, setCaptionLang] = useState<FacebookCaptionLang>(language);
  const [captionCopied, setCaptionCopied] = useState(false);
  const captionCopyTimerRef = useRef<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerTopRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const masteringRef = useRef<MushairaMasteringGraph | null>(null);
  const sourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const preparedRef = useRef<PreparedPoetryVideo | null>(null);
  const playbackStartCtxTimeRef = useRef(0);
  const browserStartWallRef = useRef(0);
  const pausedOffsetSecRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const rawRecordingRef = useRef<RecordedPoetryVideoRaw | null>(null);
  const downloadControllerRef = useRef<ActiveDownloadController | null>(null);
  const downloadStateRef = useRef<VideoDownloadState>(downloadState);
  downloadStateRef.current = downloadState;
  const mushairaWarmthRef = useRef<boolean>(mushairaWarmth);
  mushairaWarmthRef.current = mushairaWarmth;

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_DOWNLOADED_KEY, JSON.stringify(downloadedIds));
    } catch {
      // ignore storage errors
    }
  }, [downloadedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_ASPECT_KEY, aspect);
    } catch {
      // ignore storage errors
    }
  }, [aspect]);

  useEffect(() => {
    try {
      localStorage.setItem(VIDEO_STYLE_KEY, audioStyle);
    } catch {
      // ignore storage errors
    }
  }, [audioStyle]);

  useEffect(() => {
    saveMushairaWarmthPref(mushairaWarmth);
  }, [mushairaWarmth]);

  const activeVideo: PoetryVideoItem = useMemo(
    () => ALL_POETRY_VIDEOS.find((v) => v.id === activeVideoId) || ALL_POETRY_VIDEOS[0],
    [activeVideoId]
  );

  const facebookCaption = useMemo(
    () => buildFacebookCaption(activeVideo, captionLang),
    [activeVideo, captionLang]
  );

  const handleCopyFacebookCaption = useCallback(async () => {
    const text = facebookCaption.fullText;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCaptionCopied(true);
      if (captionCopyTimerRef.current) {
        window.clearTimeout(captionCopyTimerRef.current);
      }
      captionCopyTimerRef.current = window.setTimeout(() => {
        setCaptionCopied(false);
      }, 2200);
    } catch {
      setCaptionCopied(false);
    }
  }, [facebookCaption.fullText]);

  useEffect(() => {
    return () => {
      if (captionCopyTimerRef.current) {
        window.clearTimeout(captionCopyTimerRef.current);
      }
    };
  }, []);

  const poetOptions = useMemo(() => getExclusiveVideoPenNames(), []);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_POETRY_VIDEOS.filter((v) => {
      if (categoryFilter === 'saved' && !bookmarks.includes(v.id)) return false;
      if (categoryFilter !== 'all' && categoryFilter !== 'saved' && v.category !== categoryFilter) {
        return false;
      }
      if (selectedPoet !== 'all' && v.penNameEn !== selectedPoet) return false;
      if (q) {
        const hay = [
          v.titleUr,
          v.titleHi,
          v.titleEn,
          v.moodBadgeUr,
          v.moodBadgeHi,
          v.moodBadgeEn,
          v.penNameUr,
          v.penNameHi,
          v.penNameEn,
          ...v.stanzas.flatMap((pair) => pair),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookmarks, categoryFilter, searchQuery, selectedPoet]);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const stopAudioNodes = useCallback(() => {
    for (const src of sourcesRef.current) {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {
        // already stopped
      }
    }
    sourcesRef.current = [];
    if (masteringRef.current) {
      masteringRef.current.dispose();
      masteringRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel failures
      }
    }
  }, []);

  const teardownPlayback = useCallback(
    (clearPrepared: boolean) => {
      if (fetchAbortRef.current) {
        fetchAbortRef.current.abort();
        fetchAbortRef.current = null;
      }
      stopRaf();
      stopAudioNodes();
      if (clearPrepared) {
        preparedRef.current = null;
        setActiveVoiceSource('studio');
      }
      pausedOffsetSecRef.current = 0;
      setCurrentSec(0);
      setLoadProgress(null);
      setStatus('idle');
    },
    [stopAudioNodes, stopRaf]
  );

  useEffect(() => {
    return () => {
      if (exportAbortRef.current) {
        exportAbortRef.current.abort();
        exportAbortRef.current = null;
      }
      teardownPlayback(true);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [teardownPlayback]);

  const paintStaticPreview = useCallback(
    (secOverride?: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { width, height } = getCanvasDimensions(aspect);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prepared =
        preparedRef.current &&
        preparedRef.current.video.id === activeVideo.id &&
        preparedRef.current.style === audioStyle
          ? preparedRef.current
          : null;

      renderPoetryVideoFrame({
        ctx,
        width,
        height,
        aspect,
        video: activeVideo,
        prepared,
        currentSec: secOverride ?? (prepared ? pausedOffsetSecRef.current : 3.2),
        totalSec: prepared?.totalDurationSec ?? activeVideo.estimatedSeconds,
        audioLevel: 0,
        style: audioStyle,
      });
    },
    [activeVideo, aspect, audioStyle]
  );

  useEffect(() => {
    let alive = true;
    void Promise.all([
      ensureNastaleeqFontLoaded(),
      preloadVideoSceneImages(activeVideo),
    ]).then(() => {
      if (alive && status !== 'playing' && !isExporting) {
        paintStaticPreview(status === 'paused' ? pausedOffsetSecRef.current : undefined);
      }
    });
    if (status !== 'playing' && !isExporting) {
      paintStaticPreview(status === 'paused' ? pausedOffsetSecRef.current : undefined);
    }
    return () => {
      alive = false;
    };
  }, [activeVideo, aspect, audioStyle, isExporting, paintStaticPreview, status]);

  const ensureAudioContext = useCallback(async () => {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = 1.0;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      gain.connect(analyser);
      analyser.connect(ctx.destination);
      audioCtxRef.current = ctx;
      gainRef.current = gain;
      analyserRef.current = analyser;
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const startBrowserVoiceFromOffset = useCallback(
    (prepared: PreparedPoetryVideo, offsetSec: number) => {
      stopAudioNodes();
      stopRaf();
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setErrorMsg(
          isUrdu
            ? 'اس براؤزر میں اسپیکر آواز دستیاب نہیں ہے۔'
            : isHindi
              ? 'इस ब्राउज़र में स्पीच आवाज़ उपलब्ध नहीं है।'
              : 'Browser speech synthesis is unavailable.'
        );
        setStatus('idle');
        return;
      }

      const voice = selectBestBrowserUrduVoice();
      browserStartWallRef.current = performance.now() - offsetSec * 1000;
      setTotalSec(prepared.totalDurationSec);
      setActiveVoiceSource('browser');
      setStatus('playing');

      // Queue each remaining 2-line couplet cleanly through SpeechSynthesis
      for (const seg of prepared.segments) {
        if (seg.speechEndSec <= offsetSec) continue;
        const utter = new SpeechSynthesisUtterance(`${seg.stanzaLines[0]}۔ ${seg.stanzaLines[1]}۔`);
        utter.lang = voice?.lang || 'ur-PK';
        if (voice) utter.voice = voice;
        utter.rate = audioStyle === 'tarannum' ? 0.78 : 0.84;
        utter.pitch = audioStyle === 'tarannum' ? 0.92 : 0.88;
        utter.volume = 1;
        window.speechSynthesis.speak(utter);
      }

      const loop = () => {
        if (!preparedRef.current) return;
        const elapsed = Math.max(0, (performance.now() - browserStartWallRef.current) / 1000);
        const speaking = window.speechSynthesis.speaking;

        const canvas = canvasRef.current;
        if (canvas) {
          const { width, height } = getCanvasDimensions(aspect);
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }
          const cctx = canvas.getContext('2d');
          if (cctx) {
            renderPoetryVideoFrame({
              ctx: cctx,
              width,
              height,
              aspect,
              video: activeVideo,
              prepared,
              currentSec: Math.min(elapsed, prepared.totalDurationSec),
              totalSec: prepared.totalDurationSec,
              audioLevel: speaking ? 0.42 + Math.abs(Math.sin(elapsed * 7.2)) * 0.3 : 0,
              style: audioStyle,
            });
          }
        }

        setCurrentSec(Math.min(elapsed, prepared.totalDurationSec));
        pausedOffsetSecRef.current = Math.min(elapsed, prepared.totalDurationSec);

        if (elapsed >= prepared.totalDurationSec) {
          stopAudioNodes();
          stopRaf();
          pausedOffsetSecRef.current = 0;
          setCurrentSec(0);
          setStatus('idle');
          return;
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    },
    [activeVideo, aspect, audioStyle, isHindi, isUrdu, stopAudioNodes, stopRaf]
  );

  const scheduleFromOffset = useCallback(
    async (prepared: PreparedPoetryVideo, offsetSec: number) => {
      if (prepared.sourceMode === 'browser' || !prepared.fullAudioBuffer) {
        startBrowserVoiceFromOffset(prepared, offsetSec);
        return;
      }

      const ctx = await ensureAudioContext();
      const gain = gainRef.current;
      const analyser = analyserRef.current;
      if (!ctx || !gain || !analyser) return;

      stopAudioNodes();
      stopRaf();

      if (ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }

      const startAt = ctx.currentTime + 0.06;
      playbackStartCtxTimeRef.current = startAt - offsetSec;

      const useWarmth = mushairaWarmthRef.current;
      const mastering = buildMushairaVoiceChain(ctx, gain, useWarmth);
      masteringRef.current = mastering;

      const audioBuffer = prepared.fullAudioBuffer;
      const audioEndSec = VIDEO_INTRO_SEC + audioBuffer.duration;
      if (offsetSec < audioEndSec) {
        const src = ctx.createBufferSource();
        src.buffer = audioBuffer;
        src.connect(mastering.input);
        if (offsetSec <= VIDEO_INTRO_SEC) {
          src.start(startAt + (VIDEO_INTRO_SEC - offsetSec));
        } else {
          src.start(startAt, offsetSec - VIDEO_INTRO_SEC);
        }
        sourcesRef.current.push(src);
      }

      // Subtle auto-ducked mehfil hall ambience bed across remaining video timeline
      const remainingDur = Math.max(0.2, prepared.totalDurationSec - offsetSec);
      const speechWindows = detectSpeechWindows(audioBuffer, VIDEO_INTRO_SEC)
        .filter((w) => w.endSec > offsetSec)
        .map((w) => ({
          startSec: Math.max(0, w.startSec - offsetSec),
          endSec: Math.max(0, w.endSec - offsetSec),
        }));
      const ambSrc = startMehfilAmbienceBed(ctx, mastering.output, {
        startAtCtxTime: startAt,
        durationSec: remainingDur,
        speechWindows,
        warmthEnabled: useWarmth,
        mood: activeVideo.category,
      });
      if (ambSrc) {
        sourcesRef.current.push(ambSrc);
      }

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      setTotalSec(prepared.totalDurationSec);
      setActiveVoiceSource('studio');
      setStatus('playing');

      const loop = () => {
        if (!audioCtxRef.current || !preparedRef.current) return;
        const elapsed = Math.max(0, audioCtxRef.current.currentTime - playbackStartCtxTimeRef.current);

        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i += 1) sum += freqData[i];
        const level = sum / (freqData.length * 255);

        const canvas = canvasRef.current;
        if (canvas) {
          const { width, height } = getCanvasDimensions(aspect);
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }
          const cctx = canvas.getContext('2d');
          if (cctx) {
            renderPoetryVideoFrame({
              ctx: cctx,
              width,
              height,
              aspect,
              video: activeVideo,
              prepared,
              currentSec: Math.min(elapsed, prepared.totalDurationSec),
              totalSec: prepared.totalDurationSec,
              audioLevel: level,
              style: audioStyle,
            });
          }
        }

        setCurrentSec(Math.min(elapsed, prepared.totalDurationSec));
        pausedOffsetSecRef.current = Math.min(elapsed, prepared.totalDurationSec);

        if (elapsed >= prepared.totalDurationSec) {
          stopAudioNodes();
          stopRaf();
          pausedOffsetSecRef.current = 0;
          setCurrentSec(0);
          setStatus('idle');
          return;
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    },
    [activeVideo, aspect, audioStyle, ensureAudioContext, startBrowserVoiceFromOffset, stopAudioNodes, stopRaf]
  );

  const handlePlayBrowserBackup = useCallback(async () => {
    if (isExporting) return;
    setErrorMsg(null);
    setExportNotice(null);
    await Promise.all([ensureNastaleeqFontLoaded(), preloadVideoSceneImages(activeVideo)]);
    const timeline = buildBrowserSpeechTimeline(activeVideo, audioStyle);
    preparedRef.current = timeline;
    pausedOffsetSecRef.current = 0;
    startBrowserVoiceFromOffset(timeline, 0);
  }, [activeVideo, audioStyle, isExporting, startBrowserVoiceFromOffset]);

  const handlePlayOrToggle = useCallback(async () => {
    if (isExporting) return;
    setErrorMsg(null);
    setExportNotice(null);

    if (status === 'playing') {
      stopAudioNodes();
      stopRaf();
      setStatus('paused');
      return;
    }

    if (
      status === 'paused' &&
      preparedRef.current &&
      preparedRef.current.video.id === activeVideo.id &&
      preparedRef.current.style === audioStyle
    ) {
      void scheduleFromOffset(preparedRef.current, pausedOffsetSecRef.current);
      return;
    }

    const ctx = await ensureAudioContext();
    if (
      preparedRef.current &&
      preparedRef.current.video.id === activeVideo.id &&
      preparedRef.current.style === audioStyle
    ) {
      void scheduleFromOffset(preparedRef.current, 0);
      return;
    }

    if (fetchAbortRef.current) fetchAbortRef.current.abort();
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    setStatus('loading');
    setIsQuotaBlocked(false);
    setLoadProgress({ done: 0, total: 1 });

    try {
      const prepared = await preparePoetryVideo(activeVideo, audioStyle, ctx, {
        signal: controller.signal,
        onSegmentReady: () => {
          setLoadProgress({ done: 1, total: 1 });
        },
      });
      if (controller.signal.aborted) return;
      preparedRef.current = prepared;
      pausedOffsetSecRef.current = 0;
      setLoadProgress(null);
      void scheduleFromOffset(prepared, 0);
    } catch (err) {
      if (controller.signal.aborted) return;
      const code = err instanceof Error ? err.message : 'ERROR';
      const upper = code.toUpperCase();
      setStatus('idle');
      setLoadProgress(null);
      if (
        upper.includes('FREE_TIER_DAILY_QUOTA') ||
        upper.includes('QUOTA_COOLDOWN') ||
        upper.includes('RATE_LIMITED') ||
        upper.includes('429')
      ) {
        setIsQuotaBlocked(true);
      }
      setErrorMsg(getPoetryTtsErrorMessage(code, language));
    }
  }, [
    activeVideo,
    audioStyle,
    ensureAudioContext,
    isExporting,
    language,
    scheduleFromOffset,
    status,
    stopAudioNodes,
    stopRaf,
  ]);

  const handleSeek = (nextSec: number) => {
    if (!preparedRef.current) return;
    const clamped = Math.max(0, Math.min(preparedRef.current.totalDurationSec - 0.1, nextSec));
    pausedOffsetSecRef.current = clamped;
    setCurrentSec(clamped);
    if (status === 'playing') {
      void scheduleFromOffset(preparedRef.current, clamped);
    } else {
      paintStaticPreview(clamped);
    }
  };

  const selectVideo = (video: PoetryVideoItem, autoScroll = true) => {
    if (isExporting) return;
    teardownPlayback(true);
    setErrorMsg(null);
    setExportNotice(null);
    setActiveVideoId(video.id);
    setTotalSec(video.estimatedSeconds);
    if (video.defaultStyle) {
      setAudioStyle(video.defaultStyle);
    }
    if (autoScroll && playerTopRef.current) {
      playerTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStepVideo = (delta: -1 | 1) => {
    if (filteredVideos.length === 0 || isExporting) return;
    const idx = filteredVideos.findIndex((v) => v.id === activeVideoId);
    const nextIdx =
      idx < 0 ? 0 : (idx + delta + filteredVideos.length) % filteredVideos.length;
    selectVideo(filteredVideos[nextIdx], false);
  };

  const handleSwitchStyle = (nextStyle: PoetryAudioStyle) => {
    if (nextStyle === audioStyle || isExporting) return;
    teardownPlayback(true);
    setErrorMsg(null);
    setAudioStyle(nextStyle);
  };

  const handleToggleMushairaWarmth = () => {
    if (isExporting) return;
    const nextVal = !mushairaWarmth;
    mushairaWarmthRef.current = nextVal;
    setMushairaWarmth(nextVal);
    if (status === 'playing' && preparedRef.current && preparedRef.current.sourceMode === 'studio') {
      void scheduleFromOffset(preparedRef.current, pausedOffsetSecRef.current);
    }
  };

  const patchDownloadState = useCallback((patch: Partial<VideoDownloadState>) => {
    setDownloadState((prev) => ({ ...prev, ...patch }));
  }, []);

  const capturePreviewThumbnail = useCallback((): string | null => {
    const srcCanvas = canvasRef.current;
    if (!srcCanvas || srcCanvas.width <= 0 || srcCanvas.height <= 0) return null;
    try {
      const thumb = document.createElement('canvas');
      thumb.width = 180;
      thumb.height = 320;
      const tCtx = thumb.getContext('2d');
      if (!tCtx) return null;
      tCtx.fillStyle = '#0B2E1E';
      tCtx.fillRect(0, 0, thumb.width, thumb.height);
      const scale = Math.max(thumb.width / srcCanvas.width, thumb.height / srcCanvas.height);
      const dw = srcCanvas.width * scale;
      const dh = srcCanvas.height * scale;
      tCtx.drawImage(srcCanvas, (thumb.width - dw) / 2, (thumb.height - dh) / 2, dw, dh);
      return thumb.toDataURL('image/jpeg', 0.72);
    } catch {
      return null;
    }
  }, []);

  const getDownloadErrorCopy = useCallback(
    (code: string): string => {
      if (code === 'VIDEO_EXPORT_UNSUPPORTED') {
        return isUrdu
          ? 'یہ براؤزر ویڈیو ریکارڈنگ کو سپورٹ نہیں کرتا۔ براہِ کرم Chrome یا Edge استعمال کریں۔'
          : isHindi
            ? 'यह ब्राउज़र वीडियो रिकॉर्डिंग सपोर्ट नहीं करता। कृपया Chrome या Edge उपयोग करें।'
            : 'This browser does not support video export. Please try Chrome or Edge.';
      }
      if (code === 'VIDEO_FINALIZE_TIMEOUT') {
        return isUrdu
          ? 'بڑی ویڈیو فائنل ہونے میں زیادہ وقت لگا۔ دوبارہ کوشش کریں۔'
          : isHindi
            ? 'बड़ी वीडियो फ़ाइनल होने में ज़्यादा समय लगा। कृपया दोबारा कोशिश करें।'
            : 'Finalizing this large video took longer than expected. Please retry.';
      }
      if (code === 'DOWNLOAD_EXPIRED') {
        return isUrdu
          ? 'عارضی فائل کی مدت ختم ہو گئی۔ دوبارہ تیار کر کے ڈاؤن لوڈ کریں۔'
          : isHindi
            ? 'अस्थायी फ़ाइल की अवधि समाप्त हो गई। दोबारा तैयार करके डाउनलोड करें।'
            : 'The temporary file expired (30 min limit). Tap Retry to prepare it again.';
      }
      if (code === 'OFFLINE') {
        return isUrdu
          ? 'انٹرنیٹ منقطع ہے۔ کنکشن بحال ہونے پر دوبارہ کوشش کریں۔'
          : isHindi
            ? 'इंटरनेट बंद है। कनेक्शन आने पर दोबारा कोशिश करें।'
            : 'You appear to be offline. Reconnect and tap Retry to resume.';
      }
      if (code === 'VIDEO_TOO_LARGE') {
        return isUrdu
          ? 'ویڈیو کا سائز حد سے زیادہ ہے۔'
          : isHindi
            ? 'वीडियो का साइज़ सीमा से अधिक है।'
            : 'Video file exceeded the maximum allowed size.';
      }
      if (code === 'RATE_LIMITED') {
        return isUrdu
          ? 'زیادہ درخواستیں بھیجی گئیں۔ ایک منٹ بعد دوبارہ کوشش کریں۔'
          : isHindi
            ? 'बहुत अधिक अनुरोध भेजे गए। एक मिनट बाद दोबारा कोशिश करें।'
            : 'Too many export requests. Please wait a moment and retry.';
      }
      if (code === 'VIDEO_FINALIZE_FAILED' || code === 'EMPTY_RECORDING') {
        return isUrdu
          ? 'پوری ویڈیو تیار کرنے میں مسئلہ آیا۔ براہِ کرم دوبارہ ڈاؤن لوڈ دبائیں۔'
          : isHindi
            ? 'पूरी वीडियो तैयार करने में दिक्कत आई। कृपया दोबारा डाउनलोड दबाएँ।'
            : 'Could not finalize the full-length MP4. Please try downloading again.';
      }
      return getPoetryTtsErrorMessage(code, language);
    },
    [isUrdu, isHindi, language]
  );

  const runTransferForJob = useCallback(
    async (
      job: NonNullable<VideoDownloadState['job']>,
      videoId: string,
      title: string,
      controller: AbortController
    ) => {
      const dlCtrl = startResilientVideoDownload({
        job,
        title,
        signal: controller.signal,
        onUpdate: (patch) => patchDownloadState(patch),
      });
      downloadControllerRef.current = dlCtrl;
      await dlCtrl.promise;
      downloadControllerRef.current = null;
      setDownloadedIds((prev) => (prev.includes(videoId) ? prev : [videoId, ...prev]));
      setExportNotice(
        isUrdu
          ? `ویڈیو ڈاؤن لوڈ مکمل (${job.aspect} MP4 · ${formatVideoDuration(job.durationSec)})`
          : isHindi
            ? `वीडियो डाउनलोड पूर्ण (${job.aspect} MP4 · ${formatVideoDuration(job.durationSec)})`
            : `Video download complete (${job.aspect} MP4 · ${formatVideoDuration(job.durationSec)})`
      );
    },
    [isUrdu, isHindi, patchDownloadState]
  );

  const handleExportVideo = useCallback(async () => {
    // If an active export is minimized, bring it back into focus instead of duplicating work
    if (isExporting) {
      patchDownloadState({ minimized: false });
      return;
    }

    teardownPlayback(false);
    setErrorMsg(null);
    setExportNotice(null);

    const perm = await requestDownloadNotificationPermission();
    const previewDataUrl = capturePreviewThumbnail();
    const videoTitle = isUrdu
      ? activeVideo.titleUr
      : isHindi
        ? activeVideo.titleHi
        : activeVideo.titleEn;
    const poetText = isUrdu
      ? activeVideo.penNameUr
      : isHindi
        ? activeVideo.penNameHi
        : activeVideo.penNameEn;

    const controller = new AbortController();
    exportAbortRef.current = controller;
    setIsExporting(true);

    const initialProg: VideoExportProgress = {
      phase: 'audio',
      percent: 2,
      currentSec: 0,
      totalSec: activeVideo.estimatedSeconds,
      completedSegments: 0,
      totalSegments: activeVideo.stanzas.length,
    };
    setExportProgress(initialProg);
    setDownloadState({
      phase: 'preparing',
      transport: isAndroidNativeVideoBridgeAvailable() ? 'android' : 'stream',
      videoId: activeVideo.id,
      title: videoTitle,
      poetLabel: poetText,
      aspect,
      previewDataUrl,
      fileName: `urdu-poetry-${activeVideo.id}-${aspect === '9:16' ? '9x16' : '16x9'}.mp4`,
      job: null,
      percent: 2,
      downloadedBytes: 0,
      totalBytes: 0,
      speedBytesPerSec: 0,
      currentSec: 0,
      totalSec: activeVideo.estimatedSeconds,
      completedSegments: 0,
      totalSegments: activeVideo.stanzas.length,
      attempt: 0,
      maxAttempts: 3,
      retryInSec: 0,
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      errorCode: null,
      errorMessage: null,
      minimized: false,
      savedLocally: false,
      androidDownloadId: null,
      notificationPermission: perm,
    });

    const mapProgressToModal = (prog: VideoExportProgress) => {
      setExportProgress(prog);
      patchDownloadState({
        phase:
          prog.phase === 'audio'
            ? 'preparing'
            : prog.phase === 'uploading'
              ? 'uploading'
              : prog.phase === 'finalizing'
                ? 'processing'
                : 'recording',
        percent: prog.percent,
        currentSec: prog.currentSec,
        totalSec: prog.totalSec,
        completedSegments: prog.completedSegments,
        totalSegments: prog.totalSegments,
        uploadDoneBytes: prog.uploadDoneBytes,
        uploadTotalBytes: prog.uploadTotalBytes,
        encodePercent: prog.encodePercent,
      });
    };

    rawRecordingRef.current = null;

    try {
      const preparedForExport =
        preparedRef.current &&
        preparedRef.current.video.id === activeVideo.id &&
        preparedRef.current.style === audioStyle
          ? preparedRef.current
          : null;

      const raw = await recordPoetryVideoRaw({
        video: activeVideo,
        style: audioStyle,
        aspect,
        mushairaWarmth,
        prepared: preparedForExport,
        previewCanvas: canvasRef.current,
        signal: controller.signal,
        onProgress: mapProgressToModal,
      });
      rawRecordingRef.current = raw;
      patchDownloadState({ rawFallbackAvailable: true });

      const job = await uploadAndEncodePoetryVideo({
        raw,
        signal: controller.signal,
        onProgress: mapProgressToModal,
      });

      patchDownloadState({
        job,
        fileName: job.fileName,
        totalBytes: job.sizeBytes,
        phase: 'downloading',
        percent: 0,
      });

      await runTransferForJob(job, activeVideo.id, videoTitle, controller);
      rawRecordingRef.current = null;
      patchDownloadState({ rawFallbackAvailable: false });
    } catch (err) {
      if (controller.signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
        rawRecordingRef.current = null;
        patchDownloadState({ phase: 'cancelled', minimized: false, rawFallbackAvailable: false });
        setExportNotice(
          isUrdu
            ? 'ویڈیو ڈاؤن لوڈ منسوخ کر دیا گیا۔'
            : isHindi
              ? 'वीडियो डाउनलोड रद्द कर दिया गया।'
              : 'Video download cancelled.'
        );
      } else {
        const code = err instanceof Error ? err.message : 'ERROR';
        const message = getDownloadErrorCopy(code);
        patchDownloadState({
          phase: 'error',
          errorCode: code,
          errorMessage: message,
          speedBytesPerSec: 0,
          rawFallbackAvailable: Boolean(rawRecordingRef.current),
          minimized: false,
        });
        setErrorMsg(message);
      }
    } finally {
      setIsExporting(false);
      setExportProgress(null);
      exportAbortRef.current = null;
      downloadControllerRef.current = null;
      paintStaticPreview();
    }
  }, [
    isExporting,
    activeVideo,
    audioStyle,
    aspect,
    mushairaWarmth,
    isUrdu,
    isHindi,
    capturePreviewThumbnail,
    getDownloadErrorCopy,
    patchDownloadState,
    runTransferForJob,
  ]);

  const handleRetryDownload = useCallback(async () => {
    const snap = downloadStateRef.current;
    // 1. Resume from 30-min Range-resumable server job if already encoded and valid
    if (snap.job && snap.job.expiresAt > Date.now() + 5_000 && snap.errorCode !== 'DOWNLOAD_EXPIRED') {
      const controller = new AbortController();
      exportAbortRef.current = controller;
      setIsExporting(true);
      setErrorMsg(null);
      patchDownloadState({
        phase: 'downloading',
        errorCode: null,
        errorMessage: null,
        attempt: 0,
        retryInSec: 0,
        minimized: false,
      });
      try {
        await runTransferForJob(snap.job, snap.videoId || activeVideo.id, snap.title, controller);
        rawRecordingRef.current = null;
        patchDownloadState({ rawFallbackAvailable: false });
      } catch (err) {
        if (controller.signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          rawRecordingRef.current = null;
          patchDownloadState({ phase: 'cancelled', minimized: false, rawFallbackAvailable: false });
        } else {
          const code = err instanceof Error ? err.message : 'DOWNLOAD_FAILED';
          patchDownloadState({
            phase: 'error',
            errorCode: code,
            errorMessage: getDownloadErrorCopy(code),
            speedBytesPerSec: 0,
            rawFallbackAvailable: Boolean(rawRecordingRef.current),
            minimized: false,
          });
        }
      } finally {
        setIsExporting(false);
        exportAbortRef.current = null;
        downloadControllerRef.current = null;
      }
      return;
    }

    // 2. Retry directly from chunked upload + async 720p encode if rawBlob is still held
    if (rawRecordingRef.current) {
      const raw = rawRecordingRef.current;
      const controller = new AbortController();
      exportAbortRef.current = controller;
      setIsExporting(true);
      setErrorMsg(null);
      patchDownloadState({
        phase: 'uploading',
        percent: 80,
        uploadDoneBytes: 0,
        uploadTotalBytes: raw.rawBlob.size,
        encodePercent: 0,
        errorCode: null,
        errorMessage: null,
        minimized: false,
      });
      try {
        const job = await uploadAndEncodePoetryVideo({
          raw,
          signal: controller.signal,
          onProgress: (prog) => {
            setExportProgress(prog);
            patchDownloadState({
              phase: prog.phase === 'uploading' ? 'uploading' : 'processing',
              percent: prog.percent,
              uploadDoneBytes: prog.uploadDoneBytes,
              uploadTotalBytes: prog.uploadTotalBytes,
              encodePercent: prog.encodePercent,
            });
          },
        });
        patchDownloadState({
          job,
          fileName: job.fileName,
          totalBytes: job.sizeBytes,
          phase: 'downloading',
          percent: 0,
        });
        await runTransferForJob(job, snap.videoId || activeVideo.id, snap.title, controller);
        rawRecordingRef.current = null;
        patchDownloadState({ rawFallbackAvailable: false });
      } catch (err) {
        if (controller.signal.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          rawRecordingRef.current = null;
          patchDownloadState({ phase: 'cancelled', minimized: false, rawFallbackAvailable: false });
        } else {
          const code = err instanceof Error ? err.message : 'VIDEO_FINALIZE_FAILED';
          patchDownloadState({
            phase: 'error',
            errorCode: code,
            errorMessage: getDownloadErrorCopy(code),
            speedBytesPerSec: 0,
            rawFallbackAvailable: Boolean(rawRecordingRef.current),
            minimized: false,
          });
        }
      } finally {
        setIsExporting(false);
        setExportProgress(null);
        exportAbortRef.current = null;
        downloadControllerRef.current = null;
      }
      return;
    }

    // 3. Otherwise re-run full export cleanly
    await handleExportVideo();
  }, [activeVideo.id, getDownloadErrorCopy, handleExportVideo, patchDownloadState, runTransferForJob]);

  const handleSaveRawFallback = useCallback(() => {
    const raw = rawRecordingRef.current;
    if (!raw) return;
    const baseName = raw.fileName.replace(/\.[^.]+$/, '');
    const fallbackName = `${baseName}.${raw.extension}`;
    triggerBlobSave(raw.rawBlob, fallbackName);
    setDownloadedIds((prev) => (prev.includes(activeVideo.id) ? prev : [activeVideo.id, ...prev]));
    setErrorMsg(null);
    rawRecordingRef.current = null;
    patchDownloadState({
      phase: 'complete',
      percent: 100,
      downloadedBytes: raw.rawBlob.size,
      totalBytes: raw.rawBlob.size,
      fileName: fallbackName,
      rawFallbackAvailable: false,
      savedLocally: true,
      errorCode: null,
      errorMessage: null,
    });
    setExportNotice(
      isUrdu
        ? `ریکارڈ شدہ ویڈیو محفوظ ہو گئی (${raw.extension.toUpperCase()})`
        : isHindi
          ? `रिकॉर्ड वीडियो सेव हो गई (${raw.extension.toUpperCase()})`
          : `Recorded video saved (${raw.extension.toUpperCase()})`
    );
  }, [activeVideo.id, isUrdu, isHindi, patchDownloadState]);

  const handleCancelExport = useCallback(() => {
    if (exportAbortRef.current) {
      exportAbortRef.current.abort();
    }
    const ctrl = downloadControllerRef.current;
    if (ctrl) {
      void ctrl.cancel();
      downloadControllerRef.current = null;
    }
    const activeJobId = downloadStateRef.current.job?.jobId;
    if (activeJobId) {
      void clearVideoChunks(activeJobId);
    }
    rawRecordingRef.current = null;
    patchDownloadState({ phase: 'cancelled', minimized: false, rawFallbackAvailable: false });
    setIsExporting(false);
    setExportProgress(null);
  }, [patchDownloadState]);

  const handleSaveAgain = useCallback(() => {
    const job = downloadStateRef.current.job;
    if (!job) return;
    if (isAndroidNativeVideoBridgeAvailable() && window.MasjidAndroidBridge?.downloadVideo) {
      const absUrl = new URL(job.downloadUrl, window.location.origin).toString();
      window.MasjidAndroidBridge.downloadVideo(absUrl, job.fileName, 'video/mp4', downloadStateRef.current.title);
      return;
    }
    triggerDirectUrlSave(job.downloadUrl, job.fileName);
  }, []);

  const handleCloseDownloadModal = useCallback(() => {
    rawRecordingRef.current = null;
    patchDownloadState({
      phase: 'idle',
      minimized: false,
      errorCode: null,
      errorMessage: null,
      rawFallbackAvailable: false,
    });
  }, [patchDownloadState]);

  // Keep online/offline status & Service Worker notification actions synced with the modal
  useEffect(() => {
    const onOnline = () => patchDownloadState({ isOnline: true });
    const onOffline = () => patchDownloadState({ isOnline: false });
    const onSwMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || !data.type) return;
      if (data.type === 'OPEN_VIDEO_DOWNLOAD') {
        patchDownloadState({ minimized: false });
      } else if (data.type === 'RETRY_VIDEO_DOWNLOAD') {
        void handleRetryDownload();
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
  }, [patchDownloadState, handleRetryDownload]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  };

  const activeTitle = isUrdu
    ? activeVideo.titleUr
    : isHindi
      ? activeVideo.titleHi
      : activeVideo.titleEn;

  const activePoetLabel = isUrdu
    ? activeVideo.penNameUr
    : isHindi
      ? activeVideo.penNameHi
      : activeVideo.penNameEn;

  const displayedVideos = filteredVideos.slice(0, visibleCount);
  const hasMore = filteredVideos.length > visibleCount;

  return (
    <div dir={dir} className="space-y-4">
      {/* Studio Folder Breadcrumb Header */}
      <div className="bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black text-[#064E3B]">
            <Film className="w-4 h-4 shrink-0" />
            <span className={isUrdu ? 'font-nastaleeq text-base leading-none' : ''}>
              {isUrdu
                ? 'کتاب و حدیث / اُردو شاعری / ویڈیو'
                : isHindi
                  ? 'किताब-ओ-हदीस / उर्दू शायरी / वीडियो'
                  : 'Kitab-o-Hadees / Urdu Poetry / Video'}
            </span>
          </div>
          <span className="text-xs font-bold text-[#064E3B]/80 tabular-nums">
            {isUrdu
              ? `${ALL_POETRY_VIDEOS.length} ویڈیوز · 6 اوریجنل ایڈیشن + 100 منفرد کلام`
              : isHindi
                ? `${ALL_POETRY_VIDEOS.length} वीडियो · 6 ओरिजिनल एडिशन + 100 नए कलाम`
                : `${ALL_POETRY_VIDEOS.length} Videos · 6 Original Editions + 100 Poems`}
          </span>
        </div>
        <p className={`text-xs sm:text-sm text-stone-700 ${isUrdu ? 'font-nastaleeq text-base leading-relaxed' : ''}`}>
          {isUrdu
            ? '6 کاپی رائٹ فری اوریجنل ایچ ڈی ویڈیوز (3D توکل کہانی، ماں، والد، الوداع اور مناجات — بولڈ فونٹس، مصور مناظر اور موضوع کے مطابق پسِ پردہ آواز) سمیت 100 منفرد کلام اور فیس بک کیپشن باکس۔'
            : isHindi
              ? '6 कॉपीराइट-फ़्री ओरिजिनल HD वीडियो (3D तवक्कुल कहानी, माँ, वालिद, अलविदा व मुनाजात — बोल्ड फ़ॉन्ट्स, पेंटेड सीन और मूड के मुताबिक़ बैकग्राउंड आवाज़) सहित 100 नए कलाम व फ़ेसबुक कैप्शन बॉक्स।'
              : 'Includes 6 copyright-free Original HD editions (3D Tawakkul Story, Maa, Walid, Munajat & Alvida — bold typography, unique scenes, mood-matched audio) plus 100 poems and ready Facebook captions.'}
        </p>
      </div>

      {/* Main HD Video Player & Export Studio */}
      <div
        ref={playerTopRef}
        className="bg-[#031F16] rounded-2xl sm:rounded-3xl border border-[#C9A452]/40 p-3.5 sm:p-5 text-white space-y-4 shadow-md"
      >
        {/* Top Controls: Aspect Ratio + Voice Style */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* 9:16 vs 16:9 Switcher */}
          <div className="inline-flex items-center p-1 rounded-xl bg-black/35 border border-[#E5C168]/25">
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setAspect('9:16')}
              className={`min-h-[38px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                aspect === '9:16'
                  ? 'bg-[#E5C168] text-[#031F16]'
                  : 'text-[#F3DDA0]/80 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>9:16 {isHindi ? 'रील्स' : isUrdu ? 'ریلز' : 'Reels'}</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setAspect('16:9')}
              className={`min-h-[38px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                aspect === '16:9'
                  ? 'bg-[#E5C168] text-[#031F16]'
                  : 'text-[#F3DDA0]/80 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>16:9 {isHindi ? 'यूट्यूब' : isUrdu ? 'یوٹیوب' : 'YouTube'}</span>
            </button>
          </div>

          {/* Soulful Voice Style + Mushaira Warmth Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center p-1 rounded-xl bg-black/35 border border-[#E5C168]/25">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleSwitchStyle('taht_ul_lafz')}
                className={`min-h-[38px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                  audioStyle === 'taht_ul_lafz'
                    ? 'bg-[#E5C168] text-[#031F16]'
                    : 'text-[#F3DDA0]/80 hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                  {isUrdu ? 'تحت اللفظ' : isHindi ? 'तहत-उल-लफ़्ज़' : 'Taht-ul-Lafz'}
                </span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleSwitchStyle('tarannum')}
                className={`min-h-[38px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                  audioStyle === 'tarannum'
                    ? 'bg-[#E5C168] text-[#031F16]'
                    : 'text-[#F3DDA0]/80 hover:text-white'
                }`}
              >
                <Music2 className="w-3.5 h-3.5" />
                <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                  {isUrdu ? 'ترنم' : isHindi ? 'तरन्नुम' : 'Tarannum'}
                </span>
              </button>
            </div>

            <button
              type="button"
              disabled={isExporting}
              aria-pressed={mushairaWarmth}
              onClick={handleToggleMushairaWarmth}
              title={
                isUrdu
                  ? 'ہال کی ہلکی گرماہٹ اور محفل مشاعرہ ماحول'
                  : isHindi
                    ? 'हॉल की हल्की गर्माहट व महफ़िल माहौल'
                    : 'Subtle Mushaira hall warmth & mehfil ambience'
              }
              className={`min-h-[40px] px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 border ${
                mushairaWarmth
                  ? 'bg-[#E5C168]/20 border-[#E5C168] text-[#F7DF8D]'
                  : 'bg-black/30 border-[#E5C168]/25 text-[#CBD5E1] hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                {isUrdu
                  ? 'محفل کی گرماہٹ'
                  : isHindi
                    ? 'महफ़िल वार्मथ'
                    : 'Mushaira Warmth'}
              </span>
            </button>
          </div>
        </div>

        {/* Video Canvas Preview Stage */}
        <div className="flex justify-center">
          <div
            className={`relative rounded-xl overflow-hidden border border-[#E5C168]/35 bg-[#021610] shadow-2xl transition-all ${
              aspect === '9:16'
                ? 'w-full max-w-[330px] aspect-[9/16]'
                : 'w-full max-w-[760px] aspect-[16/9]'
            }`}
          >
            <canvas ref={canvasRef} className="w-full h-full block object-contain" />

            {/* Loading Overlay */}
            {status === 'loading' && (
              <div className="absolute inset-0 bg-[#021610]/70 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2.5 p-4 text-center">
                <Loader2 className="w-8 h-8 text-[#E5C168] animate-spin" />
                <div className="text-sm font-bold text-[#F7DF8D]">
                  {isUrdu
                    ? 'روحانی آواز اور ہم آہنگی تیار ہو رہی ہے...'
                    : isHindi
                      ? 'रूहानी आवाज़ व सिंक तैयार हो रहा है...'
                      : 'Preparing soulful voice & word sync...'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Video Metadata + Timeline Scrubber */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold text-[#E5C168] tabular-nums">
                {activeVideo.featured
                  ? isUrdu
                    ? `اوریجنل · ${activeVideo.lineBackgrounds?.length || activeVideo.totalLines} مصور مناظر`
                    : isHindi
                      ? `ओरिजिनल · ${activeVideo.lineBackgrounds?.length || activeVideo.totalLines} पेंटेड सीन`
                      : `Original · ${activeVideo.lineBackgrounds?.length || activeVideo.totalLines} Painted Scenes`
                  : `#${String(activeVideo.index).padStart(3, '0')}`}{' '}
                ·{' '}
                {isUrdu
                  ? activeVideo.moodBadgeUr
                  : isHindi
                    ? activeVideo.moodBadgeHi
                    : activeVideo.moodBadgeEn}{' '}
                · {activeVideo.totalVerses} {isUrdu ? 'اشعار' : isHindi ? 'शेर' : 'couplets'} ·{' '}
                {audioStyle === 'tarannum'
                  ? isUrdu
                    ? 'ترنم آواز'
                    : isHindi
                      ? 'तरन्नुम आवाज़'
                      : 'Tarannum Voice'
                  : isUrdu
                    ? 'تحت اللفظ آواز'
                    : isHindi
                      ? 'तहत-उल-लफ़्ज़ आवाज़'
                      : 'Taht-ul-Lafz Voice'}{' '}
                ·{' '}
                {activeVoiceSource === 'browser' &&
                  (isUrdu ? 'براؤزر بیک اپ · ' : isHindi ? 'ब्राउज़र बैकअप · ' : 'Browser Backup · ')}
                ~{formatVideoDuration(totalSec)}
              </div>
              <h3
                className={`font-bold text-[#F8FAFC] truncate ${
                  isUrdu ? 'font-nastaleeq text-2xl leading-relaxed' : 'text-lg sm:text-xl'
                }`}
              >
                {activeTitle}
              </h3>
              <p className="text-xs text-[#CBD5E1] truncate">
                {isUrdu
                  ? `قلمی نام: ${activePoetLabel}`
                  : isHindi
                    ? `पेशकश: ${activePoetLabel}`
                    : `Attribution: ${activePoetLabel}`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleBookmark(activeVideo.id)}
              aria-label="Bookmark video"
              className={`min-w-[42px] min-h-[42px] rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors ${
                bookmarks.includes(activeVideo.id)
                  ? 'bg-[#E5C168] text-[#031F16] border-[#E5C168]'
                  : 'bg-black/30 text-[#F3DDA0] border-[#E5C168]/30 hover:bg-black/50'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${bookmarks.includes(activeVideo.id) ? 'fill-current' : ''}`}
              />
            </button>
          </div>

          {/* Interactive Seek Bar */}
          <div dir="ltr" className="space-y-1">
            <input
              type="range"
              min={0}
              max={Math.max(1, totalSec)}
              step={0.1}
              value={Math.min(currentSec, totalSec)}
              disabled={!preparedRef.current || isExporting}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full accent-[#E5C168] cursor-pointer disabled:opacity-45"
            />
            <div className="flex justify-between text-[11px] font-bold text-[#F3DDA0]/80 tabular-nums">
              <span>{formatVideoDuration(currentSec)}</span>
              <span>{formatVideoDuration(totalSec)}</span>
            </div>
          </div>

          {/* Transport + Export Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleStepVideo(-1)}
                title="Previous Video"
                className="min-w-[42px] min-h-[44px] rounded-xl bg-black/35 hover:bg-black/55 border border-[#E5C168]/25 text-[#F3DDA0] inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
              >
                <SkipBack className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => void handlePlayOrToggle()}
                className="min-h-[44px] px-5 rounded-xl bg-[#E5C168] hover:bg-[#F3DDA0] disabled:opacity-50 text-[#031F16] inline-flex items-center gap-2 text-sm font-black transition-colors cursor-pointer"
              >
                {status === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : status === 'playing' ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span className={isUrdu ? 'font-nastaleeq text-base leading-none' : ''}>
                  {status === 'playing'
                    ? isUrdu
                      ? 'وقفہ'
                      : isHindi
                        ? 'रोकें'
                        : 'Pause'
                    : status === 'paused'
                      ? isUrdu
                        ? 'جاری رکھیں'
                        : isHindi
                          ? 'जारी रखें'
                          : 'Resume'
                      : isUrdu
                        ? 'ویڈیو چلائیں'
                        : isHindi
                          ? 'वीडियो चलाएँ'
                          : 'Play Video'}
                </span>
              </button>

              {status !== 'idle' && (
                <button
                  type="button"
                  onClick={() => teardownPlayback(false)}
                  title="Stop"
                  className="min-w-[42px] min-h-[44px] rounded-xl bg-black/35 hover:bg-rose-900/60 border border-[#E5C168]/25 text-[#F3DDA0] inline-flex items-center justify-center cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              )}

              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleStepVideo(1)}
                title="Next Video"
                className="min-w-[42px] min-h-[44px] rounded-xl bg-black/35 hover:bg-black/55 border border-[#E5C168]/25 text-[#F3DDA0] inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
              >
                <SkipForward className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {isExporting ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => patchDownloadState({ minimized: false })}
                  className="min-h-[40px] px-3 rounded-xl bg-[#103F2A] hover:bg-[#175539] border border-[#D4AF37]/45 text-[#F4C430] text-xs font-bold tabular-nums inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>
                    {downloadState.phase === 'processing' || downloadState.phase === 'saving'
                      ? isUrdu
                        ? 'پراسیس / محفوظ...'
                        : isHindi
                          ? 'प्रोसेस / सेव...'
                          : 'Processing...'
                      : `${Math.round(downloadState.percent)}%`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleCancelExport}
                  className="min-h-[40px] px-3 rounded-xl bg-rose-800 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isUrdu ? 'منسوخ' : isHindi ? 'रद्द' : 'Cancel'}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void handleExportVideo()}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white border border-[#E5C168]/40 inline-flex items-center gap-2 text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span className={isUrdu ? 'font-nastaleeq text-base leading-none' : ''}>
                  {isUrdu
                    ? `ویڈیو ڈاؤن لوڈ (${aspect})`
                    : isHindi
                      ? `वीडियो डाउनलोड (${aspect})`
                      : `Download Video (${aspect})`}
                </span>
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/85 border border-rose-500/50 text-rose-100 text-xs sm:text-sm font-semibold space-y-2.5">
              <div>{errorMsg}</div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handlePlayBrowserBackup()}
                  className="min-h-[36px] px-3.5 rounded-lg bg-[#E5C168] hover:bg-[#F3DDA0] text-[#031F16] text-xs font-black cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {isUrdu
                      ? 'براؤزر اُردو آواز میں ابھی چلائیں'
                      : isHindi
                        ? 'ब्राउज़र उर्दू आवाज़ में अभी चलाएँ'
                        : 'Play with Browser Urdu Voice'}
                  </span>
                </button>
                {!isQuotaBlocked && (
                  <button
                    type="button"
                    onClick={() => void handlePlayOrToggle()}
                    className="min-h-[36px] px-3 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold cursor-pointer"
                  >
                    {isUrdu ? 'دوبارہ کوشش' : isHindi ? 'फिर कोशिश' : 'Retry'}
                  </button>
                )}
              </div>
            </div>
          )}

          {exportNotice && (
            <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-[#E5C168]/40 text-[#F7DF8D] text-xs sm:text-sm font-semibold">
              {exportNotice}
            </div>
          )}
        </div>
      </div>

      {/* Copy-Ready Facebook Post Caption Box (below every video player) */}
      <div className="bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h4 className={`text-sm font-black text-[#064E3B] ${isUrdu ? 'font-nastaleeq text-lg leading-none' : ''}`}>
              {isUrdu
                ? 'فیس بک پوسٹ کیپشن'
                : isHindi
                  ? 'फ़ेसबुक पोस्ट कैप्शन'
                  : 'Facebook Post Caption'}
            </h4>
            <p className="text-xs text-stone-600 mt-0.5">
              {isUrdu
                ? 'سوال · شیئر/محفوظ کریں · ہیش ٹیگز'
                : isHindi
                  ? 'सवाल · शेयर/सेव · हैशटैग्स'
                  : '1-line question · share/save prompt · hashtags'}
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-white border border-[#D8C9AA]">
            {(
              [
                { id: 'ur', label: 'اردو' },
                { id: 'hi', label: 'हिंदी' },
                { id: 'en', label: 'Roman' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setCaptionLang(opt.id);
                  setCaptionCopied(false);
                }}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  captionLang === opt.id
                    ? 'bg-[#064E3B] text-white'
                    : 'text-stone-700 hover:bg-[#F2E9D6]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div
          dir={captionLang === 'ur' ? 'rtl' : 'ltr'}
          className="pt-3 border-t border-[#D8C9AA]/70 space-y-2.5"
        >
          <p
            className={`text-stone-900 font-bold ${
              captionLang === 'ur'
                ? 'font-nastaleeq text-xl leading-[2.0]'
                : 'text-sm sm:text-base leading-relaxed'
            }`}
          >
            {facebookCaption.question}
          </p>

          <p
            className={`text-stone-700 ${
              captionLang === 'ur'
                ? 'font-nastaleeq text-base leading-[1.95]'
                : 'text-xs sm:text-sm leading-relaxed'
            }`}
          >
            {facebookCaption.cta}
          </p>

          <p dir="ltr" className="text-xs font-semibold text-[#064E3B]/85 leading-relaxed">
            {facebookCaption.hashtags.join('  ')}
          </p>
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={() => void handleCopyFacebookCaption()}
            className={`min-h-[44px] px-5 rounded-xl inline-flex items-center gap-2 text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              captionCopied
                ? 'bg-emerald-700 text-white'
                : 'bg-[#064E3B] hover:bg-emerald-950 text-[#F7DF8D]'
            }`}
          >
            {captionCopied ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <Copy className="w-4 h-4 shrink-0" />
            )}
            <span>
              {captionCopied
                ? isUrdu
                  ? 'کاپی ہو گیا!'
                  : isHindi
                    ? 'कॉपी हो गया!'
                    : 'Copied!'
                : isUrdu
                  ? 'فیس بک کیپشن کاپی کریں'
                  : isHindi
                    ? 'फ़ेसबुक कैप्शन कॉपी करें'
                    : 'Copy Facebook Caption'}
            </span>
          </button>
        </div>
      </div>

      {/* 100-Video Playlist Filters */}
      <div className="bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-500 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder={
                isUrdu
                  ? '100 منفرد ویڈیوز میں عنوان یا شعر تلاش کریں...'
                  : isHindi
                    ? '100 नए वीडियो में शीर्षक या शेर खोजें...'
                    : 'Search 100 fresh videos by title or verse...'
              }
              className="w-full min-h-[44px] ps-10 pe-9 rounded-xl bg-white border border-[#D8C9AA] text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-800"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-w-[36px] min-h-[36px] absolute top-1/2 -translate-y-1/2 end-1 flex items-center justify-center text-stone-500 hover:text-stone-800 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={selectedPoet}
            onChange={(e) => {
              setSelectedPoet(e.target.value);
              setVisibleCount(24);
            }}
            className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D8C9AA] text-sm font-bold text-[#064E3B] focus:outline-none focus:ring-2 focus:ring-emerald-700/25 cursor-pointer"
          >
            <option value="all">
              {isUrdu ? 'تمام قلمی نام' : isHindi ? 'सभी पेशकश' : 'All Attributions'}
            </option>
            {poetOptions.map((p) => (
              <option key={p.en} value={p.en}>
                {isUrdu ? p.ur : isHindi ? p.hi : p.en} ({p.count})
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setVisibleCount(24);
            }}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[#064E3B] text-white'
                : 'bg-white border border-[#D8C9AA] text-[#064E3B] hover:bg-[#F2E9D6]'
            }`}
          >
            {isUrdu
              ? `سب (${ALL_POETRY_VIDEOS.length})`
              : isHindi
                ? `सभी (${ALL_POETRY_VIDEOS.length})`
                : `All (${ALL_POETRY_VIDEOS.length})`}
          </button>

          <button
            type="button"
            onClick={() => {
              setCategoryFilter('saved');
              setVisibleCount(24);
            }}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer ${
              categoryFilter === 'saved'
                ? 'bg-[#064E3B] text-white'
                : 'bg-white border border-[#D8C9AA] text-[#064E3B] hover:bg-[#F2E9D6]'
            }`}
          >
            <Bookmark className="w-3 h-3" />
            <span>
              {isUrdu
                ? `محفوظ (${bookmarks.length})`
                : isHindi
                  ? `सहेजे (${bookmarks.length})`
                  : `Saved (${bookmarks.length})`}
            </span>
          </button>

          {VIDEO_POETRY_CATEGORIES.map((cat) => {
            const count = ALL_POETRY_VIDEOS.filter((v) => v.category === cat.id).length;
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat.id);
                  setVisibleCount(24);
                }}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#064E3B] text-white'
                    : 'bg-white border border-[#D8C9AA] text-[#064E3B] hover:bg-[#F2E9D6]'
                }`}
              >
                {isUrdu ? cat.ur : isHindi ? cat.hi : cat.en} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* 100-Video Grid */}
      {filteredVideos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#D8C9AA] p-10 text-center space-y-2">
          <p className="text-stone-700 font-bold">
            {isUrdu
              ? 'کوئی متعلقہ ویڈیو نہیں ملی۔'
              : isHindi
                ? 'कोई संबंधित वीडियो नहीं मिली।'
                : 'No matching videos found.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSearchQuery('');
              setSelectedPoet('all');
            }}
            className="min-h-[40px] px-4 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
          >
            {isUrdu ? 'فلٹر صاف کریں' : isHindi ? 'फ़िल्टर हटाएँ' : 'Reset Filters'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {displayedVideos.map((v) => {
              const isSelected = v.id === activeVideoId;
              const isSaved = bookmarks.includes(v.id);
              const isDownloaded = downloadedIds.includes(v.id);

              const hasThumb = Boolean(v.featured && v.lineBackgrounds && v.lineBackgrounds[0]);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => selectVideo(v, true)}
                  className={`group text-start rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between bg-[#04241A] text-white ${
                    isSelected
                      ? 'border-[#E5C168] ring-2 ring-[#E5C168]/50'
                      : v.featured
                        ? 'border-[#E5C168]/60 hover:border-[#E5C168]'
                        : 'border-[#0C4F3B] hover:border-[#E5C168]/70'
                  }`}
                >
                  <div
                    className={`relative p-3.5 space-y-2 overflow-hidden ${
                      hasThumb ? 'bg-[#031D15]' : 'bg-gradient-to-b from-[#0A4634] to-[#031D15]'
                    }`}
                  >
                    {hasThumb && v.lineBackgrounds?.[0] && (
                      <>
                        <img
                          src={v.lineBackgrounds[0]}
                          alt={v.titleEn}
                          className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-[#031D15]/60 via-[#031D15]/70 to-[#031D15]/95" />
                      </>
                    )}
                    <div className="relative flex items-center justify-between gap-2 text-[11px] font-bold text-[#F3DDA0]/95 tabular-nums">
                      <span className="truncate">
                        {v.featured
                          ? v.isAnimatedStory
                            ? isUrdu
                              ? `3D کہانی · ${v.storyShots?.length || v.totalVerses} اینی میٹڈ شاٹس`
                              : isHindi
                                ? `3D कहानी · ${v.storyShots?.length || v.totalVerses} एनिमेटेड शॉट्स`
                                : `3D Story · ${v.storyShots?.length || v.totalVerses} Animated Shots`
                            : v.kineticLines
                              ? isUrdu
                                ? `کائنیٹک ایچ ڈی · ${v.lineBackgrounds?.length || v.totalLines} مناظر`
                                : isHindi
                                  ? `काइनेटिक HD · ${v.lineBackgrounds?.length || v.totalLines} सीन`
                                  : `Kinetic HD · ${v.lineBackgrounds?.length || v.totalLines} Scenes`
                              : isUrdu
                                ? `اوریجنل · ${v.lineBackgrounds?.length || v.totalLines} مصور مناظر`
                                : isHindi
                                  ? `ओरिजिनल · ${v.lineBackgrounds?.length || v.totalLines} पेंटेड सीन`
                                  : `Original · ${v.lineBackgrounds?.length || v.totalLines} Painted Scenes`
                          : `#${String(v.index).padStart(3, '0')} · ${
                              isUrdu ? v.moodBadgeUr : isHindi ? v.moodBadgeHi : v.moodBadgeEn
                            }`}
                      </span>
                      <span className="shrink-0 px-1.5 py-0.5 rounded bg-black/45 border border-[#E5C168]/30">
                        {formatVideoDuration(v.estimatedSeconds)}
                      </span>
                    </div>

                    <div
                      dir="rtl"
                      className="relative font-nastaleeq text-xl leading-[2.05] text-[#F8FAFC] group-hover:text-[#F7DF8D] transition-colors line-clamp-1"
                    >
                      {v.titleUr}
                    </div>

                    <div className="relative text-xs text-[#E5C168] font-semibold line-clamp-1">
                      — {isUrdu ? v.penNameUr : isHindi ? v.penNameHi : v.penNameEn}
                    </div>
                  </div>

                  <div className="px-3.5 py-2 bg-black/30 border-t border-[#E5C168]/15 flex items-center justify-between text-[11px] text-[#CBD5E1] font-semibold">
                    <span>
                      {v.totalVerses} {isUrdu ? 'اشعار' : isHindi ? 'शेर' : 'couplets'} · {v.totalLines}{' '}
                      {isUrdu ? 'مصرعے' : isHindi ? 'पंक्तियाँ' : 'lines'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isDownloaded && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                      {isSaved && <Bookmark className="w-3.5 h-3.5 text-[#E5C168] fill-current" />}
                      <Play className="w-3.5 h-3.5 text-[#E5C168]" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 36)}
                className="min-h-[44px] px-6 rounded-xl bg-[#064E3B] hover:bg-emerald-950 text-white text-sm font-black cursor-pointer transition-colors"
              >
                {isUrdu
                  ? `مزید ویڈیوز دکھائیں (${filteredVideos.length - visibleCount} باقی)`
                  : isHindi
                    ? `और वीडियो दिखाएँ (${filteredVideos.length - visibleCount} शेष)`
                    : `Load More Videos (${filteredVideos.length - visibleCount} remaining)`}
              </button>
            </div>
          )}
        </div>
      )}

      <VideoDownloadModal
        state={downloadState}
        language={language}
        onMinimize={() => patchDownloadState({ minimized: true })}
        onRestore={() => patchDownloadState({ minimized: false })}
        onCancel={handleCancelExport}
        onRetry={() => void handleRetryDownload()}
        onSaveAgain={handleSaveAgain}
        onSaveRawFallback={handleSaveRawFallback}
        onClose={handleCloseDownloadModal}
      />
    </div>
  );
};
