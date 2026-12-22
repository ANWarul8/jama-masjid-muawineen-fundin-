import type jsPDF from 'jspdf';

export const BRAND_WATERMARK_TEXT = 'Muawineen Unified Hub';
export const BRAND_WATERMARK_TEXT_UPPER = 'MUAWINEEN UNIFIED HUB';
export const BRAND_LOGO_SRC = '/pwa-192x192.png';
export const BRAND_LOGO_FALLBACK_SRC = '/icon.svg';

/** Very light ink-saving opacity (user confirmed 5–7%) */
export const PDF_WATERMARK_OPACITY = 0.06;
export const PRINT_WATERMARK_OPACITY = 0.06;
export const VIDEO_WATERMARK_OPACITY = 0.065;
export const WATERMARK_ANGLE_DEG = -30;

let cachedLogoImg: HTMLImageElement | null = null;
let cachedLogoDataUrl: string | null = null;
let logoImgPromise: Promise<HTMLImageElement | null> | null = null;
let logoDataUrlPromise: Promise<string | null> | null = null;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function getCachedBrandLogoImage(): HTMLImageElement | null {
  return cachedLogoImg;
}

export async function preloadBrandLogoImage(): Promise<HTMLImageElement | null> {
  if (cachedLogoImg) return cachedLogoImg;
  if (!logoImgPromise) {
    logoImgPromise = (async () => {
      const primary = await loadImage(BRAND_LOGO_SRC);
      if (primary) {
        cachedLogoImg = primary;
        return primary;
      }
      const fallback = await loadImage(BRAND_LOGO_FALLBACK_SRC);
      cachedLogoImg = fallback;
      return fallback;
    })();
  }
  return logoImgPromise;
}

export async function preloadBrandLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  if (!logoDataUrlPromise) {
    logoDataUrlPromise = (async () => {
      const img = await preloadBrandLogoImage();
      if (!img) return null;
      try {
        const size = 192;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0, size, size);
        cachedLogoDataUrl = canvas.toDataURL('image/png');
        return cachedLogoDataUrl;
      } catch {
        return null;
      }
    })();
  }
  return logoDataUrlPromise;
}

/**
 * Stamps every page of a jsPDF document with:
 *  1. Subtle top-right corner official app logo
 *  2. Centered -30° diagonal faint (6% opacity) app logo + "Muawineen Unified Hub" watermark
 */
export async function applyBrandWatermarkToJsPdf(pdf: jsPDF): Promise<void> {
  const logoDataUrl = await preloadBrandLogoDataUrl();
  const pageCount = pdf.getNumberOfPages();

  const pdfAny = pdf as unknown as {
    saveGraphicsState?: () => void;
    restoreGraphicsState?: () => void;
    setGState?: (state: unknown) => void;
    GState?: new (opts: { opacity: number }) => unknown;
  };

  for (let p = 1; p <= pageCount; p += 1) {
    pdf.setPage(p);
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const minDim = Math.min(pageW, pageH);

    const hasGState =
      typeof pdfAny.saveGraphicsState === 'function' &&
      typeof pdfAny.restoreGraphicsState === 'function' &&
      typeof pdfAny.setGState === 'function' &&
      typeof pdfAny.GState === 'function';

    // 1. Centered diagonal faint watermark (logo + "Muawineen Unified Hub" at 6% opacity)
    if (hasGState) {
      pdfAny.saveGraphicsState!();
      try {
        pdfAny.setGState!(new pdfAny.GState!({ opacity: PDF_WATERMARK_OPACITY }));
      } catch {
        // fallback continues safely
      }
    }

    const cx = pageW / 2;
    const cy = pageH / 2;

    if (logoDataUrl) {
      const wmLogoSize = minDim * 0.22; // ~46mm on A4 portrait
      const rad = (Math.abs(WATERMARK_ANGLE_DEG) * Math.PI) / 180;
      // Offset the logo slightly above the text line along the rotated vertical axis
      const offsetUp = wmLogoSize * 0.42;
      const logoCenterX = cx - Math.sin(rad) * offsetUp;
      const logoCenterY = cy - Math.cos(rad) * offsetUp;
      try {
        pdf.addImage(
          logoDataUrl,
          'PNG',
          logoCenterX - wmLogoSize / 2,
          logoCenterY - wmLogoSize / 2,
          wmLogoSize,
          wmLogoSize,
          'brand-logo-wm',
          'FAST'
        );
      } catch {
        // Non-fatal if image stamp fails
      }
    }

    const fontSizePt = Math.max(15, Math.min(26, Math.round(minDim * 0.115)));
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(fontSizePt);
    if (hasGState) {
      pdf.setTextColor(15, 23, 42);
    } else {
      // Pure ink-saving light gray fallback if GState isn't available
      pdf.setTextColor(232, 235, 240);
    }

    pdf.text(BRAND_WATERMARK_TEXT_UPPER, cx, cy + (logoDataUrl ? minDim * 0.08 : 0), {
      align: 'center',
      baseline: 'middle',
      angle: Math.abs(WATERMARK_ANGLE_DEG), // jsPDF rotates counter-clockwise (+30° tilts bottom-left -> top-right)
    });

    if (hasGState) {
      pdfAny.restoreGraphicsState!();
    }

    // 2. Small crisp official app logo badge in the top-right corner
    if (logoDataUrl) {
      const badgeSize = Math.max(8, Math.min(11.5, minDim * 0.052));
      const badgeX = pageW - badgeSize - 6.5;
      const badgeY = 5.5;
      if (hasGState) {
        pdfAny.saveGraphicsState!();
        try {
          pdfAny.setGState!(new pdfAny.GState!({ opacity: 0.92 }));
        } catch {
          // ignore
        }
      }
      try {
        pdf.addImage(logoDataUrl, 'PNG', badgeX, badgeY, badgeSize, badgeSize, 'brand-logo-corner', 'FAST');
      } catch {
        // ignore
      }
      if (hasGState) {
        pdfAny.restoreGraphicsState!();
      }
    }
  }
}

/**
 * Draws the subtle centered diagonal watermark (logo + "Muawineen Unified Hub")
 * behind poetry text on HTML5 Canvas video frames.
 */
export function drawVideoCenterWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isPortrait: boolean
): void {
  const logoImg = getCachedBrandLogoImage();
  const minDim = Math.min(width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((WATERMARK_ANGLE_DEG * Math.PI) / 180);
  ctx.globalAlpha = VIDEO_WATERMARK_OPACITY;

  if (logoImg) {
    const logoSize = Math.round(minDim * (isPortrait ? 0.28 : 0.24));
    ctx.beginPath();
    ctx.arc(0, -logoSize * 0.34, logoSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.drawImage(logoImg, -logoSize / 2, -logoSize * 0.84, logoSize, logoSize);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'ltr';
  ctx.fillStyle = '#F3DDA0';
  ctx.font = `800 ${isPortrait ? 34 : 38}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText(BRAND_WATERMARK_TEXT_UPPER, 0, logoImg ? (isPortrait ? 52 : 48) : 0);

  ctx.restore();
}

/**
 * Draws the crisp official app logo badge in the top-left corner of poetry
 * videos (balanced cleanly opposite the top-right crescent moon).
 */
export function drawVideoCornerLogo(
  ctx: CanvasRenderingContext2D,
  pad: number,
  isPortrait: boolean
): void {
  const logoImg = getCachedBrandLogoImage();
  const size = isPortrait ? 58 : 52;
  const cx = pad + 26 + size / 2;
  const cy = pad + 24 + size / 2;

  ctx.save();
  if (logoImg) {
    // Subtle gold ring frame around circular app logo
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 + 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(243, 221, 160, 0.25)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, cx - size / 2, cy - size / 2, size, size);
  }
  ctx.restore();

  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(229, 193, 104, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}
