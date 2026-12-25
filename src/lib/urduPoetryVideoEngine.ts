import type { PoetryAudioStyle } from './urduPoetryData';
import type {
  KineticColorToken,
  KineticCue,
  PoetryVideoAspectRatio,
  PoetryVideoItem,
} from './urduPoetryVideoCatalog';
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

const sceneImageCache = new Map<string, HTMLImageElement>();
const sceneImageInflight = new Map<string, Promise<HTMLImageElement | null>>();

export function getCachedSceneImage(url?: string): HTMLImageElement | null {
  if (!url) return null;
  const img = sceneImageCache.get(url);
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

/**
 * Preloads custom painted scene backgrounds for bespoke cinematic videos so
 * both live preview and offline MediaRecorder export render zero blank frames.
 */
export async function preloadVideoSceneImages(video: PoetryVideoItem): Promise<void> {
  const urls = video.lineBackgrounds;
  if (!urls || urls.length === 0 || typeof Image === 'undefined') return;
  await Promise.all(
    urls.map((url) => {
      const cached = getCachedSceneImage(url);
      if (cached) return Promise.resolve(cached);
      const pending = sceneImageInflight.get(url);
      if (pending) return pending;
      const promise = new Promise<HTMLImageElement | null>((resolve) => {
        const img = new Image();
        img.onload = () => {
          sceneImageCache.set(url, img);
          sceneImageInflight.delete(url);
          resolve(img);
        };
        img.onerror = () => {
          sceneImageInflight.delete(url);
          resolve(null);
        };
        img.src = url;
      });
      sceneImageInflight.set(url, promise);
      return promise;
    })
  );
}

export async function ensureNastaleeqFontLoaded(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        document.fonts.load('400 42px "Jameel Noori Nastaleeq"'),
        document.fonts.load('700 54px "Jameel Noori Nastaleeq"'),
        document.fonts.load('700 96px "Oswald"'),
        document.fonts.load('italic 600 56px "Cormorant Garamond"'),
        preloadBrandLogoImage(),
      ]),
      new Promise((resolve) => setTimeout(resolve, 2200)),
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
  await Promise.all([ensureNastaleeqFontLoaded(), preloadVideoSceneImages(video)]);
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
  currentSec: number,
  overPainting = false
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

    // Deep cinematic drop halo keeps bold Nastaleeq crisp on both painted scenes & emerald gradients
    if (isActive) {
      ctx.shadowColor = 'rgba(255, 224, 130, 0.96)';
      ctx.shadowBlur = overPainting ? 28 : 24;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = '#FFE9A3';
    } else if (isPast) {
      ctx.shadowColor = overPainting ? 'rgba(0, 0, 0, 0.92)' : 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = overPainting ? 20 : 12;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.shadowColor = overPainting ? 'rgba(0, 0, 0, 0.88)' : 'rgba(0, 0, 0, 0.56)';
      ctx.shadowBlur = overPainting ? 16 : 9;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = overPainting ? 'rgba(248, 250, 252, 0.78)' : 'rgba(226, 232, 240, 0.56)';
    }

    ctx.fillText(item.word, cursorX, y);
    cursorX -= w + spaceW;
  }

  ctx.restore();
}

const SCENE_CROSSFADE_SEC = 0.85;

/**
 * Draws a preloaded painted scene image with aspect-safe cover cropping and
 * gentle Ken Burns zoom/pan motion so every line feels alive in both 9:16 and 16:9.
 */
function drawCoverKenBurnsImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  progress: number,
  sceneIndex: number,
  alpha: number
): void {
  if (alpha <= 0.005 || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;

  const clamped = Math.max(0, Math.min(1, progress));
  const zoomDir = sceneIndex % 2 === 0 ? 1 : -1;
  const zoom =
    zoomDir === 1 ? 1.03 + clamped * 0.095 : 1.125 - clamped * 0.085;
  const driftX = (sceneIndex % 3 === 0 ? 1 : sceneIndex % 3 === 1 ? -1 : 0.4) * (clamped - 0.5) * width * 0.028;
  const driftY = (sceneIndex % 2 === 0 ? -1 : 1) * (clamped - 0.5) * height * 0.022;

  const baseScale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const drawW = img.naturalWidth * baseScale * zoom;
  const drawH = img.naturalHeight * baseScale * zoom;
  const drawX = (width - drawW) / 2 + driftX;
  const drawY = (height - drawH) / 2 + driftY;

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

/**
 * Resolves the active painted scene and optional incoming cross-fade scene
 * directly from real audio-energy line boundaries.
 */
function resolveLineSceneState(
  urls: string[],
  prepared: PreparedPoetryVideo | null,
  currentSec: number,
  introEnd: number,
  outroStart: number,
  totalSec: number,
  mode: 'per-line' | 'per-couplet' = 'per-line'
): {
  activeIdx: number;
  activeProgress: number;
  prevIdx: number | null;
  prevProgress: number;
  blendAlpha: number;
} {
  const count = urls.length;
  if (count <= 1 || !prepared || prepared.segments.length === 0) {
    return {
      activeIdx: 0,
      activeProgress: totalSec > 0 ? Math.max(0, Math.min(1, currentSec / totalSec)) : 0,
      prevIdx: null,
      prevProgress: 1,
      blendAlpha: 1,
    };
  }

  const timelineSpans: Array<{ startSec: number; endSec: number }> = [];
  if (mode === 'per-couplet') {
    for (const seg of prepared.segments) {
      timelineSpans.push({ startSec: seg.startSec, endSec: seg.endSec });
    }
  } else {
    for (const seg of prepared.segments) {
      for (const ln of seg.lines) {
        timelineSpans.push({ startSec: ln.startSec, endSec: ln.endSec });
      }
    }
  }

  if (currentSec < introEnd) {
    return {
      activeIdx: 0,
      activeProgress: Math.max(0, Math.min(1, currentSec / Math.max(0.5, introEnd))) * 0.35,
      prevIdx: null,
      prevProgress: 1,
      blendAlpha: 1,
    };
  }

  if (currentSec >= outroStart) {
    const outroDur = Math.max(0.5, totalSec - outroStart);
    const outProg = Math.max(0, Math.min(1, (currentSec - outroStart) / outroDur));
    return {
      activeIdx: count - 1,
      activeProgress: 0.65 + outProg * 0.35,
      prevIdx: null,
      prevProgress: 1,
      blendAlpha: 1,
    };
  }

  let activeIdx = 0;
  for (let i = 0; i < timelineSpans.length; i += 1) {
    if (currentSec >= timelineSpans[i].startSec) {
      activeIdx = Math.min(count - 1, i);
    }
  }

  const curStart = timelineSpans[activeIdx]?.startSec ?? introEnd;
  const nextStart = timelineSpans[activeIdx + 1]?.startSec ?? outroStart;
  const lineSpan = Math.max(0.8, nextStart - curStart);
  const elapsedInLine = Math.max(0, currentSec - curStart);
  const activeProgress = Math.max(0, Math.min(1, elapsedInLine / lineSpan));

  if (activeIdx > 0 && elapsedInLine < SCENE_CROSSFADE_SEC) {
    const blend = elapsedInLine / SCENE_CROSSFADE_SEC;
    return {
      activeIdx,
      activeProgress,
      prevIdx: activeIdx - 1,
      prevProgress: 1,
      blendAlpha: blend * blend * (3 - 2 * blend), // smoothstep ease
    };
  }

  return {
    activeIdx,
    activeProgress,
    prevIdx: null,
    prevProgress: 1,
    blendAlpha: 1,
  };
}

const KINETIC_COLOR_MAP: Record<KineticColorToken, string> = {
  ivory: '#F7F4ED',
  rose: '#E4A8A6',
  champagne: '#E2C899',
  sage: '#98B8B3',
  muted_backdrop: 'rgba(182, 206, 202, 0.34)',
};

const DISPLAY_FONT_FAMILY = '"Oswald", "Plus Jakarta Sans", system-ui, sans-serif';
const ITALIC_FONT_FAMILY = '"Cormorant Garamond", "Amiri", Georgia, serif';

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Renders giant mixed-font kinetic typography (bold uppercase Oswald display,
 * oversized Jameel Noori Nastaleeq Urdu, delicate Cormorant Garamond italics)
 * synced dynamically across the active line's real audio-energy span.
 */
function drawKineticLineCues(
  ctx: CanvasRenderingContext2D,
  cues: KineticCue[],
  width: number,
  height: number,
  isPortrait: boolean,
  lineProgress: number
): void {
  const minDim = Math.min(width, height);
  const clampedLine = Math.max(0, Math.min(1, lineProgress));

  // Global gentle line exit fade right before next scenic cross-dissolve
  const lineExitAlpha =
    clampedLine > 0.91 ? Math.max(0, (1 - clampedLine) / 0.09) : 1;

  const sorted = [...cues].sort((a, b) => (a.layer ?? 1) - (b.layer ?? 1));

  for (const cue of sorted) {
    if (clampedLine < cue.at) continue;

    const animWindow = 0.24;
    const rawLocal = (clampedLine - cue.at) / animWindow;
    const enter = Math.max(0, Math.min(1, rawLocal));
    const easedCubic = easeOutCubic(enter);
    const easedPop = easeOutBack(enter);

    let alpha = Math.min(1, enter * 2.2) * (cue.opacity ?? 1) * lineExitAlpha;
    if (cue.exitAt !== undefined && clampedLine > cue.exitAt) {
      const exitSpan = Math.max(0.05, 1 - cue.exitAt);
      alpha *= Math.max(0, 1 - (clampedLine - cue.exitAt) / exitSpan);
    }
    if (alpha <= 0.01) continue;

    const baseX = width * 0.5 + (isPortrait ? cue.xP : (cue.xL ?? cue.xP)) * width;
    const baseY = height * 0.5 + (isPortrait ? cue.yP : (cue.yL ?? cue.yP)) * height;

    let dx = 0;
    let dy = 0;
    let scale = 1;
    let rotDeg = cue.rot ?? 0;

    switch (cue.anim) {
      case 'pop':
        scale = 0.42 + easedPop * 0.58;
        break;
      case 'slide-left':
        dx = -(1 - easedCubic) * width * 0.24;
        scale = 0.96 + easedCubic * 0.04;
        break;
      case 'slide-right':
        dx = (1 - easedCubic) * width * 0.24;
        scale = 0.96 + easedCubic * 0.04;
        break;
      case 'rise':
        dy = (1 - easedCubic) * minDim * 0.1;
        scale = 0.9 + easedCubic * 0.1;
        break;
      case 'backdrop-zoom': {
        const lifeSpan = Math.max(0.15, 1 - cue.at);
        const lifeP = Math.max(0, Math.min(1, (clampedLine - cue.at) / lifeSpan));
        scale = 1.24 - easeOutCubic(lifeP) * 0.22;
        break;
      }
      case 'rotate-in': {
        scale = 0.68 + easedCubic * 0.32;
        rotDeg = (cue.rot ?? 0) + (1 - easedCubic) * 22;
        break;
      }
      default:
        break;
    }

    // Subtle organic breathing drift after settling so frames never freeze stiffly
    const fontScaleFactor = isPortrait ? 1.0 : 0.86;
    const fontSize = Math.max(24, Math.round(cue.size * minDim * fontScaleFactor));

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(baseX + dx, baseY + dy);
    if (rotDeg !== 0) {
      ctx.rotate((rotDeg * Math.PI) / 180);
    }
    ctx.scale(scale, scale);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (cue.font === 'display') {
      ctx.direction = 'ltr';
      ctx.font = `700 ${fontSize}px ${DISPLAY_FONT_FAMILY}`;
    } else if (cue.font === 'italic') {
      ctx.direction = 'ltr';
      ctx.font = `italic 600 ${fontSize}px ${ITALIC_FONT_FAMILY}`;
    } else {
      ctx.direction = 'rtl';
      ctx.font = `700 ${fontSize}px ${URDU_FONT_FAMILY}`;
    }

    // Crisp atmospheric drop halo separates giant typography cleanly from HD scenery
    if (cue.layer === 0 && cue.color === 'muted_backdrop') {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
      ctx.shadowBlur = 18;
    } else {
      ctx.shadowColor = 'rgba(2, 10, 12, 0.88)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 4;
    }

    ctx.fillStyle = KINETIC_COLOR_MAP[cue.color];
    ctx.fillText(cue.text, 0, 0);
    ctx.restore();
  }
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
  const introEnd = prepared?.introEndSec ?? VIDEO_INTRO_SEC;
  const outroStart = prepared?.outroStartSec ?? Math.max(introEnd + 1, totalSec - VIDEO_OUTRO_SEC);
  const sceneUrls = video.lineBackgrounds && video.lineBackgrounds.length > 0 ? video.lineBackgrounds : null;
  let renderedPaintedScene = false;
  let activeLineSceneIdx = 0;

  // 1. Custom Per-Line Painted Cinematic Background (if provided) OR Deep Emerald Gradient
  if (sceneUrls) {
    ctx.fillStyle = '#021610';
    ctx.fillRect(0, 0, width, height);

    const sceneState = resolveLineSceneState(
      sceneUrls,
      prepared,
      currentSec,
      introEnd,
      outroStart,
      totalSec,
      video.sceneDisplayMode || 'per-line'
    );
    activeLineSceneIdx = sceneState.activeIdx;

    const prevImg = sceneState.prevIdx !== null ? getCachedSceneImage(sceneUrls[sceneState.prevIdx]) : null;
    const activeImg = getCachedSceneImage(sceneUrls[sceneState.activeIdx]);

    if (prevImg) {
      drawCoverKenBurnsImage(ctx, prevImg, width, height, sceneState.prevProgress, sceneState.prevIdx ?? 0, 1);
      renderedPaintedScene = true;
    }
    if (activeImg) {
      drawCoverKenBurnsImage(
        ctx,
        activeImg,
        width,
        height,
        sceneState.activeProgress,
        sceneState.activeIdx,
        prevImg ? sceneState.blendAlpha : 1
      );
      renderedPaintedScene = true;
    }

    // Layered atmospheric twilight scrim preserves glowing painting edges while ensuring razor-sharp calligraphy
    const scrim = ctx.createLinearGradient(0, 0, 0, height);
    scrim.addColorStop(0, 'rgba(2, 16, 12, 0.52)');
    scrim.addColorStop(0.24, 'rgba(2, 14, 11, 0.34)');
    scrim.addColorStop(0.48, 'rgba(2, 12, 10, 0.58)');
    scrim.addColorStop(0.72, 'rgba(2, 12, 10, 0.50)');
    scrim.addColorStop(1, 'rgba(2, 14, 11, 0.78)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);

    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      Math.min(width, height) * 0.24,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    vignette.addColorStop(0, 'rgba(2, 10, 8, 0.08)');
    vignette.addColorStop(1, 'rgba(1, 10, 8, 0.52)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
  }

  if (!renderedPaintedScene) {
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
  }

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

  const isKinetic = Boolean(video.kineticLines && video.kineticLines.length > 0);
  const isIntro = prepared !== null && currentSec < introEnd;
  const isOutro = prepared !== null && currentSec >= outroStart;

  // ── SPECIAL KINETIC TYPOGRAPHY REEL PATH (Huge Mixed Fonts + HD Scenic Views) ──
  if (isKinetic && video.kineticLines) {
    if (isIntro) {
      const t = Math.min(1, currentSec / 0.65);
      const fadeOut = currentSec > introEnd - 0.5 ? (introEnd - currentSec) / 0.5 : 1;
      const alpha = Math.max(0, Math.min(1, t * fadeOut));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      ctx.shadowColor = 'rgba(0,0,0,0.86)';
      ctx.shadowBlur = 26;
      ctx.fillStyle = '#E2C899';
      ctx.font = `700 ${isPortrait ? 68 : 62}px ${URDU_FONT_FAMILY}`;
      ctx.fillText(video.titleUr, width / 2, height * 0.45);

      ctx.shadowBlur = 12;
      ctx.direction = 'ltr';
      ctx.fillStyle = 'rgba(247, 244, 237, 0.9)';
      ctx.font = `700 ${isPortrait ? 24 : 20}px ${DISPLAY_FONT_FAMILY}`;
      ctx.fillText('ORIGINAL  ·  TARANNUM  ·  HD EDITION', width / 2, height * (isPortrait ? 0.58 : 0.63));
      ctx.restore();
    } else if (isOutro) {
      const fadeIn = Math.min(1, (currentSec - outroStart) / 0.6);
      ctx.save();
      ctx.globalAlpha = fadeIn;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#E2C899';
      ctx.font = `700 ${isPortrait ? 56 : 48}px ${URDU_FONT_FAMILY}`;
      ctx.fillText('جزاک اللہ خیراً', width / 2, height * 0.42);

      ctx.fillStyle = '#F7F4ED';
      ctx.font = `700 ${isPortrait ? 38 : 32}px ${URDU_FONT_FAMILY}`;
      ctx.fillText(`— ${video.penNameUr}`, width / 2, height * 0.54);

      ctx.direction = 'ltr';
      ctx.fillStyle = 'rgba(226, 200, 153, 0.88)';
      ctx.font = `600 ${isPortrait ? 18 : 16}px ${DISPLAY_FONT_FAMILY}`;
      ctx.fillText('MUAWINEEN UNIFIED HUB  ·  URDU POETRY', width / 2, height * 0.63);
      ctx.restore();
    } else {
      let lineIdx = 0;
      let lineProgress = 0.9; // settled hero poster state when idle before pressing Play
      if (prepared && prepared.segments.length > 0) {
        const flatLines: Array<{ startSec: number; endSec: number }> = [];
        for (const seg of prepared.segments) {
          for (const ln of seg.lines) {
            flatLines.push({ startSec: ln.startSec, endSec: ln.endSec });
          }
        }
        for (let i = 0; i < flatLines.length; i += 1) {
          if (currentSec >= flatLines[i].startSec) {
            lineIdx = Math.min(video.kineticLines.length - 1, i);
          }
        }
        const curStart = flatLines[lineIdx]?.startSec ?? introEnd;
        const nextStart = flatLines[lineIdx + 1]?.startSec ?? outroStart;
        const lineSpan = Math.max(0.8, nextStart - curStart);
        lineProgress = Math.max(0, Math.min(1, (currentSec - curStart) / lineSpan));
      }

      const activeCues = video.kineticLines[lineIdx] || video.kineticLines[0];
      if (activeCues) {
        drawKineticLineCues(ctx, activeCues, width, height, isPortrait, lineProgress);
      }

      // Clean subtle attribution & minimal waveform anchored near bottom safe margin
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'ltr';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = 'rgba(247, 244, 237, 0.85)';
      ctx.font = `700 ${isPortrait ? 18 : 15}px ${DISPLAY_FONT_FAMILY}`;
      ctx.fillText('MUAWINEEN UNIFIED HUB', width / 2, height - (isPortrait ? 132 : 84));
      ctx.restore();

      const dotCount = video.kineticLines.length;
      if (dotCount > 1) {
        const dotGap = 16;
        const dotY = height - (isPortrait ? 102 : 60);
        const startX = width / 2 - ((dotCount - 1) * dotGap) / 2;
        ctx.save();
        for (let d = 0; d < dotCount; d += 1) {
          ctx.beginPath();
          ctx.arc(startX + d * dotGap, dotY, d === lineIdx ? 5 : 3, 0, Math.PI * 2);
          ctx.fillStyle =
            d === lineIdx
              ? '#E2C899'
              : d < lineIdx
                ? 'rgba(226, 200, 153, 0.62)'
                : 'rgba(255, 255, 255, 0.32)';
          ctx.fill();
        }
        ctx.restore();
      }

      drawWaveformBar(
        ctx,
        width / 2,
        height - (isPortrait ? 68 : 38),
        isPortrait ? 210 : 240,
        currentSec,
        audioLevel,
        prepared !== null
      );
    }

    // Subtle thin progress bar along bottom inner border
    const progress = totalSec > 0 ? Math.max(0, Math.min(1, currentSec / totalSec)) : 0;
    const barX = pad + 12;
    const barY = height - pad - 14;
    const barW = width - (pad + 12) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(226, 200, 153, 0.2)';
    ctx.fillRect(barX, barY, barW, 4);
    ctx.fillStyle = '#E2C899';
    ctx.fillRect(barX, barY, barW * progress, 4);
    ctx.restore();
    return;
  }

  // 5. Top Arch / Bismillah & Mood Heading (Standard & Alvida Painted Editions)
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

  if (isIntro) {
    const t = Math.min(1, currentSec / 0.7);
    const fadeOut = currentSec > introEnd - 0.55 ? (introEnd - currentSec) / 0.55 : 1;
    const alpha = Math.max(0, Math.min(1, t * fadeOut));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';

    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FFE89B';
    ctx.font = `700 ${isPortrait ? 66 : 60}px ${URDU_FONT_FAMILY}`;
    ctx.fillText(video.titleUr, width / 2, height * 0.44);

    ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
    ctx.font = `700 ${isPortrait ? 42 : 34}px ${URDU_FONT_FAMILY}`;
    ctx.fillText(`— ${video.penNameUr}`, width / 2, height * (isPortrait ? 0.55 : 0.59));

    ctx.shadowBlur = 10;
    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(229, 193, 104, 0.92)';
    ctx.font = `700 ${isPortrait ? 21 : 18}px ${DISPLAY_FONT_FAMILY}`;
    ctx.fillText(
      video.featured
        ? style === 'tarannum'
          ? 'ORIGINAL EDITION  ·  TARANNUM'
          : 'ORIGINAL EDITION  ·  TAHT-UL-LAFZ'
        : style === 'tarannum'
          ? 'TARANNUM  ·  RUHANI MUSHAIRA'
          : 'TAHT-UL-LAFZ  ·  RUHANI MUSHAIRA',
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

    ctx.shadowColor = 'rgba(0, 0, 0, 0.86)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FFE89B';
    ctx.font = `700 ${isPortrait ? 56 : 50}px ${URDU_FONT_FAMILY}`;
    ctx.fillText('جزاک اللہ خیراً', width / 2, height * 0.42);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 ${isPortrait ? 40 : 34}px ${URDU_FONT_FAMILY}`;
    ctx.fillText(`— ${video.penNameUr}`, width / 2, height * 0.53);

    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(229, 193, 104, 0.88)';
    ctx.font = `700 ${isPortrait ? 20 : 18}px ${DISPLAY_FONT_FAMILY}`;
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
      const maxTextWidth = width * (isPortrait ? 0.87 : 0.85);
      const baseFontSize = isPortrait ? 58 : 54;

      ctx.save();
      ctx.globalAlpha = verseAlpha;
      ctx.font = `700 ${baseFontSize}px ${URDU_FONT_FAMILY}`;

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

      const lineHeight = baseFontSize * (isPortrait ? 2.08 : 1.92);
      const blockHeight = visualRows.length * lineHeight;
      const centerZoneY = height * (isPortrait ? 0.47 : 0.45);
      const startY = centerZoneY - blockHeight / 2 + lineHeight / 2;

      for (let r = 0; r < visualRows.length; r += 1) {
        drawSyncedUrduRow(
          ctx,
          visualRows[r],
          width / 2,
          startY + r * lineHeight,
          currentSec,
          renderedPaintedScene
        );
      }

      // Bold dignified pen-name clearly visible below every couplet
      const poetY = Math.min(
        height - (isPortrait ? 225 : 138),
        startY + blockHeight + (isPortrait ? 48 : 30)
      );
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = renderedPaintedScene ? 18 : 12;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = '#FFE89B';
      ctx.font = `700 ${isPortrait ? 42 : 34}px ${URDU_FONT_FAMILY}`;
      ctx.fillText(`— ${video.penNameUr}`, width / 2, poetY);

      ctx.shadowBlur = renderedPaintedScene ? 12 : 6;
      ctx.direction = 'ltr';
      ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
      ctx.font = `700 ${isPortrait ? 19 : 16}px ${DISPLAY_FONT_FAMILY}`;
      ctx.fillText(video.penNameEn.toUpperCase(), width / 2, poetY + (isPortrait ? 44 : 34));
      ctx.restore();
    }

    // Scene / Stanza progress indicator dots (tracks each painted scene for bespoke videos)
    const dotCount = sceneUrls ? sceneUrls.length : prepared?.segments.length ?? video.totalVerses;
    const dotActive = sceneUrls ? activeLineSceneIdx : activeIdx;
    if (dotCount > 1) {
      const dotGap = 16;
      const dotY = height - (isPortrait ? 148 : 92);
      const startX = width / 2 - ((dotCount - 1) * dotGap) / 2;
      ctx.save();
      for (let d = 0; d < dotCount; d += 1) {
        ctx.beginPath();
        ctx.arc(startX + d * dotGap, dotY, d === dotActive ? 5 : 3, 0, Math.PI * 2);
        ctx.fillStyle =
          d === dotActive
            ? '#E5C168'
            : d < dotActive
              ? 'rgba(243,221,160,0.6)'
              : 'rgba(255,255,255,0.28)';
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

function chooseCaptureMimeType(): { mimeType: string; extension: 'mp4' | 'webm' } {
  // Capture clean continuous WebM first on Chromium/Android because Chrome's native
  // MediaRecorder MP4 writes fragmented headers (~3s display in Gallery/WhatsApp).
  // The server FFmpeg finalizer converts it into a universal fast-start H.264/AAC MP4.
  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = [
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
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
 * Exports a real full-length, WhatsApp- and Android Gallery-ready H.264/AAC MP4
 * with embedded soulful Mushaira voice, exact fast-start moov duration headers,
 * and Jameel Noori Nastaleeq word-by-word calligraphy.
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
            percent: Math.round((done / total) * 18),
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

    // Always confirm fonts & custom painted scene images are cached before recording starts
    await Promise.all([ensureNastaleeqFontLoaded(), preloadVideoSceneImages(video)]);

    const { width, height } = getCanvasDimensions(aspect);
    const canvas = options.previewCanvas || document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('CANVAS_UNAVAILABLE');

    const totalSec = prepared.totalDurationSec;

    // Pre-render opening frame 0 before starting captureStream so millisecond 0 is valid
    renderPoetryVideoFrame({
      ctx,
      width,
      height,
      aspect,
      video,
      prepared,
      currentSec: 0,
      totalSec,
      audioLevel: 0,
      style,
    });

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

    const { mimeType } = chooseCaptureMimeType();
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

    const audioStartAt = audioCtx.currentTime + 0.14;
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
      mood: video.category,
    });
    if (ambSrc) {
      activeSources.push(ambSrc);
    }

    // 1000ms chunks reduce container fragmentation while capturing every frame reliably
    recorder.start(1000);
    const captureEndSec = totalSec + 0.25; // clean trailing buffer so final outro frame is never clipped

    await new Promise<void>((resolve, reject) => {
      let stopped = false;
      let rafId: number | null = null;
      let heartbeatId: ReturnType<typeof setInterval> | null = null;

      const clearTimers = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (heartbeatId !== null) {
          clearInterval(heartbeatId);
          heartbeatId = null;
        }
      };

      const abortHandler = () => {
        if (stopped) return;
        stopped = true;
        clearTimers();
        try {
          activeSources.forEach((s) => s.stop());
        } catch {
          // ignore already stopped
        }
        if (recorder.state !== 'inactive') recorder.stop();
        reject(new DOMException('Aborted', 'AbortError'));
      };
      signal?.addEventListener('abort', abortHandler, { once: true });

      const drawTick = () => {
        if (stopped || signal?.aborted) return;
        if (audioCtx.state === 'suspended') {
          void audioCtx.resume().catch(() => {});
        }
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

        const recPercent = 18 + Math.round(Math.min(1, elapsed / totalSec) * 68);
        onProgress?.({
          phase: 'recording',
          percent: Math.min(86, recPercent),
          currentSec: Math.min(elapsed, totalSec),
          totalSec,
          completedSegments: prepared.segments.length,
          totalSegments: prepared.segments.length,
        });

        if (elapsed >= captureEndSec) {
          stopped = true;
          clearTimers();
          signal?.removeEventListener('abort', abortHandler);
          resolve();
        }
      };

      const rafLoop = () => {
        if (stopped) return;
        drawTick();
        if (!stopped) {
          rafId = requestAnimationFrame(rafLoop);
        }
      };

      // Dual heartbeat ensures frames never stall if requestAnimationFrame throttles on mobile
      heartbeatId = setInterval(drawTick, 33);
      rafId = requestAnimationFrame(rafLoop);
    });

    onProgress?.({
      phase: 'finalizing',
      percent: 90,
      currentSec: totalSec,
      totalSec,
      completedSegments: prepared.segments.length,
      totalSegments: prepared.segments.length,
    });

    // Flush trailing encoded bytes cleanly before stopping MediaRecorder
    try {
      activeSources.forEach((s) => s.stop());
    } catch {
      // ignore already stopped
    }
    if (recorder.state === 'recording') {
      try {
        recorder.requestData();
      } catch {
        // some browsers flush on stop only
      }
      await new Promise((resolve) => setTimeout(resolve, 220));
    }
    if ((recorder.state as RecordingState) !== 'inactive') {
      recorder.stop();
    }

    const rawBlob = await donePromise;
    try {
      canvasStream.getTracks().forEach((t) => t.stop());
    } catch {
      // ignore track cleanup errors
    }

    if (rawBlob.size < 1024) {
      throw new Error('EMPTY_RECORDING');
    }

    // Finalize through built-in FFmpeg into a universal fast-start H.264/AAC MP4
    // so Android Gallery, iOS Photos & WhatsApp always display and send 100% full duration.
    onProgress?.({
      phase: 'finalizing',
      percent: 94,
      currentSec: totalSec,
      totalSec,
      completedSegments: prepared.segments.length,
      totalSegments: prepared.segments.length,
    });

    const finalizeResp = await fetch('/api/poetry-video/finalize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Expected-Duration': totalSec.toFixed(2),
      },
      body: rawBlob,
      signal,
    });

    if (!finalizeResp.ok) {
      throw new Error('VIDEO_FINALIZE_FAILED');
    }

    const finalMp4Blob = await finalizeResp.blob();
    if (finalMp4Blob.size < 1024) {
      throw new Error('VIDEO_FINALIZE_FAILED');
    }

    const headerDur = parseFloat(finalizeResp.headers.get('X-Video-Duration') || '');
    const verifiedDurationSec =
      Number.isFinite(headerDur) && headerDur > 0 ? headerDur : totalSec;

    onProgress?.({
      phase: 'finalizing',
      percent: 99,
      currentSec: verifiedDurationSec,
      totalSec: verifiedDurationSec,
      completedSegments: prepared.segments.length,
      totalSegments: prepared.segments.length,
    });

    const aspectTag = aspect === '9:16' ? '9x16' : '16x9';
    const styleTag = style === 'tarannum' ? 'tarannum' : 'taht-ul-lafz';
    const fileName = `urdu-poetry-${video.id}-${aspectTag}-${styleTag}.mp4`;

    return {
      blob: finalMp4Blob,
      mimeType: 'video/mp4',
      extension: 'mp4',
      fileName,
      durationSec: verifiedDurationSec,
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
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Keep Blob URL alive 60s so Android download managers finish saving full MP4 files
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
