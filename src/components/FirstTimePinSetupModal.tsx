import React, { useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  LogOut,
  BookOpen,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { UserGuideModal } from './UserGuideModal';

interface FirstTimePinSetupModalProps {
  inline?: boolean;
}

export const FirstTimePinSetupModal: React.FC<FirstTimePinSetupModalProps> = ({
  inline = false,
}) => {
  const {
    language,
    currentUser,
    activeOrg,
    currentMember,
    setupFirstTimePin,
    logoutTenantSession,
  } = useMosque();

  const [pin, setPin] = useState<string>('');
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (pin.length !== 4 || confirmPin.length !== 4) {
      setErrorMsg(
        language === 'ur'
          ? 'براہِ کرم 4 ہندسوں کا پن اور اس کی تصدیق دونوں درج کریں۔'
          : language === 'hi'
            ? 'कृपया 4-अंकों का पिन और पुष्टि पिन दोनों दर्ज करें।'
            : 'Please enter and confirm a 4-digit numeric PIN.'
      );
      return;
    }
    if (pin !== confirmPin) {
      setErrorMsg(
        language === 'ur'
          ? 'دونوں پن آپس میں میل نہیں کھاتے۔ براہِ کرم دوبارہ درج کریں۔'
          : language === 'hi'
            ? 'दोनों पिन मेल नहीं खाते। कृपया दोबारा दर्ज करें।'
            : 'PIN and Confirm PIN do not match.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await setupFirstTimePin(pin, confirmPin);
      if (!res.success && res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const roleDisplay =
    currentMember?.role === 'developer'
      ? language === 'ur'
        ? 'ڈیولپر (مکمل اختیار)'
        : language === 'hi'
          ? 'डेवलपर (पूर्ण अधिकार)'
          : 'Developer'
      : currentMember?.role === 'sadar'
        ? language === 'ur'
          ? 'صدر (مکمل اختیار)'
          : language === 'hi'
            ? 'सदर (पूर्ण अधिकार)'
            : 'Sadar (President)'
        : currentMember?.role === 'khajanchi'
          ? language === 'ur'
            ? 'خزانہ چی'
            : language === 'hi'
              ? 'खजांची'
              : 'Khajanchi (Treasurer)'
          : language === 'ur'
            ? 'ممبر'
            : language === 'hi'
              ? 'सदस्य (Member)'
              : 'Member';

  const card = (
    <div className="max-w-md w-full mx-auto space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsGuideOpen(true)}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-slate-700 hover:text-emerald-900 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>
            {language === 'ur' ? 'رہنمائی' : language === 'hi' ? 'मार्गदर्शिका' : 'User Guide'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void logoutTenantSession()}
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-800 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>
            {language === 'ur' ? 'سائن آؤٹ' : language === 'hi' ? 'साइन आउट' : 'Sign Out'}
          </span>
        </button>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-emerald-950 text-white px-6 py-6 border-b border-emerald-900 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-900 border border-emerald-700 mx-auto flex items-center justify-center">
            <KeyRound className="w-6 h-6 text-emerald-300" />
          </div>
          <h1 className="text-lg sm:text-xl font-black text-white leading-snug">
            {language === 'ur'
              ? '4 ہندسوں کا سیکیورٹی پن بنائیں'
              : language === 'hi'
                ? '4-अंकों का सुरक्षा पिन बनाएं'
                : 'Create 4-Digit Security PIN'}
          </h1>
          <p className="text-xs text-emerald-200/90 leading-relaxed">
            {language === 'ur'
              ? 'پہلی بار استعمال کے لیے اپنا منفرد 4 ہندسوں کا پن سیٹ کریں۔ یہ پن آپ کے اکاؤنٹ اور ہر محکمہ فولڈر کو محفوظ بنائے گا۔'
              : language === 'hi'
                ? 'पहली बार उपयोग के लिए अपना अद्वितीय 4-अंकों का पिन बनाएं। यह आपके अकाउंट और हर विभाग फ़ोल्डर को सुरक्षित रखेगा।'
                : 'Set your personal 4-digit security PIN. It protects your portal session and individual department folders.'}
          </p>
          {activeOrg && (
            <p className="text-[11px] font-bold text-emerald-300 pt-1">
              {activeOrg.nameEnglish} · {roleDisplay}
            </p>
          )}
        </div>

        {/* Native Keyboard Form (Zero Custom Numeric Pad) */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {currentUser && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600 flex items-center justify-between gap-2">
              <span className="font-bold text-slate-800 truncate" dir="ltr">
                {currentMember?.email || currentUser.email || currentMember?.mobile || currentUser.phoneNumber}
              </span>
              <span className="font-mono text-[11px] font-black text-emerald-800 shrink-0">
                {activeOrg?.orgCode || ''}
              </span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-start gap-2 text-rose-900 text-xs font-bold"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="setup-pin-input"
                className="block text-xs font-bold text-slate-700"
              >
                {language === 'ur'
                  ? 'نیا 4 ہندسوں کا پن درج کریں'
                  : language === 'hi'
                    ? 'नया 4-अंकों का पिन दर्ज करें'
                    : 'Enter 4-Digit PIN'}
              </label>
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>
                  {showPin
                    ? language === 'ur'
                      ? 'چھپائیں'
                      : language === 'hi'
                        ? 'छिपाएं'
                        : 'Hide'
                    : language === 'ur'
                      ? 'دکھائیں'
                      : language === 'hi'
                        ? 'दिखाएं'
                        : 'Show'}
                </span>
              </button>
            </div>
            <input
              id="setup-pin-input"
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="new-password"
              dir="ltr"
              maxLength={4}
              required
              autoFocus
              value={pin}
              onChange={(e) => {
                setErrorMsg(null);
                setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
              }}
              placeholder="••••"
              className="w-full min-h-[52px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white font-mono text-2xl font-black tracking-[0.5em] tabular-nums text-center text-slate-900 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="setup-confirm-pin-input"
              className="block text-xs font-bold text-slate-700"
            >
              {language === 'ur'
                ? 'پن کی تصدیق کریں'
                : language === 'hi'
                  ? '4-अंकों के पिन की पुष्टि करें'
                  : 'Confirm 4-Digit PIN'}
            </label>
            <input
              id="setup-confirm-pin-input"
              type={showPin ? 'text' : 'password'}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="new-password"
              dir="ltr"
              maxLength={4}
              required
              value={confirmPin}
              onChange={(e) => {
                setErrorMsg(null);
                setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4));
              }}
              placeholder="••••"
              className="w-full min-h-[52px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white font-mono text-2xl font-black tracking-[0.5em] tabular-nums text-center text-slate-900 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || pin.length !== 4 || confirmPin.length !== 4}
            className="w-full min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            <span>
              {language === 'ur'
                ? 'سیکیورٹی پن محفوظ کریں اور جاری رکھیں'
                : language === 'hi'
                  ? 'सुरक्षा पिन सेव करें व आगे बढ़ें'
                  : 'Save Security PIN & Continue'}
            </span>
          </button>

          <p className="text-[11px] text-slate-500 text-center leading-relaxed">
            {language === 'ur'
              ? 'آپ کا پن SHA-256 کے ساتھ محفوظ ہیش کی صورت میں محفوظ ہوتا ہے۔ پن بھول جانے پر صرف صدر اسے ری سیٹ کر سکتے ہیں۔'
              : language === 'hi'
                ? 'आपका पिन SHA-256 एन्क्रिप्टेड हैश के रूप में सुरक्षित रहता है। पिन भूलने पर केवल सदर इसे रीसेट कर सकते हैं।'
                : 'Your PIN is securely hashed with SHA-256 before saving. If forgotten, only the Sadar can trigger a PIN reset.'}
          </p>
        </form>
      </div>

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        initialLanguage={language}
      />
    </div>
  );

  if (inline) {
    return card;
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Create 4-Digit Security PIN"
    >
      {card}
    </div>
  );
};
