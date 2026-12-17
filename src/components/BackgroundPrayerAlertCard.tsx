import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  ShieldAlert,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { PushErrorCode } from '../lib/callAlerts';

const TEST_DELAY_SECONDS = 8;

function getLocalizedErrorGuidance(
  errorCode: PushErrorCode | null,
  lang: 'ur' | 'hi' | 'en'
): string | null {
  if (!errorCode) return null;
  const isUrdu = lang === 'ur';
  const isHindi = lang === 'hi';

  switch (errorCode) {
    case 'permission_denied':
      return isUrdu
        ? 'براؤزر میں نوٹیفکیشن کی اجازت بلاک ہے۔ ایڈریس بار کے تالے/سیٹنگز آئیکن پر دبائیں، Notifications کو Allow کریں اور دوبارہ چیک کریں۔'
        : isHindi
          ? 'ब्राउज़र में नोटिफ़िकेशन अनुमति ब्लॉक है। एड्रेस बार के लॉक/सेटिंग्स आइकन पर टैप करें, Notifications को Allow करें और फिर जाँचें।'
          : 'Notifications are blocked in your browser. Open Site Settings from the address bar lock icon, allow Notifications, then re-check.';
    case 'permission_dismissed':
      return isUrdu
        ? 'آپ نے نوٹیفکیشن کی اجازت کا باکس بند کر دیا۔ بیک گراؤنڈ الرٹ چالو کرنے کے لیے دوبارہ بٹن دبائیں اور Allow منتخب کریں۔'
        : isHindi
          ? 'आपने अनुमति प्रॉम्प्ट बंद कर दिया। बैकग्राउंड अलर्ट चालू करने के लिए फिर से बटन दबाएं और Allow चुनें।'
          : 'The permission prompt was dismissed. Tap Enable again and choose Allow to receive closed-app prayer alerts.';
    case 'ios_not_standalone':
      return isUrdu
        ? 'آئی فون (Safari) پر ایپ بند ہونے کے بعد پش نوٹیفکیشن کے لیے پہلے Share بٹن دبائیں اور "Add to Home Screen" کر کے وہاں سے ایپ کھولیں۔'
        : isHindi
          ? 'iPhone (Safari) में ऐप बंद होने पर पुश अलर्ट पाने के लिए पहले Share दबाएं और "Add to Home Screen" करके होम स्क्रीन से ऐप खोलें।'
          : 'On iPhone/iPad Safari, tap Share and choose "Add to Home Screen", then open the installed app to enable closed-app Push alerts.';
    case 'iframe_restricted':
      return isUrdu
        ? 'یہ صفحہ ایمبیڈڈ ونڈو کے اندر کھلا ہے جہاں براؤزر نوٹیفکیشن پرامپٹ روک دیتا ہے۔ براہِ کرم ایپ کو براؤزر کے نئے ٹیب میں کھول کر اجازت دیں۔'
        : isHindi
          ? 'यह पेज एम्बेडेड फ़्रेम में खुला है जहाँ ब्राउज़र नोटिफ़िकेशन प्रॉम्प्ट रोक देता है। कृपया ऐप को सीधे नए ब्राउज़र टैब में खोलें।'
          : 'Browser notification prompts are restricted inside embedded frames. Open the app directly in a full browser tab to subscribe.';
    case 'insecure_context':
      return isUrdu
        ? 'پش نوٹیفکیشن کے لیے محفوظ HTTPS کنکشن ضروری ہے۔'
        : isHindi
          ? 'पुश नोटिफ़िकेशन के लिए सुरक्षित HTTPS कनेक्शन ज़रूरी है।'
          : 'Web Push requires a secure HTTPS connection.';
    case 'offline':
      return isUrdu
        ? 'انٹرنیٹ کنکشن موجود نہیں۔ آن لائن ہونے کے بعد دوبارہ کوشش کریں۔'
        : isHindi
          ? 'इंटरनेट कनेक्शन नहीं है। ऑनलाइन आने के बाद फिर कोशिश करें।'
          : 'You appear to be offline. Reconnect to the internet and tap Retry.';
    case 'sw_activation_timeout':
    case 'sw_registration_failed':
      return isUrdu
        ? 'بیک گراؤنڈ سروس ورکر فعال نہیں ہو سکا۔ صفحہ ریفریش کریں یا نیچے "دوبارہ سیٹ اپ کریں" دبائیں۔'
        : isHindi
          ? 'बैकग्राउंड सर्विस वर्कर सक्रिय नहीं हो सका। नीचे "दोबारा सेटअप करें" दबाएं या पेज रीलोड करें।'
          : 'The background Service Worker did not finish activating. Tap Retry Setup or refresh the page.';
    case 'vapid_fetch_failed':
    case 'server_sync_failed':
      return isUrdu
        ? 'سرور سے پش کنکشن مکمل نہیں ہو سکا۔ کچھ لمحوں بعد دوبارہ کوشش کریں۔'
        : isHindi
          ? 'सर्वर से पुश रजिस्ट्रेशन पूरा नहीं हो सका। थोड़ी देर बाद फिर कोशिश करें।'
          : 'Could not reach the push server to register this device. Please retry in a moment.';
    case 'push_subscribe_failed':
    case 'subscription_expired':
      return isUrdu
        ? 'اس ڈیوائس کی پرانی پش سبسکرپشن ختم ہو گئی تھی۔ "مرمت / ری سنک" دبا کر نئی سبسکرپشن بنائیں۔'
        : isHindi
          ? 'इस डिवाइस की पुरानी पुश सब्सक्रिप्शन समाप्त हो गई थी। "रिपेयर / री-सिंक" दबाकर नया सब्सक्रिप्शन बनाएं।'
          : 'This device push subscription expired or failed to bind. Tap Repair Subscription to recreate it cleanly.';
    case 'unsupported_browser':
      return isUrdu
        ? 'یہ براؤزر Web Push API کو سپورٹ نہیں کرتا۔ مکمل بیک گراؤنڈ الرٹ کے لیے Chrome، Edge یا جدید Safari استعمال کریں۔'
        : isHindi
          ? 'यह ब्राउज़र Web Push API को सपोर्ट नहीं करता। बैकग्राउंड अलर्ट के लिए Chrome, Edge या नए Safari का उपयोग करें।'
          : 'This browser does not support background Web Push. Use Chrome, Edge, Firefox, or installed Safari PWA.';
    default:
      return isUrdu
        ? 'بیک گراؤنڈ الرٹ سیٹ اپ میں مسئلہ آیا۔ نیچے دوبارہ کوشش کریں۔'
        : isHindi
          ? 'बैकग्राउंड अलर्ट सेटअप में त्रुटि आई। कृपया नीचे फिर से प्रयास करें।'
          : 'Background push setup encountered an error. Please retry below.';
  }
}

export const BackgroundPrayerAlertCard: React.FC = () => {
  const { language } = useMosque();
  const {
    pushState,
    pushErrorCode,
    pushErrorDetail,
    pushSubscribed,
    isNativeAndroidApk,
    scheduledPrayerCount,
    backgroundScheduleSyncedAt,
    userSilentMode,
    toggleUserSilentMode,
    enableAllUserAlerts,
    disableBackgroundPush,
    repairPushSubscription,
    refreshPushStatus,
    sendTestNamazBackgroundPush,
  } = usePrayerAlerts();

  const [testingPush, setTestingPush] = useState(false);
  const [countdownSec, setCountdownSec] = useState<number>(0);
  const [testFeedback, setTestFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [repairing, setRepairing] = useState(false);

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  useEffect(() => {
    if (countdownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCountdownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownSec]);

  const isActive = pushState === 'active' || (isNativeAndroidApk && pushSubscribed);
  const isBusy = pushState === 'subscribing' || repairing;

  const syncedTimeLabel = backgroundScheduleSyncedAt
    ? new Date(backgroundScheduleSyncedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const statusHeadline = (() => {
    if (isActive) {
      return isUrdu
        ? 'فعال · ایپ بند ہونے پر بھی عین نماز کے وقت پش الرٹ'
        : isHindi
          ? 'सक्रिय · ऐप बंद होने पर भी ठीक नमाज़ के समय पुश अलर्ट'
          : 'Active · Closed-App Push at Exact Prayer Start';
    }
    if (pushState === 'checking') {
      return isUrdu
        ? 'سبسکرپشن اسٹیٹس چیک ہو رہا ہے...'
        : isHindi
          ? 'सब्सक्रिप्शन स्टेटस जाँचा जा रहा है...'
          : 'Checking background push status...';
    }
    if (pushState === 'subscribing') {
      return isUrdu
        ? 'سروس ورکر اور پش سبسکرپشن فعال کی جا رہی ہے...'
        : isHindi
          ? 'सर्विस वर्कर और पुश सब्सक्रिप्शन सक्रिय किया जा रहा है...'
          : 'Activating Service Worker & Push subscription...';
    }
    if (pushState === 'denied') {
      return isUrdu
        ? 'نوٹیفکیشن اجازت بلاک ہے'
        : isHindi
          ? 'नोटिफ़िकेशन अनुमति ब्लॉक है'
          : 'Notifications Blocked by Browser';
    }
    if (pushState === 'ios_install_required') {
      return isUrdu
        ? 'ہوم اسکرین پر انسٹال ضروری ہے (iOS)'
        : isHindi
          ? 'होम स्क्रीन पर इंस्टॉल ज़रूरी है (iOS)'
          : 'Install to Home Screen Required (iOS)';
    }
    if (pushState === 'iframe_blocked') {
      return isUrdu
        ? 'نئے براؤزر ٹیب میں کھول کر اجازت دیں'
        : isHindi
          ? 'नए ब्राउज़र टैब में खोलकर अनुमति दें'
          : 'Open in Full Browser Tab to Enable';
    }
    if (pushState === 'unsupported') {
      return isUrdu
        ? 'یہ براؤزر بیک گراؤنڈ پش سپورٹ نہیں کرتا'
        : isHindi
          ? 'यह ब्राउज़र बैकग्राउंड पुश सपोर्ट नहीं करता'
          : 'Background Push Unsupported';
    }
    if (pushState === 'error') {
      return isUrdu
        ? 'سیٹ اپ مکمل نہیں ہو سکا — دوبارہ کوشش کریں'
        : isHindi
          ? 'सेटअप पूरा नहीं हुआ — फिर प्रयास करें'
          : 'Push Subscription Needs Attention';
    }
    return isUrdu
      ? 'بند — ایپ بند ہونے پر عین نماز کے وقت الرٹ پانے کے لیے چالو کریں'
      : isHindi
        ? 'बंद — ऐप बंद होने पर ठीक नमाज़ के वक़्त अलर्ट पाने के लिए चालू करें'
        : 'Not Enabled · Turn on for closed-app exact prayer alerts';
  })();

  const guidanceMessage = getLocalizedErrorGuidance(pushErrorCode, language);

  const handleDelayedClosedAppTest = async () => {
    if (testingPush || countdownSec > 0) return;
    setTestingPush(true);
    setTestFeedback(null);
    try {
      const res = await sendTestNamazBackgroundPush(undefined, TEST_DELAY_SECONDS);
      if (res.ok) {
        setCountdownSec(res.delaySeconds || TEST_DELAY_SECONDS);
        setTestFeedback({
          type: 'ok',
          text: isUrdu
            ? `ٹیسٹ پش شیڈول ہو گیا! اب ایپ بند یا منیمائز کر دیں — ${res.delaySeconds || TEST_DELAY_SECONDS} سیکنڈ میں حقیقی بیک گراؤنڈ نوٹیفکیشن آئے گا۔`
            : isHindi
              ? `टेस्ट पुश शेड्यूल हो गया! अब ऐप बंद या मिनिमाइज़ कर दें — ${res.delaySeconds || TEST_DELAY_SECONDS} सेकंड में असली बैकग्राउंड नोटिफ़िकेशन आएगा।`
              : `Test push scheduled! Minimize or close the app now — a real OS Push notification will arrive in ${res.delaySeconds || TEST_DELAY_SECONDS}s.`,
        });
      } else {
        setTestFeedback({
          type: 'error',
          text:
            res.error === 'subscription_expired' || res.error === 'push_not_subscribed'
              ? isUrdu
                ? 'سبسکرپشن پرانی ہو گئی تھی۔ "مرمت / ری سنک" دبا کر دوبارہ چیک کریں۔'
                : isHindi
                  ? 'सब्सक्रिप्शन समाप्त हो गया था। "रिपेयर / री-सिंक" दबाकर फिर जाँचें।'
                  : 'Push subscription expired or missing. Tap Repair & Re-sync and try again.'
              : isUrdu
                ? `ٹیسٹ پش ناکام رہا (${res.error || 'خرابی'})۔`
                : isHindi
                  ? `टेस्ट पुश असफल रहा (${res.error || 'त्रुटि'})।`
                  : `Test push failed (${res.error || 'error'}).`,
        });
      }
    } finally {
      setTestingPush(false);
    }
  };

  const handleRepair = async () => {
    setRepairing(true);
    setTestFeedback(null);
    try {
      const ok = await repairPushSubscription();
      if (ok) {
        setTestFeedback({
          type: 'ok',
          text: isUrdu
            ? 'سروس ورکر اور 7 دن کا عین نماز شیڈول کامیابی سے ری سنک ہو گیا!'
            : isHindi
              ? 'सर्विस वर्कर और 7 दिनों का सटीक नमाज़ शेड्यूल सफलतापूर्वक री-सिंक हो गया!'
              : 'Service Worker and 7-day exact prayer schedule re-synced successfully!',
        });
      }
    } finally {
      setRepairing(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isActive
                ? 'bg-emerald-700 text-white'
                : pushState === 'denied' || pushState === 'error'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-slate-100 text-slate-800'
            }`}
          >
            {isBusy ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isActive ? (
              <Bell className="w-5 h-5" />
            ) : pushState === 'denied' || pushState === 'error' ? (
              <ShieldAlert className="w-5 h-5" />
            ) : (
              <Smartphone className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-black text-slate-900 leading-tight">
              {isUrdu
                ? 'بیک گراؤنڈ اوقاتِ نماز پش الرٹ'
                : isHindi
                  ? 'बैकग्राउंड नमाज़ टाइम पुश अलर्ट'
                  : 'Closed-App Prayer Push Alerts'}
            </h3>
            <p
              className={`text-xs font-bold mt-1 ${
                isActive
                  ? 'text-emerald-800'
                  : pushState === 'denied' || pushState === 'error'
                    ? 'text-amber-800'
                    : 'text-slate-600'
              }`}
            >
              {statusHeadline}
            </p>
            {/* Clean Unboxed Live Health Metadata */}
            {isActive && (
              <p className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>
                  {isUrdu
                    ? 'وقت: عین نماز شروع ہونے پر'
                    : isHindi
                      ? 'समय: ठीक नमाज़ शुरू होने पर'
                      : 'Trigger: Exact prayer start'}
                </span>
                {scheduledPrayerCount > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isUrdu
                        ? `${scheduledPrayerCount} اوقات شیڈول`
                        : isHindi
                          ? `${scheduledPrayerCount} नमाज़ शेड्यूल`
                          : `${scheduledPrayerCount} prayers synced`}
                    </span>
                  </>
                )}
                {syncedTimeLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isUrdu
                        ? `آخری سنک ${syncedTimeLabel}`
                        : isHindi
                          ? `अंतिम सिंक ${syncedTimeLabel}`
                          : `Synced ${syncedTimeLabel}`}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Contextual Error / Permission Troubleshooting Box */}
      {!isActive && guidanceMessage && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950 space-y-1.5">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-semibold">{guidanceMessage}</p>
          </div>
          {pushErrorDetail && pushState === 'error' && (
            <p className="text-[11px] text-amber-800/90 font-mono ps-6 break-all">
              {pushErrorDetail}
            </p>
          )}
        </div>
      )}

      {/* Active Countdown & Feedback Banner for Delayed Closed-App Test Push */}
      {testFeedback && (
        <div
          className={`rounded-2xl border p-3.5 text-xs font-bold flex items-start gap-2.5 ${
            testFeedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {testFeedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          )}
          <div className="min-w-0 flex-1 space-y-1">
            <p className="leading-relaxed">{testFeedback.text}</p>
            {countdownSec > 0 && (
              <p className="font-mono tabular-nums text-emerald-800">
                {isUrdu
                  ? `الٹی گنتی: ${countdownSec} سیکنڈ باقی...`
                  : isHindi
                    ? `काउंटडाउन: ${countdownSec} सेकंड शेष...`
                    : `Arriving in ${countdownSec}s — you may close or minimize now...`}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Primary Contextual Action Row */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!isActive && pushState !== 'denied' && pushState !== 'ios_install_required' && pushState !== 'unsupported' && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void enableAllUserAlerts()}
            className="min-h-[48px] flex-1 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-65 text-white text-sm font-black flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            {isBusy ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : (
              <Bell className="w-4 h-4 shrink-0" />
            )}
            <span>
              {pushState === 'error'
                ? isUrdu
                  ? 'دوبارہ سیٹ اپ کریں (Retry)'
                  : isHindi
                    ? 'दोबारा सेटअप करें (Retry)'
                    : 'Retry Push Setup'
                : isUrdu
                  ? 'بیک گراؤنڈ نماز الرٹ چالو کریں'
                  : isHindi
                    ? 'बैकग्राउंड नमाज़ अलर्ट चालू करें'
                    : 'Enable Closed-App Prayer Alerts'}
            </span>
          </button>
        )}

        {(pushState === 'denied' || pushState === 'iframe_blocked' || pushState === 'ios_install_required') && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void refreshPushStatus()}
            className="min-h-[46px] flex-1 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-65 text-white text-xs font-black flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 shrink-0 ${isBusy ? 'animate-spin' : ''}`} />
            <span>
              {isUrdu
                ? 'اجازت دوبارہ چیک کریں'
                : isHindi
                  ? 'अनुमति दोबारा जाँचें'
                  : 'Re-check Permission'}
            </span>
          </button>
        )}

        {isActive && (
          <>
            <button
              type="button"
              disabled={testingPush || countdownSec > 0 || isBusy}
              onClick={() => void handleDelayedClosedAppTest()}
              className="min-h-[46px] flex-1 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-65 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
            >
              {testingPush ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Send className="w-4 h-4 shrink-0" />
              )}
              <span>
                {countdownSec > 0
                  ? isUrdu
                    ? `پش آ رہا ہے (${countdownSec}s)...`
                    : isHindi
                      ? `पुश आ रहा है (${countdownSec}s)...`
                      : `Push in ${countdownSec}s...`
                  : isUrdu
                    ? `بند ایپ ٹیسٹ پش (${TEST_DELAY_SECONDS}s)`
                    : isHindi
                      ? `बंद ऐप टेस्ट पुश (${TEST_DELAY_SECONDS}s)`
                      : `Test Closed-App Push (${TEST_DELAY_SECONDS}s)`}
              </span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleRepair()}
              className="min-h-[46px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200 text-xs font-black flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${repairing ? 'animate-spin' : ''}`} />
              <span>{isUrdu ? 'مرمت / ری سنک' : isHindi ? 'रिपेयर / री-सिंक' : 'Re-sync'}</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => void disableBackgroundPush()}
              className="min-h-[46px] px-3.5 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-800 border border-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              <BellOff className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Turn Off'}</span>
            </button>
          </>
        )}
      </div>

      {/* Inline Alert Audio Toggle Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              userSilentMode ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
            }`}
          >
            {userSilentMode ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-slate-900 truncate">
              {isUrdu
                ? userSilentMode
                  ? 'فضیلت آواز بند (میوٹ)'
                  : 'اردو فضیلت آواز چالو'
                : isHindi
                  ? userSilentMode
                    ? 'फ़ज़ीलत आवाज़ बंद (म्यूट)'
                    : 'उर्दू फ़ज़ीलत आवाज़ चालू'
                  : userSilentMode
                    ? 'Alert Audio Muted'
                    : 'Alert Audio Active'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">
              {isUrdu
                ? 'اس ڈیوائس پر نماز الرٹ کی آواز بند یا چالو کریں'
                : isHindi
                  ? 'इस डिवाइस पर नमाज़ अलर्ट की आवाज़ म्यूट या चालू करें'
                  : 'Mute or unmute spoken prayer reminders on this device'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleUserSilentMode}
          className={`min-h-[40px] px-3.5 rounded-xl text-xs font-black whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
            userSilentMode
              ? 'bg-amber-100 text-amber-900 border-amber-300'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
          }`}
        >
          {userSilentMode
            ? isUrdu
              ? 'میوٹ'
              : isHindi
                ? 'म्यूट'
                : 'Muted'
            : isUrdu
              ? 'چالو'
              : isHindi
                ? 'चालू'
                : 'On'}
        </button>
      </div>
    </section>
  );
};
