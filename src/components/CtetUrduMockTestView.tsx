import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useMosque } from '../context/MosqueContext';
import { auth } from '../lib/firebase';
import {
  CTET_ALL_FULL_PAPERS,
  CTET_HARD_SST_PAPERS,
  CTET_LANGUAGE_PYQ_YEARS,
  CTET_SESSIONS,
  getCtetFullPapers,
  getCtetLanguagePyqPapers,
} from '../lib/ctet/examRegistry';
import {
  applyManualPause,
  applyManualResume,
  clearActiveCtetSession,
  computeWallClockState,
  createActiveCtetSession,
  CtetActiveSessionSnapshot,
  loadActiveCtetSession,
  saveActiveCtetSession,
} from '../lib/ctet/sessionStorage';
import {
  CtetSavedAttemptRecord,
  hydrateDurableCtetAttempts,
  listScopedAttemptsSorted,
  loadScopedAttempts,
  mergeAttemptMaps,
  resolveCtetProgressScopeKey,
  saveScopedPaperAttempt,
  syncPaperAttemptToCloud,
} from '../lib/ctet/progressStorage';
import {
  CtetExamYear,
  CtetFullPaper,
  CtetFullPassage,
  CtetFullQuestion,
  CtetLanguageOrder,
  CtetLanguagePyqType,
  CtetSectionDef,
  CtetSectionId,
  CtetStream,
} from '../lib/ctet/types';
import { ReadingFontSize } from './FazailAmaalReader';
import { openShareUrl } from '../lib/shareHelper';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Eraser,
  Flag,
  FolderOpen,
  GraduationCap,
  Grid,
  History,
  Languages,
  Pause,
  Play,
  RotateCcw,
  Share2,
  ShieldCheck,
  Type,
  X,
  XCircle,
} from 'lucide-react';
import {
  CtetReviewAttemptEntry,
  CtetSolutionReviewView,
  ReviewScope,
  ReviewStatusFilter,
} from './CtetSolutionReviewView';

type ViewPhase = 'lobby' | 'instructions' | 'exam' | 'result' | 'review';
type ExamMode = 'timed_cbt' | 'practice';
type DisplayMedium = 'bilingual' | 'hi' | 'en';

interface PendingTestStart {
  paper: CtetFullPaper;
  mode: ExamMode;
  startAtIndex: number;
  returnPhase: 'lobby' | 'result' | 'review';
}
type CtetRootFolder = null | 'urdu_hindi_pyq' | 'hard_sst' | '2026' | '2024';
type CtetPaperFolder = null | 1 | 2;
type Paper2StreamFilter = 'all' | 'sst' | 'math_science';
type LangPyqFormatFilter = 'all' | CtetLanguagePyqType;
type LangPyqYearFilter = 'all' | CtetExamYear;

interface SectionScoreItem {
  sectionId: CtetSectionId;
  label: string;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
}

const FONT_STORAGE_KEY = 'ctet_urdu_font_size_v1';
const MEDIUM_STORAGE_KEY = 'ctet_display_medium_v1';
const LANGUAGE_ORDER_STORAGE_KEY = 'ctet_lang_order_v1';

const OPTION_LABELS_ENG = ['A', 'B', 'C', 'D'];
const OPTION_LABELS_URDU = ['الف', 'ب', 'ج', 'د'];

function loadFontSize(): ReadingFontSize {
  try {
    const val = localStorage.getItem(FONT_STORAGE_KEY);
    if (val === 'medium' || val === 'large' || val === 'xlarge') return val;
  } catch {
    // ignore
  }
  return 'large';
}

function loadDisplayMedium(): DisplayMedium {
  try {
    const val = localStorage.getItem(MEDIUM_STORAGE_KEY);
    if (val === 'bilingual' || val === 'hi' || val === 'en') return val;
  } catch {
    // ignore
  }
  return 'bilingual';
}

function loadLanguageOrder(): CtetLanguageOrder {
  try {
    const val = localStorage.getItem(LANGUAGE_ORDER_STORAGE_KEY);
    if (val === 'ur_hi' || val === 'hi_ur') return val;
  } catch {
    // ignore
  }
  return 'ur_hi';
}

function formatClockHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getSectionLabel(sec: CtetSectionDef, language: string): string {
  if (language === 'ur') return sec.labelUr;
  if (language === 'hi') return sec.labelHi;
  return sec.labelEn;
}

function formatDurationPhrase(minutes: number, isUrdu: boolean, isHindi: boolean): string {
  if (minutes === 150) {
    return isUrdu
      ? '150 منٹ (2 گھنٹے 30 منٹ)'
      : isHindi
        ? '150 मिनट (2 घंटे 30 मिनट)'
        : '150 minutes (2 hours 30 minutes)';
  }
  if (minutes === 60) {
    return isUrdu
      ? '60 منٹ (1 گھنٹہ)'
      : isHindi
        ? '60 मिनट (1 घंटा)'
        : '60 minutes (1 hour)';
  }
  return isUrdu
    ? `${minutes} منٹ`
    : isHindi
      ? `${minutes} मिनट`
      : `${minutes} minutes`;
}

interface CtetUrduMockTestViewProps {
  registerBackHandler?: (handler: (() => boolean) | null) => void;
  onPushHistory?: (tag: string) => void;
}

export const CtetUrduMockTestView: React.FC<CtetUrduMockTestViewProps> = ({
  registerBackHandler,
  onPushHistory,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const uiDir = isUrdu ? 'rtl' : 'ltr';

  const allPapersPool: CtetFullPaper[] = useMemo(
    () => [
      ...CTET_HARD_SST_PAPERS,
      ...getCtetFullPapers('ur_hi'),
      ...getCtetFullPapers('hi_ur'),
      ...getCtetLanguagePyqPapers('ur_hi'),
      ...getCtetLanguagePyqPapers('hi_ur'),
    ],
    []
  );

  // Strict User + Device identity scope (fresh for every new user & every new device)
  const [progressScopeKey, setProgressScopeKey] = useState<string>(() =>
    resolveCtetProgressScopeKey(auth.currentUser?.uid)
  );
  const progressScopeKeyRef = useRef<string>(progressScopeKey);

  // Synchronously inspect localStorage once on mount strictly for THIS user + device scope
  const initialRestore = useMemo(() => {
    const bootScope = resolveCtetProgressScopeKey(auth.currentUser?.uid);
    const saved = loadActiveCtetSession(bootScope);
    if (!saved) return null;
    const matchedPaper = allPapersPool.find((p) => p.id === saved.paperId);
    if (!matchedPaper) {
      clearActiveCtetSession(bootScope);
      return null;
    }
    const clampedIndex = Math.min(
      Math.max(0, saved.currentIndex),
      Math.max(0, matchedPaper.questions.length - 1)
    );
    const normalizedSnap: CtetActiveSessionSnapshot = {
      ...saved,
      currentIndex: clampedIndex,
      visited: { [clampedIndex]: true, ...saved.visited },
    };
    const clock = computeWallClockState(normalizedSnap, Date.now());
    return { snapshot: normalizedSnap, paper: matchedPaper, clock };
  }, [allPapersPool]);

  // Lobby & preferences state
  const [viewPhase, setViewPhase] = useState<ViewPhase>(() =>
    initialRestore && !initialRestore.clock.isExpired ? 'exam' : 'lobby'
  );
  const [selectedRootFolder, setSelectedRootFolder] = useState<CtetRootFolder>(null);
  const [selectedPaperFolder, setSelectedPaperFolder] = useState<CtetPaperFolder>(null);
  const [paper2StreamFilter, setPaper2StreamFilter] = useState<Paper2StreamFilter>('all');
  const [langPyqFormatFilter, setLangPyqFormatFilter] = useState<LangPyqFormatFilter>('all');
  const [langPyqYearFilter, setLangPyqYearFilter] = useState<LangPyqYearFilter>('all');
  const [selectedMode, setSelectedMode] = useState<ExamMode>(
    () => initialRestore?.snapshot.mode || 'timed_cbt'
  );
  const [displayMedium, setDisplayMedium] = useState<DisplayMedium>(loadDisplayMedium);
  const [languageOrder, setLanguageOrder] = useState<CtetLanguageOrder>(
    () => initialRestore?.snapshot.languageOrder || loadLanguageOrder()
  );
  const [urduFontSize, setUrduFontSize] = useState<ReadingFontSize>(loadFontSize);
  const [attemptsByPaper, setAttemptsByPaper] = useState<Record<string, CtetSavedAttemptRecord>>(() =>
    loadScopedAttempts(resolveCtetProgressScopeKey(auth.currentUser?.uid))
  );
  const attempts = useMemo(() => listScopedAttemptsSorted(attemptsByPaper), [attemptsByPaper]);

  // Active exam state (auto-restored from localStorage when unsubmitted)
  const [activePaperId, setActivePaperId] = useState<string>(
    () => initialRestore?.paper.id || CTET_ALL_FULL_PAPERS[0].id
  );
  const [currentIndex, setCurrentIndex] = useState<number>(
    () => initialRestore?.snapshot.currentIndex || 0
  );
  const [answers, setAnswers] = useState<Record<number, number>>(
    () => initialRestore?.snapshot.answers || {}
  );
  const [visited, setVisited] = useState<Record<number, boolean>>(
    () => initialRestore?.snapshot.visited || { 0: true }
  );
  const [markedForReview, setMarkedForReview] = useState<Record<number, boolean>>(
    () => initialRestore?.snapshot.markedForReview || {}
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    () => initialRestore?.clock.remainingSeconds ?? 150 * 60
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(
    () => initialRestore?.clock.elapsedSeconds ?? 0
  );
  const [isPaused, setIsPaused] = useState<boolean>(
    () => initialRestore?.snapshot.pausedAtMs !== null && Boolean(initialRestore)
  );
  const [showPassage, setShowPassage] = useState<boolean>(true);
  const [paletteScope, setPaletteScope] = useState<'section' | 'all'>('section');
  const [isPaletteOpenMobile, setIsPaletteOpenMobile] = useState<boolean>(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState<boolean>(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [pendingStart, setPendingStart] = useState<PendingTestStart | null>(null);
  const [rulesAccepted, setRulesAccepted] = useState<boolean>(false);
  const [restoredNotice, setRestoredNotice] = useState<boolean>(
    () => Boolean(initialRestore && !initialRestore.clock.isExpired)
  );
  const [wasAutoSubmitted, setWasAutoSubmitted] = useState<boolean>(false);

  // Refs for wall-clock deadline engine, synchronous sleep-flush, and idempotent auto-submit
  const activeSessionRef = useRef<CtetActiveSessionSnapshot | null>(
    initialRestore?.snapshot ?? null
  );
  const answersRef = useRef<Record<number, number>>(answers);
  const hasFinalizedRef = useRef<boolean>(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Result Review state
  const [reviewSectionFilter, setReviewSectionFilter] = useState<'all' | CtetSectionId>('all');
  const [reviewStatusFilter, setReviewStatusFilter] = useState<ReviewStatusFilter>('all');
  const [expandedReviewPassages, setExpandedReviewPassages] = useState<Record<string, boolean>>({});

  // Test-Like Solution & Wrong Answers Review Workspace state
  const [reviewOrigin, setReviewOrigin] = useState<'lobby' | 'result'>('result');
  const [reviewScope, setReviewScope] = useState<ReviewScope>('single_paper');
  const [reviewLaunchStatus, setReviewLaunchStatus] = useState<ReviewStatusFilter>('wrong');
  const [reviewLaunchSubject, setReviewLaunchSubject] = useState<string>('all');
  const [reviewInstanceKey, setReviewInstanceKey] = useState<number>(0);
  const [isReviewPaletteOpenMobile, setIsReviewPaletteOpenMobile] = useState<boolean>(false);
  const [reviewPaletteCloseSignal, setReviewPaletteCloseSignal] = useState<number>(0);

  const lobbyPapers: CtetFullPaper[] = useMemo(
    () => getCtetFullPapers(languageOrder),
    [languageOrder]
  );

  const languagePyqPapers: CtetFullPaper[] = useMemo(
    () => getCtetLanguagePyqPapers(languageOrder),
    [languageOrder]
  );

  const activePaper: CtetFullPaper = useMemo(
    () => allPapersPool.find((p) => p.id === activePaperId) || lobbyPapers[0],
    [allPapersPool, activePaperId, lobbyPapers]
  );

  const currentQuestion: CtetFullQuestion = activePaper.questions[currentIndex] || activePaper.questions[0];

  const activeSection: CtetSectionDef = useMemo(() => {
    return (
      activePaper.sections.find((s) => currentIndex >= s.startIndex && currentIndex <= s.endIndex) ||
      activePaper.sections[0]
    );
  }, [activePaper, currentIndex]);

  const currentPassage: CtetFullPassage | null = currentQuestion.passageId
    ? activePaper.passages[currentQuestion.passageId] || null
    : null;

  useEffect(() => {
    try {
      localStorage.setItem(FONT_STORAGE_KEY, urduFontSize);
    } catch {
      // ignore
    }
  }, [urduFontSize]);

  useEffect(() => {
    try {
      localStorage.setItem(MEDIUM_STORAGE_KEY, displayMedium);
    } catch {
      // ignore
    }
  }, [displayMedium]);

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_ORDER_STORAGE_KEY, languageOrder);
    } catch {
      // ignore
    }
  }, [languageOrder]);

  // Compute complete 150-Q and per-section score breakdown
  const computeScoreSummary = useCallback(
    (paper: CtetFullPaper, ansMap: Record<number, number>) => {
      let correct = 0;
      let wrong = 0;
      let skipped = 0;

      const sectionScores: SectionScoreItem[] = paper.sections.map((sec) => {
        let sCorrect = 0;
        let sWrong = 0;
        let sSkipped = 0;
        for (let idx = sec.startIndex; idx <= sec.endIndex; idx++) {
          const q = paper.questions[idx];
          if (!q) continue;
          const chosen = ansMap[idx];
          if (chosen === undefined) {
            sSkipped++;
            skipped++;
          } else if (chosen === q.correctIndex) {
            sCorrect++;
            correct++;
          } else {
            sWrong++;
            wrong++;
          }
        }
        return {
          sectionId: sec.id,
          label: getSectionLabel(sec, language),
          total: sec.count,
          correct: sCorrect,
          wrong: sWrong,
          skipped: sSkipped,
        };
      });

      const total = paper.questions.length;
      const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
      const qualifiedGeneral = correct >= paper.passMarksGeneral;
      const qualifiedReserved = correct >= paper.passMarksReserved;

      return {
        correct,
        wrong,
        skipped,
        total,
        percentage,
        qualifiedGeneral,
        qualifiedReserved,
        sectionScores,
      };
    },
    [language]
  );

  const finalizeExam = useCallback(
    (
      timeUsed: number,
      autoSubmitted = false,
      overridePaper?: CtetFullPaper,
      overrideAnswers?: Record<number, number>,
      overrideMode?: ExamMode
    ) => {
      if (hasFinalizedRef.current) return;
      hasFinalizedRef.current = true;

      const paperToGrade = overridePaper || activePaper;
      const answersToGrade = overrideAnswers || answersRef.current;
      const modeToRecord = overrideMode || selectedMode;

      const scope = progressScopeKeyRef.current;

      // Immediately clear active localStorage session for THIS user + device so completed exam never auto-resumes
      activeSessionRef.current = null;
      clearActiveCtetSession(scope);

      const summary = computeScoreSummary(paperToGrade, answersToGrade);
      const record: CtetSavedAttemptRecord = {
        id: `att_${Date.now()}`,
        paperId: paperToGrade.id,
        examYear: paperToGrade.examYear,
        sessionName: paperToGrade.sessionNameEn,
        classLevel: paperToGrade.classLevelEn,
        stream: paperToGrade.stream,
        languageOrder: paperToGrade.languageOrder,
        languagePairLabel: paperToGrade.languagePairLabelEn,
        mode: modeToRecord,
        score: summary.correct,
        total: summary.total,
        correct: summary.correct,
        wrong: summary.wrong,
        skipped: summary.skipped,
        timeTakenSeconds: timeUsed,
        completedAt: new Date().toISOString(),
        autoSubmitted,
        answers: { ...answersToGrade },
      };
      const updatedMap = saveScopedPaperAttempt(scope, record);
      setAttemptsByPaper(updatedMap);
      // Immediately back up the submitted result to Cloud Firestore for signed-in users
      void syncPaperAttemptToCloud(auth.currentUser?.uid, record);
      setWasAutoSubmitted(autoSubmitted);
      setRestoredNotice(false);
      setIsPaused(false);
      setShowSubmitConfirm(false);
      setShowCancelConfirm(false);
      setIsPaletteOpenMobile(false);
      setReviewSectionFilter('all');
      setReviewStatusFilter('all');
      setReviewOrigin('lobby');
      setReviewScope('single_paper');
      setReviewLaunchStatus('all');
      setReviewLaunchSubject('all');
      setReviewInstanceKey((k) => k + 1);
      setIsReviewPaletteOpenMobile(false);
      setViewPhase('review');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activePaper, computeScoreSummary, selectedMode]
  );

  // Hydrate saved test results from IndexedDB + Cloud Firestore on mount & auth transitions
  // so submitted results survive app updates, service worker refreshes, and cache clears
  useEffect(() => {
    let cancelled = false;
    const runHydration = (scope: string, uid?: string | null) => {
      void hydrateDurableCtetAttempts(scope, uid).then((hydrated) => {
        if (cancelled) return;
        if (scope !== progressScopeKeyRef.current) return;
        setAttemptsByPaper((prev) => mergeAttemptMaps(prev, hydrated));
      });
    };

    // Hydrate immediately for initial boot scope
    runHydration(progressScopeKeyRef.current, auth.currentUser?.uid);

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      const nextScope = resolveCtetProgressScopeKey(fbUser?.uid);
      if (nextScope === progressScopeKeyRef.current) {
        runHydration(nextScope, fbUser?.uid);
        return;
      }

      progressScopeKeyRef.current = nextScope;
      setProgressScopeKey(nextScope);
      setAttemptsByPaper(loadScopedAttempts(nextScope));
      runHydration(nextScope, fbUser?.uid);

      // Isolate active exam sessions strictly per user + device
      const scopedActive = loadActiveCtetSession(nextScope);
      if (scopedActive) {
        const matchedPaper = allPapersPool.find((p) => p.id === scopedActive.paperId);
        if (matchedPaper) {
          const clampedIdx = Math.min(
            Math.max(0, scopedActive.currentIndex),
            Math.max(0, matchedPaper.questions.length - 1)
          );
          const normSnap: CtetActiveSessionSnapshot = {
            ...scopedActive,
            currentIndex: clampedIdx,
            visited: { [clampedIdx]: true, ...scopedActive.visited },
          };
          const clock = computeWallClockState(normSnap, Date.now());
          if (!clock.isExpired) {
            activeSessionRef.current = normSnap;
            hasFinalizedRef.current = false;
            setActivePaperId(matchedPaper.id);
            setLanguageOrder(normSnap.languageOrder);
            setSelectedMode(normSnap.mode);
            setCurrentIndex(clampedIdx);
            setAnswers(normSnap.answers);
            setVisited(normSnap.visited);
            setMarkedForReview(normSnap.markedForReview);
            setRemainingSeconds(clock.remainingSeconds);
            setElapsedSeconds(clock.elapsedSeconds);
            setIsPaused(normSnap.pausedAtMs !== null);
            setRestoredNotice(true);
            setViewPhase('exam');
            return;
          }
          clearActiveCtetSession(nextScope);
        }
      }

      // New user / different account with no active session -> clean fresh lobby state
      activeSessionRef.current = null;
      hasFinalizedRef.current = false;
      setRestoredNotice(false);
      setWasAutoSubmitted(false);
      setIsPaused(false);
      setShowSubmitConfirm(false);
      setShowCancelConfirm(false);
      setPendingStart(null);
      setAnswers({});
      setVisited({ 0: true });
      setMarkedForReview({});
      setCurrentIndex(0);
      setElapsedSeconds(0);
      setViewPhase('lobby');
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [allPapersPool]);

  // Handle mount-time restoration: push history if resumed, or auto-submit immediately if timer expired during sleep
  const mountHandledRef = useRef<boolean>(false);
  useEffect(() => {
    if (mountHandledRef.current || !initialRestore) return;
    mountHandledRef.current = true;

    if (initialRestore.clock.isExpired) {
      finalizeExam(
        initialRestore.snapshot.totalDurationSeconds,
        true,
        initialRestore.paper,
        initialRestore.snapshot.answers,
        initialRestore.snapshot.mode
      );
    } else {
      onPushHistory?.('ctet_exam');
    }
  }, [initialRestore, finalizeExam, onPushHistory]);

  // Persist every progress mutation immediately to localStorage while exam is unsubmitted
  const persistCurrentSession = useCallback(
    (overrides?: Partial<CtetActiveSessionSnapshot>) => {
      const base = activeSessionRef.current;
      if (!base || hasFinalizedRef.current) return;
      const now = Date.now();
      const clock = computeWallClockState(base, now);
      const updated: CtetActiveSessionSnapshot = {
        ...base,
        currentIndex,
        answers,
        visited,
        markedForReview,
        savedElapsedSeconds: clock.elapsedSeconds,
        lastSavedAtMs: now,
        ...overrides,
      };
      activeSessionRef.current = updated;
      saveActiveCtetSession(updated, progressScopeKeyRef.current);
    },
    [currentIndex, answers, visited, markedForReview]
  );

  useEffect(() => {
    if (viewPhase !== 'exam') return;
    persistCurrentSession();
  }, [viewPhase, currentIndex, answers, visited, markedForReview, persistCurrentSession]);

  // Wall-clock background timer + wake-from-sleep / visibility / pageshow sync + background auto-submit
  useEffect(() => {
    if (viewPhase !== 'exam') return;

    const syncClock = () => {
      const snap = activeSessionRef.current;
      if (!snap || hasFinalizedRef.current) return;
      const clock = computeWallClockState(snap, Date.now());
      setRemainingSeconds(clock.remainingSeconds);
      setElapsedSeconds(clock.elapsedSeconds);
      if (clock.isExpired) {
        finalizeExam(snap.totalDurationSeconds, true);
      }
    };

    const flushBeforeSleep = () => {
      persistCurrentSession();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushBeforeSleep();
      } else {
        syncClock();
      }
    };

    syncClock();
    const intervalId = window.setInterval(syncClock, 1000);

    // Direct deadline timeout ensures auto-submit fires even if tab stays backgrounded
    let expiryTimeoutId: number | null = null;
    const currentSnap = activeSessionRef.current;
    if (
      currentSnap &&
      currentSnap.mode === 'timed_cbt' &&
      currentSnap.pausedAtMs === null
    ) {
      const msUntilExpiry = Math.max(0, currentSnap.endTimeMs - Date.now());
      expiryTimeoutId = window.setTimeout(syncClock, msUntilExpiry + 60);
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', syncClock);
    window.addEventListener('pageshow', syncClock);
    window.addEventListener('pagehide', flushBeforeSleep);
    window.addEventListener('beforeunload', flushBeforeSleep);

    return () => {
      window.clearInterval(intervalId);
      if (expiryTimeoutId !== null) window.clearTimeout(expiryTimeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', syncClock);
      window.removeEventListener('pageshow', syncClock);
      window.removeEventListener('pagehide', flushBeforeSleep);
      window.removeEventListener('beforeunload', flushBeforeSleep);
    };
  }, [viewPhase, isPaused, finalizeExam, persistCurrentSession]);

  const handleTogglePause = () => {
    const snap = activeSessionRef.current;
    if (!snap) return;
    const now = Date.now();
    const nextSnap = snap.pausedAtMs === null ? applyManualPause(snap, now) : applyManualResume(snap, now);
    activeSessionRef.current = nextSnap;
    saveActiveCtetSession(nextSnap, progressScopeKeyRef.current);
    const clock = computeWallClockState(nextSnap, now);
    setIsPaused(nextSnap.pausedAtMs !== null);
    setRemainingSeconds(clock.remainingSeconds);
    setElapsedSeconds(clock.elapsedSeconds);
  };

  const handleResumeExam = () => {
    const snap = activeSessionRef.current;
    if (!snap || snap.pausedAtMs === null) {
      setIsPaused(false);
      return;
    }
    const now = Date.now();
    const nextSnap = applyManualResume(snap, now);
    activeSessionRef.current = nextSnap;
    saveActiveCtetSession(nextSnap, progressScopeKeyRef.current);
    const clock = computeWallClockState(nextSnap, now);
    setIsPaused(false);
    setRemainingSeconds(clock.remainingSeconds);
    setElapsedSeconds(clock.elapsedSeconds);
  };

  const openSavedResult = useCallback(
    (paper: CtetFullPaper, record: CtetSavedAttemptRecord) => {
      activeSessionRef.current = null;
      hasFinalizedRef.current = true;
      setActivePaperId(paper.id);
      setLanguageOrder(paper.languageOrder);
      setSelectedMode(record.mode);
      setAnswers(record.answers || {});
      setElapsedSeconds(record.timeTakenSeconds || 0);
      setWasAutoSubmitted(Boolean(record.autoSubmitted));
      setRestoredNotice(false);
      setIsPaused(false);
      setShowSubmitConfirm(false);
      setShowCancelConfirm(false);
      setIsPaletteOpenMobile(false);
      setReviewSectionFilter('all');
      setReviewStatusFilter('all');
      setExpandedReviewPassages({});
      setReviewOrigin('lobby');
      setReviewScope('single_paper');
      setReviewLaunchStatus('all');
      setReviewLaunchSubject('all');
      setReviewInstanceKey((k) => k + 1);
      setIsReviewPaletteOpenMobile(false);
      setViewPhase('review');
      onPushHistory?.('ctet_result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [onPushHistory]
  );

  const openPreTestInstructions = (
    paper: CtetFullPaper,
    mode: ExamMode,
    startAtIndex = 0,
    returnPhase: 'lobby' | 'result' | 'review' = 'lobby'
  ) => {
    setPendingStart({ paper, mode, startAtIndex, returnPhase });
    setRulesAccepted(false);
    setViewPhase('instructions');
    onPushHistory?.('ctet_instructions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelInstructions = useCallback(() => {
    const targetPhase = pendingStart?.returnPhase ?? 'lobby';
    setPendingStart(null);
    setRulesAccepted(false);
    setViewPhase(targetPhase);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pendingStart]);

  const handleOpenRootFolder = useCallback(
    (folder: 'urdu_hindi_pyq' | 'hard_sst' | '2026' | '2024') => {
      setSelectedRootFolder(folder);
      setSelectedPaperFolder(null);
      setPaper2StreamFilter('all');
      setLangPyqFormatFilter('all');
      setLangPyqYearFilter('all');
      onPushHistory?.('ctet_folder');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [onPushHistory]
  );

  const handleOpenPaperFolder = useCallback(
    (paperNum: 1 | 2) => {
      setSelectedPaperFolder(paperNum);
      setPaper2StreamFilter('all');
      setLangPyqFormatFilter('all');
      setLangPyqYearFilter('all');
      onPushHistory?.('ctet_paper_folder');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [onPushHistory]
  );

  const handleStepBackFolder = useCallback(() => {
    if (selectedPaperFolder !== null) {
      setSelectedPaperFolder(null);
      setPaper2StreamFilter('all');
      setLangPyqFormatFilter('all');
      setLangPyqYearFilter('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (selectedRootFolder !== null) {
      setSelectedRootFolder(null);
      setPaper2StreamFilter('all');
      setLangPyqFormatFilter('all');
      setLangPyqYearFilter('all');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedPaperFolder, selectedRootFolder]);

  // Register hardware/mobile Back button & Header Back interceptor for CTET sub-views & folders
  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(() => {
      if (showSubmitConfirm) {
        setShowSubmitConfirm(false);
        return true;
      }
      if (showCancelConfirm) {
        setShowCancelConfirm(false);
        return true;
      }
      if (isPaletteOpenMobile) {
        setIsPaletteOpenMobile(false);
        return true;
      }
      if (viewPhase === 'instructions') {
        handleCancelInstructions();
        return true;
      }
      if (viewPhase === 'exam') {
        setShowCancelConfirm(true);
        return true;
      }
      if (viewPhase === 'review') {
        if (isReviewPaletteOpenMobile) {
          setReviewPaletteCloseSignal((n) => n + 1);
          return true;
        }
        setViewPhase(reviewOrigin);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (viewPhase === 'result') {
        setViewPhase('lobby');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }
      if (viewPhase === 'lobby') {
        if (selectedPaperFolder !== null) {
          setSelectedPaperFolder(null);
          setPaper2StreamFilter('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return true;
        }
        if (selectedRootFolder !== null) {
          setSelectedRootFolder(null);
          setPaper2StreamFilter('all');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return true;
        }
      }
      return false;
    });
    return () => {
      registerBackHandler(null);
    };
  }, [
    registerBackHandler,
    viewPhase,
    reviewOrigin,
    isReviewPaletteOpenMobile,
    selectedRootFolder,
    selectedPaperFolder,
    showSubmitConfirm,
    showCancelConfirm,
    isPaletteOpenMobile,
    handleCancelInstructions,
  ]);

  // Dismiss open modals or mobile palette sheet on Escape key
  useEffect(() => {
    if (!showSubmitConfirm && !showCancelConfirm && !isPaletteOpenMobile) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (showSubmitConfirm) {
        setShowSubmitConfirm(false);
      } else if (showCancelConfirm) {
        setShowCancelConfirm(false);
      } else if (isPaletteOpenMobile) {
        setIsPaletteOpenMobile(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSubmitConfirm, showCancelConfirm, isPaletteOpenMobile]);

  const handleConfirmCancelTest = () => {
    activeSessionRef.current = null;
    clearActiveCtetSession(progressScopeKeyRef.current);
    hasFinalizedRef.current = false;
    setRestoredNotice(false);
    setWasAutoSubmitted(false);
    setShowCancelConfirm(false);
    setShowSubmitConfirm(false);
    setIsPaletteOpenMobile(false);
    setIsPaused(false);
    setAnswers({});
    setVisited({ 0: true });
    setMarkedForReview({});
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setViewPhase('lobby');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startTest = (paper: CtetFullPaper, mode: ExamMode, startAtIndex = 0) => {
    const freshSession = createActiveCtetSession({
      paperId: paper.id,
      languageOrder: paper.languageOrder,
      mode,
      startAtIndex,
      durationMinutes: paper.durationMinutes,
    });
    hasFinalizedRef.current = false;
    activeSessionRef.current = freshSession;
    saveActiveCtetSession(freshSession, progressScopeKeyRef.current);

    setActivePaperId(paper.id);
    setLanguageOrder(paper.languageOrder);
    setSelectedMode(mode);
    setCurrentIndex(startAtIndex);
    setAnswers({});
    setVisited({ [startAtIndex]: true });
    setMarkedForReview({});
    setRemainingSeconds(paper.durationMinutes * 60);
    setElapsedSeconds(0);
    setIsPaused(false);
    setRestoredNotice(false);
    setWasAutoSubmitted(false);
    setShowPassage(true);
    setPaletteScope('section');
    setIsPaletteOpenMobile(false);
    setShowSubmitConfirm(false);
    setShowCancelConfirm(false);
    setExpandedReviewPassages({});
    setViewPhase('exam');
    onPushHistory?.('ctet_exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmStartFromInstructions = () => {
    if (!pendingStart || !rulesAccepted) return;
    const { paper, mode, startAtIndex } = pendingStart;
    setPendingStart(null);
    setRulesAccepted(false);
    startTest(paper, mode, startAtIndex);
  };

  const jumpToQuestion = (idx: number) => {
    if (idx < 0 || idx >= activePaper.questions.length) return;
    setCurrentIndex(idx);
    setVisited((prev) => ({ ...prev, [idx]: true }));
    setIsPaletteOpenMobile(false);
  };

  const handleSelectOption = (optionIdx: number) => {
    // In practice mode, lock once answered so learner gets authentic immediate feedback
    if (selectedMode === 'practice' && answers[currentIndex] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIdx }));
    setVisited((prev) => ({ ...prev, [currentIndex]: true }));
  };

  const handleClearResponse = () => {
    if (selectedMode === 'practice') return;
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentIndex];
      return next;
    });
  };

  const handleToggleMarkReview = () => {
    setMarkedForReview((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }));
  };

  const handleSaveAndNext = () => {
    if (currentIndex < activePaper.questions.length - 1) {
      jumpToQuestion(currentIndex + 1);
    } else {
      setShowSubmitConfirm(true);
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) jumpToQuestion(currentIndex - 1);
  };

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

  // Palette status counts across all 150 questions
  const paletteStats = useMemo(() => {
    let answeredCount = 0;
    let markedOnlyCount = 0;
    let answeredAndMarkedCount = 0;
    let notAnsweredCount = 0;
    let notVisitedCount = 0;

    for (let i = 0; i < activePaper.questions.length; i++) {
      const hasAns = answers[i] !== undefined;
      const isMarked = !!markedForReview[i];
      const isVis = !!visited[i];
      if (hasAns && isMarked) answeredAndMarkedCount++;
      else if (hasAns) answeredCount++;
      else if (isMarked) markedOnlyCount++;
      else if (isVis) notAnsweredCount++;
      else notVisitedCount++;
    }

    return {
      answeredCount,
      markedOnlyCount,
      answeredAndMarkedCount,
      notAnsweredCount,
      notVisitedCount,
      totalAnswered: answeredCount + answeredAndMarkedCount,
    };
  }, [activePaper.questions.length, answers, markedForReview, visited]);

  const sectionAnsweredCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const sec of activePaper.sections) {
      let count = 0;
      for (let i = sec.startIndex; i <= sec.endIndex; i++) {
        if (answers[i] !== undefined) count++;
      }
      map[sec.id] = count;
    }
    return map;
  }, [activePaper.sections, answers]);

  const getQuestionStatusStyle = (idx: number, isCurrent: boolean) => {
    const hasAns = answers[idx] !== undefined;
    const isMarked = !!markedForReview[idx];
    const isVis = !!visited[idx];
    const ring = isCurrent ? 'ring-2 ring-slate-900 ring-offset-1 font-black' : '';

    if (hasAns && isMarked) return `bg-indigo-600 text-white border-indigo-700 ${ring}`;
    if (hasAns) return `bg-emerald-600 text-white border-emerald-700 ${ring}`;
    if (isMarked) return `bg-amber-500 text-white border-amber-600 ${ring}`;
    if (isVis) return `bg-rose-50 text-rose-700 border-rose-300 ${ring}`;
    return `bg-white text-slate-600 border-slate-200 hover:border-slate-400 ${ring}`;
  };

  // Lobby filtered papers grouped by session for active Year -> Paper 1/2 sub-folder
  const filteredSessionsWithPapers = useMemo(() => {
    if (selectedRootFolder !== '2026' && selectedRootFolder !== '2024') return [];
    if (selectedPaperFolder === null) return [];
    const targetYear = Number(selectedRootFolder);
    return CTET_SESSIONS.map((session) => {
      const papers = lobbyPapers.filter((p) => {
        if (p.sessionKey !== session.key) return false;
        if (p.examYear !== targetYear) return false;
        if (p.paperNumber !== selectedPaperFolder) return false;
        if (
          selectedPaperFolder === 2 &&
          paper2StreamFilter !== 'all' &&
          p.stream !== paper2StreamFilter
        ) {
          return false;
        }
        return true;
      });
      return { session, papers };
    }).filter((group) => group.papers.length > 0);
  }, [lobbyPapers, selectedRootFolder, selectedPaperFolder, paper2StreamFilter]);

  // Filtered Urdu–Hindi PYQ papers (2019–2026) grouped by exam year for active Paper 1/2 sub-folder
  const filteredLanguagePyqByYear = useMemo(() => {
    if (selectedRootFolder !== 'urdu_hindi_pyq' || selectedPaperFolder === null) return [];
    return CTET_LANGUAGE_PYQ_YEARS.map((year) => {
      if (langPyqYearFilter !== 'all' && year !== langPyqYearFilter) {
        return { year, papers: [] as CtetFullPaper[] };
      }
      const papers = languagePyqPapers.filter((p) => {
        if (p.paperNumber !== selectedPaperFolder) return false;
        if (p.examYear !== year) return false;
        if (langPyqFormatFilter !== 'all' && p.languagePyqType !== langPyqFormatFilter) {
          return false;
        }
        return true;
      });
      return { year, papers };
    }).filter((group) => group.papers.length > 0);
  }, [
    languagePyqPapers,
    selectedRootFolder,
    selectedPaperFolder,
    langPyqFormatFilter,
    langPyqYearFilter,
  ]);

  const latestAttemptByPaper = attemptsByPaper;

  const openSinglePaperReview = useCallback(
    (initialStatus: ReviewStatusFilter = 'wrong', initialSubject = 'all') => {
      setReviewOrigin('lobby');
      setReviewScope('single_paper');
      setReviewLaunchStatus(initialStatus);
      setReviewLaunchSubject(initialSubject);
      setReviewInstanceKey((k) => k + 1);
      setIsReviewPaletteOpenMobile(false);
      setViewPhase('review');
      onPushHistory?.('ctet_review');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [onPushHistory]
  );

  const resultSummary = useMemo(
    () => computeScoreSummary(activePaper, answers),
    [activePaper, answers, computeScoreSummary]
  );

  const filteredReviewItems = useMemo(() => {
    return activePaper.questions
      .map((q, idx) => ({ q, idx, chosen: answers[idx] }))
      .filter(({ q, chosen }) => {
        if (reviewSectionFilter !== 'all' && q.sectionId !== reviewSectionFilter) return false;
        if (reviewStatusFilter === 'correct') return chosen !== undefined && chosen === q.correctIndex;
        if (reviewStatusFilter === 'wrong') return chosen !== undefined && chosen !== q.correctIndex;
        if (reviewStatusFilter === 'unattempted') return chosen === undefined;
        return true;
      });
  }, [activePaper.questions, answers, reviewSectionFilter, reviewStatusFilter]);

  const handleShareScore = () => {
    const statusText = resultSummary.qualifiedGeneral
      ? 'Qualified (General 60%+)'
      : resultSummary.qualifiedReserved
        ? 'Qualified (OBC/SC/ST 55%+)'
        : 'Practice Completed';
    const sectionLines = resultSummary.sectionScores
      .map((s) => `• ${s.label}: ${s.correct}/${s.total}`)
      .join('\n');
    const text = [
      `CTET ${activePaper.totalQuestions}-Question Mock Test Result`,
      `Exam: ${activePaper.sessionNameEn} (${activePaper.examDateEn})`,
      `Class: ${activePaper.classLevelEn}`,
      `Languages: ${activePaper.languagePairLabelEn}`,
      `Score: ${resultSummary.correct}/${resultSummary.total} (${resultSummary.percentage}%) — ${statusText}`,
      `Correct: ${resultSummary.correct} | Wrong: ${resultSummary.wrong} | Skipped: ${resultSummary.skipped}`,
      sectionLines,
    ].join('\n');
    openShareUrl(`https://wa.me/?text=${encodeURIComponent(text)}`);
  };

  // ============================================================================
  // PHASE 1: FOLDER-ORGANIZED CTET EXAM PORTAL
  //   Root Folders -> [Hard SST Mock Tests] | [CTET 2026] | [CTET 2024]
  //   Year Folders -> [Paper 1 (Classes 1–5)] | [Paper 2 (Classes 6–8)]
  // ============================================================================
  if (viewPhase === 'lobby') {
    const totalArchiveCount = lobbyPapers.length;
    const hardSstCount = CTET_HARD_SST_PAPERS.length;
    const langPyqCount = languagePyqPapers.length;
    const langPyqP1Count = languagePyqPapers.filter((p) => p.paperNumber === 1).length;
    const langPyqP2Count = languagePyqPapers.filter((p) => p.paperNumber === 2).length;
    const totalAllPapers = totalArchiveCount + hardSstCount + langPyqCount;

    const papers2026 = lobbyPapers.filter((p) => p.examYear === 2026);
    const papers2024 = lobbyPapers.filter((p) => p.examYear === 2024);

    const activeYearPapers =
      selectedRootFolder === '2026'
        ? papers2026
        : selectedRootFolder === '2024'
          ? papers2024
          : [];
    const activeYearP1Count = activeYearPapers.filter((p) => p.paperNumber === 1).length;
    const activeYearP2Papers = activeYearPapers.filter((p) => p.paperNumber === 2);
    const activeYearP2SstCount = activeYearP2Papers.filter((p) => p.stream === 'sst').length;
    const activeYearP2MathSciCount = activeYearP2Papers.filter(
      (p) => p.stream === 'math_science'
    ).length;

    const totalVisiblePapers = filteredSessionsWithPapers.reduce((acc, g) => acc + g.papers.length, 0);
    const totalVisibleLangPyq = filteredLanguagePyqByYear.reduce((acc, g) => acc + g.papers.length, 0);

    const getRootFolderLabel = (folder: CtetRootFolder): string => {
      if (folder === 'urdu_hindi_pyq') {
        return isUrdu
          ? 'اردو–ہندی PYQ (2019–2026)'
          : isHindi
            ? 'उर्दू–हिन्दी PYQ (2019–2026)'
            : 'Urdu–Hindi PYQ (2019–2026)';
      }
      if (folder === 'hard_sst') {
        return isUrdu
          ? 'ہارڈ SST ماک ٹیسٹ'
          : isHindi
            ? 'Hard SST मॉक टेस्ट'
            : 'Hard SST Mock Tests';
      }
      return `CTET ${folder}`;
    };

    const renderPaperCard = (paper: CtetFullPaper) => {
      const savedAttempt = latestAttemptByPaper[paper.id];
      const urduSection = paper.sections.find(
        (s) => s.id === 'lang1_urdu' || s.id === 'lang2_urdu'
      );
      const urduStartQ = urduSection ? urduSection.startIndex + 1 : 91;
      const urduEndQ = urduSection ? urduSection.endIndex + 1 : 120;
      const showUrduQuickJump = Boolean(
        urduSection && paper.sections.length > 1 && urduSection.startIndex > 0
      );

      const isHard = Boolean(paper.isFeatured);
      const tabTone = savedAttempt
        ? 'bg-emerald-100 border-emerald-300 group-hover:border-emerald-500'
        : isHard
          ? 'bg-amber-100 border-amber-300 group-hover:border-amber-500'
          : 'bg-slate-100 border-slate-200 group-hover:border-emerald-400';
      const bodyTone = savedAttempt
        ? 'border-emerald-300 hover:border-emerald-500'
        : isHard
          ? 'border-amber-300 hover:border-amber-500'
          : 'border-slate-200 hover:border-emerald-400';
      const iconTone = savedAttempt
        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
        : isHard
          ? 'bg-amber-50 border-amber-200 text-amber-700'
          : 'bg-slate-50 border-slate-200 text-emerald-700';

      return (
        <article key={paper.id} className="flex flex-col group">
          {/* Square Folder Top Tab Lip */}
          <div
            aria-hidden="true"
            className={`h-2.5 w-14 sm:w-20 rounded-t-lg border-t border-x ms-2.5 -mb-px z-10 transition-colors ${tabTone}`}
          />

          {/* Square ("Chakor") Mock Test Folder Body */}
          <div
            className={`flex-1 min-h-[196px] sm:aspect-square bg-white border rounded-xl rounded-ss-none p-3 sm:p-4 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5 ${bodyTone}`}
          >
            {/* Top Strip: Folder Icon + Tabular Question/Time Metadata */}
            <div className="flex items-start justify-between gap-1.5">
              <div
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border flex items-center justify-center shrink-0 ${iconTone}`}
              >
                {savedAttempt ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isHard ? (
                  <Award className="w-4 h-4" />
                ) : (
                  <FolderOpen className="w-4 h-4" />
                )}
              </div>
              <div className="text-end min-w-0">
                <div className="text-[10px] sm:text-[11px] font-extrabold text-slate-700 tabular-nums whitespace-nowrap">
                  {paper.totalQuestions} Qs · {paper.durationMinutes}m
                </div>
                <div className="text-[10px] font-semibold text-emerald-800 tabular-nums truncate">
                  {paper.isFeatured
                    ? paper.bookletCode || 'Hard SST'
                    : `${paper.examYear}${paper.bookletCode ? ` · ${paper.bookletCode}` : ''}`}
                </div>
              </div>
            </div>

            {/* Center Content: Title, Class/Date & Score */}
            <div className="space-y-1 my-auto min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-slate-900 leading-snug line-clamp-2">
                {isUrdu ? paper.titleUr : isHindi ? paper.titleHi : paper.titleEn}
              </h3>
              <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">
                {isUrdu ? paper.classLevelUr : isHindi ? paper.classLevelHi : paper.classLevelEn}
              </p>
              <p className="text-[10px] font-semibold text-slate-500 truncate tabular-nums">
                {isUrdu ? paper.examDateUr : isHindi ? paper.examDateHi : paper.examDateEn}
              </p>

              {savedAttempt && (
                <div className="pt-1 flex items-center justify-between gap-1 text-[10px] sm:text-[11px] border-t border-emerald-100">
                  <span className="font-extrabold text-emerald-700 truncate">
                    {isUrdu ? 'مکمل' : isHindi ? 'पूर्ण' : 'Done'}
                  </span>
                  <span
                    className={`font-black tabular-nums whitespace-nowrap ${
                      savedAttempt.score >= paper.passMarksGeneral
                        ? 'text-emerald-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {savedAttempt.score}/{savedAttempt.total} (
                    {Math.round((savedAttempt.score / savedAttempt.total) * 100)}%)
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Actions: Always crisp single-line touch targets */}
            <div className="pt-2 border-t border-slate-100 space-y-1">
              {savedAttempt ? (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    dir="ltr"
                    onClick={() => openSavedResult(paper, savedAttempt)}
                    className="min-h-[38px] px-2 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] sm:text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>Result</span>
                  </button>
                  <button
                    type="button"
                    dir="ltr"
                    onClick={() => openPreTestInstructions(paper, selectedMode, 0, 'lobby')}
                    className="min-h-[38px] px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openPreTestInstructions(paper, selectedMode, 0, 'lobby')}
                    className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {selectedMode === 'timed_cbt'
                        ? isUrdu
                          ? 'ٹیسٹ شروع'
                          : isHindi
                            ? 'टेस्ट शुरू करें'
                            : 'Start Test'
                        : isUrdu
                          ? 'پریکٹس شروع'
                          : isHindi
                            ? 'प्रैक्टिस शुरू'
                            : 'Practice'}
                    </span>
                  </button>

                  {showUrduQuickJump && urduSection && (
                    <button
                      type="button"
                      onClick={() =>
                        openPreTestInstructions(paper, selectedMode, urduSection.startIndex, 'lobby')
                      }
                      className="w-full py-1 text-[10px] font-bold text-emerald-800 hover:text-emerald-950 hover:underline transition-colors cursor-pointer tabular-nums truncate text-center"
                    >
                      {isUrdu
                        ? `اردو سیکشن (${urduStartQ}–${urduEndQ})`
                        : isHindi
                          ? `सीधे उर्दू (${urduStartQ}–${urduEndQ})`
                          : `Urdu Q${urduStartQ}–${urduEndQ}`}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </article>
      );
    };

    return (
      <div dir={uiDir} className="max-w-6xl mx-auto px-3 sm:px-6 pb-10 pt-2 space-y-5 sm:space-y-6">
        {/* Folder Breadcrumb & Step-Back Bar (when inside any folder) */}
        {selectedRootFolder !== null && (
          <nav
            aria-label="CTET Folder Breadcrumb"
            className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3"
          >
            <button
              type="button"
              onClick={handleStepBackFolder}
              className="min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>
                {selectedPaperFolder !== null
                  ? isUrdu
                    ? `واپس ${getRootFolderLabel(selectedRootFolder)}`
                    : isHindi
                      ? `वापस ${getRootFolderLabel(selectedRootFolder)}`
                      : `Back to ${getRootFolderLabel(selectedRootFolder)}`
                  : isUrdu
                    ? 'واپس CTET فولڈرز'
                    : isHindi
                      ? 'वापस CTET फ़ोल्डर्स'
                      : 'Back to CTET Folders'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setSelectedRootFolder(null);
                  setSelectedPaperFolder(null);
                  setPaper2StreamFilter('all');
                  setLangPyqFormatFilter('all');
                  setLangPyqYearFilter('all');
                }}
                className="hover:text-emerald-700 cursor-pointer"
              >
                CTET
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              {selectedPaperFolder !== null ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPaperFolder(null);
                      setPaper2StreamFilter('all');
                      setLangPyqFormatFilter('all');
                      setLangPyqYearFilter('all');
                    }}
                    className="hover:text-emerald-700 cursor-pointer"
                  >
                    {getRootFolderLabel(selectedRootFolder)}
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-900 font-black">
                    {selectedPaperFolder === 1
                      ? isUrdu
                        ? 'پیپر 1 (جماعت 1–5)'
                        : isHindi
                          ? 'पेपर 1 (कक्षा 1–5)'
                          : 'Paper 1 (Classes 1–5)'
                      : isUrdu
                        ? 'پیپر 2 (جماعت 6–8)'
                        : isHindi
                          ? 'पेपर 2 (कक्षा 6–8)'
                          : 'Paper 2 (Classes 6–8)'}
                  </span>
                </>
              ) : (
                <span className="text-slate-900 font-black">
                  {getRootFolderLabel(selectedRootFolder)}
                </span>
              )}
            </div>
          </nav>
        )}

        {/* LEVEL 1: ROOT CTET SQUARE ("CHAKOR") FOLDERS AT THE VERY TOP (2x2 Mobile · 4-Col Desktop) */}
        {selectedRootFolder === null && (
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                {isUrdu
                  ? 'CTET ماک ٹیسٹ فولڈرز منتخب کریں'
                  : isHindi
                    ? 'CTET मॉक टेस्ट फ़ोल्डर चुनें'
                    : 'Choose a CTET Mock Test Folder'}
              </h2>
              <p className="text-xs font-medium text-slate-500">
                {isUrdu
                  ? 'کسی بھی چوکور فولڈر پر ٹیپ کریں، پھر اندر پیپر 1 یا پیپر 2 کھولیں'
                  : isHindi
                    ? 'किसी भी चकोर फ़ोल्डर को खोलें, फिर अंदर पेपर 1 व पेपर 2 चुनें'
                    : 'Tap any square folder below to open Paper 1, Paper 2, or Hard SST tests'}
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Square Folder 1: Urdu–Hindi PYQ Mock Tests (2019–2026) */}
              <button
                type="button"
                onClick={() => handleOpenRootFolder('urdu_hindi_pyq')}
                className="flex flex-col text-start cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-emerald-300 group-hover:border-emerald-500 bg-emerald-100/90 ms-3 -mb-px z-10 transition-colors"
                />
                <div className="aspect-square w-full bg-white border border-emerald-300 group-hover:border-emerald-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <Languages className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-emerald-800 tabular-nums text-end">
                      {isUrdu
                        ? `${langPyqCount} ٹیسٹ`
                        : isHindi
                          ? `${langPyqCount} टेस्ट`
                          : `${langPyqCount} Tests`}
                    </span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-800 leading-snug line-clamp-2 transition-colors">
                      {isUrdu
                        ? 'اردو–ہندی PYQ (2019–2026)'
                        : isHindi
                          ? 'उर्दू–हिन्दी PYQ (2019–2026)'
                          : 'Urdu–Hindi PYQ (2019–2026)'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                      {isUrdu
                        ? 'پیپر 1 و 2 · 30 اور 60 سوالات مع ہندی وضاحت'
                        : isHindi
                          ? 'पेपर 1 व 2 · 30 व 60 प्रश्न · विस्तृत हिन्दी व्याख्या'
                          : 'Paper 1 & 2 · 30-Q & 60-Q conceptual tests'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-800">
                    <span className="truncate">
                      {isUrdu ? 'فولڈر کھولیں' : isHindi ? 'फ़ोल्डर खोलें' : 'Open Folder'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </button>

              {/* Square Folder 2: Hard SST Mock Tests */}
              <button
                type="button"
                onClick={() => handleOpenRootFolder('hard_sst')}
                className="flex flex-col text-start cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-amber-300 group-hover:border-amber-500 bg-amber-100/90 ms-3 -mb-px z-10 transition-colors"
                />
                <div className="aspect-square w-full bg-white border border-amber-300 group-hover:border-amber-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-amber-800 tabular-nums text-end">
                      {isUrdu
                        ? `${hardSstCount} سیٹس`
                        : isHindi
                          ? `${hardSstCount} सेट`
                          : `${hardSstCount} Sets`}
                    </span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-amber-800 leading-snug line-clamp-2 transition-colors">
                      {isUrdu
                        ? 'ہارڈ SST ماک ٹیسٹ'
                        : isHindi
                          ? 'Hard SST मॉक टेस्ट'
                          : 'Hard SST Mock Tests'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                      {isUrdu
                        ? `Set 1 تا Set 4 · ${hardSstCount * 150} نئے سوالات · 0% تکرار`
                        : isHindi
                          ? `Set 1 से Set 4 · ${hardSstCount * 150} नए प्रश्न · 0% रिपीट`
                          : `Sets H1–H4 · ${hardSstCount * 150} original Qs · NCERT VI–VIII`}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-amber-800">
                    <span className="truncate">
                      {isUrdu ? 'فولڈر کھولیں' : isHindi ? 'फ़ोल्डर खोलें' : 'Open Folder'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </button>

              {/* Square Folder 3: CTET 2026 */}
              <button
                type="button"
                onClick={() => handleOpenRootFolder('2026')}
                className="flex flex-col text-start cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-slate-300 group-hover:border-emerald-500 bg-emerald-50 ms-3 -mb-px z-10 transition-colors"
                />
                <div className="aspect-square w-full bg-white border border-slate-200 group-hover:border-emerald-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-emerald-800 tabular-nums text-end">
                      {isUrdu
                        ? `${papers2026.length} پیپرز`
                        : isHindi
                          ? `${papers2026.length} पेपर`
                          : `${papers2026.length} Papers`}
                    </span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-800 leading-snug line-clamp-2 transition-colors">
                      {isUrdu ? 'CTET 2026 فولڈر' : isHindi ? 'CTET 2026 फ़ोल्डर' : 'CTET 2026'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                      {isUrdu
                        ? 'فروری 2026 · پیپر 1 اور پیپر 2 کے مکمل 150 سوالات'
                        : isHindi
                          ? 'फरवरी 2026 · पेपर 1 व पेपर 2 (150-प्रश्नीय फुल पेपर)'
                          : 'Feb 2026 sessions · Paper 1 & Paper 2 full papers'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-800">
                    <span className="truncate">
                      {isUrdu ? 'پیپر 1 و 2' : isHindi ? 'पेपर 1 व 2' : 'Paper 1 & 2'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </button>

              {/* Square Folder 4: CTET 2024 */}
              <button
                type="button"
                onClick={() => handleOpenRootFolder('2024')}
                className="flex flex-col text-start cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-slate-300 group-hover:border-emerald-500 bg-slate-100 ms-3 -mb-px z-10 transition-colors"
                />
                <div className="aspect-square w-full bg-white border border-slate-200 group-hover:border-emerald-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                      <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-slate-700 tabular-nums text-end">
                      {isUrdu
                        ? `${papers2024.length} پیپرز`
                        : isHindi
                          ? `${papers2024.length} पेपर`
                          : `${papers2024.length} Papers`}
                    </span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-800 leading-snug line-clamp-2 transition-colors">
                      {isUrdu ? 'CTET 2024 فولڈر' : isHindi ? 'CTET 2024 फ़ोल्डर' : 'CTET 2024'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                      {isUrdu
                        ? 'جنوری، جولائی و دسمبر 2024 · پیپر 1 اور پیپر 2'
                        : isHindi
                          ? 'जनवरी, जुलाई व दिसंबर 2024 · पेपर 1 व पेपर 2'
                          : 'Jan, Jul & Dec 2024 · Paper 1 & Paper 2 archive'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-800">
                    <span className="truncate">
                      {isUrdu ? 'پیپر 1 و 2' : isHindi ? 'पेपर 1 व 2' : 'Paper 1 & 2'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </button>
            </div>
          </section>
        )}

        {/* Configuration Selectors (directly below folders on root, and directly above test lists in sub-folders) */}
        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
          {/* Mode + Medium Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Test Mode Switch */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 me-1">
                {isUrdu ? 'ٹیسٹ موڈ:' : isHindi ? 'टेस्ट मोड:' : 'Test Mode:'}
              </span>
              <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedMode('timed_cbt')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    selectedMode === 'timed_cbt'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {isUrdu
                    ? 'آن لائن CBT (ٹائمر موڈ)'
                    : isHindi
                      ? 'ऑनलाइन CBT (टाइमर)'
                      : 'Online CBT (Timed)'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMode('practice')}
                  className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                    selectedMode === 'practice'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {isUrdu
                    ? 'پریکٹس موڈ (فوری وضاحت)'
                    : isHindi
                      ? 'प्रैक्टिस (तुरंत व्याख्या)'
                      : 'Practice (Instant Explanation)'}
                </button>
              </div>
            </div>

            {/* Core Subject Language Switch */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <Languages className="w-3.5 h-3.5" />
                {isUrdu ? 'میڈیم:' : isHindi ? 'माध्यम:' : 'Medium:'}
              </span>
              <div className="inline-flex flex-wrap p-1 rounded-xl bg-slate-100 border border-slate-200">
                {(
                  [
                    { id: 'bilingual', label: 'हिन्दी + English' },
                    { id: 'hi', label: 'केवल हिन्दी' },
                    { id: 'en', label: 'English Only' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDisplayMedium(opt.id)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      displayMedium === opt.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Language I & II Order Selector (shown on Root, Year, and Urdu–Hindi PYQ folders) */}
          {selectedRootFolder !== 'hard_sst' && (
            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-black text-slate-900 tabular-nums">
                  {isUrdu
                    ? 'زبان اول (Language I) اور زبان دوم (Language II) کی ترتیب منتخب کریں:'
                    : isHindi
                      ? 'भाषा I (Language I) व भाषा II (Language II) का क्रम चुनें:'
                      : 'Select Language I & Language II Order:'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {isUrdu
                    ? 'CBSE پیٹرن: زبان I (1 نثر + 1 نظم + 15 تدریس) · زبان II (2 نثری اقتباسات + 15 تدریس)'
                    : isHindi
                      ? 'CBSE पैटर्न: भाषा I (1 गद्यांश + 1 काव्यांश + 15 शिक्षणशास्त्र) · भाषा II (2 गद्यांश + 15 शिक्षणशास्त्र)'
                      : 'Official CBSE Pattern: Lang I (1 Prose + 1 Poetry + 15 Pedagogy) · Lang II (2 Prose + 15 Pedagogy)'}
                </div>
              </div>

              <div className="inline-flex flex-col sm:flex-row p-1 rounded-xl bg-slate-100 border border-slate-200 gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setLanguageOrder('ur_hi')}
                  className={`min-h-[42px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer text-start sm:text-center whitespace-nowrap ${
                    languageOrder === 'ur_hi'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {isUrdu
                    ? 'اردو زبان I + ہندی زبان II'
                    : isHindi
                      ? 'उर्दू भाषा I + हिन्दी भाषा II'
                      : 'Urdu Lang I + Hindi Lang II'}
                </button>
                <button
                  type="button"
                  onClick={() => setLanguageOrder('hi_ur')}
                  className={`min-h-[42px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer text-start sm:text-center whitespace-nowrap ${
                    languageOrder === 'hi_ur'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {isUrdu
                    ? 'ہندی زبان I + اردو زبان II'
                    : isHindi
                      ? 'हिन्दी भाषा I + उर्दू भाषा II'
                      : 'Hindi Lang I + Urdu Lang II'}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Descriptive Hero & Summary Stats Section (always expanded below folders & selectors on root screen) */}
        {selectedRootFolder === null && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div className="space-y-2 max-w-3xl">
                <p className="text-xs font-semibold text-emerald-700 tracking-tight tabular-nums">
                  {isUrdu
                    ? `سی بی ایس ای سی ٹی ای ٹی پورٹل · 2019–2026 پی وائی کیو · کل ${totalAllPapers} ماک ٹیسٹ`
                    : isHindi
                      ? `CBSE CTET पोर्टल · 2019–2026 PYQ व फुल पेपर · कुल ${totalAllPapers} मॉक टेस्ट`
                      : `CBSE CTET Portal · 2019–2026 PYQ & Full Papers · ${totalAllPapers} Mock Tests`}
                </p>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight text-balance">
                  {isUrdu
                    ? 'CTET مکمل ماک ٹیسٹ اور اردو-ہندی PYQ پورٹل'
                    : isHindi
                      ? 'CTET ऑनलाइन मॉक टेस्ट एवं उर्दू–हिन्दी PYQ पोर्टल'
                      : 'CTET Online Mock Test & Urdu–Hindi PYQ Portal'}
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {isUrdu
                    ? 'اب تک کے 2019–2026 اردو-ہندی PYQ ماک ٹیسٹ (30 اور 60 سوالات، پیپر 1 و پیپر 2)، ہارڈ SST سیٹس، اور 2026 و 2024 کے مکمل 150 سوالوں والے امتحانات الگ الگ فولڈرز میں منظم ہیں۔'
                    : isHindi
                      ? 'अब तक के 2019–2026 उर्दू–हिन्दी PYQ मॉक टेस्ट (30 व 60 प्रश्न, पेपर 1 व पेपर 2), Hard SST चैलेंज सेट और 2026 व 2024 के पूर्ण 150-प्रश्नीय पेपर अलग-अलग फ़ोल्डरों में व्यवस्थित हैं।'
                      : 'Organized into dedicated folders: 2019–2026 Urdu–Hindi PYQ mock tests (30-Q & 60-Q for Paper 1 & Paper 2), zero-repeat Hard SST sets, and complete 150-question 2026 & 2024 archives.'}
                </p>
              </div>

              {/* Summary Metrics Strip (Unboxed clean tabular typography) */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 border-t lg:border-t-0 lg:border-s border-slate-200 pt-4 lg:pt-0 lg:ps-6 shrink-0">
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums whitespace-nowrap">
                    {totalAllPapers}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isUrdu ? 'کل ٹیسٹ' : isHindi ? 'कुल टेस्ट' : 'Total Tests'}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-black text-emerald-700 tabular-nums whitespace-nowrap">
                    {langPyqCount}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isUrdu ? 'اردو-ہندی PYQ' : isHindi ? 'उर्दू-हिन्दी PYQ' : 'Urdu-Hindi PYQ'}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums whitespace-nowrap">
                    2019–26
                  </div>
                  <div className="text-xs text-slate-500">
                    {isUrdu ? 'PYQ کوریج' : isHindi ? 'PYQ कवरेज' : 'PYQ Span'}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* LEVEL 2A: HARD SST MOCK TESTS SQUARE FOLDER GRID */}
        {selectedRootFolder === 'hard_sst' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <Award className="w-5 h-5 text-amber-700 shrink-0" />
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {isUrdu
                    ? 'ہارڈ SST ماک ٹیسٹ — Paper 2 (جماعت 6–8)'
                    : isHindi
                      ? 'Hard SST मॉक टेस्ट — पेपर 2 (कक्षा 6–8)'
                      : 'Hard SST Challenge Mock Tests — Paper 2 (Classes 6–8)'}
                </h2>
              </div>
              <p className="text-xs font-semibold text-amber-800 tabular-nums">
                {isUrdu
                  ? `${hardSstCount} مکمل سیٹس · 0% سوال تکرار · زبان I اردو + زبان II ہندی`
                  : isHindi
                    ? `${hardSstCount} पूर्ण सेट · 0% प्रश्न दोहराव · भाषा I उर्दू + भाषा II हिन्दी`
                    : `${hardSstCount} Full Sets · 0% Repeat · Lang I Urdu + Lang II Hindi`}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {CTET_HARD_SST_PAPERS.map((paper) => renderPaperCard(paper))}
            </div>
          </section>
        )}

        {/* LEVEL 2C: URDU–HINDI PYQ SQUARE SUB-FOLDERS (Paper 1 & Paper 2 · 2019–2026) */}
        {selectedRootFolder === 'urdu_hindi_pyq' && selectedPaperFolder === null && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <Languages className="w-5 h-5 text-emerald-700 shrink-0" />
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  {isUrdu
                    ? 'اردو–ہندی PYQ (2019–2026) — پیپر فولڈر منتخب کریں'
                    : isHindi
                      ? 'उर्दू–हिन्दी PYQ (2019–2026) — पेपर फ़ोल्डर चुनें'
                      : 'Urdu–Hindi PYQ (2019–2026) — Select Paper Folder'}
                </h2>
              </div>
              <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                {isUrdu
                  ? `کل ${langPyqCount} ٹیسٹ (30 اور 60 سوالات · 2019–2026)`
                  : isHindi
                    ? `कुल ${langPyqCount} टेस्ट (30 व 60 प्रश्न · 2019–2026)`
                    : `${langPyqCount} Tests (30-Q & 60-Q · 2019–2026)`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-xl">
              {/* Square Sub-folder: Paper 1 Urdu-Hindi PYQ */}
              <button
                type="button"
                onClick={() => handleOpenPaperFolder(1)}
                className="flex flex-col text-start cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-emerald-300 group-hover:border-emerald-500 bg-emerald-100/90 ms-3 -mb-px z-10 transition-colors"
                />
                <div className="aspect-square w-full bg-white border border-emerald-200 group-hover:border-emerald-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                      <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-emerald-800 tabular-nums text-end">
                      {isUrdu
                        ? `${langPyqP1Count} ٹیسٹ`
                        : isHindi
                          ? `${langPyqP1Count} टेस्ट`
                          : `${langPyqP1Count} Tests`}
                    </span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-800 leading-snug line-clamp-2 transition-colors">
                      {isUrdu
                        ? 'پیپر 1 — اردو و ہندی PYQ'
                        : isHindi
                          ? 'पेपर 1 — उर्दू व हिन्दी PYQ'
                          : 'Paper 1 — Urdu & Hindi PYQ'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                      {isUrdu
                        ? 'جماعت 1 تا 5 · 7 سیشنز (2019–2026) · 30 و 60 سوالات'
                        : isHindi
                          ? 'कक्षा 1 से 5 · 7 सत्र (2019–2026) · 30 व 60 प्रश्न'
                          : 'Classes 1–5 · 7 sessions (2019–2026) · 30 & 60 Qs'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-800">
                    <span className="truncate">
                      {isUrdu ? 'پیپر 1 کھولیں' : isHindi ? 'पेपर 1 खोलें' : 'Open Paper 1'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </button>

              {/* Square Sub-folder: Paper 2 Urdu-Hindi PYQ */}
              <button
                type="button"
                onClick={() => handleOpenPaperFolder(2)}
                className="flex flex-col text-start cursor-pointer group"
              >
                <div
                  aria-hidden="true"
                  className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-indigo-300 group-hover:border-indigo-500 bg-indigo-100/90 ms-3 -mb-px z-10 transition-colors"
                />
                <div className="aspect-square w-full bg-white border border-indigo-200 group-hover:border-indigo-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-indigo-800 tabular-nums text-end">
                      {isUrdu
                        ? `${langPyqP2Count} ٹیسٹ`
                        : isHindi
                          ? `${langPyqP2Count} टेस्ट`
                          : `${langPyqP2Count} Tests`}
                    </span>
                  </div>
                  <div className="space-y-1 my-auto">
                    <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-800 leading-snug line-clamp-2 transition-colors">
                      {isUrdu
                        ? 'پیپر 2 — اردو و ہندی PYQ'
                        : isHindi
                          ? 'पेपर 2 — उर्दू व हिन्दी PYQ'
                          : 'Paper 2 — Urdu & Hindi PYQ'}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                      {isUrdu
                        ? 'جماعت 6 تا 8 · 7 سیشنز (2019–2026) · 30 و 60 سوالات'
                        : isHindi
                          ? 'कक्षा 6 से 8 · 7 सत्र (2019–2026) · 30 व 60 प्रश्न'
                          : 'Classes 6–8 · 7 sessions (2019–2026) · 30 & 60 Qs'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-indigo-800">
                    <span className="truncate">
                      {isUrdu ? 'پیپر 2 کھولیں' : isHindi ? 'पेपर 2 खोलें' : 'Open Paper 2'}
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </div>
                </div>
              </button>
            </div>
          </section>
        )}

        {/* LEVEL 3C: URDU–HINDI PYQ MOCK TESTS INSIDE PAPER 1 / PAPER 2 */}
        {selectedRootFolder === 'urdu_hindi_pyq' && selectedPaperFolder !== null && (
          <div className="space-y-5">
            {/* Format + Year Filter Controls */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <p className="text-xs font-bold text-slate-700 tabular-nums">
                  {isHindi
                    ? `पेपर ${selectedPaperFolder} उर्दू–हिन्दी PYQ (2019–2026) · कुल ${totalVisibleLangPyq} मॉक टेस्ट`
                    : isUrdu
                      ? `پیپر ${selectedPaperFolder} اردو–ہندی PYQ (2019–2026) · کل ${totalVisibleLangPyq} ماک ٹیسٹ`
                      : `Paper ${selectedPaperFolder} Urdu–Hindi PYQ (2019–2026) · ${totalVisibleLangPyq} Mock Tests`}
                </p>

                {/* Format Switcher: All | 60-Q Combined | 30-Q Urdu | 30-Q Hindi */}
                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl self-start">
                  {(
                    [
                      {
                        id: 'all',
                        label: isHindi ? 'सभी सेट' : isUrdu ? 'تمام سیٹس' : 'All Formats',
                      },
                      {
                        id: 'combined_60',
                        label: isHindi
                          ? '60 प्रश्न (उर्दू + हिन्दी)'
                          : isUrdu
                            ? '60 سوالات (اردو + ہندی)'
                            : '60-Q Combined',
                      },
                      {
                        id: 'urdu_30',
                        label: isHindi
                          ? '30 प्रश्न उर्दू'
                          : isUrdu
                            ? '30 سوالات اردو'
                            : '30-Q Urdu',
                      },
                      {
                        id: 'hindi_30',
                        label: isHindi
                          ? '30 प्रश्न हिन्दी'
                          : isUrdu
                            ? '30 سوالات ہندی'
                            : '30-Q Hindi',
                      },
                    ] as const
                  ).map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setLangPyqFormatFilter(fmt.id)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        langPyqFormatFilter === fmt.id
                          ? 'bg-emerald-700 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Year Filter Row */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold text-slate-500 me-1 shrink-0">
                  {isUrdu ? 'سال:' : isHindi ? 'वर्ष:' : 'Year:'}
                </span>
                <button
                  type="button"
                  onClick={() => setLangPyqYearFilter('all')}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    langPyqYearFilter === 'all'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {isUrdu ? 'تمام (2019–2026)' : isHindi ? 'सभी (2019–2026)' : 'All Years'}
                </button>
                {CTET_LANGUAGE_PYQ_YEARS.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setLangPyqYearFilter(yr)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-bold border tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      langPyqYearFilter === yr
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            </div>

            {/* Year-Grouped Language PYQ Cards */}
            {filteredLanguagePyqByYear.map(({ year, papers }) => (
              <section key={year} className="space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 tabular-nums">
                      {isUrdu
                        ? `CTET ${year} — پیپر ${selectedPaperFolder} اردو و ہندی PYQ`
                        : isHindi
                          ? `CTET ${year} — पेपर ${selectedPaperFolder} उर्दू व हिन्दी PYQ`
                          : `CTET ${year} — Paper ${selectedPaperFolder} Urdu & Hindi PYQ`}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500 tabular-nums">
                    {isUrdu
                      ? `${papers.length} ماک ٹیسٹ`
                      : isHindi
                        ? `${papers.length} मॉक टेस्ट`
                        : `${papers.length} Mock Test${papers.length > 1 ? 's' : ''}`}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {papers.map((paper) => renderPaperCard(paper))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* LEVEL 2B: YEAR SUB-FOLDERS (Paper 1 & Paper 2) */}
        {(selectedRootFolder === '2026' || selectedRootFolder === '2024') &&
          selectedPaperFolder === null && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-5 h-5 text-emerald-700 shrink-0" />
                  <h2 className="text-lg sm:text-xl font-black text-slate-900">
                    {isUrdu
                      ? `CTET ${selectedRootFolder} — پیپر فولڈر منتخب کریں`
                      : isHindi
                        ? `CTET ${selectedRootFolder} — पेपर फ़ोल्डर चुनें`
                        : `CTET ${selectedRootFolder} — Select Paper Folder`}
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  {isUrdu
                    ? `کل ${activeYearPapers.length} پیپرز (پیپر 1 اور پیپر 2)`
                    : isHindi
                      ? `कुल ${activeYearPapers.length} पेपर (पेपर 1 व पेपर 2)`
                      : `${activeYearPapers.length} Full Papers across Paper 1 & Paper 2`}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 max-w-xl">
                {/* Square Sub-folder: Paper 1 (Classes 1–5) */}
                <button
                  type="button"
                  onClick={() => handleOpenPaperFolder(1)}
                  className="flex flex-col text-start cursor-pointer group"
                >
                  <div
                    aria-hidden="true"
                    className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-emerald-300 group-hover:border-emerald-500 bg-emerald-100/90 ms-3 -mb-px z-10 transition-colors"
                  />
                  <div className="aspect-square w-full bg-white border border-emerald-200 group-hover:border-emerald-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span className="text-[11px] sm:text-xs font-extrabold text-emerald-800 tabular-nums text-end">
                        {isUrdu
                          ? `${activeYearP1Count} پیپر`
                          : isHindi
                            ? `${activeYearP1Count} पेपर`
                            : `${activeYearP1Count} Paper${activeYearP1Count > 1 ? 's' : ''}`}
                      </span>
                    </div>
                    <div className="space-y-1 my-auto">
                      <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-emerald-800 leading-snug line-clamp-2 transition-colors">
                        {isUrdu
                          ? `CTET ${selectedRootFolder} — پیپر 1`
                          : isHindi
                            ? `CTET ${selectedRootFolder} — पेपर 1`
                            : `CTET ${selectedRootFolder} — Paper 1`}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                        {isUrdu
                          ? 'جماعت 1 تا 5 · CDP · ریاضی · EVS · زبان I و II'
                          : isHindi
                            ? 'कक्षा 1 से 5 · CDP · गणित · EVS · भाषा I व II'
                            : 'Classes 1–5 · CDP · Math · EVS · Lang I & II'}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-emerald-800">
                      <span className="truncate">
                        {isUrdu ? 'پیپر 1 کھولیں' : isHindi ? 'पेपर 1 खोलें' : 'Open Paper 1'}
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </div>
                  </div>
                </button>

                {/* Square Sub-folder: Paper 2 (Classes 6–8) */}
                <button
                  type="button"
                  onClick={() => handleOpenPaperFolder(2)}
                  className="flex flex-col text-start cursor-pointer group"
                >
                  <div
                    aria-hidden="true"
                    className="h-3 w-16 sm:w-20 rounded-t-lg border-t border-x border-indigo-300 group-hover:border-indigo-500 bg-indigo-100/90 ms-3 -mb-px z-10 transition-colors"
                  />
                  <div className="aspect-square w-full bg-white border border-indigo-200 group-hover:border-indigo-500 rounded-2xl rounded-ss-none p-3.5 sm:p-5 flex flex-col justify-between gap-2 transition-all group-hover:-translate-y-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <span className="text-[11px] sm:text-xs font-extrabold text-indigo-800 tabular-nums text-end">
                        {isUrdu
                          ? `${activeYearP2Papers.length} پیپرز`
                          : isHindi
                            ? `${activeYearP2Papers.length} पेपर`
                            : `${activeYearP2Papers.length} Papers`}
                      </span>
                    </div>
                    <div className="space-y-1 my-auto">
                      <h3 className="text-sm sm:text-base font-black text-slate-900 group-hover:text-indigo-800 leading-snug line-clamp-2 transition-colors">
                        {isUrdu
                          ? `CTET ${selectedRootFolder} — پیپر 2`
                          : isHindi
                            ? `CTET ${selectedRootFolder} — पेपर 2`
                            : `CTET ${selectedRootFolder} — Paper 2`}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-slate-600 leading-snug line-clamp-2">
                        {isUrdu
                          ? `جماعت 6 تا 8 · ${activeYearP2SstCount} SST · ${activeYearP2MathSciCount} Math+Sci`
                          : isHindi
                            ? `कक्षा 6 से 8 · ${activeYearP2SstCount} SST · ${activeYearP2MathSciCount} गणित-विज्ञान`
                            : `Classes 6–8 · ${activeYearP2SstCount} SST · ${activeYearP2MathSciCount} Math+Sci`}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs font-bold text-indigo-800">
                      <span className="truncate">
                        {isUrdu ? 'پیپر 2 کھولیں' : isHindi ? 'पेपर 2 खोलें' : 'Open Paper 2'}
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    </div>
                  </div>
                </button>
              </div>
            </section>
          )}

        {/* LEVEL 3: MOCK TESTS INSIDE YEAR -> PAPER 1 / PAPER 2 FOLDER */}
        {(selectedRootFolder === '2026' || selectedRootFolder === '2024') &&
          selectedPaperFolder !== null && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-500 tabular-nums">
                  {isHindi
                    ? `CTET ${selectedRootFolder} · पेपर ${selectedPaperFolder} में कुल ${totalVisiblePapers} पूर्ण 150-प्रश्नीय परीक्षा पेपर`
                    : isUrdu
                      ? `CTET ${selectedRootFolder} · پیپر ${selectedPaperFolder} میں کل ${totalVisiblePapers} مکمل امتحانی پیپرز`
                      : `Showing ${totalVisiblePapers} complete 150-question papers in CTET ${selectedRootFolder} Paper ${selectedPaperFolder}`}
                </p>

                {/* Stream Filter inside Paper 2 (All / SST / Math+Sci) */}
                {selectedPaperFolder === 2 && (
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl self-start">
                    {(
                      [
                        {
                          id: 'all',
                          label: isHindi
                            ? 'सभी पेपर 2'
                            : isUrdu
                              ? 'تمام پیپر 2'
                              : 'All Paper 2',
                        },
                        {
                          id: 'sst',
                          label: isHindi ? 'SST (सामाजिक अध्ययन)' : isUrdu ? 'سماجی علوم SST' : 'SST',
                        },
                        {
                          id: 'math_science',
                          label: isHindi
                            ? 'गणित व विज्ञान'
                            : isUrdu
                              ? 'ریاضی و سائنس'
                              : 'Math + Science',
                        },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPaper2StreamFilter(item.id)}
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          paper2StreamFilter === item.id
                            ? 'bg-white text-emerald-800 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {filteredSessionsWithPapers.map(({ session, papers }) => (
                <section key={session.key} className="space-y-3.5">
                  {/* Session Header Divider */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2.5">
                      <Calendar className="w-4 h-4 text-emerald-700 shrink-0" />
                      <h2 className="text-lg sm:text-xl font-black text-slate-900">
                        {isUrdu
                          ? session.sessionNameUr
                          : isHindi
                            ? session.sessionNameHi
                            : session.sessionNameEn}
                      </h2>
                    </div>
                    <div className="text-xs font-semibold text-slate-500 tabular-nums">
                      {isUrdu
                        ? `تاریخ: ${session.examDateUr} · ${papers.length} پیپر`
                        : isHindi
                          ? `परीक्षा तिथि: ${session.examDateHi} · ${papers.length} पेपर`
                          : `Exam Date: ${session.examDateEn} · ${papers.length} Paper${papers.length > 1 ? 's' : ''}`}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                    {papers.map((paper) => renderPaperCard(paper))}
                  </div>
                </section>
              ))}
            </div>
          )}

        {/* Attempt History Section (Shown at Root CTET Lobby) */}
        {selectedRootFolder === null && attempts.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-700" />
                {isUrdu ? 'آپ کے پچھلے ٹیسٹ نتائج' : isHindi ? 'आपके पिछले टेस्ट रिकॉर्ड' : 'Recent Mock Test Attempts'}
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">{attempts.length}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pe-3 font-semibold text-start">
                      {isHindi ? 'परीक्षा व वर्ष' : isUrdu ? 'امتحان اور سال' : 'Exam & Year'}
                    </th>
                    <th className="py-2 px-3 font-semibold text-start">
                      {isHindi ? 'कक्षा स्तर' : isUrdu ? 'جماعت' : 'Class Level'}
                    </th>
                    <th className="py-2 px-3 font-semibold text-end">
                      {isHindi ? 'स्कोर' : isUrdu ? 'اسکور' : 'Score'}
                    </th>
                    <th className="py-2 ps-3 font-semibold text-end">
                      {isHindi ? 'क्रिया' : isUrdu ? 'عمل' : 'Action'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attempts.slice(0, 8).map((att) => {
                    const matchedPaper = allPapersPool.find((p) => p.id === att.paperId);
                    return (
                      <tr key={att.id}>
                        <td className="py-2.5 pe-3 font-bold text-slate-900 whitespace-nowrap">
                          {att.sessionName}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          <div>{att.classLevel}</div>
                          {att.languagePairLabel && (
                            <div className="text-[11px] text-emerald-800 font-medium">
                              {att.languagePairLabel}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-end font-black tabular-nums text-emerald-800 whitespace-nowrap">
                          {att.score}/{att.total} ({Math.round((att.score / att.total) * 100)}%)
                        </td>
                        <td className="py-2.5 ps-3 text-end whitespace-nowrap">
                          {matchedPaper ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                dir="ltr"
                                onClick={() => openSavedResult(matchedPaper, att)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                Result
                              </button>
                              <button
                                type="button"
                                dir="ltr"
                                onClick={() => openPreTestInstructions(matchedPaper, selectedMode, 0, 'lobby')}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                Re-attempt
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-500 tabular-nums">
                              {formatClockHMS(att.timeTakenSeconds)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    );
  }

  // ============================================================================
  // PHASE 1.5: OFFICIAL CBT-STYLE PRE-TEST INSTRUCTIONS & RULES CONFIRMATION
  // ============================================================================
  if (viewPhase === 'instructions' && pendingStart) {
    const { paper: targetPaper, mode: targetMode, startAtIndex: targetStartIndex } = pendingStart;
    const isTimedTarget = targetMode === 'timed_cbt';
    const langPairLabel = isUrdu
      ? targetPaper.languagePairLabelUr
      : isHindi
        ? targetPaper.languagePairLabelHi
        : targetPaper.languagePairLabelEn;

    const rulesList = [
      {
        num: '01',
        title: isUrdu
          ? 'نشانات اور مارکنگ اسکیم (+1 / کوئی منفی نشان نہیں)'
          : isHindi
            ? 'अंक योजना (+1 अंक · कोई नेगेटिव मार्किंग नहीं)'
            : 'Marking Scheme (+1 Mark · Zero Negative Marking)',
        body: isUrdu
          ? `اس پیپر میں کل ${targetPaper.totalQuestions} کثیر الانتخابی سوالات ہیں اور کل ${targetPaper.totalQuestions} نشانات ہیں۔ ہر درست جواب پر +1 نشان ملے گا اور غلط جواب یا سوال چھوڑنے پر کوئی نشان نہیں کٹے گا۔`
          : isHindi
            ? `इस पेपर में कुल ${targetPaper.totalQuestions} बहुविकल्पीय प्रश्न हैं और कुल ${targetPaper.totalQuestions} अंक हैं। प्रत्येक सही उत्तर पर +1 अंक मिलेगा तथा गलत उत्तर या प्रश्न छोड़ने पर कोई नकारात्मक अंकन (Negative Marking) नहीं है।`
            : `This exam contains ${targetPaper.totalQuestions} multiple-choice questions for ${targetPaper.totalQuestions} total marks. Each correct answer awards +1 mark with no negative marking for wrong or skipped answers.`,
      },
      {
        num: '02',
        title: isUrdu
          ? 'زبان I اور زبان II کی ترتیب'
          : isHindi
            ? 'भाषा-I एवं भाषा-II का क्रम'
            : 'Language I & Language II Order',
        body:
          targetPaper.languagePyqType === 'combined_60'
            ? isUrdu
              ? `آپ کا منتخب زبانوں کا جوڑا: ${langPairLabel}۔ سوال 1 تا 30 زبان-I اور سوال 31 تا 60 زبان-II کے ہیں۔`
              : isHindi
                ? `आपका चयनित भाषा क्रम: ${langPairLabel}। प्रश्न 1 से 30 भाषा-I तथा प्रश्न 31 से 60 भाषा-II के अंतर्गत पूछे जाएंगे।`
                : `Your selected language pair is ${langPairLabel}. Questions 1–30 cover Language I and Questions 31–60 cover Language II.`
            : targetPaper.languagePyqType === 'urdu_30' || targetPaper.languagePyqType === 'hindi_30'
              ? isUrdu
                ? `منتخب زبان کا پیپر: ${langPairLabel}۔ سوال 1 تا 15 عبارت فہمی (Comprehension) اور سوال 16 تا 30 تدریسِ زبان (Pedagogy) پر مبنی ہیں۔`
                : isHindi
                  ? `चयनित भाषा पेपर: ${langPairLabel}। प्रश्न 1 से 15 अपठित बोध (Comprehension) तथा प्रश्न 16 से 30 भाषा शिक्षाशास्त्र (Pedagogy) पर आधारित हैं।`
                  : `Selected language paper: ${langPairLabel}. Questions 1–15 test Reading Comprehension and Questions 16–30 test Language Pedagogy.`
              : isUrdu
                ? `آپ کا منتخب زبانوں کا جوڑا: ${langPairLabel}۔ سوال 91 تا 120 زبان-I اور سوال 121 تا 150 زبان-II کے ہیں۔`
                : isHindi
                  ? `आपका चयनित भाषा क्रम: ${langPairLabel}। प्रश्न 91 से 120 भाषा-I तथा प्रश्न 121 से 150 भाषा-II के अंतर्गत पूछे जाएंगे।`
                  : `Your selected language pair is ${langPairLabel}. Questions 91–120 cover Language I and Questions 121–150 cover Language II.`,
      },
      {
        num: '03',
        title: isTimedTarget
          ? isUrdu
            ? 'لائیو ٹائمر اور خودکار جمع (Auto-Submit)'
            : isHindi
              ? 'लाइव टाइमर और ऑटो-सबमिट नियम'
              : 'Live Background Timer & Auto-Submit'
          : isUrdu
            ? 'پریکٹس موڈ اور فوری وضاحت'
            : isHindi
              ? 'प्रैक्टिस मोड और तत्काल व्याख्या'
              : 'Self-Paced Practice Mode & Instant Explanations',
        body: isTimedTarget
          ? isUrdu
            ? `کل وقت ${formatDurationPhrase(targetPaper.durationMinutes, true, false)} ہے۔ اسکرین بند ہونے یا ڈیوائس سلیپ موڈ میں جانے پر بھی ٹائمر بیک گراؤنڈ میں چلتا رہے گا اور وقت پورا ہوتے ہی ٹیسٹ خودکار طور پر جمع (Auto-Submit) ہو جائے گا۔`
            : isHindi
              ? `इस परीक्षा की कुल अवधि ${formatDurationPhrase(targetPaper.durationMinutes, false, true)} है। स्क्रीन ऑफ होने या डिवाइस स्लीप मोड में जाने पर भी टाइमर बैकग्राउंड में चलता रहेगा और समय पूरा होते ही टेस्ट स्वतः सबमिट (Auto-Submit) हो जाएगा।`
              : `Total time allowed is ${formatDurationPhrase(targetPaper.durationMinutes, false, false)}. The timer continues running in the background even if the screen turns off or the device sleeps, and the test will auto-submit immediately when time expires.`
          : isUrdu
            ? 'یہ پریکٹس موڈ ہے جس میں ہر سوال کا جواب منتخب کرتے ہی درست جواب اور تفصیلی وضاحت فوراً سامنے آ جائے گی۔'
            : isHindi
              ? 'यह सेल्फ-पेस्ड प्रैक्टिस मोड है जिसमें किसी भी विकल्प को चुनते ही सही उत्तर और विस्तृत व्याख्या तुरंत दिखाई देगी।'
              : 'In Practice Mode you can solve questions at your own pace and see the correct answer with a detailed explanation immediately after choosing an option.',
      },
      {
        num: '04',
        title: isUrdu
          ? 'جوابات کی خودکار حفاظت (Auto-Save & Resume)'
          : isHindi
            ? 'प्रोग्रेस ऑटो-सेव और रिज़्यूम सुरक्षा'
            : 'Automatic Progress Save & Resume',
        body: isUrdu
          ? 'آپ کا موجودہ سوال اور منتخب کردہ جوابات خودکار طور پر محفوظ رہتے ہیں۔ اگر ایپ بند ہو جائے یا اسکرین لاک ہو جائے تو واپس آنے پر ٹیسٹ وہیں سے شروع ہوگا جہاں چھوڑا تھا۔'
          : isHindi
            ? 'आपका वर्तमान प्रश्न और चुने गए उत्तर अपने-आप सुरक्षित रहते हैं। यदि स्क्रीन बंद हो जाए या ऐप दोबारा खोलें, तो सबमिट न होने तक टेस्ट ठीक उसी प्रश्न से शुरू होगा जहाँ आपने छोड़ा था।'
            : 'Your active question and selected answers are automatically saved locally. If your screen locks or you return later before submitting, the test resumes straight at the exact question you left off.',
      },
      {
        num: '05',
        title: isUrdu
          ? 'فائنل سبمٹ اور غیر حل شدہ سوالات کی جانچ'
          : isHindi
            ? 'फाइनल सबमिट और अनुत्तरित प्रश्नों की जांच'
            : 'Final Submission & Unanswered Question Check',
        body: isUrdu
          ? 'آپ کسی بھی وقت "ٹیسٹ جمع کریں" بٹن پر کلک کر سکتے ہیں۔ حتمی جمع کرنے سے پہلے اگر کوئی سوال باقی رہ گیا ہو تو آپ کو تنبیہ دکھائی جائے گی اور اسے حل کرنے یا بغیر حل کیے جمع کرنے کا اختیار دیا جائے گا۔'
          : isHindi
            ? 'आप किसी भी समय "सबमिट" बटन से टेस्ट समाप्त कर सकते हैं। फाइनल सबमिट से पहले एक पुष्टि डायलॉग खुलेगा जिसमें अनुत्तरित प्रश्नों की चेतावनी और उन्हें हल करने या बिना हल किए सबमिट करने का स्पष्ट विकल्प मिलेगा।'
            : 'You can submit at any time using the Submit button. Before final submission, a confirmation dialog will warn you of any unanswered questions and let you jump straight to solve them or submit as-is.',
      },
    ];

    return (
      <div dir={uiDir} className="max-w-4xl mx-auto px-3 sm:px-6 pb-28 pt-2 space-y-5">
        {/* Top Navigation Row */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCancelInstructions}
            className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            <span className="whitespace-nowrap">
              {isUrdu ? 'واپس پیپرز فہرست' : isHindi ? 'वापस पेपर सूची' : 'Back to Exams'}
            </span>
          </button>

          <span className="text-xs font-bold text-slate-600 tabular-nums">
            {isTimedTarget
              ? isUrdu
                ? `آن لائن CBT موڈ · ${targetPaper.durationMinutes} منٹ`
                : isHindi
                  ? `ऑनलाइन CBT मोड · ${targetPaper.durationMinutes} मिनट`
                  : `Online CBT Mode · ${targetPaper.durationMinutes} Mins`
              : isUrdu
                ? 'پریکٹس موڈ · فوری وضاحت'
                : isHindi
                  ? 'प्रैक्टिस मोड · तत्काल व्याख्या'
                  : 'Practice Mode · Instant Explanation'}
          </span>
        </div>

        {/* Main Official Instructions Card */}
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* Header & Selected Exam Details */}
          <div className="p-5 sm:p-7 border-b border-slate-200 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-emerald-700 tabular-nums">
                {targetPaper.examYear} ·{' '}
                {isUrdu
                  ? targetPaper.examDateUr
                  : isHindi
                    ? targetPaper.examDateHi
                    : targetPaper.examDateEn}
                {targetPaper.bookletCode ? ` · ${targetPaper.bookletCode}` : ''} ·{' '}
                {isUrdu
                  ? targetPaper.classLevelUr
                  : isHindi
                    ? targetPaper.classLevelHi
                    : targetPaper.classLevelEn}
              </p>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight text-balance flex items-center gap-2.5">
                <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0" />
                <span>
                  {isUrdu
                    ? 'ٹیسٹ شروع کرنے سے پہلے اہم ہدایات و قواعد'
                    : isHindi
                      ? 'टेस्ट शुरू करने से पहले महत्वपूर्ण नियम व निर्देश'
                      : 'Important Instructions & Exam Rules'}
                </span>
              </h1>
              <p className="text-sm font-bold text-slate-800">
                {isUrdu ? targetPaper.titleUr : isHindi ? targetPaper.titleHi : targetPaper.titleEn}
              </p>
              <p className="text-xs font-semibold text-emerald-800 tabular-nums">
                {langPairLabel}
                {targetStartIndex > 0 && (
                  <span className="text-slate-600">
                    {' '}
                    ·{' '}
                    {isUrdu
                      ? `ابتدائی سوال: Q${targetStartIndex + 1}`
                      : isHindi
                        ? `प्रारंभिक प्रश्न: प्र. ${targetStartIndex + 1}`
                        : `Starting at Q${targetStartIndex + 1}`}
                  </span>
                )}
              </p>
            </div>

            {/* 4-Column Unboxed Tabular Exam Blueprint Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
              <div>
                <div className="text-xl font-black text-slate-900 tabular-nums">
                  {targetPaper.totalQuestions}
                </div>
                <div className="text-xs text-slate-500">
                  {isUrdu ? 'کل سوالات' : isHindi ? 'कुल प्रश्न' : 'Total Questions'}
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-emerald-700 tabular-nums">
                  {targetPaper.totalQuestions}
                </div>
                <div className="text-xs text-slate-500">
                  {isUrdu ? 'کل نشانات' : isHindi ? 'कुल अंक' : 'Total Marks'}
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-slate-900 tabular-nums">
                  {isTimedTarget
                    ? `${targetPaper.durationMinutes}m`
                    : isUrdu
                      ? 'لا محدود'
                      : isHindi
                        ? 'स्व-गति'
                        : 'Untimed'}
                </div>
                <div className="text-xs text-slate-500">
                  {isUrdu ? 'وقت کی حد' : isHindi ? 'समय अवधि' : 'Duration'}
                </div>
              </div>
              <div>
                <div className="text-xl font-black text-slate-900 tabular-nums">
                  {isUrdu ? 'نہیں (0)' : isHindi ? 'नहीं (0)' : 'None (0)'}
                </div>
                <div className="text-xs text-slate-500">
                  {isUrdu ? 'منفی مارکنگ' : isHindi ? 'नेगेटिव मार्किंग' : 'Negative Marking'}
                </div>
              </div>
            </div>
          </div>

          {/* Exam Sections Overview Table */}
          <div className="p-5 sm:px-7 border-b border-slate-200 space-y-3">
            <h2 className="text-sm font-black text-slate-900">
              {isUrdu
                ? `امتحانی مضامین کی ساخت (${targetPaper.totalQuestions} سوالات)`
                : isHindi
                  ? `प्रश्न-पत्र संरचना (${targetPaper.totalQuestions} प्रश्न · ${targetPaper.sections.length} सेक्शन)`
                  : `Question Paper Blueprint (${targetPaper.totalQuestions} Qs · ${targetPaper.sections.length} Section${targetPaper.sections.length > 1 ? 's' : ''})`}
            </h2>
            <div className="border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-3 text-start font-semibold">
                      {isUrdu ? 'مضمون / سیکشن' : isHindi ? 'विषय / सेक्शन' : 'Subject Section'}
                    </th>
                    <th className="py-2.5 px-3 text-end font-semibold">
                      {isUrdu ? 'سوال نمبر' : isHindi ? 'प्रश्न संख्या' : 'Question Range'}
                    </th>
                    <th className="py-2.5 px-3 text-end font-semibold">
                      {isUrdu ? 'سوالات / نشانات' : isHindi ? 'प्रश्न / अंक' : 'Qs / Marks'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {targetPaper.sections.map((sec) => (
                    <tr key={sec.id}>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {getSectionLabel(sec, language)}
                      </td>
                      <td className="py-2.5 px-3 text-end text-slate-600 tabular-nums whitespace-nowrap">
                        Q{sec.startIndex + 1}–Q{sec.endIndex + 1}
                      </td>
                      <td className="py-2.5 px-3 text-end font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {sec.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Numbered Exam Rules List */}
          <div className="p-5 sm:p-7 border-b border-slate-200 space-y-4">
            <h2 className="text-sm font-black text-slate-900">
              {isUrdu
                ? 'امتحان کے لازمی قواعد'
                : isHindi
                  ? 'परीक्षा के अनिवार्य नियम'
                  : 'Mandatory Exam Rules'}
            </h2>
            <ol className="space-y-3.5">
              {rulesList.map((rule) => (
                <li key={rule.num} className="flex items-start gap-3">
                  <span className="text-xs font-black text-emerald-800 tabular-nums pt-0.5 shrink-0">
                    {rule.num}.
                  </span>
                  <div className="space-y-0.5">
                    <div className="text-xs sm:text-sm font-bold text-slate-900">{rule.title}</div>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {rule.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Compact Palette Color Legend */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-700">
                {isUrdu
                  ? 'سوالات کے رنگوں کی پہچان:'
                  : isHindi
                    ? 'प्रश्न पैलेट के रंग संकेत:'
                    : 'Question Palette Color Guide:'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded bg-emerald-600 inline-block shrink-0" />
                  <span>{isUrdu ? 'حل شدہ' : isHindi ? 'उत्तर दिया गया' : 'Answered'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded bg-amber-500 inline-block shrink-0" />
                  <span>{isUrdu ? 'ریویو کے لیے' : isHindi ? 'रिव्यू चिह्नित' : 'Marked for Review'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded bg-rose-50 border border-rose-300 inline-block shrink-0" />
                  <span>{isUrdu ? 'جواب نہیں دیا' : isHindi ? 'देखा, उत्तर नहीं' : 'Not Answered'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded bg-white border border-slate-300 inline-block shrink-0" />
                  <span>{isUrdu ? 'نہیں دیکھا' : isHindi ? 'अभी नहीं देखा' : 'Not Visited'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Mandatory Rules Acceptance Checkbox & Start CTA */}
          <div className="p-5 sm:p-7 bg-slate-50 space-y-4">
            <label
              htmlFor="ctet-rules-accept-checkbox"
              className={`flex items-start gap-3.5 p-4 rounded-xl border transition-colors cursor-pointer select-none ${
                rulesAccepted
                  ? 'bg-emerald-50/80 border-emerald-400 text-slate-900'
                  : 'bg-white border-slate-300 hover:border-slate-400 text-slate-800'
              }`}
            >
              <input
                id="ctet-rules-accept-checkbox"
                type="checkbox"
                checked={rulesAccepted}
                onChange={(e) => setRulesAccepted(e.target.checked)}
                className="mt-0.5 w-5 h-5 rounded border-slate-400 accent-emerald-700 cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm font-semibold leading-relaxed">
                {isUrdu
                  ? 'میں نے اوپر دیے گئے تمام امتحانی قواعد اور ہدایات کو بغور پڑھ اور سمجھ لیا ہے۔ میں ان قواعد کو قبول کرتا/کرتی ہوں اور یہ ماک ٹیسٹ شروع کرنے کے لیے تیار ہوں۔'
                  : isHindi
                    ? 'मैंने ऊपर दिए गए सभी परीक्षा नियम और निर्देश ध्यानपूर्वक पढ़ व समझ लिए हैं। मैं इन नियमों को स्वीकार करता/करती हूँ और यह मॉक टेस्ट शुरू करने के लिए सहमत हूँ।'
                    : 'I have carefully read and understood all the exam rules and instructions above. I accept these terms and am ready to begin the mock test.'}
              </span>
            </label>

            {!rulesAccepted && (
              <p className="text-xs font-medium text-amber-800 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-700" />
                <span>
                  {isUrdu
                    ? 'ٹیسٹ شروع کرنے کے لیے براہِ کرم اوپر موجود چیک باکس پر ٹک کریں۔'
                    : isHindi
                      ? 'टेस्ट शुरू करने के लिए कृपया ऊपर दिए गए नियम स्वीकृति चेकबॉक्स पर टिक करें।'
                      : 'Please tick the declaration checkbox above to enable the Start Test button.'}
                </span>
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleCancelInstructions}
                className="min-h-[46px] px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-bold transition-colors cursor-pointer"
              >
                {isUrdu ? 'منسوخ کریں / واپس جائیں' : isHindi ? 'वापस जाएं' : 'Cancel & Go Back'}
              </button>

              <button
                type="button"
                disabled={!rulesAccepted}
                onClick={handleConfirmStartFromInstructions}
                className={`min-h-[48px] px-6 rounded-xl text-sm font-black transition-colors flex items-center justify-center gap-2 ${
                  rulesAccepted
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap">
                  {isTimedTarget
                    ? isUrdu
                      ? 'میں تیار ہوں — ٹیسٹ شروع کریں'
                      : isHindi
                        ? 'मैं तैयार हूँ — टेस्ट शुरू करें'
                        : 'I Am Ready — Start Test'
                    : isUrdu
                      ? 'میں تیار ہوں — پریکٹس شروع کریں'
                      : isHindi
                        ? 'मैं तैयार हूँ — प्रैक्टिस शुरू करें'
                        : 'I Am Ready — Start Practice'}
                </span>
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ============================================================================
  // PHASE 2: ACTIVE 150-QUESTION ONLINE CBT EXAM WORKSPACE
  // ============================================================================
  if (viewPhase === 'exam') {
    const isCurrentUrdu = currentQuestion.languageMode === 'ur';
    const isCurrentHindiOnly = currentQuestion.languageMode === 'hi';
    const selectedOption = answers[currentIndex];
    const isPracticeAnswered = selectedMode === 'practice' && selectedOption !== undefined;
    const isLowTime = selectedMode === 'timed_cbt' && remainingSeconds <= 15 * 60;
    const isCriticalTime = selectedMode === 'timed_cbt' && remainingSeconds <= 5 * 60;

    // Palette indices based on scope toggle
    const paletteIndices: number[] =
      paletteScope === 'all'
        ? activePaper.questions.map((_, i) => i)
        : Array.from(
            { length: activeSection.endIndex - activeSection.startIndex + 1 },
            (_, k) => activeSection.startIndex + k
          );

    const renderPaletteBody = (showActions = true) => (
      <div className="space-y-4">
        {/* Scope Switcher: Active Section vs All */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black text-slate-900">
            {isHindi ? 'प्रश्न पैलेट' : isUrdu ? 'سوالات کی فہرست' : 'Question Palette'}
          </span>
          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setPaletteScope('section')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                paletteScope === 'section' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {activeSection.shortLabel} ({activeSection.count})
            </button>
            {activePaper.sections.length > 1 && (
              <button
                type="button"
                onClick={() => setPaletteScope('all')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap ${
                  paletteScope === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                All {activePaper.totalQuestions}
              </button>
            )}
          </div>
        </div>

        {/* Dual-Coded Status Legend */}
        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-bold flex items-center justify-center tabular-nums shrink-0">
              {paletteStats.answeredCount}
            </span>
            <span>{isHindi ? 'उत्तरित' : isUrdu ? 'حل شدہ' : 'Answered'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-md bg-rose-50 border border-rose-300 text-rose-700 font-bold flex items-center justify-center tabular-nums shrink-0">
              {paletteStats.notAnsweredCount}
            </span>
            <span>{isHindi ? 'अनुत्तरित' : isUrdu ? 'غیر حل شدہ' : 'Not Answered'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-md bg-amber-500 text-white font-bold flex items-center justify-center tabular-nums shrink-0">
              {paletteStats.markedOnlyCount}
            </span>
            <span>{isHindi ? 'समीक्षा हेतु' : isUrdu ? 'ریویو' : 'Marked'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-md bg-indigo-600 text-white font-bold flex items-center justify-center tabular-nums shrink-0">
              {paletteStats.answeredAndMarkedCount}
            </span>
            <span>{isHindi ? 'उत्तर + समीक्षा' : isUrdu ? 'حل + ریویو' : 'Ans & Marked'}</span>
          </div>
        </div>

        {/* Numbered Question Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-6 gap-2 max-h-[46vh] overflow-y-auto p-1">
          {paletteIndices.map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToQuestion(idx)}
              className={`min-h-[44px] lg:min-h-[40px] rounded-lg border text-xs font-bold tabular-nums transition-colors cursor-pointer ${getQuestionStatusStyle(
                idx,
                idx === currentIndex
              )}`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {/* Desktop Sidebar Submit + Cancel CTAs (hidden inside mobile navigation-only sheet) */}
        {showActions && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                {isHindi
                  ? `फाइनल सबमिट (${paletteStats.totalAnswered}/${activePaper.totalQuestions})`
                  : isUrdu
                    ? `فائنل جمع کریں (${paletteStats.totalAnswered}/${activePaper.totalQuestions})`
                    : `Final Submit (${paletteStats.totalAnswered}/${activePaper.totalQuestions})`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowCancelConfirm(true)}
              className="w-full min-h-[42px] rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer transition-colors"
            >
              {isHindi
                ? 'टेस्ट रद्द करें (Cancel Test)'
                : isUrdu
                  ? 'ٹیسٹ منسوخ کریں (Cancel)'
                  : 'Cancel Test'}
            </button>
          </div>
        )}
      </div>
    );

    return (
      <div dir={uiDir} className="max-w-7xl mx-auto px-2.5 sm:px-5 pb-32 lg:pb-12 pt-1 space-y-3">
        {/* Compact Sticky Exam Bar (Top Hard-Reach Zone · Isolated Final Submit) */}
        <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-2.5 sm:px-4 py-2 sm:py-2.5 shadow-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left: Cancel/Back + Exam Year + Class Provenance */}
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setShowCancelConfirm(true)}
                className="min-h-[40px] px-2.5 sm:px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 flex items-center justify-center gap-1.5 text-rose-700 text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
                title={isHindi ? 'टेस्ट रद्द करें' : isUrdu ? 'ٹیسٹ منسوخ کریں' : 'Cancel Test'}
              >
                <X className="w-4 h-4 shrink-0" />
                <span>{isHindi ? 'रद्द करें' : isUrdu ? 'منسوخ' : 'Cancel'}</span>
              </button>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {isUrdu ? activePaper.sessionNameUr : isHindi ? activePaper.sessionNameHi : activePaper.sessionNameEn}{' '}
                  <span className="text-slate-500 font-semibold">· {activePaper.examDateEn}</span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-800 truncate">
                  {isUrdu ? activePaper.classLevelUr : isHindi ? activePaper.classLevelHi : activePaper.classLevelEn} ·{' '}
                  {isUrdu
                    ? activePaper.languagePairLabelUr
                    : isHindi
                      ? activePaper.languagePairLabelHi
                      : activePaper.languagePairLabelEn}
                </div>
              </div>
            </div>

            {/* Right: Timer + Medium/Font Controls + Submit */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Bilingual switcher (for core subjects) OR Urdu font switcher (for Language II) */}
              {!isCurrentUrdu && !isCurrentHindiOnly && (
                <button
                  type="button"
                  onClick={() =>
                    setDisplayMedium((prev) =>
                      prev === 'bilingual' ? 'hi' : prev === 'hi' ? 'en' : 'bilingual'
                    )
                  }
                  className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  {displayMedium === 'bilingual' ? 'हिन्दी + EN' : displayMedium === 'hi' ? 'हिन्दी' : 'EN'}
                </button>
              )}

              {isCurrentUrdu && (
                <button
                  type="button"
                  onClick={() =>
                    setUrduFontSize((prev) =>
                      prev === 'medium' ? 'large' : prev === 'large' ? 'xlarge' : 'medium'
                    )
                  }
                  className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer flex items-center gap-1"
                  title="Urdu Text Size"
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>{urduFontSize === 'medium' ? 'A' : urduFontSize === 'large' ? 'A+' : 'A++'}</span>
                </button>
              )}

              {/* Live HH:MM:SS Timer */}
              <div
                className={`min-h-[38px] px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-mono font-black tabular-nums ${
                  isCriticalTime
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : isLowTime
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {selectedMode === 'timed_cbt'
                    ? formatClockHMS(remainingSeconds)
                    : formatClockHMS(elapsedSeconds)}
                </span>
                {selectedMode === 'timed_cbt' && (
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="ms-1 p-1 rounded hover:bg-slate-200 text-slate-700 cursor-pointer"
                    aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
                  >
                    {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  </button>
                )}
              </div>

              {/* Isolated Final Submit Button (Separated in Top Header from Bottom Thumb Nav) */}
              <div className="ps-1.5 sm:ps-2 ms-0.5 border-s border-slate-200 flex items-center">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(true)}
                  className="min-h-[40px] px-3 sm:px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white text-xs font-bold cursor-pointer whitespace-nowrap flex items-center gap-1.5 transition-all"
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isHindi
                      ? 'फाइनल सबमिट'
                      : isUrdu
                        ? 'فائنل جمع'
                        : 'Final Submit'}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Multi-Section Horizontal Switcher Bar (hidden for single-section 30-Q tests to save mobile height) */}
          {activePaper.sections.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {activePaper.sections.map((sec) => {
                const isActiveSec = sec.id === activeSection.id;
                const secAnswered = sectionAnsweredCounts[sec.id] || 0;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => jumpToQuestion(sec.startIndex)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 border ${
                      isActiveSec
                        ? 'bg-emerald-700 text-white border-emerald-800'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{sec.shortLabel}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        isActiveSec ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      {secAnswered}/{sec.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Restored Progress Notice (after sleep / reload) */}
        {restoredNotice && !isPaused && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-900 text-xs sm:text-sm font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>
                {isHindi
                  ? `आपका पिछला टेस्ट सुरक्षित रूप से प्रश्न ${currentIndex + 1} से पुनः शुरू हो गया है (${Object.keys(answers).length} उत्तर सुरक्षित)।`
                  : isUrdu
                    ? `آپ کا ٹیسٹ محفوظ طریقے سے سوال ${currentIndex + 1} سے دوبارہ شروع ہو گیا ہے (${Object.keys(answers).length} جوابات محفوظ)۔`
                    : `Resumed seamlessly at Question ${currentIndex + 1} (${Object.keys(answers).length} saved answers restored).`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setRestoredNotice(false)}
              className="p-1.5 rounded-lg text-emerald-800 hover:bg-emerald-100 cursor-pointer shrink-0"
              aria-label="Dismiss notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Paused Overlay Banner */}
        {isPaused && (
          <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-900 text-sm font-bold">
              <Pause className="w-4 h-4 shrink-0" />
              <span>
                {isHindi
                  ? 'टेस्ट टाइमर रुका हुआ है। जारी रखने के लिए Resume पर क्लिक करें।'
                  : isUrdu
                    ? 'ٹائمر روکا گیا ہے۔ جاری رکھنے کے لیے کلک کریں۔'
                    : 'Exam timer is paused. Click Resume to continue.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResumeExam}
              className="min-h-[40px] px-4 rounded-xl bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              {isHindi ? 'जारी रखें' : isUrdu ? 'جاری رکھیں' : 'Resume'}
            </button>
          </div>
        )}

        {/* Main 2-Column CBT Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT / MAIN STAGE (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Collapsible Unseen Passage Reader (Hindi Lang I or Urdu Lang II) */}
            {currentPassage && (
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowPassage((s) => !s)}
                  className="w-full min-h-[48px] px-4 py-3 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-black text-emerald-800 block">
                      {currentPassage.language === 'ur' ? 'اقتباس / نظم' : 'अपठित गद्यांश / काव्यांश'} ·{' '}
                      {currentPassage.questionRangeLabel}
                    </span>
                    <span
                      dir={currentPassage.language === 'ur' ? 'rtl' : 'ltr'}
                      className={`text-sm font-bold text-slate-900 block mt-0.5 ${
                        currentPassage.language === 'ur' ? 'font-urdu' : ''
                      }`}
                    >
                      {currentPassage.title}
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
                    dir={currentPassage.language === 'ur' ? 'rtl' : 'ltr'}
                    className="p-4 sm:p-5 border-t border-slate-100 space-y-2.5 bg-slate-50/40"
                  >
                    <p
                      className={`text-xs font-semibold text-slate-500 ${
                        currentPassage.language === 'ur' ? 'font-urdu leading-[2]' : ''
                      }`}
                    >
                      {currentPassage.instruction}
                    </p>
                    <div
                      className={`space-y-2 text-slate-900 ${
                        currentPassage.language === 'ur'
                          ? `font-urdu ${urduTextClass}`
                          : 'text-[15px] leading-relaxed'
                      } ${currentPassage.kind === 'poetry' ? 'italic text-center' : ''}`}
                    >
                      {currentPassage.lines.map((line, i) => (
                        <p key={i}>{line}</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Question Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
              {/* Question Provenance Header (Unboxed clean metadata) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-600 font-semibold">
                  <span className="text-slate-900 font-black tabular-nums">
                    Q {currentQuestion.questionNo} / {activePaper.totalQuestions}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-800 font-bold">
                    {getSectionLabel(activeSection, language)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQuestion.topicTag}</span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-800 tabular-nums">
                  {activePaper.paperNumber === 1 ? 'Class 1–5' : 'Class 6–8'} · +1 / 0
                </div>
              </div>

              {/* Question Stem */}
              <div className="space-y-2.5">
                {isCurrentUrdu ? (
                  <p dir="rtl" className={`font-urdu font-bold text-slate-900 whitespace-pre-line ${urduTextClass}`}>
                    {currentQuestion.questionUr}
                  </p>
                ) : isCurrentHindiOnly ? (
                  <p dir="ltr" className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                    {currentQuestion.questionHi}
                  </p>
                ) : (
                  <div dir="ltr" className="space-y-2">
                    {(displayMedium === 'bilingual' || displayMedium === 'hi') && currentQuestion.questionHi && (
                      <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                        {currentQuestion.questionHi}
                      </p>
                    )}
                    {(displayMedium === 'bilingual' || displayMedium === 'en') && currentQuestion.questionEn && (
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

              {/* 4 Touch-Friendly Option Rows (>=52px height) */}
              <div className="space-y-2.5" dir={isCurrentUrdu ? 'rtl' : 'ltr'}>
                {[0, 1, 2, 3].map((optIdx) => {
                  const isSelected = selectedOption === optIdx;
                  const isCorrectOpt = currentQuestion.correctIndex === optIdx;

                  let rowStyle =
                    'bg-white border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 text-slate-900';
                  let markerStyle = 'bg-slate-100 text-slate-700 border-slate-200';

                  if (isPracticeAnswered) {
                    if (isCorrectOpt) {
                      rowStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                      markerStyle = 'bg-emerald-700 text-white border-emerald-700';
                    } else if (isSelected && !isCorrectOpt) {
                      rowStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                      markerStyle = 'bg-rose-600 text-white border-rose-600';
                    } else {
                      rowStyle = 'bg-slate-50/60 border-slate-200 text-slate-500';
                    }
                  } else if (isSelected) {
                    rowStyle = 'bg-emerald-50 border-emerald-600 text-slate-900';
                    markerStyle = 'bg-emerald-700 text-white border-emerald-700';
                  }

                  const optHi = currentQuestion.optionsHi?.[optIdx];
                  const optEn = currentQuestion.optionsEn?.[optIdx];
                  const optUr = currentQuestion.optionsUr?.[optIdx];

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelectOption(optIdx)}
                      disabled={isPracticeAnswered}
                      className={`w-full min-h-[54px] p-3.5 rounded-xl border text-start transition-colors flex items-start gap-3 ${
                        isPracticeAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${rowStyle}`}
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
                            {(displayMedium === 'bilingual' || displayMedium === 'hi') && optHi && (
                              <span className="text-sm sm:text-[15px] font-semibold leading-snug block">
                                {optHi}
                              </span>
                            )}
                            {(displayMedium === 'bilingual' || displayMedium === 'en') && optEn && (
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
                      </div>

                      {isPracticeAnswered && isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-1" />
                      )}
                      {isPracticeAnswered && isSelected && !isCorrectOpt && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Instant Explanation Box in Practice Mode */}
              {isPracticeAnswered && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-900">
                    {selectedOption === currentQuestion.correctIndex ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>
                          {isUrdu ? 'درست جواب! — وضاحت / تشریح' : isHindi ? 'सही उत्तर! — व्याख्या' : 'Correct! — Detailed Explanation'}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                        <span className="text-rose-800">
                          {isUrdu
                            ? `غلط جواب · درست آپشن: ${OPTION_LABELS_URDU[currentQuestion.correctIndex]}`
                            : isHindi
                              ? `गलत उत्तर · सही विकल्प: ${OPTION_LABELS_ENG[currentQuestion.correctIndex]}`
                              : `Incorrect · Correct Option: ${OPTION_LABELS_ENG[currentQuestion.correctIndex]}`}
                        </span>
                      </>
                    )}
                  </div>

                  {currentQuestion.wikhyaUr && (
                    <p dir="rtl" className={`font-urdu font-bold text-slate-900 ${urduOptionClass}`}>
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
              )}

              {/* Mobile-Only Inline Clear Response Utility (keeps bottom sticky dock crisp with 4 thumb actions) */}
              {selectedMode === 'timed_cbt' && selectedOption !== undefined && (
                <div className="pt-3 border-t border-slate-100 flex lg:hidden items-center justify-end">
                  <button
                    type="button"
                    onClick={handleClearResponse}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Eraser className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isHindi
                        ? 'चुना उत्तर हटाएँ'
                        : isUrdu
                          ? 'منتخب جواب صاف کریں'
                          : 'Clear Response'}
                    </span>
                  </button>
                </div>
              )}

              {/* Desktop Bottom CBT Action Bar (hidden on mobile where Fixed Bottom Sticky Dock takes over) */}
              <div className="hidden lg:flex pt-4 border-t border-slate-100 flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevQuestion}
                    disabled={currentIndex === 0}
                    className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                    <span>{isHindi ? 'पिछला' : isUrdu ? 'پچھلا' : 'Prev'}</span>
                  </button>

                  {selectedMode === 'timed_cbt' && (
                    <button
                      type="button"
                      onClick={handleClearResponse}
                      disabled={selectedOption === undefined}
                      className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>{isHindi ? 'हटाएँ' : isUrdu ? 'صاف' : 'Clear'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleMarkReview}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                      markedForReview[currentIndex]
                        ? 'bg-amber-50 border-amber-400 text-amber-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>
                      {markedForReview[currentIndex]
                        ? isHindi
                          ? 'समीक्षा चिह्नित'
                          : isUrdu
                            ? 'نشان زد'
                            : 'Marked'
                        : isHindi
                          ? 'समीक्षा हेतु'
                          : isUrdu
                            ? 'ریویو'
                            : 'Mark Review'}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleSaveAndNext}
                  className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                  <span>
                    {currentIndex === activePaper.questions.length - 1
                      ? isHindi
                        ? 'टेस्ट समाप्त करें'
                        : isUrdu
                          ? 'ٹیسٹ مکمل کریں'
                          : 'Finish Test'
                      : isHindi
                        ? 'सेव व अगला'
                        : isUrdu
                          ? 'محفوظ و اگلا'
                          : 'Save & Next'}
                  </span>
                  <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT DESKTOP PALETTE SIDEBAR (4 cols) */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-28 bg-white border border-slate-200 rounded-2xl p-4">
            {renderPaletteBody(true)}
          </aside>
        </div>

        {/* MOBILE STICKY BOTTOM DOCK: Question Navigation & Palette Trigger Only (Zero Submit Risk) */}
        <div
          dir={uiDir}
          className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
        >
          <div className="max-w-xl mx-auto grid grid-cols-4 gap-1.5 items-center">
            {/* 1. Previous Question */}
            <button
              type="button"
              onClick={handlePrevQuestion}
              disabled={currentIndex === 0}
              className="min-h-[46px] px-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 active:scale-[0.98] disabled:opacity-40 text-xs font-bold text-slate-800 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-all"
            >
              <ArrowLeft className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{isHindi ? 'पिछला' : isUrdu ? 'پچھلا' : 'Prev'}</span>
            </button>

            {/* 2. Question Palette Trigger (Opens Slide-Up Bottom Sheet) */}
            <button
              type="button"
              onClick={() => setIsPaletteOpenMobile(true)}
              className="min-h-[46px] px-2 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-xs font-black text-slate-900 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums transition-all"
              aria-label={isHindi ? 'प्रश्न पैलेट खोलें' : isUrdu ? 'سوالات کی فہرست کھولیں' : 'Open Question Palette'}
            >
              <Grid className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {currentIndex + 1}/{activePaper.totalQuestions}
              </span>
            </button>

            {/* 3. Mark for Review */}
            <button
              type="button"
              onClick={handleToggleMarkReview}
              className={`min-h-[46px] px-2 rounded-xl border active:scale-[0.98] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-all ${
                markedForReview[currentIndex]
                  ? 'bg-amber-50 border-amber-400 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Flag className="w-3.5 h-3.5 shrink-0" />
              <span>
                {markedForReview[currentIndex]
                  ? isHindi
                    ? 'चिह्नित'
                    : isUrdu
                      ? 'نشان زد'
                      : 'Marked'
                  : isHindi
                    ? 'रिव्यू'
                    : isUrdu
                      ? 'ریویو'
                      : 'Review'}
              </span>
            </button>

            {/* 4. Save & Next (or Finish on Last Question -> opens Confirm Modal) */}
            <button
              type="button"
              onClick={handleSaveAndNext}
              className="min-h-[46px] px-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-all"
            >
              <span>
                {currentIndex === activePaper.questions.length - 1
                  ? isHindi
                    ? 'अंतिम'
                    : isUrdu
                      ? 'مکمل'
                      : 'Finish'
                  : isHindi
                    ? 'अगला'
                    : isUrdu
                      ? 'اگلا'
                      : 'Next'}
              </span>
              <ArrowRight className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile Slide-Up Question Palette Sheet (Navigation Only — No Submit Button Here) */}
        {isPaletteOpenMobile && (
          <div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end lg:hidden"
            onClick={() => setIsPaletteOpenMobile(false)}
          >
            <div
              className="w-full bg-white rounded-t-3xl px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-h-[82vh] overflow-y-auto space-y-4 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Centered Drag Handle Affordance */}
              <div className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto" />

              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-black text-slate-900 truncate">
                    {isUrdu
                      ? activePaper.sessionNameUr
                      : isHindi
                        ? activePaper.sessionNameHi
                        : activePaper.sessionNameEn}{' '}
                    · {activeSection.shortLabel}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    {isHindi
                      ? `उत्तरित: ${paletteStats.totalAnswered}/${activePaper.totalQuestions} · किसी भी प्रश्न पर जाएँ`
                      : isUrdu
                        ? `حل شدہ: ${paletteStats.totalAnswered}/${activePaper.totalQuestions} · کسی بھی سوال پر جائیں`
                        : `Answered: ${paletteStats.totalAnswered}/${activePaper.totalQuestions} · Tap any question to jump`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPaletteOpenMobile(false)}
                  aria-label={isHindi ? 'पैलेट बंद करें' : isUrdu ? 'فہرست بند کریں' : 'Close Palette'}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4 text-slate-700" />
                </button>
              </div>
              {renderPaletteBody(false)}
            </div>
          </div>
        )}

        {/* Inline Final Submit Confirmation Modal with Counts, Per-Section Summary & Explicit Yes/No */}
        {showSubmitConfirm && (() => {
          const totalQuestionsCount = activePaper.questions.length;
          const totalAnsweredCount = paletteStats.totalAnswered;
          const unansweredTotalCount = Math.max(0, totalQuestionsCount - totalAnsweredCount);
          const markedReviewTotalCount =
            paletteStats.markedOnlyCount + paletteStats.answeredAndMarkedCount;
          let firstUnansweredIdx = -1;
          for (let i = 0; i < totalQuestionsCount; i++) {
            if (answers[i] === undefined) {
              firstUnansweredIdx = i;
              break;
            }
          }

          const handleJumpToFirstUnanswered = () => {
            setShowSubmitConfirm(false);
            if (firstUnansweredIdx !== -1) {
              jumpToQuestion(firstUnansweredIdx);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          };

          return (
            <div
              className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
              onClick={() => setShowSubmitConfirm(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="ctet-submit-dialog-title"
                className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 id="ctet-submit-dialog-title" className="text-lg font-black text-slate-900">
                      {isHindi
                        ? 'क्या आप वाकई टेस्ट सबमिट करना चाहते हैं?'
                        : isUrdu
                          ? 'کیا آپ واقعی ٹیسٹ جمع کرنا چاہتے ہیں؟'
                          : 'Are You Sure You Want to Submit the Test?'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {isUrdu
                        ? `${activePaper.sessionNameUr} · ${activePaper.classLevelUr}`
                        : isHindi
                          ? `${activePaper.sessionNameHi} · ${activePaper.classLevelHi}`
                          : `${activePaper.sessionNameEn} · ${activePaper.classLevelEn}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(false)}
                    aria-label={isHindi ? 'बंद करें' : isUrdu ? 'بند کریں' : 'Close'}
                    className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4 text-slate-600" />
                  </button>
                </div>

                {/* Unboxed 3-Metric Tabular Tally Strip: Answered / Unanswered / Marked */}
                <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-100">
                  <div>
                    <div className="text-xl font-black text-emerald-700 tabular-nums">
                      {totalAnsweredCount}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {isHindi ? 'उत्तरित प्रश्न' : isUrdu ? 'حل شدہ' : 'Answered'}
                    </div>
                  </div>
                  <div className="border-s border-slate-100 ps-3">
                    <div
                      className={`text-xl font-black tabular-nums ${
                        unansweredTotalCount > 0 ? 'text-amber-700' : 'text-slate-400'
                      }`}
                    >
                      {unansweredTotalCount}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {isHindi ? 'अनुत्तरित प्रश्न' : isUrdu ? 'غیر حل شدہ' : 'Unanswered'}
                    </div>
                  </div>
                  <div className="border-s border-slate-100 ps-3">
                    <div className="text-xl font-black text-indigo-700 tabular-nums">
                      {markedReviewTotalCount}
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      {isHindi ? 'रिव्यू चिह्नित' : isUrdu ? 'ریویو نشان زد' : 'Marked'}
                    </div>
                  </div>
                </div>

                {/* Explicit Unanswered Questions Warning OR All-Answered Confirmation */}
                {unansweredTotalCount > 0 ? (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center gap-2 text-amber-950 font-black text-xs sm:text-sm">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span className="tabular-nums">
                        {isHindi
                          ? `${unansweredTotalCount} प्रश्न अभी भी अनुत्तरित हैं`
                          : isUrdu
                            ? `${unansweredTotalCount} سوالات ابھی بھی غیر حل شدہ ہیں`
                            : `${unansweredTotalCount} Question${unansweredTotalCount === 1 ? '' : 's'} Still Unanswered`}
                      </span>
                    </div>
                    <p className="text-xs text-amber-900 leading-relaxed tabular-nums">
                      {isHindi
                        ? `आपने ${totalQuestionsCount} में से ${totalAnsweredCount} प्रश्नों के उत्तर दिए हैं। सबमिट करने के बाद आप उत्तर नहीं बदल सकेंगे।`
                        : isUrdu
                          ? `آپ نے ${totalQuestionsCount} میں سے ${totalAnsweredCount} سوالات کے جوابات دیے ہیں۔ جمع کرنے کے بعد آپ جوابات تبدیل نہیں کر سکیں گے۔`
                          : `You have answered ${totalAnsweredCount} of ${totalQuestionsCount} questions. Once submitted, your answers cannot be edited.`}
                    </p>
                    <button
                      type="button"
                      onClick={handleJumpToFirstUnanswered}
                      className="min-h-[38px] px-3 rounded-lg bg-white border border-amber-300 hover:bg-amber-100/60 text-amber-950 text-xs font-bold transition-colors cursor-pointer tabular-nums"
                    >
                      {isHindi
                        ? `पहले अनुत्तरित प्रश्न (Q${firstUnansweredIdx + 1}) पर जाएँ`
                        : isUrdu
                          ? `پہلے غیر حل شدہ سوال (Q${firstUnansweredIdx + 1}) پر جائیں`
                          : `Jump to First Unanswered (Q${firstUnansweredIdx + 1})`}
                    </button>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center gap-2.5 text-emerald-900 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="tabular-nums">
                      {isHindi
                        ? `सभी ${totalQuestionsCount} प्रश्नों के उत्तर दिए जा चुके हैं। फाइनल सबमिट के बाद आप उत्तर नहीं बदल सकेंगे।`
                        : isUrdu
                          ? `تمام ${totalQuestionsCount} سوالات کے جوابات دیے جا چکے ہیں۔ جمع کرنے کے بعد آپ جوابات تبدیل نہیں کر سکیں گے۔`
                          : `All ${totalQuestionsCount} questions have been answered. Once submitted, answers cannot be edited.`}
                    </span>
                  </div>
                )}

                {/* Per-Section Submission Summary Table */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3 text-start font-semibold">
                          {isHindi ? 'विषय' : isUrdu ? 'مضمون' : 'Section'}
                        </th>
                        <th className="py-2 px-3 text-end font-semibold">
                          {isHindi ? 'उत्तरित' : isUrdu ? 'حل شدہ' : 'Answered'}
                        </th>
                        <th className="py-2 px-3 text-end font-semibold">
                          {isHindi ? 'अनुत्तरित' : isUrdu ? 'باقی' : 'Unanswered'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {activePaper.sections.map((sec) => {
                        const ansCount = sectionAnsweredCounts[sec.id] || 0;
                        const remCount = sec.count - ansCount;
                        return (
                          <tr key={sec.id}>
                            <td className="py-2 px-3 font-semibold text-slate-800">
                              {getSectionLabel(sec, language)}
                            </td>
                            <td className="py-2 px-3 text-end font-bold text-emerald-700 tabular-nums">
                              {ansCount}
                            </td>
                            <td
                              className={`py-2 px-3 text-end tabular-nums ${
                                remCount > 0 ? 'font-bold text-amber-700' : 'text-slate-400'
                              }`}
                            >
                              {remCount}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Explicit No / Yes Final Confirmation Buttons */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(false)}
                    className="min-h-[46px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    {isHindi
                      ? 'नहीं, वापस टेस्ट पर जाएँ'
                      : isUrdu
                        ? 'نہیں، واپس ٹیسٹ پر جائیں'
                        : 'No, Go Back to Test'}
                  </button>
                  <button
                    type="button"
                    onClick={() => finalizeExam(elapsedSeconds)}
                    className="min-h-[46px] px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {isHindi
                        ? 'हाँ, फाइनल सबमिट करें'
                        : isUrdu
                          ? 'جی ہاں، فائنل جمع کریں'
                          : 'Yes, Final Submit'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Inline Cancel Mock Test Confirmation Modal (No window.confirm) */}
        {showCancelConfirm && (
          <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {isHindi
                      ? 'क्या आप यह मॉक टेस्ट रद्द करना चाहते हैं?'
                      : isUrdu
                        ? 'کیا آپ یہ ماک ٹیسٹ منسوخ کرنا چاہتے ہیں؟'
                        : 'Cancel This Mock Test?'}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {isHindi
                      ? 'टेस्ट रद्द करने पर आपके वर्तमान उत्तर सहेजे नहीं जाएँगे और आप वापस CTET पेपर सूची पर लौट जाएँगे।'
                      : isUrdu
                        ? 'ٹیسٹ منسوخ کرنے پر آپ کے موجودہ جوابات محفوظ نہیں ہوں گے اور آپ واپس CTET پیپرز کی فہرست میں آ جائیں گے۔'
                        : 'If you cancel now, your current progress will be discarded and you will return to the CTET Exam Archive.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(false)}
                  className="min-h-[36px] min-w-[36px] rounded-lg hover:bg-slate-100 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(false)}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {isHindi ? 'टेस्ट जारी रखें' : isUrdu ? 'ٹیسٹ جاری رکھیں' : 'Continue Test'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancelTest}
                  className="min-h-[44px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  {isHindi ? 'हाँ, टेस्ट रद्द करें' : isUrdu ? 'جی ہاں، منسوخ کریں' : 'Yes, Cancel Test'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // PHASE 3A: DIRECT TEST-LIKE RESULT & IN-TEST WRONG ANSWERS REVIEW WORKSPACE
  // ============================================================================
  if (viewPhase === 'review') {
    const reviewEntries: CtetReviewAttemptEntry[] = [{ paper: activePaper, answers }];

    const backText = isUrdu
      ? 'واپس پیپرز فہرست'
      : isHindi
        ? 'वापस पेपर सूची'
        : 'Back to Exams';

    return (
      <CtetSolutionReviewView
        key={`${reviewScope}_${activePaper.id}_${reviewInstanceKey}`}
        scope="single_paper"
        entries={reviewEntries}
        initialStatusFilter={reviewLaunchStatus}
        initialSubjectKey={reviewLaunchSubject}
        language={language}
        displayMedium={displayMedium}
        onChangeDisplayMedium={setDisplayMedium}
        urduFontSize={urduFontSize}
        onCycleUrduFontSize={() =>
          setUrduFontSize((prev) =>
            prev === 'medium' ? 'large' : prev === 'large' ? 'xlarge' : 'medium'
          )
        }
        backLabel={backText}
        onBack={() => {
          setIsReviewPaletteOpenMobile(false);
          setViewPhase('lobby');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        scoreSummary={{
          correct: resultSummary.correct,
          wrong: resultSummary.wrong,
          skipped: resultSummary.skipped,
          total: resultSummary.total,
          percentage: resultSummary.percentage,
          elapsedLabel: formatClockHMS(elapsedSeconds),
          qualifiedGeneral: resultSummary.qualifiedGeneral,
          qualifiedReserved: resultSummary.qualifiedReserved,
          autoSubmitted: wasAutoSubmitted,
          durationMinutes: activePaper.durationMinutes,
        }}
        onRetake={() => openPreTestInstructions(activePaper, selectedMode, 0, 'review')}
        onShareScore={handleShareScore}
        onPaletteOpenChange={setIsReviewPaletteOpenMobile}
        externalPaletteCloseSignal={reviewPaletteCloseSignal}
      />
    );
  }

  // ============================================================================
  // PHASE 3B: RESULT SCORECARD & FULL 150-QUESTION WIKHYA REVIEW
  // ============================================================================
  return (
    <div dir={uiDir} className="max-w-6xl mx-auto px-3 sm:px-6 pb-28 pt-2 space-y-6">
      {/* Top Back to CTET Archive Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setViewPhase('lobby');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
          <span>
            {isHindi
              ? 'वापस CTET पेपर सूची'
              : isUrdu
                ? 'واپس CTET پیپرز فہرست'
                : 'Back to CTET Exams'}
          </span>
        </button>
      </div>

      {/* Auto-Submitted Time Expiry Notice */}
      {wasAutoSubmitted && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3.5 flex items-center gap-2.5 text-amber-950 text-xs sm:text-sm font-bold">
          <Clock className="w-4 h-4 shrink-0 text-amber-700" />
          <span>
            {isHindi
              ? `निर्धारित ${activePaper.durationMinutes} मिनट का समय पूरा होने पर आपका टेस्ट स्वतः सबमिट कर दिया गया है और सभी सुरक्षित उत्तरों के आधार पर परिणाम तैयार है।`
              : isUrdu
                ? `مقررہ ${activePaper.durationMinutes} منٹ کا وقت مکمل ہونے پر آپ کا ٹیسٹ خودکار طور پر جمع کر دیا گیا ہے اور تمام محفوظ جوابات کے مطابق نتیجہ تیار ہے۔`
                : `Time expired (${activePaper.durationMinutes} minutes completed) — your exam was automatically submitted using all saved answers.`}
          </span>
        </div>
      )}

      {/* Scorecard Header */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-emerald-800 tabular-nums">
              {activePaper.examYear} · {isUrdu ? activePaper.examDateUr : isHindi ? activePaper.examDateHi : activePaper.examDateEn} ·{' '}
              {isUrdu ? activePaper.classLevelUr : isHindi ? activePaper.classLevelHi : activePaper.classLevelEn} ·{' '}
              {isUrdu ? activePaper.languagePairLabelUr : isHindi ? activePaper.languagePairLabelHi : activePaper.languagePairLabelEn}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              {isUrdu ? activePaper.titleUr : isHindi ? activePaper.titleHi : activePaper.titleEn}
            </h1>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Award
                className={`w-4 h-4 shrink-0 ${
                  resultSummary.qualifiedGeneral
                    ? 'text-emerald-700'
                    : resultSummary.qualifiedReserved
                      ? 'text-amber-600'
                      : 'text-slate-500'
                }`}
              />
              <span
                className={
                  resultSummary.qualifiedGeneral
                    ? 'text-emerald-800'
                    : resultSummary.qualifiedReserved
                      ? 'text-amber-700'
                      : 'text-slate-600'
                }
              >
                {resultSummary.qualifiedGeneral
                  ? isHindi
                    ? `उत्तीर्ण (CBSE सामान्य श्रेणी ${activePaper.passMarksGeneral}/${activePaper.totalQuestions} · 60%+ मानक पूर्ण)`
                    : isUrdu
                      ? `کامیاب (CBSE جنرل ${activePaper.passMarksGeneral}/${activePaper.totalQuestions} · 60%+ معیار مکمل)`
                      : `Qualified — Meets CBSE General Benchmark (${activePaper.passMarksGeneral}/${activePaper.totalQuestions} · 60%+)`
                  : resultSummary.qualifiedReserved
                    ? isHindi
                      ? `उत्तीर्ण (OBC/SC/ST ${activePaper.passMarksReserved}/${activePaper.totalQuestions} · 55%+ मानक पूर्ण)`
                      : isUrdu
                        ? `کامیاب (OBC/SC/ST ${activePaper.passMarksReserved}/${activePaper.totalQuestions} · 55%+ معیار مکمل)`
                        : `Qualified — Meets Reserved Category Benchmark (${activePaper.passMarksReserved}/${activePaper.totalQuestions} · 55%+)`
                    : isHindi
                      ? `अधिक अभ्यास आवश्यक — नीचे सभी ${activePaper.totalQuestions} प्रश्नों की व्याख्या देखें`
                      : isUrdu
                        ? `مزید مشق درکار ہے — نیچے تمام ${activePaper.totalQuestions} سوالات کی وضاحت دیکھیں`
                        : `Keep Practicing — Review full ${activePaper.totalQuestions}-question explanations below`}
              </span>
            </div>
          </div>

          {/* Primary Total Score Display */}
          <div className="flex items-baseline gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
            <span className="text-4xl sm:text-5xl font-black text-emerald-700 tabular-nums">
              {resultSummary.correct}
            </span>
            <span className="text-lg font-bold text-slate-400 tabular-nums">/ {resultSummary.total}</span>
            <span className="ms-2 text-base font-black text-slate-900 tabular-nums">
              ({resultSummary.percentage}%)
            </span>
          </div>
        </div>

        {/* Summary Counts Strip (Clickable to jump straight into Test-Like Review Workspace) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
          <button
            type="button"
            onClick={() => openSinglePaperReview('correct', 'all')}
            className="text-start p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 hover:border-emerald-400 transition-colors cursor-pointer"
          >
            <div className="text-slate-600 font-semibold">{isHindi ? 'सही उत्तर' : isUrdu ? 'درست' : 'Correct'}</div>
            <div className="text-xl font-black text-emerald-800 tabular-nums mt-0.5">{resultSummary.correct}</div>
          </button>
          <button
            type="button"
            onClick={() => openSinglePaperReview('wrong', 'all')}
            className="text-start p-3 rounded-xl bg-rose-50/80 hover:bg-rose-50 border border-rose-300 hover:border-rose-500 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-rose-800 font-bold">{isHindi ? 'गलत उत्तर' : isUrdu ? 'غلط جوابات' : 'Wrong'}</span>
              <span className="text-[10px] font-black text-rose-700 underline">
                {isUrdu ? 'دیکھیں' : isHindi ? 'देखें' : 'Review'}
              </span>
            </div>
            <div className="text-xl font-black text-rose-700 tabular-nums mt-0.5">{resultSummary.wrong}</div>
          </button>
          <button
            type="button"
            onClick={() => openSinglePaperReview('unattempted', 'all')}
            className="text-start p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <div className="text-slate-600 font-semibold">{isHindi ? 'छोड़े गए' : isUrdu ? 'چھوڑے گئے' : 'Skipped'}</div>
            <div className="text-xl font-black text-slate-800 tabular-nums mt-0.5">{resultSummary.skipped}</div>
          </button>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-slate-600 font-semibold">{isHindi ? 'लगा समय' : isUrdu ? 'لگا وقت' : 'Time Taken'}</div>
            <div className="text-xl font-black text-slate-900 font-mono tabular-nums mt-0.5">
              {formatClockHMS(elapsedSeconds)}
            </div>
          </div>
        </div>

        {/* Subject-Wise Performance Table (Tap any Subject Row to inspect its Wrong Answers in Test-Like Mode) */}
        <div className="border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2.5 px-3 text-start font-semibold">
                  {isHindi ? 'विषय (Section)' : isUrdu ? 'مضمون (کلک کریں)' : 'Subject Section'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">{isHindi ? 'कुल' : isUrdu ? 'کل' : 'Total'}</th>
                <th className="py-2.5 px-3 text-end font-semibold text-emerald-700">
                  {isHindi ? 'सही' : isUrdu ? 'درست' : 'Correct'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold text-rose-600">
                  {isHindi ? 'गलत' : isUrdu ? 'غلط' : 'Wrong'}
                </th>
                <th className="py-2.5 px-3 text-end font-semibold">{isHindi ? 'छोड़े' : isUrdu ? 'چھوڑے' : 'Skipped'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resultSummary.sectionScores.map((s) => (
                <tr
                  key={s.sectionId}
                  onClick={() => openSinglePaperReview(s.wrong > 0 ? 'wrong' : 'all', s.sectionId)}
                  className="hover:bg-rose-50/40 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 px-3 font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <span>{s.label}</span>
                      <ChevronRight className={`w-3.5 h-3.5 text-slate-400 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-end tabular-nums text-slate-600">{s.total}</td>
                  <td className="py-2.5 px-3 text-end tabular-nums font-black text-emerald-700">{s.correct}</td>
                  <td className="py-2.5 px-3 text-end tabular-nums font-black text-rose-600">{s.wrong}</td>
                  <td className="py-2.5 px-3 text-end tabular-nums text-slate-500">{s.skipped}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Result Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => openSinglePaperReview('wrong', 'all')}
            className="min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <XCircle className="w-4 h-4 shrink-0" />
            <span>
              {isHindi
                ? `गलत जवाब देखें (${resultSummary.wrong})`
                : isUrdu
                  ? `غلط جوابات دیکھیں (${resultSummary.wrong})`
                  : `Review Wrong Answers (${resultSummary.wrong})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => openSinglePaperReview('all', 'all')}
            className="min-h-[44px] px-4 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>
              {isHindi
                ? 'टेस्ट जैसा रिव्यू (सभी प्रश्न)'
                : isUrdu
                  ? 'ٹیسٹ جیسا ریویو (تمام سوالات)'
                  : 'Test-Like Review (All Qs)'}
            </span>
          </button>
          <button
            type="button"
            dir="ltr"
            onClick={() => openPreTestInstructions(activePaper, selectedMode, 0, 'result')}
            className="min-h-[44px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Re-attempt</span>
          </button>
          <button
            type="button"
            onClick={() => setViewPhase('lobby')}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>
              {isHindi
                ? 'सभी CTET फ़ोल्डर'
                : isUrdu
                  ? 'تمام CTET فولڈرز'
                  : 'All CTET Folders'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleShareScore}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>{isHindi ? 'रिजल्ट शेयर करें' : isUrdu ? 'نتیجہ شیئر کریں' : 'Share Scorecard'}</span>
          </button>
        </div>
      </section>

      {/* Filterable Full 150-Question Wikhya Review */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-black text-slate-900">
              {isHindi
                ? `विस्तृत उत्तर-कुंजी और व्याख्या (${filteredReviewItems.length} प्रश्न)`
                : isUrdu
                  ? `مکمل جوابات اور وضاحت (${filteredReviewItems.length} سوالات)`
                  : `Detailed Answer Key & Explanations (${filteredReviewItems.length} Questions)`}
            </h2>
            <button
              type="button"
              onClick={() => openSinglePaperReview(reviewStatusFilter, reviewSectionFilter)}
              className="min-h-[36px] px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Grid className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                {isUrdu
                  ? 'ٹیسٹ موڈ میں کھولیں'
                  : isHindi
                    ? 'टेस्ट मोड में खोलें'
                    : 'Open in Test-Like View'}
              </span>
            </button>
          </div>

          {/* Status Filter */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
            {(
              [
                { id: 'all', label: isHindi ? 'सभी' : isUrdu ? 'تمام' : 'All' },
                { id: 'wrong', label: `${isHindi ? 'गलत' : isUrdu ? 'غلط' : 'Wrong'} (${resultSummary.wrong})` },
                { id: 'correct', label: `${isHindi ? 'सही' : isUrdu ? 'درست' : 'Correct'} (${resultSummary.correct})` },
                { id: 'unattempted', label: `${isHindi ? 'छोड़े' : isUrdu ? 'چھوڑے' : 'Skipped'} (${resultSummary.skipped})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setReviewStatusFilter(f.id)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                  reviewStatusFilter === f.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Section Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setReviewSectionFilter('all')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
              reviewSectionFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isHindi
              ? `सभी विषय (${activePaper.totalQuestions})`
              : isUrdu
                ? `تمام مضامین (${activePaper.totalQuestions})`
                : `All Sections (${activePaper.totalQuestions})`}
          </button>
          {activePaper.sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setReviewSectionFilter(sec.id)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                reviewSectionFilter === sec.id
                  ? 'bg-emerald-700 text-white border-emerald-800'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {sec.shortLabel} ({sec.count})
            </button>
          ))}
        </div>

        {/* Review Question Cards */}
        <div className="space-y-3.5">
          {filteredReviewItems.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              {isHindi
                ? 'इस फ़िल्टर में कोई प्रश्न नहीं है।'
                : isUrdu
                  ? 'اس فلٹر میں کوئی سوال موجود نہیں ہے۔'
                  : 'No questions match the selected filter.'}
            </div>
          ) : (
            filteredReviewItems.map(({ q, chosen }) => {
              const isQCorrect = chosen !== undefined && chosen === q.correctIndex;
              const isQSkipped = chosen === undefined;
              const isQUrdu = q.languageMode === 'ur';
              const passage = q.passageId ? activePaper.passages[q.passageId] : null;
              const passageKey = `${q.id}_p`;
              const isPassageOpen = !!expandedReviewPassages[passageKey];

              return (
                <article
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5"
                >
                  {/* Top Provenance & Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs">
                    <div className="font-semibold text-slate-600">
                      <span className="font-black text-slate-900 tabular-nums">Q {q.questionNo}</span> ·{' '}
                      <span>{q.topicTag}</span>
                    </div>
                    <div
                      className={`font-bold flex items-center gap-1 ${
                        isQCorrect ? 'text-emerald-700' : isQSkipped ? 'text-slate-500' : 'text-rose-600'
                      }`}
                    >
                      {isQCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isHindi ? 'सही (+1)' : isUrdu ? 'درست (+1)' : 'Correct (+1)'}</span>
                        </>
                      ) : isQSkipped ? (
                        <span>{isHindi ? 'छोड़ा गया (0)' : isUrdu ? 'چھوڑا گیا (0)' : 'Skipped (0)'}</span>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{isHindi ? 'गलत (0)' : isUrdu ? 'غلط (0)' : 'Wrong (0)'}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Expandable Passage inside Review */}
                  {passage && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReviewPassages((prev) => ({
                            ...prev,
                            [passageKey]: !prev[passageKey],
                          }))
                        }
                        className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>
                          {isPassageOpen ? 'Hide Passage' : `View Passage: ${passage.title}`}
                        </span>
                      </button>
                      {isPassageOpen && (
                        <div
                          dir={passage.language === 'ur' ? 'rtl' : 'ltr'}
                          className={`mt-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-slate-800 ${
                            passage.language === 'ur'
                              ? `font-urdu ${urduOptionClass}`
                              : 'text-sm leading-relaxed'
                          }`}
                        >
                          {passage.lines.map((line, i) => (
                            <p key={i}>{line}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Stem */}
                  {isQUrdu ? (
                    <p dir="rtl" className={`font-urdu font-bold text-slate-900 whitespace-pre-line ${urduTextClass}`}>
                      {q.questionUr}
                    </p>
                  ) : (
                    <div dir="ltr" className="space-y-1.5">
                      {q.questionHi && (
                        <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                          {q.questionHi}
                        </p>
                      )}
                      {q.questionEn && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">{q.questionEn}</p>
                      )}
                    </div>
                  )}

                  {/* Options List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" dir={isQUrdu ? 'rtl' : 'ltr'}>
                    {[0, 1, 2, 3].map((optIdx) => {
                      const isRight = q.correctIndex === optIdx;
                      const isPicked = chosen === optIdx;
                      let cls = 'bg-slate-50/70 border-slate-200 text-slate-700';
                      if (isRight) cls = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                      else if (isPicked && !isRight) cls = 'bg-rose-50 border-rose-300 text-rose-900';

                      return (
                        <div
                          key={optIdx}
                          className={`p-2.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2 ${cls}`}
                        >
                          <span className={`font-black shrink-0 ${isQUrdu ? 'font-urdu' : ''}`}>
                            {isQUrdu ? OPTION_LABELS_URDU[optIdx] : OPTION_LABELS_ENG[optIdx]}.
                          </span>
                          <div className="flex-1 min-w-0">
                            {isQUrdu ? (
                              <span className={`font-urdu block ${urduOptionClass}`}>
                                {q.optionsUr?.[optIdx]}
                              </span>
                            ) : (
                              <>
                                {q.optionsHi?.[optIdx] && <span className="block">{q.optionsHi[optIdx]}</span>}
                                {q.optionsEn?.[optIdx] && (
                                  <span className="text-[11px] text-slate-500 block">
                                    {q.optionsEn[optIdx]}
                                  </span>
                                )}
                              </>
                            )}
                          </div>
                          {isRight && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />}
                          {isPicked && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />}
                        </div>
                      );
                    })}
                  </div>

                  {/* Bold Explanation Box */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5">
                    {q.wikhyaUr && (
                      <p dir="rtl" className={`font-urdu font-bold text-slate-900 ${urduOptionClass}`}>
                        <strong className="text-emerald-800 font-black">وضاحت: </strong>
                        {q.wikhyaUr}
                      </p>
                    )}
                    <p dir="ltr" className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                      <strong className="text-emerald-800 font-black">व्याख्या: </strong>
                      {q.wikhyaHi}
                    </p>
                    {q.wikhyaEn && (
                      <p dir="ltr" className="text-xs font-bold text-slate-800 leading-relaxed">
                        <strong className="text-slate-900 font-black">Explanation: </strong>
                        {q.wikhyaEn}
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
