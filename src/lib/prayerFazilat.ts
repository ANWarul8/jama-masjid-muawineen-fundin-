import { NamazAlertKey } from './prayerTimes';
import { Language } from '../types';
import { DAILY_HADITH_BANK, getDailyHadithForPrayer } from './dailyHadiths';
import {
  buildPureUrduPrayerFazilatScript,
  PRAYER_FAZILAT_VIRTUES,
} from './prayerVirtues';

export interface LocalizedFazilat {
  id: string;
  dayIndex: number;
  highlightQuote: string;
  message: string;
  spoken: string;
  reference: string;
}

export type VoicePlaybackStatus = 'idle' | 'loading' | 'playing' | 'fallback' | 'error';

export function getPrayerFazilat(
  key: NamazAlertKey,
  language: Language,
  dateOrDay: Date | number = new Date()
): LocalizedFazilat {
  const virtue = PRAYER_FAZILAT_VIRTUES[key][language] || PRAYER_FAZILAT_VIRTUES[key].ur;
  const { dayIndex, entry } = getDailyHadithForPrayer(key, dateOrDay);
  const localizedHadith = entry[language] || entry.ur;
  const pureUrduScript = buildPureUrduPrayerFazilatScript(key, dateOrDay);

  return {
    id: `${key}_${entry.id}`,
    dayIndex,
    highlightQuote: virtue.highlightQuote,
    message: `${virtue.message} — ${localizedHadith.message}`,
    spoken: pureUrduScript.text,
    reference: `${virtue.reference} · ${localizedHadith.reference}`,
  };
}

const AUDIO_CACHE_NAME = 'namaz-human-voice-v5';
const LEGACY_AUDIO_CACHE_PREFIXES = [
  'namaz-fazilat-audio-v1',
  'namaz-fazilat-audio-v2',
  'namaz-fazilat-audio-v3',
  'namaz-fazilat-audio-v4',
];
const wavBufferMemoryCache = new Map<string, ArrayBuffer>();
const pendingFetchMap = new Map<string, Promise<ArrayBuffer>>();

let sharedAudioCtx: AudioContext | null = null;
let activeBufferSource: AudioBufferSourceNode | null = null;
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activePlaybackToken = 0;
let serverTtsCooldownUntil = 0;
let legacyCachesPurged = false;

function purgeLegacyAudioCachesOnce(): void {
  if (legacyCachesPurged || typeof window === 'undefined' || !('caches' in window)) return;
  legacyCachesPurged = true;
  void caches
    .keys()
    .then((keys) => {
      for (const k of keys) {
        if (LEGACY_AUDIO_CACHE_PREFIXES.some((prefix) => k.startsWith(prefix))) {
          void caches.delete(k).catch(() => {});
        }
      }
    })
    .catch(() => {});
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

/**
 * Unlocks Web Audio synchronously inside user interaction gestures so scheduled
 * alerts and audio fetches can play reliably afterward without autoplay blocking.
 */
export function unlockPrayerAudio(): void {
  try {
    const ctx = getOrCreateAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      const silentBuffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silentBuffer;
      src.connect(ctx.destination);
      src.start(0);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {
    // ignore
  }
}

export function stopPrayerVoice(): void {
  activePlaybackToken += 1;

  if (activeBufferSource) {
    try {
      activeBufferSource.onended = null;
      activeBufferSource.stop();
      activeBufferSource.disconnect();
    } catch {
      // ignore
    }
    activeBufferSource = null;
  }

  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.onended = null;
      activeHtmlAudio.onerror = null;
      activeHtmlAudio.pause();
      activeHtmlAudio.src = '';
    } catch {
      // ignore
    }
    activeHtmlAudio = null;
  }

  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // ignore
    }
    activeObjectUrl = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

async function fetchStaticUrduFallbackWav(key: NamazAlertKey): Promise<ArrayBuffer | null> {
  const urStaticUrl = `/audio/namaz/${key}_ur.wav`;

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cachedResp = await caches.match(urStaticUrl);
      if (cachedResp && cachedResp.ok) {
        const buf = await cachedResp.arrayBuffer();
        if (buf.byteLength > 44) return buf;
      }
    } catch {
      // continue
    }
  }

  try {
    const resp = await fetch(urStaticUrl, { method: 'GET' });
    const contentType = resp.headers.get('content-type') || '';
    if (resp.ok && contentType.includes('audio')) {
      const buf = await resp.arrayBuffer();
      if (buf.byteLength > 44) return buf;
    }
  } catch {
    // ignore
  }

  return null;
}

async function fetchAndCacheApiWav(
  cacheKey: string,
  apiUrl: string,
  staticFallbackPrayer?: NamazAlertKey
): Promise<ArrayBuffer> {
  const memHit = wavBufferMemoryCache.get(cacheKey);
  if (memHit && memHit.byteLength > 44) {
    return memHit;
  }

  const inflight = pendingFetchMap.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const task = (async () => {
    // 1. Check CacheStorage for exact pure Urdu clip (works instantaneously offline)
    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cache = await caches.open(AUDIO_CACHE_NAME);
        const cachedResp = await cache.match(apiUrl);
        if (cachedResp && cachedResp.ok) {
          const buf = await cachedResp.arrayBuffer();
          if (buf.byteLength > 44) {
            wavBufferMemoryCache.set(cacheKey, buf);
            return buf;
          }
        }
      } catch {
        // ignore CacheStorage read errors
      }
    }

    // 2. Fetch generated warm human male WAV from server TTS proxy (with 1 clean retry on transient 5xx)
    const isOnline = typeof navigator === 'undefined' || navigator.onLine;
    if (isOnline && Date.now() >= serverTtsCooldownUntil) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const resp = await fetch(apiUrl, { method: 'GET' });
          if (resp.status === 429 || resp.status === 503) {
            serverTtsCooldownUntil = Date.now() + 15_000;
            break;
          }
          if (resp.ok) {
            const contentType = resp.headers.get('content-type') || '';
            if (contentType.includes('audio')) {
              const arrayBuffer = await resp.arrayBuffer();
              if (arrayBuffer.byteLength > 44) {
                wavBufferMemoryCache.set(cacheKey, arrayBuffer);
                if (typeof window !== 'undefined' && 'caches' in window) {
                  try {
                    const cache = await caches.open(AUDIO_CACHE_NAME);
                    await cache.put(
                      apiUrl,
                      new Response(arrayBuffer.slice(0), {
                        headers: { 'Content-Type': 'audio/wav' },
                      })
                    );
                  } catch {
                    // ignore CacheStorage quota errors
                  }
                }
                return arrayBuffer;
              }
            }
          }
        } catch {
          if (attempt === 0) {
            await new Promise((r) => window.setTimeout(r, 400));
            continue;
          }
        }
        break;
      }
    }

    // 3. Offline safeguard: play precached static Urdu WAV only if genuinely offline
    if (staticFallbackPrayer && typeof navigator !== 'undefined' && !navigator.onLine) {
      const staticFallback = await fetchStaticUrduFallbackWav(staticFallbackPrayer);
      if (staticFallback) {
        return staticFallback;
      }
    }

    throw new Error('NO_WAV_AVAILABLE');
  })();

  pendingFetchMap.set(cacheKey, task);
  try {
    return await task;
  } finally {
    pendingFetchMap.delete(cacheKey);
  }
}

function pickBestNaturalMaleVoice(
  voices: SpeechSynthesisVoice[],
  preferHindi: boolean
): SpeechSynthesisVoice | undefined {
  const primaryPrefix = preferHindi ? 'hi' : 'ur';
  const secondaryPrefix = preferHindi ? 'ur' : 'hi';

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    const lang = (v.lang || '').toLowerCase();
    const name = (v.name || '').toLowerCase();
    if (!lang.startsWith('ur') && !lang.startsWith('hi')) return -1;
    let score = lang.startsWith(primaryPrefix) ? 40 : lang.startsWith(secondaryPrefix) ? 25 : 0;
    if (/madhur|asad|salman|uzma|natural|neural|online|google|wavenet/.test(name)) score += 25;
    if (/male|madhur|asad|salman|ravi|hemant|prabhat|man/.test(name)) score += 20;
    if (/female|swara|gul|heera|kalpana|lekha/.test(name)) score -= 12;
    return score;
  };

  const ranked = voices
    .map((v) => ({ v, score: scoreVoice(v) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score);

  return ranked[0]?.v;
}

function splitSpeechChunks(text: string, maxLen = 220): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.split(/(?<=[۔।.!?؟])\s+/u);
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if (!s) continue;
    if ((current + ' ' + s).trim().length <= maxLen) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= maxLen) {
        current = s;
      } else {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [clean];
}

function speakUrduOnlyDeviceSynthesis(
  urduSpokenText: string,
  hindiFallbackSpokenText: string,
  token: number,
  onStatusChange?: (status: VoicePlaybackStatus) => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onStatusChange?.('error');
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    synth.resume();

    const speakNow = () => {
      if (token !== activePlaybackToken) return;

      const voices = synth.getVoices();
      const devanagariCount = (urduSpokenText.match(/[\u0900-\u097F]/g) || []).length;
      const urduCount = (urduSpokenText.match(/[\u0600-\u06FF]/g) || []).length;
      const preferHindi = devanagariCount > urduCount;

      const chosenVoice = pickBestNaturalMaleVoice(voices, preferHindi);
      if (!chosenVoice) {
        onStatusChange?.('error');
        return;
      }

      const isUrduChosen = chosenVoice.lang.toLowerCase().startsWith('ur');
      const textToSpeak = isUrduChosen ? urduSpokenText : hindiFallbackSpokenText;
      const chunks = splitSpeechChunks(textToSpeak);

      onStatusChange?.('fallback');
      const speakChunkAt = (idx: number) => {
        if (token !== activePlaybackToken) return;
        if (idx >= chunks.length) {
          onStatusChange?.('idle');
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[idx]);
        utterance.lang = chosenVoice.lang || (isUrduChosen ? 'ur-PK' : 'hi-IN');
        utterance.voice = chosenVoice;
        utterance.rate = 0.94;
        utterance.pitch = 0.94;
        utterance.volume = 1.0;

        utterance.onstart = () => {
          if (token === activePlaybackToken) {
            onStatusChange?.('fallback');
          }
        };
        utterance.onend = () => {
          if (token === activePlaybackToken) {
            speakChunkAt(idx + 1);
          }
        };
        utterance.onerror = () => {
          if (token === activePlaybackToken) {
            onStatusChange?.('error');
          }
        };

        synth.resume();
        synth.speak(utterance);
      };

      speakChunkAt(0);
    };

    const existingVoices = synth.getVoices();
    if (existingVoices.length > 0) {
      speakNow();
    } else {
      let spoken = false;
      const onVoicesChanged = () => {
        if (spoken) return;
        spoken = true;
        synth.removeEventListener?.('voiceschanged', onVoicesChanged);
        speakNow();
      };
      synth.addEventListener?.('voiceschanged', onVoicesChanged);
      window.setTimeout(() => {
        if (!spoken) {
          spoken = true;
          synth.removeEventListener?.('voiceschanged', onVoicesChanged);
          speakNow();
        }
      }, 220);
    }

    return true;
  } catch {
    onStatusChange?.('error');
    return false;
  }
}

async function playWavBuffer(
  wavBytes: ArrayBuffer,
  token: number,
  onStatusChange?: (status: VoicePlaybackStatus) => void
): Promise<boolean> {
  if (token !== activePlaybackToken) return false;

  const ctx = getOrCreateAudioContext();
  if (ctx) {
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (token !== activePlaybackToken) return false;

      const audioBuffer = await ctx.decodeAudioData(wavBytes.slice(0));
      if (token !== activePlaybackToken) return false;

      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      activeBufferSource = source;

      source.onended = () => {
        if (activeBufferSource === source) {
          activeBufferSource = null;
        }
        if (token === activePlaybackToken) {
          onStatusChange?.('idle');
        }
      };

      onStatusChange?.('playing');
      source.start(0);
      return true;
    } catch {
      // Fall through to HTMLAudioElement
    }
  }

  try {
    if (token !== activePlaybackToken) return false;
    const blob = new Blob([wavBytes], { type: 'audio/wav' });
    const objectUrl = URL.createObjectURL(blob);
    activeObjectUrl = objectUrl;

    const audio = new Audio(objectUrl);
    activeHtmlAudio = audio;
    audio.volume = 1.0;

    audio.onended = () => {
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
      }
      if (activeObjectUrl === objectUrl) {
        URL.revokeObjectURL(objectUrl);
        activeObjectUrl = null;
      }
      if (token === activePlaybackToken) {
        onStatusChange?.('idle');
      }
    };
    audio.onerror = () => {
      if (token === activePlaybackToken) {
        onStatusChange?.('error');
      }
    };

    await audio.play();
    if (token === activePlaybackToken) {
      onStatusChange?.('playing');
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays prayer-specific Fazilat + Hadith in warm natural human male Urdu voice.
 */
export async function speakPrayerFazilat(
  key: NamazAlertKey,
  _displayLanguage: Language = 'ur',
  _remainingMinutes?: number,
  onStatusChange?: (status: VoicePlaybackStatus) => void,
  dateOrDay: Date | number = new Date()
): Promise<void> {
  purgeLegacyAudioCachesOnce();
  stopPrayerVoice();
  const token = activePlaybackToken;

  unlockPrayerAudio();

  const { dayIndex, hadithId, text: urduSpokenText } = buildPureUrduPrayerFazilatScript(
    key,
    dateOrDay
  );
  const cacheKey = `fazilat_v5_${key}_${hadithId}_ur`;
  const apiUrl = `/api/namaz-voice?prayerKey=${encodeURIComponent(key)}&language=ur&day=${dayIndex}&v=5`;

  try {
    if (!wavBufferMemoryCache.has(cacheKey)) {
      onStatusChange?.('loading');
    }

    const wavPromise = fetchAndCacheApiWav(cacheKey, apiUrl, key);
    const timeoutPromise = new Promise<null>((resolve) => {
      window.setTimeout(() => resolve(null), 28000);
    });

    const wavBytes = await Promise.race([wavPromise, timeoutPromise]);
    if (token !== activePlaybackToken) return;

    if (wavBytes) {
      const played = await playWavBuffer(wavBytes, token, onStatusChange);
      if (played || token !== activePlaybackToken) return;
    }
  } catch {
    // Fall back to natural male device voice only if server WAV playback fails
  }

  if (token !== activePlaybackToken) return;

  const virtue = PRAYER_FAZILAT_VIRTUES[key];
  const { entry } = getDailyHadithForPrayer(key, dateOrDay);
  speakUrduOnlyDeviceSynthesis(
    urduSpokenText,
    `${virtue.hi.spoken} ${entry.hi.spoken}`,
    token,
    onStatusChange
  );
}

/**
 * Plays any Hadith from the Hadith Collection or Home Spotlight in a warm natural
 * human male voice (Urdu by default, or Hindi when display language is Hindi).
 */
export async function speakHadithUrdu(
  hadithId: string,
  onStatusChange?: (status: VoicePlaybackStatus) => void,
  language: Language = 'ur'
): Promise<void> {
  const entry = DAILY_HADITH_BANK.find((h) => h.id === hadithId);
  if (!entry) return;

  purgeLegacyAudioCachesOnce();
  stopPrayerVoice();
  const token = activePlaybackToken;
  unlockPrayerAudio();

  const voiceLang: 'ur' | 'hi' = language === 'hi' ? 'hi' : 'ur';
  const cacheKey = `hadith_v5_${entry.id}_${voiceLang}`;
  const apiUrl = `/api/namaz-voice?hadithId=${encodeURIComponent(entry.id)}&language=${voiceLang}&v=5`;

  try {
    if (!wavBufferMemoryCache.has(cacheKey)) {
      onStatusChange?.('loading');
    }

    const wavPromise = fetchAndCacheApiWav(cacheKey, apiUrl);
    const timeoutPromise = new Promise<null>((resolve) => {
      window.setTimeout(() => resolve(null), 28000);
    });

    const wavBytes = await Promise.race([wavPromise, timeoutPromise]);
    if (token !== activePlaybackToken) return;

    if (wavBytes) {
      const played = await playWavBuffer(wavBytes, token, onStatusChange);
      if (played || token !== activePlaybackToken) return;
    }
  } catch {
    // Fallback below
  }

  if (token !== activePlaybackToken) return;
  const urduSpoken = entry.ur.spoken.replace(/^نماز کا وقت قریب آ رہا ہے۔\s*/u, '').trim();
  const hindiSpoken = entry.hi.spoken.replace(/^नमाज़ का वक़्त क़रीब आ रहा है।\s*/u, '').trim();
  speakUrduOnlyDeviceSynthesis(
    voiceLang === 'hi' ? hindiSpoken : urduSpoken,
    hindiSpoken,
    token,
    onStatusChange
  );
}

/**
 * On-demand audio strategy: purges legacy robotic caches without firing silent background
 * TTS API requests that would exhaust user quota before tapping Play.
 */
export async function prewarmHadithVoices(_hadithIds: string[]): Promise<void> {
  purgeLegacyAudioCachesOnce();
}

export type UrduTtsStyle = 'news' | 'post' | 'dictionary' | 'book' | 'devotional' | 'hadith';

function hashTextKey(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

async function fetchAndCacheUrduTtsWav(
  text: string,
  style: UrduTtsStyle,
  language?: Language
): Promise<ArrayBuffer> {
  purgeLegacyAudioCachesOnce();
  const cleanText = text.replace(/\s+/g, ' ').trim().slice(0, 1200);
  const voiceLang = language === 'hi' ? 'hi' : language === 'ur' ? 'ur' : 'auto';
  const cacheKey = `human_v5_${voiceLang}_${style}_${hashTextKey(cleanText)}_${cleanText.length}`;
  const syntheticCacheUrl = `/api/urdu-tts?cacheKey=${encodeURIComponent(cacheKey)}`;

  const memHit = wavBufferMemoryCache.get(cacheKey);
  if (memHit && memHit.byteLength > 44) {
    return memHit;
  }

  const inflight = pendingFetchMap.get(cacheKey);
  if (inflight) {
    return inflight;
  }

  const task = (async () => {
    if (typeof window !== 'undefined' && 'caches' in window) {
      try {
        const cache = await caches.open(AUDIO_CACHE_NAME);
        const cachedResp = await cache.match(syntheticCacheUrl);
        if (cachedResp && cachedResp.ok) {
          const buf = await cachedResp.arrayBuffer();
          if (buf.byteLength > 44) {
            wavBufferMemoryCache.set(cacheKey, buf);
            return buf;
          }
        }
      } catch {
        // ignore CacheStorage read errors
      }
    }

    const isOnline = typeof navigator === 'undefined' || navigator.onLine;
    if (isOnline && Date.now() >= serverTtsCooldownUntil) {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const resp = await fetch('/api/urdu-tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: cleanText,
              style,
              language: voiceLang,
            }),
          });

          if (resp.status === 429 || resp.status === 503) {
            serverTtsCooldownUntil = Date.now() + 15_000;
            throw new Error(`TTS_STATUS_${resp.status}`);
          }

          if (resp.ok) {
            const contentType = resp.headers.get('content-type') || '';
            if (contentType.includes('audio')) {
              const arrayBuffer = await resp.arrayBuffer();
              if (arrayBuffer.byteLength > 44) {
                wavBufferMemoryCache.set(cacheKey, arrayBuffer);
                if (typeof window !== 'undefined' && 'caches' in window) {
                  try {
                    const cache = await caches.open(AUDIO_CACHE_NAME);
                    await cache.put(
                      syntheticCacheUrl,
                      new Response(arrayBuffer.slice(0), {
                        headers: { 'Content-Type': 'audio/wav' },
                      })
                    );
                  } catch {
                    // ignore CacheStorage quota errors
                  }
                }
                return arrayBuffer;
              }
            }
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          if (msg.startsWith('TTS_STATUS_')) {
            throw err;
          }
          if (attempt === 0) {
            await new Promise((r) => window.setTimeout(r, 400));
            continue;
          }
        }
        break;
      }
    }

    throw new Error('NO_URDU_TTS_WAV_AVAILABLE');
  })();

  pendingFetchMap.set(cacheKey, task);
  try {
    return await task;
  } finally {
    pendingFetchMap.delete(cacheKey);
  }
}

/**
 * Plays any Urdu / Hindi / Arabic passage across the entire app using the unified
 * warm natural human male voice (Gemini 3.8 Flash-Lite TTS primary) with 3-layer caching.
 */
export async function speakUrduMaleTts(
  text: string,
  style: UrduTtsStyle = 'book',
  fallbackText?: string,
  onStatusChange?: (status: VoicePlaybackStatus) => void,
  language?: Language
): Promise<void> {
  const cleanText = text.replace(/\s+/g, ' ').trim().slice(0, 1200);
  if (!cleanText) {
    onStatusChange?.('idle');
    return;
  }

  purgeLegacyAudioCachesOnce();
  stopPrayerVoice();
  const token = activePlaybackToken;
  unlockPrayerAudio();

  const voiceLang = language === 'hi' ? 'hi' : language === 'ur' ? 'ur' : 'auto';
  const cacheKey = `human_v5_${voiceLang}_${style}_${hashTextKey(cleanText)}_${cleanText.length}`;

  try {
    if (!wavBufferMemoryCache.has(cacheKey)) {
      onStatusChange?.('loading');
    }

    const wavPromise = fetchAndCacheUrduTtsWav(cleanText, style, language);
    const timeoutPromise = new Promise<null>((resolve) => {
      window.setTimeout(() => resolve(null), 28000);
    });

    const wavBytes = await Promise.race([wavPromise, timeoutPromise]);
    if (token !== activePlaybackToken) return;

    if (wavBytes) {
      const played = await playWavBuffer(wavBytes, token, onStatusChange);
      if (played || token !== activePlaybackToken) return;
    }
  } catch {
    // Fall back gracefully only if offline or server TTS temporarily unavailable
  }

  if (token !== activePlaybackToken) return;
  speakUrduOnlyDeviceSynthesis(
    cleanText,
    (fallbackText || cleanText).trim(),
    token,
    onStatusChange
  );
}

/**
 * Plays any custom Urdu/Hindi religious book passage (e.g. Fazail-e-Amaal chapters)
 * using the warm natural human male voice TTS service with graceful fallback.
 */
export function speakUrduPassage(
  urduText: string,
  hindiFallbackText: string,
  onStatusChange?: (status: VoicePlaybackStatus) => void,
  language?: Language
): void {
  void speakUrduMaleTts(urduText, 'book', hindiFallbackText, onStatusChange, language);
}

/**
 * Purges legacy audio caches without firing background network TTS requests so
 * full daily/minute TTS quota stays reserved for user-triggered audio playback.
 */
export async function warmAllPrayerVoicesForToday(_date: Date = new Date()): Promise<void> {
  purgeLegacyAudioCachesOnce();
}
