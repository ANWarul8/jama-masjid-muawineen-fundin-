import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  Copy,
  Download,
  Feather,
  ImageDown,
  Loader2,
  Mic,
  Music2,
  Pause,
  Play,
  Printer,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  ALL_URDU_POETRY,
  getEntryForm,
  getEntryLineCount,
  getEntryLinesHi,
  getEntryLinesRoman,
  getEntryLinesUr,
  getUniquePoets,
  isMultilineEntry,
  POETRY_CATEGORIES,
  POETRY_FORM_META,
  type PoetryAudioStyle,
  type PoetryCategoryId,
  type PoetryLengthFilter,
  type PoetryScriptMode,
  type UrduPoetryEntry,
} from '../lib/urduPoetryData';
import {
  downloadPoetryWav,
  fetchPoetryWav,
  getPoetryTtsErrorMessage,
} from '../lib/urduPoetryAudio';
import {
  buildMushairaVoiceChain,
  detectSpeechWindows,
  loadMushairaWarmthPref,
  saveMushairaWarmthPref,
  startMehfilAmbienceBed,
  type MushairaMasteringGraph,
} from '../lib/urduPoetryMastering';
import type { ReadingFontSize } from './FazailAmaalReader';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';
import { LongFormKalamView } from './LongFormKalamView';
import { SherPhotoDownloadModal } from './SherPhotoDownloadModal';
import { getSherCardBackground } from '../lib/poetrySceneLibrary';

function selectBestBrowserUrduVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;
  const exactUrdu = voices.find((v) => /^ur(-|_|$)/i.test(v.lang));
  if (exactUrdu) return exactUrdu;
  const nameUrdu = voices.find((v) => /urdu/i.test(v.name));
  if (nameUrdu) return nameUrdu;
  const exactHindi = voices.find((v) => /^hi(-|_|$)/i.test(v.lang));
  if (exactHindi) return exactHindi;
  return voices.find((v) => /en-IN/i.test(v.lang)) || null;
}

const SCRIPT_STORAGE_KEY = 'urdu_poetry_script_mode_v1';
const AUDIO_STYLE_STORAGE_KEY = 'urdu_poetry_audio_style_v1';
const BOOKMARKS_STORAGE_KEY = 'urdu_poetry_bookmarks_v1';

type CategoryFilter = 'all' | 'bookmarked' | PoetryCategoryId;
type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused';

function loadScriptMode(): PoetryScriptMode {
  try {
    const val = localStorage.getItem(SCRIPT_STORAGE_KEY);
    if (val === 'ur' || val === 'ur_hi' || val === 'ur_roman' || val === 'all') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'ur';
}

function loadAudioStyle(): PoetryAudioStyle {
  try {
    const val = localStorage.getItem(AUDIO_STYLE_STORAGE_KEY);
    if (val === 'taht_ul_lafz' || val === 'tarannum') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'taht_ul_lafz';
}

function loadBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((id): id is string => typeof id === 'string');
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

/**
 * Groups long multi-line poems into balanced couplets (every 2 lines)
 * while keeping short 2-line Sher or 4-line quatrains naturally cohesive.
 */
function renderStanzaLines(
  lines: string[],
  isLongStanza: boolean
): React.ReactNode {
  if (!isLongStanza) {
    return lines.map((line, i) => <p key={i}>{line}</p>);
  }
  const groups: string[][] = [];
  for (let i = 0; i < lines.length; i += 2) {
    groups.push(lines.slice(i, i + 2));
  }
  return groups.map((group, gIdx) => (
    <div key={gIdx} className={gIdx > 0 ? 'pt-3 sm:pt-3.5' : ''}>
      {group.map((line, lIdx) => (
        <p key={lIdx}>{line}</p>
      ))}
    </div>
  ));
}

interface UrduPoetryViewProps {
  fontSize: ReadingFontSize;
}

export const UrduPoetryView: React.FC<UrduPoetryViewProps> = ({ fontSize }) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const [viewMode, setViewMode] = useState<'read' | 'kalam'>('read');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [lengthFilter, setLengthFilter] = useState<PoetryLengthFilter>('all');
  const [selectedPoet, setSelectedPoet] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [scriptMode, setScriptMode] = useState<PoetryScriptMode>(loadScriptMode);
  const [audioStyle, setAudioStyle] = useState<PoetryAudioStyle>(loadAudioStyle);
  const [mushairaWarmth, setMushairaWarmth] = useState<boolean>(loadMushairaWarmthPref);
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [photoModalEntry, setPhotoModalEntry] = useState<UrduPoetryEntry | null>(null);

  // Mushaira Audio State
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle');
  const [isMushairaQueue, setIsMushairaQueue] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const voiceSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const ambienceSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const masteringRef = useRef<MushairaMasteringGraph | null>(null);
  const currentDecodedRef = useRef<{ entry: UrduPoetryEntry; buffer: AudioBuffer } | null>(null);
  const startCtxTimeRef = useRef<number>(0);
  const pausedOffsetSecRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);
  const queueTimerRef = useRef<number | null>(null);
  const activeRunIdRef = useRef<number>(0);
  const mushairaWarmthRef = useRef<boolean>(mushairaWarmth);
  mushairaWarmthRef.current = mushairaWarmth;

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);
  const allPoets = useMemo(() => getUniquePoets(ALL_URDU_POETRY), []);

  const lengthCounts = useMemo(() => {
    let couplets = 0;
    let multiline = 0;
    for (const entry of ALL_URDU_POETRY) {
      if (isMultilineEntry(entry)) multiline += 1;
      else couplets += 1;
    }
    return { all: ALL_URDU_POETRY.length, couplets, multiline };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    for (const entry of ALL_URDU_POETRY) {
      if (lengthFilter === 'couplet' && isMultilineEntry(entry)) continue;
      if (lengthFilter === 'multiline' && !isMultilineEntry(entry)) continue;
      counts.all += 1;
      counts[entry.category] = (counts[entry.category] || 0) + 1;
    }
    return counts;
  }, [lengthFilter]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_URDU_POETRY.filter((entry) => {
      if (lengthFilter === 'couplet' && isMultilineEntry(entry)) return false;
      if (lengthFilter === 'multiline' && !isMultilineEntry(entry)) return false;
      if (categoryFilter === 'bookmarked' && !bookmarkSet.has(entry.id)) return false;
      if (categoryFilter !== 'all' && categoryFilter !== 'bookmarked' && entry.category !== categoryFilter) {
        return false;
      }
      if (selectedPoet !== 'all' && entry.poetEn !== selectedPoet) return false;
      if (!q) return true;

      const urText = getEntryLinesUr(entry).join(' ');
      const hiText = getEntryLinesHi(entry).join(' ').toLowerCase();
      const romanText = getEntryLinesRoman(entry).join(' ').toLowerCase();

      return (
        urText.includes(q) ||
        entry.poetUr.includes(q) ||
        (entry.titleUr ? entry.titleUr.includes(q) : false) ||
        hiText.includes(q) ||
        entry.poetHi.toLowerCase().includes(q) ||
        (entry.titleHi ? entry.titleHi.toLowerCase().includes(q) : false) ||
        romanText.includes(q) ||
        entry.poetEn.toLowerCase().includes(q) ||
        (entry.titleEn ? entry.titleEn.toLowerCase().includes(q) : false) ||
        (entry.sourceNote ? entry.sourceNote.toLowerCase().includes(q) : false)
      );
    });
  }, [categoryFilter, lengthFilter, selectedPoet, searchQuery, bookmarkSet]);

  const filteredEntriesRef = useRef<UrduPoetryEntry[]>(filteredEntries);
  filteredEntriesRef.current = filteredEntries;

  const audioStyleRef = useRef<PoetryAudioStyle>(audioStyle);
  audioStyleRef.current = audioStyle;

  const isMushairaQueueRef = useRef<boolean>(isMushairaQueue);
  isMushairaQueueRef.current = isMushairaQueue;

  const activeEntry = useMemo(
    () => ALL_URDU_POETRY.find((e) => e.id === activeEntryId) || null,
    [activeEntryId]
  );

  const stopActiveAudioNodes = useCallback(() => {
    if (voiceSrcRef.current) {
      try {
        voiceSrcRef.current.onended = null;
        voiceSrcRef.current.stop();
        voiceSrcRef.current.disconnect();
      } catch {
        // already stopped
      }
      voiceSrcRef.current = null;
    }
    if (ambienceSrcRef.current) {
      try {
        ambienceSrcRef.current.stop();
        ambienceSrcRef.current.disconnect();
      } catch {
        // already stopped
      }
      ambienceSrcRef.current = null;
    }
    if (masteringRef.current) {
      masteringRef.current.dispose();
      masteringRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel failures
      }
    }
  }, []);

  const cleanupPlayback = useCallback(
    (resetQueue = false) => {
      activeRunIdRef.current += 1;
      if (queueTimerRef.current !== null) {
        window.clearTimeout(queueTimerRef.current);
        queueTimerRef.current = null;
      }
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      stopActiveAudioNodes();
      currentDecodedRef.current = null;
      pausedOffsetSecRef.current = 0;
      setPlaybackState('idle');
      if (resetQueue) {
        setIsMushairaQueue(false);
      }
    },
    [stopActiveAudioNodes]
  );

  useEffect(() => {
    try {
      localStorage.setItem(SCRIPT_STORAGE_KEY, scriptMode);
    } catch {
      // ignore
    }
  }, [scriptMode]);

  useEffect(() => {
    try {
      localStorage.setItem(AUDIO_STYLE_STORAGE_KEY, audioStyle);
    } catch {
      // ignore
    }
  }, [audioStyle]);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  useEffect(() => {
    saveMushairaWarmthPref(mushairaWarmth);
  }, [mushairaWarmth]);

  useEffect(() => {
    return () => {
      cleanupPlayback(true);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [cleanupPlayback]);

  const ensureAudioContext = useCallback(async () => {
    if (!audioCtxRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new Ctor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      await audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const startBufferFromOffset = useCallback(
    async (
      entry: UrduPoetryEntry,
      audioBuffer: AudioBuffer,
      offsetSec: number,
      runId: number,
      warmthOverride?: boolean
    ) => {
      const ctx = await ensureAudioContext();
      if (runId !== activeRunIdRef.current) return;

      stopActiveAudioNodes();

      const useWarmth = warmthOverride ?? mushairaWarmthRef.current;
      const tailSec = useWarmth ? 0.72 : 0.05;
      const remainingDur = Math.max(0.1, audioBuffer.duration - offsetSec);
      const totalBedDur = remainingDur + tailSec;
      const startAt = ctx.currentTime + 0.04;

      const chain = buildMushairaVoiceChain(ctx, ctx.destination, useWarmth);
      masteringRef.current = chain;

      const voiceSrc = ctx.createBufferSource();
      voiceSrc.buffer = audioBuffer;
      voiceSrc.connect(chain.input);
      voiceSrc.start(startAt, offsetSec);
      voiceSrcRef.current = voiceSrc;

      // Subtle auto-ducked mehfil hall ambience bed
      const speechWindows = detectSpeechWindows(audioBuffer, 0)
        .filter((w) => w.endSec > offsetSec)
        .map((w) => ({
          startSec: Math.max(0, w.startSec - offsetSec),
          endSec: Math.max(0, w.endSec - offsetSec),
        }));
      ambienceSrcRef.current = startMehfilAmbienceBed(ctx, chain.output, {
        startAtCtxTime: startAt,
        durationSec: totalBedDur,
        speechWindows,
        warmthEnabled: useWarmth,
      });

      currentDecodedRef.current = { entry, buffer: audioBuffer };
      startCtxTimeRef.current = startAt - offsetSec;
      pausedOffsetSecRef.current = offsetSec;
      setPlaybackState('playing');

      voiceSrc.onended = () => {
        if (runId !== activeRunIdRef.current) return;
        if (isMushairaQueueRef.current) {
          const list = filteredEntriesRef.current;
          const currentIdx = list.findIndex((item) => item.id === entry.id);
          if (currentIdx >= 0 && currentIdx < list.length - 1) {
            const nextEntry = list[currentIdx + 1];
            setPlaybackState('loading');
            queueTimerRef.current = window.setTimeout(() => {
              if (runId !== activeRunIdRef.current) return;
              void playEntryRef.current(nextEntry, { queue: true });
            }, 950);
            return;
          }
        }
        cleanupPlayback(true);
      };
    },
    [cleanupPlayback, ensureAudioContext, stopActiveAudioNodes]
  );

  const playEntryRef = useRef<
    (
      entry: UrduPoetryEntry,
      options?: { queue?: boolean; styleOverride?: PoetryAudioStyle }
    ) => Promise<void>
  >(async () => {});

  const playEntry = useCallback(
    async (
      entry: UrduPoetryEntry,
      options?: { queue?: boolean; styleOverride?: PoetryAudioStyle }
    ) => {
      const styleToUse = options?.styleOverride ?? audioStyleRef.current;
      const shouldQueue = options?.queue ?? isMushairaQueueRef.current;

      cleanupPlayback(false);
      const runId = activeRunIdRef.current;

      setAudioError(null);
      setActiveEntryId(entry.id);
      setIsMushairaQueue(shouldQueue);
      setPlaybackState('loading');

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const ctx = await ensureAudioContext();
        const wavBuffer = await fetchPoetryWav(entry, styleToUse, controller.signal);
        if (runId !== activeRunIdRef.current) return;

        const decoded = await ctx.decodeAudioData(wavBuffer.slice(0));
        if (runId !== activeRunIdRef.current) return;

        await startBufferFromOffset(entry, decoded, 0, runId);

        // Softly prefetch next compact entry in Mushaira queue mode
        if (shouldQueue) {
          const list = filteredEntriesRef.current;
          const idx = list.findIndex((item) => item.id === entry.id);
          if (idx >= 0 && idx < list.length - 1) {
            const nextEntry = list[idx + 1];
            if (getEntryLineCount(nextEntry) <= 6) {
              void fetchPoetryWav(nextEntry, styleToUse).catch(() => {
                // ignore silent prefetch failures
              });
            }
          }
        }
      } catch (err) {
        if (runId !== activeRunIdRef.current) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'ERROR';
        setAudioError(getPoetryTtsErrorMessage(msg, language));
        setPlaybackState('idle');
        setIsMushairaQueue(false);
      }
    },
    [cleanupPlayback, ensureAudioContext, language, startBufferFromOffset]
  );

  playEntryRef.current = playEntry;

  const pauseCurrentPlayback = useCallback(() => {
    if (!audioCtxRef.current || !currentDecodedRef.current) return;
    const elapsed = Math.max(0, audioCtxRef.current.currentTime - startCtxTimeRef.current);
    pausedOffsetSecRef.current = Math.min(
      Math.max(0, currentDecodedRef.current.buffer.duration - 0.05),
      elapsed
    );
    activeRunIdRef.current += 1;
    stopActiveAudioNodes();
    setPlaybackState('paused');
  }, [stopActiveAudioNodes]);

  const resumeCurrentPlayback = useCallback(() => {
    if (!currentDecodedRef.current) return;
    activeRunIdRef.current += 1;
    const runId = activeRunIdRef.current;
    void startBufferFromOffset(
      currentDecodedRef.current.entry,
      currentDecodedRef.current.buffer,
      pausedOffsetSecRef.current,
      runId
    );
  }, [startBufferFromOffset]);

  const handleTogglePlayEntry = (entry: UrduPoetryEntry) => {
    if (activeEntryId === entry.id) {
      if (playbackState === 'playing') {
        pauseCurrentPlayback();
        return;
      }
      if (playbackState === 'paused') {
        resumeCurrentPlayback();
        return;
      }
      if (playbackState === 'loading') {
        cleanupPlayback(true);
        return;
      }
    }
    void playEntry(entry, { queue: false });
  };

  const handleStartMushaira = () => {
    if (filteredEntries.length === 0) return;
    if (isMushairaQueue && playbackState === 'playing') {
      pauseCurrentPlayback();
      return;
    }
    if (isMushairaQueue && playbackState === 'paused') {
      resumeCurrentPlayback();
      return;
    }
    const existingIdx = filteredEntries.findIndex((item) => item.id === activeEntryId);
    const startEntry = existingIdx >= 0 ? filteredEntries[existingIdx] : filteredEntries[0];
    void playEntry(startEntry, { queue: true });
  };

  const handleStepEntry = (delta: number) => {
    if (filteredEntries.length === 0) return;
    const idx = filteredEntries.findIndex((item) => item.id === activeEntryId);
    const nextIdx =
      idx < 0
        ? 0
        : (idx + delta + filteredEntries.length) % filteredEntries.length;
    void playEntry(filteredEntries[nextIdx], { queue: isMushairaQueue });
  };

  const handleSwitchAudioStyle = (nextStyle: PoetryAudioStyle) => {
    setAudioStyle(nextStyle);
    setAudioError(null);
    if (activeEntry && (playbackState === 'playing' || playbackState === 'loading')) {
      void playEntry(activeEntry, {
        queue: isMushairaQueue,
        styleOverride: nextStyle,
      });
    } else if (playbackState === 'paused') {
      cleanupPlayback(false);
    }
  };

  const handleToggleMushairaWarmth = () => {
    const nextVal = !mushairaWarmth;
    setMushairaWarmth(nextVal);
    if (playbackState === 'playing' && currentDecodedRef.current && audioCtxRef.current) {
      const elapsed = Math.max(0, audioCtxRef.current.currentTime - startCtxTimeRef.current);
      const offset = Math.min(
        Math.max(0, currentDecodedRef.current.buffer.duration - 0.05),
        elapsed
      );
      activeRunIdRef.current += 1;
      const runId = activeRunIdRef.current;
      void startBufferFromOffset(
        currentDecodedRef.current.entry,
        currentDecodedRef.current.buffer,
        offset,
        runId,
        nextVal
      );
    }
  };

  const handlePlayBrowserBackup = (entry: UrduPoetryEntry) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    cleanupPlayback(false);
    setAudioError(null);
    setActiveEntryId(entry.id);
    setPlaybackState('playing');
    const voice = selectBestBrowserUrduVoice();
    const text = getEntryLinesUr(entry).join('۔ ');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = voice?.lang || 'ur-PK';
    if (voice) utter.voice = voice;
    utter.rate = audioStyle === 'tarannum' ? 0.78 : 0.85;
    utter.pitch = audioStyle === 'tarannum' ? 0.94 : 0.9;
    utter.onend = () => setPlaybackState('idle');
    utter.onerror = () => setPlaybackState('idle');
    window.speechSynthesis.speak(utter);
  };

  const handleToggleBookmark = (id: string) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const handleCopyEntry = async (entry: UrduPoetryEntry) => {
    const parts: string[] = [];
    if (entry.titleUr) {
      parts.push(entry.titleUr, '');
    }
    parts.push(...getEntryLinesUr(entry));
    if (scriptMode === 'ur_hi' || scriptMode === 'all') {
      parts.push('');
      if (entry.titleHi) parts.push(entry.titleHi);
      parts.push(...getEntryLinesHi(entry));
    }
    if (scriptMode === 'ur_roman' || scriptMode === 'all') {
      parts.push('');
      if (entry.titleEn) parts.push(entry.titleEn);
      parts.push(...getEntryLinesRoman(entry));
    }
    parts.push('', `— ${entry.poetUr} (${entry.poetEn})`);
    try {
      await navigator.clipboard.writeText(parts.join('\n'));
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard failures
    }
  };

  const handleDownloadWav = async (entry: UrduPoetryEntry) => {
    if (downloadingId === entry.id) return;
    setDownloadingId(entry.id);
    setAudioError(null);
    try {
      await downloadPoetryWav(entry, audioStyle, mushairaWarmth);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ERROR';
      setAudioError(getPoetryTtsErrorMessage(msg, language));
    } finally {
      setDownloadingId((prev) => (prev === entry.id ? null : prev));
    }
  };

  const activeCategoryMeta = POETRY_CATEGORIES.find((c) => c.id === categoryFilter);
  const sectionLabel =
    categoryFilter === 'all'
      ? lengthFilter === 'multiline'
        ? isUrdu
          ? 'رباعیات، قطعات و منتخب نظمیں'
          : isHindi
            ? 'रुबाई, क़िता व चुनिंदा नज़्में'
            : 'Rubaiyat, Qit’at & Nazm Selections'
        : lengthFilter === 'couplet'
          ? isUrdu
            ? 'منتخب دو مصرعوں کے اشعار'
            : isHindi
              ? 'चुनिंदा दो-पंक्ति शेर'
              : 'Selected Two-Line Couplets'
          : isUrdu
            ? 'مکمل دیوان: اشعار، رباعیات و نظمیں'
            : isHindi
              ? 'संपूर्ण दीवान: शेर, रुबाई व नज़्में'
              : 'Complete Anthology: Couplets & Poems'
      : categoryFilter === 'bookmarked'
        ? isUrdu
          ? 'پسندیدہ اشعار و نظمیں'
          : isHindi
            ? 'पसंदीदा शेर व नज़्में'
            : 'Saved Couplets & Poems'
        : isUrdu
          ? activeCategoryMeta?.ur || ''
          : isHindi
            ? activeCategoryMeta?.hi || ''
            : activeCategoryMeta?.en || '';

  const urduSizeClass =
    fontSize === 'xlarge'
      ? 'text-[27px] sm:text-[34px] leading-[2.4]'
      : fontSize === 'large'
        ? 'text-[23px] sm:text-[28px] leading-[2.3]'
        : 'text-[19px] sm:text-[23px] leading-[2.2]';

  const secondarySizeClass =
    fontSize === 'xlarge'
      ? 'text-base sm:text-lg leading-[1.85]'
      : fontSize === 'large'
        ? 'text-[15px] sm:text-base leading-[1.8]'
        : 'text-sm sm:text-[15px] leading-[1.75]';

  const currentFilteredIndex = filteredEntries.findIndex(
    (entry) => entry.id === activeEntryId
  );

  const showHindi = scriptMode === 'ur_hi' || scriptMode === 'all';
  const showRoman = scriptMode === 'ur_roman' || scriptMode === 'all';

  const handleSwitchViewMode = (mode: 'read' | 'kalam') => {
    if (mode === viewMode) return;
    if (mode === 'kalam') {
      cleanupPlayback(true);
    }
    setViewMode(mode);
  };

  return (
    <div dir={dir} className="space-y-4">
      {/* Top Folder Switcher: Read Anthology vs Long-form Kalam */}
      <div className="no-print bg-[#FBF6EC] rounded-2xl border border-[#D8C9AA] p-1.5 inline-flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
        <button
          type="button"
          onClick={() => handleSwitchViewMode('read')}
          className={`flex-1 sm:flex-initial min-h-[42px] px-4 rounded-xl inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
            viewMode === 'read'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-[#064E3B] hover:bg-[#F2E9D6]'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className={isUrdu ? 'font-nastaleeq text-base leading-none' : ''}>
            {isUrdu
              ? 'کلام پڑھیں (160)'
              : isHindi
                ? 'कलाम पढ़ें (160)'
                : 'Read Poetry (160)'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchViewMode('kalam')}
          className={`flex-1 sm:flex-initial min-h-[42px] px-4 rounded-xl inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
            viewMode === 'kalam'
              ? 'bg-[#064E3B] text-white shadow-xs'
              : 'text-[#064E3B] hover:bg-[#F2E9D6]'
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span className={isUrdu ? 'font-nastaleeq text-base leading-none' : ''}>
            {isUrdu
              ? 'طویل کلام (24)'
              : isHindi
                ? 'दीर्घ कलाम (24)'
                : 'Long-form Kalam (24)'}
          </span>
        </button>
      </div>

      {viewMode === 'kalam' ? (
        <LongFormKalamView />
      ) : (
        <>
      {/* Archival Control Panel (No Print) */}
      <div className="no-print bg-[#FBF6EC] rounded-2xl sm:rounded-3xl border border-[#D8C9AA] p-3.5 sm:p-5 space-y-3.5 shadow-xs">
        {/* Top Row: Voice Style + Continuous Mushaira + Print */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Audio Recitation Style Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={
                isUrdu ? 'آواز کا انداز' : isHindi ? 'आवाज़ का अंदाज़' : 'Recitation style'
              }
              className="inline-flex items-center p-1 rounded-xl bg-[#F2E9D6] border border-[#D8C9AA]"
            >
              <button
                type="button"
                onClick={() => handleSwitchAudioStyle('taht_ul_lafz')}
                className={`min-h-[38px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
                  audioStyle === 'taht_ul_lafz'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#064E3B] hover:bg-[#FBF6EC]'
                }`}
              >
                <Mic className="w-3.5 h-3.5 shrink-0" />
                <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                  {isUrdu ? 'تحت اللفظ' : isHindi ? 'तहत-उल-लफ़्ज़' : 'Taht-ul-Lafz'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleSwitchAudioStyle('tarannum')}
                className={`min-h-[38px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs sm:text-sm font-black transition-colors cursor-pointer whitespace-nowrap ${
                  audioStyle === 'tarannum'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#064E3B] hover:bg-[#FBF6EC]'
                }`}
              >
                <Music2 className="w-3.5 h-3.5 shrink-0" />
                <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                  {isUrdu ? 'ترنم' : isHindi ? 'तरन्नुम' : 'Tarannum'}
                </span>
              </button>
            </div>

            {/* Mushaira Warmth & Subtle Mehfil Ambience Toggle */}
            <button
              type="button"
              onClick={handleToggleMushairaWarmth}
              aria-pressed={mushairaWarmth}
              title={
                isUrdu
                  ? 'ہال کی ہلکی گرماہٹ اور محفل مشاعرہ ماحول'
                  : isHindi
                    ? 'हॉल की हल्की गर्माहट व महफ़िल माहौल'
                    : 'Subtle Mushaira hall warmth & mehfil ambience'
              }
              className={`min-h-[42px] px-3 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-black transition-colors cursor-pointer whitespace-nowrap border ${
                mushairaWarmth
                  ? 'bg-[#78350F]/10 border-[#B45309] text-[#78350F]'
                  : 'bg-white border-[#D8C9AA] text-[#574936] hover:bg-[#F5ECD9]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                {isUrdu
                  ? 'محفل کی گرماہٹ'
                  : isHindi
                    ? 'महफ़िल वार्मथ'
                    : 'Mushaira Warmth'}
              </span>
            </button>

            {/* Continuous Mushaira Auto-Play Controls */}
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={filteredEntries.length === 0}
                onClick={handleStartMushaira}
                className="min-h-[42px] px-3.5 sm:px-4 rounded-xl bg-[#064E3B] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                {isMushairaQueue && playbackState === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : isMushairaQueue && playbackState === 'playing' ? (
                  <Pause className="w-4 h-4 shrink-0" />
                ) : (
                  <Play className="w-4 h-4 shrink-0" />
                )}
                <span className={isUrdu ? 'font-nastaleeq text-sm leading-none' : ''}>
                  {isMushairaQueue && playbackState === 'playing'
                    ? isUrdu
                      ? 'وقفہ'
                      : isHindi
                        ? 'रोकें'
                        : 'Pause'
                    : isUrdu
                      ? 'مسلسل مشاعرہ سنیں'
                      : isHindi
                        ? 'लगातार मुशायरा सुनें'
                        : 'Play Mushaira'}
                </span>
              </button>

              {activeEntry && playbackState !== 'idle' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStepEntry(-1)}
                    aria-label={isUrdu ? 'پچھلا کلام' : isHindi ? 'पिछला कलाम' : 'Previous'}
                    className="min-w-[38px] min-h-[42px] rounded-xl bg-white hover:bg-[#F5ECD9] border border-[#D8C9AA] text-[#064E3B] flex items-center justify-center cursor-pointer"
                  >
                    <SkipBack className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepEntry(1)}
                    aria-label={isUrdu ? 'اگلا کلام' : isHindi ? 'अगला कलाम' : 'Next'}
                    className="min-w-[38px] min-h-[42px] rounded-xl bg-white hover:bg-[#F5ECD9] border border-[#D8C9AA] text-[#064E3B] flex items-center justify-center cursor-pointer"
                  >
                    <SkipForward className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => cleanupPlayback(true)}
                    aria-label={isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Stop'}
                    className="min-w-[38px] min-h-[42px] rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 flex items-center justify-center cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Script Display Switcher + Print */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={
                isUrdu ? 'رسم الخط' : isHindi ? 'लिपि विकल्प' : 'Script display'
              }
              className="inline-flex items-center p-1 rounded-xl bg-[#F2E9D6] border border-[#D8C9AA] overflow-x-auto max-w-full"
            >
              {(
                [
                  { id: 'ur', ur: 'صرف اُردو', hi: 'सिर्फ़ उर्दू', en: 'Urdu' },
                  { id: 'ur_hi', ur: 'اُردو + ہندی', hi: 'उर्दू + हिंदी', en: 'Urdu+Hindi' },
                  { id: 'ur_roman', ur: 'اُردو + Roman', hi: 'उर्दू + Roman', en: 'Urdu+Roman' },
                  { id: 'all', ur: 'تینوں', hi: 'तीनों', en: 'All 3' },
                ] as { id: PoetryScriptMode; ur: string; hi: string; en: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScriptMode(opt.id)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-[11px] sm:text-xs font-black whitespace-nowrap transition-colors cursor-pointer ${
                    scriptMode === opt.id
                      ? 'bg-white text-[#064E3B] shadow-xs border border-[#C9B794]'
                      : 'text-[#574936] hover:text-[#064E3B]'
                  }`}
                >
                  {isUrdu ? opt.ur : isHindi ? opt.hi : opt.en}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => triggerBookPagePrint('Urdu-Poetry-Diwan')}
              className="min-h-[42px] px-3.5 rounded-xl bg-white hover:bg-[#F5ECD9] border border-[#C9B794] text-[#064E3B] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'پرنٹ / PDF' : isHindi ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {/* Now Playing / Error Strip */}
        {(activeEntry && playbackState !== 'idle') && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs sm:text-sm">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {playbackState === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-300 shrink-0" />
              ) : (
                <Feather className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span className="font-nastaleeq text-base leading-relaxed truncate">
                {activeEntry.titleUr || activeEntry.line1Ur}
              </span>
              <span aria-hidden="true" className="text-amber-300/70 shrink-0">·</span>
              <span className="text-amber-200 font-bold whitespace-nowrap shrink-0">
                {isUrdu ? activeEntry.poetUr : isHindi ? activeEntry.poetHi : activeEntry.poetEn}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-100 shrink-0">
              <span>
                {audioStyle === 'tarannum'
                  ? isUrdu
                    ? 'ترنم'
                    : isHindi
                      ? 'तरन्नुम'
                      : 'Tarannum'
                  : isUrdu
                    ? 'تحت اللفظ'
                    : isHindi
                      ? 'तहत-उल-लफ़्ज़'
                      : 'Taht-ul-Lafz'}
              </span>
              {currentFilteredIndex >= 0 && (
                <span className="font-mono tabular-nums text-amber-300">
                  {currentFilteredIndex + 1}/{filteredEntries.length}
                </span>
              )}
            </div>
          </div>
        )}

        {audioError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm font-bold"
          >
            <span className="flex-1 min-w-[200px]">{audioError}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              {activeEntry && (
                <button
                  type="button"
                  onClick={() => handlePlayBrowserBackup(activeEntry)}
                  className="min-h-[34px] px-3 rounded-lg bg-[#064E3B] hover:bg-emerald-950 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3 h-3 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'براؤزر اُردو آواز سنیں'
                      : isHindi
                        ? 'ब्राउज़र उर्दू आवाज़ सुनें'
                        : 'Play Browser Voice'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setAudioError(null)}
                className="p-1 text-rose-700 hover:text-rose-950 cursor-pointer shrink-0"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Search + Length Filter + Poet Dropdown Row */}
        <div className="flex flex-col lg:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C7A5E] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'شعر، نظم، عنوان یا شاعر کا نام تلاش کریں (مثلاً دعا، ترانہ، اقبال)...'
                  : isHindi
                    ? 'शेर, नज़्म, शीर्षक या शायर खोजें (जैसे दुआ, तराना, इक़बाल)...'
                    : 'Search couplet, poem title, line, or poet...'
              }
              className="w-full min-h-[44px] ps-10 pe-10 rounded-xl bg-white border border-[#D8C9AA] text-sm sm:text-base text-[#1C1917] placeholder:text-[#8C7A5E] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25 focus:border-[#064E3B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 -translate-y-1/2 end-2 p-1.5 text-[#8C7A5E] hover:text-[#1C1917] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            {/* Form / Length Segmented Filter */}
            <div
              role="group"
              aria-label={
                isUrdu ? 'کلام کی لمبائی' : isHindi ? 'कलाम की लंबाई' : 'Poetry length'
              }
              className="inline-flex items-center p-1 rounded-xl bg-[#F2E9D6] border border-[#D8C9AA] shrink-0 overflow-x-auto max-w-full"
            >
              {(
                [
                  {
                    id: 'all',
                    ur: `سب (${lengthCounts.all})`,
                    hi: `सभी (${lengthCounts.all})`,
                    en: `All (${lengthCounts.all})`,
                  },
                  {
                    id: 'couplet',
                    ur: `دو مصرعے (${lengthCounts.couplets})`,
                    hi: `2 पंक्ति (${lengthCounts.couplets})`,
                    en: `2-Line (${lengthCounts.couplets})`,
                  },
                  {
                    id: 'multiline',
                    ur: `طویل / نظم (${lengthCounts.multiline})`,
                    hi: `लंबी / नज़्म (${lengthCounts.multiline})`,
                    en: `3+ Lines (${lengthCounts.multiline})`,
                  },
                ] as { id: PoetryLengthFilter; ur: string; hi: string; en: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLengthFilter(opt.id)}
                  className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-black whitespace-nowrap transition-colors cursor-pointer ${
                    lengthFilter === opt.id
                      ? 'bg-[#064E3B] text-white shadow-xs'
                      : 'text-[#3F3528] hover:text-[#064E3B]'
                  }`}
                >
                  {isUrdu ? opt.ur : isHindi ? opt.hi : opt.en}
                </button>
              ))}
            </div>

            <select
              value={selectedPoet}
              onChange={(e) => setSelectedPoet(e.target.value)}
              aria-label={isUrdu ? 'شاعر منتخب کریں' : isHindi ? 'शायर चुनें' : 'Select poet'}
              className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D8C9AA] text-sm font-bold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25 focus:border-[#064E3B] flex-1 sm:flex-none sm:min-w-[190px] cursor-pointer"
            >
              <option value="all">
                {isUrdu
                  ? `تمام شعراء (${allPoets.length})`
                  : isHindi
                    ? `सभी शायर (${allPoets.length})`
                    : `All Poets (${allPoets.length})`}
              </option>
              {allPoets.map((poet) => (
                <option key={poet.nameEn} value={poet.nameEn}>
                  {isUrdu ? poet.nameUr : isHindi ? poet.nameHi : poet.nameEn} ({poet.count})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap border transition-colors cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-[#064E3B] text-white border-[#064E3B]'
                : 'bg-white text-[#3F3528] border-[#D8C9AA] hover:border-[#064E3B]'
            }`}
          >
            {isUrdu
              ? `تمام زمرات (${categoryCounts.all})`
              : isHindi
                ? `सभी श्रेणियाँ (${categoryCounts.all})`
                : `All (${categoryCounts.all})`}
          </button>

          {POETRY_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#064E3B] text-white border-[#064E3B]'
                    : 'bg-white text-[#3F3528] border-[#D8C9AA] hover:border-[#064E3B]'
                }`}
              >
                <span className={isUrdu ? 'font-nastaleeq text-[15px] leading-none' : ''}>
                  {isUrdu ? cat.ur : isHindi ? cat.hi : cat.en}
                </span>{' '}
                <span className="font-mono text-[11px] opacity-80">({count})</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setCategoryFilter('bookmarked')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              categoryFilter === 'bookmarked'
                ? 'bg-[#B45309] text-white border-[#B45309]'
                : 'bg-white text-[#8C4308] border-[#D8C9AA] hover:border-[#B45309]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isUrdu ? 'محفوظ شدہ' : isHindi ? 'पसंदीदा' : 'Saved'} ({bookmarks.length})
            </span>
          </button>
        </div>
      </div>

      {/* Archival Book Page of Urdu Couplets & Multi-line Poems */}
      <IslamicBookPage
        bookTitle={isUrdu ? 'اُردو شاعری و دیوان' : isHindi ? 'उर्दू शायरी व दीवान' : 'Urdu Poetry Anthology'}
        sectionTitle={sectionLabel}
        pageNumber={1}
        footerLeft="Muawineen Unified Hub"
        footerRight={`${filteredEntries.length} ${isUrdu ? 'اشعار و نظمیں' : isHindi ? 'रचनाएँ' : 'Entries'}`}
      >
        {/* Opening Editorial Masthead */}
        <div className="text-center pb-5 mb-6 border-b border-[#D8C9AA] space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[#B45309]">
            <Feather className="w-4 h-4" />
            <span className="font-mono text-[11px] font-black tracking-[0.14em] tabular-nums">
              {lengthCounts.couplets} {isUrdu ? 'اشعار' : isHindi ? 'शेर' : 'Sher'} ·{' '}
              {lengthCounts.multiline} {isUrdu ? 'طویل نظمیں و رباعیات' : isHindi ? 'रुबाई व नज़्में' : 'Multi-line'} ·{' '}
              {audioStyle === 'tarannum'
                ? isUrdu ? 'ترنم' : isHindi ? 'तरन्नुम' : 'Tarannum'
                : isUrdu ? 'تحت اللفظ' : isHindi ? 'तहत-उल-लफ़्ज़' : 'Taht-ul-Lafz'}
            </span>
          </div>
          <h2
            className={`text-2xl sm:text-3xl font-black text-[#064E3B] ${
              isUrdu ? 'font-nastaleeq leading-[1.9]' : isHindi ? 'font-hindi' : ''
            }`}
          >
            {sectionLabel}
          </h2>
          <p className="text-xs sm:text-sm text-[#6B5B45] font-medium">
            {isUrdu
              ? 'دو مصرعوں کے اشعار ہوں یا مکمل رباعیات و نظمیں — "سنیں" دبائیں اور پورا کلام مشاعرہ انداز میں ایک ساتھ سنیں۔'
              : isHindi
                ? 'दो पंक्तियों के शेर हों या लंबी रुबाई व नज़्में — "सुनें" दबाकर पूरा कलाम मुशायरा अंदाज़ में सुनें।'
                : 'Tap Listen on any couplet, Rubai, Qit’a, or Nazm to hear the full piece continuously in Mushaira style.'}
          </p>
        </div>

        {/* Empty State */}
        {filteredEntries.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Feather className="w-9 h-9 text-[#C9B794] mx-auto" />
            <p className="text-base sm:text-lg font-bold text-[#4B3F30]">
              {isUrdu
                ? 'اس تلاش میں کوئی کلام نہیں ملا۔'
                : isHindi
                  ? 'इस खोज में कोई कलाम नहीं मिला।'
                  : 'No poems or couplets match your current filter.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setLengthFilter('all');
                setSelectedPoet('all');
                setSearchQuery('');
              }}
              className="min-h-[42px] px-4 rounded-xl bg-[#064E3B] text-white text-xs sm:text-sm font-black cursor-pointer"
            >
              {isUrdu ? 'تمام کلام دکھائیں' : isHindi ? 'सभी कलाम दिखाएँ' : 'Show All Entries'}
            </button>
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-6">
            {filteredEntries.map((entry, idx) => {
              const isActive = activeEntryId === entry.id;
              const isLoadingThis = isActive && playbackState === 'loading';
              const isPlayingThis = isActive && playbackState === 'playing';
              const isPausedThis = isActive && playbackState === 'paused';
              const isSaved = bookmarkSet.has(entry.id);
              const isCopied = copiedId === entry.id;
              const isDownloadingThis = downloadingId === entry.id;
              const catMeta = POETRY_CATEGORIES.find((c) => c.id === entry.category);
              const cardBgUrl = getSherCardBackground(entry.id, entry.category);

              const urLines = getEntryLinesUr(entry);
              const hiLines = getEntryLinesHi(entry);
              const romanLines = getEntryLinesRoman(entry);
              const lineCount = urLines.length;
              const isMulti = lineCount > 2;
              const isLongStanza = lineCount >= 6;
              const formMeta = POETRY_FORM_META[getEntryForm(entry)];
              const poemTitle = isUrdu
                ? entry.titleUr
                : isHindi
                  ? entry.titleHi || entry.titleUr
                  : entry.titleEn || entry.titleUr;

              return (
                <article
                  key={entry.id}
                  className={`relative overflow-hidden break-inside-avoid py-7 sm:py-9 px-4 sm:px-7 rounded-2xl sm:rounded-3xl bg-[#1A201D] shadow-md transition-all print:overflow-visible print:shadow-none print:bg-white print:border print:border-[#E4D7BE] ${
                    isActive
                      ? 'ring-2 ring-[#FFD166] shadow-lg'
                      : 'ring-1 ring-[#D4AF37]/30 hover:shadow-lg'
                  }`}
                >
                  {/* Zero-Human Mood-Matched HD Background Photo */}
                  <img
                    src={cardBgUrl}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="no-print pointer-events-none select-none absolute inset-0 w-full h-full object-cover brightness-[1.06] contrast-[1.07] saturate-[1.16]"
                  />

                  {/* Light Edge Scrim — keeps bright sunlit photo vibrant */}
                  <div
                    aria-hidden="true"
                    className="no-print pointer-events-none absolute inset-0 bg-gradient-to-b from-black/42 via-black/10 to-black/58"
                  />

                  {/* Focused Center Shadow Band for High-Contrast Outdoor Readability */}
                  <div
                    aria-hidden="true"
                    className="no-print pointer-events-none absolute inset-x-0 top-[18%] bottom-[20%] bg-gradient-to-b from-black/0 via-black/52 to-black/0"
                  />

                  {/* Subtle Inner Gold Hairline Frame */}
                  <div
                    aria-hidden="true"
                    className="no-print pointer-events-none absolute inset-2 sm:inset-2.5 rounded-xl sm:rounded-2xl border border-[#FFD166]/25"
                  />

                  <div className="relative z-10">
                    {/* Unboxed Editorial Eyebrow: Index · Poetic Form · Line Count | Category */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5 text-[11px] font-bold text-white/95 [text-shadow:0_1px_4px_rgba(0,0,0,0.9)] print:text-[#8C7A5E] print:[text-shadow:none]">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono tabular-nums text-[#FFD166] print:text-[#B45309]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {isMulti && (
                          <>
                            <span aria-hidden="true" className="text-white/60 print:text-[#C9B794]">·</span>
                            <span className={isUrdu ? 'font-nastaleeq text-[13px] leading-none text-[#FFD166] print:text-[#78350F]' : 'text-[#FFD166] print:text-[#78350F]'}>
                              {isUrdu ? formMeta.ur : isHindi ? formMeta.hi : formMeta.en}
                            </span>
                            <span aria-hidden="true" className="text-white/60 print:text-[#C9B794]">·</span>
                            <span className="tabular-nums text-white/90 print:text-[#7A6850]">
                              {lineCount} {isUrdu ? 'مصرعے' : isHindi ? 'पंक्तियाँ' : 'lines'}
                            </span>
                          </>
                        )}
                      </div>
                      <span className={isUrdu ? 'font-nastaleeq text-[13px] leading-none text-[#FFD166] print:text-[#064E3B]/80' : 'text-[#FFD166] print:text-[#064E3B]/80'}>
                        {catMeta ? (isUrdu ? catMeta.ur : isHindi ? catMeta.hi : catMeta.en) : ''}
                      </span>
                    </div>

                    {/* Optional Multi-Line Poem Title */}
                    {poemTitle && (
                      <h3
                        className={`text-center font-black text-[#FFD166] [text-shadow:0_2px_8px_rgba(0,0,0,0.95),0_1px_2px_rgba(0,0,0,0.98)] mb-3 print:text-[#064E3B] print:[text-shadow:none] ${
                          isUrdu
                            ? 'font-nastaleeq text-xl sm:text-2xl leading-[1.9]'
                            : isHindi
                              ? 'font-hindi text-base sm:text-lg'
                              : 'font-serif text-base sm:text-lg tracking-wide'
                        }`}
                      >
                        {poemTitle}
                      </h3>
                    )}

                    {/* Centered Urdu Nastaleeq Lines (with gentle stanza breaks for 6+ lines) */}
                    <div
                      lang="ur"
                      dir="rtl"
                      className={`text-center font-nastaleeq font-bold text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.96),0_1px_3px_rgba(0,0,0,0.98),0_0_16px_rgba(0,0,0,0.65)] space-y-1 sm:space-y-1.5 print:text-[#1C1917] print:font-normal print:[text-shadow:none] ${urduSizeClass}`}
                    >
                      {renderStanzaLines(urLines, isLongStanza)}
                    </div>

                    {/* Optional Hindi Devanagari Transliteration */}
                    {showHindi && (
                      <div
                        lang="hi"
                        dir="ltr"
                        className={`mt-4 pt-3 border-t border-dashed border-white/35 text-center font-hindi font-semibold text-white/95 [text-shadow:0_2px_8px_rgba(0,0,0,0.95),0_1px_2px_rgba(0,0,0,0.98)] space-y-0.5 print:border-[#DFD2B7] print:text-[#3A3126] print:[text-shadow:none] ${secondarySizeClass}`}
                      >
                        {renderStanzaLines(hiLines, isLongStanza)}
                      </div>
                    )}

                    {/* Optional Roman Urdu Transliteration */}
                    {showRoman && (
                      <div
                        lang="en"
                        dir="ltr"
                        className={`mt-3 pt-2.5 ${
                          !showHindi ? 'border-t border-dashed border-white/35 print:border-[#DFD2B7]' : ''
                        } text-center font-serif italic font-medium text-white/95 [text-shadow:0_2px_8px_rgba(0,0,0,0.95),0_1px_2px_rgba(0,0,0,0.98)] space-y-0.5 print:text-[#574936] print:[text-shadow:none] ${secondarySizeClass}`}
                      >
                        {renderStanzaLines(romanLines, isLongStanza)}
                      </div>
                    )}

                    {/* Unboxed Poet Attribution & Source Line */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center">
                      <span
                        className={`font-black text-[#FFD166] [text-shadow:0_2px_8px_rgba(0,0,0,0.96),0_1px_2px_rgba(0,0,0,0.98)] print:text-[#064E3B] print:[text-shadow:none] ${
                          isUrdu
                            ? 'font-nastaleeq text-[17px] sm:text-lg leading-[1.8]'
                            : isHindi
                              ? 'font-hindi text-sm sm:text-base'
                              : 'text-sm sm:text-base'
                        }`}
                      >
                        — {isUrdu ? entry.poetUr : isHindi ? entry.poetHi : entry.poetEn}
                      </span>
                      {!isUrdu && (
                        <>
                          <span aria-hidden="true" className="text-[#FFD166]/75 print:text-[#B45309]/60">·</span>
                          <span className="font-nastaleeq text-base text-white/95 [text-shadow:0_2px_6px_rgba(0,0,0,0.95)] print:text-[#6B5B45] print:[text-shadow:none]" dir="rtl">
                            {entry.poetUr}
                          </span>
                        </>
                      )}
                      {entry.sourceNote && (
                        <>
                          <span aria-hidden="true" className="text-[#FFD166]/75 print:text-[#B45309]/60">·</span>
                          <span className="text-xs font-medium text-white/85 italic [text-shadow:0_1px_5px_rgba(0,0,0,0.95)] print:text-[#7A6850] print:[text-shadow:none]">
                            {entry.sourceNote}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Per-Poem Audio, Photo & Utility Bar (No Print) */}
                    <div className="no-print mt-4 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePlayEntry(entry)}
                        className={`min-h-[38px] px-3.5 rounded-xl text-xs sm:text-sm font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-xs ${
                          isPlayingThis || isLoadingThis
                            ? 'bg-[#064E3B] text-white border border-[#FFD166]/55'
                            : isPausedThis
                              ? 'bg-amber-700 text-white border border-[#FFD166]/55'
                              : 'bg-black/48 hover:bg-[#064E3B] text-white border border-white/25 hover:border-[#FFD166]/50'
                        }`}
                      >
                        {isLoadingThis ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        ) : isPlayingThis ? (
                          <Pause className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Play className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {isLoadingThis
                            ? isUrdu
                              ? isMulti
                                ? 'مکمل آواز بن رہی ہے...'
                                : 'آواز بن رہی ہے...'
                              : isHindi
                                ? 'ऑडियो बन रहा है...'
                                : 'Loading...'
                            : isPlayingThis
                              ? isUrdu
                                ? 'وقفہ'
                                : isHindi
                                  ? 'रोकें'
                                  : 'Pause'
                              : isPausedThis
                                ? isUrdu
                                  ? 'جاری رکھیں'
                                  : isHindi
                                    ? 'जारी रखें'
                                    : 'Resume'
                                : isMulti
                                  ? isUrdu
                                    ? 'مکمل سنیں'
                                    : isHindi
                                      ? 'पूरा सुनें'
                                      : 'Listen Full'
                                  : isUrdu
                                    ? 'سنیں'
                                    : isHindi
                                      ? 'सुनें'
                                      : 'Listen'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadWav(entry)}
                        disabled={isDownloadingThis}
                        aria-label={isUrdu ? 'WAV ڈاؤن لوڈ کریں' : 'Download WAV audio'}
                        title={isUrdu ? 'آڈیو ڈاؤن لوڈ (WAV)' : 'Download WAV'}
                        className="min-w-[38px] min-h-[38px] px-2.5 rounded-xl bg-black/48 hover:bg-[#064E3B] border border-white/25 text-white inline-flex items-center justify-center gap-1 text-xs font-bold cursor-pointer disabled:opacity-50 backdrop-blur-xs transition-colors"
                      >
                        {isDownloadingThis ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span className="hidden sm:inline font-mono text-[10px]">WAV</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPhotoModalEntry(entry)}
                        aria-label={isUrdu ? 'شعر کی تصویر ڈاؤن لوڈ کریں' : isHindi ? 'शेर फ़ोटो डाउनलोड करें' : 'Download sher photo card'}
                        title={isUrdu ? 'HD تصویر ڈاؤن لوڈ کریں (1:1 / 9:16)' : isHindi ? 'HD फ़ोटो डाउनलोड करें (1:1 / 9:16)' : 'Download HD Photo (1:1 / 9:16)'}
                        className="min-w-[38px] min-h-[38px] px-3 rounded-xl bg-[#FFD166]/90 hover:bg-[#FFD166] border border-[#FFD166] text-[#1C1917] inline-flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer transition-colors shadow-sm"
                      >
                        <ImageDown className="w-3.5 h-3.5 shrink-0" />
                        <span className={isUrdu ? 'font-nastaleeq text-[13px] leading-none' : ''}>
                          {isUrdu ? 'تصویر' : isHindi ? 'फ़ोटो' : 'Photo'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyEntry(entry)}
                        aria-label={isUrdu ? 'کلام کاپی کریں' : 'Copy poem'}
                        className="min-w-[38px] min-h-[38px] px-2.5 rounded-xl bg-black/48 hover:bg-[#064E3B] border border-white/25 text-white inline-flex items-center justify-center gap-1 text-xs font-bold cursor-pointer backdrop-blur-xs transition-colors"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-[#FFD166]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(entry.id)}
                        aria-label={
                          isSaved
                            ? isUrdu
                              ? 'پسندیدہ سے ہٹائیں'
                              : 'Remove bookmark'
                            : isUrdu
                              ? 'پسندیدہ میں محفوظ کریں'
                              : 'Save poem'
                        }
                        className={`min-w-[38px] min-h-[38px] px-2.5 rounded-xl border inline-flex items-center justify-center cursor-pointer transition-colors backdrop-blur-xs ${
                          isSaved
                            ? 'bg-[#B45309] text-white border-[#FFD166]/65'
                            : 'bg-black/48 hover:bg-[#B45309] border-white/25 text-white'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </IslamicBookPage>
        </>
      )}

      <SherPhotoDownloadModal
        entry={photoModalEntry}
        onClose={() => setPhotoModalEntry(null)}
      />
    </div>
  );
};
