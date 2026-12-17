import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Moon,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import {
  CalendarDayCell,
  CalendarMonthGrid,
  GREGORIAN_MONTHS_EN,
  GREGORIAN_MONTHS_HI,
  MoonOffset,
  WEEKDAYS_EN,
  WEEKDAYS_HI,
  buildCalendarMonth,
  loadSavedMoonOffset,
  saveMoonOffset,
} from '../lib/masjidCalendarEngine';

const MOON_OFFSETS: MoonOffset[] = [-2, -1, 0, 1, 2];

function formatPrayerTimeValue(value?: string | null): string {
  if (!value || !value.trim()) return '--:--';
  return value.trim();
}

interface CalendarSheetProps {
  grid: CalendarMonthGrid;
  sheetId?: string;
  sheetClassName?: string;
  mosqueTitle: string;
  isUrdu: boolean;
  isHindi: boolean;
  moonOffset: MoonOffset;
  weekdayLabels: readonly string[];
  prayerTimesList: Array<{ key: string; label: string; time: string }>;
  locationLabel: string;
  selectedIsoDate: string | null;
  onSelectDate?: (isoDate: string) => void;
}

const CalendarMonthSheet: React.FC<CalendarSheetProps> = ({
  grid,
  sheetId,
  sheetClassName = '',
  mosqueTitle,
  isUrdu,
  isHindi,
  moonOffset,
  weekdayLabels,
  prayerTimesList,
  locationLabel,
  selectedIsoDate,
  onSelectDate,
}) => {
  const isSixRowMonth = grid.cells.length > 35;

  return (
    <article
      id={sheetId}
      data-rows={isSixRowMonth ? '6' : '5'}
      className={`rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden print:rounded-none print:border-slate-300 print:shadow-none ${sheetClassName}`}
    >
      {/* 1. Print-Only Full Mosque Banner (kept full-size for A4/12-Page prints; compact bar shown on screen so dates appear immediately) */}
      <div className="cal-print-header hidden print:flex bg-emerald-950 text-white px-4 sm:px-6 py-4 sm:py-5 flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden border border-emerald-500/50 bg-white shrink-0">
            <img
              src="/icon.svg"
              alt="Jama Masjid Dahrpur"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-3xl font-black tracking-tight text-white leading-tight truncate">
              {mosqueTitle}
            </h2>
            <p className="text-sm sm:text-lg text-amber-300 font-black mt-0.5 leading-snug">
              इस्लामी अंग्रेजी तारीख
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="inline-flex items-center gap-2 text-xl sm:text-3xl font-black text-white leading-tight tabular-nums">
            <CalendarDays className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300 shrink-0" />
            <span>{grid.gregorianMonthLabel}</span>
          </div>
          <div
            dir="rtl"
            className="font-nastaleeq text-xl sm:text-2xl font-bold text-emerald-300 mt-1.5 leading-snug"
          >
            {grid.hijriUrduSpanLabel}
          </div>
          {moonOffset !== 0 && (
            <div className="text-xs font-mono text-emerald-200/85 mt-1 tabular-nums">
              {isHindi
                ? `चाँद एडजस्ट: ${moonOffset > 0 ? `+${moonOffset}` : moonOffset} दिन`
                : `Moon offset: ${moonOffset > 0 ? `+${moonOffset}` : moonOffset}d`}
            </div>
          )}
        </div>
      </div>

      {/* Screen-Only Slim Dual Month Strip (Single compact row so the 7-column calendar dates sit immediately above the fold) */}
      <div className="no-print bg-emerald-950 text-white px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <CalendarDays className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="text-sm sm:text-base font-black text-white tabular-nums truncate">
            {grid.gregorianMonthLabel}
          </span>
        </div>
        <div
          dir="rtl"
          className="font-nastaleeq text-sm sm:text-lg font-bold text-emerald-200 leading-normal truncate"
        >
          {grid.hijriUrduSpanLabel}
        </div>
      </div>

      {/* 3. Weekday Header Row (Strict 7-column grid, always LTR Sun–Sat) */}
      <div dir="ltr" className="masjid-cal-grid-7 grid grid-cols-7 border-b border-slate-200 bg-slate-100/90">
        {weekdayLabels.map((dayLabel, idx) => {
          const isFri = idx === 5;
          const isSun = idx === 0;
          return (
            <div
              key={dayLabel}
              className={`masjid-cal-cell py-2 px-0.5 sm:px-1 text-center text-[11px] sm:text-sm font-black tracking-wide border-r last:border-r-0 border-slate-200 truncate ${
                isFri
                  ? 'bg-emerald-100/90 text-emerald-950'
                  : isSun
                    ? 'text-rose-700'
                    : 'text-slate-800'
              }`}
            >
              {dayLabel}
            </div>
          );
        })}
      </div>

      {/* 4. Unbreakable 7-Column Calendar Date Grid */}
      <div dir="ltr" className="cal-print-grid masjid-cal-grid-7 grid grid-cols-7 bg-white">
        {grid.cells.map((cell) => {
          const hasIslamic = cell.holidays.some((h) => h.kind === 'islamic');
          const hasIndian = cell.holidays.some((h) => h.kind === 'indian');
          const isSelected = Boolean(onSelectDate && selectedIsoDate === cell.isoDate);

          let bgClass = 'bg-white';
          if (!cell.isCurrentMonth) {
            bgClass = 'bg-slate-50/70';
          } else if (hasIslamic) {
            bgClass = 'bg-emerald-50/90';
          } else if (hasIndian) {
            bgClass = 'bg-amber-50/85';
          } else if (cell.isFriday) {
            bgClass = 'bg-emerald-50/35';
          }

          return (
            <button
              key={cell.isoDate}
              type="button"
              onClick={onSelectDate ? () => onSelectDate(cell.isoDate) : undefined}
              className={`cal-print-cell masjid-cal-cell relative text-left align-top border-b border-r border-slate-200 p-1 sm:p-2 min-h-[68px] sm:min-h-[108px] flex flex-col justify-between transition-colors ${
                onSelectDate ? 'cursor-pointer' : 'cursor-default'
              } ${bgClass} ${
                isSelected
                  ? 'ring-2 ring-inset ring-emerald-700 z-10'
                  : onSelectDate
                    ? 'hover:bg-slate-50'
                    : ''
              }`}
            >
              {/* Top Row: Gregorian Date (Left) + Hijri Day & Month (Right) */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-0.5 sm:gap-1 w-full min-w-0">
                <span
                  className={`cal-greg-num inline-flex items-center justify-center font-mono font-black tabular-nums leading-none shrink-0 ${
                    cell.isToday
                      ? 'w-6 h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-emerald-800 text-white text-xs sm:text-base print:bg-emerald-900 print:text-white'
                      : !cell.isCurrentMonth
                        ? 'text-xs sm:text-base text-slate-400'
                        : cell.isSunday
                          ? 'text-sm sm:text-xl text-rose-700'
                          : cell.isFriday
                            ? 'text-sm sm:text-xl text-emerald-900'
                            : 'text-sm sm:text-xl text-slate-900'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                <div
                  dir="rtl"
                  className={`cal-hijri-block font-nastaleeq text-right leading-none min-w-0 overflow-hidden ${
                    !cell.isCurrentMonth
                      ? 'text-slate-400'
                      : hasIslamic
                        ? 'text-emerald-950'
                        : 'text-emerald-800'
                  }`}
                >
                  <span className="font-nastaleeq font-bold text-xs sm:text-lg leading-none block">
                    {cell.hijri.urduDay}
                  </span>
                  <span className="font-nastaleeq text-[10px] sm:text-[13px] font-bold leading-snug block truncate mt-0.5">
                    {cell.hijri.urduMonthFull}
                  </span>
                </div>
              </div>

              {/* Bottom Row: Compact Festival / Holiday Labels */}
              {cell.holidays.length > 0 && (
                <div className="mt-1 space-y-0.5 w-full overflow-hidden">
                  {cell.holidays.map((holiday) => {
                    const isIsl = holiday.kind === 'islamic';
                    const shortLabel = isHindi ? holiday.shortHi : holiday.shortEn;
                    return (
                      <div
                        key={holiday.id}
                        title={isHindi ? holiday.nameHi : holiday.nameEn}
                        className={`cal-event-tag text-[9px] sm:text-xs font-black leading-tight px-1 sm:px-1.5 py-0.5 rounded truncate ${
                          isIsl
                            ? 'bg-emerald-700 text-white'
                            : 'bg-amber-600 text-white'
                        }`}
                      >
                        {shortLabel}
                      </div>
                    );
                  })}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend Bar (Cleanly below the 7-column calendar grid so calendar dates open first) */}
      <div className="cal-print-legend px-3 sm:px-6 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-slate-700">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 text-emerald-900">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block shrink-0" />
            {isUrdu
              ? 'اسلامی تہوار'
              : isHindi
                ? 'इस्लामिक त्योहार'
                : 'Islamic Festival'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-900">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block shrink-0" />
            {isUrdu
              ? 'ہندوستانی تعطیلات'
              : isHindi
                ? 'भारतीय अवकाश'
                : 'Indian Holiday'}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-100 border border-emerald-400 inline-block shrink-0" />
            {isUrdu
              ? 'جمعہ مبارک'
              : isHindi
                ? 'जुमा (शुक्रवार)'
                : "Jumu'ah"}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-950">
          <CalendarDays className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>इस्लामी अंग्रेजी तारीख</span>
        </span>
      </div>

      {/* 5. Monthly Islamic Festivals & Indian Holidays Summary Strip */}
      <div className="cal-print-events px-4 sm:px-6 py-3.5 bg-slate-50/70 border-b border-slate-200">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-slate-900 mb-2.5">
          <CalendarDays className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            {isUrdu
              ? 'اس ماہ کے اہم اسلامی تہوار اور ہندوستانی تعطیلات'
              : isHindi
                ? 'इस महीने के प्रमुख इस्लामिक त्योहार व भारतीय अवकाश'
                : 'Key Islamic Festivals & Indian Holidays This Month'}
          </span>
        </div>

        {grid.events.length === 0 ? (
          <p className="text-sm text-slate-500 font-medium">
            {isUrdu
              ? 'اس مہینے میں کوئی بڑا تہوار یا عام تعطیل درج نہیں ہے۔'
              : isHindi
                ? 'इस महीने में कोई प्रमुख त्योहार या राष्ट्रीय अवकाश नहीं है।'
                : 'No major listed Islamic festivals or Indian holidays this month.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2">
            {grid.events.map((ev) => {
              const isIsl = ev.holiday.kind === 'islamic';
              const fullName = isHindi ? ev.holiday.nameHi : ev.holiday.nameEn;
              return (
                <div
                  key={`${ev.isoDate}-${ev.holiday.id}`}
                  className="flex items-baseline gap-1.5 text-xs sm:text-sm leading-snug"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-xs shrink-0 translate-y-[0.5px] ${
                      isIsl ? 'bg-emerald-700' : 'bg-amber-600'
                    }`}
                  />
                  <span className="font-mono font-black text-slate-900 tabular-nums shrink-0">
                    {ev.gregorianDay} {ev.gregorianMonthShort}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span
                    dir="rtl"
                    className="font-nastaleeq font-bold text-base text-emerald-800 shrink-0 leading-none"
                  >
                    {ev.hijriUrduLabel}
                  </span>
                  <span className="text-slate-400">—</span>
                  <span className="font-bold text-slate-800 truncate">
                    {fullName}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. Jama Masjid Dahrpur Daily Prayer Timings Footer */}
      <div className="cal-print-footer px-4 sm:px-6 py-3.5 bg-emerald-950 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2 text-sm font-black text-emerald-200">
            <Clock className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? `${mosqueTitle} — روزانہ اوقاتِ نماز`
                : isHindi
                  ? `${mosqueTitle} — दैनिक नमाज़ समय`
                  : `${mosqueTitle} — Daily Prayer Timings`}
            </span>
          </div>
          <span className="text-xs sm:text-sm font-medium text-emerald-300/90 truncate">
            {locationLabel}
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {prayerTimesList.map((p) => (
            <div
              key={p.key}
              className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-center"
            >
              <div className="text-xs font-bold text-emerald-200">{p.label}</div>
              <div className="text-sm sm:text-base font-mono font-black text-white tabular-nums mt-0.5">
                {p.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
};

export const PrintableMasjidCalendar: React.FC = () => {
  const { language } = useMosque();
  const { prayerData, coords } = usePrayerAlerts();

  const now = useMemo(() => new Date(), []);
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth());
  const [moonOffset, setMoonOffset] = useState<MoonOffset>(() =>
    loadSavedMoonOffset()
  );
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(null);
  const [renderFullYearForPrint, setRenderFullYearForPrint] = useState<boolean>(false);

  const isHindi = language === 'hi';
  const isUrdu = language === 'ur';

  const calendarGrid = useMemo(
    () => buildCalendarMonth(selectedYear, selectedMonth, language, moonOffset),
    [selectedYear, selectedMonth, language, moonOffset]
  );

  // Build all 12 months of selectedYear lazily when Full-Year Print (12 pages) is requested
  const fullYearGrids = useMemo(() => {
    if (!renderFullYearForPrint) return [];
    return Array.from({ length: 12 }, (_, mIdx) =>
      buildCalendarMonth(selectedYear, mIdx, language, moonOffset)
    );
  }, [renderFullYearForPrint, selectedYear, language, moonOffset]);

  // Clean up print mode body classes & 12-month print DOM once print dialog closes
  useEffect(() => {
    const cleanup = () => {
      document.body.classList.remove('is-printing-calendar');
      document.body.classList.remove('is-printing-full-year');
      setRenderFullYearForPrint(false);
    };
    window.addEventListener('afterprint', cleanup);
    return () => {
      window.removeEventListener('afterprint', cleanup);
      cleanup();
    };
  }, []);

  // Once all 12 months are committed to the DOM, trigger browser print cleanly
  useEffect(() => {
    if (!renderFullYearForPrint) return;
    let timerId: number | null = null;
    const rafId = window.requestAnimationFrame(() => {
      timerId = window.setTimeout(() => {
        window.print();
      }, 160);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [renderFullYearForPrint]);

  const handleMoonOffsetChange = (nextOffset: MoonOffset) => {
    setMoonOffset(nextOffset);
    saveMoonOffset(nextOffset);
  };

  const handlePrevMonth = () => {
    setSelectedIsoDate(null);
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedIsoDate(null);
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    const today = new Date();
    setSelectedYear(today.getFullYear());
    setSelectedMonth(today.getMonth());
    setSelectedIsoDate(null);
  };

  const handlePrintMonth = () => {
    setRenderFullYearForPrint(false);
    document.body.classList.remove('is-printing-full-year');
    document.body.classList.add('is-printing-calendar');
    window.setTimeout(() => {
      window.print();
    }, 60);
  };

  const handlePrintFullYear = () => {
    document.body.classList.add('is-printing-calendar');
    document.body.classList.add('is-printing-full-year');
    setRenderFullYearForPrint(true);
  };

  const selectedDayCell: CalendarDayCell | null = useMemo(() => {
    if (!selectedIsoDate) return null;
    return (
      calendarGrid.cells.find((c) => c.isoDate === selectedIsoDate) ?? null
    );
  }, [calendarGrid.cells, selectedIsoDate]);

  const monthNames = isHindi ? GREGORIAN_MONTHS_HI : GREGORIAN_MONTHS_EN;
  const weekdayLabels = isHindi ? WEEKDAYS_HI : WEEKDAYS_EN;
  const yearOptions = useMemo(() => {
    const base = now.getFullYear();
    return [base - 2, base - 1, base, base + 1, base + 2, base + 3];
  }, [now]);

  const isViewingCurrentMonth =
    selectedYear === now.getFullYear() && selectedMonth === now.getMonth();

  const mosqueTitle = isUrdu
    ? 'جامع مسجد ڈہرپور'
    : isHindi
      ? 'जामा मस्जिद डहरपुर'
      : 'Jama Masjid Dahrpur';

  const locationLabel = (coords?.locationName || 'Dahrpur, India').replace(/^📍\s*/, '');

  const prayerTimesList = [
    {
      key: 'fajr',
      label: isUrdu ? 'فجر' : isHindi ? 'फ़ज्र' : 'Fajr',
      time: formatPrayerTimeValue(prayerData?.fajr),
    },
    {
      key: 'sunrise',
      label: isUrdu ? 'طلوع' : isHindi ? 'सूर्योदय' : 'Sunrise',
      time: formatPrayerTimeValue(prayerData?.sunrise),
    },
    {
      key: 'dhuhr',
      label: isUrdu ? 'ظہر' : isHindi ? 'ज़ुहर' : 'Dhuhr',
      time: formatPrayerTimeValue(prayerData?.dhuhr),
    },
    {
      key: 'asr',
      label: isUrdu ? 'عصر' : isHindi ? 'अस्र' : 'Asr',
      time: formatPrayerTimeValue(prayerData?.asr),
    },
    {
      key: 'maghrib',
      label: isUrdu ? 'مغرب' : isHindi ? 'मग़रिब' : 'Maghrib',
      time: formatPrayerTimeValue(prayerData?.maghrib),
    },
    {
      key: 'isha',
      label: isUrdu ? 'عشاء' : isHindi ? 'इशा' : 'Isha',
      time: formatPrayerTimeValue(prayerData?.isha),
    },
  ];

  return (
    <div className="space-y-3 max-w-6xl mx-auto">
      {/* Compact Sticky Month Navigation Strip (Pinned cleanly above the calendar grid so opening Calendar shows dates immediately) */}
      <div className="no-print sticky top-14 z-20 rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200 px-2.5 sm:px-3.5 py-2 shadow-sm">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="पिछला महीना (Pichla Mahina)"
            className="min-h-[42px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400 text-xs sm:text-sm font-black flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? 'پچھلا'
                : isHindi
                  ? 'पिछला'
                  : 'Prev'}
            </span>
          </button>

          <div className="flex items-center justify-center gap-1.5 min-w-0 flex-1">
            <select
              aria-label={isHindi ? 'महीना चुनें' : 'Select Month'}
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(Number(e.target.value));
                setSelectedIsoDate(null);
              }}
              className="min-h-[42px] max-w-[140px] sm:max-w-none px-2 sm:px-3 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer truncate"
            >
              {monthNames.map((name, idx) => (
                <option key={name} value={idx}>
                  {name}
                </option>
              ))}
            </select>

            <select
              aria-label={isHindi ? 'साल चुनें' : 'Select Year'}
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(Number(e.target.value));
                setSelectedIsoDate(null);
              }}
              className="min-h-[42px] px-2 sm:px-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs sm:text-sm font-mono font-black text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer shrink-0"
            >
              {yearOptions.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            {!isViewingCurrentMonth && (
              <button
                type="button"
                onClick={handleJumpToday}
                title={isUrdu ? 'آج' : isHindi ? 'आज' : 'Today'}
                className="min-h-[42px] px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">{isUrdu ? 'آج' : isHindi ? 'आज' : 'Today'}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="अगला महीना (Agla Mahina)"
            className="min-h-[42px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white border border-emerald-800 text-xs sm:text-sm font-black flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
          >
            <span>
              {isUrdu
                ? 'اگلا'
                : isHindi
                  ? 'अगला'
                  : 'Next'}
            </span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Primary Interactive Single-Month Sheet (Immediately visible above the fold; Prints on 1 A4 page during Monthly Print) */}
      <CalendarMonthSheet
        sheetId="printable-masjid-calendar"
        grid={calendarGrid}
        mosqueTitle={mosqueTitle}
        isUrdu={isUrdu}
        isHindi={isHindi}
        moonOffset={moonOffset}
        weekdayLabels={weekdayLabels}
        prayerTimesList={prayerTimesList}
        locationLabel={locationLabel}
        selectedIsoDate={selectedIsoDate}
        onSelectDate={(iso) =>
          setSelectedIsoDate((prev) => (prev === iso ? null : iso))
        }
      />

      {/* Secondary Controls Below Calendar: Print Actions & Moon-Sighting Offset */}
      <div className="no-print rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 font-bold">
            <Moon className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {isUrdu
                ? 'چاند کے مطابق ہجری تاریخ ایڈجسٹ کریں:'
                : isHindi
                  ? 'चाँद के अनुसार हिजरी तारीख़ एडजस्ट करें:'
                  : 'Moon-Sighting Hijri Adjustment:'}
            </span>
          </div>

          <div
            role="group"
            aria-label={isHindi ? 'चाँद एडजस्ट' : 'Moon Sighting Offset'}
            className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-1"
          >
            {MOON_OFFSETS.map((val) => {
              const active = moonOffset === val;
              const label =
                val === 0
                  ? isHindi
                    ? '0 (सामान्य)'
                    : '0'
                  : val > 0
                    ? `+${val}`
                    : `${val}`;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleMoonOffsetChange(val)}
                  className={`min-h-[38px] min-w-[40px] px-2.5 rounded-lg text-xs sm:text-sm font-mono font-black tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-800 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePrintMonth}
            className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 shrink-0 text-emerald-800" />
            <span>
              {isUrdu
                ? 'یہ مہینہ پرنٹ (1 صفحہ)'
                : isHindi
                  ? 'यह महीना प्रिंट (1 पेज)'
                  : 'Print Month (1 Page)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintFullYear}
            className="min-h-[44px] flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4 shrink-0 text-amber-300" />
            <span>
              {isUrdu
                ? `پورا سال ${selectedYear} پرنٹ (12 صفحات)`
                : isHindi
                  ? `पूरा साल ${selectedYear} प्रिंट करें (12 पेज)`
                  : `Print Full Year ${selectedYear} (12 Pages)`}
            </span>
          </button>
        </div>
      </div>

      {/* Full-Year 12-Page Print Stack (Hidden on screen, printed 1 month per A4 page when Full-Year Print is active) */}
      {renderFullYearForPrint && fullYearGrids.length === 12 && (
        <div
          id="printable-masjid-year-calendar"
          className="hidden print:block"
        >
          {fullYearGrids.map((monthGrid) => (
            <CalendarMonthSheet
              key={`${monthGrid.year}-${monthGrid.monthIndex}`}
              sheetClassName="cal-year-print-sheet"
              grid={monthGrid}
              mosqueTitle={mosqueTitle}
              isUrdu={isUrdu}
              isHindi={isHindi}
              moonOffset={moonOffset}
              weekdayLabels={weekdayLabels}
              prayerTimesList={prayerTimesList}
              locationLabel={locationLabel}
              selectedIsoDate={null}
            />
          ))}
        </div>
      )}

      {/* Interactive Day Details Strip (Screen-only with Calendar Icon next to Date) */}
      {selectedDayCell && (
        <div className="no-print rounded-2xl bg-white border border-emerald-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="text-base sm:text-lg font-black text-slate-900 tabular-nums flex flex-wrap items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>
                {selectedDayCell.dayNumber}{' '}
                {monthNames[selectedDayCell.date.getMonth()]}{' '}
                {selectedDayCell.date.getFullYear()}
              </span>
              <span className="text-slate-400 font-normal">·</span>
              <span
                dir="rtl"
                className="font-nastaleeq text-xl sm:text-2xl text-emerald-800 font-bold"
              >
                {selectedDayCell.hijri.urduDay} {selectedDayCell.hijri.urduMonthFull}{' '}
                {selectedDayCell.hijri.urduYear} ہجری
              </span>
            </div>
            {selectedDayCell.holidays.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-bold">
                {selectedDayCell.holidays.map((h) => (
                  <span
                    key={h.id}
                    className={
                      h.kind === 'islamic'
                        ? 'text-emerald-800'
                        : 'text-amber-800'
                    }
                  >
                    • {isHindi ? h.nameHi : h.nameEn}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                {selectedDayCell.isFriday
                  ? isHindi
                    ? 'जुमा मुबारक'
                    : "Jumu'ah Mubarak"
                  : isHindi
                    ? 'सामान्य कार्यदिवस'
                    : 'Regular day'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSelectedIsoDate(null)}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-black cursor-pointer"
          >
            {isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      )}
    </div>
  );
};
