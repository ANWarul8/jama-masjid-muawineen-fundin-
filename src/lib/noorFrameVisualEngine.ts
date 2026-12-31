/**
 * NoorFrame Word-by-Word Procedural Nature & Strict Silhouette-Only Engine.
 * Renders rich emerald, teal & antique-gold animated scenes synced directly to
 * spoken Urdu keywords and deterministic audio-reactive energy.
 *
 * STRICT HUMAN RULE: Zero clear human faces, eyes, or realistic portraits ever.
 * Every human figure is rendered strictly as a tasteful backlit shadow silhouette (پرچھائی / سایہ).
 */

import type { AudioReactiveFrame } from './audioReactiveEngine';
import type { PoetryAudioStyle } from './urduPoetryTypes';

export type NoorFrameSceneKind =
  | 'mountain'
  | 'river'
  | 'night'
  | 'light'
  | 'dua'
  | 'garden'
  | 'journey';

export type NoorFrameSilhouetteKind =
  | 'none'
  | 'traveler'
  | 'parent_child'
  | 'dua_hands'
  | 'mother_prayer'
  | 'shukr_sajda';

export interface NoorFrameShotCue {
  scene: NoorFrameSceneKind;
  silhouette: NoorFrameSilhouetteKind;
  /** Optional subtle zoom range */
  zoomFrom?: number;
  zoomTo?: number;
  /** Label shown in storyboard metadata */
  labelUr: string;
  labelHi: string;
  labelEn: string;
}

const KEYWORD_SCENE_RULES: Array<{ scene: NoorFrameSceneKind; regex: RegExp }> = [
  { scene: 'mountain', regex: /پہاڑ|پہاڑی|چوٹی|پربت|کوہ/ },
  { scene: 'river', regex: /دریا|سمندر|پانی|لہر|لہریں|آنسو|ندی|ساحل/ },
  { scene: 'garden', regex: /باغ|پھول|چمن|گل|بہار|خوشبو|پنکھڑی|بیج/ },
  { scene: 'dua', regex: /دعا|دعائیں|التجا|سجدہ|آمین|مناجات|شکر/ },
  { scene: 'light', regex: /روشنی|نور|چراغ|سورج|صبح|اجالا|کرن|کرنیں|فجر|طلوع|روشن/ },
  { scene: 'journey', regex: /سفر|راستہ|راہ|منزل|قدم|مسافر|دروازے/ },
  { scene: 'night', regex: /رات|اندھیرا|اندھیرے|تہجد|چاند|ستارے|تنہائی|تنہا|خاموش/ },
];

/**
 * Resolves the live procedural nature scene matching any spoken Urdu word.
 */
export function matchWordToNoorScene(wordOrPhrase: string): NoorFrameSceneKind | null {
  const clean = wordOrPhrase.replace(/[،۔…؟!«»"':;,.()-]/g, '').trim();
  if (!clean) return null;
  for (const rule of KEYWORD_SCENE_RULES) {
    if (rule.regex.test(clean)) return rule.scene;
  }
  return null;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// Deterministic seeded particles for crisp, flicker-free rendering across preview & MP4
const SCENE_STARS = Array.from({ length: 68 }, (_, i) => ({
  x: ((i * 67 + 13) % 100) / 100,
  y: ((i * 37 + 7) % 62) / 100,
  r: 0.9 + ((i * 23) % 19) / 12,
  phase: (i * 1.43) % (Math.PI * 2),
}));

const SCENE_PETALS = Array.from({ length: 22 }, (_, i) => ({
  x: ((i * 53 + 11) % 100) / 100,
  y: ((i * 29 + 5) % 100) / 100,
  size: 5 + (i % 5) * 2.2,
  speedX: 0.018 + (i % 4) * 0.006,
  speedY: 0.028 + (i % 5) * 0.008,
  phase: (i * 0.97) % (Math.PI * 2),
  tint: i % 3 === 0 ? 'rgba(255, 224, 150, 0.78)' : i % 2 === 0 ? 'rgba(244, 179, 194, 0.74)' : 'rgba(167, 243, 208, 0.72)',
}));

const SCENE_DUST = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 71 + 19) % 100) / 100,
  y: ((i * 43 + 9) % 100) / 100,
  r: 1.1 + (i % 4) * 0.65,
  speedY: 0.012 + (i % 5) * 0.004,
  phase: (i * 1.19) % (Math.PI * 2),
}));

const SCENE_CLOUDS = Array.from({ length: 5 }, (_, i) => ({
  x: (i * 0.24) % 1.2 - 0.1,
  y: 0.14 + (i % 3) * 0.09,
  w: 0.36 + (i % 2) * 0.14,
  h: 0.055 + (i % 3) * 0.018,
  speed: 0.006 + (i % 3) * 0.003,
}));

function drawDriftingMist(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  baseY: number,
  alpha: number,
  tint: string
): void {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const cx = (((i * 0.42 + t * (0.012 + i * 0.004)) % 1.5) - 0.25) * w;
    const cy = h * (baseY + i * 0.035);
    const rx = w * (0.45 + i * 0.08);
    const ry = h * 0.065;
    const grad = ctx.createRadialGradient(cx, cy, ry * 0.1, cx, cy, rx);
    grad.addColorStop(0, tint.replace('ALPHA', String(alpha)));
    grad.addColorStop(1, tint.replace('ALPHA', '0'));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMountainRidge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  amp: number,
  offsetX: number,
  seed: number,
  fill: string,
  rimStroke?: string
): void {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-20, h + 10);
  const steps = 18;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const px = u * (w + 40) - 20;
    const wave =
      Math.sin((u + offsetX) * Math.PI * (2.2 + seed * 0.35) + seed) * 0.52 +
      Math.sin((u + offsetX) * Math.PI * 5.3 + seed * 2.1) * 0.28 +
      Math.cos((u + offsetX) * Math.PI * 8.1 - seed) * 0.2;
    const py = h * baseY - Math.abs(wave) * h * amp;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(w + 20, h + 10);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  if (rimStroke) {
    ctx.strokeStyle = rimStroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlowingCrescent(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  energy: number,
  t: number
): void {
  const pulse = 1 + energy * 0.24 + Math.sin(t * 1.4) * 0.05;
  ctx.save();
  const halo = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 3.4 * pulse);
  halo.addColorStop(0, `rgba(255, 224, 140, ${0.34 + energy * 0.18})`);
  halo.addColorStop(0.45, `rgba(229, 193, 104, ${0.11 + energy * 0.08})`);
  halo.addColorStop(1, 'rgba(229, 193, 104, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 3.4 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FDE68A';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx - r * 0.34, cy - r * 0.12, r * 0.86, 0, Math.PI * 2);
  ctx.fillStyle = '#031C16';
  ctx.fill();
  ctx.restore();
}

/**
 * Renders any of the 7 word-triggered procedural nature scenes with smooth audio-reactive
 * emerald, teal, and antique-gold cinematic lighting.
 */
export function drawProceduralNatureScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: NoorFrameSceneKind,
  t: number,
  progress: number,
  reactive: AudioReactiveFrame,
  alpha = 1
): void {
  if (alpha <= 0.005) return;

  const energy = reactive.isPaused ? reactive.rms * 0.35 : reactive.rms;
  const warmth = clamp01(reactive.bass * 0.5 + reactive.mid * 0.5);
  const calmFactor = reactive.isPaused ? 0.45 : 1 + energy * 0.45;
  const subtleZoom = 1 + progress * 0.045 + energy * 0.018;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(w / 2, h / 2);
  ctx.scale(subtleZoom, subtleZoom);
  ctx.translate(-w / 2, -h / 2);

  if (scene === 'mountain') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#021814');
    sky.addColorStop(0.42, '#0B3F36');
    sky.addColorStop(0.66, '#1D5E4C');
    sky.addColorStop(0.84, `rgba(229, 180, 96, ${0.42 + warmth * 0.16})`);
    sky.addColorStop(1, '#041A14');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Golden rising sun halo behind peaks
    const sunY = h * (0.56 - progress * 0.04);
    const sunGrad = ctx.createRadialGradient(w * 0.5, sunY, w * 0.04, w * 0.5, sunY, w * (0.48 + energy * 0.06));
    sunGrad.addColorStop(0, `rgba(255, 226, 138, ${0.58 + energy * 0.2})`);
    sunGrad.addColorStop(0.5, 'rgba(229, 181, 88, 0.16)');
    sunGrad.addColorStop(1, 'rgba(229, 181, 88, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Drifting clouds
    for (const c of SCENE_CLOUDS) {
      const cx = (((c.x + t * c.speed * calmFactor) % 1.35) - 0.18) * w;
      const cy = c.y * h;
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * c.w * 0.55);
      grad.addColorStop(0, 'rgba(241, 245, 249, 0.18)');
      grad.addColorStop(1, 'rgba(241, 245, 249, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * c.w * 0.55, h * c.h, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawMountainRidge(ctx, w, h, 0.63, 0.19, t * 0.004, 1.1, '#0D3B32', 'rgba(255, 221, 130, 0.25)');
    drawDriftingMist(ctx, w, h, t, 0.63, 0.22 + energy * 0.06, 'rgba(209, 250, 229, ALPHA)');
    drawMountainRidge(ctx, w, h, 0.72, 0.16, t * -0.006, 2.7, '#062620', 'rgba(229, 193, 104, 0.18)');
    drawDriftingMist(ctx, w, h, t * 1.2, 0.73, 0.18, 'rgba(254, 243, 199, ALPHA)');
    drawMountainRidge(ctx, w, h, 0.85, 0.12, t * 0.009, 4.3, '#02130F');
  } else if (scene === 'river') {
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.58);
    sky.addColorStop(0, '#021317');
    sky.addColorStop(0.55, '#09343A');
    sky.addColorStop(1, '#164E4B');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    drawGlowingCrescent(ctx, w * 0.52, h * 0.22, Math.min(w, h) * 0.055, energy, t);
    drawMountainRidge(ctx, w, h, 0.56, 0.09, t * 0.002, 5.2, '#041E1E');

    // River water surface
    const waterY = h * 0.55;
    const water = ctx.createLinearGradient(0, waterY, 0, h);
    water.addColorStop(0, '#0E4847');
    water.addColorStop(0.45, '#062A2D');
    water.addColorStop(1, '#021315');
    ctx.fillStyle = water;
    ctx.fillRect(-20, waterY, w + 40, h - waterY + 20);

    // Animated moonlight / golden shimmer ripples
    ctx.save();
    for (let i = 0; i < 24; i += 1) {
      const p = i / 23;
      const ry = waterY + p * (h - waterY) * 0.92;
      const drift = Math.sin(t * (1.8 + p * 1.1) * calmFactor + i * 0.9) * (10 + p * 28);
      const rw = (22 + p * 180) * (0.85 + energy * 0.28);
      const rh = 1.6 + p * 3.5;
      ctx.fillStyle = `rgba(253, 224, 130, ${(0.28 - p * 0.14) * (0.7 + energy * 0.5)})`;
      ctx.beginPath();
      ctx.ellipse(w * 0.52 + drift, ry, rw * 0.5, rh * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    drawDriftingMist(ctx, w, h, t, 0.55, 0.24, 'rgba(167, 243, 208, ALPHA)');
  } else if (scene === 'night') {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#010D10');
    sky.addColorStop(0.5, '#042022');
    sky.addColorStop(0.82, '#072F2A');
    sky.addColorStop(1, '#02130F');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Twinkling stars
    for (const st of SCENE_STARS) {
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.9 + st.phase));
      ctx.fillStyle = `rgba(255, 244, 210, ${tw * (0.72 + energy * 0.28)})`;
      ctx.beginPath();
      ctx.arc(st.x * w, st.y * h, st.r * (0.9 + reactive.high * 0.35), 0, Math.PI * 2);
      ctx.fill();
    }

    drawGlowingCrescent(ctx, w * 0.72, h * 0.19, Math.min(w, h) * 0.06, energy, t);
    drawDriftingMist(ctx, w, h, t * 0.7, 0.72, 0.16, 'rgba(94, 234, 212, ALPHA)');
    drawMountainRidge(ctx, w, h, 0.84, 0.08, t * 0.002, 3.1, '#02120E');
  } else if (scene === 'light') {
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.32, w * 0.04, w * 0.5, h * 0.45, Math.max(w, h) * 0.85);
    bg.addColorStop(0, `rgba(255, 224, 130, ${0.46 + energy * 0.22})`);
    bg.addColorStop(0.28, '#145843');
    bg.addColorStop(0.68, '#052E22');
    bg.addColorStop(1, '#02140F');
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Angled golden sunbeams
    const rays = [0.2, 0.38, 0.56, 0.74];
    for (let i = 0; i < rays.length; i += 1) {
      const topX = w * rays[i] + Math.sin(t * 0.35 + i) * w * 0.025;
      const spread = w * (0.1 + (i % 2) * 0.05);
      const grad = ctx.createLinearGradient(topX, 0, topX + w * 0.22, h * 0.9);
      const rayAlpha = (0.14 + warmth * 0.1 + reactive.onset * 0.06) * (0.8 + 0.2 * Math.sin(t * 1.1 + i));
      grad.addColorStop(0, `rgba(255, 228, 148, ${rayAlpha})`);
      grad.addColorStop(0.6, `rgba(255, 209, 102, ${rayAlpha * 0.32})`);
      grad.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - spread * 0.3, -10);
      ctx.lineTo(topX + spread * 0.6, -10);
      ctx.lineTo(topX + w * 0.32 + spread, h * 0.95);
      ctx.lineTo(topX + w * 0.1 - spread * 0.4, h * 0.95);
      ctx.closePath();
      ctx.fill();
    }
  } else if (scene === 'dua') {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#021512');
    bg.addColorStop(0.45, '#07362D');
    bg.addColorStop(0.72, '#0F4F3E');
    bg.addColorStop(0.88, `rgba(245, 198, 104, ${0.42 + warmth * 0.18})`);
    bg.addColorStop(1, '#041B15');
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Rising ethereal golden pillar behind hands
    const pillar = ctx.createRadialGradient(w * 0.5, h * 0.66, w * 0.04, w * 0.5, h * 0.48, w * 0.55);
    pillar.addColorStop(0, `rgba(255, 228, 150, ${0.45 + energy * 0.24})`);
    pillar.addColorStop(0.45, `rgba(229, 193, 104, ${0.14 + energy * 0.1})`);
    pillar.addColorStop(1, 'rgba(229, 193, 104, 0)');
    ctx.fillStyle = pillar;
    ctx.fillRect(0, 0, w, h);

    // Upward drifting light dust
    for (const d of SCENE_DUST) {
      const py = (((d.y - t * d.speedY * (1.2 + energy * 0.8)) % 1) + 1) % 1;
      const px = d.x + Math.sin(t * 0.9 + d.phase) * 0.02;
      const alphaDot = (0.35 + 0.65 * Math.sin(t * 2 + d.phase) ** 2) * (0.65 + energy * 0.35);
      ctx.fillStyle = `rgba(255, 226, 148, ${alphaDot})`;
      ctx.beginPath();
      ctx.arc(px * w, py * h, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === 'garden') {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#04251C');
    bg.addColorStop(0.45, '#0B4634');
    bg.addColorStop(0.76, '#145D44');
    bg.addColorStop(1, '#031A13');
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Soft backlit Islamic garden arches
    ctx.save();
    const archColor = `rgba(229, 193, 104, ${0.16 + energy * 0.08})`;
    ctx.strokeStyle = archColor;
    ctx.lineWidth = 2.2;
    const archW = w * 0.52;
    const archX = w * 0.5;
    const archTopY = h * 0.14;
    ctx.beginPath();
    ctx.moveTo(archX - archW * 0.5, h * 0.88);
    ctx.lineTo(archX - archW * 0.5, h * 0.36);
    ctx.quadraticCurveTo(archX - archW * 0.5, archTopY + 30, archX, archTopY);
    ctx.quadraticCurveTo(archX + archW * 0.5, archTopY + 30, archX + archW * 0.5, h * 0.36);
    ctx.lineTo(archX + archW * 0.5, h * 0.88);
    ctx.stroke();
    ctx.restore();

    // Gently swaying green canopy hills
    drawMountainRidge(ctx, w, h, 0.78, 0.08, Math.sin(t * 0.5) * 0.02, 2.2, '#063123');
    drawMountainRidge(ctx, w, h, 0.86, 0.06, Math.cos(t * 0.45) * 0.02, 4.1, '#031E16');

    // Drifting blooming petals
    for (const p of SCENE_PETALS) {
      const px = (((p.x + t * p.speedX * calmFactor) % 1.12) - 0.06) * w;
      const py = (((p.y + t * p.speedY * calmFactor) % 1.12) - 0.06) * h;
      const rot = t * 1.4 + p.phase;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // 'journey': winding quiet road fading into warm atmospheric mist
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#021714');
    sky.addColorStop(0.42, '#0B3E34');
    sky.addColorStop(0.62, `rgba(229, 186, 102, ${0.42 + warmth * 0.16})`);
    sky.addColorStop(0.75, '#072C24');
    sky.addColorStop(1, '#02120E');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, w + 40, h + 40);

    // Horizon glow
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.57, w * 0.03, w * 0.5, h * 0.57, w * 0.46);
    glow.addColorStop(0, `rgba(255, 226, 144, ${0.52 + energy * 0.18})`);
    glow.addColorStop(1, 'rgba(255, 226, 144, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    drawMountainRidge(ctx, w, h, 0.61, 0.08, 0.2, 1.9, '#062620');

    // Winding misty path toward horizon
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h * 0.58);
    ctx.bezierCurveTo(w * 0.42, h * 0.72, w * 0.24, h * 0.85, w * 0.16, h + 10);
    ctx.lineTo(w * 0.84, h + 10);
    ctx.bezierCurveTo(w * 0.72, h * 0.85, w * 0.58, h * 0.72, w * 0.53, h * 0.58);
    ctx.closePath();
    const roadGrad = ctx.createLinearGradient(0, h * 0.58, 0, h);
    roadGrad.addColorStop(0, 'rgba(245, 211, 130, 0.48)');
    roadGrad.addColorStop(0.55, 'rgba(13, 62, 50, 0.85)');
    roadGrad.addColorStop(1, 'rgba(2, 19, 15, 0.98)');
    ctx.fillStyle = roadGrad;
    ctx.fill();
    ctx.restore();

    drawDriftingMist(ctx, w, h, t, 0.61, 0.28, 'rgba(254, 243, 199, ALPHA)');
  }

  // Universal gentle ambient golden dust motes
  for (let i = 0; i < 18; i += 1) {
    const d = SCENE_DUST[i];
    const py = (((d.y - t * d.speedY * calmFactor) % 1) + 1) % 1;
    const tw = 0.28 + 0.72 * Math.abs(Math.sin(t * 1.6 + d.phase));
    ctx.fillStyle = `rgba(255, 226, 150, ${tw * (0.28 + energy * 0.25)})`;
    ctx.beginPath();
    ctx.arc(d.x * w, py * h, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws strictly backlit artistic silhouettes (NO faces, NO eyes, NO detailed portraits).
 */
export function drawHumanSilhouette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: NoorFrameSilhouetteKind,
  t: number,
  reactive: AudioReactiveFrame
): void {
  if (kind === 'none') return;

  const scaleUnit = Math.min(w, h) / 720;
  const sway = Math.sin(t * 1.1) * 3.2 * scaleUnit;
  const breathe = Math.sin(t * 1.7) * 1.8 * scaleUnit * (1 + reactive.rms * 0.5);

  ctx.save();
  ctx.fillStyle = '#020B09';
  ctx.shadowColor = `rgba(255, 214, 118, ${0.42 + reactive.rms * 0.22})`;
  ctx.shadowBlur = 18 * scaleUnit;

  if (kind === 'traveler') {
    // Distant walking silhouette facing the horizon (no face)
    const cx = w * 0.5 + sway * 0.4;
    const groundY = h * 0.74;
    const s = 1.0 * scaleUnit;
    ctx.translate(cx, groundY);
    // Cloak & torso
    ctx.beginPath();
    ctx.moveTo(-22 * s, 0);
    ctx.quadraticCurveTo(-18 * s, -65 * s, -12 * s, -108 * s + breathe);
    ctx.lineTo(12 * s, -108 * s + breathe);
    ctx.quadraticCurveTo(18 * s, -65 * s, 26 * s, 0);
    ctx.closePath();
    ctx.fill();
    // Head silhouette (backlit outline only)
    ctx.beginPath();
    ctx.arc(0, -125 * s + breathe, 14 * s, 0, Math.PI * 2);
    ctx.fill();
    // Walking staff
    ctx.strokeStyle = '#020B09';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(28 * s, -120 * s);
    ctx.lineTo(24 * s, 2 * s);
    ctx.stroke();
  } else if (kind === 'parent_child') {
    // Father / parent silhouette walking hand-in-hand with a child against sunset
    const cx = w * 0.5 + sway * 0.3;
    const groundY = h * 0.75;
    const s = 1.05 * scaleUnit;
    ctx.translate(cx, groundY);
    // Parent
    ctx.beginPath();
    ctx.moveTo(-42 * s, 0);
    ctx.quadraticCurveTo(-36 * s, -80 * s, -28 * s, -126 * s + breathe);
    ctx.lineTo(-4 * s, -126 * s + breathe);
    ctx.quadraticCurveTo(2 * s, -80 * s, 6 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-16 * s, -144 * s + breathe, 16 * s, 0, Math.PI * 2);
    ctx.fill();
    // Child
    ctx.beginPath();
    ctx.moveTo(16 * s, 0);
    ctx.quadraticCurveTo(20 * s, -48 * s, 26 * s, -72 * s + breathe * 0.6);
    ctx.lineTo(42 * s, -72 * s + breathe * 0.6);
    ctx.quadraticCurveTo(46 * s, -48 * s, 49 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(34 * s, -86 * s + breathe * 0.6, 12 * s, 0, Math.PI * 2);
    ctx.fill();
    // Joined hands bridge
    ctx.strokeStyle = '#020B09';
    ctx.lineWidth = 5 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6 * s, -98 * s);
    ctx.quadraticCurveTo(8 * s, -74 * s, 22 * s, -62 * s);
    ctx.stroke();
  } else if (kind === 'dua_hands' || kind === 'mother_prayer') {
    // Backlit praying silhouette seen strictly from behind/side shadow — raised hands in dua
    const cx = w * 0.5;
    const groundY = h * 0.76;
    const s = 1.15 * scaleUnit;
    const handLift = Math.sin(t * 1.4) * 4 * s + reactive.mid * 6 * s;
    ctx.translate(cx, groundY);
    // Seated shawl / prayer robe outline
    ctx.beginPath();
    ctx.moveTo(-68 * s, 0);
    ctx.quadraticCurveTo(-56 * s, -62 * s, -22 * s, -108 * s + breathe);
    ctx.quadraticCurveTo(0, -138 * s + breathe, 22 * s, -108 * s + breathe);
    ctx.quadraticCurveTo(56 * s, -62 * s, 68 * s, 0);
    ctx.closePath();
    ctx.fill();
    // Left raised arm & cupped palm
    ctx.lineWidth = 10 * s;
    ctx.strokeStyle = '#020B09';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24 * s, -72 * s);
    ctx.quadraticCurveTo(-48 * s, -98 * s, -36 * s, -138 * s - handLift);
    ctx.stroke();
    // Right raised arm & cupped palm
    ctx.beginPath();
    ctx.moveTo(24 * s, -72 * s);
    ctx.quadraticCurveTo(48 * s, -98 * s, 36 * s, -138 * s - handLift);
    ctx.stroke();
    // Soft golden rim glow inside cupped hands
    ctx.shadowBlur = 0;
    const g = ctx.createRadialGradient(0, -148 * s - handLift, 2, 0, -148 * s - handLift, 44 * s);
    g.addColorStop(0, `rgba(255, 226, 138, ${0.42 + reactive.rms * 0.25})`);
    g.addColorStop(1, 'rgba(255, 226, 138, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -148 * s - handLift, 44 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'shukr_sajda') {
    // Serene backlit silhouette bowed in humble gratitude (sajda)
    const cx = w * 0.5;
    const groundY = h * 0.76;
    const s = 1.12 * scaleUnit;
    ctx.translate(cx, groundY);
    ctx.beginPath();
    ctx.moveTo(-78 * s, 0);
    ctx.quadraticCurveTo(-60 * s, -68 * s + breathe, -4 * s, -66 * s + breathe);
    ctx.quadraticCurveTo(44 * s, -62 * s, 68 * s, -14 * s);
    ctx.lineTo(78 * s, 0);
    ctx.closePath();
    ctx.fill();
    // Prayer mat line
    ctx.fillStyle = 'rgba(229, 193, 104, 0.35)';
    ctx.fillRect(-115 * s, -2 * s, 230 * s, 4 * s);
  }

  ctx.restore();
}

/**
 * Dual audio-reactive visualizer matching BOTH vocal energy AND recitation style:
 *  - 'tarannum': smooth flowing layered antique-gold ribbon wave
 *  - 'taht_ul_lafz': crisp real-band (bass/mid/high) antique-gold vertical bars
 */
export function drawDualAudioVisualizer(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  y: number,
  width: number,
  timeSec: number,
  reactive: AudioReactiveFrame,
  style: PoetryAudioStyle,
  isSpeaking: boolean
): void {
  const ampScale = reactive.isPaused ? 0.16 : isSpeaking ? 0.35 + reactive.rms * 0.85 : 0.22;

  ctx.save();
  if (style === 'tarannum') {
    // Layered melodic golden ribbon wave for Tarannum singing/chanting
    const layers = [
      { freq: 2.2, speed: 3.1, height: 22, alpha: 0.28 + reactive.bass * 0.26, lw: 2.2 },
      { freq: 3.4, speed: 4.3, height: 18, alpha: 0.52 + reactive.mid * 0.34, lw: 2.6 },
      { freq: 5.0, speed: 5.6, height: 12, alpha: 0.35 + reactive.high * 0.35, lw: 1.5 },
    ];
    for (const layer of layers) {
      ctx.beginPath();
      const segs = 44;
      for (let i = 0; i <= segs; i += 1) {
        const u = i / segs;
        const env = Math.sin(u * Math.PI);
        const px = centerX - width / 2 + u * width;
        const py =
          y +
          Math.sin(u * Math.PI * layer.freq + timeSec * layer.speed) *
            layer.height *
            env *
            ampScale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = `rgba(255, 214, 114, ${layer.alpha})`;
      ctx.lineWidth = layer.lw;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  } else {
    // Crisp real-band vertical antique-gold bars for Taht-ul-Lafz spoken recitation
    const barCount = 29;
    const gap = width / barCount;
    for (let i = 0; i < barCount; i += 1) {
      const norm = (i - (barCount - 1) / 2) / ((barCount - 1) / 2);
      const absNorm = Math.abs(norm);
      const bell = Math.max(0.14, 1 - norm * norm * 0.92);

      // Map center bars to bass, inner-wings to mid, outer tips to high frequencies
      const bandEnergy =
        absNorm < 0.32 ? reactive.bass : absNorm < 0.68 ? reactive.mid : reactive.high;
      const microMotion = 0.58 + 0.42 * Math.abs(Math.sin(timeSec * (6.2 + absNorm * 3.5) + i * 0.72));
      const heightFactor = reactive.isPaused
        ? 0.1 + 0.05 * Math.sin(timeSec * 1.4 + i * 0.45)
        : 0.16 + bandEnergy * 0.95 * microMotion + reactive.onset * 0.25 * (1 - absNorm);

      const barH = Math.max(3, Math.min(38, heightFactor * bell * 38));
      const bx = centerX - width / 2 + i * gap + gap * 0.25;
      const bw = Math.max(2.2, gap * 0.44);

      ctx.fillStyle = reactive.isPaused
        ? 'rgba(229, 193, 104, 0.22)'
        : `rgba(255, 214, 118, ${0.38 + bell * 0.52})`;
      ctx.beginPath();
      ctx.roundRect(bx, y - barH / 2, bw, barH, 3);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draws the sleek semi-transparent frosted bottom glass-strip backdrop behind
 * live synchronized RTL Urdu Nastaliq subtitles.
 */
export function drawSubtitleGlassStrip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  energy: number
): void {
  ctx.save();
  const radius = 22;
  ctx.fillStyle = `rgba(2, 22, 16, ${0.58 + Math.min(0.14, energy * 0.12)})`;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();

  // Subtle top light shimmer + antique gold hairline border
  const borderGrad = ctx.createLinearGradient(x, y, x + width, y + height);
  borderGrad.addColorStop(0, 'rgba(255, 222, 138, 0.34)');
  borderGrad.addColorStop(0.5, 'rgba(229, 193, 104, 0.18)');
  borderGrad.addColorStop(1, 'rgba(167, 243, 208, 0.24)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.stroke();
  ctx.restore();
}
