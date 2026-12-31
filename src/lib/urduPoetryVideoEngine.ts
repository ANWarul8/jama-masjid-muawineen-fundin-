import type { PoetryAudioStyle } from './urduPoetryData';
import type {
  KineticColorToken,
  KineticCue,
  PoetryVideoAspectRatio,
  PoetryVideoItem,
  StoryShotConfig,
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
import {
  analyzeAudioReactiveProfile,
  sampleAudioReactiveFrame,
  type AudioReactiveFrame,
  type AudioReactiveProfile,
} from './audioReactiveEngine';
import {
  drawDualAudioVisualizer,
  drawHumanSilhouette,
  drawProceduralNatureScene,
  drawSubtitleGlassStrip,
  matchWordToNoorScene,
  type NoorFrameSceneKind,
} from './noorFrameVisualEngine';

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
  audioProfile?: AudioReactiveProfile | null;
}

export interface VideoExportProgress {
  phase: 'audio' | 'recording' | 'uploading' | 'finalizing';
  percent: number;
  currentSec: number;
  totalSec: number;
  completedSegments: number;
  totalSegments: number;
  uploadDoneBytes?: number;
  uploadTotalBytes?: number;
  encodePercent?: number;
}

export interface VideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  fileName: string;
  durationSec: number;
}

export const VIDEO_INTRO_SEC = 3.0;
export const VIDEO_OUTRO_SEC = 2.5;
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

interface RainStreak {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
}

const RAIN_STREAKS: RainStreak[] = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 53 + 11) % 100) / 100,
  y: ((i * 37 + 23) % 100) / 100,
  length: 28 + ((i * 17) % 36),
  speed: 0.42 + ((i * 13) % 28) / 100,
  alpha: 0.08 + ((i * 19) % 12) / 100,
}));

interface BokehOrb {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  phase: number;
  alpha: number;
}

const BOKEH_ORBS: BokehOrb[] = Array.from({ length: 14 }, (_, i) => ({
  x: ((i * 67 + 13) % 92) / 100 + 0.04,
  y: ((i * 43 + 7) % 90) / 100 + 0.05,
  radius: 16 + ((i * 23) % 28),
  speedY: 0.005 + ((i * 7) % 8) / 1000,
  phase: (i * 1.91) % (Math.PI * 2),
  alpha: 0.055 + ((i * 11) % 7) / 100,
}));

const STAR_PARTICLES: StarParticle[] = Array.from({ length: 42 }, (_, i) => ({
  x: ((i * 73 + 17) % 100) / 100,
  y: ((i * 41 + 9) % 100) / 100,
  radius: 1 + ((i * 19) % 24) / 12,
  speedY: 0.006 + ((i * 11) % 14) / 1000,
  phase: (i * 1.37) % (Math.PI * 2),
  alpha: 0.16 + ((i * 29) % 50) / 100,
}));

/**
 * Renders subtle mood-matched ambient motion layers behind typography:
 *  - dard / taubah: soft diagonal rain streaks + gentle floating dust motes
 *  - hamd / naat / sabr / hosla: angled golden dawn light rays + twinkling dust
 *  - akhlaq: warm breathing lantern bokeh orbs + gentle dust
 */
function drawMoodAmbientParticles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  currentSec: number,
  mood: PoetryVideoItem['category'],
  reactive?: AudioReactiveFrame
): void {
  const energy = reactive ? (reactive.isPaused ? 0.15 : 0.45 + reactive.rms * 0.9) : 1;
  const onsetBoost = reactive ? reactive.onset * 0.35 : 0;
  ctx.save();

  // Soft angled golden dawn rays for uplifting/devotional moods
  if (mood === 'hamd' || mood === 'naat' || mood === 'sabr' || mood === 'hosla') {
    const rayPulse = (0.72 + Math.sin(currentSec * 0.55) * 0.28) * Math.min(1.25, 0.72 + energy * 0.4 + onsetBoost * 0.3);
    const rays = [0.16, 0.44, 0.72];
    for (let i = 0; i < rays.length; i += 1) {
      const topX = width * rays[i] + Math.sin(currentSec * 0.25 + i) * width * 0.03;
      const spread = width * (0.11 + (i % 2) * 0.04);
      const grad = ctx.createLinearGradient(topX, 0, topX + width * 0.24, height * 0.82);
      grad.addColorStop(0, `rgba(255, 218, 122, ${0.09 * rayPulse})`);
      grad.addColorStop(0.55, `rgba(255, 209, 102, ${0.035 * rayPulse})`);
      grad.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - spread * 0.35, 0);
      ctx.lineTo(topX + spread * 0.55, 0);
      ctx.lineTo(topX + width * 0.34 + spread, height * 0.9);
      ctx.lineTo(topX + width * 0.14 - spread * 0.4, height * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Warm breathing lantern bokeh orbs for akhlaq/family warmth
  if (mood === 'akhlaq') {
    for (const orb of BOKEH_ORBS) {
      const oy = (((orb.y - currentSec * orb.speedY * (reactive?.isPaused ? 0.45 : 1)) % 1) + 1) % 1;
      const ox = orb.x + Math.sin(currentSec * 0.4 + orb.phase) * 0.015;
      const breathe = (0.65 + Math.sin(currentSec * 0.95 + orb.phase) * 0.35) * (0.78 + energy * 0.35);
      const cx = ox * width;
      const cy = oy * height;
      const r = orb.radius * (1 + (reactive ? reactive.bass * 0.16 : 0));
      const grad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
      grad.addColorStop(0, `rgba(255, 209, 102, ${orb.alpha * breathe * 1.45})`);
      grad.addColorStop(0.55, `rgba(255, 196, 86, ${orb.alpha * breathe * 0.5})`);
      grad.addColorStop(1, 'rgba(255, 196, 86, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Soft diagonal rain streaks for reflective/longing moods
  if (mood === 'dard' || mood === 'taubah') {
    ctx.lineCap = 'round';
    const rainAlphaBoost = reactive ? 0.72 + reactive.high * 0.55 : 1;
    for (const drop of RAIN_STREAKS) {
      const progressY = (((drop.y + currentSec * drop.speed) % 1.15) + 1.15) % 1.15 - 0.08;
      const progressX = (((drop.x - currentSec * drop.speed * 0.18) % 1.15) + 1.15) % 1.15 - 0.08;
      const x1 = progressX * width;
      const y1 = progressY * height;
      ctx.strokeStyle = `rgba(226, 232, 240, ${Math.min(0.42, drop.alpha * rainAlphaBoost)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - drop.length * 0.18, y1 + drop.length);
      ctx.stroke();
    }
  }

  // Subtle floating dust motes / stardust across all moods
  const dustGain = reactive ? (reactive.isPaused ? 0.62 : 0.8 + reactive.mid * 0.45 + onsetBoost) : 1;
  for (const p of STAR_PARTICLES) {
    const py = (((p.y - currentSec * p.speedY) % 1) + 1) % 1;
    const twinkle = 0.52 + Math.sin(currentSec * 1.85 + p.phase) * 0.48;
    ctx.fillStyle = `rgba(255, 224, 146, ${Math.min(0.95, p.alpha * twinkle * 0.88 * dustGain)})`;
    ctx.beginPath();
    ctx.arc(p.x * width, py * height, p.radius * (1 + (reactive ? reactive.high * 0.25 : 0)), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Finds the largest Nastaleeq font size (down to `minSize`) so each misra stays
 * cleanly on a single line (max 2 lines per sher inside the 9:16 Reels safe zone).
 */
function fitUrduLineFontSize(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  maxWidth: number,
  startSize: number,
  minSize: number
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `700 ${size}px ${URDU_FONT_FAMILY}`;
    let fitsAll = true;
    for (const raw of lines) {
      const words = raw.trim().split(/\s+/).filter(Boolean);
      const spaceW = ctx.measureText(' ').width * 1.15;
      const lineW =
        words.reduce((sum, w) => sum + ctx.measureText(w).width, 0) +
        spaceW * Math.max(0, words.length - 1);
      if (lineW > maxWidth) {
        fitsAll = false;
        break;
      }
    }
    if (fitsAll) break;
    size -= 2;
  }
  return size;
}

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

const MIN_VIRAL_VIDEO_SEC = 61.5;

/**
 * Ensures shorter videos (4–6 sher) comfortably reach 60s+ with calm 7–10s
 * visual holds per sher and natural breathing swells for the halal-safe
 * ambience bed — without speeding, slowing, or distorting the narrator's voice.
 */
function expandBufferWithStanzaPauses(
  audioCtx: AudioContext,
  rawBuffer: AudioBuffer,
  rawSegments: PreparedVideoSegment[],
  speechStartBaseSec: number
): { buffer: AudioBuffer; segments: PreparedVideoSegment[] } {
  const rawTotal = speechStartBaseSec + rawBuffer.duration + VIDEO_OUTRO_SEC;
  if (rawTotal >= MIN_VIRAL_VIDEO_SEC || rawSegments.length <= 1) {
    return { buffer: rawBuffer, segments: rawSegments };
  }

  const neededExtra = MIN_VIRAL_VIDEO_SEC - rawTotal;
  const gapCount = rawSegments.length - 1;
  const extraPerGap = Math.min(3.6, neededExtra / gapCount);
  const tailExtra = Math.max(0, neededExtra - extraPerGap * gapCount);

  const sampleRate = rawBuffer.sampleRate;
  const totalSamples = rawBuffer.length;
  const ch0 = rawBuffer.getChannelData(0);
  const winLen = Math.max(64, Math.floor(sampleRate * 0.04)); // 40ms energy window
  const searchRadius = Math.floor(sampleRate * 1.1);

  // Locate the quietest RMS valley near each inter-stanza boundary
  const splitSamples: number[] = [];
  for (let i = 0; i < gapCount; i += 1) {
    const approxSec = Math.max(0.2, rawSegments[i].speechEndSec - speechStartBaseSec);
    const centerSample = Math.min(totalSamples - winLen - 1, Math.max(winLen, Math.floor(approxSec * sampleRate)));
    const prevSplit = i === 0 ? Math.floor(sampleRate * 0.25) : splitSamples[i - 1] + Math.floor(sampleRate * 0.5);
    const lo = Math.max(prevSplit, centerSample - searchRadius);
    const hi = Math.min(totalSamples - winLen - 1, centerSample + searchRadius);

    let bestSample = centerSample;
    let bestRms = Infinity;
    for (let pos = lo; pos <= hi; pos += Math.floor(winLen / 2)) {
      let sumSq = 0;
      for (let s = 0; s < winLen; s += 1) {
        const v = ch0[pos + s];
        sumSq += v * v;
      }
      const rms = sumSq / winLen;
      if (rms < bestRms) {
        bestRms = rms;
        bestSample = pos + Math.floor(winLen / 2);
      }
    }
    splitSamples.push(bestSample);
  }

  const gapSamples = Math.floor(extraPerGap * sampleRate);
  const tailSamples = Math.floor(tailExtra * sampleRate);
  const newLength = totalSamples + gapSamples * gapCount + tailSamples;
  const expanded = audioCtx.createBuffer(rawBuffer.numberOfChannels, newLength, sampleRate);
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.025), 1200);

  for (let ch = 0; ch < rawBuffer.numberOfChannels; ch += 1) {
    const src = rawBuffer.getChannelData(ch);
    const dst = expanded.getChannelData(ch);
    let srcCursor = 0;
    let dstCursor = 0;

    for (let i = 0; i < gapCount; i += 1) {
      const split = splitSamples[i];
      const chunkLen = Math.max(0, split - srcCursor);
      if (chunkLen > 0) {
        dst.set(src.subarray(srcCursor, split), dstCursor);
        // Gentle micro-taper prevents clicks at splice boundaries
        const fLen = Math.min(fadeSamples, Math.floor(chunkLen / 4));
        if (i > 0) {
          for (let f = 0; f < fLen; f += 1) dst[dstCursor + f] *= f / fLen;
        }
        for (let f = 0; f < fLen; f += 1) dst[dstCursor + chunkLen - 1 - f] *= f / fLen;
        dstCursor += chunkLen;
      }
      dstCursor += gapSamples; // silence where halal-safe ambience softly swells
      srcCursor = split;
    }

    const remLen = Math.max(0, totalSamples - srcCursor);
    if (remLen > 0) {
      dst.set(src.subarray(srcCursor, totalSamples), dstCursor);
      const fLen = Math.min(fadeSamples, Math.floor(remLen / 4));
      for (let f = 0; f < fLen; f += 1) dst[dstCursor + f] *= f / fLen;
    }
  }

  // Shift every word/line/segment timestamp identically to stay locked to audio samples
  const shifted: PreparedVideoSegment[] = rawSegments.map((seg, idx) => {
    const shift = idx * extraPerGap;
    const isLast = idx === rawSegments.length - 1;
    const lines = seg.lines.map((ln) => ({
      ...ln,
      startSec: ln.startSec + shift,
      endSec: ln.endSec + shift,
      words: ln.words.map((w) => ({
        ...w,
        startSec: w.startSec + shift,
        endSec: w.endSec + shift,
      })),
    }));
    const speechStartSec = seg.speechStartSec + shift;
    const speechEndSec = seg.speechEndSec + shift;
    return {
      ...seg,
      lines,
      startSec: idx === 0 ? seg.startSec : rawSegments[idx - 1].endSec + idx * extraPerGap,
      speechStartSec,
      speechEndSec,
      endSec: isLast
        ? speechStartBaseSec + expanded.duration
        : seg.endSec + shift + extraPerGap,
    };
  });

  return { buffer: expanded, segments: shifted };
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

  // Single seamless API request for the whole 6–9 sher Nazm (4x quota savings!)
  const wavBytes = await fetchFullPoemWav(video, style, options?.signal);
  const rawAudioBuffer = await audioCtx.decodeAudioData(wavBytes.slice(0));

  const rawSegments = buildPoemSegmentsFromAudioBuffer(video, rawAudioBuffer, VIDEO_INTRO_SEC);
  const { buffer: fullAudioBuffer, segments } = expandBufferWithStanzaPauses(
    audioCtx,
    rawAudioBuffer,
    rawSegments,
    VIDEO_INTRO_SEC
  );
  const audioProfile = analyzeAudioReactiveProfile(fullAudioBuffer);
  const outroStartSec =
    segments[segments.length - 1]?.endSec ?? VIDEO_INTRO_SEC + fullAudioBuffer.duration;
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
    audioProfile,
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
    audioProfile: null,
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
  timeSec: number,
  reactive?: AudioReactiveFrame
): void {
  const pulse =
    (0.88 + Math.sin(timeSec * 1.1) * 0.12) *
    (reactive ? (reactive.isPaused ? 0.85 : 0.92 + reactive.rms * 0.25 + reactive.onset * 0.18) : 1);

  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 3.1);
  halo.addColorStop(0, `rgba(243, 221, 160, ${Math.min(0.45, 0.24 * pulse)})`);
  halo.addColorStop(0.5, `rgba(229, 193, 104, ${Math.min(0.22, 0.08 * pulse)})`);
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
  overPainting = false,
  reactive?: AudioReactiveFrame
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

    // Outdoor high-contrast Nastaleeq: crisp rounded dark outline + razor-sharp white / glowing soft gold (#FFD166)
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = overPainting ? 'rgba(0, 0, 0, 0.78)' : 'rgba(0, 0, 0, 0.42)';
    ctx.lineWidth = overPainting ? 4.4 : 2.6;

    // Pass 1: Crisp dark stroke + deep anchor drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.94)';
    ctx.shadowBlur = overPainting ? 18 : 12;
    ctx.shadowOffsetY = 3;
    ctx.strokeText(item.word, cursorX, y);

    // Pass 2: Clean vibrant fill (active word blooms gently with vocal energy in #FFD166)
    if (isActive) {
      const glowBoost = reactive ? Math.min(10, reactive.mid * 8 + reactive.onset * 4) : 0;
      ctx.shadowColor = `rgba(255, 209, 102, ${Math.min(0.98, 0.85 + (reactive?.rms ?? 0) * 0.14)})`;
      ctx.shadowBlur = (overPainting ? 24 : 20) + glowBoost;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#FFD166';
    } else if (isPast) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#FFFFFF';
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = overPainting ? 'rgba(255, 255, 255, 0.92)' : 'rgba(241, 245, 249, 0.78)';
    }

    ctx.fillText(item.word, cursorX, y);
    cursorX -= w + spaceW;
  }

  ctx.restore();
}

const SCENE_CROSSFADE_SEC = 1.25;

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
  alpha: number,
  shot?: StoryShotConfig,
  currentSec: number = 0
): void {
  if (alpha <= 0.005 || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;

  const clamped = Math.max(0, Math.min(1, progress));
  // Smooth ease-in-out curve for cinematic story camera moves
  const eased = clamped < 0.5 ? 2 * clamped * clamped : 1 - Math.pow(-2 * clamped + 2, 2) / 2;

  let zoom: number;
  let driftX: number;
  let driftY: number;
  let focusX = 0.5;
  let focusY = 0.5;
  let filterStr = 'brightness(1.06) contrast(1.08) saturate(1.16)';

  if (shot) {
    zoom = shot.zoomFrom + (shot.zoomTo - shot.zoomFrom) * eased;
    focusX = Math.max(0.1, Math.min(0.9, shot.focusX));
    focusY = Math.max(0.1, Math.min(0.9, shot.focusY));
    const px = (shot.panXFrom ?? 0) + ((shot.panXTo ?? 0) - (shot.panXFrom ?? 0)) * eased;
    const py = (shot.panYFrom ?? 0) + ((shot.panYTo ?? 0) - (shot.panYFrom ?? 0)) * eased;
    driftX = px * width;
    driftY = py * height;
    if (shot.filter) filterStr = shot.filter;
    if (shot.shake && shot.shake > 0) {
      // Initial rumble settling gently (ideal for ignition start & sudden brake halt)
      const decay = shot.fx === 'brake_dust' ? Math.max(0, 1 - clamped * 2.4) : 0.45 + 0.35 * Math.sin(currentSec * 1.8);
      const amp = shot.shake * decay * Math.min(width, height) * 0.0065;
      driftX += Math.sin(currentSec * 37.3 + sceneIndex) * amp;
      driftY += Math.cos(currentSec * 43.1 + sceneIndex * 2) * amp * 0.7;
    }
  } else {
    const zoomDir = sceneIndex % 2 === 0 ? 1 : -1;
    zoom = zoomDir === 1 ? 1.03 + clamped * 0.095 : 1.125 - clamped * 0.085;
    driftX = (sceneIndex % 3 === 0 ? 1 : sceneIndex % 3 === 1 ? -1 : 0.4) * (clamped - 0.5) * width * 0.028;
    driftY = (sceneIndex % 2 === 0 ? -1 : 1) * (clamped - 0.5) * height * 0.022;
  }

  const baseScale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
  const drawW = img.naturalWidth * baseScale * zoom;
  const drawH = img.naturalHeight * baseScale * zoom;

  // Position image around normalized focal point, clamped safely to avoid black edges
  let drawX = width * 0.5 - drawW * focusX + driftX;
  let drawY = height * 0.5 - drawH * focusY + driftY;
  drawX = Math.min(0, Math.max(width - drawW, drawX));
  drawY = Math.min(0, Math.max(height - drawH, drawY));

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  if ('filter' in ctx) {
    ctx.filter = filterStr;
  }
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  if ('filter' in ctx) {
    ctx.filter = 'none';
  }
  ctx.restore();
}

/**
 * Renders animated story-specific lighting & atmospheric FX overlays
 * (key sparks, headlight beams, braking dust puffs, lantern glow, heaven sunbeams).
 */
function drawStoryShotFx(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  currentSec: number,
  shot: StoryShotConfig,
  progress: number
): void {
  if (shot.fx === 'none') return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  if (shot.fx === 'spark') {
    const pulse = 0.72 + 0.28 * Math.sin(currentSec * 6.5);
    const sx = width * (shot.focusX > 0.6 ? 0.62 : 0.54);
    const sy = height * (shot.focusY > 0.5 ? 0.56 : 0.42);
    const r = Math.min(width, height) * (0.28 + 0.06 * Math.sin(currentSec * 4.2));
    const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    grad.addColorStop(0, `rgba(255, 244, 196, ${0.42 * pulse})`);
    grad.addColorStop(0.35, `rgba(255, 198, 92, ${0.22 * pulse})`);
    grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    // Subtle shimmering starburst rays
    ctx.translate(sx, sy);
    ctx.rotate(currentSec * 0.28);
    ctx.strokeStyle = `rgba(255, 232, 152, ${0.24 * pulse})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const len = r * (i % 2 === 0 ? 0.68 : 0.42);
      ctx.beginPath();
      ctx.moveTo(-len, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
      ctx.rotate(Math.PI / 6);
    }
  } else if (shot.fx === 'headlights') {
    const sweep = Math.sin(currentSec * 1.4) * width * 0.03;
    const beam = ctx.createRadialGradient(
      width * 0.66 + sweep,
      height * 0.5,
      Math.min(width, height) * 0.04,
      width * 0.85 + sweep,
      height * 0.56,
      Math.max(width, height) * 0.62
    );
    beam.addColorStop(0, 'rgba(255, 242, 188, 0.34)');
    beam.addColorStop(0.42, 'rgba(255, 200, 102, 0.16)');
    beam.addColorStop(1, 'rgba(255, 168, 56, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, width, height);
  } else if (shot.fx === 'brake_dust') {
    ctx.globalCompositeOperation = 'source-over';
    const lift = Math.min(1, progress * 1.6);
    for (let i = 0; i < 7; i += 1) {
      const cx = width * (0.08 + i * 0.14) + Math.sin(currentSec * 0.9 + i * 1.7) * width * 0.04;
      const cy = height * (0.86 - lift * 0.14) + Math.cos(currentSec * 0.7 + i * 1.3) * height * 0.03;
      const r = Math.min(width, height) * (0.18 + (i % 3) * 0.06);
      const puff = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const a = 0.16 * (1 - lift * 0.35);
      puff.addColorStop(0, `rgba(232, 186, 122, ${a})`);
      puff.addColorStop(1, 'rgba(180, 124, 62, 0)');
      ctx.fillStyle = puff;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shot.fx === 'sunbeams') {
    const ox = width * 0.52;
    const oy = height * 0.18;
    const rayCount = 7;
    const maxLen = Math.max(width, height) * 1.15;
    for (let i = 0; i < rayCount; i += 1) {
      const baseAngle = Math.PI * 0.18 + (i / (rayCount - 1)) * Math.PI * 0.64;
      const sway = Math.sin(currentSec * 0.45 + i * 1.1) * 0.04;
      const spread = 0.075;
      const alpha = 0.07 + 0.05 * Math.sin(currentSec * 0.8 + i * 1.9);
      const grad = ctx.createLinearGradient(
        ox,
        oy,
        ox + Math.cos(baseAngle + sway) * maxLen,
        oy + Math.sin(baseAngle + sway) * maxLen
      );
      grad.addColorStop(0, `rgba(255, 232, 148, ${alpha * 1.8})`);
      grad.addColorStop(0.55, `rgba(255, 206, 102, ${alpha * 0.6})`);
      grad.addColorStop(1, 'rgba(255, 196, 84, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(baseAngle + sway - spread) * maxLen, oy + Math.sin(baseAngle + sway - spread) * maxLen);
      ctx.lineTo(ox + Math.cos(baseAngle + sway + spread) * maxLen, oy + Math.sin(baseAngle + sway + spread) * maxLen);
      ctx.closePath();
      ctx.fill();
    }
  } else if (shot.fx === 'lantern') {
    const flicker = 0.84 + 0.16 * (Math.sin(currentSec * 5.2) * 0.6 + Math.sin(currentSec * 11.7) * 0.4);
    const lx = width * 0.5;
    const ly = height * 0.25;
    const r = Math.min(width, height) * 0.56;
    const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, r);
    glow.addColorStop(0, `rgba(255, 214, 118, ${0.26 * flicker})`);
    glow.addColorStop(0.5, `rgba(245, 158, 42, ${0.1 * flicker})`);
    glow.addColorStop(1, 'rgba(245, 130, 20, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  } else if (shot.fx === 'dust') {
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 18; i += 1) {
      const seed = (i + 1) * 97.3;
      const x = (((seed * 13.7 + currentSec * (14 + (i % 4) * 5)) % width) + width) % width;
      const y = (((seed * 7.3 - currentSec * (8 + (i % 3) * 4)) % height) + height) % height;
      const size = 1.4 + (i % 3) * 1.1;
      const alpha = 0.22 + 0.18 * Math.sin(currentSec * 1.6 + seed);
      ctx.fillStyle = `rgba(255, 224, 152, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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

  // When a video holds more unique symbolic scenes than stanzas (e.g. 6 bright scenes on a 4–5 sher poem),
  // distribute all unique scenes evenly across the poem timeline so every single scene visibly appears.
  const activeSpans: Array<{ startSec: number; endSec: number }> =
    count > timelineSpans.length
      ? Array.from({ length: count }, (_, i) => {
          const spanTotal = Math.max(1, outroStart - introEnd);
          const step = spanTotal / count;
          return {
            startSec: introEnd + i * step,
            endSec: introEnd + (i + 1) * step,
          };
        })
      : timelineSpans;

  let activeIdx = 0;
  for (let i = 0; i < activeSpans.length; i += 1) {
    if (currentSec >= activeSpans[i].startSec) {
      activeIdx = Math.min(count - 1, i);
    }
  }

  const curStart = activeSpans[activeIdx]?.startSec ?? introEnd;
  const nextStart = activeSpans[activeIdx + 1]?.startSec ?? outroStart;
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
  const reactive = sampleAudioReactiveFrame(prepared?.audioProfile, currentSec, introEnd, audioLevel);
  const sceneUrls = video.lineBackgrounds && video.lineBackgrounds.length > 0 ? video.lineBackgrounds : null;
  const useProcedural = Boolean(video.useProceduralScenes && video.noorFrameCues && video.noorFrameCues.length > 0);
  let renderedPaintedScene = false;
  let activeLineSceneIdx = 0;

  // 1a. Procedural NoorFrame Word-by-Word Nature & Strict Silhouette-Only Background
  if (useProcedural && video.noorFrameCues) {
    const cues = video.noorFrameCues;
    let segIdx = 0;
    let segProgress = 0;
    let activeWordText = '';
    if (prepared && prepared.segments.length > 0) {
      if (currentSec < introEnd) {
        segIdx = 0;
        segProgress = Math.min(1, currentSec / Math.max(0.5, introEnd));
      } else if (currentSec >= outroStart) {
        segIdx = Math.min(cues.length - 1, prepared.segments.length - 1);
        segProgress = Math.min(1, (currentSec - outroStart) / Math.max(0.5, totalSec - outroStart));
      } else {
        const found = prepared.segments.findIndex(
          (s) => currentSec >= s.startSec && currentSec < s.endSec
        );
        segIdx = found === -1 ? prepared.segments.length - 1 : found;
        const seg = prepared.segments[segIdx];
        const span = Math.max(0.8, seg.endSec - seg.startSec);
        segProgress = Math.max(0, Math.min(1, (currentSec - seg.startSec) / span));
        for (const ln of seg.lines) {
          for (const wd of ln.words) {
            if (currentSec >= wd.startSec) activeWordText = wd.word;
          }
        }
      }
    }
    const clampedIdx = Math.max(0, Math.min(cues.length - 1, segIdx));
    activeLineSceneIdx = clampedIdx;
    const activeCue = cues[clampedIdx];
    const prevCue = clampedIdx > 0 ? cues[clampedIdx - 1] : null;
    const wordScene: NoorFrameSceneKind | null = activeWordText
      ? matchWordToNoorScene(activeWordText)
      : null;
    const targetScene: NoorFrameSceneKind = wordScene ?? activeCue.scene;
    const baseScene: NoorFrameSceneKind = prevCue ? prevCue.scene : activeCue.scene;
    const crossFadeSec = 0.85;
    const activeSegStart =
      prepared?.segments[segIdx]?.startSec ?? introEnd;
    const blendAlpha =
      prevCue && currentSec >= activeSegStart && currentSec - activeSegStart < crossFadeSec
        ? Math.max(0, Math.min(1, (currentSec - activeSegStart) / crossFadeSec))
        : 1;

    ctx.fillStyle = '#021610';
    ctx.fillRect(0, 0, width, height);

    if (prevCue && blendAlpha < 0.995) {
      drawProceduralNatureScene(ctx, width, height, baseScene, currentSec, 1, reactive, 1);
    }
    drawProceduralNatureScene(
      ctx,
      width,
      height,
      targetScene,
      currentSec,
      segProgress,
      reactive,
      prevCue && blendAlpha < 0.995 ? blendAlpha : 1
    );
    drawHumanSilhouette(ctx, width, height, activeCue.silhouette, currentSec, reactive);

    // Subtle emerald-dark bottom scrim keeps frosted Nastaliq subtitle bar crisp
    const storyScrim = ctx.createLinearGradient(0, 0, 0, height);
    storyScrim.addColorStop(0, 'rgba(2, 18, 13, 0.34)');
    storyScrim.addColorStop(0.18, 'rgba(2, 18, 13, 0.04)');
    storyScrim.addColorStop(0.56, 'rgba(2, 18, 13, 0.06)');
    storyScrim.addColorStop(0.76, 'rgba(2, 18, 13, 0.42)');
    storyScrim.addColorStop(1, 'rgba(2, 18, 13, 0.78)');
    ctx.fillStyle = storyScrim;
    ctx.fillRect(0, 0, width, height);
    renderedPaintedScene = true;
  } else if (sceneUrls) {
    // 1b. Custom Per-Line Painted Cinematic Background (if provided) OR Deep Emerald Gradient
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
    const prevShot = sceneState.prevIdx !== null ? video.storyShots?.[sceneState.prevIdx] : undefined;
    const activeShot = video.storyShots?.[sceneState.activeIdx];

    if (prevImg) {
      drawCoverKenBurnsImage(
        ctx,
        prevImg,
        width,
        height,
        sceneState.prevProgress,
        sceneState.prevIdx ?? 0,
        1,
        prevShot,
        currentSec
      );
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
        prevImg ? sceneState.blendAlpha : 1,
        activeShot,
        currentSec
      );
      renderedPaintedScene = true;
    }

    if (activeShot) {
      drawStoryShotFx(ctx, width, height, currentSec, activeShot, sceneState.activeProgress);
    }

    if (video.isAnimatedStory) {
      // Story mode: keep upper 65% crystal-clear for 3D animated characters & action;
      // apply smooth lower safe-zone scrim behind bold bilingual narration subtitles.
      const storyScrim = ctx.createLinearGradient(0, 0, 0, height);
      storyScrim.addColorStop(0, 'rgba(10, 6, 4, 0.36)');
      storyScrim.addColorStop(0.14, 'rgba(10, 6, 4, 0.04)');
      storyScrim.addColorStop(0.54, 'rgba(10, 6, 4, 0.0)');
      storyScrim.addColorStop(0.70, 'rgba(10, 6, 4, 0.44)');
      storyScrim.addColorStop(0.86, 'rgba(10, 6, 4, 0.72)');
      storyScrim.addColorStop(1, 'rgba(10, 6, 4, 0.86)');
      ctx.fillStyle = storyScrim;
      ctx.fillRect(0, 0, width, height);
    } else {
      // Outdoor sunlit contrast system: keep skies, domes & lanterns bright and vibrant,
      // using only a light edge safe-frame + subtle focused center shadow band behind Urdu lines.
      const edgeScrim = ctx.createLinearGradient(0, 0, 0, height);
      edgeScrim.addColorStop(0, 'rgba(4, 14, 12, 0.34)');
      edgeScrim.addColorStop(0.18, 'rgba(4, 14, 12, 0.04)');
      edgeScrim.addColorStop(0.32, 'rgba(4, 14, 12, 0.0)');
      edgeScrim.addColorStop(0.66, 'rgba(4, 14, 12, 0.0)');
      edgeScrim.addColorStop(0.82, 'rgba(4, 14, 12, 0.24)');
      edgeScrim.addColorStop(1, 'rgba(4, 14, 12, 0.50)');
      ctx.fillStyle = edgeScrim;
      ctx.fillRect(0, 0, width, height);

      const centerBandY = height * (isPortrait ? 0.45 : 0.44);
      const bandHalfH = height * (isPortrait ? 0.19 : 0.22);
      const centerBand = ctx.createLinearGradient(0, centerBandY - bandHalfH, 0, centerBandY + bandHalfH);
      centerBand.addColorStop(0, 'rgba(4, 14, 12, 0)');
      centerBand.addColorStop(0.28, 'rgba(4, 14, 12, 0.28)');
      centerBand.addColorStop(0.5, 'rgba(4, 14, 12, 0.40)');
      centerBand.addColorStop(0.72, 'rgba(4, 14, 12, 0.28)');
      centerBand.addColorStop(1, 'rgba(4, 14, 12, 0)');
      ctx.fillStyle = centerBand;
      ctx.fillRect(0, centerBandY - bandHalfH, width, bandHalfH * 2);
    }

    const vignette = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      Math.min(width, height) * 0.34,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.82
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(4, 14, 12, 0.22)');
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
      currentSec,
      reactive
    );
  }

  // 3. Mood-Aware Ambient Motion Layer (rain streaks, dawn light rays, lantern bokeh & dust motes)
  drawMoodAmbientParticles(ctx, width, height, currentSec, video.category, reactive);

  // 4. Refined Double Islamic Frame & Corner Filigree (subtly breathes with vocal loudness)
  const pad = isPortrait ? 30 : 28;
  const frameGlow = reactive.isPaused ? 0 : Math.min(0.22, reactive.rms * 0.18 + reactive.onset * 0.1);
  ctx.save();
  ctx.strokeStyle = `rgba(229, 193, 104, ${(0.28 + frameGlow).toFixed(3)})`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.strokeStyle = `rgba(229, 193, 104, ${(0.14 + frameGlow * 0.55).toFixed(3)})`;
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

      drawDualAudioVisualizer(
        ctx,
        width / 2,
        height - (isPortrait ? 68 : 38),
        isPortrait ? 220 : 250,
        currentSec,
        reactive,
        style,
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

  // 5. Top Arch / Bismillah & Mood Heading (High-Contrast Outdoor Legibility)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.68)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#FFE9A3';
  ctx.font = `600 ${isPortrait ? 34 : 30}px "Scheherazade New", "Amiri", serif`;
  ctx.strokeText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', width / 2, isPortrait ? 110 : 78);
  ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', width / 2, isPortrait ? 110 : 78);

  ctx.lineWidth = 2.6;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${isPortrait ? 26 : 22}px ${URDU_FONT_FAMILY}`;
  ctx.strokeText(video.moodBadgeUr, width / 2, isPortrait ? 168 : 122);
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
    // 0–3s viral visual hook: warm light-ray reveal + strongest opening emotional line
    const t = Math.min(1, currentSec / 0.65);
    const fadeOut = currentSec > introEnd - 0.55 ? (introEnd - currentSec) / 0.55 : 1;
    const alpha = Math.max(0, Math.min(1, t * fadeOut));
    const hookLine = (video.stanzas[0]?.[0] || video.titleUr).trim();

    ctx.save();
    // Warm golden reveal flare
    const flareAlpha = Math.max(0, Math.min(1, Math.sin((currentSec / Math.max(0.5, introEnd)) * Math.PI)));
    const flare = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.04,
      width * 0.5,
      height * 0.45,
      Math.min(width, height) * 0.62
    );
    flare.addColorStop(0, `rgba(255, 209, 102, ${0.24 * flareAlpha})`);
    flare.addColorStop(0.45, `rgba(255, 209, 102, ${0.08 * flareAlpha})`);
    flare.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = flare;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';

    const maxHookWidth = width * (isPortrait ? 0.86 : 0.82);
    const hookFontSize = fitUrduLineFontSize(
      ctx,
      [hookLine],
      maxHookWidth,
      isPortrait ? 60 : 54,
      isPortrait ? 38 : 34
    );

    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.lineWidth = 4.4;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.94)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 3;
    ctx.font = `700 ${hookFontSize}px ${URDU_FONT_FAMILY}`;
    ctx.strokeText(hookLine, width / 2, height * (isPortrait ? 0.43 : 0.42));
    ctx.shadowColor = 'rgba(255, 209, 102, 0.78)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#FFD166';
    ctx.fillText(hookLine, width / 2, height * (isPortrait ? 0.43 : 0.42));

    ctx.lineWidth = 3.6;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isPortrait ? 44 : 36}px ${URDU_FONT_FAMILY}`;
    ctx.strokeText(video.titleUr, width / 2, height * (isPortrait ? 0.55 : 0.56));
    ctx.fillText(video.titleUr, width / 2, height * (isPortrait ? 0.55 : 0.56));

    ctx.shadowBlur = 10;
    ctx.direction = 'ltr';
    ctx.lineWidth = 2.4;
    ctx.fillStyle = '#FFD166';
    ctx.font = `700 ${isPortrait ? 20 : 17}px ${DISPLAY_FONT_FAMILY}`;
    ctx.strokeText(video.penNameEn.toUpperCase(), width / 2, height * (isPortrait ? 0.62 : 0.65));
    ctx.fillText(
      video.penNameEn.toUpperCase(),
      width / 2,
      height * (isPortrait ? 0.62 : 0.65)
    );
    ctx.restore();
  } else if (isOutro) {
    // 2.5s reflective fade outro + minimal share prompt (keeps bright scene softly visible)
    const fadeIn = Math.min(1, (currentSec - outroStart) / 0.75);
    ctx.save();
    ctx.fillStyle = `rgba(4, 14, 12, ${0.38 * fadeIn})`;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = fadeIn;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.76)';

    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = '#FFD166';
    ctx.font = `700 ${isPortrait ? 60 : 52}px ${URDU_FONT_FAMILY}`;
    ctx.strokeText('جزاک اللہ خیراً', width / 2, height * 0.41);
    ctx.fillText('جزاک اللہ خیراً', width / 2, height * 0.41);

    ctx.lineWidth = 3.2;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${isPortrait ? 42 : 34}px ${URDU_FONT_FAMILY}`;
    ctx.strokeText(`— ${video.penNameUr}`, width / 2, height * 0.52);
    ctx.fillText(`— ${video.penNameUr}`, width / 2, height * 0.52);

    ctx.direction = 'ltr';
    ctx.lineWidth = 2.6;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 ${isPortrait ? 21 : 18}px ${LATIN_FONT_FAMILY}`;
    ctx.strokeText('Apne waldain / doston ke sath share karein', width / 2, height * 0.61);
    ctx.fillText('Apne waldain / doston ke sath share karein', width / 2, height * 0.61);

    ctx.fillStyle = '#FFD166';
    ctx.font = `700 ${isPortrait ? 18 : 16}px ${DISPLAY_FONT_FAMILY}`;
    ctx.strokeText('MUAWINEEN UNIFIED HUB', width / 2, height * 0.67);
    ctx.fillText('MUAWINEEN UNIFIED HUB', width / 2, height * 0.67);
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

    // Smooth couplet cross-fade transition
    let verseAlpha = 1;
    if (activeSeg) {
      const sinceStart = currentSec - activeSeg.startSec;
      const untilEnd = activeSeg.endSec - currentSec;
      if (sinceStart < 0.4) verseAlpha = Math.max(0.05, sinceStart / 0.4);
      if (untilEnd < 0.4) verseAlpha = Math.max(0.05, untilEnd / 0.4);
    }

    if (displayStanza) {
      const isStory = Boolean(video.isAnimatedStory);
      const maxTextWidth = width * (isPortrait ? 0.86 : 0.84);
      // +30% extra-bold Nastaleeq size, auto-fitted so each misra stays on 1 clean line (2 lines max per beat)
      const targetFontSize = isStory ? (isPortrait ? 60 : 52) : isPortrait ? 72 : 64;
      const minFontSize = isStory ? (isPortrait ? 38 : 34) : isPortrait ? 42 : 38;
      const rawPair = [displayStanza[0], displayStanza[1]];

      ctx.save();
      ctx.globalAlpha = verseAlpha;
      const fittedFontSize = fitUrduLineFontSize(
        ctx,
        rawPair,
        maxTextWidth,
        targetFontSize,
        minFontSize
      );
      ctx.font = `700 ${fittedFontSize}px ${URDU_FONT_FAMILY}`;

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

      const lineHeight = fittedFontSize * (isStory ? (isPortrait ? 1.82 : 1.72) : isPortrait ? 2.02 : 1.88);
      const blockHeight = visualRows.length * lineHeight;
      const centerZoneY = isStory ? height * (isPortrait ? 0.72 : 0.72) : height * (isPortrait ? 0.45 : 0.44);
      const startY = centerZoneY - blockHeight / 2 + lineHeight / 2;

      if (useProcedural) {
        const stripPadX = isPortrait ? 38 : 66;
        const stripTop = startY - lineHeight * 0.56;
        const hasHiCap = Boolean(isStory && video.captionHiLines && video.captionHiLines[activeIdx]);
        const stripBottom = Math.min(
          height - (isPortrait ? 174 : 96),
          startY + blockHeight + (hasHiCap ? (isPortrait ? 68 : 50) : (isPortrait ? 26 : 18))
        );
        drawSubtitleGlassStrip(
          ctx,
          stripPadX,
          stripTop,
          width - stripPadX * 2,
          Math.max(lineHeight, stripBottom - stripTop),
          reactive.rms
        );
      }

      for (let r = 0; r < visualRows.length; r += 1) {
        drawSyncedUrduRow(
          ctx,
          visualRows[r],
          width / 2,
          startY + r * lineHeight,
          currentSec,
          renderedPaintedScene,
          reactive
        );
      }

      if (isStory && video.captionHiLines && video.captionHiLines[activeIdx]) {
        const hiLine = video.captionHiLines[activeIdx];
        const hiFontSize = isPortrait ? 27 : 23;
        const hiY = Math.min(
          height - (isPortrait ? 196 : 114),
          startY + blockHeight + (isPortrait ? 18 : 10)
        );
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'ltr';
        ctx.font = `700 ${hiFontSize}px 'Noto Sans Devanagari', 'Hind', system-ui, sans-serif`;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = isPortrait ? 6 : 5;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.strokeText(hiLine, width / 2, hiY, maxTextWidth);
        ctx.fillStyle = '#FFD166';
        ctx.fillText(hiLine, width / 2, hiY, maxTextWidth);

        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.font = `700 ${isPortrait ? 16 : 14}px ${DISPLAY_FONT_FAMILY}`;
        ctx.strokeText(video.penNameEn.toUpperCase(), width / 2, hiY + (isPortrait ? 38 : 28));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fillText(video.penNameEn.toUpperCase(), width / 2, hiY + (isPortrait ? 38 : 28));
      } else {
        // Bold dignified pen-name clearly visible below every couplet
        const poetY = Math.min(
          height - (isPortrait ? 268 : 162),
          startY + blockHeight + (isPortrait ? 48 : 30)
        );
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';
        ctx.shadowColor = 'rgba(0,0,0,0.92)';
        ctx.shadowBlur = renderedPaintedScene ? 20 : 12;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = '#FFD166';
        ctx.font = `700 ${isPortrait ? 40 : 32}px ${URDU_FONT_FAMILY}`;
        ctx.fillText(`— ${video.penNameUr}`, width / 2, poetY);

        ctx.shadowBlur = renderedPaintedScene ? 12 : 6;
        ctx.direction = 'ltr';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.font = `700 ${isPortrait ? 18 : 15}px ${DISPLAY_FONT_FAMILY}`;
        ctx.fillText(video.penNameEn.toUpperCase(), width / 2, poetY + (isPortrait ? 40 : 32));
      }
      ctx.restore();
    }

    // Scene / Stanza progress indicator dots (positioned inside Facebook Reels safe zone)
    const dotCount = sceneUrls ? sceneUrls.length : prepared?.segments.length ?? video.totalVerses;
    const dotActive = sceneUrls ? activeLineSceneIdx : activeIdx;
    if (dotCount > 1) {
      const dotGap = 16;
      const dotY = height - (isPortrait ? 162 : 84);
      const startX = width / 2 - ((dotCount - 1) * dotGap) / 2;
      ctx.save();
      for (let d = 0; d < dotCount; d += 1) {
        ctx.beginPath();
        ctx.arc(startX + d * dotGap, dotY, d === dotActive ? 5 : 3, 0, Math.PI * 2);
        ctx.fillStyle =
          d === dotActive
            ? '#FFD166'
            : d < dotActive
              ? 'rgba(255,209,102,0.62)'
              : 'rgba(255,255,255,0.3)';
        ctx.fill();
      }
      ctx.restore();
    }

    // Style-matched dual audio-reactive visualizer (tarannum flowing ribbon vs taht_ul_lafz bars)
    drawDualAudioVisualizer(
      ctx,
      width / 2,
      height - (isPortrait ? 120 : 48),
      isPortrait ? 248 : 268,
      currentSec,
      reactive,
      style,
      isSpeaking
    );
  }

  // 6b. Subtle lower safe-area watermark (clear of Facebook Reels bottom UI bar)
  if (!isOutro) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.font = `600 ${isPortrait ? 15 : 13}px ${DISPLAY_FONT_FAMILY}`;
    ctx.fillText('MUAWINEEN UNIFIED HUB', width / 2, height - (isPortrait ? 196 : 112));
    ctx.restore();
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
export interface FinalizedVideoJob {
  jobId: string;
  token: string;
  downloadUrl: string;
  sizeBytes: number;
  durationSec: number;
  fileName: string;
  aspect: PoetryVideoAspectRatio;
  expiresAt: number;
  supportsRange: boolean;
}

export interface RecordedPoetryVideoRaw {
  rawBlob: Blob;
  mimeType: string;
  extension: 'mp4' | 'webm';
  fileName: string;
  durationSec: number;
  aspect: PoetryVideoAspectRatio;
}

interface PoetryVideoExportOptions {
  video: PoetryVideoItem;
  style: PoetryAudioStyle;
  aspect: PoetryVideoAspectRatio;
  mushairaWarmth?: boolean;
  prepared?: PreparedPoetryVideo | null;
  previewCanvas?: HTMLCanvasElement | null;
  signal?: AbortSignal;
  onProgress?: (progress: VideoExportProgress) => void;
}

export async function exportPoetryVideo(
  options: PoetryVideoExportOptions
): Promise<VideoExportResult> {
  return (await runPoetryVideoExportPipeline(options, 'blob')) as VideoExportResult;
}

/**
 * Records the poetry video at fast WhatsApp-friendly 720p HD and returns the raw
 * blob so callers can run chunked server MP4 conversion with retry AND keep a
 * direct save fallback if the server is temporarily unreachable.
 */
export async function recordPoetryVideoRaw(
  options: PoetryVideoExportOptions
): Promise<RecordedPoetryVideoRaw> {
  return (await runPoetryVideoExportPipeline(options, 'raw')) as RecordedPoetryVideoRaw;
}

/**
 * Uploads a recorded blob in resilient 2 MB chunks (avoiding proxy size caps),
 * starts background 720p HD FFmpeg encoding, and polls live encode progress %
 * until the 30-min Range-resumable MP4 job is ready.
 */
export async function uploadAndEncodePoetryVideo(options: {
  raw: RecordedPoetryVideoRaw;
  signal?: AbortSignal;
  onProgress?: (progress: VideoExportProgress) => void;
}): Promise<FinalizedVideoJob> {
  const { raw, signal, onProgress } = options;
  const totalBytes = raw.rawBlob.size;

  const sleepWithAbort = (ms: number): Promise<void> => {
    if (signal?.aborted) return Promise.reject(new Error('CANCELLED'));
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        signal?.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        window.clearTimeout(timer);
        reject(new Error('CANCELLED'));
      };
      signal?.addEventListener('abort', onAbort, { once: true });
    });
  };

  const BACKOFF_MS = [1000, 2000, 4000, 8000, 16000];
  const isRetryableStatus = (s: number) => s === 408 || s === 425 || s === 429 || (s >= 500 && s <= 599);

  // 1. Init session (up to 3 retries on transient errors)
  let initData: {
    uploadId: string;
    token: string;
    chunkSizeBytes: number;
    fileName?: string;
  } | null = null;
  let initLastErr: Error | null = null;
  for (let attempt = 0; attempt <= 3; attempt += 1) {
    if (signal?.aborted) throw new Error('CANCELLED');
    if (attempt > 0) await sleepWithAbort(BACKOFF_MS[Math.min(attempt - 1, BACKOFF_MS.length - 1)]);
    try {
      const initResp = await fetch('/api/poetry-video/upload/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expectedBytes: totalBytes,
          expectedDurationSec: raw.durationSec,
          aspect: raw.aspect,
          fileName: raw.fileName,
        }),
        signal,
      });
      if (!initResp.ok) {
        if (initResp.status === 413) throw new Error('VIDEO_TOO_LARGE');
        if (initResp.status === 429 && attempt === 3) throw new Error('RATE_LIMITED');
        if (!isRetryableStatus(initResp.status)) throw new Error('VIDEO_FINALIZE_FAILED');
        throw new Error(`INIT_HTTP_${initResp.status}`);
      }
      initData = (await initResp.json()) as {
        uploadId: string;
        token: string;
        chunkSizeBytes: number;
        fileName?: string;
      };
      break;
    } catch (err) {
      if (signal?.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
        throw new Error('CANCELLED');
      }
      initLastErr = err instanceof Error ? err : new Error('VIDEO_FINALIZE_FAILED');
      if (initLastErr.message === 'VIDEO_TOO_LARGE' || initLastErr.message === 'VIDEO_FINALIZE_FAILED') {
        throw initLastErr;
      }
    }
  }
  if (!initData) {
    throw initLastErr || new Error('VIDEO_FINALIZE_FAILED');
  }

  const chunkSize = Math.max(256 * 1024, Number(initData.chunkSizeBytes || 2 * 1024 * 1024));
  const uploadId = initData.uploadId;
  const uploadToken = initData.token;

  const cleanupUpload = () => {
    void fetch(
      `/api/poetry-video/upload/${encodeURIComponent(uploadId)}?token=${encodeURIComponent(uploadToken)}`,
      { method: 'DELETE' }
    ).catch(() => {});
  };

  let offset = 0;
  let chunkIndex = 0;
  try {
    while (offset < totalBytes) {
      if (signal?.aborted) {
        cleanupUpload();
        throw new Error('CANCELLED');
      }
      const end = Math.min(offset + chunkSize, totalBytes);
      const slice = raw.rawBlob.slice(offset, end);

      let uploaded = false;
      let lastErr: Error | null = null;
      for (let attempt = 0; attempt <= 5; attempt += 1) {
        if (signal?.aborted) {
          cleanupUpload();
          throw new Error('CANCELLED');
        }
        if (attempt > 0) {
          await sleepWithAbort(BACKOFF_MS[Math.min(attempt - 1, BACKOFF_MS.length - 1)]);
        }
        try {
          const putResp = await fetch(
            `/api/poetry-video/upload/${encodeURIComponent(uploadId)}/chunk?index=${chunkIndex}&token=${encodeURIComponent(uploadToken)}`,
            {
              method: 'PUT',
              headers: { 'Content-Type': 'application/octet-stream' },
              body: slice,
              signal,
            }
          );
          if (!putResp.ok) {
            if (putResp.status === 413) throw new Error('VIDEO_TOO_LARGE');
            if (putResp.status === 404) throw new Error('UPLOAD_EXPIRED');
            if (!isRetryableStatus(putResp.status)) throw new Error(`CHUNK_HTTP_${putResp.status}`);
            throw new Error(`CHUNK_RETRY_${putResp.status}`);
          }
          uploaded = true;
          break;
        } catch (err) {
          if (signal?.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
            cleanupUpload();
            throw new Error('CANCELLED');
          }
          lastErr = err instanceof Error ? err : new Error('CHUNK_UPLOAD_FAILED');
          if (
            lastErr.message === 'VIDEO_TOO_LARGE' ||
            lastErr.message === 'UPLOAD_EXPIRED' ||
            lastErr.message.startsWith('CHUNK_HTTP_')
          ) {
            break;
          }
        }
      }

      if (!uploaded) {
        cleanupUpload();
        throw lastErr || new Error('CHUNK_UPLOAD_FAILED');
      }

      offset = end;
      chunkIndex += 1;
      const uploadRatio = offset / Math.max(1, totalBytes);
      onProgress?.({
        phase: 'uploading',
        percent: Math.min(89, 80 + Math.round(uploadRatio * 9)),
        currentSec: raw.durationSec,
        totalSec: raw.durationSec,
        completedSegments: chunkIndex,
        totalSegments: Math.ceil(totalBytes / chunkSize),
        uploadDoneBytes: offset,
        uploadTotalBytes: totalBytes,
      });
    }

    // 2. Kick off non-blocking background 720p HD FFmpeg encode (with retry on transient 5xx/429)
    let jobInit: { jobId: string; token: string } | null = null;
    let completeLastErr: Error | null = null;
    for (let attempt = 0; attempt <= 3; attempt += 1) {
      if (signal?.aborted) throw new Error('CANCELLED');
      if (attempt > 0) await sleepWithAbort(BACKOFF_MS[Math.min(attempt - 1, BACKOFF_MS.length - 1)]);
      try {
        const completeResp = await fetch(
          `/api/poetry-video/upload/${encodeURIComponent(uploadId)}/complete?token=${encodeURIComponent(uploadToken)}`,
          { method: 'POST', signal }
        );
        if (completeResp.status === 404) {
          throw new Error('UPLOAD_EXPIRED');
        }
        if (!completeResp.ok) {
          if (!isRetryableStatus(completeResp.status)) {
            throw new Error('VIDEO_FINALIZE_FAILED');
          }
          throw new Error(`COMPLETE_HTTP_${completeResp.status}`);
        }
        const parsed = (await completeResp.json()) as { jobId: string; token: string };
        if (!parsed.jobId || !parsed.token) {
          throw new Error('VIDEO_FINALIZE_FAILED');
        }
        jobInit = parsed;
        break;
      } catch (err) {
        if (signal?.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          throw new Error('CANCELLED');
        }
        completeLastErr = err instanceof Error ? err : new Error('VIDEO_FINALIZE_FAILED');
        if (completeLastErr.message === 'UPLOAD_EXPIRED' || completeLastErr.message === 'VIDEO_FINALIZE_FAILED') {
          throw completeLastErr;
        }
      }
    }
    if (!jobInit) {
      throw completeLastErr || new Error('VIDEO_FINALIZE_FAILED');
    }

    onProgress?.({
      phase: 'finalizing',
      percent: 90,
      currentSec: raw.durationSec,
      totalSec: raw.durationSec,
      completedSegments: 1,
      totalSegments: 1,
      encodePercent: 2,
    });

    // 3. Poll live FFmpeg encoding % (survives proxy idle timeouts & brief mobile drops)
    const deadline = Date.now() + 240_000;
    let consecutivePollErrors = 0;

    while (Date.now() < deadline) {
      if (signal?.aborted) throw new Error('CANCELLED');
      const pollDelayMs = consecutivePollErrors > 0 ? Math.min(4000, 1200 + consecutivePollErrors * 400) : 1200;
      await sleepWithAbort(pollDelayMs);

      try {
        const statusResp = await fetch(
          `/api/poetry-video/status/${encodeURIComponent(jobInit.jobId)}?token=${encodeURIComponent(jobInit.token)}`,
          { cache: 'no-store', signal }
        );
        if (statusResp.status === 404) {
          throw new Error('DOWNLOAD_EXPIRED');
        }
        if (!statusResp.ok) {
          throw new Error(`STATUS_${statusResp.status}`);
        }
        consecutivePollErrors = 0;

        const data = (await statusResp.json()) as {
          status: 'encoding' | 'ready' | 'failed';
          encodePercent?: number;
          errorCode?: string;
          jobId?: string;
          token?: string;
          downloadUrl?: string;
          sizeBytes?: number;
          durationSec?: number;
          fileName?: string;
          aspect?: PoetryVideoAspectRatio;
          expiresAt?: number;
          supportsRange?: boolean;
        };

        if (data.status === 'ready' && data.jobId && data.token && data.downloadUrl && data.sizeBytes) {
          onProgress?.({
            phase: 'finalizing',
            percent: 99,
            currentSec: Number(data.durationSec || raw.durationSec),
            totalSec: Number(data.durationSec || raw.durationSec),
            completedSegments: 1,
            totalSegments: 1,
            encodePercent: 100,
          });
          return {
            jobId: data.jobId,
            token: data.token,
            downloadUrl: data.downloadUrl,
            sizeBytes: Number(data.sizeBytes),
            durationSec: Number(data.durationSec || raw.durationSec),
            fileName: data.fileName || raw.fileName,
            aspect: data.aspect || raw.aspect,
            expiresAt: Number(data.expiresAt || Date.now() + 30 * 60 * 1000),
            supportsRange: data.supportsRange !== false,
          };
        }

        if (data.status === 'failed') {
          throw new Error(data.errorCode || 'VIDEO_FINALIZE_FAILED');
        }

        const encPct = Math.max(2, Math.min(99, Number(data.encodePercent || 2)));
        onProgress?.({
          phase: 'finalizing',
          percent: Math.min(99, 90 + Math.round((encPct / 100) * 9)),
          currentSec: raw.durationSec,
          totalSec: raw.durationSec,
          completedSegments: 1,
          totalSegments: 1,
          encodePercent: encPct,
        });
      } catch (err) {
        if (signal?.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
          throw new Error('CANCELLED');
        }
        if (
          err instanceof Error &&
          (err.message === 'VIDEO_FINALIZE_FAILED' ||
            err.message === 'VIDEO_FINALIZE_TIMEOUT' ||
            err.message === 'DOWNLOAD_EXPIRED')
        ) {
          throw err;
        }
        consecutivePollErrors += 1;
        if (consecutivePollErrors >= 12) {
          throw new Error('VIDEO_FINALIZE_FAILED');
        }
      }
    }

    throw new Error('VIDEO_FINALIZE_TIMEOUT');
  } catch (err) {
    if (signal?.aborted || (err instanceof Error && err.message === 'CANCELLED')) {
      throw new Error('CANCELLED');
    }
    throw err;
  }
}

export async function prepareAndFinalizePoetryVideo(
  options: PoetryVideoExportOptions
): Promise<FinalizedVideoJob> {
  const raw = await recordPoetryVideoRaw(options);
  return await uploadAndEncodePoetryVideo({
    raw,
    signal: options.signal,
    onProgress: options.onProgress,
  });
}

async function runPoetryVideoExportPipeline(
  options: PoetryVideoExportOptions,
  mode: 'blob' | 'json' | 'raw'
): Promise<VideoExportResult | FinalizedVideoJob | RecordedPoetryVideoRaw> {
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

    const { mimeType, extension } = chooseCaptureMimeType();
    // Ultra-fast WhatsApp-optimized 720p HD bitrate (keeps uploads small & reliable on mobile)
    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: aspect === '9:16' ? 1_800_000 : 2_000_000,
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

    const aspectTag = aspect === '9:16' ? '9x16' : '16x9';
    const styleTag = style === 'tarannum' ? 'tarannum' : 'taht-ul-lafz';
    const fileName = `urdu-poetry-${video.id}-${aspectTag}-${styleTag}.mp4`;

    if (mode === 'raw') {
      return {
        rawBlob,
        mimeType,
        extension,
        fileName,
        durationSec: totalSec,
        aspect,
      };
    }

    if (mode === 'json') {
      return await uploadAndEncodePoetryVideo({
        raw: {
          rawBlob,
          mimeType,
          extension,
          fileName,
          durationSec: totalSec,
          aspect,
        },
        signal,
        onProgress,
      });
    }

    const finalizeResp = await fetch('/api/poetry-video/finalize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Expected-Duration': totalSec.toFixed(2),
        'X-Video-Aspect': aspect,
        'X-File-Name': fileName,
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
