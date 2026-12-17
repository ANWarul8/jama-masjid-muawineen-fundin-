import React, { useEffect, useState } from 'react';
import { PhoneCall, Video, CheckCircle2, X } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { unlockCallRingAudio } from '../lib/callAlerts';

const FIRST_OPEN_ASKED_KEY = 'mosque_first_open_alert_asked_v1';

interface FirstOpenCallPermissionModalProps {
  isInstalledApp?: boolean;
}

export const FirstOpenCallPermissionModal: React.FC<FirstOpenCallPermissionModalProps> = ({
  isInstalledApp = false,
}) => {
  const { language } = useMosque();
  const { enableAllUserAlerts } = usePrayerAlerts();
  const [visible, setVisible] = useState(false);
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    if (!isInstalledApp) {
      setVisible(false);
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const alreadyAsked = localStorage.getItem(FIRST_OPEN_ASKED_KEY) === 'true';
      if (!alreadyAsked && Notification.permission === 'default') {
        const timer = window.setTimeout(() => {
          setVisible(true);
        }, 1200);
        return () => window.clearTimeout(timer);
      }
      // Mark asked if user already granted or blocked outside modal so it never pops up later
      if (Notification.permission !== 'default' && !alreadyAsked) {
        localStorage.setItem(FIRST_OPEN_ASKED_KEY, 'true');
      }
    } catch {}
  }, [isInstalledApp]);

  if (!isInstalledApp || !visible) return null;

  const markAskedAndClose = () => {
    try {
      localStorage.setItem(FIRST_OPEN_ASKED_KEY, 'true');
    } catch {}
    setVisible(false);
  };

  const handleAllow = async () => {
    setActivating(true);
    unlockCallRingAudio();
    try {
      await enableAllUserAlerts();
    } finally {
      setActivating(false);
      markAskedAndClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs no-print"
      dir={language === 'ur' ? 'rtl' : 'ltr'}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-white truncate">
                {language === 'ur'
                  ? 'ویڈیو کال رنگ اور 5 منٹ نماز الرٹ'
                  : language === 'hi'
                    ? 'वीडियो कॉल रिंग व 5 मिनट नमाज़ अलर्ट'
                    : 'Call Ring & 5-Min Namaz Alerts'}
              </h2>
              <p className="text-[11px] text-emerald-300/90 truncate">
                {language === 'ur'
                  ? 'ایپ بند ہونے پر بھی بیک گراؤنڈ الرٹس کے لیے ایک بار اجازت'
                  : language === 'hi'
                    ? 'ऐप बंद होने पर भी बैकग्राउंड अलर्ट के लिए एक बार अनुमति'
                    : 'One-time setup for closed-app call & Namaz alerts'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={markAskedAndClose}
            className="w-9 h-9 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer shrink-0"
            aria-label={language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-slate-700 leading-relaxed font-medium">
            {language === 'ur'
              ? 'ایپ بند ہونے پر بھی جب ویڈیو میٹنگ شروع ہو تو واٹس ایپ کی طرح کال رنگ بجے، اور ہر نماز سے 5 منٹ پہلے اردو فضیلت و حدیث کا بیک گراؤنڈ الرٹ آئے۔ کیا آپ یہ الرٹس چالو کرنا چاہتے ہیں؟'
              : language === 'hi'
                ? 'ऐप बंद होने पर भी ग्रुप वीडियो कॉल शुरू होने पर WhatsApp की तरह रिंग बजे, और हर नमाज़ से 5 मिनट पहले उर्दू फ़ज़ीलत व हदीस का बैकग्राउंड अलर्ट आए। क्या आप अलर्ट चालू करना चाहते हैं?'
                : 'Allow WhatsApp-style ringing for incoming group video calls and real-time 5-minute pre-Namaz Urdu Fazilat & Hadith alerts — even when the app is closed.'}
          </p>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={markAskedAndClose}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {language === 'ur' ? 'ابھی نہیں' : language === 'hi' ? 'अभी नहीं' : 'Later'}
            </button>

            <button
              type="button"
              disabled={activating}
              onClick={() => void handleAllow()}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              {activating ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Video className="w-4 h-4 shrink-0" />
              )}
              <span>
                {activating
                  ? language === 'ur'
                    ? 'چالو ہو رہا ہے...'
                    : language === 'hi'
                      ? 'चालू हो रहा है...'
                      : 'Enabling...'
                  : language === 'ur'
                    ? 'تمام الرٹس چالو کریں'
                    : language === 'hi'
                      ? 'सभी अलर्ट चालू करें'
                      : 'Allow All Alerts'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
