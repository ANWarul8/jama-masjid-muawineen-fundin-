import { getEntryLinesUr } from './urduPoetryData';
import type { PoetryAudioStyle, UrduPoetryEntry } from './urduPoetryTypes';
import { stitchWavBuffers } from './khutbahAudioEngine';

const MAX_CACHE_ENTRIES = 80;
const SINGLE_CALL_CHAR_LIMIT = 680;
const STANZA_PAUSE_MS = 550;

const clientWavCache = new Map<string, ArrayBuffer>();

function getCacheKey(entryId: string, style: PoetryAudioStyle): string {
  return `${entryId}:${style}`;
}

function setCachedWav(key: string, buf: ArrayBuffer): void {
  if (clientWavCache.has(key)) {
    clientWavCache.delete(key);
  }
  clientWavCache.set(key, buf);
  if (clientWavCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = clientWavCache.keys().next().value;
    if (oldestKey) clientWavCache.delete(oldestKey);
  }
}

export function formatPoetryForSpeech(entry: UrduPoetryEntry): string {
  return getEntryLinesUr(entry)
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

/**
 * Splits a long poem cleanly on couplet/line boundaries so every synthesis call
 * remains expressive, unhurried, and under the optimal TTS window.
 */
function splitPoetryIntoStanzaChunks(entry: UrduPoetryEntry): string[] {
  const lines = getEntryLinesUr(entry)
    .map((l) => l.trim())
    .filter(Boolean);
  const fullText = lines.join('\n');
  if (fullText.length <= SINGLE_CALL_CHAR_LIMIT) {
    return [fullText];
  }

  const chunks: string[] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (let i = 0; i < lines.length; i += 2) {
    const couplet = lines.slice(i, i + 2);
    const coupletText = couplet.join('\n');
    const addition = coupletText.length + (current.length > 0 ? 1 : 0);

    // Keep 2–4 lines per stanza chunk (or start a fresh chunk if over limit)
    if (current.length >= 4 || (currentLen + addition > SINGLE_CALL_CHAR_LIMIT && current.length > 0)) {
      chunks.push(current.join('\n'));
      current = [...couplet];
      currentLen = coupletText.length;
    } else {
      current.push(...couplet);
      currentLen += addition;
    }
  }

  if (current.length > 0) {
    chunks.push(current.join('\n'));
  }

  return chunks;
}

async function fetchSinglePoetryChunk(
  text: string,
  style: PoetryAudioStyle,
  signal?: AbortSignal
): Promise<ArrayBuffer> {
  const response = await fetch('/api/poetry-tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      preset: style,
    }),
    signal,
  });

  if (!response.ok) {
    let errorCode = `HTTP_${response.status}`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) errorCode = payload.error;
    } catch {
      // leave default status code
    }
    throw new Error(errorCode);
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength <= 44) {
    throw new Error('EMPTY_AUDIO_RESPONSE');
  }
  return buffer;
}

export async function fetchPoetryWav(
  entry: UrduPoetryEntry,
  style: PoetryAudioStyle,
  signal?: AbortSignal
): Promise<ArrayBuffer> {
  const key = getCacheKey(entry.id, style);
  const cached = clientWavCache.get(key);
  if (cached) {
    return cached.slice(0);
  }

  const chunks = splitPoetryIntoStanzaChunks(entry);

  let finalBuffer: ArrayBuffer;
  if (chunks.length <= 1) {
    finalBuffer = await fetchSinglePoetryChunk(chunks[0] || formatPoetryForSpeech(entry), style, signal);
  } else {
    const wavParts: Array<{ buffer: ArrayBuffer; pauseAfterMs: number }> = [];
    for (let i = 0; i < chunks.length; i += 1) {
      const chunkWav = await fetchSinglePoetryChunk(chunks[i], style, signal);
      wavParts.push({
        buffer: chunkWav,
        pauseAfterMs: i < chunks.length - 1 ? STANZA_PAUSE_MS : 0,
      });
    }
    const stitchedBlob = stitchWavBuffers(wavParts);
    finalBuffer = await stitchedBlob.arrayBuffer();
  }

  setCachedWav(key, finalBuffer.slice(0));
  return finalBuffer;
}

export function triggerWavDownload(buffer: ArrayBuffer, filename: string): void {
  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadPoetryWav(
  entry: UrduPoetryEntry,
  style: PoetryAudioStyle,
  signal?: AbortSignal
): Promise<void> {
  const wavBuffer = await fetchPoetryWav(entry, style, signal);
  const safePoet = entry.poetEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const styleLabel = style === 'tarannum' ? 'tarannum' : 'taht-ul-lafz';
  triggerWavDownload(wavBuffer, `${safePoet || 'urdu-kalam'}-${entry.id}-${styleLabel}.wav`);
}

export function getPoetryTtsErrorMessage(
  errCode: string,
  language: 'ur' | 'hi' | 'en'
): string {
  const normalized = (errCode || '').toUpperCase();
  if (normalized.includes('FREE_TIER_DAILY_QUOTA')) {
    return language === 'ur'
      ? 'آج کی مفت اسٹوڈیو آواز کی حد (10/دن فی ماڈل) مکمل ہو گئی ہے۔ لامحدود ریکارڈنگ کے لیے Settings > Secrets میں بلنگ والی API کلید لگائیں، یا نیچے براؤزر اُردو آواز سے ابھی سنیں۔'
      : language === 'hi'
        ? 'आज की फ़्री स्टूडियो आवाज़ लिमिट (10/दिन प्रति मॉडल) पूरी हो गई है। अनलिमिटेड आवाज़ के लिए Settings > Secrets में बिलिंग वाली API की जोड़ें, या नीचे ब्राउज़र उर्दू आवाज़ से अभी सुनें।'
        : 'Today’s free studio voice quota (10/day per model) is exhausted. Add a billing-enabled API key in Settings > Secrets for unlimited audio, or play now with Browser Urdu Voice below.';
  }
  if (normalized.includes('RATE_LIMITED') || normalized.includes('QUOTA_COOLDOWN')) {
    return language === 'ur'
      ? 'آڈیو سروس ابھی مصروف ہے، چند سیکنڈ بعد دوبارہ کوشش کریں یا براؤزر اُردو آواز استعمال کریں۔'
      : language === 'hi'
        ? 'ऑडियो सेवा अभी व्यस्त है, कुछ सेकंड बाद फिर कोशिश करें या ब्राउज़र उर्दू आवाज़ चलाएँ।'
        : 'Audio service is busy right now. Retry shortly or use Browser Urdu Voice.';
  }
  if (normalized.includes('GEMINI_API_KEY_NOT_CONFIGURED')) {
    return language === 'ur'
      ? 'آڈیو تیار کرنے کے لیے سرور کلید دستیاب نہیں ہے۔'
      : language === 'hi'
        ? 'ऑडियो बनाने के लिए सर्वर कुंजी उपलब्ध नहीं है।'
        : 'Audio synthesis service is not configured on the server.';
  }
  if (normalized.includes('API_KEY_INVALID') || normalized.includes('403')) {
    return language === 'ur'
      ? 'آڈیو سروس تک رسائی کی اجازت نہیں ملی۔'
      : language === 'hi'
        ? 'ऑडियो सेवा तक पहुँचने की अनुमति नहीं मिली।'
        : 'Audio service permission was denied.';
  }
  return language === 'ur'
    ? 'اس کلام کی آواز لوڈ نہیں ہو سکی، براہِ کرم دوبارہ کوشش کریں۔'
    : language === 'hi'
      ? 'इस कलाम का ऑडियो लोड नहीं हो सका, कृपया फिर कोशिश करें।'
      : 'Could not load audio for this poem. Please try again.';
}
