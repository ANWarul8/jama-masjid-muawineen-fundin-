import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useMosque } from '../context/MosqueContext';
import {
  Smartphone,
  Download,
  Share,
  X,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

export const PWAInstallModal: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { language } = useMosque();
  const [isOpen, setIsOpen] = useState(false);

  // If already running standalone on Android / Desktop, hide prompt button
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setIsOpen(true);
    }
  };

  return (
    <>
      {/* Prominent Header / Navbar Install Button */}
      <button
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md shadow-emerald-700/25 active:scale-98 transition-all cursor-pointer border border-emerald-400/40"
        title="Install Mobile App (APK / PWA)"
      >
        <Smartphone className="w-3.5 h-3.5 text-emerald-100 animate-pulse" />
        <span>
          {language === 'ur'
            ? 'موبائل ایپ انسٹال کریں (APK)'
            : language === 'hi'
              ? 'मोबाइल ऐप इंस्टॉल करें (APK)'
              : 'Install App (APK)'}
        </span>
      </button>

      {/* Guided Installation Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-md overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-linear-to-r from-emerald-800 to-teal-800 text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-inner">
                  <Smartphone className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">
                    {language === 'ur'
                      ? 'موبائل میں ایپ انسٹال کرنے کا طریقہ'
                      : language === 'hi'
                        ? 'मोबाइल में ऐप कैसे इंस्टॉल करें'
                        : 'How to Install as Mobile App'}
                  </h3>
                  <p className="text-[11px] text-emerald-100 font-medium">
                    {language === 'ur'
                      ? 'اینڈرائیڈ (APK) اور آئی فون کیلئے مکمل رہنمائی'
                      : language === 'hi'
                        ? 'एंड्रॉयड (APK) एवं आईफ़ोन हेतु संपूर्ण गाइड'
                        : 'Instant installation on Android and iOS'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-emerald-200 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4 text-xs text-slate-700">
              
              {/* Android Instructions */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <div className="flex items-center gap-2 text-emerald-950 font-black text-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
                  <span>
                    {language === 'ur' ? 'اینڈرائیڈ فون (Google Chrome)' : language === 'hi' ? 'एंड्रॉयड फ़ोन (Google Chrome)' : 'Android Phone (Chrome)'}
                  </span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-700 ps-1 font-medium leading-relaxed">
                  <li>
                    {language === 'ur'
                      ? 'براؤزر کے اوپر دائیں کونے میں 3 نقطوں (⋮) پر کلک کریں۔'
                      : language === 'hi'
                        ? 'ब्राउज़र में ऊपर 3 बिंदुओं (⋮) पर क्लिक करें।'
                        : 'Tap the 3 dots (⋮) in the top-right corner of Chrome.'}
                  </li>
                  <li>
                    {language === 'ur'
                      ? 'فہرست میں سے "Install app" یا "Add to Home screen" پر کلک کریں۔'
                      : language === 'hi'
                        ? 'सूची में से "Install app" या "Add to Home screen" पर टैप करें।'
                        : 'Select "Install app" or "Add to Home screen".'}
                  </li>
                  <li>
                    {language === 'ur'
                      ? 'یہ ایپ آپ کے موبائل کی ہوم اسکرین پر اصلی APK ایپ کی طرح محفوظ ہو جائے گی اور بغیر براؤزر بار کے کھلے گی۔'
                      : language === 'hi'
                        ? 'यह ऐप आपके मोबाइल स्क्रीन पर असली APK ऐप की तरह सेव होकर बिना ब्राउज़र बार के खुलेगी।'
                        : 'The app installs directly on your home screen with its own icon and splash screen.'}
                  </li>
                </ol>
              </div>

              {/* iOS Safari Instructions */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600"></span>
                  <span>
                    {language === 'ur' ? 'آئی فون (Apple Safari)' : language === 'hi' ? 'आईफ़ोन (Apple Safari)' : 'iPhone (Safari)'}
                  </span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-700 ps-1 font-medium leading-relaxed">
                  <li>
                    {language === 'ur'
                      ? 'نیچے موجود "شیئر" (Share) کے نشان پر کلک کریں۔'
                      : language === 'hi'
                        ? 'नीचे दिए गए "Share" बटन पर टैप करें।'
                        : 'Tap the Share icon at the bottom.'}
                  </li>
                  <li>
                    {language === 'ur'
                      ? 'تھوڑا نیچے سکرول کر کے "Add to Home Screen" منتخب کریں۔'
                      : language === 'hi'
                        ? 'नीचे स्क्रॉल करके "Add to Home Screen" चुनें।'
                        : 'Scroll down and tap "Add to Home Screen".'}
                  </li>
                </ol>
              </div>

              {/* Offline & Auto-sync badge */}
              <div className="flex items-center gap-2 text-[11px] text-emerald-800 bg-emerald-100/60 p-2.5 rounded-xl border border-emerald-300/60 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'انسٹالیشن کے بعد ایپ انٹرنیٹ کے بغیر بھی تیزی سے کھلے گی اور تمام ریکارڈز کلاؤڈ پر محفوظ رہیں گے۔'
                    : language === 'hi'
                      ? 'इंस्टॉल करने के बाद ऐप बिना इंटरनेट भी तेज़ी से खुलेगी और सभी रिकॉर्ड्स क्लाउड पर सुरक्षित रहेंगे।'
                      : 'Works offline with instant loading and seamless real-time cloud data sync.'}
                </span>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition cursor-pointer"
              >
                {language === 'ur' ? 'سمجھ گئے / بند کریں' : language === 'hi' ? 'समझ गए / बंद करें' : 'Got it'}
              </button>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
