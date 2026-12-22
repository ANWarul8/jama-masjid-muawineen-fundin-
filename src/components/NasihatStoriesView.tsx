import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Printer,
  Search,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  BRAND_LOGO_SRC,
  BRAND_WATERMARK_TEXT_UPPER,
  VIDEO_WATERMARK_OPACITY,
  WATERMARK_ANGLE_DEG,
} from '../lib/brandWatermark';
import {
  ALL_NASIHAT_STORIES,
  buildFullStoryNarrationText,
  formatStoryTimestamp,
  getDailyNasihatStory,
  getNasihatSettingMeta,
  getNasihatThemeMeta,
  NASIHAT_SETTINGS,
  NASIHAT_THEMES,
  NasihatArtKey,
  NasihatLang,
  NasihatMotionPreset,
  NasihatSettingId,
  NasihatStory,
  NasihatThemeId,
} from '../lib/nasihatStories';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';
import villageMosqueArt from '../assets/images/nasihat_village_mosque_1797965950915.jpg';
import bazaarFriendsArt from '../assets/images/nasihat_islamic_bazaar_1797965952495.jpg';
import homeMotherArt from '../assets/images/nasihat_mother_home_1797965952663.jpg';
import madrasaGroupArt from '../assets/images/nasihat_madrasa_courtyard_1797965953539.jpg';
import duskPathArt from '../assets/images/nasihat_dusk_crescent_path_1797965954064.jpg';
import lanternReflectionArt from '../assets/images/nasihat_lantern_reflection_1797965954116.jpg';

const BUNDLED_NASIHAT_ART: Record<NasihatArtKey, string> = {
  village_mosque: villageMosqueArt,
  bazaar_friends: bazaarFriendsArt,
  home_mother: homeMotherArt,
  madrasa_group: madrasaGroupArt,
  dusk_path: duskPathArt,
  lantern_reflection: lanternReflectionArt,
};

type AspectMode = '16:9' | '9:16';
type VoiceMode = 'browser' | 'studio';

type LightingMood = 'dawn' | 'amber' | 'courtyard' | 'dusk' | 'night' | 'lantern';

const BOOKMARKS_KEY = 'muawineen_nasihat_bookmarks_v1';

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

function getLightingOverlayClass(mood: LightingMood): string {
  switch (mood) {
    case 'dawn':
      return 'bg-gradient-to-tr from-[#031F16]/45 via-amber-200/5 to-amber-100/15';
    case 'amber':
      return 'bg-gradient-to-tr from-[#3B1D06]/35 via-amber-400/8 to-orange-200/12';
    case 'courtyard':
      return 'bg-gradient-to-tr from-[#05291E]/30 via-transparent to-sky-100/10';
    case 'dusk':
      return 'bg-gradient-to-tr from-[#09152B]/45 via-indigo-900/10 to-amber-300/12';
    case 'night':
      return 'bg-gradient-to-tr from-[#030D19]/60 via-slate-900/25 to-amber-500/8';
    case 'lantern':
    default:
      return 'bg-gradient-to-tr from-[#0E130B]/45 via-amber-500/10 to-yellow-200/15';
  }
}

function getKenBurnsTransform(preset: NasihatMotionPreset, progressed: boolean): string {
  if (!progressed) {
    switch (preset) {
      case 'slow_zoom_out':
        return 'scale(1.12) translate3d(0%, 0%, 0)';
      case 'pan_left':
        return 'scale(1.1) translate3d(2.8%, 0%, 0)';
      case 'pan_right':
        return 'scale(1.1) translate3d(-2.8%, 0%, 0)';
      case 'gentle_rise':
        return 'scale(1.1) translate3d(0%, 2.5%, 0)';
      case 'lantern_drift':
        return 'scale(1.06) translate3d(-1.2%, 1.2%, 0)';
      case 'slow_zoom_in':
      default:
        return 'scale(1.0) translate3d(0%, 0%, 0)';
    }
  }
  switch (preset) {
    case 'slow_zoom_out':
      return 'scale(1.0) translate3d(0%, 0%, 0)';
    case 'pan_left':
      return 'scale(1.1) translate3d(-2.8%, 0%, 0)';
    case 'pan_right':
      return 'scale(1.1) translate3d(2.8%, 0%, 0)';
    case 'gentle_rise':
      return 'scale(1.1) translate3d(0%, -2.5%, 0)';
    case 'lantern_drift':
      return 'scale(1.11) translate3d(1.4%, -1.1%, 0)';
    case 'slow_zoom_in':
    default:
      return 'scale(1.11) translate3d(0%, -0.8%, 0)';
  }
}

function pickBestSpeechVoice(lang: NasihatLang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const preferences =
    lang === 'ur'
      ? ['ur-pk', 'ur-in', 'ur', 'hi-in', 'hi']
      : lang === 'hi'
        ? ['hi-in', 'hi', 'ur-in', 'ur-pk']
        : ['en-in', 'en-gb', 'en-us', 'en'];

  for (const pref of preferences) {
    const exact = voices.find((v) => v.lang.toLowerCase() === pref);
    if (exact) return exact;
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(pref));
    if (prefix) return prefix;
  }
  return voices[0] || null;
}

const EMOTION_LABEL: Record<string, { hi: string; ur: string; en: string }> = {
  calm: { hi: 'शांत लहजा', ur: 'پُرسکون لہجہ', en: 'Calm' },
  warm: { hi: 'ममता भरा', ur: 'محبت بھرا', en: 'Warm' },
  reflective: { hi: 'गंभीर सोच', ur: 'غور و فکر', en: 'Reflective' },
  gentle: { hi: 'नरम आवाज़', ur: 'نرم لہجہ', en: 'Gentle' },
  remorseful: { hi: 'पछतावा / भावुक', ur: 'ندامت / جذباتی', en: 'Remorseful' },
  hopeful: { hi: 'उम्मीद भरा', ur: 'پُرامید', en: 'Hopeful' },
};

const SceneFallbackArtwork: React.FC<{ title: string }> = ({ title }) => (
  <div className="w-full h-full bg-gradient-to-br from-[#063829] via-[#031F16] to-[#1A1308] flex flex-col items-center justify-center text-center px-6">
    <svg viewBox="0 0 80 80" className="w-16 h-16 text-[#E5C168]/70 mb-3" fill="none" aria-hidden="true">
      <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 4" />
      <path d="M46 22a18 18 0 1 0 0 36 14 14 0 1 1 0-36Z" fill="currentColor" fillOpacity="0.65" />
    </svg>
    <p className="text-[#FBF6EC]/85 text-sm font-semibold max-w-xs line-clamp-2">{title}</p>
  </div>
);

export const NasihatStoriesView: React.FC = () => {
  const { language } = useMosque();
  const [scriptLang, setScriptLang] = useState<NasihatLang>(
    language === 'ur' ? 'ur' : language === 'en' ? 'en' : 'hi'
  );

  // Sync script language if the user switches app language
  useEffect(() => {
    setScriptLang(language === 'ur' ? 'ur' : language === 'en' ? 'en' : 'hi');
  }, [language]);

  const isUrdu = scriptLang === 'ur';
  const isHindi = scriptLang === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';
  const fontClass = isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans';

  const dailyPick = useMemo(() => getDailyNasihatStory(new Date()), []);
  const [selectedStoryId, setSelectedStoryId] = useState<string>(dailyPick.story.id);
  const activeStory: NasihatStory = useMemo(
    () => ALL_NASIHAT_STORIES.find((s) => s.id === selectedStoryId) || dailyPick.story,
    [selectedStoryId, dailyPick.story]
  );

  // Archive filters
  const [themeFilter, setThemeFilter] = useState<NasihatThemeId | 'all'>('all');
  const [settingFilter, setSettingFilter] = useState<NasihatSettingId | 'all'>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);

  // Player state
  const [aspectMode, setAspectMode] = useState<AspectMode>('16:9');
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('browser');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [kenBurnsProgressed, setKenBurnsProgressed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeDialogueIdx, setActiveDialogueIdx] = useState(0);

  // Studio TTS state
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioQuotaNotice, setStudioQuotaNotice] = useState<string | null>(null);
  const studioAudioRef = useRef<HTMLAudioElement | null>(null);
  const studioUrlCacheRef = useRef<Map<string, string>>(new Map());
  const playbackTimerRef = useRef<number | null>(null);
  const browserSpeakingRef = useRef(false);
  const activeStoryRef = useRef(activeStory);
  activeStoryRef.current = activeStory;
  const scriptLangRef = useRef(scriptLang);
  scriptLangRef.current = scriptLang;
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const currentSceneIndex = Math.min(5, Math.max(0, Math.floor(elapsedSec / 30)));
  const currentScene = activeStory.scenes[currentSceneIndex];
  const currentDialogue =
    currentScene.dialogues[Math.min(activeDialogueIdx, currentScene.dialogues.length - 1)] ||
    currentScene.dialogues[0];

  // Trigger smooth Ken Burns transition whenever scene changes
  useEffect(() => {
    setKenBurnsProgressed(false);
    const raf = window.requestAnimationFrame(() => {
      const t = window.setTimeout(() => setKenBurnsProgressed(true), 60);
      return () => window.clearTimeout(t);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeStory.id, currentSceneIndex, isPlaying]);

  // Persist bookmarks
  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const stopAllAudio = useCallback(() => {
    if (playbackTimerRef.current !== null) {
      window.clearInterval(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    if (studioAudioRef.current) {
      try {
        studioAudioRef.current.pause();
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    browserSpeakingRef.current = false;
  }, []);

  const handleStop = useCallback(() => {
    stopAllAudio();
    setIsPlaying(false);
    setElapsedSec(0);
    setActiveDialogueIdx(0);
  }, [stopAllAudio]);

  // Stop audio on unmount or story/language switch
  useEffect(() => {
    return () => {
      stopAllAudio();
      studioUrlCacheRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
      studioUrlCacheRef.current.clear();
    };
  }, [stopAllAudio]);

  useEffect(() => {
    handleStop();
    setStudioQuotaNotice(null);
  }, [selectedStoryId, scriptLang, handleStop]);

  // Keep studio audio mute synced
  useEffect(() => {
    if (studioAudioRef.current) {
      studioAudioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const speakBrowserSceneFromLine = useCallback(
    (sceneIdx: number, lineIdx: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const story = activeStoryRef.current;
      const lang = scriptLangRef.current;
      const scene = story.scenes[sceneIdx];
      if (!scene) return;
      if (isMutedRef.current) return;

      const line = scene.dialogues[lineIdx];
      if (!line) return;

      browserSpeakingRef.current = true;
      setActiveDialogueIdx(lineIdx);
      const speakerPrefix =
        line.speakerId === 'narrator' ? '' : `${line.speakerName[lang]} — `;
      const utter = new SpeechSynthesisUtterance(`${speakerPrefix}${line.text[lang]}`);
      const voice = pickBestSpeechVoice(lang);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = lang === 'ur' ? 'ur-PK' : lang === 'hi' ? 'hi-IN' : 'en-IN';
      }
      utter.rate = lang === 'ur' ? 0.88 : 0.92;
      utter.pitch =
        line.speakerId === 'narrator'
          ? 0.96
          : story.characters.find((c) => c.id === line.speakerId)?.voiceTone === 'elder'
            ? 0.88
            : story.characters.find((c) => c.id === line.speakerId)?.voiceTone === 'child'
              ? 1.12
              : story.characters.find((c) => c.id === line.speakerId)?.voiceTone === 'mother'
                ? 1.06
                : 1.0;

      utter.onend = () => {
        if (!browserSpeakingRef.current) return;
        const nextLine = lineIdx + 1;
        if (nextLine < scene.dialogues.length) {
          setElapsedSec(scene.startSec + Math.round((nextLine / scene.dialogues.length) * 28));
          speakBrowserSceneFromLine(sceneIdx, nextLine);
        } else if (sceneIdx + 1 < story.scenes.length) {
          const nextScene = sceneIdx + 1;
          setElapsedSec(story.scenes[nextScene].startSec);
          speakBrowserSceneFromLine(nextScene, 0);
        } else {
          browserSpeakingRef.current = false;
          setIsPlaying(false);
          setElapsedSec(story.durationSec);
        }
      };

      utter.onerror = () => {
        browserSpeakingRef.current = false;
      };

      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } catch {
        browserSpeakingRef.current = false;
      }
    },
    []
  );

  // Progress timer when running without browser-utterance driving it (silent or muted or fallback)
  useEffect(() => {
    if (!isPlaying) return;
    if (voiceMode === 'studio' && studioAudioRef.current && !studioLoading) {
      const audio = studioAudioRef.current;
      const timer = window.setInterval(() => {
        if (!audio.duration || !Number.isFinite(audio.duration)) return;
        const ratio = Math.min(1, audio.currentTime / audio.duration);
        const sec = Math.min(180, ratio * 180);
        setElapsedSec(sec);
        const sceneIdx = Math.min(5, Math.floor(sec / 30));
        const within = sec - sceneIdx * 30;
        const lineCount = activeStoryRef.current.scenes[sceneIdx].dialogues.length;
        setActiveDialogueIdx(Math.min(lineCount - 1, Math.floor((within / 30) * lineCount)));
      }, 250);
      return () => window.clearInterval(timer);
    }

    if (voiceMode === 'browser' && isMuted) {
      const timer = window.setInterval(() => {
        setElapsedSec((prev) => {
          const next = prev + 0.5;
          if (next >= 180) {
            setIsPlaying(false);
            return 180;
          }
          const sceneIdx = Math.min(5, Math.floor(next / 30));
          const within = next - sceneIdx * 30;
          const lineCount = activeStoryRef.current.scenes[sceneIdx].dialogues.length;
          setActiveDialogueIdx(Math.min(lineCount - 1, Math.floor((within / 30) * lineCount)));
          return next;
        });
      }, 500);
      return () => window.clearInterval(timer);
    }
  }, [isPlaying, voiceMode, studioLoading, isMuted]);

  const startStudioPlayback = useCallback(
    async (seekRatio: number) => {
      const langParam: 'hi' | 'ur' = scriptLang === 'ur' ? 'ur' : 'hi';
      const cacheKey = `${activeStory.id}:${langParam}`;
      setStudioQuotaNotice(null);

      let audioUrl = studioUrlCacheRef.current.get(cacheKey);
      if (!audioUrl) {
        setStudioLoading(true);
        try {
          const fullText = buildFullStoryNarrationText(activeStory, langParam);
          const response = await fetch('/api/nasihat-tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: fullText,
              lang: langParam,
              tone: activeStory.setting === 'home_mother' ? 'warm' : 'narrator',
            }),
          });

          if (!response.ok) {
            let errCode = '';
            try {
              const payload = await response.json();
              errCode = String(payload?.error || '');
            } catch {
              // ignore
            }
            setStudioLoading(false);
            if (errCode === 'FREE_TIER_DAILY_QUOTA' || errCode === 'QUOTA_COOLDOWN' || response.status === 429) {
              setStudioQuotaNotice(
                scriptLang === 'ur'
                  ? 'آج کی اسٹوڈیو آڈیو کوٹہ حد مکمل ہو چکی ہے۔ نیچے سے فوری "براؤزر آواز" میں پوری 3 منٹ کی کہانی سنیں۔'
                  : scriptLang === 'hi'
                    ? 'आज का स्टूडियो ऑडियो कोटा पूरा हो चुका है। अभी नीचे दिए बटन से "ब्राउज़र आवाज़" में पूरी 3 मिनट की कहानी तुरंत सुनें।'
                    : 'Today’s studio TTS quota is reached. Use instant Browser Voice below to listen to the full 3-minute story right now.'
              );
              setIsPlaying(false);
              return;
            }
            setStudioQuotaNotice(
              scriptLang === 'ur'
                ? 'اسٹوڈیو آواز ابھی دستیاب نہیں۔ براہ کرم براؤزر آواز استعمال کریں۔'
                : scriptLang === 'hi'
                  ? 'स्टूडियो आवाज़ अभी उपलब्ध नहीं है। कृपया ब्राउज़र आवाज़ चुनें।'
                  : 'Studio audio is temporarily unavailable. Please switch to Browser Voice.'
            );
            setIsPlaying(false);
            return;
          }

          const blob = await response.blob();
          audioUrl = URL.createObjectURL(blob);
          studioUrlCacheRef.current.set(cacheKey, audioUrl);
        } catch {
          setStudioLoading(false);
          setStudioQuotaNotice(
            scriptLang === 'ur'
              ? 'نیٹ ورک خرابی کے باعث اسٹوڈیو آواز نہیں چل سکی۔ براؤزر آواز آزمائیں۔'
              : scriptLang === 'hi'
                ? 'नेटवर्क दिक्कत की वजह से स्टूडियो आवाज़ नहीं चली। ब्राउज़र आवाज़ आज़माएँ।'
                : 'Could not reach studio audio. Try instant Browser Voice.'
          );
          setIsPlaying(false);
          return;
        } finally {
          setStudioLoading(false);
        }
      }

      if (!studioAudioRef.current) {
        studioAudioRef.current = new Audio();
      }
      const audio = studioAudioRef.current;
      if (audio.src !== audioUrl) {
        audio.src = audioUrl;
      }
      audio.muted = isMuted;
      audio.onended = () => {
        setIsPlaying(false);
        setElapsedSec(180);
      };
      try {
        await audio.play();
        if (seekRatio > 0 && Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = seekRatio * audio.duration;
        }
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    },
    [activeStory, scriptLang, isMuted]
  );

  const handlePlayPause = async () => {
    if (isPlaying) {
      stopAllAudio();
      setIsPlaying(false);
      return;
    }

    const startSec = elapsedSec >= 179 ? 0 : elapsedSec;
    if (startSec === 0) {
      setElapsedSec(0);
      setActiveDialogueIdx(0);
    }

    if (voiceMode === 'studio') {
      await startStudioPlayback(startSec / 180);
    } else {
      setStudioQuotaNotice(null);
      setIsPlaying(true);
      if (!isMuted) {
        const sceneIdx = Math.min(5, Math.floor(startSec / 30));
        speakBrowserSceneFromLine(sceneIdx, activeDialogueIdx);
      }
    }
  };

  const handleSwitchToBrowserAndPlay = () => {
    stopAllAudio();
    setVoiceMode('browser');
    setStudioQuotaNotice(null);
    const sceneIdx = Math.min(5, Math.floor(elapsedSec / 30));
    setIsPlaying(true);
    if (!isMuted) {
      speakBrowserSceneFromLine(sceneIdx, 0);
    }
  };

  const jumpToScene = (sceneIdx: number, autoPlay = false) => {
    const safeIdx = Math.min(5, Math.max(0, sceneIdx));
    const targetSec = safeIdx * 30;
    setElapsedSec(targetSec);
    setActiveDialogueIdx(0);

    if (autoPlay || isPlaying) {
      stopAllAudio();
      if (voiceMode === 'studio') {
        void startStudioPlayback(targetSec / 180);
      } else {
        setIsPlaying(true);
        if (!isMuted) {
          speakBrowserSceneFromLine(safeIdx, 0);
        }
      }
    }
  };

  const handleScrub = (nextSec: number) => {
    setElapsedSec(nextSec);
    const sceneIdx = Math.min(5, Math.floor(nextSec / 30));
    const within = nextSec - sceneIdx * 30;
    const lineCount = activeStory.scenes[sceneIdx].dialogues.length;
    const lineIdx = Math.min(lineCount - 1, Math.floor((within / 30) * lineCount));
    setActiveDialogueIdx(lineIdx);

    if (isPlaying) {
      if (voiceMode === 'studio' && studioAudioRef.current && Number.isFinite(studioAudioRef.current.duration)) {
        studioAudioRef.current.currentTime = (nextSec / 180) * studioAudioRef.current.duration;
      } else if (voiceMode === 'browser' && !isMuted) {
        speakBrowserSceneFromLine(sceneIdx, lineIdx);
      }
    }
  };

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_NASIHAT_STORIES.filter((s) => {
      if (themeFilter !== 'all' && s.theme !== themeFilter) return false;
      if (settingFilter !== 'all' && s.setting !== settingFilter) return false;
      if (savedOnly && !bookmarks.includes(s.id)) return false;
      if (!q) return true;
      return (
        s.title.hi.toLowerCase().includes(q) ||
        s.title.ur.toLowerCase().includes(q) ||
        s.title.en.toLowerCase().includes(q) ||
        s.summary.hi.toLowerCase().includes(q) ||
        s.summary.ur.toLowerCase().includes(q) ||
        s.summary.en.toLowerCase().includes(q)
      );
    });
  }, [themeFilter, settingFilter, savedOnly, bookmarks, searchQuery]);

  const activeTheme = getNasihatThemeMeta(activeStory.theme);
  const activeSetting = getNasihatSettingMeta(activeStory.setting);
  const isTodayStory = activeStory.id === dailyPick.story.id;
  const isBookmarked = bookmarks.includes(activeStory.id);
  const sceneArtUrl = BUNDLED_NASIHAT_ART[currentScene.artKey];

  const handlePrintScript = () => {
    const slug = activeStory.title.en.replace(/[^a-zA-Z0-9]+/g, '-');
    void triggerBookPagePrint(`Muawineen-Unified-Hub-Nasihat-${activeStory.episodeNumber}-${slug}`);
  };

  const labels = {
    todayBadge: isUrdu ? 'آج کی روزانہ کہانی' : isHindi ? 'आज की रोज़ाना कहानी' : 'Today’s Daily Story',
    dailyCycle: isUrdu
      ? `قسط ${activeStory.episodeNumber} / ${ALL_NASIHAT_STORIES.length}`
      : isHindi
        ? `एपिसोड ${activeStory.episodeNumber} / ${ALL_NASIHAT_STORIES.length}`
        : `Episode ${activeStory.episodeNumber} of ${ALL_NASIHAT_STORIES.length}`,
    printPdf: isUrdu ? 'پرنٹ / PDF اسکرپٹ' : isHindi ? 'प्रिंट / PDF स्क्रिप्ट' : 'Print / PDF Script',
    saveStory: isBookmarked
      ? isUrdu
        ? 'محفوظ ہے'
        : isHindi
          ? 'सहेजा गया'
          : 'Saved'
      : isUrdu
        ? 'محفوظ کریں'
        : isHindi
          ? 'सहेजें'
          : 'Save',
    browserVoice: isUrdu ? 'براؤزر آواز' : isHindi ? 'ब्राउज़र आवाज़' : 'Browser Voice',
    studioVoice: isUrdu ? 'اسٹوڈیو آواز' : isHindi ? 'स्टूडियो आवाज़' : 'Studio Voice',
    charactersTitle: isUrdu
      ? 'کرداروں کا تعارف و حلیہ'
      : isHindi
        ? 'किरदारों का परिचय और रूप-रंग'
        : 'Characters & Visual Appearance',
    storyboardTitle: isUrdu
      ? 'سین بائی سین اسٹوری بورڈ (مکمل 3 منٹ کی اسکرپٹ)'
      : isHindi
        ? 'सीन-बाय-सीन स्टोरीबोर्ड (पूरी 3 मिनट की स्क्रिप्ट)'
        : 'Scene-by-Scene Storyboard (Complete 3-Minute Script)',
    visualLabel: isUrdu ? 'ویژول منظر کشی' : isHindi ? 'विजुअल वर्णन' : 'Visual Description',
    dialogueLabel: isUrdu ? 'مکالمے' : isHindi ? 'संवाद' : 'Dialogues',
    cameraLabel: isUrdu ? 'کیمرہ و ماحول' : isHindi ? 'कैमरा व माहौल' : 'Camera & Mood',
    moralLabel: isUrdu ? 'کہانی کا سبق اور نصیحت' : isHindi ? 'कहानी की मुख्य नसीहत' : 'Core Moral Lesson',
    archiveTitle: isUrdu
      ? 'تمام 12 روزانہ نصیحت آموز کہانیاں'
      : isHindi
        ? 'सभी 12 रोज़ाना नसीहत कहानियाँ'
        : 'All 12 Daily Nasihat Stories',
    jumpBtn: isUrdu ? 'اس سین سے چلائیں' : isHindi ? 'इस सीन से चलाएँ' : 'Play Scene',
    allThemes: isUrdu ? 'تمام موضوعات' : isHindi ? 'सभी विषय' : 'All Themes',
    allSettings: isUrdu ? 'تمام کردار و ماحول' : isHindi ? 'सभी माहौल' : 'All Casts',
    savedOnly: isUrdu ? 'محفوظ شدہ' : isHindi ? 'सहेजी गई' : 'Saved',
  };

  return (
    <div dir={dir} className={`space-y-6 pb-10 ${fontClass}`}>
      {/* Non-printing Editorial Header + Language Switch + Daily Metadata */}
      <div className="max-w-5xl mx-auto rounded-2xl bg-[#FBF6EC] border border-[#D8C9AA] px-4 py-4 sm:px-6 sm:py-5 space-y-3 no-print">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-[#064E3B]">
              <span className="inline-flex items-center gap-1">
                <Film className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                {isTodayStory ? labels.todayBadge : labels.dailyCycle}
              </span>
              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
              <span className="tabular-nums">3:00 min · 6 {isUrdu ? 'مناظر' : isHindi ? 'दृश्य' : 'Scenes'}</span>
              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
              <span>{activeTheme.label[scriptLang]}</span>
              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
              <span>{activeSetting.label[scriptLang]}</span>
            </div>

            <h2
              className={`font-black text-[#1C1917] tracking-tight ${
                isUrdu ? 'text-2xl sm:text-3xl leading-[1.7]' : 'text-xl sm:text-2xl leading-snug'
              }`}
            >
              {activeStory.title[scriptLang]}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B5B45] max-w-3xl">
              {activeStory.subtitle[scriptLang]}
            </p>
          </div>

          {/* Script Language Toggle + Bookmark + Print PDF */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Script Language"
              className="flex items-center bg-[#F5ECD9] border border-[#D8C9AA] rounded-xl p-0.5"
            >
              {(
                [
                  { id: 'hi', label: 'हिंदी' },
                  { id: 'ur', label: 'اردو' },
                  { id: 'en', label: 'English' },
                ] as { id: NasihatLang; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScriptLang(opt.id)}
                  className={`min-h-[36px] px-2.5 sm:px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    scriptLang === opt.id
                      ? 'bg-[#064E3B] text-white shadow-xs'
                      : 'text-[#5C4D38] hover:text-[#1C1917]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => toggleBookmark(activeStory.id)}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? 'bg-[#B45309]/10 border-[#B45309] text-[#92400E]'
                  : 'bg-white border-[#D8C9AA] text-[#5C4D38] hover:bg-[#F5ECD9]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span>{labels.saveStory}</span>
            </button>

            <button
              type="button"
              onClick={handlePrintScript}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#064E3B] hover:bg-emerald-950 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{labels.printPdf}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── CINEMATIC ANIMATED STORYBOARD THEATER ── */}
      <section
        aria-label={activeStory.title[scriptLang]}
        className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-[#031F16] border border-[#C9A452]/40 p-3 sm:p-5 shadow-lg space-y-4 no-print"
      >
        {/* Top Stage Bar: Aspect Mode + Voice Mode */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#E5C168] font-bold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">
              {isUrdu ? `منظر ${currentScene.index} / 6` : isHindi ? `सीन ${currentScene.index} / 6` : `Scene ${currentScene.index} of 6`}
              {' · '}
              {formatStoryTimestamp(currentScene.startSec)} – {formatStoryTimestamp(currentScene.endSec)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Voice Engine Selector */}
            <div className="flex items-center bg-[#062E22] border border-[#C9A452]/30 rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setIsPlaying(false);
                  setVoiceMode('browser');
                  setStudioQuotaNotice(null);
                }}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  voiceMode === 'browser'
                    ? 'bg-[#C9A452] text-[#031F16]'
                    : 'text-[#FBF6EC]/80 hover:text-white'
                }`}
              >
                {labels.browserVoice}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setIsPlaying(false);
                  setVoiceMode('studio');
                }}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  voiceMode === 'studio'
                    ? 'bg-[#C9A452] text-[#031F16]'
                    : 'text-[#FBF6EC]/80 hover:text-white'
                }`}
              >
                {labels.studioVoice}
              </button>
            </div>

            {/* Aspect Ratio Selector */}
            <div className="flex items-center bg-[#062E22] border border-[#C9A452]/30 rounded-xl p-0.5">
              {(['16:9', '9:16'] as AspectMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAspectMode(mode)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold tabular-nums inline-flex items-center gap-1 transition-colors cursor-pointer ${
                    aspectMode === mode
                      ? 'bg-[#FBF6EC] text-[#031F16]'
                      : 'text-[#FBF6EC]/75 hover:text-white'
                  }`}
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>{mode}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Theater Stage */}
        <div className="flex justify-center">
          <div
            className={`relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#C9A452]/45 bg-[#021610] shadow-inner ${
              aspectMode === '9:16'
                ? 'w-full max-w-[330px] aspect-[9/16]'
                : 'w-full aspect-video'
            }`}
          >
            {/* Animated Scene Illustration */}
            {failedImages[currentScene.artKey] ? (
              <SceneFallbackArtwork title={currentScene.title[scriptLang]} />
            ) : (
              <img
                key={`${activeStory.id}-${currentScene.index}-${currentScene.artKey}`}
                src={sceneArtUrl}
                alt={currentScene.title[scriptLang]}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [currentScene.artKey]: true }))
                }
                style={{
                  transform: getKenBurnsTransform(currentScene.motionPreset, kenBurnsProgressed),
                  transition: isPlaying
                    ? 'transform 16000ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'transform 900ms ease-out',
                }}
                className="absolute inset-0 w-full h-full object-cover will-change-transform select-none"
              />
            )}

            {/* Mood Lighting Tint */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 pointer-events-none ${getLightingOverlayClass(currentScene.lightingMood)}`}
            />

            {/* Diagonal 6.5% Watermark Behind Subtitles (Muawineen Unified Hub) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden"
            >
              <div
                style={{
                  opacity: VIDEO_WATERMARK_OPACITY + 0.01,
                  transform: `rotate(${WATERMARK_ANGLE_DEG}deg)`,
                }}
                className="flex flex-col items-center gap-1.5"
              >
                <img
                  src={BRAND_LOGO_SRC}
                  alt=""
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover"
                />
                <span className="text-[#F3DDA0] font-extrabold tracking-[0.18em] text-sm sm:text-xl whitespace-nowrap">
                  {BRAND_WATERMARK_TEXT_UPPER}
                </span>
              </div>
            </div>

            {/* Top-Left Official Corner Logo + Top-Right Scene Title */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-3 pointer-events-none">
              <div className="flex items-center gap-2 bg-[#031F16]/65 backdrop-blur-xs rounded-full p-1 pr-2.5 border border-[#E5C168]/45">
                <img
                  src={BRAND_LOGO_SRC}
                  alt="Muawineen Unified Hub"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shrink-0"
                />
                <span className="hidden sm:inline text-[10px] font-bold tracking-wide text-[#F3DDA0]">
                  Muawineen Unified Hub
                </span>
              </div>

              <div
                dir={dir}
                className="bg-[#031F16]/70 backdrop-blur-xs rounded-lg px-2.5 py-1 border border-[#E5C168]/30 text-end max-w-[65%]"
              >
                <span className="block text-[10px] sm:text-xs font-bold text-[#FBF6EC] truncate">
                  {currentScene.title[scriptLang]}
                </span>
              </div>
            </div>

            {/* Warm Contrast Bottom Scrim + Synced Speaker & Dialogue Subtitles */}
            <div
              dir={dir}
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#02120D]/95 via-[#02120D]/72 to-transparent pt-12 pb-3.5 px-4 sm:px-6 text-center space-y-1"
            >
              <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs font-bold text-[#E5C168]">
                <span>{currentDialogue.speakerName[scriptLang]}</span>
                <span aria-hidden="true" className="text-[#E5C168]/50">·</span>
                <span className="font-medium text-[#FBF6EC]/75">
                  {EMOTION_LABEL[currentDialogue.emotion]?.[scriptLang] || currentDialogue.emotion}
                </span>
              </div>
              <p
                className={`text-[#FBF6EC] font-semibold max-w-3xl mx-auto drop-shadow-sm ${
                  aspectMode === '9:16'
                    ? isUrdu
                      ? 'text-base leading-[1.95]'
                      : 'text-sm leading-relaxed'
                    : isUrdu
                      ? 'text-lg sm:text-xl leading-[2.05]'
                      : 'text-sm sm:text-base lg:text-lg leading-relaxed'
                }`}
              >
                “{currentDialogue.text[scriptLang]}”
              </p>
            </div>

            {/* Studio Loading Spinner Overlay */}
            {studioLoading && (
              <div className="absolute inset-0 bg-[#031F16]/55 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-[#FBF6EC]">
                <Loader2 className="w-7 h-7 animate-spin text-[#E5C168]" />
                <span className="text-xs font-bold">
                  {isUrdu
                    ? 'اسٹوڈیو آواز تیار ہو رہی ہے...'
                    : isHindi
                      ? 'स्टूडियो आवाज़ तैयार हो रही है...'
                      : 'Preparing studio narration...'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Honest Studio Quota Notice with One-Tap Browser Voice Button */}
        {studioQuotaNotice && (
          <div className="rounded-xl bg-amber-950/70 border border-[#E5C168]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#FBF6EC]">
            <p className="min-w-0 flex-1 leading-relaxed">{studioQuotaNotice}</p>
            <button
              type="button"
              onClick={handleSwitchToBrowserAndPlay}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#E5C168] hover:bg-[#F3DDA0] text-[#031F16] font-black cursor-pointer whitespace-nowrap shrink-0"
            >
              {isUrdu ? 'براؤزر آواز چلائیں' : isHindi ? 'ब्राउज़र आवाज़ चलाएँ' : 'Play Browser Voice'}
            </button>
          </div>
        )}

        {/* Scrubber + Controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#F3DDA0] tabular-nums w-10 text-start">
              {formatStoryTimestamp(elapsedSec)}
            </span>
            <input
              type="range"
              min={0}
              max={180}
              step={1}
              value={Math.round(elapsedSec)}
              onChange={(e) => handleScrub(Number(e.target.value))}
              aria-label="Story timeline"
              className="flex-1 accent-[#E5C168] cursor-pointer h-1.5"
            />
            <span className="text-xs font-bold text-[#FBF6EC]/75 tabular-nums w-10 text-end">
              3:00
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToScene(currentSceneIndex - 1)}
                disabled={currentSceneIndex === 0}
                aria-label="Previous Scene"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#062E22] hover:bg-[#0A402F] disabled:opacity-35 border border-[#C9A452]/30 text-[#FBF6EC] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => void handlePlayPause()}
                disabled={studioLoading}
                className="min-h-[42px] px-5 rounded-xl bg-[#C9A452] hover:bg-[#E5C168] disabled:opacity-60 text-[#031F16] font-black text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                {studioLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>
                  {isPlaying
                    ? isUrdu
                      ? 'روکیں'
                      : isHindi
                        ? 'रोकें'
                        : 'Pause'
                    : isUrdu
                      ? 'کہانی چلائیں'
                      : isHindi
                        ? 'कहानी चलाएँ'
                        : 'Play Story'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#062E22] hover:bg-[#0A402F] border border-[#C9A452]/30 text-[#FBF6EC] flex items-center justify-center cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>

              <button
                type="button"
                onClick={() => jumpToScene(currentSceneIndex + 1)}
                disabled={currentSceneIndex === 5}
                aria-label="Next Scene"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#062E22] hover:bg-[#0A402F] disabled:opacity-35 border border-[#C9A452]/30 text-[#FBF6EC] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsMuted((prev) => {
                  const next = !prev;
                  if (next && voiceMode === 'browser' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    browserSpeakingRef.current = false;
                  }
                  return next;
                });
              }}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="min-h-[40px] px-3 rounded-xl bg-[#062E22] hover:bg-[#0A402F] border border-[#C9A452]/30 text-[#FBF6EC] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-amber-300" /> : <Volume2 className="w-4 h-4 text-[#E5C168]" />}
              <span>{isMuted ? (isUrdu ? 'خاموش' : isHindi ? 'म्यूट' : 'Muted') : (isUrdu ? 'آواز' : isHindi ? 'आवाज़' : 'Audio')}</span>
            </button>
          </div>

          {/* 6-Scene Chapter Progress Rail */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
            {activeStory.scenes.map((scene, idx) => {
              const isActive = idx === currentSceneIndex;
              return (
                <button
                  key={scene.index}
                  type="button"
                  onClick={() => jumpToScene(idx, isPlaying)}
                  className={`rounded-lg px-2 py-1.5 text-start border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#C9A452]/20 border-[#E5C168] text-[#FBF6EC]'
                      : 'bg-[#062E22]/75 border-[#C9A452]/20 text-[#FBF6EC]/70 hover:text-white hover:border-[#C9A452]/45'
                  }`}
                >
                  <span className="block text-[10px] font-bold tabular-nums text-[#E5C168]">
                    0{scene.index} · {formatStoryTimestamp(scene.startSec)}
                  </span>
                  <span className="block text-[10.5px] font-semibold truncate">
                    {scene.title[scriptLang].replace(/^(सीन|منظر|Scene)\s*\d+:\s*/i, '')}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── COMPLETE PRINTABLE EDITORIAL SCRIPT & STORYBOARD (IslamicBookPage) ── */}
      <IslamicBookPage
        bookTitle={
          isUrdu
            ? '3 منٹ کی اسلامی نصیحتیں · اسٹوری بورڈ'
            : isHindi
              ? '3 मिनट की इस्लामी नसीहतें · स्टोरीबोर्ड'
              : '3-Minute Islamic Nasihat · Storyboard'
        }
        sectionTitle={`${activeTheme.label[scriptLang]} · ${formatStoryTimestamp(activeStory.durationSec)}`}
        pageNumber={activeStory.episodeNumber}
        footerLeft="Muawineen Unified Hub"
        footerRight={activeSetting.label[scriptLang]}
        dir={dir}
        scriptClass={fontClass}
      >
        <div className="space-y-7">
          {/* Script Opening */}
          <div className="text-center space-y-2 pb-5 border-b border-[#D8C9AA]">
            <p lang="ar" dir="rtl" className="font-quran text-xl text-[#064E3B]">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <h3
              className={`font-black text-[#1C1917] ${
                isUrdu ? 'text-2xl sm:text-3xl leading-[1.8]' : 'text-xl sm:text-3xl'
              }`}
            >
              {activeStory.title[scriptLang]}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-[#6B5B45] max-w-2xl mx-auto">
              {activeStory.subtitle[scriptLang]} · {activeSetting.label[scriptLang]} · 3:00
            </p>
            <p
              className={`text-[#292524] max-w-3xl mx-auto pt-1 ${
                isUrdu ? 'text-lg leading-[2.2]' : 'text-sm sm:text-base leading-relaxed'
              }`}
            >
              {activeStory.summary[scriptLang]}
            </p>
          </div>

          {/* Character Roster */}
          <section className="space-y-3 book-entry-block">
            <h4 className="text-sm sm:text-base font-black text-[#064E3B] border-b border-[#D8C9AA] pb-1.5">
              {labels.charactersTitle}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeStory.characters.map((ch) => (
                <div
                  key={ch.id}
                  className="rounded-xl bg-[#F5ECD9]/60 border border-[#D8C9AA] px-4 py-3 space-y-1"
                >
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#1C1917]">
                    <span>{ch.name[scriptLang]}</span>
                    <span aria-hidden="true" className="text-[#B45309]">·</span>
                    <span className="font-semibold text-[#6B5B45] text-xs">{ch.role[scriptLang]}</span>
                  </div>
                  <p
                    className={`text-[#292524] ${
                      isUrdu ? 'text-base leading-[2.05]' : 'text-xs sm:text-sm leading-relaxed'
                    }`}
                  >
                    {ch.appearance[scriptLang]}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* All 6 Scenes — Visual Description FIRST, then Dialogues */}
          <section className="space-y-5">
            <h4 className="text-sm sm:text-base font-black text-[#064E3B] border-b border-[#D8C9AA] pb-1.5">
              {labels.storyboardTitle}
            </h4>

            <div className="divide-y divide-[#D8C9AA]">
              {activeStory.scenes.map((scene, idx) => {
                const isCurrent = idx === currentSceneIndex;
                return (
                  <article
                    key={scene.index}
                    className={`book-entry-block py-6 first:pt-2 space-y-4 ${
                      isCurrent ? 'rounded-xl bg-[#F5ECD9]/40 -mx-2 px-3 sm:-mx-3 sm:px-4' : ''
                    }`}
                  >
                    <div className="flex flex-col md:flex-row gap-4 items-start">
                      {/* Clickable Scene Thumbnail */}
                      <button
                        type="button"
                        onClick={() => jumpToScene(idx, true)}
                        className="group relative w-full md:w-52 aspect-video shrink-0 overflow-hidden rounded-xl border border-[#C9B794] bg-[#031F16] cursor-pointer text-start"
                        title={labels.jumpBtn}
                      >
                        {failedImages[scene.artKey] ? (
                          <SceneFallbackArtwork title={scene.title[scriptLang]} />
                        ) : (
                          <img
                            src={BUNDLED_NASIHAT_ART[scene.artKey]}
                            alt={scene.title[scriptLang]}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [scene.artKey]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#031F16]/80 via-transparent to-transparent flex items-end justify-between p-2 no-print">
                          <span className="text-[10px] font-bold text-[#F3DDA0] tabular-nums">
                            {formatStoryTimestamp(scene.startSec)} – {formatStoryTimestamp(scene.endSec)}
                          </span>
                          <span className="w-6 h-6 rounded-full bg-[#C9A452] text-[#031F16] flex items-center justify-center">
                            <Play className="w-3 h-3 fill-current" />
                          </span>
                        </div>
                      </button>

                      {/* Scene Title + Camera Note + Visual Description */}
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h5
                            className={`font-black text-[#1C1917] ${
                              isUrdu ? 'text-xl leading-[1.8]' : 'text-base sm:text-lg'
                            }`}
                          >
                            {scene.title[scriptLang]}
                          </h5>
                          <span className="text-xs font-bold text-[#064E3B] tabular-nums">
                            {formatStoryTimestamp(scene.startSec)} – {formatStoryTimestamp(scene.endSec)}
                          </span>
                        </div>

                        <p className="text-xs text-[#6B5B45] font-semibold">
                          {labels.cameraLabel}: {scene.cameraNote[scriptLang]}
                        </p>

                        <div className="space-y-1 pt-1">
                          <div className="text-xs font-black text-[#064E3B]">
                            {labels.visualLabel}
                          </div>
                          <p
                            className={`text-[#292524] max-w-3xl ${
                              isUrdu
                                ? 'text-lg leading-[2.2]'
                                : 'text-sm sm:text-[15px] leading-relaxed'
                            }`}
                          >
                            {scene.visual[scriptLang]}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Dialogues Block */}
                    <div className="space-y-2.5 pt-2 md:ps-[224px]">
                      <div className="text-xs font-black text-[#92400E]">
                        {labels.dialogueLabel}
                      </div>
                      <div className="space-y-2.5">
                        {scene.dialogues.map((line, lIdx) => (
                          <div
                            key={`${scene.index}-${lIdx}`}
                            className="border-s-2 border-[#C9B794] ps-3.5 py-0.5 space-y-0.5"
                          >
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#064E3B]">
                              <span>{line.speakerName[scriptLang]}</span>
                              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
                              <span className="font-medium text-[#6B5B45]">
                                {EMOTION_LABEL[line.emotion]?.[scriptLang] || line.emotion}
                              </span>
                            </div>
                            <p
                              className={`text-[#1C1917] max-w-3xl ${
                                isUrdu
                                  ? 'text-lg leading-[2.25]'
                                  : 'text-sm sm:text-base leading-relaxed'
                              }`}
                            >
                              “{line.text[scriptLang]}”
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Closing Moral & Principle */}
          <section className="book-entry-block rounded-xl bg-[#F5ECD9] border border-[#C9B794] px-5 py-5 space-y-2 text-center">
            <div className="text-xs font-black text-[#064E3B]">{labels.moralLabel}</div>
            <p
              className={`font-bold text-[#1C1917] max-w-2xl mx-auto ${
                isUrdu ? 'text-xl leading-[2.2]' : 'text-sm sm:text-base leading-relaxed'
              }`}
            >
              {activeStory.moral[scriptLang]}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-[#6B5B45] pt-1">
              {activeStory.sourceNote[scriptLang]}
            </p>
          </section>
        </div>
      </IslamicBookPage>

      {/* ── 12-STORY DAILY ARCHIVE BROWSER (Non-printing) ── */}
      <section className="max-w-5xl mx-auto space-y-4 pt-2 no-print">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D8C9AA] pb-3">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-[#1C1917]">
              {labels.archiveTitle}
            </h3>
            <p className="text-xs text-[#6B5B45]">
              {isUrdu
                ? 'ہر روز ایک نئی کہانی خودکار طریقے سے تبدیل ہوتی ہے · نیچے سے کوئی بھی قسط منتخب کریں'
                : isHindi
                  ? 'हर रोज़ एक नई कहानी अपने आप बदलती है · नीचे से कोई भी एपिसोड चुनें'
                  : 'Rotates automatically every day · select any episode below'}
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#6B5B45] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? 'کہانی تلاش کریں...' : isHindi ? 'कहानी खोजें...' : 'Search stories...'}
              className="w-full min-h-[40px] ps-9 pe-8 rounded-xl bg-white border border-[#D8C9AA] text-xs sm:text-sm text-[#1C1917] placeholder:text-[#8E7D65] focus:outline-none focus:ring-2 focus:ring-[#064E3B]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear"
                className="w-7 h-7 flex items-center justify-center absolute top-1/2 -translate-y-1/2 end-1.5 text-[#6B5B45] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Theme & Setting Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setThemeFilter('all')}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              themeFilter === 'all'
                ? 'bg-[#064E3B] text-white border-[#064E3B]'
                : 'bg-[#FBF6EC] text-[#5C4D38] border-[#D8C9AA] hover:bg-[#F5ECD9]'
            }`}
          >
            {labels.allThemes}
          </button>
          {NASIHAT_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThemeFilter(t.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                themeFilter === t.id
                  ? 'bg-[#064E3B] text-white border-[#064E3B]'
                  : 'bg-[#FBF6EC] text-[#5C4D38] border-[#D8C9AA] hover:bg-[#F5ECD9]'
              }`}
            >
              {t.label[scriptLang]}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-bold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
              savedOnly
                ? 'bg-[#B45309] text-white border-[#B45309]'
                : 'bg-[#FBF6EC] text-[#5C4D38] border-[#D8C9AA] hover:bg-[#F5ECD9]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {labels.savedOnly} ({bookmarks.length})
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSettingFilter('all')}
            className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
              settingFilter === 'all'
                ? 'bg-[#1C1917] text-white border-[#1C1917]'
                : 'bg-white text-[#6B5B45] border-[#D8C9AA] hover:bg-[#F5ECD9]'
            }`}
          >
            {labels.allSettings}
          </button>
          {NASIHAT_SETTINGS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSettingFilter(s.id)}
              className={`min-h-[32px] px-2.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                settingFilter === s.id
                  ? 'bg-[#1C1917] text-white border-[#1C1917]'
                  : 'bg-white text-[#6B5B45] border-[#D8C9AA] hover:bg-[#F5ECD9]'
              }`}
            >
              {s.label[scriptLang]}
            </button>
          ))}
        </div>

        {/* Archive Story Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStories.map((story) => {
            const theme = getNasihatThemeMeta(story.theme);
            const setting = getNasihatSettingMeta(story.setting);
            const isSelected = story.id === activeStory.id;
            const isDaily = story.id === dailyPick.story.id;
            const saved = bookmarks.includes(story.id);
            const artKey = setting.defaultArtKey;

            return (
              <article
                key={story.id}
                onClick={() => {
                  setSelectedStoryId(story.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col ${
                  isSelected
                    ? 'bg-[#FBF6EC] border-2 border-[#064E3B] shadow-md'
                    : 'bg-white border-[#D8C9AA] hover:border-[#064E3B]/60 hover:shadow-sm'
                }`}
              >
                <div className="relative aspect-video bg-[#031F16] overflow-hidden">
                  {failedImages[artKey] ? (
                    <SceneFallbackArtwork title={story.title[scriptLang]} />
                  ) : (
                    <img
                      src={BUNDLED_NASIHAT_ART[artKey]}
                      alt={story.title[scriptLang]}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [artKey]: true }))}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#031F16]/85 via-transparent to-transparent flex items-end justify-between px-3 py-2">
                    <span className="text-[10.5px] font-bold text-[#F3DDA0] tabular-nums inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {String(story.episodeNumber).padStart(2, '0')} · 3:00
                    </span>
                    {isDaily && (
                      <span className="text-[10px] font-black text-[#FBF6EC]">
                        {labels.todayBadge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#064E3B] truncate">
                        {theme.label[scriptLang]} · {setting.label[scriptLang]}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleBookmark(story.id);
                        }}
                        aria-label="Bookmark"
                        className="text-[#92400E] hover:scale-110 transition-transform cursor-pointer shrink-0"
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <h4
                      className={`font-black text-[#1C1917] group-hover:text-[#064E3B] transition-colors line-clamp-1 ${
                        isUrdu ? 'text-lg leading-[1.6]' : 'text-sm sm:text-base'
                      }`}
                    >
                      {story.title[scriptLang]}
                    </h4>
                    <p className="text-xs text-[#6B5B45] line-clamp-2">
                      {story.summary[scriptLang]}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
