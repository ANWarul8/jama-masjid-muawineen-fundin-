import React, { useMemo, useState, useEffect } from 'react';
import { useMosque, DEFAULT_TENANT_ID } from '../context/MosqueContext';
import { TenantRole } from '../types';
import { TabType } from './Navigation';
import { sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import {
  getCycleDayIndex,
  getDailyHadithForPrayer,
  HadithPrayerKey,
} from '../lib/dailyHadiths';
import {
  speakHadithUrdu,
  stopPrayerVoice,
  VoicePlaybackStatus,
} from '../lib/prayerFazilat';
import {
  ShoppingBag,
  BookOpenText,
  ShieldCheck,
  Lock,
  Building2,
  HeartHandshake,
  GraduationCap,
  Crown,
  LogIn,
  LogOut,
  UserPlus,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Volume2,
  Square,
  Loader2,
  Package,
  Truck,
  Video,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Globe,
  CalendarCheck,
  Settings,
  BookOpen,
} from 'lucide-react';

interface PublicHomeViewProps {
  onOpenShopping: (subTab?: 'catalog' | 'my_orders') => void;
  onOpenHadith: () => void;
  onOpenTab: (tab: TabType) => void;
  onAuthenticated: (targetTab: TabType) => void;
}

const PRAYER_KEYS: HadithPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export const PublicHomeView: React.FC<PublicHomeViewProps> = ({
  onOpenShopping,
  onOpenHadith,
  onOpenTab,
  onAuthenticated,
}) => {
  const {
    language,
    shopProducts,
    formatMoney,
    tenants,
    activeTenant,
    activeTenantSession,
    activeRoleLabel,
    canViewFolder,
    getDefaultAuthorizedTab,
    loginToTenant,
    loginWithGoogleForTenant,
    registerNewTenant,
    logoutTenantSession,
    activeMeeting,
    getFolderTitle,
  } = useMosque();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  // --- Top Half: Public Hadith Spotlight ---
  const dayIndex = useMemo(() => getCycleDayIndex(new Date()), []);
  const [hadithIdx, setHadithIdx] = useState<number>(0);
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>('idle');

  const featuredHadith = useMemo(() => {
    const prayerKey = PRAYER_KEYS[hadithIdx % PRAYER_KEYS.length];
    return getDailyHadithForPrayer(prayerKey, dayIndex).entry;
  }, [hadithIdx, dayIndex]);

  const localizedHadith = featuredHadith[language] || featuredHadith.ur;

  useEffect(() => {
    return () => {
      stopPrayerVoice();
    };
  }, []);

  const handleToggleHadithAudio = () => {
    if (voiceStatus === 'loading' || voiceStatus === 'playing' || voiceStatus === 'fallback') {
      stopPrayerVoice();
      setVoiceStatus('idle');
      return;
    }
    void speakHadithUrdu(featuredHadith.id, (st) => setVoiceStatus(st), language);
  };

  // --- Top Half: Featured Shopping Products ---
  const featuredProducts = useMemo(() => {
    const sorted = [...shopProducts].sort((a, b) => Number(b.inStock) - Number(a.inStock));
    return sorted.slice(0, 4);
  }, [shopProducts]);

  // --- Bottom Half: Multi-Tenant Login & Registration State ---
  const [portalMode, setPortalMode] = useState<'login' | 'register'>('login');
  const [useCodeInput, setUseCodeInput] = useState<boolean>(false);
  const [selectedTenantId, setSelectedTenantId] = useState<string>(DEFAULT_TENANT_ID);
  const [manualTenantCode, setManualTenantCode] = useState<string>('DAHARPUR');
  const [selectedRole, setSelectedRole] = useState<TenantRole>('sadar');
  const [loginId, setLoginId] = useState<string>('');
  const [loginPass, setLoginPass] = useState<string>('');
  const [showLoginPass, setShowLoginPass] = useState<boolean>(false);
  const [authBusy, setAuthBusy] = useState<boolean>(false);
  const [googleBusy, setGoogleBusy] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [authNotice, setAuthNotice] = useState<string>('');

  // Registration Form State
  const [regNameEn, setRegNameEn] = useState<string>('');
  const [regNameUr, setRegNameUr] = useState<string>('');
  const [regNameHi, setRegNameHi] = useState<string>('');
  const [regCity, setRegCity] = useState<string>('');
  const [regCode, setRegCode] = useState<string>('');
  const [regSadarName, setRegSadarName] = useState<string>('');
  const [regSadarId, setRegSadarId] = useState<string>('sadar');
  const [regSadarPass, setRegSadarPass] = useState<string>('');
  const [regSadarEmail, setRegSadarEmail] = useState<string>('');
  const [showRegPass, setShowRegPass] = useState<boolean>(false);
  const [regBusy, setRegBusy] = useState<boolean>(false);
  const [regError, setRegError] = useState<string>('');

  const roleOptions: Array<{
    role: TenantRole;
    label: string;
    scope: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    {
      role: 'sadar',
      label: isUrdu ? 'صدر (مکمل اختیار)' : isHindi ? 'सदर (अध्यक्ष)' : 'Sadar (President)',
      scope: isUrdu ? 'تمام کھاتے و سیٹنگز' : isHindi ? 'सभी खाते व सेटिंग्स' : 'All Ledgers & Settings',
      icon: Crown,
    },
    {
      role: 'masjid_khazanchi',
      label: isUrdu ? 'خزانچی جامع مسجد' : isHindi ? 'ख़ज़ांची जामा मस्जिद' : 'Jama Masjid Khazanchi',
      scope: isUrdu ? 'صرف جامع مسجد کھاتہ' : isHindi ? 'केवल जामा मस्जिद खाता' : 'Jama Masjid Ledger',
      icon: Building2,
    },
    {
      role: 'muawin_khazanchi',
      label: isUrdu ? 'خزانچی معاونین' : isHindi ? 'ख़ज़ांची मुआविनीन' : 'Muawineen Khazanchi',
      scope: isUrdu ? 'معاونین فنڈنگ و شیٹ' : isHindi ? 'मुआविनीन व वसूली शीट' : 'Muawineen & Sheet',
      icon: HeartHandshake,
    },
    {
      role: 'madrasa_khazanchi',
      label: isUrdu ? 'خزانچی مدرسہ' : isHindi ? 'ख़ज़ांची मदरसा' : 'Madrasa Khazanchi',
      scope: isUrdu ? 'صرف مدرسہ کا حساب' : isHindi ? 'केवल मदरसा खाता' : 'Madrasa Ledger',
      icon: GraduationCap,
    },
  ];

  const handleCredentialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    const tenantKey = useCodeInput ? manualTenantCode : selectedTenantId;
    const res = await loginToTenant(tenantKey, selectedRole, loginId, loginPass);
    setAuthBusy(false);

    if (res.success && res.session) {
      setLoginId('');
      setLoginPass('');
      onAuthenticated(getDefaultAuthorizedTab(res.session.role));
    } else {
      setAuthError(res.error || 'Login failed');
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthNotice('');
    setGoogleBusy(true);
    const tenantKey = useCodeInput ? manualTenantCode : selectedTenantId;
    const res = await loginWithGoogleForTenant(tenantKey);
    setGoogleBusy(false);

    if (res.success && res.session) {
      onAuthenticated(getDefaultAuthorizedTab(res.session.role));
    } else {
      setAuthError(res.error || 'Google Sign-In failed');
    }
  };

  const handleRegisterTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegBusy(true);
    const res = await registerNewTenant({
      nameEnglish: regNameEn,
      nameUrdu: regNameUr,
      nameHindi: regNameHi,
      city: regCity,
      code: regCode,
      sadarName: regSadarName,
      sadarId: regSadarId,
      sadarPass: regSadarPass,
      sadarEmail: regSadarEmail,
    });
    setRegBusy(false);

    if (res.success && res.session) {
      setRegNameEn('');
      setRegNameUr('');
      setRegNameHi('');
      setRegCity('');
      setRegCode('');
      setRegSadarName('');
      setRegSadarPass('');
      setRegSadarEmail('');
      onAuthenticated('jama_masjid');
    } else {
      setRegError(res.error || 'Registration failed');
    }
  };

  const getTenantDisplayName = (t: (typeof tenants)[number]) =>
    isUrdu ? t.nameUrdu || t.nameEnglish : isHindi ? t.nameHindi || t.nameEnglish : t.nameEnglish;

  return (
    <div className="space-y-10 pb-8">
      {/* ================================================================= */}
      {/* TOP HALF: PUBLIC SECTION (SHOPPING STORE + AHADITH — NO LOGIN)    */}
      {/* ================================================================= */}
      <section aria-label="Public Store and Ahadith" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200/90 pb-3.5">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-emerald-800">
              {isUrdu
                ? 'پبلک سیکشن · بغیر لاگ ان سب کے لیے کھلا'
                : isHindi
                  ? 'पब्लिक सेक्शन · बिना लॉगिन सभी के लिए खुला'
                  : 'Public Section · Open Access Without Login'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
              {isUrdu
                ? 'شاپنگ اسٹور اور احادیثِ مبارکہ'
                : isHindi
                  ? 'शॉपिंग स्टोर और अहादीस-ए-मुबारका'
                  : 'Shopping Store & Daily Ahadith'}
            </h2>
          </div>

          <a
            href="#member-login-section"
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {activeTenantSession
                ? isUrdu
                  ? 'میرا کمیٹی پورٹل'
                  : isHindi
                    ? 'मेरा कमेटी पोर्टल'
                    : 'My Committee Portal'
                : isUrdu
                  ? 'کمیٹی / ممبر لاگ ان'
                  : isHindi
                    ? 'मेंबर / कमेटी लॉगिन'
                    : 'Member Login'}
            </span>
          </a>
        </div>

        {/* 2-Column Public Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 1. PUBLIC SHOPPING STORE SHOWCASE */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900">
                      {isUrdu
                        ? 'کمیونٹی شاپنگ اسٹور'
                        : isHindi
                          ? 'कम्युनिटी शॉपिंग स्टोर'
                          : 'Community Shopping Store'}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      {isUrdu
                        ? 'بغیر لاگ ان کے سامان دیکھیں، آرڈر کریں اور لائیو ٹریکنگ چیک کریں'
                        : isHindi
                          ? 'बिना लॉगिन के उत्पाद देखें, ऑर्डर करें और लाइव ट्रैकिंग जांचें'
                          : 'Browse items, order with UPI QR, and track delivery with no login required'}
                    </p>
                  </div>
                </div>

                {shopProducts.length > 0 && (
                  <span className="text-xs font-bold text-emerald-800 font-mono tabular-nums">
                    {shopProducts.length}{' '}
                    {isUrdu ? 'اشیاء دستیاب' : isHindi ? 'उत्पाद उपलब्ध' : 'items'}
                  </span>
                )}
              </div>

              {/* Featured Product Preview Grid */}
              {featuredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {featuredProducts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenShopping('catalog')}
                      className="group text-start rounded-2xl border border-slate-200/90 hover:border-emerald-500/70 bg-slate-50/60 hover:bg-white overflow-hidden transition-all cursor-pointer flex flex-col"
                    >
                      <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <Package className="w-8 h-8" />
                          </div>
                        )}
                        {!item.inStock && (
                          <span className="absolute top-2 start-2 bg-slate-900/85 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                            {isUrdu ? 'اسٹاک ختم' : isHindi ? 'स्टॉक ख़त्म' : 'Out of stock'}
                          </span>
                        )}
                      </div>
                      <div className="p-3 flex-1 flex flex-col justify-between gap-1.5">
                        <div>
                          <p className="text-[11px] text-slate-500 font-semibold truncate">
                            {item.category}
                          </p>
                          <h4 className="text-xs sm:text-sm font-black text-slate-900 line-clamp-1 mt-0.5">
                            {item.name}
                          </h4>
                        </div>
                        <div className="flex items-baseline gap-2 pt-0.5">
                          <span className="text-sm font-black text-emerald-800 font-mono tabular-nums">
                            {formatMoney(item.price)}
                          </span>
                          {item.originalPrice && item.originalPrice > item.price && (
                            <span className="text-[11px] text-slate-400 line-through font-mono tabular-nums">
                              {formatMoney(item.originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-7 text-center space-y-2">
                  <ShoppingBag className="w-9 h-9 text-emerald-700/70 mx-auto" />
                  <p className="text-sm font-bold text-slate-800">
                    {isUrdu
                      ? 'اسٹور کی نئی اشیاء جلد دستیاب ہوں گی'
                      : isHindi
                        ? 'स्टोर में नए उत्पाद जल्द ही जुड़ेंगे'
                        : 'Store catalog is open for browsing'}
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {isUrdu
                      ? 'آپ پورا شاپنگ اسٹور کھول کر مصنوعات دیکھ سکتے ہیں یا اپنے پرانے آرڈر ٹریک کر سکتے ہیں۔'
                      : isHindi
                        ? 'आप पूरा शॉपिंग स्टोर खोल सकते हैं या अपने ऑर्डर की स्थिति ट्रैक कर सकते हैं।'
                        : 'Open the full storefront to browse items or track your existing orders anytime.'}
                  </p>
                </div>
              )}
            </div>

            {/* Storefront Action Bar */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onOpenShopping('catalog')}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {isUrdu
                    ? 'مکمل شاپنگ اسٹور کھولیں'
                    : isHindi
                      ? 'पूरा शॉपिंग स्टोर खोलें'
                      : 'Open Shopping Store'}
                </span>
                <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => onOpenShopping('my_orders')}
                className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-black transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4 text-emerald-700" />
                <span>
                  {isUrdu
                    ? 'میرے آرڈرز / ٹریکنگ'
                    : isHindi
                      ? 'मेरे ऑर्डर / ट्रैकिंग'
                      : 'My Orders & Track'}
                </span>
              </button>
            </div>
          </div>

          {/* 2. PUBLIC AHADITH & PRAYER VIRTUES SHOWCASE */}
          <div className="lg:col-span-5 bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-900 text-white rounded-3xl border border-emerald-800/70 shadow-sm p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
                    <BookOpenText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                      {isUrdu
                        ? 'روزانہ حدیثِ نبوی ﷺ'
                        : isHindi
                          ? 'आज की हदीस-ए-नबवी ﷺ'
                          : 'Daily Authentic Hadith'}
                    </p>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      {isUrdu
                        ? 'احادیثِ مبارکہ و فضائلِ نماز'
                        : isHindi
                          ? 'अहादीस व नमाज़ की फ़ज़ीलत'
                          : 'Ahadith & Prayer Virtues'}
                    </h3>
                  </div>
                </div>

                {/* Prev / Next Today's 5 Hadiths */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      stopPrayerVoice();
                      setVoiceStatus('idle');
                      setHadithIdx((prev) => (prev - 1 + PRAYER_KEYS.length) % PRAYER_KEYS.length);
                    }}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Previous Hadith"
                  >
                    <ChevronLeft className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopPrayerVoice();
                      setVoiceStatus('idle');
                      setHadithIdx((prev) => (prev + 1) % PRAYER_KEYS.length);
                    }}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Next Hadith"
                  >
                    <ChevronRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Featured Hadith Text */}
              <div className="rounded-2xl bg-white/8 border border-white/10 p-4 sm:p-5 space-y-3">
                <p
                  className={`font-black text-amber-200 ${
                    isUrdu
                      ? 'text-xl sm:text-2xl leading-[2.1] font-nastaleeq'
                      : isHindi
                        ? 'text-lg sm:text-xl leading-relaxed font-hindi'
                        : 'text-base sm:text-lg leading-snug'
                  }`}
                >
                  “{localizedHadith.highlightQuote}”
                </p>
                <p
                  className={`text-emerald-50/90 ${
                    isUrdu
                      ? 'text-base leading-[2.1] font-nastaleeq'
                      : isHindi
                        ? 'text-sm leading-relaxed font-hindi'
                        : 'text-sm leading-relaxed'
                  }`}
                >
                  {localizedHadith.message}
                </p>
                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300/95">
                    {localizedHadith.reference}
                  </span>
                  <button
                    type="button"
                    onClick={handleToggleHadithAudio}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {voiceStatus === 'loading' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : voiceStatus === 'playing' || voiceStatus === 'fallback' ? (
                      <Square className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                    )}
                    <span>
                      {voiceStatus === 'playing' || voiceStatus === 'fallback'
                        ? isUrdu
                          ? 'روکیں'
                          : isHindi
                            ? 'रोकें'
                            : 'Stop'
                        : isUrdu
                          ? 'اردو آڈیو سنیں'
                          : isHindi
                            ? 'उर्दू ऑडियो सुनें'
                            : 'Listen Audio'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onOpenHadith}
                className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <BookOpenText className="w-4 h-4" />
                <span>
                  {isUrdu
                    ? 'تمام احادیث پڑھیں'
                    : isHindi
                      ? 'सभी अहादीस पढ़ें'
                      : 'Read Full Hadith Collection'}
                </span>
                <ArrowRight className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Public Utilities Strip (Video Meeting & Open Cash Book) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onOpenTab('meeting')}
            className={`min-h-[56px] px-4 py-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
              activeMeeting
                ? 'bg-emerald-950 text-white border-emerald-700'
                : 'bg-white hover:bg-emerald-50/40 border-slate-200 text-slate-900'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  activeMeeting ? 'bg-emerald-500 text-slate-950' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                <Video className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black truncate">
                  {isUrdu
                    ? 'گروپ ویڈیو میٹنگ'
                    : isHindi
                      ? 'ग्रुप वीडियो मीटिंग'
                      : 'Group Video Meeting'}
                  {activeMeeting && (
                    <span className="ms-2 text-[10px] font-black uppercase text-emerald-300">
                      · LIVE
                    </span>
                  )}
                </p>
                <p
                  className={`text-[11px] truncate ${
                    activeMeeting ? 'text-emerald-200' : 'text-slate-500'
                  }`}
                >
                  {activeMeeting
                    ? activeMeeting.title
                    : isUrdu
                      ? 'لائیو میٹنگ میں 1-کلک سے شامل ہوں'
                      : isHindi
                        ? 'लाइव मीटिंग में 1-क्लिक से जुड़ें'
                        : 'Join community video meetings directly'}
                </p>
              </div>
            </div>
            <ChevronRight
              className={`w-4 h-4 shrink-0 ${isUrdu ? 'rotate-180' : ''} ${
                activeMeeting ? 'text-emerald-300' : 'text-slate-400'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => onOpenTab('cash_book')}
            className="min-h-[56px] px-4 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-start flex items-center justify-between gap-3 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {isUrdu
                    ? 'کھلا عوامی کیش بک'
                    : isHindi
                      ? 'ओपन कैश बुक (पब्लिक)'
                      : 'Open Cash Book (Public)'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {isUrdu
                    ? 'بغیر پاس ورڈ کا ذاتی و عوامی روزنامچہ'
                    : isHindi
                      ? 'बिना पासवर्ड का खुला रोज़नामचा'
                      : 'Open personal & community daily cash register'}
                </p>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CLEAR SECTION DIVIDER BETWEEN PUBLIC & PRIVATE COMMITTEE LAYER    */}
      {/* ================================================================= */}
      <div id="member-login-section" className="scroll-mt-24 relative flex items-center py-2">
        <div className="flex-grow border-t border-slate-300/90" />
        <span className="mx-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700 bg-slate-100 border border-slate-300/80 px-4 py-1.5 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-emerald-800" />
          <span>
            {isUrdu
              ? 'محفوظ ممبر لاگ ان · مالیاتی حسابات (صرف مجاز عہدے)'
              : isHindi
                ? 'सुरक्षित मेंबर लॉगिन · वित्तीय हिसाब-किताब (केवल अधिकृत पद)'
                : 'Secure Member Login · Protected Financial Accounts'}
          </span>
        </span>
        <div className="flex-grow border-t border-slate-300/90" />
      </div>

      {/* ================================================================= */}
      {/* BOTTOM HALF: SECURE MULTI-TENANT MEMBER LOGIN & REGISTRATION      */}
      {/* ================================================================= */}
      <section aria-label="Secure Multi-Tenant Member Login">
        {activeTenantSession ? (
          /* AUTHENTICATED TENANT WORKSPACE SUMMARY CARD */
          <div className="bg-white rounded-3xl border-2 border-emerald-600/40 shadow-sm overflow-hidden">
            <div className="bg-slate-900 text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    {isUrdu
                      ? 'فعال ملٹی ٹیننٹ سیشن'
                      : isHindi
                        ? 'सक्रिय मल्टी-टेनेंट सेशन'
                        : 'Authenticated Mosque Workspace'}
                    {' · '}
                    <span className="font-mono text-amber-300">{activeTenantSession.tenantCode}</span>
                  </p>
                  <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    {activeTenant ? getTenantDisplayName(activeTenant) : activeTenantSession.tenantName}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {activeRoleLabel}
                    {(() => {
                      const safeActor = sanitizeInstitutionalLabel(activeTenantSession.actorLabel, '');
                      return safeActor && safeActor !== activeRoleLabel ? ` · ${safeActor}` : '';
                    })()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void logoutTenantSession()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black flex items-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>
                  {isUrdu
                    ? 'لاگ آؤٹ / مسجد تبدیل کریں'
                    : isHindi
                      ? 'लॉगआउट / मस्जिद बदलें'
                      : 'Logout / Switch Mosque'}
                </span>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-slate-600">
                {isUrdu
                  ? 'آپ کے عہدے کے مطابق درج ذیل محفوظ مالیاتی کھاتے کھل چکے ہیں:'
                  : isHindi
                    ? 'आपके अधिकृत पद के अनुसार निम्नलिखित सुरक्षित वित्तीय खाते उपलब्ध हैं:'
                    : 'Your authorized financial ledgers for this community are unlocked:'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {canViewFolder('jama_masjid') && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('jama_masjid')}
                    className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-start transition-all cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Building2 className="w-5 h-5 text-emerald-800 shrink-0" />
                      <span className="text-sm font-black text-slate-900 truncate">
                        {getFolderTitle('jama_masjid')}
                      </span>
                    </div>
                    <ArrowRight className={`w-4 h-4 text-emerald-800 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                )}

                {canViewFolder('muawineen') && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('muawineen')}
                    className="p-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-start transition-all cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <HeartHandshake className="w-5 h-5 text-indigo-800 shrink-0" />
                      <span className="text-sm font-black text-slate-900 truncate">
                        {getFolderTitle('muawineen')}
                      </span>
                    </div>
                    <ArrowRight className={`w-4 h-4 text-indigo-800 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                )}

                {canViewFolder('madrasa_nizamia') && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('madrasa_nizamia')}
                    className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-start transition-all cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GraduationCap className="w-5 h-5 text-amber-800 shrink-0" />
                      <span className="text-sm font-black text-slate-900 truncate">
                        {getFolderTitle('madrasa_nizamia')}
                      </span>
                    </div>
                    <ArrowRight className={`w-4 h-4 text-amber-800 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                )}

                {canViewFolder('muawineen') && (
                  <button
                    type="button"
                    onClick={() => onOpenTab('matrix')}
                    className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CalendarCheck className="w-5 h-5 text-slate-700 shrink-0" />
                      <span className="text-sm font-black text-slate-900 truncate">
                        {isUrdu ? 'ماہانہ وصولی شیٹ' : isHindi ? 'मासिक वसूली शीट' : 'Collection Sheet'}
                      </span>
                    </div>
                    <ArrowRight className={`w-4 h-4 text-slate-600 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenTab('settings')}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Settings className="w-5 h-5 text-slate-700 shrink-0" />
                    <span className="text-sm font-black text-slate-900 truncate">
                      {isUrdu ? 'مسجد سیٹنگز و کیو آر' : isHindi ? 'मस्जिद सेटिंग्स व QR' : 'Mosque Settings & QR'}
                    </span>
                  </div>
                  <ArrowRight className={`w-4 h-4 text-slate-600 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* LOGGED-OUT MULTI-TENANT LOGIN & REGISTRATION PORTAL */
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
            {/* Portal Mode Tabs */}
            <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/80">
              <button
                type="button"
                onClick={() => {
                  setPortalMode('login');
                  setAuthError('');
                }}
                className={`min-h-[54px] px-4 py-3 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer border-b-2 ${
                  portalMode === 'login'
                    ? 'bg-white text-emerald-900 border-emerald-700'
                    : 'text-slate-500 hover:text-slate-800 border-transparent'
                }`}
              >
                <LogIn className="w-4 h-4 text-emerald-700" />
                <span>
                  {isUrdu
                    ? 'ممبر و کمیٹی لاگ ان'
                    : isHindi
                      ? 'मेंबर व कमेटी लॉगिन'
                      : 'Member & Committee Login'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPortalMode('register');
                  setRegError('');
                }}
                className={`min-h-[54px] px-4 py-3 text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer border-b-2 ${
                  portalMode === 'register'
                    ? 'bg-white text-amber-900 border-amber-600'
                    : 'text-slate-500 hover:text-slate-800 border-transparent'
                }`}
              >
                <UserPlus className="w-4 h-4 text-amber-700" />
                <span>
                  {isUrdu
                    ? 'نئی مسجد / گروپ رجسٹر کریں'
                    : isHindi
                      ? 'नई मस्जिद / ग्रुप रजिस्टर करें'
                      : 'Register New Masjid / Group'}
                </span>
              </button>
            </div>

            {portalMode === 'login' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left Context Column: RBAC & Multi-Tenant Security Explanation */}
                <div className="lg:col-span-5 bg-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black tracking-tight">
                        {isUrdu
                          ? 'مالیاتی حسابات مکمل طور پر محفوظ ہیں'
                          : isHindi
                            ? 'वित्तीय डेटा पूरी तरह सुरक्षित व अलग है'
                            : 'Role-Based & Multi-Tenant Protected'}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2">
                        {isUrdu
                          ? 'جامع مسجد، معاونین فنڈنگ اور مدرسے کا حساب کتاب بغیر لاگ ان کے نظر نہیں آتا۔ صرف صدر اور مجاز خزانچی ہی اپنی مسجد کا ڈیٹا دیکھ اور تبدیل کر سکتے ہیں۔'
                          : isHindi
                            ? 'जामा मस्जिद, मुआविनीन फंडिंग और मदरसे का हिसाब-किताब लॉगिन के बाद ही दिखता है। केवल सदर या ख़ज़ांची जैसे अधिकृत पद ही अपनी मस्जिद का डेटा देख और बदल सकते हैं।'
                            : 'Jama Masjid, Muawineen Funding, and Madrasa ledgers remain hidden until verified login. Only an authorized Sadar or Khazanchi can view and edit their own community’s financial data.'}
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-2">
                      <div className="flex items-start gap-2.5 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          {isUrdu
                            ? 'ہر مسجد اور گروپ کا ڈیٹا مکمل طور پر الگ محفوظ ہوتا ہے'
                            : isHindi
                              ? 'हर मस्जिद और ग्रुप का डेटा पूरी तरह अलग और सुरक्षित रहता है'
                              : 'Strict multi-tenant isolation between every mosque & group'}
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          {isUrdu
                            ? 'صدر کو تمام کھاتوں، اور ہر خزانچی کو صرف اپنے کھاتے کا اختیار ملتا ہے'
                            : isHindi
                              ? 'सदर को सभी खाते और ख़ज़ांची को केवल अपने निर्धारित खाते का अधिकार मिलता है'
                              : 'Sadar accesses all 3 ledgers; each Khazanchi accesses only their assigned ledger'}
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5 text-xs text-slate-200">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          {isUrdu
                            ? 'لاگ آؤٹ کرتے ہی تمام مالیاتی ریکارڈز اسکرین سے فوراً غائب ہو جاتے ہیں'
                            : isHindi
                              ? 'लॉगआउट करते ही सारा वित्तीय डेटा तुरंत स्क्रीन से हट जाता है'
                              : 'Instant zero-trace session wipe on logout'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-xs text-slate-300 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="w-4 h-4 text-amber-400 shrink-0" />
                      <span className="truncate">
                        {isUrdu
                          ? `رجسٹرڈ مساجد / گروپس: ${tenants.length}`
                          : isHindi
                            ? `पंजीकृत मस्जिदें / ग्रुप्स: ${tenants.length}`
                            : `Registered Communities: ${tenants.length}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPortalMode('register')}
                      className="text-amber-300 hover:text-amber-200 font-black underline shrink-0 cursor-pointer"
                    >
                      {isUrdu ? '+ نیا شامل کریں' : isHindi ? '+ नया जोड़ें' : '+ Add New'}
                    </button>
                  </div>
                </div>

                {/* Right Form Column: Tenant + Role + Credentials / Google */}
                <form onSubmit={handleCredentialLogin} className="lg:col-span-7 p-6 sm:p-8 space-y-5">
                  {/* Step 1: Select Mosque / Group (Multi-Tenant Selector) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-black text-slate-800">
                        {isUrdu
                          ? '1. اپنی مسجد یا گروپ منتخب کریں'
                          : isHindi
                            ? '1. अपनी मस्जिद या ग्रुप चुनें'
                            : '1. Select Mosque / Group'}
                      </label>
                      <button
                        type="button"
                        onClick={() => setUseCodeInput((v) => !v)}
                        className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                      >
                        {useCodeInput
                          ? isUrdu
                            ? 'فہرست سے چنیں'
                            : isHindi
                              ? 'सूची से चुनें'
                              : 'Pick from list'
                          : isUrdu
                            ? 'کوڈ لکھ کر تلاش کریں'
                            : isHindi
                              ? 'कोड से लॉगिन करें'
                              : 'Enter Masjid Code'}
                      </button>
                    </div>

                    {useCodeInput ? (
                      <input
                        type="text"
                        required
                        value={manualTenantCode}
                        onChange={(e) => setManualTenantCode(e.target.value.toUpperCase())}
                        placeholder="DAHARPUR"
                        className="w-full min-h-[46px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold uppercase tracking-wider text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    ) : (
                      <select
                        value={selectedTenantId}
                        onChange={(e) => setSelectedTenantId(e.target.value)}
                        className="w-full min-h-[46px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
                      >
                        {tenants.map((t) => (
                          <option key={t.id} value={t.id}>
                            {getTenantDisplayName(t)}
                            {t.city ? ` — ${t.city}` : ''} ({t.code})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Step 2: Select Authorized Role */}
                  <div className="space-y-2">
                    <label className="block text-xs font-black text-slate-800">
                      {isUrdu
                        ? '2. اپنا عہدہ (رول) منتخب کریں'
                        : isHindi
                          ? '2. अपना अधिकृत पद (रोल) चुनें'
                          : '2. Select Authorized Role'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {roleOptions.map((opt) => {
                        const Icon = opt.icon;
                        const active = selectedRole === opt.role;
                        return (
                          <button
                            key={opt.role}
                            type="button"
                            onClick={() => {
                              setSelectedRole(opt.role);
                              setAuthError('');
                            }}
                            className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex items-center gap-2.5 ${
                              active
                                ? 'bg-emerald-50 border-emerald-600 ring-1 ring-emerald-600'
                                : 'bg-white hover:bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                active ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-black text-slate-900 truncate">{opt.label}</p>
                              <p className="text-[11px] text-slate-500 truncate">{opt.scope}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Role ID & Password */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isUrdu ? 'یوزر آئی ڈی' : isHindi ? 'यूज़र आईडी' : 'Role User ID'} *
                      </label>
                      <input
                        type="text"
                        required
                        autoComplete="username"
                        value={loginId}
                        onChange={(e) => setLoginId(e.target.value)}
                        placeholder={
                          selectedRole === 'sadar'
                            ? 'sadar'
                            : selectedRole === 'masjid_khazanchi'
                              ? 'masjid_admin'
                              : selectedRole === 'muawin_khazanchi'
                                ? 'muawin_admin'
                                : 'madrasa_admin'
                        }
                        className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {isUrdu ? 'پاس ورڈ' : isHindi ? 'पासवर्ड' : 'Password'} *
                      </label>
                      <div className="relative" dir="ltr">
                        <input
                          type={showLoginPass ? 'text' : 'password'}
                          dir="ltr"
                          required
                          autoComplete="current-password"
                          value={loginPass}
                          onChange={(e) => setLoginPass(e.target.value)}
                          placeholder="••••••"
                          className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl ps-3.5 pe-14 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPass((v) => !v)}
                          className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                          aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                        >
                          {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {authError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {authNotice && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{authNotice}</span>
                    </div>
                  )}

                  <div className="space-y-3 pt-1">
                    <button
                      type="submit"
                      disabled={authBusy || googleBusy}
                      className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-black shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                    >
                      {authBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <KeyRound className="w-4 h-4" />
                      )}
                      <span>
                        {isUrdu
                          ? 'مالیاتی پورٹل میں لاگ ان کریں'
                          : isHindi
                            ? 'वित्तीय पोर्टल में लॉगिन करें'
                            : 'Sign In to Financial Accounts'}
                      </span>
                    </button>

                    <div className="relative flex items-center py-0.5">
                      <div className="flex-grow border-t border-slate-200" />
                      <span className="mx-3 text-[11px] font-bold text-slate-400 uppercase">
                        {isUrdu ? 'یا' : isHindi ? 'या' : 'or'}
                      </span>
                      <div className="flex-grow border-t border-slate-200" />
                    </div>

                    <button
                      type="button"
                      disabled={authBusy || googleBusy}
                      onClick={() => void handleGoogleLogin()}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2.5"
                    >
                      {googleBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      )}
                      <span>
                        {isUrdu
                          ? 'رجسٹرڈ گوگل اکاؤنٹ سے لاگ ان کریں (صدر / خزانچی)'
                          : isHindi
                            ? 'पंजीकृत गूगल अकाउंट से लॉगिन करें (सदर / ख़ज़ांची)'
                            : 'Continue with Authorized Google Account'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* TAB 2: REGISTER NEW MASJID / GROUP (SELF-SERVICE MULTI-TENANT) */
              <form onSubmit={handleRegisterTenant} className="p-6 sm:p-8 space-y-5">
                <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-950 space-y-1">
                    <p className="font-black">
                      {isUrdu
                        ? 'نئی مسجد یا اسلامی کمیٹی کے لیے مکمل طور پر الگ اور محفوظ اکاؤنٹ بنائیں'
                        : isHindi
                          ? 'नई मस्जिद या कम्युनिटी ग्रुप के लिए पूरी तरह अलग और सुरक्षित डेटाबेस बनाएं'
                          : 'Create a 100% isolated financial workspace for your Mosque or Islamic Group'}
                    </p>
                    <p className="text-amber-900/90">
                      {isUrdu
                        ? 'رجسٹریشن کے بعد آپ کی مسجد کا جامع مسجد، معاونین فنڈنگ اور مدرسہ کھاتہ مکمل طور پر الگ ہوگا اور کسی دوسری مسجد کو نظر نہیں آئے گا۔'
                        : isHindi
                          ? 'रजिस्ट्रेशन के बाद आपकी मस्जिद का जामा मस्जिद, मुआविनीन और मदरसा खाता पूरी तरह अलग रहेगा और किसी अन्य ग्रुप को दिखाई नहीं देगा।'
                          : 'Your new workspace gets separate Jama Masjid, Muawineen Funding, and Madrasa ledgers plus private Khazanchi credentials visible only to your committee.'}
                    </p>
                  </div>
                </div>

                {regError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{regError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'مسجد / گروپ کا نام (انگریزی)' : isHindi ? 'मस्जिद / ग्रुप का नाम (English)' : 'Mosque / Group Name (English)'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={regNameEn}
                      onChange={(e) => setRegNameEn(e.target.value)}
                      placeholder="e.g. Noor Jama Masjid"
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'شہر / گاؤں' : isHindi ? 'शहर / गाँव' : 'City / Village'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder={isUrdu ? 'مثلاً لکھنؤ، پٹنہ' : isHindi ? 'जैसे लखनऊ, पटना' : 'e.g. Lucknow'}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'اردو نام (اختیاری)' : isHindi ? 'उर्दू नाम (वैकल्पिक)' : 'Name in Urdu (Optional)'}
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={regNameUr}
                      onChange={(e) => setRegNameUr(e.target.value)}
                      placeholder="نور جامع مسجد"
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 font-nastaleeq focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'ہندی نام (اختیاری)' : isHindi ? 'हिन्दी नाम (वैकल्पिक)' : 'Name in Hindi (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={regNameHi}
                      onChange={(e) => setRegNameHi(e.target.value)}
                      placeholder="नूर जामा मस्जिद"
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 font-hindi focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'منفرد مسجد کوڈ (لاگ ان کے لیے)' : isHindi ? 'यूनिक मस्जिद कोड (लॉगिन हेतु)' : 'Unique Mosque Code'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={regCode}
                      onChange={(e) =>
                        setRegCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24))
                      }
                      placeholder="NOOR_MASJID"
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-mono font-bold uppercase tracking-wider text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'صدر کا نام' : isHindi ? 'सदर (अध्यक्ष) का नाम' : 'Sadar (President) Name'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={regSadarName}
                      onChange={(e) => setRegSadarName(e.target.value)}
                      placeholder={isUrdu ? 'صدر کا نام درج کریں' : isHindi ? 'सदर का नाम दर्ज करें' : 'President Full Name'}
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'صدر لاگ ان آئی ڈی' : isHindi ? 'सदर लॉगिन आईडी' : 'Sadar Login ID'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={regSadarId}
                      onChange={(e) => setRegSadarId(e.target.value)}
                      placeholder="sadar"
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu ? 'صدر ماسٹر پاس ورڈ (کم از کم 4 حروف)' : isHindi ? 'सदर मास्टर पासवर्ड (कम से कम 4 अक्षर)' : 'Sadar Master Password (min 4 chars)'} *
                    </label>
                    <div className="relative" dir="ltr">
                      <input
                        type={showRegPass ? 'text' : 'password'}
                        dir="ltr"
                        required
                        minLength={4}
                        value={regSadarPass}
                        onChange={(e) => setRegSadarPass(e.target.value)}
                        placeholder="••••••"
                        className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl ps-3.5 pe-14 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPass((v) => !v)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {isUrdu
                        ? 'صدر کا گوگل ای میل (اختیاری — 1-کلک گوگل لاگ ان کے لیے)'
                        : isHindi
                          ? 'सदर का गूगल ईमेल (वैकल्पिक — गूगल लॉगिन के लिए)'
                          : 'Sadar Google Email (Optional — enables Google Sign-In)'}
                    </label>
                    <input
                      type="email"
                      value={regSadarEmail}
                      onChange={(e) => setRegSadarEmail(e.target.value)}
                      placeholder="president@gmail.com"
                      className="w-full min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setPortalMode('login')}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {isUrdu
                      ? 'پہلے سے اکاؤنٹ ہے؟ لاگ ان کریں'
                      : isHindi
                        ? 'पहले से रजिस्टर्ड हैं? लॉगिन करें'
                        : 'Already registered? Back to Login'}
                  </button>

                  <button
                    type="submit"
                    disabled={regBusy}
                    className="min-h-[48px] px-6 py-3 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-black shadow-sm transition-colors cursor-pointer flex items-center gap-2"
                  >
                    {regBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <UserPlus className="w-4 h-4" />
                    )}
                    <span>
                      {isUrdu
                        ? 'محفوظ مسجد ورک اسپیس بنائیں'
                        : isHindi
                          ? 'सुरक्षित मस्जिद वर्कस्पेस बनाएं'
                          : 'Create Isolated Masjid Workspace'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
