import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useMosque } from '../context/MosqueContext';
import {
  Smartphone,
  X,
  CheckCircle2,
  ArrowDownToLine,
  HelpCircle,
  Share2,
  MoreVertical,
  Download,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export const PWAInstallModal: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language } = useMosque();
  const [isOpen, setIsOpen] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  // If already running inside the installed standalone mobile app, hide the button
  if (isInstalled) {
    return null;
  }

  // 1-Click Install Action
  const handlePrimaryInstallClick = async () => {
    if (isInstallable) {
      setIsInstalling(true);
      try {
        const accepted = await install();
        if (accepted) {
          setInstallSuccess(true);
          setTimeout(() => {
            setIsOpen(false);
            setInstallSuccess(false);
          }, 3000);
        }
      } catch (err) {
        console.warn('Install prompt error:', err);
        setIsOpen(true);
      } finally {
        setIsInstalling(false);
      }
    } else {
      // If native prompt is not yet ready or on iOS/manual browser, show the guide modal
      setIsOpen(true);
    }
  };

  // Direct offline web app launcher file download
  const handleDirectFileDownload = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="ur" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>جامع مسجد ڈاہر پور - حساب و کتاب</title>
  <meta http-equiv="refresh" content="0; url=${window.location.origin}">
  <style>
    body { font-family: sans-serif; text-align: center; padding: 40px 20px; background: #064e3b; color: white; }
    .card { background: white; color: #0f172a; padding: 24px; border-radius: 16px; max-width: 400px; margin: 0 auto; }
    a { display: inline-block; background: #059669; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <h2>جامع مسجد ڈاہر پور</h2>
    <p>ایپ کھولنے کے لیے نیچے بٹن دبائیں:</p>
    <a href="${window.location.origin}">ایپ کھولیں (Open App)</a>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Hisab-O-Kitab-Masjid.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-1.5">
      {/* 1. Header Install Button */}
      <button
        onClick={handlePrimaryInstallClick}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-xs shadow-md shadow-emerald-700/25 active:scale-95 transition-all cursor-pointer border border-emerald-400/40"
        title={
          language === 'ur'
            ? 'موبائل ایپ انسٹال کریں'
            : language === 'hi'
              ? 'मोबाइल ऐप इंस्टॉल करें'
              : 'Install Mobile App'
        }
      >
        <Smartphone className="w-3.5 h-3.5 text-emerald-100 animate-pulse" />
        <span>
          {language === 'ur'
            ? 'موبائل ایپ انسٹال کریں'
            : language === 'hi'
              ? 'मोबाइल ऐप इंस्टॉल करें'
              : 'Install App'}
        </span>
      </button>

      {/* 2. Help & Instructions Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
        title={
          language === 'ur'
            ? 'انسٹالیشن گائیڈ'
            : language === 'hi'
              ? 'इंस्टॉलेशन गाइड'
              : 'Install Guide'
        }
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {/* Installation & Help Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto no-print">
          <div 
            className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto flex flex-col"
            dir={language === 'ur' ? 'rtl' : 'ltr'}
          >
            
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-emerald-900/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-800/60 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shadow-inner">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight text-white flex items-center gap-1.5">
                    <span>
                      {language === 'ur'
                        ? 'موبائل ایپ انسٹالیشن (Android / iOS)'
                        : language === 'hi'
                          ? 'मोबाइल ऐप इंस्टॉलेशन (Android / iOS)'
                          : 'Install Mobile App'}
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  </h3>
                  <p className="text-[11px] text-emerald-300/80 font-medium">
                    {language === 'ur'
                      ? 'بغیر پلے اسٹور کے فوری ہوم اسکرین انسٹال'
                      : language === 'hi'
                        ? 'बिना प्ले स्टोर के सीधे होम स्क्रीन पर इंस्टॉल करें'
                        : 'Instant Home Screen Install'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs">
              
              {/* Success Notification */}
              {installSuccess && (
                <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-2xl font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>
                    {language === 'ur'
                      ? 'ایپ کامیابی کے ساتھ آپ کے موبائل میں محفوظ ہو گئی ہے!'
                      : language === 'hi'
                        ? 'ऐप सफलतापूर्वक आपके मोबाइल में सुरक्षित हो गई है!'
                        : 'App successfully installed on your device!'}
                  </span>
                </div>
              )}

              {/* Primary 1-Click Install Button if supported */}
              {isInstallable && (
                <button
                  onClick={handlePrimaryInstallClick}
                  disabled={isInstalling}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 active:scale-98 text-white text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/30 transition-all cursor-pointer"
                >
                  <ArrowDownToLine className="w-4 h-4 text-emerald-200 animate-bounce" />
                  <span>
                    {isInstalling
                      ? (language === 'ur' ? 'انسٹال ہو رہا ہے...' : language === 'hi' ? 'इंस्टॉल हो रहा है...' : 'Installing...')
                      : (language === 'ur' ? '1-کلک سے موبائل میں انسٹال کریں' : language === 'hi' ? '1-क्लिक से मोबाइल में इंस्टॉल करें' : 'Install Directly to Home Screen')}
                  </span>
                </button>
              )}

              {/* Android Chrome Instructions */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-slate-800">
                <div className="flex items-center gap-2 font-black text-xs text-slate-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                  <span>
                    {language === 'ur'
                      ? 'اینڈرائیڈ موبائل پر انسٹال کرنے کا طریقہ (Google Chrome):'
                      : language === 'hi'
                        ? 'एंड्रॉइड मोबाइल पर इंस्टॉल करने का तरीका (Chrome):'
                        : 'How to install on Android (Chrome / Edge / Samsung):'}
                  </span>
                </div>
                <div className="space-y-2 ps-1 text-[11px] leading-relaxed font-medium">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                    <span>
                      {language === 'ur' ? (
                        <>اپنے براؤزر کے اوپر دائیں کونے میں موجود <strong>تین نقطوں (⋮)</strong> پر کلک کریں۔</>
                      ) : language === 'hi' ? (
                        <>ब्राउज़र के ऊपर दाईं ओर स्थित <strong>तीन बिंदुओं (⋮)</strong> पर टैप करें।</>
                      ) : (
                        <>Tap the <strong>three dots (⋮)</strong> menu in the top-right corner of Chrome.</>
                      )}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                    <span>
                      {language === 'ur' ? (
                        <>مینو میں سے <strong>"Install app"</strong> یا <strong>"Add to Home screen"</strong> منتخب کریں۔</>
                      ) : language === 'hi' ? (
                        <>मेनू में से <strong>"Install app"</strong> या <strong>"Add to Home screen"</strong> चुनें।</>
                      ) : (
                        <>Select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</>
                      )}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                    <span>
                      {language === 'ur' ? (
                        <><strong>"Install"</strong> پر کلک کریں۔ ایپ آپ کے موبائل کی ہوم اسکرین پر ہمیشہ کے لیے محفوظ ہو جائے گی!</>
                      ) : language === 'hi' ? (
                        <><strong>"Install"</strong> पर टैप करें। ऐप आपकी होम स्क्रीन पर आइकन के साथ इंस्टॉल हो जाएगी।</>
                      ) : (
                        <>Tap <strong>"Install"</strong>. The app will be placed directly onto your home screen.</>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* iPhone / iOS Instructions */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 text-slate-800">
                <div className="flex items-center gap-2 font-black text-xs text-slate-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                  <span>
                    {language === 'ur'
                      ? 'آئی فون (iPhone / iPad) پر انسٹال کرنے کا طریقہ (Safari):'
                      : language === 'hi'
                        ? 'आईफोन (iPhone / iPad) पर इंस्टॉल करने का तरीका (Safari):'
                        : 'How to install on iPhone / iPad (Safari):'}
                  </span>
                </div>
                <div className="space-y-2 ps-1 text-[11px] leading-relaxed font-medium">
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                    <span>
                      {language === 'ur' ? (
                        <>نیچے موجود <strong>Share (شیئر)</strong> بٹن پر کلک کریں۔</>
                      ) : language === 'hi' ? (
                        <>सफ़ारी में नीचे मौजूद <strong>Share (शेयर)</strong> आइकन पर टैप करें।</>
                      ) : (
                        <>Tap the <strong>Share</strong> button at the bottom of Safari.</>
                      )}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                    <span>
                      {language === 'ur' ? (
                        <>نیچے اسکرول کر کے <strong>"Add to Home Screen"</strong> پر کلک کریں۔</>
                      ) : language === 'hi' ? (
                        <>नीचे स्क्रॉल करके <strong>"Add to Home Screen"</strong> चुनें।</>
                      ) : (
                        <>Scroll down and tap <strong>"Add to Home Screen"</strong>.</>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Offline & Standalone Benefits */}
              <div className="flex items-center gap-2 text-[11px] text-emerald-900 bg-emerald-100/70 p-3 rounded-2xl border border-emerald-300/60 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'انسٹال ہونے کے بعد یہ ایپ بنا انٹرنیٹ (آف لائن) بھی چلے گی اور براؤزر ایڈریس بار ہٹ جائے گی۔'
                    : language === 'hi'
                      ? 'इंस्टॉल होने के बाद यह ऐप बिना इंटरनेट (ऑफ़लाइन) भी कार्य करेगी और ब्राउज़र बार हट जाएगी।'
                      : 'Runs standalone like a native app and works offline with automatic cloud sync.'}
                </span>
              </div>

              {/* Native Android APK Full-Screen Lockscreen Call Project */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-black text-xs text-white">
                      {language === 'ur'
                        ? 'Android APK (بند فون پر WhatsApp جیسی فل اسکرین رنگ)'
                        : language === 'hi'
                          ? 'Android APK (स्क्रीन ऑफ़ पर WhatsApp जैसी कॉल रिंग)'
                          : 'Android APK (Lockscreen Ring Like WhatsApp)'}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {language === 'ur'
                    ? 'اگر فون جیب میں ہو اور اسکرین بند ہو تب بھی براہِ راست فل اسکرین کال رنگ بجانے کے لیے Android Studio APK پروجیکٹ ڈاؤن لوڈ کریں (google-services.json شامل کر کے APK بنائیں)۔'
                    : language === 'hi'
                      ? 'जेब में स्क्रीन ऑफ़ रहने पर भी WhatsApp की तरह सीधी कॉल रिंग बजाने के लिए Android Studio APK प्रोजेक्ट डाउनलोड करें (google-services.json जोड़कर APK बनाएं)।'
                      : 'Download the pre-configured Android Studio Kotlin project to build an APK with native Firebase lockscreen call takeover & looping ringtone even when screen is off.'}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <a
                    href="/api/android-apk-project.zip"
                    download="masjid-call-android-apk-project.zip"
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {language === 'ur'
                        ? 'Android APK پروجیکٹ (.zip)'
                        : language === 'hi'
                          ? 'Android APK प्रोजेक्ट (.zip)'
                          : 'Download APK Project (.zip)'}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={handleDirectFileDownload}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>
                      {language === 'ur'
                        ? 'آف لائن ویب لنک'
                        : language === 'hi'
                          ? 'ऑफ़लाइन वेब फ़ाइल'
                          : 'Offline Web Link'}
                    </span>
                  </button>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition cursor-pointer"
              >
                {language === 'ur' ? 'سمجھ گئے / بند کریں' : language === 'hi' ? 'समझ गए / बंद करें' : 'Got it / Close'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
