import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Printer,
  Search,
  X,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { ReadingFontSize } from './FazailAmaalReader';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';
import { KhutbahAudioPlayer } from './KhutbahAudioPlayer';
import {
  ALL_KHUTBAT_SHAHEED,
  KHUTBAH_SEGMENT_HEADINGS,
  KHUTBAT_SHAHEED_CATEGORIES,
  splitKhutbahSegments,
  type KhutbahCategoryId,
  type KhutbahEntry,
  type KhutbahParagraph,
  type KhutbahSegmentId,
} from '../lib/khutbatShaheedData';

interface KhutbatShaheedViewProps {
  fontSize: ReadingFontSize;
  registerInnerBack?: (handler: (() => boolean) | null) => void;
  onPushHistory?: (tag: string) => void;
}

const BOOKMARKS_STORAGE_KEY = 'khutbat_shaheed_bookmarks_v1';

function loadBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export const KhutbatShaheedView: React.FC<KhutbatShaheedViewProps> = ({
  fontSize,
  registerInnerBack,
  onPushHistory,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const uiDir = isUrdu ? 'rtl' : 'ltr';

  const [selectedCategory, setSelectedCategory] = useState<
    'all' | KhutbahCategoryId | 'bookmarked'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeKhutbahId, setActiveKhutbahId] = useState<string | null>(null);
  const [activeSegment, setActiveSegment] = useState<KhutbahSegmentId>('ula');
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  // Wire nested Back button: Open Khutbah Page -> Book Index -> Home Round Table
  useEffect(() => {
    if (!registerInnerBack) return;
    if (!activeKhutbahId) {
      registerInnerBack(null);
      return;
    }
    registerInnerBack(() => {
      setActiveKhutbahId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    });
    return () => registerInnerBack(null);
  }, [registerInnerBack, activeKhutbahId]);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openKhutbah = (id: string, initialSegment: KhutbahSegmentId = 'ula') => {
    onPushHistory?.(`khutbat-${id}`);
    setActiveKhutbahId(id);
    setActiveSegment(initialSegment);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchSegment = (segment: KhutbahSegmentId) => {
    setActiveSegment(segment);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_KHUTBAT_SHAHEED.filter((entry) => {
      if (selectedCategory === 'bookmarked' && !bookmarkSet.has(entry.id)) {
        return false;
      }
      if (
        selectedCategory !== 'all' &&
        selectedCategory !== 'bookmarked' &&
        entry.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.titleAr.toLowerCase().includes(q) ||
        (entry.subtitleAr && entry.subtitleAr.toLowerCase().includes(q)) ||
        entry.occasionLabelUr.toLowerCase().includes(q) ||
        entry.occasionLabelHi.toLowerCase().includes(q) ||
        entry.occasionLabelEn.toLowerCase().includes(q) ||
        entry.searchKeywords.toLowerCase().includes(q) ||
        entry.sections.some((sec) => sec.arabic.toLowerCase().includes(q))
      );
    });
  }, [selectedCategory, bookmarkSet, searchQuery]);

  const activeEntry: KhutbahEntry | null = useMemo(() => {
    if (!activeKhutbahId) return null;
    return ALL_KHUTBAT_SHAHEED.find((item) => item.id === activeKhutbahId) || null;
  }, [activeKhutbahId]);

  const activeIndex = useMemo(() => {
    if (!activeEntry) return -1;
    return ALL_KHUTBAT_SHAHEED.findIndex((item) => item.id === activeEntry.id);
  }, [activeEntry]);

  const prevEntry = activeIndex > 0 ? ALL_KHUTBAT_SHAHEED[activeIndex - 1] : null;
  const nextEntry =
    activeIndex >= 0 && activeIndex < ALL_KHUTBAT_SHAHEED.length - 1
      ? ALL_KHUTBAT_SHAHEED[activeIndex + 1]
      : null;

  const arabicBodySizeClass = useMemo(() => {
    if (fontSize === 'medium') return 'text-[20px] sm:text-[23px] leading-[2.3]';
    if (fontSize === 'xlarge') return 'text-[26px] sm:text-[31px] leading-[2.45]';
    return 'text-[23px] sm:text-[27px] leading-[2.38]';
  }, [fontSize]);

  const arabicTitleSizeClass = useMemo(() => {
    if (fontSize === 'medium') return 'text-[21px] sm:text-[25px] leading-[2.1]';
    if (fontSize === 'xlarge') return 'text-[27px] sm:text-[33px] leading-[2.2]';
    return 'text-[24px] sm:text-[29px] leading-[2.15]';
  }, [fontSize]);

  const handleCopyArabicKhutbah = async (entry: KhutbahEntry) => {
    const { firstSections, secondSections } = splitKhutbahSegments(entry);
    const hasSecond = secondSections.length > 0;

    const fullText = [
      entry.titleAr,
      ...(entry.subtitleAr ? [entry.subtitleAr] : []),
      'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ',
      ...(hasSecond ? [`═══ ${KHUTBAH_SEGMENT_HEADINGS.ula.ar} ═══`] : []),
      ...firstSections.map((sec) => sec.arabic),
      ...(hasSecond
        ? [
            '',
            `═══ ${KHUTBAH_SEGMENT_HEADINGS.thaniya.ar} ═══`,
            ...secondSections.map((sec) => sec.arabic),
          ]
        : []),
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(entry.id);
      window.setTimeout(
        () => setCopiedId((prev) => (prev === entry.id ? null : prev)),
        1800
      );
    } catch {
      // ignore clipboard errors
    }
  };

  const bookTitleDisplay = isUrdu
    ? 'خُطُبَاتِ شَہِید (مکمل عربی کتاب)'
    : isHindi
      ? 'ख़ुत्बाते शहीद (मुकम्मल अरबी किताब)'
      : 'Khutbat-e-Shaheed (Complete Arabic Book)';

  // ── Dedicated Pure-White Classic Book Page for an Open Khutbah ──
  if (activeEntry) {
    const isBookmarked = bookmarkSet.has(activeEntry.id);
    const { firstSections, secondSections } = splitKhutbahSegments(activeEntry);
    const hasSecondSegment = secondSections.length > 0;
    const effectiveSegment: KhutbahSegmentId = hasSecondSegment ? activeSegment : 'ula';
    const activeSegHeading = KHUTBAH_SEGMENT_HEADINGS[effectiveSegment];

    const renderClassicalKitabCartouche = (arabicTitle: string, subtitle?: string) => (
      <div className="my-2 sm:my-3 flex flex-col items-center justify-center text-center space-y-1">
        <div className="w-full flex items-center justify-center gap-3">
          <div className="h-[1px] flex-1 bg-zinc-400" />
          <div className="px-4 sm:px-6 py-1.5 border-y-[1.5px] border-x border-[#18181B] bg-white rounded-sm">
            <h3
              lang="ar"
              dir="rtl"
              className="font-quran text-xl sm:text-2xl font-bold text-[#0A0A0A] leading-[1.85]"
            >
              {arabicTitle}
            </h3>
          </div>
          <div className="h-[1px] flex-1 bg-zinc-400" />
        </div>
        {subtitle && (
          <p dir={uiDir} className="font-sans text-[11px] sm:text-xs font-medium text-zinc-600">
            {subtitle}
          </p>
        )}
      </div>
    );

    const renderKitabParagraphs = (sections: KhutbahParagraph[], prefix: string) => (
      <div className="space-y-4">
        {sections.map((section, idx) => (
          <article
            key={`${activeEntry.id}-${prefix}-${idx}`}
            className="book-entry-block"
          >
            {idx > 0 && (
              <div
                aria-hidden="true"
                className="text-center text-zinc-500 font-quran text-base select-none leading-none py-1"
              >
                ۞
              </div>
            )}

            <p
              lang="ar"
              dir="rtl"
              className={`font-quran text-[#0A0A0A] text-justify ${arabicBodySizeClass}`}
              style={{
                fontFeatureSettings: '"liga" 1, "mark" 1, "mkmk" 1, "calt" 1',
                wordSpacing: '0.07em',
              }}
            >
              {section.arabic}
            </p>
          </article>
        ))}
      </div>
    );

    return (
      <div dir={uiDir} className="space-y-4">
        {/* Non-Printing Reader Action Bar */}
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5 no-print">
          <button
            type="button"
            onClick={() => {
              setActiveKhutbahId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            <span>
              {isUrdu
                ? 'فہرستِ خطبات'
                : isHindi
                  ? 'ख़ुत्बों की फ़ेहरिस्त'
                  : 'Back to Book Index'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Bookmark Toggle */}
            <button
              type="button"
              onClick={() => toggleBookmark(activeEntry.id)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? 'bg-amber-50 border-amber-700 text-amber-900'
                  : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 shrink-0 ${isBookmarked ? 'fill-amber-700 text-amber-700' : ''}`}
              />
              <span>
                {isBookmarked
                  ? isUrdu
                    ? 'محفوظ'
                    : isHindi
                      ? 'सेव'
                      : 'Saved'
                  : isUrdu
                    ? 'بُک مارک'
                    : isHindi
                      ? 'बुकमार्क'
                      : 'Bookmark'}
              </span>
            </button>

            {/* Copy Arabic Button */}
            <button
              type="button"
              onClick={() => void handleCopyArabicKhutbah(activeEntry)}
              className="min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedId === activeEntry.id ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-emerald-800">
                    {isUrdu ? 'کاپی ہوا' : isHindi ? 'कॉपी हुआ' : 'Copied'}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" />
                  <span>{isUrdu ? 'کاپی' : isHindi ? 'कॉपी' : 'Copy'}</span>
                </>
              )}
            </button>

            {/* Pure-White Compact Two-Segment Print / Save as PDF */}
            <button
              type="button"
              onClick={() =>
                void triggerBookPagePrint(
                  `Khutbat-e-Shaheed-${String(activeEntry.chapterNumber).padStart(2, '0')}`
                )
              }
              className="min-h-[44px] px-4 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>
                {isUrdu ? 'پرنٹ / PDF' : isHindi ? 'प्रिंट / PDF' : 'Print / PDF'}
              </span>
            </button>
          </div>
        </div>

        {/* Dedicated 2-Segment Full-Screen Switcher Bar — Shown only when sermon has Al-Khutbatu Thaniya */}
        {hasSecondSegment && (
          <div
            role="tablist"
            aria-label="Khutbah Segment Switcher"
            className="no-print max-w-4xl mx-auto grid grid-cols-2 gap-2.5 bg-zinc-100 p-1.5 rounded-2xl border border-zinc-300"
          >
            {(['ula', 'thaniya'] as KhutbahSegmentId[]).map((segId, segIdx) => {
              const selected = effectiveSegment === segId;
              const meta = KHUTBAH_SEGMENT_HEADINGS[segId];
              const subLabel = isUrdu ? meta.ur : isHindi ? meta.hi : meta.en;
              return (
                <button
                  key={segId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => switchSegment(segId)}
                  className={`min-h-[54px] px-3 py-2 rounded-xl transition-colors cursor-pointer flex flex-col items-center justify-center text-center gap-0.5 ${
                    selected
                      ? 'bg-zinc-950 text-white'
                      : 'bg-white text-zinc-800 hover:bg-zinc-50 border border-zinc-200'
                  }`}
                >
                  <span lang="ar" dir="rtl" className="font-quran text-lg sm:text-xl font-bold leading-snug">
                    {meta.ar}
                  </span>
                  <span
                    className={`font-sans text-[11px] sm:text-xs font-medium leading-tight ${
                      selected ? 'text-zinc-300' : 'text-zinc-500'
                    }`}
                  >
                    {segIdx + 1}/2 · {subLabel}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Kaaba/Haram Imam Style Audio Player (Non-Printing) */}
        <KhutbahAudioPlayer
          entry={activeEntry}
          activeSegment={effectiveSegment}
          hasSecondSegment={hasSecondSegment}
          onActiveSegmentSync={(seg) => setActiveSegment(seg)}
        />

        {/* Classic White Book Sheet — Renders Active Segment on Screen, Both Segments on Print */}
        <IslamicBookPage
          variant="white-classic"
          bookTitle="مَجْمُوعَةُ خُطَبِ شَهِيدْ"
          sectionTitle={
            hasSecondSegment
              ? `${String(activeEntry.chapterNumber).padStart(2, '0')} · ${
                  isUrdu
                    ? activeSegHeading.ur
                    : isHindi
                      ? activeSegHeading.hi
                      : activeSegHeading.en
                }`
              : String(activeEntry.chapterNumber).padStart(2, '0')
          }
          pageNumber={
            hasSecondSegment
              ? `${activeEntry.chapterNumber}.${effectiveSegment === 'ula' ? '1' : '2'}`
              : String(activeEntry.chapterNumber)
          }
          footerLeft="مَجْمُوعَةُ خُطَبِ شَهِيدْ"
          footerRight="خُطَبُ شَهِيدْ"
          dir="rtl"
          scriptClass="font-quran"
        >
          {/* ── SEGMENT 1 SCREEN (or Full Unified Single-Screen Sermon) ── */}
          <div className={effectiveSegment === 'ula' ? 'block space-y-5' : 'hidden print:block space-y-5'}>
            {/* Classical Pure-Arabic Sermon Header & Bismillah */}
            <div className="book-entry-block text-center space-y-2 pb-4 border-b border-zinc-300">
              <h2
                lang="ar"
                dir="rtl"
                className={`font-quran font-bold text-[#0A0A0A] ${arabicTitleSizeClass}`}
              >
                {activeEntry.titleAr}
              </h2>
              {activeEntry.subtitleAr && (
                <p lang="ar" dir="rtl" className="font-quran text-base sm:text-lg text-zinc-700">
                  {activeEntry.subtitleAr}
                </p>
              )}
              <p lang="ar" dir="rtl" className="font-quran text-xl sm:text-2xl text-[#0A0A0A] pt-1">
                بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
              </p>
            </div>

            {hasSecondSegment &&
              renderClassicalKitabCartouche(
                KHUTBAH_SEGMENT_HEADINGS.ula.ar,
                isUrdu
                  ? KHUTBAH_SEGMENT_HEADINGS.ula.ur
                  : isHindi
                    ? KHUTBAH_SEGMENT_HEADINGS.ula.hi
                    : KHUTBAH_SEGMENT_HEADINGS.ula.en
              )}

            {renderKitabParagraphs(firstSections, 'ula')}

            {/* Traditional Mimbar Sit-Pause Cue + Switch to Screen 2 (only when Second Khutbah exists) */}
            {hasSecondSegment && (
              <div className="no-print pt-4 mt-4 border-t border-zinc-300 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-center sm:text-start space-y-0.5">
                  <p lang="ar" dir="rtl" className="font-quran text-base font-bold text-zinc-900">
                    جَلْسَةُ الْخَطِيبِ بَيْنَ الْخُطْبَتَيْنِ
                  </p>
                  <p dir={uiDir} className="font-sans text-xs text-zinc-600">
                    {isUrdu
                      ? 'پہلا خطبہ مکمل ہوا · مختصر جلسہ کے بعد دوسرا خطبہ شروع کریں'
                      : isHindi
                        ? 'पहला ख़ुत्बा मुकम्मल · अब ‘अल ख़ुत्बतु सानिया’ से दूसरा ख़ुत्बा शुरू करें'
                        : 'First Khutbah complete · Pause briefly on Mimbar, then continue to Al-Khutbatu Thaniya'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => switchSegment('thaniya')}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <span lang="ar" dir="rtl" className="font-quran text-lg sm:text-xl leading-none">
                    {KHUTBAH_SEGMENT_HEADINGS.thaniya.ar}
                  </span>
                  <ArrowRight className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                </button>
              </div>
            )}
          </div>

          {/* ── SEGMENT 2 SCREEN: اَلْخُطْبَةُ الثَّانِيَةُ (Second Khutbah starting directly at Al-Khutbatu Thaniya) ── */}
          {hasSecondSegment && (
            <div
              className={`${
                effectiveSegment === 'thaniya' ? 'block' : 'hidden print:block'
              } khutbah-thaniya-print-break space-y-5`}
            >
              {/* Chapter Reference Line for Screen 2 Orientation */}
              <div className="book-entry-block text-center pb-2 border-b border-zinc-200 space-y-0.5">
                <p lang="ar" dir="rtl" className="font-quran text-base sm:text-lg font-bold text-zinc-700">
                  {activeEntry.titleAr}
                </p>
              </div>

              {/* Unmistakable Centered Book Banner: اَلْخُطْبَةُ الثَّانِيَةُ */}
              {renderClassicalKitabCartouche(
                KHUTBAH_SEGMENT_HEADINGS.thaniya.ar,
                isUrdu
                  ? KHUTBAH_SEGMENT_HEADINGS.thaniya.ur
                  : isHindi
                    ? KHUTBAH_SEGMENT_HEADINGS.thaniya.hi
                    : KHUTBAH_SEGMENT_HEADINGS.thaniya.en
              )}

              {renderKitabParagraphs(secondSections, 'thaniya')}

              {/* Mimbar Completion & Return to First Khutbah */}
              <div className="no-print pt-4 mt-4 border-t border-zinc-300 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p dir={uiDir} className="font-sans text-xs text-zinc-600 text-center sm:text-start">
                  {isUrdu
                    ? 'دوسرا خطبہ مکمل ہوا · اب اقامتِ نماز کی طرف بڑھیں'
                    : isHindi
                      ? 'दूसरा ख़ुत्बा (अल ख़ुत्बतु सानिया) मुकम्मल हुआ'
                      : 'Second Khutbah complete'}
                </p>

                <button
                  type="button"
                  onClick={() => switchSegment('ula')}
                  className="w-full sm:w-auto min-h-[46px] px-4 py-2 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-900 font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                  <span lang="ar" dir="rtl" className="font-quran text-lg leading-none">
                    {KHUTBAH_SEGMENT_HEADINGS.ula.ar}
                  </span>
                </button>
              </div>
            </div>
          )}
        </IslamicBookPage>

        {/* Previous / Next Khutbah Navigation */}
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3 pt-1 no-print">
          {prevEntry ? (
            <button
              type="button"
              onClick={() => openKhutbah(prevEntry.id)}
              className="min-h-[46px] px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2 max-w-[48%] transition-colors cursor-pointer"
            >
              <ChevronLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
              <span lang="ar" dir="rtl" className="font-quran truncate text-base">
                {prevEntry.titleAr}
              </span>
            </button>
          ) : (
            <div />
          )}

          {nextEntry ? (
            <button
              type="button"
              onClick={() => openKhutbah(nextEntry.id)}
              className="min-h-[46px] px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 max-w-[48%] transition-colors cursor-pointer"
            >
              <span lang="ar" dir="rtl" className="font-quran truncate text-base">
                {nextEntry.titleAr}
              </span>
              <ChevronRight className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <div />
          )}
        </div>
      </div>
    );
  }

  // ── Pure-White Book Fehrist (Index), Search, Category Filter & Bookmarks ──
  return (
    <div dir={uiDir} className="space-y-4">
      {/* Search, Filter Tabs, Pronunciation Switch & Print Bar (Non-Printing) */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-zinc-300 p-3.5 sm:p-5 space-y-3.5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          {/* Keyword Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'خطبہ تلاش کریں (مثلاً جمعہ، عید، نکاح، رمضان، توحید)...'
                  : isHindi
                    ? 'ख़ुत्बा खोजें (जैसे जुमा, ईद, निकाह, रमज़ान, तौहीद)...'
                    : 'Search Khutbah (Jumu’ah, Eid, Nikah, Ramadan, Arabic)...'
              }
              className="w-full min-h-[44px] ps-10 pe-10 py-2 rounded-xl bg-zinc-50 border border-zinc-300 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/20 focus:border-zinc-900"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center absolute top-1/2 -translate-y-1/2 end-1 text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact White Fehrist Print / PDF */}
            <button
              type="button"
              onClick={() => void triggerBookPagePrint('Khutbat-e-Shaheed-Index')}
              className="min-h-[44px] px-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>
                {isUrdu ? 'پرنٹ / PDF' : isHindi ? 'प्रिंट / PDF' : 'Print / PDF'}
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {KHUTBAT_SHAHEED_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            const label = isUrdu ? cat.labelUr : isHindi ? cat.labelHi : cat.labelEn;
            const displayLabel =
              cat.id === 'bookmarked' ? `${label} (${bookmarks.length})` : label;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap border shrink-0 ${
                  active
                    ? 'bg-zinc-950 text-white border-zinc-950'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                {displayLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pure-White Classic Book Fehrist Page */}
      <IslamicBookPage
        variant="white-classic"
        bookTitle={bookTitleDisplay}
        sectionTitle={
          isUrdu
            ? `فہرستِ ابواب · ${filteredEntries.length} خطبات`
            : isHindi
              ? `अध्याय सूची · ${filteredEntries.length} ख़ुत्बे`
              : `Table of Contents · ${filteredEntries.length} Khutbahs`
        }
        pageNumber={1}
        footerLeft="Muawineen Unified Hub"
        footerRight="خُطُبَاتُ الشَّهِيدِ"
        dir={uiDir}
      >
        {/* Classic Book Opening Masthead */}
        <div className="text-center space-y-1.5 pb-4 border-b border-zinc-300">
          <p lang="ar" dir="rtl" className="font-quran text-lg sm:text-xl text-zinc-800">
            بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ
          </p>
          <h2 lang="ar" dir="rtl" className="font-quran text-2xl sm:text-3xl font-bold text-[#0A0A0A]">
            مَجْمُوعَةُ خُطَبِ شَهِيدْ
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600">
            {isUrdu
              ? 'مکمل اصلی عربی خطبات مع اعراب · خطبِ شہید پی ڈی ایف و مسنون خطبات'
              : isHindi
                ? 'मूल अरबी पाठ व पूर्ण हरकात सहित ख़ुत्बाते शहीद (शुद्ध अरबी)'
                : 'Authentic Harkat Arabic Khutbahs · Pure Arabic Book Edition'}
          </p>
        </div>

        {/* Index List OR Empty State */}
        {filteredEntries.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-zinc-400 mx-auto" />
            <p className="text-base font-bold text-zinc-900">
              {selectedCategory === 'bookmarked' && !searchQuery.trim()
                ? isUrdu
                  ? 'ابھی کوئی خطبہ بُک مارک نہیں کیا گیا'
                  : isHindi
                    ? 'अभी कोई ख़ुत्बा बुकमार्क नहीं किया गया है'
                    : 'No bookmarked Khutbahs yet'
                : isUrdu
                  ? 'اس تلاش کے مطابق کوئی خطبہ نہیں ملا'
                  : isHindi
                    ? 'इस खोज के अनुसार कोई ख़ुत्बा नहीं मिला'
                    : 'No matching Khutbahs found'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer"
            >
              {isUrdu ? 'مکمل کتاب دیکھیں' : isHindi ? 'पूरी किताब देखें' : 'Show All Chapters'}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200">
            {filteredEntries.map((entry) => {
              const isBookmarked = bookmarkSet.has(entry.id);
              const occasionText = isUrdu
                ? entry.occasionLabelUr
                : isHindi
                  ? entry.occasionLabelHi
                  : entry.occasionLabelEn;

              return (
                <article
                  key={entry.id}
                  className="book-entry-block py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => openKhutbah(entry.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openKhutbah(entry.id);
                      }
                    }}
                    className="flex-1 min-w-0 space-y-1 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono tabular-nums">
                      <span className="font-bold text-zinc-800">
                        {String(entry.chapterNumber).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans truncate">{occasionText}</span>
                    </div>

                    <h3
                      lang="ar"
                      dir="rtl"
                      className="font-quran text-xl sm:text-2xl font-bold text-[#0A0A0A] group-hover:underline leading-[2.0] text-right"
                    >
                      {entry.titleAr}
                    </h3>
                  </div>

                  {/* Row Actions: Bookmark + Open Sermon */}
                  <div className="flex items-center justify-end gap-2 shrink-0 no-print">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(entry.id)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark Khutbah'}
                      className={`min-w-[44px] min-h-[44px] rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                        isBookmarked
                          ? 'bg-amber-50 border-amber-700 text-amber-800'
                          : 'bg-white border-zinc-300 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isBookmarked ? 'fill-amber-700 text-amber-700' : ''}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => openKhutbah(entry.id)}
                      className="min-h-[44px] px-3.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        {isUrdu ? 'خطبہ پڑھیں' : isHindi ? 'ख़ुत्बा पढ़ें' : 'Read'}
                      </span>
                      <ArrowRight className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </IslamicBookPage>
    </div>
  );
};
