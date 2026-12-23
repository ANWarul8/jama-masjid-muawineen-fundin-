import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileAudio,
  Loader2,
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { preloadBrandLogoImage } from '../lib/brandWatermark';
import {
  AmbienceLevel,
  CompiledSoundtrack,
  compileMasteredSoundtrack,
  encodeAudioBufferToWavBlob,
  VoiceSourceMode,
} from '../lib/nasihatAudioStudio';
import {
  formatStoryTimestamp,
  NasihatArtKey,
  NasihatLang,
  NasihatStory,
} from '../lib/nasihatStories';
import {
  detectSupportedExportFormats,
  exportNasihatVideo,
  getRoleColorForCharacter,
  loadArtImagesMap,
  NasihatAspect,
  NasihatCueTiming,
  NasihatExportFormat,
  NasihatExportProgress,
  NasihatExportQuality,
  renderNasihatFilmFrame,
} from '../lib/nasihatVideoEngine';
import {
  clearStoryVoiceTakes,
  deleteVoiceTake,
  getStoryVoiceTakes,
  makeFullTakeKey,
  makeLineTakeKey,
  measureAudioBlobDuration,
  saveVoiceTake,
  VoiceTakeRecord,
} from '../lib/nasihatVoiceStore';

interface NasihatDownloadStudioModalProps {
  open: boolean;
  onClose: () => void;
  story: NasihatStory;
  lang: NasihatLang;
  artUrls: Record<NasihatArtKey, string>;
  initialAspect: NasihatAspect;
  cachedStudioTrack?: {
    audioUrl: string;
    totalDurationSec: number;
    cues: NasihatCueTiming[];
  } | null;
}

export const NasihatDownloadStudioModal: React.FC<NasihatDownloadStudioModalProps> = ({
  open,
  onClose,
  story,
  lang,
  artUrls,
  initialAspect,
  cachedStudioTrack,
}) => {
  const isUrdu = lang === 'ur';
  const isHindi = lang === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';
  const fontClass = isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans';

  const supportedFormats = useMemo(() => detectSupportedExportFormats(), []);

  // Studio Settings
  const [voiceSource, setVoiceSource] = useState<VoiceSourceMode>('hybrid');
  const [ambienceLevel, setAmbienceLevel] = useState<AmbienceLevel>('subtle');
  const [vocalWarmth, setVocalWarmth] = useState<boolean>(true);
  const [aspect, setAspect] = useState<NasihatAspect>(initialAspect);
  const [format, setFormat] = useState<NasihatExportFormat>(
    supportedFormats.mp4Supported ? 'mp4' : 'webm'
  );
  const [quality, setQuality] = useState<NasihatExportQuality>('720p_high');

  // Recorded/Uploaded Voice Takes (IndexedDB)
  const [userTakes, setUserTakes] = useState<Map<string, VoiceTakeRecord>>(new Map());
  const [recorderOpen, setRecorderOpen] = useState(false);
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [playingTakeKey, setPlayingTakeKey] = useState<string | null>(null);

  // Mix / Preview state
  const [mixingStatus, setMixingStatus] = useState<{ message: string; percent: number } | null>(null);
  const [compiled, setCompiled] = useState<CompiledSoundtrack | null>(null);
  const [compiledSignature, setCompiledSignature] = useState<string>('');
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewTimeSec, setPreviewTimeSec] = useState(0);
  const [studioNotice, setStudioNotice] = useState<string | null>(null);
  const [artReady, setArtReady] = useState(false);

  // Export state
  const [exportProgress, setExportProgress] = useState<NasihatExportProgress | null>(null);
  const [exportResultMsg, setExportResultMsg] = useState<string | null>(null);
  const [silentConfirmNeeded, setSilentConfirmNeeded] = useState(false);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesMapRef = useRef<Partial<Record<NasihatArtKey, HTMLImageElement>>>({});
  const previewCtxRef = useRef<AudioContext | null>(null);
  const previewSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const previewAnalyserRef = useRef<AnalyserNode | null>(null);
  const previewFreqRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const previewStartedAtRef = useRef<number>(0);
  const prevSceneRef = useRef<number | null>(null);
  const lastSceneRef = useRef<number>(0);
  const sceneChangedAtRef = useRef<number>(0);

  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micChunksRef = useRef<BlobPart[]>([]);
  const micMeterCtxRef = useRef<AudioContext | null>(null);
  const micMeterRafRef = useRef<number>(0);
  const takeAudioRef = useRef<HTMLAudioElement | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const mixAbortRef = useRef<AbortController | null>(null);

  const totalLines = useMemo(
    () => story.scenes.reduce((acc, sc) => acc + sc.dialogues.length, 0),
    [story]
  );

  const fullTake = userTakes.get(makeFullTakeKey(story.id, lang)) || null;
  const recordedLineCount = useMemo(() => {
    let count = 0;
    story.scenes.forEach((sc, scIdx) => {
      sc.dialogues.forEach((_, lnIdx) => {
        if (userTakes.has(makeLineTakeKey(story.id, lang, scIdx, lnIdx))) count += 1;
      });
    });
    return count;
  }, [story, lang, userTakes]);

  // Fingerprint of settings that require re-mixing audio
  const currentMixSignature = useMemo(() => {
    const takesSig = Array.from(userTakes.entries())
      .map(([k, v]) => `${k}:${v.updatedAt}`)
      .sort()
      .join('|');
    return `${story.id}:${lang}:${voiceSource}:${ambienceLevel}:${vocalWarmth}:${takesSig}`;
  }, [story.id, lang, voiceSource, ambienceLevel, vocalWarmth, userTakes]);

  useEffect(() => {
    setAspect(initialAspect);
  }, [initialAspect]);

  // Load IndexedDB takes & art images whenever modal opens
  useEffect(() => {
    if (!open) return;
    let active = true;
    void Promise.all([
      getStoryVoiceTakes(story.id, lang),
      preloadBrandLogoImage(),
      loadArtImagesMap(artUrls),
    ]).then(([takes, , imgMap]) => {
      if (!active) return;
      setUserTakes(takes);
      imagesMapRef.current = imgMap;
      setArtReady(true);
    });
    setExportResultMsg(null);
    setStudioNotice(null);
    setSilentConfirmNeeded(false);
    return () => {
      active = false;
    };
  }, [open, story.id, lang, artUrls]);

  const stopPreviewPlayback = useCallback(() => {
    try {
      previewSourceRef.current?.stop();
    } catch {
      // ignore
    }
    previewSourceRef.current = null;
    setPreviewPlaying(false);
  }, []);

  const stopMicRecording = useCallback(() => {
    if (micMeterRafRef.current) {
      window.cancelAnimationFrame(micMeterRafRef.current);
      micMeterRafRef.current = 0;
    }
    try {
      if (micRecorderRef.current && micRecorderRef.current.state !== 'inactive') {
        micRecorderRef.current.stop();
      }
    } catch {
      // ignore
    }
    setMicLevel(0);
  }, []);

  const cleanupMediaOnClose = useCallback(() => {
    stopPreviewPlayback();
    stopMicRecording();
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
    try {
      void micMeterCtxRef.current?.close();
    } catch {
      // ignore
    }
    micMeterCtxRef.current = null;
    try {
      takeAudioRef.current?.pause();
    } catch {
      // ignore
    }
    setPlayingTakeKey(null);
    exportAbortRef.current?.abort();
    mixAbortRef.current?.abort();
    try {
      void previewCtxRef.current?.close();
    } catch {
      // ignore
    }
    previewCtxRef.current = null;
  }, [stopPreviewPlayback, stopMicRecording]);

  useEffect(() => {
    if (!open) {
      cleanupMediaOnClose();
    }
    return () => {
      cleanupMediaOnClose();
    };
  }, [open, cleanupMediaOnClose]);

  // Compile exact mastered soundtrack (reused identically for Preview + Export)
  const ensureCompiledSoundtrack = useCallback(async (): Promise<CompiledSoundtrack | null> => {
    if (compiled && compiledSignature === currentMixSignature) {
      return compiled;
    }
    mixAbortRef.current?.abort();
    const ac = new AbortController();
    mixAbortRef.current = ac;
    setStudioNotice(null);
    setSilentConfirmNeeded(false);

    try {
      const result = await compileMasteredSoundtrack({
        story,
        lang,
        voiceSource,
        ambienceLevel,
        vocalWarmth,
        userTakes,
        cachedStudioTrack: cachedStudioTrack || null,
        signal: ac.signal,
        onStatus: (message, percent) => setMixingStatus({ message, percent }),
      });
      setCompiled(result);
      setCompiledSignature(currentMixSignature);

      if (result.sourceSummary.quotaHit && !result.sourceSummary.hasVoice) {
        setStudioNotice(
          isUrdu
            ? 'آج کی اسٹوڈیو آواز کوٹہ حد پوری ہو چکی ہے۔ اصلی انسانی آواز شامل کرنے کے لیے نیچے سے اپنی آواز ریکارڈ یا اپلوڈ کریں۔'
            : isHindi
              ? 'आज का स्टूडियो आवाज़ कोटा पूरा हो चुका है। बिल्कुल असली आवाज़ के लिए नीचे से अपनी या परिवार की आवाज़ रिकॉर्ड या अपलोड करें।'
              : 'Today’s studio voice quota is reached. Record or upload your own voice below for authentic narration.'
        );
      } else if (result.sourceSummary.quotaHit && result.sourceSummary.userLineCount > 0) {
        setStudioNotice(
          isUrdu
            ? `آپ کی ${result.sourceSummary.userLineCount} ریکارڈ شدہ لائنیں شامل ہو گئیں۔ باقی لائنوں کے لیے اسٹوڈیو کوٹہ ختم ہے — انہیں بھی ریکارڈ کر کے مکمل فلم بنائیں۔`
            : isHindi
              ? `आपकी ${result.sourceSummary.userLineCount} रिकॉर्ड की हुई लाइनें शामिल हैं। बाकी लाइनों के लिए स्टूडियो कोटा पूरा है — चाहें तो उन्हें भी रिकॉर्ड कर लें।`
              : `Included ${result.sourceSummary.userLineCount} recorded line(s). Studio quota is reached for the remaining lines.`
        );
      } else if (!result.sourceSummary.hasVoice && voiceSource === 'user') {
        setStudioNotice(
          isUrdu
            ? 'ابھی آپ نے کوئی آواز ریکارڈ یا اپلوڈ نہیں کی۔ نیچے "आवाज़ रिकॉर्ड / अपलोड" کھول کر اپنی اصلی آواز شامل کریں۔'
            : isHindi
              ? 'अभी तक आपने कोई आवाज़ रिकॉर्ड या अपलोड नहीं की है। नीचे आवाज़ रिकॉर्डर खोलकर अपनी असली आवाज़ जोड़ें।'
              : 'No recorded or uploaded voiceover found yet. Open the Voice Recorder below to add your real voice.'
        );
        setRecorderOpen(true);
      }

      return result;
    } catch (err) {
      if (err instanceof Error && err.message === 'EXPORT_ABORTED') return null;
      setStudioNotice(
        isUrdu
          ? 'آڈیو تیار کرنے میں مسئلہ آیا۔ دوبارہ کوشش کریں یا اپنی آواز اپلوڈ کریں۔'
          : isHindi
            ? 'ऑडियो मिक्स करने में दिक्कत आई। कृपया दोबारा कोशिश करें या अपनी आवाज़ अपलोड करें।'
            : 'Could not prepare the audio mix. Please retry or upload your voiceover.'
      );
      return null;
    } finally {
      setMixingStatus(null);
      mixAbortRef.current = null;
    }
  }, [
    compiled,
    compiledSignature,
    currentMixSignature,
    story,
    lang,
    voiceSource,
    ambienceLevel,
    vocalWarmth,
    userTakes,
    cachedStudioTrack,
    isUrdu,
    isHindi,
  ]);

  // 1-Click Exact Preview Play / Pause
  const handleTogglePreview = async () => {
    if (previewPlaying) {
      stopPreviewPlayback();
      return;
    }
    const track = await ensureCompiledSoundtrack();
    if (!track) return;

    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!previewCtxRef.current) {
      previewCtxRef.current = new AudioCtxCtor();
    }
    const ctx = previewCtxRef.current;
    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    const src = ctx.createBufferSource();
    src.buffer = track.buffer;
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    previewFreqRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    src.connect(analyser);
    analyser.connect(ctx.destination);
    previewAnalyserRef.current = analyser;
    previewSourceRef.current = src;

    const offset = previewTimeSec >= track.durationSec - 0.5 ? 0 : previewTimeSec;
    previewStartedAtRef.current = ctx.currentTime - offset;
    src.onended = () => {
      setPreviewPlaying(false);
      setPreviewTimeSec(0);
    };
    prevSceneRef.current = null;
    lastSceneRef.current = 0;
    sceneChangedAtRef.current = performance.now() / 1000;
    src.start(0, offset);
    setPreviewPlaying(true);
  };

  // Live Preview Canvas Loop inside Modal
  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isPortrait = aspect === '9:16';
    const width = isPortrait ? 720 : 1280;
    const height = isPortrait ? 1280 : 720;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    let rafId = 0;
    let lastDraw = 0;

    const draw = (nowMs: number) => {
      rafId = window.requestAnimationFrame(draw);
      if (nowMs - lastDraw < 33) return;
      lastDraw = nowMs;

      let t = previewTimeSec;
      let audioLevel = 0.2;
      if (previewPlaying && previewCtxRef.current) {
        t = Math.max(0, previewCtxRef.current.currentTime - previewStartedAtRef.current);
        setPreviewTimeSec(t);
        if (previewAnalyserRef.current && previewFreqRef.current) {
          previewAnalyserRef.current.getByteFrequencyData(previewFreqRef.current);
          let sum = 0;
          for (let i = 0; i < previewFreqRef.current.length; i += 1) sum += previewFreqRef.current[i];
          audioLevel = Math.min(1, sum / (previewFreqRef.current.length * 135));
        }
      }

      const dur = compiled?.durationSec || 42;
      const cues = compiled?.cues || null;
      let scIdx = 0;
      let lnIdx = 0;
      let scProg = 0.2;
      if (cues && cues.length > 0) {
        let active = cues[0];
        for (const c of cues) {
          if (t >= c.startSec - 0.12) active = c;
          else break;
        }
        scIdx = active.sceneIndex;
        lnIdx = active.lineIndex;
        const scCues = cues.filter((c) => c.sceneIndex === scIdx);
        const st = scCues[0]?.startSec ?? 0;
        const en = Math.max(st + 1, scCues[scCues.length - 1]?.endSec ?? st + 10);
        scProg = Math.max(0, Math.min(1, (t - st) / (en - st)));
      } else {
        scIdx = Math.min(5, Math.floor((t / Math.max(1, dur)) * 6));
      }

      if (scIdx !== lastSceneRef.current) {
        prevSceneRef.current = lastSceneRef.current;
        lastSceneRef.current = scIdx;
        sceneChangedAtRef.current = nowMs / 1000;
      }
      const crossfadeAlpha =
        prevSceneRef.current !== null
          ? Math.min(1, (nowMs / 1000 - sceneChangedAtRef.current) / 1.1)
          : 1;

      const activeSc = story.scenes[Math.min(5, Math.max(0, scIdx))];
      const activeDl =
        activeSc.dialogues[Math.min(lnIdx, activeSc.dialogues.length - 1)] ||
        activeSc.dialogues[0];
      const activeCh = story.characters.find((c) => c.id === activeDl.speakerId);

      renderNasihatFilmFrame({
        ctx,
        width,
        height,
        isPortrait,
        story,
        lang,
        images: imagesMapRef.current,
        sceneIndex: scIdx,
        prevSceneIndex: prevSceneRef.current,
        sceneProgress: scProg,
        crossfadeAlpha,
        activeDialogue: activeDl,
        activeCharacter: activeCh,
        timeSec: previewPlaying ? t : nowMs / 6500,
        totalDurationSec: dur,
        audioLevel,
        showIntroCard: previewPlaying && t < 2.8,
        showOutroCard: previewPlaying && dur > 8 && t >= dur - 3.5,
        isPlaying: previewPlaying,
      });
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, aspect, artReady, compiled, previewPlaying, previewTimeSec, story, lang]);

  // Mic Recorder (saves take directly into IndexedDB)
  const startRecordingLine = async (
    sceneIndex: number,
    lineIndex: number,
    speakerId: string
  ) => {
    stopPreviewPlayback();
    stopMicRecording();
    setMicError(null);
    const takeKey = makeLineTakeKey(story.id, lang, sceneIndex, lineIndex);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      micStreamRef.current = stream;

      // Live mic level meter
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const meterCtx = new Ctor();
      micMeterCtxRef.current = meterCtx;
      const src = meterCtx.createMediaStreamSource(stream);
      const analyser = meterCtx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const buf = new Uint8Array(analyser.frequencyBinCount);
      const meterLoop = () => {
        analyser.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i += 1) sum += buf[i];
        setMicLevel(Math.min(1, sum / (buf.length * 70)));
        micMeterRafRef.current = window.requestAnimationFrame(meterLoop);
      };
      micMeterRafRef.current = window.requestAnimationFrame(meterLoop);

      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      micRecorderRef.current = rec;
      micChunksRef.current = [];
      setRecordingKey(takeKey);

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) micChunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        const blob = new Blob(micChunksRef.current, { type: rec.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        try {
          void meterCtx.close();
        } catch {
          // ignore
        }
        micMeterCtxRef.current = null;
        setRecordingKey(null);
        setMicLevel(0);
        if (blob.size < 400) return;

        const durationSec = await measureAudioBlobDuration(blob);
        const record: VoiceTakeRecord = {
          key: takeKey,
          storyId: story.id,
          lang,
          kind: 'line',
          sceneIndex,
          lineIndex,
          speakerId,
          source: 'recorded',
          mimeType: blob.type,
          durationSec,
          blob,
          updatedAt: Date.now(),
        };
        await saveVoiceTake(record);
        setUserTakes((prev) => {
          const next = new Map(prev);
          next.set(takeKey, record);
          return next;
        });
        setCompiled(null);
        setExportResultMsg(null);
      };
      rec.start(150);
    } catch {
      setMicError(
        isUrdu
          ? 'مائیکروفون کی اجازت نہیں ملی۔ براؤزر سیٹنگ میں مائیک allow کریں یا آڈیو فائل اپلوڈ کریں۔'
          : isHindi
            ? 'माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में माइक Allow करें या ऑडियो फ़ाइल अपलोड करें।'
            : 'Microphone access was denied. Allow mic permission or upload an audio file instead.'
      );
      setRecordingKey(null);
    }
  };

  const handleUploadTakeFile = async (
    file: File,
    target:
      | { kind: 'full' }
      | { kind: 'line'; sceneIndex: number; lineIndex: number; speakerId: string }
  ) => {
    setMicError(null);
    const durationSec = await measureAudioBlobDuration(file);
    if (durationSec <= 0) {
      setMicError(
        isUrdu
          ? 'یہ آڈیو فائل پڑھی نہ جا سکی۔ MP3, WAV یا M4A فائل منتخب کریں۔'
          : isHindi
            ? 'यह ऑडियो फ़ाइल पढ़ी नहीं जा सकी। कृपया MP3, WAV या M4A चुनें।'
            : 'Could not decode this audio file. Please pick an MP3, WAV, or M4A file.'
      );
      return;
    }

    const key =
      target.kind === 'full'
        ? makeFullTakeKey(story.id, lang)
        : makeLineTakeKey(story.id, lang, target.sceneIndex, target.lineIndex);

    const record: VoiceTakeRecord = {
      key,
      storyId: story.id,
      lang,
      kind: target.kind,
      sceneIndex: target.kind === 'line' ? target.sceneIndex : undefined,
      lineIndex: target.kind === 'line' ? target.lineIndex : undefined,
      speakerId: target.kind === 'line' ? target.speakerId : undefined,
      source: 'uploaded',
      mimeType: file.type || 'audio/mpeg',
      durationSec,
      fileName: file.name,
      blob: file,
      updatedAt: Date.now(),
    };
    await saveVoiceTake(record);
    setUserTakes((prev) => {
      const next = new Map(prev);
      next.set(key, record);
      return next;
    });
    setCompiled(null);
    setExportResultMsg(null);
  };

  const handleDeleteTake = async (key: string) => {
    await deleteVoiceTake(key);
    setUserTakes((prev) => {
      const next = new Map(prev);
      next.delete(key);
      return next;
    });
    setCompiled(null);
  };

  const handlePlayTake = (record: VoiceTakeRecord) => {
    stopPreviewPlayback();
    if (playingTakeKey === record.key) {
      takeAudioRef.current?.pause();
      setPlayingTakeKey(null);
      return;
    }
    const url = URL.createObjectURL(record.blob);
    if (!takeAudioRef.current) takeAudioRef.current = new Audio();
    const audio = takeAudioRef.current;
    audio.src = url;
    audio.onended = () => {
      setPlayingTakeKey(null);
      URL.revokeObjectURL(url);
    };
    audio.onerror = () => {
      setPlayingTakeKey(null);
      URL.revokeObjectURL(url);
    };
    setPlayingTakeKey(record.key);
    void audio.play().catch(() => setPlayingTakeKey(null));
  };

  // Export Mastered WAV Audio Only
  const handleDownloadWav = async () => {
    const track = await ensureCompiledSoundtrack();
    if (!track) return;
    const wavBlob = encodeAudioBufferToWavBlob(track.buffer);
    const slug = story.title.en.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    const fname = `Muawineen-Nasihat-Ep${String(story.episodeNumber).padStart(2, '0')}-${slug}-${lang}.wav`;
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setExportResultMsg(
      isUrdu ? `آڈیو محفوظ ہو گئی: ${fname}` : isHindi ? `ऑडियो डाउनलोड हो गया: ${fname}` : `Audio saved: ${fname}`
    );
  };

  // Export HD Video (with explicit check so silent video NEVER happens unexpectedly!)
  const handleExportVideo = async (allowWithoutVoice = false) => {
    stopPreviewPlayback();
    setExportResultMsg(null);

    const track = await ensureCompiledSoundtrack();
    if (!track) return;

    if (!track.sourceSummary.hasVoice && !allowWithoutVoice) {
      setSilentConfirmNeeded(true);
      return;
    }
    setSilentConfirmNeeded(false);

    const ac = new AbortController();
    exportAbortRef.current = ac;
    try {
      const result = await exportNasihatVideo({
        story,
        lang,
        aspect,
        artUrls,
        audioBuffer: track.buffer,
        cues: track.cues,
        durationSec: track.durationSec,
        preferredFormat: format,
        quality,
        signal: ac.signal,
        onProgress: (p) => setExportProgress(p),
      });

      const url = URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = result.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);

      setExportResultMsg(
        isUrdu
          ? `ویڈیو ڈاؤن لوڈ ہو گئی (${result.extension.toUpperCase()}): ${result.filename}`
          : isHindi
            ? `वीडियो डाउनलोड हो गया (${result.extension.toUpperCase()}): ${result.filename}`
            : `Video saved (${result.extension.toUpperCase()}): ${result.filename}`
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'EXPORT_ABORTED') {
        setExportResultMsg(
          isUrdu ? 'ویڈیو ایکسپورٹ منسوخ کر دیا گیا۔' : isHindi ? 'वीडियो एक्सपोर्ट रद्द कर दिया गया।' : 'Export cancelled.'
        );
      } else {
        setExportResultMsg(
          isUrdu
            ? 'اس براؤزر میں ویڈیو ریکارڈنگ شروع نہ ہو سکی۔ براہ کرم Chrome یا Edge آزمائیں۔'
            : isHindi
              ? 'इस ब्राउज़र में वीडियो रिकॉर्डिंग शुरू नहीं हो सकी। कृपया Chrome या Edge आज़माएँ।'
              : 'Video recording could not start in this browser. Try Chrome or Edge.'
        );
      }
    } finally {
      setExportProgress(null);
      exportAbortRef.current = null;
    }
  };

  if (!open) return null;

  const readySummaryText = fullTake
    ? isUrdu
      ? `مکمل انسانی آڈیو شامل · ${formatStoryTimestamp(fullTake.durationSec)}`
      : isHindi
        ? `पूरी असली आवाज़ जोड़ी गई · ${formatStoryTimestamp(fullTake.durationSec)}`
        : `Full real voiceover attached · ${formatStoryTimestamp(fullTake.durationSec)}`
    : isUrdu
      ? `${recordedLineCount} / ${totalLines} لائنیں آپ کی آواز میں`
      : isHindi
        ? `${recordedLineCount} / ${totalLines} लाइनें आपकी आवाज़ में`
        : `${recordedLineCount} / ${totalLines} lines in your voice`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Video Download Studio"
    >
      <div
        dir={dir}
        className={`relative w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-2xl bg-[#FBF6EC] border border-[#C9A452]/60 shadow-2xl text-[#1C1917] ${fontClass}`}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-[#031F16] text-[#FBF6EC] px-4 py-3.5 sm:px-6 border-b border-[#C9A452]/40">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black truncate">
              {isUrdu
                ? 'قدرتی آواز ویڈیو ڈاؤن لوڈ اسٹوڈیو'
                : isHindi
                  ? 'असली आवाज़ वीडियो डाउनलोड स्टूडियो'
                  : 'Natural-Voice Video Download Studio'}
            </h3>
            <p className="text-[11px] sm:text-xs text-[#F3DDA0]/90 truncate">
              {story.title[lang]} · {readySummaryText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-[#FBF6EC] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {/* 1-Click Exact Export Preview Stage */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#064E3B]">
                {isUrdu
                  ? 'ڈاؤن لوڈ سے پہلے عین وہی ویڈیو سنیں اور دیکھیں'
                  : isHindi
                    ? 'डाउनलोड से पहले ठीक वही आवाज़ और वीडियो सुनें'
                    : 'Exact Export Preview (Audio + Ambience + Subtitles)'}
              </div>
              {compiled && (
                <span className="text-xs font-semibold text-[#6B5B45] tabular-nums">
                  {formatStoryTimestamp(previewTimeSec)} / {formatStoryTimestamp(compiled.durationSec)}
                </span>
              )}
            </div>

            <div className="flex justify-center rounded-xl bg-[#021610] p-2 sm:p-3 border border-[#C9A452]/40">
              <div
                className={`relative overflow-hidden rounded-lg bg-[#021610] ${
                  aspect === '9:16'
                    ? 'w-full max-w-[230px] aspect-[9/16]'
                    : 'w-full max-w-[600px] aspect-video'
                }`}
              >
                <canvas
                  ref={canvasRef}
                  onClick={() => void handleTogglePreview()}
                  className="w-full h-full block cursor-pointer"
                />

                {mixingStatus && (
                  <div className="absolute inset-0 bg-[#031F16]/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-[#FBF6EC] px-4 text-center">
                    <Loader2 className="w-7 h-7 animate-spin text-[#E5C168]" />
                    <span className="text-xs font-bold">{mixingStatus.message}</span>
                    <div className="w-40 h-1.5 rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full bg-[#E5C168] transition-all"
                        style={{ width: `${mixingStatus.percent}%` }}
                      />
                    </div>
                  </div>
                )}

                {!previewPlaying && !mixingStatus && (
                  <button
                    type="button"
                    onClick={() => void handleTogglePreview()}
                    className="absolute inset-0 flex items-center justify-center bg-black/15 hover:bg-black/25 transition-colors cursor-pointer"
                    aria-label="Preview Video"
                  >
                    <span className="min-h-[46px] px-4 rounded-full bg-[#C9A452] hover:bg-[#E5C168] text-[#031F16] font-black text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg">
                      <Play className="w-4 h-4 fill-current" />
                      <span>
                        {isUrdu
                          ? 'پریویو دیکھیں'
                          : isHindi
                            ? '1-क्लिक प्रीव्यू देखें'
                            : '1-Click Preview'}
                      </span>
                    </span>
                  </button>
                )}

                {previewPlaying && (
                  <button
                    type="button"
                    onClick={stopPreviewPlayback}
                    className="absolute bottom-3 end-3 min-h-[38px] px-3 rounded-lg bg-[#031F16]/85 text-[#FBF6EC] text-xs font-bold inline-flex items-center gap-1.5 border border-[#E5C168]/50 cursor-pointer"
                  >
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>{isUrdu ? 'روکیں' : isHindi ? 'रोकें' : 'Pause'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Controls Grid: Voice Source, Sound Design, Format & Quality */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Voice Source Selector */}
            <div className="space-y-2">
              <div className="text-xs font-black text-[#064E3B]">
                {isUrdu ? '1. آواز کا ذریعہ چنیں' : isHindi ? '1. आवाज़ का तरीका चुनें' : '1. Voice Source'}
              </div>
              <div className="grid grid-cols-3 gap-1 bg-[#F5ECD9] p-1 rounded-xl border border-[#D8C9AA]">
                {(
                  [
                    {
                      id: 'hybrid',
                      label: isUrdu ? 'اسٹوڈیو + میری' : isHindi ? 'स्टूडियो + मेरी' : 'Hybrid',
                    },
                    {
                      id: 'user',
                      label: isUrdu ? 'میری اصلی آواز' : isHindi ? 'मेरी असली आवाज़' : 'My Voice',
                    },
                    {
                      id: 'studio',
                      label: isUrdu ? 'اسٹوڈیو فطری' : isHindi ? 'स्टूडियो फ़िल्म' : 'Studio Only',
                    },
                  ] as Array<{ id: VoiceSourceMode; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      stopPreviewPlayback();
                      setVoiceSource(opt.id);
                      setCompiled(null);
                      setSilentConfirmNeeded(false);
                    }}
                    className={`min-h-[40px] px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      voiceSource === opt.id
                        ? 'bg-[#064E3B] text-white'
                        : 'text-[#5C4D38] hover:text-[#1C1917]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#6B5B45] leading-relaxed">
                {voiceSource === 'hybrid'
                  ? isUrdu
                    ? 'جن کرداروں کی آواز آپ ریکارڈ کریں گے وہی چلے گی، باقی اسٹوڈیو فطری آواز میں شامل ہوں گے۔'
                    : isHindi
                      ? 'जो लाइन आप रिकॉर्ड करेंगे वही असली आवाज़ आएगी, बाकी लाइनें स्टूडियो मल्टी-वॉइस से जुड़ेंगी।'
                      : 'Blends your recorded/uploaded lines seamlessly with natural Studio voices for remaining lines.'
                  : voiceSource === 'user'
                    ? isUrdu
                      ? '100% حقیقی انسانی آواز — نیچے سے ریکارڈ کریں یا MP3/WAV اپلوڈ کریں۔'
                      : isHindi
                        ? '100% असली इंसानी आवाज़ — नीचे रिकॉर्ड करें या पूरी MP3/WAV फ़ाइल अपलोड करें।'
                        : '100% real human voice — record per character or upload one full MP3/WAV narration.'
                    : isUrdu
                      ? 'ایک ہی سین میں تمام کرداروں کی فطری اسکرین پلے گفتگو۔'
                      : isHindi
                        ? 'एक ही सीन में सभी किरदारों की स्वाभाविक बातचीत वाली आवाज़।'
                        : 'Multi-speaker screenplay dialogue generated with breathing cues and vocal warmth.'}
              </p>
            </div>

            {/* Sound Design & Vocal Warmth */}
            <div className="space-y-2">
              <div className="text-xs font-black text-[#064E3B]">
                {isUrdu
                  ? '2. ہلکا سینمائی ساؤنڈ ڈیزائن'
                  : isHindi
                    ? '2. हल्का सिनेमाई साउंड डिज़ाइन'
                    : '2. Cinematic Sound Design'}
              </div>
              <div className="grid grid-cols-3 gap-1 bg-[#F5ECD9] p-1 rounded-xl border border-[#D8C9AA]">
                {(
                  [
                    { id: 'off', label: isUrdu ? 'بند' : isHindi ? 'बंद' : 'Off' },
                    {
                      id: 'subtle',
                      label: isUrdu ? 'ہلکا (بہترین)' : isHindi ? 'हल्का (बेस्ट)' : 'Subtle',
                    },
                    { id: 'rich', label: isUrdu ? 'گہرا فلمی' : isHindi ? 'गहरा फ़िल्मी' : 'Rich' },
                  ] as Array<{ id: AmbienceLevel; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      stopPreviewPlayback();
                      setAmbienceLevel(opt.id);
                      setCompiled(null);
                    }}
                    className={`min-h-[40px] px-2 rounded-lg text-[11px] sm:text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      ambienceLevel === opt.id
                        ? 'bg-[#064E3B] text-white'
                        : 'text-[#5C4D38] hover:text-[#1C1917]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-[#292524] pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={vocalWarmth}
                  onChange={(e) => {
                    stopPreviewPlayback();
                    setVocalWarmth(e.target.checked);
                    setCompiled(null);
                  }}
                  className="w-4 h-4 accent-[#064E3B]"
                />
                <span className="font-semibold">
                  {isUrdu
                    ? 'وارم اسٹوڈیو ماسٹرنگ (نرم EQ + کمرے کی گونج + آٹو ڈکنگ)'
                    : isHindi
                      ? 'वॉर्म स्टूडियो मास्टरिंग (नेचुरल EQ + हल्की रूम वॉर्मथ)'
                      : 'Warm vocal mastering (broadcast EQ + soft room presence)'}
                </span>
              </label>
            </div>
          </div>

          {/* Format, Aspect & Quality */}
          <div className="space-y-2 border-t border-[#D8C9AA] pt-4">
            <div className="text-xs font-black text-[#064E3B]">
              {isUrdu ? '3. ویڈیو فارمیٹ اور کوالٹی' : isHindi ? '3. वीडियो फ़ॉर्मेट और क्वालिटी' : '3. Video Format & Quality'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Aspect */}
              <div className="flex bg-[#F5ECD9] p-1 rounded-xl border border-[#D8C9AA]">
                {(['16:9', '9:16'] as NasihatAspect[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setAspect(m)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap ${
                      aspect === m ? 'bg-[#1C1917] text-white' : 'text-[#5C4D38]'
                    }`}
                  >
                    {m === '16:9' ? '16:9 YouTube' : '9:16 Status'}
                  </button>
                ))}
              </div>

              {/* Format */}
              <div className="flex bg-[#F5ECD9] p-1 rounded-xl border border-[#D8C9AA]">
                {(['mp4', 'webm'] as NasihatExportFormat[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`flex-1 min-h-[38px] rounded-lg text-xs font-bold uppercase cursor-pointer whitespace-nowrap ${
                      format === f ? 'bg-[#1C1917] text-white' : 'text-[#5C4D38]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Quality */}
              <select
                value={quality}
                onChange={(e) => setQuality(e.target.value as NasihatExportQuality)}
                aria-label="Video Quality"
                className="min-h-[46px] px-3 rounded-xl bg-white border border-[#D8C9AA] text-xs font-bold text-[#1C1917] cursor-pointer"
              >
                <option value="720p_fast">720p Fast (smaller file)</option>
                <option value="720p_high">720p HD High (6 Mbps)</option>
                <option value="1080p">1080p Full HD (8.5 Mbps)</option>
              </select>
            </div>
            {format === 'mp4' && !supportedFormats.mp4Supported && (
              <p className="text-[11px] text-[#92400E]">
                {isUrdu
                  ? 'یہ براؤزر براہ راست MP4 ریکارڈنگ سپورٹ نہیں کرتا — فائل خودکار طریقے سے HD WebM میں محفوظ ہو گی۔'
                  : isHindi
                    ? 'यह ब्राउज़र सीधे MP4 रिकॉर्ड नहीं करता — वीडियो अपने आप HD WebM में सेव होगा।'
                    : 'This browser does not natively record MP4 — export will use crisp HD WebM automatically.'}
              </p>
            )}
          </div>

          {/* Expandable Real Human Voice Recorder / Uploader Drawer */}
          <div className="border-t border-[#D8C9AA] pt-4 space-y-3">
            <button
              type="button"
              onClick={() => setRecorderOpen((v) => !v)}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#F5ECD9] hover:bg-[#EDE0C6] border border-[#C9B794] flex items-center justify-between gap-3 text-xs sm:text-sm font-black text-[#064E3B] cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#B45309] shrink-0" />
                <span>
                  {isUrdu
                    ? 'اپنی یا خاندان کی اصلی آواز ریکارڈ / اپلوڈ کریں'
                    : isHindi
                      ? 'अपनी या परिवार की असली आवाज़ रिकॉर्ड / अपलोड करें'
                      : 'Record or Upload Your Real Human Voice'}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-xs text-[#6B5B45] shrink-0">
                <span className="tabular-nums">{readySummaryText}</span>
                {recorderOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {recorderOpen && (
              <div className="space-y-4 rounded-xl bg-white border border-[#D8C9AA] p-3.5 sm:p-4">
                {micError && (
                  <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {micError}
                  </p>
                )}

                {/* Full-Story Audio Upload Option */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E7DCC4]">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-black text-[#1C1917]">
                      {isUrdu
                        ? 'مکمل کہانی کی ایک آڈیو فائل اپلوڈ کریں'
                        : isHindi
                          ? 'पूरी कहानी की एक ऑडियो फ़ाइल अपलोड करें'
                          : 'Upload One Full-Story Audio File'}
                    </div>
                    <p className="text-[11px] text-[#6B5B45]">
                      {fullTake
                        ? `${fullTake.fileName || 'voiceover'} · ${formatStoryTimestamp(fullTake.durationSec)}`
                        : 'MP3, WAV, M4A, OGG'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {fullTake && (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePlayTake(fullTake)}
                          className="min-h-[38px] px-3 rounded-lg bg-[#064E3B] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {playingTakeKey === fullTake.key ? (
                            <Square className="w-3 h-3 fill-current" />
                          ) : (
                            <Play className="w-3 h-3 fill-current" />
                          )}
                          <span>{isUrdu ? 'سنیں' : isHindi ? 'सुनें' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTake(fullTake.key)}
                          aria-label="Remove"
                          className="min-w-[38px] min-h-[38px] rounded-lg border border-[#D8C9AA] text-[#9A3412] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    <label className="min-h-[38px] px-3 rounded-lg bg-[#F5ECD9] hover:bg-[#EDE0C6] border border-[#C9B794] text-[#064E3B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {fullTake
                          ? isUrdu
                            ? 'بدلیں'
                            : isHindi
                              ? 'बदलें'
                              : 'Replace'
                          : isUrdu
                            ? 'فائل چنیں'
                            : isHindi
                              ? 'फ़ाइल चुनें'
                              : 'Upload File'}
                      </span>
                      <input
                        type="file"
                        accept="audio/*"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handleUploadTakeFile(f, { kind: 'full' });
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Live Recording Meter */}
                {recordingKey && (
                  <div className="flex items-center gap-3 rounded-lg bg-[#031F16] text-[#FBF6EC] px-3 py-2 text-xs">
                    <span className="font-bold whitespace-nowrap">
                      {isUrdu ? 'ریکارڈنگ جاری ہے...' : isHindi ? 'रिकॉर्डिंग चालू है...' : 'Recording...'}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-[#E5C168] transition-all duration-75"
                        style={{ width: `${Math.round(Math.max(8, micLevel * 100))}%` }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={stopMicRecording}
                      className="min-h-[32px] px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer whitespace-nowrap"
                    >
                      {isUrdu ? 'بند کریں' : isHindi ? 'सेव करें' : 'Stop & Save'}
                    </button>
                  </div>
                )}

                {/* Per-Line Voice Recording List */}
                <div className="max-h-64 overflow-y-auto divide-y divide-[#ECE3D0] pe-1">
                  {story.scenes.map((sc, scIdx) =>
                    sc.dialogues.map((line, lnIdx) => {
                      const key = makeLineTakeKey(story.id, lang, scIdx, lnIdx);
                      const take = userTakes.get(key);
                      const ch = story.characters.find((c) => c.id === line.speakerId);
                      const isRec = recordingKey === key;

                      return (
                        <div key={key} className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-2">
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#064E3B]">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: getRoleColorForCharacter(ch) }}
                              />
                              <span>{line.speakerName[lang]}</span>
                              <span aria-hidden="true" className="text-[#B45309]/60">·</span>
                              <span className="text-[#6B5B45] font-medium tabular-nums">
                                S{scIdx + 1}
                                {take ? ` · ${take.durationSec.toFixed(1)}s` : ''}
                              </span>
                            </div>
                            <p className="text-xs text-[#292524] line-clamp-2">{line.text[lang]}</p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (isRec) stopMicRecording();
                                else void startRecordingLine(scIdx, lnIdx, line.speakerId);
                              }}
                              className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                isRec
                                  ? 'bg-red-600 text-white'
                                  : 'bg-[#064E3B] hover:bg-emerald-950 text-white'
                              }`}
                            >
                              {isRec ? <Square className="w-3 h-3 fill-current" /> : <Mic className="w-3 h-3" />}
                              <span>{isRec ? (isUrdu ? 'روکیں' : isHindi ? 'रोकें' : 'Stop') : (isUrdu ? 'ریکارڈ' : isHindi ? 'रिकॉर्ड' : 'Rec')}</span>
                            </button>

                            <label className="min-h-[34px] px-2.5 rounded-lg bg-[#F5ECD9] border border-[#D8C9AA] text-[#5C4D38] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap">
                              <Upload className="w-3 h-3" />
                              <span>{isUrdu ? 'اپلوڈ' : isHindi ? 'अपलोड' : 'File'}</span>
                              <input
                                type="file"
                                accept="audio/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    void handleUploadTakeFile(f, {
                                      kind: 'line',
                                      sceneIndex: scIdx,
                                      lineIndex: lnIdx,
                                      speakerId: line.speakerId,
                                    });
                                  }
                                  e.target.value = '';
                                }}
                              />
                            </label>

                            {take && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handlePlayTake(take)}
                                  aria-label="Play take"
                                  className="min-w-[34px] min-h-[34px] rounded-lg bg-[#EDE0C6] text-[#064E3B] flex items-center justify-center cursor-pointer"
                                >
                                  {playingTakeKey === take.key ? (
                                    <Square className="w-3 h-3 fill-current" />
                                  ) : (
                                    <Play className="w-3 h-3 fill-current" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteTake(take.key)}
                                  aria-label="Delete take"
                                  className="min-w-[34px] min-h-[34px] rounded-lg border border-[#D8C9AA] text-[#9A3412] flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {userTakes.size > 0 && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        void clearStoryVoiceTakes(story.id, lang).then(() => {
                          setUserTakes(new Map());
                          setCompiled(null);
                        });
                      }}
                      className="text-[11px] font-bold text-[#9A3412] hover:underline cursor-pointer"
                    >
                      {isUrdu
                        ? 'اس کہانی کی تمام ریکارڈنگ صاف کریں'
                        : isHindi
                          ? 'इस कहानी की सभी रिकॉर्डिंग हटाएँ'
                          : 'Clear all recordings for this story'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Honest Notices / Silent-Export Safety Gate */}
          {studioNotice && (
            <div className="rounded-xl bg-[#FEF3C7] border border-[#D97706]/40 px-4 py-3 text-xs text-[#78350F] leading-relaxed">
              {studioNotice}
            </div>
          )}

          {silentConfirmNeeded && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#DC2626]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7F1D1D]">
              <p className="flex-1 min-w-[200px] leading-relaxed">
                {isUrdu
                  ? 'ابھی کوئی آواز دستیاب نہیں ہے۔ بہتر ہے پہلے اپنی آواز ریکارڈ/اپلوڈ کریں — یا بغیر آواز (صرف بصری + ماحول) کے ویڈیو ڈاؤن لوڈ کریں۔'
                  : isHindi
                    ? 'अभी इस वीडियो में कोई आवाज़ नहीं मिली है। आप ऊपर अपनी आवाज़ रिकॉर्ड/अपलोड कर सकते हैं, या बिना आवाज़ (सिर्फ़ विज़ुअल + बैकग्राउंड साउंड) के सेव कर सकते हैं।'
                    : 'No voice track is currently ready. Record or upload your voice above for narration, or continue exporting visuals + sound design only.'}
              </p>
              <button
                type="button"
                onClick={() => void handleExportVideo(true)}
                className="min-h-[38px] px-3.5 rounded-lg bg-[#991B1B] text-white font-bold cursor-pointer whitespace-nowrap"
              >
                {isUrdu ? 'صرف ویڈیو ڈاؤن لوڈ کریں' : isHindi ? 'बिना आवाज़ के सेव करें' : 'Export Without Voice'}
              </button>
            </div>
          )}

          {/* Export Progress */}
          {exportProgress && (
            <div className="rounded-xl bg-[#031F16] border border-[#C9A452]/50 px-4 py-3.5 space-y-2 text-xs text-[#FBF6EC]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E5C168]" />
                  {exportProgress.phase === 'preparing'
                    ? isUrdu
                      ? 'فلم تیار کی جا رہی ہے...'
                      : isHindi
                        ? 'फ़िल्म तैयार हो रही है...'
                        : 'Preparing HD film...'
                    : exportProgress.phase === 'recording'
                      ? `${
                          isUrdu
                            ? 'ویڈیو ریکارڈ ہو رہی ہے'
                            : isHindi
                              ? 'वीडियो रिकॉर्ड हो रहा है'
                              : 'Recording HD video'
                        } · ${exportProgress.percent}%${
                          typeof exportProgress.remainingSec === 'number'
                            ? ` · ~${exportProgress.remainingSec}s`
                            : ''
                        }`
                      : isUrdu
                        ? 'فائل مکمل ہو رہی ہے...'
                        : isHindi
                          ? 'फ़ाइल पूरी हो रही है...'
                          : 'Finalizing download...'}
                </span>
                <button
                  type="button"
                  onClick={() => exportAbortRef.current?.abort()}
                  className="min-h-[32px] px-3 rounded-lg bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
                >
                  {isUrdu ? 'منسوخ' : isHindi ? 'रद्द करें' : 'Cancel'}
                </button>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-[#E5C168] transition-all duration-150"
                  style={{ width: `${exportProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {exportResultMsg && !exportProgress && (
            <div className="rounded-xl bg-[#ECFDF5] border border-[#059669]/35 px-4 py-3 text-xs font-bold text-[#064E3B] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{exportResultMsg}</span>
            </div>
          )}

          {/* Footer Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#D8C9AA]">
            <button
              type="button"
              onClick={() => void handleDownloadWav()}
              disabled={Boolean(exportProgress) || Boolean(mixingStatus)}
              className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-[#F5ECD9] disabled:opacity-50 border border-[#C9B794] text-[#064E3B] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <FileAudio className="w-4 h-4" />
              <span>
                {isUrdu
                  ? 'آڈیو (.WAV) ڈاؤن لوڈ'
                  : isHindi
                    ? 'ऑडियो (.WAV) डाउनलोड'
                    : 'Download Audio (.WAV)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleTogglePreview()}
              disabled={Boolean(exportProgress) || Boolean(mixingStatus)}
              className="min-h-[44px] px-4 rounded-xl bg-[#F5ECD9] hover:bg-[#EDE0C6] disabled:opacity-50 border border-[#C9B794] text-[#1C1917] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4 text-[#064E3B]" />
              <span>
                {previewPlaying
                  ? isUrdu
                    ? 'پریویو روکیں'
                    : isHindi
                      ? 'प्रीव्यू रोकें'
                      : 'Stop Preview'
                  : isUrdu
                    ? 'پریویو سنیں'
                    : isHindi
                      ? 'प्रीव्यू सुनें'
                      : 'Preview Exact Export'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportVideo(false)}
              disabled={Boolean(exportProgress) || Boolean(mixingStatus)}
              className="min-h-[44px] px-5 rounded-xl bg-[#064E3B] hover:bg-emerald-950 disabled:opacity-50 text-[#FBF6EC] text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#E5C168]" />
              <span>
                {isUrdu
                  ? `HD ویڈیو ڈاؤن لوڈ (${format.toUpperCase()})`
                  : isHindi
                    ? `HD वीडियो डाउनलोड (${format.toUpperCase()})`
                    : `Download HD Video (${format.toUpperCase()})`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
