import React, { useEffect, useState } from 'react';
import {
  BookOpenText,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { getDailyTopicHadith } from '../lib/multiTopicHadiths';
import {
  GREGORIAN_MONTHS_EN,
  GREGORIAN_MONTHS_HI,
  getNonArabicHijriDate,
  loadSavedMoonOffset,
} from '../lib/masjidCalendarEngine';

interface DailyAhadithWidgetProps {
  onOpenCalendar?: () => void;
  embedded?: boolean;
  compact?: boolean;
}

export const DailyAhadithWidget: React.FC<DailyAhadithWidgetProps> = ({
  onOpenCalendar,
  embedded = false,
  compact = false,
}) => {
  const { language } = useMosque();
  const [todayDate, setTodayDate] = useState<Date>(() => new Date());
  const [dayOffset, setDayOffset] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [expanded, setExpanded] = useState<boolean>(false);

  // Automatically rotate at local midnight if the app stays open across days
  useEffect(() => {
    const checkDateRollover = () => {
      const now = new Date();
      setTodayDate((prev) => {
        if (
          prev.getFullYear() !== now.getFullYear() ||
          prev.getMonth() !== now.getMonth() ||
          prev.getDate() !== now.getDate()
        ) {
          setDayOffset(0);
          return now;
        }
        return prev;
      });
    };

    const timer = window.setInterval(checkDateRollover, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const { hadith, displayDate, index, total } = getDailyTopicHadith(
    todayDate,
    dayOffset
  );

  const categoryLabel =
    language === 'ur'
      ? hadith.category.ur
      : language === 'hi'
        ? hadith.category.hi
        : hadith.category.en;

  const hadithText =
    language === 'ur'
      ? hadith.text.ur
      : language === 'hi'
        ? hadith.text.hi
        : hadith.text.en;

  const referenceLabel =
    language === 'ur'
      ? hadith.reference.ur
      : language === 'hi'
        ? hadith.reference.hi
        : hadith.reference.en;

  const hideDateLine = embedded || compact;
  const gregMonth =
    language === 'hi'
      ? GREGORIAN_MONTHS_HI[displayDate.getMonth()]
      : GREGORIAN_MONTHS_EN[displayDate.getMonth()];
  const gregDateText = `${displayDate.getDate()} ${gregMonth} ${displayDate.getFullYear()}`;
  const hijriToday = getNonArabicHijriDate(
    displayDate,
    language,
    loadSavedMoonOffset()
  );
  const hijriDateText =
    language === 'hi'
      ? `${hijriToday.day} ${hijriToday.monthName} ${hijriToday.year}`
      : `${hijriToday.day} ${hijriToday.monthName} ${hijriToday.year} AH`;

  const isLongText = hadithText.length > (language === 'ur' ? 115 : 135);

  const handleCopy = async () => {
    const shareText = `${hadithText}\n\n— ${referenceLabel} (${categoryLabel})`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be restricted in some webviews
    }
  };

  return (
    <section
      aria-label={
        language === 'ur'
          ? 'آج کی حدیث'
          : language === 'hi'
            ? 'आज की हदीस'
            : 'Daily Hadith'
      }
      className={
        embedded
          ? 'rounded-2xl bg-[#FBF6EC] border border-[#D8C9AA] overflow-hidden'
          : 'rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs'
      }
    >
      {/* Top Editorial Header Strip */}
      <div
        className={`bg-emerald-950 text-white flex items-center justify-between gap-2 ${
          compact ? 'px-3 py-2' : 'px-4 sm:px-6 py-3.5'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`rounded-lg bg-emerald-800/80 text-emerald-200 flex items-center justify-center shrink-0 ${
              compact ? 'w-6 h-6' : 'w-8 h-8 rounded-xl'
            }`}
          >
            <BookOpenText className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          </div>
          <div className="min-w-0">
            <div
              className={`flex items-center gap-1.5 font-black tracking-tight text-white ${
                compact ? 'text-[11.5px] sm:text-xs' : 'text-xs sm:text-sm'
              }`}
            >
              <span className="shrink-0">
                {dayOffset === 0
                  ? language === 'ur'
                    ? 'آج کی حدیث'
                    : language === 'hi'
                      ? 'आज की हदीस'
                      : "Today's Hadith"
                  : language === 'ur'
                    ? 'روزانہ حدیث'
                    : language === 'hi'
                      ? 'दैनिक हदीस'
                      : 'Daily Hadith'}
              </span>
              <span className="text-emerald-400 font-normal">·</span>
              <span className="text-emerald-200 font-bold truncate">
                {categoryLabel}
              </span>
            </div>
            {!hideDateLine && (
              <p className="text-[11px] text-emerald-200/80 font-medium tabular-nums truncate">
                {gregDateText} · {hijriDateText}
              </p>
            )}
          </div>
        </div>

        <span className="text-[10.5px] sm:text-[11px] font-mono font-bold text-emerald-300 tabular-nums shrink-0">
          {String(index + 1).padStart(2, '0')} / {total}
        </span>
      </div>

      {/* Main Hadith Body */}
      <div className={compact ? 'p-3 sm:p-3.5 space-y-2' : 'p-5 sm:p-6 space-y-4'}>
        <div>
          <blockquote
            dir={language === 'ur' ? 'rtl' : 'ltr'}
            className={`text-slate-900 font-semibold ${
              compact
                ? language === 'ur'
                  ? 'text-[15px] sm:text-base font-nastaleeq text-right leading-[1.95]'
                  : 'text-[13px] sm:text-[13.5px] leading-snug'
                : language === 'ur'
                  ? 'text-lg sm:text-xl font-nastaleeq text-right leading-[2.3]'
                  : 'text-base sm:text-lg leading-relaxed'
            } ${compact && !expanded ? 'line-clamp-3' : ''}`}
          >
            “{hadithText}”
          </blockquote>

          {compact && isLongText && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="mt-1 text-[11px] font-bold text-[#064E3B] hover:underline cursor-pointer"
            >
              {expanded
                ? language === 'ur'
                  ? 'کم دکھائیں'
                  : language === 'hi'
                    ? 'कम देखें'
                    : 'Show less'
                : language === 'ur'
                  ? 'مکمل پڑھیں'
                  : language === 'hi'
                    ? 'पूरा पढ़ें'
                    : 'Read more'}
            </button>
          )}
        </div>

        {/* Unboxed Clean Attribution Line: Category + Authentic Reference */}
        <div
          className={`flex flex-wrap items-center justify-between gap-1.5 ${
            compact
              ? 'pt-1.5 border-t border-[#E4D6B8] text-[11px]'
              : 'pt-3 border-t border-slate-100 text-xs'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-slate-600 min-w-0">
            <span className="font-bold text-slate-800 truncate">
              {language === 'ur'
                ? 'حوالہ:'
                : language === 'hi'
                  ? 'हवाला:'
                  : 'Ref:'}{' '}
              {referenceLabel}
            </span>
            {!compact && (
              <>
                <span className="text-slate-300">·</span>
                <span className="font-black text-emerald-800">
                  {categoryLabel}
                </span>
              </>
            )}
          </div>

          {!compact && (
            <span className="text-[11px] font-medium text-slate-500">
              {language === 'ur'
                ? 'روزانہ خودکار تبدیلی'
                : language === 'hi'
                  ? 'रोज़ाना अपने आप बदलती है'
                  : 'Rotates automatically every day'}
            </span>
          )}
        </div>

        {/* Action Row: Browse Days, Copy, Open Printable Calendar */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setDayOffset((d) => d - 1);
                setExpanded(false);
              }}
              aria-label={
                language === 'ur'
                  ? 'پچھلی حدیث'
                  : language === 'hi'
                    ? 'पिछली हदीस'
                    : 'Previous day Hadith'
              }
              className={`${
                compact
                  ? 'min-h-[34px] min-w-[34px] px-2 rounded-lg bg-[#F0E6D0] hover:bg-[#E5D7B8] text-[#064E3B] text-[11px]'
                  : 'min-h-[44px] min-w-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs'
              } font-black flex items-center justify-center gap-1 transition-colors cursor-pointer`}
            >
              <ChevronLeft className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
              <span className="hidden sm:inline">
                {language === 'ur' ? 'پچھلا' : language === 'hi' ? 'पिछला' : 'Prev'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDayOffset((d) => d + 1);
                setExpanded(false);
              }}
              aria-label={
                language === 'ur'
                  ? 'اگلی حدیث'
                  : language === 'hi'
                    ? 'अगली हदीस'
                    : 'Next day Hadith'
              }
              className={`${
                compact
                  ? 'min-h-[34px] min-w-[34px] px-2 rounded-lg bg-[#F0E6D0] hover:bg-[#E5D7B8] text-[#064E3B] text-[11px]'
                  : 'min-h-[44px] min-w-[44px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs'
              } font-black flex items-center justify-center gap-1 transition-colors cursor-pointer`}
            >
              <span className="hidden sm:inline">
                {language === 'ur' ? 'اگلا' : language === 'hi' ? 'अगला' : 'Next'}
              </span>
              <ChevronRight className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
            </button>

            {dayOffset !== 0 && (
              <button
                type="button"
                onClick={() => {
                  setDayOffset(0);
                  setExpanded(false);
                }}
                className={`${
                  compact
                    ? 'min-h-[34px] px-2 rounded-lg text-[11px]'
                    : 'min-h-[44px] px-3 rounded-xl text-xs'
                } bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 font-black flex items-center gap-1 transition-colors cursor-pointer`}
              >
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>
                  {language === 'ur' ? 'آج' : language === 'hi' ? 'आज' : 'Today'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className={`${
                compact
                  ? 'min-h-[34px] px-2.5 rounded-lg bg-[#F0E6D0] hover:bg-[#E5D7B8] text-[#064E3B] text-[11px]'
                  : 'min-h-[44px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs'
              } font-black flex items-center gap-1 transition-colors cursor-pointer`}
            >
              {copied ? (
                <>
                  <Check className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-emerald-700 shrink-0`} />
                  <span className="text-emerald-800">
                    {language === 'ur'
                      ? 'کاپی'
                      : language === 'hi'
                        ? 'कॉपी'
                        : 'Copied'}
                  </span>
                </>
              ) : (
                <>
                  <Copy className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`} />
                  <span>
                    {language === 'ur'
                      ? 'کاپی'
                      : language === 'hi'
                        ? 'कॉपी'
                        : 'Copy'}
                  </span>
                </>
              )}
            </button>

            {onOpenCalendar && (
              <button
                type="button"
                onClick={onOpenCalendar}
                className={`${
                  compact
                    ? 'min-h-[34px] px-2.5 rounded-lg text-[11px]'
                    : 'min-h-[44px] px-3.5 rounded-xl text-xs'
                } bg-emerald-800 hover:bg-emerald-900 text-white font-black flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap`}
              >
                <CalendarDays className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} shrink-0`} />
                <span>
                  {language === 'ur'
                    ? 'کیلنڈر'
                    : language === 'hi'
                      ? 'कैलेंडर'
                      : 'Calendar'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
