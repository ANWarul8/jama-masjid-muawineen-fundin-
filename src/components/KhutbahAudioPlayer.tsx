import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  Loader2,
  Pause,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  KHUTBAH_SEGMENT_HEADINGS,
  type KhutbahEntry,
  type KhutbahSegmentId,
} from '../lib/khutbatShaheedData';
import {
  buildKhutbahAudioPlan,
  fetchKhutbahChunkWav,
  getKhutbahTtsErrorMessage,
  stitchWavBuffers,
  type KhutbahAudioScope,
  type KhutbahVoicePreset,
} from '../lib/khutbahAudioEngine';

interface KhutbahAudioPlayerProps {
  entry: KhutbahEntry;
  activeSegment: KhutbahSegmentId;
  hasSecondSegment: boolean;
  onActiveSegmentSync?: (segment: KhutbahSegmentId) => void;
}

const SPEED_OPTIONS = [0.75, 0.9, 1.0, 1.15, 1.25] as const;

type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export const KhutbahAudioPlayer: React.FC<KhutbahAudioPlayerProps> = ({
  entry,
  activeSegment,
  hasSecondSegment,
  onActiveSegmentSync,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const uiDir = isUrdu ? 'rtl' : 'ltr';

  const [preset, setPreset] = useState<KhutbahVoicePreset>('haram_imam');
  const [scope, setScope] = useState<KhutbahAudioScope>('segment');
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [chunkIndex, setChunkIndex] = useState<number>(0);
  const [chunkTotal, setChunkTotal] = useState<number>(0);
  const [chunkProgress, setChunkProgress] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<{ done: number; total: number }>({
    done: 0,
    total: 0,
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const runTokenRef = useRef<number>(0);
  const playbackSpeedRef = useRef<number>(playbackSpeed);

  const effectiveScope: KhutbahAudioScope = hasSecondSegment ? scope : 'segment';
  const planSegment: KhutbahSegmentId = effectiveScope === 'full' ? 'ula' : activeSegment;

  const plan = useMemo(
    () => buildKhutbahAudioPlan(entry, planSegment, effectiveScope),
    [entry, planSegment, effectiveScope]
  );

  useEffect(() => {
    playbackSpeedRef.current = playbackSpeed;
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const cleanupPlaybackResources = useCallback(() => {
    runTokenRef.current += 1;

    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }

    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    cleanupPlaybackResources();
    setStatus('idle');
    setChunkIndex(0);
    setChunkTotal(plan.length);
    setChunkProgress(0);
    setErrorMessage(null);
  }, [cleanupPlaybackResources, plan.length]);

  // Stop & reset whenever sermon, active segment (in segment mode only), preset, or scope changes
  useEffect(() => {
    cleanupPlaybackResources();
    setStatus('idle');
    setChunkIndex(0);
    setChunkTotal(plan.length);
    setChunkProgress(0);
    setErrorMessage(null);
    return () => {
      cleanupPlaybackResources();
    };
  }, [entry.id, planSegment, effectiveScope, preset, plan.length, cleanupPlaybackResources]);

  const playFromChunk = useCallback(
    async (startIdx: number) => {
      if (plan.length === 0) return;

      cleanupPlaybackResources();
      const myToken = runTokenRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setErrorMessage(null);
      setChunkTotal(plan.length);

      try {
        for (let idx = startIdx; idx < plan.length; idx += 1) {
          if (runTokenRef.current !== myToken) return;

          const chunk = plan[idx];
          setChunkIndex(idx);
          setChunkProgress(0);
          setStatus('loading');

          // Auto-follow visible page when crossing from First Khutbah to Second Khutbah in Full mode
          if (effectiveScope === 'full' && hasSecondSegment && onActiveSegmentSync) {
            onActiveSegmentSync(chunk.segment);
          }

          const wavBuffer = await fetchKhutbahChunkWav(
            chunk.text,
            preset,
            controller.signal
          );
          if (runTokenRef.current !== myToken) return;

          // Prefetch the very next chunk silently in the background while current chunk plays
          const nextChunk = plan[idx + 1];
          if (nextChunk) {
            void fetchKhutbahChunkWav(nextChunk.text, preset, controller.signal).catch(() => {
              // Foreground loop will retry and surface any error when reaching that chunk
            });
          }

          const blob = new Blob([wavBuffer], { type: 'audio/wav' });
          const objectUrl = URL.createObjectURL(blob);
          activeObjectUrlRef.current = objectUrl;

          const audio = new Audio(objectUrl);
          audio.playbackRate = playbackSpeedRef.current;
          audioRef.current = audio;

          await new Promise<void>((resolve, reject) => {
            audio.ontimeupdate = () => {
              if (runTokenRef.current !== myToken) return;
              if (audio.duration > 0 && Number.isFinite(audio.duration)) {
                setChunkProgress(Math.min(1, audio.currentTime / audio.duration));
              }
            };
            audio.onended = () => resolve();
            audio.onerror = () => reject(new Error('AUDIO_PLAYBACK_FAILED'));
            audio
              .play()
              .then(() => {
                if (runTokenRef.current === myToken) {
                  setStatus('playing');
                }
              })
              .catch(reject);
          });

          if (runTokenRef.current !== myToken) return;

          if (activeObjectUrlRef.current) {
            URL.revokeObjectURL(activeObjectUrlRef.current);
            activeObjectUrlRef.current = null;
          }
          audioRef.current = null;

          // Brief pause between clauses or 1.2s Mimbar pause between First & Second Khutbah
          if (idx < plan.length - 1 && chunk.pauseAfterMs > 0) {
            await new Promise<void>((resolve) => {
              pauseTimerRef.current = window.setTimeout(() => {
                pauseTimerRef.current = null;
                resolve();
              }, chunk.pauseAfterMs);
            });
          }
        }

        if (runTokenRef.current === myToken) {
          setStatus('idle');
          setChunkIndex(0);
          setChunkProgress(0);
        }
      } catch (err) {
        if (controller.signal.aborted || runTokenRef.current !== myToken) {
          return;
        }
        const errCode = err instanceof Error ? err.message : 'SYNTHESIS_FAILED';
        setStatus('error');
        setErrorMessage(getKhutbahTtsErrorMessage(errCode, language));
      }
    },
    [
      plan,
      preset,
      effectiveScope,
      hasSecondSegment,
      onActiveSegmentSync,
      cleanupPlaybackResources,
      language,
    ]
  );

  const handlePlayPause = () => {
    if (status === 'playing' && audioRef.current) {
      audioRef.current.pause();
      setStatus('paused');
      return;
    }

    if (status === 'paused' && audioRef.current) {
      audioRef.current.playbackRate = playbackSpeedRef.current;
      void audioRef.current.play().then(() => setStatus('playing'));
      return;
    }

    void playFromChunk(0);
  };

  const handleDownloadWav = async () => {
    if (downloading || plan.length === 0) return;

    setDownloading(true);
    setErrorMessage(null);
    setDownloadProgress({ done: 0, total: plan.length });

    const controller = new AbortController();
    try {
      const collected: Array<{ buffer: ArrayBuffer; pauseAfterMs: number }> = [];
      for (let i = 0; i < plan.length; i += 1) {
        const chunk = plan[i];
        const buffer = await fetchKhutbahChunkWav(chunk.text, preset, controller.signal);
        collected.push({ buffer, pauseAfterMs: chunk.pauseAfterMs });
        setDownloadProgress({ done: i + 1, total: plan.length });
      }

      const wavBlob = stitchWavBuffers(collected);
      const url = URL.createObjectURL(wavBlob);
      const scopeSuffix =
        effectiveScope === 'full' && hasSecondSegment
          ? 'full'
          : activeSegment;
      const filename = `Khutbat-e-Shaheed-${String(entry.chapterNumber).padStart(
        2,
        '0'
      )}-${scopeSuffix}.wav`;

      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch (err) {
      const errCode = err instanceof Error ? err.message : 'DOWNLOAD_FAILED';
      setErrorMessage(getKhutbahTtsErrorMessage(errCode, language));
    } finally {
      setDownloading(false);
    }
  };

  const overallProgressPercent =
    chunkTotal > 0
      ? Math.round(((chunkIndex + chunkProgress) / chunkTotal) * 100)
      : 0;

  const activeSegmentShortLabel =
    activeSegment === 'thaniya'
      ? isUrdu
        ? KHUTBAH_SEGMENT_HEADINGS.thaniya.ur
        : isHindi
          ? KHUTBAH_SEGMENT_HEADINGS.thaniya.hi
          : '2nd Khutbah'
      : isUrdu
        ? KHUTBAH_SEGMENT_HEADINGS.ula.ur
        : isHindi
          ? KHUTBAH_SEGMENT_HEADINGS.ula.hi
          : '1st Khutbah';

  return (
    <section
      dir={uiDir}
      aria-label={
        isUrdu
          ? 'امامِ کعبہ انداز آڈیو تلاوت'
          : isHindi
            ? 'इमाम-ए-काबा अंदाज़ ऑडियो'
            : 'Kaaba Imam Style Audio Player'
      }
      className="no-print max-w-4xl mx-auto bg-white border border-zinc-300 rounded-2xl p-3.5 sm:p-4 space-y-3"
    >
      {/* Top Row: Title + Tone Preset Selector + Scope Switch */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 text-amber-200 flex items-center justify-center shrink-0">
            <Volume2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-zinc-900 truncate">
              {isUrdu
                ? 'امامِ حرم انداز آڈیو خطبہ'
                : isHindi
                  ? 'इमाम-ए-काबा अंदाज़ ख़ुत्बा ऑडियो'
                  : 'Kaaba Imam Style Khutbah Audio'}
            </h3>
            <p className="text-[11px] text-zinc-500 tabular-nums truncate">
              {status === 'loading'
                ? isUrdu
                  ? `آڈیو تیار ہو رہا ہے (${chunkIndex + 1}/${chunkTotal})...`
                  : isHindi
                    ? `ऑडियो तैयार हो रहा है (${chunkIndex + 1}/${chunkTotal})...`
                    : `Synthesizing part ${chunkIndex + 1} of ${chunkTotal}...`
                : status === 'playing'
                  ? isUrdu
                    ? `چل رہا ہے · حصہ ${chunkIndex + 1}/${chunkTotal}`
                    : isHindi
                      ? `चल रहा है · भाग ${chunkIndex + 1}/${chunkTotal}`
                      : `Playing · Part ${chunkIndex + 1} of ${chunkTotal}`
                  : status === 'paused'
                    ? isUrdu
                      ? `روکا گیا · حصہ ${chunkIndex + 1}/${chunkTotal}`
                      : isHindi
                        ? `रुका हुआ · भाग ${chunkIndex + 1}/${chunkTotal}`
                        : `Paused · Part ${chunkIndex + 1} of ${chunkTotal}`
                    : isUrdu
                      ? `${plan.length} آڈیو حصے · Gemini عربی آواز`
                      : isHindi
                        ? `${plan.length} ऑडियो भाग · अरबी वाचन`
                        : `${plan.length} audio parts · Arabic recitation`}
            </p>
          </div>
        </div>

        {/* Vocal Preset & Scope Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Tone Preset Toggle */}
          <div
            role="group"
            aria-label="Vocal tone preset"
            className="inline-flex p-0.5 rounded-xl bg-zinc-100 border border-zinc-200"
          >
            <button
              type="button"
              onClick={() => setPreset('haram_imam')}
              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                preset === 'haram_imam'
                  ? 'bg-emerald-950 text-white'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              {isUrdu
                ? 'امامِ حرم'
                : isHindi
                  ? 'हरम इमाम'
                  : 'Haram Imam'}
            </button>
            <button
              type="button"
              onClick={() => setPreset('calm_teaching')}
              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                preset === 'calm_teaching'
                  ? 'bg-emerald-950 text-white'
                  : 'text-zinc-700 hover:text-zinc-950'
              }`}
            >
              {isUrdu
                ? 'آسان تدریسی'
                : isHindi
                  ? 'शांत शिक्षा'
                  : 'Calm Teaching'}
            </button>
          </div>

          {/* Scope Toggle (Current Segment vs Full Khutbah) */}
          {hasSecondSegment && (
            <div
              role="group"
              aria-label="Playback scope"
              className="inline-flex p-0.5 rounded-xl bg-zinc-100 border border-zinc-200"
            >
              <button
                type="button"
                onClick={() => setScope('segment')}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  effectiveScope === 'segment'
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-700 hover:text-zinc-950'
                }`}
              >
                {activeSegmentShortLabel}
              </button>
              <button
                type="button"
                onClick={() => setScope('full')}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  effectiveScope === 'full'
                    ? 'bg-zinc-950 text-white'
                    : 'text-zinc-700 hover:text-zinc-950'
                }`}
              >
                {isUrdu
                  ? 'مکمل خطبہ'
                  : isHindi
                    ? 'पूरा ख़ुत्बा'
                    : 'Full Khutbah'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Progress Track */}
      <div className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden">
        <div
          className="h-full bg-emerald-800 transition-transform duration-150 origin-left"
          style={{
            transform: `scaleX(${Math.max(0, Math.min(1, overallProgressPercent / 100))})`,
            transformOrigin: isUrdu ? 'right' : 'left',
          }}
        />
      </div>

      {/* Transport Controls Row: Play/Pause, Stop, Speed, WAV Download */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePlayPause}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>
                  {isUrdu ? 'تیار ہو رہا ہے' : isHindi ? 'लोड हो रहा है' : 'Preparing'}
                </span>
              </>
            ) : status === 'playing' ? (
              <>
                <Pause className="w-4 h-4 shrink-0" />
                <span>{isUrdu ? 'وقفہ' : isHindi ? 'रोकें' : 'Pause'}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 shrink-0" />
                <span>
                  {status === 'paused'
                    ? isUrdu
                      ? 'جاری رکھیں'
                      : isHindi
                        ? 'जारी रखें'
                        : 'Resume'
                    : effectiveScope === 'full' && hasSecondSegment
                      ? isUrdu
                        ? 'مکمل چلائیں'
                        : isHindi
                          ? 'पूरा सुनें'
                          : 'Play Full'
                      : isUrdu
                        ? 'سنیں'
                        : isHindi
                          ? 'सुनें'
                          : 'Play'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={stopPlayback}
            disabled={status === 'idle'}
            aria-label={isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Stop playback'}
            className="min-h-[42px] min-w-[42px] px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-900 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">
              {isUrdu ? 'بند' : isHindi ? 'बंद' : 'Stop'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Speed Selector */}
          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-600">
            <span>{isUrdu ? 'رفتار:' : isHindi ? 'गति:' : 'Speed:'}</span>
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
              aria-label="Playback speed"
              className="min-h-[40px] px-2.5 rounded-xl bg-zinc-50 border border-zinc-300 text-zinc-900 text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-800/20 cursor-pointer"
            >
              {SPEED_OPTIONS.map((spd) => (
                <option key={spd} value={spd}>
                  {spd.toFixed(spd % 1 === 0 ? 1 : 2).replace(/0$/, '')}×
                </option>
              ))}
            </select>
          </label>

          {/* WAV Download Button */}
          <button
            type="button"
            onClick={() => void handleDownloadWav()}
            disabled={downloading}
            className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-zinc-100 disabled:opacity-60 border border-zinc-300 text-zinc-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span className="tabular-nums">
                  {downloadProgress.done}/{downloadProgress.total}
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {isUrdu ? 'WAV ڈاؤن لوڈ' : isHindi ? 'WAV डाउनलोड' : 'Download WAV'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Explicit Error Banner (zero silent fallback) */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
          <p className="font-medium leading-snug">{errorMessage}</p>
        </div>
      )}
    </section>
  );
};
