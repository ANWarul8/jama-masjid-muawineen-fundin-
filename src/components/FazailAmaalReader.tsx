import React, { useEffect, useMemo, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  FAZAIL_BOOKS,
  FAZAIL_CHAPTERS,
  FazailBookId,
} from '../lib/fazailAmaalData';
import {
  speakUrduPassage,
  stopPrayerVoice,
  VoicePlaybackStatus,
} from '../lib/prayerFazilat';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Loader2,
  Printer,
  Search,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';

export type ReadingFontSize = 'medium' | 'large' | 'xlarge';

interface FazailAmaalReaderProps {
  fontSize: ReadingFontSize;
  registerInnerBack?: (handler: (() => boolean) | null) => void;
  onPushHistory?: (tag: string) => void;
}

const BOOKMARKS_KEY = 'mosque_fazail_bookmarks_v1';

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export const FazailAmaalReader: React.FC<FazailAmaalReaderProps> = ({
  fontSize,
  registerInnerBack,
  onPushHistory,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [selectedBookId, setSelectedBookId] = useState<FazailBookId | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bookmarksOnly, setBookmarksOnly] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playbackStatus, setPlaybackStatus] = useState<VoicePlaybackStatus>('idle');

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  useEffect(() => {
    return () => {
      stopPrayerVoice();
    };
  }, []);

  // Wire nested back navigation: Chapter Reader -> Book Folder -> 8 Books Grid
  useEffect(() => {
    if (!registerInnerBack) return;
    if (!selectedChapterId && !selectedBookId && !bookmarksOnly) {
      registerInnerBack(null);
      return;
    }
    registerInnerBack(() => {
      stopPrayerVoice();
      setPlayingId(null);
      setPlaybackStatus('idle');
      if (selectedChapterId) {
        setSelectedChapterId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (selectedBookId) {
        setSelectedBookId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (bookmarksOnly) {
        setBookmarksOnly(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      return false;
    });
    return () => registerInnerBack(null);
  }, [registerInnerBack, selectedChapterId, selectedBookId, bookmarksOnly]);

  const bookCountMap = useMemo(() => {
    const counts = new Map<FazailBookId, number>();
    for (const ch of FAZAIL_CHAPTERS) {
      counts.set(ch.bookId, (counts.get(ch.bookId) || 0) + 1);
    }
    return counts;
  }, []);

  const bookLookup = useMemo(() => {
    const map = new Map<FazailBookId, (typeof FAZAIL_BOOKS)[number]>();
    for (const b of FAZAIL_BOOKS) {
      map.set(b.id, b);
    }
    return map;
  }, []);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const selectedBookMeta = selectedBookId ? bookLookup.get(selectedBookId) || null : null;

  const selectedBookChapters = useMemo(() => {
    if (!selectedBookId) return [];
    return FAZAIL_CHAPTERS.filter((ch) => ch.bookId === selectedBookId);
  }, [selectedBookId]);

  const activeChapter = useMemo(() => {
    if (!selectedChapterId) return null;
    return FAZAIL_CHAPTERS.find((ch) => ch.id === selectedChapterId) || null;
  }, [selectedChapterId]);

  const activeChapterBookChapters = useMemo(() => {
    if (!activeChapter) return [];
    return FAZAIL_CHAPTERS.filter((ch) => ch.bookId === activeChapter.bookId);
  }, [activeChapter]);

  const activeChapterIndex = useMemo(() => {
    if (!activeChapter) return -1;
    return activeChapterBookChapters.findIndex((ch) => ch.id === activeChapter.id);
  }, [activeChapter, activeChapterBookChapters]);

  const prevChapter =
    activeChapterIndex > 0 ? activeChapterBookChapters[activeChapterIndex - 1] : null;
  const nextChapter =
    activeChapterIndex >= 0 && activeChapterIndex < activeChapterBookChapters.length - 1
      ? activeChapterBookChapters[activeChapterIndex + 1]
      : null;

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAZAIL_CHAPTERS.filter((ch) => {
      if (selectedBookId && ch.bookId !== selectedBookId) return false;
      if (bookmarksOnly && !bookmarkSet.has(ch.id)) return false;
      if (!q) return true;
      const book = bookLookup.get(ch.bookId);
      const searchable = [
        ch.title[language],
        ch.title.ur,
        ch.title.en,
        ch.summary[language],
        ch.body[language],
        ch.takeaway[language],
        ch.reference[language],
        ch.arabicQuote,
        book?.title[language] || '',
        book?.title.ur || '',
        book?.title.en || '',
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [selectedBookId, bookmarksOnly, bookmarkSet, searchQuery, language, bookLookup]);

  const toggleBookmark = (chapterId: string) => {
    setBookmarks((prev) =>
      prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const openBookFolder = (bookId: FazailBookId) => {
    stopPrayerVoice();
    setPlayingId(null);
    setPlaybackStatus('idle');
    setSelectedBookId(bookId);
    setSelectedChapterId(null);
    setBookmarksOnly(false);
    setSearchQuery('');
    onPushHistory?.(`fazail-book-${bookId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openChapterPage = (chapterId: string, bookId?: FazailBookId) => {
    stopPrayerVoice();
    setPlayingId(null);
    setPlaybackStatus('idle');
    if (bookId && !selectedBookId) {
      setSelectedBookId(bookId);
    }
    setSelectedChapterId(chapterId);
    onPushHistory?.(`fazail-chapter-${chapterId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTogglePlay = (chapterId: string, urduText: string, hindiFallback: string) => {
    if (
      playingId === chapterId &&
      (playbackStatus === 'loading' || playbackStatus === 'playing' || playbackStatus === 'fallback')
    ) {
      stopPrayerVoice();
      setPlayingId(null);
      setPlaybackStatus('idle');
      return;
    }
    setPlayingId(chapterId);
    void speakUrduPassage(urduText, hindiFallback, (status) => {
      setPlaybackStatus(status);
      if (status === 'idle' || status === 'error') {
        setPlayingId((prev) => (prev === chapterId ? null : prev));
      }
    });
  };

  const titleSizeClass = useMemo(() => {
    if (isUrdu) {
      if (fontSize === 'medium') return 'text-2xl sm:text-3xl leading-[2.2]';
      if (fontSize === 'xlarge') return 'text-4xl sm:text-5xl leading-[2.4]';
      return 'text-3xl sm:text-4xl leading-[2.3]';
    }
    if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-snug';
    if (fontSize === 'xlarge') return 'text-3xl sm:text-4xl leading-snug';
    return 'text-2xl sm:text-3xl leading-snug';
  }, [fontSize, isUrdu]);

  const bodySizeClass = useMemo(() => {
    if (isUrdu) {
      if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-[2.35]';
      if (fontSize === 'xlarge') return 'text-[26px] sm:text-[30px] leading-[2.6]';
      return 'text-2xl sm:text-[26px] leading-[2.45]';
    }
    if (fontSize === 'medium') return 'text-base sm:text-lg leading-[1.82]';
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-[1.86]';
    return 'text-lg sm:text-xl leading-[1.84]';
  }, [fontSize, isUrdu]);

  const arabicSizeClass = useMemo(() => {
    if (fontSize === 'medium') return 'text-2xl sm:text-3xl leading-[2.3]';
    if (fontSize === 'xlarge') return 'text-4xl sm:text-5xl leading-[2.45]';
    return 'text-3xl sm:text-4xl leading-[2.38]';
  }, [fontSize]);

  // =========================================================================
  // LEVEL 3: DEDICATED FULL-PAGE CHAPTER READER (ZERO INLINE ACCORDION)
  // =========================================================================
  if (activeChapter) {
    const book = bookLookup.get(activeChapter.bookId);
    const isBookmarked = bookmarkSet.has(activeChapter.id);
    const isPlaying =
      playingId === activeChapter.id &&
      (playbackStatus === 'playing' || playbackStatus === 'fallback');
    const isLoading = playingId === activeChapter.id && playbackStatus === 'loading';
    const urduSpeechText = `${book?.title.ur || 'فضائل اعمال'}۔ ${activeChapter.title.ur}۔ ${activeChapter.summary.ur}۔ ${activeChapter.body.ur}۔ عملی سبق: ${activeChapter.takeaway.ur}`;
    const hindiFallbackText = `${book?.title.hi || 'फ़ज़ाइल-ए-आमाल'}. ${activeChapter.title.hi}. ${activeChapter.summary.hi}. ${activeChapter.takeaway.hi}`;

    const fazailBookRootTitle = isUrdu
      ? 'فضائلِ اعمال'
      : isHindi
        ? 'फ़ज़ाइल-ए-आमाल'
        : 'Fazail-e-Amaal';
    const chapterSectionTitle = `${book?.title[language] || fazailBookRootTitle} · ${
      isUrdu
        ? `باب ${activeChapter.chapterNo}`
        : isHindi
          ? `अध्याय ${activeChapter.chapterNo}`
          : `Chapter ${activeChapter.chapterNo}`
    }`;

    return (
      <div className="space-y-5">
        {/* Non-Printing Dedicated Chapter Control Bar */}
        <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-stone-200 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={() => {
              stopPrayerVoice();
              setPlayingId(null);
              setPlaybackStatus('idle');
              setSelectedChapterId(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            <span>
              {book
                ? book.title[language]
                : isUrdu
                  ? 'تمام ابواب'
                  : isHindi
                    ? 'सभी अध्याय'
                    : 'All Chapters'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(activeChapter.id)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>
                {isBookmarked
                  ? isUrdu
                    ? 'محفوظ'
                    : isHindi
                      ? 'सहेजा गया'
                      : 'Saved'
                  : isUrdu
                    ? 'محفوظ کریں'
                    : isHindi
                      ? 'सहेजें'
                      : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleTogglePlay(activeChapter.id, urduSpeechText, hindiFallbackText)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-amber-600 text-white hover:bg-amber-700'
                  : 'bg-emerald-800 text-white hover:bg-emerald-900'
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

            <button
              type="button"
              onClick={() =>
                void triggerBookPagePrint(
                  `Fazail-e-Amaal-${activeChapter.bookId}-Chapter-${activeChapter.chapterNo}`
                )
              }
              className="min-h-[44px] px-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-200 text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-900 shrink-0" />
              <span>{isUrdu ? 'پرنٹ / PDF' : isHindi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {/* Classic Cream Double-Bordered Printed Book Page */}
        <IslamicBookPage
          bookTitle={book?.title[language] || fazailBookRootTitle}
          sectionTitle={chapterSectionTitle}
          pageNumber={activeChapter.chapterNo}
          footerLeft={activeChapter.reference[language]}
          footerRight={book?.title[language] || fazailBookRootTitle}
        >
          <div className="space-y-6">
            <header className="text-center space-y-2.5 pb-5 border-b border-[#D8C9AA]">
              <p
                lang="ar"
                dir="rtl"
                className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <div className="text-xs sm:text-sm font-bold text-[#6B5B45] tabular-nums">
                {chapterSectionTitle} · {activeChapter.reference[language]}
              </div>
              <h1 className={`font-black text-[#1C1917] ${titleSizeClass}`}>
                {activeChapter.title[language]}
              </h1>
            </header>

            {/* Crystal-Clear Qur'anic Naskh Arabic Quote Block */}
            {activeChapter.arabicQuote && (
              <section className="book-entry-block rounded-xl bg-[#F5ECD9] border border-[#D4C3A3] px-5 py-5 sm:px-8 sm:py-6">
                <p
                  dir="rtl"
                  lang="ar"
                  className={`font-quran text-[#1C1917] text-center ${arabicSizeClass}`}
                >
                  {activeChapter.arabicQuote}
                </p>
              </section>
            )}

            {/* Summary */}
            <p className={`book-entry-block text-[#1C1917] font-bold ${bodySizeClass}`}>
              {activeChapter.summary[language]}
            </p>

            {/* Full Chapter Prose */}
            <div className="space-y-4">
              {activeChapter.body[language].split('\n\n').map((para, pIdx) => (
                <p
                  key={pIdx}
                  className={`book-entry-block text-[#292524] whitespace-pre-line ${bodySizeClass}`}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Practical Takeaway */}
            <section className="book-entry-block rounded-xl bg-[#EEF5EE] border border-[#BFD7C2] p-5 sm:p-6 space-y-2">
              <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#064E3B]">
                <Sparkles className="w-4 h-4 text-[#064E3B] shrink-0" />
                <span>
                  {isUrdu
                    ? 'عملی سبق و نصیحت'
                    : isHindi
                      ? 'व्यावहारिक सीख व नसीहत'
                      : 'Practical Takeaway'}
                </span>
              </div>
              <p className={`text-[#1C1917] ${bodySizeClass}`}>
                {activeChapter.takeaway[language]}
              </p>
            </section>
          </div>
        </IslamicBookPage>

        {/* Non-Printing Previous / Next Chapter Navigation */}
        <nav
          aria-label="Chapters in this book"
          className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 no-print"
        >
          {prevChapter ? (
            <button
              type="button"
              onClick={() => openChapterPage(prevChapter.id, prevChapter.bookId)}
              className="min-h-[56px] p-4 rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 text-start transition-colors cursor-pointer flex items-center gap-3"
            >
              <ChevronLeft
                className={`w-5 h-5 text-emerald-800 shrink-0 ${isUrdu ? 'rotate-180' : ''}`}
              />
              <div className="min-w-0">
                <div className="text-xs text-stone-500 font-sans">
                  {isUrdu ? 'پچھلا باب' : isHindi ? 'पिछला अध्याय' : 'Previous Chapter'}
                </div>
                <div className="font-bold text-slate-900 truncate">
                  {prevChapter.title[language]}
                </div>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextChapter ? (
            <button
              type="button"
              onClick={() => openChapterPage(nextChapter.id, nextChapter.bookId)}
              className="min-h-[56px] p-4 rounded-2xl border border-stone-200 bg-white hover:bg-stone-50 text-start transition-colors cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs text-stone-500 font-sans">
                  {isUrdu ? 'اگلا باب' : isHindi ? 'अगला अध्याय' : 'Next Chapter'}
                </div>
                <div className="font-bold text-slate-900 truncate">
                  {nextChapter.title[language]}
                </div>
              </div>
              <ChevronRight
                className={`w-5 h-5 text-emerald-800 shrink-0 ${isUrdu ? 'rotate-180' : ''}`}
              />
            </button>
          ) : null}
        </nav>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 2: DEDICATED BOOK CHAPTERS FEHRIST (PRINTED BOOK TABLE OF CONTENTS)
  // =========================================================================
  if (selectedBookMeta) {
    const chaptersToShow = searchQuery.trim() ? filteredChapters : selectedBookChapters;
    const bookRootTitle = isUrdu
      ? 'فضائلِ اعمال'
      : isHindi
        ? 'फ़ज़ाइल-ए-आमाल'
        : 'Fazail-e-Amaal';

    return (
      <div className="space-y-5">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={() => {
              setSelectedBookId(null);
              setSearchQuery('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-stone-800 inline-flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            <span>
              {isUrdu
                ? 'فضائلِ اعمال کی تمام 8 کتب'
                : isHindi
                  ? 'फ़ज़ाइल-ए-आमाल की सभी 8 किताबें'
                  : 'All 8 Fazail-e-Amaal Books'}
            </span>
          </button>

          <span className="text-xs sm:text-sm font-bold text-emerald-800 tabular-nums">
            {isUrdu
              ? `${selectedBookChapters.length} ابواب`
              : isHindi
                ? `${selectedBookChapters.length} अध्याय`
                : `${selectedBookChapters.length} Chapters`}
          </span>
        </div>

        <IslamicBookPage
          bookTitle={bookRootTitle}
          sectionTitle={selectedBookMeta.title[language]}
          pageNumber={isUrdu ? 'فہرست' : isHindi ? 'अनुक्रमणिका' : 'Index'}
          footerLeft={bookRootTitle}
          footerRight={selectedBookMeta.title[language]}
        >
          <div className="text-center space-y-2 pb-5 border-b border-[#D8C9AA]">
            <p
              lang="ar"
              dir="rtl"
              className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h2 className={`font-black text-[#1C1917] ${titleSizeClass}`}>
              {selectedBookMeta.title[language]}
            </h2>
            <p className="text-sm sm:text-base text-[#57534E]">
              {selectedBookMeta.subtitle[language]}
            </p>
          </div>

          <div className="divide-y divide-[#D8C9AA]">
            {chaptersToShow.map((ch) => {
              const isBookmarked = bookmarkSet.has(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => openChapterPage(ch.id, ch.bookId)}
                  className="book-entry-block group w-full text-start py-4 sm:py-5 hover:bg-[#F5ECD9]/60 px-2 sm:px-3 rounded-xl transition-colors cursor-pointer space-y-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#064E3B] tabular-nums">
                        {isUrdu
                          ? `باب ${ch.chapterNo} · ${ch.reference.ur}`
                          : isHindi
                            ? `अध्याय ${ch.chapterNo} · ${ch.reference.hi}`
                            : `Chapter ${ch.chapterNo} · ${ch.reference.en}`}
                        {isBookmarked && (
                          <span className="text-[#B45309]">
                            {' · '}
                            {isUrdu ? 'محفوظ' : isHindi ? 'सहेजा गया' : 'Saved'}
                          </span>
                        )}
                      </div>
                      <h3
                        className={`font-bold text-[#1C1917] group-hover:text-[#064E3B] transition-colors ${
                          isUrdu
                            ? 'text-2xl sm:text-3xl leading-[2.2]'
                            : 'text-lg sm:text-xl leading-snug'
                        }`}
                      >
                        {ch.title[language]}
                      </h3>
                    </div>

                    <span className="w-9 h-9 rounded-lg bg-[#F5ECD9] border border-[#D4C3A3] text-[#064E3B] flex items-center justify-center shrink-0 no-print">
                      <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                    </span>
                  </div>

                  <p className="text-sm sm:text-base text-[#57534E] line-clamp-2">
                    {ch.summary[language]}
                  </p>
                </button>
              );
            })}
          </div>
        </IslamicBookPage>
      </div>
    );
  }

  // =========================================================================
  // LEVEL 1: FAZAIL-E-AMAAL 8 BOOKS FEHRIST (PRINTED BOOK INDEX PAGE)
  // =========================================================================
  const showChapterResults = Boolean(searchQuery.trim() || bookmarksOnly);
  const fazailTitle = isUrdu
    ? 'فضائلِ اعمال (مکمل 8 کتب)'
    : isHindi
      ? 'फ़ज़ाइल-ए-आमाल (संपूर्ण 8 किताबें)'
      : 'Fazail-e-Amaal (Complete 8 Books)';

  return (
    <div className="space-y-5">
      {/* Non-Printing Search & Saved Filter Bar */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-stone-200 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 no-print">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isUrdu
                ? 'فضائلِ اعمال میں باب، نماز، قرآن، رمضان، ذکر یا درود تلاش کریں...'
                : isHindi
                  ? 'फ़ज़ाइल-ए-आमाल में अध्याय, नमाज़, क़ुरआन, रमज़ान या ज़िक्र खोजें...'
                  : 'Search Fazail-e-Amaal chapters, Namaz, Quran, Ramzan, Zikr...'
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

        <button
          type="button"
          onClick={() => setBookmarksOnly((v) => !v)}
          className={`min-h-[46px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 border transition-colors cursor-pointer shrink-0 ${
            bookmarksOnly
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${bookmarksOnly ? 'fill-current' : ''}`} />
          <span className="tabular-nums">
            {isUrdu
              ? `محفوظ ابواب (${bookmarks.length})`
              : isHindi
                ? `सहेजे गए (${bookmarks.length})`
                : `Saved (${bookmarks.length})`}
          </span>
        </button>
      </div>

      <IslamicBookPage
        bookTitle={fazailTitle}
        sectionTitle={isUrdu ? 'فہرستِ مضامین' : isHindi ? 'विषय-सूची (फ़ेहरिस्त)' : 'Table of Contents'}
        pageNumber={isUrdu ? 'فہرست' : isHindi ? 'सूची' : 'Index'}
        footerLeft="Muawineen Unified Hub"
        footerRight={fazailTitle}
      >
        <div className="text-center space-y-2 pb-5 border-b border-[#D8C9AA]">
          <p
            lang="ar"
            dir="rtl"
            className="font-quran text-xl sm:text-2xl text-[#064E3B] leading-relaxed"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <h2
            className={`font-black text-[#1C1917] ${
              isUrdu ? 'text-2xl sm:text-3xl leading-[2.2]' : 'text-xl sm:text-2xl leading-snug'
            }`}
          >
            {fazailTitle}
          </h2>
          <p className="text-sm text-[#57534E]">
            {isUrdu
              ? 'کسی بھی کتاب پر کلک کریں — وہ مکمل کتاب کے صفحے کی شکل میں کھلے گی'
              : isHindi
                ? 'किसी भी किताब पर क्लिक करें — वह असली किताब के पेज की शक्ल में खुलेगी'
                : 'Select any book below to open its chapters as classic printed book pages'}
          </p>
        </div>

        {showChapterResults ? (
          filteredChapters.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-lg font-bold text-[#1C1917]">
                {bookmarksOnly
                  ? isUrdu
                    ? 'ابھی تک کوئی باب محفوظ نہیں کیا گیا'
                    : isHindi
                      ? 'अभी तक कोई अध्याय सहेजा नहीं गया है'
                      : 'No saved chapters yet'
                  : isUrdu
                    ? 'اس تلاش کے مطابق کوئی باب نہیں ملا'
                    : isHindi
                      ? 'इस खोज के अनुसार कोई अध्याय नहीं मिला'
                      : 'No matching chapters found'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#D8C9AA]">
              {filteredChapters.map((ch) => {
                const book = bookLookup.get(ch.bookId);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => openChapterPage(ch.id, ch.bookId)}
                    className="book-entry-block w-full text-start py-4 hover:bg-[#F5ECD9]/60 px-2 rounded-xl transition-colors cursor-pointer space-y-1.5"
                  >
                    <div className="text-xs sm:text-sm font-bold text-[#064E3B] tabular-nums">
                      {book?.title[language]} ·{' '}
                      {isUrdu
                        ? `باب ${ch.chapterNo}`
                        : isHindi
                          ? `अध्याय ${ch.chapterNo}`
                          : `Chapter ${ch.chapterNo}`}
                    </div>
                    <div
                      className={`font-bold text-[#1C1917] ${
                        isUrdu ? 'text-2xl leading-[2.15]' : 'text-lg leading-snug'
                      }`}
                    >
                      {ch.title[language]}
                    </div>
                    <p className="text-sm text-[#57534E] line-clamp-2">{ch.summary[language]}</p>
                  </button>
                );
              })}
            </div>
          )
        ) : (
          <div className="divide-y divide-[#D8C9AA]">
            {FAZAIL_BOOKS.map((book, idx) => {
              const count = bookCountMap.get(book.id) || 0;
              const code = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => openBookFolder(book.id)}
                  className="book-entry-block group w-full text-start py-4 sm:py-5 hover:bg-[#F5ECD9]/65 px-2 sm:px-3 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="font-mono text-sm font-black text-[#064E3B] pt-1 tabular-nums shrink-0">
                      {code}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h3
                        className={`font-bold text-[#1C1917] group-hover:text-[#064E3B] transition-colors ${
                          isUrdu
                            ? 'text-2xl sm:text-[26px] leading-[2.15]'
                            : 'text-lg sm:text-xl leading-snug'
                        }`}
                      >
                        {book.title[language]}
                      </h3>
                      <p className="text-sm text-[#57534E] line-clamp-2">
                        {book.subtitle[language]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 text-xs sm:text-sm font-bold text-[#064E3B]">
                    <span className="tabular-nums whitespace-nowrap">
                      {isUrdu
                        ? `${count} ابواب`
                        : isHindi
                          ? `${count} अध्याय`
                          : `${count} Chapters`}
                    </span>
                    <FolderOpen className="w-4 h-4 text-[#B45309] no-print" />
                    <ArrowRight
                      className={`w-4 h-4 no-print transition-transform group-hover:translate-x-0.5 ${
                        isUrdu ? 'rotate-180 group-hover:-translate-x-0.5' : ''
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
