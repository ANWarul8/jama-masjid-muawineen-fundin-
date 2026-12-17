import React, { useEffect, useMemo, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  FEEROZUL_LUGHAT_ENTRIES,
  LUGHAT_LETTERS,
  LughatCategory,
} from '../lib/feerozulLughatData';
import { ReadingFontSize } from './FazailAmaalReader';
import {
  speakUrduMaleTts,
  stopPrayerVoice,
  VoicePlaybackStatus,
} from '../lib/prayerFazilat';
import {
  Bookmark,
  BookA,
  Loader2,
  Search,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { IslamicBookPage } from './IslamicBookPage';

interface FeerozulLughatViewProps {
  fontSize: ReadingFontSize;
}

const LUGHAT_BOOKMARKS_KEY = 'mosque_lughat_bookmarks_v1';

function loadLughatBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(LUGHAT_BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

const CATEGORY_TABS: {
  id: 'all' | LughatCategory;
  ur: string;
  hi: string;
  en: string;
}[] = [
  { id: 'all', ur: 'تمام الفاظ', hi: 'सभी शब्द', en: 'All Words' },
  { id: 'islamic', ur: 'دینی و شرعی', hi: 'दीनी व शरई', en: 'Islamic' },
  { id: 'moral', ur: 'اخلاقی و روحانی', hi: 'नैतिक व आध्यात्मिक', en: 'Moral & Spiritual' },
  { id: 'masjid_ilmi', ur: 'مسجد و علمی', hi: 'मस्जिद व इल्मी', en: 'Masjid & Ilmi' },
  { id: 'literary', ur: 'ادبی و کلاسیکی', hi: 'साहित्यिक व क्लासिकी', en: 'Literary' },
];

export const FeerozulLughatView: React.FC<FeerozulLughatViewProps> = ({ fontSize }) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | LughatCategory>('all');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [bookmarksOnly, setBookmarksOnly] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<string[]>(loadLughatBookmarks);
  const [speakingEntryId, setSpeakingEntryId] = useState<string | null>(null);
  const [speakingStatus, setSpeakingStatus] = useState<VoicePlaybackStatus>('idle');

  useEffect(() => {
    return () => {
      stopPrayerVoice();
    };
  }, []);

  const handleToggleSpeakEntry = (entryId: string, urduText: string, fallbackText: string) => {
    if (
      speakingEntryId === entryId &&
      (speakingStatus === 'loading' || speakingStatus === 'playing' || speakingStatus === 'fallback')
    ) {
      stopPrayerVoice();
      setSpeakingEntryId(null);
      setSpeakingStatus('idle');
      return;
    }

    setSpeakingEntryId(entryId);
    setSpeakingStatus('loading');
    void speakUrduMaleTts(urduText, 'dictionary', fallbackText, (status) => {
      setSpeakingStatus(status);
      if (status === 'idle' || status === 'error') {
        setSpeakingEntryId((prev) => (prev === entryId ? null : prev));
      }
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(LUGHAT_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const letterCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of FEEROZUL_LUGHAT_ENTRIES) {
      counts.set(entry.letter, (counts.get(entry.letter) || 0) + 1);
    }
    return counts;
  }, []);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FEEROZUL_LUGHAT_ENTRIES.filter((entry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) return false;
      if (selectedLetter && entry.letter !== selectedLetter) return false;
      if (bookmarksOnly && !bookmarkSet.has(entry.id)) return false;
      if (!q) return true;
      const haystack = [
        entry.wordUrdu,
        entry.roman,
        entry.hindiWord,
        entry.meaningUr,
        entry.meaningHi,
        entry.meaningEn,
        entry.exampleUr,
        entry.exampleHi,
        entry.exampleEn,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory, selectedLetter, bookmarksOnly, bookmarkSet]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const headwordSizeClass = useMemo(() => {
    if (fontSize === 'medium') return 'text-2xl sm:text-3xl leading-[1.9]';
    if (fontSize === 'xlarge') return 'text-4xl sm:text-5xl leading-[2.0]';
    return 'text-3xl sm:text-4xl leading-[1.95]';
  }, [fontSize]);

  const meaningSizeClass = useMemo(() => {
    if (isUrdu) {
      if (fontSize === 'medium') return 'text-lg sm:text-xl leading-[2.2]';
      if (fontSize === 'xlarge') return 'text-2xl sm:text-[27px] leading-[2.45]';
      return 'text-xl sm:text-2xl leading-[2.3]';
    }
    if (fontSize === 'medium') return 'text-sm sm:text-base leading-relaxed';
    if (fontSize === 'xlarge') return 'text-lg sm:text-xl leading-relaxed';
    return 'text-base sm:text-lg leading-relaxed';
  }, [fontSize, isUrdu]);

  const getCategoryLabel = (cat: LughatCategory) => {
    const found = CATEGORY_TABS.find((t) => t.id === cat);
    if (!found) return cat;
    return isUrdu ? found.ur : isHindi ? found.hi : found.en;
  };

  return (
    <div className="space-y-5">
      {/* Dictionary Search, Topic & Huruf-e-Tahajji Bar (no-print) */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
              <BookA className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                {isUrdu
                  ? 'فیروز اللغات · جامع اردو و دینی لغت'
                  : isHindi
                    ? 'फ़ीरोज़ुल लुग़ात · उर्दू व दीनी शब्दकोश'
                    : 'Feerozul Lughat · Urdu & Islamic Dictionary'}
              </h3>
              <p className="text-xs text-slate-500 tabular-nums">
                {isUrdu
                  ? `${FEEROZUL_LUGHAT_ENTRIES.length} منتخب الفاظ · اردو، رومن، ہندی اور انگریزی معانی`
                  : isHindi
                    ? `${FEEROZUL_LUGHAT_ENTRIES.length} प्रमुख शब्द · उर्दू, रोमन, हिन्दी और अंग्रेज़ी अर्थ`
                    : `${FEEROZUL_LUGHAT_ENTRIES.length} curated entries · Urdu script, Roman, Hindi & English meanings`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBookmarksOnly((v) => !v)}
            className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center gap-2 border transition-colors cursor-pointer shrink-0 tabular-nums ${
              bookmarksOnly
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarksOnly ? 'fill-current' : ''}`} />
            <span>
              {isUrdu
                ? `محفوظ (${bookmarks.length})`
                : isHindi
                  ? `सहेजे गए (${bookmarks.length})`
                  : `Saved (${bookmarks.length})`}
            </span>
          </button>
        </div>

        {/* Instant Trilingual Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isUrdu
                ? 'اردو، رومن (مثلاً Ikhlas)، ہندی یا انگریزی لفظ تلاش کریں...'
                : isHindi
                  ? 'उर्दू, रोमन (जैसे Ikhlas), हिन्दी या अंग्रेज़ी शब्द खोजें...'
                  : 'Search Urdu script, Roman (e.g. Ikhlas, Taqwa), Hindi or English...'
            }
            className="w-full min-h-[46px] ps-10 pe-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center absolute top-1/2 -translate-y-1/2 end-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Topic Filter Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          {CATEGORY_TABS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[44px] px-4 rounded-2xl text-xs sm:text-sm font-black whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {isUrdu ? cat.ur : isHindi ? cat.hi : cat.en}
              </button>
            );
          })}
        </div>

        {/* Urdu Huruf-e-Tahajji Quick Filter Strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>
              {isUrdu
                ? 'حروفِ تہجی کے مطابق فلٹر کریں'
                : isHindi
                  ? 'उर्दू अक्षर (हुरूफ़-ए-तहज्जी) से फ़िल्टर करें'
                  : 'Filter by Urdu Alphabet (Huruf-e-Tahajji)'}
            </span>
            {selectedLetter && (
              <button
                type="button"
                onClick={() => setSelectedLetter(null)}
                className="text-emerald-700 hover:underline font-black cursor-pointer"
              >
                {isUrdu ? 'تمام حروف دکھائیں' : isHindi ? 'सभी अक्षर दिखाएं' : 'Show all letters'}
              </button>
            )}
          </div>
          <div
            dir="rtl"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            {LUGHAT_LETTERS.map((letter) => {
              const count = letterCounts.get(letter) || 0;
              const active = selectedLetter === letter;
              if (count === 0) return null;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setSelectedLetter((prev) => (prev === letter ? null : letter))}
                  className={`min-w-[44px] min-h-[44px] px-2.5 rounded-xl font-nastaleeq text-lg font-bold border transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-slate-900 text-amber-300 border-slate-900'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
                  }`}
                  title={`${letter} (${count})`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Classic Cream Double-Bordered Printed Dictionary Book Page */}
      <IslamicBookPage
        bookTitle={
          isUrdu
            ? 'فیروز اللغات'
            : isHindi
              ? 'फ़ीरोज़ुल लुग़ात'
              : 'Feerozul Lughat'
        }
        sectionTitle={
          selectedLetter
            ? isUrdu
              ? `حرف: ${selectedLetter} · ${filteredEntries.length} الفاظ`
              : isHindi
                ? `अक्षर: ${selectedLetter} · ${filteredEntries.length} शब्द`
                : `Letter ${selectedLetter} · ${filteredEntries.length} Words`
            : isUrdu
              ? `${filteredEntries.length} مستند اردو و دینی الفاظ`
              : isHindi
                ? `${filteredEntries.length} प्रामाणिक उर्दू व दीनी शब्द`
                : `${filteredEntries.length} Dictionary Entries`
        }
        pageNumber={selectedLetter || 1}
        footerLeft="Muawineen Unified Hub"
        footerRight={isUrdu ? 'فیروز اللغات · اردو لغت' : isHindi ? 'फ़ीरोज़ुल लुग़ात' : 'Feerozul Lughat'}
      >
        <div className="text-center space-y-1.5 pb-4 border-b border-[#D8C9AA]">
          <p
            lang="ar"
            dir="rtl"
            className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h3 className="text-lg sm:text-2xl font-black text-[#1C1917]">
            {isUrdu
              ? 'فیروز اللغات · جامع اردو و دینی لغت'
              : isHindi
                ? 'फ़ीरोज़ुल लुग़ात · उर्दू व दीनी शब्दकोश'
                : 'Feerozul Lughat · Urdu & Islamic Dictionary'}
          </h3>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <p className="text-lg font-black text-[#1C1917]">
              {isUrdu
                ? 'اس تلاش کے مطابق کوئی لفظ نہیں ملا'
                : isHindi
                  ? 'इस खोज के अनुसार कोई शब्द नहीं मिला'
                  : 'No matching dictionary entries found'}
            </p>
            <p className="text-sm text-[#6B5B45]">
              {isUrdu
                ? 'تلاش یا حروفِ تہجی کا فلٹر صاف کر کے تمام الفاظ دیکھیں'
                : isHindi
                  ? 'खोज या अक्षर फ़िल्टर हटाकर सभी शब्द देखें'
                  : 'Clear your search query or letter filter to browse all words'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#D8C9AA]">
            {filteredEntries.map((entry) => {
              const isBookmarked = bookmarkSet.has(entry.id);
              const activeMeaning = isUrdu
                ? entry.meaningUr
                : isHindi
                  ? entry.meaningHi
                  : entry.meaningEn;
              const activeExample = isUrdu
                ? entry.exampleUr
                : isHindi
                  ? entry.exampleHi
                  : entry.exampleEn;

              return (
                <article
                  key={entry.id}
                  className="book-entry-block py-5 first:pt-2 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h4
                          dir="rtl"
                          className={`font-nastaleeq font-black text-[#1C1917] ${headwordSizeClass}`}
                        >
                          {entry.wordUrdu}
                        </h4>
                        <span className="text-sm sm:text-base font-black text-[#064E3B]">
                          {entry.roman} · {entry.hindiWord}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-[#6B5B45]">
                        {entry.partOfSpeech[language]} · {entry.origin[language]} ·{' '}
                        {getCategoryLabel(entry.category)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 no-print">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleSpeakEntry(
                            entry.id,
                            `${entry.wordUrdu}۔ ${entry.meaningUr}۔ ${entry.exampleUr}`,
                            `${entry.hindiWord}. ${entry.meaningHi}`
                          )
                        }
                        aria-label={isUrdu ? 'لفظ کا تلفظ سنیں' : isHindi ? 'शब्द का उच्चारण सुनें' : 'Listen to Urdu pronunciation'}
                        className={`min-w-[42px] min-h-[42px] rounded-xl inline-flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                          speakingEntryId === entry.id
                            ? 'bg-emerald-900 text-white border-emerald-900'
                            : 'bg-[#F5ECD9] text-[#064E3B] border-[#C9B794] hover:bg-[#EFE2C6]'
                        }`}
                      >
                        {speakingEntryId === entry.id && speakingStatus === 'loading' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : speakingEntryId === entry.id ? (
                          <Square className="w-4 h-4 fill-current" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleBookmark(entry.id)}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark word'}
                        className={`min-w-[42px] min-h-[42px] rounded-xl inline-flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                          isBookmarked
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-[#F5ECD9]/60 text-[#6B5B45] border-[#D8C9AA] hover:bg-[#F5ECD9]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <p className={`text-[#1C1917] font-medium ${meaningSizeClass}`}>
                    {activeMeaning}
                  </p>

                  {!isUrdu && (
                    <p
                      dir="rtl"
                      className="font-nastaleeq text-base sm:text-lg leading-[2.2] text-[#57534E] text-right"
                    >
                      {entry.meaningUr}
                    </p>
                  )}
                  {isUrdu && (
                    <p dir="ltr" className="text-xs sm:text-sm text-[#6B5B45] font-sans">
                      {entry.meaningEn}
                    </p>
                  )}

                  <div className="rounded-xl bg-[#F5ECD9]/80 border border-[#D8C9AA] px-4 py-3 space-y-1">
                    <span className="text-[11px] font-black tracking-wide text-[#064E3B] block">
                      {isUrdu
                        ? 'جملے میں استعمال'
                        : isHindi
                          ? 'वाक्य प्रयोग'
                          : 'Usage Example'}
                    </span>
                    <p className={`text-[#292524] ${meaningSizeClass}`}>
                      {activeExample}
                    </p>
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
