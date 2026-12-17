import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { NamazAlertKey, PrayerKey } from '../lib/prayerTimes';
import { getPrayerFazilat } from '../lib/prayerFazilat';
import { HADITH_CYCLE_LENGTH } from '../lib/dailyHadiths';
import {
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  MoonStar,
  X,
  CheckCircle2,
  AlertCircle,
  Mic,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';

export const NamazAlertSettingsModal: React.FC = () => {
  const { language, isAdminRole } = useMosque();
  const {
    coords,
    prayerData,
    prayerOffsets,
    updatePrayerOffset,
    resetPrayerOffsets,
    alertPrefs,
    updatePrefs,
    updateQuietHours,
    muteForHours,
    muteUntilTomorrow,
    clearTemporaryMute,
    isMutedTemporarily,
    isQuietHoursActive,
    isSilencedNow,
    silenceReason,
    notificationPermission,
    requestNotificationPermission,
    voiceStatus,
    triggerTestAlert,
    isSettingsOpen,
    closeSettings,
  } = usePrayerAlerts();

  const [previewPrayer, setPreviewPrayer] = useState<NamazAlertKey>('fajr');

  if (!isSettingsOpen || !isAdminRole) return null;

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const dir = isUrdu ? 'rtl' : 'ltr';

  const cleanCity = (coords.locationName || 'ڈہرپور (Daharpur)').replace(/^📍\s*/, '');
  const nextName = isUrdu
    ? prayerData.nextPrayer.nameUrdu
    : isHindi
      ? prayerData.nextPrayer.nameHindi
      : prayerData.nextPrayer.nameEnglish;

  const muteUntilFormatted = alertPrefs.muteUntil
    ? new Date(alertPrefs.muteUntil).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const handleToggleMaster = async () => {
    const nextEnabled = !alertPrefs.enabled;
    updatePrefs({ enabled: nextEnabled });
    if (nextEnabled && notificationPermission === 'default') {
      await requestNotificationPermission();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs no-print"
      onClick={closeSettings}
    >
      <div
        role="dialog"
        aria-modal="true"
        dir={dir}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150 ${
          isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isSilencedNow
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
              }`}
            >
              {isSilencedNow ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-white truncate">
                {isUrdu
                  ? 'نماز الرٹس اور خاموش اوقات'
                  : isHindi
                    ? 'नमाज़ अलर्ट व साइलेंट आवर्स'
                    : 'Namaz Alerts & Quiet Hours'}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                {isUrdu
                  ? 'مقام کے مطابق ہر نماز سے 15 منٹ پہلے فضیلت یاد دہانی'
                  : isHindi
                    ? 'लोकेशन के अनुसार हर नमाज़ से 15 मिनट पहले फ़ज़ीलत अलर्ट'
                    : '15-minute Fazilat reminder synced to your live location'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeSettings}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            aria-label={isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Live Location & Next Namaz Summary Strip */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-slate-700 font-bold">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="truncate">{cleanCity}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600 shrink-0">
              <span>{isUrdu ? 'اگلی نماز:' : isHindi ? 'अगली नमाज़:' : 'Next:'}</span>
              <span className="font-black text-emerald-800">{nextName}</span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {prayerData.nextPrayer.time}
              </span>
            </div>
          </div>

          {/* Current Silence Status Feedback */}
          {silenceReason === 'muted' && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-black text-amber-900">
                  {isUrdu
                    ? 'عارضی خاموشی فعال ہے'
                    : isHindi
                      ? 'अस्थायी साइलेंट मोड चालू है'
                      : 'Alerts Temporarily Silenced'}
                </p>
                <p className="text-[11px] text-amber-800 mt-0.5 tabular-nums">
                  {isUrdu
                    ? `${muteUntilFormatted} تک کوئی الرٹ نہیں بجے گا`
                    : isHindi
                      ? `${muteUntilFormatted} तक कोई अलर्ट नहीं आएगा`
                      : `Silenced until ${muteUntilFormatted}`}
                </p>
              </div>
              <button
                type="button"
                onClick={clearTemporaryMute}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isUrdu ? 'دوبارہ آن کریں' : isHindi ? 'फिर चालू करें' : 'Resume'}
              </button>
            </div>
          )}

          {silenceReason === 'quiet_hours' && (
            <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center gap-3">
              <MoonStar className="w-5 h-5 text-indigo-700 shrink-0" />
              <p className="text-xs font-bold text-indigo-900 leading-relaxed">
                {isUrdu
                  ? `اس وقت مصروف/خاموش اوقات (${alertPrefs.quietHours.start} تا ${alertPrefs.quietHours.end}) جاری ہیں۔`
                  : isHindi
                    ? `अभी साइलेंट आवर्स (${alertPrefs.quietHours.start} से ${alertPrefs.quietHours.end}) सक्रिय हैं।`
                    : `Quiet Hours (${alertPrefs.quietHours.start} – ${alertPrefs.quietHours.end}) are active right now.`}
              </p>
            </div>
          )}

          {/* Master Alert & Chime Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Clock className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <p className="text-sm font-black text-slate-900">
                    {isUrdu
                      ? 'نماز سے 5 منٹ پہلے الرٹ'
                      : isHindi
                        ? 'नमाज़ से 5 मिनट पहले अलर्ट'
                        : '5-Minute Pre-Namaz Alerts'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isUrdu
                      ? 'فجر، ظہر، عصر، مغرب اور عشاء کے لیے خودکار یاد دہانی'
                      : isHindi
                        ? 'फ़ज्र, ज़ुहर, असर, मग़रिब व इशा के लिए ऑटो अलर्ट'
                        : 'Automatic alerts for all 5 daily prayers'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertPrefs.enabled}
                onClick={() => void handleToggleMaster()}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  alertPrefs.enabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    alertPrefs.enabled
                      ? isUrdu
                        ? '-translate-x-5'
                        : 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                {alertPrefs.soundEnabled ? (
                  <Volume2 className="w-5 h-5 text-slate-700 shrink-0" />
                ) : (
                  <VolumeX className="w-5 h-5 text-slate-400 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {isUrdu ? 'ہلکی الرٹ گھنٹی' : isHindi ? 'हल्की अलर्ट घंटी' : 'Soft Alert Chime'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isUrdu
                      ? 'جب آواز فضیلت بند ہو تو ہلکی گھنٹی بجے گی'
                      : isHindi
                        ? 'फ़ज़ीलत आवाज़ बंद होने पर हल्की घंटी बजेगी'
                        : 'Plays gentle chime when spoken voice is off'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertPrefs.soundEnabled}
                onClick={() => updatePrefs({ soundEnabled: !alertPrefs.soundEnabled })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  alertPrefs.soundEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    alertPrefs.soundEnabled
                      ? isUrdu
                        ? '-translate-x-5'
                        : 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <Mic className={`w-5 h-5 shrink-0 ${alertPrefs.voiceEnabled ? 'text-emerald-700' : 'text-slate-400'}`} />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {isUrdu
                      ? 'آواز میں نماز کی فضیلت'
                      : isHindi
                        ? 'आवाज़ में नमाज़ की फ़ज़ीलत'
                        : 'Spoken Fazilat Voice'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isUrdu
                      ? 'بغیر گھنٹی کے براہِ راست ہر نماز کی فضیلت اور حدیث سنائے'
                      : isHindi
                        ? 'बिना घंटी के सीधे हर नमाज़ की फ़ज़ीलत और हदीस सुनाए'
                        : 'Directly speaks each prayer’s virtue & Hadith without chime'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertPrefs.voiceEnabled}
                onClick={() => updatePrefs({ voiceEnabled: !alertPrefs.voiceEnabled })}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  alertPrefs.voiceEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    alertPrefs.voiceEnabled
                      ? isUrdu
                        ? '-translate-x-5'
                        : 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Browser Push Notification Permission Status */}
          <div className="pt-3 border-t border-slate-100">
            {notificationPermission === 'granted' ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isUrdu
                    ? 'براؤزر / ڈیوائس نوٹیفکیشن کی اجازت ملی ہوئی ہے'
                    : isHindi
                      ? 'ब्राउज़र / डिवाइस नोटिफिकेशन की अनुमति सक्रिय है'
                      : 'Browser & device push notifications are enabled'}
                </span>
              </div>
            ) : notificationPermission === 'denied' ? (
              <div className="flex items-start gap-2 text-xs text-rose-700 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {isUrdu
                    ? 'براؤزر نوٹیفکیشن بلاک ہیں — براؤزر سیٹنگز سے اجازت دیں (ایپ بینر پھر بھی کام کرے گا)'
                    : isHindi
                      ? 'ब्राउज़र नोटिफिकेशन ब्लॉक हैं — सेटिंग्स से अनुमति दें (इन-ऐप बैनर फिर भी दिखेगा)'
                      : 'Browser notifications are blocked in settings (in-app banner & chime will still work).'}
                </span>
              </div>
            ) : notificationPermission === 'default' ? (
              <button
                type="button"
                onClick={() => void requestNotificationPermission()}
                className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black transition-colors cursor-pointer"
              >
                {isUrdu
                  ? 'موبائل / براؤزر نوٹیفکیشن کی اجازت دیں'
                  : isHindi
                    ? 'मोबाइल / ब्राउज़र नोटिफिकेशन की अनुमति दें'
                    : 'Allow Device Push Notifications'}
              </button>
            ) : null}
          </div>

          {/* Quick Mute Shortcuts for Busy Hours */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black text-slate-900">
                {isUrdu
                  ? 'مصروف وقت کے لیے فوری خاموش کریں'
                  : isHindi
                    ? 'व्यस्त समय के लिए तुरंत म्यूट करें'
                    : 'Quick Silence for Busy Hours'}
              </p>
              {isMutedTemporarily && (
                <button
                  type="button"
                  onClick={clearTemporaryMute}
                  className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {isUrdu ? 'خاموشی ختم کریں' : isHindi ? 'म्यूट हटाएं' : 'Unmute'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { hours: 1, ur: '1 گھنٹہ', hi: '1 घंटा', en: '1 Hour' },
                { hours: 2, ur: '2 گھنٹے', hi: '2 घंटे', en: '2 Hours' },
                { hours: 4, ur: '4 گھنٹے', hi: '4 घंटे', en: '4 Hours' },
              ].map((opt) => (
                <button
                  key={opt.hours}
                  type="button"
                  onClick={() => muteForHours(opt.hours)}
                  className="min-h-[42px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-amber-50 hover:border-amber-300 border border-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isUrdu ? opt.ur : isHindi ? opt.hi : opt.en}
                </button>
              ))}
              <button
                type="button"
                onClick={muteUntilTomorrow}
                className="min-h-[42px] px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-amber-50 hover:border-amber-300 border border-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                {isUrdu ? 'کل فجر تک' : isHindi ? 'कल फ़ज्र तक' : 'Until Fajr'}
              </button>
            </div>
          </div>

          {/* Scheduled Daily Quiet Hours */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Clock className="w-4 h-4 text-indigo-700 shrink-0" />
                <div>
                  <p className="text-xs font-black text-slate-900">
                    {isUrdu
                      ? 'روزانہ مقررہ خاموش اوقات (Quiet Hours)'
                      : isHindi
                        ? 'दैनिक निर्धारित साइलेंट समय (Quiet Hours)'
                        : 'Scheduled Daily Quiet Hours'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isUrdu
                      ? 'دفتر، میٹنگ یا آرام کے وقت خودکار خاموشی'
                      : isHindi
                        ? 'ऑफिस, मीटिंग या आराम के समय ऑटो साइलेंट'
                        : 'Automatically silence alerts during busy daily windows'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertPrefs.quietHours.enabled}
                onClick={() =>
                  updateQuietHours({ enabled: !alertPrefs.quietHours.enabled })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  alertPrefs.quietHours.enabled ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    alertPrefs.quietHours.enabled
                      ? isUrdu
                        ? '-translate-x-5'
                        : 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {isUrdu ? 'شروع ہونے کا وقت' : isHindi ? 'शुरू समय' : 'Start Time'}
                </label>
                <input
                  type="time"
                  dir="ltr"
                  value={alertPrefs.quietHours.start}
                  onChange={(e) => updateQuietHours({ start: e.target.value })}
                  disabled={!alertPrefs.quietHours.enabled}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono text-sm font-bold disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  {isUrdu ? 'ختم ہونے کا وقت' : isHindi ? 'समाप्त समय' : 'End Time'}
                </label>
                <input
                  type="time"
                  dir="ltr"
                  value={alertPrefs.quietHours.end}
                  onChange={(e) => updateQuietHours({ end: e.target.value })}
                  disabled={!alertPrefs.quietHours.enabled}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 font-mono text-sm font-bold disabled:opacity-50"
                />
              </div>
            </div>
            {isQuietHoursActive && (
              <p className="text-[11px] font-bold text-indigo-700">
                {isUrdu
                  ? 'موجودہ وقت خاموش اوقات کے اندر ہے'
                  : isHindi
                    ? 'वर्तमान समय साइलेंट आवर्स के अंदर है'
                    : 'Current time falls inside your scheduled Quiet Hours'}
              </p>
            )}
          </div>

          {/* Per-Namaz +/- Minute Alignment Controls */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-black text-slate-900">
                  {isUrdu
                    ? 'مقامی مسجد سے وقت ملائیں (+/- منٹ)'
                    : isHindi
                      ? 'स्थानीय मस्जिद से समय मिलाएं (+/- मिनट)'
                      : 'Match Local Masjid Time (+/- Min)'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {isUrdu
                    ? 'اگر 1 منٹ کا فرق لگے تو یہاں سے برابر کر لیں'
                    : isHindi
                      ? 'यदि 1 मिनट का अंतर लगे तो यहाँ से मिला लें'
                      : 'Fine-tune any prayer time by minutes if needed'}
                </p>
              </div>
              {Object.values(prayerOffsets).some((v) => v !== 0) && (
                <button
                  type="button"
                  onClick={resetPrayerOffsets}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isUrdu ? 'ری سیٹ' : isHindi ? 'रीसेट' : 'Reset'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  { key: 'fajr', ur: 'فجر', hi: 'फ़ज्र', en: 'Fajr', time: prayerData.fajr },
                  { key: 'sunrise', ur: 'طلوع', hi: 'तुलू', en: 'Sunrise', time: prayerData.sunrise },
                  { key: 'dhuhr', ur: 'ظہر', hi: 'ज़ुहर', en: 'Dhuhr', time: prayerData.dhuhr },
                  { key: 'asr', ur: 'عصر', hi: 'असर', en: 'Asr', time: prayerData.asr },
                  { key: 'maghrib', ur: 'مغرب', hi: 'मग़रिब', en: 'Maghrib', time: prayerData.maghrib },
                  { key: 'isha', ur: 'عشاء', hi: 'इशा', en: 'Isha', time: prayerData.isha },
                ] as { key: PrayerKey; ur: string; hi: string; en: string; time: string }[]
              ).map((item) => {
                const offset = prayerOffsets[item.key] || 0;
                const label = isUrdu ? item.ur : isHindi ? item.hi : item.en;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-black text-slate-900 block leading-tight">
                        {label}
                      </span>
                      <span dir="ltr" className="text-[11px] font-mono font-bold text-emerald-700 tabular-nums">
                        {item.time}
                      </span>
                    </div>
                    <div dir="ltr" className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updatePrayerOffset(item.key, -1)}
                        disabled={offset <= -15}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        aria-label={`Decrease ${item.en} by 1 minute`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center font-mono text-xs font-black text-slate-800 tabular-nums">
                        {offset > 0 ? `+${offset}m` : `${offset}m`}
                      </span>
                      <button
                        type="button"
                        onClick={() => updatePrayerOffset(item.key, 1)}
                        disabled={offset >= 15}
                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        aria-label={`Increase ${item.en} by 1 minute`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5-Prayer Specific Fazilat & Daily Hadith Preview Selector */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-black text-slate-900">
              {isUrdu
                ? 'ہر نماز کی فضیلت اور خالص اردو آواز چیک کریں'
                : isHindi
                  ? 'हर नमाज़ की फ़ज़ीलत व शुद्ध उर्दू आवाज़ जांचें'
                  : 'Preview Prayer Virtue & Pure Urdu Masjid Voice'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {prayerData.obligatoryPrayers.map((p) => {
                const selected = previewPrayer === p.key;
                const label = isUrdu ? p.nameUrdu : isHindi ? p.nameHindi : p.nameEnglish;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => setPreviewPrayer(p.key)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {(() => {
              const previewHadith = getPrayerFazilat(previewPrayer, language, new Date());
              return (
                <div className="p-3.5 rounded-2xl bg-emerald-50/75 border border-emerald-200/80 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white">
                      {isUrdu
                        ? `آج کی فضیلت و حدیث · دن ${previewHadith.dayIndex + 1}/${HADITH_CYCLE_LENGTH}`
                        : isHindi
                          ? `फ़ज़ीलत व हदीस · दिन ${previewHadith.dayIndex + 1}/${HADITH_CYCLE_LENGTH}`
                          : `Virtue & Hadith · Day ${previewHadith.dayIndex + 1}/${HADITH_CYCLE_LENGTH}`}
                    </span>
                    <span className="text-emerald-900 font-black">
                      {previewHadith.reference}
                    </span>
                  </div>
                  <p className="text-xs font-black text-emerald-950 leading-relaxed">
                    {previewHadith.highlightQuote}
                  </p>
                  <p className="text-[11px] text-slate-700 leading-relaxed">
                    {previewHadith.message}
                  </p>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              // Trigger audio synchronously inside user click so browsers never block playback
              triggerTestAlert(previewPrayer);
              if (notificationPermission === 'default') {
                void requestNotificationPermission();
              }
            }}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              {voiceStatus === 'loading'
                ? isUrdu
                  ? 'اردو آواز تیار ہو رہی ہے...'
                  : isHindi
                    ? 'उर्दू आवाज़ लोड हो रही है...'
                    : 'Loading Urdu Voice...'
                : voiceStatus === 'playing' || voiceStatus === 'fallback'
                  ? isUrdu
                    ? 'اردو فضیلت چل رہی ہے...'
                    : isHindi
                      ? 'उर्दू फ़ज़ीलत चल रही है...'
                      : 'Playing Urdu Fazilat...'
                  : isUrdu
                    ? 'اردو فضیلت سنیں (ٹیسٹ)'
                    : isHindi
                      ? 'टेस्ट सुनें (उर्दू आवाज़)'
                      : 'Test Alert (Urdu Voice)'}
            </span>
          </button>

          <button
            type="button"
            onClick={closeSettings}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
          >
            {isUrdu ? 'محفوظ و بند کریں' : isHindi ? 'सहेजें व बंद करें' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
