import React, { useEffect, useRef, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FolderType, Language } from '../types';
import { TabType } from './Navigation';
import { IslamicCalendarModal } from './IslamicCalendarModal';
import { ArrowLeft, KeyRound, Menu, Clock, CalendarDays, Globe, Check, ChevronDown } from 'lucide-react';
import {
  GREGORIAN_MONTHS_EN,
  GREGORIAN_MONTHS_HI,
  GREGORIAN_MONTHS_UR,
  getNonArabicHijriDate,
  loadSavedMoonOffset,
} from '../lib/masjidCalendarEngine';

const LANGUAGE_OPTIONS: Array<{ code: Language; nativeLabel: string; shortLabel: string; dir: 'rtl' | 'ltr' }> = [
  { code: 'ur', nativeLabel: 'اُردو', shortLabel: 'UR', dir: 'rtl' },
  { code: 'hi', nativeLabel: 'हिंदी', shortLabel: 'HI', dir: 'ltr' },
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', dir: 'ltr' },
];

interface HeaderProps {
  activeTab: TabType;
  onOpenDrawer: () => void;
  onOpenModuleUnlock?: (folder?: FolderType) => void;
  onBackFromSubView?: () => void;
  showBackButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onOpenDrawer,
  onOpenModuleUnlock,
  onBackFromSubView,
  showBackButton = false,
}) => {
  const { language, setLanguage, canEditFolder } = useMosque();

  const [isClockCalendarOpen, setIsClockCalendarOpen] = useState<boolean>(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false);
  const [nowTime, setNowTime] = useState<Date>(() => new Date());
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTime(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isLangMenuOpen) return;
    const onDocPointer = (e: MouseEvent | TouchEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocPointer);
    document.addEventListener('touchstart', onDocPointer);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocPointer);
      document.removeEventListener('touchstart', onDocPointer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLangMenuOpen]);

  const clockHours24 = nowTime.getHours();
  const clockHours12 = String(clockHours24 % 12 || 12).padStart(2, '0');
  const clockMinutes = String(nowTime.getMinutes()).padStart(2, '0');
  const clockSeconds = String(nowTime.getSeconds()).padStart(2, '0');
  const clockAmPm = clockHours24 >= 12 ? 'PM' : 'AM';

  const gregMonth =
    language === 'ur'
      ? GREGORIAN_MONTHS_UR[nowTime.getMonth()]
      : language === 'hi'
        ? GREGORIAN_MONTHS_HI[nowTime.getMonth()]
        : GREGORIAN_MONTHS_EN[nowTime.getMonth()];
  const gregShortDate = `${nowTime.getDate()} ${language === 'en' ? gregMonth.slice(0, 3) : gregMonth} ${nowTime.getFullYear()}`;
  const hijriToday = getNonArabicHijriDate(
    nowTime,
    language,
    loadSavedMoonOffset()
  );
  const hijriCompactDate =
    language === 'ur'
      ? `${hijriToday.urduDay} ${hijriToday.urduMonthFull} ${hijriToday.urduYear}`
      : language === 'hi'
        ? `${hijriToday.day} ${hijriToday.monthName} ${hijriToday.year}`
        : `${hijriToday.day} ${hijriToday.monthName} ${hijriToday.year} AH`;

  const isMuawineenTab = activeTab === 'muawineen' || activeTab === 'matrix';
  const isMadrasaTab = activeTab === 'madrasa_nizamia';
  const isLedgerTab =
    activeTab === 'jama_masjid' ||
    activeTab === 'muawineen' ||
    activeTab === 'madrasa_nizamia' ||
    activeTab === 'matrix';
  const currentFolder: FolderType = isMadrasaTab
    ? 'madrasa_nizamia'
    : isMuawineenTab
      ? 'muawineen'
      : 'jama_masjid';

  const canEditCurrentFolder = isLedgerTab && canEditFolder(currentFolder);
  const activeLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  const langButtonLabel =
    language === 'ur'
      ? 'زبان تبدیل کریں'
      : language === 'hi'
        ? 'भाषा चुनें'
        : 'Change Language';

  const menuButtonLabel =
    language === 'ur' ? 'فہرست' : language === 'hi' ? 'मेनू' : 'Menu';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
      <div className="max-w-7xl mx-auto px-2 sm:px-5 lg:px-6 min-h-[54px] py-1.5 flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Start: Back or Brand Emblem + Unified Live Time, Gregorian Date & Hijri Date */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1">
          {showBackButton && onBackFromSubView ? (
            <button
              type="button"
              onClick={onBackFromSubView}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              aria-label={language === 'ur' ? 'واپس جائیں' : language === 'hi' ? 'वापस जाएँ' : 'Back'}
              title={language === 'ur' ? 'واپس جائیں' : language === 'hi' ? 'वापस जाएँ' : 'Back'}
            >
              <ArrowLeft className={`w-4 h-4 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-emerald-700/80 bg-white shrink-0">
              <img
                src="/icon.svg"
                alt="Muawineen Unified Hub"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Unified Live Clock + Gregorian & Hijri Dates (opens dual calendar modal) */}
          <button
            type="button"
            onClick={() => setIsClockCalendarOpen(true)}
            title={
              language === 'ur'
                ? 'مکمل اسلامی و انگریزی کیلنڈر کھولیں'
                : language === 'hi'
                  ? 'इस्लामी व अंग्रेज़ी कैलेंडर खोलें'
                  : 'Open Islamic & Gregorian Calendar'
            }
            className="min-w-0 flex flex-wrap md:flex-nowrap items-center gap-x-2 gap-y-0.5 px-2 sm:px-2.5 py-1 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-white border border-emerald-700/50 transition-colors cursor-pointer text-start"
          >
            <span dir="ltr" className="inline-flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3 text-amber-300 shrink-0" />
              <span className="font-mono text-[11px] sm:text-xs font-black tabular-nums tracking-tight text-white whitespace-nowrap leading-none">
                {clockHours12}:{clockMinutes}
                <span className="text-[10px] text-emerald-300/90 hidden sm:inline">:{clockSeconds}</span>
              </span>
              <span className="font-sans text-[9px] sm:text-[10px] font-black text-amber-300 uppercase leading-none whitespace-nowrap">
                {clockAmPm}
              </span>
            </span>

            <span aria-hidden="true" className="hidden md:inline text-emerald-500/70 text-xs">
              |
            </span>

            <span className="inline-flex items-center gap-1 min-w-0 text-[10px] sm:text-[11.5px] leading-tight">
              <CalendarDays className="w-3 h-3 text-emerald-300 shrink-0 hidden sm:inline" />
              <span className="font-semibold text-emerald-100 whitespace-nowrap tabular-nums">
                {gregShortDate}
              </span>
              <span aria-hidden="true" className="text-emerald-400/80 hidden xs:inline">
                ·
              </span>
              <span className="font-bold text-amber-200 truncate tabular-nums">
                {hijriCompactDate}
              </span>
            </span>
          </button>
        </div>

        {/* End: Compact Globe Language Dropdown + Quick Module Unlock + Drawer Menu */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {isLedgerTab && !canEditCurrentFolder && onOpenModuleUnlock && (
            <button
              type="button"
              onClick={() => onOpenModuleUnlock(currentFolder)}
              className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300 whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="hidden sm:inline">
                {language === 'ur' ? 'ایڈٹ اَن لاک' : language === 'hi' ? 'अनलॉक करें' : 'Unlock Edit'}
              </span>
            </button>
          )}

          {/* Compact Globe Language Dropdown */}
          <div className="relative shrink-0" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setIsLangMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={isLangMenuOpen}
              aria-label={langButtonLabel}
              title={langButtonLabel}
              className="min-h-[42px] px-2 sm:px-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-800 hover:text-emerald-900 flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-4 h-4 text-emerald-800 shrink-0" />
              <span className="text-[11px] font-black tracking-tight uppercase">
                {activeLangOption.shortLabel}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform shrink-0 ${
                  isLangMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isLangMenuOpen && (
              <div
                role="menu"
                aria-label={langButtonLabel}
                className="absolute end-0 mt-1.5 w-40 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 overflow-hidden"
              >
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = language === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        setLanguage(opt.code);
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full min-h-[42px] px-3 py-2 flex items-center justify-between gap-2 text-sm font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-emerald-50 text-emerald-950'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                      }`}
                    >
                      <span
                        dir={opt.dir}
                        className={opt.code === 'ur' ? 'font-nastaleeq text-base leading-none' : ''}
                      >
                        {opt.nativeLabel}
                      </span>
                      <span className="flex items-center gap-1 shrink-0">
                        <span className="text-[10px] font-mono font-bold text-slate-400">
                          {opt.shortLabel}
                        </span>
                        {selected && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label={
              language === 'ur'
                ? 'فہرست اور مینو کھولیں'
                : language === 'hi'
                  ? 'मेनू खोलें'
                  : 'Open Menu'
            }
            title={
              language === 'ur'
                ? 'فہرست اور مالیاتی کھاتے کھولیں'
                : language === 'hi'
                  ? 'मेनू, वित्तीय मॉड्यूल व सेटिंग्स खोलें'
                  : 'Open Modules & Settings Menu'
            }
            className="min-h-[42px] min-w-[42px] px-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-[#FAF8F3] border border-amber-400/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Menu className="w-5 h-5 shrink-0" />
            <span
              className={`hidden md:inline font-bold leading-none ${
                language === 'ur' ? 'font-nastaleeq text-sm' : 'text-xs'
              }`}
            >
              {menuButtonLabel}
            </span>
          </button>
        </div>
      </div>

      {/* Dual Islamic & Gregorian Calendar Modal triggered by Header Clock */}
      <IslamicCalendarModal
        isOpen={isClockCalendarOpen}
        onClose={() => setIsClockCalendarOpen(false)}
      />
    </header>
  );
};
