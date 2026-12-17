import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  X,
  LogIn,
  KeyRound,
  ShieldCheck,
  Settings,
  Wallet,
  Crown,
} from 'lucide-react';
import { Language } from '../types';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLanguage?: Language;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  initialLanguage = 'en',
}) => {
  const [guideLang, setGuideLang] = useState<Language>(initialLanguage);

  useEffect(() => {
    if (isOpen) {
      setGuideLang(initialLanguage);
    }
  }, [isOpen, initialLanguage]);

  if (!isOpen) return null;

  const isUrdu = guideLang === 'ur';
  const isHindi = guideLang === 'hi';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="User Guide"
      onClick={onClose}
    >
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xl bg-white rounded-3xl border border-slate-200 overflow-hidden my-auto ${
          isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="bg-emerald-950 text-white px-5 sm:px-6 py-5 border-b border-emerald-900 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-900 border border-emerald-700 text-emerald-300 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-black text-white leading-snug">
                  {isUrdu
                    ? 'استعمال کی رہنمائی (User Guide)'
                    : isHindi
                      ? 'उपयोगकर्ता मार्गदर्शिका (User Guide)'
                      : 'User Guide'}
                </h2>
                <p className="text-xs text-emerald-200/90 mt-0.5">
                  {isUrdu
                    ? 'لاگ ان، 4 ہندسوں کا پن، کردار اور سیٹنگز'
                    : isHindi
                      ? 'लॉगिन, 4-अंकों का पिन, भूमिकाएँ और सेटिंग्स'
                      : 'Login, 4-Digit Security PIN, Roles & Settings'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close User Guide"
              className="w-9 h-9 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 text-emerald-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Language Switcher Tabs */}
          <div dir="ltr" className="grid grid-cols-3 gap-2">
            {(
              [
                { code: 'en' as Language, label: 'English', cls: 'font-sans' },
                { code: 'hi' as Language, label: 'हिंदी', cls: 'font-hindi' },
                { code: 'ur' as Language, label: 'اردو', cls: 'font-urdu' },
              ]
            ).map((tab) => {
              const active = guideLang === tab.code;
              return (
                <button
                  key={tab.code}
                  type="button"
                  onClick={() => setGuideLang(tab.code)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black transition-colors cursor-pointer ${tab.cls} ${
                    active
                      ? 'bg-white text-emerald-950'
                      : 'bg-emerald-900/75 text-emerald-100 hover:bg-emerald-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-Lingual Guide Body */}
        <div className="p-5 sm:p-6 space-y-3.5 max-h-[70vh] overflow-y-auto">
          {guideLang === 'en' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <LogIn className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">Login</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                    Enter registered Email and Mobile Number. Complete OTP/Password verification.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">PIN Setup</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                    First-time users must create and confirm a unique 4-digit PIN.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">Roles &amp; Access</h3>
                </div>
                <div className="space-y-2 ps-1">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2.5">
                    <Crown className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <strong className="text-slate-950">Sadar:</strong> Full access to manage members, reset PINs, and oversee all departments.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2.5">
                    <Wallet className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <strong className="text-slate-950">Khajanchi:</strong> Restricted to adding/editing transactions only within assigned department folders.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">Settings</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                    Update profile email or request PIN resets via Sadar.
                  </p>
                </div>
              </div>
            </div>
          )}

          {guideLang === 'hi' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <LogIn className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">लॉगिन</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                    पंजीकृत ईमेल और मोबाइल नंबर दर्ज करें। ओटीपी/पासवर्ड सत्यापन पूरा करें।
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">पिन सेटअप</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                    पहली बार उपयोग करने वालों को एक अद्वितीय 4-अंकों का पिन बनाना और पुष्टि करना आवश्यक है।
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">भूमिकाएँ और पहुँच</h3>
                </div>
                <div className="space-y-2 ps-1">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2.5">
                    <Crown className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <strong className="text-slate-950">सदर:</strong> सदस्यों का प्रबंधन करने, पिन रीसेट करने और सभी विभागों की देखरेख करने के लिए पूर्ण पहुँच।
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2.5">
                    <Wallet className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <strong className="text-slate-950">खजांची:</strong> केवल आवंटित विभाग फ़ोल्डरों के भीतर लेनदेन जोड़ने/संपादित करने तक सीमित।
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">सेटिंग्स</h3>
                  <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-relaxed">
                    प्रोफ़ाइल ईमेल अपडेट करें या सदर के माध्यम से पिन रीसेट का अनुरोध करें।
                  </p>
                </div>
              </div>
            </div>
          )}

          {guideLang === 'ur' && (
            <div className="space-y-3">
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <LogIn className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">لاگ ان</h3>
                  <p className="text-sm text-slate-700 mt-0.5 leading-loose">
                    رجسٹرڈ ای میل اور موبائل نمبر درج کریں۔ OTP/پاس ورڈ کی تصدیق مکمل کریں۔
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">پن سیٹ اپ</h3>
                  <p className="text-sm text-slate-700 mt-0.5 leading-loose">
                    پہلی بار استعمال کرنے والوں کو 4 ہندسوں کا منفرد پن بنانا اور اس کی تصدیق کرنی ہوگی۔
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-black text-slate-900">کردار اور رسائی</h3>
                </div>
                <div className="space-y-2 ps-1">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2.5">
                    <Crown className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
                    <p className="text-sm text-slate-700 leading-loose">
                      <strong className="text-slate-950">صدر:</strong> ممبران کا نظم کرنے، پن ریسٹ کرنے اور تمام محکموں کی نگرانی کرنے کے لیے مکمل رسائی۔
                    </p>
                  </div>
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex items-start gap-2.5">
                    <Wallet className="w-4 h-4 text-indigo-700 shrink-0 mt-1" />
                    <p className="text-sm text-slate-700 leading-loose">
                      <strong className="text-slate-950">خزانہ چی:</strong> صرف تفویض کردہ محکمہ کے فولڈرز میں لین دین شامل کرنے/ترمیم کرنے تک محدود۔
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">سیٹنگز</h3>
                  <p className="text-sm text-slate-700 mt-0.5 leading-loose">
                    پروفائل ای میل اپ ڈیٹ کریں یا صدر کے ذریعے پن ریسٹ کی درخواست کریں۔
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer"
          >
            {isUrdu ? 'بند کریں' : isHindi ? 'बंद करें' : 'Close Guide'}
          </button>
        </div>
      </div>
    </div>
  );
};
