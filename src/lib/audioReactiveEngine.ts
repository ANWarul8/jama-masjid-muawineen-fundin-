/**
 * Deterministic ~30 Hz Audio Reactive Profile Analyzer.
 * Extracts real vocal loudness (RMS), bass/mid/high bands, brightness (ZCR),
 * onset beat impulses, and pause detection directly from an AudioBuffer so
 * live preview scrubbing AND exported 9:16 MP4 stay 100% frame-accurate.
 */

export interface AudioReactiveFrame {
  /** Normalized overall loudness (0..1) */
  rms: number;
  /** Low vocal warmth / body (0..1) */
  bass: number;
  /** Core vocal presence / speech melody (0..1) */
  mid: number;
  /** Breath / sibilance / clarity (0..1) */
  high: number;
  /** Vocal tonal brightness proxy (0..1) */
  brightness: number;
  /** Gentle emphasis/beat spike impulse (0..1) */
  onset: number;
  /** True during natural emotional pauses / silence */
  isPaused: boolean;
}

export interface AudioReactiveProfile {
  fps: number;
  durationSec: number;
  frameCount: number;
  rms: Float32Array;
  bass: Float32Array;
  mid: Float32Array;
  high: Float32Array;
  brightness: Float32Array;
  onset: Float32Array;
  paused: Uint8Array;
}

export const QUIET_REACTIVE_FRAME: AudioReactiveFrame = {
  rms: 0,
  bass: 0,
  mid: 0,
  high: 0,
  brightness: 0.2,
  onset: 0,
  isPaused: true,
};

const PROFILE_FPS = 30;

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Computes a compact, deterministic 30 Hz audio-reactive envelope from a decoded AudioBuffer.
 * Uses lightweight 1-pole low/high filters (zero FFT overhead, ~10-20 ms for a 90s video).
 */
export function analyzeAudioReactiveProfile(buffer: AudioBuffer): AudioReactiveProfile {
  const sampleRate = buffer.sampleRate || 24000;
  const totalSamples = buffer.length;
  const durationSec = Math.max(0.1, buffer.duration || totalSamples / sampleRate);
  const frameCount = Math.max(1, Math.ceil(durationSec * PROFILE_FPS));
  const samplesPerFrame = Math.max(1, Math.floor(sampleRate / PROFILE_FPS));

  const ch0 = buffer.getChannelData(0);
  const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;

  const rmsRaw = new Float32Array(frameCount);
  const bassRaw = new Float32Array(frameCount);
  const midRaw = new Float32Array(frameCount);
  const highRaw = new Float32Array(frameCount);
  const zcrRaw = new Float32Array(frameCount);

  // 1-pole crossover cutoffs suited to human speech & chanting
  // Low/Bass <= ~280 Hz, Mid ~280..2400 Hz, High >= ~2400 Hz
  const lowAlpha = 1 - Math.exp((-2 * Math.PI * 280) / sampleRate);
  const highAlpha = 1 - Math.exp((-2 * Math.PI * 2400) / sampleRate);

  let lpLow = 0;
  let lpHigh = 0;
  let prevSample = 0;

  let peakRms = 0.001;
  let peakBass = 0.001;
  let peakMid = 0.001;
  let peakHigh = 0.001;

  for (let f = 0; f < frameCount; f += 1) {
    const start = f * samplesPerFrame;
    const end = Math.min(totalSamples, start + samplesPerFrame);
    const count = end - start;
    if (count <= 0) break;

    let sumSq = 0;
    let sumBassSq = 0;
    let sumMidSq = 0;
    let sumHighSq = 0;
    let zeroCrossings = 0;

    for (let i = start; i < end; i += 1) {
      const s = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];

      lpLow += lowAlpha * (s - lpLow);
      lpHigh += highAlpha * (s - lpHigh);

      const bassSample = lpLow;
      const midSample = lpHigh - lpLow;
      const highSample = s - lpHigh;

      sumSq += s * s;
      sumBassSq += bassSample * bassSample;
      sumMidSq += midSample * midSample;
      sumHighSq += highSample * highSample;

      if ((s >= 0 && prevSample < 0) || (s < 0 && prevSample >= 0)) {
        zeroCrossings += 1;
      }
      prevSample = s;
    }

    const r = Math.sqrt(sumSq / count);
    const b = Math.sqrt(sumBassSq / count);
    const m = Math.sqrt(sumMidSq / count);
    const h = Math.sqrt(sumHighSq / count);
    const z = Math.min(1, zeroCrossings / (count * 0.25));

    rmsRaw[f] = r;
    bassRaw[f] = b;
    midRaw[f] = m;
    highRaw[f] = h;
    zcrRaw[f] = z;

    if (r > peakRms) peakRms = r;
    if (b > peakBass) peakBass = b;
    if (m > peakMid) peakMid = m;
    if (h > peakHigh) peakHigh = h;
  }

  // Smoothly normalize to 0..1 using perceptual soft knee & attack/release
  const rmsOut = new Float32Array(frameCount);
  const bassOut = new Float32Array(frameCount);
  const midOut = new Float32Array(frameCount);
  const highOut = new Float32Array(frameCount);
  const brightOut = new Float32Array(frameCount);
  const onsetOut = new Float32Array(frameCount);
  const pausedOut = new Uint8Array(frameCount);

  let sRms = 0;
  let sBass = 0;
  let sMid = 0;
  let sHigh = 0;
  let sBright = 0.2;
  let sOnset = 0;
  let prevRms = 0;
  let silentFrames = 0;

  // Slightly relax normalization ceilings so quiet passages still breathe gracefully
  const normRms = Math.max(0.05, peakRms * 0.88);
  const normBass = Math.max(0.03, peakBass * 0.88);
  const normMid = Math.max(0.03, peakMid * 0.88);
  const normHigh = Math.max(0.02, peakHigh * 0.85);

  const attack = 0.42;
  const release = 0.14;

  for (let f = 0; f < frameCount; f += 1) {
    const nRms = clamp01(Math.pow(rmsRaw[f] / normRms, 0.82));
    const nBass = clamp01(Math.pow(bassRaw[f] / normBass, 0.82));
    const nMid = clamp01(Math.pow(midRaw[f] / normMid, 0.82));
    const nHigh = clamp01(Math.pow(highRaw[f] / normHigh, 0.85));
    const nBright = clamp01(zcrRaw[f] * 0.65 + nHigh * 0.35);

    sRms += (nRms > sRms ? attack : release) * (nRms - sRms);
    sBass += (nBass > sBass ? attack : release * 0.85) * (nBass - sBass);
    sMid += (nMid > sMid ? attack : release) * (nMid - sMid);
    sHigh += (nHigh > sHigh ? attack * 1.15 : release * 1.1) * (nHigh - sHigh);
    sBright += 0.18 * (nBright - sBright);

    // Gentle emphasis / onset detector on rising vocal syllables
    const flux = Math.max(0, nRms - prevRms);
    const onsetImpulse = flux > 0.11 ? clamp01((flux - 0.11) * 3.2) : 0;
    sOnset = Math.max(onsetImpulse, sOnset * 0.78);
    prevRms = nRms;

    // Natural pause hysteresis (~0.18s below threshold)
    if (sRms < 0.095) {
      silentFrames += 1;
    } else {
      silentFrames = 0;
    }

    rmsOut[f] = sRms;
    bassOut[f] = sBass;
    midOut[f] = sMid;
    highOut[f] = sHigh;
    brightOut[f] = sBright;
    onsetOut[f] = sOnset;
    pausedOut[f] = silentFrames >= 5 ? 1 : 0;
  }

  return {
    fps: PROFILE_FPS,
    durationSec,
    frameCount,
    rms: rmsOut,
    bass: bassOut,
    mid: midOut,
    high: highOut,
    brightness: brightOut,
    onset: onsetOut,
    paused: pausedOut,
  };
}

/**
 * Samples a linearly interpolated AudioReactiveFrame at exact video timeline second `videoSec`.
 * Gracefully falls back to `fallbackLevel` when using browser SpeechSynthesis or before audio loads.
 */
export function sampleAudioReactiveFrame(
  profile: AudioReactiveProfile | null | undefined,
  videoSec: number,
  introEndSec: number,
  fallbackLevel: number
): AudioReactiveFrame {
  if (!profile || profile.frameCount <= 0) {
    const lvl = clamp01(fallbackLevel);
    return {
      rms: lvl,
      bass: clamp01(lvl * 0.85),
      mid: clamp01(lvl * 0.95),
      high: clamp01(lvl * 0.65),
      brightness: 0.35 + lvl * 0.3,
      onset: lvl > 0.55 ? (lvl - 0.55) * 1.4 : 0,
      isPaused: lvl < 0.09,
    };
  }

  const audioTime = videoSec - introEndSec;
  if (audioTime < 0 || audioTime > profile.durationSec) {
    return QUIET_REACTIVE_FRAME;
  }

  const floatIdx = Math.max(0, Math.min(profile.frameCount - 1, audioTime * profile.fps));
  const i0 = Math.floor(floatIdx);
  const i1 = Math.min(profile.frameCount - 1, i0 + 1);
  const frac = floatIdx - i0;

  const lerp = (arr: Float32Array) => arr[i0] + (arr[i1] - arr[i0]) * frac;

  return {
    rms: lerp(profile.rms),
    bass: lerp(profile.bass),
    mid: lerp(profile.mid),
    high: lerp(profile.high),
    brightness: lerp(profile.brightness),
    onset: lerp(profile.onset),
    isPaused: profile.paused[i0] === 1,
  };
}
