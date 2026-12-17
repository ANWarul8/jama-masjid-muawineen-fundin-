import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MoreVertical,
  Share,
  Smartphone,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { Language } from '../types';

interface MandatoryInstallGateProps {
  isInstallable: boolean;
  justInstalled: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  isInAppBrowser: boolean;
  onInstall: () => Promise<boolean>;
  onContinueInBrowser?: () => void;
}

/**
 * PWA Install prompt shown when visitors open the app in a regular browser tab.
 * Includes a non-blocking "Continue in Browser" option and transparent legal links
 * to satisfy Google Play Store review and web accessibility requirements.
 */
export const MandatoryInstallGate: React.FC<MandatoryInstallGateProps> = ({
  isInstallable,
  justInstalled,
  isIOS,
  isAndroid,
  isInAppBrowser,
  onInstall,
  onContinueInBrowser,
}) => {
  const { language, setLanguage } = useMosque();
  const [installing, setInstalling] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const langOptions: { code: Language; label: string }[] = [
    { code: 'ur', label: 'اردو' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'en', label: 'English' },
  ];

  const handleInstallClick = async () => {
    if (installing) return;
    setInstalling(true);
    setInstallFeedback(null);
    try {
      const accepted = await onInstall();
      if (!accepted) {
        setInstallFeedback(
          isUrdu
            ? 'انسٹال منسوخ کر دیا گیا۔ ایپ استعمال کرنے کے لیے براہ کرم دوبارہ "ڈاؤن لوڈ / انسٹال کریں" دبائیں۔'
            : isHindi
              ? 'इंस्टॉल रद्द कर दिया गया। ऐप उपयोग करने के लिए कृपया फिर से "डाउनलोड / इंस्टॉल करें" दबाएँ।'
              : 'Installation was dismissed. Please tap Download & Install App again to continue.'
        );
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`min-h-screen w-full bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 ${
        isUrdu ? 'font-nastaleeq' : 'font-sans'
      }`}
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden">
        {/* Institutional Header */}
        <div className="bg-emerald-950 text-white px-5 py-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-emerald-400/50 bg-white shrink-0">
                <img
                  src="/icon.svg"
                  alt="App Icon"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-black text-white truncate">
                  Muawineen Unified Hub
                </div>
                <div className="text-[11px] text-emerald-300 font-semibold truncate">
                  {isUrdu
                    ? 'آفیشل اسلامی و کمیونٹی ایپ'
                    : isHindi
                      ? 'ऑफ़िशियल इस्लामी व कम्युनिटी ऐप'
                      : 'Official Islamic & Community App'}
                </div>
              </div>
            </div>

            {/* Language Switcher */}
            <div className="inline-flex items-center rounded-lg bg-white/10 p-0.5 border border-white/15 shrink-0">
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  className={`min-h-[32px] px-2.5 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    language === opt.code
                      ? 'bg-emerald-400 text-emerald-950'
                      : 'text-emerald-100 hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-black text-white leading-snug text-balance">
              {justInstalled
                ? isUrdu
                  ? 'ایپ کامیابی سے ڈاؤن لوڈ ہو گئی ہے!'
                  : isHindi
                    ? 'ऐप सफलतापूर्वक डाउनलोड हो गया है!'
                    : 'App Installed Successfully!'
                : isUrdu
                  ? 'بہتر تجربے کے لیے ایپ انسٹال کریں'
                  : isHindi
                    ? 'बेहतर अनुभव के लिए ऐप इंस्टॉल करें'
                    : 'Install App for Best Experience'}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {justInstalled
                ? isUrdu
                  ? 'اب اس براؤزر کو بند کریں اور اپنے موبائل کی ہوم اسکرین پر موجود ایپ آئیکن سے ایپ کھولیں۔'
                  : isHindi
                    ? 'अब इस ब्राउज़र को बंद करें और अपने मोबाइल की होम स्क्रीन पर बने ऐप आइकन से ऐप खोलें।'
                    : 'Close this browser tab and open Muawineen Unified Hub directly from your Home Screen.'
                : isUrdu
                  ? 'آف لائن اسلامی کتب، روزانہ حدیث اور تیز رفتار استعمال کے لیے ایپ انسٹال کریں یا نیچے براؤزر میں جاری رکھیں۔'
                  : isHindi
                    ? 'ऑफ़लाइन इस्लामी किताबों, रोज़ाना हदीस और तेज़ अनुभव के लिए ऐप इंस्टॉल करें, या सीधे ब्राउज़र में आगे बढ़ें।'
                    : 'Install the app for offline Islamic books and faster access, or continue directly in your browser below.'}
            </p>
          </div>
        </div>

        {/* Action Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {justInstalled ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5 text-emerald-950">
              <div className="flex items-center gap-2 text-sm font-black text-emerald-800">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  {isUrdu
                    ? 'ہوم اسکرین سے ایپ کھولیں'
                    : isHindi
                      ? 'होम स्क्रीन से ऐप खोलें'
                      : 'Launch From Your Home Screen'}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-emerald-900">
                {isUrdu
                  ? 'ڈاؤن لوڈ مکمل ہو گیا ہے۔ اپنے فون کے ایپ ڈراور یا ہوم اسکرین پر "Hisab-O-Kitab" آئیکن پر ٹیپ کریں۔'
                  : isHindi
                    ? 'डाउनलोड पूरा हो गया है। अपने फ़ोन की होम स्क्रीन या ऐप ड्रॉअर में "Hisab-O-Kitab" आइकन पर टैप करें।'
                    : 'Your app icon has been added to your device. Tap the "Hisab-O-Kitab" icon on your Home Screen to open all features.'}
              </p>
            </div>
          ) : (
            <>
              {/* Native 1-Tap Download Button (Chrome / Edge / Android) */}
              {isInstallable && (
                <button
                  type="button"
                  disabled={installing}
                  onClick={() => void handleInstallClick()}
                  className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.99] disabled:opacity-60 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer"
                >
                  <Download className="w-5 h-5 shrink-0" />
                  <span>
                    {installing
                      ? isUrdu
                        ? 'ڈاؤن لوڈ ہو رہا ہے...'
                        : isHindi
                          ? 'डाउनलोड हो रहा है...'
                          : 'Installing App...'
                      : isUrdu
                        ? 'ایپ ڈاؤن لوڈ / انسٹال کریں'
                        : isHindi
                          ? 'ऐप डाउनलोड / इंस्टॉल करें'
                          : 'Download & Install App'}
                  </span>
                </button>
              )}

              {/* In-App Browser Guidance (WhatsApp / Facebook / Instagram WebView) */}
              {isInAppBrowser && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3 text-amber-950">
                  <div className="flex items-center gap-2 text-xs font-black">
                    <ExternalLink className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      {isUrdu
                        ? 'واٹس ایپ / ان-ایپ براؤزر میں کھلا ہے'
                        : isHindi
                          ? 'यह लिंक WhatsApp / इन-ऐप ब्राउज़र में खुला है'
                          : 'Opened Inside an In-App Browser'}
                    </span>
                  </div>
                  <ol className="list-decimal ps-5 space-y-1.5 text-xs font-medium leading-relaxed">
                    <li>
                      {isUrdu
                        ? 'اوپر دائیں کونے میں تین نقطوں (⋮) یا "Open in Browser" پر ٹیپ کر کے Chrome یا Safari میں کھولیں۔'
                        : isHindi
                          ? 'ऊपर दाएँ कोने में तीन डॉट (⋮) पर टैप करके "Open in Chrome / Browser" चुनें।'
                          : 'Tap the menu (⋮) in the corner and choose "Open in Chrome" or "Open in Safari".'}
                    </li>
                    <li>
                      {isUrdu
                        ? 'اس کے بعد "ایپ ڈاؤن لوڈ / انسٹال کریں" بٹن دبا کر ایپ انسٹال کریں۔'
                        : isHindi
                          ? 'इसके बाद "ऐप डाउनलोड / इंस्टॉल करें" दबाकर ऐप इंस्टॉल करें।'
                          : 'Then tap Download & Install App to add it to your Home Screen.'}
                    </li>
                  </ol>
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white hover:bg-amber-100/60 border border-amber-300 text-amber-950 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" />
                        <span>
                          {isUrdu ? 'لنک کاپی ہو گیا!' : isHindi ? 'लिंक कॉपी हो गया!' : 'Link Copied!'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>
                          {isUrdu
                            ? 'لنک کاپی کریں (Chrome میں کھولنے کے لیے)'
                            : isHindi
                              ? 'लिंक कॉपी करें (Chrome में खोलने के लिए)'
                              : 'Copy App Link for Chrome / Safari'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* iOS Safari Guided Install */}
              {!isInstallable && isIOS && !isInAppBrowser && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-slate-800">
                  <div className="flex items-center gap-2 text-xs font-black text-slate-900">
                    <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      {isUrdu
                        ? 'آئی فون / آئی پیڈ میں ڈاؤن لوڈ کرنے کا طریقہ:'
                        : isHindi
                          ? 'iPhone / iPad में डाउनलोड करने का तरीका:'
                          : 'How to Install on iPhone / iPad:'}
                    </span>
                  </div>
                  <ol className="list-decimal ps-5 space-y-2 text-xs font-medium leading-relaxed">
                    <li className="flex items-center gap-1.5 flex-wrap">
                      <span>
                        {isUrdu
                          ? 'نیچے Safari کے Share آئیکن پر ٹیپ کریں'
                          : isHindi
                            ? 'नीचे Safari के Share आइकन पर टैप करें'
                            : 'Tap the Share icon in Safari'}
                      </span>
                      <Share className="w-3.5 h-3.5 text-emerald-700 inline shrink-0" />
                    </li>
                    <li>
                      {isUrdu
                        ? 'نیچے اسکرول کر کے "Add to Home Screen" پر ٹیپ کریں اور Add دبائیں۔'
                        : isHindi
                          ? 'नीचे स्क्रॉल कर "Add to Home Screen" चुनें और Add दबाएँ।'
                          : 'Scroll down, tap "Add to Home Screen", then tap Add.'}
                    </li>
                    <li>
                      {isUrdu
                        ? 'اپنی ہوم اسکرین سے ایپ کھولیں۔'
                        : isHindi
                          ? 'अब अपनी होम स्क्रीन से ऐप खोलें।'
                          : 'Launch the app from your Home Screen icon.'}
                    </li>
                  </ol>
                </div>
              )}

              {/* Android / Desktop Browser Fallback Instructions when native prompt isn't available */}
              {!isInstallable && !isIOS && !isInAppBrowser && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-slate-800">
                  <div className="flex items-center gap-2 text-xs font-black text-slate-900">
                    <Download className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      {isAndroid
                        ? isUrdu
                          ? 'اینڈرائیڈ فون میں ایپ انسٹال کرنے کا طریقہ:'
                          : isHindi
                            ? 'Android फ़ोन में ऐप इंस्टॉल करने का तरीका:'
                            : 'How to Install on Android:'
                        : isUrdu
                          ? 'براؤزر سے ایپ انسٹال کرنے کا طریقہ:'
                          : isHindi
                            ? 'ब्राउज़र से ऐप इंस्टॉल करने का तरीका:'
                            : 'How to Install from Browser:'}
                    </span>
                  </div>
                  <ol className="list-decimal ps-5 space-y-2 text-xs font-medium leading-relaxed">
                    <li className="flex items-center gap-1 flex-wrap">
                      <span>
                        {isUrdu
                          ? 'براؤزر کے اوپر کونے میں مینو آئیکن پر ٹیپ کریں'
                          : isHindi
                            ? 'ब्राउज़र के ऊपर कोने में मेनू आइकन पर टैप करें'
                            : 'Tap the browser menu icon at the top corner'}
                      </span>
                      <MoreVertical className="w-3.5 h-3.5 text-emerald-700 inline shrink-0" />
                    </li>
                    <li>
                      {isUrdu
                        ? '"Install app" یا "Add to Home screen" منتخب کر کے Install دبائیں۔'
                        : isHindi
                          ? '"Install app" या "Add to Home screen" चुनकर Install दबाएँ।'
                          : 'Select "Install app" or "Add to Home screen" and confirm Install.'}
                    </li>
                    <li>
                      {isUrdu
                        ? 'انسٹال ہونے کے بعد ہوم اسکرین کے آئیکن سے ایپ کھولیں۔'
                        : isHindi
                          ? 'इंस्टॉल होने के बाद होम स्क्रीन आइकन से ऐप खोलें।'
                          : 'Once installed, open Hisab-O-Kitab directly from your Home Screen.'}
                    </li>
                  </ol>
                </div>
              )}

              {installFeedback && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-bold text-amber-900 leading-relaxed">
                  {installFeedback}
                </div>
              )}

              {onContinueInBrowser && (
                <button
                  type="button"
                  onClick={onContinueInBrowser}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {isUrdu
                      ? 'براؤزر میں ایپ کھولیں (بغیر انسٹال)'
                      : isHindi
                        ? 'सीधे ब्राउज़र में खोलें'
                        : 'Continue in Browser'}
                  </span>
                </button>
              )}
            </>
          )}

          {/* Public Play Store Policy Links */}
          <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-slate-500">
            <a href="/privacy-policy" className="hover:text-emerald-800 underline">
              {isUrdu ? 'پرائیویسی پالیسی' : isHindi ? 'प्राइवेसी पॉलिसी' : 'Privacy Policy'}
            </a>
            <a href="/terms" className="hover:text-emerald-800 underline">
              {isUrdu ? 'شرائط و ضوابط' : isHindi ? 'नियम व शर्तें' : 'Terms'}
            </a>
            <a href="/delete-account" className="hover:text-emerald-800 underline">
              {isUrdu ? 'اکاؤنٹ ڈیلیٹ' : isHindi ? 'अकाउंट डिलीट' : 'Delete Account'}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
