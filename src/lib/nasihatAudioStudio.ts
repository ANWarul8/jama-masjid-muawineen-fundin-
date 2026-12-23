import { NasihatLang, NasihatScene, NasihatStory } from './nasihatStories';
import {
  getStudioVoiceForCharacter,
  getVoiceDirectionStyle,
  NasihatCueTiming,
} from './nasihatVideoEngine';
import {
  makeFullTakeKey,
  makeLineTakeKey,
  VoiceTakeRecord,
} from './nasihatVoiceStore';

export type VoiceSourceMode = 'hybrid' | 'user' | 'studio';
export type AmbienceLevel = 'off' | 'subtle' | 'rich';

export interface CompiledSoundtrack {
  buffer: AudioBuffer;
  durationSec: number;
  cues: NasihatCueTiming[];
  sourceSummary: {
    userLineCount: number;
    studioLineCount: number;
    usedFullUpload: boolean;
    hasVoice: boolean;
    quotaHit: boolean;
  };
}

export interface CompileSoundtrackOptions {
  story: NasihatStory;
  lang: NasihatLang;
  voiceSource: VoiceSourceMode;
  ambienceLevel: AmbienceLevel;
  vocalWarmth: boolean;
  userTakes: Map<string, VoiceTakeRecord>;
  cachedStudioTrack?: { audioUrl: string; totalDurationSec: number; cues: NasihatCueTiming[] } | null;
  signal?: AbortSignal;
  onStatus?: (message: string, percent: number) => void;
}

const TARGET_SAMPLE_RATE = 44100;

function createTempAudioContext(): AudioContext {
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new Ctor();
}

async function decodeBlobToBuffer(blob: Blob, ctx: AudioContext): Promise<AudioBuffer> {
  const arr = await blob.arrayBuffer();
  return ctx.decodeAudioData(arr.slice(0));
}

async function decodeUrlToBuffer(
  url: string,
  ctx: AudioContext,
  signal?: AbortSignal
): Promise<AudioBuffer> {
  const resp = await fetch(url, { signal });
  if (!resp.ok) throw new Error(`AUDIO_FETCH_${resp.status}`);
  const arr = await resp.arrayBuffer();
  return ctx.decodeAudioData(arr.slice(0));
}

function normalizeAudioPeak(buffer: AudioBuffer, targetPeak = 0.87): void {
  let maxAbs = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i += 1) {
      const v = Math.abs(data[i]);
      if (v > maxAbs) maxAbs = v;
    }
  }
  if (maxAbs < 0.005) return;
  const gain = Math.min(2.8, targetPeak / maxAbs);
  if (Math.abs(gain - 1) < 0.04) return;
  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = Math.max(-0.98, Math.min(0.98, data[i] * gain));
    }
  }
}

/**
 * Generates a gentle small-room acoustic impulse response for subtle natural
 * warmth so voices feel recorded inside a cozy space rather than dry/robotic.
 */
function createWarmRoomImpulse(ctx: BaseAudioContext, seconds = 0.52): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const env = Math.pow(1 - t, 3.4);
      const white = Math.random() * 2 - 1;
      // Darken tail so reverb feels wooden/warm, never metallic
      lp = lp * 0.72 + white * 0.28;
      data[i] = lp * env * 0.45;
    }
  }
  return impulse;
}

/**
 * Generates a smooth low-passed pink-ish noise buffer for organic wind and
 * cozy indoor room tone (zero harsh hiss).
 */
function createOrganicNoiseBuffer(
  ctx: BaseAudioContext,
  durationSec: number,
  seedOffset = 0
): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let seed = 1337 + ch * 7919 + seedOffset * 101;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < length; i += 1) {
      const white = rand() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.015) * 0.35;
    }
  }
  return buffer;
}

function getAmbienceProfile(mood: NasihatScene['lightingMood']): {
  kind: 'morning_bazaar' | 'courtyard_birds' | 'home_warmth' | 'night_lantern';
  filterFreq: number;
  baseGain: number;
} {
  switch (mood) {
    case 'amber':
      return { kind: 'morning_bazaar', filterFreq: 420, baseGain: 0.085 };
    case 'dawn':
    case 'courtyard':
      return { kind: 'courtyard_birds', filterFreq: 520, baseGain: 0.09 };
    case 'dusk':
    case 'night':
    case 'lantern':
    default:
      return { kind: 'night_lantern', filterFreq: 310, baseGain: 0.075 };
  }
}

/**
 * Adds subtle, copyright-free procedural bird chirps, distant crickets, warm
 * room tone, and a gentle final moral harmonic swell directly into an
 * OfflineAudioContext so both Preview and Export share identical sound design.
 */
function scheduleCinematicSoundDesign(
  offlineCtx: OfflineAudioContext,
  masterGain: AudioNode,
  story: NasihatStory,
  cues: NasihatCueTiming[],
  totalDurationSec: number,
  ambienceLevel: AmbienceLevel
): void {
  if (ambienceLevel === 'off') return;
  const levelMul = ambienceLevel === 'rich' ? 1.55 : 1.0;

  // Base continuous organic room air / breeze bed
  const noiseBuf = createOrganicNoiseBuffer(offlineCtx, Math.min(20, Math.max(8, totalDurationSec)));
  const noiseSrc = offlineCtx.createBufferSource();
  noiseSrc.buffer = noiseBuf;
  noiseSrc.loop = true;

  const bedFilter = offlineCtx.createBiquadFilter();
  bedFilter.type = 'lowpass';
  bedFilter.frequency.value = 390;
  bedFilter.Q.value = 0.7;

  const bedGain = offlineCtx.createGain();
  bedGain.gain.setValueAtTime(0.0001, 0);
  bedGain.gain.linearRampToValueAtTime(0.075 * levelMul, 1.4);

  // Speech auto-ducking: lift ambience slightly during scene transitions/pauses
  const baseBed = 0.068 * levelMul;
  const duckedBed = baseBed * 0.5;
  for (const cue of cues) {
    const start = Math.max(0.2, cue.startSec);
    const end = Math.min(totalDurationSec - 0.3, cue.endSec);
    bedGain.gain.setTargetAtTime(duckedBed, Math.max(0, start - 0.12), 0.14);
    bedGain.gain.setTargetAtTime(baseBed, end + 0.08, 0.25);
  }
  bedGain.gain.setTargetAtTime(0.0001, Math.max(0.5, totalDurationSec - 1.2), 0.45);

  noiseSrc.connect(bedFilter);
  bedFilter.connect(bedGain);
  bedGain.connect(masterGain);
  noiseSrc.start(0);
  noiseSrc.stop(totalDurationSec);

  // Schedule scene-specific gentle organic foley cues (distant birds / soft crickets)
  for (let scIdx = 0; scIdx < story.scenes.length; scIdx += 1) {
    const sc = story.scenes[scIdx];
    const sceneCues = cues.filter((c) => c.sceneIndex === scIdx);
    const scStart = sceneCues[0]?.startSec ?? (scIdx / 6) * totalDurationSec;
    const scEnd =
      sceneCues[sceneCues.length - 1]?.endSec ?? ((scIdx + 1) / 6) * totalDurationSec;
    const profile = getAmbienceProfile(sc.lightingMood);

    bedFilter.frequency.setTargetAtTime(profile.filterFreq, scStart, 0.8);

    if (profile.kind === 'morning_bazaar' || profile.kind === 'courtyard_birds') {
      // Soft distant birdsong chirps (very subtle, high sine glide with airy decay)
      let t = scStart + 0.9;
      let n = 0;
      while (t < scEnd - 1.2 && n < 5) {
        const osc = offlineCtx.createOscillator();
        const chirpGain = offlineCtx.createGain();
        const baseFreq = 2650 + ((scIdx * 371 + n * 523) % 1100);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.24, t + 0.065);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, t + 0.14);

        const peak = 0.011 * levelMul;
        chirpGain.gain.setValueAtTime(0.0001, t);
        chirpGain.gain.linearRampToValueAtTime(peak, t + 0.02);
        chirpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);

        osc.connect(chirpGain);
        chirpGain.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.16);

        // Occasional gentle second tweet
        if (n % 2 === 0 && t + 0.25 < scEnd - 0.8) {
          const osc2 = offlineCtx.createOscillator();
          const g2 = offlineCtx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(baseFreq * 1.08, t + 0.2);
          osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.32, t + 0.27);
          g2.gain.setValueAtTime(0.0001, t + 0.2);
          g2.gain.linearRampToValueAtTime(peak * 0.85, t + 0.22);
          g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
          osc2.connect(g2);
          g2.connect(masterGain);
          osc2.start(t + 0.2);
          osc2.stop(t + 0.36);
        }

        t += 3.2 + ((n * 1.7 + scIdx * 0.8) % 2.4);
        n += 1;
      }
    } else if (profile.kind === 'night_lantern') {
      // Soft evening cricket shimmer in background
      let t = scStart + 0.6;
      let n = 0;
      while (t < scEnd - 0.8 && n < 6) {
        const osc = offlineCtx.createOscillator();
        const crGain = offlineCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(4150 + (n % 2) * 180, t);
        const peak = 0.0045 * levelMul;
        crGain.gain.setValueAtTime(0.0001, t);
        crGain.gain.linearRampToValueAtTime(peak, t + 0.04);
        crGain.gain.linearRampToValueAtTime(0.0001, t + 0.09);
        crGain.gain.linearRampToValueAtTime(peak * 0.8, t + 0.13);
        crGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        osc.connect(crGain);
        crGain.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.26);
        t += 2.6 + (n % 3) * 0.9;
        n += 1;
      }
    }
  }

  // Serene warm closing chord swell over the final moral lesson card (pure ambient warmth)
  if (totalDurationSec > 8) {
    const chordStart = Math.max(2, totalDurationSec - 4.2);
    const freqs = [196.0, 293.66, 392.0]; // Soft grounded G fifth drone
    for (const f of freqs) {
      const osc = offlineCtx.createOscillator();
      const filt = offlineCtx.createBiquadFilter();
      const g = offlineCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      filt.type = 'lowpass';
      filt.frequency.value = 520;
      g.gain.setValueAtTime(0.0001, chordStart);
      g.gain.linearRampToValueAtTime(0.015 * levelMul, chordStart + 1.1);
      g.gain.exponentialRampToValueAtTime(0.0001, totalDurationSec - 0.1);
      osc.connect(filt);
      filt.connect(g);
      g.connect(masterGain);
      osc.start(chordStart);
      osc.stop(totalDurationSec);
    }
  }
}

export function buildScreenplayPayload(story: NasihatStory, lang: NasihatLang) {
  return {
    storyId: story.id,
    lang,
    scenes: story.scenes.map((scene, sceneIdx) => ({
      sceneIndex: sceneIdx,
      lines: scene.dialogues.map((line, lineIdx) => {
        const ch = story.characters.find((c) => c.id === line.speakerId);
        return {
          lineIndex: lineIdx,
          speakerId: line.speakerId,
          speakerName: line.speakerName[lang],
          voiceName: getStudioVoiceForCharacter(ch),
          style: getVoiceDirectionStyle(ch, line.emotion),
          text: line.text[lang],
        };
      }),
    })),
  };
}

function buildProportionalCues(
  story: NasihatStory,
  totalDurationSec: number
): NasihatCueTiming[] {
  const flat: Array<{ sceneIndex: number; lineIndex: number; speakerId: string; weight: number }> = [];
  story.scenes.forEach((sc, scIdx) => {
    sc.dialogues.forEach((ln, lnIdx) => {
      flat.push({
        sceneIndex: scIdx,
        lineIndex: lnIdx,
        speakerId: ln.speakerId,
        weight: Math.max(10, ln.text.hi.length + ln.text.en.length * 0.6),
      });
    });
  });
  const totalWeight = flat.reduce((a, b) => a + b.weight, 0);
  const startPad = Math.min(0.4, totalDurationSec * 0.02);
  const usable = Math.max(1, totalDurationSec - startPad * 2);
  let cursor = startPad;
  return flat.map((item, i) => {
    const share = (item.weight / totalWeight) * usable;
    const end = i === flat.length - 1 ? startPad + usable : cursor + share;
    const cue = {
      sceneIndex: item.sceneIndex,
      lineIndex: item.lineIndex,
      speakerId: item.speakerId,
      startSec: Number(cursor.toFixed(3)),
      endSec: Number(end.toFixed(3)),
    };
    cursor = end;
    return cue;
  });
}

/**
 * Compiles the exact mastered AudioBuffer (voice + broadcast vocal warmth +
 * auto-ducked cinematic sound design) shared identically between 1-click Preview
 * and MP4/WebM/WAV export.
 */
export async function compileMasteredSoundtrack(
  opts: CompileSoundtrackOptions
): Promise<CompiledSoundtrack> {
  const {
    story,
    lang,
    voiceSource,
    ambienceLevel,
    vocalWarmth,
    userTakes,
    cachedStudioTrack,
    signal,
    onStatus,
  } = opts;

  onStatus?.(
    lang === 'ur'
      ? 'آواز اور ماحول کا جائزہ لیا جا رہا ہے...'
      : lang === 'hi'
        ? 'आवाज़ और बैकग्राउंड साउंड तैयार हो रहा है...'
        : 'Preparing voice & sound design...',
    8
  );

  const tempCtx = createTempAudioContext();
  let userLineCount = 0;
  let studioLineCount = 0;
  let usedFullUpload = false;
  let quotaHit = false;
  let cues: NasihatCueTiming[] = [];
  let voiceTrackBuffer: AudioBuffer | null = null;

  try {
    const fullTake = userTakes.get(makeFullTakeKey(story.id, lang));
    const lineTakeCount = story.scenes.reduce(
      (acc, sc, scIdx) =>
        acc +
        sc.dialogues.reduce(
          (sum, _, lnIdx) => sum + (userTakes.has(makeLineTakeKey(story.id, lang, scIdx, lnIdx)) ? 1 : 0),
          0
        ),
      0
    );

    // CASE 1: User uploaded a complete continuous voiceover file (highest priority in user/hybrid)
    if (fullTake && (voiceSource === 'user' || voiceSource === 'hybrid')) {
      onStatus?.(
        lang === 'ur'
          ? 'آپ کی اپلوڈ کی گئی مکمل آواز لوڈ ہو رہی ہے...'
          : lang === 'hi'
            ? 'आपकी अपलोड की गई पूरी आवाज़ लोड हो रही है...'
            : 'Loading your full voiceover recording...',
        35
      );
      voiceTrackBuffer = await decodeBlobToBuffer(fullTake.blob, tempCtx);
      usedFullUpload = true;
      userLineCount = story.scenes.reduce((a, sc) => a + sc.dialogues.length, 0);
      cues = buildProportionalCues(story, voiceTrackBuffer.duration);
    }

    // CASE 2: Pure Studio OR Hybrid with zero user line takes → Screenplay multi-speaker TTS (1 call/scene)
    else if (voiceSource === 'studio' || (voiceSource === 'hybrid' && lineTakeCount === 0)) {
      if (cachedStudioTrack) {
        onStatus?.(
          lang === 'ur'
            ? 'تیار اسٹوڈیو آواز لوڈ ہو رہی ہے...'
            : lang === 'hi'
              ? 'तैयार स्टूडियो आवाज़ लोड हो रही है...'
              : 'Loading cached studio multi-voice track...',
          38
        );
        voiceTrackBuffer = await decodeUrlToBuffer(cachedStudioTrack.audioUrl, tempCtx, signal);
        cues = cachedStudioTrack.cues;
        studioLineCount = story.scenes.reduce((a, sc) => a + sc.dialogues.length, 0);
      } else {
        onStatus?.(
          lang === 'ur'
            ? 'اسکرین پلے ملٹی وائس تیار کی جا رہی ہے...'
            : lang === 'hi'
              ? 'स्वाभाविक मल्टी-वॉइस संवाद तैयार हो रहे हैं...'
              : 'Synthesizing natural screenplay multi-voice...',
          25
        );
        const resp = await fetch('/api/nasihat-screenplay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildScreenplayPayload(story, lang)),
          signal,
        });
        if (resp.ok) {
          const data = (await resp.json()) as {
            audioUrl: string;
            totalDurationSec: number;
            cues: NasihatCueTiming[];
          };
          voiceTrackBuffer = await decodeUrlToBuffer(data.audioUrl, tempCtx, signal);
          cues = data.cues;
          studioLineCount = story.scenes.reduce((a, sc) => a + sc.dialogues.length, 0);
        } else if (resp.status === 429) {
          quotaHit = true;
        }
      }
    }

    // CASE 3: Line-by-line assembly (My Real Voice OR Hybrid with some recorded lines)
    else {
      const segments: Array<{
        buffer: AudioBuffer;
        sceneIndex: number;
        lineIndex: number;
        speakerId: string;
        gapBeforeSec: number;
      }> = [];

      const totalLines = story.scenes.reduce((a, sc) => a + sc.dialogues.length, 0);
      let done = 0;
      let prevSc: number | null = null;

      for (let scIdx = 0; scIdx < story.scenes.length; scIdx += 1) {
        const sc = story.scenes[scIdx];
        for (let lnIdx = 0; lnIdx < sc.dialogues.length; lnIdx += 1) {
          if (signal?.aborted) throw new Error('EXPORT_ABORTED');
          done += 1;
          const pct = Math.round(12 + (done / totalLines) * 52);
          onStatus?.(
            lang === 'ur'
              ? `آواز مکس ہو رہی ہے (${done}/${totalLines})...`
              : lang === 'hi'
                ? `आवाज़ें मिलाई जा रही हैं (${done}/${totalLines})...`
                : `Mixing dialogue ${done} of ${totalLines}...`,
            pct
          );

          const line = sc.dialogues[lnIdx];
          const takeKey = makeLineTakeKey(story.id, lang, scIdx, lnIdx);
          const userTake = userTakes.get(takeKey);
          const gapBeforeSec = prevSc === null ? 0.35 : prevSc !== scIdx ? 1.05 : 0.38;

          if (userTake) {
            const decoded = await decodeBlobToBuffer(userTake.blob, tempCtx);
            segments.push({
              buffer: decoded,
              sceneIndex: scIdx,
              lineIndex: lnIdx,
              speakerId: line.speakerId,
              gapBeforeSec,
            });
            userLineCount += 1;
            prevSc = scIdx;
          } else if (voiceSource === 'hybrid') {
            const ch = story.characters.find((c) => c.id === line.speakerId);
            const resp = await fetch('/api/nasihat-line-tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                text: line.text[lang],
                voiceName: getStudioVoiceForCharacter(ch),
                style: getVoiceDirectionStyle(ch, line.emotion),
                lang,
              }),
              signal,
            });
            if (resp.ok) {
              const blob = await resp.blob();
              const decoded = await decodeBlobToBuffer(blob, tempCtx);
              segments.push({
                buffer: decoded,
                sceneIndex: scIdx,
                lineIndex: lnIdx,
                speakerId: line.speakerId,
                gapBeforeSec,
              });
              studioLineCount += 1;
              prevSc = scIdx;
            } else if (resp.status === 429) {
              quotaHit = true;
            }
          }
        }
      }

      if (segments.length > 0) {
        const tailSec = 1.1;
        const totalSec =
          segments.reduce((acc, s) => acc + s.gapBeforeSec + s.buffer.duration, 0) + tailSec;
        const stitchedLen = Math.max(1, Math.ceil(totalSec * TARGET_SAMPLE_RATE));
        const stitchCtx = new OfflineAudioContext(1, stitchedLen, TARGET_SAMPLE_RATE);

        let cursor = 0;
        for (const seg of segments) {
          cursor += seg.gapBeforeSec;
          const src = stitchCtx.createBufferSource();
          src.buffer = seg.buffer;
          src.connect(stitchCtx.destination);
          src.start(cursor);
          cues.push({
            sceneIndex: seg.sceneIndex,
            lineIndex: seg.lineIndex,
            speakerId: seg.speakerId,
            startSec: Number(cursor.toFixed(3)),
            endSec: Number((cursor + seg.buffer.duration).toFixed(3)),
          });
          cursor += seg.buffer.duration;
        }
        voiceTrackBuffer = await stitchCtx.startRendering();
      }
    }

    const totalDurationSec = voiceTrackBuffer
      ? Math.max(6, voiceTrackBuffer.duration + 1.2)
      : 42;
    if (cues.length === 0) {
      cues = buildProportionalCues(story, totalDurationSec);
    }

    onStatus?.(
      lang === 'ur'
        ? 'اسٹوڈیو ماسٹرنگ اور قدرتی ساؤنڈ ڈیزائن لگایا جا رہا ہے...'
        : lang === 'hi'
          ? 'वॉइस वार्मथ और सिनेमाई साउंड डिज़ाइन जोड़ा जा रहा है...'
          : 'Applying vocal warmth & cinematic ambience...',
      78
    );

    // Master offline render graph (stereo 44.1kHz)
    const totalSamples = Math.max(1, Math.ceil(totalDurationSec * TARGET_SAMPLE_RATE));
    const offline = new OfflineAudioContext(2, totalSamples, TARGET_SAMPLE_RATE);

    const masterBus = offline.createGain();
    masterBus.gain.value = 1.0;

    // Gentle output limiter/compressor
    const finalComp = offline.createDynamicsCompressor();
    finalComp.threshold.value = -8;
    finalComp.knee.value = 12;
    finalComp.ratio.value = 2.6;
    finalComp.attack.value = 0.008;
    finalComp.release.value = 0.16;
    masterBus.connect(finalComp);
    finalComp.connect(offline.destination);

    if (voiceTrackBuffer) {
      const voiceSrc = offline.createBufferSource();
      voiceSrc.buffer = voiceTrackBuffer;

      if (vocalWarmth) {
        // Warm intimate broadcast voice chain
        const hp = offline.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 85;

        const warmBody = offline.createBiquadFilter();
        warmBody.type = 'peaking';
        warmBody.frequency.value = 235;
        warmBody.Q.value = 0.9;
        warmBody.gain.value = 2.1;

        const clarity = offline.createBiquadFilter();
        clarity.type = 'peaking';
        clarity.frequency.value = 3200;
        clarity.Q.value = 1.1;
        clarity.gain.value = 1.6;

        const softAir = offline.createBiquadFilter();
        softAir.type = 'lowpass';
        softAir.frequency.value = 8400;
        softAir.Q.value = 0.6;

        const voiceComp = offline.createDynamicsCompressor();
        voiceComp.threshold.value = -18;
        voiceComp.knee.value = 18;
        voiceComp.ratio.value = 2.4;
        voiceComp.attack.value = 0.012;
        voiceComp.release.value = 0.18;

        const dryGain = offline.createGain();
        dryGain.gain.value = 0.96;

        const wetGain = offline.createGain();
        wetGain.gain.value = 0.075;

        const convolver = offline.createConvolver();
        convolver.buffer = createWarmRoomImpulse(offline, 0.48);

        voiceSrc.connect(hp);
        hp.connect(warmBody);
        warmBody.connect(clarity);
        clarity.connect(softAir);
        softAir.connect(voiceComp);

        voiceComp.connect(dryGain);
        dryGain.connect(masterBus);

        voiceComp.connect(convolver);
        convolver.connect(wetGain);
        wetGain.connect(masterBus);
      } else {
        voiceSrc.connect(masterBus);
      }

      voiceSrc.start(0);
    }

    // Subtle procedural cinematic ambience with automatic speech ducking
    scheduleCinematicSoundDesign(offline, masterBus, story, cues, totalDurationSec, ambienceLevel);

    const rendered = await offline.startRendering();
    normalizeAudioPeak(rendered, 0.87);

    onStatus?.(
      lang === 'ur' ? 'تیار!' : lang === 'hi' ? 'तैयार!' : 'Ready!',
      100
    );

    return {
      buffer: rendered,
      durationSec: rendered.duration,
      cues,
      sourceSummary: {
        userLineCount,
        studioLineCount,
        usedFullUpload,
        hasVoice: Boolean(voiceTrackBuffer),
        quotaHit,
      },
    };
  } finally {
    void tempCtx.close().catch(() => {});
  }
}

/**
 * Encodes a stereo/mono AudioBuffer into a downloadable 16-bit PCM WAV Blob.
 */
export function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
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
  view.setUint16(20, 1, true); // PCM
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

  return new Blob([out], { type: 'audio/wav' });
}
