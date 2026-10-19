import { toCanvas, toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { Transaction, FolderType, Language } from '../types';

let cachedFontBase64: string | null = null;

/**
 * Fetch and convert local Nastaliq font to base64 Data URI so it can be inlined inside SVG.
 * Ensures the PDF retains Jameel Noori Nastaliq / Noto Nastaliq Urdu calligraphy without font substitution.
 */
async function getUrduFontBase64(): Promise<string> {
  if (cachedFontBase64) return cachedFontBase64;
  try {
    const res = await fetch('/fonts/noto-nastaliq-urdu.woff2');
    if (res.ok) {
      const blob = await res.blob();
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          cachedFontBase64 = result;
          resolve(result);
        };
        reader.readAsDataURL(blob);
      });
    }
  } catch (err) {
    console.warn('Could not load local font woff2, trying gstatic fallback:', err);
    try {
      const res = await fetch('https://fonts.gstatic.com/s/notonastaliqurdu/v23/LhW4MUPbN-oZdNFcBy1-DJYsEoTq5pu3SvoMC9Y.woff2');
      if (res.ok) {
        const blob = await res.blob();
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            cachedFontBase64 = result;
            resolve(result);
          };
          reader.readAsDataURL(blob);
        });
      }
    } catch (e) {
      console.warn('Font fallback also failed:', e);
    }
  }
  return '';
}

/**
 * Build inlined @font-face CSS rules with embedded base64 font data.
 * This completely avoids document.styleSheets access (preventing SecurityError)
 * while ensuring that Noto Nastaliq Urdu / Jameel Noori Nastaliq renders with 100% fidelity.
 */
async function buildFontEmbedCSS(): Promise<string> {
  const fontDataUrl = await getUrduFontBase64();
  if (!fontDataUrl) return '';

  return `
    @font-face {
      font-family: 'Noto Nastaliq Urdu';
      font-style: normal;
      font-weight: 400;
      src: url("${fontDataUrl}") format("woff2");
    }
    @font-face {
      font-family: 'Noto Nastaliq Urdu';
      font-style: normal;
      font-weight: 700;
      src: url("${fontDataUrl}") format("woff2");
    }
    @font-face {
      font-family: 'Jameel Noori Nastaliq';
      font-style: normal;
      font-weight: 400;
      src: url("${fontDataUrl}") format("woff2");
    }
    @font-face {
      font-family: 'Jameel Noori Nastaliq';
      font-style: normal;
      font-weight: 700;
      src: url("${fontDataUrl}") format("woff2");
    }
  `;
}

/**
 * Capture an HTML element into a high-DPI HTMLCanvasElement using html-to-image.
 * Inlines base64 Nastaliq font for perfect calligraphy rendering and zero SecurityErrors.
 */
async function captureElementCanvas(element: HTMLElement): Promise<HTMLCanvasElement> {
  const fontCss = await buildFontEmbedCSS();

  const options = {
    backgroundColor: '#ffffff',
    pixelRatio: 2.5,
    skipFonts: false,
    fontEmbedCSS: fontCss,
    cacheBust: false,
    skipAutoScale: true
  };

  try {
    return await toCanvas(element, options);
  } catch (err) {
    console.warn('toCanvas with embedded font failed, falling back to toPng:', err);
    const dataUrl = await toPng(element, options);
    return new Promise<HTMLCanvasElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const cvs = document.createElement('canvas');
        cvs.width = img.width;
        cvs.height = img.height;
        const ctx = cvs.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(cvs);
        } else {
          reject(new Error('Could not get 2D canvas context'));
        }
      };
      img.onerror = (e) => reject(e);
      img.src = dataUrl;
    });
  }
}

/**
 * High-definition Canvas to PDF exporter.
 * Works seamlessly with Urdu Nastaliq, Hindi Devanagari, Arabic, and English fonts,
 * supporting modern CSS features including OKLCH color spaces.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  fileName: string,
  format: 'a4' | 'a5' = 'a4',
  orientation: 'p' | 'l' = 'p'
): Promise<File | null> {
  try {
    const canvas = await captureElementCanvas(element);
    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    const pdf = new jsPDF({
      orientation: orientation === 'p' ? 'portrait' : 'landscape',
      unit: 'mm',
      format: format
    });

    const pageWidth = format === 'a4' ? (orientation === 'p' ? 210 : 297) : (orientation === 'p' ? 148 : 210);
    const pageHeight = format === 'a4' ? (orientation === 'p' ? 297 : 210) : (orientation === 'p' ? 210 : 148);

    const margin = 8;
    const printWidth = pageWidth - (margin * 2);
    const printHeight = (canvas.height * printWidth) / canvas.width;

    const availableHeight = pageHeight - (margin * 2);

    if (printHeight > availableHeight) {
      // Multi-page splitting
      let remainingHeight = printHeight;
      let yOffset = margin;
      let pageIndex = 0;

      while (remainingHeight > 0) {
        if (pageIndex > 0) {
          pdf.addPage();
        }
        pdf.addImage(imgData, 'JPEG', margin, yOffset, printWidth, printHeight);
        remainingHeight -= availableHeight;
        yOffset -= availableHeight;
        pageIndex++;
      }
    } else {
      pdf.addImage(imgData, 'JPEG', margin, margin, printWidth, printHeight);
    }

    pdf.save(fileName);

    const pdfBlob = pdf.output('blob');
    return new File([pdfBlob], fileName, { type: 'application/pdf' });
  } catch (err) {
    console.error('Error generating PDF:', err);
    return null;
  }
}

/**
 * Share PDF file directly via Web Share API (WhatsApp / Apps)
 */
export async function sharePdfFile(file: File, title: string, text: string): Promise<boolean> {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title,
        text
      });
      return true;
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.warn('Share error:', e);
      }
      return false;
    }
  }
  return false;
}

/**
 * Direct print helper that ensures clean print without page clipping
 */
export function triggerDirectPrint(elementId: string) {
  const elem = document.getElementById(elementId);
  if (!elem) {
    window.print();
    return;
  }

  // Create an isolated printable iframe for 100% clean printing
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html dir="${document.documentElement.dir || 'ltr'}">
      <head>
        <title>Print</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Noto+Nastaliq+Urdu:wght@400;700&family=Noto+Sans+Devanagari:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { 
            font-family: 'Plus Jakarta Sans', 'Noto Sans Devanagari', 'Noto Nastaliq Urdu', sans-serif;
            color: #1e293b;
            background: #ffffff;
            padding: 16px;
          }
          .font-arabic { font-family: 'Amiri', serif; }
          .font-urdu { font-family: 'Noto Nastaliq Urdu', serif; }
          .font-hindi { font-family: 'Noto Sans Devanagari', sans-serif; }
          table { width: 100%; border-collapse: collapse; margin-top: 12px; }
          th, td { border: 1px solid #cbd5e1; padding: 6px 10px; font-size: 11px; text-align: left; }
          th { background-color: #f1f5f9; font-weight: bold; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .no-print { display: none !important; }
          @page { margin: 10mm; }
        </style>
      </head>
      <body>
        ${elem.innerHTML}
      </body>
    </html>
  `);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      window.print();
    } finally {
      setTimeout(() => {
        try {
          document.body.removeChild(iframe);
        } catch (e) {}
      }, 2000);
    }
  }, 350);
}
