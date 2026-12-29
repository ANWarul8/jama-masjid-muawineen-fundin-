import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mail,
  MessageSquareCode,
  PlusCircle,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { Language } from '../types';
import {
  sendHardenedPasswordReset,
  getResetCooldownSeconds,
  getPasswordResetChecklist,
} from '../lib/passwordResetHelper';
import { UserGuideModal } from './UserGuideModal';

type AuthChannel = 'email_password' | 'mobile_otp';
type EmailSubMode = 'signin' | 'forgot';

const RECAPTCHA_CONTAINER_ID = 'accounting-phone-recaptcha';

interface MandatoryAuthGateProps {
  onOpenEntityRegistration?: () => void;
  onLoginSuccess?: () => void;
}

/**
 * Clean Direct Email & Password Sign-In Portal.
 * Preserves all existing Firebase Auth user credentials without altering password data,
 * removes 4-digit PIN verification completely, and links cleanly to the completely
 * separate, isolated New Entity Registration interface.
 */
export const MandatoryAuthGate: React.FC<MandatoryAuthGateProps> = ({
  onOpenEntityRegistration,
  onLoginSuccess,
}) => {
  const {
    language,
    setLanguage,
    signInMosqueEmailPassword,
    sendMobileOtp,
    verifyMobileOtp,
  } = useMosque();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [channel, setChannel] = useState<AuthChannel>('email_password');
  const [emailMode, setEmailMode] = useState<EmailSubMode>('signin');
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Direct Email / Password Login State
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Mobile SMS OTP Sign-In State
  const [countryCode, setCountryCode] = useState<string>('+91');
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [resetCooldown, setResetCooldown] = useState<number>(0);

  useEffect(() => {
    if (channel !== 'email_password' || emailMode !== 'forgot') return;
    const syncCooldown = () => {
      setResetCooldown(getResetCooldownSeconds(email));
    };
    syncCooldown();
    const timer = window.setInterval(syncCooldown, 1000);
    return () => window.clearInterval(timer);
  }, [channel, emailMode, email]);

  const clearAlerts = () => {
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const formatE164 = (codeRaw: string, digitsRaw: string): string => {
    const cleanCode = codeRaw.trim().startsWith('+')
      ? codeRaw.trim()
      : `+${codeRaw.replace(/\D/g, '') || '91'}`;
    const cleanDigits = digitsRaw.replace(/\D/g, '');
    return `${cleanCode}${cleanDigits}`;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setSubmitting(true);
    try {
      const res = await signInMosqueEmailPassword(email, password);
      if (res.success) {
        onLoginSuccess?.();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setSubmitting(true);
    try {
      const res = await sendHardenedPasswordReset(email, language);
      if (res.ok) {
        setInfoMsg(res.message);
        setResetCooldown(getResetCooldownSeconds(email));
      } else {
        setErrorMsg(res.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    const fullPhone = formatE164(countryCode, mobileNumber);
    if (mobileNumber.replace(/\D/g, '').length < 7) {
      setErrorMsg(
        isUrdu
          ? 'براہِ کرم درست موبائل نمبر درج کریں۔'
          : isHindi
            ? 'कृपया सही मोबाइल नंबर दर्ज करें।'
            : 'Please enter a valid mobile number.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await sendMobileOtp(fullPhone, RECAPTCHA_CONTAINER_ID);
      if (res.success) {
        setOtpSent(true);
        setInfoMsg(
          isUrdu
            ? `${fullPhone} پر 6 ہندسوں کا SMS OTP بھیج دیا گیا ہے۔`
            : isHindi
              ? `${fullPhone} पर 6 अंकों का SMS OTP भेज दिया गया है।`
              : `A 6-digit SMS code has been sent to ${fullPhone}.`
        );
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAlerts();
    setSubmitting(true);
    try {
      const res = await verifyMobileOtp(otpCode);
      if (res.success) {
        onLoginSuccess?.();
      } else if (res.error) {
        setErrorMsg(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'ur', label: 'اردو' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'en', label: 'English' },
  ];

  const resetChecklist = getPasswordResetChecklist(language);

  return (
    <div className="max-w-lg mx-auto py-2 sm:py-4 space-y-5">
      {/* Main Direct Login Card */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {/* Clean Institutional Masthead */}
        <div className="bg-emerald-950 text-white px-6 py-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  {isUrdu
                    ? 'اکاؤنٹنگ پورٹل لاگ ان'
                    : isHindi
                      ? 'अकाउंटिंग पोर्टल लॉगिन'
                      : 'Accounting Portal Sign In'}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-200 mt-0.5">
                  {isUrdu
                    ? 'ای میل لاگ ان سے صرف مطالعہ (Read-Only) کھلے گا — آمد/خرچ کے لیے متعلقہ فولڈر کی آئی ڈی درکار ہوگی'
                    : isHindi
                      ? 'ईमेल लॉगिन से केवल रीड-ओनली खुलेगा — आमद/ख़र्च के लिए संबंधित फ़ोल्डर की आईडी व पासवर्ड माँगी जाएगी'
                      : 'Email sign-in opens Read-Only view — editing prompts for Khazanchi, Sadar, or Admin ID'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isUrdu ? 'رہنمائی' : isHindi ? 'गाइड' : 'Guide'}
              </span>
            </button>
          </div>

          {/* Inline Language Selector */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-emerald-800/80">
            <span className="text-xs font-bold text-emerald-200 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'زبان' : isHindi ? 'भाषा' : 'Language'}</span>
            </span>
            <div className="flex items-center gap-1.5">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                    language === lang.code
                      ? 'bg-white text-emerald-950'
                      : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Auth Channel Tabs (Email/Password Primary + Optional Mobile OTP) */}
        <div className="px-5 sm:px-7 pt-5">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100">
            <button
              type="button"
              onClick={() => {
                setChannel('email_password');
                setEmailMode('signin');
                clearAlerts();
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                channel === 'email_password'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'ای میل و پاس ورڈ' : isHindi ? 'ईमेल व पासवर्ड' : 'Email & Password'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setChannel('mobile_otp');
                clearAlerts();
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                channel === 'mobile_otp'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquareCode className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'موبائل SMS OTP' : isHindi ? 'मोबाइल SMS OTP' : 'Mobile SMS OTP'}</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-7 space-y-4">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-900 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-950 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {channel === 'email_password' && emailMode === 'signin' && (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'ای میل پتہ' : isHindi ? 'ईमेल पता (Email)' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    dir="ltr"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[48px] ps-10 pe-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu ? 'پاس ورڈ' : isHindi ? 'पासवर्ड (Password)' : 'Password'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode('forgot');
                      clearAlerts();
                    }}
                    className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                  >
                    {isUrdu
                      ? 'پاس ورڈ بھول گئے؟'
                      : isHindi
                        ? 'पासवर्ड भूल गए?'
                        : 'Forgot password?'}
                  </button>
                </div>

                <div className="relative" dir="ltr">
                  <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[48px] ps-10 pe-14 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                    aria-label={
                      showPassword
                        ? isUrdu ? 'پاس ورڈ چھپائیں' : isHindi ? 'पासवर्ड छुपाएं' : 'Hide password'
                        : isUrdu ? 'پاس ورڈ دیکھیں' : isHindi ? 'पासवर्ड देखें' : 'Show password'
                    }
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-base font-black flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                {submitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <LogIn className="w-5 h-5 text-amber-300" />
                )}
                <span>
                  {isUrdu
                    ? 'لاگ ان کریں اور ڈیش بورڈ کھولیں'
                    : isHindi
                      ? 'लॉगिन करें और डैशबोर्ड खोलें'
                      : 'Sign In Straight to Dashboard'}
                </span>
              </button>

              <p className="text-xs text-slate-500 text-center flex items-center justify-center gap-1.5 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  {isUrdu
                    ? 'ای میل لاگ ان ہر عام فرد کے لیے صرف مطالعہ موڈ میں کھلتا ہے؛ آمد یا خرچ درج کرنے پر فولڈر کے خزانچی، صدر یا ایڈمن کی آئی ڈی و پاس ورڈ مانگا جائے گا۔'
                    : isHindi
                      ? 'ईमेल लॉगिन आम व्यक्ति के लिए केवल पढ़ने के मोड में खुलता है; आमद या ख़र्च दर्ज करने पर उस फ़ोल्डर के ख़ज़ांची, सदर या एडमिन की आईडी व पासवर्ड माँगी जाएगी।'
                      : 'Email login opens in Read-Only mode for everyone; adding or editing entries immediately requests the folder’s Khazanchi, Sadar, or Admin ID & Password.'}
                </span>
              </p>
            </form>
          )}

          {channel === 'email_password' && emailMode === 'forgot' && (
            <form onSubmit={handleSendPasswordReset} className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setEmailMode('signin');
                  clearAlerts();
                }}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${isUrdu ? 'rotate-180' : ''}`} />
                <span>{isUrdu ? 'سائن ان پر واپس' : isHindi ? 'साइन-इन पर वापस' : 'Back to Sign In'}</span>
              </button>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'رجسٹرڈ ای میل پتہ' : isHindi ? 'पंजीकृत ईमेल पता' : 'Registered Email Address'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || resetCooldown > 0}
                className="w-full min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                <span>
                  {resetCooldown > 0
                    ? `Retry in ${resetCooldown}s`
                    : isUrdu
                      ? 'پاس ورڈ ری سیٹ لنک بھیجیں'
                      : isHindi
                        ? 'पासवर्ड रीसेट लिंक भेजें'
                        : 'Send Password Reset Link'}
                </span>
              </button>

              <ul className="space-y-1.5 text-xs text-slate-600 pt-1 list-disc ps-5">
                {resetChecklist.map((item) => (
                  <li key={item.id}>
                    <span className="font-bold text-slate-800">{item.title}:</span> {item.detail}
                  </li>
                ))}
              </ul>
            </form>
          )}

          {channel === 'mobile_otp' && (
            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'موبائل نمبر' : isHindi ? 'मोबाइल नंबर' : 'Mobile Number'}
                </label>
                <div className="flex items-center gap-2" dir="ltr">
                  <input
                    type="text"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    disabled={otpSent}
                    className="w-20 min-h-[48px] px-2.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-sm font-bold text-center text-slate-900"
                  />
                  <div className="relative flex-1">
                    <Smartphone className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      disabled={otpSent}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="9876543210"
                      className="w-full min-h-[48px] ps-9 pe-3 rounded-xl border border-slate-300 bg-slate-50 font-mono text-base text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {otpSent && (
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu ? '6 ہندسوں کا SMS OTP' : isHindi ? '6-अंकों का SMS OTP' : '6-Digit SMS Code'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 font-mono text-lg font-black tracking-[0.35em] text-center text-slate-900"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {otpSent
                    ? isUrdu
                      ? 'OTP تصدیق کریں اور ڈیش بورڈ کھولیں'
                      : isHindi
                        ? 'OTP सत्यापित करें और डैशबोर्ड खोलें'
                        : 'Verify OTP & Enter Dashboard'
                    : isUrdu
                      ? 'SMS OTP بھیجیں'
                      : isHindi
                        ? 'SMS OTP भेजें'
                        : 'Send SMS OTP'}
                </span>
              </button>

              {otpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    clearAlerts();
                  }}
                  className="w-full text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  {isUrdu ? 'نمبر تبدیل کریں' : isHindi ? 'नंबर बदलें' : 'Change mobile number'}
                </button>
              )}

              <div id={RECAPTCHA_CONTAINER_ID} />
            </form>
          )}
        </div>
      </div>

      {/* Completely Separate Isolated New Entity Registration Launch Card */}
      {onOpenEntityRegistration && (
        <div className="rounded-3xl bg-white border border-emerald-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h3 className="text-base font-black text-emerald-950">
              {isUrdu
                ? 'نئی مسجد یا الگ ادارہ رجسٹر کریں'
                : isHindi
                  ? 'नई मस्जिद या स्वतंत्र संस्था रजिस्टर करें'
                  : 'Register a New Masjid / Independent Entity'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {isUrdu
                ? 'اپنی مسجد یا ادارے کے لیے مکمل طور پر علیحدہ نظام بنائیں — اپنے صدر (مکمل اختیارات) اور خزانچیوں کے ساتھ۔'
                : isHindi
                  ? 'अपनी मस्जिद या संस्था के लिए पूरी तरह अलग और स्वतंत्र सिस्टम शुरू करें — अपने सदर (मुकम्मल इख़्तियारात) व ख़ज़ांचियों के साथ।'
                  : 'Launch a completely separate, independent financial system with its own Sadar Mukammal Ikhtiyarat and group-scoped Treasurers.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenEntityRegistration}
            className="min-h-[48px] px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? 'نیا ادارہ رجسٹر کریں'
                : isHindi
                  ? 'नई संस्था रजिस्टर करें'
                  : 'Register New Entity'}
            </span>
          </button>
        </div>
      )}

      <UserGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
};
