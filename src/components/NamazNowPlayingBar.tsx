import React from 'react';
import { Volume2, RotateCcw, X, Clock } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';

export const NamazNowPlayingBar: React.FC = () => {
  const { language } = useMosque();
  const { activeAlertBanner, voiceStatus, replayBannerVoice, dismissBanner } = usePrayerAlerts();

  if (!activeAlertBanner) return null;

  const prayerName =
    language === 'ur'
      ? activeAlertBanner.nameUrdu
      : language === 'hi'
        ? activeAlertBanner.nameHindi
        : activeAlertBanner.nameEnglish;

  const isPlaying = voiceStatus === 'playing' || voiceStatus === 'loading';

  return (
    <div
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 border-b border-emerald-700/50 text-white px-3 sm:px-8 lg:px-10 py-3 no-print"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
            <Volume2 className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2 text-xs font-bold text-emerald-300">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {language === 'ur'
                  ? `${prayerName} · ${activeAlertBanner.remainingMinutes} منٹ باقی`
                  : language === 'hi'
                    ? `${prayerName} · ${activeAlertBanner.remainingMinutes} मिनट बाकी`
                    : `${prayerName} · ${activeAlertBanner.remainingMinutes} min remaining`}
              </span>
              {activeAlertBanner.prayerTimeStr && (
                <>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span className="tabular-nums text-slate-200">{activeAlertBanner.prayerTimeStr}</span>
                </>
              )}
              {activeAlertBanner.isTest && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-black uppercase">
                  Test
                </span>
              )}
            </div>
            <p className="text-sm font-black text-white truncate mt-0.5">
              {activeAlertBanner.highlightQuote}
            </p>
            <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
              {activeAlertBanner.fazilatMessage}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={replayBannerVoice}
            className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>
              {language === 'ur'
                ? 'اردو فضیلت دوبارہ سنیں'
                : language === 'hi'
                  ? 'उर्दू फ़ज़ीलत दोबारा सुनें'
                  : 'Replay Urdu Fazilat'}
            </span>
          </button>

          <button
            type="button"
            onClick={dismissBanner}
            className="min-h-[42px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            aria-label={language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Stop'}
          >
            <X className="w-4 h-4 shrink-0" />
            <span>{language === 'ur' ? 'بند' : language === 'hi' ? 'बंद' : 'Stop'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
