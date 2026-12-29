import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  AlertCircle,
  Crown,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Smartphone,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { ActiveFolderConfig, Currency } from '../types';
import { normalizeOrgCode } from '../lib/mosqueMigration';

type RegistrationMode = 'new_entity' | 'join_entity';

interface EntityRegistrationViewProps {
  onBackToLogin: () => void;
  onRegistrationComplete: () => void;
}

const CURRENCIES: Currency[] = ['INR', 'PKR', 'USD', 'SAR', 'AED', 'BDT'];

/**
 * Completely separate, isolated registration interface for launching new independent
 * Masjids / Madrasas / Community Entities — each with its own Sadar Mukammal Ikhtiyarat,
 * Treasurers (Khazanchi), unique Org Code, and isolated financial ledgers.
 */
export const EntityRegistrationView: React.FC<EntityRegistrationViewProps> = ({
  onBackToLogin,
  onRegistrationComplete,
}) => {
  const {
    language,
    currentUser,
    activeOrg,
    activeTenant,
    createMosqueAccount,
    logoutTenantSession,
  } = useMosque();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [mode, setMode] = useState<RegistrationMode>('new_entity');
  const [signingOutCurrent, setSigningOutCurrent] = useState<boolean>(false);

  // Entity Identity (Mode: new_entity)
  const [entityNameEnglish, setEntityNameEnglish] = useState<string>('');
  const [entityNameUrdu, setEntityNameUrdu] = useState<string>('');
  const [entityNameHindi, setEntityNameHindi] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [entityCurrency, setEntityCurrency] = useState<Currency>('INR');
  const [enabledGroups, setEnabledGroups] = useState<ActiveFolderConfig>({
    jama_masjid: true,
    muawineen: true,
    madrasa_nizamia: true,
  });

  // Join Existing Entity (Mode: join_entity)
  const [joinOrgCode, setJoinOrgCode] = useState<string>('');

  // Founding Sadar / Joining Member Account Credentials
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('+91');
  const [mobile, setMobile] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Mandatory Sadar & 3 Khazanchis Module Credentials for the New Entity
  const [sadarMasterId, setSadarMasterId] = useState<string>('sadar');
  const [sadarMasterPass, setSadarMasterPass] = useState<string>('');
  const [masjidKhazanchiId, setMasjidKhazanchiId] = useState<string>('masjid');
  const [masjidKhazanchiPass, setMasjidKhazanchiPass] = useState<string>('');
  const [muawinKhazanchiId, setMuawinKhazanchiId] = useState<string>('muawin');
  const [muawinKhazanchiPass, setMuawinKhazanchiPass] = useState<string>('');
  const [madrasaKhazanchiId, setMadrasaKhazanchiId] = useState<string>('madrasa');
  const [madrasaKhazanchiPass, setMadrasaKhazanchiPass] = useState<string>('');
  const [showRolePasswords, setShowRolePasswords] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formatE164 = (codeRaw: string, digitsRaw: string): string => {
    const cleanCode = codeRaw.trim().startsWith('+')
      ? codeRaw.trim()
      : `+${codeRaw.replace(/\D/g, '') || '91'}`;
    const cleanDigits = digitsRaw.replace(/\D/g, '');
    return `${cleanCode}${cleanDigits}`;
  };

  const handleSignOutToRegister = async () => {
    setSigningOutCurrent(true);
    setErrorMsg(null);
    try {
      await logoutTenantSession();
    } finally {
      setSigningOutCurrent(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanMobileDigits = mobile.replace(/\D/g, '');

    if (mode === 'new_entity' && !entityNameEnglish.trim()) {
      setErrorMsg(
        isUrdu
          ? 'براہِ کرم نئی مسجد یا ادارے کا نام درج کریں۔'
          : isHindi
            ? 'कृपया नई मस्जिद या संस्था का नाम दर्ज करें।'
            : 'Please enter the name of your new Masjid or Entity.'
      );
      return;
    }

    const cleanJoinCode = normalizeOrgCode(joinOrgCode);
    if (mode === 'join_entity' && cleanJoinCode.length < 3) {
      setErrorMsg(
        isUrdu
          ? 'براہِ کرم متعلقہ مسجد / ادارے کا درست آرگ کوڈ درج کریں۔'
          : isHindi
            ? 'कृपया संबंधित मस्जिद / संस्था का सही ऑर्ग कोड दर्ज करें।'
            : 'Please enter a valid Entity Organization Code.'
      );
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg(
        isUrdu
          ? 'درست ای میل پتہ درج کرنا لازمی ہے۔'
          : isHindi
            ? 'सही ईमेल पता दर्ज करना अनिवार्य है।'
            : 'A valid Email Address is required.'
      );
      return;
    }

    if (cleanMobileDigits.length < 8) {
      setErrorMsg(
        isUrdu
          ? 'درست موبائل نمبر درج کرنا لازمی ہے۔'
          : isHindi
            ? 'सही मोबाइल नंबर दर्ज करना अनिवार्य है।'
            : 'A valid Mobile Number is required.'
      );
      return;
    }

    if (password.length < 6) {
      setErrorMsg(
        isUrdu
          ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔'
          : isHindi
            ? 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
            : 'Password must be at least 6 characters.'
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg(
        isUrdu
          ? 'پاس ورڈ اور تصدیقی پاس ورڈ مماثل نہیں ہیں۔'
          : isHindi
            ? 'पासवर्ड और कन्फ़र्म पासवर्ड मेल नहीं खाते।'
            : 'Password and Confirm Password do not match.'
      );
      return;
    }

    if (mode === 'new_entity') {
      if (!sadarMasterId.trim() || sadarMasterPass.trim().length < 4) {
        setErrorMsg(
          isUrdu
            ? 'صدر کی آئی ڈی اور پاس ورڈ (کم از کم 4 حروف) درج کرنا لازمی ہے۔'
            : isHindi
              ? 'सदर की आईडी व पासवर्ड (कम से कम 4 अक्षर) दर्ज करना अनिवार्य है।'
              : 'Sadar ID and Password (at least 4 characters) are required.'
        );
        return;
      }
      if (!masjidKhazanchiId.trim() || masjidKhazanchiPass.trim().length < 4) {
        setErrorMsg(
          isUrdu
            ? 'جامع مسجد خزانچی کی آئی ڈی اور پاس ورڈ (کم از کم 4 حروف) درج کرنا لازمی ہے۔'
            : isHindi
              ? 'जामा मस्जिद ख़ज़ांची की आईडी व पासवर्ड (कम से कम 4 अक्षर) दर्ज करना अनिवार्य है।'
              : 'Jama Masjid Khazanchi ID and Password (at least 4 characters) are required.'
        );
        return;
      }
      if (enabledGroups.muawineen && (!muawinKhazanchiId.trim() || muawinKhazanchiPass.trim().length < 4)) {
        setErrorMsg(
          isUrdu
            ? 'معاونین خزانچی کی آئی ڈی اور پاس ورڈ (کم از کم 4 حروف) درج کرنا لازمی ہے۔'
            : isHindi
              ? 'मुआविनीन ख़ज़ांची की आईडी व पासवर्ड (कम से कम 4 अक्षर) दर्ज करना अनिवार्य है।'
              : 'Muawineen Khazanchi ID and Password (at least 4 characters) are required.'
        );
        return;
      }
      if (enabledGroups.madrasa_nizamia && (!madrasaKhazanchiId.trim() || madrasaKhazanchiPass.trim().length < 4)) {
        setErrorMsg(
          isUrdu
            ? 'مدرسہ نظامیہ خزانچی کی آئی ڈی اور پاس ورڈ (کم از کم 4 حروف) درج کرنا لازمی ہے۔'
            : isHindi
              ? 'मदरसा निज़ामिया ख़ज़ांची की आईडी व पासवर्ड (कम से कम 4 अक्षर) दर्ज करना अनिवार्य है।'
              : 'Madrasa Nizamia Khazanchi ID and Password (at least 4 characters) are required.'
        );
        return;
      }
    }

    setSubmitting(true);
    try {
      const fullPhone = formatE164(countryCode, mobile);
      const res = await createMosqueAccount(
        cleanEmail,
        password,
        mode === 'join_entity'
          ? {
              joinOrgCode: cleanJoinCode,
              email: cleanEmail,
              mobile: fullPhone,
              displayName: fullName.trim() || undefined,
            }
          : {
              nameEnglish: entityNameEnglish.trim(),
              nameUrdu: entityNameUrdu.trim() || entityNameEnglish.trim(),
              nameHindi: entityNameHindi.trim() || entityNameEnglish.trim(),
              city: city.trim(),
              email: cleanEmail,
              mobile: fullPhone,
              displayName: fullName.trim() || undefined,
              defaultCurrency: entityCurrency,
              activeFolders: enabledGroups,
              sadarMasterId: sadarMasterId.trim(),
              sadarMasterPass: sadarMasterPass.trim(),
              masjidKhazanchiId: masjidKhazanchiId.trim(),
              masjidKhazanchiPass: masjidKhazanchiPass.trim(),
              muawinKhazanchiId: muawinKhazanchiId.trim() || 'muawin',
              muawinKhazanchiPass: muawinKhazanchiPass.trim() || sadarMasterPass.trim(),
              madrasaKhazanchiId: madrasaKhazanchiId.trim() || 'madrasa',
              madrasaKhazanchiPass: madrasaKhazanchiPass.trim() || sadarMasterPass.trim(),
            }
      );

      if (!res.success) {
        setErrorMsg(res.error || 'Registration could not be completed.');
        return;
      }

      onRegistrationComplete();
    } finally {
      setSubmitting(false);
    }
  };

  // Isolation Guard: if a user is currently signed into an existing entity, ask to sign out cleanly first
  if (currentUser) {
    const activeName =
      activeOrg?.nameEnglish || activeTenant?.nameEnglish || currentUser.email || 'Active Entity';
    return (
      <div className="max-w-xl mx-auto py-4">
        <div className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
          <div className="bg-emerald-950 text-white px-6 py-6 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-amber-300">
                {isUrdu
                  ? 'علیحدہ و آزاد ادارہ رجسٹریشن'
                  : isHindi
                    ? 'पृथक व स्वतंत्र संस्था रजिस्ट्रेशन'
                    : 'Isolated Independent Entity Registration'}
              </p>
              <h2 className="text-xl sm:text-2xl font-black leading-snug">
                {isUrdu
                  ? 'نئی مسجد یا ادارہ رجسٹر کریں'
                  : isHindi
                    ? 'नई मस्जिद या संस्था पंजीकृत करें'
                    : 'Register a New Independent Entity'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onBackToLogin}
              className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{isUrdu ? 'واپس' : isHindi ? 'वापस' : 'Back'}</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-sm text-amber-950">
              <p className="font-black">
                {isUrdu
                  ? `آپ اس وقت "${activeName}" میں لاگ ان ہیں۔`
                  : isHindi
                    ? `आप वर्तमान में "${activeName}" में लॉगिन हैं।`
                    : `You are currently signed in to "${activeName}".`}
              </p>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                {isUrdu
                  ? 'مکمل ڈیٹا علیحدگی کے لیے، نیا آزاد ادارہ یا نئی مسجد رجسٹر کرنے سے پہلے موجودہ سیشن سے سائن آؤٹ ہونا ضروری ہے۔ آپ کا موجودہ ڈیٹا اور پاس ورڈ مکمل محفوظ رہے گا۔'
                  : isHindi
                    ? 'पूर्ण डेटा अलगाव के लिए, नई स्वतंत्र संस्था या मस्जिद रजिस्टर करने से पहले वर्तमान सत्र से साइन आउट करना आवश्यक है। आपका मौजूदा डेटा और पासवर्ड पूरी तरह सुरक्षित रहेगा।'
                    : 'To guarantee strict multi-entity isolation, please sign out of your current account before registering a brand-new independent entity. Your existing account, password, and records remain completely untouched.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={signingOutCurrent}
                onClick={() => void handleSignOutToRegister()}
                className="flex-1 min-h-[48px] px-5 py-3 rounded-2xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {signingOutCurrent ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                <span>
                  {isUrdu
                    ? 'سائن آؤٹ کریں اور نیا ادارہ رجسٹر کریں'
                    : isHindi
                      ? 'साइन आउट करें और नई संस्था रजिस्टर करें'
                      : 'Sign Out & Register New Entity'}
                </span>
              </button>

              <button
                type="button"
                onClick={onBackToLogin}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer"
              >
                {isUrdu ? 'منسوخ کریں' : isHindi ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-2 sm:py-4 space-y-5">
      {/* Standalone Isolated Header Banner */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-emerald-950 text-white px-5 sm:px-7 py-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-300">
                  {isUrdu
                    ? 'علیحدہ و آزاد ملٹی-ٹیننٹ رجسٹریشن پورٹل'
                    : isHindi
                      ? 'स्वतंत्र एवं पृथक संस्था रजिस्ट्रेशन पोर्टल'
                      : 'Standalone Isolated Entity Registration'}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5 leading-snug">
                  {isUrdu
                    ? 'نئی مسجد یا ادارے کا آزاد نظام بنائیں'
                    : isHindi
                      ? 'नई मस्जिद / संस्था का स्वतंत्र सिस्टम बनाएं'
                      : 'Create an Independent Entity System'}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 leading-relaxed">
                  {isUrdu
                    ? 'ہر نیا ادارہ اپنے علیحدہ صدر (مکمل اختیارات)، علیحدہ خزانچی اور محفوظ ڈیٹا کے ساتھ مکمل طور پر خود مختار کام کرتا ہے۔'
                    : isHindi
                      ? 'हर नई संस्था अपने स्वयं के सदर (मुकम्मल इख़्तियारात), ख़ज़ांचियों और पृथक खातों के साथ पूरी तरह स्वतंत्र रूप से कार्य करती है।'
                      : 'Every newly registered entity runs as its own isolated system with its own Sadar Mukammal Ikhtiyarat, group-scoped Treasurers, and private ledgers.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onBackToLogin}
              className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>{isUrdu ? 'لاگ ان پر واپس' : isHindi ? 'लॉगिन पर वापस' : 'Back to Login'}</span>
            </button>
          </div>

          {/* Segmented Mode Selector: Create New Independent Entity vs Join Existing Entity via Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setMode('new_entity');
                setErrorMsg(null);
              }}
              className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-start flex items-center gap-3 transition-colors cursor-pointer ${
                mode === 'new_entity'
                  ? 'bg-white text-emerald-950 border-white shadow-xs'
                  : 'bg-white/5 text-emerald-100 border-white/15 hover:bg-white/10'
              }`}
            >
              <Crown
                className={`w-5 h-5 shrink-0 ${
                  mode === 'new_entity' ? 'text-amber-600' : 'text-amber-300'
                }`}
              />
              <span className="min-w-0">
                <span className="text-sm font-black block leading-tight">
                  {isUrdu
                    ? 'نیا آزاد ادارہ / مسجد رجسٹر کریں'
                    : isHindi
                      ? 'नई स्वतंत्र मस्जिद / संस्था बनाएं'
                      : 'Register New Independent Entity'}
                </span>
                <span
                  className={`text-xs block truncate ${
                    mode === 'new_entity' ? 'text-slate-600' : 'text-emerald-200/80'
                  }`}
                >
                  {isUrdu
                    ? 'صدر مکمل اختیارات کے ساتھ نیا سسٹم'
                    : isHindi
                      ? 'सदर मुकम्मल इख़्तियारात के साथ नया सिस्टम'
                      : 'Founding Sadar with full multi-group control'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('join_entity');
                setErrorMsg(null);
              }}
              className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-start flex items-center gap-3 transition-colors cursor-pointer ${
                mode === 'join_entity'
                  ? 'bg-white text-emerald-950 border-white shadow-xs'
                  : 'bg-white/5 text-emerald-100 border-white/15 hover:bg-white/10'
              }`}
            >
              <Users
                className={`w-5 h-5 shrink-0 ${
                  mode === 'join_entity' ? 'text-emerald-700' : 'text-emerald-300'
                }`}
              />
              <span className="min-w-0">
                <span className="text-sm font-black block leading-tight">
                  {isUrdu
                    ? 'موجودہ ادارے میں بطور خزانچی / ممبر شامل ہوں'
                    : isHindi
                      ? 'मौजूदा संस्था में ख़ज़ांची / सदस्य जुड़ें'
                      : 'Join Existing Entity (Org Code)'}
                </span>
                <span
                  className={`text-xs block truncate ${
                    mode === 'join_entity' ? 'text-slate-600' : 'text-emerald-200/80'
                  }`}
                >
                  {isUrdu
                    ? 'ادارے کے کوڈ سے اپنے خزانچی اکاؤنٹ کی رجسٹریشن'
                    : isHindi
                      ? 'संस्था के कोड से ख़ज़ांची अकाउंट बनाएं'
                      : 'Register Treasurer account under an entity code'}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-6">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-900 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'new_entity' ? (
            /* SECTION 1: NEW INDEPENDENT ENTITY DETAILS */
            <section className="space-y-4">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-900">
                  {isUrdu
                    ? '1. نئے ادارے / مسجد کی تفصیلات'
                    : isHindi
                      ? '1. नई संस्था / मस्जिद का विवरण'
                      : '1. New Independent Entity Details'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isUrdu
                    ? 'اس ادارے کا تمام مالی ریکارڈ دیگر تمام مساجد اور اداروں سے مکمل طور پر علیحدہ رہے گا۔'
                    : isHindi
                      ? 'इस संस्था का पूरा वित्तीय डेटा अन्य सभी मस्जिदों और संस्थाओं से पूरी तरह अलग रहेगा।'
                      : 'All financial ledgers, members, and roles for this entity stay strictly isolated from all other entities.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu
                      ? 'مسجد / ادارے کا نام (انگریزی) *'
                      : isHindi
                        ? 'मस्जिद / संस्था का नाम (English) *'
                        : 'Entity / Mosque Name (English) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={entityNameEnglish}
                    onChange={(e) => setEntityNameEnglish(e.target.value)}
                    placeholder="e.g. Noorani Jama Masjid Committee"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu ? 'اردو نام (اختیاری)' : isHindi ? 'उर्दू नाम (वैकल्पिक)' : 'Urdu Name (Optional)'}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={entityNameUrdu}
                    onChange={(e) => setEntityNameUrdu(e.target.value)}
                    placeholder="مثلاً: نورانی جامع مسجد"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white font-nastaleeq text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu ? 'ہندی نام (اختیاری)' : isHindi ? 'हिंदी नाम (वैकल्पिक)' : 'Hindi Name (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={entityNameHindi}
                    onChange={(e) => setEntityNameHindi(e.target.value)}
                    placeholder="जैसे: नूरानी जामा मस्जिद"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu ? 'شہر / گاؤں' : isHindi ? 'शहर / गाँव' : 'City / Village'}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={isHindi ? 'जैसे: लखनऊ, उत्तर प्रदेश' : 'e.g. Lucknow, UP'}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-800">
                    {isUrdu ? 'کرنسی' : isHindi ? 'मुद्रा (Currency)' : 'Currency'}
                  </label>
                  <select
                    value={entityCurrency}
                    onChange={(e) => setEntityCurrency(e.target.value as Currency)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-700"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Financial Groups Selection */}
              <div className="space-y-2 pt-1">
                <span className="block text-sm font-bold text-slate-800">
                  {isUrdu
                    ? 'فعال مالیاتی گروپس (صدر کے مکمل اختیارات کے تحت)'
                    : isHindi
                      ? 'सक्रिय वित्तीय ग्रुप (सदर के पूर्ण अधिकार के अंतर्गत)'
                      : 'Enabled Financial Groups'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 flex items-center gap-2 text-xs font-black">
                    <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{isUrdu ? 'جامع مسجد (لازمی)' : isHindi ? 'जामा मस्जिद (अनिवार्य)' : 'Jama Masjid (Core)'}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setEnabledGroups((prev) => ({ ...prev, muawineen: !prev.muawineen }))
                    }
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-xs font-black flex items-center gap-2 transition-colors cursor-pointer ${
                      enabledGroups.muawineen
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <HeartHandshake className="w-4 h-4 shrink-0" />
                    <span>{isUrdu ? 'معاونین فنڈنگ' : isHindi ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEnabledGroups((prev) => ({
                        ...prev,
                        madrasa_nizamia: !prev.madrasa_nizamia,
                      }))
                    }
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-xs font-black flex items-center gap-2 transition-colors cursor-pointer ${
                      enabledGroups.madrasa_nizamia
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-slate-50 text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>{isUrdu ? 'مدرسہ نظامیہ' : isHindi ? 'मदरसा निज़ामिया' : 'Madrasa Nizamia'}</span>
                  </button>
                </div>
              </div>
            </section>
          ) : (
            /* SECTION 1 (ALT): JOIN EXISTING ENTITY BY ORG CODE */
            <section className="space-y-4">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-base font-black text-slate-900">
                  {isUrdu
                    ? '1. متعلقہ ادارے کا آرگ کوڈ درج کریں'
                    : isHindi
                      ? '1. संबंधित संस्था का ऑर्ग कोड दर्ज करें'
                      : '1. Enter Target Entity Organization Code'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isUrdu
                    ? 'اپنی مسجد یا ادارے کے صدر سے کوڈ حاصل کریں۔ رجسٹریشن کے بعد صدر آپ کو مخصوص گروپ کا خزانچی مقرر کر دیں گے۔'
                    : isHindi
                      ? 'अपनी मस्जिद या संस्था के सदर से ऑर्ग कोड लें। रजिस्ट्रेशन के बाद सदर आपको आपके विशिष्ट ग्रुप का ख़ज़ांची नियुक्त कर देंगे।'
                      : 'Ask your entity’s Sadar for their unique Entity Org Code. After sign-up, your Sadar assigns your exact Khazanchi group.'}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'ادارہ آرگ کوڈ *' : isHindi ? 'संस्था ऑर्ग कोड (Org Code) *' : 'Entity Org Code *'}
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={joinOrgCode}
                    onChange={(e) => setJoinOrgCode(e.target.value.toUpperCase())}
                    placeholder="e.g. DAHRPUR-786"
                    className="w-full min-h-[48px] ps-10 pe-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white font-mono text-base font-black tracking-wider uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>
              </div>
            </section>
          )}

          {/* SECTION 2: FOUNDING SADAR / TREASURER LOGIN CREDENTIALS */}
          <section className="space-y-4 pt-2 border-t border-slate-200">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                {mode === 'new_entity' ? (
                  <>
                    <Crown className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      {isUrdu
                        ? '2. صدر مکمل اختیارات (بانی اکاؤنٹ)'
                        : isHindi
                          ? '2. सदर मुकम्मल इख़्तियारात (संस्थापक अकाउंट)'
                          : '2. Founding Sadar Mukammal Ikhtiyarat Account'}
                    </span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      {isUrdu
                        ? '2. آپ کا ای میل اور پاس ورڈ اکاؤنٹ'
                        : isHindi
                          ? '2. आपका ईमेल व पासवर्ड अकाउंट'
                          : '2. Your Email & Password Account'}
                    </span>
                  </>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                {isUrdu
                  ? 'اس ای میل اور پاس ورڈ سے لاگ ان کرنے پر عام قاری (صرف مطالعہ) موڈ کھلے گا۔ کسی بھی فولڈر میں آمد یا خرچ درج کرنے پر نیچے بنائی گئی خزانچی یا صدر کی آئی ڈی اور پاس ورڈ مانگا جائے گا۔'
                  : isHindi
                    ? 'इस ईमेल व पासवर्ड से लॉगिन करने पर सामान्य रीड-ओनली (सिर्फ पढ़ने वाला) मोड खुलेगा। किसी भी फ़ोल्डर में आमद या ख़र्च दर्ज करने पर नीचे बनाई गई ख़ज़ांची या सदर की आईडी व पासवर्ड माँगी जाएगी।'
                    : 'Signing in with this Email & Password opens Read-Only mode for community viewing. Adding or editing Income/Expense in any folder immediately prompts for the Khazanchi or Sadar ID & Password configured below.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'پورا نام *' : isHindi ? 'पूरा नाम *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={isHindi ? 'अपना पूरा नाम दर्ज करें' : isUrdu ? 'اپنا پورا نام درج کریں' : 'Enter your full name'}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'ای میل پتہ *' : isHindi ? 'ईमेल पता *' : 'Email Address *'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sadar@example.com"
                    className="w-full min-h-[48px] ps-10 pe-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'موبائل نمبر *' : isHindi ? 'मोबाइल नंबर *' : 'Mobile Number *'}
                </label>
                <div className="flex items-center gap-2" dir="ltr">
                  <input
                    type="text"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-20 min-h-[48px] px-2.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-sm font-bold text-center text-slate-900 focus:outline-none focus:border-emerald-700"
                    aria-label="Country code"
                  />
                  <div className="relative flex-1">
                    <Smartphone className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="9876543210"
                      className="w-full min-h-[48px] ps-9 pe-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white font-mono text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'پاس ورڈ *' : isHindi ? 'पासवर्ड *' : 'Password *'}
                </label>
                <div className="relative" dir="ltr">
                  <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full min-h-[48px] ps-10 pe-14 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-bold text-slate-800">
                  {isUrdu ? 'پاس ورڈ کی تصدیق *' : isHindi ? 'पासवर्ड कन्फ़र्म करें *' : 'Confirm Password *'}
                </label>
                <div className="relative" dir="ltr">
                  <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full min-h-[48px] ps-10 pe-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: SADAR & ALL 3 KHAZANCHIS ID / PASSWORD SETUP (NEW ENTITY) */}
          {mode === 'new_entity' && (
            <section className="pt-4 border-t border-slate-200 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      {isUrdu
                        ? '3. صدر اور تینوں خزانچیوں کی آئی ڈی و پاس ورڈ سیٹ کریں *'
                        : isHindi
                          ? '3. सदर और तीनों ख़ज़ांचियों की आईडी व पासवर्ड सेट करें *'
                          : '3. Set Sadar & All 3 Khazanchis IDs & Passwords *'}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isUrdu
                      ? 'جب کوئی خزانچی اپنے فولڈر میں آمد یا خرچ درج کرے گا تو فوراً اسی کی آئی ڈی اور پاس ورڈ مانگا جائے گا۔ صدر کی آئی ڈی سے تینوں فولڈرز کھلیں گے اور صدر سیکیورٹی پورٹل میں تینوں خزانچیوں کی آئی ڈی/پاس ورڈ اور ایپ لاگ ان ای میل تبدیل یا درست کیے جا سکیں گے۔'
                      : isHindi
                        ? 'जब कोई ख़ज़ांची अपने फ़ोल्डर में आमद या ख़र्च दर्ज करेगा तो तुरंत उसी की आईडी व पासवर्ड माँगी जाएगी। सदर की आईडी से तीनों फ़ोल्डर खुलेंगे और सदर सिक्योरिटी पोर्टल में तीनों ख़ज़ांचियों के आईडी/पासवर्ड व ऐप लॉगिन ईमेल बदले जा सकेंगे।'
                        : 'Each Khazanchi unlocks only their assigned folder when adding/editing entries. Sadar unlocks all 3 folders and can manage all 3 Khazanchis’ credentials and App Login Email/Password inside the Sadar Security Portal.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRolePasswords((v) => !v)}
                  className="min-h-[38px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {showRolePasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {showRolePasswords
                      ? isUrdu ? 'چھپائیں' : isHindi ? 'छिपाएं' : 'Hide'
                      : isUrdu ? 'دکھائیں' : isHindi ? 'दिखाएं' : 'Show'}
                  </span>
                </button>
              </div>

              <div className="space-y-3">
                {/* Sadar Master Credentials */}
                <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-950">
                    <Crown className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>
                      {isUrdu
                        ? 'صدر (تینوں فولڈرز اور خزانچی اسناد کا مکمل اختیار) *'
                        : isHindi
                          ? 'सदर (तीनों फ़ोल्डर व ख़ज़ांची आईडी/पासवर्ड नियंत्रण) *'
                          : 'Sadar (All 3 Folders & Khazanchi Credential Control) *'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      dir="ltr"
                      required
                      value={sadarMasterId}
                      onChange={(e) => setSadarMasterId(e.target.value)}
                      placeholder={isUrdu ? 'صدر آئی ڈی (مثلاً sadar)' : 'Sadar ID (e.g. sadar)'}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-amber-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                    />
                    <input
                      type={showRolePasswords ? 'text' : 'password'}
                      dir="ltr"
                      required
                      minLength={4}
                      value={sadarMasterPass}
                      onChange={(e) => setSadarMasterPass(e.target.value)}
                      placeholder={isUrdu ? 'صدر پاس ورڈ (کم از کم 4 حروف)' : 'Sadar Password (min 4 chars)'}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-amber-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                </div>

                {/* Jama Masjid Khazanchi */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-950">
                    <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      {isUrdu
                        ? 'جامع مسجد خزانچی *'
                        : isHindi
                          ? 'जामा मस्जिद ख़ज़ांची *'
                          : 'Jama Masjid Khazanchi *'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      dir="ltr"
                      required
                      value={masjidKhazanchiId}
                      onChange={(e) => setMasjidKhazanchiId(e.target.value)}
                      placeholder="Jama Masjid Khazanchi ID (e.g. masjid)"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                    />
                    <input
                      type={showRolePasswords ? 'text' : 'password'}
                      dir="ltr"
                      required
                      minLength={4}
                      value={masjidKhazanchiPass}
                      onChange={(e) => setMasjidKhazanchiPass(e.target.value)}
                      placeholder={isUrdu ? 'مسجد خزانچی پاس ورڈ (کم از کم 4 حروف)' : 'Masjid Khazanchi Password (min 4 chars)'}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                </div>

                {/* Muawineen Khazanchi */}
                {enabledGroups.muawineen && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-black text-indigo-950">
                      <HeartHandshake className="w-4 h-4 text-indigo-700 shrink-0" />
                      <span>
                        {isUrdu
                          ? 'معاونین فنڈنگ خزانچی *'
                          : isHindi
                            ? 'मुआविनीन फ़ंडिंग ख़ज़ांची *'
                            : 'Muawineen Funding Khazanchi *'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={muawinKhazanchiId}
                        onChange={(e) => setMuawinKhazanchiId(e.target.value)}
                        placeholder="Muawineen Khazanchi ID (e.g. muawin)"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                      />
                      <input
                        type={showRolePasswords ? 'text' : 'password'}
                        dir="ltr"
                        required
                        minLength={4}
                        value={muawinKhazanchiPass}
                        onChange={(e) => setMuawinKhazanchiPass(e.target.value)}
                        placeholder={isUrdu ? 'معاونین خزانچی پاس ورڈ (کم از کم 4 حروف)' : 'Muawineen Khazanchi Password (min 4 chars)'}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                      />
                    </div>
                  </div>
                )}

                {/* Madrasa Nizamia Khazanchi */}
                {enabledGroups.madrasa_nizamia && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-black text-amber-950">
                      <GraduationCap className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>
                        {isUrdu
                          ? 'مدرسہ نظامیہ خزانچی *'
                          : isHindi
                            ? 'मदरसा निज़ामिया ख़ज़ांची *'
                            : 'Madrasa Nizamia Khazanchi *'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        dir="ltr"
                        required
                        value={madrasaKhazanchiId}
                        onChange={(e) => setMadrasaKhazanchiId(e.target.value)}
                        placeholder="Madrasa Khazanchi ID (e.g. madrasa)"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                      />
                      <input
                        type={showRolePasswords ? 'text' : 'password'}
                        dir="ltr"
                        required
                        minLength={4}
                        value={madrasaKhazanchiPass}
                        onChange={(e) => setMadrasaKhazanchiPass(e.target.value)}
                        placeholder={isUrdu ? 'مدرسہ خزانچی پاس ورڈ (کم از کم 4 حروف)' : 'Madrasa Khazanchi Password (min 4 chars)'}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-700"
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Submit Action */}
          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-base font-black flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-amber-300" />
              )}
              <span>
                {mode === 'new_entity'
                  ? isUrdu
                    ? 'آزاد ادارہ رجسٹر کریں اور ڈیش بورڈ کھولیں'
                    : isHindi
                      ? 'स्वतंत्र संस्था रजिस्टर करें और डैशबोर्ड खोलें'
                      : 'Register Independent Entity & Open Dashboard'
                  : isUrdu
                    ? 'ادارے میں شامل ہوں اور ڈیش بورڈ کھولیں'
                    : isHindi
                      ? 'संस्था में जुड़ें और डैशबोर्ड खोलें'
                      : 'Join Entity & Open Dashboard'}
              </span>
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                {isUrdu
                  ? 'مکمل طور پر علیحدہ ڈیٹا بیس · کوئی 4 ہندسوں کا پن نہیں'
                  : isHindi
                    ? 'पूरी तरह स्वतंत्र डेटा · कोई 4-अंकों का पिन नहीं'
                    : 'Completely isolated workspace · Direct dashboard access with zero 4-digit PIN'}
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
