import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Printer,
  Search,
  Share2,
  X,
  Youtube,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';
import type { ReadingFontSize } from './FazailAmaalReader';
import {
  KALAM_CATEGORIES,
  KALAM_CATEGORY_MAP,
  LONG_FORM_KALAMS,
  formatKalamPlainText,
  type KalamCategoryId,
  type LongFormKalam,
} from '../lib/longFormKalamData';
import {
  copyTextSafely,
  downloadKalamPosterPng,
  downloadKalamTxt,
  loadKalamStringList,
  renderKalamPosterCanvas,
  saveKalamStringList,
  shareKalamToFacebook,
  shareKalamToWhatsApp,
  shareKalamToYouTube,
  type KalamPosterTheme,
} from '../lib/longFormKalamExport';

type FilterKind = 'all' | 'saved' | KalamCategoryId;

interface LongFormKalamViewProps {
  fontSize?: ReadingFontSize;
}

const VERSE_SCALE_CLASSES: Record<ReadingFontSize, string> = {
  medium: 'text-[18px] sm:text-[20px] leading-[2.1]',
  large: 'text-[20px] sm:text-[22px] leading-[2.15]',
  xlarge: 'text-[22px] sm:text-[25px] leading-[2.2]',
};

export const LongFormKalamView: React.FC<LongFormKalamViewProps> = ({ fontSize = 'large' }) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const [filter, setFilter] = useState<FilterKind>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadKalamStringList('bookmarks'));
  const [downloadedIds, setDownloadedIds] = useState<string[]>(() =>
    loadKalamStringList('downloaded')
  );
  const [posterTheme, setPosterTheme] = useState<KalamPosterTheme>('rich');
  const [previewKalam, setPreviewKalam] = useState<LongFormKalam | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [renderingPreview, setRenderingPreview] = useState(false);
  const [printingKalam, setPrintingKalam] = useState<LongFormKalam | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    saveKalamStringList('bookmarks', bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveKalamStringList('downloaded', downloadedIds);
  }, [downloadedIds]);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 3200);
    return () => window.clearTimeout(t);
  }, [feedback]);

  useEffect(() => {
    let active = true;
    if (!previewKalam) {
      setPreviewDataUrl(null);
      return;
    }
    setRenderingPreview(true);
    void renderKalamPosterCanvas(previewKalam, posterTheme)
      .then((canvas) => {
        if (!active) return;
        setPreviewDataUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {
        if (!active) return;
        setPreviewDataUrl(null);
      })
      .finally(() => {
        if (active) setRenderingPreview(false);
      });
    return () => {
      active = false;
    };
  }, [previewKalam, posterTheme]);

  const markDownloaded = useCallback((id: string) => {
    setDownloadedIds((prev) => (prev.includes(id) ? prev : [id, ...prev]));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  }, []);

  const filteredKalams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LONG_FORM_KALAMS.filter((k) => {
      if (filter === 'saved' && !bookmarks.includes(k.id)) return false;
      if (filter !== 'all' && filter !== 'saved' && k.category !== filter) return false;
      if (!q) return true;
      return (
        k.titleUr.toLowerCase().includes(q) ||
        k.titleHi.toLowerCase().includes(q) ||
        k.titleEn.toLowerCase().includes(q) ||
        k.reflectionEn.toLowerCase().includes(q) ||
        k.reflectionHi.toLowerCase().includes(q) ||
        k.lines.some((line) => line.toLowerCase().includes(q))
      );
    });
  }, [filter, searchQuery, bookmarks]);

  const handleDownloadPng = useCallback(
    async (kalam: LongFormKalam, theme: KalamPosterTheme = posterTheme) => {
      setBusyAction(`${kalam.id}:png`);
      try {
        await downloadKalamPosterPng(kalam, theme);
        markDownloaded(kalam.id);
        showFeedback(
          isUrdu
            ? 'تصویری پوسٹر (PNG) محفوظ ہو گیا۔'
            : isHindi
              ? 'तस्वीर वाला पोस्टर (PNG) डाउनलोड हो गया।'
              : 'Photo poster card (PNG) downloaded.'
        );
      } catch {
        showFeedback(
          isUrdu
            ? 'پوسٹر تیار کرنے میں مسئلہ پیش آیا۔'
            : isHindi
              ? 'पोस्टर तैयार करने में समस्या आई।'
              : 'Could not generate PNG poster right now.'
        );
      } finally {
        setBusyAction(null);
      }
    },
    [posterTheme, markDownloaded, showFeedback, isUrdu, isHindi]
  );

  const handleDownloadTxt = useCallback(
    (kalam: LongFormKalam) => {
      try {
        downloadKalamTxt(kalam);
        markDownloaded(kalam.id);
        showFeedback(
          isUrdu
            ? 'مکمل کلام ٹیکسٹ فائل (TXT) محفوظ ہو گئی۔'
            : isHindi
              ? 'पूरा कलाम टेक्स्ट फ़ाइल (TXT) डाउनलोड हो गई।'
              : 'Text file (TXT) downloaded.'
        );
      } catch {
        showFeedback(
          isUrdu
            ? 'فائل محفوظ نہیں ہو سکی۔'
            : isHindi
              ? 'फ़ाइल सेव नहीं हो सकी।'
              : 'Could not download text file.'
        );
      }
    },
    [markDownloaded, showFeedback, isUrdu, isHindi]
  );

  const handlePrintKalam = useCallback(
    (kalam: LongFormKalam) => {
      setPrintingKalam(kalam);
      showFeedback(
        isUrdu
          ? 'پرنٹ صفحہ تیار ہو رہا ہے...'
          : isHindi
            ? 'प्रिंट पेज तैयार हो रहा है...'
            : 'Preparing print page...'
      );
      window.setTimeout(() => {
        void triggerBookPagePrint(`Muawineen-Kalam-${kalam.titleEn}`).finally(() => {
          window.setTimeout(() => setPrintingKalam(null), 1600);
        });
      }, 120);
    },
    [showFeedback, isUrdu, isHindi]
  );

  const handleCopyText = useCallback(
    async (kalam: LongFormKalam) => {
      const ok = await copyTextSafely(formatKalamPlainText(kalam, 'plain'));
      showFeedback(
        ok
          ? isUrdu
            ? 'کلام کاپی ہو گیا۔'
            : isHindi
              ? 'कलाम कॉपी हो गया।'
              : 'Kalam copied to clipboard.'
          : isUrdu
            ? 'کاپی نہیں ہو سکا۔'
            : isHindi
              ? 'कॉपी नहीं हो सका।'
              : 'Clipboard copy unavailable.'
      );
    },
    [showFeedback, isUrdu, isHindi]
  );

  const handleShareWhatsApp = useCallback(
    async (kalam: LongFormKalam) => {
      await shareKalamToWhatsApp(kalam);
      showFeedback(
        isUrdu
          ? 'واٹس ایپ شیئر کھل رہا ہے...'
          : isHindi
            ? 'व्हाट्सएप शेयर खुल रहा है...'
            : 'Opening WhatsApp share...'
      );
    },
    [showFeedback, isUrdu, isHindi]
  );

  const handleShareFacebook = useCallback(
    async (kalam: LongFormKalam) => {
      const { copied } = await shareKalamToFacebook(kalam);
      showFeedback(
        copied
          ? isUrdu
            ? 'کیپشن کاپی ہو گیا اور فیس بک کھل رہا ہے۔'
            : isHindi
              ? 'कैप्शन कॉपी हुआ और फ़ेसबुक खुल रहा है।'
              : 'Caption copied and opening Facebook.'
          : isUrdu
            ? 'فیس بک شیئر کھل رہا ہے۔'
            : isHindi
              ? 'फ़ेसबुक शेयर खुल रहा है।'
              : 'Opening Facebook share.'
      );
    },
    [showFeedback, isUrdu, isHindi]
  );

  const handleShareYouTube = useCallback(
    async (kalam: LongFormKalam) => {
      setBusyAction(`${kalam.id}:yt`);
      try {
        await shareKalamToYouTube(kalam, posterTheme);
        markDownloaded(kalam.id);
        showFeedback(
          isUrdu
            ? 'تصویری پوسٹر (PNG) ڈاؤن لوڈ اور یوٹیوب کیپشن کاپی ہو گیا۔'
            : isHindi
              ? 'पोस्टर (PNG) डाउनलोड हुआ और यूट्यूब कैप्शन कॉपी हो गया।'
              : 'Poster downloaded and YouTube caption copied.'
        );
      } catch {
        showFeedback(
          isUrdu
            ? 'یوٹیوب پیک تیار نہیں ہو سکا۔'
            : isHindi
              ? 'यूट्यूब पोस्ट तैयार नहीं हो सकी।'
              : 'Could not prepare YouTube poster right now.'
        );
      } finally {
        setBusyAction(null);
      }
    },
    [posterTheme, markDownloaded, showFeedback, isUrdu, isHindi]
  );

  const isDeep = posterTheme === 'deep';
  const scrimClass = isDeep
    ? 'bg-gradient-to-b from-[#02120d]/72 via-[#02140e]/82 to-[#020c08]/94'
    : 'bg-gradient-to-b from-[#02120d]/52 via-[#02140e]/66 to-[#020c08]/88';

  const printTarget = printingKalam;
  const printCat = printTarget ? KALAM_CATEGORY_MAP.get(printTarget.category) : undefined;

  return (
    <div dir={dir} className="space-y-5">
      {/* Main Interactive Screen UI (hidden when printing a single Kalam sheet) */}
      <div className="no-print space-y-5">
        {/* Editorial Intro & Controls */}
        <div className="bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-4 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-[#D8C9AA]">
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-semibold text-[#57534E]">
                {isUrdu
                  ? 'موضوعاتی پس منظر · 4 تا 6 مصرعے · پوسٹر، ٹیکسٹ، پرنٹ اور شیئر'
                  : isHindi
                    ? 'विषय-आधारित पृष्ठभूमि · 4 से 6 पंक्तियाँ · पोस्टर, टेक्स्ट, प्रिंट व शेयर'
                    : 'Theme-matched imagery · 4 to 6 lines · PNG, TXT, print & share'}
              </p>
              <h2
                className={`font-bold text-[#064E3B] ${
                  isUrdu ? 'font-nastaleeq text-3xl leading-[1.8]' : 'text-2xl sm:text-3xl tracking-tight'
                }`}
              >
                {isUrdu ? 'طویل کلام' : isHindi ? 'दीर्घ कलाम' : 'Long-form Kalam'}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold text-[#57534E] whitespace-nowrap">
                {isUrdu ? 'پس منظر شیڈ:' : isHindi ? 'शेड:' : 'Backdrop shade:'}
              </span>
              <div className="inline-flex items-center p-1 rounded-xl bg-[#F2E9D6] border border-[#D8C9AA]">
                <button
                  type="button"
                  onClick={() => setPosterTheme('rich')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    posterTheme === 'rich'
                      ? 'bg-[#064E3B] text-white'
                      : 'text-[#064E3B] hover:bg-white/60'
                  }`}
                >
                  {isUrdu ? 'متوازن شیڈ' : isHindi ? 'संतुलित शेड' : 'Balanced'}
                </button>
                <button
                  type="button"
                  onClick={() => setPosterTheme('deep')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    posterTheme === 'deep'
                      ? 'bg-[#064E3B] text-white'
                      : 'text-[#064E3B] hover:bg-white/60'
                  }`}
                >
                  {isUrdu ? 'گہرا شیڈ' : isHindi ? 'गहरा शेड' : 'Deep shade'}
                </button>
              </div>
            </div>
          </div>

          {/* Search & Interactive Theme Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border tabular-nums ${
                  filter === 'all'
                    ? 'bg-[#064E3B] text-white border-[#064E3B]'
                    : 'bg-white text-[#1C1917] border-[#D8C9AA] hover:bg-[#F2E9D6]'
                }`}
              >
                {isUrdu
                  ? `سب (${LONG_FORM_KALAMS.length})`
                  : isHindi
                    ? `सभी (${LONG_FORM_KALAMS.length})`
                    : `All (${LONG_FORM_KALAMS.length})`}
              </button>

              <button
                type="button"
                onClick={() => setFilter('saved')}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border inline-flex items-center gap-1.5 tabular-nums ${
                  filter === 'saved'
                    ? 'bg-[#064E3B] text-white border-[#064E3B]'
                    : 'bg-white text-[#1C1917] border-[#D8C9AA] hover:bg-[#F2E9D6]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isUrdu
                    ? `محفوظ (${bookmarks.length})`
                    : isHindi
                      ? `सेव (${bookmarks.length})`
                      : `Saved (${bookmarks.length})`}
                </span>
              </button>

              {KALAM_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                    filter === cat.id
                      ? 'bg-[#064E3B] text-white border-[#064E3B]'
                      : 'bg-white text-[#1C1917] border-[#D8C9AA] hover:bg-[#F2E9D6]'
                  }`}
                >
                  {isUrdu ? cat.ur : isHindi ? cat.hi : cat.en}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search className="w-4 h-4 text-[#78716C] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'عنوان یا مصرع تلاش کریں...'
                    : isHindi
                      ? 'शीर्षक या पंक्ति खोजें...'
                      : 'Search title or verse...'
                }
                className="w-full min-h-[40px] ps-9 pe-3 rounded-xl bg-white border border-[#D8C9AA] text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
              />
            </div>
          </div>
        </div>

        {/* Inline Feedback Notice */}
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-[#064E3B] text-white px-4 py-2.5 text-xs sm:text-sm font-bold flex items-center gap-2"
          >
            <Check className="w-4 h-4 text-[#F3DDA0] shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Curated Theme-Illustrated Long-form Kalam Grid */}
        {filteredKalams.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#D8C9AA] p-10 text-center space-y-3">
            <p className="text-sm font-bold text-[#44403C]">
              {isUrdu
                ? 'اس تلاش یا زمرے میں کوئی کلام نہیں ملا۔'
                : isHindi
                  ? 'इस खोज या श्रेणी में कोई कलाम नहीं मिला।'
                  : 'No Kalam matched this filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#064E3B] text-white text-xs font-bold cursor-pointer"
            >
              {isUrdu ? 'سب دکھائیں' : isHindi ? 'सभी दिखाएँ' : 'Show All'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredKalams.map((kalam) => {
              const cat = KALAM_CATEGORY_MAP.get(kalam.category);
              const isSaved = bookmarks.includes(kalam.id);
              const isDownloaded = downloadedIds.includes(kalam.id);
              const isPngBusy = busyAction === `${kalam.id}:png`;
              const isYtBusy = busyAction === `${kalam.id}:yt`;

              return (
                <article
                  key={kalam.id}
                  className="group relative rounded-2xl overflow-hidden border border-[#C9B794] bg-[#042319] flex flex-col justify-between shadow-sm hover:border-[#064E3B] transition-colors"
                >
                  {/* Photo-Backed Upper Stage: Theme Artwork + Dark Measured Scrim + White/Gold Nastaliq */}
                  <div className="relative p-5 sm:p-6 flex flex-col gap-4 flex-1 overflow-hidden">
                    <img
                      src={kalam.backgroundImage}
                      alt={kalam.imageAltEn}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div aria-hidden="true" className={`absolute inset-0 ${scrimClass}`} />
                    <div
                      aria-hidden="true"
                      className="absolute inset-3 rounded-xl border border-[#F3DDA0]/28 pointer-events-none"
                    />

                    {/* Foreground Typography */}
                    <div className="relative z-10 flex flex-col gap-3 flex-1 justify-between">
                      {/* Metadata Row + Bookmark */}
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#F3DDA0]/90 tabular-nums drop-shadow-xs">
                          <span>{String(kalam.index).padStart(2, '0')}</span>
                          <span aria-hidden="true">·</span>
                          <span>{isUrdu ? cat?.ur : isHindi ? cat?.hi : cat?.en}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {kalam.lines.length}{' '}
                            {isUrdu ? 'مصرعے' : isHindi ? 'पंक्तियाँ' : 'lines'}
                          </span>
                          {isDownloaded && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#F8F5EC] font-semibold">
                                <Check className="w-3.5 h-3.5 text-[#F3DDA0]" />
                                {isUrdu ? 'محفوظ' : isHindi ? 'डाउनलोड' : 'Downloaded'}
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleBookmark(kalam.id)}
                          aria-label={isSaved ? 'Remove bookmark' : 'Save Kalam'}
                          className={`min-h-[38px] min-w-[38px] rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                            isSaved
                              ? 'text-[#F3DDA0] bg-[#064E3B]/85'
                              : 'text-[#F8F5EC]/85 bg-black/25 hover:bg-black/45 hover:text-[#F3DDA0]'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Gold Title */}
                      <div className="text-center space-y-0.5 pt-1">
                        <h3
                          dir="rtl"
                          className="font-nastaleeq text-2xl sm:text-[28px] font-bold text-[#F3DDA0] leading-[1.85] drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]"
                        >
                          {kalam.titleUr}
                        </h3>
                        {!isUrdu && (
                          <p className="text-xs font-semibold text-[#F8F5EC]/85 drop-shadow-xs">
                            {isHindi ? kalam.titleHi : kalam.titleEn}
                          </p>
                        )}
                      </div>

                      {/* Pure-White 4–6 Line Nastaliq Kalam */}
                      <div
                        dir="rtl"
                        className="py-4 my-1 border-y border-[#F3DDA0]/30 text-center space-y-1.5"
                      >
                        {kalam.lines.map((line, idx) => (
                          <p
                            key={idx}
                            className={`font-nastaleeq text-[#F8F5EC] drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)] ${VERSE_SCALE_CLASSES[fontSize]}`}
                          >
                            {line}
                          </p>
                        ))}
                      </div>

                      {/* Gold-tinted Reflection */}
                      <p className="text-center text-xs sm:text-[13px] text-[#F3DDA0]/92 leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                        {isUrdu
                          ? kalam.reflectionUr
                          : isHindi
                            ? kalam.reflectionHi
                            : kalam.reflectionEn}
                      </p>
                    </div>
                  </div>

                  {/* Clean Action Dock (Download PNG, TXT, Print, Preview, Copy, WhatsApp, Facebook, YouTube) */}
                  <div className="bg-[#FBF6EC] border-t border-[#D8C9AA] p-4 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isPngBusy}
                        onClick={() => void handleDownloadPng(kalam)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isPngBusy
                            ? isUrdu
                              ? 'تیار...'
                              : isHindi
                                ? 'तैयार...'
                                : 'Saving...'
                            : isUrdu
                              ? 'پوسٹر (PNG)'
                              : isHindi
                                ? 'पोस्टर (PNG)'
                                : 'Poster PNG'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadTxt(kalam)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isUrdu ? 'ٹیکسٹ (TXT)' : isHindi ? 'टेक्स्ट (TXT)' : 'Text TXT'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePrintKalam(kalam)}
                        className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 shrink-0" />
                        <span>{isUrdu ? 'پرنٹ' : isHindi ? 'प्रिंट' : 'Print'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewKalam(kalam)}
                        className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#1C1917] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{isUrdu ? 'پری ویو' : isHindi ? 'प्रीव्यू' : 'Preview'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleCopyText(kalam)}
                        className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#1C1917] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                        <span>{isUrdu ? 'کاپی' : isHindi ? 'कॉपी' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => void handleShareWhatsApp(kalam)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] text-[#166534] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleShareFacebook(kalam)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1E40AF] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Facebook</span>
                      </button>

                      <button
                        type="button"
                        disabled={isYtBusy}
                        onClick={() => void handleShareYouTube(kalam)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] disabled:opacity-60 text-[#991B1B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                        title={
                          isUrdu
                            ? 'تصویری پوسٹر ڈاؤن لوڈ اور یوٹیوب کیپشن کاپی کریں'
                            : isHindi
                              ? 'पोस्टर डाउनलोड और यूट्यूब कैप्शन कॉपी करें'
                              : 'Downloads photo PNG poster and copies YouTube caption'
                        }
                      >
                        <Youtube className="w-3.5 h-3.5 shrink-0" />
                        <span>{isYtBusy ? 'Preparing...' : 'YouTube'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Print-Only Archival Kalam Sheet */}
      {printTarget && (
        <div className="hidden print:block">
          <IslamicBookPage
            bookTitle={isUrdu ? 'طویل کلام' : isHindi ? 'दीर्घ कलाम' : 'Long-form Kalam'}
            sectionTitle={
              printCat ? (isUrdu ? printCat.ur : isHindi ? printCat.hi : printCat.en) : undefined
            }
            pageNumber={printTarget.index}
            footerLeft="Muawineen Unified Hub"
            footerRight={printTarget.authorUr}
            dir="rtl"
          >
            <div className="relative rounded-xl overflow-hidden border border-[#064E3B]/40 p-8 sm:p-10 text-center bg-[#042319] min-h-[540px] flex flex-col justify-between gap-6">
              <img
                src={printTarget.backgroundImage}
                alt={printTarget.imageAltEn}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#02120d]/60 via-[#02140e]/74 to-[#020c08]/90"
              />

              <div className="relative z-10 space-y-2">
                <p
                  lang="ar"
                  className="font-quran text-xl text-[#F3DDA0]"
                >
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <h2 className="font-nastaleeq text-3xl font-bold text-[#F3DDA0] leading-[1.9]">
                  {printTarget.titleUr}
                </h2>
              </div>

              <div className="relative z-10 py-6 border-y border-[#F3DDA0]/35 space-y-2">
                {printTarget.lines.map((line, idx) => (
                  <p
                    key={idx}
                    className="font-nastaleeq text-2xl text-[#F8F5EC] leading-[2.2]"
                  >
                    {line}
                  </p>
                ))}
              </div>

              <div className="relative z-10 space-y-1.5">
                <p className="font-nastaleeq text-lg text-[#F3DDA0]/95">
                  {printTarget.reflectionUr}
                </p>
                <p className="text-xs text-[#F8F5EC]/80">
                  — {printTarget.authorUr} ({printTarget.authorEn})
                </p>
              </div>
            </div>
          </IslamicBookPage>
        </div>
      )}

      {/* Photo Poster Preview Modal */}
      {previewKalam && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewKalam(null)}
          className="no-print fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FBF6EC] border border-[#D8C9AA] rounded-2xl max-w-lg w-full overflow-hidden shadow-xl flex flex-col max-h-[92vh]"
          >
            <div className="px-4 py-3 border-b border-[#D8C9AA] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#064E3B] truncate">
                  {isUrdu
                    ? previewKalam.titleUr
                    : isHindi
                      ? previewKalam.titleHi
                      : previewKalam.titleEn}
                </h3>
                <p className="text-xs text-[#57534E]">1080 × 1350 · PNG</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewKalam(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-lg hover:bg-[#F2E9D6] text-[#1C1917] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto flex flex-col items-center gap-3">
              <div className="inline-flex items-center p-1 rounded-xl bg-[#F2E9D6] border border-[#D8C9AA]">
                <button
                  type="button"
                  onClick={() => setPosterTheme('rich')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    posterTheme === 'rich' ? 'bg-[#064E3B] text-white' : 'text-[#064E3B]'
                  }`}
                >
                  {isUrdu ? 'متوازن شیڈ' : isHindi ? 'संतुलित शेड' : 'Balanced'}
                </button>
                <button
                  type="button"
                  onClick={() => setPosterTheme('deep')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    posterTheme === 'deep' ? 'bg-[#064E3B] text-white' : 'text-[#064E3B]'
                  }`}
                >
                  {isUrdu ? 'گہرا شیڈ' : isHindi ? 'गहरा शेड' : 'Deep shade'}
                </button>
              </div>

              <div className="w-full max-w-[340px] aspect-[4/5] rounded-xl overflow-hidden border border-[#D8C9AA] bg-[#042319] flex items-center justify-center">
                {renderingPreview ? (
                  <p className="text-xs font-semibold text-[#F3DDA0]">
                    {isUrdu
                      ? 'پوسٹر تیار ہو رہا ہے...'
                      : isHindi
                        ? 'पोस्टर तैयार हो रहा है...'
                        : 'Rendering poster...'}
                  </p>
                ) : previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt={previewKalam.titleEn}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <p className="text-xs text-[#F3DDA0]">Preview unavailable</p>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#D8C9AA] bg-white flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => void handleDownloadPng(previewKalam, posterTheme)}
                className="min-h-[42px] px-4 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>{isUrdu ? 'ڈاؤن لوڈ PNG' : isHindi ? 'डाउनलोड PNG' : 'Download PNG'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadTxt(previewKalam)}
                className="min-h-[42px] px-4 rounded-xl bg-[#FBF6EC] hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>{isUrdu ? 'ڈاؤن لوڈ TXT' : isHindi ? 'डाउनलोड TXT' : 'Download TXT'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewKalam;
                  setPreviewKalam(null);
                  handlePrintKalam(target);
                }}
                className="min-h-[42px] px-4 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>{isUrdu ? 'پرنٹ' : isHindi ? 'प्रिंट' : 'Print'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleShareYouTube(previewKalam)}
                className="min-h-[42px] px-4 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Youtube className="w-4 h-4" />
                <span>YouTube</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
