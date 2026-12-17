import React, { useState, useEffect } from 'react';
import { useMosque } from '../context/MosqueContext';
import { IslamicCalendarModal } from './IslamicCalendarModal';
import { Clock, Calendar, Moon, ChevronDown } from 'lucide-react';
import { formatHijriFullDate } from '../lib/hijriHelper';

export const IslamicDigitalClock: React.FC = () => {
  const { language } = useMosque();
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 1. Format Hijri Date with explicit 12-month names and standard readable digits (0-9)
  const hijriArabicDate = formatHijriFullDate(currentTime, language);

  // 2. Format English Date (Gregorian e.g. "Monday, 26 Oct 2026")
  const englishGregorianDate = currentTime.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  // 3. Format Digital Clock time (HH:MM:SS AM/PM)
  const hours = currentTime.getHours();
  const minutes = String(currentTime.getMinutes()).padStart(2, '0');
  const seconds = String(currentTime.getSeconds()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = String(hours % 12 || 12).padStart(2, '0');

  return (
    <>
      <div 
        onClick={() => setIsCalendarOpen(true)}
        className="flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-linear-to-r from-emerald-950/95 via-slate-900/95 to-slate-950/95 border border-emerald-500/40 shadow-md shadow-emerald-950/30 text-slate-100 hover:border-emerald-400/70 transition-all cursor-pointer group"
        title={language === 'ur' ? 'مکمل اسلامی و انگریزی کیلنڈر کھولنے کے لیے کلک کریں' : language === 'hi' ? 'पूरा इस्लामी व अंग्रेज़ी कैलेंडर देखने के लिए क्लिक करें' : 'Click to open Full Islamic & Gregorian Calendar'}
      >
        
        {/* Digital Time Badge */}
        <div className="flex items-center gap-1.5 bg-black/80 px-2.5 py-1 rounded-xl border border-emerald-500/50 font-mono text-xs font-black text-emerald-400 tracking-wider shadow-inner">
          <Clock className="w-3.5 h-3.5 text-emerald-400 animate-pulse shrink-0" />
          <span>{displayHours}:{minutes}</span>
          <span className="text-[10px] text-emerald-500/90">:{seconds}</span>
          <span className="text-[9px] px-1.5 py-0.5 bg-emerald-900/80 text-emerald-200 rounded font-sans font-black uppercase ms-0.5 border border-emerald-500/40">
            {ampm}
          </span>
        </div>

        {/* Vertical divider */}
        <div className="h-6 w-px bg-slate-700/80"></div>

        {/* Date Stack: Arabic Hijri Date on Top, English Gregorian Date below with clean separation */}
        <div className="flex flex-col justify-center pe-1 gap-1">
          
          {/* 1. اسلامی ہجری تاریخ اور مہینہ واضح نام و گنتی کے ساتھ */}
          <div 
            dir={language === 'ur' ? 'rtl' : 'ltr'} 
            className={`flex items-center gap-1.5 text-amber-300 text-sm sm:text-[15px] font-bold leading-none tracking-wide ${
              language === 'ur' ? 'font-nastaleeq' : language === 'hi' ? 'font-hindi' : 'font-sans'
            }`}
            style={language === 'ur' ? { fontFamily: "'Jameel Noori Nastaleeq', 'Noto Nastaliq Urdu', serif" } : undefined}
          >
            <Moon className="w-3.5 h-3.5 text-amber-400 shrink-0 fill-amber-400/30" />
            <span className="whitespace-nowrap">{hijriArabicDate}</span>
          </div>

          {/* 2. انگریزی گریگورین تاریخ (الگ نیچلی لائن میں صاف اور الگ دکھائی دینے والی) */}
          <div 
            dir="ltr"
            className="flex items-center gap-1.5 text-emerald-200/90 font-mono text-[11px] font-bold leading-none tracking-normal pt-0.5 border-t border-slate-700/50"
          >
            <Calendar className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">{englishGregorianDate}</span>
            <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-emerald-300 transition-colors ms-0.5 opacity-70 group-hover:opacity-100" />
          </div>

        </div>

      </div>

      {/* Comprehensive Dual Islamic & Gregorian Calendar Modal */}
      <IslamicCalendarModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
      />
    </>
  );
};
