import React, { useEffect, useMemo, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { formatDualScriptHijri } from '../lib/hijriHelper';
import {
  Clock,
  SlidersHorizontal,
  X,
  Check,
  RotateCcw,
  Sparkles,
  Calendar,
  MapPin,
  Navigation,
} from 'lucide-react';

export type ClockDisplayMode = 'both' | 'analog' | 'digital';
export type ClockThemeId = 'emerald' | 'slate' | 'ivory';

interface ClockWidgetPreferences {
  displayMode: ClockDisplayMode;
  customText: string;
  hijriOffset: number; // -2 to +2
  hour12: boolean;
  theme: ClockThemeId;
}

const STORAGE_KEY = 'mosque_clock_widget_prefs_v1';

const DEFAULT_PREFS: ClockWidgetPreferences = {
  displayMode: 'both',
  customText: '',
  hijriOffset: 0,
  hour12: true,
  theme: 'emerald',
};

function loadPreferences(): ClockWidgetPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<ClockWidgetPreferences>;
    const displayMode: ClockDisplayMode =
      parsed.displayMode === 'analog' || parsed.displayMode === 'digital' || parsed.displayMode === 'both'
        ? parsed.displayMode
        : 'both';
    const theme: ClockThemeId =
      parsed.theme === 'slate' || parsed.theme === 'ivory' || parsed.theme === 'emerald'
        ? parsed.theme
        : 'emerald';
    const offsetRaw = Number(parsed.hijriOffset ?? 0);
    const hijriOffset = Number.isFinite(offsetRaw) ? Math.max(-2, Math.min(2, Math.round(offsetRaw))) : 0;
    return {
      displayMode,
      customText: typeof parsed.customText === 'string' ? parsed.customText.slice(0, 60) : '',
      hijriOffset,
      hour12: typeof parsed.hour12 === 'boolean' ? parsed.hour12 : true,
      theme,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

interface CustomizableIslamicClockProps {
  compact?: boolean;
  slimBar?: boolean;
}

export const CustomizableIslamicClock: React.FC<CustomizableIslamicClockProps> = ({
  compact = false,
  slimBar = false,
}) => {
  const { language } = useMosque();
  const { coords, locating, locationError, resetToLiveGps } = usePrayerAlerts();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const liveAddressDisplay = (coords.fullAddress || coords.locationName || 'Daharpur').replace(/^📍\s*/, '').trim();

  const [prefs, setPrefs] = useState<ClockWidgetPreferences>(loadPreferences);
  const [now, setNow] = useState<Date>(() => new Date());
  const [showCustomize, setShowCustomize] = useState<boolean>(false);

  // Live 1-second tick
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Persist locally per device only
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  const dualHijri = useMemo(
    () => formatDualScriptHijri(now, prefs.hijriOffset),
    // Recompute when date or offset changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [now.getFullYear(), now.getMonth(), now.getDate(), prefs.hijriOffset]
  );

  const gregorianText = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(now);
    } catch {
      return now.toDateString();
    }
  }, [now]);

  // Digital clock formatting (tabular monospace)
  const digitalParts = useMemo(() => {
    const rawHours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    if (prefs.hour12) {
      const period = rawHours >= 12 ? 'PM' : 'AM';
      const h12 = rawHours % 12 || 12;
      return {
        hm: `${String(h12).padStart(2, '0')}:${minutes}`,
        sec: seconds,
        period,
      };
    }
    return {
      hm: `${String(rawHours).padStart(2, '0')}:${minutes}`,
      sec: seconds,
      period: '',
    };
  }, [now, prefs.hour12]);

  // Analog hand angles
  const secondsVal = now.getSeconds();
  const minutesVal = now.getMinutes();
  const hoursVal = now.getHours() % 12;
  const secondAngle = secondsVal * 6;
  const minuteAngle = minutesVal * 6 + secondsVal * 0.1;
  const hourAngle = hoursVal * 30 + minutesVal * 0.5;

  // Theme tokens
  const themeClasses = useMemo(() => {
    if (prefs.theme === 'slate') {
      return {
        card: 'bg-slate-900 text-white border-slate-800',
        subtext: 'text-slate-300',
        muted: 'text-slate-400',
        accent: 'text-amber-300',
        divider: 'border-white/10',
        btn: 'bg-white/10 hover:bg-white/15 text-white border-white/15',
        dialBg: '#0f172a',
        dialRing: '#334155',
        dialTick: '#94a3b8',
        dialMajorTick: '#fbbf24',
        hourHand: '#f8fafc',
        minuteHand: '#e2e8f0',
        secondHand: '#f59e0b',
        panel: 'bg-slate-950/90 border-slate-700 text-slate-100',
      };
    }
    if (prefs.theme === 'ivory') {
      return {
        card: 'bg-amber-50/70 text-slate-900 border-amber-200',
        subtext: 'text-slate-700',
        muted: 'text-slate-500',
        accent: 'text-emerald-800',
        divider: 'border-amber-200/80',
        btn: 'bg-white hover:bg-amber-100/70 text-slate-800 border-amber-200',
        dialBg: '#fffbeb',
        dialRing: '#d97706',
        dialTick: '#78716c',
        dialMajorTick: '#065f46',
        hourHand: '#0f172a',
        minuteHand: '#334155',
        secondHand: '#059669',
        panel: 'bg-white border-amber-200 text-slate-900',
      };
    }
    // Emerald Classic (default)
    return {
      card: 'bg-emerald-950 text-white border-emerald-800/80',
      subtext: 'text-emerald-100',
      muted: 'text-emerald-300/80',
      accent: 'text-amber-300',
      divider: 'border-emerald-800/70',
      btn: 'bg-emerald-900/80 hover:bg-emerald-800 text-emerald-100 border-emerald-700/70',
      dialBg: '#022c22',
      dialRing: '#10b981',
      dialTick: '#6ee7b7',
      dialMajorTick: '#fcd34d',
      hourHand: '#ffffff',
      minuteHand: '#d1fae5',
      secondHand: '#fbbf24',
      panel: 'bg-emerald-900/60 border-emerald-700/80 text-white',
    };
  }, [prefs.theme]);

  const showAnalog = prefs.displayMode === 'analog' || prefs.displayMode === 'both';
  const showDigital = prefs.displayMode === 'digital' || prefs.displayMode === 'both';

  const tickMarks = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  // Compact Slim Top Bar mode for the main Home Page
  if (slimBar) {
    const shortLocation = liveAddressDisplay.split(',')[0]?.trim() || liveAddressDisplay;
    return (
      <section
        aria-label="Slim Islamic Clock & Hijri Date Strip"
        className={`rounded-2xl border shadow-xs overflow-hidden transition-colors ${themeClasses.card}`}
      >
        <div className="px-3.5 py-2.5 sm:px-5 sm:py-3">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {/* Start: Optional Mini Analog Dial + Live Digital Time */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {showAnalog ? (
                <svg
                  viewBox="0 0 200 200"
                  className="w-9 h-9 sm:w-10 sm:h-10 shrink-0"
                  role="img"
                  aria-label="Analog Islamic Clock"
                >
                  <circle
                    cx="100"
                    cy="100"
                    r="94"
                    fill={themeClasses.dialBg}
                    stroke={themeClasses.dialRing}
                    strokeWidth="6"
                  />
                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="52"
                    stroke={themeClasses.hourHand}
                    strokeWidth="9"
                    strokeLinecap="round"
                    transform={`rotate(${hourAngle} 100 100)`}
                  />
                  <line
                    x1="100"
                    y1="100"
                    x2="100"
                    y2="34"
                    stroke={themeClasses.minuteHand}
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    transform={`rotate(${minuteAngle} 100 100)`}
                  />
                  <line
                    x1="100"
                    y1="114"
                    x2="100"
                    y2="28"
                    stroke={themeClasses.secondHand}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    transform={`rotate(${secondAngle} 100 100)`}
                  />
                  <circle cx="100" cy="100" r="8" fill={themeClasses.secondHand} />
                </svg>
              ) : (
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${themeClasses.btn}`}
                >
                  <Clock className={`w-4 h-4 ${themeClasses.accent}`} />
                </div>
              )}

              <div dir="ltr" className="flex items-baseline gap-1 shrink-0">
                <span className="text-xl sm:text-2xl font-mono font-black tracking-tight tabular-nums leading-none">
                  {digitalParts.hm}
                </span>
                <span className={`text-xs sm:text-sm font-mono font-bold tabular-nums ${themeClasses.accent}`}>
                  :{digitalParts.sec}
                </span>
                {digitalParts.period && (
                  <span className={`text-[10px] sm:text-xs font-mono font-black ms-0.5 ${themeClasses.muted}`}>
                    {digitalParts.period}
                  </span>
                )}
              </div>

              {prefs.customText.trim() && (
                <span
                  className={`hidden md:inline-block text-sm font-bold truncate max-w-[180px] ps-2.5 border-s ${themeClasses.divider} ${
                    /[\u0600-\u06FF]/.test(prefs.customText) ? 'font-nastaleeq text-base leading-[1.6]' : ''
                  }`}
                >
                  {prefs.customText}
                </span>
              )}
            </div>

            {/* Center: Crisp Hijri + Gregorian Date Strip */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
              <span
                dir="rtl"
                className={`font-nastaleeq text-base sm:text-lg font-bold leading-[1.55] ${themeClasses.accent}`}
              >
                {dualHijri.urdu}
              </span>
              <span className={`text-xs opacity-40 select-none ${themeClasses.muted}`}>·</span>
              <span dir="ltr" className={`text-xs font-semibold tabular-nums ${themeClasses.subtext}`}>
                {gregorianText}
              </span>
              <span className={`hidden lg:inline text-xs opacity-40 select-none ${themeClasses.muted}`}>·</span>
              <button
                type="button"
                onClick={resetToLiveGps}
                disabled={locating}
                title={liveAddressDisplay}
                className={`hidden lg:inline-flex items-center gap-1 text-xs font-medium hover:underline cursor-pointer disabled:opacity-60 ${themeClasses.muted}`}
              >
                <MapPin className={`w-3.5 h-3.5 shrink-0 ${themeClasses.accent}`} />
                <span className="truncate max-w-[150px]">{shortLocation}</span>
              </button>
            </div>

            {/* End: Compact On-Demand Customize Button */}
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap ${themeClasses.btn}`}
            >
              {showCustomize ? (
                <X className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {showCustomize
                  ? isUrdu
                    ? 'بند کریں'
                    : isHindi
                      ? 'बंद करें'
                      : 'Done'
                  : isUrdu
                    ? 'کسٹمائز'
                    : isHindi
                      ? 'कस्टमाइज़'
                      : 'Customize'}
              </span>
            </button>
          </div>

          {prefs.customText.trim() && (
            <p
              className={`md:hidden mt-1.5 pt-1.5 border-t ${themeClasses.divider} text-xs font-bold truncate ${
                /[\u0600-\u06FF]/.test(prefs.customText) ? 'font-nastaleeq text-base leading-[1.6]' : ''
              }`}
            >
              {prefs.customText}
            </p>
          )}

          {/* Collapsible Personalization Drawer (Opens only when Customize is clicked) */}
          {showCustomize && (
            <div className={`mt-3 rounded-2xl border p-4 space-y-4 ${themeClasses.panel}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-black truncate">
                    {isUrdu
                      ? 'ذاتی گھڑی کی ترتیبات'
                      : isHindi
                        ? 'निजी घड़ी सेटिंग्स'
                        : 'Personal Clock Settings'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={resetToLiveGps}
                    disabled={locating}
                    className="text-[11px] font-bold opacity-85 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Navigation className={`w-3 h-3 ${locating ? 'animate-spin' : ''}`} />
                    <span>{shortLocation}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrefs(DEFAULT_PREFS)}
                    className="text-[11px] font-bold opacity-80 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>{isUrdu ? 'ری سیٹ' : isHindi ? 'रीसेट' : 'Reset'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold block mb-1.5 opacity-90">
                  {isUrdu
                    ? 'اپنا نام یا کسٹم متن'
                    : isHindi
                      ? 'अपना नाम या कस्टम टेक्स्ट लिखें'
                      : 'Your Name or Custom Text'}
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={prefs.customText}
                  onChange={(e) => setPrefs((p) => ({ ...p, customText: e.target.value.slice(0, 60) }))}
                  placeholder={
                    isUrdu
                      ? 'اپنا نام، مسجد کا نام یا دعا لکھیں...'
                      : isHindi
                        ? 'अपना नाम या संदेश लिखें...'
                        : 'e.g. Muhammad Ahmad · Bismillah'
                  }
                  className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                    prefs.theme === 'ivory'
                      ? 'bg-amber-50/60 border-amber-300 text-slate-900 placeholder:text-slate-400'
                      : 'bg-white/10 border-white/20 text-white placeholder:text-white/50'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-xs font-bold block mb-1.5 opacity-90">
                    {isUrdu ? 'گھڑی کا انداز' : isHindi ? 'घड़ी का मोड' : 'Display Style'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'both', ur: 'دونوں', hi: 'दोनों', en: 'Both' },
                        { id: 'analog', ur: 'اینالاگ', hi: 'एनालॉग', en: 'Analog' },
                        { id: 'digital', ur: 'ڈیجیٹل', hi: 'डिजिटल', en: 'Digital' },
                      ] as Array<{ id: ClockDisplayMode; ur: string; hi: string; en: string }>
                    ).map((mode) => {
                      const active = prefs.displayMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setPrefs((p) => ({ ...p, displayMode: mode.id }))}
                          className={`min-h-[40px] rounded-xl text-xs font-black border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-400'
                              : prefs.theme === 'ivory'
                                ? 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                                : 'bg-white/5 text-white/85 border-white/15 hover:bg-white/10'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 shrink-0" />}
                          <span>{isUrdu ? mode.ur : isHindi ? mode.hi : mode.en}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold block mb-1.5 opacity-90">
                    {isUrdu ? 'ہجری تاریخ ایڈجسٹمنٹ' : isHindi ? 'हिजरी तारीख़ एडजस्ट' : 'Hijri Offset'}
                  </span>
                  <div className="grid grid-cols-5 gap-1" dir="ltr">
                    {[-2, -1, 0, 1, 2].map((off) => {
                      const active = prefs.hijriOffset === off;
                      return (
                        <button
                          key={off}
                          type="button"
                          onClick={() => setPrefs((p) => ({ ...p, hijriOffset: off }))}
                          className={`min-h-[40px] rounded-xl text-xs font-mono font-black border transition-colors cursor-pointer tabular-nums ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-400'
                              : prefs.theme === 'ivory'
                                ? 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                                : 'bg-white/5 text-white/85 border-white/15 hover:bg-white/10'
                          }`}
                        >
                          {off > 0 ? `+${off}` : off}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-bold block mb-1.5 opacity-90">
                    {isUrdu ? 'فارمیٹ اور تھیم' : isHindi ? 'फ़ॉर्मेट और थीम' : 'Format & Theme'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, hour12: !p.hour12 }))}
                      className={`min-h-[40px] px-2.5 rounded-xl text-xs font-mono font-black border cursor-pointer shrink-0 ${
                        prefs.theme === 'ivory'
                          ? 'bg-white text-slate-800 border-amber-200'
                          : 'bg-white/10 text-white border-white/20'
                      }`}
                    >
                      {prefs.hour12 ? '12h' : '24h'}
                    </button>
                    {(
                      [
                        { id: 'emerald', label: isUrdu ? 'زمرد' : 'Emerald', swatch: 'bg-emerald-700' },
                        { id: 'slate', label: isUrdu ? 'شب' : 'Slate', swatch: 'bg-slate-800' },
                        { id: 'ivory', label: isUrdu ? 'عاج' : 'Ivory', swatch: 'bg-amber-200' },
                      ] as Array<{ id: ClockThemeId; label: string; swatch: string }>
                    ).map((t) => {
                      const active = prefs.theme === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setPrefs((p) => ({ ...p, theme: t.id }))}
                          className={`flex-1 min-h-[40px] px-1.5 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-400'
                              : prefs.theme === 'ivory'
                                ? 'bg-white text-slate-700 border-amber-200'
                                : 'bg-white/5 text-white/85 border-white/15'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full border border-white/40 shrink-0 ${t.swatch}`} />
                          <span className="truncate">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Customizable Islamic Clock Widget"
      className={`rounded-3xl border shadow-sm overflow-hidden transition-colors ${themeClasses.card}`}
    >
      <div className={compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'}>
        {/* Top Header: Title / Custom User Name + Customize Toggle */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Clock className={`w-4 h-4 shrink-0 ${themeClasses.accent}`} />
              <span className={`text-xs font-bold tracking-wide ${themeClasses.muted}`}>
                {isUrdu
                  ? 'اسلامی گھڑی اور ہجری تقویم'
                  : isHindi
                    ? 'इस्लामी घड़ी और हिजरी कैलेंडर'
                    : 'Islamic Clock & Hijri Calendar'}
              </span>
            </div>

            {prefs.customText.trim() ? (
              <p
                className={`mt-1 text-base sm:text-lg font-black leading-snug truncate ${
                  /[\u0600-\u06FF]/.test(prefs.customText) ? 'font-nastaleeq' : ''
                }`}
              >
                {prefs.customText}
              </p>
            ) : (
              <p className={`mt-0.5 text-xs ${themeClasses.muted}`}>
                {isUrdu
                  ? 'اپنا نام یا پسندیدہ ذکر شامل کرنے کے لیے کسٹمائز دبائیں'
                  : isHindi
                    ? 'अपना नाम या कस्टम टेक्स्ट जोड़ने के लिए कस्टमाइज़ दबाएं'
                    : 'Tap Customize to add your name or custom note'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowCustomize((v) => !v)}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${themeClasses.btn}`}
          >
            {showCustomize ? <X className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
            <span>
              {showCustomize
                ? isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Done'
                : isUrdu ? 'کسٹمائز' : isHindi ? 'कस्टमाइज़' : 'Customize'}
            </span>
          </button>
        </div>

        {/* Main Clock & Dual-Script Hijri Body */}
        <div
          className={`mt-4 flex flex-col ${
            showAnalog && showDigital ? 'sm:flex-row sm:items-center' : 'items-center text-center'
          } gap-5`}
        >
          {/* Analog SVG Dial */}
          {showAnalog && (
            <div className="flex items-center justify-center shrink-0 mx-auto sm:mx-0">
              <svg
                viewBox="0 0 200 200"
                className={compact ? 'w-32 h-32 sm:w-36 sm:h-36' : 'w-40 h-40 sm:w-44 sm:h-44'}
                role="img"
                aria-label="Analog Islamic Clock"
              >
                {/* Outer Ring */}
                <circle
                  cx="100"
                  cy="100"
                  r="95"
                  fill={themeClasses.dialBg}
                  stroke={themeClasses.dialRing}
                  strokeWidth="3"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="88"
                  fill="none"
                  stroke={themeClasses.dialRing}
                  strokeWidth="0.75"
                  strokeOpacity="0.45"
                />

                {/* 60 Minute/Hour Ticks */}
                {tickMarks.map((tick) => {
                  const isHour = tick % 5 === 0;
                  const isQuarter = tick % 15 === 0;
                  const angle = (tick * 6 * Math.PI) / 180;
                  const outerR = 84;
                  const innerR = isQuarter ? 71 : isHour ? 74 : 79;
                  const x1 = 100 + outerR * Math.sin(angle);
                  const y1 = 100 - outerR * Math.cos(angle);
                  const x2 = 100 + innerR * Math.sin(angle);
                  const y2 = 100 - innerR * Math.cos(angle);
                  return (
                    <line
                      key={tick}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isQuarter ? themeClasses.dialMajorTick : themeClasses.dialTick}
                      strokeWidth={isQuarter ? 2.8 : isHour ? 2 : 1}
                      strokeLinecap="round"
                      strokeOpacity={isHour ? 0.95 : 0.45}
                    />
                  );
                })}

                {/* Cardinal Numerals 12, 3, 6, 9 */}
                <text
                  x="100"
                  y="38"
                  textAnchor="middle"
                  fill={themeClasses.dialMajorTick}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="ui-monospace, monospace"
                >
                  12
                </text>
                <text
                  x="165"
                  y="105"
                  textAnchor="middle"
                  fill={themeClasses.dialMajorTick}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="ui-monospace, monospace"
                >
                  3
                </text>
                <text
                  x="100"
                  y="172"
                  textAnchor="middle"
                  fill={themeClasses.dialMajorTick}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="ui-monospace, monospace"
                >
                  6
                </text>
                <text
                  x="35"
                  y="105"
                  textAnchor="middle"
                  fill={themeClasses.dialMajorTick}
                  fontSize="13"
                  fontWeight="800"
                  fontFamily="ui-monospace, monospace"
                >
                  9
                </text>

                {/* Hour Hand */}
                <line
                  x1="100"
                  y1="100"
                  x2="100"
                  y2="54"
                  stroke={themeClasses.hourHand}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  transform={`rotate(${hourAngle} 100 100)`}
                />

                {/* Minute Hand */}
                <line
                  x1="100"
                  y1="100"
                  x2="100"
                  y2="34"
                  stroke={themeClasses.minuteHand}
                  strokeWidth="3"
                  strokeLinecap="round"
                  transform={`rotate(${minuteAngle} 100 100)`}
                />

                {/* Second Hand */}
                <line
                  x1="100"
                  y1="112"
                  x2="100"
                  y2="28"
                  stroke={themeClasses.secondHand}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  transform={`rotate(${secondAngle} 100 100)`}
                />

                {/* Center Pivot */}
                <circle cx="100" cy="100" r="4.5" fill={themeClasses.secondHand} />
                <circle cx="100" cy="100" r="1.8" fill={themeClasses.dialBg} />
              </svg>
            </div>
          )}

          {/* Digital Time + Dual-Script Urdu & English Hijri Date */}
          <div className="flex-1 min-w-0 space-y-2.5">
            {showDigital && (
              <div
                dir="ltr"
                className={`flex items-baseline gap-1.5 ${
                  showAnalog ? 'justify-center sm:justify-start' : 'justify-center'
                }`}
              >
                <span className="text-4xl sm:text-5xl font-mono font-black tracking-tight tabular-nums leading-none">
                  {digitalParts.hm}
                </span>
                <span className={`text-lg sm:text-xl font-mono font-bold tabular-nums ${themeClasses.accent}`}>
                  :{digitalParts.sec}
                </span>
                {digitalParts.period && (
                  <span className={`text-xs sm:text-sm font-mono font-black ms-1 ${themeClasses.muted}`}>
                    {digitalParts.period}
                  </span>
                )}
              </div>
            )}

            {/* Dual-Script Hijri Date (Urdu Nastaleeq + English Script Simultaneously) */}
            <div
              className={`pt-2 border-t ${themeClasses.divider} space-y-1 ${
                showAnalog ? 'text-center sm:text-start' : 'text-center'
              }`}
            >
              {/* Urdu Nastaleeq Hijri Date */}
              <p
                dir="rtl"
                className={`font-nastaleeq text-xl sm:text-2xl font-bold leading-relaxed ${themeClasses.accent}`}
              >
                {dualHijri.urdu}
              </p>

              {/* English Hijri Date */}
              <p dir="ltr" className={`text-xs sm:text-sm font-bold ${themeClasses.subtext}`}>
                {dualHijri.english}
                {prefs.hijriOffset !== 0 && (
                  <span className={`ms-1.5 text-[11px] font-mono ${themeClasses.muted}`}>
                    ({prefs.hijriOffset > 0 ? `+${prefs.hijriOffset}` : prefs.hijriOffset}d)
                  </span>
                )}
              </p>

              {/* Gregorian Date */}
              <p
                dir="ltr"
                className={`text-xs font-medium inline-flex items-center gap-1.5 ${themeClasses.muted}`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>{gregorianText}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Live GPS Physical Address Strip (Dynamically updated via HTML5 Geolocation + Reverse Geocoding) */}
        <div
          className={`mt-4 pt-3 border-t ${themeClasses.divider} flex items-start justify-between gap-3`}
        >
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${themeClasses.accent}`} />
            <div className="min-w-0">
              <p className={`text-xs sm:text-sm font-bold leading-snug break-words`}>
                {liveAddressDisplay}
              </p>
              <p className={`text-[11px] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 ${themeClasses.muted}`}>
                <span>
                  {coords.source === 'gps'
                    ? isUrdu
                      ? 'لائیو GPS پتہ'
                      : isHindi
                        ? 'लाइव GPS पता'
                        : 'Live GPS Address'
                    : coords.source === 'ip'
                      ? isUrdu
                        ? 'نیٹ ورک لوکیشن'
                        : isHindi
                          ? 'नेटवर्क लोकेशन'
                          : 'Network Location'
                      : isUrdu
                        ? 'ڈیفالٹ مقام'
                        : isHindi
                          ? 'डिफ़ॉल्ट स्थान'
                          : 'Default Location'}
                </span>
                {typeof coords.accuracyMeters === 'number' && coords.source === 'gps' && (
                  <span dir="ltr" className="font-mono tabular-nums">
                    ±{coords.accuracyMeters}m
                  </span>
                )}
                {locationError === 'gps_denied' && (
                  <span className="text-amber-400 font-semibold">
                    {isUrdu
                      ? '(GPS اجازت بند)'
                      : isHindi
                        ? '(GPS अनुमति बंद)'
                        : '(GPS blocked)'}
                  </span>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetToLiveGps}
            disabled={locating}
            aria-label={isUrdu ? 'لائیو GPS پتہ اپ ڈیٹ کریں' : isHindi ? 'लाइव GPS पता अपडेट करें' : 'Refresh Live GPS Address'}
            className={`min-h-[36px] px-2.5 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-60 ${themeClasses.btn}`}
          >
            <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {locating
                ? isUrdu
                  ? 'تلاش جاری...'
                  : isHindi
                    ? 'खोज रहे...'
                    : 'Locating...'
                : isUrdu
                  ? 'لائیو GPS'
                  : isHindi
                    ? 'लाइव GPS'
                    : 'Live GPS'}
            </span>
          </button>
        </div>

        {/* Inline Personalization Drawer (Saved only on this device via localStorage) */}
        {showCustomize && (
          <div className={`mt-5 rounded-2xl border p-4 space-y-4 ${themeClasses.panel}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs font-black">
                  {isUrdu
                    ? 'ذاتی گھڑی کی ترتیبات (صرف آپ کے فون پر محفوظ)'
                    : isHindi
                      ? 'निजी घड़ी सेटिंग्स (केवल आपके डिवाइस पर सहेजी जाती हैं)'
                      : 'Personal Clock Settings (Saved on this device only)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPrefs(DEFAULT_PREFS)}
                className="text-[11px] font-bold opacity-80 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUrdu ? 'ری سیٹ' : isHindi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>

            {/* Custom Name / Personal Text */}
            <div>
              <label className="text-xs font-bold block mb-1.5 opacity-90">
                {isUrdu
                  ? 'اپنا نام یا کسٹم متن (مثلاً: محمد احمد · یا اللہ)'
                  : isHindi
                    ? 'अपना नाम या कस्टम टेक्स्ट लिखें'
                    : 'Your Name or Custom Text (up to 60 chars)'}
              </label>
              <input
                type="text"
                maxLength={60}
                value={prefs.customText}
                onChange={(e) => setPrefs((p) => ({ ...p, customText: e.target.value.slice(0, 60) }))}
                placeholder={
                  isUrdu
                    ? 'اپنا نام، مسجد کا نام یا دعا لکھیں...'
                    : isHindi
                      ? 'अपना नाम या संदेश लिखें...'
                      : 'e.g. Muhammad Ahmad · Bismillah'
                }
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                  prefs.theme === 'ivory'
                    ? 'bg-amber-50/60 border-amber-300 text-slate-900 placeholder:text-slate-400'
                    : 'bg-white/10 border-white/20 text-white placeholder:text-white/50'
                }`}
              />
            </div>

            {/* Display Mode: Analog | Digital | Both */}
            <div>
              <span className="text-xs font-bold block mb-1.5 opacity-90">
                {isUrdu ? 'گھڑی کا انداز' : isHindi ? 'घड़ी का मोड' : 'Display Style'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'both', ur: 'دونوں', hi: 'दोनों', en: 'Both' },
                    { id: 'analog', ur: 'اینالاگ', hi: 'एनालॉग', en: 'Analog' },
                    { id: 'digital', ur: 'ڈیجیٹل', hi: 'डिजिटल', en: 'Digital' },
                  ] as Array<{ id: ClockDisplayMode; ur: string; hi: string; en: string }>
                ).map((mode) => {
                  const active = prefs.displayMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, displayMode: mode.id }))}
                      className={`min-h-[44px] rounded-xl text-xs font-black border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-400'
                          : prefs.theme === 'ivory'
                            ? 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                            : 'bg-white/5 text-white/85 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{isUrdu ? mode.ur : isHindi ? mode.hi : mode.en}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hijri Moon-Sighting Adjustment + 12h/24h Toggle */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-xs font-bold block mb-1.5 opacity-90">
                  {isUrdu
                    ? 'ہجری تاریخ ایڈجسٹمنٹ (رویتِ ہلال)'
                    : isHindi
                      ? 'हिजरी तारीख़ एडजस्टमेंट (चाँद के अनुसार)'
                      : 'Hijri Date Offset (Moon Sighting)'}
                </span>
                <div className="grid grid-cols-5 gap-1.5" dir="ltr">
                  {[-2, -1, 0, 1, 2].map((off) => {
                    const active = prefs.hijriOffset === off;
                    return (
                      <button
                        key={off}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, hijriOffset: off }))}
                        className={`min-h-[40px] rounded-xl text-xs font-mono font-black border transition-colors cursor-pointer tabular-nums ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-amber-400'
                            : prefs.theme === 'ivory'
                              ? 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                              : 'bg-white/5 text-white/85 border-white/15 hover:bg-white/10'
                        }`}
                      >
                        {off > 0 ? `+${off}` : off}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="text-xs font-bold block mb-1.5 opacity-90">
                  {isUrdu ? 'وقت کا فارمیٹ اور تھیم' : isHindi ? 'समय फ़ॉर्मेट और थीम' : 'Time Format & Dial Theme'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, hour12: !p.hour12 }))}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-mono font-black border cursor-pointer shrink-0 ${
                      prefs.theme === 'ivory'
                        ? 'bg-white text-slate-800 border-amber-200'
                        : 'bg-white/10 text-white border-white/20'
                    }`}
                  >
                    {prefs.hour12 ? '12h' : '24h'}
                  </button>

                  {(
                    [
                      { id: 'emerald', label: isUrdu ? 'زمرد' : 'Emerald', swatch: 'bg-emerald-700' },
                      { id: 'slate', label: isUrdu ? 'شب' : 'Slate', swatch: 'bg-slate-800' },
                      { id: 'ivory', label: isUrdu ? 'عاج' : 'Ivory', swatch: 'bg-amber-200' },
                    ] as Array<{ id: ClockThemeId; label: string; swatch: string }>
                  ).map((t) => {
                    const active = prefs.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPrefs((p) => ({ ...p, theme: t.id }))}
                        className={`flex-1 min-h-[40px] px-2 rounded-xl text-[11px] font-black border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-amber-400'
                            : prefs.theme === 'ivory'
                              ? 'bg-white text-slate-700 border-amber-200'
                              : 'bg-white/5 text-white/85 border-white/15'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full border border-white/40 shrink-0 ${t.swatch}`} />
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
