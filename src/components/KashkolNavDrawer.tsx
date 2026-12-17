import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMosque } from '../context/MosqueContext';
import { FolderType, Language, Currency } from '../types';
import { TabType } from './Navigation';
import {
  applyGlobalFontScale,
  GlobalFontScale,
  loadGlobalFontScale,
  subscribeGlobalFontScale,
} from '../lib/fontScale';
import {
  X,
  Building2,
  HeartHandshake,
  GraduationCap,
  CalendarCheck,
  KeyRound,
  UserCog,
  ShieldCheck,
  Eye,
  Lock,
  Settings,
  Globe,
  Coins,
  ShoppingBag,
  Video,
  MessageSquareHeart,
  LogOut,
  LogIn,
  Sliders,
  Bell,
  Type as TypeIcon,
  PlusCircle,
  Crown,
} from 'lucide-react';

interface KashkolNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onOpenModuleUnlock: (folder?: FolderType) => void;
  onOpenEntityRegistration?: () => void;
  onOpenSadarPortal: (tab?: 'credentials' | 'accounts' | 'live_users') => void;
  onOpenFeedback: () => void;
  onLogout: () => void;
}

const LANGUAGES: Array<{ code: Language; label: string }> = [
  { code: 'ur', label: 'اردو' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'en', label: 'English' },
];

const CURRENCIES: Currency[] = ['INR', 'PKR', 'USD', 'SAR', 'AED', 'BDT'];

/**
 * Top-Right RTL Kashkol-e-Urdu Slide-Over Navigation Drawer ("فہرست").
 * Mounted directly on document.body via React Portal with explicit 100dvh height and
 * min-h-0 flex scroll containment so root overflow-x: hidden containers never clip or hide items.
 */
export const KashkolNavDrawer: React.FC<KashkolNavDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  onOpenModuleUnlock,
  onOpenEntityRegistration,
  onOpenSadarPortal,
  onOpenFeedback,
  onLogout,
}) => {
  const {
    language,
    setLanguage,
    currency,
    setCurrency,
    currentUser,
    activeTenant,
    rbacTier,
    moduleUnlock,
    activeRoleLabel,
    canViewFolder,
    canEditFolder,
    canManageCredentials,
    isDeveloper,
    lockModuleSession,
    getFolderTitle,
  } = useMosque();

  const [fontScale, setFontScale] = useState<GlobalFontScale>(loadGlobalFontScale);

  useEffect(() => subscribeGlobalFontScale(setFontScale), []);

  // Close drawer on Escape key & prevent background body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const mosqueTitle = activeTenant
    ? activeTenant.nameUrdu || activeTenant.nameEnglish
    : 'Muawineen Unified Hub';

  const mosqueSub = activeTenant
    ? activeTenant.nameEnglish
    : 'Muawineen Unified Hub';

  const handleNavigate = (tab: TabType) => {
    onSelectTab(tab);
    onClose();
  };

  const financialModules: Array<{
    tab: TabType;
    folder: Exclude<FolderType, 'all'>;
    urduLabel: string;
    subLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }> = [
    {
      tab: 'jama_masjid',
      folder: 'jama_masjid',
      urduLabel: 'جامع مسجد فنڈ',
      subLabel: getFolderTitle('jama_masjid'),
      icon: Building2,
      visible: true,
    },
    {
      tab: 'muawineen',
      folder: 'muawineen',
      urduLabel: 'معاونین فنڈنگ',
      subLabel: getFolderTitle('muawineen'),
      icon: HeartHandshake,
      visible: canViewFolder('muawineen'),
    },
    {
      tab: 'madrasa_nizamia',
      folder: 'madrasa_nizamia',
      urduLabel: 'مدرسہ نظامیہ اسعد العلوم',
      subLabel: getFolderTitle('madrasa_nizamia'),
      icon: GraduationCap,
      visible: canViewFolder('madrasa_nizamia'),
    },
  ];

  const tierText =
    rbacTier === 'admin'
      ? 'ایڈمن — مکمل اختیارات (Admin)'
      : rbacTier === 'sadar'
        ? 'صدر مکمل اختیارات (تمام گروپس)'
        : rbacTier === 'khazanchi'
          ? `خزانچی — ${activeRoleLabel}`
          : 'صرف مطالعہ — ریڈ اونلی (Read-Only)';

  const drawerMarkup = (
    <div
      className="fixed inset-0 z-[100] no-print flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Fehrist Navigation Drawer"
    >
      {/* Backdrop Scrim */}
      <div
        className="fixed inset-0 bg-emerald-950/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Top-Right RTL Kashkol-e-Urdu Slide-Over Panel */}
      <aside
        dir="rtl"
        className="relative z-10 h-[100dvh] w-[88vw] max-w-[360px] bg-[#FAF8F3] text-slate-900 shadow-2xl border-l border-[#D9CEB2] flex flex-col overflow-hidden"
      >
        {/* Kashkol Editorial Masthead */}
        <div className="bg-emerald-950 text-[#FAF8F3] px-5 pt-5 pb-4 border-b-2 border-amber-500/45 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-amber-400/50 bg-white shrink-0">
                <img
                  src="/icon.svg"
                  alt="Muawineen Unified Hub"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-amber-300/95 tracking-wide">
                  کشکولِ فہرست و انتظام
                </p>
                <h2 className="font-nastaleeq text-xl font-bold text-white leading-snug truncate">
                  {mosqueTitle}
                </h2>
                <p className="text-[11px] text-emerald-200/90 truncate" dir="ltr">
                  {mosqueSub}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active RBAC Role Strip */}
          <div className="mt-3.5 pt-3 border-t border-emerald-800/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              {rbacTier === 'viewer' ? (
                <Eye className="w-4 h-4 text-amber-300 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
              )}
              <span className="text-xs font-bold text-emerald-50 truncate">
                {tierText}
              </span>
            </div>

            {moduleUnlock ? (
              <button
                type="button"
                onClick={() => {
                  lockModuleSession();
                }}
                className="shrink-0 min-h-[36px] px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>لاک کریں</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenModuleUnlock('all');
                }}
                className="shrink-0 min-h-[36px] px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-emerald-950 text-[11px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>اَن لاک</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#E6DEC8]">
          {/* SECTION 1: Financial Modules */}
          <section className="px-4 py-4 space-y-1.5">
            <div className="px-1.5 pb-1 flex items-center justify-between">
              <h3 className="font-nastaleeq text-lg font-bold text-emerald-950">
                مالیاتی کھاتے
              </h3>
              <span className="text-[11px] font-bold text-slate-500" dir="ltr">
                Financial Modules
              </span>
            </div>

            {financialModules
              .filter((m) => m.visible)
              .map((mod) => {
                const Icon = mod.icon;
                const isActive = activeTab === mod.tab;
                const editable = canEditFolder(mod.folder);
                return (
                  <button
                    key={mod.tab}
                    type="button"
                    onClick={() => handleNavigate(mod.tab)}
                    className={`w-full min-h-[52px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-900 text-white'
                        : 'hover:bg-[#EFE9D8] text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-5 h-5 shrink-0 ${
                          isActive ? 'text-amber-300' : 'text-emerald-800'
                        }`}
                      />
                      <span className="min-w-0">
                        <span className="font-nastaleeq text-base font-bold block leading-snug truncate">
                          {mod.urduLabel}
                        </span>
                        <span
                          className={`text-[11px] block truncate ${
                            isActive ? 'text-emerald-200' : 'text-slate-500'
                          }`}
                        >
                          {mod.subLabel}
                        </span>
                      </span>
                    </span>

                    <span
                      className={`shrink-0 text-[11px] font-bold flex items-center gap-1 ${
                        editable
                          ? isActive
                            ? 'text-emerald-200'
                            : 'text-emerald-800'
                          : isActive
                            ? 'text-amber-200'
                            : 'text-slate-500'
                      }`}
                    >
                      {editable ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>ایڈٹ</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>مطالعہ</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}

            {canViewFolder('muawineen') && (
              <button
                type="button"
                onClick={() => handleNavigate('matrix')}
                className={`w-full min-h-[50px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                  activeTab === 'matrix'
                    ? 'bg-emerald-900 text-white'
                    : 'hover:bg-[#EFE9D8] text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <CalendarCheck
                    className={`w-5 h-5 shrink-0 ${
                      activeTab === 'matrix' ? 'text-amber-300' : 'text-indigo-700'
                    }`}
                  />
                  <span className="min-w-0">
                    <span className="font-nastaleeq text-base font-bold block leading-snug">
                      ماہانہ وصولی شیٹ
                    </span>
                    <span
                      className={`text-[11px] block ${
                        activeTab === 'matrix' ? 'text-emerald-200' : 'text-slate-500'
                      }`}
                    >
                      Monthly Collection Sheet
                    </span>
                  </span>
                </span>
              </button>
            )}
          </section>

          {/* SECTION 2: Security & Governance Controls */}
          <section className="px-4 py-4 space-y-1.5">
            <div className="px-1.5 pb-1 flex items-center justify-between">
              <h3 className="font-nastaleeq text-lg font-bold text-emerald-950">
                سیکیورٹی و انتظامی کنٹرول
              </h3>
              <span className="text-[11px] font-bold text-slate-500" dir="ltr">
                Security & Controls
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenModuleUnlock('all');
              }}
              className="w-full min-h-[50px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
            >
              <KeyRound className="w-5 h-5 text-emerald-800 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="font-nastaleeq text-base font-bold block leading-snug">
                  ماڈیول آئی ڈی / پاس ورڈ لاگ ان
                </span>
                <span className="text-[11px] text-slate-500 block">
                  Unlock Module Edit Controls
                </span>
              </span>
            </button>

            {onOpenEntityRegistration && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenEntityRegistration();
                }}
                className={`w-full min-h-[52px] px-3 py-2 rounded-xl flex items-center gap-3 text-right transition-colors cursor-pointer ${
                  activeTab === 'register_entity'
                    ? 'bg-emerald-900 text-white'
                    : 'bg-amber-50/90 hover:bg-amber-100/90 border border-amber-200 text-emerald-950'
                }`}
              >
                <PlusCircle
                  className={`w-5 h-5 shrink-0 ${
                    activeTab === 'register_entity' ? 'text-amber-300' : 'text-amber-700'
                  }`}
                />
                <span className="min-w-0 flex-1">
                  <span className="font-nastaleeq text-base font-bold block leading-snug">
                    نئی مسجد / آزاد ادارہ رجسٹر کریں
                  </span>
                  <span
                    className={`text-[11px] block ${
                      activeTab === 'register_entity' ? 'text-emerald-200' : 'text-amber-900/80'
                    }`}
                  >
                    Register New Independent Entity
                  </span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('admin_portal')}
              className={`w-full min-h-[54px] px-3 py-2 rounded-xl flex items-center gap-3 text-right transition-colors cursor-pointer ${
                activeTab === 'admin_portal'
                  ? 'bg-emerald-950 text-white border border-amber-400/50'
                  : 'bg-slate-900/5 hover:bg-[#EFE9D8] border border-slate-200/90 text-slate-900'
              }`}
            >
              <Crown
                className={`w-5 h-5 shrink-0 ${
                  activeTab === 'admin_portal' ? 'text-amber-300' : 'text-amber-600'
                }`}
              />
              <span className="min-w-0 flex-1">
                <span className="font-nastaleeq text-base font-bold block leading-snug">
                  {language === 'ur'
                    ? 'ایڈمن ماسٹر پورٹل'
                    : language === 'hi'
                      ? 'एडमिन मास्टर पोर्टल'
                      : 'Admin Master Portal'}
                </span>
                <span
                  className={`text-[11px] block ${
                    activeTab === 'admin_portal' ? 'text-emerald-200' : 'text-slate-500'
                  }`}
                >
                  {language === 'ur'
                    ? 'مکمل ایپ کنٹرول و ایڈمن پاس ورڈ ری سیٹ'
                    : language === 'hi'
                      ? 'पूरा ऐप कंट्रोल व एडमिन पासवर्ड रीसेट'
                      : 'Full App Access & Admin Password Reset'}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSadarPortal('credentials');
              }}
              className="w-full min-h-[50px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="font-nastaleeq text-base font-bold block leading-snug">
                  {language === 'ur'
                    ? 'صدر سیکیورٹی پورٹل'
                    : language === 'hi'
                      ? 'सदर सिक्योरिटी पोर्टल'
                      : 'Sadar Security Portal'}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {language === 'ur'
                    ? 'خزانچی اسناد اور ایپ لاگ ان ای میل و پاس ورڈ'
                    : language === 'hi'
                      ? 'ख़ज़ांची आईडी/पासवर्ड व ऐप लॉगिन ईमेल अपडेट'
                      : 'Khazanchi IDs & App Login Email/Password'}
                </span>
              </span>
            </button>

            {isDeveloper && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSadarPortal('accounts');
                }}
                className="w-full min-h-[48px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
              >
                <UserCog className="w-5 h-5 text-slate-700 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="font-nastaleeq text-base font-bold block leading-snug">
                    کمیٹی اکاؤنٹس و آڈٹ مانیٹر
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    Admin Accounts Oversight & Activity Logs
                  </span>
                </span>
              </button>
            )}

            {isDeveloper && (
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className={`w-full min-h-[48px] px-3 py-2 rounded-xl flex items-center gap-3 text-right transition-colors cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-emerald-900 text-white'
                    : 'hover:bg-[#EFE9D8] text-slate-900'
                }`}
              >
                <Sliders className="w-5 h-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="font-nastaleeq text-base font-bold block leading-snug">
                    ایڈمن سسٹم کنٹرول
                  </span>
                  <span className="text-[11px] opacity-75 block">
                    Admin Full System Configuration
                  </span>
                </span>
              </button>
            )}
          </section>

          {/* SECTION 3: Flattened Direct Settings */}
          <section className="px-4 py-4 space-y-3">
            <div className="px-1.5 flex items-center justify-between">
              <h3 className="font-nastaleeq text-lg font-bold text-emerald-950">
                فوری سیٹنگز و سہولیات
              </h3>
              <span className="text-[11px] font-bold text-slate-500" dir="ltr">
                Quick Settings
              </span>
            </div>

            {/* Inline Language Switcher */}
            <div className="px-1.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Globe className="w-3.5 h-3.5 text-emerald-800" />
                <span>زبان / भाषा / Language</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={`min-h-[44px] rounded-xl border text-xs font-black transition-colors cursor-pointer ${
                      language === item.code
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-white text-slate-700 border-[#DDD3B8] hover:bg-[#EFE9D8]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Inline Global Font Size Control */}
            <div className="px-1.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <TypeIcon className="w-3.5 h-3.5 text-emerald-800" />
                <span>
                  {language === 'ur'
                    ? 'فونٹ سائز (تحریر کا سائز)'
                    : language === 'hi'
                      ? 'फ़ॉन्ट साइज़ (अक्षर आकार)'
                      : 'App Text Size'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    {
                      id: 'normal' as GlobalFontScale,
                      label: language === 'ur' ? 'عام' : language === 'hi' ? 'सामान्य' : 'Normal',
                      pct: '100%',
                    },
                    {
                      id: 'large' as GlobalFontScale,
                      label: language === 'ur' ? 'بڑا' : language === 'hi' ? 'बड़ा' : 'Large',
                      pct: '115%',
                    },
                    {
                      id: 'xlarge' as GlobalFontScale,
                      label: language === 'ur' ? 'بہت بڑا' : language === 'hi' ? 'अति बड़ा' : 'XL',
                      pct: '125%',
                    },
                  ]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFontScale(opt.id);
                      applyGlobalFontScale(opt.id);
                    }}
                    className={`min-h-[44px] px-1 rounded-xl border text-xs font-black transition-colors cursor-pointer flex flex-col items-center justify-center leading-tight ${
                      fontScale === opt.id
                        ? 'bg-emerald-900 text-white border-emerald-900'
                        : 'bg-white text-slate-700 border-[#DDD3B8] hover:bg-[#EFE9D8]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="text-[10px] font-mono opacity-80 tabular-nums">{opt.pct}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Inline Currency Switcher */}
            <div className="px-1.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Coins className="w-3.5 h-3.5 text-amber-700" />
                <span>کرنسی / Currency</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5" dir="ltr">
                {CURRENCIES.map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`min-h-[42px] rounded-xl border text-xs font-mono font-black transition-colors cursor-pointer ${
                      currency === cur
                        ? 'bg-amber-700 text-white border-amber-700'
                        : 'bg-white text-slate-700 border-[#DDD3B8] hover:bg-[#EFE9D8]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Shortcuts */}
            <div className="pt-1 space-y-1">
              <button
                type="button"
                onClick={() => handleNavigate('app_settings')}
                className={`w-full min-h-[46px] px-3 py-2 rounded-xl flex items-center gap-3 text-right transition-colors cursor-pointer ${
                  activeTab === 'app_settings'
                    ? 'bg-emerald-900 text-white'
                    : 'hover:bg-[#EFE9D8] text-slate-900'
                }`}
              >
                <Settings className="w-4 h-4 shrink-0 text-emerald-800" />
                <span className="text-xs font-black">
                  {language === 'ur'
                    ? 'مسجد پروفائل و مکمل سیٹنگز'
                    : language === 'hi'
                      ? 'मस्जिद प्रोफ़ाइल व पूर्ण सेटिंग्स'
                      : 'Mosque Profile & Full Settings'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('public_masjid')}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 shrink-0 text-emerald-800" />
                <span className="text-xs font-black">
                  {language === 'ur'
                    ? 'اوقاتِ نماز، قبلہ اور الرٹس'
                    : language === 'hi'
                      ? 'नमाज़ समय, क़िबला व अलर्ट्स'
                      : 'Namaz Timings, Qibla & Alerts'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('shopping')}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="text-xs font-black">
                  {language === 'ur'
                    ? 'اسلامی شاپنگ اسٹور'
                    : language === 'hi'
                      ? 'इस्लामिक शॉपिंग स्टोर'
                      : 'Islamic Shopping Store'}
                </span>
              </button>

              {currentUser && (
                <button
                  type="button"
                  onClick={() => handleNavigate('meeting')}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4 shrink-0 text-indigo-700" />
                  <span className="text-xs font-black">
                    {language === 'ur'
                      ? 'کمیٹی ویڈیو میٹنگ'
                      : language === 'hi'
                        ? 'कमेटी वीडियो मीटिंग'
                        : 'Committee Video Meeting'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFeedback();
                }}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-right transition-colors cursor-pointer"
              >
                <MessageSquareHeart className="w-4 h-4 shrink-0 text-emerald-700" />
                <span className="text-xs font-black">
                  {language === 'ur'
                    ? 'مشورہ / فیڈبیک بھیجیں'
                    : language === 'hi'
                      ? 'सुझाव / फ़ीडबैक भेजें'
                      : 'Send Feedback'}
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Drawer Footer: Account / Password Reset / Sign Out */}
        <div className="px-4 py-3 bg-[#F3EEE1] border-t border-[#DFD5BC] shrink-0">
          {currentUser ? (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleNavigate('login_more')}
                className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D9CEB2] text-xs font-black text-slate-800 hover:bg-slate-50 truncate cursor-pointer flex-1 text-right"
              >
                {language === 'ur'
                  ? 'اکاؤنٹ و پاس ورڈ ری سیٹ'
                  : language === 'hi'
                    ? 'अकाउंट व पासवर्ड रीसेट'
                    : 'Account & Password Reset'}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="min-h-[44px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <LogOut className="w-4 h-4" />
                <span>سائن آؤٹ</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNavigate('login_more')}
              className="w-full min-h-[46px] rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-amber-300" />
              <span>
                {language === 'ur'
                  ? 'اکاؤنٹ لاگ ان / ادارہ رجسٹریشن'
                  : language === 'hi'
                    ? 'अकाउंट लॉगिन / संस्था रजिस्ट्रेशन'
                    : 'Account Login / Entity Registration'}
              </span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );

  return createPortal(drawerMarkup, document.body);
};
