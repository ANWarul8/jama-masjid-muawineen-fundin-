import React, { useEffect, useState } from 'react';
import {
  Building2,
  Lock,
  Eye,
  EyeOff,
  Wallet,
  ShieldCheck,
  LogOut,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Fingerprint,
  BookOpen,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  BiometricEnrollmentRecord,
  getEnrolledFingerprint,
  isFingerprintSupported,
} from '../lib/biometricAuth';
import { FirstTimePinSetupModal } from './FirstTimePinSetupModal';
import { UserGuideModal } from './UserGuideModal';

export const LockedMosquePinPortal: React.FC = () => {
  const {
    language,
    currentUser,
    mosqueProfile,
    activeOrg,
    currentMember,
    memberLoaded,
    needsPinSetup,
    migrationStatus,
    settings,
    unlockPortalWithPin,
    unlockPortalWithFingerprint,
    logoutTenantSession,
    pinRevokedNotice,
    dismissPinRevokedNotice,
  } = useMosque();

  const [pin, setPin] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [verifying, setVerifying] = useState<boolean>(false);
  const [bioVerifying, setBioVerifying] = useState<boolean>(false);
  const [bioSupported, setBioSupported] = useState<boolean>(false);
  const [enrolledBio, setEnrolledBio] = useState<BiometricEnrollmentRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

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

  if (!memberLoaded) {
    return (
      <div className="max-w-md mx-auto rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
        <Loader2 className="w-8 h-8 text-emerald-700 animate-spin mx-auto" />
        <p className="text-sm font-bold text-slate-700">
          {language === 'ur'
            ? 'آپ کا رول اور سیکیورٹی پروفائل لوڈ ہو رہا ہے...'
            : language === 'hi'
              ? 'आपकी भूमिका और सुरक्षा प्रोफ़ाइल लोड हो रही है...'
              : 'Loading your organization profile & security status...'}
        </p>
      </div>
    );
  }

  // First-Time PIN Setup or Sadar-triggered PIN Reset -> Force Create 4-Digit PIN screen
  if (needsPinSetup) {
    return <FirstTimePinSetupModal inline />;
  }

  const lockedMosqueName =
    language === 'ur'
      ? activeOrg?.nameUrdu || mosqueProfile?.nameUrdu || settings.mosqueNameUrdu || 'جامع مسجد'
      : language === 'hi'
        ? activeOrg?.nameHindi || mosqueProfile?.nameHindi || settings.mosqueNameHindi || 'जामा मस्जिद'
        : activeOrg?.nameEnglish || mosqueProfile?.nameEnglish || settings.mosqueNameEnglish || 'Jama Masjid';

  const accountIdentifier =
    currentMember?.email || currentUser?.email || currentMember?.mobile || currentUser?.phoneNumber || '';

  const roleBadge =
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
      const res = await unlockPortalWithPin(pin);
      if (!res.success) {
        setErrorMsg(res.error || 'Invalid 4-digit PIN');
        setPin('');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleFingerprintUnlock = async () => {
    if (verifying || bioVerifying) return;
    setBioVerifying(true);
    setErrorMsg(null);
    try {
      const res = await unlockPortalWithFingerprint();
      if (!res.success) {
        setErrorMsg(res.error || 'Fingerprint verification failed. Please enter your 4-digit PIN.');
      }
    } finally {
      setBioVerifying(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* Top Action Row: User Guide & Sign Out */}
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
          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-700 hover:text-rose-800 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>
            {language === 'ur' ? 'سائن آؤٹ' : language === 'hi' ? 'साइन आउट' : 'Sign Out'}
          </span>
        </button>
      </div>

      {/* Main Locked Mosque PIN & Fingerprint Card (Native Mobile Keyboard Only — Zero Custom Keypad) */}
      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
        {/* Locked Mosque Identity Banner */}
        <div className="bg-emerald-950 text-white px-6 py-6 border-b border-emerald-900 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-900 border border-emerald-700 mx-auto flex items-center justify-center">
            <Building2 className="w-6 h-6 text-emerald-300" />
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-300">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {roleBadge}
              {activeOrg?.orgCode ? ` · ${activeOrg.orgCode}` : ''}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">
            {lockedMosqueName}
          </h1>
          {accountIdentifier && (
            <p className="text-xs font-mono text-emerald-200/80 truncate" dir="ltr">
              {accountIdentifier}
            </p>
          )}
        </div>

        <div className="p-6 space-y-5">
          {/* Migration Status Banner */}
          {migrationStatus.running && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2.5 text-emerald-900 text-xs font-semibold">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />
              <span>
                {language === 'ur'
                  ? 'مسجد کا ریکارڈ محفوظ اور منظم کیا جا رہا ہے...'
                  : language === 'hi'
                    ? 'मस्जिद का रिकॉर्ड सुरक्षित और व्यवस्थित किया जा रहा है...'
                    : 'Securing & verifying mosque records...'}
              </span>
            </div>
          )}

          {!migrationStatus.running && migrationStatus.deletedMadinaCount > 0 && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-start gap-2 text-emerald-950 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                {language === 'ur'
                  ? 'جامع مسجد ڈہرپور کا تمام ریکارڈ محفوظ کر دیا گیا۔'
                  : language === 'hi'
                    ? 'जामा मस्जिद डहरपुर का पूरा रिकॉर्ड सुरक्षित कर दिया गया।'
                    : 'Jama Masjid Dahrpur records verified intact.'}
              </span>
            </div>
          )}

          {pinRevokedNotice && (
            <div
              role="alert"
              className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start justify-between gap-2 text-amber-950 text-xs font-semibold"
            >
              <div className="flex items-start gap-2">
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{pinRevokedNotice}</span>
              </div>
              <button
                type="button"
                onClick={dismissPinRevokedNotice}
                className="text-xs font-black underline shrink-0 cursor-pointer"
              >
                OK
              </button>
            </div>
          )}

          {/* Optional Fingerprint Quick Unlock */}
          {bioSupported && enrolledBio && (
            <button
              type="button"
              disabled={verifying || bioVerifying}
              onClick={() => void handleFingerprintUnlock()}
              className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              {bioVerifying ? (
                <Loader2 className="w-5 h-5 animate-spin text-emerald-700 shrink-0" />
              ) : (
                <Fingerprint className="w-5 h-5 text-emerald-800 shrink-0" />
              )}
              <div className="text-start">
                <p className="text-xs sm:text-sm font-black leading-tight">
                  {language === 'ur'
                    ? 'فنگر پرنٹ سے فوری ان لاک کریں'
                    : language === 'hi'
                      ? 'फ़िंगरप्रिंट से तुरंत अनलॉक करें'
                      : 'Unlock with Fingerprint'}
                </p>
                <p className="text-[11px] font-semibold text-emerald-800">
                  {enrolledBio.roleLabel}
                </p>
              </div>
            </button>
          )}

          {/* Native Keyboard 4-Digit Security PIN Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="portal-security-pin-input"
                  className="block text-xs font-bold text-slate-700"
                >
                  {language === 'ur'
                    ? 'اپنا 4 ہندسوں کا سیکیورٹی پن درج کریں'
                    : language === 'hi'
                      ? 'अपना 4-अंकों का सुरक्षा पिन दर्ज करें'
                      : 'Enter Your 4-Digit Security PIN'}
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
                id="portal-security-pin-input"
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
                className="w-full min-h-[54px] px-4 rounded-2xl border border-slate-300 bg-slate-50 focus:bg-white font-mono text-2xl font-black tracking-[0.5em] tabular-nums text-center text-slate-900 focus:outline-none focus:border-emerald-700"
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
                  ? 'پورٹل ان لاک کریں'
                  : language === 'hi'
                    ? 'पोर्टल अनलॉक करें'
                    : 'Unlock Portal'}
              </span>
            </button>
          </form>

          {/* Role Permission Legend */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
            <p className="text-[11px] font-black text-slate-700 uppercase tracking-wide">
              {language === 'ur'
                ? 'کردار اور رسائی'
                : language === 'hi'
                  ? 'भूमिकाएँ और पहुँच'
                  : 'Roles & Access'}
            </p>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">
                    {language === 'ur' ? 'صدر:' : language === 'hi' ? 'सदर:' : 'Sadar:'}
                  </strong>{' '}
                  {language === 'ur'
                    ? 'ممبران کا نظم، پن ریسٹ اور تمام محکموں کی نگرانی'
                    : language === 'hi'
                      ? 'सदस्यों का प्रबंधन, पिन रीसेट और सभी विभागों की देखरेख'
                      : 'Manage members, reset PINs, and oversee all departments'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Wallet className="w-3.5 h-3.5 text-indigo-700 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">
                    {language === 'ur' ? 'خزانہ چی:' : language === 'hi' ? 'खजांची:' : 'Khajanchi:'}
                  </strong>{' '}
                  {language === 'ur'
                    ? 'صرف تفویض کردہ محکمہ فولڈرز میں لین دین شامل/ترمیم کریں'
                    : language === 'hi'
                      ? 'केवल आवंटित विभाग फ़ोल्डरों में लेनदेन जोड़ने/संपादित करने तक सीमित'
                      : 'Add/edit transactions only inside assigned department folders'}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Eye className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-900">
                    {language === 'ur' ? 'پن ریسٹ:' : language === 'hi' ? 'पिन रीसेट:' : 'Forgot PIN?'}
                  </strong>{' '}
                  {language === 'ur'
                    ? 'پن بھول جانے پر صرف صدر آپ کا پن ریسٹ کر سکتے ہیں۔'
                    : language === 'hi'
                      ? 'पिन भूलने पर केवल सदर के माध्यम से पिन रीसेट कराया जा सकता है।'
                      : 'Request a PIN reset via your Mosque Sadar.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        initialLanguage={language}
      />
    </div>
  );
};
