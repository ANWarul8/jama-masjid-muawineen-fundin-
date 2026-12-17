import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Loader2, X } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { unlockCallRingAudio } from '../lib/callAlerts';

const INSTALLED_NOTIF_PROMPT_KEY = 'installed_app_notif_prompt_seen_v1';

interface StartupPermissionPromptProps {
  isInstalledApp: boolean;
}

/**
 * Respectful one-time Notification Permission prompt shown ONLY after the user
 * has downloaded and launched the installed standalone app.
 * Never shown on web browser links or before installation, and always dismissible
 * with clear "Allow Notifications" or "Later" actions.
 */
export const StartupPermissionPrompt: React.FC<StartupPermissionPromptProps> = ({
  isInstalledApp,
}) => {
  const { language } = useMosque();
  const { enableAllUserAlerts, refreshLocation, coords } = usePrayerAlerts();

  const [visible, setVisible] = useState<boolean>(false);
  const [requesting, setRequesting] = useState<boolean>(false);

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  useEffect(() => {
    if (!isInstalledApp) {
      setVisible(false);
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    try {
      const alreadyPrompted =
        localStorage.getItem(INSTALLED_NOTIF_PROMPT_KEY) === 'true';
      if (Notification.permission !== 'default') {
        if (!alreadyPrompted) {
          localStorage.setItem(INSTALLED_NOTIF_PROMPT_KEY, 'true');
        }
        setVisible(false);
        return;
      }

      if (!alreadyPrompted) {
        const timer = window.setTimeout(() => {
          setVisible(true);
        }, 800);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage access issues
    }
  }, [isInstalledApp]);

  if (!isInstalledApp || !visible) {
    return null;
  }

  const dismissPrompt = () => {
    try {
      localStorage.setItem(INSTALLED_NOTIF_PROMPT_KEY, 'true');
    } catch {
      // ignore
    }
    setVisible(false);
  };

  const handleAllow = async () => {
    if (requesting) return;
    setRequesting(true);
    unlockCallRingAudio();
    try {
      const result = await enableAllUserAlerts();
      if (result === 'granted' && coords.source !== 'gps') {
        refreshLocation();
      }
    } finally {
      setRequesting(false);
      dismissPrompt();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="installed-notif-title"
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs no-print"
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="bg-emerald-950 text-white px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="installed-notif-title"
                className="text-base sm:text-lg font-black text-white leading-snug"
              >
                {isUrdu
                  ? 'نوٹیفکیشن چالو کریں؟'
                  : isHindi
                    ? 'नोटिफ़िकेशन चालू करें?'
                    : 'Enable App Notifications?'}
              </h2>
              <p className="text-xs text-emerald-200/90 mt-0.5 leading-relaxed">
                {isUrdu
                  ? 'نماز کے اوقات اور مسجد کے اہم اعلانات کی بروقت اطلاع کے لیے۔'
                  : isHindi
                    ? 'नमाज़ के समय और मस्जिद के ज़रूरी एलान की तुरंत सूचना के लिए।'
                    : 'Receive prayer-time alerts and important Masjid announcements.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={dismissPrompt}
            className="min-h-[40px] min-w-[40px] rounded-xl text-emerald-200 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
            aria-label={isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {isUrdu
                  ? 'نماز کے اوقات پر خودکار بیک گراؤنڈ الرٹ'
                  : isHindi
                    ? 'नमाज़ के समय पर स्वतः बैकग्राउंड अलर्ट'
                    : 'Timely background prayer-time alerts'}
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                {isUrdu
                  ? 'مسجد کے اہم اعلانات اور کمیونٹی اپڈیٹس'
                  : isHindi
                    ? 'मस्जिद के ज़रूरी ऐलान और कम्युनिटी अपडेट्स'
                    : 'Important Masjid announcements and schedule updates'}
              </span>
            </li>
          </ul>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={dismissPrompt}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              {isUrdu ? 'ابھی نہیں' : isHindi ? 'बाद में' : 'Later'}
            </button>
            <button
              type="button"
              disabled={requesting}
              onClick={() => void handleAllow()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shadow-xs whitespace-nowrap"
            >
              {requesting ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <BellRing className="w-4 h-4 shrink-0" />
              )}
              <span>
                {requesting
                  ? isUrdu
                    ? 'چالو ہو رہا ہے...'
                    : isHindi
                      ? 'चालू हो रहा है...'
                      : 'Enabling...'
                  : isUrdu
                    ? 'اجازت دیں (Allow)'
                    : isHindi
                      ? 'अनुमति दें (Allow)'
                      : 'Allow Notifications'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
