import { useEffect, useState } from 'react';
import {
  FullTaqreerSpeech,
  MUKHTASAR_KHUTBA_ARABIC,
  TaqreerDuration,
  TaqreerScript,
  TrilingualText,
} from './types';

export type TaqreerVoiceLang = 'ur' | 'hi';
export type TaqreerPlaybackSpeed = 0.9 | 1 | 1.15 | 1.25;
export type TaqreerVoiceStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export type TaqreerSectionKey =
  | 'khutbah'
  | 'quran_1'
  | 'shers_open'
  | 'bayan_1'
  | 'mid_sher'
  | 'hadith_1'
  | 'bayan_2'
  | 'waqiah'
  | 'quran_2'
  | 'climax_sher'
  | 'hadith_2'
  | 'bayan_3'
  | 'bayan_climax'
  | 'closing_sher'
  | 'paigham_dua';

export interface TaqreerVoiceSegment {
  index: number;
  sectionKey: TaqreerSectionKey;
  label: TrilingualText;
  spokenText: string;
  cacheKey: string;
}

export interface TaqreerVoiceSnapshot {
  speechId: string | null;
  speechTitle: TrilingualText | null;
  duration: TaqreerDuration;
  voiceLang: TaqreerVoiceLang;
  status: TaqreerVoiceStatus;
  currentSegmentIndex: number;
  totalSegments: number;
  currentSegmentLabel: TrilingualText | null;
  currentSectionKey: TaqreerSectionKey | null;
  segmentProgress: number;
  segmentCurrentSec: number;
  segmentDurationSec: number;
  playbackSpeed: TaqreerPlaybackSpeed;
  isFallbackVoice: boolean;
  errorMessage: string | null;
}

export const TAQREER_PLAYBACK_SPEEDS: TaqreerPlaybackSpeed[] = [0.9, 1, 1.15, 1.25];

const CACHE_STORAGE_NAME = 'taqreer-joshila-voice-v1';
const MAX_MEM_AUDIO_CLIPS = 40;
const MAX_SEGMENT_CHARS = 950;

function fnvHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

function normalizeSpokenText(raw: string, voiceLang: TaqreerVoiceLang): string {
  const salutation =
    voiceLang === 'hi' ? 'सल्लल्लाहु अलैहि वसल्लम,' : 'صلی اللہ علیہ وسلم،';
  return raw
    .replace(/ﷺ/g, ` ${salutation} `)
    .replace(/[·•◆❖]/g, ' ، ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitParagraphsForTts(paragraphs: string[], maxChars = MAX_SEGMENT_CHARS): string[] {
  const chunks: string[] = [];
  let current = '';

  const pushSentence = (sentence: string) => {
    const clean = sentence.trim();
    if (!clean) return;
    if (!current) {
      if (clean.length <= maxChars) {
        current = clean;
      } else {
        // Fallback hard split on word boundaries if single giant sentence exceeds maxChars
        let rest = clean;
        while (rest.length > maxChars) {
          let cut = rest.lastIndexOf(' ', maxChars);
          if (cut < Math.floor(maxChars * 0.5)) cut = maxChars;
          chunks.push(rest.slice(0, cut).trim());
          rest = rest.slice(cut).trim();
        }
        current = rest;
      }
      return;
    }

    if (current.length + 1 + clean.length <= maxChars) {
      current = `${current} ${clean}`;
    } else {
      chunks.push(current);
      current = '';
      pushSentence(clean);
    }
  };

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    if (current && current.length + 1 + trimmed.length <= maxChars) {
      current = `${current} ${trimmed}`;
      continue;
    }
    const sentences = trimmed.split(/(?<=[۔।.!?؟])\s+/);
    for (const sentence of sentences) {
      pushSentence(sentence);
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

export function resolveVoiceLang(script: TaqreerScript): TaqreerVoiceLang {
  return script === 'hi' ? 'hi' : 'ur';
}

export function buildTaqreerVoiceSegments(
  speech: FullTaqreerSpeech,
  script: TaqreerScript,
  duration: TaqreerDuration
): TaqreerVoiceSegment[] {
  const voiceLang = resolveVoiceLang(script);
  const pick = (item: TrilingualText): string => item[voiceLang] || item.ur;

  const rawEntries: Array<{
    sectionKey: TaqreerSectionKey;
    label: TrilingualText;
    rawTexts: string[];
  }> = [];

  // 1. Bismillah + Mukhtasar Arabic Khutbah
  rawEntries.push({
    sectionKey: 'khutbah',
    label: {
      ur: 'خطبہ مسنونہ و آغاز',
      roman: 'Khutba-e-Masnoona o Aaghaz',
      hi: 'ख़ुत्बा-ए-मसनूना व आग़ाज़',
    },
    rawTexts: [
      `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ. ${MUKHTASAR_KHUTBA_ARABIC}`,
    ],
  });

  // 2. First Qur'anic Ayat + Translation
  rawEntries.push({
    sectionKey: 'quran_1',
    label: {
      ur: 'تلاوتِ آیت و ترجمہ',
      roman: 'Tilawat-e-Ayat o Tarjuma',
      hi: 'तिलावत-ए-आयत व तर्जुमा',
    },
    rawTexts: [
      speech.quran.arabic,
      pick(speech.quran.translation),
    ],
  });

  // 3. Two Opening Spirited Shers
  rawEntries.push({
    sectionKey: 'shers_open',
    label: {
      ur: 'ابتدائی جوشیلے اشعار',
      roman: 'Ibtidai Joshile Ashar',
      hi: 'इब्तिदाई जोशीले अशआर',
    },
    rawTexts: [
      `${pick(speech.openingShers[0].line1)}، ${pick(speech.openingShers[0].line2)}۔`,
      `${pick(speech.openingShers[1].line1)}، ${pick(speech.openingShers[1].line2)}۔`,
    ],
  });

  // 4. Opening + Bayan Part 1
  rawEntries.push({
    sectionKey: 'bayan_1',
    label: {
      ur: 'ابتدائی خطاب و بیان (حصہ اول)',
      roman: 'Ibtidai Khitab o Bayan (Part 1)',
      hi: 'इब्तिदाई ख़िताब व बयान (भाग 1)',
    },
    rawTexts: [
      pick(speech.opening),
      ...speech.paragraphs.slice(0, 3).map(pick),
    ],
  });

  // 5. Mid-Speech Spirited Sher
  rawEntries.push({
    sectionKey: 'mid_sher',
    label: {
      ur: 'ایمان افروز شعر',
      roman: 'Iman-Afroz Sher',
      hi: 'ईमान-अफ़रोज़ शेर',
    },
    rawTexts: [
      `${pick(speech.midSher.line1)}، ${pick(speech.midSher.line2)}۔`,
    ],
  });

  // 6. First Hadith
  rawEntries.push({
    sectionKey: 'hadith_1',
    label: {
      ur: 'حدیثِ نبوی ﷺ',
      roman: 'Hadith-e-Nabawi (SAW)',
      hi: 'हदीस-ए-नबवी ﷺ',
    },
    rawTexts: [
      voiceLang === 'hi'
        ? `हदीस-ए-नबवी सल्लल्लाहु अलैहि वसल्लम: ${pick(speech.hadith.text)}`
        : `حدیثِ نبوی صلی اللہ علیہ وسلم: ${pick(speech.hadith.text)}`,
    ],
  });

  // 7. Bayan Part 2 (base remainder + 8-10 extension)
  rawEntries.push({
    sectionKey: 'bayan_2',
    label: {
      ur: 'مرکزی بیان (حصہ دوم)',
      roman: 'Markazi Bayan (Part 2)',
      hi: 'मरकज़ी बयान (भाग 2)',
    },
    rawTexts: [
      ...speech.paragraphs.slice(3).map(pick),
      ...speech.extension.tier8to10Paragraphs.map(pick),
    ],
  });

  // 8–12. Tier 10-12 & 15 Content
  if (duration === '10-12' || duration === '15') {
    rawEntries.push({
      sectionKey: 'waqiah',
      label: {
        ur: 'ایمان افروز واقعہ',
        roman: "Iman-Afroz Waqi'ah",
        hi: 'ईमान-अफ़रोज़ वाक़िआ',
      },
      rawTexts: [
        `${pick(speech.extension.waqiah.title)}۔`,
        ...speech.extension.waqiah.paragraphs.map(pick),
      ],
    });

    rawEntries.push({
      sectionKey: 'quran_2',
      label: {
        ur: 'دوسری آیتِ کریمہ و ترجمہ',
        roman: 'Doosri Ayat o Tarjuma',
        hi: 'दूसरी आयत व तर्जुमा',
      },
      rawTexts: [
        speech.extension.secondQuran.arabic,
        pick(speech.extension.secondQuran.translation),
      ],
    });

    rawEntries.push({
      sectionKey: 'climax_sher',
      label: {
        ur: 'پُرجوش کلام',
        roman: 'Purjosh Kalam',
        hi: 'पुर्जोश कलाम',
      },
      rawTexts: [
        `${pick(speech.extension.climaxSher.line1)}، ${pick(speech.extension.climaxSher.line2)}۔`,
      ],
    });

    rawEntries.push({
      sectionKey: 'hadith_2',
      label: {
        ur: 'دوسری حدیثِ مبارکہ',
        roman: 'Doosri Hadith-e-Mubaraka',
        hi: 'दूसरी हदीस-ए-मुबारका',
      },
      rawTexts: [
        voiceLang === 'hi'
          ? `दूसरी हदीस-ए-नबवी सल्लल्लाहु अलैहि वसल्लम: ${pick(speech.extension.secondHadith.text)}`
          : `دوسری حدیثِ نبوی صلی اللہ علیہ وسلم: ${pick(speech.extension.secondHadith.text)}`,
      ],
    });

    rawEntries.push({
      sectionKey: 'bayan_3',
      label: {
        ur: 'نصیحت و اصلاح (حصہ سوم)',
        roman: 'Nasihat o Islah (Part 3)',
        hi: 'नसीहत व इस्लाह (भाग 3)',
      },
      rawTexts: speech.extension.tier10to12Paragraphs.map(pick),
    });
  }

  // 13–14. Tier 15 Full Jalsa Climax
  if (duration === '15') {
    rawEntries.push({
      sectionKey: 'bayan_climax',
      label: {
        ur: 'عروجِ بیان و بیداری',
        roman: 'Urooj-e-Bayan o Bedari',
        hi: 'उरूज-ए-बयान व बेदारी',
      },
      rawTexts: speech.extension.tier15Paragraphs.map(pick),
    });

    rawEntries.push({
      sectionKey: 'closing_sher',
      label: {
        ur: 'اختتامی شعر',
        roman: 'Ikhtitami Sher',
        hi: 'इख़्तितामी शेर',
      },
      rawTexts: [
        `${pick(speech.extension.closingSher.line1)}، ${pick(speech.extension.closingSher.line2)}۔`,
      ],
    });
  }

  // 15. Amali Paigham + Ikhtitami Dua
  rawEntries.push({
    sectionKey: 'paigham_dua',
    label: {
      ur: 'عملی پیغام و اختتامی دعا',
      roman: 'Amali Paigham o Dua',
      hi: 'अमली पैग़ाम व इख़्तितामी दुआ',
    },
    rawTexts: [
      voiceLang === 'hi'
        ? `अमली पैग़ाम: ${pick(speech.takeaway)}`
        : `عملی پیغام: ${pick(speech.takeaway)}`,
      voiceLang === 'hi'
        ? `इख़्तितामी दुआ: ${pick(speech.dua)}`
        : `اختتامی دعا: ${pick(speech.dua)}`,
    ],
  });

  // Expand long blocks cleanly into <= MAX_SEGMENT_CHARS clips
  const segments: TaqreerVoiceSegment[] = [];
  for (const entry of rawEntries) {
    const normalizedParagraphs = entry.rawTexts
      .map((t) => normalizeSpokenText(t, voiceLang))
      .filter((t) => t.length > 0);
    const splitChunks = splitParagraphsForTts(normalizedParagraphs, MAX_SEGMENT_CHARS);
    for (const chunk of splitChunks) {
      const idx = segments.length;
      const hash = fnvHash(`${voiceLang}:taqreer:${chunk}`);
      segments.push({
        index: idx,
        sectionKey: entry.sectionKey,
        label: entry.label,
        spokenText: chunk,
        cacheKey: `tq_v1_${speech.id}_${duration}_${voiceLang}_${idx}_${hash}`,
      });
    }
  }

  return segments;
}

class TaqreerVoiceController {
  private segments: TaqreerVoiceSegment[] = [];
  private snapshot: TaqreerVoiceSnapshot = {
    speechId: null,
    speechTitle: null,
    duration: '15',
    voiceLang: 'ur',
    status: 'idle',
    currentSegmentIndex: 0,
    totalSegments: 0,
    currentSegmentLabel: null,
    currentSectionKey: null,
    segmentProgress: 0,
    segmentCurrentSec: 0,
    segmentDurationSec: 0,
    playbackSpeed: 1,
    isFallbackVoice: false,
    errorMessage: null,
  };

  private listeners = new Set<(snap: TaqreerVoiceSnapshot) => void>();
  private memCache = new Map<string, ArrayBuffer>();
  private pendingFetches = new Map<string, Promise<ArrayBuffer>>();
  private activeAudio: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private sharedAudioCtx: AudioContext | null = null;
  private sessionToken = 0;
  private ttsCooldownUntil = 0;

  subscribe(listener: (snap: TaqreerVoiceSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): TaqreerVoiceSnapshot {
    return this.snapshot;
  }

  private emit(partial?: Partial<TaqreerVoiceSnapshot>): void {
    if (partial) {
      this.snapshot = { ...this.snapshot, ...partial };
    }
    for (const fn of this.listeners) {
      fn(this.snapshot);
    }
  }

  unlockAudio(): void {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        if (!this.sharedAudioCtx || this.sharedAudioCtx.state === 'closed') {
          this.sharedAudioCtx = new AudioCtx();
        }
        if (this.sharedAudioCtx.state === 'suspended') {
          void this.sharedAudioCtx.resume().catch(() => {});
        }
        const buf = this.sharedAudioCtx.createBuffer(1, 1, 22050);
        const src = this.sharedAudioCtx.createBufferSource();
        src.buffer = buf;
        src.connect(this.sharedAudioCtx.destination);
        src.start(0);
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
      }
    } catch {
      // ignore unlock errors
    }
  }

  private cleanupAudioElement(): void {
    if (this.activeAudio) {
      try {
        this.activeAudio.ontimeupdate = null;
        this.activeAudio.onloadedmetadata = null;
        this.activeAudio.onended = null;
        this.activeAudio.onerror = null;
        this.activeAudio.pause();
        this.activeAudio.src = '';
      } catch {
        // ignore
      }
      this.activeAudio = null;
    }

    if (this.activeObjectUrl) {
      try {
        URL.revokeObjectURL(this.activeObjectUrl);
      } catch {
        // ignore
      }
      this.activeObjectUrl = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  stop(): void {
    this.sessionToken += 1;
    this.cleanupAudioElement();
    this.segments = [];
    this.emit({
      speechId: null,
      speechTitle: null,
      status: 'idle',
      currentSegmentIndex: 0,
      totalSegments: 0,
      currentSegmentLabel: null,
      currentSectionKey: null,
      segmentProgress: 0,
      segmentCurrentSec: 0,
      segmentDurationSec: 0,
      isFallbackVoice: false,
      errorMessage: null,
    });
  }

  async playOrToggleSpeech(
    speech: FullTaqreerSpeech,
    script: TaqreerScript,
    duration: TaqreerDuration,
    startSegmentIndex?: number
  ): Promise<void> {
    this.unlockAudio();
    const targetVoiceLang = resolveVoiceLang(script);

    const isSameSession =
      this.snapshot.speechId === speech.id &&
      this.snapshot.duration === duration &&
      this.snapshot.voiceLang === targetVoiceLang &&
      this.segments.length > 0;

    if (isSameSession && startSegmentIndex === undefined) {
      if (this.snapshot.status === 'playing') {
        this.pause();
        return;
      }
      if (this.snapshot.status === 'paused') {
        await this.resume();
        return;
      }
    }

    this.sessionToken += 1;
    const token = this.sessionToken;
    this.cleanupAudioElement();

    const compiledSegments = buildTaqreerVoiceSegments(speech, script, duration);
    if (compiledSegments.length === 0) return;

    this.segments = compiledSegments;
    const initialIdx = Math.max(
      0,
      Math.min(startSegmentIndex ?? 0, compiledSegments.length - 1)
    );

    this.emit({
      speechId: speech.id,
      speechTitle: speech.title,
      duration,
      voiceLang: targetVoiceLang,
      status: 'loading',
      currentSegmentIndex: initialIdx,
      totalSegments: compiledSegments.length,
      currentSegmentLabel: compiledSegments[initialIdx].label,
      currentSectionKey: compiledSegments[initialIdx].sectionKey,
      segmentProgress: 0,
      segmentCurrentSec: 0,
      segmentDurationSec: 0,
      isFallbackVoice: false,
      errorMessage: null,
    });

    await this.playSegmentAt(initialIdx, token);
  }

  pause(): void {
    if (this.snapshot.status !== 'playing') return;
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.emit({ status: 'paused' });
        return;
      } catch {
        // ignore
      }
    }
    if (this.snapshot.isFallbackVoice && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
        this.emit({ status: 'paused' });
        return;
      } catch {
        // ignore
      }
    }
  }

  async resume(): Promise<void> {
    if (this.snapshot.status !== 'paused') return;
    this.unlockAudio();

    if (this.activeAudio) {
      try {
        this.activeAudio.playbackRate = this.snapshot.playbackSpeed;
        await this.activeAudio.play();
        this.emit({ status: 'playing', errorMessage: null });
        return;
      } catch {
        // restart segment if browser evicted paused audio
      }
    }

    if (this.snapshot.isFallbackVoice && 'speechSynthesis' in window) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          this.emit({ status: 'playing', errorMessage: null });
          return;
        }
      } catch {
        // fall through to replay segment
      }
    }

    const token = this.sessionToken;
    await this.playSegmentAt(this.snapshot.currentSegmentIndex, token);
  }

  async nextSegment(): Promise<void> {
    if (!this.snapshot.speechId || this.segments.length === 0) return;
    const nextIdx = this.snapshot.currentSegmentIndex + 1;
    if (nextIdx >= this.segments.length) {
      this.stop();
      return;
    }
    this.unlockAudio();
    this.sessionToken += 1;
    const token = this.sessionToken;
    this.cleanupAudioElement();
    await this.playSegmentAt(nextIdx, token);
  }

  async prevSegment(): Promise<void> {
    if (!this.snapshot.speechId || this.segments.length === 0) return;
    // If more than 3 seconds into the segment, restart current segment first; else go previous
    const prevIdx =
      this.snapshot.segmentCurrentSec > 3
        ? this.snapshot.currentSegmentIndex
        : Math.max(0, this.snapshot.currentSegmentIndex - 1);
    this.unlockAudio();
    this.sessionToken += 1;
    const token = this.sessionToken;
    this.cleanupAudioElement();
    await this.playSegmentAt(prevIdx, token);
  }

  setPlaybackSpeed(speed: TaqreerPlaybackSpeed): void {
    this.emit({ playbackSpeed: speed });
    if (this.activeAudio) {
      try {
        this.activeAudio.playbackRate = speed;
      } catch {
        // ignore
      }
    }
  }

  syncContextIfChanged(script: TaqreerScript, duration: TaqreerDuration): void {
    if (!this.snapshot.speechId) return;
    const newVoiceLang = resolveVoiceLang(script);
    if (this.snapshot.duration !== duration || this.snapshot.voiceLang !== newVoiceLang) {
      this.stop();
    }
  }

  private putMemCache(key: string, buf: ArrayBuffer): void {
    if (this.memCache.has(key)) {
      this.memCache.delete(key);
    } else if (this.memCache.size >= MAX_MEM_AUDIO_CLIPS) {
      const oldest = this.memCache.keys().next().value;
      if (oldest) this.memCache.delete(oldest);
    }
    this.memCache.set(key, buf);
  }

  private async fetchSegmentAudio(
    segment: TaqreerVoiceSegment,
    voiceLang: TaqreerVoiceLang
  ): Promise<{ buffer: ArrayBuffer | null; shouldFallback: boolean; errorMsg?: string }> {
    const memHit = this.memCache.get(segment.cacheKey);
    if (memHit && memHit.byteLength > 44) {
      return { buffer: memHit, shouldFallback: false };
    }

    // Check browser CacheStorage first for instant offline/repeat replay
    const syntheticCacheUrl = `/__taqreer_audio__/${encodeURIComponent(segment.cacheKey)}`;
    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cache = await caches.open(CACHE_STORAGE_NAME);
        const cachedResp = await cache.match(syntheticCacheUrl);
        if (cachedResp && cachedResp.ok) {
          const buf = await cachedResp.arrayBuffer();
          if (buf.byteLength > 44) {
            this.putMemCache(segment.cacheKey, buf);
            return { buffer: buf, shouldFallback: false };
          }
        }
      } catch {
        // ignore CacheStorage error
      }
    }

    const isOnline = typeof navigator === 'undefined' || navigator.onLine;
    if (!isOnline || Date.now() < this.ttsCooldownUntil) {
      return { buffer: null, shouldFallback: true };
    }

    const existingFetch = this.pendingFetches.get(segment.cacheKey);
    if (existingFetch) {
      try {
        const buf = await existingFetch;
        return { buffer: buf, shouldFallback: false };
      } catch {
        return { buffer: null, shouldFallback: true };
      }
    }

    let fallbackFlag = false;
    let errorDetail = '';

    const task = (async () => {
      const resp = await fetch('/api/urdu-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: segment.spokenText,
          language: voiceLang,
          style: 'taqreer',
        }),
      });

      if (resp.status === 429 || resp.status === 503) {
        this.ttsCooldownUntil = Date.now() + 20_000;
        fallbackFlag = true;
        throw new Error('TTS_FALLBACK');
      }

      if (!resp.ok) {
        let msg = `Voice error (${resp.status})`;
        try {
          const data = (await resp.json()) as { error?: string; fallback?: boolean };
          if (data?.fallback) fallbackFlag = true;
          if (data?.error) msg = data.error;
        } catch {
          // ignore json parse
        }
        errorDetail = msg;
        throw new Error(msg);
      }

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('audio')) {
        errorDetail = 'Invalid audio format received';
        throw new Error(errorDetail);
      }

      const buf = await resp.arrayBuffer();
      if (buf.byteLength <= 44) {
        errorDetail = 'Empty audio received';
        throw new Error(errorDetail);
      }

      this.putMemCache(segment.cacheKey, buf);

      if (typeof window !== 'undefined' && 'caches' in window) {
        try {
          const cache = await caches.open(CACHE_STORAGE_NAME);
          await cache.put(
            syntheticCacheUrl,
            new Response(buf.slice(0), {
              headers: { 'Content-Type': 'audio/wav' },
            })
          );
        } catch {
          // ignore CacheStorage quota errors
        }
      }

      return buf;
    })();

    this.pendingFetches.set(segment.cacheKey, task);
    try {
      const buf = await task;
      return { buffer: buf, shouldFallback: false };
    } catch {
      return {
        buffer: null,
        shouldFallback: fallbackFlag || !navigator.onLine,
        errorMsg: errorDetail || 'Unable to load Bayan audio right now.',
      };
    } finally {
      this.pendingFetches.delete(segment.cacheKey);
    }
  }

  private prefetchNextSegment(nextIdx: number, token: number, voiceLang: TaqreerVoiceLang): void {
    if (token !== this.sessionToken) return;
    if (nextIdx < 0 || nextIdx >= this.segments.length) return;
    const nextSeg = this.segments[nextIdx];
    void this.fetchSegmentAudio(nextSeg, voiceLang).catch(() => {});
  }

  private async playSegmentAt(index: number, token: number): Promise<void> {
    if (token !== this.sessionToken) return;
    if (index < 0 || index >= this.segments.length) {
      this.stop();
      return;
    }

    const segment = this.segments[index];
    const voiceLang = this.snapshot.voiceLang;

    this.emit({
      status: 'loading',
      currentSegmentIndex: index,
      totalSegments: this.segments.length,
      currentSegmentLabel: segment.label,
      currentSectionKey: segment.sectionKey,
      segmentProgress: 0,
      segmentCurrentSec: 0,
      segmentDurationSec: 0,
      errorMessage: null,
    });

    const result = await this.fetchSegmentAudio(segment, voiceLang);
    if (token !== this.sessionToken) return;

    if (result.buffer && result.buffer.byteLength > 44) {
      this.cleanupAudioElement();
      const blob = new Blob([result.buffer], { type: 'audio/wav' });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.playbackRate = this.snapshot.playbackSpeed;
      this.activeObjectUrl = url;
      this.activeAudio = audio;

      audio.onloadedmetadata = () => {
        if (token !== this.sessionToken) return;
        const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
        this.emit({ segmentDurationSec: dur });
      };

      audio.ontimeupdate = () => {
        if (token !== this.sessionToken) return;
        const cur = audio.currentTime || 0;
        const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
        this.emit({
          segmentCurrentSec: cur,
          segmentDurationSec: dur,
          segmentProgress: dur > 0 ? Math.min(1, cur / dur) : 0,
        });
      };

      audio.onended = () => {
        if (token !== this.sessionToken) return;
        const nextIdx = index + 1;
        if (nextIdx < this.segments.length) {
          void this.playSegmentAt(nextIdx, token);
        } else {
          this.stop();
        }
      };

      audio.onerror = () => {
        if (token !== this.sessionToken) return;
        this.emit({
          status: 'error',
          errorMessage: 'Audio playback failed on this device.',
        });
      };

      try {
        await audio.play();
        if (token !== this.sessionToken) return;
        this.emit({ status: 'playing', isFallbackVoice: false, errorMessage: null });
        // Prefetch N+1 segment silently for gapless Bayan transition
        this.prefetchNextSegment(index + 1, token, voiceLang);
        return;
      } catch {
        // Autoplay restriction or decode error -> try SpeechSynthesis fallback
      }
    }

    if (result.shouldFallback && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.playSpeechSynthesisFallback(segment, index, token, voiceLang);
      return;
    }

    this.emit({
      status: 'error',
      errorMessage: result.errorMsg || 'Voice service temporarily unavailable.',
    });
  }

  private playSpeechSynthesisFallback(
    segment: TaqreerVoiceSegment,
    index: number,
    token: number,
    voiceLang: TaqreerVoiceLang
  ): void {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(segment.spokenText);
      utterance.lang = voiceLang === 'hi' ? 'hi-IN' : 'ur-PK';
      utterance.rate = this.snapshot.playbackSpeed;
      utterance.pitch = 0.94;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(voiceLang === 'hi' ? 'hi' : 'ur')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => {
        if (token !== this.sessionToken) return;
        this.emit({ status: 'playing', isFallbackVoice: true, errorMessage: null });
      };

      utterance.onend = () => {
        if (token !== this.sessionToken) return;
        const nextIdx = index + 1;
        if (nextIdx < this.segments.length) {
          void this.playSegmentAt(nextIdx, token);
        } else {
          this.stop();
        }
      };

      utterance.onerror = () => {
        if (token !== this.sessionToken) return;
        this.emit({
          status: 'error',
          errorMessage: 'Offline device voice unavailable.',
        });
      };

      this.emit({ status: 'playing', isFallbackVoice: true, errorMessage: null });
      window.speechSynthesis.speak(utterance);
    } catch {
      this.emit({
        status: 'error',
        errorMessage: 'Voice playback could not start.',
      });
    }
  }
}

export const taqreerVoiceController = new TaqreerVoiceController();

export function useTaqreerVoice(): TaqreerVoiceSnapshot {
  const [snapshot, setSnapshot] = useState<TaqreerVoiceSnapshot>(() =>
    taqreerVoiceController.getSnapshot()
  );

  useEffect(() => {
    return taqreerVoiceController.subscribe(setSnapshot);
  }, []);

  return snapshot;
}
