/**
 * Shared Mushaira Acoustic Mastering Engine for Urdu Poetry (Sher & Video Studio).
 *
 * Applies identical warm hall acoustics to live playback, mastered WAV downloads,
 * live video preview, and exported MP4/WebM files:
 *  - High-pass rumble cut (80 Hz)
 *  - Warm chest-body EQ (230 Hz, +2.2 dB)
 *  - Poetic diction clarity EQ (3.1 kHz, +1.5 dB)
 *  - Gentle silk low-pass roll-off (8.4 kHz) to eliminate digital harshness
 *  - Soft optical-style vocal compressor
 *  - Parallel darkened small-hall wooden impulse reverb (~10% wet)
 *  - Subtle organic mehfil room-tone ambience bed with automatic speech ducking
 */

export const MUSHAIRA_WARMTH_STORAGE_KEY = 'urdu_poetry_mushaira_warmth_v1';

export function loadMushairaWarmthPref(): boolean {
  try {
    const val = localStorage.getItem(MUSHAIRA_WARMTH_STORAGE_KEY);
    if (val === '0' || val === 'false') return false;
  } catch {
    // ignore storage failures
  }
  return true;
}

export function saveMushairaWarmthPref(enabled: boolean): void {
  try {
    localStorage.setItem(MUSHAIRA_WARMTH_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage failures
  }
}

export interface SpeechWindow {
  startSec: number;
  endSec: number;
}

/**
 * Generates a gentle small-hall wooden acoustic impulse response so studio
 * poetry feels recited live inside an intimate Urdu mushaira hall.
 */
export function createMushairaHallImpulse(
  ctx: BaseAudioContext,
  seconds = 0.62
): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    let seed = 4219 + ch * 6971;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      // Smooth early-reflection swell into warm decaying wooden hall tail
      const early = t < 0.04 ? Math.sin((t / 0.04) * Math.PI * 0.5) : 1;
      const env = early * Math.pow(1 - t, 3.15);
      const white = rand() * 2 - 1;
      // Darken tail warmly so reverb feels like wood & carpet, never metallic
      lp = lp * 0.76 + white * 0.24;
      data[i] = lp * env * 0.48;
    }
  }
  return impulse;
}

export type PoetryAmbientMood =
  | 'hamd'
  | 'naat'
  | 'taubah'
  | 'sabr'
  | 'dard'
  | 'akhlaq'
  | 'hosla';

interface MoodAmbienceProfile {
  /** Base harmonic frequencies (rounded to exact integer cycles per loop duration) */
  rootHz: number;
  fifthHz: number;
  thirdHz: number;
  /** Layer gains (100% halal-safe, zero instruments, copyright-free) */
  padGain: number;
  humGain: number;
  airGain: number;
  rainGain: number;
  /** Warm smoothing coefficient for air/rain noise */
  airWarmth: number;
  seedOffset: number;
}

const MOOD_PROFILES: Record<PoetryAmbientMood, MoodAmbienceProfile> = {
  // Deep emotional melancholic warmth + soft breath hum + faint rain shimmer
  dard: {
    rootHz: 73.42, // D2
    fifthHz: 110.0, // A2
    thirdHz: 174.61, // F3 soft minor warmth
    padGain: 0.28,
    humGain: 0.14,
    airGain: 0.14,
    rainGain: 0.06,
    airWarmth: 0.96,
    seedOffset: 101,
  },
  // Luminous serene dawn open-fifth pad + gentle courtyard breeze
  hamd: {
    rootHz: 110.0, // A2
    fifthHz: 164.81, // E3
    thirdHz: 220.0, // A3 octave shimmer
    padGain: 0.27,
    humGain: 0.13,
    airGain: 0.15,
    rainGain: 0.015,
    airWarmth: 0.955,
    seedOffset: 211,
  },
  naat: {
    rootHz: 98.0, // G2
    fifthHz: 146.83, // D3
    thirdHz: 196.0, // G3
    padGain: 0.28,
    humGain: 0.15,
    airGain: 0.14,
    rainGain: 0.015,
    airWarmth: 0.96,
    seedOffset: 307,
  },
  // Quiet late-night stillness + soft lantern room air + faint mist rain
  taubah: {
    rootHz: 82.41, // E2
    fifthHz: 123.47, // B2
    thirdHz: 164.81, // E3
    padGain: 0.26,
    humGain: 0.14,
    airGain: 0.16,
    rainGain: 0.045,
    airWarmth: 0.965,
    seedOffset: 409,
  },
  // Grounded calm horizon breath pad
  sabr: {
    rootHz: 98.0, // G2
    fifthHz: 146.83, // D3
    thirdHz: 220.0, // A3 gentle suspended warmth
    padGain: 0.25,
    humGain: 0.12,
    airGain: 0.15,
    rainGain: 0.02,
    airWarmth: 0.96,
    seedOffset: 503,
  },
  akhlaq: {
    rootHz: 110.0, // A2
    fifthHz: 164.81, // E3
    thirdHz: 246.94, // B3
    padGain: 0.24,
    humGain: 0.11,
    airGain: 0.16,
    rainGain: 0.012,
    airWarmth: 0.96,
    seedOffset: 607,
  },
  hosla: {
    rootHz: 87.31, // F2
    fifthHz: 130.81, // C3
    thirdHz: 196.0, // G3
    padGain: 0.26,
    humGain: 0.13,
    airGain: 0.15,
    rainGain: 0.015,
    airWarmth: 0.955,
    seedOffset: 709,
  },
};

/**
 * Generates a seamless, 100% copyright-free stereo mood-matched ambient soundscape
 * (halal-safe warm breath drone, soft courtyard air, and delicate rain shimmer for dard/taubah).
 */
export function createMehfilAmbienceBuffer(
  ctx: BaseAudioContext,
  durationSec = 12,
  mood: PoetryAmbientMood = 'dard'
): AudioBuffer {
  const safeDur = Math.max(8, Math.min(16, Math.round(durationSec)));
  const sr = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sr * safeDur));
  const buffer = ctx.createBuffer(2, length, sr);
  const profile = MOOD_PROFILES[mood] || MOOD_PROFILES.dard;

  // Quantize frequencies to exact integer cycles over `safeDur` so looping has zero click
  const f1 = Math.max(1, Math.round(profile.rootHz * safeDur)) / safeDur;
  const f2 = Math.max(1, Math.round(profile.fifthHz * safeDur)) / safeDur;
  const f3 = Math.max(1, Math.round(profile.thirdHz * safeDur)) / safeDur;
  const lfo1 = 1 / safeDur;
  const lfo2 = 2 / safeDur;

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    const chPhase = ch === 0 ? 0 : 0.45;
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let rainLp = 0;
    let rainHp = 0;
    let seed = 2029 + ch * 7919 + profile.seedOffset * 37;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const crossfadeSamples = Math.min(Math.floor(sr * 0.45), Math.floor(length * 0.1));

    for (let i = 0; i < length; i += 1) {
      const t = i / sr;
      // Soft pink-ish room & breeze bed
      const white = rand() * 2 - 1;
      b0 = 0.996 * b0 + white * 0.025;
      b1 = 0.985 * b1 + white * 0.028;
      b2 = profile.airWarmth * b2 + white * 0.036;
      const air = (b0 + b1 + b2) * profile.airGain;

      // Delicate rain/mist shimmer (band-limited softly so never hissy)
      rainLp = rainLp * 0.72 + white * 0.28;
      rainHp = rainHp * 0.94 + rainLp * 0.06;
      const rain = (rainLp - rainHp) * profile.rainGain;

      // Slow breathing harmonic vocal-safe pad (sine-only + gentle 2nd harmonic warmth)
      const swell = 0.68 + 0.32 * Math.sin(2 * Math.PI * lfo1 * t + chPhase);
      const shimmer = 0.55 + 0.45 * Math.sin(2 * Math.PI * lfo2 * t + chPhase * 1.7 + 0.9);
      const padRoot = Math.sin(2 * Math.PI * f1 * t + chPhase * 0.2) * 0.56;
      const padFifth = Math.sin(2 * Math.PI * f2 * t + chPhase * 0.6 + 0.4) * 0.30;
      const padThird = Math.sin(2 * Math.PI * f3 * t + chPhase * 1.1 + 1.2) * 0.14 * shimmer;
      const pad = (padRoot + padFifth + padThird) * swell * profile.padGain;

      // Gentle halal-safe wordless vocal-hum warmth (warm breathing chest resonance, zero instruments)
      const humEnv = 0.5 + 0.5 * Math.sin(2 * Math.PI * lfo1 * t + chPhase + 1.8);
      const humWave =
        Math.sin(2 * Math.PI * f2 * t + Math.sin(2 * Math.PI * lfo2 * t) * 0.08 + chPhase) * 0.72 +
        Math.sin(2 * Math.PI * (f2 * 1.5) * t + chPhase * 0.5) * 0.28;
      const hum = humWave * humEnv * profile.humGain;

      // Gentle fade ends for perfectly seamless loop edges
      let env = 1;
      if (i < crossfadeSamples) env = Math.sin((i / crossfadeSamples) * Math.PI * 0.5);
      else if (i > length - crossfadeSamples) {
        env = Math.sin(((length - i) / crossfadeSamples) * Math.PI * 0.5);
      }

      data[i] = Math.max(-0.92, Math.min(0.92, (pad + hum + air + rain) * 0.78 * env));
    }
  }
  return buffer;
}

/**
 * Detects real speaking windows from PCM energy so the subtle mehfil ambience
 * bed ducks softly while the poet speaks and breathes up gently during waqfa pauses.
 */
export function detectSpeechWindows(
  buffer: AudioBuffer,
  offsetSec = 0
): SpeechWindow[] {
  const channel = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;
  const frameLen = Math.max(256, Math.floor(sampleRate * 0.05)); // 50ms frames
  const frameCount = Math.floor(channel.length / frameLen);
  if (frameCount === 0) return [];

  const rms: number[] = new Array(frameCount);
  let peak = 0;
  for (let f = 0; f < frameCount; f += 1) {
    let sumSq = 0;
    const base = f * frameLen;
    for (let s = 0; s < frameLen; s += 1) {
      const v = channel[base + s];
      sumSq += v * v;
    }
    const r = Math.sqrt(sumSq / frameLen);
    rms[f] = r;
    if (r > peak) peak = r;
  }

  const threshold = Math.max(0.01, peak * 0.09);
  const windows: SpeechWindow[] = [];
  let inSpeech = false;
  let startFrame = 0;
  let silentRun = 0;

  for (let f = 0; f < frameCount; f += 1) {
    if (rms[f] >= threshold) {
      if (!inSpeech) {
        inSpeech = true;
        startFrame = f;
      }
      silentRun = 0;
    } else if (inSpeech) {
      silentRun += 1;
      // Only treat pauses > 350ms as true waqfa breath windows
      if (silentRun >= 7) {
        windows.push({
          startSec: offsetSec + (startFrame * frameLen) / sampleRate,
          endSec: offsetSec + ((f - silentRun + 1) * frameLen) / sampleRate,
        });
        inSpeech = false;
        silentRun = 0;
      }
    }
  }
  if (inSpeech) {
    windows.push({
      startSec: offsetSec + (startFrame * frameLen) / sampleRate,
      endSec: offsetSec + buffer.duration,
    });
  }
  return windows;
}

export interface MushairaMasteringGraph {
  input: AudioNode;
  output: AudioNode;
  dispose: () => void;
}

/**
 * Builds the live or offline warm Mushaira vocal chain and connects it to `destination`.
 * Caller feeds the voice AudioBufferSourceNode into `graph.input`.
 */
export function buildMushairaVoiceChain(
  ctx: BaseAudioContext,
  destination: AudioNode,
  warmthEnabled: boolean
): MushairaMasteringGraph {
  const masterGain = ctx.createGain();
  masterGain.gain.value = 1.0;

  const finalComp = ctx.createDynamicsCompressor();
  finalComp.threshold.value = -7;
  finalComp.knee.value = 12;
  finalComp.ratio.value = 2.4;
  finalComp.attack.value = 0.008;
  finalComp.release.value = 0.16;
  masterGain.connect(finalComp);
  finalComp.connect(destination);

  if (!warmthEnabled) {
    const bypassGain = ctx.createGain();
    bypassGain.gain.value = 1.0;
    bypassGain.connect(masterGain);
    return {
      input: bypassGain,
      output: masterGain,
      dispose: () => {
        try {
          bypassGain.disconnect();
          masterGain.disconnect();
          finalComp.disconnect();
        } catch {
          // ignore
        }
      },
    };
  }

  // Warm intimate broadcast-hall vocal EQ
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 80;
  hp.Q.value = 0.7;

  const warmBody = ctx.createBiquadFilter();
  warmBody.type = 'peaking';
  warmBody.frequency.value = 230;
  warmBody.Q.value = 0.85;
  warmBody.gain.value = 2.2;

  const presence = ctx.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 3100;
  presence.Q.value = 1.05;
  presence.gain.value = 1.5;

  const silkRollOff = ctx.createBiquadFilter();
  silkRollOff.type = 'lowpass';
  silkRollOff.frequency.value = 8400;
  silkRollOff.Q.value = 0.6;

  const vocalComp = ctx.createDynamicsCompressor();
  vocalComp.threshold.value = -18;
  vocalComp.knee.value = 18;
  vocalComp.ratio.value = 2.3;
  vocalComp.attack.value = 0.012;
  vocalComp.release.value = 0.18;

  const dryGain = ctx.createGain();
  dryGain.gain.value = 0.94;

  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.105;

  const convolver = ctx.createConvolver();
  convolver.buffer = createMushairaHallImpulse(ctx, 0.62);

  hp.connect(warmBody);
  warmBody.connect(presence);
  presence.connect(silkRollOff);
  silkRollOff.connect(vocalComp);

  vocalComp.connect(dryGain);
  dryGain.connect(masterGain);

  vocalComp.connect(convolver);
  convolver.connect(wetGain);
  wetGain.connect(masterGain);

  return {
    input: hp,
    output: masterGain,
    dispose: () => {
      try {
        hp.disconnect();
        warmBody.disconnect();
        presence.disconnect();
        silkRollOff.disconnect();
        vocalComp.disconnect();
        dryGain.disconnect();
        convolver.disconnect();
        wetGain.disconnect();
        masterGain.disconnect();
        finalComp.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

/**
 * Schedules the subtle organic mehfil hall ambience bed with gentle automatic
 * speech ducking onto `masterBus`. Returns the AudioBufferSourceNode so callers
 * can stop/clean it cleanly on pause or seek.
 */
export function startMehfilAmbienceBed(
  ctx: BaseAudioContext,
  masterBus: AudioNode,
  options: {
    startAtCtxTime: number;
    durationSec: number;
    speechWindows?: SpeechWindow[];
    warmthEnabled: boolean;
    mood?: PoetryAmbientMood;
  }
): AudioBufferSourceNode | null {
  const {
    startAtCtxTime,
    durationSec,
    speechWindows = [],
    warmthEnabled,
    mood = 'dard',
  } = options;
  if (!warmthEnabled || durationSec < 0.8) return null;

  const ambBuf = createMehfilAmbienceBuffer(
    ctx,
    Math.min(14, Math.max(8, durationSec)),
    mood
  );
  const src = ctx.createBufferSource();
  src.buffer = ambBuf;
  src.loop = true;

  // Keep frequencies silky & non-fatiguing while letting harmonic warmth and subtle rain air breathe
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2600;
  filter.Q.value = 0.65;

  const bedGain = ctx.createGain();
  const baseLevel = 0.14; // Swells softly during 0–3s hook, 1s pauses between sher & 2s outro
  const duckedLevel = 0.056; // Soft ~15% perceived cushion beneath slow Taht-ul-Lafz voice

  bedGain.gain.setValueAtTime(0.0001, startAtCtxTime);
  bedGain.gain.linearRampToValueAtTime(baseLevel, startAtCtxTime + Math.min(1.0, durationSec * 0.15));

  for (const win of speechWindows) {
    const s = startAtCtxTime + Math.max(0.05, win.startSec);
    const e = startAtCtxTime + Math.min(durationSec - 0.2, win.endSec);
    if (e > s + 0.08) {
      bedGain.gain.setTargetAtTime(duckedLevel, Math.max(startAtCtxTime, s - 0.1), 0.16);
      bedGain.gain.setTargetAtTime(baseLevel, e + 0.1, 0.3);
    }
  }

  const fadeStart = startAtCtxTime + Math.max(0.3, durationSec - 1.2);
  bedGain.gain.setTargetAtTime(0.0001, fadeStart, 0.38);

  src.connect(filter);
  filter.connect(bedGain);
  bedGain.connect(masterBus);

  src.start(startAtCtxTime);
  src.stop(startAtCtxTime + durationSec);

  return src;
}

function normalizeBufferPeak(buffer: AudioBuffer, targetPeak = 0.88): void {
  let maxAbs = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i += 1) {
      const v = Math.abs(data[i]);
      if (v > maxAbs) maxAbs = v;
    }
  }
  if (maxAbs < 0.005) return;
  const gain = Math.min(2.6, targetPeak / maxAbs);
  if (Math.abs(gain - 1) < 0.04) return;
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.max(-0.98, Math.min(0.98, data[i] * gain));
    }
  }
}

export function encodeAudioBufferToWavArrayBuffer(buffer: AudioBuffer): ArrayBuffer {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const out = new ArrayBuffer(44 + dataSize);
  const view = new DataView(out);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch += 1) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i += 1) {
    for (let ch = 0; ch < numChannels; ch += 1) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return out;
}

/**
 * Offline-renders a raw studio poetry WAV through the warm Mushaira hall chain
 * + subtle auto-ducked mehfil ambience bed so downloaded WAV files match live playback.
 */
export async function masterPoetryWavBuffer(
  rawWav: ArrayBuffer,
  warmthEnabled: boolean
): Promise<ArrayBuffer> {
  if (!warmthEnabled) return rawWav;

  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const tempCtx = new Ctor();
  try {
    const decoded = await tempCtx.decodeAudioData(rawWav.slice(0));
    const tailSec = 0.85;
    const totalSec = decoded.duration + tailSec;
    const sampleRate = 44100;
    const totalSamples = Math.max(1, Math.ceil(totalSec * sampleRate));
    const offline = new OfflineAudioContext(2, totalSamples, sampleRate);

    const chain = buildMushairaVoiceChain(offline, offline.destination, true);
    const voiceSrc = offline.createBufferSource();
    voiceSrc.buffer = decoded;
    voiceSrc.connect(chain.input);
    voiceSrc.start(0);

    const speechWindows = detectSpeechWindows(decoded, 0);
    startMehfilAmbienceBed(offline, chain.output, {
      startAtCtxTime: 0,
      durationSec: totalSec,
      speechWindows,
      warmthEnabled: true,
    });

    const rendered = await offline.startRendering();
    normalizeBufferPeak(rendered, 0.88);
    chain.dispose();
    return encodeAudioBufferToWavArrayBuffer(rendered);
  } finally {
    await tempCtx.close().catch(() => {});
  }
}
