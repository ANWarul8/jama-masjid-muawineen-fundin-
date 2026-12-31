/**
 * Lightweight client-side export & share utilities for Long-form Kalam:
 * - Styled 1080×1350 PNG poster card (Emerald & Gold OR Archival Parchment)
 * - Clean UTF-8 .txt direct download
 * - Safe HTTPS WhatsApp, Facebook, and YouTube share flows
 * - Local-only bookmark & downloaded status persistence (localStorage)
 */

import {
  KALAM_CATEGORY_MAP,
  formatKalamPlainText,
  type LongFormKalam,
} from './longFormKalamData';

export type KalamPosterTheme = 'emerald' | 'parchment';

const BOOKMARKS_KEY = 'long_form_kalam_bookmarks_v1';
const DOWNLOADED_KEY = 'long_form_kalam_downloaded_v1';

const URDU_FONT = '"Jameel Noori Nastaleeq", "Noto Nastaliq Urdu", serif';
const LATIN_FONT = '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif';

export function loadKalamStringList(kind: 'bookmarks' | 'downloaded'): string[] {
  try {
    const raw = localStorage.getItem(kind === 'bookmarks' ? BOOKMARKS_KEY : DOWNLOADED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveKalamStringList(kind: 'bookmarks' | 'downloaded', ids: string[]): void {
  try {
    localStorage.setItem(kind === 'bookmarks' ? BOOKMARKS_KEY : DOWNLOADED_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

async function ensureUrduFontReady(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('700 46px "Jameel Noori Nastaleeq"'),
        document.fonts.load('700 38px "Noto Nastaliq Urdu"'),
        document.fonts.ready,
      ]),
      new Promise<void>((r) => window.setTimeout(r, 1800)),
    ]);
  } catch {
    // proceed with fallback font
  }
}

function wrapUrduLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawCornerAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  sx: number,
  sy: number,
  strokeColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 10);
  ctx.quadraticCurveTo(0, 0, 10, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(14, 14, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function triggerFileDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function safeSlug(id: string): string {
  return id.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
}

export async function renderKalamPosterCanvas(
  kalam: LongFormKalam,
  theme: KalamPosterTheme
): Promise<HTMLCanvasElement> {
  await ensureUrduFontReady();

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const isEmerald = theme === 'emerald';
  const cat = KALAM_CATEGORY_MAP.get(kalam.category);

  // Background
  if (isEmerald) {
    const grad = ctx.createRadialGradient(width * 0.5, height * 0.22, 60, width * 0.5, height * 0.55, 980);
    grad.addColorStop(0, '#0D4F3B');
    grad.addColorStop(0.55, '#052E22');
    grad.addColorStop(1, '#021912');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#FBF6EC');
    grad.addColorStop(0.5, '#F6EFE1');
    grad.addColorStop(1, '#EDE2CC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Refined double hairline frame + subtle corners
  const pad = 54;
  const outerStroke = isEmerald ? 'rgba(229, 193, 104, 0.36)' : 'rgba(6, 78, 59, 0.24)';
  const innerStroke = isEmerald ? 'rgba(229, 193, 104, 0.18)' : 'rgba(6, 78, 59, 0.12)';
  const cornerStroke = isEmerald ? 'rgba(229, 193, 104, 0.62)' : 'rgba(138, 106, 40, 0.52)';
  const titleColor = isEmerald ? '#F3DDA0' : '#064E3B';
  const bodyColor = isEmerald ? '#F8F5EC' : '#1C1917';
  const mutedColor = isEmerald ? 'rgba(243, 221, 160, 0.78)' : '#57534E';
  const dividerColor = isEmerald ? 'rgba(229, 193, 104, 0.4)' : 'rgba(6, 78, 59, 0.22)';

  ctx.strokeStyle = outerStroke;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.strokeStyle = innerStroke;
  ctx.lineWidth = 1;
  ctx.strokeRect(pad + 14, pad + 14, width - (pad + 14) * 2, height - (pad + 14) * 2);

  drawCornerAccent(ctx, pad, pad, 56, 1, 1, cornerStroke);
  drawCornerAccent(ctx, width - pad, pad, 56, -1, 1, cornerStroke);
  drawCornerAccent(ctx, pad, height - pad, 56, 1, -1, cornerStroke);
  drawCornerAccent(ctx, width - pad, height - pad, 56, -1, -1, cornerStroke);

  // Bismillah & Category header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.fillStyle = titleColor;
  ctx.font = '600 38px "Amiri", "Scheherazade New", serif';
  ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', width / 2, 152);

  ctx.fillStyle = mutedColor;
  ctx.font = `600 28px ${URDU_FONT}`;
  ctx.fillText(cat ? `${cat.ur}  ·  طویل کلام` : 'طویل کلام', width / 2, 224);

  // Title
  ctx.fillStyle = titleColor;
  ctx.font = `700 54px ${URDU_FONT}`;
  ctx.fillText(kalam.titleUr, width / 2, 316, width - 190);

  // Ornamental hairline divider
  const drawDivider = (y: number) => {
    const g = ctx.createLinearGradient(220, 0, width - 220, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.5, dividerColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(220, y);
    ctx.lineTo(width - 220, y);
    ctx.stroke();
  };
  drawDivider(382);

  // Auto-fit 4–6 Urdu lines gracefully inside center band (y: 420..1040)
  const maxTextW = width - 210;
  let fontSize = kalam.lines.length >= 6 ? 42 : kalam.lines.length === 5 ? 45 : 48;
  let wrappedLines: string[] = [];
  let lineHeight = fontSize * 2.02;

  while (fontSize >= 28) {
    ctx.font = `700 ${fontSize}px ${URDU_FONT}`;
    wrappedLines = kalam.lines.flatMap((line) => wrapUrduLine(ctx, line, maxTextW));
    lineHeight = fontSize * 1.98;
    if (wrappedLines.length * lineHeight <= 620) break;
    fontSize -= 2;
  }

  const totalBlockH = wrappedLines.length * lineHeight;
  let cursorY = 720 - totalBlockH / 2 + lineHeight / 2;

  ctx.fillStyle = bodyColor;
  ctx.font = `700 ${fontSize}px ${URDU_FONT}`;
  ctx.direction = 'rtl';
  for (const row of wrappedLines) {
    ctx.fillText(row, width / 2, cursorY, maxTextW + 20);
    cursorY += lineHeight;
  }

  drawDivider(1068);

  // Short reflection line
  ctx.fillStyle = mutedColor;
  ctx.font = `600 28px ${URDU_FONT}`;
  ctx.fillText(kalam.reflectionUr, width / 2, 1138, width - 210);

  // Attribution footer
  ctx.fillStyle = titleColor;
  ctx.font = `700 32px ${URDU_FONT}`;
  ctx.fillText(`— ${kalam.authorUr}`, width / 2, 1210);

  ctx.direction = 'ltr';
  ctx.fillStyle = mutedColor;
  ctx.font = `600 18px ${LATIN_FONT}`;
  ctx.fillText('MUAWINEEN UNIFIED HUB  ·  LONG-FORM KALAM', width / 2, 1258);

  return canvas;
}

export async function downloadKalamPosterPng(
  kalam: LongFormKalam,
  theme: KalamPosterTheme
): Promise<string> {
  const canvas = await renderKalamPosterCanvas(kalam, theme);
  const fileName = `muawineen-kalam-${safeSlug(kalam.id)}-${theme}.png`;

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png');
  });

  triggerFileDownload(blob, fileName);
  return fileName;
}

export function downloadKalamTxt(kalam: LongFormKalam): string {
  const text = formatKalamPlainText(kalam, 'plain');
  const fileName = `muawineen-kalam-${safeSlug(kalam.id)}.txt`;
  const blob = new Blob([`\uFEFF${text}`], { type: 'text/plain;charset=utf-8' });
  triggerFileDownload(blob, fileName);
  return fileName;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to textarea fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export async function shareKalamToWhatsApp(kalam: LongFormKalam): Promise<'native' | 'link'> {
  const text = formatKalamPlainText(kalam, 'whatsapp');
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  try {
    const a = document.createElement('a');
    a.href = shareUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return 'link';
  } catch {
    await copyTextSafely(text);
    return 'link';
  }
}

export async function shareKalamToFacebook(kalam: LongFormKalam): Promise<{ copied: boolean }> {
  const text = formatKalamPlainText(kalam, 'facebook');
  const copied = await copyTextSafely(text);
  const currentUrl =
    typeof window !== 'undefined' && window.location.origin.startsWith('https://')
      ? window.location.origin
      : 'https://www.facebook.com';
  const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodeURIComponent(text)}`;
  try {
    const a = document.createElement('a');
    a.href = shareUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } catch {
    // clipboard already has the formatted Facebook post
  }
  return { copied };
}

export async function shareKalamToYouTube(
  kalam: LongFormKalam,
  theme: KalamPosterTheme
): Promise<{ fileName: string; copied: boolean }> {
  const caption = formatKalamPlainText(kalam, 'youtube');
  const [fileName, copied] = await Promise.all([
    downloadKalamPosterPng(kalam, theme),
    copyTextSafely(caption),
  ]);
  return { fileName, copied };
}
