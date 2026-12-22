import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FolderOpen,
  Loader2,
  Pause,
  Play,
  Printer,
  Search,
  Square,
  X,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { ReadingFontSize } from './FazailAmaalReader';
import {
  ALL_TAQREER_SPEECHES,
  FullTaqreerSpeech,
  getHijriMonthMeta,
  getSpeechesByHijriMonth,
  HIJRI_MONTH_FOLDERS,
  HijriMonthId,
  MUKHTASAR_KHUTBA_ARABIC,
  MUKHTASAR_KHUTBA_LABEL,
  TAQREER_DURATION_OPTIONS,
  TaqreerCouplet,
  TaqreerDuration,
  TaqreerHadith,
  TaqreerQuranVerse,
  TaqreerScript,
} from '../lib/taqreer';
import { exportTaqreerToPdf } from '../lib/taqreer/taqreerPdfExport';
import { triggerDirectPrint } from '../lib/pdfGenerator';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';
import { TaqreerAudioBar } from './TaqreerAudioBar';
import {
  TaqreerSectionKey,
  taqreerVoiceController,
  useTaqreerVoice,
} from '../lib/taqreer/taqreerVoicePlayer';
import {
  ALL_JUMUAH_BLUEPRINTS,
  getJumuahByHijriMonth,
  getJumuahById,
  isJumuahSpeechSaved,
  JUMUAH_FRIDAY_LABELS,
  type JumuahSpeechBlueprint,
} from '../lib/taqreer/jumuahIndex';
import { JumuahBayanReader } from './JumuahBayanReader';

interface TwelveMonthsTaqreerViewProps {
  fontSize: ReadingFontSize;
  registerInnerBack?: (handler: (() => boolean) | null) => void;
  onPushHistory?: (tag: string) => void;
}

const SCRIPT_TABS: { id: TaqreerScript; label: string }[] = [
  { id: 'ur', label: 'اردو' },
  { id: 'roman', label: 'Roman Urdu' },
  { id: 'hi', label: 'हिंदी' },
];

function getInitialScript(appLang: string): TaqreerScript {
  if (appLang === 'ur') return 'ur';
  if (appLang === 'hi') return 'hi';
  return 'roman';
}

export const TwelveMonthsTaqreerView: React.FC<TwelveMonthsTaqreerViewProps> = ({
  fontSize,
  registerInnerBack,
  onPushHistory,
}) => {
  const { language } = useMosque();
  const [activeScript, setActiveScript] = useState<TaqreerScript>(() => getInitialScript(language));
  const [activeDuration, setActiveDuration] = useState<TaqreerDuration>('15');
  const [selectedMonthId, setSelectedMonthId] = useState<HijriMonthId | null>(null);
  const [selectedSpeechId, setSelectedSpeechId] = useState<string | null>(null);
  const [selectedJumuahId, setSelectedJumuahId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfProgressLabel, setPdfProgressLabel] = useState<string | null>(null);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const readerTopRef = useRef<HTMLDivElement | null>(null);
  const voiceSnapshot = useTaqreerVoice();

  // Sync voice queue cleanly when script or speech length changes
  useEffect(() => {
    taqreerVoiceController.syncContextIfChanged(activeScript, activeDuration);
  }, [activeScript, activeDuration]);

  // Stop voice audio cleanly when exiting 12 Months Taqreer view
  useEffect(() => {
    return () => {
      taqreerVoiceController.stop();
    };
  }, []);

  // Sync default script when app language changes while on folder overview
  useEffect(() => {
    if (!selectedSpeechId && !selectedJumuahId) {
      setActiveScript(getInitialScript(language));
    }
  }, [language, selectedSpeechId, selectedJumuahId]);

  // Wire nested back navigation: Speech/Jumuah Reader -> Month Folder -> 12 Months Grid
  useEffect(() => {
    if (!registerInnerBack) return;
    if (!selectedSpeechId && !selectedJumuahId && !selectedMonthId) {
      registerInnerBack(null);
      return;
    }
    registerInnerBack(() => {
      if (selectedJumuahId) {
        setSelectedJumuahId(null);
        setExportFeedback(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (selectedSpeechId) {
        setSelectedSpeechId(null);
        setExportFeedback(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (selectedMonthId) {
        setSelectedMonthId(null);
        setExportFeedback(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      return false;
    });
    return () => registerInnerBack(null);
  }, [registerInnerBack, selectedJumuahId, selectedSpeechId, selectedMonthId]);

  const isUrScript = activeScript === 'ur';
  const isHiScript = activeScript === 'hi';
  const scriptDir = isUrScript ? 'rtl' : 'ltr';
  const scriptFontClass = isUrScript
    ? 'font-nastaleeq'
    : isHiScript
      ? 'font-hindi'
      : 'font-sans';

  const selectedMonthMeta = useMemo(
    () => (selectedMonthId ? getHijriMonthMeta(selectedMonthId) : undefined),
    [selectedMonthId]
  );

  // Strict month-isolated speeches (only the 3 speeches belonging to selectedMonthId)
  const monthSpeeches = useMemo(
    () => (selectedMonthId ? getSpeechesByHijriMonth(selectedMonthId) : []),
    [selectedMonthId]
  );

  // 4 weekly 30–40 min Jumu'ah speeches for selected Hijri month
  const monthJumuahSpeeches = useMemo(
    () => (selectedMonthId ? getJumuahByHijriMonth(selectedMonthId) : []),
    [selectedMonthId]
  );

  const selectedJumuahBlueprint: JumuahSpeechBlueprint | null = useMemo(() => {
    if (!selectedJumuahId) return null;
    return getJumuahById(selectedJumuahId) || null;
  }, [selectedJumuahId]);

  const selectedSpeech: FullTaqreerSpeech | null = useMemo(() => {
    if (!selectedSpeechId) return null;
    return ALL_TAQREER_SPEECHES.find((s) => s.id === selectedSpeechId) || null;
  }, [selectedSpeechId]);

  const selectedSpeechIndex = useMemo(() => {
    if (!selectedSpeech) return -1;
    return monthSpeeches.findIndex((s) => s.id === selectedSpeech.id);
  }, [selectedSpeech, monthSpeeches]);

  const prevSpeech =
    selectedSpeechIndex > 0 ? monthSpeeches[selectedSpeechIndex - 1] : null;
  const nextSpeech =
    selectedSpeechIndex >= 0 && selectedSpeechIndex < monthSpeeches.length - 1
      ? monthSpeeches[selectedSpeechIndex + 1]
      : null;

  // Global search across all 36 speeches (all 3 scripts, including shers & waqiah)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_TAQREER_SPEECHES.filter((speech) => {
      const month = getHijriMonthMeta(speech.monthId);
      const sherAndWaqiahText = [
        speech.openingShers[0].line1.ur,
        speech.openingShers[0].line1.roman,
        speech.openingShers[0].line1.hi,
        speech.openingShers[0].line2.ur,
        speech.openingShers[0].line2.roman,
        speech.openingShers[0].line2.hi,
        speech.openingShers[1].line1.ur,
        speech.openingShers[1].line1.roman,
        speech.openingShers[1].line1.hi,
        speech.openingShers[1].line2.ur,
        speech.openingShers[1].line2.roman,
        speech.openingShers[1].line2.hi,
        speech.midSher.line1.ur,
        speech.midSher.line1.roman,
        speech.midSher.line1.hi,
        speech.midSher.line2.ur,
        speech.midSher.line2.roman,
        speech.midSher.line2.hi,
        speech.extension.climaxSher.line1.ur,
        speech.extension.climaxSher.line1.roman,
        speech.extension.climaxSher.line1.hi,
        speech.extension.closingSher.line1.ur,
        speech.extension.closingSher.line1.roman,
        speech.extension.closingSher.line1.hi,
        speech.extension.waqiah.title.ur,
        speech.extension.waqiah.title.roman,
        speech.extension.waqiah.title.hi,
      ];
      const haystack = [
        speech.title.ur,
        speech.title.roman,
        speech.title.hi,
        speech.occasion.ur,
        speech.occasion.roman,
        speech.occasion.hi,
        speech.opening.ur,
        speech.opening.roman,
        speech.opening.hi,
        month?.name.ur || '',
        month?.name.roman || '',
        month?.name.hi || '',
        ...sherAndWaqiahText,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery]);

  const jumuahSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_JUMUAH_BLUEPRINTS.filter((bp) => {
      const month = getHijriMonthMeta(bp.monthId);
      const friday = JUMUAH_FRIDAY_LABELS[bp.fridayNumber];
      const haystack = [
        bp.title.ur,
        bp.title.roman,
        bp.title.hi,
        bp.theme.ur,
        bp.theme.roman,
        bp.theme.hi,
        bp.openingSummary.ur,
        bp.openingSummary.roman,
        bp.openingSummary.hi,
        friday.ur,
        friday.roman,
        friday.hi,
        month?.name.ur || '',
        month?.name.roman || '',
        month?.name.hi || '',
        'جمعہ',
        'jumuah',
        'juma',
        'जुमा',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery]);

  // Dynamic typography sizing synced with Kitab o Hadees fontSize control
  const titleSizeClass = useMemo(() => {
    if (isUrScript) {
      if (fontSize === 'medium') return 'text-2xl sm:text-3xl leading-[2.2]';
      if (fontSize === 'xlarge') return 'text-4xl sm:text-5xl leading-[2.4]';
      return 'text-3xl sm:text-4xl leading-[2.3]';
    }
    if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-snug';
    if (fontSize === 'xlarge') return 'text-3xl sm:text-4xl leading-snug';
    return 'text-2xl sm:text-3xl leading-snug';
  }, [fontSize, isUrScript]);

  const bodySizeClass = useMemo(() => {
    if (isUrScript) {
      if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-[2.35]';
      if (fontSize === 'xlarge') return 'text-[26px] sm:text-[30px] leading-[2.6]';
      return 'text-2xl sm:text-[26px] leading-[2.45]';
    }
    if (fontSize === 'medium') return 'text-base sm:text-lg leading-[1.82]';
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-[1.86]';
    return 'text-lg sm:text-xl leading-[1.84]';
  }, [fontSize, isUrScript]);

  const coupletSizeClass = useMemo(() => {
    if (isUrScript) {
      if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-[2.35]';
      if (fontSize === 'xlarge') return 'text-[26px] sm:text-[30px] leading-[2.55]';
      return 'text-2xl sm:text-[26px] leading-[2.45]';
    }
    if (fontSize === 'medium') return 'text-base sm:text-lg leading-[1.85]';
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-[1.88]';
    return 'text-lg sm:text-xl leading-[1.85]';
  }, [fontSize, isUrScript]);

  const subtextSizeClass = useMemo(() => {
    if (isUrScript) {
      return 'text-lg sm:text-xl leading-[2.15]';
    }
    return 'text-sm sm:text-base leading-relaxed';
  }, [isUrScript]);

  const openMonthFolder = (monthId: HijriMonthId) => {
    setSelectedMonthId(monthId);
    setSelectedSpeechId(null);
    setSelectedJumuahId(null);
    setExportFeedback(null);
    onPushHistory?.(`taqreer-month-${monthId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSpeech = (speech: FullTaqreerSpeech) => {
    setSelectedMonthId(speech.monthId);
    setSelectedSpeechId(speech.id);
    setSelectedJumuahId(null);
    setExportFeedback(null);
    onPushHistory?.(`taqreer-speech-${speech.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJumuahSpeech = (bp: JumuahSpeechBlueprint) => {
    taqreerVoiceController.stop();
    setSelectedMonthId(bp.monthId);
    setSelectedSpeechId(null);
    setSelectedJumuahId(bp.id);
    setExportFeedback(null);
    onPushHistory?.(`taqreer-jumuah-${bp.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildSuggestedFileName = (
    speech: FullTaqreerSpeech,
    script: TaqreerScript,
    duration: TaqreerDuration
  ): string => {
    const monthMeta = getHijriMonthMeta(speech.monthId);
    const monthSlug = (monthMeta?.id || speech.monthId).replace(/_/g, '-');
    const scriptTag = script === 'ur' ? 'urdu' : script === 'hi' ? 'hindi' : 'roman-urdu';
    return `Muawineen-Unified-Hub-${monthSlug}-taqreer-${speech.orderInMonth}-${duration}min-${scriptTag}.pdf`;
  };

  const handlePrint = () => {
    if (!selectedSpeech) return;
    const fileName = buildSuggestedFileName(selectedSpeech, activeScript, activeDuration);
    triggerDirectPrint('printable-pdf-sheet', activeScript, fileName);
  };

  const handleDownloadPdf = async () => {
    if (!selectedSpeech || !selectedMonthMeta || isExportingPdf) return;

    setIsExportingPdf(true);
    setPdfProgressLabel(null);
    setExportFeedback(null);

    try {
      const fileName = buildSuggestedFileName(selectedSpeech, activeScript, activeDuration);
      const result = await exportTaqreerToPdf({
        speech: selectedSpeech,
        monthMeta: selectedMonthMeta,
        activeScript,
        activeDuration,
        fileName,
        onProgress: (_current, _total, status) => {
          setPdfProgressLabel(status);
        },
      });

      if (result) {
        setExportFeedback(
          isUrScript
            ? `${result.pageCount} صاف صفحات کی پی ڈی ایف کامیابی سے ڈاؤن لوڈ ہو گئی۔`
            : isHiScript
              ? `${result.pageCount} साफ़ पेजों की PDF सफलतापूर्वक डाउनलोड हो गई।`
              : `${result.pageCount} saaf pages ki PDF kamyabi se download ho gayi.`
        );
      } else {
        setExportFeedback(
          isUrScript
            ? 'پی ڈی ایف تیار کرنے میں دشواری ہوئی، براہِ کرم پرنٹ کا آپشن استعمال کریں۔'
            : isHiScript
              ? 'PDF बनाने में दिक्कत आई, कृपया प्रिंट विकल्प का उपयोग करें।'
              : 'PDF banane mein dikkat aayi, barah-e-karam Print option istemal karein.'
        );
      }
    } catch {
      setExportFeedback(
        isUrScript
          ? 'پی ڈی ایف تیار کرنے میں دشواری ہوئی، براہِ کرم پرنٹ کا آپشن استعمال کریں۔'
          : isHiScript
            ? 'PDF बनाने में दिक्कत आई, कृपया प्रिंट विकल्प का उपयोग करें।'
            : 'PDF banane mein dikkat aayi, barah-e-karam Print option istemal karein.'
      );
    } finally {
      setIsExportingPdf(false);
      setPdfProgressLabel(null);
    }
  };

  const scriptNameDisplay =
    activeScript === 'ur' ? 'اردو' : activeScript === 'hi' ? 'हिंदी' : 'Roman Urdu';

  const activeDurationOption = useMemo(
    () => TAQREER_DURATION_OPTIONS.find((d) => d.id === activeDuration) || TAQREER_DURATION_OPTIONS[2],
    [activeDuration]
  );

  // Reusable 3-script segmented switcher
  const renderScriptSwitcher = () => (
    <div
      dir="ltr"
      role="tablist"
      aria-label="Language script switcher"
      className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200 shrink-0"
    >
      {SCRIPT_TABS.map((tab) => {
        const active = activeScript === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              setActiveScript(tab.id);
              setExportFeedback(null);
            }}
            className={`min-h-[44px] px-3.5 sm:px-4 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              tab.id === 'ur'
                ? 'font-nastaleeq text-lg leading-none'
                : tab.id === 'hi'
                  ? 'font-hindi'
                  : 'font-sans'
            } ${
              active
                ? 'bg-emerald-800 text-white'
                : 'text-stone-700 hover:bg-white hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );

  // Reusable 3-duration segmented switcher (8-10 | 10-12 | 15 min)
  const renderDurationSwitcher = () => (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="inline-flex items-center gap-1.5 text-stone-600 text-xs sm:text-sm font-bold shrink-0">
        <Clock className="w-4 h-4 text-emerald-800 shrink-0" />
        <span className={isUrScript ? 'font-nastaleeq text-base leading-none' : isHiScript ? 'font-hindi' : 'font-sans'}>
          {isUrScript ? 'بیان کا دورانیہ:' : isHiScript ? 'बयान की लंबाई:' : 'Bayan Length:'}
        </span>
      </div>

      <div
        dir="ltr"
        role="tablist"
        aria-label="Speech duration selector"
        className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200 overflow-x-auto max-w-full"
      >
        {TAQREER_DURATION_OPTIONS.map((opt) => {
          const active = activeDuration === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveDuration(opt.id);
                setExportFeedback(null);
              }}
              className={`min-h-[44px] px-3 sm:px-3.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                isUrScript
                  ? 'font-nastaleeq text-base leading-none'
                  : isHiScript
                    ? 'font-hindi'
                    : 'font-sans'
              } ${
                active
                  ? 'bg-emerald-800 text-white'
                  : 'text-stone-700 hover:bg-white hover:text-stone-900'
              }`}
            >
              {opt.label[activeScript]}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Reusable symmetrical poetry couplet block for screen reader (seamless white book style)
  const renderScreenCouplet = (couplet: TaqreerCouplet, key?: string | number) => (
    <div key={key} className="text-center space-y-0.5">
      <p className={`font-semibold text-[#0A0A0A] ${coupletSizeClass}`}>
        {couplet.line1[activeScript]}
      </p>
      <p className={`font-semibold text-[#0A0A0A] ${coupletSizeClass}`}>
        {couplet.line2[activeScript]}
      </p>
    </div>
  );

  // Reusable Qur'anic Ayat block for screen reader (pure white blended with fine hairline)
  const renderScreenQuranCard = (verse: TaqreerQuranVerse, isSecond: boolean) => (
    <section className="book-entry-block bg-white border-y border-zinc-300 py-3.5 px-2 sm:px-4 space-y-2.5">
      <div className={`text-zinc-700 font-bold ${subtextSizeClass}`}>
        {isSecond
          ? isUrScript
            ? `دوسری آیتِ کریمہ · ${verse.reference.ur}`
            : isHiScript
              ? `दूसरी क़ुरआनी आयत · ${verse.reference.hi}`
              : `Second Qur'anic Ayat · ${verse.reference.roman}`
          : isUrScript
            ? `آیتِ کریمہ · ${verse.reference.ur}`
            : isHiScript
              ? `क़ुरआनी आयत · ${verse.reference.hi}`
              : `Qur'anic Ayat · ${verse.reference.roman}`}
      </div>

      <p
        dir="rtl"
        lang="ar"
        className="font-quran text-2xl sm:text-3xl leading-[2.32] text-[#0A0A0A] text-right"
      >
        {verse.arabic}
      </p>

      <p className={`text-[#18181B] pt-2 border-t border-zinc-200 ${bodySizeClass}`}>
        {verse.translation[activeScript]}
      </p>
    </section>
  );

  // Reusable Hadith block for screen reader (pure white blended with fine hairline)
  const renderScreenHadithCard = (hadith: TaqreerHadith, isSecond: boolean) => (
    <section className="book-entry-block bg-white border-y border-zinc-300 py-3.5 px-2 sm:px-4 space-y-2">
      <div className={`text-zinc-700 font-bold ${subtextSizeClass}`}>
        {isSecond
          ? isUrScript
            ? `دوسری حدیثِ نبوی ﷺ · ${hadith.reference.ur}`
            : isHiScript
              ? `दूसरी हदीस-ए-नबवी ﷺ · ${hadith.reference.hi}`
              : `Second Hadith-e-Nabawi (SAW) · ${hadith.reference.roman}`
          : isUrScript
            ? `حدیثِ نبوی ﷺ · ${hadith.reference.ur}`
            : isHiScript
              ? `हदीस-ए-नबवी ﷺ · ${hadith.reference.hi}`
              : `Hadith-e-Nabawi (SAW) · ${hadith.reference.roman}`}
      </div>
      <p className={`text-[#0A0A0A] ${bodySizeClass}`}>{hadith.text[activeScript]}</p>
    </section>
  );

  const taqreerBookTitle = isUrScript
    ? '12 مہینوں کی تقریریں'
    : isHiScript
      ? '12 महीनों की तक़रीरें'
      : '12 Mahinon ki Taqreerein';

  const activeFolderSpeech = useMemo(
    () =>
      voiceSnapshot.speechId
        ? ALL_TAQREER_SPEECHES.find((s) => s.id === voiceSnapshot.speechId) || null
        : null,
    [voiceSnapshot.speechId]
  );

  const getSectionHighlightClass = (sectionKey: TaqreerSectionKey): string => {
    const isActive =
      Boolean(selectedSpeech) &&
      voiceSnapshot.speechId === selectedSpeech?.id &&
      voiceSnapshot.currentSectionKey === sectionKey;
    return isActive
      ? 'ring-1 ring-emerald-700/45 bg-emerald-50/25 rounded-xl px-2.5 sm:px-4 transition-colors'
      : '';
  };

  const renderSpeechListenButton = (speech: FullTaqreerSpeech) => {
    const isThisActive = voiceSnapshot.speechId === speech.id;
    const isLoading = isThisActive && voiceSnapshot.status === 'loading';
    const isPlaying = isThisActive && voiceSnapshot.status === 'playing';
    const isPaused = isThisActive && voiceSnapshot.status === 'paused';

    return (
      <div className="no-print inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() =>
            void taqreerVoiceController.playOrToggleSpeech(speech, activeScript, activeDuration)
          }
          className={`min-h-[44px] px-3.5 rounded-xl inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
            isPlaying || isLoading
              ? 'bg-emerald-800 text-white hover:bg-emerald-900'
              : isPaused
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-700 hover:bg-emerald-100'
                : 'bg-stone-100 hover:bg-emerald-800 text-stone-900 hover:text-white border border-stone-200'
          }`}
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : isPlaying ? (
            <Pause className="w-4 h-4 shrink-0" />
          ) : (
            <Play className="w-4 h-4 shrink-0" />
          )}
          <span
            className={
              isUrScript
                ? 'font-nastaleeq text-base leading-none'
                : isHiScript
                  ? 'font-hindi'
                  : 'font-sans'
            }
          >
            {isLoading
              ? isUrScript
                ? 'تیار ہو رہا ہے...'
                : isHiScript
                  ? 'तैयार हो रहा है...'
                  : 'Loading...'
              : isPlaying
                ? isUrScript
                  ? 'روکیں'
                  : isHiScript
                    ? 'रोकें'
                    : 'Pause'
                : isPaused
                  ? isUrScript
                    ? 'جاری رکھیں'
                    : isHiScript
                      ? 'जारी रखें'
                      : 'Resume'
                  : isUrScript
                    ? 'بیان سنیں'
                    : isHiScript
                      ? 'बयान सुनें'
                      : 'Listen Bayan'}
          </span>
        </button>

        {isThisActive && (
          <button
            type="button"
            onClick={() => taqreerVoiceController.stop()}
            aria-label="Stop Bayan"
            title="Stop Bayan"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-red-700 border border-stone-200 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        )}
      </div>
    );
  };

  // =========================================================================
  // LEVEL 3B: 30–40 MINUTE PASSIONATE JUMU'AH BAYAN READER (7 CHAPTERS)
  // =========================================================================
  if (selectedJumuahBlueprint && selectedMonthMeta) {
    return (
      <JumuahBayanReader
        blueprint={selectedJumuahBlueprint}
        monthMeta={selectedMonthMeta}
        activeScript={activeScript}
        fontSize={fontSize}
        onScriptChange={(nextScript) => {
          setActiveScript(nextScript);
        }}
        onBack={() => {
          setSelectedJumuahId(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // =========================================================================
  // LEVEL 3: FULL EDITORIAL SPEECH READER + ZERO-CLIP MULTI-PAGE PRINT PORTAL
  // =========================================================================
  if (selectedSpeech && selectedMonthMeta) {
    const showTier10to12 = activeDuration === '10-12' || activeDuration === '15';
    const showTier15 = activeDuration === '15';

    const bayanPart1 = selectedSpeech.paragraphs.slice(0, 3);
    const bayanPart2 = [
      ...selectedSpeech.paragraphs.slice(3),
      ...selectedSpeech.extension.tier8to10Paragraphs,
    ];

    const printScriptRootClass = isUrScript
      ? 'taqreer-print-ur font-nastaleeq'
      : isHiScript
        ? 'taqreer-print-ltr taqreer-print-hi font-hindi'
        : 'taqreer-print-ltr taqreer-print-roman font-sans';

    const renderPrintQuranBlock = (verse: TaqreerQuranVerse, isSecond: boolean) => (
      <div className="taqreer-print-block border-y border-zinc-300 bg-white px-2 py-1.5 space-y-1">
        <div className="taqreer-print-meta text-zinc-700 font-bold">
          {isSecond
            ? isUrScript
              ? `دوسری آیتِ کریمہ · ${verse.reference.ur}`
              : isHiScript
                ? `दूसरी क़ुरआनी आयत · ${verse.reference.hi}`
                : `Second Qur'anic Ayat · ${verse.reference.roman}`
            : isUrScript
              ? `آیتِ کریمہ · ${verse.reference.ur}`
              : isHiScript
                ? `क़ुरआनी आयत · ${verse.reference.hi}`
                : `Qur'anic Ayat · ${verse.reference.roman}`}
        </div>
        <p dir="rtl" lang="ar" className="taqreer-arabic-ayah text-[#0A0A0A] text-right">
          {verse.arabic}
        </p>
        <p className="taqreer-print-body text-[#18181B] pt-1 border-t border-zinc-200">
          {verse.translation[activeScript]}
        </p>
      </div>
    );

    const renderPrintHadithBlock = (hadith: TaqreerHadith, isSecond: boolean) => (
      <div className="taqreer-print-block border-y border-zinc-300 bg-white px-2 py-1.5 space-y-0.5">
        <div className="taqreer-print-meta text-zinc-700 font-bold">
          {isSecond
            ? isUrScript
              ? `دوسری حدیثِ نبوی ﷺ · ${hadith.reference.ur}`
              : isHiScript
                ? `दूसरी हदीस-ए-नबवी ﷺ · ${hadith.reference.hi}`
                : `Second Hadith-e-Nabawi (SAW) · ${hadith.reference.roman}`
            : isUrScript
              ? `حدیثِ نبوی ﷺ · ${hadith.reference.ur}`
              : isHiScript
                ? `हदीस-ए-नबवी ﷺ · ${hadith.reference.hi}`
                : `Hadith-e-Nabawi (SAW) · ${hadith.reference.roman}`}
        </div>
        <p className="taqreer-print-body text-[#0A0A0A]">{hadith.text[activeScript]}</p>
      </div>
    );

    const renderPrintCoupletBlock = (couplets: TaqreerCouplet[]) => (
      <div className="taqreer-print-block py-1.5 px-3 border-y border-zinc-300 bg-white text-center space-y-1">
        {couplets.map((couplet, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && (
              <div className="taqreer-brand-sans text-zinc-400 text-[9px] leading-none">◆</div>
            )}
            <div className="space-y-0">
              <p className="taqreer-print-sher font-semibold text-[#0A0A0A]">
                {couplet.line1[activeScript]}
              </p>
              <p className="taqreer-print-sher font-semibold text-[#0A0A0A]">
                {couplet.line2[activeScript]}
              </p>
            </div>
          </React.Fragment>
        ))}
      </div>
    );

    // Compact Pure-White Classic Printed Book Portal (Thin Monochrome Double Border, Zero Wasted Pages)
    const printPortal =
      typeof document !== 'undefined'
        ? createPortal(
            <div
              className="pdf-report-portal fixed left-[-9999px] top-0 z-0 pointer-events-none print:static print:left-0 print:top-0 print:pointer-events-auto"
              aria-hidden="true"
            >
              <div
                id="printable-pdf-sheet"
                dir={scriptDir}
                lang={isUrScript ? 'ur' : isHiScript ? 'hi' : 'en'}
                className={`taqreer-print-root w-full bg-white text-[#0A0A0A] ${printScriptRootClass}`}
              >
                <div className="taqreer-book-outer-frame border-[1.5px] border-[#18181B] rounded-sm p-[2.5px] bg-white">
                  <div className="taqreer-book-inner-frame border border-[#52525B] rounded-xs bg-white">
                    <table className="taqreer-print-table">
                      <thead>
                        <tr>
                          <td className="taqreer-print-header-cell">
                            <div
                              dir="ltr"
                              className="flex items-baseline justify-between gap-3 pb-1 border-b border-zinc-300 taqreer-brand-sans text-[10px] text-zinc-700"
                            >
                              <span className="font-bold text-[#0A0A0A] truncate">
                                {taqreerBookTitle} · Muawineen Unified Hub
                              </span>
                              <span className="font-semibold text-zinc-600 shrink-0">
                                {selectedMonthMeta.code} · {selectedMonthMeta.name.roman} ·{' '}
                                {activeDurationOption.shortLabel.roman} · Speech{' '}
                                {selectedSpeech.orderInMonth}/3
                              </span>
                            </div>
                          </td>
                        </tr>
                      </thead>

                      <tbody>
                        <tr>
                          <td className="taqreer-print-body-cell">
                            {/* 1. Bismillah + Title & Occasion */}
                            <div className="taqreer-print-block pb-1.5 border-b border-zinc-300 space-y-0.5 text-center">
                              <div
                                dir="rtl"
                                lang="ar"
                                className="taqreer-arabic-ayah text-[#0A0A0A] text-center"
                              >
                                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                              </div>
                              <div className="taqreer-print-meta text-zinc-700 font-bold">
                                {selectedSpeech.occasion[activeScript]}
                              </div>
                              <h1 className="taqreer-print-title font-bold text-[#0A0A0A]">
                                {selectedSpeech.title[activeScript]}
                              </h1>
                            </div>

                            {/* 2. Mukhtasar Arabic Khutba */}
                            <div className="taqreer-print-block border-b border-zinc-300 bg-white px-2 py-1.5 text-center space-y-0.5">
                              <div className="taqreer-print-meta text-zinc-700 font-bold">
                                {MUKHTASAR_KHUTBA_LABEL[activeScript]}
                              </div>
                              <p
                                dir="rtl"
                                lang="ar"
                                className="taqreer-arabic-ayah text-[#0A0A0A] text-center"
                              >
                                {MUKHTASAR_KHUTBA_ARABIC}
                              </p>
                            </div>

                            {/* 3. Qur'anic Ayat 1 */}
                            {renderPrintQuranBlock(selectedSpeech.quran, false)}

                            {/* 4. Two Opening Spirited Shers */}
                            {renderPrintCoupletBlock([
                              selectedSpeech.openingShers[0],
                              selectedSpeech.openingShers[1],
                            ])}

                            {/* 5. Opening + Bayan Part 1 */}
                            <p className="taqreer-print-block taqreer-print-body text-[#0A0A0A] font-medium">
                              {selectedSpeech.opening[activeScript]}
                            </p>
                            {bayanPart1.map((para, idx) => (
                              <p
                                key={`p-part1-${idx}`}
                                className="taqreer-print-block taqreer-print-body text-[#0A0A0A]"
                              >
                                {para[activeScript]}
                              </p>
                            ))}

                            {/* 6. Mid-Speech Sher */}
                            {renderPrintCoupletBlock([selectedSpeech.midSher])}

                            {/* 7. Hadith 1 */}
                            {renderPrintHadithBlock(selectedSpeech.hadith, false)}

                            {/* 8. Bayan Part 2 */}
                            {bayanPart2.map((para, idx) => (
                              <p
                                key={`p-part2-${idx}`}
                                className="taqreer-print-block taqreer-print-body text-[#0A0A0A]"
                              >
                                {para[activeScript]}
                              </p>
                            ))}

                            {/* 9–13. Tier 10-12 & 15 Content (Natural paragraph breaks for Waqiah to avoid empty half-pages) */}
                            {showTier10to12 && (
                              <>
                                <div className="taqreer-print-flow-block border-y border-zinc-300 bg-white px-2 py-1.5 space-y-1">
                                  <div className="taqreer-print-heading taqreer-print-meta text-[#0A0A0A] font-bold pb-0.5 border-b border-zinc-200">
                                    {selectedSpeech.extension.waqiah.title[activeScript]}
                                  </div>
                                  {selectedSpeech.extension.waqiah.paragraphs.map((wPara, wIdx) => (
                                    <p
                                      key={`p-waqiah-${wIdx}`}
                                      className="taqreer-print-block taqreer-print-body text-[#0A0A0A]"
                                    >
                                      {wPara[activeScript]}
                                    </p>
                                  ))}
                                </div>

                                {renderPrintQuranBlock(selectedSpeech.extension.secondQuran, true)}

                                {renderPrintCoupletBlock([selectedSpeech.extension.climaxSher])}

                                {renderPrintHadithBlock(
                                  selectedSpeech.extension.secondHadith,
                                  true
                                )}

                                {selectedSpeech.extension.tier10to12Paragraphs.map((para, idx) => (
                                  <p
                                    key={`p-part3-${idx}`}
                                    className="taqreer-print-block taqreer-print-body text-[#0A0A0A]"
                                  >
                                    {para[activeScript]}
                                  </p>
                                ))}
                              </>
                            )}

                            {/* 14–15. Tier 15 Full Jalsa Climax & Closing Sher */}
                            {showTier15 && (
                              <>
                                {selectedSpeech.extension.tier15Paragraphs.map((para, idx) => (
                                  <p
                                    key={`p-part4-${idx}`}
                                    className="taqreer-print-block taqreer-print-body text-[#0A0A0A]"
                                  >
                                    {para[activeScript]}
                                  </p>
                                ))}

                                {renderPrintCoupletBlock([selectedSpeech.extension.closingSher])}
                              </>
                            )}

                            {/* 16. Amali Paigham */}
                            <div className="taqreer-print-block border-y border-zinc-300 bg-white px-2 py-1.5 space-y-0.5">
                              <div className="taqreer-print-meta font-bold text-[#0A0A0A]">
                                {isUrScript
                                  ? 'عملی پیغام'
                                  : isHiScript
                                    ? 'अमली पैग़ाम'
                                    : 'Amali Paigham'}
                              </div>
                              <p className="taqreer-print-body text-[#0A0A0A]">
                                {selectedSpeech.takeaway[activeScript]}
                              </p>
                            </div>

                            {/* 17. Ikhtitami Dua */}
                            <div className="taqreer-print-block border-b border-zinc-300 bg-white px-2 py-1.5 space-y-0.5">
                              <div className="taqreer-print-meta font-bold text-zinc-700">
                                {isUrScript
                                  ? 'اختتامی دعا'
                                  : isHiScript
                                    ? 'इख़्तितामी दुआ'
                                    : 'Ikhtitami Dua'}
                              </div>
                              <p className="taqreer-print-body text-[#0A0A0A]">
                                {selectedSpeech.dua[activeScript]}
                              </p>
                            </div>

                            {/* Slim Classic Book Folio Footer */}
                            <div
                              dir="ltr"
                              className="taqreer-print-block taqreer-brand-sans pt-1.5 mt-1 border-t border-zinc-300 flex items-center justify-between text-[9.5px] text-zinc-600"
                            >
                              <span>Muawineen Unified Hub</span>
                              <span className="font-bold text-[#0A0A0A]">
                                ❖ {selectedMonthMeta.code} · Speech {selectedSpeech.orderInMonth}/3 ❖
                              </span>
                              <span>
                                {selectedMonthMeta.name.roman} ·{' '}
                                {activeDurationOption.shortLabel.roman}
                              </span>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>,
            document.body
          )
        : null;

    return (
      <div ref={readerTopRef} dir={scriptDir} className={`space-y-5 ${scriptFontClass}`}>
        {/* Top Control Bar (hidden in print) */}
        <div className="no-print bg-white rounded-3xl border border-stone-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedSpeechId(null);
                setExportFeedback(null);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center gap-2 text-sm sm:text-base font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrScript ? 'rotate-180' : ''}`} />
              <span>{selectedMonthMeta.name[activeScript]}</span>
            </button>

            {renderScriptSwitcher()}
          </div>

          {/* 3-Duration Selector Bar (8-10 | 10-12 | 15 min) */}
          <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            {renderDurationSwitcher()}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="min-h-[44px] px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-200 inline-flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer font-sans"
              >
                <Printer className="w-4 h-4 text-emerald-800 shrink-0" />
                <span
                  className={
                    isUrScript
                      ? 'font-nastaleeq text-lg leading-none'
                      : isHiScript
                        ? 'font-hindi'
                        : 'font-sans'
                  }
                >
                  {isUrScript ? 'پرنٹ کریں' : isHiScript ? 'प्रिंट करें' : 'Print'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isExportingPdf}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white inline-flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer font-sans"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <Download className="w-4 h-4 shrink-0" />
                )}
                <span
                  className={
                    isUrScript
                      ? 'font-nastaleeq text-lg leading-none'
                      : isHiScript
                        ? 'font-hindi'
                        : 'font-sans'
                  }
                >
                  {isExportingPdf
                    ? pdfProgressLabel ||
                      (isUrScript
                        ? 'تیار ہو رہی ہے...'
                        : isHiScript
                          ? 'तैयार हो रही है...'
                          : 'Preparing...')
                    : isUrScript
                      ? 'پی ڈی ایف ڈاؤن لوڈ'
                      : isHiScript
                        ? 'PDF डाउनलोड'
                        : 'Download PDF'}
                </span>
              </button>
            </div>
          </div>

          <div className="text-stone-500 text-xs sm:text-sm tabular-nums flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-bold text-emerald-800">{selectedMonthMeta.code}</span>
            <span className="text-stone-300">·</span>
            <span>{selectedMonthMeta.name[activeScript]}</span>
            <span className="text-stone-300">·</span>
            <span>
              {isUrScript
                ? `تقریر ${selectedSpeech.orderInMonth} از 3`
                : isHiScript
                  ? `तक़रीर ${selectedSpeech.orderInMonth} / 3`
                  : `Taqreer ${selectedSpeech.orderInMonth} of 3`}
            </span>
            <span className="text-stone-300">·</span>
            <span className="font-semibold text-stone-700">
              {activeDurationOption.label[activeScript]}
            </span>
          </div>

          {exportFeedback && (
            <div className="text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
              {exportFeedback}
            </div>
          )}
        </div>

        {/* Dedicated Joshila Khateeb Audio Player Bar (hidden in print) */}
        <TaqreerAudioBar
          variant="book"
          speech={selectedSpeech}
          activeScript={activeScript}
          activeDuration={activeDuration}
          snapshot={voiceSnapshot}
        />

        {/* Main Pure-White Classic Taqreer Book Page — Complete Oratorical Flow */}
        <IslamicBookPage
          variant="white-classic"
          bookTitle={taqreerBookTitle}
          sectionTitle={`${selectedMonthMeta.code} · ${selectedMonthMeta.name[activeScript]}`}
          pageNumber={selectedSpeech.orderInMonth}
          footerLeft="Muawineen Unified Hub"
          footerRight={`${selectedMonthMeta.name[activeScript]} · ${activeDurationOption.shortLabel[activeScript]}`}
          dir={scriptDir}
          scriptClass={scriptFontClass}
        >
          <div className="space-y-5">
            {/* Bismillah + Title & Occasion */}
            <div className="book-entry-block text-center space-y-2 pb-4 border-b border-zinc-300">
              <p
                dir="rtl"
                lang="ar"
                className="font-quran text-2xl sm:text-3xl leading-[2.15] text-[#0A0A0A]"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className={`text-zinc-700 font-bold ${subtextSizeClass}`}>
                {selectedSpeech.occasion[activeScript]}
              </p>
              <h1 className={`font-bold text-[#0A0A0A] ${titleSizeClass}`}>
                {selectedSpeech.title[activeScript]}
              </h1>
            </div>

            {/* 2. Mukhtasar Arabic Khutba */}
            <section
              className={`book-entry-block bg-white border-b border-zinc-300 pb-4 px-2 sm:px-4 text-center space-y-2 ${getSectionHighlightClass('khutbah')}`}
            >
              <div className={`text-zinc-700 font-bold ${subtextSizeClass}`}>
                {MUKHTASAR_KHUTBA_LABEL[activeScript]}
              </div>
              <p
                dir="rtl"
                lang="ar"
                className="font-quran text-xl sm:text-2xl leading-[2.3] text-[#0A0A0A] text-center"
              >
                {MUKHTASAR_KHUTBA_ARABIC}
              </p>
            </section>

            {/* 3. Qur'anic Ayat 1 */}
            <div className={getSectionHighlightClass('quran_1')}>
              {renderScreenQuranCard(selectedSpeech.quran, false)}
            </div>

            {/* 4. Two Opening Spirited Shers */}
            <section
              className={`book-entry-block py-4 px-3 sm:px-6 border-y border-zinc-300 bg-white space-y-3.5 ${getSectionHighlightClass('shers_open')}`}
            >
              {renderScreenCouplet(selectedSpeech.openingShers[0], 'opening-sher-1')}
              <div className="text-center text-zinc-400 text-xs select-none font-sans">◆</div>
              {renderScreenCouplet(selectedSpeech.openingShers[1], 'opening-sher-2')}
            </section>

            {/* 5. Spirited Bayan — Part 1 (Opening + First 3 Paragraphs) */}
            <div className={`space-y-4 py-1 ${getSectionHighlightClass('bayan_1')}`}>
              <p className={`text-[#0A0A0A] font-medium ${bodySizeClass}`}>
                {selectedSpeech.opening[activeScript]}
              </p>
              {bayanPart1.map((paragraph, index) => (
                <p key={`part1-${index}`} className={`text-[#0A0A0A] ${bodySizeClass}`}>
                  {paragraph[activeScript]}
                </p>
              ))}
            </div>

            {/* 6. Mid-Speech Spirited Sher (Sher 3) */}
            <section
              className={`book-entry-block py-4 px-3 sm:px-6 border-y border-zinc-300 bg-white ${getSectionHighlightClass('mid_sher')}`}
            >
              {renderScreenCouplet(selectedSpeech.midSher, 'mid-sher')}
            </section>

            {/* 7. Hadith-e-Nabawi 1 */}
            <div className={getSectionHighlightClass('hadith_1')}>
              {renderScreenHadithCard(selectedSpeech.hadith, false)}
            </div>

            {/* 8. Spirited Bayan — Part 2 (Base Paragraphs 4-5 + Tier 8-10 Paragraphs) */}
            <div className={`space-y-4 py-1 ${getSectionHighlightClass('bayan_2')}`}>
              {bayanPart2.map((paragraph, index) => (
                <p key={`part2-${index}`} className={`text-[#0A0A0A] ${bodySizeClass}`}>
                  {paragraph[activeScript]}
                </p>
              ))}
            </div>

            {/* 9–13. Tier 10–12 & 15 Content: Historical Waqi'ah, 2nd Ayat, Climax Sher, 2nd Hadith, Part 3 */}
            {showTier10to12 && (
              <>
                <section
                  className={`bg-white border-y border-zinc-300 py-4 px-2 sm:px-4 space-y-3 ${getSectionHighlightClass('waqiah')}`}
                >
                  <h2
                    className={`font-bold text-[#0A0A0A] pb-2 border-b border-zinc-200 ${subtextSizeClass}`}
                  >
                    {selectedSpeech.extension.waqiah.title[activeScript]}
                  </h2>
                  <div className="space-y-3.5">
                    {selectedSpeech.extension.waqiah.paragraphs.map((wPara, wIdx) => (
                      <p key={`waqiah-${wIdx}`} className={`text-[#0A0A0A] ${bodySizeClass}`}>
                        {wPara[activeScript]}
                      </p>
                    ))}
                  </div>
                </section>

                <div className={getSectionHighlightClass('quran_2')}>
                  {renderScreenQuranCard(selectedSpeech.extension.secondQuran, true)}
                </div>

                <section
                  className={`book-entry-block py-4 px-3 sm:px-6 border-y border-zinc-300 bg-white ${getSectionHighlightClass('climax_sher')}`}
                >
                  {renderScreenCouplet(selectedSpeech.extension.climaxSher, 'climax-sher')}
                </section>

                <div className={getSectionHighlightClass('hadith_2')}>
                  {renderScreenHadithCard(selectedSpeech.extension.secondHadith, true)}
                </div>

                <div className={`space-y-4 py-1 ${getSectionHighlightClass('bayan_3')}`}>
                  {selectedSpeech.extension.tier10to12Paragraphs.map((paragraph, index) => (
                    <p key={`part3-${index}`} className={`text-[#0A0A0A] ${bodySizeClass}`}>
                      {paragraph[activeScript]}
                    </p>
                  ))}
                </div>
              </>
            )}

            {/* 14–15. Tier 15 Full Jalsa Climax & Closing Spirited Sher */}
            {showTier15 && (
              <>
                <div className={`space-y-4 py-1 ${getSectionHighlightClass('bayan_climax')}`}>
                  {selectedSpeech.extension.tier15Paragraphs.map((paragraph, index) => (
                    <p key={`part4-${index}`} className={`text-[#0A0A0A] ${bodySizeClass}`}>
                      {paragraph[activeScript]}
                    </p>
                  ))}
                </div>

                <section
                  className={`book-entry-block py-4 px-3 sm:px-6 border-y border-zinc-300 bg-white ${getSectionHighlightClass('closing_sher')}`}
                >
                  {renderScreenCouplet(selectedSpeech.extension.closingSher, 'closing-sher')}
                </section>
              </>
            )}

            {/* 16 & 17. Amali Paigham + Ikhtitami Dua */}
            <div className={`space-y-5 ${getSectionHighlightClass('paigham_dua')}`}>
              <section className="book-entry-block bg-white border-y border-zinc-300 py-3.5 px-2 sm:px-4 space-y-1.5">
                <h2 className={`font-bold text-[#0A0A0A] ${subtextSizeClass}`}>
                  {isUrScript ? 'عملی پیغام' : isHiScript ? 'अमली पैग़ाम' : 'Amali Paigham'}
                </h2>
                <p className={`text-[#0A0A0A] ${bodySizeClass}`}>
                  {selectedSpeech.takeaway[activeScript]}
                </p>
              </section>

              <section className="book-entry-block bg-white border-b border-zinc-300 pb-3.5 px-2 sm:px-4 space-y-1.5">
                <h2 className={`font-bold text-zinc-700 ${subtextSizeClass}`}>
                  {isUrScript ? 'اختتامی دعا' : isHiScript ? 'इख़्तितामी दुआ' : 'Ikhtitami Dua'}
                </h2>
                <p className={`text-[#0A0A0A] ${bodySizeClass}`}>
                  {selectedSpeech.dua[activeScript]}
                </p>
              </section>
            </div>
          </div>
        </IslamicBookPage>

        {/* Same-Month Prev / Next Navigation (outside book page, hidden in print) */}
        <nav
          aria-label="Speeches in this month"
          className="no-print max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {prevSpeech ? (
            <button
              type="button"
              onClick={() => openSpeech(prevSpeech)}
              className="min-h-[56px] p-4 rounded-2xl border border-zinc-300 bg-white hover:bg-zinc-50 text-start transition-colors cursor-pointer flex items-center gap-3"
            >
              <ChevronLeft
                className={`w-5 h-5 text-[#0A0A0A] shrink-0 ${isUrScript ? 'rotate-180' : ''}`}
              />
              <div className="min-w-0">
                <div className="text-xs text-zinc-500 font-sans">
                  {isUrScript ? 'پچھلی تقریر' : isHiScript ? 'पिछली तक़रीर' : 'Previous Speech'}
                </div>
                <div className="font-bold text-[#0A0A0A] truncate">
                  {prevSpeech.title[activeScript]}
                </div>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextSpeech ? (
            <button
              type="button"
              onClick={() => openSpeech(nextSpeech)}
              className="min-h-[56px] p-4 rounded-2xl border border-zinc-300 bg-white hover:bg-zinc-50 text-start transition-colors cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs text-zinc-500 font-sans">
                  {isUrScript ? 'اگلی تقریر' : isHiScript ? 'अगली तक़रीर' : 'Next Speech'}
                </div>
                <div className="font-bold text-[#0A0A0A] truncate">
                  {nextSpeech.title[activeScript]}
                </div>
              </div>
              <ChevronRight
                className={`w-5 h-5 text-[#0A0A0A] shrink-0 ${isUrScript ? 'rotate-180' : ''}`}
              />
            </button>
          ) : null}
        </nav>

        {printPortal}
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2: SELECTED HIJRI MONTH FOLDER (STRICTLY 3 SPEECHES IN BOOK PAGE)
  // =========================================================================
  if (selectedMonthId && selectedMonthMeta) {
    return (
      <div dir={scriptDir} className={`space-y-5 ${scriptFontClass}`}>
        <div className="no-print max-w-4xl mx-auto bg-white rounded-2xl border border-stone-200 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedMonthId(null)}
            className="min-h-[44px] px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center gap-2 text-sm sm:text-base font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrScript ? 'rotate-180' : ''}`} />
            <span>
              {isUrScript
                ? '12 ہجری مہینے'
                : isHiScript
                  ? '12 हिजरी महीने'
                  : '12 Hijri Months'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {renderScriptSwitcher()}
            <button
              type="button"
              onClick={() =>
                triggerBookPagePrint(`${taqreerBookTitle} - ${selectedMonthMeta.name[activeScript]}`)
              }
              className="min-h-[44px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer font-sans whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{isUrScript ? 'پرنٹ / PDF' : isHiScript ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {/* Active Folder Audio Player Strip (shown whenever playing inside folder) */}
        <TaqreerAudioBar
          variant="folder"
          speech={activeFolderSpeech}
          activeScript={activeScript}
          activeDuration={activeDuration}
          snapshot={voiceSnapshot}
        />

        <IslamicBookPage
          variant="white-classic"
          bookTitle={taqreerBookTitle}
          sectionTitle={`${selectedMonthMeta.code} · ${selectedMonthMeta.name[activeScript]}`}
          pageNumber={selectedMonthMeta.code}
          footerLeft="Muawineen Unified Hub"
          footerRight={selectedMonthMeta.name[activeScript]}
          dir={scriptDir}
          scriptClass={scriptFontClass}
        >
          {/* Bismillah + Month Chapter Heading */}
          <div className="text-center space-y-1.5 pb-4 border-b border-zinc-300">
            <p
              dir="rtl"
              lang="ar"
              className="font-quran text-2xl sm:text-3xl leading-[2.15] text-[#0A0A0A]"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <div className="text-xs sm:text-sm font-bold text-zinc-700 tabular-nums">
              {selectedMonthMeta.code}
              <span className="mx-2 text-zinc-400">·</span>
              {isUrScript
                ? '3 تفصیلی تقریریں + 4 جمعہ کی خصوصی 30–40 منٹ تقریریں'
                : isHiScript
                  ? '3 तफ़सीली तक़रीरें + 4 जुमा की ख़ास 30–40 मिनट तक़रीरें'
                  : '3 Taqreerein + 4 Jumu’ah 30–40 Min Bayans'}
            </div>
            <h2 className={`font-bold text-[#0A0A0A] ${titleSizeClass}`}>
              {selectedMonthMeta.name[activeScript]}
            </h2>
            <p className={`text-zinc-600 ${subtextSizeClass}`}>
              {selectedMonthMeta.subtitle[activeScript]}
            </p>
          </div>

          {/* Strictly the 3 Speeches for this Hijri Month (with 1-tap Joshila Voice Bayan + Read) */}
          <div className="divide-y divide-zinc-200">
            {monthSpeeches.map((speech) => {
              const isPlayingCard = voiceSnapshot.speechId === speech.id;
              return (
                <div
                  key={speech.id}
                  className={`book-entry-block w-full text-start px-2 sm:px-3 py-4 transition-colors space-y-2.5 rounded-lg ${
                    isPlayingCard ? 'bg-emerald-50/40 ring-1 ring-emerald-700/35' : 'bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => openSpeech(speech)}
                    className="w-full text-start cursor-pointer space-y-2 group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className={`text-zinc-700 font-bold tabular-nums ${subtextSizeClass}`}>
                          {isUrScript
                            ? `تقریر ${speech.orderInMonth} · ${speech.occasion.ur}`
                            : isHiScript
                              ? `तक़रीर ${speech.orderInMonth} · ${speech.occasion.hi}`
                              : `Taqreer ${speech.orderInMonth} · ${speech.occasion.roman}`}
                        </div>
                        <h3
                          className={`font-bold text-[#0A0A0A] group-hover:text-emerald-900 transition-colors ${
                            isUrScript
                              ? 'text-2xl sm:text-3xl leading-[2.15]'
                              : 'text-lg sm:text-xl leading-snug'
                          }`}
                        >
                          {speech.title[activeScript]}
                        </h3>
                      </div>

                      <span className="no-print w-10 h-10 rounded-lg bg-white border border-zinc-300 text-[#0A0A0A] flex items-center justify-center shrink-0">
                        <ArrowRight className={`w-4 h-4 ${isUrScript ? 'rotate-180' : ''}`} />
                      </span>
                    </div>

                    <p className={`text-zinc-600 line-clamp-2 ${subtextSizeClass}`}>
                      {speech.opening[activeScript]}
                    </p>
                  </button>

                  <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm text-zinc-500">
                    <span>
                      {isUrScript
                        ? 'خطبہ · 2 آیات · 5 اشعار · ایمان افروز واقعہ · 2 احادیث · 8 تا 15 منٹ'
                        : isHiScript
                          ? 'ख़ुत्बा · 2 आयतें · 5 शेर · ईमान-अफ़रोज़ वाक़िआ · 2 हदीसें · 8 से 15 मिनट'
                          : "Khutba · 2 Ayats · 5 Shers · Iman-Afroz Waqi'ah · 2 Hadiths · 8–15 Min"}
                    </span>

                    <div className="no-print flex flex-wrap items-center gap-2">
                      {renderSpeechListenButton(speech)}
                      <button
                        type="button"
                        onClick={() => openSpeech(speech)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-stone-100 border border-zinc-300 font-bold text-[#0A0A0A] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <span>
                          {isUrScript
                            ? 'مکمل تقریر پڑھیں'
                            : isHiScript
                              ? 'पूरी तक़रीर पढ़ें'
                              : 'Read Speech'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4 Weekly 30–40 Minute Passionate Jumu'ah Bayans for This Hijri Month */}
          <div className="pt-6 mt-4 border-t-2 border-zinc-900 space-y-3">
            <div className="space-y-1">
              <div className={`text-emerald-900 font-bold ${subtextSizeClass}`}>
                {isUrScript
                  ? 'ہر جمعہ کی نئی تقریر · جوشیلا انداز'
                  : isHiScript
                    ? 'हर जुमा की नई तक़रीर · जोशीला अंदाज़'
                    : 'Har Jumu’ah ki Nayi Taqreer · Joshila Andaz'}
              </div>
              <h3 className={`font-bold text-[#0A0A0A] ${isUrScript ? 'text-2xl sm:text-3xl leading-[2.1]' : 'text-xl sm:text-2xl'}`}>
                {isUrScript
                  ? `${selectedMonthMeta.name.ur} کی 4 خصوصی جمعہ تقریریں (30–40 منٹ)`
                  : isHiScript
                    ? `${selectedMonthMeta.name.hi} की 4 ख़ास जुमा तक़रीरें (30–40 मिनट)`
                    : `${selectedMonthMeta.name.roman} ke 4 Khaas Jumu’ah Bayans (30–40 Min)`}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 font-sans">
                {isUrScript
                  ? 'آیات، احادیث، واقعات، اصلاحی نکات، اشعار اور دعا پر مشتمل مکمل 7 ابواب · PDF پرنٹ اور جوشیلا آڈیو کے ساتھ'
                  : isHiScript
                    ? 'आयतों, हदीसों, वाक़िआत, इस्लाही नुकात, अशआर और दुआ के साथ 7 अध्याय · PDF प्रिंट और जोशीले ऑडियो सहित'
                    : '7 full chapters with Ayats, Hadiths, Waqiat, reform steps, poetry & Dua · PDF print & passionate audio'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {monthJumuahSpeeches.map((bp) => {
                const isSaved = isJumuahSpeechSaved(bp.id, activeScript);
                const fridayText = JUMUAH_FRIDAY_LABELS[bp.fridayNumber][activeScript];
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => openJumuahSpeech(bp)}
                    className="book-entry-block group text-start bg-white hover:bg-zinc-50 rounded-lg border border-zinc-300 hover:border-emerald-800 p-3.5 sm:p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                        <span className="text-emerald-900">{fridayText}</span>
                        <span className="text-zinc-500 font-sans tabular-nums">
                          {isSaved
                            ? isUrScript
                              ? 'محفوظ شدہ'
                              : isHiScript
                                ? 'सहेजा हुआ'
                                : 'Saved'
                            : '30–40 Min'}
                        </span>
                      </div>

                      <h4
                        className={`font-bold text-[#0A0A0A] group-hover:text-emerald-900 transition-colors ${
                          isUrScript
                            ? 'text-xl sm:text-2xl leading-[2.15]'
                            : 'text-base sm:text-lg leading-snug'
                        }`}
                      >
                        {bp.title[activeScript]}
                      </h4>

                      <p className={`text-zinc-600 line-clamp-2 ${subtextSizeClass}`}>
                        {bp.theme[activeScript]}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-zinc-200 flex items-center justify-between gap-2 text-xs text-zinc-700 font-sans font-semibold">
                      <span>
                        {isUrScript
                          ? '7 ابواب · PDF و آڈیو'
                          : isHiScript
                            ? '7 अध्याय · PDF व ऑडियो'
                            : '7 Chapters · PDF & Audio'}
                      </span>
                      <ArrowRight
                        className={`no-print w-4 h-4 text-[#0A0A0A] transition-transform group-hover:translate-x-0.5 ${
                          isUrScript ? 'rotate-180 group-hover:-translate-x-0.5' : ''
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </IslamicBookPage>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 1: 12 HIJRI MONTH FOLDERS FEHRIST IN CLASSIC BOOK PAGE + SEARCH
  // =========================================================================
  return (
    <div dir={scriptDir} className={`space-y-5 ${scriptFontClass}`}>
      {/* Non-printing Script Switcher + Search + Print Bar */}
      <div className="no-print max-w-4xl mx-auto bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {renderScriptSwitcher()}

          <button
            type="button"
            onClick={() => triggerBookPagePrint(taqreerBookTitle)}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer font-sans whitespace-nowrap"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>{isUrScript ? 'پرنٹ / PDF' : isHiScript ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
          </button>
        </div>

        {/* Search across all 36 speeches */}
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isUrScript
                ? 'کسی مہینے یا موضوع (مثلاً محرم، رمضان، معراج، قربانی) کی تقریر تلاش کریں...'
                : isHiScript
                  ? 'किसी महीने या विषय (जैसे मुहर्रम, रमज़ान, मेराज, क़ुर्बानी) की तक़रीर खोजें...'
                  : 'Kisi mahine ya mauzoo (jaise Muharram, Ramazan, Meraj, Qurbani) ki taqreer talash karein...'
            }
            className="w-full min-h-[46px] ps-10 pe-10 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm sm:text-base text-slate-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center absolute top-1/2 -translate-y-1/2 end-1.5 text-stone-400 hover:text-stone-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Active Folder Audio Player Strip in Search / Fehrist when playing */}
      <TaqreerAudioBar
        variant="folder"
        speech={activeFolderSpeech}
        activeScript={activeScript}
        activeDuration={activeDuration}
        snapshot={voiceSnapshot}
      />

      {/* Pure-White Classic Book Fehrist Page */}
      <IslamicBookPage
        variant="white-classic"
        bookTitle={taqreerBookTitle}
        sectionTitle={
          searchQuery.trim()
            ? isUrScript
              ? `تلاش کے نتائج (${searchResults.length + jumuahSearchResults.length})`
              : isHiScript
                ? `खोज परिणाम (${searchResults.length + jumuahSearchResults.length})`
                : `Search Results (${searchResults.length + jumuahSearchResults.length})`
            : isUrScript
              ? 'فہرستِ بارہ ہجری مہینے'
              : isHiScript
                ? 'फ़ेहरिस्त · 12 हिजरी महीने'
                : 'Fehrist · 12 Hijri Months'
        }
        pageNumber={isUrScript ? 'فہرست' : isHiScript ? 'सूची' : 'Index'}
        footerLeft="Muawineen Unified Hub"
        footerRight={taqreerBookTitle}
        dir={scriptDir}
        scriptClass={scriptFontClass}
      >
        {/* Bismillah + Book Title Opening */}
        <div className="text-center space-y-1.5 pb-4 border-b border-zinc-300">
          <p
            dir="rtl"
            lang="ar"
            className="font-quran text-2xl sm:text-3xl leading-[2.15] text-[#0A0A0A]"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h2
            className={`font-bold text-[#0A0A0A] ${
              isUrScript ? 'text-3xl sm:text-4xl leading-[2.05]' : 'text-xl sm:text-2xl leading-snug'
            }`}
          >
            {taqreerBookTitle}
          </h2>
          <p className={`text-zinc-600 max-w-2xl mx-auto ${subtextSizeClass}`}>
            {isUrScript
              ? 'بارہ ہجری مہینوں کے الگ فولڈر · ہر مہینے میں 3 تقریریں اور 4 جمعہ کی خصوصی 30 تا 40 منٹ جوشیلا تقریریں (PDF پرنٹ و آڈیو کے ساتھ)'
              : isHiScript
                ? 'बारह हिजरी महीनों के अलग फ़ोल्डर · हर महीने में 3 तक़रीरें और 4 जुमा की ख़ास 30 से 40 मिनट जोशीली तक़रीरें (PDF प्रिंट व ऑडियो सहित)'
                : 'Barah Hijri mahinon ke alag folder · har mahine mein 3 taqreerein aur 4 Jumu’ah ki khaas 30–40 min joshila taqreerein (PDF print & audio)'}
          </p>
        </div>

        {/* Live Search Results OR 12 Hijri Month Folders */}
        {searchQuery.trim() ? (
          searchResults.length === 0 && jumuahSearchResults.length === 0 ? (
            <div className="py-10 text-center text-zinc-600">
              {isUrScript
                ? 'کوئی متعلقہ تقریر نہیں ملی۔ کوئی اور لفظ لکھ کر تلاش کریں۔'
                : isHiScript
                  ? 'कोई संबंधित तक़रीर नहीं मिली। कोई दूसरा शब्द लिखकर खोजें।'
                  : 'Koi mutalliq taqreer nahi mili. Koi doosra lafz likh kar talash karein.'}
            </div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {jumuahSearchResults.map((bp) => {
                const month = getHijriMonthMeta(bp.monthId);
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => openJumuahSpeech(bp)}
                    className="book-entry-block w-full text-start px-2.5 py-3.5 hover:bg-zinc-50 transition-colors cursor-pointer space-y-1 group"
                  >
                    <div className="text-xs sm:text-sm font-bold text-emerald-900 tabular-nums">
                      {month?.code} · {month?.name[activeScript]} · {JUMUAH_FRIDAY_LABELS[bp.fridayNumber][activeScript]} · 30–40 Min
                    </div>
                    <div
                      className={`font-bold text-[#0A0A0A] group-hover:text-emerald-900 transition-colors ${
                        isUrScript ? 'text-2xl leading-[2.1]' : 'text-lg leading-snug'
                      }`}
                    >
                      {bp.title[activeScript]}
                    </div>
                    <div className="text-xs sm:text-sm text-zinc-600 line-clamp-1">
                      {bp.theme[activeScript]}
                    </div>
                  </button>
                );
              })}

              {searchResults.map((speech) => {
                const month = getHijriMonthMeta(speech.monthId);
                const isPlayingRow = voiceSnapshot.speechId === speech.id;
                return (
                  <div
                    key={speech.id}
                    className={`book-entry-block w-full text-start px-2.5 py-3.5 transition-colors space-y-2 rounded-lg ${
                      isPlayingRow ? 'bg-emerald-50/40 ring-1 ring-emerald-700/35' : 'bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openSpeech(speech)}
                        className="text-start flex-1 min-w-0 space-y-1 cursor-pointer group"
                      >
                        <div className="text-xs sm:text-sm font-bold text-zinc-700 tabular-nums">
                          {month?.code} · {month?.name[activeScript]} · {speech.occasion[activeScript]}
                        </div>
                        <div
                          className={`font-bold text-[#0A0A0A] group-hover:text-emerald-900 transition-colors ${
                            isUrScript ? 'text-2xl leading-[2.1]' : 'text-lg leading-snug'
                          }`}
                        >
                          {speech.title[activeScript]}
                        </div>
                      </button>

                      {renderSpeechListenButton(speech)}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HIJRI_MONTH_FOLDERS.map((folder) => {
              const count = getSpeechesByHijriMonth(folder.id).length;
              const jumuahCount = getJumuahByHijriMonth(folder.id).length;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => openMonthFolder(folder.id)}
                  className="book-entry-block group text-start bg-white hover:bg-zinc-50 rounded-lg border border-zinc-300 hover:border-zinc-900 p-3.5 sm:p-4 transition-colors cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-zinc-700 tabular-nums font-sans">
                        {folder.code}
                      </span>
                      <FolderOpen className="no-print w-4 h-4 text-zinc-500 group-hover:text-[#0A0A0A] transition-colors shrink-0" />
                    </div>

                    <h3
                      className={`font-bold text-[#0A0A0A] ${
                        isUrScript
                          ? 'text-2xl sm:text-[26px] leading-[2.1]'
                          : 'text-lg sm:text-xl leading-snug'
                      }`}
                    >
                      {folder.name[activeScript]}
                    </h3>

                    <p className={`text-zinc-600 line-clamp-2 ${subtextSizeClass}`}>
                      {folder.subtitle[activeScript]}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-zinc-200 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#0A0A0A]">
                    <span className="tabular-nums">
                      {isUrScript
                        ? `${count} تقریریں · ${jumuahCount} جمعہ (30–40 منٹ)`
                        : isHiScript
                          ? `${count} तक़रीरें · ${jumuahCount} जुमा (30–40 मिनट)`
                          : `${count} Taqreerein · ${jumuahCount} Jumu’ah (30–40m)`}
                    </span>
                    <ArrowRight
                      className={`no-print w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                        isUrScript ? 'rotate-180 group-hover:-translate-x-0.5' : ''
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </IslamicBookPage>
    </div>
  );
};
