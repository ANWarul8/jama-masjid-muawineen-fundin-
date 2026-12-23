import { getEntryLinesUr } from './urduPoetryData';
import type { PoetryAudioStyle, UrduPoetryEntry } from './urduPoetryTypes';
import { masterPoetryWavBuffer } from './urduPoetryMastering';

const MAX_CACHE_ENTRIES = 80;
const SINGLE_CALL_CHAR_LIMIT = 680;
const STANZA_PAUSE_MS = 650;

const clientWavCache = new Map<string, ArrayBuffer>();

function getCacheKey(entryId: string, style: PoetryAudioStyle): string {
  return `v3_mushaira:${entryId}:${style}`;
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

interface WavPcmData {
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
  pcmBytes: Uint8Array;
}

/**
 * Safely extracts PCM format metadata and raw sample bytes from a RIFF/WAVE file.
 */
function parseWavPcm(arrayBuffer: ArrayBuffer): WavPcmData {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);

  const readFourCC = (offset: number) =>
    String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3]
    );

  if (
    arrayBuffer.byteLength < 44 ||
    readFourCC(0) !== 'RIFF' ||
    readFourCC(8) !== 'WAVE'
  ) {
    throw new Error('INVALID_WAV_FORMAT');
  }

  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= arrayBuffer.byteLength) {
    const chunkId = readFourCC(offset);
    const chunkSize = view.getUint32(offset + 4, true);
    const payloadStart = offset + 8;

    if (chunkId === 'fmt ' && chunkSize >= 16 && payloadStart + 16 <= arrayBuffer.byteLength) {
      numChannels = view.getUint16(payloadStart + 2, true);
      sampleRate = view.getUint32(payloadStart + 4, true);
      bitsPerSample = view.getUint16(payloadStart + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = payloadStart;
      dataSize = Math.min(chunkSize, arrayBuffer.byteLength - payloadStart);
      break;
    }

    offset = payloadStart + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0 || dataSize <= 0) {
    throw new Error('INVALID_WAV_DATA_CHUNK');
  }

  return {
    sampleRate,
    numChannels,
    bitsPerSample,
    pcmBytes: bytes.slice(dataOffset, dataOffset + dataSize),
  };
}

/**
 * Stitches multiple WAV buffers into one continuous RIFF/WAVE file, inserting
 * natural silent waqfa padding between stanzas for long poems.
 */
function stitchWavBuffers(
  items: Array<{ buffer: ArrayBuffer; pauseAfterMs: number }>
): Blob {
  if (items.length === 0) {
    throw new Error('NO_AUDIO_CHUNKS');
  }
  if (items.length === 1) {
    return new Blob([items[0].buffer], { type: 'audio/wav' });
  }

  const parsed = items.map((item) => ({
    ...parseWavPcm(item.buffer),
    pauseAfterMs: Math.max(0, item.pauseAfterMs),
  }));

  const { sampleRate, numChannels, bitsPerSample } = parsed[0];
  const bytesPerSampleFrame = Math.max(1, numChannels * (bitsPerSample / 8));
  const byteRate = sampleRate * bytesPerSampleFrame;

  const parts: Uint8Array[] = [];
  let totalPcmBytes = 0;

  for (let i = 0; i < parsed.length; i += 1) {
    const part = parsed[i];
    if (
      part.sampleRate !== sampleRate ||
      part.numChannels !== numChannels ||
      part.bitsPerSample !== bitsPerSample
    ) {
      throw new Error('WAV_FORMAT_MISMATCH');
    }

    parts.push(part.pcmBytes);
    totalPcmBytes += part.pcmBytes.byteLength;

    if (i < parsed.length - 1 && part.pauseAfterMs > 0) {
      const pauseFrames = Math.round((sampleRate * part.pauseAfterMs) / 1000);
      const silenceLen = pauseFrames * bytesPerSampleFrame;
      parts.push(new Uint8Array(silenceLen));
      totalPcmBytes += silenceLen;
    }
  }

  const out = new Uint8Array(44 + totalPcmBytes);
  const view = new DataView(out.buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      out[offset + i] = str.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + totalPcmBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, bytesPerSampleFrame, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, totalPcmBytes, true);

  let writeOffset = 44;
  for (const part of parts) {
    out.set(part, writeOffset);
    writeOffset += part.byteLength;
  }

  return new Blob([out.buffer], { type: 'audio/wav' });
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
  warmthEnabled = true,
  signal?: AbortSignal
): Promise<void> {
  const rawWav = await fetchPoetryWav(entry, style, signal);
  const finalWav = await masterPoetryWavBuffer(rawWav, warmthEnabled);
  const safePoet = entry.poetEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const styleLabel = style === 'tarannum' ? 'tarannum' : 'taht-ul-lafz';
  triggerWavDownload(finalWav, `${safePoet || 'urdu-kalam'}-${entry.id}-${styleLabel}.wav`);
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
