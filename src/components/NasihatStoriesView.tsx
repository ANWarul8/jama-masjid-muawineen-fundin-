import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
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
import { preloadBrandLogoImage } from '../lib/brandWatermark';
import {
  ALL_NASIHAT_STORIES,
  formatStoryTimestamp,
  getDailyNasihatStory,
  getNasihatSettingMeta,
  getNasihatThemeMeta,
  NASIHAT_SETTINGS,
  NASIHAT_THEMES,
  NasihatArtKey,
  NasihatCharacter,
  NasihatLang,
  NasihatSettingId,
  NasihatStory,
  NasihatThemeId,
} from '../lib/nasihatStories';
import { buildScreenplayPayload } from '../lib/nasihatAudioStudio';
import {
  buildMultiVoicePayload,
  getRoleAudioProfile,
  getRoleColorForCharacter,
  getStudioVoiceForCharacter,
  getVoiceDirectionStyle,
  loadArtImagesMap,
  NasihatAspect,
  NasihatCueTiming,
  NasihatExportProgress,
  pickBrowserVoiceForRole,
  renderNasihatFilmFrame,
} from '../lib/nasihatVideoEngine';
import { IslamicBookPage, triggerBookPagePrint } from './IslamicBookPage';
import { NasihatDownloadStudioModal } from './NasihatDownloadStudioModal';

import villageMosqueArt from '../assets/images/nasihat_village_mosque_1797965950915.jpg';
import bazaarFriendsArt from '../assets/images/nasihat_islamic_bazaar_1797965952495.jpg';
import homeMotherArt from '../assets/images/nasihat_mother_home_1797965952663.jpg';
import madrasaGroupArt from '../assets/images/nasihat_madrasa_courtyard_1797965953539.jpg';
import duskPathArt from '../assets/images/nasihat_dusk_crescent_path_1797965954064.jpg';
import lanternReflectionArt from '../assets/images/nasihat_lantern_reflection_1797965954116.jpg';

import tarazuScene1Art from '../assets/images/tarazu_scene1_bazaar_1797968604587.jpg';
import tarazuScene2Art from '../assets/images/tarazu_scene2_scale_1797968602608.jpg';
import tarazuScene3Art from '../assets/images/tarazu_scene3_dada_pota_1797968605576.jpg';
import tarazuScene4Art from '../assets/images/tarazu_scene4_honesty_1797968606161.jpg';
import tarazuScene5Art from '../assets/images/tarazu_scene5_mother_home_1797968606815.jpg';
import tarazuScene6Art from '../assets/images/tarazu_scene6_lantern_moral_1797968606336.jpg';

const BUNDLED_NASIHAT_ART: Record<NasihatArtKey, string> = {
  village_mosque: villageMosqueArt,
  bazaar_friends: bazaarFriendsArt,
  home_mother: homeMotherArt,
  madrasa_group: madrasaGroupArt,
  dusk_path: duskPathArt,
  lantern_reflection: lanternReflectionArt,
  tarazu_scene1_bazaar: tarazuScene1Art,
  tarazu_scene2_scale: tarazuScene2Art,
  tarazu_scene3_dada_pota: tarazuScene3Art,
  tarazu_scene4_honesty: tarazuScene4Art,
  tarazu_scene5_mother_home: tarazuScene5Art,
  tarazu_scene6_lantern_moral: tarazuScene6Art,
};

type VoiceMode = 'studio' | 'browser';

interface MultiVoiceCacheEntry {
  audioUrl: string;
  totalDurationSec: number;
  cues: NasihatCueTiming[];
}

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

  useEffect(() => {
    setScriptLang(language === 'ur' ? 'ur' : language === 'en' ? 'en' : 'hi');
  }, [language]);

  const isUrdu = scriptLang === 'ur';
  const isHindi = scriptLang === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';
  const fontClass = isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans';

  const dailyPick = useMemo(() => getDailyNasihatStory(new Date()), []);
  // Open the upgraded flagship original multi-voice film (Episode 1) by default
  const [selectedStoryId, setSelectedStoryId] = useState<string>('nasihat-01');
  const activeStory: NasihatStory = useMemo(
    () => ALL_NASIHAT_STORIES.find((s) => s.id === selectedStoryId) || ALL_NASIHAT_STORIES[0],
    [selectedStoryId]
  );

  // Archive filters
  const [themeFilter, setThemeFilter] = useState<NasihatThemeId | 'all'>('all');
  const [settingFilter, setSettingFilter] = useState<NasihatSettingId | 'all'>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<string[]>(loadBookmarks);

  // Theater & playback state
  const [aspectMode, setAspectMode] = useState<NasihatAspect>('16:9');
  const [voiceMode, setVoiceMode] = useState<VoiceMode>('studio');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [activeDialogueIdx, setActiveDialogueIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [artLoaded, setArtLoaded] = useState(false);

  // Studio multi-voice & preview state
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioQuotaNotice, setStudioQuotaNotice] = useState<string | null>(null);
  const [previewingCharId, setPreviewingCharId] = useState<string | null>(null);
  const [activeTrackDuration, setActiveTrackDuration] = useState<number>(180);
  const [activeCues, setActiveCues] = useState<NasihatCueTiming[] | null>(null);

  // HD Video export / Download Studio state
  const [downloadStudioOpen, setDownloadStudioOpen] = useState(false);
  const [exportProgress, setExportProgress] = useState<NasihatExportProgress | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  // Canvas & audio refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesMapRef = useRef<Partial<Record<NasihatArtKey, HTMLImageElement>>>({});
  const studioAudioRef = useRef<HTMLAudioElement | null>(null);
  const sampleAudioRef = useRef<HTMLAudioElement | null>(null);
  const multiVoiceCacheRef = useRef<Map<string, MultiVoiceCacheEntry>>(new Map());
  const sampleUrlCacheRef = useRef<Map<string, string>>(new Map());
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const browserSpeakingRef = useRef(false);
  const roleVoiceMapRef = useRef<Map<string, string>>(new Map());
  const prevSceneRef = useRef<number | null>(null);
  const lastSceneRef = useRef<number>(0);
  const sceneChangedAtRef = useRef<number>(0);

  // Mirror live state into refs for smooth 30fps canvas loop
  const stateRef = useRef({
    story: activeStory,
    lang: scriptLang,
    aspect: aspectMode,
    isPlaying,
    isMuted,
    elapsedSec,
    activeSceneIdx,
    activeDialogueIdx,
    voiceMode,
    totalDurationSec: activeTrackDuration,
    cues: activeCues,
  });
  stateRef.current = {
    story: activeStory,
    lang: scriptLang,
    aspect: aspectMode,
    isPlaying,
    isMuted,
    elapsedSec,
    activeSceneIdx,
    activeDialogueIdx,
    voiceMode,
    totalDurationSec: activeTrackDuration,
    cues: activeCues,
  };

  const currentScene = activeStory.scenes[Math.min(5, Math.max(0, activeSceneIdx))];
  const currentDialogue =
    currentScene.dialogues[Math.min(activeDialogueIdx, currentScene.dialogues.length - 1)] ||
    currentScene.dialogues[0];

  // Preload official watermark logo and all bundled paintings once
  useEffect(() => {
    let active = true;
    void Promise.all([preloadBrandLogoImage(), loadArtImagesMap(BUNDLED_NASIHAT_ART)]).then(
      ([, map]) => {
        if (!active) return;
        imagesMapRef.current = map;
        setArtLoaded(true);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Preload browser speechSynthesis voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const onVoicesChanged = () => {
        roleVoiceMapRef.current.clear();
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', onVoicesChanged);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', onVoicesChanged);
      };
    }
    return undefined;
  }, []);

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

  const stopSampleAudio = useCallback(() => {
    if (sampleAudioRef.current) {
      try {
        sampleAudioRef.current.pause();
        sampleAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    setPreviewingCharId(null);
  }, []);

  const stopAllAudio = useCallback(() => {
    stopSampleAudio();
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
  }, [stopSampleAudio]);

  const handleStop = useCallback(() => {
    stopAllAudio();
    setIsPlaying(false);
    setElapsedSec(0);
    setActiveSceneIdx(0);
    setActiveDialogueIdx(0);
    prevSceneRef.current = null;
    lastSceneRef.current = 0;
    sceneChangedAtRef.current = 0;
  }, [stopAllAudio]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      exportAbortRef.current?.abort();
      stopAllAudio();
      sampleUrlCacheRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore
        }
      });
      sampleUrlCacheRef.current.clear();
      try {
        void audioCtxRef.current?.close();
      } catch {
        // ignore
      }
    };
  }, [stopAllAudio]);

  // Reset when story or script language changes
  useEffect(() => {
    handleStop();
    setStudioQuotaNotice(null);
    setExportNotice(null);
    roleVoiceMapRef.current.clear();
    const cached = multiVoiceCacheRef.current.get(`${selectedStoryId}:${scriptLang}`);
    if (cached) {
      setActiveTrackDuration(cached.totalDurationSec);
      setActiveCues(cached.cues);
    } else {
      setActiveTrackDuration(180);
      setActiveCues(null);
    }
  }, [selectedStoryId, scriptLang, handleStop]);

  // Keep studio audio mute synced
  useEffect(() => {
    if (studioAudioRef.current) {
      studioAudioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Track scene changes for smooth 1.1s crossfade on the canvas
  useEffect(() => {
    if (activeSceneIdx !== lastSceneRef.current) {
      prevSceneRef.current = lastSceneRef.current;
      lastSceneRef.current = activeSceneIdx;
      sceneChangedAtRef.current = performance.now() / 1000;
    }
  }, [activeSceneIdx]);

  // Real-time 30fps HTML5 Canvas Film Compositor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isPortrait = aspectMode === '9:16';
    const width = isPortrait ? 720 : 1280;
    const height = isPortrait ? 1280 : 720;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    let rafId = 0;
    let lastDrawnAt = 0;
    const frameInterval = 1000 / 30;

    const drawLoop = (nowMs: number) => {
      rafId = window.requestAnimationFrame(drawLoop);
      if (nowMs - lastDrawnAt < frameInterval) return;
      lastDrawnAt = nowMs;

      const s = stateRef.current;
      let currTime = s.elapsedSec;
      let scIdx = s.activeSceneIdx;
      let dlIdx = s.activeDialogueIdx;
      let sceneProgress = 0.25;
      let audioLevel = s.isPlaying ? 0.48 : 0.16;

      // Sync directly to real HTMLAudioElement when Studio Multi-Voice is playing
      if (s.voiceMode === 'studio' && studioAudioRef.current && s.isPlaying && !studioAudioRef.current.paused) {
        const audio = studioAudioRef.current;
        if (Number.isFinite(audio.currentTime)) {
          currTime = audio.currentTime;
        }
        if (s.cues && s.cues.length > 0) {
          let cue = s.cues[0];
          for (const c of s.cues) {
            if (currTime >= c.startSec - 0.12) cue = c;
            else break;
          }
          scIdx = cue.sceneIndex;
          dlIdx = cue.lineIndex;
          const sceneCues = s.cues.filter((c) => c.sceneIndex === scIdx);
          const scStart = sceneCues[0]?.startSec ?? 0;
          const scEnd = Math.max(scStart + 1, sceneCues[sceneCues.length - 1]?.endSec ?? scStart + 10);
          sceneProgress = Math.max(0, Math.min(1, (currTime - scStart) / (scEnd - scStart)));
        }
        if (analyserRef.current && freqDataRef.current) {
          analyserRef.current.getByteFrequencyData(freqDataRef.current);
          let sum = 0;
          for (let i = 0; i < freqDataRef.current.length; i += 1) sum += freqDataRef.current[i];
          audioLevel = Math.min(1, sum / (freqDataRef.current.length * 135));
        }
      } else {
        const total = Math.max(1, s.totalDurationSec);
        if (s.cues && s.cues.length > 0) {
          const sceneCues = s.cues.filter((c) => c.sceneIndex === scIdx);
          const scStart = sceneCues[0]?.startSec ?? 0;
          const scEnd = Math.max(scStart + 1, sceneCues[sceneCues.length - 1]?.endSec ?? scStart + 10);
          sceneProgress = Math.max(0, Math.min(1, (currTime - scStart) / (scEnd - scStart)));
        } else {
          const within = (currTime % 30) / 30;
          sceneProgress = s.isPlaying ? Math.max(0, Math.min(1, within)) : 0.25;
        }
        if (s.isPlaying) {
          audioLevel = 0.42 + 0.35 * Math.abs(Math.sin(nowMs / 170));
        }
        void total;
      }

      const scene = s.story.scenes[Math.min(5, Math.max(0, scIdx))];
      const dialogue =
        scene.dialogues[Math.min(dlIdx, scene.dialogues.length - 1)] || scene.dialogues[0];
      const character = s.story.characters.find((c) => c.id === dialogue.speakerId);

      const nowSec = nowMs / 1000;
      const crossfadeAlpha =
        prevSceneRef.current !== null
          ? Math.min(1, (nowSec - sceneChangedAtRef.current) / 1.1)
          : 1;

      renderNasihatFilmFrame({
        ctx,
        width,
        height,
        isPortrait,
        story: s.story,
        lang: s.lang,
        images: imagesMapRef.current,
        sceneIndex: scIdx,
        prevSceneIndex: prevSceneRef.current,
        sceneProgress,
        crossfadeAlpha,
        activeDialogue: dialogue,
        activeCharacter: character,
        timeSec: s.isPlaying ? currTime : nowSec * 0.15,
        totalDurationSec: s.totalDurationSec,
        audioLevel,
        showIntroCard: s.isPlaying && currTime < 2.8,
        showOutroCard: s.isPlaying && s.totalDurationSec > 8 && currTime >= s.totalDurationSec - 3.5,
        isPlaying: s.isPlaying,
      });
    };

    rafId = window.requestAnimationFrame(drawLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [aspectMode, artLoaded]);

  // Attach Web Audio AnalyserNode to Studio audio element once
  const ensureStudioAudioElement = useCallback((url: string): HTMLAudioElement => {
    if (!studioAudioRef.current) {
      const el = new Audio();
      el.crossOrigin = 'anonymous';
      studioAudioRef.current = el;
    }
    const audio = studioAudioRef.current;
    if (audio.src !== url && !audio.src.endsWith(url)) {
      audio.src = url;
    }

    if (!audioCtxRef.current) {
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtxCtor();
        const source = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        source.connect(analyser);
        analyser.connect(ctx.destination);
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      } catch {
        // Fallback smoothly if Web Audio graph is restricted
      }
    }
    if (audioCtxRef.current?.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audio;
  }, []);

  // Multi-voice Browser Speech backup (tuned distinct voice + pitch + rate per character)
  const speakBrowserSceneFromLine = useCallback((sceneIdx: number, lineIdx: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const { story, lang, isMuted: muted } = stateRef.current;
    const scene = story.scenes[sceneIdx];
    if (!scene || muted) return;
    const line = scene.dialogues[lineIdx];
    if (!line) return;

    const character = story.characters.find((c) => c.id === line.speakerId);
    const voiceTone = character?.voiceTone || 'narrator';
    const profile = getRoleAudioProfile(voiceTone, lang);
    const voice = pickBrowserVoiceForRole(lang, voiceTone, roleVoiceMapRef.current);

    browserSpeakingRef.current = true;
    setActiveSceneIdx(sceneIdx);
    setActiveDialogueIdx(lineIdx);
    setElapsedSec(scene.startSec + Math.round((lineIdx / Math.max(1, scene.dialogues.length)) * 27));

    const utter = new SpeechSynthesisUtterance(line.text[lang]);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = lang === 'ur' ? 'ur-PK' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    }
    utter.pitch = profile.pitch;
    utter.rate = profile.rate;

    utter.onend = () => {
      if (!browserSpeakingRef.current) return;
      const nextLine = lineIdx + 1;
      window.setTimeout(() => {
        if (!browserSpeakingRef.current) return;
        if (nextLine < scene.dialogues.length) {
          speakBrowserSceneFromLine(sceneIdx, nextLine);
        } else if (sceneIdx + 1 < story.scenes.length) {
          speakBrowserSceneFromLine(sceneIdx + 1, 0);
        } else {
          browserSpeakingRef.current = false;
          setIsPlaying(false);
          setElapsedSec(story.durationSec);
        }
      }, nextLine < scene.dialogues.length ? 360 : 880);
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
  }, []);

  // React UI timeline sync while Studio Audio or muted timer runs
  useEffect(() => {
    if (!isPlaying) return;
    if (voiceMode === 'studio' && studioAudioRef.current && !studioLoading) {
      const audio = studioAudioRef.current;
      const timer = window.setInterval(() => {
        if (!Number.isFinite(audio.currentTime)) return;
        const curr = audio.currentTime;
        setElapsedSec(curr);
        const cues = stateRef.current.cues;
        if (cues && cues.length > 0) {
          let activeCue = cues[0];
          for (const c of cues) {
            if (curr >= c.startSec - 0.12) activeCue = c;
            else break;
          }
          setActiveSceneIdx(activeCue.sceneIndex);
          setActiveDialogueIdx(activeCue.lineIndex);
        }
      }, 200);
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
          const scIdx = Math.min(5, Math.floor(next / 30));
          const within = next - scIdx * 30;
          const lineCount = stateRef.current.story.scenes[scIdx].dialogues.length;
          setActiveSceneIdx(scIdx);
          setActiveDialogueIdx(Math.min(lineCount - 1, Math.floor((within / 30) * lineCount)));
          return next;
        });
      }, 500);
      return () => window.clearInterval(timer);
    }
    return undefined;
  }, [isPlaying, voiceMode, studioLoading, isMuted]);

  const fetchOrGetMultiVoiceTrack = useCallback(
    async (story: NasihatStory, lang: NasihatLang): Promise<MultiVoiceCacheEntry | null> => {
      const cacheKey = `${story.id}:${lang}`;
      const existing = multiVoiceCacheRef.current.get(cacheKey);
      if (existing) return existing;

      setStudioLoading(true);
      setStudioQuotaNotice(null);
      try {
        // Prefer flagship screenplay multi-speaker synthesis (1 call/scene, natural breathing)
        let resp = await fetch('/api/nasihat-screenplay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildScreenplayPayload(story, lang)),
        });
        if (!resp.ok && resp.status !== 429 && resp.status !== 503) {
          const lines = buildMultiVoicePayload(story, lang);
          resp = await fetch('/api/nasihat-multivoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ storyId: story.id, lang, lines }),
          });
        }

        if (!resp.ok) {
          let errCode = '';
          try {
            const payload = await resp.json();
            errCode = String(payload?.error || '');
          } catch {
            // ignore
          }
          if (errCode === 'FREE_TIER_DAILY_QUOTA' || errCode === 'QUOTA_COOLDOWN' || resp.status === 429) {
            setStudioQuotaNotice(
              lang === 'ur'
                ? 'آج کی اسٹوڈیو ملٹی وائس کوٹہ حد مکمل ہو چکی ہے۔ نیچے سے فوری "براؤزر ملٹی وائس" میں دادا، پوتا، ماں اور تمام کرداروں کی الگ آواز سنیں۔'
                : lang === 'hi'
                  ? 'आज का स्टूडियो मल्टी-वॉइस कोटा पूरा हो चुका है। नीचे दिए बटन से "ब्राउज़र मल्टी-वॉइस" में दादा, पोता, माँ और सभी किरदारों की अलग आवाज़ तुरंत सुनें।'
                  : 'Today’s studio multi-voice TTS quota is reached. Switch below to instant Browser Multi-Voice to hear distinct tuned voices for every character right now.'
            );
            return null;
          }
          setStudioQuotaNotice(
            lang === 'ur'
              ? 'اسٹوڈیو آواز ابھی دستیاب نہیں۔ براہ کرم براؤزر ملٹی وائس استعمال کریں۔'
              : lang === 'hi'
                ? 'स्टूडियो आवाज़ अभी उपलब्ध नहीं है। कृपया ब्राउज़र मल्टी-वॉइस आज़माएँ।'
                : 'Studio multi-voice audio is temporarily unavailable. Please use Browser Multi-Voice.'
          );
          return null;
        }

        const data = (await resp.json()) as MultiVoiceCacheEntry;
        multiVoiceCacheRef.current.set(cacheKey, data);
        return data;
      } catch {
        setStudioQuotaNotice(
          lang === 'ur'
            ? 'نیٹ ورک خرابی کے باعث اسٹوڈیو آواز نہیں چل سکی۔ براؤزر ملٹی وائس آزمائیں۔'
            : lang === 'hi'
              ? 'नेटवर्क दिक्कत के कारण स्टूडियो आवाज़ नहीं चली। ब्राउज़र मल्टी-वॉइस आज़माएँ।'
              : 'Network issue while preparing studio audio. Try Browser Multi-Voice.'
        );
        return null;
      } finally {
        setStudioLoading(false);
      }
    },
    []
  );

  const startStudioPlayback = useCallback(
    async (seekSec: number) => {
      stopSampleAudio();
      const entry = await fetchOrGetMultiVoiceTrack(activeStory, scriptLang);
      if (!entry) {
        setIsPlaying(false);
        return;
      }
      setActiveTrackDuration(entry.totalDurationSec);
      setActiveCues(entry.cues);

      const audio = ensureStudioAudioElement(entry.audioUrl);
      audio.muted = isMuted;
      audio.onended = () => {
        setIsPlaying(false);
        setElapsedSec(entry.totalDurationSec);
      };
      try {
        await audio.play();
        if (seekSec > 0 && seekSec < entry.totalDurationSec - 0.5) {
          audio.currentTime = seekSec;
        }
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    },
    [activeStory, scriptLang, isMuted, fetchOrGetMultiVoiceTrack, ensureStudioAudioElement, stopSampleAudio]
  );

  const handlePlayPause = async () => {
    if (isPlaying) {
      stopAllAudio();
      setIsPlaying(false);
      return;
    }

    const startSec = elapsedSec >= activeTrackDuration - 1 ? 0 : elapsedSec;
    if (startSec === 0) {
      setElapsedSec(0);
      setActiveSceneIdx(0);
      setActiveDialogueIdx(0);
    }

    if (voiceMode === 'studio') {
      await startStudioPlayback(startSec);
    } else {
      setStudioQuotaNotice(null);
      setIsPlaying(true);
      if (!isMuted) {
        const scIdx = startSec === 0 ? 0 : activeSceneIdx;
        const lnIdx = startSec === 0 ? 0 : activeDialogueIdx;
        speakBrowserSceneFromLine(scIdx, lnIdx);
      }
    }
  };

  const handleSwitchToBrowserAndPlay = () => {
    stopAllAudio();
    setVoiceMode('browser');
    setActiveTrackDuration(180);
    setActiveCues(null);
    setStudioQuotaNotice(null);
    setIsPlaying(true);
    if (!isMuted) {
      speakBrowserSceneFromLine(activeSceneIdx, 0);
    }
  };

  const jumpToScene = (sceneIdx: number, autoPlay = false) => {
    const safeIdx = Math.min(5, Math.max(0, sceneIdx));
    let targetSec = safeIdx * 30;
    if (voiceMode === 'studio' && activeCues) {
      const firstCue = activeCues.find((c) => c.sceneIndex === safeIdx);
      if (firstCue) targetSec = firstCue.startSec;
    }
    setActiveSceneIdx(safeIdx);
    setActiveDialogueIdx(0);
    setElapsedSec(targetSec);

    if (autoPlay || isPlaying) {
      stopAllAudio();
      if (voiceMode === 'studio') {
        void startStudioPlayback(targetSec);
      } else {
        setIsPlaying(true);
        if (!isMuted) speakBrowserSceneFromLine(safeIdx, 0);
      }
    }
  };

  const handleScrub = (nextSec: number) => {
    setElapsedSec(nextSec);
    if (voiceMode === 'studio' && activeCues && activeCues.length > 0) {
      let cue = activeCues[0];
      for (const c of activeCues) {
        if (nextSec >= c.startSec - 0.12) cue = c;
        else break;
      }
      setActiveSceneIdx(cue.sceneIndex);
      setActiveDialogueIdx(cue.lineIndex);
      if (studioAudioRef.current && Number.isFinite(studioAudioRef.current.duration)) {
        studioAudioRef.current.currentTime = Math.min(nextSec, studioAudioRef.current.duration - 0.1);
      }
      return;
    }

    const scIdx = Math.min(5, Math.floor((nextSec / Math.max(1, activeTrackDuration)) * 6));
    const within = nextSec - scIdx * (activeTrackDuration / 6);
    const lineCount = activeStory.scenes[scIdx].dialogues.length;
    const lnIdx = Math.min(
      lineCount - 1,
      Math.max(0, Math.floor((within / Math.max(1, activeTrackDuration / 6)) * lineCount))
    );
    setActiveSceneIdx(scIdx);
    setActiveDialogueIdx(lnIdx);
    if (isPlaying && voiceMode === 'browser' && !isMuted) {
      speakBrowserSceneFromLine(scIdx, lnIdx);
    }
  };

  // Character Voice Tester (Studio sample cached on disk + instant Browser Multi-Voice fallback)
  const handlePreviewCharacter = async (char: NasihatCharacter) => {
    stopAllAudio();
    setIsPlaying(false);
    setPreviewingCharId(char.id);

    const sampleText =
      char.sampleLine?.[scriptLang] ||
      activeStory.scenes
        .flatMap((s) => s.dialogues)
        .find((d) => d.speakerId === char.id)?.text[scriptLang] ||
      activeStory.title[scriptLang];

    const speakBrowserSample = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setPreviewingCharId(null);
        return;
      }
      const profile = getRoleAudioProfile(char.voiceTone, scriptLang);
      const voice = pickBrowserVoiceForRole(scriptLang, char.voiceTone, roleVoiceMapRef.current);
      const utter = new SpeechSynthesisUtterance(sampleText);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = scriptLang === 'ur' ? 'ur-PK' : scriptLang === 'hi' ? 'hi-IN' : 'en-IN';
      }
      utter.pitch = profile.pitch;
      utter.rate = profile.rate;
      utter.onend = () => setPreviewingCharId(null);
      utter.onerror = () => setPreviewingCharId(null);
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } catch {
        setPreviewingCharId(null);
      }
    };

    if (voiceMode === 'browser') {
      speakBrowserSample();
      return;
    }

    const voiceName = getStudioVoiceForCharacter(char);
    const cacheKey = `${scriptLang}:${voiceName}:${sampleText}`;
    let url = sampleUrlCacheRef.current.get(cacheKey);
    if (!url) {
      try {
        const resp = await fetch('/api/nasihat-voice-sample', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: sampleText,
            voiceName,
            style: getVoiceDirectionStyle(char, 'warm'),
            lang: scriptLang,
          }),
        });
        if (!resp.ok) {
          if (resp.status === 429) {
            setStudioQuotaNotice(
              isUrdu
                ? 'اسٹوڈیو کوٹہ حد مکمل — فی الحال براؤزر ملٹی وائس میں کردار کا نمونہ سنایا گیا۔'
                : isHindi
                  ? 'स्टूडियो कोटा पूरा हो गया है — अभी ब्राउज़र मल्टी-वॉइस में इस किरदार की आवाज़ सुनाई जा रही है।'
                  : 'Studio quota reached — previewing this character with tuned Browser Multi-Voice.'
            );
          }
          speakBrowserSample();
          return;
        }
        const blob = await resp.blob();
        url = URL.createObjectURL(blob);
        sampleUrlCacheRef.current.set(cacheKey, url);
      } catch {
        speakBrowserSample();
        return;
      }
    }

    if (!sampleAudioRef.current) sampleAudioRef.current = new Audio();
    const audio = sampleAudioRef.current;
    audio.src = url;
    audio.onended = () => setPreviewingCharId(null);
    audio.onerror = () => speakBrowserSample();
    try {
      await audio.play();
    } catch {
      speakBrowserSample();
    }
  };

  // Open the Natural-Voice Video Download Studio (1-click preview, real voice recorder/upload, MP4/WebM quality)
  const openDownloadStudio = () => {
    stopAllAudio();
    setIsPlaying(false);
    setExportNotice(null);
    setDownloadStudioOpen(true);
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

  const handlePrintScript = () => {
    const slug = activeStory.title.en.replace(/[^a-zA-Z0-9]+/g, '-');
    void triggerBookPagePrint(`Muawineen-Unified-Hub-Nasihat-${activeStory.episodeNumber}-${slug}`);
  };

  const labels = {
    flagshipBadge: isUrdu
      ? 'اوریجنل ملٹی وائس فلم'
      : isHindi
        ? 'ओरिजिनल मल्टी-वॉइस फ़िल्म'
        : 'Original Multi-Voice Film',
    todayBadge: isUrdu ? 'آج کی روزانہ کہانی' : isHindi ? 'आज की रोज़ाना कहानी' : 'Today’s Daily Story',
    dailyCycle: isUrdu
      ? `قسط ${activeStory.episodeNumber} / ${ALL_NASIHAT_STORIES.length}`
      : isHindi
        ? `एपिसोड ${activeStory.episodeNumber} / ${ALL_NASIHAT_STORIES.length}`
        : `Episode ${activeStory.episodeNumber} of ${ALL_NASIHAT_STORIES.length}`,
    printPdf: isUrdu ? 'پرنٹ / PDF اسکرپٹ' : isHindi ? 'प्रिंट / PDF स्क्रिप्ट' : 'Print / PDF Script',
    exportVideo: isUrdu ? 'HD ویڈیو ڈاؤن لوڈ' : isHindi ? 'HD वीडियो डाउनलोड' : 'Download HD Video',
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
    browserVoice: isUrdu ? 'براؤزر ملٹی وائس' : isHindi ? 'ब्राउज़र मल्टी-वॉइस' : 'Browser Multi-Voice',
    studioVoice: isUrdu ? 'اسٹوڈیو ملٹی وائس' : isHindi ? 'स्टूडियो मल्टी-वॉइस' : 'Studio Multi-Voice',
    castPreview: isUrdu
      ? 'کرداروں کی آواز سنیں:'
      : isHindi
        ? 'किरदारों की आवाज़ सुनें:'
        : 'Preview Cast Voices:',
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
                {activeStory.isFlagshipFilm
                  ? labels.flagshipBadge
                  : isTodayStory
                    ? labels.todayBadge
                    : labels.dailyCycle}
              </span>
              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
              <span className="tabular-nums">
                {activeStory.characters.length}{' '}
                {isUrdu ? 'کردار' : isHindi ? 'किरदार' : 'Voices'}
              </span>
              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
              <span className="tabular-nums">
                6 {isUrdu ? 'مناظر' : isHindi ? 'दृश्य' : 'Scenes'}
              </span>
              <span aria-hidden="true" className="text-[#B45309]/70">·</span>
              <span>{activeTheme.label[scriptLang]}</span>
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
              onClick={openDownloadStudio}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#C9A452] hover:bg-[#E5C168] text-[#031F16] text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{labels.exportVideo}</span>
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

      {/* ── HD ANIMATED CANVAS FILM THEATER ── */}
      <section
        aria-label={activeStory.title[scriptLang]}
        className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-[#031F16] border border-[#C9A452]/40 p-3 sm:p-5 shadow-lg space-y-4 no-print"
      >
        {/* Top Stage Bar: Voice Mode + Aspect Mode */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#E5C168] font-bold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="tabular-nums">
              {isUrdu
                ? `منظر ${currentScene.index} / 6`
                : isHindi
                  ? `सीन ${currentScene.index} / 6`
                  : `Scene ${currentScene.index} of 6`}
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
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setIsPlaying(false);
                  setVoiceMode('browser');
                  setActiveTrackDuration(180);
                  setActiveCues(null);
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
            </div>

            {/* Aspect Ratio Selector */}
            <div className="flex items-center bg-[#062E22] border border-[#C9A452]/30 rounded-xl p-0.5">
              {(['16:9', '9:16'] as NasihatAspect[]).map((mode) => (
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

        {/* Live 30fps HD HTML5 Canvas Cinema Stage */}
        <div className="flex justify-center">
          <div
            className={`relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#C9A452]/45 bg-[#021610] shadow-inner ${
              aspectMode === '9:16' ? 'w-full max-w-[330px] aspect-[9/16]' : 'w-full aspect-video'
            }`}
          >
            <canvas
              ref={canvasRef}
              onClick={() => void handlePlayPause()}
              className="w-full h-full block cursor-pointer"
              aria-label={activeStory.title[scriptLang]}
            />

            {/* Studio Synthesis Spinner Overlay */}
            {studioLoading && (
              <div className="absolute inset-0 bg-[#031F16]/60 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-[#FBF6EC] pointer-events-none">
                <Loader2 className="w-8 h-8 animate-spin text-[#E5C168]" />
                <span className="text-xs sm:text-sm font-bold px-4 text-center">
                  {isUrdu
                    ? 'تمام کرداروں کی فطری آوازیں تیار ہو رہی ہیں...'
                    : isHindi
                      ? 'सभी किरदारों की स्वाभाविक आवाज़ें तैयार हो रही हैं...'
                      : 'Preparing multi-voice studio narration...'}
                </span>
              </div>
            )}

            {/* Idle Center Play Hint */}
            {!isPlaying && !studioLoading && !exportProgress && (
              <button
                type="button"
                onClick={() => void handlePlayPause()}
                aria-label="Play Film"
                className="absolute inset-0 flex items-center justify-center bg-[#02120D]/15 hover:bg-[#02120D]/25 transition-colors cursor-pointer"
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C9A452]/95 hover:bg-[#E5C168] text-[#031F16] shadow-xl flex items-center justify-center border-2 border-[#FBF6EC]/80 transition-transform hover:scale-105">
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current translate-x-0.5" />
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Cast Voice Preview Strip (Tap Dada, Pota, Ammi, Yusuf, Bilal, Ravi) */}
        <div className="rounded-xl bg-[#062E22]/90 border border-[#C9A452]/25 px-3 py-2.5 space-y-2">
          <div className="text-[11px] font-bold text-[#F3DDA0] flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 shrink-0" />
            <span>{labels.castPreview}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {activeStory.characters.map((ch) => {
              const roleColor = getRoleColorForCharacter(ch);
              const isActive = previewingCharId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    if (isActive) stopSampleAudio();
                    else void handlePreviewCharacter(ch);
                  }}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#C9A452] text-[#031F16] border-[#F3DDA0]'
                      : 'bg-[#031F16]/85 text-[#FBF6EC] border-[#C9A452]/30 hover:border-[#E5C168]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: isActive ? '#031F16' : roleColor }}
                  />
                  <span>{ch.name[scriptLang]}</span>
                  {isActive ? (
                    <Square className="w-3 h-3 fill-current shrink-0" />
                  ) : (
                    <Play className="w-3 h-3 fill-current shrink-0 opacity-80" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Honest Studio Quota Notice with One-Tap Browser Multi-Voice Button */}
        {studioQuotaNotice && (
          <div className="rounded-xl bg-amber-950/75 border border-[#E5C168]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#FBF6EC]">
            <p className="min-w-0 flex-1 leading-relaxed">{studioQuotaNotice}</p>
            <button
              type="button"
              onClick={handleSwitchToBrowserAndPlay}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#E5C168] hover:bg-[#F3DDA0] text-[#031F16] font-black cursor-pointer whitespace-nowrap shrink-0"
            >
              {labels.browserVoice}
            </button>
          </div>
        )}

        {/* HD Export Progress Bar */}
        {exportProgress && (
          <div className="rounded-xl bg-[#062E22] border border-[#E5C168]/50 px-4 py-3 space-y-2 text-xs text-[#FBF6EC]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E5C168]" />
                {exportProgress.phase === 'preparing'
                  ? isUrdu
                    ? 'HD فلم تیار کی جا رہی ہے...'
                    : isHindi
                      ? 'HD फ़िल्म तैयार हो रही है...'
                      : 'Preparing HD canvas film...'
                  : exportProgress.phase === 'recording'
                    ? isUrdu
                      ? `HD ویڈیو ریکارڈ ہو رہی ہے (${exportProgress.percent}%)`
                      : isHindi
                        ? `HD वीडियो रिकॉर्ड हो रहा है (${exportProgress.percent}%)`
                        : `Recording HD video (${exportProgress.percent}%)`
                    : isUrdu
                      ? 'فائل مکمل ہو رہی ہے...'
                      : isHindi
                        ? 'फ़ाइल पूरी हो रही है...'
                        : 'Finalizing download...'}
              </span>
              <button
                type="button"
                onClick={() => exportAbortRef.current?.abort()}
                className="min-h-[30px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#FBF6EC] font-bold cursor-pointer"
              >
                {isUrdu ? 'منسوخ' : isHindi ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
            <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
              <div
                className="h-full bg-[#E5C168] transition-all duration-200"
                style={{ width: `${exportProgress.percent}%` }}
              />
            </div>
          </div>
        )}

        {exportNotice && !exportProgress && (
          <div className="rounded-xl bg-[#062E22] border border-[#C9A452]/40 px-4 py-2.5 text-xs text-[#F3DDA0] flex items-center justify-between gap-2">
            <span className="truncate">{exportNotice}</span>
            <button
              type="button"
              onClick={() => setExportNotice(null)}
              aria-label="Dismiss"
              className="text-[#FBF6EC]/70 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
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
              max={Math.max(10, Math.round(activeTrackDuration))}
              step={1}
              value={Math.min(Math.round(activeTrackDuration), Math.round(elapsedSec))}
              onChange={(e) => handleScrub(Number(e.target.value))}
              aria-label="Story timeline"
              className="flex-1 accent-[#E5C168] cursor-pointer h-1.5"
            />
            <span className="text-xs font-bold text-[#FBF6EC]/75 tabular-nums w-10 text-end">
              {formatStoryTimestamp(activeTrackDuration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToScene(activeSceneIdx - 1)}
                disabled={activeSceneIdx === 0}
                aria-label="Previous Scene"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#062E22] hover:bg-[#0A402F] disabled:opacity-35 border border-[#C9A452]/30 text-[#FBF6EC] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => void handlePlayPause()}
                disabled={studioLoading || Boolean(exportProgress)}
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
                      ? 'فلم چلائیں'
                      : isHindi
                        ? 'फ़िल्म चलाएँ'
                        : 'Play Film'}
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
                onClick={() => jumpToScene(activeSceneIdx + 1)}
                disabled={activeSceneIdx === 5}
                aria-label="Next Scene"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-[#062E22] hover:bg-[#0A402F] disabled:opacity-35 border border-[#C9A452]/30 text-[#FBF6EC] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMuted((prev) => {
                    const next = !prev;
                    if (
                      next &&
                      voiceMode === 'browser' &&
                      typeof window !== 'undefined' &&
                      'speechSynthesis' in window
                    ) {
                      window.speechSynthesis.cancel();
                      browserSpeakingRef.current = false;
                    }
                    return next;
                  });
                }}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                className="min-h-[40px] px-3 rounded-xl bg-[#062E22] hover:bg-[#0A402F] border border-[#C9A452]/30 text-[#FBF6EC] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-amber-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#E5C168]" />
                )}
                <span>
                  {isMuted
                    ? isUrdu
                      ? 'خاموش'
                      : isHindi
                        ? 'म्यूट'
                        : 'Muted'
                    : isUrdu
                      ? 'آواز'
                      : isHindi
                        ? 'आवाज़'
                        : 'Audio'}
                </span>
              </button>

              <button
                type="button"
                onClick={openDownloadStudio}
                disabled={Boolean(exportProgress) || studioLoading}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#0B5D44] hover:bg-[#0E7455] disabled:opacity-50 border border-[#E5C168]/45 text-[#FBF6EC] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-[#E5C168]" />
                <span>{labels.exportVideo}</span>
              </button>
            </div>
          </div>

          {/* 6-Scene Chapter Progress Rail */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
            {activeStory.scenes.map((scene, idx) => {
              const isActive = idx === activeSceneIdx;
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
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-[#1C1917]">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: getRoleColorForCharacter(ch) }}
                    />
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
                const isCurrent = idx === activeSceneIdx;
                return (
                  <article
                    key={scene.index}
                    className={`book-entry-block py-6 first:pt-2 space-y-4 ${
                      isCurrent ? 'rounded-xl bg-[#F5ECD9]/40 -mx-2 px-3 sm:-mx-3 sm:px-4' : ''
                    }`}
                  >
                    <div className="flex flex-col md:flex-row gap-4 items-start">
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

                    <div className="space-y-2.5 pt-2 md:ps-[224px]">
                      <div className="text-xs font-black text-[#92400E]">
                        {labels.dialogueLabel}
                      </div>
                      <div className="space-y-2.5">
                        {scene.dialogues.map((line, lIdx) => {
                          const char = activeStory.characters.find((c) => c.id === line.speakerId);
                          const isSpeakingNow = isCurrent && lIdx === activeDialogueIdx && isPlaying;
                          return (
                            <div
                              key={`${scene.index}-${lIdx}`}
                              style={{ borderColor: getRoleColorForCharacter(char) }}
                              className={`border-s-2 ps-3.5 py-1 space-y-0.5 transition-colors ${
                                isSpeakingNow ? 'bg-[#064E3B]/6 rounded-e-lg pe-2' : ''
                              }`}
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
                          );
                        })}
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
            const artKey = story.isFlagshipFilm ? story.scenes[0].artKey : setting.defaultArtKey;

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
                    {story.isFlagshipFilm ? (
                      <span className="text-[10px] font-black text-[#E5C168]">
                        {labels.flagshipBadge}
                      </span>
                    ) : (
                      isDaily && (
                        <span className="text-[10px] font-black text-[#FBF6EC]">
                          {labels.todayBadge}
                        </span>
                      )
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

      <NasihatDownloadStudioModal
        open={downloadStudioOpen}
        onClose={() => setDownloadStudioOpen(false)}
        story={activeStory}
        lang={scriptLang}
        artUrls={BUNDLED_NASIHAT_ART}
        initialAspect={aspectMode}
        cachedStudioTrack={multiVoiceCacheRef.current.get(`${activeStory.id}:${scriptLang}`) || null}
      />
    </div>
  );
};
