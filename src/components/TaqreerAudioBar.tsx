import React from 'react';
import {
  Loader2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
} from 'lucide-react';
import {
  FullTaqreerSpeech,
  TAQREER_DURATION_OPTIONS,
  TaqreerDuration,
  TaqreerScript,
} from '../lib/taqreer';
import {
  resolveVoiceLang,
  TAQREER_PLAYBACK_SPEEDS,
  TaqreerPlaybackSpeed,
  taqreerVoiceController,
  TaqreerVoiceSnapshot,
} from '../lib/taqreer/taqreerVoicePlayer';

interface TaqreerAudioBarProps {
  variant: 'book' | 'folder';
  speech?: FullTaqreerSpeech | null;
  activeScript: TaqreerScript;
  activeDuration: TaqreerDuration;
  snapshot: TaqreerVoiceSnapshot;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const TaqreerAudioBar: React.FC<TaqreerAudioBarProps> = ({
  variant,
  speech,
  activeScript,
  activeDuration,
  snapshot,
}) => {
  const isUr = activeScript === 'ur';
  const isHi = activeScript === 'hi';
  const voiceLang = resolveVoiceLang(activeScript);
  const fontClass = isUr ? 'font-nastaleeq' : isHi ? 'font-hindi' : 'font-sans';

  const isThisSpeechActive =
    variant === 'folder'
      ? Boolean(snapshot.speechId)
      : Boolean(speech && snapshot.speechId === speech.id);

  const isLoading = isThisSpeechActive && snapshot.status === 'loading';
  const isPlaying = isThisSpeechActive && snapshot.status === 'playing';
  const isPaused = isThisSpeechActive && snapshot.status === 'paused';
  const isError = isThisSpeechActive && snapshot.status === 'error';

  const activeDurationLabel =
    TAQREER_DURATION_OPTIONS.find((d) => d.id === activeDuration)?.shortLabel[activeScript] ||
    '15 min';

  if (variant === 'folder' && !snapshot.speechId) {
    return null;
  }

  const handlePrimaryPlayPause = () => {
    if (variant === 'book' && speech) {
      void taqreerVoiceController.playOrToggleSpeech(speech, activeScript, activeDuration);
      return;
    }
    if (isPlaying) {
      taqreerVoiceController.pause();
    } else if (isPaused) {
      void taqreerVoiceController.resume();
    }
  };

  const handleRetry = () => {
    if (speech) {
      void taqreerVoiceController.playOrToggleSpeech(
        speech,
        activeScript,
        activeDuration,
        snapshot.currentSegmentIndex
      );
    }
  };

  const voiceBadgeText =
    voiceLang === 'hi'
      ? isUr
        ? 'ہندی خطیب آواز'
        : isHi
          ? 'हिंदी ख़तीब आवाज़'
          : 'Hindi Khateeb Voice'
      : isUr
        ? 'اردو خطیب آواز'
        : isHi
          ? 'उर्दू ख़तीब आवाज़'
          : 'Urdu Khateeb Voice';

  const idleTitle = isUr
    ? 'جوشیلے خطیب انداز میں پورا بیان سنیں'
    : isHi
      ? 'जोशीले ख़तीब अंदाज़ में पूरा बयान सुनें'
      : 'Joshile Khateeb Andaz mein Poora Bayan Sunein';

  const activeTitleText =
    variant === 'folder'
      ? snapshot.speechTitle?.[activeScript] || ''
      : speech?.title[activeScript] || '';

  const sectionLabelText =
    snapshot.currentSegmentLabel?.[activeScript] ||
    (isUr ? 'بیان جاری ہے' : isHi ? 'बयान जारी है' : 'Bayan Jari Hai');

  const progressPct = Math.round(
    isThisSpeechActive && snapshot.totalSegments > 0
      ? ((snapshot.currentSegmentIndex + snapshot.segmentProgress) / snapshot.totalSegments) * 100
      : 0
  );

  return (
    <div
      dir={isUr ? 'rtl' : 'ltr'}
      className={`no-print max-w-4xl mx-auto bg-white rounded-2xl border ${
        isThisSpeechActive ? 'border-emerald-700/70' : 'border-stone-200'
      } p-3.5 sm:p-4 space-y-3 ${fontClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Primary Play/Pause + Title / Section Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={handlePrimaryPlayPause}
            aria-label={
              isPlaying
                ? 'Pause Bayan'
                : isPaused
                  ? 'Resume Bayan'
                  : 'Play Joshila Voice Bayan'
            }
            className="min-w-[48px] min-h-[48px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white inline-flex items-center justify-center gap-2 text-sm sm:text-base font-bold transition-colors cursor-pointer shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5 shrink-0" />
            ) : (
              <Play className="w-5 h-5 shrink-0" />
            )}
            <span className={isUr ? 'text-lg leading-none' : ''}>
              {isLoading
                ? isUr
                  ? 'تیار ہو رہا ہے...'
                  : isHi
                    ? 'तैयार हो रहा है...'
                    : 'Loading...'
                : isPlaying
                  ? isUr
                    ? 'روکیں (Pause)'
                    : isHi
                      ? 'रोकें (Pause)'
                      : 'Pause'
                  : isPaused
                    ? isUr
                      ? 'جاری رکھیں'
                      : isHi
                        ? 'जारी रखें'
                        : 'Resume'
                    : isUr
                      ? 'بیان سنیں'
                      : isHi
                        ? 'बयान सुनें'
                        : 'Play Bayan'}
            </span>
          </button>

          <div className="min-w-0 flex-1">
            {isThisSpeechActive ? (
              <>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm font-bold text-emerald-900">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{sectionLabelText}</span>
                  </span>
                  <span className="text-stone-400">·</span>
                  <span className="tabular-nums font-sans text-xs text-stone-600">
                    {snapshot.currentSegmentIndex + 1} / {snapshot.totalSegments}
                  </span>
                  {snapshot.segmentDurationSec > 0 && (
                    <>
                      <span className="text-stone-400">·</span>
                      <span className="tabular-nums font-sans text-xs text-stone-600">
                        {formatSec(snapshot.segmentCurrentSec)} /{' '}
                        {formatSec(snapshot.segmentDurationSec)}
                      </span>
                    </>
                  )}
                </div>
                {variant === 'folder' && activeTitleText && (
                  <div className="text-sm sm:text-base font-bold text-[#0A0A0A] truncate">
                    {activeTitleText}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="text-sm sm:text-base font-bold text-[#0A0A0A] truncate">
                  {idleTitle}
                </div>
                <div className="text-xs text-stone-600 flex flex-wrap items-center gap-x-2 font-sans">
                  <span>{voiceBadgeText}</span>
                  <span className="text-stone-300">·</span>
                  <span className="tabular-nums">{activeDurationLabel}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Prev / Next / Stop + Speed Selector */}
        <div dir="ltr" className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
          {isThisSpeechActive && (
            <>
              <button
                type="button"
                onClick={() => void taqreerVoiceController.prevSegment()}
                disabled={snapshot.currentSegmentIndex === 0 && snapshot.segmentCurrentSec <= 3}
                title="Previous Section"
                aria-label="Previous Section"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-stone-200 disabled:opacity-40 text-stone-800 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => void taqreerVoiceController.nextSegment()}
                title="Next Section"
                aria-label="Next Section"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => taqreerVoiceController.stop()}
                title="Stop Audio"
                aria-label="Stop Audio"
                className="min-w-[44px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-red-50 hover:text-red-700 text-stone-700 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            </>
          )}

          {/* Playback Speed Pills */}
          <div
            role="group"
            aria-label="Playback speed"
            className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200 font-sans"
          >
            {TAQREER_PLAYBACK_SPEEDS.map((spd: TaqreerPlaybackSpeed) => {
              const selected = snapshot.playbackSpeed === spd;
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => taqreerVoiceController.setPlaybackSpeed(spd)}
                  className={`min-h-[36px] min-w-[40px] px-2 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                    selected
                      ? 'bg-emerald-800 text-white'
                      : 'text-stone-700 hover:bg-white hover:text-stone-900'
                  }`}
                >
                  {spd}x
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clean Progress Track when active */}
      {isThisSpeechActive && (
        <div dir="ltr" className="space-y-1.5">
          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-800 transition-all duration-300 rounded-full"
              style={{ width: `${Math.max(4, Math.min(100, progressPct))}%` }}
            />
          </div>

          {snapshot.isFallbackVoice && (
            <div className="text-[11px] text-stone-500 font-sans">
              {isUr
                ? 'آف لائن ڈیوائس وائس موڈ فعال ہے'
                : isHi
                  ? 'ऑफ़लाइन डिवाइस वॉइस मोड सक्रिय है'
                  : 'Offline device voice fallback active'}
            </div>
          )}

          {isError && snapshot.errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 font-sans">
              <span>{snapshot.errorMessage}</span>
              {speech && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1 font-bold underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
