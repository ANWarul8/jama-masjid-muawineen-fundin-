import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  Loader2,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { Coordinates, PrayerTimeOffsets } from '../lib/prayerTimes';
import {
  MosqueNamesByLang,
  buildAnnualTimetableMonth,
  formatDisplayLocation,
  getAnnualTimetableCopy,
  resolveLocalizedMosqueName,
} from '../lib/annualTimetablePdf';

interface AnnualTimetablePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  year: number;
  onChangeYear: (year: number) => void;
  pdfLang: Language;
  onChangePdfLang: (lang: Language) => void;
  coords: Coordinates;
  offsets: PrayerTimeOffsets;
  mosqueNames: MosqueNamesByLang;
  downloadingPdf: boolean;
  downloadProgress: { current: number; total: number; label: string } | null;
  onDownloadPdf: () => void;
}

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'ur', label: 'اردو' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
];

export const AnnualTimetablePreviewModal: React.FC<AnnualTimetablePreviewModalProps> = ({
  isOpen,
  onClose,
  year,
  onChangeYear,
  pdfLang,
  onChangePdfLang,
  coords,
  offsets,
  mosqueNames,
  downloadingPdf,
  downloadProgress,
  onDownloadPdf,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<number>(() => new Date().getMonth());
  const monthButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const currentYear = new Date().getFullYear();
  const copy = useMemo(() => getAnnualTimetableCopy(pdfLang), [pdfLang]);
  const isUrdu = pdfLang === 'ur';
  const isHindi = pdfLang === 'hi';

  const mosqueName = useMemo(
    () => resolveLocalizedMosqueName(mosqueNames, pdfLang),
    [mosqueNames, pdfLang]
  );

  const displayPlace = useMemo(
    () => formatDisplayLocation(coords, pdfLang),
    [coords, pdfLang]
  );

  const monthData = useMemo(
    () =>
      buildAnnualTimetableMonth({
        year,
        monthIndex: selectedMonth,
        coords,
        offsets,
        language: pdfLang,
      }),
    [year, selectedMonth, coords, offsets, pdfLang]
  );

  // Lock background scrolling and handle Escape / Arrow keys while preview is open
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setSelectedMonth((prev) =>
          isUrdu ? (prev + 11) % 12 : (prev + 1) % 12
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedMonth((prev) =>
          isUrdu ? (prev + 1) % 12 : (prev + 11) % 12
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, isUrdu]);

  // Keep active month button scrolled into view inside horizontal month strip
  useEffect(() => {
    if (!isOpen) return;
    const btn = monthButtonRefs.current[selectedMonth];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [selectedMonth, isOpen, pdfLang]);

  if (!isOpen) return null;

  const coordText = `${coords.latitude.toFixed(3)}°N, ${coords.longitude.toFixed(3)}°E`;

  const goPrevMonth = () => setSelectedMonth((prev) => (prev + 11) % 12);
  const goNextMonth = () => setSelectedMonth((prev) => (prev + 1) % 12);

  const downloadLabel = downloadingPdf
    ? downloadProgress?.label ||
      (isUrdu
        ? 'پی ڈی ایف تیار ہو رہی ہے...'
        : isHindi
          ? 'पीडीएफ तैयार हो रही है...'
          : 'Generating 12-Month PDF...')
    : isUrdu
      ? `مکمل ${year} پی ڈی ایف ڈاؤن لوڈ کریں`
      : isHindi
        ? `पूरा ${year} PDF डाउनलोड करें`
        : `Download ${year} PDF`;

  const previewHeading = isUrdu
    ? 'سالانہ ٹائم ٹیبل پیش نظارہ'
    : isHindi
      ? 'सालाना टाइमटेबल प्रीव्यू'
      : 'Annual Timetable Preview';

  const closeLabel = isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Close';

  const modalContent = (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={previewHeading}
      dir={copy.dir}
      data-timetable-lang={pdfLang}
    >
      {/* Top Compact Sticky Control Bar */}
      <div className="shrink-0 bg-slate-900 border-b border-slate-800 px-3 sm:px-6 py-2.5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Title & Close on mobile */}
          <div className="flex items-center justify-between gap-3 w-full sm:w-auto min-w-0">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-white truncate">
                {previewHeading}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {mosqueName} · {displayPlace}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="sm:hidden min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Language Switcher + Year Toggle + Download + Close */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            {/* Quick Language Switcher */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-slate-800 border border-slate-700"
              role="group"
              aria-label="Timetable language"
            >
              {LANG_OPTIONS.map((opt) => {
                const active = pdfLang === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangePdfLang(opt.code)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {/* Year Switcher */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-slate-800 border border-slate-700"
              role="group"
              aria-label="Timetable year"
            >
              {[currentYear, currentYear + 1].map((yr) => {
                const active = year === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => onChangeYear(yr)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-mono font-bold tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>

            {/* Desktop Download Button */}
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={onDownloadPdf}
              className="hidden sm:inline-flex min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-65 text-white text-xs font-black items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <FileDown className="w-4 h-4 shrink-0" />
              )}
              <span>{downloadLabel}</span>
            </button>

            {/* Desktop Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="hidden sm:inline-flex min-h-[42px] min-w-[42px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Month Switcher Bar */}
      <div className="shrink-0 bg-slate-900/95 border-b border-slate-800 px-3 sm:px-6 py-2">
        <div className="max-w-5xl mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label={isUrdu ? 'پچھلا مہینہ' : isHindi ? 'पिछला महीना' : 'Previous month'}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {isUrdu ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          <div className="flex-1 overflow-x-auto flex items-center gap-1.5 py-0.5 no-scrollbar">
            {copy.months.map((mName, idx) => {
              const active = idx === selectedMonth;
              return (
                <button
                  key={idx}
                  ref={(el) => {
                    monthButtonRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => setSelectedMonth(idx)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-500'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700/80'
                  }`}
                >
                  {mName}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNextMonth}
            aria-label={isUrdu ? 'اگلا مہینہ' : isHindi ? 'अगला महीना' : 'Next month'}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {isUrdu ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Download Progress Bar (when exporting 12-month PDF) */}
      {downloadingPdf && downloadProgress && (
        <div className="shrink-0 bg-emerald-950 border-b border-emerald-800/80 px-4 py-2">
          <div className="max-w-4xl mx-auto space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-200">
              <span>{downloadProgress.label}</span>
              <span className="font-mono tabular-nums" dir="ltr">
                {Math.round((downloadProgress.current / downloadProgress.total) * 100)}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-emerald-900 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-200"
                style={{
                  width: `${Math.round((downloadProgress.current / downloadProgress.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Scrollable A4 Paper Preview Area */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 sm:pb-8">
        <div className="max-w-[820px] mx-auto bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 sm:p-7 space-y-4">
            {/* Formatted A4 Sheet Header Banner (Matches PDF 1:1) */}
            <div className="rounded-xl bg-emerald-950 text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3
                  className={`font-black text-white leading-snug ${
                    isUrdu ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                  }`}
                >
                  {mosqueName} — {copy.title} ({year})
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-emerald-200">
                  <span>
                    {copy.locationLabel}:{' '}
                    <strong className="text-white">{displayPlace}</strong>
                  </span>
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                  <span
                    className="font-mono text-[11px] tabular-nums text-emerald-100"
                    dir="ltr"
                  >
                    {coordText}
                  </span>
                  <span aria-hidden="true" className="opacity-50">
                    ·
                  </span>
                  <span>{copy.standardLabel}</span>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-900/90 border border-emerald-600/60 px-4 py-2 text-center shrink-0">
                <div
                  className={`font-black text-white leading-tight whitespace-nowrap ${
                    isUrdu ? 'text-xl' : 'text-lg'
                  }`}
                >
                  {monthData.monthName}
                </div>
                <div
                  className="font-mono text-xs font-bold text-emerald-300 tabular-nums mt-0.5"
                  dir="ltr"
                >
                  {year}
                </div>
              </div>
            </div>

            {/* Formatted 8-Column Prayer Schedule Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-300">
              <table className="w-full border-collapse min-w-[640px] text-center">
                <thead>
                  <tr className="bg-emerald-700 text-white">
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.date}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.day}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.fajr}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.sunrise}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.dhuhr}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.asr}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.maghrib}
                    </th>
                    <th className="py-2.5 px-2 border border-emerald-800 text-xs sm:text-sm font-bold whitespace-nowrap">
                      {copy.columns.isha}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {monthData.rows.map((row, idx) => (
                    <tr
                      key={row.day}
                      className={
                        row.isFriday
                          ? 'bg-emerald-50 text-emerald-950 font-bold'
                          : idx % 2 === 1
                            ? 'bg-slate-50 text-slate-900'
                            : 'bg-white text-slate-900'
                      }
                    >
                      <td
                        className={`py-2 px-2 border whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-black'
                            : 'border-slate-200 font-semibold'
                        } ${isUrdu ? 'text-sm' : 'text-xs'}`}
                      >
                        {row.dateLabel}
                      </td>
                      <td
                        className={`py-2 px-2 border whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-black text-emerald-900'
                            : 'border-slate-200 font-semibold'
                        } ${isUrdu ? 'text-sm' : 'text-xs'}`}
                      >
                        {row.weekdayLabel}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-2 border font-mono text-xs tabular-nums whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-bold'
                            : 'border-slate-200 font-semibold'
                        }`}
                      >
                        {row.fajr}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-2 border font-mono text-xs tabular-nums whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 text-emerald-800 font-bold'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {row.sunrise}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-2 border font-mono text-xs tabular-nums whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-bold'
                            : 'border-slate-200 font-semibold'
                        }`}
                      >
                        {row.dhuhr}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-2 border font-mono text-xs tabular-nums whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-bold'
                            : 'border-slate-200 font-semibold'
                        }`}
                      >
                        {row.asr}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-2 border font-mono text-xs tabular-nums whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-bold'
                            : 'border-slate-200 font-semibold'
                        }`}
                      >
                        {row.maghrib}
                      </td>
                      <td
                        dir="ltr"
                        className={`py-2 px-2 border font-mono text-xs tabular-nums whitespace-nowrap ${
                          row.isFriday
                            ? 'border-emerald-200 font-bold'
                            : 'border-slate-200 font-semibold'
                        }`}
                      >
                        {row.isha}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Formatted A4 Sheet Footer */}
            <div className="pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-bold text-emerald-800">
                {copy.pageOf(selectedMonth + 1, 12)}
              </span>
              <span>{copy.footerAlertNote}</span>
              <span className="font-semibold text-slate-900">{displayPlace}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar (Thumb-Zone Ergonomics) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 p-3">
        <button
          type="button"
          disabled={downloadingPdf}
          onClick={onDownloadPdf}
          className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-65 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {downloadingPdf ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <FileDown className="w-4 h-4 shrink-0" />
          )}
          <span className="truncate">{downloadLabel}</span>
        </button>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
