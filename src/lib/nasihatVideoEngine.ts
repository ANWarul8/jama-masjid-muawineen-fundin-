import {
  drawVideoCenterWatermark,
  drawVideoCornerLogo,
  preloadBrandLogoImage,
} from './brandWatermark';
import {
  NasihatArtKey,
  NasihatCharacter,
  NasihatDialogueLine,
  NasihatLang,
  NasihatMotionPreset,
  NasihatScene,
  NasihatStory,
  NasihatVoiceTone,
} from './nasihatStories';

export type NasihatAspect = '16:9' | '9:16';
export type NasihatExportFormat = 'mp4' | 'webm';
export type NasihatExportQuality = '720p_fast' | '720p_high' | '1080p';

export interface NasihatCueTiming {
  sceneIndex: number;
  lineIndex: number;
  speakerId: string;
  startSec: number;
  endSec: number;
}

export interface NasihatMultiVoicePayloadLine {
  sceneIndex: number;
  lineIndex: number;
  speakerId: string;
  voiceName: string;
  style: string;
  text: string;
}

export interface NasihatExportProgress {
  phase: 'preparing' | 'recording' | 'finalizing';
  percent: number;
  mimeType: string;
  remainingSec?: number;
}

const DEFAULT_STUDIO_VOICE_BY_TONE: Record<NasihatVoiceTone, string> = {
  narrator: 'Zephyr',
  elder: 'Charon',
  child: 'Puck',
  mother: 'Kore',
  youth: 'Orus',
  friend: 'Fenrir',
};

const DEFAULT_ROLE_COLOR_BY_TONE: Record<NasihatVoiceTone, string> = {
  narrator: '#E5C168',
  elder: '#FCD34D',
  child: '#A7F3D0',
  mother: '#FDBA74',
  youth: '#6EE7B7',
  friend: '#93C5FD',
};

const ROLE_STYLE_MAP: Record<NasihatVoiceTone, string> = {
  narrator:
    'Warm, unhurried, serene Islamic moral storyteller voice with natural breathing pauses and sincere heartfelt clarity.',
  elder:
    'Gentle, dignified 70-year-old grandfather voice with calm warmth, paternal wisdom, and measured affectionate pacing.',
  child:
    'Bright, innocent, curious 9-year-old grandson voice with joyful natural wonder and clear childlike diction.',
  mother:
    'Tender, affectionate 55-year-old mother voice filled with quiet comfort, warmth, and sincere prayerful care.',
  youth:
    'Sincere, humble, composed young man voice with grounded honesty and steady gentle emotion.',
  friend:
    'Expressive, relatable young man merchant voice shifting naturally from hesitation to honest reflection.',
};

const EMOTION_STYLE_HINT: Record<NasihatDialogueLine['emotion'], string> = {
  calm: 'Keep the tone calm and composed.',
  warm: 'Deliver with gentle warmth and smiling sincerity.',
  reflective: 'Speak thoughtfully with soft reflective pauses.',
  gentle: 'Use a soft, comforting, caring cadence.',
  remorseful: 'Express quiet humility and genuine remorse.',
  hopeful: 'End with uplifting peaceful hope.',
};

export function getStudioVoiceForCharacter(char?: NasihatCharacter): string {
  if (!char) return 'Zephyr';
  if (char.studioVoice) return char.studioVoice;
  return DEFAULT_STUDIO_VOICE_BY_TONE[char.voiceTone] || 'Charon';
}

export function getRoleColorForCharacter(char?: NasihatCharacter): string {
  if (!char) return '#E5C168';
  if (char.roleColor) return char.roleColor;
  return DEFAULT_ROLE_COLOR_BY_TONE[char.voiceTone] || '#E5C168';
}

export function getVoiceDirectionStyle(
  char: NasihatCharacter | undefined,
  emotion: NasihatDialogueLine['emotion']
): string {
  const base = char ? ROLE_STYLE_MAP[char.voiceTone] : ROLE_STYLE_MAP.narrator;
  const emo = EMOTION_STYLE_HINT[emotion] || '';
  return `${base} ${emo}`.trim().slice(0, 220);
}

export function getRoleAudioProfile(
  tone: NasihatVoiceTone,
  lang: NasihatLang
): { pitch: number; rate: number } {
  const baseRate = lang === 'ur' ? 0.88 : lang === 'en' ? 0.94 : 0.92;
  switch (tone) {
    case 'elder':
      return { pitch: 0.78, rate: baseRate - 0.08 };
    case 'child':
      return { pitch: 1.32, rate: baseRate + 0.06 };
    case 'mother':
      return { pitch: 1.15, rate: baseRate - 0.02 };
    case 'youth':
      return { pitch: 0.98, rate: baseRate + 0.01 };
    case 'friend':
      return { pitch: 0.9, rate: baseRate + 0.04 };
    case 'narrator':
    default:
      return { pitch: 0.94, rate: baseRate - 0.03 };
  }
}

export function pickBrowserVoiceForRole(
  lang: NasihatLang,
  tone: NasihatVoiceTone,
  preferredMap?: Map<string, string>
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const langPrefs =
    lang === 'ur'
      ? ['ur-pk', 'ur-in', 'ur', 'hi-in', 'hi']
      : lang === 'hi'
        ? ['hi-in', 'hi', 'ur-in', 'ur-pk']
        : ['en-in', 'en-gb', 'en-us', 'en'];

  const matching: SpeechSynthesisVoice[] = [];
  for (const pref of langPrefs) {
    for (const v of voices) {
      const vl = v.lang.toLowerCase();
      if ((vl === pref || vl.startsWith(pref)) && !matching.includes(v)) {
        matching.push(v);
      }
    }
  }
  const pool = matching.length > 0 ? matching : voices;

  const wantsFemale = tone === 'mother' || tone === 'child';
  const wantsMale = tone === 'elder' || tone === 'youth' || tone === 'friend';
  const femaleRx = /female|woman|girl|lekha|kalpana|swara|heera|neerja|samantha|victoria|karen|zira|aria|jenny|uzma|sana/i;
  const maleRx = /male|man|boy|rishi|madhur|hemant|prabhat|david|mark|daniel|george|asad|salman|ravi/i;

  if (preferredMap?.has(tone)) {
    const saved = pool.find((v) => v.name === preferredMap.get(tone));
    if (saved) return saved;
  }

  let candidate: SpeechSynthesisVoice | undefined;
  if (wantsFemale) {
    candidate = pool.find((v) => femaleRx.test(v.name));
  } else if (wantsMale) {
    candidate = pool.find((v) => maleRx.test(v.name));
  }
  if (!candidate) {
    const used = new Set(preferredMap ? Array.from(preferredMap.values()) : []);
    candidate = pool.find((v) => !used.has(v.name)) || pool[0];
  }
  if (preferredMap && candidate) {
    preferredMap.set(tone, candidate.name);
  }
  return candidate || null;
}

export function buildMultiVoicePayload(
  story: NasihatStory,
  lang: NasihatLang
): NasihatMultiVoicePayloadLine[] {
  const lines: NasihatMultiVoicePayloadLine[] = [];
  story.scenes.forEach((scene, sceneIdx) => {
    scene.dialogues.forEach((line, lineIdx) => {
      const char = story.characters.find((c) => c.id === line.speakerId);
      lines.push({
        sceneIndex: sceneIdx,
        lineIndex: lineIdx,
        speakerId: line.speakerId,
        voiceName: getStudioVoiceForCharacter(char),
        style: getVoiceDirectionStyle(char, line.emotion),
        text: line.text[lang],
      });
    });
  });
  return lines.slice(0, 24);
}

// ── PARTICLE SEEDS (Deterministic, smooth 30fps dust motes / lantern embers) ──
interface Particle {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  phase: number;
  alpha: number;
}

const FILM_PARTICLES: Particle[] = Array.from({ length: 34 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
  const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  return {
    x: r1,
    y: r2,
    r: 1.4 + r3 * 2.8,
    speedY: 0.012 + r2 * 0.022,
    speedX: (r1 - 0.5) * 0.014,
    phase: r3 * Math.PI * 2,
    alpha: 0.22 + r3 * 0.48,
  };
});

function getKenBurnsTransformValues(
  preset: NasihatMotionPreset,
  progress: number
): { scale: number; tx: number; ty: number } {
  // Smooth ease-in-out
  const p = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
  switch (preset) {
    case 'slow_zoom_out':
      return { scale: 1.13 - p * 0.11, tx: (0.5 - p) * 0.012, ty: 0 };
    case 'pan_left':
      return { scale: 1.11, tx: 0.032 - p * 0.064, ty: 0 };
    case 'pan_right':
      return { scale: 1.11, tx: -0.032 + p * 0.064, ty: 0 };
    case 'gentle_rise':
      return { scale: 1.11, tx: 0, ty: 0.028 - p * 0.056 };
    case 'lantern_drift':
      return { scale: 1.06 + p * 0.06, tx: -0.016 + p * 0.032, ty: 0.014 - p * 0.028 };
    case 'slow_zoom_in':
    default:
      return { scale: 1.02 + p * 0.11, tx: 0, ty: -p * 0.01 };
  }
}

function drawImageCoverKenBurns(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  preset: NasihatMotionPreset,
  progress: number,
  alpha: number
): void {
  if (alpha <= 0.005 || !img.naturalWidth || !img.naturalHeight) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = width / height;
  let drawW = width;
  let drawH = height;
  if (imgRatio > canvasRatio) {
    drawH = height;
    drawW = height * imgRatio;
  } else {
    drawW = width;
    drawH = width / imgRatio;
  }

  const { scale, tx, ty } = getKenBurnsTransformValues(preset, Math.max(0, Math.min(1, progress)));
  const scaledW = drawW * scale;
  const scaledH = drawH * scale;
  const x = (width - scaledW) / 2 + tx * width;
  const y = (height - scaledH) / 2 + ty * height;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y, scaledW, scaledH);
  ctx.restore();
}

function drawLightingOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  mood: NasihatScene['lightingMood']
): void {
  ctx.save();
  const grad = ctx.createLinearGradient(0, height, width, 0);
  switch (mood) {
    case 'dawn':
      grad.addColorStop(0, 'rgba(3, 31, 22, 0.42)');
      grad.addColorStop(0.55, 'rgba(253, 230, 138, 0.06)');
      grad.addColorStop(1, 'rgba(254, 243, 199, 0.16)');
      break;
    case 'amber':
      grad.addColorStop(0, 'rgba(59, 29, 6, 0.36)');
      grad.addColorStop(0.55, 'rgba(251, 191, 36, 0.09)');
      grad.addColorStop(1, 'rgba(254, 215, 170, 0.14)');
      break;
    case 'courtyard':
      grad.addColorStop(0, 'rgba(5, 41, 30, 0.28)');
      grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.02)');
      grad.addColorStop(1, 'rgba(224, 242, 254, 0.12)');
      break;
    case 'dusk':
      grad.addColorStop(0, 'rgba(9, 21, 43, 0.46)');
      grad.addColorStop(0.55, 'rgba(49, 46, 129, 0.12)');
      grad.addColorStop(1, 'rgba(252, 211, 77, 0.14)');
      break;
    case 'night':
      grad.addColorStop(0, 'rgba(3, 13, 25, 0.58)');
      grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.25)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0.12)');
      break;
    case 'lantern':
    default:
      grad.addColorStop(0, 'rgba(14, 19, 11, 0.48)');
      grad.addColorStop(0.55, 'rgba(245, 158, 11, 0.12)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0.16)');
      break;
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle cinematic edge vignette
  const vignette = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    Math.min(width, height) * 0.3,
    width / 2,
    height * 0.5,
    Math.max(width, height) * 0.72
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(2, 18, 13, 0.54)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  isLanternMood: boolean
): void {
  ctx.save();
  for (const pt of FILM_PARTICLES) {
    const px = ((pt.x + timeSec * pt.speedX + Math.sin(timeSec * 0.7 + pt.phase) * 0.015) % 1 + 1) % 1;
    const py = isLanternMood
      ? ((pt.y - timeSec * pt.speedY * 1.45) % 1 + 1) % 1
      : ((pt.y - timeSec * pt.speedY * 0.55 + Math.cos(timeSec * 0.6 + pt.phase) * 0.01) % 1 + 1) % 1;
    const twinkle = 0.6 + 0.4 * Math.sin(timeSec * 2.2 + pt.phase);
    const radius = isLanternMood ? pt.r * 1.25 : pt.r;
    const x = px * width;
    const y = py * height;
    const color = isLanternMood
      ? `rgba(255, 214, 112, ${(pt.alpha * twinkle).toFixed(3)})`
      : `rgba(254, 243, 199, ${(pt.alpha * twinkle * 0.75).toFixed(3)})`;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      if (lines.length >= maxLines - 1) {
        current = words.slice(i).join(' ');
        break;
      }
      current = words[i];
    }
  }
  lines.push(current);

  if (lines.length > maxLines) {
    return lines.slice(0, maxLines);
  }
  const lastIdx = lines.length - 1;
  if (lastIdx >= 0 && ctx.measureText(lines[lastIdx]).width > maxWidth) {
    let trimmed = lines[lastIdx];
    while (trimmed.length > 6 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1).trimEnd();
    }
    lines[lastIdx] = `${trimmed}…`;
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export interface RenderNasihatFrameOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  isPortrait: boolean;
  story: NasihatStory;
  lang: NasihatLang;
  images: Partial<Record<NasihatArtKey, HTMLImageElement>>;
  sceneIndex: number;
  prevSceneIndex: number | null;
  sceneProgress: number; // 0..1 within current scene
  crossfadeAlpha: number; // 0..1 (1 = fully settled on current scene)
  activeDialogue: NasihatDialogueLine;
  activeCharacter?: NasihatCharacter;
  timeSec: number;
  totalDurationSec: number;
  audioLevel: number; // 0..1 waveform energy
  showIntroCard: boolean;
  showOutroCard: boolean;
  isPlaying: boolean;
}

export function renderNasihatFilmFrame(opts: RenderNasihatFrameOptions): void {
  const {
    ctx,
    width,
    height,
    isPortrait,
    story,
    lang,
    images,
    sceneIndex,
    prevSceneIndex,
    sceneProgress,
    crossfadeAlpha,
    activeDialogue,
    activeCharacter,
    timeSec,
    totalDurationSec,
    audioLevel,
    showIntroCard,
    showOutroCard,
    isPlaying,
  } = opts;

  const isUrdu = lang === 'ur';
  const scene = story.scenes[Math.min(5, Math.max(0, sceneIndex))];
  const pad = isPortrait ? 28 : 34;

  // Base emerald theater backdrop
  ctx.fillStyle = '#021610';
  ctx.fillRect(0, 0, width, height);

  // Previous scene fading out (smooth 1.1s crossfade)
  if (prevSceneIndex !== null && prevSceneIndex !== sceneIndex && crossfadeAlpha < 0.995) {
    const prevScene = story.scenes[Math.min(5, Math.max(0, prevSceneIndex))];
    const prevImg = images[prevScene.artKey];
    if (prevImg) {
      drawImageCoverKenBurns(ctx, prevImg, width, height, prevScene.motionPreset, 0.96, 1);
    }
  }

  // Current scene Ken Burns painting
  const currImg = images[scene.artKey];
  if (currImg) {
    drawImageCoverKenBurns(
      ctx,
      currImg,
      width,
      height,
      scene.motionPreset,
      sceneProgress,
      Math.max(0, Math.min(1, crossfadeAlpha))
    );
  } else {
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#063829');
    bgGrad.addColorStop(1, '#1A1308');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);
  }

  // Mood lighting & cinematic vignette
  drawLightingOverlay(ctx, width, height, scene.lightingMood);

  // Ambient dust motes / rising lantern embers
  const isLanternMood = scene.lightingMood === 'lantern' || scene.lightingMood === 'night' || scene.lightingMood === 'dusk';
  drawParticles(ctx, width, height, timeSec, isLanternMood);

  // Official diagonal 6.5% watermark ("Muawineen Unified Hub") behind subtitles
  drawVideoCenterWatermark(ctx, width, height, isPortrait);

  // Subtle top gold edge & corner app logo
  drawVideoCornerLogo(ctx, pad - 18, isPortrait);

  // Top-right scene chapter plaque
  ctx.save();
  const titleFont = isUrdu
    ? `700 ${isPortrait ? 20 : 21}px "Noto Nastaliq Urdu", serif`
    : lang === 'hi'
      ? `700 ${isPortrait ? 19 : 20}px "Noto Sans Devanagari", system-ui, sans-serif`
      : `700 ${isPortrait ? 17 : 18}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.font = titleFont;
  ctx.direction = isUrdu ? 'rtl' : 'ltr';
  const sceneTitleText = scene.title[lang];
  const measuredTitle = Math.min(width * 0.56, ctx.measureText(sceneTitleText).width + 32);
  const badgeH = isPortrait ? 44 : 42;
  const badgeX = width - pad - measuredTitle;
  const badgeY = pad - 4;
  drawRoundedRect(ctx, badgeX, badgeY, measuredTitle, badgeH, 12);
  ctx.fillStyle = 'rgba(3, 31, 22, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(229, 193, 104, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#FBF6EC';
  ctx.textAlign = isUrdu ? 'right' : 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    sceneTitleText,
    isUrdu ? badgeX + measuredTitle - 16 : badgeX + 16,
    badgeY + badgeH / 2 + (isUrdu ? 2 : 0),
    measuredTitle - 32
  );
  ctx.restore();

  // Thin progress bar along top edge
  const prog = Math.max(0, Math.min(1, timeSec / Math.max(1, totalDurationSec)));
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(0, 0, width, 4);
  ctx.fillStyle = '#E5C168';
  ctx.fillRect(0, 0, width * prog, 4);
  ctx.restore();

  // Bottom warm dark scrim for cinema subtitle readability
  const scrimH = isPortrait ? height * 0.34 : height * 0.36;
  ctx.save();
  const scrim = ctx.createLinearGradient(0, height - scrimH, 0, height);
  scrim.addColorStop(0, 'rgba(2, 18, 13, 0)');
  scrim.addColorStop(0.45, 'rgba(2, 18, 13, 0.78)');
  scrim.addColorStop(1, 'rgba(2, 18, 13, 0.96)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, height - scrimH, width, scrimH);
  ctx.restore();

  // Speaker Nameplate + Live Audio Waveform Bars
  const roleColor = getRoleColorForCharacter(activeCharacter);
  const speakerName = activeDialogue.speakerName[lang];
  const subFontSize = isPortrait
    ? isUrdu
      ? 26
      : lang === 'hi'
        ? 23
        : 22
    : isUrdu
      ? 29
      : lang === 'hi'
        ? 26
        : 25;
  const subFont = isUrdu
    ? `600 ${subFontSize}px "Noto Nastaliq Urdu", serif`
    : lang === 'hi'
      ? `600 ${subFontSize}px "Noto Sans Devanagari", system-ui, sans-serif`
      : `600 ${subFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;

  ctx.save();
  ctx.font = subFont;
  ctx.direction = isUrdu ? 'rtl' : 'ltr';
  const maxSubW = width - pad * 2.6;
  const wrappedLines = wrapCanvasText(ctx, `“${activeDialogue.text[lang]}”`, maxSubW, isPortrait ? 4 : 3);
  const lineH = isUrdu ? subFontSize * 1.92 : subFontSize * 1.48;
  const totalSubH = wrappedLines.length * lineH;
  const bottomPad = isPortrait ? 46 : 36;
  const firstLineY = height - bottomPad - totalSubH + lineH * 0.65;

  // Nameplate bar positioned cleanly above subtitles
  const nameplateY = firstLineY - lineH * 0.72 - 34;
  ctx.font = isUrdu
    ? `700 ${isPortrait ? 19 : 19}px "Noto Nastaliq Urdu", serif`
    : lang === 'hi'
      ? `700 ${isPortrait ? 18 : 18}px "Noto Sans Devanagari", system-ui, sans-serif`
      : `700 ${isPortrait ? 16 : 16}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const speakerTextW = ctx.measureText(speakerName).width;
  const waveBarsW = 46;
  const plateW = speakerTextW + waveBarsW + 44;
  const plateH = 36;
  const plateX = (width - plateW) / 2;

  drawRoundedRect(ctx, plateX, nameplateY, plateW, plateH, 18);
  ctx.fillStyle = 'rgba(3, 31, 22, 0.86)';
  ctx.fill();
  ctx.strokeStyle = roleColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Role dot
  ctx.beginPath();
  ctx.arc(plateX + 18, nameplateY + plateH / 2, 5, 0, Math.PI * 2);
  ctx.fillStyle = roleColor;
  ctx.fill();

  // Speaker name (centered horizontally for cross-browser RTL/LTR safety)
  ctx.fillStyle = roleColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = isUrdu ? 'rtl' : 'ltr';
  ctx.fillText(
    speakerName,
    plateX + 30 + speakerTextW / 2,
    nameplateY + plateH / 2 + (isUrdu ? 1.5 : 0),
    speakerTextW + 4
  );

  // Live animated waveform bars inside nameplate
  const barsStartX = plateX + 34 + speakerTextW;
  const barCount = 5;
  for (let b = 0; b < barCount; b += 1) {
    const wave = isPlaying
      ? 0.25 +
        0.75 *
          Math.abs(
            Math.sin(timeSec * (8.5 + b * 1.4) + b * 1.1)
          ) *
          Math.max(0.32, audioLevel)
      : 0.22;
    const bh = 5 + wave * 15;
    ctx.fillStyle = roleColor;
    drawRoundedRect(
      ctx,
      barsStartX + b * 7,
      nameplateY + (plateH - bh) / 2,
      4,
      bh,
      2
    );
    ctx.fill();
  }

  // Render subtitle lines with crisp dark shadow
  ctx.font = subFont;
  ctx.direction = isUrdu ? 'rtl' : 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#FBF6EC';
  wrappedLines.forEach((lineStr, idx) => {
    ctx.fillText(lineStr, width / 2, firstLineY + idx * lineH, maxSubW);
  });
  ctx.restore();

  // Intro Film Title Card overlay (smooth fade in/out over opening scene)
  if (showIntroCard && timeSec < 2.8) {
    const introAlpha =
      timeSec < 0.5 ? timeSec / 0.5 : timeSec > 2.0 ? Math.max(0, (2.8 - timeSec) / 0.8) : 1;
    ctx.save();
    ctx.globalAlpha = introAlpha;
    ctx.fillStyle = 'rgba(2, 18, 13, 0.62)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = isUrdu ? 'rtl' : 'ltr';

    ctx.font = `700 ${isPortrait ? 18 : 20}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#E5C168';
    ctx.fillText(
      `MUAWINEEN UNIFIED HUB · EP ${String(story.episodeNumber).padStart(2, '0')}`,
      width / 2,
      height * 0.37
    );

    ctx.font = isUrdu
      ? `800 ${isPortrait ? 42 : 54}px "Noto Nastaliq Urdu", serif`
      : lang === 'hi'
        ? `800 ${isPortrait ? 38 : 48}px "Noto Sans Devanagari", system-ui, sans-serif`
        : `800 ${isPortrait ? 34 : 44}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#FBF6EC';
    ctx.fillText(story.title[lang], width / 2, height * 0.48, width * 0.86);

    ctx.font = isUrdu
      ? `600 ${isPortrait ? 22 : 24}px "Noto Nastaliq Urdu", serif`
      : lang === 'hi'
        ? `500 ${isPortrait ? 20 : 22}px "Noto Sans Devanagari", system-ui, sans-serif`
        : `500 ${isPortrait ? 18 : 20}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#F3DDA0';
    ctx.fillText(story.subtitle[lang], width / 2, height * 0.59, width * 0.82);
    ctx.restore();
  }

  // Outro Moral Lesson Card overlay (fades in gently during final 3.5 seconds)
  if (showOutroCard && totalDurationSec > 8 && timeSec >= totalDurationSec - 3.5) {
    const outroAlpha = Math.min(1, (timeSec - (totalDurationSec - 3.5)) / 0.85);
    ctx.save();
    ctx.globalAlpha = outroAlpha;
    ctx.fillStyle = 'rgba(2, 18, 13, 0.78)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = isUrdu ? 'rtl' : 'ltr';

    ctx.font = isUrdu
      ? `700 ${isPortrait ? 24 : 26}px "Noto Nastaliq Urdu", serif`
      : lang === 'hi'
        ? `700 ${isPortrait ? 22 : 24}px "Noto Sans Devanagari", system-ui, sans-serif`
        : `700 ${isPortrait ? 20 : 22}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#E5C168';
    ctx.fillText(
      isUrdu ? 'کہانی کا سبق اور نصیحت' : lang === 'hi' ? 'कहानी की मुख्य नसीहत' : 'Core Moral Lesson',
      width / 2,
      height * 0.3
    );

    const moralFontSize = isPortrait ? (isUrdu ? 26 : 23) : isUrdu ? 30 : 26;
    ctx.font = isUrdu
      ? `600 ${moralFontSize}px "Noto Nastaliq Urdu", serif`
      : lang === 'hi'
        ? `600 ${moralFontSize}px "Noto Sans Devanagari", system-ui, sans-serif`
        : `600 ${moralFontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#FBF6EC';
    const moralLines = wrapCanvasText(ctx, story.moral[lang], width * 0.82, 4);
    const moralLineH = isUrdu ? moralFontSize * 1.9 : moralFontSize * 1.5;
    moralLines.forEach((ln, idx) => {
      ctx.fillText(
        ln,
        width / 2,
        height * 0.44 + (idx - (moralLines.length - 1) / 2) * moralLineH,
        width * 0.84
      );
    });

    ctx.font = isUrdu
      ? `500 ${isPortrait ? 19 : 21}px "Noto Nastaliq Urdu", serif`
      : lang === 'hi'
        ? `500 ${isPortrait ? 18 : 19}px "Noto Sans Devanagari", system-ui, sans-serif`
        : `500 ${isPortrait ? 16 : 18}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#F3DDA0';
    ctx.fillText(story.sourceNote[lang], width / 2, height * 0.72, width * 0.82);
    ctx.restore();
  }
}

export function loadArtImagesMap(
  artUrls: Record<NasihatArtKey, string>
): Promise<Partial<Record<NasihatArtKey, HTMLImageElement>>> {
  const entries = Object.entries(artUrls) as Array<[NasihatArtKey, string]>;
  return Promise.all(
    entries.map(
      ([key, url]) =>
        new Promise<[NasihatArtKey, HTMLImageElement | null]>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => resolve([key, img]);
          img.onerror = () => resolve([key, null]);
          img.src = url;
        })
    )
  ).then((pairs) => {
    const out: Partial<Record<NasihatArtKey, HTMLImageElement>> = {};
    for (const [k, img] of pairs) {
      if (img) out[k] = img;
    }
    return out;
  });
}

export function detectSupportedExportFormats(): {
  mp4Supported: boolean;
  webmSupported: boolean;
} {
  if (typeof MediaRecorder === 'undefined') {
    return { mp4Supported: false, webmSupported: false };
  }
  const can = (m: string) => {
    try {
      return MediaRecorder.isTypeSupported(m);
    } catch {
      return false;
    }
  };
  return {
    mp4Supported:
      can('video/mp4;codecs=avc1.42E01E,mp4a.40.2') || can('video/mp4'),
    webmSupported:
      can('video/webm;codecs=vp9,opus') ||
      can('video/webm;codecs=vp8,opus') ||
      can('video/webm'),
  };
}

function chooseSupportedVideoMime(
  preferredFormat: NasihatExportFormat = 'mp4'
): { mimeType: string; extension: NasihatExportFormat } {
  if (typeof MediaRecorder === 'undefined') {
    return { mimeType: 'video/webm', extension: 'webm' };
  }
  const mp4Candidates: Array<{ mimeType: string; extension: NasihatExportFormat }> = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
  ];
  const webmCandidates: Array<{ mimeType: string; extension: NasihatExportFormat }> = [
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];
  const ordered =
    preferredFormat === 'webm'
      ? [...webmCandidates, ...mp4Candidates]
      : [...mp4Candidates, ...webmCandidates];
  for (const c of ordered) {
    try {
      if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
    } catch {
      // keep trying
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

function findActiveCueAtTime(
  story: NasihatStory,
  cues: NasihatCueTiming[] | null,
  timeSec: number,
  totalDurationSec: number
): { sceneIndex: number; lineIndex: number; sceneProgress: number } {
  if (cues && cues.length > 0) {
    let active = cues[0];
    for (const c of cues) {
      if (timeSec >= c.startSec - 0.15) active = c;
      else break;
    }
    const sceneCues = cues.filter((c) => c.sceneIndex === active.sceneIndex);
    const scStart = sceneCues[0]?.startSec ?? 0;
    const scEnd = Math.max(scStart + 1, sceneCues[sceneCues.length - 1]?.endSec ?? scStart + 10);
    return {
      sceneIndex: active.sceneIndex,
      lineIndex: active.lineIndex,
      sceneProgress: Math.max(0, Math.min(1, (timeSec - scStart) / (scEnd - scStart))),
    };
  }

  const ratio = Math.max(0, Math.min(0.999, timeSec / Math.max(1, totalDurationSec)));
  const scaledSec = ratio * 180;
  const sceneIndex = Math.min(5, Math.floor(scaledSec / 30));
  const within = scaledSec - sceneIndex * 30;
  const lineCount = story.scenes[sceneIndex].dialogues.length;
  const lineIndex = Math.min(lineCount - 1, Math.floor((within / 30) * lineCount));
  return {
    sceneIndex,
    lineIndex,
    sceneProgress: within / 30,
  };
}

export interface ExportNasihatVideoParams {
  story: NasihatStory;
  lang: NasihatLang;
  aspect: NasihatAspect;
  artUrls: Record<NasihatArtKey, string>;
  audioBuffer?: AudioBuffer | null;
  audioUrl?: string | null;
  cues?: NasihatCueTiming[] | null;
  durationSec?: number;
  preferredFormat?: NasihatExportFormat;
  quality?: NasihatExportQuality;
  signal: AbortSignal;
  onProgress: (p: NasihatExportProgress) => void;
}

export async function exportNasihatVideo(
  params: ExportNasihatVideoParams
): Promise<{ blob: Blob; filename: string; extension: NasihatExportFormat }> {
  const {
    story,
    lang,
    aspect,
    artUrls,
    audioBuffer: preMixedBuffer,
    audioUrl,
    cues,
    preferredFormat = 'mp4',
    quality = '720p_high',
    signal,
    onProgress,
  } = params;
  const { mimeType, extension } = chooseSupportedVideoMime(preferredFormat);

  onProgress({ phase: 'preparing', percent: 4, mimeType });
  await preloadBrandLogoImage();
  const images = await loadArtImagesMap(artUrls);
  if (signal.aborted) throw new Error('EXPORT_ABORTED');

  const isPortrait = aspect === '9:16';
  const logicalW = isPortrait ? 720 : 1280;
  const logicalH = isPortrait ? 1280 : 720;
  const scaleFactor = quality === '1080p' ? 1.5 : 1;
  const outW = Math.round(logicalW * scaleFactor);
  const outH = Math.round(logicalH * scaleFactor);
  const videoBps =
    quality === '1080p' ? 8_500_000 : quality === '720p_high' ? 6_000_000 : 3_200_000;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CANVAS_CONTEXT_FAILED');

  let audioCtx: AudioContext | null = null;
  let audioSource: AudioBufferSourceNode | null = null;
  let analyser: AnalyserNode | null = null;
  let freqData: Uint8Array<ArrayBuffer> | null = null;
  let totalDurationSec = Math.max(12, params.durationSec ?? 42);

  const canvasStream = canvas.captureStream(30);
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  const attachAudioBuffer = (buf: AudioBuffer) => {
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioCtxCtor();
    totalDurationSec = Math.max(6, buf.duration);
    const dest = audioCtx.createMediaStreamDestination();
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = buf;
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    audioSource.connect(analyser);
    analyser.connect(dest);
    combinedTracks.push(...dest.stream.getAudioTracks());
  };

  if (preMixedBuffer) {
    attachAudioBuffer(preMixedBuffer);
  } else if (audioUrl) {
    try {
      const resp = await fetch(audioUrl, { signal });
      if (resp.ok) {
        const arrBuf = await resp.arrayBuffer();
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const decodeCtx = new AudioCtxCtor();
        try {
          const decoded = await decodeCtx.decodeAudioData(arrBuf.slice(0));
          attachAudioBuffer(decoded);
        } finally {
          void decodeCtx.close().catch(() => {});
        }
      }
    } catch {
      if (signal.aborted) throw new Error('EXPORT_ABORTED');
    }
  }

  const combinedStream = new MediaStream(combinedTracks);
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: videoBps,
    audioBitsPerSecond: 160_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let prevSceneIndex: number | null = null;
  let lastSceneIndex = 0;
  let sceneChangedAt = 0;

  const drawScaled = (opts: Omit<RenderNasihatFrameOptions, 'ctx' | 'width' | 'height'>) => {
    ctx.save();
    ctx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
    renderNasihatFilmFrame({
      ...opts,
      ctx,
      width: logicalW,
      height: logicalH,
    });
    ctx.restore();
  };

  return new Promise((resolve, reject) => {
    let rafId = 0;
    let finished = false;

    const cleanup = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      try {
        audioSource?.stop();
      } catch {
        // ignore
      }
      try {
        void audioCtx?.close();
      } catch {
        // ignore
      }
      combinedStream.getTracks().forEach((t) => t.stop());
    };

    const onAbort = () => {
      if (finished) return;
      finished = true;
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {
        // ignore
      }
      cleanup();
      reject(new Error('EXPORT_ABORTED'));
    };
    signal.addEventListener('abort', onAbort, { once: true });

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      signal.removeEventListener('abort', onAbort);
      cleanup();
      reject(new Error('MEDIA_RECORDER_ERROR'));
    };

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      signal.removeEventListener('abort', onAbort);
      onProgress({ phase: 'finalizing', percent: 99, mimeType, remainingSec: 0 });
      cleanup();
      const blob = new Blob(chunks, { type: mimeType });
      const slug = story.title.en.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
      const resTag = quality === '1080p' ? '1080p' : '720p';
      resolve({
        blob,
        filename: `Muawineen-Nasihat-Ep${String(story.episodeNumber).padStart(2, '0')}-${slug}-${lang}-${resTag}.${extension}`,
        extension,
      });
    };

    // Draw opening frame before recording starts
    const initScene = story.scenes[0];
    drawScaled({
      isPortrait,
      story,
      lang,
      images,
      sceneIndex: 0,
      prevSceneIndex: null,
      sceneProgress: 0,
      crossfadeAlpha: 1,
      activeDialogue: initScene.dialogues[0],
      activeCharacter: story.characters.find((c) => c.id === initScene.dialogues[0].speakerId),
      timeSec: 0,
      totalDurationSec,
      audioLevel: 0.2,
      showIntroCard: true,
      showOutroCard: true,
      isPlaying: true,
    });

    recorder.start(250);
    const startPerf = performance.now();
    if (audioSource && audioCtx) {
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }
      audioSource.start(0);
    }

    const tick = () => {
      if (finished || signal.aborted) return;
      const elapsedSec = (performance.now() - startPerf) / 1000;
      const clampedSec = Math.min(totalDurationSec, elapsedSec);

      const { sceneIndex, lineIndex, sceneProgress } = findActiveCueAtTime(
        story,
        cues || null,
        clampedSec,
        totalDurationSec
      );
      if (sceneIndex !== lastSceneIndex) {
        prevSceneIndex = lastSceneIndex;
        lastSceneIndex = sceneIndex;
        sceneChangedAt = clampedSec;
      }
      const crossfadeAlpha =
        prevSceneIndex !== null ? Math.min(1, (clampedSec - sceneChangedAt) / 1.1) : 1;

      let audioLevel = 0.55;
      if (analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i += 1) sum += freqData[i];
        audioLevel = Math.min(1, sum / (freqData.length * 145));
      }

      const activeScene = story.scenes[sceneIndex];
      const activeDialogue =
        activeScene.dialogues[Math.min(lineIndex, activeScene.dialogues.length - 1)] ||
        activeScene.dialogues[0];
      const activeCharacter = story.characters.find((c) => c.id === activeDialogue.speakerId);

      drawScaled({
        isPortrait,
        story,
        lang,
        images,
        sceneIndex,
        prevSceneIndex,
        sceneProgress,
        crossfadeAlpha,
        activeDialogue,
        activeCharacter,
        timeSec: clampedSec,
        totalDurationSec,
        audioLevel,
        showIntroCard: true,
        showOutroCard: true,
        isPlaying: true,
      });

      const pct = Math.min(97, Math.round(6 + (clampedSec / totalDurationSec) * 90));
      const remainingSec = Math.max(0, Math.ceil(totalDurationSec - clampedSec));
      onProgress({ phase: 'recording', percent: pct, mimeType, remainingSec });

      if (elapsedSec >= totalDurationSec) {
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch {
          // ignore
        }
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
  });
}
