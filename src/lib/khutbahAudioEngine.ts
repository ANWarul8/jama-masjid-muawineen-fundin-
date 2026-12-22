import {
  KHUTBAH_SEGMENT_HEADINGS,
  splitKhutbahSegments,
  type KhutbahEntry,
  type KhutbahSegmentId,
} from './khutbatShaheedData';

export type KhutbahVoicePreset = 'haram_imam' | 'calm_teaching';
export type KhutbahAudioScope = 'segment' | 'full';

export interface KhutbahAudioChunk {
  id: string;
  text: string;
  segment: KhutbahSegmentId;
  pauseAfterMs: number;
}

const TARGET_CHUNK_CHARS = 520;
const MAX_CHUNK_CHARS = 760;

// In-memory client WAV cache keyed by preset + exact Arabic chunk text
const clientWavCache = new Map<string, ArrayBuffer>();
const MAX_CLIENT_CACHE_ITEMS = 64;

function putClientWavCache(key: string, buffer: ArrayBuffer): void {
  if (clientWavCache.has(key)) {
    clientWavCache.delete(key);
  } else if (clientWavCache.size >= MAX_CLIENT_CACHE_ITEMS) {
    const oldest = clientWavCache.keys().next().value;
    if (oldest) clientWavCache.delete(oldest);
  }
  clientWavCache.set(key, buffer);
}

function cleanSpokenArabic(input: string): string {
  return input
    .replace(/[۞═─]+/g, ' ')
    .replace(/ﷺ/g, ' صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits classical Arabic text on natural sentence/clause boundaries
 * so each TTS synthesis call preserves proper phrasing and Harkat cadence.
 */
function splitArabicIntoChunks(rawText: string): string[] {
  const cleaned = cleanSpokenArabic(rawText);
  if (!cleaned) return [];
  if (cleaned.length <= MAX_CHUNK_CHARS) return [cleaned];

  const clauses = cleaned
    .split(/(?<=[.!?؟۔؛،﴿﴾])\s+/u)
    .map((part) => part.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  const pushOversized = (segment: string) => {
    const words = segment.split(/\s+/);
    let buf = '';
    for (const word of words) {
      const candidate = buf ? `${buf} ${word}` : word;
      if (candidate.length > MAX_CHUNK_CHARS && buf) {
        chunks.push(buf);
        buf = word;
      } else {
        buf = candidate;
      }
    }
    if (buf) chunks.push(buf);
  };

  for (const clause of clauses) {
    if (clause.length > MAX_CHUNK_CHARS) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushOversized(clause);
      continue;
    }

    const candidate = current ? `${current} ${clause}` : clause;
    if (candidate.length <= TARGET_CHUNK_CHARS) {
      current = candidate;
    } else if (candidate.length <= MAX_CHUNK_CHARS && current.length < 240) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = clause;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function buildSegmentChunks(
  entryId: string,
  segment: KhutbahSegmentId,
  texts: string[],
  trailingPauseMs: number
): KhutbahAudioChunk[] {
  const rawChunks: string[] = [];
  for (const text of texts) {
    rawChunks.push(...splitArabicIntoChunks(text));
  }
  return rawChunks.map((text, idx) => ({
    id: `${entryId}-${segment}-${idx}`,
    text,
    segment,
    pauseAfterMs: idx === rawChunks.length - 1 ? trailingPauseMs : 280,
  }));
}

export function buildKhutbahAudioPlan(
  entry: KhutbahEntry,
  activeSegment: KhutbahSegmentId,
  scope: KhutbahAudioScope
): KhutbahAudioChunk[] {
  const { firstSections, secondSections } = splitKhutbahSegments(entry);
  const hasSecond = secondSections.length > 0;

  const firstTexts = [
    'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ',
    ...firstSections.map((sec) => sec.arabic),
  ];

  if (scope === 'full' && hasSecond) {
    const secondTexts = [
      KHUTBAH_SEGMENT_HEADINGS.thaniya.ar,
      ...secondSections.map((sec) => sec.arabic),
    ];
    return [
      // Dignified 1.2s Mimbar sit-pause (Jalsah) between First & Second Khutbah
      ...buildSegmentChunks(entry.id, 'ula', firstTexts, 1200),
      ...buildSegmentChunks(entry.id, 'thaniya', secondTexts, 0),
    ];
  }

  if (hasSecond && activeSegment === 'thaniya') {
    const secondTexts = [
      KHUTBAH_SEGMENT_HEADINGS.thaniya.ar,
      ...secondSections.map((sec) => sec.arabic),
    ];
    return buildSegmentChunks(entry.id, 'thaniya', secondTexts, 0);
  }

  return buildSegmentChunks(entry.id, 'ula', firstTexts, 0);
}

export async function fetchKhutbahChunkWav(
  text: string,
  preset: KhutbahVoicePreset,
  signal?: AbortSignal
): Promise<ArrayBuffer> {
  const cacheKey = `${preset}::${text}`;
  const cached = clientWavCache.get(cacheKey);
  if (cached) {
    return cached.slice(0);
  }

  const response = await fetch('/api/khutbah-tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, preset }),
    signal,
  });

  if (!response.ok) {
    let errCode = `HTTP_${response.status}`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) errCode = payload.error;
    } catch {
      // ignore JSON parse error
    }
    throw new Error(errCode);
  }

  const arrayBuffer = await response.arrayBuffer();
  if (arrayBuffer.byteLength <= 44) {
    throw new Error('EMPTY_AUDIO_RESPONSE');
  }

  putClientWavCache(cacheKey, arrayBuffer);
  return arrayBuffer.slice(0);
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
 * Stitches multiple WAV buffers into one continuous standard RIFF/WAVE file,
 * inserting exact silent PCM padding between segments (e.g. Mimbar sit-pause).
 */
export function stitchWavBuffers(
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
  view.setUint32(16, 16, true); // PCM subchunk size
  view.setUint16(20, 1, true); // Linear PCM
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

export function getKhutbahTtsErrorMessage(
  errCode: string,
  language: 'ur' | 'hi' | 'en'
): string {
  if (errCode === 'GEMINI_API_KEY_NOT_CONFIGURED' || errCode === 'API_KEY_INVALID') {
    return language === 'ur'
      ? 'آڈیو سروس کی API کلید ترتیب نہیں ہے۔ Settings > Secrets چیک کریں۔'
      : language === 'hi'
        ? 'ऑडियो सेवा की API कुंजी सेट नहीं है। Settings > Secrets जाँचें।'
        : 'Audio synthesis key is missing or invalid. Please check Settings > Secrets.';
  }
  if (errCode === 'QUOTA_COOLDOWN' || errCode === 'RATE_LIMITED' || errCode === 'HTTP_429') {
    return language === 'ur'
      ? 'اس وقت آڈیو درخواستوں کی حد پوری ہو گئی ہے۔ چند سیکنڈ بعد دوبارہ کوشش کریں۔'
      : language === 'hi'
        ? 'अभी ऑडियो सीमा पूरी हो गई है। कुछ सेकंड बाद फिर प्रयास करें।'
        : 'Audio rate limit reached. Please wait a few seconds and try again.';
  }
  return language === 'ur'
    ? 'آڈیو تیار کرنے میں مسئلہ پیش آیا۔ دوبارہ کوشش کریں۔'
    : language === 'hi'
      ? 'ऑडियो तैयार करने में समस्या आई। कृपया पुनः प्रयास करें।'
      : 'Could not synthesize Khutbah audio right now. Please try again.';
}
