import type { PoetryAudioStyle } from './urduPoetryData';
import type { PoetryVideoAspectRatio, PoetryVideoItem } from './urduPoetryVideoCatalog';
import {
  drawVideoCenterWatermark,
  drawVideoCornerLogo,
  preloadBrandLogoImage,
} from './brandWatermark';
import {
  buildMushairaVoiceChain,
  detectSpeechWindows,
  startMehfilAmbienceBed,
} from './urduPoetryMastering';

export interface WordTiming {
  word: string;
  startSec: number;
  endSec: number;
}

export interface LineTiming {
  text: string;
  words: WordTiming[];
  startSec: number;
  endSec: number;
}

export interface PreparedVideoSegment {
  stanzaIndex: number;
  stanzaLines: [string, string];
  lines: LineTiming[];
  startSec: number; // Position in overall video timeline
  speechStartSec: number;
  speechEndSec: number;
  endSec: number; // Includes visual hold before next couplet
}

export interface PreparedPoetryVideo {
  video: PoetryVideoItem;
  style: PoetryAudioStyle;
  fullAudioBuffer: AudioBuffer | null; // null when using explicit browser SpeechSynthesis backup
  sourceMode: 'studio' | 'browser';
  segments: PreparedVideoSegment[];
  introEndSec: number;
  outroStartSec: number;
  totalDurationSec: number;
}

export interface VideoExportProgress {
  phase: 'audio' | 'recording' | 'finalizing';
  percent: number;
  currentSec: number;
  totalSec: number;
  completedSegments: number;
  totalSegments: number;
}

export interface VideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  fileName: string;
  durationSec: number;
}

export const VIDEO_INTRO_SEC = 2.8;
export const VIDEO_OUTRO_SEC = 3.0;
export const VIDEO_VERSE_PAUSE_SEC = 1.65;

const URDU_FONT_FAMILY = '"Jameel Noori Nastaleeq", "Noto Nastaliq Urdu", "Amiri", serif';
const LATIN_FONT_FAMILY = '"Plus Jakarta Sans", system-ui, sans-serif';

const MAX_POEM_CACHE_ENTRIES = 60;
const poemWavCache = new Map<string, ArrayBuffer>();

function getPoemCacheKey(videoId: string, style: PoetryAudioStyle): string {
  return `v3_mushaira_full:${videoId}:${style}`;
}

function setCachedPoemWav(key: string, buf: ArrayBuffer): void {
  if (poemWavCache.has(key)) {
    poemWavCache.delete(key);
  }
  poemWavCache.set(key, buf);
  if (poemWavCache.size > MAX_POEM_CACHE_ENTRIES) {
    const oldestKey = poemWavCache.keys().next().value;
    if (oldestKey) poemWavCache.delete(oldestKey);
  }
}

/**
 * Fetches the ENTIRE 8–10 line Nazm in ONE single /api/poetry-tts request:
 * 4x less quota usage, faster startup, and one seamless emotional voice arc.
 */
async function fetchFullPoemWav(
  video: PoetryVideoItem,
  style: PoetryAudioStyle,
  signal?: AbortSignal
): Promise<ArrayBuffer> {
  const key = getPoemCacheKey(video.id, style);
  const cached = poemWavCache.get(key);
  if (cached) {
    return cached.slice(0);
  }

  const text = video.stanzas
    .map(([l1, l2]) => `${l1.trim()}\n${l2.trim()}`)
    .join('\n\n');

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
      // keep default HTTP status code
    }
    throw new Error(errorCode);
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength <= 44) {
    throw new Error('EMPTY_AUDIO_RESPONSE');
  }
  setCachedPoemWav(key, buffer.slice(0));
  return buffer;
}

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  phase: number;
  alpha: number;
}

const STAR_PARTICLES: StarParticle[] = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73 + 17) % 100) / 100,
  y: ((i * 41 + 9) % 100) / 100,
  radius: 1 + ((i * 19) % 24) / 12,
  speedY: 0.006 + ((i * 11) % 14) / 1000,
  phase: (i * 1.37) % (Math.PI * 2),
  alpha: 0.16 + ((i * 29) % 50) / 100,
}));

export async function ensureNastaleeqFontLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        document.fonts.load('400 42px "Jameel Noori Nastaleeq"'),
        document.fonts.load('700 54px "Jameel Noori Nastaleeq"'),
        preloadBrandLogoImage(),
      ]),
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]);
  } catch {
    // Proceed cleanly with fallback serif if font load rejects
  }
}

export function getCanvasDimensions(aspect: PoetryVideoAspectRatio): {
  width: number;
  height: number;
} {
  return aspect === '9:16'
    ? { width: 720, height: 1280 }
    : { width: 1280, height: 720 };
}

/**
 * Builds word-by-word and stanza-by-stanza timings across the full poem's
 * single AudioBuffer using real PCM speech energy boundaries.
 */
function buildPoemSegmentsFromAudioBuffer(
  video: PoetryVideoItem,
  audioBuffer: AudioBuffer,
  speechStartBaseSec: number
): PreparedVideoSegment[] {
  const duration = Math.max(2.0, audioBuffer.duration);
  const channelData = audioBuffer.getChannelData(0);
  const sampleRate = audioBuffer.sampleRate;
  const frameLen = Math.max(256, Math.floor(sampleRate * 0.04)); // 40ms frames
  const frameCount = Math.floor(channelData.length / frameLen);

  const rms: number[] = new Array(Math.max(1, frameCount)).fill(0);
  let peakRms = 0;
  for (let f = 0; f < frameCount; f += 1) {
    let sumSq = 0;
    const base = f * frameLen;
    for (let s = 0; s < frameLen; s += 1) {
      const val = channelData[base + s];
      sumSq += val * val;
    }
    const valRms = Math.sqrt(sumSq / frameLen);
    rms[f] = valRms;
    if (valRms > peakRms) peakRms = valRms;
  }

  const threshold = Math.max(0.008, peakRms * 0.07);
  let firstActive = 0;
  while (firstActive < rms.length - 1 && rms[firstActive] < threshold) firstActive += 1;
  let lastActive = rms.length - 1;
  while (lastActive > firstActive && rms[lastActive] < threshold) lastActive -= 1;

  const activeStart = (firstActive * frameLen) / sampleRate;
  const activeEnd = Math.min(duration, ((lastActive + 1) * frameLen) / sampleRate);
  const activeSpan = Math.max(duration * 0.72, activeEnd - activeStart);

  interface TokenInfo {
    stanzaIdx: number;
    lineIdx: number;
    word: string;
    weight: number;
  }
  const tokens: TokenInfo[] = [];

  video.stanzas.forEach(([l1, l2], stanzaIdx) => {
    const pair = [l1.trim(), l2.trim()];
    pair.forEach((line, lineIdx) => {
      const words = line.split(/\s+/).filter(Boolean);
      words.forEach((word, wIdx) => {
        const cleanLen = Math.max(1.5, word.replace(/[،۔!?؛:"'()]/g, '').length);
        let weight = cleanLen + 1.5;
        if (/[،؛]/.test(word)) weight += 2.2;
        if (/[۔!?]/.test(word)) weight += 3.2;
        // Natural breath pause at end of misra 1
        if (wIdx === words.length - 1 && lineIdx === 0) weight += 4.8;
        // Longer emotional waqfa pause between couplet stanzas
        if (wIdx === words.length - 1 && lineIdx === 1 && stanzaIdx < video.stanzas.length - 1) {
          weight += 9.5;
        }
        tokens.push({ stanzaIdx, lineIdx, word, weight });
      });
    });
  });

  const totalWeight = tokens.reduce((sum, t) => sum + t.weight, 0) || 1;
  let cursor = speechStartBaseSec + activeStart;

  const stanzaLinesMap: LineTiming[][] = video.stanzas.map(([l1, l2]) => [
    { text: l1.trim(), words: [], startSec: 0, endSec: 0 },
    { text: l2.trim(), words: [], startSec: 0, endSec: 0 },
  ]);

  for (const token of tokens) {
    const tokDur = (token.weight / totalWeight) * activeSpan;
    const startSec = cursor;
    const endSec = cursor + tokDur;
    cursor = endSec;
    stanzaLinesMap[token.stanzaIdx][token.lineIdx].words.push({
      word: token.word,
      startSec,
      endSec,
    });
  }

  const segments: PreparedVideoSegment[] = [];
  for (let s = 0; s < video.stanzas.length; s += 1) {
    const lines = stanzaLinesMap[s];
    for (const ln of lines) {
      if (ln.words.length > 0) {
        ln.startSec = ln.words[0].startSec;
        ln.endSec = ln.words[ln.words.length - 1].endSec;
      } else {
        ln.startSec = speechStartBaseSec;
        ln.endSec = speechStartBaseSec + duration;
      }
    }
    const speechStartSec = lines[0].startSec;
    const speechEndSec = lines[1].endSec;
    const startSec = s === 0 ? speechStartBaseSec : segments[s - 1].endSec;
    const endSec =
      s === video.stanzas.length - 1
        ? speechStartBaseSec + duration + 0.55
        : speechEndSec;

    segments.push({
      stanzaIndex: s,
      stanzaLines: video.stanzas[s],
      lines,
      startSec,
      speechStartSec,
      speechEndSec,
      endSec,
    });
  }

  return segments;
}

export async function preparePoetryVideo(
  video: PoetryVideoItem,
  style: PoetryAudioStyle,
  audioCtx: AudioContext,
  options?: {
    signal?: AbortSignal;
    onSegmentReady?: (done: number, total: number) => void;
  }
): Promise<PreparedPoetryVideo> {
  await ensureNastaleeqFontLoaded();
  if (options?.signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // Single seamless API request for the whole 8–10 line Nazm (4x quota savings!)
  const wavBytes = await fetchFullPoemWav(video, style, options?.signal);
  const fullAudioBuffer = await audioCtx.decodeAudioData(wavBytes.slice(0));

  const segments = buildPoemSegmentsFromAudioBuffer(video, fullAudioBuffer, VIDEO_INTRO_SEC);
  const outroStartSec = segments[segments.length - 1]?.endSec ?? VIDEO_INTRO_SEC + fullAudioBuffer.duration;
  const totalDurationSec = outroStartSec + VIDEO_OUTRO_SEC;

  options?.onSegmentReady?.(video.stanzas.length, video.stanzas.length);

  return {
    video,
    style,
    fullAudioBuffer,
    sourceMode: 'studio',
    segments,
    introEndSec: VIDEO_INTRO_SEC,
    outroStartSec,
    totalDurationSec,
  };
}

/**
 * Picks the best available Urdu or Hindi browser SpeechSynthesis voice for the
 * explicit offline/quota-exhausted backup player.
 */
export function selectBestBrowserUrduVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const exactUrdu = voices.find((v) => /^ur(-|_|$)/i.test(v.lang));
  if (exactUrdu) return exactUrdu;
  const nameUrdu = voices.find((v) => /urdu/i.test(v.name));
  if (nameUrdu) return nameUrdu;
  const exactHindi = voices.find((v) => /^hi(-|_|$)/i.test(v.lang));
  if (exactHindi) return exactHindi;
  const southAsian = voices.find((v) => /en-IN/i.test(v.lang));
  return southAsian || null;
}

/**
 * Builds a calm timed timeline for explicit Browser SpeechSynthesis playback
 * when the Gemini Free Tier daily TTS cap (10/day) is temporarily reached.
 */
export function buildBrowserSpeechTimeline(
  video: PoetryVideoItem,
  style: PoetryAudioStyle
): PreparedPoetryVideo {
  const segments: PreparedVideoSegment[] = [];
  let cursor = VIDEO_INTRO_SEC;

  video.stanzas.forEach((stanzaLines, sIdx) => {
    const startSec = cursor;
    const lines: LineTiming[] = stanzaLines.map((rawLine, lIdx) => {
      const clean = rawLine.trim();
      const words = clean.split(/\s+/).filter(Boolean);
      const lineStart = cursor;
      const wordTimings: WordTiming[] = words.map((word) => {
        const dur = Math.max(0.45, Math.min(1.15, word.length * 0.14 + 0.25));
        const ws = cursor;
        cursor += dur;
        return { word, startSec: ws, endSec: cursor };
      });
      if (lIdx === 0) cursor += 0.65;
      return {
        text: clean,
        words: wordTimings,
        startSec: lineStart,
        endSec: cursor,
      };
    });

    const speechEndSec = cursor;
    const isLast = sIdx === video.stanzas.length - 1;
    cursor += isLast ? 0.65 : VIDEO_VERSE_PAUSE_SEC;

    segments.push({
      stanzaIndex: sIdx,
      stanzaLines,
      lines,
      startSec,
      speechStartSec: lines[0].startSec,
      speechEndSec,
      endSec: cursor,
    });
  });

  const outroStartSec = cursor;
  return {
    video,
    style,
    fullAudioBuffer: null,
    sourceMode: 'browser',
    segments,
    introEndSec: VIDEO_INTRO_SEC,
    outroStartSec,
    totalDurationSec: outroStartSec + VIDEO_OUTRO_SEC,
  };
}

/**
 * Draws the Islamic geometric octagonal corner filigree in antique gold.
 */
function drawCornerFiligree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotX: number,
  rotY: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rotX, rotY);
  ctx.strokeStyle = 'rgba(229, 193, 104, 0.55)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, size * 0.95);
  ctx.lineTo(0, size * 0.14);
  ctx.quadraticCurveTo(0, 0, size * 0.14, 0);
  ctx.lineTo(size * 0.95, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(size * 0.22, size * 0.22, size * 0.11, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243, 221, 160, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(size * 0.08, size * 0.42);
  ctx.lineTo(size * 0.42, size * 0.08);
  ctx.strokeStyle = 'rgba(229, 193, 104, 0.35)';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a soft luminous crescent moon with subtle ambient breathing halo.
 */
function drawCrescentMoon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  timeSec: number
): void {
  const pulse = 0.88 + Math.sin(timeSec * 1.1) * 0.12;

  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 3.1);
  halo.addColorStop(0, `rgba(243, 221, 160, ${0.24 * pulse})`);
  halo.addColorStop(0.5, `rgba(229, 193, 104, ${0.08 * pulse})`);
  halo.addColorStop(1, 'rgba(4, 35, 26, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 3.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(243, 221, 160, 0.92)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + radius * 0.36, cy - radius * 0.18, radius * 0.86, 0, Math.PI * 2);
  ctx.fillStyle = '#05291E';
  ctx.fill();

  const starX = cx + radius * 0.62;
  const starY = cy - radius * 0.56;
  const starR = radius * 0.16;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? starR : starR * 0.42;
    const px = starX + Math.cos(angle) * r;
    const py = starY + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = `rgba(243, 221, 160, ${0.75 + pulse * 0.25})`;
  ctx.fill();

  ctx.restore();
}

/**
 * Draws an audio-reactive minimalist antique-gold waveform at the bottom.
 */
function drawWaveformBar(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  width: number,
  timeSec: number,
  audioLevel: number,
  isSpeaking: boolean
): void {
  const barCount = 29;
  const gap = width / barCount;
  ctx.save();
  for (let i = 0; i < barCount; i += 1) {
    const norm = (i - (barCount - 1) / 2) / ((barCount - 1) / 2);
    const bell = Math.max(0.12, 1 - norm * norm);
    const wave = isSpeaking
      ? 0.25 + 0.75 * Math.abs(Math.sin(timeSec * 8.5 + i * 0.62)) * (0.45 + audioLevel * 1.1)
      : 0.12 + 0.08 * Math.abs(Math.sin(timeSec * 1.8 + i * 0.4));
    const barH = Math.max(3, Math.min(34, wave * bell * 34));
    const bx = centerX - width / 2 + i * gap + gap * 0.25;
    const bw = Math.max(2, gap * 0.44);

    ctx.fillStyle = isSpeaking
      ? `rgba(229, 193, 104, ${0.42 + bell * 0.5})`
      : 'rgba(229, 193, 104, 0.24)';
    ctx.beginPath();
    ctx.roundRect(bx, y - barH / 2, bw, barH, 3);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Wraps an array of Urdu word timings cleanly across visual lines if a misra
 * exceeds `maxWidth`, preserving word-by-word timestamps.
 */
function wrapLineWords(
  ctx: CanvasRenderingContext2D,
  words: WordTiming[],
  maxWidth: number
): WordTiming[][] {
  if (words.length === 0) return [];
  const spaceW = ctx.measureText(' ').width;
  const rows: WordTiming[][] = [];
  let current: WordTiming[] = [];
  let rowWidth = 0;

  for (const w of words) {
    const wWidth = ctx.measureText(w.word).width;
    const added = current.length === 0 ? wWidth : spaceW + wWidth;
    if (current.length > 0 && rowWidth + added > maxWidth) {
      rows.push(current);
      current = [w];
      rowWidth = wWidth;
    } else {
      current.push(w);
      rowWidth += added;
    }
  }
  if (current.length > 0) rows.push(current);
  return rows;
}

/**
 * Draws a single visual row of Urdu words in crisp Jameel Noori Nastaleeq RTL
 * with smooth word-by-word antique-gold highlight synced to the current timestamp.
 */
function drawSyncedUrduRow(
  ctx: CanvasRenderingContext2D,
  row: WordTiming[],
  centerX: number,
  y: number,
  currentSec: number
): void {
  const spaceW = ctx.measureText(' ').width * 1.15;
  const widths = row.map((item) => ctx.measureText(item.word).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + spaceW * Math.max(0, row.length - 1);

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  let cursorX = centerX + totalWidth / 2;

  for (let i = 0; i < row.length; i += 1) {
    const item = row[i];
    const w = widths[i];

    const isActive = currentSec >= item.startSec && currentSec <= item.endSec;
    const isPast = currentSec > item.endSec;

    if (isActive) {
      ctx.shadowColor = 'rgba(229, 193, 104, 0.85)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#F7DF8D';
    } else if (isPast) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#F8FAFC';
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = 'rgba(203, 213, 225, 0.44)';
    }

    ctx.fillText(item.word, cursorX, y);
    cursorX -= w + spaceW;
  }

  ctx.restore();
}

export interface RenderFrameParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  aspect: PoetryVideoAspectRatio;
  video: PoetryVideoItem;
  prepared: PreparedPoetryVideo | null;
  currentSec: number;
  totalSec: number;
  audioLevel: number;
  style: PoetryAudioStyle;
}

/**
 * Main deterministic canvas frame renderer for both live preview AND
 * MediaRecorder video export. Renders each exclusive 2-line couplet as a
 * calm cinematic scene with Jameel Noori Nastaleeq word sync and preserved
 * Muawineen Unified Hub watermark + official app logo.
 */
export function renderPoetryVideoFrame(params: RenderFrameParams): void {
  const { ctx, width, height, aspect, video, prepared, currentSec, totalSec, audioLevel, style } =
    params;

  const isPortrait = aspect === '9:16';

  // 1. Deep Emerald Night Gradient Background
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * (isPortrait ? 0.24 : 0.22),
    width * 0.05,
    width * 0.5,
    height * 0.52,
    Math.max(width, height) * 0.85
  );
  bg.addColorStop(0, '#0B4A37');
  bg.addColorStop(0.45, '#052E22');
  bg.addColorStop(1, '#021610');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Soft Crescent Moon + Ambient Halo
  drawCrescentMoon(
    ctx,
    width * (isPortrait ? 0.78 : 0.86),
    height * (isPortrait ? 0.12 : 0.17),
    isPortrait ? 42 : 36,
    currentSec
  );

  // 3. Drifting Golden Stardust Particles
  ctx.save();
  for (const p of STAR_PARTICLES) {
    const py = (((p.y - currentSec * p.speedY) % 1) + 1) % 1;
    const twinkle = 0.55 + Math.sin(currentSec * 1.9 + p.phase) * 0.45;
    ctx.fillStyle = `rgba(243, 221, 160, ${p.alpha * twinkle})`;
    ctx.beginPath();
    ctx.arc(p.x * width, py * height, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Refined Double Islamic Frame & Corner Filigree
  const pad = isPortrait ? 30 : 28;
  ctx.save();
  ctx.strokeStyle = 'rgba(229, 193, 104, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.strokeStyle = 'rgba(229, 193, 104, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad + 10, pad + 10, width - (pad + 10) * 2, height - (pad + 10) * 2);
  ctx.restore();

  const filSize = isPortrait ? 48 : 42;
  drawCornerFiligree(ctx, pad, pad, filSize, 1, 1);
  drawCornerFiligree(ctx, width - pad, pad, filSize, -1, 1);
  drawCornerFiligree(ctx, pad, height - pad, filSize, 1, -1);
  drawCornerFiligree(ctx, width - pad, height - pad, filSize, -1, -1);

  // 4b. Unified Brand Watermark (6.5% diagonal center behind poetry) + Top-Left App Logo
  drawVideoCenterWatermark(ctx, width, height, isPortrait);
  drawVideoCornerLogo(ctx, pad, isPortrait);

  // 5. Top Arch / Bismillah & Mood Heading
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.fillStyle = 'rgba(243, 221, 160, 0.88)';
  ctx.font = `500 ${isPortrait ? 34 : 30}px "Scheherazade New", "Amiri", serif`;
  ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', width / 2, isPortrait ? 110 : 78);

  ctx.fillStyle = 'rgba(229, 193, 104, 0.72)';
  ctx.font = `400 ${isPortrait ? 26 : 22}px ${URDU_FONT_FAMILY}`;
  ctx.fillText(video.moodBadgeUr, width / 2, isPortrait ? 168 : 122);
  ctx.restore();

  // Thin ornamental divider line under header
  ctx.save();
  const divGrad = ctx.createLinearGradient(width * 0.25, 0, width * 0.75, 0);
  divGrad.addColorStop(0, 'rgba(229, 193, 104, 0)');
  divGrad.addColorStop(0.5, 'rgba(229, 193, 104, 0.6)');
  divGrad.addColorStop(1, 'rgba(229, 193, 104, 0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width * 0.22, isPortrait ? 202 : 148);
  ctx.lineTo(width * 0.78, isPortrait ? 202 : 148);
  ctx.stroke();
  ctx.restore();

  // 6. Scene Phase: Intro / Active 2-Line Couplet / Outro
  const introEnd = prepared?.introEndSec ?? VIDEO_INTRO_SEC;
  const outroStart = prepared?.outroStartSec ?? Math.max(introEnd + 1, totalSec - VIDEO_OUTRO_SEC);

  const isIntro = prepared !== null && currentSec < introEnd;
  const isOutro = prepared !== null && currentSec >= outroStart;

  if (isIntro) {
    const t = Math.min(1, currentSec / 0.7);
    const fadeOut = currentSec > introEnd - 0.55 ? (introEnd - currentSec) / 0.55 : 1;
    const alpha = Math.max(0, Math.min(1, t * fadeOut));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';

    ctx.shadowColor = 'rgba(229, 193, 104, 0.5)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#F7DF8D';
    ctx.font = `700 ${isPortrait ? 58 : 54}px ${URDU_FONT_FAMILY}`;
    ctx.fillText(video.titleUr, width / 2, height * 0.45);

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.font = `400 ${isPortrait ? 34 : 30}px ${URDU_FONT_FAMILY}`;
    ctx.fillText(`— ${video.penNameUr}`, width / 2, height * (isPortrait ? 0.55 : 0.59));

    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(229, 193, 104, 0.72)';
    ctx.font = `600 ${isPortrait ? 18 : 16}px ${LATIN_FONT_FAMILY}`;
    ctx.fillText(
      style === 'tarannum' ? 'TARANNUM  ·  RUHANI MUSHAIRA' : 'TAHT-UL-LAFZ  ·  RUHANI MUSHAIRA',
      width / 2,
      height * (isPortrait ? 0.63 : 0.68)
    );
    ctx.restore();
  } else if (isOutro) {
    const fadeIn = Math.min(1, (currentSec - outroStart) / 0.7);
    ctx.save();
    ctx.globalAlpha = fadeIn;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';

    ctx.fillStyle = '#F7DF8D';
    ctx.font = `700 ${isPortrait ? 48 : 44}px ${URDU_FONT_FAMILY}`;
    ctx.fillText('جزاک اللہ خیراً', width / 2, height * 0.42);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = `400 ${isPortrait ? 34 : 30}px ${URDU_FONT_FAMILY}`;
    ctx.fillText(`— ${video.penNameUr}`, width / 2, height * 0.53);

    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(229, 193, 104, 0.78)';
    ctx.font = `600 ${isPortrait ? 18 : 16}px ${LATIN_FONT_FAMILY}`;
    ctx.fillText('KITAB-O-HADEES  ·  URDU POETRY VIDEO', width / 2, height * 0.62);
    ctx.restore();
  } else {
    // Active 2-Line Couplet Stanza Display
    let activeSeg: PreparedVideoSegment | null = null;
    let activeIdx = 0;

    if (prepared && prepared.segments.length > 0) {
      activeIdx = prepared.segments.findIndex(
        (s) => currentSec >= s.startSec && currentSec < s.endSec
      );
      if (activeIdx === -1) activeIdx = prepared.segments.length - 1;
      activeSeg = prepared.segments[activeIdx];
    }

    const displayStanza: [string, string] | null =
      activeSeg?.stanzaLines ?? video.stanzas[0] ?? null;
    const isSpeaking =
      Boolean(activeSeg) &&
      currentSec >= (activeSeg?.speechStartSec ?? 0) &&
      currentSec <= (activeSeg?.speechEndSec ?? 0);

    // Subtle couplet cross-fade transition
    let verseAlpha = 1;
    if (activeSeg) {
      const sinceStart = currentSec - activeSeg.startSec;
      const untilEnd = activeSeg.endSec - currentSec;
      if (sinceStart < 0.35) verseAlpha = Math.max(0.05, sinceStart / 0.35);
      if (untilEnd < 0.35) verseAlpha = Math.max(0.05, untilEnd / 0.35);
    }

    if (displayStanza) {
      const maxTextWidth = width * (isPortrait ? 0.84 : 0.82);
      const baseFontSize = isPortrait ? 52 : 48;

      ctx.save();
      ctx.globalAlpha = verseAlpha;
      ctx.font = `600 ${baseFontSize}px ${URDU_FONT_FAMILY}`;

      const visualRows: WordTiming[][] = [];
      if (activeSeg) {
        for (const ln of activeSeg.lines) {
          visualRows.push(...wrapLineWords(ctx, ln.words, maxTextWidth));
        }
      } else {
        for (const lineText of displayStanza) {
          const fakeWords = lineText
            .split(/\s+/)
            .filter(Boolean)
            .map((word) => ({ word, startSec: -2, endSec: -1 }));
          visualRows.push(...wrapLineWords(ctx, fakeWords, maxTextWidth));
        }
      }

      const lineHeight = baseFontSize * (isPortrait ? 2.15 : 1.98);
      const blockHeight = visualRows.length * lineHeight;
      const centerZoneY = height * (isPortrait ? 0.47 : 0.45);
      const startY = centerZoneY - blockHeight / 2 + lineHeight / 2;

      for (let r = 0; r < visualRows.length; r += 1) {
        drawSyncedUrduRow(ctx, visualRows[r], width / 2, startY + r * lineHeight, currentSec);
      }

      // Dignified pen-name clearly visible below every couplet
      const poetY = Math.min(
        height - (isPortrait ? 225 : 138),
        startY + blockHeight + (isPortrait ? 48 : 30)
      );
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#E5C168';
      ctx.font = `700 ${isPortrait ? 38 : 30}px ${URDU_FONT_FAMILY}`;
      ctx.fillText(`— ${video.penNameUr}`, width / 2, poetY);

      ctx.shadowBlur = 0;
      ctx.direction = 'ltr';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.font = `600 ${isPortrait ? 17 : 15}px ${LATIN_FONT_FAMILY}`;
      ctx.fillText(video.penNameEn, width / 2, poetY + (isPortrait ? 42 : 32));
      ctx.restore();
    }

    // Stanza progress indicator dots
    const dotCount = prepared?.segments.length ?? video.totalVerses;
    if (dotCount > 1) {
      const dotGap = 16;
      const dotY = height - (isPortrait ? 148 : 92);
      const startX = width / 2 - ((dotCount - 1) * dotGap) / 2;
      ctx.save();
      for (let d = 0; d < dotCount; d += 1) {
        ctx.beginPath();
        ctx.arc(startX + d * dotGap, dotY, d === activeIdx ? 5 : 3, 0, Math.PI * 2);
        ctx.fillStyle =
          d === activeIdx
            ? '#E5C168'
            : d < activeIdx
              ? 'rgba(243,221,160,0.55)'
              : 'rgba(255,255,255,0.22)';
        ctx.fill();
      }
      ctx.restore();
    }

    // Minimal golden audio-reactive waveform bar
    drawWaveformBar(
      ctx,
      width / 2,
      height - (isPortrait ? 98 : 58),
      isPortrait ? 260 : 280,
      currentSec,
      audioLevel,
      isSpeaking
    );
  }

  // 7. Subtle linear golden progress bar along bottom inner border
  const progress = totalSec > 0 ? Math.max(0, Math.min(1, currentSec / totalSec)) : 0;
  const barX = pad + 12;
  const barY = height - pad - 18;
  const barW = width - (pad + 12) * 2;
  ctx.save();
  ctx.fillStyle = 'rgba(229, 193, 104, 0.16)';
  ctx.fillRect(barX, barY, barW, 4);
  ctx.fillStyle = '#E5C168';
  ctx.fillRect(barX, barY, barW * progress, 4);
  ctx.restore();
}

function chooseSupportedMimeType(): { mimeType: string; extension: 'mp4' | 'webm' } {
  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];

  if (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function') {
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mimeType)) {
        return c;
      }
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

/**
 * Exports a real synced HD video file (MP4 when natively supported by browser,
 * otherwise WebM) with embedded dard-bhari ruhani human TTS audio and
 * Jameel Noori Nastaleeq word-by-word kinetic calligraphy.
 */
export async function exportPoetryVideo(options: {
  video: PoetryVideoItem;
  style: PoetryAudioStyle;
  aspect: PoetryVideoAspectRatio;
  mushairaWarmth?: boolean;
  prepared?: PreparedPoetryVideo | null;
  previewCanvas?: HTMLCanvasElement | null;
  signal?: AbortSignal;
  onProgress?: (progress: VideoExportProgress) => void;
}): Promise<VideoExportResult> {
  const { video, style, aspect, mushairaWarmth = true, signal, onProgress } = options;

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('VIDEO_EXPORT_UNSUPPORTED');
  }

  const audioCtx = new AudioContext();
  try {
    if (audioCtx.state === 'suspended') {
      await audioCtx.resume();
    }

    let prepared = options.prepared || null;
    if (
      !prepared ||
      prepared.style !== style ||
      prepared.video.id !== video.id ||
      !prepared.fullAudioBuffer
    ) {
      prepared = await preparePoetryVideo(video, style, audioCtx, {
        signal,
        onSegmentReady: (done, total) => {
          onProgress?.({
            phase: 'audio',
            percent: Math.round((done / total) * 20),
            currentSec: 0,
            totalSec: video.estimatedSeconds,
            completedSegments: done,
            totalSegments: total,
          });
        },
      });
    }

    if (!prepared.fullAudioBuffer) {
      throw new Error('AUDIO_BUFFER_UNAVAILABLE');
    }

    const { width, height } = getCanvasDimensions(aspect);
    const canvas = options.previewCanvas || document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

    const canvasStream = canvas.captureStream(30);
    const audioDest = audioCtx.createMediaStreamDestination();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    analyser.connect(audioDest);
    const freqData = new Uint8Array(analyser.frequencyBinCount);

    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const { mimeType, extension } = chooseSupportedMimeType();
    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: aspect === '9:16' ? 3_200_000 : 3_800_000,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
      recorder.onerror = () => reject(new Error('RECORDER_ERROR'));
    });

    const totalSec = prepared.totalDurationSec;
    const audioStartAt = audioCtx.currentTime + 0.12;
    const mastering = buildMushairaVoiceChain(audioCtx, analyser, mushairaWarmth);

    const src = audioCtx.createBufferSource();
    src.buffer = prepared.fullAudioBuffer;
    src.connect(mastering.input);
    src.start(audioStartAt + VIDEO_INTRO_SEC);
    const activeSources: AudioBufferSourceNode[] = [src];

    // Subtle organic mehfil hall ambience with automatic speech ducking matching live preview
    const speechWindows = detectSpeechWindows(prepared.fullAudioBuffer, VIDEO_INTRO_SEC);
    const ambSrc = startMehfilAmbienceBed(audioCtx, mastering.output, {
      startAtCtxTime: audioStartAt,
      durationSec: totalSec,
      speechWindows,
      warmthEnabled: mushairaWarmth,
    });
    if (ambSrc) {
      activeSources.push(ambSrc);
    }

    recorder.start(250);
    await new Promise<void>((resolve, reject) => {
      const abortHandler = () => {
        try {
          activeSources.forEach((s) => s.stop());
        } catch {
          // ignore already stopped
        }
        if (recorder.state !== 'inactive') recorder.stop();
        reject(new DOMException('Aborted', 'AbortError'));
      };
      signal?.addEventListener('abort', abortHandler, { once: true });

      const tick = () => {
        if (signal?.aborted) return;
        const elapsed = Math.max(0, audioCtx.currentTime - audioStartAt);

        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i += 1) sum += freqData[i];
        const level = sum / (freqData.length * 255);

        renderPoetryVideoFrame({
          ctx,
          width,
          height,
          aspect,
          video,
          prepared,
          currentSec: Math.min(elapsed, totalSec),
          totalSec,
          audioLevel: level,
          style,
        });

        const recPercent = 20 + Math.round(Math.min(1, elapsed / totalSec) * 76);
        onProgress?.({
          phase: 'recording',
          percent: Math.min(96, recPercent),
          currentSec: Math.min(elapsed, totalSec),
          totalSec,
          completedSegments: prepared.segments.length,
          totalSegments: prepared.segments.length,
        });

        if (elapsed >= totalSec) {
          signal?.removeEventListener('abort', abortHandler);
          resolve();
          return;
        }
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    });

    onProgress?.({
      phase: 'finalizing',
      percent: 98,
      currentSec: totalSec,
      totalSec,
      completedSegments: prepared.segments.length,
      totalSegments: prepared.segments.length,
    });

    if (recorder.state !== 'inactive') {
      recorder.stop();
    }

    const blob = await donePromise;
    const aspectTag = aspect === '9:16' ? '9x16' : '16x9';
    const styleTag = style === 'tarannum' ? 'tarannum' : 'taht-ul-lafz';
    const fileName = `urdu-poetry-${video.id}-${aspectTag}-${styleTag}.${extension}`;

    return {
      blob,
      mimeType,
      extension,
      fileName,
      durationSec: totalSec,
    };
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export function triggerVideoDownload(result: VideoExportResult): void {
  const url = URL.createObjectURL(result.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = result.fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
