import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  HUROOF_TAHAJJI,
  ISLAMIC_BABY_NAMES,
  IslamicBabyName,
  NameGender,
  normalizeHurfChar,
  resolveHurfFromQuery,
} from '../lib/islamicNamesData';
import { ReadingFontSize } from './FazailAmaalReader';
import { openShareUrl } from '../lib/shareHelper';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  Search,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { IslamicBookPage } from './IslamicBookPage';

const NAMES_PER_PAGE = 40;

interface IslamicNamesViewProps {
  fontSize: ReadingFontSize;
}

export const IslamicNamesView: React.FC<IslamicNamesViewProps> = ({ fontSize }) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [genderFilter, setGenderFilter] = useState<'all' | NameGender>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const bookTopRef = useRef<HTMLDivElement | null>(null);

  // Reset to page 1 whenever filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedLetter, genderFilter, searchQuery]);

  // Detect when the user typed a Huroof-e-Tahajji letter or Hurf name (e.g. "م", "آ", "alif", "meem", "yaa")
  const matchedHurfFromSearch = useMemo(() => resolveHurfFromQuery(searchQuery), [searchQuery]);

  // Effective active Hurf letter (either explicitly tapped OR detected from search input)
  const effectiveLetter = matchedHurfFromSearch || selectedLetter;

  // Per-letter counts respecting active gender filter
  const letterCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of ISLAMIC_BABY_NAMES) {
      if (genderFilter !== 'all' && item.gender !== genderFilter) continue;
      counts.set(item.letter, (counts.get(item.letter) || 0) + 1);
    }
    return counts;
  }, [genderFilter]);

  const genderTotals = useMemo(() => {
    let boys = 0;
    let girls = 0;
    for (const item of ISLAMIC_BABY_NAMES) {
      if (effectiveLetter && item.letter !== effectiveLetter) continue;
      if (item.gender === 'boy') boys++;
      else girls++;
    }
    return { all: boys + girls, boys, girls };
  }, [effectiveLetter]);

  const filteredNames = useMemo(() => {
    const raw = searchQuery.trim();
    const q = raw.toLowerCase();
    const hurfMatch = resolveHurfFromQuery(raw);

    return ISLAMIC_BABY_NAMES.filter((item) => {
      if (genderFilter !== 'all' && item.gender !== genderFilter) {
        return false;
      }

      // If user typed a Hurf-e-Tahajji directly into search, filter strictly by that Hurf
      if (hurfMatch) {
        return item.letter === hurfMatch;
      }

      if (selectedLetter && item.letter !== selectedLetter) {
        return false;
      }

      if (!q) return true;

      // Single Latin letter search (e.g. "A", "M", "Z") -> match English starting letter
      if (/^[a-z]$/.test(q)) {
        return item.english.toLowerCase().startsWith(q);
      }

      // Single Urdu/Arabic char fallback -> match starting letter
      if (raw.length === 1) {
        const normChar = normalizeHurfChar(raw);
        return (
          item.letter === normChar ||
          normalizeHurfChar(item.urdu.charAt(0)) === normChar ||
          item.hindi.startsWith(raw)
        );
      }

      // Multi-character search across Urdu, Hindi, English names and meanings
      return (
        item.urdu.includes(raw) ||
        item.hindi.includes(raw) ||
        item.english.toLowerCase().includes(q) ||
        item.meaning.ur.includes(raw) ||
        item.meaning.hi.includes(raw) ||
        item.meaning.en.toLowerCase().includes(q)
      );
    });
  }, [genderFilter, selectedLetter, searchQuery]);

  const activeHurfMeta = useMemo(
    () => (effectiveLetter ? HUROOF_TAHAJJI.find((h) => h.letter === effectiveLetter) || null : null),
    [effectiveLetter]
  );

  const handleSelectLetter = (letter: string | null) => {
    setSelectedLetter((prev) => (prev === letter ? null : letter));
    // If search box currently holds a Hurf query, clear it so tapping a new Hurf works cleanly
    if (matchedHurfFromSearch) {
      setSearchQuery('');
    }
  };

  const totalPages = Math.max(1, Math.ceil(filteredNames.length / NAMES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * NAMES_PER_PAGE;
  const paginatedNames = useMemo(
    () => filteredNames.slice(pageStartIndex, pageStartIndex + NAMES_PER_PAGE),
    [filteredNames, pageStartIndex]
  );

  const handleGoToPage = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setCurrentPage(clamped);
    bookTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetAll = () => {
    setSelectedLetter(null);
    setGenderFilter('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleCopyName = async (item: IslamicBabyName) => {
    const genderLabel =
      item.gender === 'boy'
        ? isUrdu
          ? 'لڑکا'
          : isHindi
            ? 'लड़का'
            : 'Boy'
        : isUrdu
          ? 'لڑکی'
          : isHindi
            ? 'लड़की'
            : 'Girl';
    const text = `${item.urdu} (${item.hindi} / ${item.english}) - ${genderLabel}\n${
      isUrdu ? 'معنی:' : isHindi ? 'अर्थ:' : 'Meaning:'
    } ${item.meaning[language] || item.meaning.ur}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard blocked in restricted iframe; fallback silent
    }
  };

  const handleShareName = (item: IslamicBabyName) => {
    const genderText =
      item.gender === 'boy'
        ? 'لڑکا (Boy)'
        : 'لڑکی (Girl)';
    const msg = `*اسلامی نام — کتاب و حدیث*%0A%0A*نام:* ${item.urdu} | ${item.hindi} | ${item.english}%0A*جنس:* ${genderText}%0A*معنی (اردو):* ${item.meaning.ur}%0A*अर्थ (हिन्दी):* ${item.meaning.hi}%0A*Meaning:* ${item.meaning.en}`;
    void openShareUrl(`https://wa.me/?text=${msg}`, decodeURIComponent(msg));
  };

  // Respect Kitab o Hadees 3-step reading font size for elders & clear readability
  const urduNameSizeClass =
    fontSize === 'xlarge'
      ? 'text-3xl sm:text-[34px] leading-[1.8]'
      : fontSize === 'medium'
        ? 'text-2xl sm:text-[26px] leading-[1.7]'
        : 'text-[26px] sm:text-3xl leading-[1.75]';

  const meaningSizeClass =
    fontSize === 'xlarge'
      ? isUrdu
        ? 'text-xl leading-[2.2]'
        : 'text-base sm:text-lg leading-relaxed'
      : fontSize === 'medium'
        ? isUrdu
          ? 'text-base leading-[2.0]'
          : 'text-sm leading-relaxed'
        : isUrdu
          ? 'text-lg leading-[2.1]'
          : 'text-sm sm:text-base leading-relaxed';

  return (
    <div dir={dir} className="space-y-5">
      {/* Control Panel (no-print): Heading, Smart Hurf Search, Gender Filter & Alif-to-Yaa Bar */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-stone-200 p-4 sm:p-5 shadow-xs space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-black text-slate-900">
              {isUrdu
                ? 'بچوں اور بچیوں کے اسلامی نام (الف تا ی)'
                : isHindi
                  ? 'बच्चों और बच्चियों के इस्लामी नाम (अलिफ़ से या)'
                  : 'Islamic Boys & Girls Names (Alif to Yaa)'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 font-mono tabular-nums">
              {isUrdu
                ? `کل ${ISLAMIC_BABY_NAMES.length} مستند نام · حروفِ تہجی الف (ا) تا یے (ی) · اردو، ہندی اور انگریزی مع معنی`
                : isHindi
                  ? `कुल ${ISLAMIC_BABY_NAMES.length} इस्लामी नाम · अलिफ़ (ا) से या (ی) तक · उर्दू, हिन्दी व अंग्रेज़ी अर्थ सहित`
                  : `${ISLAMIC_BABY_NAMES.length} authentic names · Complete Huroof-e-Tahajji (ا to ی) · Urdu, Hindi & English with meanings`}
            </p>
          </div>

          {(selectedLetter || genderFilter !== 'all' || searchQuery.trim()) && (
            <button
              type="button"
              onClick={handleResetAll}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'تمام دکھائیں' : isHindi ? 'सब दिखाएं' : 'Reset'}</span>
            </button>
          )}
        </div>

        {/* Smart Search Bar + Gender Segmented Switch */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'کوئی بھی حرفِ تہجی (مثلاً ا، ب، س، م، ی) یا نام / معنی تلاش کریں...'
                  : isHindi
                    ? 'कोई भी हुरूफ़ (जैसे ا, ब, म, alif, meem) या नाम / अर्थ खोजें...'
                    : 'Search any Hurf-e-Tahajji (ا, ب, م, alif, meem, yaa) or name...'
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

          {/* Gender Segmented Control */}
          <div
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200 shrink-0"
            role="tablist"
            aria-label={isUrdu ? 'جنس کا انتخاب' : isHindi ? 'लिंग चुनें' : 'Filter by gender'}
          >
            {(
              [
                {
                  id: 'all',
                  ur: `سب (${genderTotals.all})`,
                  hi: `सभी (${genderTotals.all})`,
                  en: `All (${genderTotals.all})`,
                },
                {
                  id: 'boy',
                  ur: `لڑکے (${genderTotals.boys})`,
                  hi: `लड़के (${genderTotals.boys})`,
                  en: `Boys (${genderTotals.boys})`,
                },
                {
                  id: 'girl',
                  ur: `لڑکیاں (${genderTotals.girls})`,
                  hi: `लड़कियाँ (${genderTotals.girls})`,
                  en: `Girls (${genderTotals.girls})`,
                },
              ] as { id: 'all' | NameGender; ur: string; hi: string; en: string }[]
            ).map((opt) => {
              const active = genderFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setGenderFilter(opt.id)}
                  className={`min-h-[44px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap font-mono tabular-nums ${
                    active
                      ? opt.id === 'boy'
                        ? 'bg-sky-700 text-white shadow-xs'
                        : opt.id === 'girl'
                          ? 'bg-rose-700 text-white shadow-xs'
                          : 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <span className={isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'}>
                    {isUrdu ? opt.ur : isHindi ? opt.hi : opt.en}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Huroof-e-Tahajji Interactive Selector Grid (Alif ا to Yaa ی) */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-bold">
              {isUrdu
                ? 'حروفِ تہجی منتخب کریں (الف تا ی):'
                : isHindi
                  ? 'हुरूफ़-ए-तहज्जी चुनें (अलिफ़ से या तक):'
                  : 'Select Huroof-e-Tahajji (Alif to Yaa):'}
            </span>
            {activeHurfMeta && (
              <span className="font-black text-emerald-800">
                {isUrdu
                  ? `منتخب حرف: ${activeHurfMeta.letter} (${activeHurfMeta.urName}) · ${filteredNames.length} نام`
                  : isHindi
                    ? `चुना गया अक्षर: ${activeHurfMeta.letter} (${activeHurfMeta.hiName}) · ${filteredNames.length} नाम`
                    : `Selected Hurf: ${activeHurfMeta.letter} (${activeHurfMeta.enName}) · ${filteredNames.length} names`}
              </span>
            )}
          </div>

          <div
            dir="rtl"
            className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-11 gap-1.5"
            role="group"
            aria-label="Huroof-e-Tahajji letters from Alif to Yaa"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedLetter(null);
                if (matchedHurfFromSearch) setSearchQuery('');
              }}
              className={`min-h-[44px] px-2 py-1 rounded-xl border text-xs font-black transition-all cursor-pointer flex flex-col items-center justify-center ${
                !effectiveLetter
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
              }`}
            >
              <span className="leading-tight">
                {isUrdu ? 'سب' : isHindi ? 'सब' : 'All'}
              </span>
            </button>

            {HUROOF_TAHAJJI.map((h) => {
              const count = letterCounts.get(h.letter) || 0;
              const isActive = effectiveLetter === h.letter;
              return (
                <button
                  key={h.letter}
                  type="button"
                  onClick={() => handleSelectLetter(h.letter)}
                  title={`${h.letter} — ${h.urName} (${h.enName})`}
                  className={`min-h-[44px] px-1.5 py-1 rounded-xl border transition-all cursor-pointer flex flex-col items-center justify-center ${
                    isActive
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50 text-slate-900 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300'
                  }`}
                >
                  <span className="font-nastaleeq text-lg font-black leading-none">
                    {h.letter}
                  </span>
                  <span
                    className={`text-[10px] font-mono tabular-nums leading-none mt-1 ${
                      isActive ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Classic Cream Double-Bordered Printed Book Page for Islamic Names */}
      <div ref={bookTopRef} className="scroll-mt-4">
        <IslamicBookPage
          bookTitle={
            isUrdu
              ? 'اسلامی نام (الف تا ی)'
              : isHindi
                ? 'इस्लामी नाम (अलिफ़ से या)'
                : 'Islamic Names (Alif to Yaa)'
          }
          sectionTitle={
            activeHurfMeta
              ? isUrdu
                ? `حرفِ تہجی: ${activeHurfMeta.letter} (${activeHurfMeta.urName}) · ${filteredNames.length} نام`
                : isHindi
                  ? `हुरूफ़: ${activeHurfMeta.letter} (${activeHurfMeta.hiName}) · ${filteredNames.length} नाम`
                  : `Hurf ${activeHurfMeta.letter} (${activeHurfMeta.enName}) · ${filteredNames.length} Names`
              : isUrdu
                ? `مکمل فہرست · ${filteredNames.length} اسلامی نام`
                : isHindi
                  ? `संपूर्ण सूची · ${filteredNames.length} इस्लामी नाम`
                  : `Complete Directory · ${filteredNames.length} Names`
          }
          pageNumber={
            activeHurfMeta
              ? `${activeHurfMeta.letter} · ${safePage}/${totalPages}`
              : `${safePage} / ${totalPages}`
          }
          footerLeft="Muawineen Unified Hub"
          footerRight={isUrdu ? 'اسلامی نام مع معنی' : isHindi ? 'इस्लामी नाम व अर्थ' : 'Islamic Names'}
        >
        {/* Classic Book Opening Title */}
        <div className="text-center space-y-1.5 pb-4 border-b border-[#D8C9AA]">
          <p
            lang="ar"
            dir="rtl"
            className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h3 className="text-lg sm:text-2xl font-black text-[#1C1917]">
            {activeHurfMeta
              ? isUrdu
                ? `حرف "${activeHurfMeta.letter}" (${activeHurfMeta.urName}) کے اسلامی نام`
                : isHindi
                  ? `अक्षर "${activeHurfMeta.letter}" (${activeHurfMeta.hiName}) के इस्लामी नाम`
                  : `Islamic Names Starting with "${activeHurfMeta.letter}" (${activeHurfMeta.enName})`
              : isUrdu
                ? 'بچوں اور بچیوں کے خوبصورت اسلامی نام'
                : isHindi
                  ? 'लड़कों और लड़कियों के खूबसूरत इस्लामी नाम'
                  : 'Authentic Islamic Boys & Girls Names'}
          </h3>
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#6B5B45] font-bold">
            <Users className="w-4 h-4 text-[#064E3B] shrink-0" />
            <span className="font-mono tabular-nums">
              {isUrdu
                ? `${filteredNames.length} اسلامی نام`
                : isHindi
                  ? `${filteredNames.length} इस्लामी नाम`
                  : `${filteredNames.length} Islamic Names`}
            </span>
          </div>
        </div>

        {/* Names Book Columns or Empty State */}
        {filteredNames.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-lg font-black text-[#1C1917]">
              {isUrdu
                ? 'اس تلاش کے مطابق کوئی اسلامی نام نہیں ملا'
                : isHindi
                  ? 'इस खोज के अनुसार कोई इस्लामी नाम नहीं मिला'
                  : 'No matching Islamic names found'}
            </p>
            <p className="text-sm text-[#6B5B45]">
              {isUrdu
                ? 'کوئی دوسرا حرفِ تہجی منتخب کریں یا تلاش صاف کریں'
                : isHindi
                  ? 'कोई दूसरा अक्षर चुनें या खोज साफ़ करें'
                  : 'Try selecting another Huroof-e-Tahajji letter or clearing the search box'}
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer no-print"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isUrdu ? 'تمام نام دیکھیں' : isHindi ? 'सभी नाम देखें' : 'Show All Names'}</span>
            </button>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
            {paginatedNames.map((item) => {
              const isBoy = item.gender === 'boy';
              const isCopied = copiedId === item.id;
              const genderLabel = isBoy
                ? isUrdu
                  ? 'لڑکا'
                  : isHindi
                    ? 'लड़का'
                    : 'Boy'
                : isUrdu
                  ? 'لڑکی'
                  : isHindi
                    ? 'लड़की'
                    : 'Girl';

              return (
                <article
                  key={item.id}
                  className="book-entry-block py-4 border-b border-[#D8C9AA] flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-black">
                        <span className={isBoy ? 'text-[#064E3B]' : 'text-[#9A3412]'}>
                          {genderLabel}
                        </span>
                        <span className="text-[#C9B794]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#6B5B45] font-nastaleeq text-sm">
                          {isUrdu ? `حرف: ${item.letter}` : isHindi ? `अक्षर: ${item.letter}` : `Hurf: ${item.letter}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 no-print">
                        <button
                          type="button"
                          onClick={() => void handleCopyName(item)}
                          className="min-w-[36px] min-h-[36px] rounded-lg text-[#6B5B45] hover:text-[#064E3B] hover:bg-[#F5ECD9] flex items-center justify-center transition-colors cursor-pointer"
                          title={isUrdu ? 'کاپی کریں' : isHindi ? 'कॉपी करें' : 'Copy name & meaning'}
                          aria-label="Copy name"
                        >
                          {isCopied ? (
                            <Check className="w-4 h-4 text-[#064E3B]" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareName(item)}
                          className="min-w-[36px] min-h-[36px] rounded-lg text-[#6B5B45] hover:text-[#064E3B] hover:bg-[#F5ECD9] flex items-center justify-center transition-colors cursor-pointer"
                          title={isUrdu ? 'واٹس ایپ پر شیئر کریں' : isHindi ? 'व्हाट्सएप पर शेयर करें' : 'Share on WhatsApp'}
                          aria-label="Share on WhatsApp"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <h4
                        dir="rtl"
                        className={`font-nastaleeq font-black text-[#1C1917] text-start ${urduNameSizeClass}`}
                      >
                        {item.urdu}
                      </h4>
                      <div
                        dir="ltr"
                        className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-bold text-[#44403C]"
                      >
                        <span className="font-hindi text-[#1C1917]">{item.hindi}</span>
                        <span className="text-[#C9B794]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-sans text-[#064E3B]">{item.english}</span>
                      </div>
                    </div>

                    <p className={`text-[#44403C] pt-0.5 ${meaningSizeClass}`}>
                      {item.meaning[language] || item.meaning.ur}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Book-Style Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-6 pt-4 border-t border-[#D8C9AA] flex flex-wrap items-center justify-between gap-3 no-print">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => handleGoToPage(safePage - 1)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#C9B794] bg-[#F5ECD9] hover:bg-[#EDE0C6] disabled:opacity-45 disabled:cursor-not-allowed text-[#1C1917] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isUrdu ? (
                  <ChevronRight className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                )}
                <span>{isUrdu ? 'پچھلا صفحہ' : isHindi ? 'पिछला पन्ना' : 'Previous'}</span>
              </button>

              <div className="text-center space-y-0.5 font-mono tabular-nums">
                <p className="text-xs sm:text-sm font-black text-[#1C1917]">
                  {isUrdu
                    ? `صفحہ ${safePage} از ${totalPages}`
                    : isHindi
                      ? `पन्ना ${safePage} / ${totalPages}`
                      : `Page ${safePage} of ${totalPages}`}
                </p>
                <p className="text-[11px] font-semibold text-[#6B5B45]">
                  {isUrdu
                    ? `${pageStartIndex + 1}–${Math.min(pageStartIndex + NAMES_PER_PAGE, filteredNames.length)} از ${filteredNames.length} نام`
                    : isHindi
                      ? `${pageStartIndex + 1}–${Math.min(pageStartIndex + NAMES_PER_PAGE, filteredNames.length)} / कुल ${filteredNames.length} नाम`
                      : `Showing ${pageStartIndex + 1}–${Math.min(pageStartIndex + NAMES_PER_PAGE, filteredNames.length)} of ${filteredNames.length}`}
                </p>
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => handleGoToPage(safePage + 1)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-emerald-900 bg-emerald-900 hover:bg-emerald-950 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{isUrdu ? 'اگلا صفحہ' : isHindi ? 'अगला पन्ना' : 'Next'}</span>
                {isUrdu ? (
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 shrink-0" />
                )}
              </button>
            </div>
          )}
          </>
        )}
        </IslamicBookPage>
      </div>
    </div>
  );
};
