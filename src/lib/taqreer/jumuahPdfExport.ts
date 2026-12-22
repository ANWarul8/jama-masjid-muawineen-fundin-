import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { applyBrandWatermarkToJsPdf } from '../brandWatermark';
import {
  getEstimatedMinutesFromWords,
  getJumuahTotalWords,
  getOrderedJumuahChapters,
  JUMUAH_FRIDAY_LABELS,
  type JumuahChapterMap,
  type JumuahSpeechBlueprint,
} from './jumuahIndex';
import {
  MUKHTASAR_KHUTBA_ARABIC,
  MUKHTASAR_KHUTBA_LABEL,
  type HijriMonthFolderMeta,
  type TaqreerScript,
} from './types';

export interface ExportJumuahPdfOptions {
  blueprint: JumuahSpeechBlueprint;
  monthMeta: HijriMonthFolderMeta;
  chapters: JumuahChapterMap;
  activeScript: TaqreerScript;
  fileName: string;
  onProgress?: (current: number, total: number, message: string) => void;
}

export interface ExportJumuahPdfResult {
  file: File;
  pageCount: number;
}

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const CONTENT_WIDTH_PX = 724;
const MAX_PAGE_CONTENT_HEIGHT_PX = 995;
const BLOCK_GAP_PX = 6;

const INK_BLACK = '#0A0A0A';
const INK_MUTED = '#52525B';
const BORDER_OUTER = '#18181B';
const BORDER_INNER = '#52525B';
const HAIRLINE = '#D4D4D8';
const HAIRLINE_SOFT = '#E4E4E7';
const PAPER_WHITE = '#FFFFFF';

async function ensureFontsReady(script: TaqreerScript): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    const loaders: Promise<unknown>[] = [document.fonts.ready];
    if (script === 'ur') {
      loaders.push(document.fonts.load('400 16px "Jameel Noori Nastaleeq"'));
      loaders.push(document.fonts.load('700 22px "Jameel Noori Nastaleeq"'));
    }
    loaders.push(document.fonts.load('500 18px "Scheherazade New"'));
    loaders.push(document.fonts.load('400 18px "Amiri"'));
    await Promise.race([
      Promise.allSettled(loaders),
      new Promise((resolve) => setTimeout(resolve, 1400)),
    ]);
  } catch {
    // Graceful fallback if font preload rejects
  }
}

interface TypographyTokens {
  dir: 'rtl' | 'ltr';
  textAlign: 'right' | 'left';
  fontFamily: string;
  bodySize: string;
  bodyLineHeight: string;
  titleSize: string;
  titleLineHeight: string;
  sectionSize: string;
  sectionLineHeight: string;
  metaSize: string;
  metaLineHeight: string;
  sherSize: string;
  sherLineHeight: string;
  arabicSize: string;
  arabicLineHeight: string;
}

function getTokens(script: TaqreerScript): TypographyTokens {
  if (script === 'ur') {
    return {
      dir: 'rtl',
      textAlign: 'right',
      fontFamily: "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif",
      bodySize: '16px',
      bodyLineHeight: '2.05',
      titleSize: '23px',
      titleLineHeight: '1.95',
      sectionSize: '18.5px',
      sectionLineHeight: '1.92',
      metaSize: '13.5px',
      metaLineHeight: '1.75',
      sherSize: '16.5px',
      sherLineHeight: '2.0',
      arabicSize: '18px',
      arabicLineHeight: '1.95',
    };
  }
  if (script === 'hi') {
    return {
      dir: 'ltr',
      textAlign: 'left',
      fontFamily: "'Noto Sans Devanagari', 'Hind', system-ui, sans-serif",
      bodySize: '12.2px',
      bodyLineHeight: '1.6',
      titleSize: '18px',
      titleLineHeight: '1.38',
      sectionSize: '14.5px',
      sectionLineHeight: '1.4',
      metaSize: '10.6px',
      metaLineHeight: '1.4',
      sherSize: '12.8px',
      sherLineHeight: '1.58',
      arabicSize: '17.5px',
      arabicLineHeight: '1.92',
    };
  }
  return {
    dir: 'ltr',
    textAlign: 'left',
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    bodySize: '11.6px',
    bodyLineHeight: '1.52',
    titleSize: '17px',
    titleLineHeight: '1.3',
    sectionSize: '13.6px',
    sectionLineHeight: '1.35',
    metaSize: '10px',
    metaLineHeight: '1.35',
    sherSize: '12.2px',
    sherLineHeight: '1.48',
    arabicSize: '17px',
    arabicLineHeight: '1.88',
  };
}

function el(
  tag: keyof HTMLElementTagNameMap,
  styles: Partial<CSSStyleDeclaration>,
  text?: string
): HTMLElement {
  const node = document.createElement(tag);
  Object.assign(node.style, styles);
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildRunningHeader(
  monthMeta: HijriMonthFolderMeta,
  blueprint: JumuahSpeechBlueprint,
  script: TaqreerScript,
  tokens: TypographyTokens,
  totalMinutes: number
): HTMLElement {
  const wrap = el('div', {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: `0.75px solid ${HAIRLINE}`,
    paddingBottom: '4px',
    direction: tokens.dir,
    fontFamily: tokens.fontFamily,
    fontSize: tokens.metaSize,
    lineHeight: '1.35',
    color: INK_MUTED,
  });

  const leftText = `${monthMeta.name[script]} · ${JUMUAH_FRIDAY_LABELS[blueprint.fridayNumber][script]}`;
  const rightText =
    script === 'ur'
      ? `جمعہ کی تقریر · ${totalMinutes || 35} منٹ`
      : script === 'hi'
        ? `जुमा तक़रीर · ${totalMinutes || 35} मिनट`
        : `Jumu’ah Bayan · ${totalMinutes || 35} Min`;

  wrap.appendChild(el('span', { fontWeight: '700', color: INK_BLACK }, leftText));
  wrap.appendChild(el('span', {}, rightText));
  return wrap;
}

function buildFooter(monthMeta: HijriMonthFolderMeta, pageNum: number, total: number): HTMLElement {
  const wrap = el('div', {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: `0.75px solid ${HAIRLINE}`,
    paddingTop: '4px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '9.5px',
    color: INK_MUTED,
  });
  wrap.appendChild(el('span', {}, `Muawineen Unified Hub · ${monthMeta.name.roman}`));
  wrap.appendChild(el('span', { fontWeight: '700', color: INK_BLACK }, `${pageNum} / ${total}`));
  return wrap;
}

function buildContentBlocks(
  blueprint: JumuahSpeechBlueprint,
  monthMeta: HijriMonthFolderMeta,
  chapters: JumuahChapterMap,
  script: TaqreerScript,
  tokens: TypographyTokens
): HTMLElement[] {
  const blocks: HTMLElement[] = [];
  const totalWords = getJumuahTotalWords(chapters);
  const estMinutes = getEstimatedMinutesFromWords(totalWords);
  const ordered = getOrderedJumuahChapters(chapters);

  const baseBlockStyle: Partial<CSSStyleDeclaration> = {
    width: `${CONTENT_WIDTH_PX}px`,
    boxSizing: 'border-box',
    direction: tokens.dir,
    textAlign: tokens.textAlign,
    fontFamily: tokens.fontFamily,
    color: INK_BLACK,
    backgroundColor: PAPER_WHITE,
  };

  // Cover / Opening block
  const cover = el('div', {
    ...baseBlockStyle,
    textAlign: 'center',
    borderBottom: `1px solid ${BORDER_INNER}`,
    paddingBottom: '10px',
    marginBottom: '2px',
  });
  cover.appendChild(
    el(
      'div',
      {
        direction: 'rtl',
        fontFamily: "'Scheherazade New', 'Amiri', serif",
        fontSize: '21px',
        lineHeight: '1.85',
        color: INK_BLACK,
      },
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
    )
  );
  cover.appendChild(
    el(
      'div',
      {
        fontSize: tokens.metaSize,
        fontWeight: '700',
        color: INK_MUTED,
        marginTop: '2px',
      },
      `${monthMeta.code} · ${monthMeta.name[script]} · ${JUMUAH_FRIDAY_LABELS[blueprint.fridayNumber][script]}${
        totalWords > 0
          ? ` · ${estMinutes} ${script === 'ur' ? 'منٹ' : script === 'hi' ? 'मिनट' : 'min'} (${totalWords.toLocaleString()} ${script === 'ur' ? 'الفاظ' : script === 'hi' ? 'शब्द' : 'words'})`
          : ''
      }`
    )
  );
  cover.appendChild(
    el(
      'h1',
      {
        fontSize: tokens.titleSize,
        lineHeight: tokens.titleLineHeight,
        fontWeight: '700',
        color: INK_BLACK,
        margin: '4px 0 2px 0',
      },
      blueprint.title[script]
    )
  );
  cover.appendChild(
    el(
      'div',
      {
        fontSize: tokens.metaSize,
        color: INK_MUTED,
      },
      blueprint.theme[script]
    )
  );
  blocks.push(cover);

  // Khutba-e-Masnoona compact header
  const khutbaBlock = el('div', {
    ...baseBlockStyle,
    borderBottom: `0.75px solid ${HAIRLINE}`,
    paddingBottom: '6px',
  });
  khutbaBlock.appendChild(
    el(
      'div',
      {
        fontSize: tokens.metaSize,
        fontWeight: '700',
        color: INK_MUTED,
        marginBottom: '2px',
      },
      MUKHTASAR_KHUTBA_LABEL[script]
    )
  );
  khutbaBlock.appendChild(
    el(
      'p',
      {
        direction: 'rtl',
        textAlign: 'right',
        fontFamily: "'Scheherazade New', 'Amiri', serif",
        fontSize: tokens.arabicSize,
        lineHeight: tokens.arabicLineHeight,
        color: INK_BLACK,
        margin: '0',
      },
      MUKHTASAR_KHUTBA_ARABIC
    )
  );
  blocks.push(khutbaBlock);

  // Primary Qur'anic Ayat
  const primaryAyat = el('div', {
    ...baseBlockStyle,
    borderTop: `0.75px solid ${HAIRLINE}`,
    borderBottom: `0.75px solid ${HAIRLINE}`,
    padding: '6px 8px',
  });
  primaryAyat.appendChild(
    el(
      'div',
      { fontSize: tokens.metaSize, fontWeight: '700', color: INK_MUTED, marginBottom: '2px' },
      blueprint.quranRef[script]
    )
  );
  primaryAyat.appendChild(
    el(
      'p',
      {
        direction: 'rtl',
        textAlign: 'right',
        fontFamily: "'Scheherazade New', 'Amiri', serif",
        fontSize: tokens.arabicSize,
        lineHeight: tokens.arabicLineHeight,
        margin: '0 0 3px 0',
      },
      blueprint.quranArabic
    )
  );
  primaryAyat.appendChild(
    el(
      'p',
      {
        fontSize: tokens.bodySize,
        lineHeight: tokens.bodyLineHeight,
        margin: '0',
        paddingTop: '3px',
        borderTop: `0.5px solid ${HAIRLINE_SOFT}`,
      },
      blueprint.quranTranslation[script]
    )
  );
  blocks.push(primaryAyat);

  // Opening Couplet
  const openSher = el('div', {
    ...baseBlockStyle,
    textAlign: 'center',
    padding: '4px 12px',
  });
  openSher.appendChild(
    el(
      'p',
      { fontSize: tokens.sherSize, lineHeight: tokens.sherLineHeight, fontWeight: '700', margin: '0' },
      blueprint.openingSher.line1[script]
    )
  );
  openSher.appendChild(
    el(
      'p',
      { fontSize: tokens.sherSize, lineHeight: tokens.sherLineHeight, fontWeight: '700', margin: '0' },
      blueprint.openingSher.line2[script]
    )
  );
  blocks.push(openSher);

  // Chapters
  for (const ch of ordered) {
    const chHead = el('div', {
      ...baseBlockStyle,
      borderBottom: `1px solid ${BORDER_OUTER}`,
      paddingTop: '8px',
      paddingBottom: '3px',
      marginTop: '4px',
    });
    chHead.appendChild(
      el(
        'h2',
        {
          fontSize: tokens.sectionSize,
          lineHeight: tokens.sectionLineHeight,
          fontWeight: '700',
          color: INK_BLACK,
          margin: '0',
        },
        `${ch.order}. ${ch.heading}`
      )
    );
    blocks.push(chHead);

    if (ch.arabicBlock?.arabic) {
      const ab = el('div', {
        ...baseBlockStyle,
        borderTop: `0.75px solid ${HAIRLINE}`,
        borderBottom: `0.75px solid ${HAIRLINE}`,
        padding: '5px 8px',
      });
      if (ch.arabicBlock.label) {
        ab.appendChild(
          el(
            'div',
            { fontSize: tokens.metaSize, fontWeight: '700', color: INK_MUTED, marginBottom: '2px' },
            ch.arabicBlock.label
          )
        );
      }
      ab.appendChild(
        el(
          'p',
          {
            direction: 'rtl',
            textAlign: 'right',
            fontFamily: "'Scheherazade New', 'Amiri', serif",
            fontSize: tokens.arabicSize,
            lineHeight: tokens.arabicLineHeight,
            margin: '0 0 2px 0',
          },
          ch.arabicBlock.arabic
        )
      );
      if (ch.arabicBlock.translation) {
        ab.appendChild(
          el(
            'p',
            {
              fontSize: tokens.bodySize,
              lineHeight: tokens.bodyLineHeight,
              margin: '0',
              paddingTop: '2px',
              borderTop: `0.5px solid ${HAIRLINE_SOFT}`,
            },
            ch.arabicBlock.translation
          )
        );
      }
      blocks.push(ab);
    }

    if (ch.hadithBlock?.text) {
      const hb = el('div', {
        ...baseBlockStyle,
        borderTop: `0.75px solid ${HAIRLINE}`,
        borderBottom: `0.75px solid ${HAIRLINE}`,
        padding: '5px 8px',
      });
      if (ch.hadithBlock.reference) {
        hb.appendChild(
          el(
            'div',
            { fontSize: tokens.metaSize, fontWeight: '700', color: INK_MUTED, marginBottom: '2px' },
            ch.hadithBlock.reference
          )
        );
      }
      hb.appendChild(
        el(
          'p',
          { fontSize: tokens.bodySize, lineHeight: tokens.bodyLineHeight, margin: '0' },
          ch.hadithBlock.text
        )
      );
      blocks.push(hb);
    }

    for (const para of ch.paragraphs) {
      const pNode = el(
        'p',
        {
          ...baseBlockStyle,
          fontSize: tokens.bodySize,
          lineHeight: tokens.bodyLineHeight,
          margin: '0',
          padding: '1.5px 0',
        },
        para
      );
      blocks.push(pNode);
    }

    if (ch.couplets && ch.couplets.length > 0) {
      for (const c of ch.couplets) {
        const cNode = el('div', {
          ...baseBlockStyle,
          textAlign: 'center',
          padding: '3px 12px',
        });
        cNode.appendChild(
          el(
            'p',
            { fontSize: tokens.sherSize, lineHeight: tokens.sherLineHeight, fontWeight: '700', margin: '0' },
            c.line1
          )
        );
        cNode.appendChild(
          el(
            'p',
            { fontSize: tokens.sherSize, lineHeight: tokens.sherLineHeight, fontWeight: '700', margin: '0' },
            c.line2
          )
        );
        blocks.push(cNode);
      }
    }
  }

  return blocks;
}

export async function exportJumuahToPdf(
  options: ExportJumuahPdfOptions
): Promise<ExportJumuahPdfResult | null> {
  const { blueprint, monthMeta, chapters, activeScript, fileName, onProgress } = options;
  let stageHost: HTMLDivElement | null = null;

  try {
    await ensureFontsReady(activeScript);
    const tokens = getTokens(activeScript);
    const totalMinutes = getEstimatedMinutesFromWords(getJumuahTotalWords(chapters));

    stageHost = document.createElement('div');
    Object.assign(stageHost.style, {
      position: 'fixed',
      left: '-12000px',
      top: '0',
      width: `${A4_WIDTH_PX}px`,
      backgroundColor: PAPER_WHITE,
      zIndex: '-1',
      pointerEvents: 'none',
    });
    document.body.appendChild(stageHost);

    // Measure every block naturally and pack into A4 pages without cutting lines
    const measureHost = el('div', {
      width: `${CONTENT_WIDTH_PX}px`,
      display: 'flex',
      flexDirection: 'column',
      gap: `${BLOCK_GAP_PX}px`,
    });
    stageHost.appendChild(measureHost);

    const blocks = buildContentBlocks(blueprint, monthMeta, chapters, activeScript, tokens);
    blocks.forEach((b) => measureHost.appendChild(b));

    await new Promise((resolve) => setTimeout(resolve, 60));

    const pagesBlocks: HTMLElement[][] = [];
    let currentPage: HTMLElement[] = [];
    let currentHeight = 0;

    for (const blk of blocks) {
      const h = blk.getBoundingClientRect().height || blk.offsetHeight || 24;
      const needed = currentPage.length === 0 ? h : h + BLOCK_GAP_PX;
      if (currentPage.length > 0 && currentHeight + needed > MAX_PAGE_CONTENT_HEIGHT_PX) {
        pagesBlocks.push(currentPage);
        currentPage = [blk];
        currentHeight = h;
      } else {
        currentPage.push(blk);
        currentHeight += needed;
      }
    }
    if (currentPage.length > 0) pagesBlocks.push(currentPage);

    const totalPages = pagesBlocks.length;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    for (let i = 0; i < totalPages; i++) {
      onProgress?.(
        i + 1,
        totalPages,
        activeScript === 'ur'
          ? `صفحہ ${i + 1} از ${totalPages} تیار ہو رہا ہے...`
          : activeScript === 'hi'
            ? `पेज ${i + 1} / ${totalPages} तैयार हो रहा है...`
            : `Preparing page ${i + 1} of ${totalPages}...`
      );

      if (i > 0) pdf.addPage('a4', 'portrait');

      const pageNode = el('div', {
        width: `${A4_WIDTH_PX}px`,
        height: `${A4_HEIGHT_PX}px`,
        backgroundColor: PAPER_WHITE,
        color: INK_BLACK,
        padding: '10px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      });

      const outerFrame = el('div', {
        flex: '1 1 auto',
        border: `1.5px solid ${BORDER_OUTER}`,
        borderRadius: '4px',
        padding: '3px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: PAPER_WHITE,
      });

      const innerFrame = el('div', {
        flex: '1 1 auto',
        border: `0.75px solid ${BORDER_INNER}`,
        borderRadius: '2px',
        padding: '10px 18px 8px 18px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: PAPER_WHITE,
      });

      const headerEl = buildRunningHeader(monthMeta, blueprint, activeScript, tokens, totalMinutes);
      const bodyWrap = el('div', {
        flex: '1 1 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: `${BLOCK_GAP_PX}px`,
        paddingTop: '7px',
        paddingBottom: '6px',
      });
      pagesBlocks[i].forEach((blk) => bodyWrap.appendChild(blk));
      const footerEl = buildFooter(monthMeta, i + 1, totalPages);

      innerFrame.appendChild(headerEl);
      innerFrame.appendChild(bodyWrap);
      innerFrame.appendChild(footerEl);
      outerFrame.appendChild(innerFrame);
      pageNode.appendChild(outerFrame);

      stageHost.innerHTML = '';
      stageHost.appendChild(pageNode);

      await new Promise((resolve) => setTimeout(resolve, 40));

      const canvas = await html2canvas(pageNode, {
        scale: 1.6,
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        backgroundColor: PAPER_WHITE,
        useCORS: true,
        allowTaint: true,
        logging: false,
        scrollX: 0,
        scrollY: 0,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      canvas.width = 1;
      canvas.height = 1;
    }

    // Stamp unified Muawineen Unified Hub watermark + corner app logo on every page
    await applyBrandWatermarkToJsPdf(pdf);

    const pdfBlob = pdf.output('blob');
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
    } catch {
      pdf.save(fileName);
    }

    return {
      file: new File([pdfBlob], fileName, {
        type: 'application/pdf',
        lastModified: Date.now(),
      }),
      pageCount: totalPages,
    };
  } catch (err) {
    console.error('Error exporting Jumu’ah PDF:', err);
    return null;
  } finally {
    if (stageHost && stageHost.parentNode) {
      stageHost.parentNode.removeChild(stageHost);
    }
  }
}
