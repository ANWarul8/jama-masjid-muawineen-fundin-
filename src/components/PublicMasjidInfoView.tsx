import React, { useEffect, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts, NamazSilentDurationMin } from '../context/PrayerAlertContext';
import { CustomizableIslamicClock } from './CustomizableIslamicClock';
import { HomeAnnouncementsBanner } from './HomeAnnouncementsBanner';
import { QiblaCompassCard } from './QiblaCompassCard';
import { AnnualTimetablePreviewModal } from './AnnualTimetablePreviewModal';
import { BackgroundPrayerAlertCard } from './BackgroundPrayerAlertCard';
import { downloadAnnualNamazTimetablePdf } from '../lib/annualTimetablePdf';
import { Language } from '../types';
import {
  Building2,
  MapPin,
  Sun,
  Moon,
  Clock,
  ShieldCheck,
  BellOff,
  FileDown,
  CheckCircle2,
  Navigation,
  Eye,
  Loader2,
} from 'lucide-react';

interface PublicMasjidInfoViewProps {
  onOpenLogin: () => void;
}

export const PublicMasjidInfoView: React.FC<PublicMasjidInfoViewProps> = ({
  onOpenLogin,
}) => {
  const { language, settings, tenants } = useMosque();
  const {
    coords,
    locating,
    locationError,
    locationPermissionState,
    resetToLiveGps,
    prayerData,
    prayerOffsets,
    autoSilentDuringNamaz,
    autoSilentDurationMin,
    setAutoSilentDuringNamaz,
    setAutoSilentDurationMin,
    isInNamazSilentWindow,
    activeSilentPrayerName,
  } = usePrayerAlerts();

  const [pdfYear, setPdfYear] = useState<number>(() => new Date().getFullYear());
  const [pdfLang, setPdfLang] = useState<Language>(language);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{
    current: number;
    total: number;
    label: string;
  } | null>(null);
  const [pdfDownloadedNote, setPdfDownloadedNote] = useState(false);

  // Auto-sync PDF & preview language whenever the user changes the app language
  useEffect(() => {
    setPdfLang(language);
  }, [language]);

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const defaultMosque = tenants.find((t) => t.isDefault) || tenants[0];

  const mosqueNames = {
    ur: defaultMosque?.nameUrdu || settings.mosqueNameUrdu || 'جامع مسجد ڈہرپور',
    hi: defaultMosque?.nameHindi || settings.mosqueNameHindi || 'जामा मस्जिद डहरपुर',
    en: defaultMosque?.nameEnglish || settings.mosqueNameEnglish || 'Jama Masjid Daharpur',
  };

  const mosqueTitle = isUrdu
    ? mosqueNames.ur
    : isHindi
      ? mosqueNames.hi
      : mosqueNames.en;

  const mosqueCity = defaultMosque?.city || settings.address || 'Daharpur';
  const cleanLocationName = (coords.locationName || mosqueCity).replace(/^📍\s*/, '');
  const precisePhysicalAddress = (coords.fullAddress || cleanLocationName).trim();
  const formattedCoords = `${Math.abs(coords.latitude).toFixed(5)}°${coords.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(coords.longitude).toFixed(5)}°${coords.longitude >= 0 ? 'E' : 'W'}`;
  const lastUpdatedLabel = coords.updatedAt
    ? new Date(coords.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  const locationSourceLabel =
    coords.source === 'gps'
      ? isUrdu
        ? 'لائیو GPS'
        : isHindi
          ? 'लाइव GPS'
          : 'Live GPS'
      : coords.source === 'ip'
        ? isUrdu
          ? 'نیٹ ورک لوکیشن'
          : isHindi
            ? 'नेटवर्क लोकेशन'
            : 'Network Location'
        : isUrdu
          ? 'ڈہرپور ڈیفالٹ'
          : isHindi
            ? 'डहरपुर डिफ़ॉल्ट'
            : 'Daharpur Default';

  const locationErrorMessage =
    locationError === 'gps_denied' || locationPermissionState === 'denied'
      ? isUrdu
        ? 'GPS لوکیشن کی اجازت بند ہے۔ براؤزر سیٹنگز سے Location Allow کریں تاکہ آپ کا درست مکمل پتہ ظاہر ہو سکے (فی الحال نیٹ ورک لوکیشن فعال ہے)۔'
        : isHindi
          ? 'GPS लोकेशन की अनुमति बंद है। सही पूरा पता देखने के लिए ब्राउज़र सेटिंग्स में Location Allow करें (अभी नेटवर्क लोकेशन चालू है)।'
          : 'GPS location permission is blocked. Allow Location access in your browser settings to show your exact street address (network fallback is active).'
      : locationError === 'gps_timeout'
        ? isUrdu
          ? 'GPS سگنل حاصل کرنے میں زیادہ وقت لگا۔ کھلی جگہ پر جا کر دوبارہ کوشش کریں۔'
          : isHindi
            ? 'GPS सिग्नल मिलने में समय लग गया। कृपया दोबारा अपडेट बटन दबाएँ।'
            : 'GPS signal timed out. Tap Refresh Live GPS to try again.'
        : locationError === 'gps_unavailable'
          ? isUrdu
            ? 'ڈیوائس سے GPS سگنل دستیاب نہیں ہے۔ فون کی Location/GPS سروس آن کریں۔'
            : isHindi
              ? 'डिवाइस से GPS सिग्नल उपलब्ध नहीं है। कृपया फ़ोन की Location/GPS चालू करें।'
              : 'Device GPS position is currently unavailable. Please check that Location Services are turned on.'
          : locationError === 'gps_unsupported'
            ? isUrdu
              ? 'یہ براؤزر GPS لوکیشن سپورٹ نہیں کرتا؛ نیٹ ورک لوکیشن استعمال ہو رہی ہے۔'
              : isHindi
                ? 'यह ब्राउज़र GPS लोकेशन सपोर्ट नहीं करता; नेटवर्क लोकेशन उपयोग हो रही है।'
                : 'This browser does not support HTML5 Geolocation; network location is active.'
            : locationError === 'geocode_failed'
              ? isUrdu
                ? 'GPS نقاط مل گئے ہیں، مگر انٹرنیٹ نہ ہونے کی وجہ سے مکمل پتہ لوڈ نہیں ہو سکا۔'
                : isHindi
                  ? 'GPS निर्देशांक मिल गए हैं, लेकिन नेटवर्क न होने के कारण पूरा पता लोड नहीं हो सका।'
                  : 'Live GPS coordinates received, but the full street address could not be fetched while offline.'
              : null;

  const prayerRows = [
    { key: 'fajr', labelUrdu: 'فجر', labelHindi: 'फ़ज्र', labelEn: 'Fajr', time: prayerData.fajr, icon: Moon },
    { key: 'sunrise', labelUrdu: 'طلوعِ آفتاب', labelHindi: 'सूर्योदय (तुलू)', labelEn: 'Sunrise', time: prayerData.sunrise, icon: Sun },
    { key: 'dhuhr', labelUrdu: 'ظہر', labelHindi: 'ज़ुहर', labelEn: 'Dhuhr', time: prayerData.dhuhr, icon: Sun },
    { key: 'asr', labelUrdu: 'عصر', labelHindi: 'असर', labelEn: 'Asr', time: prayerData.asr, icon: Sun },
    { key: 'maghrib', labelUrdu: 'مغرب', labelHindi: 'मग़रिब', labelEn: 'Maghrib', time: prayerData.maghrib, icon: Moon },
    { key: 'isha', labelUrdu: 'عشاء', labelHindi: 'इशा', labelEn: 'Isha', time: prayerData.isha, icon: Moon },
  ];

  const nextPrayerName = isUrdu
    ? prayerData.nextPrayer.nameUrdu
    : isHindi
      ? prayerData.nextPrayer.nameHindi
      : prayerData.nextPrayer.nameEnglish;

  const handleDownloadAnnualPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    setPdfDownloadedNote(false);
    setDownloadProgress({
      current: 0,
      total: 12,
      label:
        pdfLang === 'ur'
          ? 'پی ڈی ایف تیار ہو رہی ہے...'
          : pdfLang === 'hi'
            ? 'पीडीएफ तैयार हो रही है...'
            : 'Preparing 12-Month PDF...',
    });

    try {
      await downloadAnnualNamazTimetablePdf({
        year: pdfYear,
        coords,
        offsets: prayerOffsets,
        mosqueNames,
        language: pdfLang,
        onProgress: (current, total, label) => {
          setDownloadProgress({ current, total, label });
        },
      });
      setPdfDownloadedNote(true);
      window.setTimeout(() => setPdfDownloadedNote(false), 4000);
    } catch (err) {
      console.error('Failed to generate annual timetable PDF:', err);
    } finally {
      setDownloadingPdf(false);
      setDownloadProgress(null);
    }
  };

  const currentYear = new Date().getFullYear();
  const silentDurations: NamazSilentDurationMin[] = [15, 20, 30];
  const pdfLangOptions: { code: Language; label: string }[] = [
    { code: 'ur', label: 'اردو' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'en', label: 'English' },
  ];
  const pdfLangDisplayName =
    pdfLang === 'ur' ? 'اردو' : pdfLang === 'hi' ? 'हिन्दी' : 'English';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Prominent Home Screen Announcements Banner */}
      <HomeAnnouncementsBanner />

      {/* Live Namaz Auto-Silent Active Notice */}
      {isInNamazSilentWindow && (
        <div className="rounded-2xl bg-amber-950 text-amber-100 border border-amber-700/60 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
              <BellOff className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-white">
                {isUrdu
                  ? `نمازِ ${activeSilentPrayerName || ''} کے دوران خاموش موڈ فعال ہے`
                  : isHindi
                    ? `${activeSilentPrayerName || ''} नमाज़ के दौरान फ़ोन साइलेंट मोड चालू है`
                    : `Silent Mode Active for ${activeSilentPrayerName || 'Namaz'}`}
              </p>
              <p className="text-xs text-amber-200/90 mt-0.5">
                {isUrdu
                  ? `${autoSilentDurationMin} منٹ تک ایپ الرٹس خودکار طور پر خاموش رہیں گے۔`
                  : isHindi
                    ? `${autoSilentDurationMin} मिनट तक ऐप अलर्ट अपने आप खामोश रहेंगे।`
                    : `App audio and alerts are automatically silenced for ${autoSilentDurationMin} minutes.`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Customizable Analog/Digital Islamic Clock with Dual-Script Urdu & English Hijri Date */}
      <CustomizableIslamicClock />

      {/* Public Mosque Header Card with Accurate Live Location & City Switcher */}
      <section className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800 shadow-lg space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 flex items-center justify-center shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-emerald-300 tracking-wide">
                {isUrdu
                  ? 'مسجد کی عمومی معلومات اور درست لائیو اوقاتِ نماز'
                  : isHindi
                    ? 'मस्जिद की जानकारी व आपकी लाइव लोकेशन के सही नमाज़ समय'
                    : 'Live Location Prayer Timings & Masjid Info'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1 leading-snug">
                {mosqueTitle}
              </h2>

              {/* Dynamic Live GPS Physical Address Panel */}
              <div className="mt-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
                      {isUrdu
                        ? 'آپ کا موجودہ لائیو مکمل پتہ'
                        : isHindi
                          ? 'आपका वर्तमान लाइव पता'
                          : 'Your Current Live Physical Address'}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-white leading-snug mt-0.5 break-words">
                      {precisePhysicalAddress}
                    </p>
                  </div>
                </div>

                {/* Structured Metadata Line: Source · Accuracy · Precise Coordinates · Updated Time */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300 pt-1 border-t border-slate-700/70">
                  <span className="font-semibold text-emerald-300">{locationSourceLabel}</span>
                  {typeof coords.accuracyMeters === 'number' && coords.source === 'gps' && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-[11px] text-slate-300 tabular-nums" dir="ltr">
                        ±{coords.accuracyMeters}m
                      </span>
                    </>
                  )}
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums" dir="ltr">
                    {formattedCoords}
                  </span>
                  {lastUpdatedLabel && (
                    <>
                      <span className="text-slate-600 hidden sm:inline" aria-hidden="true">·</span>
                      <span className="text-[11px] text-slate-400 hidden sm:inline">
                        {isUrdu
                          ? `اپ ڈیٹ: ${lastUpdatedLabel}`
                          : isHindi
                            ? `अपडेट: ${lastUpdatedLabel}`
                            : `Updated ${lastUpdatedLabel}`}
                      </span>
                    </>
                  )}
                </div>

                {/* Live GPS Refresh Button */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={resetToLiveGps}
                    disabled={locating}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                    <span>
                      {locating
                        ? isUrdu
                          ? 'لائیو GPS پتہ تلاش کیا جا رہا ہے...'
                          : isHindi
                            ? 'लाइव GPS पता खोजा जा रहा है...'
                            : 'Fetching Live GPS Address...'
                        : isUrdu
                          ? 'لائیو GPS پتہ اپ ڈیٹ کریں'
                          : isHindi
                            ? 'लाइव GPS पता अपडेट करें'
                            : 'Refresh Live GPS Address'}
                    </span>
                  </button>
                </div>

                {locationErrorMessage && (
                  <p className="text-xs text-amber-300 font-semibold leading-relaxed">
                    {locationErrorMessage}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Next Prayer Highlight */}
        <div className="rounded-2xl bg-emerald-950/80 border border-emerald-500/35 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-300">
                {isUrdu
                  ? 'آنے والی نماز'
                  : isHindi
                    ? 'अगली नमाज़'
                    : 'Upcoming Prayer'}
              </p>
              <p className="text-xl font-black text-white mt-0.5">{nextPrayerName}</p>
            </div>
          </div>
          <div className="text-end">
            <p className="text-2xl sm:text-3xl font-mono font-black tabular-nums text-emerald-300">
              {prayerData.nextPrayer.time}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              {isUrdu
                ? 'عین نماز کے وقت بیک گراؤنڈ پش الرٹ'
                : isHindi
                  ? 'ठीक नमाज़ शुरू होने पर बैकग्राउंड पुश अलर्ट'
                  : 'Exact prayer-start background Push alert'}
            </p>
          </div>
        </div>
      </section>

      {/* Salana (Annual) Namaz Timetable — Prominent Top Placement Below Mosque Header */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black text-slate-900 leading-tight">
                {isUrdu
                  ? 'سالانہ نماز ٹائم ٹیبل (PDF)'
                  : isHindi
                    ? 'सालाना नमाज़ टाइमटेबल (PDF)'
                    : 'Annual Namaz Timetable (PDF)'}
              </h3>
              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{cleanLocationName}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isUrdu
                    ? 'مکمل 12 ماہ (جنوری–دسمبر)'
                    : isHindi
                      ? 'पूरे 12 महीने (जनवरी–दिसंबर)'
                      : 'Complete 12 Months (Jan–Dec)'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-800">
                  {isUrdu
                    ? `زبان: ${pdfLangDisplayName}`
                    : isHindi
                      ? `भाषा: ${pdfLangDisplayName}`
                      : `Language: ${pdfLangDisplayName}`}
                </span>
              </p>
            </div>
          </div>

          {/* Year & Language Controls */}
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* Quick Language Switcher (Auto-syncs with App Language) */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/90"
              role="group"
              aria-label="PDF language"
            >
              {pdfLangOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setPdfLang(opt.code)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    pdfLang === opt.code
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Year Selector */}
            <div
              className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/90"
              role="group"
              aria-label="Timetable year"
            >
              {[currentYear, currentYear + 1].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setPdfYear(yr)}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-mono font-black tabular-nums whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    pdfYear === yr
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live PDF Export Progress Bar */}
        {downloadingPdf && downloadProgress && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-emerald-900">
              <span>{downloadProgress.label}</span>
              <span className="font-mono tabular-nums" dir="ltr">
                {Math.round((downloadProgress.current / downloadProgress.total) * 100)}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-emerald-200 overflow-hidden">
              <div
                className="h-full bg-emerald-700 transition-all duration-200"
                style={{
                  width: `${Math.round((downloadProgress.current / downloadProgress.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Primary Actions: Preview + Download 12-Month PDF */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200/90 text-slate-900 border border-slate-300/80 text-sm font-black flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-emerald-800 shrink-0" />
            <span>
              {isUrdu
                ? 'ٹائم ٹیبل پیش نظارہ (Preview)'
                : isHindi
                  ? 'टाइमटेबल प्रीव्यू देखें (Preview)'
                  : 'Preview Timetable'}
            </span>
          </button>

          <button
            type="button"
            disabled={downloadingPdf}
            onClick={() => void handleDownloadAnnualPdf()}
            className="min-h-[48px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-65 text-white text-sm font-black flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            {downloadingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <FileDown className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">
              {downloadingPdf
                ? downloadProgress?.label ||
                  (isUrdu
                    ? 'پی ڈی ایف تیار ہو رہی ہے...'
                    : isHindi
                      ? 'पीडीएफ तैयार हो रही है...'
                      : 'Generating 12-Month PDF...')
                : isUrdu
                  ? `${pdfYear} سالانہ PDF ڈاؤن لوڈ کریں`
                  : isHindi
                    ? `${pdfYear} सालाना PDF डाउनलोड करें`
                    : `Download ${pdfYear} Annual PDF`}
            </span>
          </button>
        </div>

        {pdfDownloadedNote && (
          <p className="text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? `12 ماہ کا ٹائم ٹیبل (${pdfLangDisplayName}) پی ڈی ایف ڈاؤن لوڈ ہو گیا!`
                : isHindi
                  ? `पूरे 12 महीनों का टाइमटेबल (${pdfLangDisplayName}) PDF डाउनलोड हो गया!`
                  : `12-month ${pdfLangDisplayName} timetable PDF downloaded!`}
            </span>
          </p>
        )}
      </section>

      {/* Full Daily Namaz Schedule Grid */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900">
              {isUrdu
                ? 'آج کے اوقاتِ نماز'
                : isHindi
                  ? 'आज के नमाज़ के वक़्त'
                  : "Today's Prayer Timetable"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isUrdu
                ? `${cleanLocationName} کے مطابق پنجگانہ اوقات (حنفی)`
                : isHindi
                  ? `${cleanLocationName} के लिए पाँचों वक़्त की नमाज़ (हनफ़ी)`
                  : `Calculated live for ${cleanLocationName} (Karachi Hanafi)`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
          {prayerRows.map((p) => {
            const Icon = p.icon;
            const isNext = prayerData.nextPrayer.key === p.key;
            const label = isUrdu ? p.labelUrdu : isHindi ? p.labelHindi : p.labelEn;
            return (
              <div
                key={p.key}
                className={`rounded-2xl p-4 border transition-colors ${
                  isNext
                    ? 'bg-emerald-700 text-white border-emerald-600 shadow-md shadow-emerald-700/20'
                    : 'bg-slate-50/90 text-slate-900 border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-black ${isNext ? 'text-white' : 'text-slate-800'}`}>
                    {label}
                  </span>
                  <Icon className={`w-4 h-4 shrink-0 ${isNext ? 'text-emerald-200' : 'text-slate-400'}`} />
                </div>
                <p
                  className={`mt-2 text-lg sm:text-xl font-mono font-black tabular-nums ${
                    isNext ? 'text-white' : 'text-emerald-800'
                  }`}
                >
                  {p.time}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Silent Phone During Namaz */}
      <section>
        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    autoSilentDuringNamaz
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <BellOff className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    {isUrdu
                      ? 'نماز میں فون خاموش کریں'
                      : isHindi
                        ? 'नमाज़ में फ़ोन खामोश करें'
                        : 'Silent Phone During Namaz'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isUrdu
                      ? 'نماز کے وقت خودکار خاموشی ونڈو'
                      : isHindi
                        ? 'हर नमाज़ के वक़्त अपने आप साइलेंट मोड'
                        : 'Auto-silence window during every obligatory prayer'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={autoSilentDuringNamaz}
                onClick={() => setAutoSilentDuringNamaz(!autoSilentDuringNamaz)}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-black transition-colors cursor-pointer shrink-0 border ${
                  autoSilentDuringNamaz
                    ? 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-700'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                }`}
              >
                {autoSilentDuringNamaz
                  ? isUrdu
                    ? 'چالو (ON)'
                    : isHindi
                      ? 'चालू (ON)'
                      : 'ON'
                  : isUrdu
                    ? 'بند (OFF)'
                    : isHindi
                      ? 'बंद (OFF)'
                      : 'OFF'}
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-600">
                {isUrdu
                  ? 'خاموشی کا دورانیہ (ہر نماز کے بعد)'
                  : isHindi
                    ? 'खामोशी की अवधि (हर नमाज़ शुरू होने पर)'
                    : 'Auto-silence duration from prayer start'}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {silentDurations.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setAutoSilentDurationMin(mins);
                      if (!autoSilentDuringNamaz) {
                        setAutoSilentDuringNamaz(true);
                      }
                    }}
                    className={`min-h-[44px] rounded-xl text-xs font-mono font-black tabular-nums transition-colors cursor-pointer border ${
                      autoSilentDurationMin === mins && autoSilentDuringNamaz
                        ? 'bg-emerald-950 text-emerald-200 border-emerald-900'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {mins} {isUrdu ? 'منٹ' : isHindi ? 'मिनट' : 'min'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed pt-3 border-t border-slate-100">
            {isUrdu
              ? 'جب یہ آن ہو تو ہر نماز کے وقت ایپ کی تمام آوازیں خودکار طور پر خاموش ہو جاتی ہیں۔ مکمل سسٹم رنگ بند کرنے کے لیے موبائل کا DND/Silent بٹن بھی استعمال کریں۔'
              : isHindi
                ? 'चालू रहने पर हर नमाज़ के समय ऐप की सभी आवाज़ें व अलर्ट अपने आप बंद हो जाएंगे (एंड्रॉइड ऐप में सिस्टम DND के साथ काम करता है; वेब पर फ़ोन का रिंगर साइलेंट रखें)।'
                : 'Automatically mutes all app alerts during each prayer window (and triggers system DND in the Android app; on web browsers, also switch your phone ringer to silent).'}
          </p>
        </div>
      </section>

      {/* Live Qibla Direction Compass */}
      <QiblaCompassCard />

      {/* Guided Background Prayer Push Alert Card */}
      <BackgroundPrayerAlertCard />

      {/* Notice for Financial Records Access */}
      <section className="rounded-2xl bg-slate-100/90 border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-black text-slate-900">
              {isUrdu
                ? 'مسجد، معاونین اور مدرسہ کا حساب کتاب دیکھنا ہے؟'
                : isHindi
                  ? 'मस्जिद, मुआविनीन और मदरसे का हिसाब देखना है?'
                  : 'Looking for Masjid, Muawineen or Madrasa financial reports?'}
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              {isUrdu
                ? 'ممبر پن سے صرف مطالعہ کریں یا صدر / خزانچی اکاؤنٹ سے لاگ ان کریں۔'
                : isHindi
                  ? 'मेंबर पिन से रीड-ओनली रिपोर्ट देखें या सदर / ख़ज़ांची लॉगिन करें।'
                  : 'Unlock Read-Only financial reports with a Member PIN or sign in as Sadar / Khazanchi.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLogin}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black transition-colors cursor-pointer shrink-0"
        >
          {isUrdu ? 'لاگ ان پر جائیں' : isHindi ? 'लॉगिन पर जाएं' : 'Open Login'}
        </button>
      </section>
      {/* Full-Screen Formatted Annual Timetable Preview Modal */}
      <AnnualTimetablePreviewModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        year={pdfYear}
        onChangeYear={setPdfYear}
        pdfLang={pdfLang}
        onChangePdfLang={setPdfLang}
        coords={coords}
        offsets={prayerOffsets}
        mosqueNames={mosqueNames}
        downloadingPdf={downloadingPdf}
        downloadProgress={downloadProgress}
        onDownloadPdf={() => void handleDownloadAnnualPdf()}
      />
    </div>
  );
};
