import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  DAILY_HADITH_BANK,
  getCycleDayIndex,
  getDailyHadithForPrayer,
  HADITH_CYCLE_LENGTH,
} from '../lib/dailyHadiths';
import { NamazAlertKey } from '../lib/prayerTimes';
import {
  URDU_POETRY_MULTILINE_COUNT,
  URDU_POETRY_TOTAL_COUNT,
} from '../lib/urduPoetryTypes';
import { PRAYER_FAZILAT_VIRTUES } from '../lib/prayerVirtues';
import {
  prewarmHadithVoices,
  speakHadithUrdu,
  speakPrayerFazilat,
  stopPrayerVoice,
  VoicePlaybackStatus,
} from '../lib/prayerFazilat';
import {
  ArrowLeft,
  ArrowRight,
  BookA,
  BookMarked,
  BookOpen,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Feather,
  Film,
  Loader2,
  Printer,
  ScrollText,
  Search,
  Sparkles,
  Square,
  Type,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { FazailAmaalReader, ReadingFontSize } from './FazailAmaalReader';
import { FeerozulLughatView } from './FeerozulLughatView';
import { IslamicNamesView } from './IslamicNamesView';
import { LibraryBookId } from './LibraryHomeShowcase';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';

const TwelveMonthsTaqreerView = lazy(() =>
  import('./TwelveMonthsTaqreerView').then((m) => ({ default: m.TwelveMonthsTaqreerView }))
);

const KhutbatShaheedView = lazy(() =>
  import('./KhutbatShaheedView').then((m) => ({ default: m.KhutbatShaheedView }))
);

const UrduPoetryView = lazy(() =>
  import('./UrduPoetryView').then((m) => ({ default: m.UrduPoetryView }))
);

const NasihatStoriesView = lazy(() =>
  import('./NasihatStoriesView').then((m) => ({ default: m.NasihatStoriesView }))
);

type HadithFontSize = ReadingFontSize;
type CollectionFilter = 'all' | 'today_five' | 'prayer_virtues';

type OpenedHadithReader =
  | { kind: 'hadith'; id: string }
  | { kind: 'virtue'; prayerKey: NamazAlertKey };

const FONT_STORAGE_KEY = 'mosque_hadith_font_size_v1';

const PRAYER_META: {
  key: NamazAlertKey;
  ur: string;
  hi: string;
  en: string;
}[] = [
  { key: 'fajr', ur: 'فجر', hi: 'फ़ज्र', en: 'Fajr' },
  { key: 'dhuhr', ur: 'ظہر', hi: 'ज़ुहर', en: 'Dhuhr' },
  { key: 'asr', ur: 'عصر', hi: 'असर', en: 'Asr' },
  { key: 'maghrib', ur: 'مغرب', hi: 'मग़रिब', en: 'Maghrib' },
  { key: 'isha', ur: 'عشاء', hi: 'इशा', en: 'Isha' },
];

const BOOK_PAGE_META: Record<
  LibraryBookId,
  {
    icon: React.ComponentType<{ className?: string }>;
    ur: string;
    hi: string;
    en: string;
    subUr: string;
    subHi: string;
    subEn: string;
  }
> = {
  hadith: {
    icon: BookOpenText,
    ur: 'احادیثِ مبارکہ',
    hi: 'हदीस संग्रह (अहादीस-ए-मुबारका)',
    en: 'Ahadis-e-Mubarka',
    subUr: `${HADITH_CYCLE_LENGTH} مستند احادیث اور پنج وقتہ نماز کی فضیلت`,
    subHi: `${HADITH_CYCLE_LENGTH} प्रामाणिक हदीसें और पाँच वक़्त की नमाज़ की फ़ज़ीलत`,
    subEn: `${HADITH_CYCLE_LENGTH} authentic Hadiths & 5 daily prayer virtues`,
  },
  taqreer: {
    icon: ScrollText,
    ur: '12 مہینوں کی تقریریں',
    hi: '12 महीनों की तक़रीरें',
    en: '12 Months Islamic Speeches',
    subUr: 'محرم تا ذوالحجہ · 8 تا 15 منٹ پُرجوش بیانات و پرنٹ سہولت',
    subHi: 'मुहर्रम से ज़िलहिज्जा · 8–15 मिनट जोशीले बयान व प्रिंट/PDF',
    subEn: 'Muharram to Dhul Hijjah · 8–15 min speeches & clean print/PDF',
  },
  fazail: {
    icon: BookOpen,
    ur: 'فضائلِ اعمال (مکمل)',
    hi: 'फ़ज़ाइल-ए-आमाल (मुकम्मल)',
    en: 'Fazail-e-Amaal',
    subUr: '8 مکمل کتب · الگ ابواب اور صاف قرآنی و اردو مطالعہ',
    subHi: '8 संपूर्ण किताबें · अलग-अलग अध्याय व साफ़ अरबी-उर्दू पठन',
    subEn: 'Complete 8 books · chapter reader with crisp Arabic & Urdu',
  },
  names: {
    icon: Users,
    ur: 'اسلامی نام (ا تا ی)',
    hi: 'इस्लामी नाम (अलिफ़ से या)',
    en: 'Islamic Names (ا–ی)',
    subUr: 'لڑکوں اور لڑکیوں کے خوبصورت بامعنی اسلامی نام',
    subHi: 'लड़कों व लड़कियों के खूबसूरत बा-मानी इस्लामी नाम',
    subEn: 'Meaningful Islamic names for boys & girls indexed Alif to Yaa',
  },
  lughat: {
    icon: BookA,
    ur: 'فیروز اللغات',
    hi: 'फ़ीरोज़ुल लुग़ात',
    en: 'Feerozul Lughat',
    subUr: 'مستند اردو لغت مع دینی، علمی و ادبی الفاظ اور آواز',
    subHi: 'प्रामाणिक उर्दू शब्दकोश · दीनी व साहित्यिक शब्द और उच्चारण',
    subEn: 'Classic Urdu dictionary with Islamic & literary meanings',
  },
  khutbat_shaheed: {
    icon: BookMarked,
    ur: 'خطباتِ شہید (مکمل کتاب)',
    hi: 'ख़ुत्बाते शहीद (पूरी किताब)',
    en: 'Khutbat-e-Shaheed',
    subUr: 'اصل مجموعہ خطبِ شہید کے خالص عربی خطبات مع اعراب و مکمل ابواب',
    subHi: 'मूल ख़ुत्बाते शहीद PDF का हूबहू शुद्ध अरबी पाठ व सभी मौक़ों के ख़ुत्बे',
    subEn: 'Authentic pure-Arabic Khutbahs from Majmu’a Khutab-e-Shaheed',
  },
  urdu_poetry: {
    icon: Feather,
    ur: 'اُردو شاعری (منتخب دیوان)',
    hi: 'उर्दू शायरी (चुनिंदा दीवान)',
    en: 'Urdu Poetry',
    subUr: `${URDU_POETRY_TOTAL_COUNT} اشعار، ${URDU_POETRY_MULTILINE_COUNT} رباعیات و نظمیں مع تحت اللفظ و ترنم آڈیو`,
    subHi: `${URDU_POETRY_TOTAL_COUNT} शेर व ${URDU_POETRY_MULTILINE_COUNT} लंबी रुबाई-नज़्में · हिंदी-रोमन व मुशायरा ऑडियो`,
    subEn: `${URDU_POETRY_TOTAL_COUNT} Urdu couplets & ${URDU_POETRY_MULTILINE_COUNT} multi-line poems with Mushaira audio`,
  },
  nasihat_stories: {
    icon: Film,
    ur: '3 منٹ کی اسلامی نصیحتیں (اسٹوری بورڈ)',
    hi: '3 मिनट की इस्लामी नसीहतें (स्टोरीबोर्ड)',
    en: '3-Min Islamic Nasihat Stories',
    subUr: '12 روزانہ کہانیاں · 72 مناظر · آڈیو بیان و پرنٹ PDF',
    subHi: '12 रोज़ाना कहानियाँ · 72 दृश्य · ऑडियो नैरेशन व प्रिंट/PDF',
    subEn: '12 daily 3-minute storyboard scripts · audio narration & PDF',
  },
};

function loadSavedFontSize(): HadithFontSize {
  try {
    const val = localStorage.getItem(FONT_STORAGE_KEY);
    if (val === 'medium' || val === 'large' || val === 'xlarge') return val;
  } catch {
    // ignore
  }
  return 'large';
}

export interface HadithCollectionViewProps {
  activeBook: LibraryBookId;
  onBackToHome: () => void;
  registerBackHandler?: (handler: (() => boolean) | null) => void;
  onPushHistory?: (tag: string) => void;
}

export const HadithCollectionView: React.FC<HadithCollectionViewProps> = ({
  activeBook,
  onBackToHome,
  registerBackHandler,
  onPushHistory,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const [fontSize, setFontSize] = useState<HadithFontSize>(loadSavedFontSize);
  const [filterMode, setFilterMode] = useState<CollectionFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openedHadith, setOpenedHadith] = useState<OpenedHadithReader | null>(null);
  const [playingTargetId, setPlayingTargetId] = useState<string | null>(null);
  const [playbackStatus, setPlaybackStatus] = useState<VoicePlaybackStatus>('idle');

  const innerBookBackRef = useRef<(() => boolean) | null>(null);

  const registerInnerBack = useCallback((handler: (() => boolean) | null) => {
    innerBookBackRef.current = handler;
  }, []);

  const dayIndex = useMemo(() => getCycleDayIndex(new Date()), []);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_STORAGE_KEY, fontSize);
    } catch {
      // ignore
    }
  }, [fontSize]);

  useEffect(() => {
    stopPrayerVoice();
    setPlayingTargetId(null);
    setPlaybackStatus('idle');
    setOpenedHadith(null);
    innerBookBackRef.current = null;
  }, [activeBook]);

  useEffect(() => {
    if (activeBook !== 'hadith') return;
    const warmTimer = window.setTimeout(() => {
      const todayFeaturedIds = [
        getDailyHadithForPrayer('fajr', dayIndex).entry.id,
        getDailyHadithForPrayer('dhuhr', dayIndex).entry.id,
      ];
      void prewarmHadithVoices(todayFeaturedIds);
    }, 1500);
    return () => {
      window.clearTimeout(warmTimer);
      stopPrayerVoice();
    };
  }, [activeBook, dayIndex]);

  useEffect(() => {
    return () => {
      stopPrayerVoice();
    };
  }, []);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(() => {
      if (activeBook === 'hadith' && openedHadith) {
        stopPrayerVoice();
        setPlayingTargetId(null);
        setPlaybackStatus('idle');
        setOpenedHadith(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (innerBookBackRef.current && innerBookBackRef.current()) {
        return true;
      }
      return false;
    });
    return () => {
      registerBackHandler(null);
    };
  }, [registerBackHandler, activeBook, openedHadith]);

  const handleHeaderBackClick = () => {
    if (activeBook === 'hadith' && openedHadith) {
      stopPrayerVoice();
      setPlayingTargetId(null);
      setPlaybackStatus('idle');
      setOpenedHadith(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (innerBookBackRef.current && innerBookBackRef.current()) {
      return;
    }
    stopPrayerVoice();
    onBackToHome();
  };

  const handleVoiceStatus = (targetId: string) => (status: VoicePlaybackStatus) => {
    setPlaybackStatus(status);
    if (status === 'idle' || status === 'error') {
      setPlayingTargetId((prev) => (prev === targetId ? null : prev));
    }
  };

  const handleTogglePlayHadith = (hadithId: string) => {
    if (
      playingTargetId === hadithId &&
      (playbackStatus === 'loading' || playbackStatus === 'playing' || playbackStatus === 'fallback')
    ) {
      stopPrayerVoice();
      setPlayingTargetId(null);
      setPlaybackStatus('idle');
      return;
    }
    setPlayingTargetId(hadithId);
    void speakHadithUrdu(hadithId, handleVoiceStatus(hadithId), language);
  };

  const handleTogglePlayPrayerVirtue = (prayerKey: NamazAlertKey) => {
    const targetId = `virtue_${prayerKey}`;
    if (
      playingTargetId === targetId &&
      (playbackStatus === 'loading' || playbackStatus === 'playing' || playbackStatus === 'fallback')
    ) {
      stopPrayerVoice();
      setPlayingTargetId(null);
      setPlaybackStatus('idle');
      return;
    }
    setPlayingTargetId(targetId);
    void speakPrayerFazilat(prayerKey, 'ur', undefined, handleVoiceStatus(targetId), dayIndex);
  };

  const openHadithDetailPage = (item: OpenedHadithReader) => {
    onPushHistory?.(item.kind === 'hadith' ? `hadith-${item.id}` : `virtue-${item.prayerKey}`);
    setOpenedHadith(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const todayFiveMap = useMemo(() => {
    const map = new Map<string, NamazAlertKey>();
    for (const p of PRAYER_META) {
      const { entry } = getDailyHadithForPrayer(p.key, dayIndex);
      map.set(entry.id, p.key);
    }
    return map;
  }, [dayIndex]);

  const filteredHadiths = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DAILY_HADITH_BANK.filter((entry) => {
      if (filterMode === 'today_five' && !todayFiveMap.has(entry.id)) {
        return false;
      }
      if (!q) return true;
      const loc = entry[language] || entry.ur;
      return (
        loc.highlightQuote.toLowerCase().includes(q) ||
        loc.message.toLowerCase().includes(q) ||
        loc.reference.toLowerCase().includes(q) ||
        entry.ur.highlightQuote.toLowerCase().includes(q) ||
        entry.ur.message.toLowerCase().includes(q) ||
        entry.ur.reference.toLowerCase().includes(q)
      );
    });
  }, [filterMode, todayFiveMap, searchQuery, language]);

  const quoteSizeClass = useMemo(() => {
    if (isUrdu) {
      if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-[2.25]';
      if (fontSize === 'xlarge') return 'text-3xl sm:text-4xl leading-[2.5]';
      return 'text-2xl sm:text-3xl leading-[2.38]';
    }
    if (fontSize === 'medium') return 'text-lg sm:text-xl leading-snug';
    if (fontSize === 'xlarge') return 'text-2xl sm:text-3xl leading-snug';
    return 'text-xl sm:text-2xl leading-snug';
  }, [fontSize, isUrdu]);

  const bodySizeClass = useMemo(() => {
    if (isUrdu) {
      if (fontSize === 'medium') return 'text-lg sm:text-xl leading-[2.35]';
      if (fontSize === 'xlarge') return 'text-2xl sm:text-[28px] leading-[2.6]';
      return 'text-xl sm:text-2xl leading-[2.45]';
    }
    if (fontSize === 'medium') return 'text-base sm:text-lg leading-[1.85]';
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-[1.9]';
    return 'text-lg sm:text-xl leading-[1.85]';
  }, [fontSize, isUrdu]);

  const featuredToday = getDailyHadithForPrayer('fajr', dayIndex).entry;
  const featuredLoc = featuredToday[language] || featuredToday.ur;

  const bookMeta = BOOK_PAGE_META[activeBook];
  const BookIcon = bookMeta.icon;
  const bookTitleLocalized = isUrdu ? bookMeta.ur : isHindi ? bookMeta.hi : bookMeta.en;

  const handlePrintCurrentBook = () => {
    void triggerBookPagePrint(`Muawineen-Unified-Hub-${bookMeta.en.replace(/\s+/g, '-')}`);
  };

  // Dedicated Printed Book Page for an Individual Hadith or Prayer Virtue
  const renderDedicatedHadithReader = () => {
    if (!openedHadith) return null;

    if (openedHadith.kind === 'virtue') {
      const idx = PRAYER_META.findIndex((p) => p.key === openedHadith.prayerKey);
      const currentPrayer = PRAYER_META[idx] || PRAYER_META[0];
      const prevPrayer = idx > 0 ? PRAYER_META[idx - 1] : null;
      const nextPrayer = idx < PRAYER_META.length - 1 ? PRAYER_META[idx + 1] : null;
      const virtue =
        PRAYER_FAZILAT_VIRTUES[currentPrayer.key][language] ||
        PRAYER_FAZILAT_VIRTUES[currentPrayer.key].ur;
      const prayerLabel = isUrdu
        ? currentPrayer.ur
        : isHindi
          ? currentPrayer.hi
          : currentPrayer.en;
      const targetId = `virtue_${currentPrayer.key}`;
      const isPlaying =
        playingTargetId === targetId &&
        (playbackStatus === 'playing' || playbackStatus === 'fallback');
      const isLoading = playingTargetId === targetId && playbackStatus === 'loading';

      return (
        <div className="space-y-5">
          {/* Non-printing reading actions */}
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 no-print">
            <button
              type="button"
              onClick={() => {
                stopPrayerVoice();
                setPlayingTargetId(null);
                setPlaybackStatus('idle');
                setOpenedHadith(null);
              }}
              className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>
                {isUrdu
                  ? 'تمام احادیث کی فہرست'
                  : isHindi
                    ? 'सभी हदीसों की सूची'
                    : 'Back to Hadith List'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTogglePlayPrayerVirtue(currentPrayer.key)}
              className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'bg-emerald-900 hover:bg-emerald-950 text-white'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
              <span>
                {isPlaying
                  ? isUrdu
                    ? 'آواز بند کریں'
                    : isHindi
                      ? 'आवाज़ रोकें'
                      : 'Stop Audio'
                  : isUrdu
                    ? `${prayerLabel} کی فضیلت سنیں (اردو)`
                    : isHindi
                      ? `${prayerLabel} की फ़ज़ीलत सुनें (उर्दू)`
                      : `Listen ${prayerLabel} Virtue`}
              </span>
            </button>
          </div>

          <IslamicBookPage
            bookTitle={bookTitleLocalized}
            sectionTitle={`${prayerLabel} · ${virtue.reference}`}
            pageNumber={idx + 1}
            footerLeft={virtue.reference}
            footerRight={prayerLabel}
          >
            <div className="space-y-6 py-2">
              <div className="text-center space-y-2 pb-5 border-b border-[#D8C9AA]">
                <p
                  lang="ar"
                  dir="rtl"
                  className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <div className="text-xs sm:text-sm font-bold text-[#6B5B45]">
                  {isUrdu
                    ? `فضیلتِ نمازِ ${prayerLabel} · ${virtue.reference}`
                    : isHindi
                      ? `${prayerLabel} की नमाज़ की फ़ज़ीलत · ${virtue.reference}`
                      : `Virtue of ${prayerLabel} Prayer · ${virtue.reference}`}
                </div>
              </div>

              <h2 className={`font-black text-[#1C1917] text-center ${quoteSizeClass}`}>
                “{virtue.highlightQuote}”
              </h2>

              <div className="bg-[#F5ECD9]/75 border border-[#D8C9AA] rounded-xl px-5 py-5 sm:px-7 sm:py-6">
                <p className={`text-[#1C1917] ${bodySizeClass}`}>{virtue.message}</p>
              </div>

              <div className="text-center text-sm font-bold text-[#064E3B] pt-2">
                — {virtue.reference} —
              </div>
            </div>
          </IslamicBookPage>

          {/* Non-printing Prev / Next Page Buttons */}
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3 pt-1 no-print">
            <button
              type="button"
              disabled={!prevPrayer}
              onClick={() => {
                if (!prevPrayer) return;
                stopPrayerVoice();
                setOpenedHadith({ kind: 'virtue', prayerKey: prevPrayer.key });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 disabled:opacity-40 border border-stone-200 text-stone-800 text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{isUrdu ? 'پچھلا صفحہ' : isHindi ? 'पिछला पेज' : 'Previous Page'}</span>
            </button>

            <button
              type="button"
              disabled={!nextPrayer}
              onClick={() => {
                if (!nextPrayer) return;
                stopPrayerVoice();
                setOpenedHadith({ kind: 'virtue', prayerKey: nextPrayer.key });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 disabled:opacity-40 border border-stone-200 text-stone-800 text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <span>{isUrdu ? 'اگلا صفحہ' : isHindi ? 'अगला पेज' : 'Next Page'}</span>
              <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      );
    }

    // Standard Single Hadith Book Page
    const currentIdx = DAILY_HADITH_BANK.findIndex((h) => h.id === openedHadith.id);
    const entry = DAILY_HADITH_BANK[currentIdx] || DAILY_HADITH_BANK[0];
    const prevEntry = currentIdx > 0 ? DAILY_HADITH_BANK[currentIdx - 1] : null;
    const nextEntry =
      currentIdx >= 0 && currentIdx < DAILY_HADITH_BANK.length - 1
        ? DAILY_HADITH_BANK[currentIdx + 1]
        : null;
    const loc = entry[language] || entry.ur;
    const numberLabel = entry.id.replace(/^h0?/, '');
    const isPlaying =
      playingTargetId === entry.id &&
      (playbackStatus === 'playing' || playbackStatus === 'fallback');
    const isLoading = playingTargetId === entry.id && playbackStatus === 'loading';

    return (
      <div className="space-y-5">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={() => {
              stopPrayerVoice();
              setPlayingTargetId(null);
              setPlaybackStatus('idle');
              setOpenedHadith(null);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
            <span>
              {isUrdu
                ? 'تمام احادیث کی فہرست'
                : isHindi
                  ? 'सभी हदीसों की सूची'
                  : 'Back to Hadith List'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTogglePlayHadith(entry.id)}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer ${
              isPlaying
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-emerald-900 hover:bg-emerald-950 text-white'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {isPlaying
                ? isUrdu
                  ? 'آواز بند کریں'
                  : isHindi
                    ? 'आवाज़ रोकें'
                    : 'Stop Audio'
                : isUrdu
                  ? 'اردو آواز میں سنیں'
                  : isHindi
                    ? 'उर्दू आवाज़ में सुनें'
                    : 'Listen in Urdu'}
            </span>
          </button>
        </div>

        <IslamicBookPage
          bookTitle={bookTitleLocalized}
          sectionTitle={
            isUrdu
              ? `حدیث نمبر ${numberLabel} · ${loc.reference}`
              : isHindi
                ? `हदीस नंबर ${numberLabel} · ${loc.reference}`
                : `Hadith No. ${numberLabel} · ${loc.reference}`
          }
          pageNumber={numberLabel}
          footerLeft={loc.reference}
          footerRight={bookTitleLocalized}
        >
          <div className="space-y-6 py-2">
            <div className="text-center space-y-2 pb-5 border-b border-[#D8C9AA]">
              <p
                lang="ar"
                dir="rtl"
                className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <div className="text-xs sm:text-sm font-bold text-[#6B5B45]">
                {isUrdu
                  ? `حدیثِ نبوی ﷺ (${numberLabel} / ${HADITH_CYCLE_LENGTH})`
                  : isHindi
                    ? `हदीस-ए-नबवी ﷺ (${numberLabel} / ${HADITH_CYCLE_LENGTH})`
                    : `Hadith-e-Nabawi ﷺ (${numberLabel} of ${HADITH_CYCLE_LENGTH})`}
              </div>
            </div>

            <h2 className={`font-black text-[#1C1917] text-center ${quoteSizeClass}`}>
              “{loc.highlightQuote}”
            </h2>

            <div className="bg-[#F5ECD9]/75 border border-[#D8C9AA] rounded-xl px-5 py-5 sm:px-7 sm:py-6">
              <p className={`text-[#1C1917] ${bodySizeClass}`}>{loc.message}</p>
            </div>

            <div className="text-center text-sm font-bold text-[#064E3B] pt-2">
              — {loc.reference} —
            </div>
          </div>
        </IslamicBookPage>

        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3 pt-1 no-print">
          <button
            type="button"
            disabled={!prevEntry}
            onClick={() => {
              if (!prevEntry) return;
              stopPrayerVoice();
              setOpenedHadith({ kind: 'hadith', id: prevEntry.id });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 disabled:opacity-40 border border-stone-200 text-stone-800 text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
            <span>{isUrdu ? 'پچھلی حدیث' : isHindi ? 'पिछली हदीस' : 'Previous Hadith'}</span>
          </button>

          <button
            type="button"
            disabled={!nextEntry}
            onClick={() => {
              if (!nextEntry) return;
              stopPrayerVoice();
              setOpenedHadith({ kind: 'hadith', id: nextEntry.id });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 disabled:opacity-40 border border-stone-200 text-stone-800 text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{isUrdu ? 'اگلی حدیث' : isHindi ? 'अगली हदीस' : 'Next Hadith'}</span>
            <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    );
  };

  const activeHadithSectionLabel =
    filterMode === 'prayer_virtues'
      ? isUrdu
        ? 'پنج وقتہ نماز کی فضیلت'
        : isHindi
          ? 'पाँच वक़्त की नमाज़ की फ़ज़ीलत'
          : '5 Daily Prayer Virtues'
      : filterMode === 'today_five'
        ? isUrdu
          ? 'آج کی منتخب 5 احادیث'
          : isHindi
            ? 'आज की चुनिंदा 5 हदीसें'
            : "Today's 5 Hadiths"
        : isUrdu
          ? `مکمل فہرست (${filteredHadiths.length} احادیث)`
          : isHindi
            ? `संपूर्ण संग्रह (${filteredHadiths.length} हदीसें)`
            : `Complete Collection (${filteredHadiths.length} Hadiths)`;

  return (
    <div
      dir={dir}
      className={`space-y-5 pb-8 ${
        isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
      }`}
    >
      {/* Non-Printing Book Page Top Toolbar: Back + Title + Font Size + Print / Save PDF */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleHeaderBackClick}
              className="min-w-[44px] min-h-[44px] px-3.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-900 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-black transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              aria-label={isUrdu ? 'واپس جائیں' : isHindi ? 'वापस जाएं' : 'Back'}
            >
              <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{isUrdu ? 'کتب خانہ' : isHindi ? 'पुस्तकालय' : 'Library'}</span>
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-amber-300 flex items-center justify-center shrink-0">
                <BookIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-xl font-black text-stone-950 truncate">
                  {bookTitleLocalized}
                </h1>
                <p className="text-xs text-stone-500 truncate">
                  {isUrdu ? bookMeta.subUr : isHindi ? bookMeta.subHi : bookMeta.subEn}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* 3-Step Font Size Control */}
            <div
              className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200/80 shrink-0"
              role="group"
              aria-label={isUrdu ? 'فونٹ سائز' : isHindi ? 'फ़ॉन्ट आकार' : 'Font size'}
            >
              <Type className="w-3.5 h-3.5 text-stone-500 mx-1.5 shrink-0" />
              {(
                [
                  { id: 'medium', ur: 'درمیانہ', hi: 'मध्यम', en: 'M' },
                  { id: 'large', ur: 'بڑا', hi: 'बड़ा', en: 'L' },
                  { id: 'xlarge', ur: 'بہت بڑا', hi: 'बहुत बड़ा', en: 'XL' },
                ] as { id: HadithFontSize; ur: string; hi: string; en: string }[]
              ).map((opt) => {
                const active = fontSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFontSize(opt.id)}
                    className={`min-h-[40px] px-2.5 sm:px-3 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-emerald-900 text-white shadow-xs'
                        : 'text-stone-700 hover:bg-white'
                    }`}
                  >
                    {isUrdu ? opt.ur : isHindi ? opt.hi : opt.en}
                  </button>
                );
              })}
            </div>

            {/* Print / Save PDF Book Page Button (Taqreer, Khutbat-e-Shaheed, Urdu Poetry & Nasihat Stories manage their own print toolbar) */}
            {activeBook !== 'taqreer' &&
              activeBook !== 'khutbat_shaheed' &&
              activeBook !== 'urdu_poetry' &&
              activeBook !== 'nasihat_stories' && (
              <button
                type="button"
                onClick={handlePrintCurrentBook}
                className="min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>
                  {isUrdu ? 'پرنٹ / PDF' : isHindi ? 'प्रिंट / PDF' : 'Print / PDF'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Hadith Search & Filter Row */}
        {activeBook === 'hadith' && !openedHadith && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'حدیث یا کتاب (مثلاً صحیح البخاری، مسلم) تلاش کریں...'
                    : isHindi
                      ? 'हदीस या किताब (जैसे बुख़ारी, मुस्लिम) खोजें...'
                      : 'Search Hadith text or book reference...'
                }
                className="w-full min-h-[46px] ps-10 pe-10 py-2.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm sm:text-base text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:border-emerald-700"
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

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', ur: 'تمام احادیث (30)', hi: 'सभी हदीसें (30)', en: 'All 30 Hadiths' },
                  { id: 'prayer_virtues', ur: 'فجر تا عشاء فضیلت', hi: 'फ़ज्र से इशा फ़ज़ीलत', en: '5 Prayer Virtues' },
                  { id: 'today_five', ur: 'آج کی 5 احادیث', hi: 'आज की 5 हदीसें', en: 'Today’s 5' },
                ] as { id: CollectionFilter; ur: string; hi: string; en: string }[]
              ).map((tab) => {
                const active = filterMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterMode(tab.id)}
                    className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {isUrdu ? tab.ur : isHindi ? tab.hi : tab.en}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Book 2: 12 Hijri Months Speeches */}
      {activeBook === 'taqreer' && (
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-zinc-300 p-10 flex items-center justify-center gap-3 text-zinc-800">
              <Loader2 className="w-5 h-5 animate-spin text-zinc-900" />
              <span className="text-sm font-bold">
                {isUrdu
                  ? '12 مہینوں کی تقریریں لوڈ ہو رہی ہیں...'
                  : isHindi
                    ? '12 महीनों की तक़रीरें लोड हो रही हैं...'
                    : 'Loading 12 Months Speeches...'}
              </span>
            </div>
          }
        >
          <TwelveMonthsTaqreerView
            fontSize={fontSize}
            registerInnerBack={registerInnerBack}
            onPushHistory={onPushHistory}
          />
        </Suspense>
      )}

      {/* Book 3: Complete Fazail-e-Amaal */}
      {activeBook === 'fazail' && (
        <FazailAmaalReader
          fontSize={fontSize}
          registerInnerBack={registerInnerBack}
          onPushHistory={onPushHistory}
        />
      )}

      {/* Book 4: Islamic Boys & Girls Names (Alif to Yaa) */}
      {activeBook === 'names' && <IslamicNamesView fontSize={fontSize} />}

      {/* Book 5: Feerozul Lughat Dictionary */}
      {activeBook === 'lughat' && <FeerozulLughatView fontSize={fontSize} />}

      {/* Book 6: Complete Khutbat-e-Shaheed (Arabic Khutbahs with Harkat & Pronunciation) */}
      {activeBook === 'khutbat_shaheed' && (
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-zinc-300 p-10 flex items-center justify-center gap-3 text-zinc-800">
              <Loader2 className="w-5 h-5 animate-spin text-zinc-900" />
              <span className="text-sm font-bold">
                {isUrdu
                  ? 'خطباتِ شہید لوڈ ہو رہی ہے...'
                  : isHindi
                    ? 'ख़ुत्बाते शहीद किताब खुल रही है...'
                    : 'Loading Khutbat-e-Shaheed...'}
              </span>
            </div>
          }
        >
          <KhutbatShaheedView
            fontSize={fontSize}
            registerInnerBack={registerInnerBack}
            onPushHistory={onPushHistory}
          />
        </Suspense>
      )}

      {/* Book 7: Urdu Poetry Anthology with Mushaira Taht-ul-Lafz & Tarannum Audio */}
      {activeBook === 'urdu_poetry' && (
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-10 flex items-center justify-center gap-3 text-[#064E3B]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-bold">
                {isUrdu
                  ? 'اُردو شاعری کا دیوان لوڈ ہو رہا ہے...'
                  : isHindi
                    ? 'उर्दू शायरी दीवान लोड हो रहा है...'
                    : 'Loading Urdu Poetry Anthology...'}
              </span>
            </div>
          }
        >
          <UrduPoetryView fontSize={fontSize} />
        </Suspense>
      )}

      {/* Book 8: 12 Daily 3-Minute Islamic Nasihat Animated Storyboards */}
      {activeBook === 'nasihat_stories' && (
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-10 flex items-center justify-center gap-3 text-[#064E3B]">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-bold">
                {isUrdu
                  ? 'اسلامی نصیحت اسٹوری بورڈ لوڈ ہو رہا ہے...'
                  : isHindi
                    ? 'इस्लामी नसीहत स्टोरीबोर्ड खुल रहा है...'
                    : 'Loading 3-Minute Nasihat Storyboard...'}
              </span>
            </div>
          }
        >
          <NasihatStoriesView />
        </Suspense>
      )}

      {/* Book 1: Ahadis-e-Mubarka — Either Single Hadith Book Page OR Complete Printed Book List */}
      {activeBook === 'hadith' && openedHadith && renderDedicatedHadithReader()}

      {activeBook === 'hadith' && !openedHadith && (
        <IslamicBookPage
          bookTitle={bookTitleLocalized}
          sectionTitle={activeHadithSectionLabel}
          pageNumber={1}
          footerLeft="Muawineen Unified Hub"
          footerRight={activeHadithSectionLabel}
        >
          {/* Classic Bismillah Book Opening */}
          <div className="text-center space-y-1.5 pb-5 border-b border-[#D8C9AA]">
            <p
              lang="ar"
              dir="rtl"
              className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h2 className="text-lg sm:text-2xl font-black text-[#1C1917]">
              {activeHadithSectionLabel}
            </h2>
          </div>

          {/* Today's Featured Hadith Highlight */}
          {filterMode === 'all' && !searchQuery.trim() && (
            <section className="book-entry-block rounded-xl bg-[#F5ECD9] border border-[#C9B794] p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#064E3B] font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#B45309] shrink-0" />
                  {isUrdu
                    ? `آج کی خاص حدیث · دن ${dayIndex + 1} / ${HADITH_CYCLE_LENGTH}`
                    : isHindi
                      ? `आज की ख़ास हदीस · दिन ${dayIndex + 1} / ${HADITH_CYCLE_LENGTH}`
                      : `Today’s Featured Hadith · Day ${dayIndex + 1} of ${HADITH_CYCLE_LENGTH}`}
                </span>
                <span>{featuredLoc.reference}</span>
              </div>

              <h3 className={`font-black text-[#1C1917] ${quoteSizeClass}`}>
                “{featuredLoc.highlightQuote}”
              </h3>
              <p className={`text-[#292524] ${bodySizeClass}`}>{featuredLoc.message}</p>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 no-print">
                <button
                  type="button"
                  onClick={() => openHadithDetailPage({ kind: 'hadith', id: featuredToday.id })}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#FBF6EC] hover:bg-white border border-[#C9B794] text-[#064E3B] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>
                    {isUrdu ? 'الگ صفحے پر پڑھیں' : isHindi ? 'अलग पेज पर पढ़ें' : 'Open Book Page'}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => handleTogglePlayHadith(featuredToday.id)}
                  className="min-h-[42px] px-4 rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {playingTargetId === featuredToday.id && playbackStatus === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : playingTargetId === featuredToday.id &&
                    (playbackStatus === 'playing' || playbackStatus === 'fallback') ? (
                    <Square className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                  <span>
                    {playingTargetId === featuredToday.id &&
                    (playbackStatus === 'playing' || playbackStatus === 'fallback')
                      ? isUrdu
                        ? 'آواز بند کریں'
                        : isHindi
                          ? 'आवाज़ बंद करें'
                          : 'Stop Audio'
                      : isUrdu
                        ? 'اردو آواز میں سنیں'
                        : isHindi
                          ? 'उर्दू आवाज़ में सुनें'
                          : 'Listen in Urdu'}
                  </span>
                </button>
              </div>
            </section>
          )}

          {/* Book Chapters / Entries List */}
          {filterMode === 'prayer_virtues' ? (
            <div className="divide-y divide-[#D8C9AA]">
              {PRAYER_META.map((p, idx) => {
                const virtue =
                  PRAYER_FAZILAT_VIRTUES[p.key][language] || PRAYER_FAZILAT_VIRTUES[p.key].ur;
                const prayerLabel = isUrdu ? p.ur : isHindi ? p.hi : p.en;
                const targetId = `virtue_${p.key}`;
                const isPlaying =
                  playingTargetId === targetId &&
                  (playbackStatus === 'playing' || playbackStatus === 'fallback');
                const isLoading = playingTargetId === targetId && playbackStatus === 'loading';

                return (
                  <article key={p.key} className="book-entry-block py-5 first:pt-2 space-y-3">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openHadithDetailPage({ kind: 'virtue', prayerKey: p.key })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openHadithDetailPage({ kind: 'virtue', prayerKey: p.key });
                        }
                      }}
                      className="space-y-2.5 cursor-pointer group"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#064E3B] font-bold">
                        <span>
                          ({idx + 1}) {prayerLabel} · {virtue.reference}
                        </span>
                      </div>
                      <h3
                        className={`font-black text-[#1C1917] group-hover:text-[#064E3B] transition-colors ${quoteSizeClass}`}
                      >
                        “{virtue.highlightQuote}”
                      </h3>
                      <p className={`text-[#292524] ${bodySizeClass}`}>{virtue.message}</p>
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-2 no-print">
                      <button
                        type="button"
                        onClick={() => openHadithDetailPage({ kind: 'virtue', prayerKey: p.key })}
                        className="min-h-[42px] px-2 text-xs sm:text-sm font-black text-[#064E3B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{isUrdu ? 'الگ صفحے پر پڑھیں' : isHindi ? 'पूरा पेज खोलें' : 'Open Page'}</span>
                        <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePlayPrayerVirtue(p.key)}
                        className={`min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer ${
                          isPlaying
                            ? 'bg-amber-600 text-white hover:bg-amber-700'
                            : 'bg-[#F5ECD9] text-[#064E3B] hover:bg-[#EFE2C6] border border-[#C9B794]'
                        }`}
                      >
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isPlaying ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                        <span>
                          {isPlaying
                            ? isUrdu
                              ? 'بند کریں'
                              : isHindi
                                ? 'रोकें'
                                : 'Stop'
                            : isUrdu
                              ? `${prayerLabel} سنیں`
                              : isHindi
                                ? `${prayerLabel} सुनें`
                                : `Listen ${prayerLabel}`}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : filteredHadiths.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-lg font-black text-[#1C1917]">
                {isUrdu
                  ? 'اس تلاش کے مطابق کوئی حدیث نہیں ملی'
                  : isHindi
                    ? 'इस खोज के अनुसार कोई हदीस नहीं मिली'
                    : 'No matching Hadiths found'}
              </p>
              <p className="text-sm text-[#6B5B45]">
                {isUrdu
                  ? 'تلاش کا لفظ تبدیل کریں یا تمام احادیث دیکھیں'
                  : isHindi
                    ? 'खोज का शब्द बदलें या सभी हदीसें देखें'
                    : 'Try clearing the search query to browse all 30 Hadiths'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#D8C9AA]">
              {filteredHadiths.map((entry, idx) => {
                const loc = entry[language] || entry.ur;
                const todayPrayerKey = todayFiveMap.get(entry.id);
                const todayPrayerObj = todayPrayerKey
                  ? PRAYER_META.find((m) => m.key === todayPrayerKey)
                  : null;
                const todayPrayerName = todayPrayerObj
                  ? isUrdu
                    ? todayPrayerObj.ur
                    : isHindi
                      ? todayPrayerObj.hi
                      : todayPrayerObj.en
                  : null;
                const numberLabel = entry.id.replace(/^h0?/, '');
                const isPlaying =
                  playingTargetId === entry.id &&
                  (playbackStatus === 'playing' || playbackStatus === 'fallback');
                const isLoading = playingTargetId === entry.id && playbackStatus === 'loading';

                return (
                  <article key={entry.id} className="book-entry-block py-5 first:pt-2 space-y-3">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openHadithDetailPage({ kind: 'hadith', id: entry.id })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openHadithDetailPage({ kind: 'hadith', id: entry.id });
                        }
                      }}
                      className="space-y-2.5 cursor-pointer group"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#064E3B]">
                        <span>
                          {isUrdu
                            ? `حدیث ${numberLabel} · ${loc.reference}`
                            : isHindi
                              ? `हदीस ${numberLabel} · ${loc.reference}`
                              : `Hadith ${idx + 1} · ${loc.reference}`}
                        </span>
                        {todayPrayerName && (
                          <span className="text-[#9A3412] font-black">
                            {isUrdu
                              ? `آج: ${todayPrayerName}`
                              : isHindi
                                ? `आज: ${todayPrayerName}`
                                : `Today: ${todayPrayerName}`}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-black text-[#1C1917] group-hover:text-[#064E3B] transition-colors ${quoteSizeClass}`}
                      >
                        “{loc.highlightQuote}”
                      </h3>

                      <p className={`text-[#292524] ${bodySizeClass}`}>{loc.message}</p>
                    </div>

                    <div className="pt-1 flex items-center justify-between gap-2 no-print">
                      <button
                        type="button"
                        onClick={() => openHadithDetailPage({ kind: 'hadith', id: entry.id })}
                        className="min-h-[42px] px-2 text-xs sm:text-sm font-black text-[#064E3B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>
                          {isUrdu ? 'الگ صفحے پر پڑھیں' : isHindi ? 'पूरा पेज खोलें' : 'Open Page'}
                        </span>
                        <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePlayHadith(entry.id)}
                        className={`min-h-[42px] px-3.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer ${
                          isPlaying
                            ? 'bg-amber-600 text-white hover:bg-amber-700'
                            : 'bg-[#F5ECD9] text-[#064E3B] hover:bg-[#EFE2C6] border border-[#C9B794]'
                        }`}
                      >
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : isPlaying ? (
                          <Square className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                        <span>
                          {isPlaying
                            ? isUrdu
                              ? 'آواز بند کریں'
                              : isHindi
                                ? 'आवाज़ रोकें'
                                : 'Stop'
                            : isUrdu
                              ? 'اردو آواز میں سنیں'
                              : isHindi
                                ? 'उर्दू आवाज़ में सुनें'
                                : 'Listen in Urdu'}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </IslamicBookPage>
      )}
    </div>
  );
};
