import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Loader2,
  Pause,
  Play,
  Printer,
  RefreshCw,
  Square,
  Volume2,
} from 'lucide-react';
import { ReadingFontSize } from './FazailAmaalReader';
import { IslamicBookPage } from './IslamicBookPage';
import { triggerDirectPrint } from '../lib/pdfGenerator';
import {
  getEstimatedMinutesFromWords,
  getJumuahCompletionCount,
  getJumuahTotalWords,
  getOrderedJumuahChapters,
  JUMUAH_CHAPTER_SPECS,
  JUMUAH_FRIDAY_LABELS,
  loadSavedJumuahChapters,
  saveJumuahChapter,
  type JumuahChapterId,
  type JumuahChapterMap,
  type JumuahGeneratedChapter,
  type JumuahSpeechBlueprint,
} from '../lib/taqreer/jumuahIndex';
import { jumuahAudioController, useJumuahAudio } from '../lib/taqreer/jumuahAudio';
import { exportJumuahToPdf } from '../lib/taqreer/jumuahPdfExport';
import {
  MUKHTASAR_KHUTBA_ARABIC,
  MUKHTASAR_KHUTBA_LABEL,
  type HijriMonthFolderMeta,
  type TaqreerScript,
} from '../lib/taqreer/types';

interface JumuahBayanReaderProps {
  blueprint: JumuahSpeechBlueprint;
  monthMeta: HijriMonthFolderMeta;
  activeScript: TaqreerScript;
  fontSize: ReadingFontSize;
  onScriptChange: (script: TaqreerScript) => void;
  onBack: () => void;
}

const SCRIPT_TABS: { id: TaqreerScript; label: string }[] = [
  { id: 'ur', label: 'اردو' },
  { id: 'roman', label: 'Roman Urdu' },
  { id: 'hi', label: 'हिंदी' },
];

export const JumuahBayanReader: React.FC<JumuahBayanReaderProps> = ({
  blueprint,
  monthMeta,
  activeScript,
  fontSize,
  onScriptChange,
  onBack,
}) => {
  const [chapters, setChapters] = useState<JumuahChapterMap>(() =>
    loadSavedJumuahChapters(blueprint.id, activeScript)
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingChapterId, setGeneratingChapterId] = useState<JumuahChapterId | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<string | null>(null);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const cancelGenRef = useRef(false);
  const audioSnap = useJumuahAudio();

  const isUr = activeScript === 'ur';
  const isHi = activeScript === 'hi';
  const dir = isUr ? 'rtl' : 'ltr';
  const scriptFontClass = isUr ? 'font-nastaleeq' : isHi ? 'font-hindi' : 'font-sans';

  // Reload saved chapters when speech or script changes
  useEffect(() => {
    cancelGenRef.current = true;
    setIsGenerating(false);
    setGeneratingChapterId(null);
    setGenerationError(null);
    setExportFeedback(null);
    setChapters(loadSavedJumuahChapters(blueprint.id, activeScript));
  }, [blueprint.id, activeScript]);

  // Stop audio and cancel generation cleanly on unmount
  useEffect(() => {
    return () => {
      cancelGenRef.current = true;
      jumuahAudioController.stop();
    };
  }, []);

  const titleSizeClass = useMemo(() => {
    if (isUr) {
      if (fontSize === 'medium') return 'text-2xl sm:text-3xl leading-[2.2]';
      if (fontSize === 'xlarge') return 'text-4xl sm:text-5xl leading-[2.4]';
      return 'text-3xl sm:text-4xl leading-[2.3]';
    }
    if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-snug';
    if (fontSize === 'xlarge') return 'text-3xl sm:text-4xl leading-snug';
    return 'text-2xl sm:text-3xl leading-snug';
  }, [fontSize, isUr]);

  const bodySizeClass = useMemo(() => {
    if (isUr) {
      if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-[2.35]';
      if (fontSize === 'xlarge') return 'text-[26px] sm:text-[30px] leading-[2.6]';
      return 'text-2xl sm:text-[26px] leading-[2.45]';
    }
    if (fontSize === 'medium') return 'text-base sm:text-lg leading-[1.82]';
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-[1.86]';
    return 'text-lg sm:text-xl leading-[1.84]';
  }, [fontSize, isUr]);

  const subtextSizeClass = useMemo(() => {
    return isUr ? 'text-lg sm:text-xl leading-[2.1]' : 'text-sm sm:text-base leading-relaxed';
  }, [isUr]);

  const coupletSizeClass = useMemo(() => {
    if (isUr) {
      if (fontSize === 'medium') return 'text-xl sm:text-2xl leading-[2.35]';
      if (fontSize === 'xlarge') return 'text-[26px] sm:text-[30px] leading-[2.55]';
      return 'text-2xl sm:text-[26px] leading-[2.45]';
    }
    if (fontSize === 'medium') return 'text-base sm:text-lg leading-[1.85]';
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-[1.88]';
    return 'text-lg sm:text-xl leading-[1.85]';
  }, [fontSize, isUr]);

  const completedCount = getJumuahCompletionCount(chapters);
  const totalWords = getJumuahTotalWords(chapters);
  const estMinutes = getEstimatedMinutesFromWords(totalWords);
  const orderedChapters = getOrderedJumuahChapters(chapters);
  const isFullyGenerated = completedCount === JUMUAH_CHAPTER_SPECS.length;
  const isAudioForThisSpeech = audioSnap.speechId === blueprint.id;

  const requestChapter = async (
    chapterId: JumuahChapterId,
    regenerate = false
  ): Promise<JumuahGeneratedChapter> => {
    const res = await fetch('/api/jumuah-taqreer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        speechId: blueprint.id,
        chapterId,
        script: activeScript,
        regenerate,
        blueprint: {
          title: blueprint.title[activeScript],
          theme: blueprint.theme[activeScript],
          monthName: monthMeta.name[activeScript],
          fridayLabel: JUMUAH_FRIDAY_LABELS[blueprint.fridayNumber][activeScript],
          quranArabic: blueprint.quranArabic,
          quranRef: blueprint.quranRef[activeScript],
          quranTranslation: blueprint.quranTranslation[activeScript],
          hadithRef: blueprint.hadithRef[activeScript],
          hadithText: blueprint.hadithText[activeScript],
          openingSher: `${blueprint.openingSher.line1[activeScript]} / ${blueprint.openingSher.line2[activeScript]}`,
          openingSummary: blueprint.openingSummary[activeScript],
        },
      }),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      message?: string;
      chapter?: JumuahGeneratedChapter;
    };

    if (!res.ok || !data?.ok || !data?.chapter) {
      if (data?.error === 'GEMINI_API_KEY_NOT_CONFIGURED' || res.status === 503) {
        throw new Error(
          isUr
            ? 'تقریر تیار کرنے کی سروس اس وقت دستیاب نہیں ہے۔'
            : isHi
              ? 'तक़रीर तैयार करने की सेवा अभी उपलब्ध नहीं है।'
              : 'Sermon generation service is currently unavailable.'
        );
      }
      if (data?.error === 'QUOTA_COOLDOWN' || res.status === 429) {
        throw new Error(
          isUr
            ? 'سروس مصروف ہے۔ چند سیکنڈ بعد دوبارہ کوشش کریں۔'
            : isHi
              ? 'सेवा व्यस्त है। कुछ सेकंड बाद फिर से कोशिश करें।'
              : 'Service is busy. Please retry in a few seconds.'
        );
      }
      throw new Error(
        data?.message ||
          data?.error ||
          (isUr
            ? 'باب تیار کرنے میں خرابی آئی۔ دوبارہ کوشش کریں۔'
            : isHi
              ? 'अध्याय तैयार करने में समस्या आई। फिर से कोशिश करें।'
              : 'Could not generate this chapter. Please retry.')
      );
    }

    return data.chapter;
  };

  const handleGenerateAllMissing = async () => {
    if (isGenerating) return;
    cancelGenRef.current = false;
    setIsGenerating(true);
    setGenerationError(null);

    try {
      let currentMap = { ...chapters };
      for (const spec of JUMUAH_CHAPTER_SPECS) {
        if (cancelGenRef.current) break;
        if (currentMap[spec.id]) continue;
        setGeneratingChapterId(spec.id);
        const generated = await requestChapter(spec.id, false);
        if (cancelGenRef.current) break;
        currentMap = saveJumuahChapter(blueprint.id, activeScript, generated);
        setChapters(currentMap);
      }
    } catch (err) {
      if (!cancelGenRef.current) {
        setGenerationError(
          err instanceof Error
            ? err.message
            : isUr
              ? 'تقریر تیار کرنے میں خرابی آئی۔'
              : 'Generation failed.'
        );
      }
    } finally {
      setIsGenerating(false);
      setGeneratingChapterId(null);
    }
  };

  const handleCancelGeneration = () => {
    cancelGenRef.current = true;
    setIsGenerating(false);
    setGeneratingChapterId(null);
  };

  const handleRegenerateSingleChapter = async (chapterId: JumuahChapterId) => {
    if (isGenerating) return;
    cancelGenRef.current = false;
    setIsGenerating(true);
    setGeneratingChapterId(chapterId);
    setGenerationError(null);

    try {
      const updatedChapter = await requestChapter(chapterId, true);
      if (!cancelGenRef.current) {
        const nextMap = saveJumuahChapter(blueprint.id, activeScript, updatedChapter);
        setChapters(nextMap);
      }
    } catch (err) {
      if (!cancelGenRef.current) {
        setGenerationError(
          err instanceof Error
            ? err.message
            : isUr
              ? 'باب دوبارہ تیار نہیں ہو سکا۔'
              : 'Could not regenerate chapter.'
        );
      }
    } finally {
      setIsGenerating(false);
      setGeneratingChapterId(null);
    }
  };

  const buildPdfFileName = () => {
    const slug = monthMeta.id.replace(/_/g, '-');
    const langSlug = isUr ? 'urdu' : isHi ? 'hindi' : 'roman-urdu';
    return `Jumuah-${slug}-week-${blueprint.fridayNumber}-${langSlug}.pdf`;
  };

  const handleDownloadPdf = async () => {
    if (isExportingPdf || orderedChapters.length === 0) return;
    setIsExportingPdf(true);
    setPdfProgress(null);
    setExportFeedback(null);

    try {
      const result = await exportJumuahToPdf({
        blueprint,
        monthMeta,
        chapters,
        activeScript,
        fileName: buildPdfFileName(),
        onProgress: (_curr, _tot, msg) => setPdfProgress(msg),
      });
      if (result) {
        setExportFeedback(
          isUr
            ? `مکمل PDF محفوظ ہو گئی (${result.pageCount} صفحات)`
            : isHi
              ? `पूरी PDF डाउनलोड हो गई (${result.pageCount} पेज)`
              : `PDF downloaded (${result.pageCount} pages)`
        );
      } else {
        setExportFeedback(
          isUr
            ? 'PDF تیار کرنے میں مسئلہ آیا۔ براہ کرم پرنٹ بٹن استعمال کریں۔'
            : isHi
              ? 'PDF बनाने में समस्या आई। कृपया प्रिंट बटन इस्तेमाल करें।'
              : 'Could not create PDF. Please use the Print button.'
        );
      }
    } finally {
      setIsExportingPdf(false);
      setPdfProgress(null);
    }
  };

  const handlePrint = () => {
    if (orderedChapters.length === 0) return;
    triggerDirectPrint('jumuah-printable-sheet', activeScript, buildPdfFileName());
  };

  const handlePlayFullBayan = () => {
    if (orderedChapters.length === 0) return;
    if (isAudioForThisSpeech && (audioSnap.status === 'playing' || audioSnap.status === 'paused')) {
      jumuahAudioController.togglePause();
      return;
    }
    void jumuahAudioController.playAllFromChapter(
      blueprint.id,
      chapters,
      orderedChapters[0].id,
      activeScript
    );
  };

  const scrollToChapter = (chapterId: JumuahChapterId) => {
    const node = document.getElementById(`jumuah-chapter-${chapterId}`);
    if (node) {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const fridayLabel = JUMUAH_FRIDAY_LABELS[blueprint.fridayNumber][activeScript];
  const bookTitle = isUr
    ? 'جمعہ کی خصوصی تقریریں'
    : isHi
      ? 'जुमा की ख़ास तक़रीरें'
      : 'Jumu’ah ki Khaas Taqreerein';

  const activeChapterOrder = isAudioForThisSpeech && audioSnap.chapterId
    ? JUMUAH_CHAPTER_SPECS.find((s) => s.id === audioSnap.chapterId)?.order ?? 0
    : 0;

  const printPortal =
    typeof document !== 'undefined' && orderedChapters.length > 0
      ? createPortal(
          <div id="jumuah-printable-sheet" className="hidden print:block bg-white text-black">
            <div dir={dir} className={`${scriptFontClass} p-6 space-y-4`}>
              <div className="text-center border-b-2 border-zinc-900 pb-4 space-y-1.5">
                <p dir="rtl" lang="ar" className="font-quran text-2xl leading-[2]">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <div className="text-sm font-bold text-zinc-700">
                  {monthMeta.code} · {monthMeta.name[activeScript]} · {fridayLabel}
                  {totalWords > 0
                    ? ` · ${estMinutes} ${isUr ? 'منٹ' : isHi ? 'मिनट' : 'min'} · ${totalWords.toLocaleString()} ${isUr ? 'الفاظ' : isHi ? 'शब्द' : 'words'}`
                    : ''}
                </div>
                <h1 className="text-2xl font-bold text-black">{blueprint.title[activeScript]}</h1>
                <p className="text-sm text-zinc-600">{blueprint.theme[activeScript]}</p>
              </div>

              <div className="border-b border-zinc-300 pb-3 space-y-1">
                <div className="text-xs font-bold text-zinc-700">
                  {MUKHTASAR_KHUTBA_LABEL[activeScript]}
                </div>
                <p dir="rtl" lang="ar" className="font-quran text-xl text-right leading-[2.1]">
                  {MUKHTASAR_KHUTBA_ARABIC}
                </p>
              </div>

              <div className="border-y border-zinc-300 py-3 space-y-1.5">
                <div className="text-xs font-bold text-zinc-700">
                  {blueprint.quranRef[activeScript]}
                </div>
                <p dir="rtl" lang="ar" className="font-quran text-2xl text-right leading-[2.1]">
                  {blueprint.quranArabic}
                </p>
                <p className="text-base">{blueprint.quranTranslation[activeScript]}</p>
              </div>

              <div className="text-center font-bold py-2">
                <p>{blueprint.openingSher.line1[activeScript]}</p>
                <p>{blueprint.openingSher.line2[activeScript]}</p>
              </div>

              {orderedChapters.map((ch) => (
                <section key={ch.id} className="space-y-3 pt-4 border-t border-zinc-300">
                  <h2 className="text-xl font-bold text-black">
                    {ch.order}. {ch.heading}
                  </h2>

                  {ch.arabicBlock && (
                    <div className="border-y border-zinc-300 py-2 space-y-1">
                      {ch.arabicBlock.label && (
                        <div className="text-xs font-bold text-zinc-700">{ch.arabicBlock.label}</div>
                      )}
                      <p dir="rtl" lang="ar" className="font-quran text-xl text-right leading-[2.1]">
                        {ch.arabicBlock.arabic}
                      </p>
                      <p className="text-base">{ch.arabicBlock.translation}</p>
                    </div>
                  )}

                  {ch.hadithBlock && (
                    <div className="border-y border-zinc-300 py-2 space-y-1">
                      <div className="text-xs font-bold text-zinc-700">{ch.hadithBlock.reference}</div>
                      <p className="text-base">{ch.hadithBlock.text}</p>
                    </div>
                  )}

                  {ch.paragraphs.map((p, i) => (
                    <p key={i} className="text-base leading-[2]">
                      {p}
                    </p>
                  ))}

                  {ch.couplets && ch.couplets.length > 0 && (
                    <div className="space-y-2 py-2 text-center font-bold">
                      {ch.couplets.map((c, idx) => (
                        <div key={idx}>
                          <p>{c.line1}</p>
                          <p>{c.line2}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div dir={dir} className={`space-y-4 ${scriptFontClass}`}>
      {/* Sticky Top Action Bar */}
      <div className="no-print max-w-4xl mx-auto bg-white rounded-2xl border border-stone-200 p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUr ? 'rotate-180' : ''}`} />
            <span>{monthMeta.name[activeScript]}</span>
          </button>

          {/* 3-Script Switcher */}
          <div className="inline-flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
            {SCRIPT_TABS.map((tab) => {
              const active = activeScript === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onScriptChange(tab.id)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    tab.id === 'ur'
                      ? 'font-nastaleeq text-base leading-none'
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
        </div>

        {/* Actions: Full Audio, PDF Download, Direct Print */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePlayFullBayan}
              disabled={orderedChapters.length === 0}
              className="min-h-[44px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:bg-stone-200 disabled:text-stone-500 text-white inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isAudioForThisSpeech && audioSnap.status === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : isAudioForThisSpeech && audioSnap.status === 'playing' ? (
                <Pause className="w-4 h-4 shrink-0" />
              ) : (
                <Volume2 className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isAudioForThisSpeech && audioSnap.status === 'playing'
                  ? isUr
                    ? 'روکیں'
                    : isHi
                      ? 'रोकें'
                      : 'Pause'
                  : isAudioForThisSpeech && audioSnap.status === 'paused'
                    ? isUr
                      ? 'جاری رکھیں'
                      : isHi
                        ? 'जारी रखें'
                        : 'Resume'
                    : isUr
                      ? 'مکمل بیان سنیں (جوشیلا انداز)'
                      : isHi
                        ? 'पूरा बयान सुनें (जोशीला अंदाज़)'
                        : 'Listen Full Bayan'}
              </span>
            </button>

            {isAudioForThisSpeech && (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => jumuahAudioController.stepChapter(-1)}
                  title="Previous Chapter"
                  className="min-w-[40px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className={`w-4 h-4 ${isUr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => jumuahAudioController.stepChapter(1)}
                  title="Next Chapter"
                  className="min-w-[40px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className={`w-4 h-4 ${isUr ? 'rotate-180' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => jumuahAudioController.stop()}
                  title="Stop"
                  className="min-w-[40px] min-h-[44px] rounded-xl bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-red-700 inline-flex items-center justify-center cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf || orderedChapters.length === 0}
              className="min-h-[44px] px-3.5 rounded-xl bg-stone-900 hover:bg-black disabled:bg-stone-200 disabled:text-stone-500 text-white inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isExportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isExportingPdf
                  ? pdfProgress || (isUr ? 'PDF بن رہی ہے...' : 'Building PDF...')
                  : isUr
                    ? 'PDF ڈاؤنلوڈ'
                    : isHi
                      ? 'PDF डाउनलोड'
                      : 'PDF Download'}
              </span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              disabled={orderedChapters.length === 0}
              className="min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-stone-100 disabled:text-stone-400 text-stone-900 border border-stone-300 inline-flex items-center gap-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{isUr ? 'پرنٹ' : isHi ? 'प्रिंट' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Live Status / Feedback / Audio Progress */}
        {(audioSnap.error || exportFeedback || (isAudioForThisSpeech && audioSnap.status !== 'idle')) && (
          <div className="pt-2 border-t border-stone-100 space-y-1 text-xs sm:text-sm">
            {isAudioForThisSpeech && audioSnap.status !== 'idle' && (
              <div className="text-emerald-900 font-semibold flex flex-wrap items-center justify-between gap-2">
                <span>
                  {isUr
                    ? `جوشیلا آڈیو · باب ${activeChapterOrder} · حصہ ${audioSnap.chunkIndex} از ${audioSnap.totalChunks}`
                    : isHi
                      ? `जोशीला ऑडियो · अध्याय ${activeChapterOrder} · भाग ${audioSnap.chunkIndex} / ${audioSnap.totalChunks}`
                      : `Mimbar Audio · Chapter ${activeChapterOrder} · Part ${audioSnap.chunkIndex}/${audioSnap.totalChunks}`}
                </span>
                {activeScript === 'roman' && (
                  <span className="text-zinc-500 font-sans text-xs">
                    Urdu voice engine active
                  </span>
                )}
              </div>
            )}
            {audioSnap.error && <div className="text-red-700 font-semibold">{audioSnap.error}</div>}
            {exportFeedback && (
              <div className="text-emerald-800 font-semibold">{exportFeedback}</div>
            )}
          </div>
        )}
      </div>

      {/* Main Pure-White Book Page */}
      <IslamicBookPage
        variant="white-classic"
        bookTitle={bookTitle}
        sectionTitle={`${monthMeta.name[activeScript]} · ${fridayLabel}`}
        pageNumber={`${completedCount}/7`}
        footerLeft="Muawineen Unified Hub"
        footerRight={fridayLabel}
        dir={dir}
        scriptClass={scriptFontClass}
      >
        {/* Bismillah + Title Header */}
        <div className="text-center space-y-2 pb-4 border-b border-zinc-300">
          <p
            dir="rtl"
            lang="ar"
            className="font-quran text-2xl sm:text-3xl leading-[2.15] text-[#0A0A0A]"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-bold text-zinc-700 tabular-nums">
            <span>{monthMeta.code} · {monthMeta.name[activeScript]}</span>
            <span className="text-zinc-400">·</span>
            <span>{fridayLabel}</span>
            <span className="text-zinc-400">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {totalWords > 0
                ? isUr
                  ? `~${estMinutes} منٹ (${totalWords.toLocaleString()} الفاظ)`
                  : isHi
                    ? `~${estMinutes} मिनट (${totalWords.toLocaleString()} शब्द)`
                    : `~${estMinutes} min (${totalWords.toLocaleString()} words)`
                : isUr
                  ? '30 تا 40 منٹ (7 ابواب)'
                  : isHi
                    ? '30 से 40 मिनट (7 अध्याय)'
                    : '30–40 min (7 chapters)'}
            </span>
          </div>

          <h2 className={`font-bold text-[#0A0A0A] ${titleSizeClass}`}>
            {blueprint.title[activeScript]}
          </h2>

          <p className={`text-zinc-600 max-w-2xl mx-auto ${subtextSizeClass}`}>
            {blueprint.theme[activeScript]}
          </p>
        </div>

        {/* Generation Progress / Action Banner */}
        <div className="no-print border-b border-zinc-200 py-4 space-y-3">
          {!isFullyGenerated && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="font-bold text-[#0A0A0A] text-sm sm:text-base">
                  {isGenerating && generatingChapterId
                    ? (() => {
                        const spec = JUMUAH_CHAPTER_SPECS.find((s) => s.id === generatingChapterId);
                        return isUr
                          ? `باب ${spec?.order || ''} از 7 تیار ہو رہا ہے: ${spec?.label.ur || ''}`
                          : isHi
                            ? `अध्याय ${spec?.order || ''} / 7 तैयार हो रहा है: ${spec?.label.hi || ''}`
                            : `Generating Chapter ${spec?.order || ''} of 7: ${spec?.label.roman || ''}`;
                      })()
                    : completedCount === 0
                      ? isUr
                        ? 'مکمل 30 تا 40 منٹ کی جوشیلا تقریر 7 ابواب میں تیار کریں'
                        : isHi
                          ? 'पूरी 30 से 40 मिनट की जोशीली तक़रीर 7 अध्यायों में तैयार करें'
                          : 'Generate the complete 30–40 min passionate Bayan in 7 chapters'
                      : isUr
                        ? `${completedCount} از 7 ابواب محفوظ ہیں — باقی ابواب تیار کریں`
                        : isHi
                          ? `${completedCount} / 7 अध्याय तैयार हैं — बाकी अध्याय तैयार करें`
                          : `${completedCount} of 7 chapters saved — generate remaining chapters`}
                </div>
                <p className="text-xs sm:text-sm text-zinc-600 font-sans">
                  {isUr
                    ? 'ایک بار تیار ہونے کے بعد یہ تقریر ہمیشہ کے لیے محفوظ رہتی ہے اور آف لائن پڑھی و پرنٹ کی جا سکتی ہے۔'
                    : isHi
                      ? 'एक बार तैयार होने के बाद यह तक़रीर सुरक्षित रहती है और कभी भी पढ़ी व प्रिंट की जा सकती है।'
                      : 'Once generated, every chapter is saved permanently for instant reading, audio, and PDF export.'}
                </p>
              </div>

              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleCancelGeneration}
                  className="min-h-[44px] px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 inline-flex items-center gap-2 text-sm font-bold cursor-pointer"
                >
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{isUr ? 'روکیں' : isHi ? 'रोकें' : 'Stop'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateAllMissing}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white inline-flex items-center gap-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>
                    {completedCount === 0
                      ? isUr
                        ? 'مکمل تقریر تیار کریں'
                        : isHi
                          ? 'पूरी तक़रीर तैयार करें'
                          : 'Generate Full Bayan'
                      : isUr
                        ? 'باقی ابواب تیار کریں'
                        : isHi
                          ? 'बाकी अध्याय तैयार करें'
                          : 'Generate Remaining'}
                  </span>
                </button>
              )}
            </div>
          )}

          {generationError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex flex-wrap items-center justify-between gap-2">
              <span>{generationError}</span>
              <button
                type="button"
                onClick={handleGenerateAllMissing}
                className="min-h-[36px] px-3 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-bold cursor-pointer"
              >
                {isUr ? 'دوبارہ کوشش' : isHi ? 'फिर कोशिश' : 'Retry'}
              </button>
            </div>
          )}

          {/* 7-Chapter Jump Rail */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 pt-1">
            {JUMUAH_CHAPTER_SPECS.map((spec) => {
              const isDone = Boolean(chapters[spec.id]);
              const isCurrentGen = generatingChapterId === spec.id;
              const isCurrentAudio = isAudioForThisSpeech && audioSnap.chapterId === spec.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  disabled={!isDone}
                  onClick={() => scrollToChapter(spec.id)}
                  className={`px-2 py-2 rounded-lg border text-start transition-colors text-xs ${
                    isCurrentAudio
                      ? 'border-emerald-800 bg-emerald-50 text-emerald-950 font-bold'
                      : isDone
                        ? 'border-zinc-300 bg-white hover:border-zinc-900 text-[#0A0A0A] cursor-pointer'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-400 cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-sans font-bold">
                    <span>{spec.order}</span>
                    {isCurrentGen ? (
                      <Loader2 className="w-3 h-3 animate-spin text-emerald-800" />
                    ) : isDone ? (
                      <Check className="w-3 h-3 text-emerald-700" />
                    ) : (
                      <span className="text-[10px]">{spec.targetMinutes}m</span>
                    )}
                  </div>
                  <div className="line-clamp-1 mt-0.5 font-semibold">
                    {spec.label[activeScript]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Always-Visible Blueprint Preview: Khutba, Primary Ayat, Hadith, Opening Sher */}
        <section className="space-y-4 py-4 border-b border-zinc-300">
          <div className="space-y-1.5">
            <div className={`font-bold text-zinc-700 ${subtextSizeClass}`}>
              {MUKHTASAR_KHUTBA_LABEL[activeScript]}
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-quran text-2xl sm:text-3xl leading-[2.25] text-[#0A0A0A] text-right"
            >
              {MUKHTASAR_KHUTBA_ARABIC}
            </p>
          </div>

          <div className="border-y border-zinc-300 py-3.5 px-2 sm:px-4 space-y-2">
            <div className={`font-bold text-zinc-700 ${subtextSizeClass}`}>
              {isUr
                ? `مرکزی آیتِ کریمہ · ${blueprint.quranRef.ur}`
                : isHi
                  ? `मुख्य क़ुरआनी आयत · ${blueprint.quranRef.hi}`
                  : `Primary Qur'anic Ayat · ${blueprint.quranRef.roman}`}
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-quran text-2xl sm:text-3xl leading-[2.3] text-[#0A0A0A] text-right"
            >
              {blueprint.quranArabic}
            </p>
            <p className={`text-[#18181B] pt-2 border-t border-zinc-200 ${bodySizeClass}`}>
              {blueprint.quranTranslation[activeScript]}
            </p>
          </div>

          <div className="text-center py-2 space-y-0.5">
            <p className={`font-semibold text-[#0A0A0A] ${coupletSizeClass}`}>
              {blueprint.openingSher.line1[activeScript]}
            </p>
            <p className={`font-semibold text-[#0A0A0A] ${coupletSizeClass}`}>
              {blueprint.openingSher.line2[activeScript]}
            </p>
          </div>

          <p className={`text-zinc-800 ${bodySizeClass}`}>{blueprint.openingSummary[activeScript]}</p>

          <div className="border-y border-zinc-300 py-3 px-2 sm:px-4 space-y-1">
            <div className={`font-bold text-zinc-700 ${subtextSizeClass}`}>
              {isUr
                ? `حدیثِ مبارکہ ﷺ · ${blueprint.hadithRef.ur}`
                : isHi
                  ? `हदीस-ए-मुबारका ﷺ · ${blueprint.hadithRef.hi}`
                  : `Hadith-e-Mubaraka (SAW) · ${blueprint.hadithRef.roman}`}
            </div>
            <p className={`text-[#0A0A0A] ${bodySizeClass}`}>{blueprint.hadithText[activeScript]}</p>
          </div>
        </section>

        {/* Generated 7 Chapters */}
        {orderedChapters.length > 0 && (
          <div className="divide-y divide-zinc-300">
            {orderedChapters.map((ch) => {
              const isPlayingCh =
                isAudioForThisSpeech &&
                audioSnap.chapterId === ch.id &&
                audioSnap.status === 'playing';
              const isLoadingCh =
                isAudioForThisSpeech &&
                audioSnap.chapterId === ch.id &&
                audioSnap.status === 'loading';
              const isPausedCh =
                isAudioForThisSpeech &&
                audioSnap.chapterId === ch.id &&
                audioSnap.status === 'paused';

              return (
                <section
                  key={ch.id}
                  id={`jumuah-chapter-${ch.id}`}
                  className={`py-5 space-y-4 scroll-mt-24 transition-colors ${
                    isPlayingCh || isLoadingCh || isPausedCh
                      ? 'bg-emerald-50/30 ring-1 ring-emerald-700/30 rounded-xl px-3 sm:px-4 my-2'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 pb-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-zinc-600 tabular-nums font-sans">
                        {isUr
                          ? `باب ${ch.order} از 7 · ${ch.wordCount.toLocaleString()} الفاظ · ~${getEstimatedMinutesFromWords(ch.wordCount)} منٹ`
                          : isHi
                            ? `अध्याय ${ch.order} / 7 · ${ch.wordCount.toLocaleString()} शब्द · ~${getEstimatedMinutesFromWords(ch.wordCount)} मिनट`
                            : `Chapter ${ch.order} of 7 · ${ch.wordCount.toLocaleString()} words · ~${getEstimatedMinutesFromWords(ch.wordCount)} min`}
                      </div>
                      <h3 className={`font-bold text-[#0A0A0A] ${titleSizeClass}`}>{ch.heading}</h3>
                    </div>

                    <div className="no-print flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void jumuahAudioController.playChapter(blueprint.id, ch, activeScript)
                        }
                        className={`min-h-[40px] px-3 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                          isPlayingCh || isLoadingCh
                            ? 'bg-emerald-800 text-white'
                            : isPausedCh
                              ? 'bg-emerald-50 text-emerald-900 border border-emerald-700'
                              : 'bg-stone-100 hover:bg-emerald-800 text-stone-900 hover:text-white border border-stone-200'
                        }`}
                      >
                        {isLoadingCh ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : isPlayingCh ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isPlayingCh
                            ? isUr
                              ? 'روکیں'
                              : isHi
                                ? 'रोकें'
                                : 'Pause'
                            : isPausedCh
                              ? isUr
                                ? 'جاری'
                                : isHi
                                  ? 'जारी'
                                  : 'Resume'
                              : isUr
                                ? 'سنیں'
                                : isHi
                                  ? 'सुनें'
                                  : 'Listen'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleRegenerateSingleChapter(ch.id)}
                        disabled={isGenerating}
                        title={
                          isUr
                            ? 'یہ باب دوبارہ تیار کریں'
                            : isHi
                              ? 'यह अध्याय फिर से लिखें'
                              : 'Regenerate Chapter'
                        }
                        className="min-w-[40px] min-h-[40px] rounded-xl bg-white hover:bg-stone-100 disabled:opacity-40 text-stone-700 border border-zinc-300 inline-flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${generatingChapterId === ch.id ? 'animate-spin' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  {ch.arabicBlock?.arabic && (
                    <div className="border-y border-zinc-300 py-3 px-2 sm:px-4 space-y-2">
                      {ch.arabicBlock.label && (
                        <div className={`font-bold text-zinc-700 ${subtextSizeClass}`}>
                          {ch.arabicBlock.label}
                        </div>
                      )}
                      <p
                        dir="rtl"
                        lang="ar"
                        className="font-quran text-2xl sm:text-3xl leading-[2.3] text-[#0A0A0A] text-right"
                      >
                        {ch.arabicBlock.arabic}
                      </p>
                      {ch.arabicBlock.translation && (
                        <p className={`text-[#18181B] pt-2 border-t border-zinc-200 ${bodySizeClass}`}>
                          {ch.arabicBlock.translation}
                        </p>
                      )}
                    </div>
                  )}

                  {ch.hadithBlock?.text && (
                    <div className="border-y border-zinc-300 py-3 px-2 sm:px-4 space-y-1.5">
                      {ch.hadithBlock.reference && (
                        <div className={`font-bold text-zinc-700 ${subtextSizeClass}`}>
                          {ch.hadithBlock.reference}
                        </div>
                      )}
                      <p className={`text-[#0A0A0A] ${bodySizeClass}`}>{ch.hadithBlock.text}</p>
                    </div>
                  )}

                  <div className="space-y-4">
                    {ch.paragraphs.map((para, idx) => (
                      <p key={idx} className={`text-[#0A0A0A] ${bodySizeClass}`}>
                        {para}
                      </p>
                    ))}
                  </div>

                  {ch.couplets && ch.couplets.length > 0 && (
                    <div className="space-y-3 py-3 border-t border-zinc-200 text-center">
                      {ch.couplets.map((c, idx) => (
                        <div key={idx} className="space-y-0.5">
                          <p className={`font-semibold text-[#0A0A0A] ${coupletSizeClass}`}>
                            {c.line1}
                          </p>
                          <p className={`font-semibold text-[#0A0A0A] ${coupletSizeClass}`}>
                            {c.line2}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </IslamicBookPage>

      {printPortal}
    </div>
  );
};
