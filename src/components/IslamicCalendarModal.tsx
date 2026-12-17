import React, { useState, useMemo } from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  CalendarDays,
  Moon,
  ChevronRight,
  ChevronLeft,
  X,
  Info,
} from 'lucide-react';
import { getHijriParts } from '../lib/hijriHelper';
import {
  HIJRI_MONTHS_URDU_FULL,
  toUrduDigits,
} from '../lib/masjidCalendarEngine';

interface IslamicCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IslamicCalendarModal: React.FC<IslamicCalendarModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { language } = useMosque();

  // Navigation state: current displayed Gregorian year and month
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState<Date>(() => new Date());

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth(); // 0-11

  const handlePrevMonth = () => {
    setViewDate(new Date(viewYear, viewMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewYear, viewMonth + 1, 1));
  };

  const handleGoToday = () => {
    setViewDate(new Date());
  };

  // Localized English Gregorian month title
  const gregorianMonthTitle = useMemo(() => {
    return viewDate.toLocaleDateString(
      language === 'ur' ? 'ur-PK' : language === 'hi' ? 'hi-IN' : 'en-US',
      {
        month: 'long',
        year: 'numeric',
      }
    );
  }, [viewDate, language]);

  // Full Arabic/Islamic Hijri month banner in Urdu script (rendered in Jameel Noori Nastaleeq font)
  const hijriMonthTitle = useMemo(() => {
    const firstParts = getHijriParts(new Date(viewYear, viewMonth, 1));
    const lastParts = getHijriParts(new Date(viewYear, viewMonth + 1, 0));
    const firstMonthName =
      HIJRI_MONTHS_URDU_FULL[Math.max(0, Math.min(11, firstParts.month - 1))];
    const lastMonthName =
      HIJRI_MONTHS_URDU_FULL[Math.max(0, Math.min(11, lastParts.month - 1))];

    if (firstParts.month === lastParts.month) {
      return `${firstMonthName} ${toUrduDigits(firstParts.year)}ھ`;
    }
    return `${firstMonthName} / ${lastMonthName} ${toUrduDigits(lastParts.year)}ھ`;
  }, [viewYear, viewMonth]);

  // Generate calendar grid for viewYear and viewMonth
  const calendarGrid = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startDayOfWeek = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const days = [];

    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const parts = getHijriParts(dateObj);
      const hijriDayUrdu = toUrduDigits(parts.day);
      const hijriMonthFullUrdu =
        HIJRI_MONTHS_URDU_FULL[Math.max(0, Math.min(11, parts.month - 1))];

      const isToday =
        dateObj.getDate() === today.getDate() &&
        dateObj.getMonth() === today.getMonth() &&
        dateObj.getFullYear() === today.getFullYear();

      const isFriday = dateObj.getDay() === 5;

      days.push({
        dateObj,
        gregorianDay: day,
        hijriDayUrdu,
        hijriMonthFullUrdu,
        isToday,
        isFriday,
      });
    }

    return days;
  }, [viewYear, viewMonth, today]);

  if (!isOpen) return null;

  const weekDayNames = [
    { en: 'Sun', ur: 'اتوار', hi: 'रवि' },
    { en: 'Mon', ur: 'پیر', hi: 'सोम' },
    { en: 'Tue', ur: 'منگل', hi: 'मंगल' },
    { en: 'Wed', ur: 'بدھ', hi: 'बुध' },
    { en: 'Thu', ur: 'جمعرات', hi: 'गुरु' },
    { en: 'Fri', ur: 'جمعہ', hi: 'शुक्र' },
    { en: 'Sat', ur: 'ہفتہ', hi: 'शनि' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto no-print">
      <div className="bg-white rounded-3xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* Modal Top Header */}
        <div className="bg-linear-to-r from-emerald-950 via-slate-900 to-emerald-900 text-white px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between border-b border-emerald-800/40">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600/30 border border-emerald-400/40 flex items-center justify-center text-amber-300 shadow-md shrink-0">
              <CalendarDays className="w-6 h-6 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                <span>इस्लामी अंग्रेजी तारीख</span>
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <CalendarDays className="w-4 h-4 text-emerald-300 shrink-0" />
                <span className="text-sm sm:text-base font-bold text-emerald-100">
                  {gregorianMonthTitle}
                </span>
                <span className="text-emerald-400">•</span>
                <span
                  dir="rtl"
                  className="text-base sm:text-lg text-amber-300 font-nastaleeq font-bold leading-relaxed"
                >
                  {hijriMonthTitle}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close calendar"
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Highlighted Pichla Mahina / Agla Mahina Navigation Strip */}
        <div className="px-4 sm:px-6 py-3.5 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={handlePrevMonth}
            aria-label="पिछला महीना (Pichla Mahina)"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 border-2 border-amber-400 text-amber-950 rounded-xl text-sm font-black transition-all cursor-pointer shadow-xs"
          >
            <ChevronLeft className="w-4 h-4 text-amber-800 shrink-0" />
            <span>
              {language === 'ur'
                ? 'پچھلا مہینہ'
                : language === 'hi'
                  ? 'पिछला महीना'
                  : 'Pichla Mahina'}
            </span>
          </button>

          <button
            onClick={handleGoToday}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold transition-all cursor-pointer shadow-xs"
          >
            <Moon className="w-4 h-4 text-amber-300" />
            <span>
              {language === 'ur'
                ? 'آج پر جائیں'
                : language === 'hi'
                  ? 'आज पर जाएं'
                  : 'Today'}
            </span>
          </button>

          <button
            onClick={handleNextMonth}
            aria-label="अगला महीना (Agla Mahina)"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-500 text-emerald-950 rounded-xl text-sm font-black transition-all cursor-pointer shadow-xs"
          >
            <span>
              {language === 'ur'
                ? 'اگلا مہینہ'
                : language === 'hi'
                  ? 'अगला महीना'
                  : 'Agla Mahina'}
            </span>
            <ChevronRight className="w-4 h-4 text-emerald-800 shrink-0" />
          </button>
        </div>

        {/* Calendar Body Grid */}
        <div className="p-3 sm:p-6">
          {/* Weekday Names Header */}
          <div dir="ltr" className="masjid-cal-grid-7 grid grid-cols-7 gap-1.5 sm:gap-2 mb-2 text-center">
            {weekDayNames.map((w, idx) => (
              <div
                key={idx}
                className={`masjid-cal-cell py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-lg truncate ${
                  idx === 5
                    ? 'bg-emerald-100/80 text-emerald-900 font-black'
                    : idx === 0
                      ? 'bg-rose-50 text-rose-800'
                      : 'text-slate-700 bg-slate-100/80'
                }`}
              >
                <span className={language === 'ur' ? 'font-nastaleeq text-sm sm:text-base' : ''}>
                  {language === 'ur' ? w.ur : language === 'hi' ? w.hi : w.en}
                </span>
              </div>
            ))}
          </div>

          {/* Days Cells Grid */}
          <div dir="ltr" className="masjid-cal-grid-7 grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarGrid.map((dayItem, idx) => {
              if (!dayItem) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="masjid-cal-cell min-h-16 sm:min-h-24 rounded-xl sm:rounded-2xl bg-slate-50/40 border border-dashed border-slate-200/50"
                  />
                );
              }

              return (
                <div
                  key={`day-${dayItem.gregorianDay}`}
                  className={`masjid-cal-cell min-h-16 sm:min-h-24 p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border transition-all flex flex-col justify-between relative ${
                    dayItem.isToday
                      ? 'bg-emerald-50 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                      : dayItem.isFriday
                        ? 'bg-amber-50/50 border-amber-200 hover:bg-amber-50'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  {/* Top: Enlarged English Gregorian Day */}
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-base sm:text-lg font-mono font-black ${
                        dayItem.isToday
                          ? 'text-emerald-900 bg-emerald-200 px-1.5 py-0.5 rounded-md'
                          : dayItem.isFriday
                            ? 'text-emerald-800'
                            : 'text-slate-800'
                      }`}
                    >
                      {dayItem.gregorianDay}
                    </span>

                    {dayItem.isToday && (
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping" />
                    )}
                  </div>

                  {/* Bottom: Enlarged Hijri Day & Full Arabic Month Name in Jameel Noori Nastaleeq */}
                  <div className="text-end" dir="rtl">
                    <div
                      className={`text-lg sm:text-xl font-nastaleeq font-bold leading-snug ${
                        dayItem.isToday
                          ? 'text-emerald-900'
                          : dayItem.isFriday
                            ? 'text-amber-800'
                            : 'text-amber-950'
                      }`}
                    >
                      {dayItem.hijriDayUrdu}
                    </div>
                    <span className="text-xs sm:text-sm text-slate-700 font-nastaleeq font-semibold block leading-snug truncate">
                      {dayItem.hijriMonthFullUrdu}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer Notes */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {language === 'ur'
                ? 'تاریخیں ام القریٰ تقویم کے مطابق خودکار ترتیب پاتی ہیں۔ چاند کی رویت کے لحاظ سے 1 دن کا فرق ممکن ہے۔'
                : language === 'hi'
                  ? 'हिजरी तारीख़ें उम्मुल क़ुरा कैलेंडर के अनुसार हैं। चांद के अनुसार 1 दिन का अंतर संभव है।'
                  : 'Calculated via Umm al-Qura standard. ±1 day variation possible based on moonsighting.'}
            </span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold transition-all cursor-pointer"
          >
            {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
