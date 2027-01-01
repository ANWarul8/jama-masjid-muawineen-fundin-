import React from 'react';
import { useMosque } from '../context/MosqueContext';

export interface IslamicBookPageProps {
  bookTitle: string;
  sectionTitle?: React.ReactNode;
  pageNumber?: string | number;
  footerLeft?: string;
  footerRight?: string;
  dir?: 'rtl' | 'ltr';
  scriptClass?: string;
  variant?: 'cream' | 'white-classic';
  id?: string;
  children: React.ReactNode;
}

/**
 * Triggers clean, zero-clip native printing (or Save as PDF) of the currently
 * displayed IslamicBookPage, hiding all navigation chrome and preserving the
 * page paper, double border, running header, and folio footer.
 */
export async function triggerBookPagePrint(suggestedTitle?: string): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const originalTitle = document.title;
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    }
  } catch {
    // ignore font readiness error
  }

  document.body.classList.add('is-printing-book-page');
  if (suggestedTitle) {
    document.title = suggestedTitle;
  }

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('is-printing-book-page');
    if (suggestedTitle) {
      document.title = originalTitle;
    }
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  // Allow CSS print class to settle before opening the print dialog
  window.setTimeout(() => {
    try {
      const nativeBridge = (
        window as unknown as {
          MasjidAndroidBridge?: { printPage?: (jobName?: string) => void };
        }
      ).MasjidAndroidBridge;
      if (nativeBridge && typeof nativeBridge.printPage === 'function') {
        nativeBridge.printPage(suggestedTitle || document.title);
      } else {
        window.print();
      }
    } finally {
      window.setTimeout(cleanup, 1500);
    }
  }, 80);
}

const CornerOrnament: React.FC<{ className?: string; monochrome?: boolean }> = ({
  className = '',
  monochrome = false,
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className={`w-5 h-5 sm:w-6 sm:h-6 pointer-events-none select-none ${className}`}
  >
    <path
      d="M2 26V8C2 4.686 4.686 2 8 2H26"
      stroke={monochrome ? '#18181B' : '#064E3B'}
      strokeWidth={monochrome ? '1.2' : '1.5'}
      strokeLinecap="round"
    />
    <path
      d="M6.5 22V10.5C6.5 8.291 8.291 6.5 10.5 6.5H22"
      stroke={monochrome ? '#52525B' : '#B45309'}
      strokeWidth={monochrome ? '0.85' : '1'}
      strokeOpacity={monochrome ? '0.8' : '0.7'}
      strokeLinecap="round"
    />
    <path
      d="M11 11L13.5 13.5L11 16L8.5 13.5L11 11Z"
      fill={monochrome ? '#27272A' : '#B45309'}
      fillOpacity={monochrome ? '0.75' : '0.65'}
    />
  </svg>
);

export const IslamicBookPage: React.FC<IslamicBookPageProps> = ({
  bookTitle,
  sectionTitle,
  pageNumber,
  footerLeft,
  footerRight,
  dir,
  scriptClass,
  variant = 'cream',
  id,
  children,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const isWhiteClassic = variant === 'white-classic';
  const resolvedDir = dir || (isUrdu ? 'rtl' : 'ltr');
  const resolvedFont =
    scriptClass || (isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans');

  const formattedPageLabel =
    pageNumber !== undefined && pageNumber !== ''
      ? isUrdu
        ? `صفحہ ${pageNumber}`
        : isHindi
          ? `पृष्ठ ${pageNumber}`
          : `Page ${pageNumber}`
      : isUrdu
        ? 'صفحہ ۱'
        : isHindi
          ? 'पृष्ठ 1'
          : 'Page 1';

  return (
    <div
      id={id}
      dir={resolvedDir}
      data-book-variant={variant}
      className={`islamic-book-page-sheet max-w-4xl mx-auto rounded-xl sm:rounded-2xl p-2 sm:p-3.5 ${
        isWhiteClassic
          ? 'bg-white text-[#0A0A0A] shadow-[0_10px_30px_-18px_rgba(0,0,0,0.22)] border border-zinc-300'
          : 'bg-[#FBF6EC] text-[#1C1917] shadow-[0_14px_38px_-18px_rgba(28,25,23,0.28)] border border-[#D9CCB2]'
      } ${resolvedFont}`}
    >
      {/* Outer Book Frame */}
      <div
        className={`islamic-book-outer-frame rounded-lg sm:rounded-xl p-1 ${
          isWhiteClassic
            ? 'border-[1.5px] border-[#18181B] bg-white'
            : 'border-[1.5px] border-[#064E3B] sm:p-1.5'
        }`}
      >
        {/* Inner Classic Hairline Frame */}
        <div
          className={`islamic-book-inner-frame relative rounded-md sm:rounded-lg ${
            isWhiteClassic
              ? 'border border-[#52525B]/75 px-4 py-4 sm:px-8 sm:py-6 md:px-10 md:py-7 bg-white'
              : 'border border-[#B45309]/55 px-4 py-5 sm:px-9 sm:py-8 md:px-11 md:py-9 bg-[#FBF6EC]'
          }`}
        >
          {/* Subtle Classical Geometric Corner Flourishes */}
          <CornerOrnament monochrome={isWhiteClassic} className="absolute top-1.5 left-1.5" />
          <CornerOrnament
            monochrome={isWhiteClassic}
            className="absolute top-1.5 right-1.5 -scale-x-100"
          />
          <CornerOrnament
            monochrome={isWhiteClassic}
            className="absolute bottom-1.5 left-1.5 -scale-y-100"
          />
          <CornerOrnament
            monochrome={isWhiteClassic}
            className="absolute bottom-1.5 right-1.5 -scale-x-100 -scale-y-100"
          />

          {/* Running Book Header: Book Title + Active Chapter/Section */}
          <header
            className={`islamic-book-running-header flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 ${
              isWhiteClassic
                ? 'pb-2.5 mb-4 border-b border-zinc-300'
                : 'pb-3 mb-6 border-b border-[#C9B794]'
            }`}
          >
            <span
              className={`text-xs sm:text-sm font-bold tracking-tight ${
                isWhiteClassic ? 'text-[#0A0A0A]' : 'font-black text-[#064E3B]'
              }`}
            >
              {bookTitle}
            </span>
            {sectionTitle && (
              <span
                className={`text-xs sm:text-sm font-semibold ${
                  isWhiteClassic ? 'text-zinc-600' : 'font-bold text-[#6B5B45]'
                }`}
              >
                {sectionTitle}
              </span>
            )}
          </header>

          {/* Main Book Page Body Content */}
          <div className={`islamic-book-body ${isWhiteClassic ? 'space-y-4' : 'space-y-6'}`}>
            {children}
          </div>

          {/* Running Book Footer: Centered Ornamental Page Number + Citations */}
          <footer
            className={`islamic-book-running-footer flex flex-wrap items-center justify-between gap-3 text-xs ${
              isWhiteClassic
                ? 'mt-5 pt-3 border-t border-zinc-300 text-zinc-600'
                : 'mt-8 pt-4 border-t border-[#C9B794] text-[#6B5B45]'
            }`}
          >
            <span className="font-semibold truncate max-w-[38%]">
              {footerLeft || 'Muawineen Unified Hub'}
            </span>

            <span
              className={`font-bold tabular-nums inline-flex items-center gap-2 mx-auto sm:mx-0 ${
                isWhiteClassic ? 'text-[#0A0A0A]' : 'text-[#064E3B]'
              }`}
            >
              <span
                aria-hidden="true"
                className={isWhiteClassic ? 'text-zinc-500' : 'text-[#B45309]/70'}
              >
                ❖
              </span>
              <span>{formattedPageLabel}</span>
              <span
                aria-hidden="true"
                className={isWhiteClassic ? 'text-zinc-500' : 'text-[#B45309]/70'}
              >
                ❖
              </span>
            </span>

            <span className="font-semibold truncate max-w-[38%] text-end">
              {footerRight || bookTitle}
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
};
