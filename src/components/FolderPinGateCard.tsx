import React, { useEffect, useState } from 'react';
import {
  Building2,
  HeartHandshake,
  GraduationCap,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Fingerprint,
  KeyRound,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { FolderType } from '../types';
import {
  BiometricEnrollmentRecord,
  getEnrolledFingerprint,
  isFingerprintSupported,
} from '../lib/biometricAuth';

interface FolderPinGateCardProps {
  folder: FolderType;
  subtitle?: string;
}

export const FolderPinGateCard: React.FC<FolderPinGateCardProps> = ({
  folder,
  subtitle,
}) => {
  const {
    language,
    currentUser,
    currentMember,
    getFolderTitle,
    canEditFolder,
    unlockFolderWithPin,
    unlockFolderWithFingerprint,
  } = useMosque();

  const [pin, setPin] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [bioVerifying, setBioVerifying] = useState<boolean>(false);
  const [bioSupported, setBioSupported] = useState<boolean>(false);
  const [enrolledBio, setEnrolledBio] = useState<BiometricEnrollmentRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setPin('');
    setErrorMsg(null);
  }, [folder]);

  useEffect(() => {
    let active = true;
    void isFingerprintSupported().then((supported) => {
      if (!active) return;
      setBioSupported(supported);
      setEnrolledBio(getEnrolledFingerprint(currentUser?.uid));
    });
    return () => {
      active = false;
    };
  }, [currentUser?.uid]);

  const folderTitle = getFolderTitle(folder);
  const editable = canEditFolder(folder);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || bioVerifying) return;
    setErrorMsg(null);
    if (pin.length !== 4) {
      setErrorMsg(
        language === 'ur'
          ? 'براہِ کرم اپنا 4 ہندسوں کا سیکیورٹی پن درج کریں۔'
          : language === 'hi'
            ? 'कृपया अपना 4-अंकों का सुरक्षा पिन दर्ज करें।'
            : 'Please enter your 4-digit security PIN.'
      );
      return;
    }

    setVerifying(true);
    try {
      const res = await unlockFolderWithPin(folder, pin);
      if (!res.success) {
        setErrorMsg(res.error || 'Incorrect PIN');
        setPin('');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleFingerprint = async () => {
    if (verifying || bioVerifying) return;
    setBioVerifying(true);
    setErrorMsg(null);
    try {
      const res = await unlockFolderWithFingerprint(folder);
      if (!res.success) {
        setErrorMsg(res.error || 'Fingerprint verification failed. Please enter your 4-digit PIN.');
      }
    } finally {
      setBioVerifying(false);
    }
  };

  const FolderIcon =
    folder === 'madrasa_nizamia'
      ? GraduationCap
      : folder === 'muawineen'
        ? HeartHandshake
        : Building2;

  const iconAccent =
    folder === 'madrasa_nizamia'
      ? 'bg-amber-700 text-white'
      : folder === 'muawineen'
        ? 'bg-indigo-700 text-white'
        : 'bg-emerald-800 text-white';

  const roleText =
    currentMember?.role === 'developer'
      ? language === 'ur'
        ? 'ڈیولپر'
        : language === 'hi'
          ? 'डेवलपर'
          : 'Developer'
      : currentMember?.role === 'sadar'
        ? language === 'ur'
          ? 'صدر'
          : language === 'hi'
            ? 'सदर'
            : 'Sadar'
        : currentMember?.role === 'khajanchi'
          ? language === 'ur'
            ? 'خزانہ چی'
            : language === 'hi'
              ? 'खजांची'
              : 'Khajanchi'
          : language === 'ur'
            ? 'ممبر'
            : language === 'hi'
              ? 'मेंबर'
              : 'Member';

  return (
    <div className="max-w-md mx-auto py-4">
      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="bg-emerald-950 text-white px-6 py-6 border-b border-emerald-900 text-center space-y-2.5">
          <div className={`w-13 h-13 rounded-2xl mx-auto flex items-center justify-center ${iconAccent}`}>
            <FolderIcon className="w-6 h-6" />
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {language === 'ur'
                ? 'فولڈر کی توثیق درکار ہے'
                : language === 'hi'
                  ? 'फ़ोल्डर सत्यापन आवश्यक है'
                  : 'Folder Verification Required'}
            </span>
          </div>

          <h2 className="text-xl font-black text-white leading-snug font-nastaleeq">
            {folderTitle}
          </h2>

          {subtitle && (
            <p className="text-xs text-emerald-200/85">{subtitle}</p>
          )}
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Role & Folder Permission Indicator */}
          <div
            className={`rounded-2xl border px-3.5 py-2.5 text-xs font-bold flex items-center justify-between gap-2 ${
              editable
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {editable ? (
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <Eye className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span className="truncate">
                {roleText} ·{' '}
                {editable
                  ? language === 'ur'
                    ? 'مکمل ایڈٹ اختیار'
                    : language === 'hi'
                      ? 'संपादन अनुमति सक्रिय'
                      : 'Edit Access Enabled'
                  : language === 'ur'
                    ? 'صرف مطالعہ (تبدیلی بند)'
                    : language === 'hi'
                      ? 'केवल देखने की अनुमति'
                      : 'View-Only (Actions Disabled)'}
              </span>
            </div>
          </div>

          {/* Native Keyboard 4-Digit PIN Form (Zero Custom Numeric Pad) */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`folder-pin-${folder}`}
                  className="block text-xs font-bold text-slate-700"
                >
                  {language === 'ur'
                    ? 'لین دین دیکھنے کے لیے 4 ہندسوں کا پن درج کریں'
                    : language === 'hi'
                      ? 'लेनदेन देखने के लिए 4-अंकों का पिन दर्ज करें'
                      : 'Enter 4-Digit PIN to open this folder'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPin((s) => !s)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950 cursor-pointer shrink-0"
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
                id={`folder-pin-${folder}`}
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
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

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-rose-800 text-xs font-bold"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={verifying || bioVerifying || pin.length !== 4}
              className="w-full min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {verifying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>
                {language === 'ur'
                  ? 'فولڈر ان لاک کریں'
                  : language === 'hi'
                    ? 'फ़ोल्डर अनलॉक करें'
                    : 'Unlock Folder'}
              </span>
            </button>
          </form>

          {/* Optional Fingerprint Quick Verify */}
          {bioSupported && enrolledBio && (
            <button
              type="button"
              disabled={verifying || bioVerifying}
              onClick={() => void handleFingerprint()}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {bioVerifying ? (
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
              ) : (
                <Fingerprint className="w-4 h-4 text-emerald-800" />
              )}
              <span>
                {language === 'ur'
                  ? 'فنگر پرنٹ سے تصدیق کریں'
                  : language === 'hi'
                    ? 'फ़िंगरप्रिंट से सत्यापित करें'
                    : 'Verify with Fingerprint'}
              </span>
            </button>
          )}

          <p className="text-[11px] text-slate-500 text-center leading-relaxed">
            {language === 'ur'
              ? 'تصدیق کے بعد یہ فولڈر موجودہ سیشن تک کھلا رہے گا۔ پن ری سیٹ کے لیے صدر سے رابطہ کریں۔'
              : language === 'hi'
                ? 'सत्यापन के बाद यह फ़ोल्डर वर्तमान सत्र के लिए खुला रहेगा। पिन रीसेट हेतु सदर से संपर्क करें।'
                : 'Once verified, this folder stays unlocked for the current session. Contact Sadar if you need a PIN reset.'}
          </p>
        </div>
      </div>
    </div>
  );
};
