import React, { useMemo, useState } from 'react';
import {
  KeyRound,
  Eye,
  EyeOff,
  Shuffle,
  Copy,
  Check,
  RotateCcw,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  LogIn,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';

interface MemberPinAdminCardProps {
  compact?: boolean;
}

const WEAK_PIN_SET = new Set([
  '0000',
  '1111',
  '2222',
  '3333',
  '4444',
  '5555',
  '6666',
  '7777',
  '8888',
  '9999',
  '1234',
  '4321',
  '0123',
  '2345',
  '000000',
  '111111',
  '123456',
  '654321',
  '012345',
]);

function isWeakNumericPin(pin: string): boolean {
  if (!pin) return false;
  if (WEAK_PIN_SET.has(pin)) return true;
  if (/^(\d)\1+$/.test(pin)) return true;
  return false;
}

function generateCryptoPin(length: 4 | 6): string {
  const max = length === 6 ? 1_000_000 : 10_000;
  const buf = new Uint32Array(1);
  for (let attempt = 0; attempt < 25; attempt++) {
    window.crypto.getRandomValues(buf);
    const num = buf[0] % max;
    const candidate = String(num).padStart(length, '0');
    if (candidate !== '0786' && !isWeakNumericPin(candidate)) {
      return candidate;
    }
  }
  return length === 6 ? '492817' : '4829';
}

export const MemberPinAdminCard: React.FC<MemberPinAdminCardProps> = ({ compact = false }) => {
  const {
    language,
    settings,
    activeTenant,
    currentUser,
    canManageMemberPin,
    memberPinMeta,
    updateMemberReadOnlyPin,
    resetMemberReadOnlyPin,
    loginWithGoogleForTenant,
  } = useMosque();

  const isUr = language === 'ur';
  const isHi = language === 'hi';

  const [pinLength, setPinLength] = useState<4 | 6>(
    () => (memberPinMeta?.length || settings.memberPinLength) === 6 ? 6 : 4
  );
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [copiedGenerated, setCopiedGenerated] = useState(false);
  const [isGeneratedDraft, setIsGeneratedDraft] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [busyAction, setBusyAction] = useState<'save' | 'reset' | 'auth' | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const effectiveVersion = memberPinMeta?.version ?? settings.memberPinVersion ?? 1;
  const effectiveLength = memberPinMeta?.length ?? settings.memberPinLength ?? 4;
  const effectiveIsDefault = memberPinMeta?.isDefault ?? settings.memberPinIsDefault ?? true;
  const effectiveUpdatedAt = memberPinMeta?.updatedAt || settings.memberPinUpdatedAt;
  const effectiveUpdatedBy = memberPinMeta?.updatedByLabel || settings.memberPinUpdatedBy;

  const formattedUpdatedAt = useMemo(() => {
    if (!effectiveUpdatedAt) return null;
    try {
      return new Intl.DateTimeFormat(isUr ? 'ur-PK' : isHi ? 'hi-IN' : 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(effectiveUpdatedAt));
    } catch {
      return effectiveUpdatedAt.slice(0, 16).replace('T', ' ');
    }
  }, [effectiveUpdatedAt, isUr, isHi]);

  if (!canManageMemberPin) {
    return null;
  }

  const cleanNewPin = newPin.replace(/\D/g, '').slice(0, pinLength);
  const cleanConfirmPin = confirmPin.replace(/\D/g, '').slice(0, pinLength);
  const lengthValid = cleanNewPin.length === pinLength;
  const pinsMatch = cleanNewPin.length > 0 && cleanNewPin === cleanConfirmPin;
  const hasMismatch = cleanConfirmPin.length > 0 && cleanNewPin !== cleanConfirmPin;
  const weakWarning = lengthValid && isWeakNumericPin(cleanNewPin);
  const canSubmit = lengthValid && pinsMatch && busyAction === null && Boolean(currentUser);

  const handleLengthChange = (nextLen: 4 | 6) => {
    setPinLength(nextLen);
    setNewPin((prev) => prev.replace(/\D/g, '').slice(0, nextLen));
    setConfirmPin((prev) => prev.replace(/\D/g, '').slice(0, nextLen));
    setIsGeneratedDraft(false);
    setCopiedGenerated(false);
    setFeedback(null);
  };

  const handleGenerateRandom = () => {
    const generated = generateCryptoPin(pinLength);
    setNewPin(generated);
    setConfirmPin(generated);
    setShowNewPin(true);
    setShowConfirmPin(true);
    setIsGeneratedDraft(true);
    setCopiedGenerated(false);
    setShowResetConfirm(false);
    setFeedback(null);
  };

  const handleCopyDraftPin = async () => {
    if (!cleanNewPin) return;
    try {
      await navigator.clipboard.writeText(cleanNewPin);
      setCopiedGenerated(true);
      window.setTimeout(() => setCopiedGenerated(false), 2500);
    } catch {
      setCopiedGenerated(false);
    }
  };

  const handleLinkFirebaseAdmin = async () => {
    if (!activeTenant) return;
    setBusyAction('auth');
    setFeedback(null);
    try {
      const res = await loginWithGoogleForTenant(activeTenant.id);
      if (res.success) {
        setFeedback({
          type: 'ok',
          text: isUr
            ? 'ایڈمن تصدیق مکمل ہو گئی — اب آپ ممبر پن محفوظ یا ری سیٹ کر سکتے ہیں۔'
            : isHi
              ? 'एडमिन सत्यापन पूरा हुआ — अब आप मेंबर पिन सेव या रीसेट कर सकते हैं।'
              : 'Admin authentication verified — you can now update or reset the Member PIN.',
        });
      } else {
        setFeedback({
          type: 'err',
          text:
            res.error ||
            (isUr
              ? 'گوگل ایڈمن تصدیق مکمل نہیں ہو سکی۔'
              : isHi
                ? 'गूगल एडमिन सत्यापन पूरा नहीं हो सका।'
                : 'Could not complete Firebase Admin sign-in.'),
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusyAction('save');
    setFeedback(null);
    setShowResetConfirm(false);
    try {
      const res = await updateMemberReadOnlyPin(cleanNewPin);
      if (res.success) {
        setNewPin('');
        setConfirmPin('');
        setShowNewPin(false);
        setShowConfirmPin(false);
        setIsGeneratedDraft(false);
        setCopiedGenerated(false);
        setFeedback({
          type: 'ok',
          text: isUr
            ? `نیا ${pinLength} ہندسوں کا ممبر پن محفوظ ہو گیا (ورژن v${res.meta?.version ?? effectiveVersion + 1})۔ تمام فعال ممبر سیشنز فوری لاگ آؤٹ کر دیے گئے ہیں۔`
            : isHi
              ? `नया ${pinLength} अंकों का मेंबर पिन सेव हो गया (v${res.meta?.version ?? effectiveVersion + 1})। सभी सक्रिय मेंबर सत्र तुरंत लॉग आउट कर दिए गए हैं।`
              : `New ${pinLength}-digit Member PIN saved (v${res.meta?.version ?? effectiveVersion + 1}). Active Member sessions have been signed out immediately.`,
        });
      } else {
        setFeedback({
          type: 'err',
          text:
            res.error ||
            (isUr
              ? 'ممبر پن اپڈیٹ نہیں ہو سکا۔'
              : isHi
                ? 'मेंबर पिन अपडेट नहीं हो सका।'
                : 'Could not update Member PIN.'),
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmReset = async () => {
    if (!currentUser || busyAction !== null) return;
    setBusyAction('reset');
    setFeedback(null);
    try {
      const res = await resetMemberReadOnlyPin();
      if (res.success) {
        setNewPin('');
        setConfirmPin('');
        setIsGeneratedDraft(false);
        setShowResetConfirm(false);
        setPinLength(4);
        setFeedback({
          type: 'ok',
          text: isUr
            ? `ممبر پن ڈیفالٹ (0786) پر ری سیٹ ہو گیا (v${res.meta?.version ?? effectiveVersion + 1}) اور تمام فعال ممبر سیشنز لاگ آؤٹ کر دیے گئے ہیں۔`
            : isHi
              ? `मेंबर पिन डिफ़ॉल्ट (0786) पर रीसेट हो गया (v${res.meta?.version ?? effectiveVersion + 1}) और सभी सक्रिय मेंबर सत्र लॉग आउट हो गए हैं।`
              : `Member PIN reset to default (0786) (v${res.meta?.version ?? effectiveVersion + 1}). All active Member sessions have been signed out.`,
        });
      } else {
        setFeedback({
          type: 'err',
          text:
            res.error ||
            (isUr
              ? 'ممبر پن ری سیٹ نہیں ہو سکا۔'
              : isHi
                ? 'मेंबर पिन रीसेट नहीं हो सका।'
                : 'Could not reset Member PIN.'),
        });
      }
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      className={`rounded-2xl bg-white border border-slate-200 ${
        compact ? 'p-4 space-y-4' : 'sm:col-span-2 p-5 sm:p-6 space-y-5'
      }`}
    >
      {/* Header & Clean Unboxed Status Metadata */}
      <div className="space-y-2 border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm sm:text-base font-bold text-slate-900">
                {isUr
                  ? 'ممبر ریڈ اونلی پن مینجمنٹ (صدر و خزانچی)'
                  : isHi
                    ? 'मेंबर रीड-ओनली पिन प्रबंधन (सदर व ख़ज़ांची)'
                    : 'Read-Only Member PIN Management'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {isUr
                  ? 'نیا 4 یا 6 ہندسوں کا پن سیٹ کریں، محفوظ رینڈم پن بنائیں، یا ری سیٹ کریں۔ تبدیلی پر تمام فعال ممبرز فوری لاگ آؤٹ ہو جائیں گے۔'
                  : isHi
                    ? 'नया 4 या 6 अंकों का पिन सेट करें, सुरक्षित रैंडम पिन जनरेट करें, या रीसेट करें। बदलाव पर सभी सक्रिय मेंबर तुरंत लॉग आउट हो जाएंगे।'
                    : 'Rotate or reset the Read-Only Member access PIN. Rotating immediately signs out all active Member sessions.'}
              </p>
            </div>
          </div>

          {/* Segmented 4-Digit / 6-Digit Selector */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-xl shrink-0"
            role="group"
            aria-label="PIN Length"
          >
            {([4, 6] as const).map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => handleLengthChange(len)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold font-mono tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                  pinLength === len
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isUr
                  ? `${len} ہندسے`
                  : isHi
                    ? `${len} अंक`
                    : `${len}-Digit`}
              </button>
            ))}
          </div>
        </div>

        {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600 pt-1">
          <span
            className={`font-semibold ${
              effectiveIsDefault ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {effectiveIsDefault
              ? isUr
                ? 'ڈیفالٹ پن فعال (تبدیل کرنے کی سفارش)'
                : isHi
                  ? 'डिफ़ॉल्ट पिन सक्रिय (बदलना अनुशंसित)'
                  : 'Default PIN active (rotation recommended)'
              : isUr
                ? 'کسٹم محفوظ پن فعال'
                : isHi
                  ? 'कस्टम सुरक्षित पिन सक्रिय'
                  : 'Custom rotated PIN active'}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono tabular-nums text-slate-700">
            {isUr
              ? `${effectiveLength} ہندسے`
              : isHi
                ? `${effectiveLength} अंक`
                : `${effectiveLength} digits`}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono tabular-nums text-slate-700">v{effectiveVersion}</span>
          {formattedUpdatedAt && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-500">{formattedUpdatedAt}</span>
            </>
          )}
          {effectiveUpdatedBy && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-500 truncate max-w-[220px]">{effectiveUpdatedBy}</span>
            </>
          )}
        </div>
      </div>

      {/* Firebase Auth Verification Notice if Officer Logged in Without Firebase Token */}
      {!currentUser && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs font-medium text-amber-900 leading-relaxed">
              {isUr
                ? 'ممبر پن تبدیل یا ری سیٹ کرنے کے لیے فائر بیس ایڈمن تصدیق درکار ہے۔ نیچے گوگل سائن اِن سے تصدیق کریں۔'
                : isHi
                  ? 'मेंबर पिन बदलने या रीसेट करने के लिए फ़ायरबेस एडमिन सत्यापन आवश्यक है। कृपया गूगल साइन-इन से सत्यापित करें।'
                  : 'Firebase Admin sign-in is required to verify your officer identity before changing the Member PIN.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLinkFirebaseAdmin}
            disabled={busyAction !== null}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>
              {busyAction === 'auth'
                ? isUr
                  ? 'تصدیق جاری...'
                  : isHi
                    ? 'सत्यापन जारी...'
                    : 'Verifying...'
                : isUr
                  ? 'گوگل سے تصدیق کریں'
                  : isHi
                    ? 'गूगल से सत्यापित करें'
                    : 'Verify with Google'}
            </span>
          </button>
        </div>
      )}

      {/* Custom PIN + Confirm PIN Form */}
      <form onSubmit={handleSavePin} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* New PIN Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              {isUr
                ? `نیا ${pinLength} ہندسوں کا پن`
                : isHi
                  ? `नया ${pinLength} अंकों का पिन`
                  : `New ${pinLength}-Digit PIN`}
            </label>
            <div className="relative" dir="ltr">
              <input
                type={showNewPin ? 'text' : 'password'}
                dir="ltr"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="new-password"
                maxLength={pinLength}
                value={cleanNewPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, '').slice(0, pinLength));
                  setIsGeneratedDraft(false);
                  setFeedback(null);
                }}
                placeholder={pinLength === 6 ? '• • • • • •' : '• • • •'}
                className="w-full min-h-[44px] ps-3.5 pe-14 py-2.5 rounded-xl border border-slate-300 bg-white font-mono tabular-nums text-base font-bold tracking-[0.28em] text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:border-emerald-600"
              />
              <button
                type="button"
                onClick={() => setShowNewPin((v) => !v)}
                aria-label={showNewPin ? 'Hide PIN' : 'Show PIN'}
                className="absolute end-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm PIN Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              {isUr
                ? 'نئے پن کی تصدیق کریں'
                : isHi
                  ? 'नए पिन की पुष्टि करें'
                  : 'Confirm New PIN'}
            </label>
            <div className="relative" dir="ltr">
              <input
                type={showConfirmPin ? 'text' : 'password'}
                dir="ltr"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="new-password"
                maxLength={pinLength}
                value={cleanConfirmPin}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, pinLength));
                  setFeedback(null);
                }}
                placeholder={pinLength === 6 ? '• • • • • •' : '• • • •'}
                className={`w-full min-h-[44px] ps-3.5 pe-14 py-2.5 rounded-xl border bg-white font-mono tabular-nums text-base font-bold tracking-[0.28em] text-slate-900 focus-visible:outline-none focus-visible:ring-2 ${
                  hasMismatch
                    ? 'border-rose-400 focus-visible:ring-rose-500'
                    : 'border-slate-300 focus-visible:ring-emerald-600 focus-visible:border-emerald-600'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPin((v) => !v)}
                aria-label={showConfirmPin ? 'Hide Confirm PIN' : 'Show Confirm PIN'}
                className="absolute end-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Inline Validation & Advisory Notes */}
        {hasMismatch && (
          <p className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isUr
                ? 'دونوں پن آپس میں میل نہیں کھا رہے۔'
                : isHi
                  ? 'दोनों पिन आपस में मेल नहीं खाते।'
                  : 'The two PIN entries do not match.'}
            </span>
          </p>
        )}

        {!hasMismatch && weakWarning && (
          <p className="text-xs font-medium text-amber-800 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
            <span>
              {isUr
                ? 'یہ پن بہت آسان ہے — بہتر سیکیورٹی کے لیے "رینڈم پن بنائیں" استعمال کریں۔'
                : isHi
                  ? 'यह पिन अनुमान लगाना आसान है — बेहतर सुरक्षा के लिए "रैंडम पिन बनाएं" चुनें।'
                  : 'This PIN is easy to guess — consider using Generate Random PIN for stronger security.'}
            </span>
          </p>
        )}

        {isGeneratedDraft && lengthValid && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <div className="text-xs text-slate-700">
              <span>
                {isUr
                  ? 'تیار کردہ پن (محفوظ کرنے سے پہلے کاپی کر لیں): '
                  : isHi
                    ? 'जनरेट किया गया पिन (सेव करने से पहले कॉपी करें): '
                    : 'Generated PIN (copy before saving): '}
              </span>
              <span className="font-mono tabular-nums font-bold text-slate-900 tracking-widest">
                {cleanNewPin}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyDraftPin}
              className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
            >
              {copiedGenerated ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="text-emerald-700">
                    {isUr ? 'کاپی ہو گیا' : isHi ? 'कॉपी हो गया' : 'Copied'}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isUr ? 'پن کاپی کریں' : isHi ? 'पिन कॉपी करें' : 'Copy PIN'}</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Action Row: Generate Random, Reset PIN, and Primary Save & Rotate */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGenerateRandom}
              disabled={busyAction !== null}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              <Shuffle className="w-4 h-4 text-slate-600" />
              <span>
                {isUr
                  ? 'رینڈم پن بنائیں'
                  : isHi
                    ? 'रैंडम पिन बनाएं'
                    : 'Generate Random PIN'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowResetConfirm((v) => !v);
                setFeedback(null);
              }}
              disabled={busyAction !== null || !currentUser}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 disabled:opacity-50 border border-slate-300 hover:border-amber-300 text-slate-700 hover:text-amber-900 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isUr ? 'پن ری سیٹ کریں' : isHi ? 'पिन रीसेट करें' : 'Reset PIN'}</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
          >
            {busyAction === 'save'
              ? isUr
                ? 'پن اپڈیٹ ہو رہا ہے...'
                : isHi
                  ? 'पिन अपडेट हो रहा है...'
                  : 'Updating PIN...'
              : isUr
                ? 'محفوظ کریں اور ممبرز لاگ آؤٹ کریں'
                : isHi
                  ? 'सेव करें और मेंबर लॉग आउट करें'
                  : 'Save & Rotate PIN'}
          </button>
        </div>
      </form>

      {/* Inline Two-Step Reset Confirmation (Zero window.confirm) */}
      {showResetConfirm && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-bold">
                {isUr
                  ? 'ممبر پن کو ڈیفالٹ (0786) پر ری سیٹ کرنے کی تصدیق کریں'
                  : isHi
                    ? 'मेंबर पिन को डिफ़ॉल्ट (0786) पर रीसेट करने की पुष्टि करें'
                    : 'Confirm Reset to Default PIN (0786)'}
              </p>
              <p className="text-amber-800 leading-relaxed">
                {isUr
                  ? 'ری سیٹ کرتے ہی تمام فعال ممبر ریڈ اونلی سیشنز فوری لاگ آؤٹ ہو جائیں گے۔'
                  : isHi
                    ? 'रीसेट करते ही सभी वर्तमान मेंबर रीड-ओनली सत्र तुरंत लॉग आउट हो जाएंगे।'
                    : 'Resetting will restore the default PIN (0786) and immediately sign out all active Member Read-Only sessions.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowResetConfirm(false)}
              disabled={busyAction !== null}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
            >
              {isUr ? 'منسوخ کریں' : isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              disabled={busyAction !== null}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            >
              {busyAction === 'reset'
                ? isUr
                  ? 'ری سیٹ جاری ہے...'
                  : isHi
                    ? 'रीसेट जारी है...'
                    : 'Resetting...'
                : isUr
                  ? 'ہاں، ڈیفالٹ پن پر ری سیٹ کریں'
                  : isHi
                    ? 'हाँ, डिफ़ॉल्ट पिन पर रीसेट करें'
                    : 'Confirm Reset & Sign Out Members'}
            </button>
          </div>
        </div>
      )}

      {/* Operation Feedback */}
      {feedback && (
        <div
          role="status"
          className={`rounded-xl px-3.5 py-2.5 border text-xs font-semibold flex items-start gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{feedback.text}</span>
        </div>
      )}
    </div>
  );
};
