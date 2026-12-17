import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Grid,
  Languages,
  Minus,
  RotateCcw,
  Share2,
  Type,
  X,
  XCircle,
} from 'lucide-react';
import {
  CtetFullPaper,
  CtetFullPassage,
  CtetFullQuestion,
  CtetSectionDef,
  CtetSectionId,
} from '../lib/ctet/types';
import { CtetSavedAttemptRecord } from '../lib/ctet/progressStorage';
import { ReadingFontSize } from './FazailAmaalReader';

export type ReviewStatusFilter = 'wrong' | 'all' | 'correct' | 'unattempted';
export type ReviewDisplayMedium = 'bilingual' | 'hi' | 'en';
export type ReviewScope = 'single_paper' | 'all_attempts';

export interface CtetReviewAttemptEntry {
  paper: CtetFullPaper;
  answers: Record<number, number>;
  record?: CtetSavedAttemptRecord;
}

interface NormalizedReviewItem {
  uid: string;
  paper: CtetFullPaper;
  question: CtetFullQuestion;
  questionIndex: number;
  passage: CtetFullPassage | null;
  subjectKey: string;
  subjectShortLabel: string;
  subjectFullLabel: string;
  chosenIndex: number | undefined;
  status: 'correct' | 'wrong' | 'unattempted';
}

interface SubjectTabInfo {
  key: string;
  shortLabel: string;
  fullLabel: string;
  total: number;
  wrong: number;
  correct: number;
  unattempted: number;
}

export interface CtetReviewScoreSummary {
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
  percentage: number;
  elapsedLabel: string;
  qualifiedGeneral: boolean;
  qualifiedReserved: boolean;
  autoSubmitted?: boolean;
  durationMinutes?: number;
}

export interface CtetSolutionReviewViewProps {
  scope: ReviewScope;
  entries: CtetReviewAttemptEntry[];
  initialStatusFilter?: ReviewStatusFilter;
  initialSubjectKey?: string;
  initialPaperId?: string;
  language: string;
  displayMedium: ReviewDisplayMedium;
  onChangeDisplayMedium: (m: ReviewDisplayMedium) => void;
  urduFontSize: ReadingFontSize;
  onCycleUrduFontSize: () => void;
  backLabel: string;
  onBack: () => void;
  scoreSummary?: CtetReviewScoreSummary;
  onRetake?: () => void;
  onShareScore?: () => void;
  onPaletteOpenChange?: (open: boolean) => void;
  externalPaletteCloseSignal?: number;
}

const OPTION_LABELS_ENG = ['A', 'B', 'C', 'D'];
const OPTION_LABELS_URDU = ['الف', 'ب', 'ج', 'د'];

const CANONICAL_SUBJECT_ORDER = [
  'cdp',
  'sst',
  'math_sci',
  'math_p1',
  'evs',
  'urdu',
  'hindi',
] as const;

type CanonicalSubjectKey = (typeof CANONICAL_SUBJECT_ORDER)[number];

function mapSectionToCanonicalKey(sectionId: CtetSectionId): CanonicalSubjectKey {
  switch (sectionId) {
    case 'cdp':
      return 'cdp';
    case 'sst':
      return 'sst';
    case 'math_sci':
      return 'math_sci';
    case 'math_p1':
      return 'math_p1';
    case 'evs':
      return 'evs';
    case 'lang1_urdu':
    case 'lang2_urdu':
      return 'urdu';
    case 'lang1_hindi':
    case 'lang2_hindi':
      return 'hindi';
    default:
      return 'cdp';
  }
}

function getCanonicalSubjectLabels(
  key: CanonicalSubjectKey,
  language: string
): { shortLabel: string; fullLabel: string } {
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  switch (key) {
    case 'cdp':
      return {
        shortLabel: isUrdu ? 'CDP (نفسیات)' : isHindi ? 'CDP (बाल विकास)' : 'CDP',
        fullLabel: isUrdu
          ? 'چائلڈ ڈیولپمنٹ اور پیڈاگوجی (CDP)'
          : isHindi
            ? 'बाल विकास एवं शिक्षाशास्त्र (CDP)'
            : 'Child Development & Pedagogy (CDP)',
      };
    case 'sst':
      return {
        shortLabel: isUrdu ? 'SST (سماجی علوم)' : isHindi ? 'SST (सामाजिक अध्ययन)' : 'SST',
        fullLabel: isUrdu
          ? 'سماجی علوم (SST)'
          : isHindi
            ? 'सामाजिक अध्ययन (SST)'
            : 'Social Studies / Social Science (SST)',
      };
    case 'math_sci':
      return {
        shortLabel: isUrdu ? 'ریاضی و سائنس' : isHindi ? 'गणित व विज्ञान' : 'Math & Science',
        fullLabel: isUrdu
          ? 'ریاضی اور سائنس'
          : isHindi
            ? 'गणित एवं विज्ञान'
            : 'Mathematics & Science',
      };
    case 'math_p1':
      return {
        shortLabel: isUrdu ? 'ریاضی (P1)' : isHindi ? 'गणित (P1)' : 'Math (P1)',
        fullLabel: isUrdu
          ? 'ریاضی (پیپر 1)'
          : isHindi
            ? 'गणित (पेपर 1)'
            : 'Mathematics (Paper 1)',
      };
    case 'evs':
      return {
        shortLabel: isUrdu ? 'ماحولیات (EVS)' : isHindi ? 'पर्यावरण (EVS)' : 'EVS',
        fullLabel: isUrdu
          ? 'ماحولیاتی مطالعہ (EVS)'
          : isHindi
            ? 'पर्यावरण अध्ययन (EVS)'
            : 'Environmental Studies (EVS)',
      };
    case 'urdu':
      return {
        shortLabel: isUrdu ? 'اردو' : isHindi ? 'उर्दू' : 'Urdu',
        fullLabel: isUrdu
          ? 'اردو زبان و پیڈاگوجی'
          : isHindi
            ? 'उर्दू भाषा एवं शिक्षणशास्त्र'
            : 'Urdu Language & Pedagogy',
      };
    case 'hindi':
      return {
        shortLabel: isUrdu ? 'ہندی' : isHindi ? 'हिन्दी' : 'Hindi',
        fullLabel: isUrdu
          ? 'ہندی زبان و پیڈاگوجی'
          : isHindi
            ? 'हिन्दी भाषा एवं शिक्षणशास्त्र'
            : 'Hindi Language & Pedagogy',
      };
  }
}

function getSectionLabelLocalized(sec: CtetSectionDef, language: string): string {
  if (language === 'ur') return sec.labelUr;
  if (language === 'hi') return sec.labelHi;
  return sec.labelEn;
}

export const CtetSolutionReviewView: React.FC<CtetSolutionReviewViewProps> = ({
  scope,
  entries,
  initialStatusFilter = 'wrong',
  initialSubjectKey = 'all',
  initialPaperId = 'all',
  language,
  displayMedium,
  onChangeDisplayMedium,
  urduFontSize,
  onCycleUrduFontSize,
  backLabel,
  onBack,
  scoreSummary,
  onRetake,
  onShareScore,
  onPaletteOpenChange,
  externalPaletteCloseSignal = 0,
}) => {
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const uiDir = isUrdu ? 'rtl' : 'ltr';

  const [statusFilter, setStatusFilter] = useState<ReviewStatusFilter>(initialStatusFilter);
  const [subjectFilter, setSubjectFilter] = useState<string>(initialSubjectKey);
  const [paperFilter, setPaperFilter] = useState<string>(
    scope === 'all_attempts' ? initialPaperId : 'all'
  );
  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [showPassage, setShowPassage] = useState<boolean>(true);
  const [isGridSheetOpenMobile, setIsGridSheetOpenMobile] = useState<boolean>(false);

  const stripContainerRef = useRef<HTMLDivElement | null>(null);
  const activeTileRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    onPaletteOpenChange?.(isGridSheetOpenMobile);
  }, [isGridSheetOpenMobile, onPaletteOpenChange]);

  useEffect(() => {
    if (externalPaletteCloseSignal > 0) {
      setIsGridSheetOpenMobile(false);
    }
  }, [externalPaletteCloseSignal]);

  // Normalize all review items across single paper or all attempted papers
  const allItems: NormalizedReviewItem[] = useMemo(() => {
    const out: NormalizedReviewItem[] = [];
    for (const entry of entries) {
      const { paper, answers } = entry;
      const secById = new Map<CtetSectionId, CtetSectionDef>();
      for (const sec of paper.sections) {
        secById.set(sec.id, sec);
      }

      paper.questions.forEach((q, idx) => {
        const chosen = answers[idx];
        const status: 'correct' | 'wrong' | 'unattempted' =
          chosen === undefined
            ? 'unattempted'
            : chosen === q.correctIndex
              ? 'correct'
              : 'wrong';

        let subjectKey: string;
        let subjectShortLabel: string;
        let subjectFullLabel: string;

        if (scope === 'single_paper') {
          const sec = secById.get(q.sectionId) || paper.sections[0];
          subjectKey = q.sectionId;
          subjectShortLabel = sec ? sec.shortLabel : q.sectionId;
          subjectFullLabel = sec ? getSectionLabelLocalized(sec, language) : q.sectionId;
        } else {
          const canon = mapSectionToCanonicalKey(q.sectionId);
          const labels = getCanonicalSubjectLabels(canon, language);
          subjectKey = canon;
          subjectShortLabel = labels.shortLabel;
          subjectFullLabel = labels.fullLabel;
        }

        out.push({
          uid: `${paper.id}__${idx}`,
          paper,
          question: q,
          questionIndex: idx,
          passage: q.passageId ? paper.passages[q.passageId] || null : null,
          subjectKey,
          subjectShortLabel,
          subjectFullLabel,
          chosenIndex: chosen,
          status,
        });
      });
    }
    return out;
  }, [entries, scope, language]);

  // Filter by selected paper (only applies when scope === 'all_attempts')
  const paperScopedItems = useMemo(() => {
    if (scope !== 'all_attempts' || paperFilter === 'all') return allItems;
    return allItems.filter((item) => item.paper.id === paperFilter);
  }, [allItems, scope, paperFilter]);

  // Overall tallies for current paper scope
  const overallCounts = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    for (const item of paperScopedItems) {
      if (item.status === 'correct') correct++;
      else if (item.status === 'wrong') wrong++;
      else unattempted++;
    }
    return { total: paperScopedItems.length, correct, wrong, unattempted };
  }, [paperScopedItems]);

  // Build ordered Subject Tabs with exact counts
  const subjectTabs: SubjectTabInfo[] = useMemo(() => {
    const map = new Map<string, SubjectTabInfo>();

    if (scope === 'single_paper' && entries[0]) {
      for (const sec of entries[0].paper.sections) {
        map.set(sec.id, {
          key: sec.id,
          shortLabel: sec.shortLabel,
          fullLabel: getSectionLabelLocalized(sec, language),
          total: 0,
          wrong: 0,
          correct: 0,
          unattempted: 0,
        });
      }
    }

    for (const item of paperScopedItems) {
      let bucket = map.get(item.subjectKey);
      if (!bucket) {
        bucket = {
          key: item.subjectKey,
          shortLabel: item.subjectShortLabel,
          fullLabel: item.subjectFullLabel,
          total: 0,
          wrong: 0,
          correct: 0,
          unattempted: 0,
        };
        map.set(item.subjectKey, bucket);
      }
      bucket.total++;
      if (item.status === 'wrong') bucket.wrong++;
      else if (item.status === 'correct') bucket.correct++;
      else bucket.unattempted++;
    }

    if (scope === 'single_paper') {
      return Array.from(map.values()).filter((s) => s.total > 0);
    }

    return CANONICAL_SUBJECT_ORDER.map((key) => map.get(key)).filter(
      (s): s is SubjectTabInfo => Boolean(s && s.total > 0)
    );
  }, [paperScopedItems, scope, entries, language]);

  // Guard: if selected subject no longer exists under new paperFilter, reset to 'all'
  useEffect(() => {
    if (subjectFilter !== 'all' && !subjectTabs.some((t) => t.key === subjectFilter)) {
      setSubjectFilter('all');
    }
  }, [subjectFilter, subjectTabs]);

  // TOP QUESTION STRIP: ALL questions of the active subject (with Green ✓ on correct, Red ✗ on wrong)
  const stripItems = useMemo(() => {
    if (subjectFilter === 'all') return paperScopedItems;
    return paperScopedItems.filter((item) => item.subjectKey === subjectFilter);
  }, [paperScopedItems, subjectFilter]);

  const stripTallies = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;
    for (const item of stripItems) {
      if (item.status === 'correct') correct++;
      else if (item.status === 'wrong') wrong++;
      else unattempted++;
    }
    return { total: stripItems.length, correct, wrong, unattempted };
  }, [stripItems]);

  // STEPPED QUEUE BELOW: filtered strictly by statusFilter (Wrong-only when 'wrong' is active)
  const stepQueue = useMemo(() => {
    if (statusFilter === 'all') return stripItems;
    return stripItems.filter((item) => item.status === statusFilter);
  }, [stripItems, statusFilter]);

  // Sync activeUid whenever subject, statusFilter, or paperFilter changes
  useEffect(() => {
    if (stepQueue.length > 0) {
      setActiveUid((prev) => {
        if (prev && stepQueue.some((i) => i.uid === prev)) return prev;
        return stepQueue[0].uid;
      });
    } else {
      setActiveUid(null);
    }
  }, [stepQueue]);

  // Resolve currently displayed item (supports previewing any green/skipped tile tapped on the top strip)
  const activeItem: NormalizedReviewItem | null = useMemo(() => {
    if (!activeUid) return null;
    return stripItems.find((i) => i.uid === activeUid) || null;
  }, [activeUid, stripItems]);

  // Auto-open passage panel whenever moving to a comprehension question
  useEffect(() => {
    if (activeItem?.passage) {
      setShowPassage(true);
    }
  }, [activeItem?.uid, activeItem?.passage]);

  // Smoothly keep the active tile centered in the top scrollable question strip
  useEffect(() => {
    if (activeTileRef.current) {
      activeTileRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeUid, subjectFilter, paperFilter]);

  // Index positions for Prev / Next stepping through stepQueue
  const activeQueuePos = useMemo(() => {
    if (!activeUid) return -1;
    return stepQueue.findIndex((i) => i.uid === activeUid);
  }, [activeUid, stepQueue]);

  const activeStripPos = useMemo(() => {
    if (!activeUid) return -1;
    return stripItems.findIndex((i) => i.uid === activeUid);
  }, [activeUid, stripItems]);

  // Compute nearest prev/next targets inside stepQueue (even if user tapped a green tile in Wrong mode)
  const { prevTargetUid, nextTargetUid } = useMemo(() => {
    if (stepQueue.length === 0) {
      return { prevTargetUid: null as string | null, nextTargetUid: null as string | null };
    }
    if (activeQueuePos !== -1) {
      return {
        prevTargetUid: activeQueuePos > 0 ? stepQueue[activeQueuePos - 1].uid : null,
        nextTargetUid:
          activeQueuePos < stepQueue.length - 1 ? stepQueue[activeQueuePos + 1].uid : null,
      };
    }
    // Currently previewing a tile outside stepQueue (e.g., tapped a green tile while Wrong filter is on)
    const stripIndexByUid = new Map<string, number>();
    stripItems.forEach((item, idx) => stripIndexByUid.set(item.uid, idx));

    let prev: string | null = null;
    let next: string | null = null;
    for (const qItem of stepQueue) {
      const pos = stripIndexByUid.get(qItem.uid) ?? -1;
      if (pos < activeStripPos) {
        prev = qItem.uid;
      } else if (pos > activeStripPos && next === null) {
        next = qItem.uid;
      }
    }
    return { prevTargetUid: prev, nextTargetUid: next };
  }, [stepQueue, stripItems, activeQueuePos, activeStripPos]);

  const handleGoPrev = () => {
    if (!prevTargetUid) return;
    setActiveUid(prevTargetUid);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoNext = () => {
    if (!nextTargetUid) return;
    setActiveUid(nextTargetUid);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Keyboard arrow navigation (respecting RTL/LTR) + Escape to close mobile sheet
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isGridSheetOpenMobile) {
        setIsGridSheetOpenMobile(false);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        if (isUrdu) handleGoPrev();
        else handleGoNext();
      } else if (e.key === 'ArrowLeft') {
        if (isUrdu) handleGoNext();
        else handleGoPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const urduTextClass =
    urduFontSize === 'medium'
      ? 'text-[16px] leading-[2.2]'
      : urduFontSize === 'xlarge'
        ? 'text-[22px] leading-[2.45]'
        : 'text-[19px] leading-[2.35]';

  const urduOptionClass =
    urduFontSize === 'medium'
      ? 'text-[15px] leading-[2.05]'
      : urduFontSize === 'xlarge'
        ? 'text-[20px] leading-[2.25]'
        : 'text-[17px] leading-[2.15]';

  const isPreviewingOutsideFilter =
    Boolean(activeItem) && statusFilter !== 'all' && activeItem?.status !== statusFilter;

  const currentQuestion = activeItem?.question || null;
  const isCurrentUrdu = currentQuestion?.languageMode === 'ur';
  const isCurrentHindiOnly = currentQuestion?.languageMode === 'hi';

  const filterActionVerbPrev =
    statusFilter === 'wrong'
      ? isUrdu
        ? 'پچھلا غلط'
        : isHindi
          ? 'पिछला गलत'
          : 'Prev Wrong'
      : isUrdu
        ? 'پچھلا'
        : isHindi
          ? 'पिछला'
          : 'Prev';

  const filterActionVerbNext =
    statusFilter === 'wrong'
      ? isUrdu
        ? 'اگلا غلط'
        : isHindi
          ? 'अगला गलत'
          : 'Next Wrong'
      : isUrdu
        ? 'اگلا'
        : isHindi
          ? 'अगला'
          : 'Next';

  const headerTitle =
    scope === 'single_paper' && entries[0]
      ? isUrdu
        ? entries[0].paper.titleUr
        : isHindi
          ? entries[0].paper.titleHi
          : entries[0].paper.titleEn
      : isUrdu
        ? 'غلط جوابات کا جائزہ (تمام مکمل ٹیسٹ)'
        : isHindi
          ? 'गलत जवाबों का रिव्यू (सभी पूर्ण टेस्ट)'
          : 'Wrong Answers Review Hub (All Attempted Tests)';

  const renderGridPaletteContent = (onPick?: () => void) => (
    <div className="space-y-3.5">
      <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 py-2 px-1.5 text-emerald-800 tabular-nums">
          <div className="flex items-center justify-center gap-1">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>{stripTallies.correct}</span>
          </div>
          <div className="text-[10px] font-semibold text-emerald-700 mt-0.5">
            {isUrdu ? 'درست' : isHindi ? 'सही' : 'Correct'}
          </div>
        </div>
        <div className="rounded-xl bg-rose-50 border border-rose-200 py-2 px-1.5 text-rose-700 tabular-nums">
          <div className="flex items-center justify-center gap-1">
            <X className="w-3.5 h-3.5 stroke-[3]" />
            <span>{stripTallies.wrong}</span>
          </div>
          <div className="text-[10px] font-semibold text-rose-600 mt-0.5">
            {isUrdu ? 'غلط' : isHindi ? 'गलत' : 'Wrong'}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 py-2 px-1.5 text-slate-600 tabular-nums">
          <div className="flex items-center justify-center gap-1">
            <Minus className="w-3.5 h-3.5" />
            <span>{stripTallies.unattempted}</span>
          </div>
          <div className="text-[10px] font-semibold text-slate-500 mt-0.5">
            {isUrdu ? 'چھوڑے' : isHindi ? 'छोड़े' : 'Skipped'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-1.5 max-h-[48vh] overflow-y-auto p-0.5">
        {stripItems.map((item, idx) => {
          const isActive = item.uid === activeUid;
          const tileColors =
            item.status === 'correct'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:border-emerald-500'
              : item.status === 'wrong'
                ? 'bg-rose-50 border-rose-300 text-rose-900 hover:border-rose-500'
                : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400';

          return (
            <button
              key={item.uid}
              type="button"
              onClick={() => {
                setActiveUid(item.uid);
                onPick?.();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title={`Q${item.question.questionNo} · ${item.subjectShortLabel}`}
              className={`min-h-[44px] rounded-xl border flex flex-col items-center justify-center gap-0.5 text-[11px] font-black tabular-nums cursor-pointer transition-all ${tileColors} ${
                isActive ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs' : ''
              }`}
            >
              <span>{scope === 'single_paper' ? item.question.questionNo : idx + 1}</span>
              {item.status === 'correct' ? (
                <Check className="w-3.5 h-3.5 text-emerald-700 stroke-[3]" />
              ) : item.status === 'wrong' ? (
                <X className="w-3.5 h-3.5 text-rose-600 stroke-[3]" />
              ) : (
                <Minus className="w-3 h-3 text-slate-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  // Empty state if user opened Lobby Wrong Hub with zero attempted papers
  if (entries.length === 0 || allItems.length === 0) {
    return (
      <div dir={uiDir} className="max-w-4xl mx-auto px-3 sm:px-6 py-6 space-y-5">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
          <span>{backLabel}</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 mx-auto flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-slate-900">
            {isUrdu
              ? 'ابھی تک کوئی ٹیسٹ مکمل نہیں ہوا'
              : isHindi
                ? 'अभी तक कोई टेस्ट पूरा नहीं हुआ है'
                : 'No Completed Tests Yet'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            {isUrdu
              ? 'جیسے ہی آپ کوئی بھی CTET ماک ٹیسٹ مکمل کریں گے، آپ کے تمام غلط جوابات مضمون کے حساب سے مکمل وضاحت کے ساتھ یہاں نظر آئیں گے۔'
              : isHindi
                ? 'जैसे ही आप कोई भी CTET मॉक टेस्ट पूरा करेंगे, आपके सभी गलत जवाब विषय के अनुसार विस्तृत व्याख्या के साथ यहाँ दिखाई देंगे।'
                : 'Once you complete any CTET mock test, all of your incorrect answers will appear here organized by subject with complete explanations.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div dir={uiDir} className="max-w-7xl mx-auto px-2.5 sm:px-5 pb-28 lg:pb-12 pt-1 space-y-3.5">
      {/* Auto-Submitted Time Expiry Notice (only shown if timer expired) */}
      {scoreSummary?.autoSubmitted && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 flex items-center gap-2.5 text-amber-950 text-xs font-bold">
          <Clock className="w-4 h-4 shrink-0 text-amber-700" />
          <span>
            {isHindi
              ? `निर्धारित ${scoreSummary.durationMinutes || 150} मिनट का समय पूरा होने पर आपका टेस्ट स्वतः सबमिट कर दिया गया है।`
              : isUrdu
                ? `مقررہ ${scoreSummary.durationMinutes || 150} منٹ کا وقت مکمل ہونے پر آپ کا ٹیسٹ خودکار طور پر جمع کر دیا گیا ہے۔`
                : `Time expired (${scoreSummary.durationMinutes || 150} mins) — your exam was automatically submitted.`}
          </span>
        </div>
      )}

      {/* 1. COMPACT TOP CBT REVIEW HEADER (sticky on desktop; scrolls naturally on mobile for maximum reading space) */}
      <div className="lg:sticky lg:top-0 z-30 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-2.5 sm:p-3.5 space-y-2.5 shadow-xs">
        {/* Row 1: Back + Title + Integrated Score + Reading & Result Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{backLabel}</span>
            </button>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                {headerTitle}
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
                {scoreSummary ? (
                  <>
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-black">
                      <Award className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {scoreSummary.correct}/{scoreSummary.total} ({scoreSummary.percentage}%)
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-700">
                      {isUrdu ? `درست ${scoreSummary.correct}` : isHindi ? `सही ${scoreSummary.correct}` : `Correct ${scoreSummary.correct}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-600">
                      {isUrdu ? `غلط ${scoreSummary.wrong}` : isHindi ? `गलत ${scoreSummary.wrong}` : `Wrong ${scoreSummary.wrong}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 font-mono">{scoreSummary.elapsedLabel}</span>
                  </>
                ) : (
                  <span className="truncate">
                    {isUrdu
                      ? `کل غلط: ${overallCounts.wrong} · درست: ${overallCounts.correct} · چھوڑے: ${overallCounts.unattempted}`
                      : isHindi
                        ? `कुल गलत: ${overallCounts.wrong} · सही: ${overallCounts.correct} · छोड़े: ${overallCounts.unattempted}`
                        : `Wrong: ${overallCounts.wrong} · Correct: ${overallCounts.correct} · Skipped: ${overallCounts.unattempted}`}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Bilingual Medium Switch */}
            {!isCurrentUrdu && !isCurrentHindiOnly && (
              <button
                type="button"
                onClick={() =>
                  onChangeDisplayMedium(
                    displayMedium === 'bilingual'
                      ? 'hi'
                      : displayMedium === 'hi'
                        ? 'en'
                        : 'bilingual'
                  )
                }
                className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title="Switch Question Medium"
              >
                <Languages className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  {displayMedium === 'bilingual'
                    ? 'HI+EN'
                    : displayMedium === 'hi'
                      ? 'हिन्दी'
                      : 'EN'}
                </span>
              </button>
            )}

            {/* Urdu Font Size Toggle */}
            <button
              type="button"
              onClick={onCycleUrduFontSize}
              className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Adjust Urdu Font Size"
            >
              <Type className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                {urduFontSize === 'medium' ? 'A' : urduFontSize === 'large' ? 'A+' : 'A++'}
              </span>
            </button>

            {onRetake && (
              <button
                type="button"
                dir="ltr"
                onClick={onRetake}
                className="min-h-[38px] px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title="Re-attempt"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Re-attempt</span>
              </button>
            )}

            {onShareScore && (
              <button
                type="button"
                onClick={onShareScore}
                className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title={isUrdu ? 'نتیجہ شیئر کریں' : isHindi ? 'रिजल्ट शेयर करें' : 'Share Score'}
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* Row 2: In-Test Status Filter Bar (All · Wrong Answers · Correct · Skipped) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 overflow-x-auto max-w-full">
            {(
              [
                {
                  id: 'all',
                  label: `${isUrdu ? 'تمام' : isHindi ? 'सभी' : 'All'} (${stripTallies.total})`,
                  activeClass: 'bg-slate-900 text-white shadow-xs',
                },
                {
                  id: 'wrong',
                  label: `${isUrdu ? 'غلط جوابات' : isHindi ? 'गलत जवाब' : 'Wrong Answers'} (${stripTallies.wrong})`,
                  activeClass: 'bg-rose-600 text-white shadow-xs',
                },
                {
                  id: 'correct',
                  label: `${isUrdu ? 'درست' : isHindi ? 'सही' : 'Correct'} (${stripTallies.correct})`,
                  activeClass: 'bg-emerald-700 text-white shadow-xs',
                },
                {
                  id: 'unattempted',
                  label: `${isUrdu ? 'چھوڑے' : isHindi ? 'छोड़े' : 'Skipped'} (${stripTallies.unattempted})`,
                  activeClass: 'bg-slate-700 text-white shadow-xs',
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                  statusFilter === tab.id
                    ? tab.activeClass
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Paper filter selector when reviewing across multiple attempted tests from Lobby */}
          {scope === 'all_attempts' && entries.length > 1 && (
            <select
              value={paperFilter}
              onChange={(e) => setPaperFilter(e.target.value)}
              aria-label={isUrdu ? 'ٹیسٹ منتخب کریں' : isHindi ? 'टेस्ट चुनें' : 'Select Test'}
              className="min-h-[38px] max-w-full sm:max-w-[260px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
            >
              <option value="all">
                {isUrdu
                  ? `تمام مکمل ٹیسٹ (${entries.length})`
                  : isHindi
                    ? `सभी पूर्ण टेस्ट (${entries.length})`
                    : `All Attempted Tests (${entries.length})`}
              </option>
              {entries.map((e) => {
                const wrongInPaper = e.paper.questions.reduce((acc, q, idx) => {
                  const ch = e.answers[idx];
                  return acc + (ch !== undefined && ch !== q.correctIndex ? 1 : 0);
                }, 0);
                const label = isUrdu
                  ? e.paper.titleUr
                  : isHindi
                    ? e.paper.titleHi
                    : e.paper.titleEn;
                return (
                  <option key={e.paper.id} value={e.paper.id}>
                    {label} ({wrongInPaper}{' '}
                    {isUrdu ? 'غلط' : isHindi ? 'गलत' : 'wrong'})
                  </option>
                );
              })}
            </select>
          )}
        </div>

        {/* Row 3: Subject Section Switcher Tabs (click any subject to view ONLY that subject's wrong questions) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setSubjectFilter('all')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 border tabular-nums ${
              subjectFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <span>{isUrdu ? 'تمام مضامین' : isHindi ? 'सभी विषय' : 'All Subjects'}</span>
            <span
              className={`text-[11px] font-black ${
                subjectFilter === 'all'
                  ? statusFilter === 'wrong'
                    ? 'text-rose-300'
                    : 'text-slate-300'
                  : statusFilter === 'wrong'
                    ? 'text-rose-600'
                    : 'text-slate-500'
              }`}
            >
              {statusFilter === 'wrong'
                ? `${overallCounts.wrong}`
                : statusFilter === 'correct'
                  ? `${overallCounts.correct}`
                  : statusFilter === 'unattempted'
                    ? `${overallCounts.unattempted}`
                    : `${overallCounts.total}`}
            </span>
          </button>

          {subjectTabs.map((sec) => {
            const isActiveSec = subjectFilter === sec.key;
            const badgeCount =
              statusFilter === 'wrong'
                ? sec.wrong
                : statusFilter === 'correct'
                  ? sec.correct
                  : statusFilter === 'unattempted'
                    ? sec.unattempted
                    : sec.total;

            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setSubjectFilter(sec.key)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 border tabular-nums ${
                  isActiveSec
                    ? statusFilter === 'wrong'
                      ? 'bg-rose-600 text-white border-rose-700'
                      : 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{sec.shortLabel}</span>
                <span
                  className={`text-[11px] font-black ${
                    isActiveSec
                      ? 'text-white/90'
                      : statusFilter === 'wrong' && sec.wrong > 0
                        ? 'text-rose-600'
                        : statusFilter === 'wrong' && sec.wrong === 0
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                  }`}
                >
                  ({badgeCount})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. TOP QUESTION LIST STRIP — ALL QUESTIONS WITH GREEN TICK (✓) ON CORRECT & RED TICK (✗) ON WRONG */}
      <section
        aria-label={isUrdu ? 'سوالوں کی فہرست' : isHindi ? 'प्रश्नों की सूची' : 'Question Status Strip'}
        className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-3.5 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
          <div className="flex flex-wrap items-center gap-3 text-slate-600 tabular-nums">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>
                {isUrdu ? 'درست' : isHindi ? 'सही' : 'Correct'} ({stripTallies.correct})
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-rose-600">
              <X className="w-3.5 h-3.5 stroke-[3]" />
              <span>
                {isUrdu ? 'غلط' : isHindi ? 'गलत' : 'Wrong'} ({stripTallies.wrong})
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Minus className="w-3.5 h-3.5" />
              <span>
                {isUrdu ? 'چھوڑے' : isHindi ? 'छोड़े' : 'Skipped'} ({stripTallies.unattempted})
              </span>
            </span>
          </div>

          <div className="text-slate-800 tabular-nums">
            {stepQueue.length > 0 && activeQueuePos !== -1 ? (
              <span>
                {statusFilter === 'wrong'
                  ? isUrdu
                    ? `غلط سوال ${activeQueuePos + 1} از ${stepQueue.length}`
                    : isHindi
                      ? `गलत प्रश्न ${activeQueuePos + 1} / ${stepQueue.length}`
                      : `Wrong ${activeQueuePos + 1} of ${stepQueue.length}`
                  : isUrdu
                    ? `سوال ${activeQueuePos + 1} از ${stepQueue.length}`
                    : isHindi
                      ? `प्रश्न ${activeQueuePos + 1} / ${stepQueue.length}`
                      : `Question ${activeQueuePos + 1} of ${stepQueue.length}`}
              </span>
            ) : (
              <span>
                {isUrdu
                  ? `کل سوالات: ${stripItems.length}`
                  : isHindi
                    ? `कुल प्रश्न: ${stripItems.length}`
                    : `Total Questions: ${stripItems.length}`}
              </span>
            )}
          </div>
        </div>

        {/* Horizontal Scrollable Question Number Tiles */}
        <div
          ref={stripContainerRef}
          className="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 scroll-smooth"
        >
          {stripItems.map((item, idx) => {
            const isActive = item.uid === activeUid;
            const isDimmed =
              statusFilter === 'wrong' && item.status !== 'wrong' && !isActive;

            const tileStyle =
              item.status === 'correct'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:border-emerald-500'
                : item.status === 'wrong'
                  ? 'bg-rose-50 border-rose-300 text-rose-900 hover:border-rose-500'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400';

            return (
              <button
                key={item.uid}
                ref={isActive ? activeTileRef : null}
                type="button"
                onClick={() => setActiveUid(item.uid)}
                title={`Q${item.question.questionNo} · ${item.subjectShortLabel}`}
                className={`min-w-[46px] min-h-[46px] px-1.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer transition-all tabular-nums ${tileStyle} ${
                  isActive ? 'ring-2 ring-slate-900 ring-offset-1 shadow-xs scale-[1.03]' : ''
                } ${isDimmed ? 'opacity-80 hover:opacity-100' : ''}`}
              >
                <span className="text-[11px] font-black leading-none">
                  {scope === 'single_paper' ? item.question.questionNo : idx + 1}
                </span>
                {item.status === 'correct' ? (
                  <Check
                    aria-label="Correct"
                    className="w-3.5 h-3.5 text-emerald-700 stroke-[3]"
                  />
                ) : item.status === 'wrong' ? (
                  <X
                    aria-label="Wrong"
                    className="w-3.5 h-3.5 text-rose-600 stroke-[3]"
                  />
                ) : (
                  <Minus aria-label="Skipped" className="w-3 h-3 text-slate-400" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. MAIN TEST-LIKE QUESTION STAGE (2-Column Desktop / Stacked Mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          {!activeItem || !currentQuestion ? (
            /* Zero-Mistake / Empty Filter State for Selected Subject */
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-4">
              <div
                className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
                  statusFilter === 'wrong'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {statusFilter === 'wrong'
                    ? isUrdu
                      ? 'اس مضمون میں کوئی غلط جواب نہیں — شاباش!'
                      : isHindi
                        ? 'इस विषय में कोई गलत जवाब नहीं — शाबाश!'
                        : 'No Wrong Answers in This Subject — Great Job!'
                    : isUrdu
                      ? 'اس فلٹر میں کوئی سوال موجود نہیں'
                      : isHindi
                        ? 'इस फ़िल्टर में कोई प्रश्न नहीं है'
                        : 'No Questions Match This Filter'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  {statusFilter === 'wrong'
                    ? isUrdu
                      ? 'آپ اوپر دی گئی سوالوں کی فہرست میں کسی بھی سبز ٹک والے سوال پر کلک کر کے اس کی وضاحت دیکھ سکتے ہیں، یا کسی دوسرے مضمون کے غلط سوالات کھول سکتے ہیں۔'
                      : isHindi
                        ? 'आप ऊपर दी गई प्रश्न सूची में किसी भी हरे टिक वाले प्रश्न पर क्लिक करके उसकी व्याख्या देख सकते हैं, या किसी अन्य विषय के गलत प्रश्न खोल सकते हैं।'
                        : 'Tap any green-tick question in the strip above to inspect its explanation, or switch to another subject with wrong answers.'
                    : isUrdu
                      ? 'تمام سوالات دیکھنے کے لیے فلٹر تبدیل کریں۔'
                      : isHindi
                        ? 'सभी प्रश्न देखने के लिए फ़िल्टर बदलें।'
                        : 'Switch the status filter to view all questions in this subject.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {subjectFilter !== 'all' && overallCounts.wrong > 0 && statusFilter === 'wrong' && (
                  <button
                    type="button"
                    onClick={() => setSubjectFilter('all')}
                    className="min-h-[42px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {isUrdu
                      ? `تمام مضامین کے غلط جوابات (${overallCounts.wrong})`
                      : isHindi
                        ? `सभी विषयों के गलत जवाब (${overallCounts.wrong})`
                        : `All Subjects Wrong (${overallCounts.wrong})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  {isUrdu
                    ? `اس مضمون کے تمام سوالات (${stripItems.length})`
                    : isHindi
                      ? `इस विषय के सभी प्रश्न (${stripItems.length})`
                      : `View All Questions Here (${stripItems.length})`}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Subtle Notice if user tapped a green/skipped tile while Wrong filter is active */}
              {isPreviewingOutsideFilter && stepQueue.length > 0 && (
                <div className="bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
                  <span>
                    {activeItem.status === 'correct'
                      ? isUrdu
                        ? 'آپ فہرست سے ایک درست سوال دیکھ رہے ہیں — غلط سوالات پر واپس جانے کے لیے بٹن دبائیں۔'
                        : isHindi
                          ? 'आप ऊपर की सूची से एक सही प्रश्न देख रहे हैं — गलत प्रश्नों पर लौटने के लिए क्लिक करें।'
                          : 'Inspecting a correct question from the top strip.'
                      : isUrdu
                        ? 'آپ فہرست سے ایک چھوڑا ہوا سوال دیکھ رہے ہیں۔'
                        : isHindi
                          ? 'आप ऊपर की सूची से एक छोड़ा गया प्रश्न देख रहे हैं।'
                          : 'Inspecting a skipped question from the top strip.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveUid(nextTargetUid || prevTargetUid || stepQueue[0].uid)}
                    className="text-rose-700 hover:underline font-black cursor-pointer whitespace-nowrap"
                  >
                    {isUrdu
                      ? 'اگلے غلط سوال پر جائیں'
                      : isHindi
                        ? 'अगले गलत प्रश्न पर जाएँ'
                        : 'Jump to Wrong Question'}
                  </button>
                </div>
              )}

              {/* Collapsible Unseen Passage Reader (Exact CBT Exam Mirror) */}
              {activeItem.passage && (
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowPassage((s) => !s)}
                    className="w-full min-h-[48px] px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-3 text-start cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-black text-emerald-800 block">
                        {activeItem.passage.language === 'ur'
                          ? 'اقتباس / نظم'
                          : 'अपठित गद्यांश / काव्यांश'}{' '}
                        · {activeItem.passage.questionRangeLabel}
                      </span>
                      <span
                        dir={activeItem.passage.language === 'ur' ? 'rtl' : 'ltr'}
                        className={`text-sm font-bold text-slate-900 block mt-0.5 ${
                          activeItem.passage.language === 'ur' ? 'font-urdu' : ''
                        }`}
                      >
                        {activeItem.passage.title}
                      </span>
                    </div>
                    {showPassage ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                    )}
                  </button>

                  {showPassage && (
                    <div
                      dir={activeItem.passage.language === 'ur' ? 'rtl' : 'ltr'}
                      className="p-4 sm:p-5 border-t border-slate-100 space-y-2.5 bg-slate-50/40"
                    >
                      <p
                        className={`text-xs font-semibold text-slate-500 ${
                          activeItem.passage.language === 'ur' ? 'font-urdu leading-[2]' : ''
                        }`}
                      >
                        {activeItem.passage.instruction}
                      </p>
                      <div
                        className={`space-y-2 text-slate-900 ${
                          activeItem.passage.language === 'ur'
                            ? `font-urdu ${urduTextClass}`
                            : 'text-[15px] leading-relaxed'
                        } ${activeItem.passage.kind === 'poetry' ? 'italic text-center' : ''}`}
                      >
                        {activeItem.passage.lines.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* CBT Question & Immediate Solution Card */}
              <article className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
                {/* Provenance Header + Explicit Dual-Coded Result Label */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-slate-600 font-semibold">
                    <span className="text-slate-900 font-black tabular-nums">
                      Q {currentQuestion.questionNo} / {activeItem.paper.totalQuestions}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-800 font-bold">
                      {activeItem.subjectFullLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.topicTag}</span>
                    {scope === 'all_attempts' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500">
                          {isUrdu
                            ? activeItem.paper.titleUr
                            : isHindi
                              ? activeItem.paper.titleHi
                              : activeItem.paper.titleEn}
                        </span>
                      </>
                    )}
                  </div>

                  <div
                    className={`font-black inline-flex items-center gap-1.5 whitespace-nowrap ${
                      activeItem.status === 'correct'
                        ? 'text-emerald-700'
                        : activeItem.status === 'wrong'
                          ? 'text-rose-600'
                          : 'text-slate-500'
                    }`}
                  >
                    {activeItem.status === 'correct' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          {isUrdu ? 'درست جواب (+1)' : isHindi ? 'सही उत्तर (+1)' : 'Correct (+1)'}
                        </span>
                      </>
                    ) : activeItem.status === 'wrong' ? (
                      <>
                        <XCircle className="w-4 h-4 shrink-0" />
                        <span>
                          {isUrdu ? 'غلط جواب (0)' : isHindi ? 'गलत उत्तर (0)' : 'Wrong (0)'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-4 h-4 shrink-0" />
                        <span>
                          {isUrdu ? 'چھوڑا گیا (0)' : isHindi ? 'छोड़ा गया (0)' : 'Skipped (0)'}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Question Stem */}
                <div className="space-y-2.5">
                  {isCurrentUrdu ? (
                    <p
                      dir="rtl"
                      className={`font-urdu font-bold text-slate-900 whitespace-pre-line ${urduTextClass}`}
                    >
                      {currentQuestion.questionUr}
                    </p>
                  ) : isCurrentHindiOnly ? (
                    <p
                      dir="ltr"
                      className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line"
                    >
                      {currentQuestion.questionHi}
                    </p>
                  ) : (
                    <div dir="ltr" className="space-y-2">
                      {(displayMedium === 'bilingual' || displayMedium === 'hi') &&
                        currentQuestion.questionHi && (
                          <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                            {currentQuestion.questionHi}
                          </p>
                        )}
                      {(displayMedium === 'bilingual' || displayMedium === 'en') &&
                        currentQuestion.questionEn && (
                          <p
                            className={
                              displayMedium === 'bilingual'
                                ? 'text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed whitespace-pre-line'
                                : 'text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line'
                            }
                          >
                            {currentQuestion.questionEn}
                          </p>
                        )}
                    </div>
                  )}
                </div>

                {/* 4 CBT Option Rows — Immediately Highlighting Your Wrong Pick + Correct Answer */}
                <div className="space-y-2.5" dir={isCurrentUrdu ? 'rtl' : 'ltr'}>
                  {[0, 1, 2, 3].map((optIdx) => {
                    const isCorrectOpt = currentQuestion.correctIndex === optIdx;
                    const isPicked = activeItem.chosenIndex === optIdx;
                    const isWrongPick = isPicked && !isCorrectOpt;

                    let rowStyle = 'bg-slate-50/60 border-slate-200 text-slate-600';
                    let markerStyle = 'bg-slate-100 text-slate-600 border-slate-200';

                    if (isCorrectOpt) {
                      rowStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                      markerStyle = 'bg-emerald-700 text-white border-emerald-700';
                    } else if (isWrongPick) {
                      rowStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                      markerStyle = 'bg-rose-600 text-white border-rose-600';
                    }

                    const optHi = currentQuestion.optionsHi?.[optIdx];
                    const optEn = currentQuestion.optionsEn?.[optIdx];
                    const optUr = currentQuestion.optionsUr?.[optIdx];

                    return (
                      <div
                        key={optIdx}
                        className={`w-full min-h-[54px] p-3.5 rounded-xl border text-start flex items-start gap-3 ${rowStyle}`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg border text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${markerStyle} ${
                            isCurrentUrdu ? 'font-urdu text-sm' : ''
                          }`}
                        >
                          {isCurrentUrdu ? OPTION_LABELS_URDU[optIdx] : OPTION_LABELS_ENG[optIdx]}
                        </span>

                        <div className="flex-1 min-w-0">
                          {isCurrentUrdu ? (
                            <span className={`font-urdu font-medium block ${urduOptionClass}`}>
                              {optUr}
                            </span>
                          ) : isCurrentHindiOnly ? (
                            <span className="text-sm sm:text-[15px] font-medium leading-snug block pt-1">
                              {optHi}
                            </span>
                          ) : (
                            <div className="space-y-0.5 pt-0.5">
                              {(displayMedium === 'bilingual' || displayMedium === 'hi') &&
                                optHi && (
                                  <span className="text-sm sm:text-[15px] font-semibold leading-snug block">
                                    {optHi}
                                  </span>
                                )}
                              {(displayMedium === 'bilingual' || displayMedium === 'en') &&
                                optEn && (
                                  <span
                                    className={
                                      displayMedium === 'bilingual'
                                        ? 'text-xs sm:text-[13px] text-slate-600 leading-snug block'
                                        : 'text-sm sm:text-[15px] font-semibold leading-snug block'
                                    }
                                  >
                                    {optEn}
                                  </span>
                                )}
                            </div>
                          )}

                          {/* Explicit Inline Dual-Coded Choice Indicator */}
                          {isCorrectOpt && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-800 mt-1">
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>
                                {isPicked
                                  ? isUrdu
                                    ? 'آپ کا درست جواب'
                                    : isHindi
                                      ? 'आपका सही उत्तर'
                                      : 'Your Correct Answer'
                                  : isUrdu
                                    ? 'درست جواب'
                                    : isHindi
                                      ? 'सही उत्तर'
                                      : 'Correct Answer'}
                              </span>
                            </span>
                          )}
                          {isWrongPick && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-black text-rose-700 mt-1">
                              <X className="w-3.5 h-3.5 stroke-[3]" />
                              <span>
                                {isUrdu
                                  ? 'آپ کا غلط انتخاب'
                                  : isHindi
                                    ? 'आपका गलत उत्तर'
                                    : 'Your Selected Answer (Wrong)'}
                              </span>
                            </span>
                          )}
                        </div>

                        {isCorrectOpt && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-1" />
                        )}
                        {isWrongPick && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-1" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Immediate Full Detailed Explanation (Wikhya) Box */}
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-black">
                    {activeItem.status === 'correct' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="text-emerald-900">
                          {isUrdu
                            ? `درست جواب (${OPTION_LABELS_URDU[currentQuestion.correctIndex]}) — مکمل وضاحت`
                            : isHindi
                              ? `सही उत्तर (${OPTION_LABELS_ENG[currentQuestion.correctIndex]}) — विस्तृत व्याख्या`
                              : `Correct (${OPTION_LABELS_ENG[currentQuestion.correctIndex]}) — Detailed Explanation`}
                        </span>
                      </>
                    ) : activeItem.status === 'wrong' && activeItem.chosenIndex !== undefined ? (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span className="text-rose-800">
                          {isUrdu
                            ? `آپ کا انتخاب: ${isCurrentUrdu ? OPTION_LABELS_URDU[activeItem.chosenIndex] : OPTION_LABELS_ENG[activeItem.chosenIndex]} · درست جواب: ${isCurrentUrdu ? OPTION_LABELS_URDU[currentQuestion.correctIndex] : OPTION_LABELS_ENG[currentQuestion.correctIndex]} — مکمل وضاحت`
                            : isHindi
                              ? `आपका उत्तर: ${OPTION_LABELS_ENG[activeItem.chosenIndex]} · सही विकल्प: ${OPTION_LABELS_ENG[currentQuestion.correctIndex]} — विस्तृत व्याख्या`
                              : `Your Pick: ${OPTION_LABELS_ENG[activeItem.chosenIndex]} · Correct Answer: ${OPTION_LABELS_ENG[currentQuestion.correctIndex]} — Full Explanation`}
                        </span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-4 h-4 text-slate-700 shrink-0" />
                        <span className="text-slate-900">
                          {isUrdu
                            ? `چھوڑا گیا · درست جواب: ${isCurrentUrdu ? OPTION_LABELS_URDU[currentQuestion.correctIndex] : OPTION_LABELS_ENG[currentQuestion.correctIndex]} — مکمل وضاحت`
                            : isHindi
                              ? `छोड़ा गया · सही विकल्प: ${OPTION_LABELS_ENG[currentQuestion.correctIndex]} — विस्तृत व्याख्या`
                              : `Skipped · Correct Answer: ${OPTION_LABELS_ENG[currentQuestion.correctIndex]} — Full Explanation`}
                        </span>
                      </>
                    )}
                  </div>

                  {currentQuestion.wikhyaUr && (
                    <p dir="rtl" className={`font-urdu font-bold text-slate-900 ${urduOptionClass}`}>
                      <strong className="text-emerald-900 font-black">وضاحت: </strong>
                      {currentQuestion.wikhyaUr}
                    </p>
                  )}
                  <p dir="ltr" className="text-sm font-bold text-slate-900 leading-relaxed">
                    <strong className="text-emerald-900 font-black">व्याख्या: </strong>
                    {currentQuestion.wikhyaHi}
                  </p>
                  {currentQuestion.wikhyaEn && (
                    <p dir="ltr" className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                      <strong className="text-slate-900 font-black">Explanation: </strong>
                      {currentQuestion.wikhyaEn}
                    </p>
                  )}
                </div>

                {/* Desktop Bottom Prev / Next Bar */}
                <div className="hidden lg:flex pt-4 border-t border-slate-100 items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleGoPrev}
                    disabled={!prevTargetUid}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                    <span>{filterActionVerbPrev}</span>
                  </button>

                  <span className="text-xs font-bold text-slate-500 tabular-nums">
                    {activeQueuePos !== -1
                      ? `${activeQueuePos + 1} / ${stepQueue.length}`
                      : `${stripItems.length} Qs`}
                  </span>

                  <button
                    type="button"
                    onClick={handleGoNext}
                    disabled={!nextTargetUid}
                    className={`min-h-[44px] px-5 rounded-xl disabled:opacity-40 text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer ${
                      statusFilter === 'wrong'
                        ? 'bg-rose-600 hover:bg-rose-700'
                        : 'bg-emerald-700 hover:bg-emerald-800'
                    }`}
                  >
                    <span>{filterActionVerbNext}</span>
                    <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </article>
            </>
          )}
        </div>

        {/* RIGHT DESKTOP QUESTION PALETTE SIDEBAR (4 cols) */}
        <aside className="hidden lg:block lg:col-span-4 sticky top-44 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h3 className="text-xs font-black text-slate-900">
              {isUrdu
                ? 'سوالوں کی مکمل فہرست'
                : isHindi
                  ? 'प्रश्नों की संपूर्ण सूची'
                  : 'Complete Question Palette'}
            </h3>
            <span className="text-[11px] font-bold text-slate-500 tabular-nums">
              {stripItems.length} Qs
            </span>
          </div>
          {renderGridPaletteContent()}
        </aside>
      </div>

      {/* MOBILE STICKY BOTTOM DOCK (Prev Wrong · Grid Sheet · Next Wrong) */}
      <div
        dir={uiDir}
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-xl mx-auto grid grid-cols-3 gap-2 items-center">
          <button
            type="button"
            onClick={handleGoPrev}
            disabled={!prevTargetUid}
            className="min-h-[46px] px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] disabled:opacity-40 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            <span>{filterActionVerbPrev}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsGridSheetOpenMobile(true)}
            className="min-h-[46px] px-2.5 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-xs font-black text-slate-900 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums"
          >
            <Grid className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {activeQueuePos !== -1
                ? `${activeQueuePos + 1}/${stepQueue.length}`
                : `${stripItems.length} Qs`}
            </span>
          </button>

          <button
            type="button"
            onClick={handleGoNext}
            disabled={!nextTargetUid}
            className={`min-h-[46px] px-2.5 rounded-xl active:scale-[0.98] disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
              statusFilter === 'wrong'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            <span>{filterActionVerbNext}</span>
            <ArrowRight className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* MOBILE SLIDE-UP QUESTION GRID SHEET */}
      {isGridSheetOpenMobile && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end lg:hidden"
          onClick={() => setIsGridSheetOpenMobile(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[82vh] overflow-y-auto space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto" />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-black text-slate-900 truncate">
                  {isUrdu
                    ? 'سوالوں کی فہرست (سبز = درست، سرخ = غلط)'
                    : isHindi
                      ? 'प्रश्न सूची (हरा = सही, लाल = गलत)'
                      : 'Question Palette (Green = Correct, Red = Wrong)'}
                </div>
                <div className="text-[11px] font-semibold text-slate-500">
                  {isUrdu
                    ? 'کسی بھی سوال پر کلک کر کے فوراً اس کی وضاحت دیکھیں'
                    : isHindi
                      ? 'किसी भी प्रश्न पर क्लिक करके तुरंत उसकी व्याख्या देखें'
                      : 'Tap any question number to inspect its full explanation'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsGridSheetOpenMobile(false)}
                aria-label="Close palette"
                className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-slate-700" />
              </button>
            </div>

            {renderGridPaletteContent(() => setIsGridSheetOpenMobile(false))}
          </div>
        </div>
      )}
    </div>
  );
};
