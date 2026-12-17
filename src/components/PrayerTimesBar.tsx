import React from 'react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { MapPin, Sun, Moon, RefreshCw } from 'lucide-react';

export const PrayerTimesBar: React.FC = () => {
  const { language } = useMosque();
  const {
    coords,
    locating,
    refreshLocation,
    prayerData,
  } = usePrayerAlerts();

  const isUrdu = language === 'ur';

  const prayerList = [
    { key: 'fajr', labelUrdu: 'فجر', labelHindi: 'फ़ज्र', labelEn: 'Fajr', time: prayerData.fajr, icon: Moon },
    { key: 'sunrise', labelUrdu: 'طلوع', labelHindi: 'तुलू', labelEn: 'Sunrise', time: prayerData.sunrise, icon: Sun },
    { key: 'dhuhr', labelUrdu: 'ظہر', labelHindi: 'ज़ुहर', labelEn: 'Dhuhr', time: prayerData.dhuhr, icon: Sun },
    { key: 'asr', labelUrdu: 'عصر', labelHindi: 'असर', labelEn: 'Asr', time: prayerData.asr, icon: Sun },
    { key: 'maghrib', labelUrdu: 'مغرب', labelHindi: 'मग़रिब', labelEn: 'Maghrib', time: prayerData.maghrib, icon: Moon },
    { key: 'isha', labelUrdu: 'عشاء', labelHindi: 'इशा', labelEn: 'Isha', time: prayerData.isha, icon: Moon },
  ];

  const nextPrayerName = isUrdu
    ? prayerData.nextPrayer.nameUrdu
    : language === 'hi'
      ? prayerData.nextPrayer.nameHindi
      : prayerData.nextPrayer.nameEnglish;

  const locationTooltip =
    coords.source === 'gps'
      ? isUrdu
        ? 'خودکار ہائی ایکوریسی جی پی ایس لوکیشن فعال ہے'
        : language === 'hi'
          ? 'ऑटो हाई-एक्यूरेसी जीपीएस लोकेशन सक्रिय है'
          : 'Auto High-Accuracy GPS location active'
      : isUrdu
        ? 'ڈہرپور کا طے شدہ وقت — مقام اپڈیٹ کرنے کے لیے ریفریش دبائیں'
        : language === 'hi'
          ? 'डहरपुर का डिफ़ॉल्ट समय — अपडेट करने के लिए रिफ्रेश दबाएं'
          : 'Default Daharpur timing — tap refresh to detect GPS location';

  return (
    <div className="w-full bg-slate-950/90 text-slate-200 border-t border-slate-800/80 px-4 sm:px-8 py-1.5 overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs">
        
        {/* Left: Live Auto-Updated Location & Next Prayer Highlight */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-950/75 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold shadow-2xs"
            title={locationTooltip}
          >
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span
              className={`whitespace-nowrap truncate max-w-[130px] sm:max-w-[210px] ${
                isUrdu ? 'font-nastaleeq text-xs' : language === 'hi' ? 'font-hindi' : 'font-sans'
              }`}
            >
              {(coords.locationName || 'ڈہرپور (Daharpur)').replace(/^📍\s*/, '')}
            </span>
            <button
              type="button"
              onClick={refreshLocation}
              disabled={locating}
              className="p-0.5 hover:text-white transition-colors cursor-pointer disabled:opacity-60"
              title={
                isUrdu
                  ? 'مقام دوبارہ خودکار معلوم کریں'
                  : language === 'hi'
                    ? 'लोकेशन दोबारा ऑटो-चेक करें'
                    : 'Re-detect location now'
              }
              aria-label={
                isUrdu ? 'لوکیشن ریفریش کریں' : language === 'hi' ? 'लोकेशन रिफ्रेश करें' : 'Refresh location'
              }
            >
              <RefreshCw className={`w-2.5 h-2.5 text-emerald-400 ${locating ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {/* Next Prayer Highlight Badge */}
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-950/50 border border-amber-500/30 px-2 py-0.5 rounded-lg whitespace-nowrap">
            <span className="text-[10px] text-amber-400/80 font-normal">
              {isUrdu ? 'اگلی نماز:' : language === 'hi' ? 'अगली नमाज़:' : 'Next:'}
            </span>
            <span className="font-nastaleeq text-xs font-bold">{nextPrayerName}</span>
            <span className="font-mono text-white text-[11px]">{prayerData.nextPrayer.time}</span>
          </div>
        </div>

        {/* Right: Single-Row Compact Horizontal Prayer Times (Never tall, never vertical, never clips) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar py-0.5 ms-auto">
          {prayerList.map((p) => {
            const isNext = prayerData.nextPrayer.key === p.key;
            const label = isUrdu ? p.labelUrdu : language === 'hi' ? p.labelHindi : p.labelEn;

            return (
              <div
                key={p.key}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] whitespace-nowrap shrink-0 transition-all ${
                  isNext
                    ? 'bg-emerald-600 text-white font-black shadow-xs ring-1 ring-emerald-300/60'
                    : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                <span className={`text-[10px] sm:text-[11px] ${isNext ? 'font-black' : 'text-slate-400 font-bold'}`}>
                  {label}
                </span>
                <span className="font-mono font-bold text-[10px] sm:text-[11px] text-white tracking-tight">
                  {p.time.replace(/ (AM|PM)/, '')}
                </span>
                <span className={`text-[8.5px] uppercase font-mono ${isNext ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {p.time.includes('AM') ? 'AM' : 'PM'}
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
};
