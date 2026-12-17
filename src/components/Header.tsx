import React, { useEffect, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FolderType } from '../types';
import { TabType } from './Navigation';
import { IslamicCalendarModal } from './IslamicCalendarModal';
import { ArrowLeft, KeyRound, Menu, Clock } from 'lucide-react';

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
  const { language, canEditFolder } = useMosque();

  const [isClockCalendarOpen, setIsClockCalendarOpen] = useState<boolean>(false);
  const [nowTime, setNowTime] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowTime(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const clockHours24 = nowTime.getHours();
  const clockHours12 = String(clockHours24 % 12 || 12).padStart(2, '0');
  const clockMinutes = String(nowTime.getMinutes()).padStart(2, '0');
  const clockSeconds = String(nowTime.getSeconds()).padStart(2, '0');
  const clockAmPm = clockHours24 >= 12 ? 'PM' : 'AM';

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

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 min-h-[56px] py-1 flex items-center justify-between gap-2">
        {/* Left: Back or Brand Emblem + Compact Live Digital Clock */}
        <div className="flex items-center gap-2 shrink-0">
          {showBackButton && onBackFromSubView ? (
            <button
              type="button"
              onClick={onBackFromSubView}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              aria-label={language === 'ur' ? 'واپس جائیں' : language === 'hi' ? 'वापस जाएँ' : 'Back'}
              title={language === 'ur' ? 'واپس جائیں' : language === 'hi' ? 'वापस जाएँ' : 'Back'}
            >
              <ArrowLeft className={`w-4 h-4 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden border border-emerald-700/80 bg-white shrink-0">
              <img
                src="/icon.svg"
                alt="Muawineen Unified Hub"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Compact Live Digital Clock right beside the App Logo (always LTR, tabular-nums, never clips) */}
          <button
            type="button"
            dir="ltr"
            onClick={() => setIsClockCalendarOpen(true)}
            title={
              language === 'ur'
                ? 'مکمل اسلامی و انگریزی کیلنڈر کھولیں'
                : language === 'hi'
                  ? 'इस्लामी व अंग्रेज़ी कैलेंडर खोलें'
                  : 'Open Islamic & Gregorian Calendar'
            }
            className="shrink-0 inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-600/50 shadow-xs transition-colors cursor-pointer"
          >
            <Clock className="w-3 h-3 text-amber-300 shrink-0 hidden xs:inline sm:inline" />
            <span className="font-mono text-[11px] sm:text-xs font-black tabular-nums tracking-tight text-white whitespace-nowrap leading-none">
              {clockHours12}:{clockMinutes}
              <span className="text-[10px] text-emerald-300/90 hidden sm:inline">:{clockSeconds}</span>
            </span>
            <span className="font-sans text-[9px] sm:text-[10px] font-black text-amber-300 uppercase leading-none whitespace-nowrap">
              {clockAmPm}
            </span>
          </button>
        </div>

        {/* Center space intentionally left completely blank next to the list icon */}
        <div className="flex-1 min-w-0" aria-hidden="true" />

        {/* Right: Quick Module Unlock (when viewing read-only ledger) + Top-Right 3-Line Kashkol Drawer Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isLedgerTab && !canEditCurrentFolder && onOpenModuleUnlock && (
            <button
              type="button"
              onClick={() => onOpenModuleUnlock(currentFolder)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer border bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="hidden sm:inline">
                {language === 'ur' ? 'ایڈٹ اَن لاک' : language === 'hi' ? 'अनलॉक करें' : 'Unlock Edit'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open Kashkol Menu"
            title={
              language === 'ur'
                ? 'فہرست اور مالیاتی کھاتے کھولیں'
                : language === 'hi'
                  ? 'मेनू, वित्तीय मॉड्यूल व सेटिंग्स खोलें'
                  : 'Open Modules & Settings Menu'
            }
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-900 text-[#FAF8F3] border border-amber-400/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5 shrink-0" />
            <span className="hidden md:inline font-nastaleeq text-sm font-bold leading-none">
              فہرست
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
