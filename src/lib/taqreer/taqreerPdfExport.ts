import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { applyBrandWatermarkToJsPdf } from '../brandWatermark';
import {
  FullTaqreerSpeech,
  HijriMonthFolderMeta,
  MUKHTASAR_KHUTBA_ARABIC,
  MUKHTASAR_KHUTBA_LABEL,
  TAQREER_DURATION_OPTIONS,
  TaqreerCouplet,
  TaqreerDuration,
  TaqreerHadith,
  TaqreerQuranVerse,
  TaqreerScript,
} from './types';

export interface ExportTaqreerPdfOptions {
  speech: FullTaqreerSpeech;
  monthMeta: HijriMonthFolderMeta;
  activeScript: TaqreerScript;
  activeDuration: TaqreerDuration;
  fileName: string;
  onProgress?: (current: number, total: number, message: string) => void;
}

export interface ExportTaqreerPdfResult {
  file: File;
  pageCount: number;
}

// Compact A4 printed-book geometry: tight margins, slim running head/foot, high content density
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
// Outer margin (10px) + outer frame (1.5px + 3px) + inner frame (1px + 18px) = ~34px per side
const CONTENT_WIDTH_PX = 724;
// Slim header (~24px) + slim footer (~22px) + frame/padding (~56px) + safe bottom cushion (~26px)
// Leaves 995px usable vertical space per page so speeches pack cleanly into minimal pages without clipping.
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
    // Proceed gracefully if browser rejects font load call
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
  metaSize: string;
  metaLineHeight: string;
  sherSize: string;
  sherLineHeight: string;
  arabicSize: string;
  arabicLineHeight: string;
  paraPadY: string;
}

function getTypographyTokens(script: TaqreerScript): TypographyTokens {
  if (script === 'ur') {
    return {
      dir: 'rtl',
      textAlign: 'right',
      fontFamily: "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif",
      bodySize: '16.5px',
      bodyLineHeight: '2.1',
      titleSize: '22px',
      titleLineHeight: '1.98',
      metaSize: '14px',
      metaLineHeight: '1.8',
      sherSize: '17px',
      sherLineHeight: '2.05',
      arabicSize: '18px',
      arabicLineHeight: '1.98',
      paraPadY: '1.5px',
    };
  }
  if (script === 'hi') {
    return {
      dir: 'ltr',
      textAlign: 'left',
      fontFamily: "'Noto Sans Devanagari', 'Hind', system-ui, sans-serif",
      bodySize: '12.5px',
      bodyLineHeight: '1.62',
      titleSize: '18px',
      titleLineHeight: '1.38',
      metaSize: '10.8px',
      metaLineHeight: '1.4',
      sherSize: '13px',
      sherLineHeight: '1.6',
      arabicSize: '17.5px',
      arabicLineHeight: '1.95',
      paraPadY: '1px',
    };
  }
  return {
    dir: 'ltr',
    textAlign: 'left',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    bodySize: '12px',
    bodyLineHeight: '1.54',
    titleSize: '17.5px',
    titleLineHeight: '1.32',
    metaSize: '10.2px',
    metaLineHeight: '1.35',
    sherSize: '12.5px',
    sherLineHeight: '1.52',
    arabicSize: '17.5px',
    arabicLineHeight: '1.95',
    paraPadY: '1px',
  };
}

function el(
  tag: string,
  styles: Partial<CSSStyleDeclaration>,
  text?: string
): HTMLElement {
  const node = document.createElement(tag);
  Object.assign(node.style, styles);
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function buildSlimRunningHeader(
  monthMeta: HijriMonthFolderMeta,
  speech: FullTaqreerSpeech,
  script: TaqreerScript,
  duration: TaqreerDuration
): HTMLElement {
  const isUr = script === 'ur';
  const isHi = script === 'hi';
  const bookTitle = isUr
    ? '12 مہینوں کی تقریریں'
    : isHi
      ? '12 महीनों की तक़रीरें'
      : '12 Mahinon ki Taqreerein';
  const durOption = TAQREER_DURATION_OPTIONS.find((d) => d.id === duration);
  const durLabel = durOption ? durOption.shortLabel.roman : `${duration} min`;

  const header = el('div', {
    direction: 'ltr',
    display: 'flex',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: '12px',
    paddingBottom: '5px',
    borderBottom: `1px solid ${HAIRLINE}`,
    flexShrink: '0',
    overflow: 'visible',
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  });

  header.appendChild(
    el(
      'span',
      {
        fontSize: isUr ? '13.5px' : '10.5px',
        fontWeight: '700',
        color: INK_BLACK,
        fontFamily: isUr
          ? "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif"
          : isHi
            ? "'Noto Sans Devanagari', sans-serif"
            : "'Plus Jakarta Sans', sans-serif",
        lineHeight: isUr ? '1.6' : '1.25',
      },
      bookTitle
    )
  );

  header.appendChild(
    el(
      'span',
      {
        fontSize: '10px',
        fontWeight: '600',
        color: INK_MUTED,
        lineHeight: '1.25',
        whiteSpace: 'nowrap',
      },
      `${monthMeta.code} · ${monthMeta.name.roman} · ${durLabel} · Speech ${speech.orderInMonth}/3`
    )
  );

  return header;
}

function buildSlimBookFooter(
  monthMeta: HijriMonthFolderMeta,
  pageNumber: number,
  totalPages: number
): HTMLElement {
  const footer = el('div', {
    direction: 'ltr',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '5px',
    borderTop: `1px solid ${HAIRLINE}`,
    fontSize: '9.8px',
    color: INK_MUTED,
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    flexShrink: '0',
  });

  footer.appendChild(el('span', {}, 'Muawineen Unified Hub'));
  footer.appendChild(
    el(
      'span',
      {
        fontWeight: '700',
        color: INK_BLACK,
      },
      `❖  Page ${pageNumber} / ${totalPages}  ❖`
    )
  );
  footer.appendChild(
    el(
      'span',
      {},
      pageNumber < totalPages
        ? `${monthMeta.code} · ${monthMeta.name.roman} · Cont. →`
        : `${monthMeta.code} · ${monthMeta.name.roman}`
    )
  );
  return footer;
}

function buildQuranBlock(
  verse: TaqreerQuranVerse,
  script: TaqreerScript,
  tokens: TypographyTokens,
  isSecond: boolean
): HTMLElement {
  const isUr = script === 'ur';
  const isHi = script === 'hi';
  const label = isSecond
    ? isUr
      ? `دوسری آیتِ کریمہ · ${verse.reference.ur}`
      : isHi
        ? `दूसरी क़ुरआनी आयत · ${verse.reference.hi}`
        : `Second Qur'anic Ayat · ${verse.reference.roman}`
    : isUr
      ? `آیتِ کریمہ · ${verse.reference.ur}`
      : isHi
        ? `क़ुरआनी आयत · ${verse.reference.hi}`
        : `Qur'anic Ayat · ${verse.reference.roman}`;

  const block = el('div', {
    borderTop: `1px solid ${HAIRLINE}`,
    borderBottom: `1px solid ${HAIRLINE}`,
    backgroundColor: PAPER_WHITE,
    padding: '6px 8px',
    direction: tokens.dir,
    textAlign: tokens.textAlign,
    overflow: 'visible',
  });

  block.appendChild(
    el(
      'div',
      {
        color: INK_MUTED,
        fontWeight: '700',
        fontSize: tokens.metaSize,
        lineHeight: tokens.metaLineHeight,
        fontFamily: tokens.fontFamily,
        marginBottom: '2px',
      },
      label
    )
  );

  block.appendChild(
    el(
      'p',
      {
        direction: 'rtl',
        textAlign: 'right',
        fontFamily: "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif",
        fontSize: tokens.arabicSize,
        lineHeight: tokens.arabicLineHeight,
        wordSpacing: '0.06em',
        color: INK_BLACK,
        margin: '0 0 4px 0',
        padding: '1px 0',
        overflow: 'visible',
      },
      verse.arabic
    )
  );

  block.appendChild(
    el(
      'p',
      {
        color: INK_BLACK,
        fontSize: tokens.bodySize,
        lineHeight: tokens.bodyLineHeight,
        fontFamily: tokens.fontFamily,
        borderTop: `1px solid ${HAIRLINE_SOFT}`,
        paddingTop: '4px',
        paddingBottom: tokens.paraPadY,
        margin: '0',
        overflow: 'visible',
      },
      verse.translation[script]
    )
  );

  return block;
}

function buildCoupletBlock(
  couplets: TaqreerCouplet[],
  script: TaqreerScript,
  tokens: TypographyTokens
): HTMLElement {
  const block = el('div', {
    borderTop: `1px solid ${HAIRLINE}`,
    borderBottom: `1px solid ${HAIRLINE}`,
    backgroundColor: PAPER_WHITE,
    padding: '5px 12px',
    textAlign: 'center',
    direction: tokens.dir,
    overflow: 'visible',
  });

  couplets.forEach((couplet, idx) => {
    if (idx > 0) {
      block.appendChild(
        el(
          'div',
          {
            color: '#A1A1AA',
            fontSize: '8.5px',
            lineHeight: '1.1',
            margin: '3px 0',
            fontFamily: 'sans-serif',
          },
          '◆'
        )
      );
    }
    block.appendChild(
      el(
        'p',
        {
          color: INK_BLACK,
          fontWeight: '600',
          fontSize: tokens.sherSize,
          lineHeight: tokens.sherLineHeight,
          fontFamily: tokens.fontFamily,
          margin: '0',
          padding: `${tokens.paraPadY} 0`,
          overflow: 'visible',
        },
        couplet.line1[script]
      )
    );
    block.appendChild(
      el(
        'p',
        {
          color: INK_BLACK,
          fontWeight: '600',
          fontSize: tokens.sherSize,
          lineHeight: tokens.sherLineHeight,
          fontFamily: tokens.fontFamily,
          margin: '0',
          padding: `${tokens.paraPadY} 0`,
          overflow: 'visible',
        },
        couplet.line2[script]
      )
    );
  });

  return block;
}

function buildHadithBlock(
  hadith: TaqreerHadith,
  script: TaqreerScript,
  tokens: TypographyTokens,
  isSecond: boolean
): HTMLElement {
  const isUr = script === 'ur';
  const isHi = script === 'hi';
  const label = isSecond
    ? isUr
      ? `دوسری حدیثِ نبوی ﷺ · ${hadith.reference.ur}`
      : isHi
        ? `दूसरी हदीस-ए-नबवी ﷺ · ${hadith.reference.hi}`
        : `Second Hadith-e-Nabawi (SAW) · ${hadith.reference.roman}`
    : isUr
      ? `حدیثِ نبوی ﷺ · ${hadith.reference.ur}`
      : isHi
        ? `हदीस-ए-नबवी ﷺ · ${hadith.reference.hi}`
        : `Hadith-e-Nabawi (SAW) · ${hadith.reference.roman}`;

  const block = el('div', {
    borderTop: `1px solid ${HAIRLINE}`,
    borderBottom: `1px solid ${HAIRLINE}`,
    backgroundColor: PAPER_WHITE,
    padding: '6px 8px',
    direction: tokens.dir,
    textAlign: tokens.textAlign,
    overflow: 'visible',
  });

  block.appendChild(
    el(
      'div',
      {
        color: INK_MUTED,
        fontWeight: '700',
        fontSize: tokens.metaSize,
        lineHeight: tokens.metaLineHeight,
        fontFamily: tokens.fontFamily,
        marginBottom: '2px',
      },
      label
    )
  );

  block.appendChild(
    el(
      'p',
      {
        color: INK_BLACK,
        fontSize: tokens.bodySize,
        lineHeight: tokens.bodyLineHeight,
        fontFamily: tokens.fontFamily,
        margin: '0',
        padding: `${tokens.paraPadY} 0`,
        overflow: 'visible',
      },
      hadith.text[script]
    )
  );

  return block;
}

function buildParagraphBlock(
  text: string,
  tokens: TypographyTokens,
  mediumWeight = false
): HTMLElement {
  return el(
    'p',
    {
      direction: tokens.dir,
      textAlign: tokens.textAlign,
      color: INK_BLACK,
      fontWeight: mediumWeight ? '500' : '400',
      fontSize: tokens.bodySize,
      lineHeight: tokens.bodyLineHeight,
      fontFamily: tokens.fontFamily,
      margin: '0',
      padding: `${tokens.paraPadY} 2px`,
      overflow: 'visible',
    },
    text
  );
}

function buildOrderedSpeechBlocks(
  speech: FullTaqreerSpeech,
  script: TaqreerScript,
  duration: TaqreerDuration,
  tokens: TypographyTokens
): HTMLElement[] {
  const isUr = script === 'ur';
  const isHi = script === 'hi';
  const blocks: HTMLElement[] = [];

  // 1. Bismillah + Title & Occasion
  const titleBlock = el('div', {
    direction: tokens.dir,
    textAlign: 'center',
    paddingBottom: '5px',
    borderBottom: `1px solid ${HAIRLINE}`,
    overflow: 'visible',
  });
  titleBlock.appendChild(
    el(
      'div',
      {
        direction: 'rtl',
        textAlign: 'center',
        fontFamily: "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif",
        fontSize: tokens.arabicSize,
        lineHeight: '1.85',
        color: INK_BLACK,
        marginBottom: '1px',
      },
      'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
    )
  );
  titleBlock.appendChild(
    el(
      'div',
      {
        color: INK_MUTED,
        fontWeight: '700',
        fontSize: tokens.metaSize,
        lineHeight: tokens.metaLineHeight,
        fontFamily: tokens.fontFamily,
        marginBottom: '2px',
      },
      speech.occasion[script]
    )
  );
  titleBlock.appendChild(
    el(
      'h1',
      {
        color: INK_BLACK,
        fontWeight: '700',
        fontSize: tokens.titleSize,
        lineHeight: tokens.titleLineHeight,
        fontFamily: tokens.fontFamily,
        margin: '0',
        padding: `${tokens.paraPadY} 0`,
        overflow: 'visible',
      },
      speech.title[script]
    )
  );
  blocks.push(titleBlock);

  // 2. Mukhtasar Arabic Khutba
  const khutbaBlock = el('div', {
    borderBottom: `1px solid ${HAIRLINE}`,
    backgroundColor: PAPER_WHITE,
    padding: '5px 8px',
    textAlign: 'center',
    overflow: 'visible',
  });
  khutbaBlock.appendChild(
    el(
      'div',
      {
        color: INK_MUTED,
        fontWeight: '700',
        fontSize: tokens.metaSize,
        lineHeight: tokens.metaLineHeight,
        fontFamily: tokens.fontFamily,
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
        textAlign: 'center',
        fontFamily: "'Scheherazade New', 'Amiri', 'Traditional Arabic', serif",
        fontSize: tokens.arabicSize,
        lineHeight: tokens.arabicLineHeight,
        wordSpacing: '0.06em',
        color: INK_BLACK,
        margin: '0',
        padding: '1px 0',
        overflow: 'visible',
      },
      MUKHTASAR_KHUTBA_ARABIC
    )
  );
  blocks.push(khutbaBlock);

  // 3. Qur'anic Ayat 1
  blocks.push(buildQuranBlock(speech.quran, script, tokens, false));

  // 4. Two Opening Spirited Shers
  blocks.push(
    buildCoupletBlock([speech.openingShers[0], speech.openingShers[1]], script, tokens)
  );

  // 5. Opening + Base Paragraphs 1-3
  blocks.push(buildParagraphBlock(speech.opening[script], tokens, true));
  speech.paragraphs.slice(0, 3).forEach((para) => {
    blocks.push(buildParagraphBlock(para[script], tokens));
  });

  // 6. Mid-Speech Sher (Sher 3)
  blocks.push(buildCoupletBlock([speech.midSher], script, tokens));

  // 7. Hadith 1
  blocks.push(buildHadithBlock(speech.hadith, script, tokens, false));

  // 8. Bayan Part 2 (Base Paragraphs 4-5 + Tier 8-10 Paragraphs)
  speech.paragraphs.slice(3).forEach((para) => {
    blocks.push(buildParagraphBlock(para[script], tokens));
  });
  speech.extension.tier8to10Paragraphs.forEach((para) => {
    blocks.push(buildParagraphBlock(para[script], tokens));
  });

  // Tier 10-12 & 15 additions
  if (duration === '10-12' || duration === '15') {
    // 9. Historical Waqi'ah — split across individual paragraphs so pages fill cleanly without blank voids
    const waqiahParas = Array.from(speech.extension.waqiah.paragraphs);
    if (waqiahParas.length > 0) {
      const waqiahLead = el('div', {
        borderTop: `1px solid ${HAIRLINE}`,
        backgroundColor: PAPER_WHITE,
        padding: '6px 8px 2px 8px',
        direction: tokens.dir,
        textAlign: tokens.textAlign,
        overflow: 'visible',
      });
      waqiahLead.appendChild(
        el(
          'div',
          {
            color: INK_BLACK,
            fontWeight: '700',
            fontSize: tokens.metaSize,
            lineHeight: tokens.metaLineHeight,
            fontFamily: tokens.fontFamily,
            marginBottom: '3px',
            paddingBottom: '3px',
            borderBottom: `1px solid ${HAIRLINE_SOFT}`,
          },
          speech.extension.waqiah.title[script]
        )
      );
      waqiahLead.appendChild(buildParagraphBlock(waqiahParas[0][script], tokens));
      if (waqiahParas.length === 1) {
        waqiahLead.style.borderBottom = `1px solid ${HAIRLINE}`;
        waqiahLead.style.paddingBottom = '6px';
      }
      blocks.push(waqiahLead);

      for (let wIdx = 1; wIdx < waqiahParas.length; wIdx++) {
        const isLastW = wIdx === waqiahParas.length - 1;
        const wBlock = el('div', {
          backgroundColor: PAPER_WHITE,
          padding: isLastW ? '1px 8px 6px 8px' : '1px 8px',
          borderBottom: isLastW ? `1px solid ${HAIRLINE}` : 'none',
          direction: tokens.dir,
          textAlign: tokens.textAlign,
          overflow: 'visible',
        });
        wBlock.appendChild(buildParagraphBlock(waqiahParas[wIdx][script], tokens));
        blocks.push(wBlock);
      }
    }

    // 10. 2nd Qur'anic Ayat
    blocks.push(buildQuranBlock(speech.extension.secondQuran, script, tokens, true));

    // 11. Climax Sher (Sher 4)
    blocks.push(buildCoupletBlock([speech.extension.climaxSher], script, tokens));

    // 12. 2nd Authentic Hadith
    blocks.push(buildHadithBlock(speech.extension.secondHadith, script, tokens, true));

    // 13. Bayan Part 3 (Tier 10-12 Paragraphs)
    speech.extension.tier10to12Paragraphs.forEach((para) => {
      blocks.push(buildParagraphBlock(para[script], tokens));
    });
  }

  // Tier 15 Full Jalsa additions
  if (duration === '15') {
    speech.extension.tier15Paragraphs.forEach((para) => {
      blocks.push(buildParagraphBlock(para[script], tokens));
    });

    // 15. Closing Spirited Sher (Sher 5)
    blocks.push(buildCoupletBlock([speech.extension.closingSher], script, tokens));
  }

  // 16. Amali Paigham
  const takeawayBlock = el('div', {
    borderTop: `1px solid ${HAIRLINE}`,
    borderBottom: `1px solid ${HAIRLINE}`,
    backgroundColor: PAPER_WHITE,
    padding: '6px 8px',
    direction: tokens.dir,
    textAlign: tokens.textAlign,
    overflow: 'visible',
  });
  takeawayBlock.appendChild(
    el(
      'div',
      {
        color: INK_BLACK,
        fontWeight: '700',
        fontSize: tokens.metaSize,
        lineHeight: tokens.metaLineHeight,
        fontFamily: tokens.fontFamily,
        marginBottom: '2px',
      },
      isUr ? 'عملی پیغام' : isHi ? 'अमली पैग़ाम' : 'Amali Paigham'
    )
  );
  takeawayBlock.appendChild(buildParagraphBlock(speech.takeaway[script], tokens));
  blocks.push(takeawayBlock);

  // 17. Ikhtitami Dua
  const duaBlock = el('div', {
    borderBottom: `1px solid ${HAIRLINE}`,
    backgroundColor: PAPER_WHITE,
    padding: '5px 8px 6px 8px',
    direction: tokens.dir,
    textAlign: tokens.textAlign,
    overflow: 'visible',
  });
  duaBlock.appendChild(
    el(
      'div',
      {
        color: INK_MUTED,
        fontWeight: '700',
        fontSize: tokens.metaSize,
        lineHeight: tokens.metaLineHeight,
        fontFamily: tokens.fontFamily,
        marginBottom: '2px',
      },
      isUr ? 'اختتامی دعا' : isHi ? 'इख़्तितामी दुआ' : 'Ikhtitami Dua'
    )
  );
  duaBlock.appendChild(buildParagraphBlock(speech.dua[script], tokens));
  blocks.push(duaBlock);

  return blocks;
}

/**
 * Compact Pure-White Classic Book A4 PDF Builder for 12-Month Taqreer Library.
 * Packs speech paragraphs & seamless hairline-separated blocks densely onto
 * crisp white A4 sheets framed with a thin monochrome classic double border,
 * minimizing total pages while preventing any clipped nuqtas, matras, or lines.
 */
export async function exportTaqreerToPdf({
  speech,
  monthMeta,
  activeScript,
  activeDuration,
  fileName,
  onProgress,
}: ExportTaqreerPdfOptions): Promise<ExportTaqreerPdfResult | null> {
  let stageHost: HTMLDivElement | null = null;

  try {
    // Allow button spinner to paint immediately
    await new Promise((resolve) => setTimeout(resolve, 40));

    await ensureFontsReady(activeScript);

    const tokens = getTypographyTokens(activeScript);
    const blocks = buildOrderedSpeechBlocks(speech, activeScript, activeDuration, tokens);

    // 1. Mount off-screen measurement host at exact A4 inner content width
    stageHost = document.createElement('div');
    Object.assign(stageHost.style, {
      position: 'fixed',
      left: '-12000px',
      top: '0',
      width: `${A4_WIDTH_PX}px`,
      backgroundColor: PAPER_WHITE,
      pointerEvents: 'none',
      zIndex: '-1',
      overflow: 'visible',
      boxSizing: 'border-box',
    });
    document.body.appendChild(stageHost);

    const measureBox = el('div', {
      width: `${CONTENT_WIDTH_PX}px`,
      boxSizing: 'border-box',
      direction: tokens.dir,
      overflow: 'visible',
    });
    blocks.forEach((b) => measureBox.appendChild(b));
    stageHost.appendChild(measureBox);

    // Wait a frame so browser lays out Nastaleeq / Devanagari shaping completely
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));

    // 2. Measure every block's exact height and pack tightly into minimum A4 pages
    const blockHeights = blocks.map((block) =>
      Math.ceil(block.getBoundingClientRect().height)
    );

    const pagesBlocks: HTMLElement[][] = [];
    let currentPage: HTMLElement[] = [];
    let currentHeight = 0;

    blocks.forEach((block, idx) => {
      const h = blockHeights[idx];
      const gapIfNotFirst = currentPage.length > 0 ? BLOCK_GAP_PX : 0;

      if (
        currentPage.length > 0 &&
        currentHeight + gapIfNotFirst + h > MAX_PAGE_CONTENT_HEIGHT_PX
      ) {
        pagesBlocks.push(currentPage);
        currentPage = [block];
        currentHeight = h;
      } else {
        currentPage.push(block);
        currentHeight += gapIfNotFirst + h;
      }
    });

    if (currentPage.length > 0) {
      pagesBlocks.push(currentPage);
    }

    // Clear measurement box before building final discrete A4 pages
    stageHost.innerHTML = '';

    const totalPages = pagesBlocks.length;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    // 3. Render & capture each compact pure-white A4 book page with thin classic double border
    for (let i = 0; i < totalPages; i++) {
      if (i > 0) {
        pdf.addPage();
      }

      if (onProgress) {
        onProgress(
          i + 1,
          totalPages,
          activeScript === 'ur'
            ? `صفحہ ${i + 1} از ${totalPages} تیار ہو رہا ہے...`
            : activeScript === 'hi'
              ? `पेज ${i + 1} / ${totalPages} तैयार हो रहा है...`
              : `Page ${i + 1} of ${totalPages}...`
        );
      }

      const pageNode = el('div', {
        width: `${A4_WIDTH_PX}px`,
        height: `${A4_HEIGHT_PX}px`,
        backgroundColor: PAPER_WHITE,
        color: INK_BLACK,
        padding: '10px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'visible',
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
        overflow: 'visible',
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
        overflow: 'visible',
      });

      const headerEl = buildSlimRunningHeader(
        monthMeta,
        speech,
        activeScript,
        activeDuration
      );

      const bodyWrap = el('div', {
        flex: '1 1 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: `${BLOCK_GAP_PX}px`,
        paddingTop: '7px',
        paddingBottom: '6px',
        overflow: 'visible',
      });

      pagesBlocks[i].forEach((blk) => bodyWrap.appendChild(blk));

      const footerEl = buildSlimBookFooter(monthMeta, i + 1, totalPages);

      innerFrame.appendChild(headerEl);
      innerFrame.appendChild(bodyWrap);
      innerFrame.appendChild(footerEl);
      outerFrame.appendChild(innerFrame);
      pageNode.appendChild(outerFrame);

      stageHost.innerHTML = '';
      stageHost.appendChild(pageNode);

      // Yield a frame + small pause so browser UI stays smooth & fonts paint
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

      // Release canvas memory immediately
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
    console.error('Error exporting Taqreer PDF:', err);
    return null;
  } finally {
    if (stageHost && stageHost.parentNode) {
      stageHost.parentNode.removeChild(stageHost);
    }
  }
}
