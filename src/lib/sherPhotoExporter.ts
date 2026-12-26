import {
  getEntryLinesUr,
  POETRY_CATEGORIES,
  type UrduPoetryEntry,
} from './urduPoetryData';
import { getSherCardBackground } from './poetrySceneLibrary';
import {
  BRAND_WATERMARK_TEXT_UPPER,
  getCachedBrandLogoImage,
  preloadBrandLogoImage,
} from './brandWatermark';

export type SherPhotoAspect = '1:1' | '9:16';

const URDU_FONT = '"Jameel Noori Nastaleeq", "Noto Nastaliq Urdu", "Amiri", serif';
const ARABIC_FONT = '"Scheherazade New", "Amiri", serif';
const DISPLAY_FONT = '"Oswald", "Plus Jakarta Sans", system-ui, sans-serif';

const imgCache = new Map<string, HTMLImageElement>();

async function loadImageCached(src: string): Promise<HTMLImageElement | null> {
  const existing = imgCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) return existing;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function ensureFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        document.fonts.load('700 64px "Jameel Noori Nastaleeq"'),
        document.fonts.load('600 40px "Scheherazade New"'),
        document.fonts.load('700 28px "Oswald"'),
        preloadBrandLogoImage(),
      ]),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ]);
  } catch {
    // Proceed cleanly with available fonts
  }
}

export function getSherPhotoDimensions(aspect: SherPhotoAspect): {
  width: number;
  height: number;
} {
  return aspect === '1:1'
    ? { width: 1080, height: 1080 }
    : { width: 1080, height: 1920 };
}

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
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
  ctx.lineWidth = 2.5;

  ctx.beginPath();
  ctx.moveTo(0, size * 0.92);
  ctx.lineTo(0, size * 0.14);
  ctx.quadraticCurveTo(0, 0, size * 0.14, 0);
  ctx.lineTo(size * 0.92, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(size * 0.22, size * 0.22, size * 0.1, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 233, 163, 0.72)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

function wrapUrduTextLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  maxWidth: number
): string[] {
  const words = line.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const spaceW = ctx.measureText(' ').width * 1.1;
  const rows: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width + spaceW * 0.2 > maxWidth) {
      rows.push(current);
      current = words[i];
    } else {
      current = candidate;
    }
  }
  rows.push(current);
  return rows;
}

function drawOutlinedRtlText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fillStyle: string,
  strokeWidth: number
): void {
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.lineWidth = strokeWidth;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 3;
  ctx.strokeText(text, x, y);

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = fillStyle;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawOutlinedLtrText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fillStyle: string,
  strokeWidth: number
): void {
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.lineWidth = strokeWidth;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.88)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 2;
  ctx.strokeText(text, x, y);

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = fillStyle;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * Renders a crisp, high-resolution, zero-human illustrated poetry photo card
 * onto the given HTML5 Canvas (`1080×1080` for 1:1 or `1080×1920` for 9:16).
 */
export async function renderSherPhotoCardToCanvas(
  canvas: HTMLCanvasElement,
  entry: UrduPoetryEntry,
  aspect: SherPhotoAspect
): Promise<void> {
  const { width, height } = getSherPhotoDimensions(aspect);
  const isSquare = aspect === '1:1';
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bgSrc = getSherCardBackground(entry.id, entry.category);
  const [bgImg] = await Promise.all([loadImageCached(bgSrc), ensureFontsReady()]);

  // 1. Bright vibrant cover-cropped photo background
  ctx.fillStyle = '#052E22';
  ctx.fillRect(0, 0, width, height);

  if (bgImg && bgImg.naturalWidth > 0 && bgImg.naturalHeight > 0) {
    const scale = Math.max(width / bgImg.naturalWidth, height / bgImg.naturalHeight);
    const drawW = bgImg.naturalWidth * scale;
    const drawH = bgImg.naturalHeight * scale;
    const drawX = (width - drawW) / 2;
    const drawY = (height - drawH) / 2;

    ctx.save();
    if ('filter' in ctx) {
      ctx.filter = 'brightness(1.06) contrast(1.07) saturate(1.15)';
    }
    ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
    if ('filter' in ctx) {
      ctx.filter = 'none';
    }
    ctx.restore();
  }

  // 2. Light top/bottom framing + subtle focused center shadow band (outdoor crispness)
  const edgeScrim = ctx.createLinearGradient(0, 0, 0, height);
  edgeScrim.addColorStop(0, 'rgba(4, 14, 12, 0.38)');
  edgeScrim.addColorStop(0.2, 'rgba(4, 14, 12, 0.04)');
  edgeScrim.addColorStop(0.75, 'rgba(4, 14, 12, 0.04)');
  edgeScrim.addColorStop(1, 'rgba(4, 14, 12, 0.56)');
  ctx.fillStyle = edgeScrim;
  ctx.fillRect(0, 0, width, height);

  const urLines = getEntryLinesUr(entry);
  const isLong = urLines.length >= 6;
  const centerY = height * (isSquare ? 0.5 : 0.48);
  const bandHalfH = height * (isLong ? 0.34 : isSquare ? 0.28 : 0.23);

  const centerBand = ctx.createLinearGradient(0, centerY - bandHalfH, 0, centerY + bandHalfH);
  centerBand.addColorStop(0, 'rgba(4, 14, 12, 0)');
  centerBand.addColorStop(0.25, 'rgba(4, 14, 12, 0.32)');
  centerBand.addColorStop(0.5, 'rgba(4, 14, 12, 0.46)');
  centerBand.addColorStop(0.75, 'rgba(4, 14, 12, 0.32)');
  centerBand.addColorStop(1, 'rgba(4, 14, 12, 0)');
  ctx.fillStyle = centerBand;
  ctx.fillRect(0, centerY - bandHalfH, width, bandHalfH * 2);

  // 3. Double golden border & corner filigree
  const pad = isSquare ? 42 : 48;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.38)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.2)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pad + 12, pad + 12, width - (pad + 12) * 2, height - (pad + 12) * 2);
  ctx.restore();

  const fil = isSquare ? 56 : 68;
  drawCornerFiligree(ctx, pad, pad, fil, 1, 1);
  drawCornerFiligree(ctx, width - pad, pad, fil, -1, 1);
  drawCornerFiligree(ctx, pad, height - pad, fil, 1, -1);
  drawCornerFiligree(ctx, width - pad, height - pad, fil, -1, -1);

  // 4. Top Bismillah + Category Badge
  const catMeta = POETRY_CATEGORIES.find((c) => c.id === entry.category);
  ctx.font = `600 ${isSquare ? 36 : 44}px ${ARABIC_FONT}`;
  drawOutlinedRtlText(
    ctx,
    'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    width / 2,
    isSquare ? 124 : 178,
    '#FFE9A3',
    4
  );

  if (catMeta) {
    ctx.font = `700 ${isSquare ? 28 : 34}px ${URDU_FONT}`;
    drawOutlinedRtlText(
      ctx,
      catMeta.ur,
      width / 2,
      isSquare ? 182 : 254,
      '#FFFFFF',
      3.5
    );
  }

  // Thin gold divider under header
  const divY = isSquare ? 222 : 306;
  const divGrad = ctx.createLinearGradient(width * 0.24, 0, width * 0.76, 0);
  divGrad.addColorStop(0, 'rgba(255, 209, 102, 0)');
  divGrad.addColorStop(0.5, 'rgba(255, 209, 102, 0.78)');
  divGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.save();
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.24, divY);
  ctx.lineTo(width * 0.76, divY);
  ctx.stroke();
  ctx.restore();

  // 5. Auto-fitted Urdu Nastaleeq Poem Block (handles 2-line sher to 12+ line nazm cleanly)
  const maxTextW = width * 0.82;
  const contentTop = isSquare ? 255 : 355;
  const contentBottom = isSquare ? height - 235 : height - 340;
  const maxBlockH = Math.max(260, contentBottom - contentTop);

  let fontSize =
    urLines.length <= 2
      ? isSquare
        ? 78
        : 86
      : urLines.length <= 4
        ? isSquare
          ? 56
          : 64
        : isSquare
          ? 42
          : 50;
  const minFontSize = 28;
  const titleFontScale = 0.78;
  const hasTitle = Boolean(entry.titleUr);

  let wrappedRows: string[] = [];
  let lineGap = 1.9;

  while (fontSize >= minFontSize) {
    ctx.font = `700 ${fontSize}px ${URDU_FONT}`;
    lineGap = urLines.length >= 6 ? 1.66 : urLines.length >= 4 ? 1.78 : 1.95;
    const candidateRows: string[] = [];
    for (let i = 0; i < urLines.length; i += 1) {
      if (isLong && i > 0 && i % 2 === 0) {
        candidateRows.push(''); // subtle couplet break marker
      }
      candidateRows.push(...wrapUrduTextLine(ctx, urLines[i], maxTextW));
    }

    const totalLinesH = candidateRows.reduce(
      (sum, row) => sum + (row === '' ? fontSize * 0.55 : fontSize * lineGap),
      0
    );
    const titleH = hasTitle ? fontSize * titleFontScale * 1.9 : 0;
    if (totalLinesH + titleH <= maxBlockH) {
      wrappedRows = candidateRows;
      break;
    }
    fontSize -= 2;
  }

  if (wrappedRows.length === 0) {
    ctx.font = `700 ${minFontSize}px ${URDU_FONT}`;
    wrappedRows = urLines.flatMap((line) => wrapUrduTextLine(ctx, line, maxTextW));
    fontSize = minFontSize;
  }

  const titleHeight = hasTitle ? fontSize * titleFontScale * 1.9 : 0;
  const rowsHeight = wrappedRows.reduce(
    (sum, row) => sum + (row === '' ? fontSize * 0.55 : fontSize * lineGap),
    0
  );
  let cursorY = (contentTop + contentBottom) / 2 - (titleHeight + rowsHeight) / 2;

  if (hasTitle && entry.titleUr) {
    const tSize = Math.round(fontSize * titleFontScale);
    ctx.font = `700 ${tSize}px ${URDU_FONT}`;
    drawOutlinedRtlText(
      ctx,
      entry.titleUr,
      width / 2,
      cursorY + tSize * 0.7,
      '#FFD166',
      4.5
    );
    cursorY += titleHeight;
  }

  const strokeW = Math.max(3.6, Math.min(6, fontSize * 0.085));
  ctx.font = `700 ${fontSize}px ${URDU_FONT}`;
  for (const row of wrappedRows) {
    if (row === '') {
      cursorY += fontSize * 0.55;
      continue;
    }
    const rowH = fontSize * lineGap;
    drawOutlinedRtlText(ctx, row, width / 2, cursorY + rowH / 2, '#FFFFFF', strokeW);
    cursorY += rowH;
  }

  // 6. Bold Poet Attribution below verse
  const poetY = Math.min(
    isSquare ? height - 182 : height - 258,
    Math.max(cursorY + 34, isSquare ? height * 0.77 : height * 0.76)
  );
  ctx.font = `700 ${isSquare ? 42 : 48}px ${URDU_FONT}`;
  drawOutlinedRtlText(ctx, `— ${entry.poetUr}`, width / 2, poetY, '#FFD166', 4.4);

  ctx.font = `700 ${isSquare ? 20 : 22}px ${DISPLAY_FONT}`;
  drawOutlinedLtrText(
    ctx,
    entry.poetEn.toUpperCase(),
    width / 2,
    poetY + (isSquare ? 46 : 54),
    'rgba(255, 255, 255, 0.94)',
    2.8
  );

  // 7. Subtle Muawineen Unified Hub Circular Logo + Clean Wordmark
  const logoImg = getCachedBrandLogoImage();
  const brandY = height - (isSquare ? 88 : 122);
  const logoSize = isSquare ? 36 : 44;

  ctx.save();
  ctx.font = `700 ${isSquare ? 18 : 21}px ${DISPLAY_FONT}`;
  const labelW = ctx.measureText(BRAND_WATERMARK_TEXT_UPPER).width;
  const totalBrandW = logoImg ? logoSize + 12 + labelW : labelW;
  const startBrandX = width / 2 - totalBrandW / 2;

  if (logoImg) {
    const cx = startBrandX + logoSize / 2;
    ctx.beginPath();
    ctx.arc(cx, brandY, logoSize / 2 + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 209, 102, 0.4)';
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, brandY, logoSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, cx - logoSize / 2, brandY - logoSize / 2, logoSize, logoSize);
    ctx.restore();
  }

  const textX = logoImg ? startBrandX + logoSize + 12 + labelW / 2 : width / 2;
  drawOutlinedLtrText(
    ctx,
    BRAND_WATERMARK_TEXT_UPPER,
    textX,
    brandY,
    'rgba(255, 255, 255, 0.88)',
    2.4
  );
  ctx.restore();
}

export async function downloadSherPhotoPng(
  entry: UrduPoetryEntry,
  aspect: SherPhotoAspect
): Promise<void> {
  const offscreen = document.createElement('canvas');
  await renderSherPhotoCardToCanvas(offscreen, entry, aspect);

  const blob = await new Promise<Blob | null>((resolve) =>
    offscreen.toBlob((b) => resolve(b), 'image/png', 1.0)
  );
  if (!blob) throw new Error('IMAGE_EXPORT_FAILED');

  const aspectTag = aspect === '1:1' ? '1x1' : '9x16';
  const fileName = `sher-${entry.id}-${aspectTag}.png`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
