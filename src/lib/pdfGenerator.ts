import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { applyBrandWatermarkToJsPdf } from './brandWatermark';

// In-memory cache for QR image as base64 data URL to prevent repetitive network latency
let cachedQrDataUrl: string | null = null;

async function getQrDataUrl(src: string = '/assets/aistudio/IMG-20260517-WA0001_292e0485.jpg'): Promise<string> {
  if (cachedQrDataUrl) return cachedQrDataUrl;
  try {
    const res = await fetch(src);
    const blob = await res.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        cachedQrDataUrl = reader.result as string;
        resolve(cachedQrDataUrl);
      };
      reader.onerror = () => resolve(src);
      reader.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

// Off-screen canvas context used to reliably convert modern oklch colors into standard sRGB
let colorCanvasCtx: CanvasRenderingContext2D | null = null;
function sanitizeOklchColor(colorStr: string): string {
  if (!colorStr || typeof colorStr !== 'string' || !colorStr.includes('oklch')) {
    return colorStr;
  }
  if (!colorCanvasCtx && typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    colorCanvasCtx = canvas.getContext('2d');
  }
  return colorStr.replace(/oklch\([^)]+\)/g, (match) => {
    if (colorCanvasCtx) {
      try {
        colorCanvasCtx.fillStyle = '#0f172a';
        colorCanvasCtx.fillStyle = match;
        return colorCanvasCtx.fillStyle || 'rgb(15, 23, 42)';
      } catch {
        return 'rgb(15, 23, 42)';
      }
    }
    return 'rgb(15, 23, 42)';
  });
}

/**
 * Capture an unclipped element cleanly into a Canvas.
 * Solves cutoff, shrinkage, and blank page issues by:
 * 1. Waiting for font readiness without blocking execution
 * 2. Standardizing capture width to exact A4 (794px) or A5 (560px)
 * 3. Sanitizing any oklch() colors from Tailwind v4 into sRGB so html2canvas never crashes
 */
async function captureElementToCanvas(
  element: HTMLElement,
  targetFormat: 'a4' | 'a5' = 'a4'
): Promise<HTMLCanvasElement> {
  // Ensure font readiness without blocking indefinitely
  if (document.fonts) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 300))
      ]);
    } catch {}
  }

  // Double-check element connection to live DOM before passing to html2canvas
  if (!element.isConnected && typeof document !== 'undefined') {
    const liveElem = document.querySelector('.pdf-page');
    if (liveElem) element = liveElem as HTMLElement;
  }

  const standardWidth = targetFormat === 'a5' ? 560 : 794;
  const isPdfPage = element.classList.contains('pdf-page');
  const targetStandardHeight = isPdfPage
    ? 1123
    : targetFormat === 'a5'
      ? 794
      : Math.max(element.scrollHeight, element.offsetHeight, 600);

  // Use 1.2x scale for optimal zero-lag performance & crisp Nastaleeq text
  const renderScale = targetFormat === 'a5' ? 1.5 : 1.2;

  const canvas = await html2canvas(element, {
    scale: renderScale,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
    width: standardWidth,
    height: targetStandardHeight,
    scrollX: 0,
    scrollY: 0,
    onclone: (clonedDoc, clonedElem) => {
      // 1. Preserve document direction, language, and classes
      const activeDir = document.documentElement.getAttribute('dir') || 'rtl';
      const activeLang = document.documentElement.lang || 'ur';
      if (clonedDoc.documentElement) {
        clonedDoc.documentElement.setAttribute('dir', activeDir);
        clonedDoc.documentElement.lang = activeLang;
        clonedDoc.documentElement.className = document.documentElement.className;
        clonedDoc.documentElement.style.backgroundColor = '#ffffff';
      }

      if (clonedDoc.body) {
        clonedDoc.body.setAttribute('dir', activeDir);
        clonedDoc.body.lang = activeLang;
        clonedDoc.body.className = document.body.className;
        clonedDoc.body.style.margin = '0 auto';
        clonedDoc.body.style.padding = '0';
        clonedDoc.body.style.overflow = 'visible';
        clonedDoc.body.style.backgroundColor = '#ffffff';
      }

      // 2. Unconstrain all ancestors of clonedElem without destroying DOM
      let parent: HTMLElement | null = clonedElem.parentElement;
      while (parent && parent !== clonedDoc.body) {
        parent.style.overflow = 'visible';
        parent.style.maxHeight = 'none';
        parent.style.height = 'auto';
        parent.style.position = 'static';
        parent.style.transform = 'none';
        parent.style.padding = '0';
        parent.style.margin = '0 auto';
        parent = parent.parentElement;
      }

      // 3. Hide sibling elements of clonedElem so clonedElem is positioned at y = 0
      if (clonedElem.parentElement) {
        Array.from(clonedElem.parentElement.children).forEach((child) => {
          if (child !== clonedElem) {
            (child as HTMLElement).style.display = 'none';
          }
        });
      }

      // 4. Standardize clonedElem dimensions
      clonedElem.style.display = 'flex';
      clonedElem.style.flexDirection = 'column';
      clonedElem.style.justifyContent = 'space-between';
      clonedElem.style.position = 'static';
      clonedElem.style.width = `${standardWidth}px`;
      clonedElem.style.minWidth = `${standardWidth}px`;
      clonedElem.style.maxWidth = `${standardWidth}px`;
      clonedElem.style.height = `${targetStandardHeight}px`;
      clonedElem.style.minHeight = `${targetStandardHeight}px`;
      clonedElem.style.margin = '0 auto';
      clonedElem.style.boxSizing = 'border-box';
      clonedElem.style.overflow = 'visible';
      clonedElem.style.backgroundColor = '#ffffff';
      clonedElem.style.color = '#0f172a';

      // 5. Unconstrain all internal scrollables
      const subScrollables = clonedElem.querySelectorAll(
        '.overflow-y-auto, .overflow-x-auto, .overflow-hidden, [style*="overflow"], [style*="max-height"]'
      );
      subScrollables.forEach((el) => {
        const hEl = el as HTMLElement;
        hEl.style.overflow = 'visible';
        hEl.style.maxHeight = 'none';
        hEl.style.height = 'auto';
      });

      // 6. Expand all tables
      const tables = clonedElem.querySelectorAll('table');
      tables.forEach((t) => {
        (t as HTMLElement).style.width = '100%';
        (t as HTMLElement).style.minWidth = '100%';
      });

      // 7. Inject cached base64 QR URL to avoid network latency/taint
      if (cachedQrDataUrl) {
        const imgs = clonedElem.querySelectorAll('img');
        imgs.forEach((img) => {
          if (img.src && (img.src.includes('IMG-20260517') || img.src.includes('aistudio'))) {
            img.src = cachedQrDataUrl!;
          }
        });
      }

      // 8. Zero-Reflow Sanitization: Only inspect inline style attributes if present (no getComputedStyle)
      const inlineStyleNodes = clonedElem.querySelectorAll<HTMLElement>('[style*="oklch"]');
      inlineStyleNodes.forEach((node) => {
        try {
          const styleAttr = node.getAttribute('style') || '';
          if (styleAttr.includes('oklch')) {
            node.setAttribute('style', sanitizeOklchColor(styleAttr));
          }
        } catch {}
      });
    }
  });

  return canvas;
}

/**
 * High-Speed, Zero-Lag PDF Exporter.
 * Converts element into clean, print-identical PDF without freezing or stalling.
 *
 * @param autoSave If true, automatically triggers browser file download.
 *                 If false, returns the File without downloading (essential for Native Sharing).
 */
export async function exportElementToPdf(
  element: HTMLElement,
  fileName: string,
  format: 'a4' | 'a5' = 'a4',
  orientation: 'p' | 'l' = 'p',
  autoSave: boolean = true,
  cornerQrUrl?: string,
  language: string = 'ur',
  onProgress?: (current: number, total: number, message: string) => void
): Promise<File | null> {
  try {
    // 1. Initial micro-yield so caller UI updates (loading spinners) paint smoothly
    await new Promise((resolve) => setTimeout(resolve, 50));

    // Preload QR as base64 in background
    if (cornerQrUrl) {
      getQrDataUrl(cornerQrUrl).catch(() => {});
    }

    const pdf = new jsPDF({
      orientation: orientation === 'p' ? 'portrait' : 'landscape',
      unit: 'mm',
      format: format
    });

    const pageWidth = format === 'a4' ? (orientation === 'p' ? 210 : 297) : (orientation === 'p' ? 148 : 210);
    const pageHeight = format === 'a4' ? (orientation === 'p' ? 297 : 210) : (orientation === 'p' ? 210 : 148);

    // Case 1: Check if element contains structured discrete pages (.pdf-page)
    const getPageNodes = () => {
      const liveRoot = document.getElementById('printable-pdf-sheet') || element;
      return Array.from(liveRoot.querySelectorAll<HTMLElement>('.pdf-page'));
    };

    const initialPages = getPageNodes();
    const totalPages = initialPages.length;

    if (totalPages > 0) {
      for (let i = 0; i < totalPages; i++) {
        if (i > 0) {
          pdf.addPage();
        }

        // Notify progress and yield time-slice to browser main thread so UI stays 100% responsive
        if (onProgress) {
          onProgress(
            i + 1,
            totalPages,
            language === 'ur'
              ? `صفحہ ${i + 1} از ${totalPages} تیار ہو رہا ہے...`
              : language === 'hi'
                ? `पेज ${i + 1} / ${totalPages} तैयार हो रहा है...`
                : `Generating page ${i + 1} of ${totalPages}...`
          );
        }

        // Generous micro-yield between pages ensures zero lag, 60fps animations, and no freeze
        await new Promise((r) => setTimeout(r, 60));

        // Always query the live page element from document to guarantee it is connected and valid
        const currentLivePages = getPageNodes();
        const pageElem = currentLivePages[i] || initialPages[i];
        if (!pageElem) continue;

        const pageCanvas = await captureElementToCanvas(pageElem, format);
        const imgData = pageCanvas.toDataURL('image/jpeg', 0.85);
        pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight);

        // Immediate memory release for canvas
        pageCanvas.width = 1;
        pageCanvas.height = 1;
      }
    } else {
      // Case 2: Single document element (e.g., Receipt or single Cashbook summary)
      if (onProgress) {
        onProgress(1, 1, language === 'ur' ? 'دستاویز تیار ہو رہی ہے...' : 'Generating document...');
      }
      await new Promise((r) => setTimeout(r, 50));

      const canvas = await captureElementToCanvas(element, format);
      const imgData = canvas.toDataURL('image/jpeg', 0.85);

      if (format === 'a5') {
        pdf.addImage(imgData, 'JPEG', 0, 0, pageWidth, pageHeight);
      } else {
        const marginX = 6;
        const marginY = 6;
        const availableW = pageWidth - marginX * 2;
        const availableH = pageHeight - marginY * 2;
        const ratio = canvas.height / canvas.width;
        let printW = availableW;
        let printH = printW * ratio;
        if (printH > availableH) {
          printH = availableH;
          printW = printH / ratio;
        }
        const xOffset = marginX + (availableW - printW) / 2;
        pdf.addImage(imgData, 'JPEG', xOffset, marginY, printW, printH);
      }

      // Memory release
      canvas.width = 1;
      canvas.height = 1;
    }

    if (onProgress) {
      onProgress(
        totalPages || 1,
        totalPages || 1,
        language === 'ur' ? 'پی ڈی ایف فائل مکمل ہو گئی ہے' : 'PDF Complete!'
      );
    }
    await new Promise((r) => setTimeout(r, 40));

    // Stamp unified Muawineen Unified Hub watermark + corner app logo on every page
    await applyBrandWatermarkToJsPdf(pdf);

    const pdfBlob = pdf.output('blob');

    // Trigger instant browser download if autoSave is true
    if (autoSave) {
      try {
        const blobUrl = URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        }, 1500);
      } catch (saveErr) {
        console.warn('Blob URL download failed, falling back to pdf.save:', saveErr);
        pdf.save(fileName);
      }
    }

    return new File([pdfBlob], fileName, {
      type: 'application/pdf',
      lastModified: Date.now()
    });
  } catch (err) {
    console.error('Error generating PDF in exportElementToPdf:', err);
    return null;
  }
}

/**
 * Share PDF file directly via Web Share API (WhatsApp / Telegram / Email / System Share)
 * Opens native device share sheet without downloading.
 */
export async function sharePdfFile(file: File, title: string, text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    // 1. First attempt: Native Web Share with file attachment
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title,
          text
        });
        return true;
      } catch (e: any) {
        if (e.name === 'AbortError') {
          return true; // User intentionally dismissed the share sheet
        }
        console.warn('Native file share error:', e);
      }
    }

    // 2. Second attempt: Native Web Share with text/title
    try {
      await navigator.share({
        title,
        text
      });
      return true;
    } catch (e: any) {
      if (e.name === 'AbortError') return true;
      console.warn('Native text share error:', e);
    }
  }

  return false;
}

/**
 * Direct print helper:
 * Triggers native browser print with complete styling and zero blank preview bugs.
 * Avoids zero-dimension iframes that modern Chrome & Safari render as blank.
 */
export function triggerDirectPrint(elementId: string, currentLang?: string, suggestedFileName?: string) {
  const originalTitle = document.title;
  if (suggestedFileName) {
    document.title = suggestedFileName.replace(/\.pdf$/i, '');
  }

  // Mark document body with specific printing classes for 100% browser compatibility (with or without :has support)
  document.body.classList.add('is-printing-document');
  if (elementId === 'printable-pdf-sheet' || document.querySelector('.pdf-report-portal')) {
    document.body.classList.add('is-printing-pdf-report');
  } else if (elementId === 'printable-receipt' || document.querySelector('.receipt-portal')) {
    document.body.classList.add('is-printing-receipt');
  }

  const cleanup = () => {
    document.body.classList.remove('is-printing-document');
    document.body.classList.remove('is-printing-pdf-report');
    document.body.classList.remove('is-printing-receipt');
    if (suggestedFileName) {
      document.title = originalTitle;
    }
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  // Failsafe cleanup in case afterprint does not fire
  setTimeout(cleanup, 4000);

  // Directly call native browser print
  window.print();
}
