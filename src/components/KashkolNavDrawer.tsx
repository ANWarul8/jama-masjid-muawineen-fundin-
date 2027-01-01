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
  Users,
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

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const t = (ur: string, hi: string, en: string) => (isUrdu ? ur : isHindi ? hi : en);
  const headingFont = isUrdu ? 'font-nastaleeq text-lg font-bold' : 'text-sm font-black tracking-tight';
  const itemTitleFont = isUrdu ? 'font-nastaleeq text-base font-bold' : 'text-sm font-black';

  const mosqueTitle = activeTenant
    ? isUrdu
      ? activeTenant.nameUrdu || activeTenant.nameEnglish
      : isHindi
        ? activeTenant.nameHindi || activeTenant.nameEnglish
        : activeTenant.nameEnglish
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
    label: string;
    subLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }> = [
    {
      tab: 'jama_masjid',
      folder: 'jama_masjid',
      label: t('جامع مسجد فنڈ', 'जामा मस्जिद फ़ंड', 'Jama Masjid Fund'),
      subLabel: getFolderTitle('jama_masjid'),
      icon: Building2,
      visible: true,
    },
    {
      tab: 'muawineen',
      folder: 'muawineen',
      label: t('معاونین فنڈنگ', 'मुआविनीन फ़ंडिंग', 'Muawineen Funding'),
      subLabel: getFolderTitle('muawineen'),
      icon: HeartHandshake,
      visible: canViewFolder('muawineen'),
    },
    {
      tab: 'madrasa_nizamia',
      folder: 'madrasa_nizamia',
      label: t('مدرسہ نظامیہ اسعد العلوم', 'मदरसा निज़ामिया असअदुल उलूम', 'Madrasa Nizamia'),
      subLabel: getFolderTitle('madrasa_nizamia'),
      icon: GraduationCap,
      visible: canViewFolder('madrasa_nizamia'),
    },
  ];

  const tierText =
    rbacTier === 'admin'
      ? t('ایڈمن — مکمل اختیارات', 'एडमिन — पूर्ण अधिकार', 'Admin — Full Access')
      : rbacTier === 'sadar'
        ? t('صدر — مکمل اختیارات (تمام گروپس)', 'सदर — पूर्ण अधिकार (सभी ग्रुप)', 'Sadar — Full Access (All Groups)')
        : rbacTier === 'khazanchi'
          ? t(`خزانچی — ${activeRoleLabel}`, `ख़ज़ांची — ${activeRoleLabel}`, `Khazanchi — ${activeRoleLabel}`)
          : t('صرف مطالعہ (Read-Only)', 'केवल पढ़ने हेतु (Read-Only)', 'Read-Only Viewer');

  const drawerMarkup = (
    <div
      className="fixed inset-0 z-[100] no-print flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t('فہرست نیویگیشن ڈراور', 'नेविगेशन मेनू', 'Navigation Drawer')}
    >
      {/* Backdrop Scrim */}
      <div
        className="fixed inset-0 bg-emerald-950/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Direction-Aware Slide-Over Panel (mirrors cleanly between RTL Urdu & LTR Hindi/English) */}
      <aside
        dir={isUrdu ? 'rtl' : 'ltr'}
        className="relative z-10 h-[100dvh] w-[88vw] max-w-[360px] bg-[#FAF8F3] text-slate-900 shadow-2xl border-s border-[#D9CEB2] flex flex-col overflow-hidden"
      >
        {/* Editorial Masthead */}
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
                  {t('کشکولِ فہرست و انتظام', 'मेनू व प्रबंधन सूची', 'Directory & Management')}
                </p>
                <h2
                  className={`${
                    isUrdu ? 'font-nastaleeq text-xl' : 'text-lg'
                  } font-bold text-white leading-snug truncate`}
                >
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
              aria-label={t('مینو بند کریں', 'मेनू बंद करें', 'Close menu')}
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
                <span>{t('لاک کریں', 'लॉक करें', 'Lock')}</span>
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
                <span>{t('اَن لاک', 'अनलॉक', 'Unlock')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain divide-y divide-[#E6DEC8]">
          {/* SECTION 1: Financial Modules */}
          <section className="px-4 py-4 space-y-1.5">
            <div className="px-1.5 pb-1 flex items-center justify-between gap-2">
              <h3 className={`${headingFont} text-emerald-950`}>
                {t('مالیاتی کھاتے', 'वित्तीय खाते', 'Financial Modules')}
              </h3>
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
                    className={`w-full min-h-[52px] px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-start transition-colors cursor-pointer ${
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
                        <span className={`${itemTitleFont} block leading-snug truncate`}>
                          {mod.label}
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
                      className={`shrink-0 text-[11px] font-bold flex items-center gap-1 whitespace-nowrap ${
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
                          <span>{t('ایڈٹ', 'एडिट', 'Edit')}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>{t('مطالعہ', 'पढ़ें', 'View')}</span>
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
                className={`w-full min-h-[50px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-start transition-colors cursor-pointer ${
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
                    <span className={`${itemTitleFont} block leading-snug`}>
                      {t('ماہانہ وصولی شیٹ', 'मासिक वसूली शीट', 'Monthly Collection Sheet')}
                    </span>
                    <span
                      className={`text-[11px] block ${
                        activeTab === 'matrix' ? 'text-emerald-200' : 'text-slate-500'
                      }`}
                    >
                      {t('چندہ و وصولی میٹرکس', 'चंदा व वसूली मैट्रिक्स', 'Monthly contribution matrix')}
                    </span>
                  </span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('student_directory')}
              className={`w-full min-h-[50px] px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-start transition-colors cursor-pointer ${
                activeTab === 'student_directory'
                  ? 'bg-emerald-900 text-white'
                  : 'hover:bg-[#EFE9D8] text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Users
                  className={`w-5 h-5 shrink-0 ${
                    activeTab === 'student_directory' ? 'text-amber-300' : 'text-emerald-800'
                  }`}
                />
                <span className="min-w-0">
                  <span className={`${itemTitleFont} block leading-snug`}>
                    {t('طلباء ڈائریکٹری', 'छात्र डायरेक्टरी', 'Student Directory')}
                  </span>
                  <span
                    className={`text-[11px] block ${
                      activeTab === 'student_directory' ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    {t(
                      'قرآن شریف بیچ · روستر و پاس ورڈ لاک',
                      'QURAAN SHAREEF बैच · रोस्टर व पासवर्ड लॉक',
                      'QURAAN SHAREEF batch · Roster & Login Lock'
                    )}
                  </span>
                </span>
              </span>
            </button>
          </section>

          {/* SECTION 2: Security & Governance Controls */}
          <section className="px-4 py-4 space-y-1.5">
            <div className="px-1.5 pb-1 flex items-center justify-between gap-2">
              <h3 className={`${headingFont} text-emerald-950`}>
                {t('سیکیورٹی و انتظامی کنٹرول', 'सुरक्षा व प्रशासनिक नियंत्रण', 'Security & Controls')}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenModuleUnlock('all');
              }}
              className="w-full min-h-[50px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
            >
              <KeyRound className="w-5 h-5 text-emerald-800 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className={`${itemTitleFont} block leading-snug`}>
                  {t('ماڈیول آئی ڈی / پاس ورڈ لاگ ان', 'मॉड्यूल आईडी / पासवर्ड लॉगिन', 'Module ID / Password Login')}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {t('ایڈٹ کنٹرولز اَن لاک کریں', 'एडिट नियंत्रण अनलॉक करें', 'Unlock Module Edit Controls')}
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
                className={`w-full min-h-[52px] px-3 py-2 rounded-xl flex items-center gap-3 text-start transition-colors cursor-pointer ${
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
                  <span className={`${itemTitleFont} block leading-snug`}>
                    {t('نئی مسجد / آزاد ادارہ رجسٹر کریں', 'नई मस्जिद / संस्था रजिस्टर करें', 'Register New Entity')}
                  </span>
                  <span
                    className={`text-[11px] block ${
                      activeTab === 'register_entity' ? 'text-emerald-200' : 'text-amber-900/80'
                    }`}
                  >
                    {t('الگ اور محفوظ کھاتہ شروع کریں', 'अलग व सुरक्षित खाता शुरू करें', 'Create an independent ledger')}
                  </span>
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('admin_portal')}
              className={`w-full min-h-[54px] px-3 py-2 rounded-xl flex items-center gap-3 text-start transition-colors cursor-pointer ${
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
                <span className={`${itemTitleFont} block leading-snug`}>
                  {t('ایڈمن ماسٹر پورٹل', 'एडमिन मास्टर पोर्टल', 'Admin Master Portal')}
                </span>
                <span
                  className={`text-[11px] block ${
                    activeTab === 'admin_portal' ? 'text-emerald-200' : 'text-slate-500'
                  }`}
                >
                  {t(
                    'مکمل ایپ کنٹرول و ایڈمن پاس ورڈ ری سیٹ',
                    'पूरा ऐप कंट्रोल व एडमिन पासवर्ड रीसेट',
                    'Full App Access & Admin Password Reset'
                  )}
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSadarPortal('credentials');
              }}
              className="w-full min-h-[50px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className={`${itemTitleFont} block leading-snug`}>
                  {t('صدر سیکیورٹی پورٹل', 'सदर सिक्योरिटी पोर्टल', 'Sadar Security Portal')}
                </span>
                <span className="text-[11px] text-slate-500 block">
                  {t(
                    'خزانچی اسناد اور ایپ لاگ ان ای میل و پاس ورڈ',
                    'ख़ज़ांची आईडी/पासवर्ड व ऐप लॉगिन ईमेल अपडेट',
                    'Khazanchi IDs & App Login Email/Password'
                  )}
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
                className="w-full min-h-[48px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
              >
                <UserCog className="w-5 h-5 text-slate-700 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className={`${itemTitleFont} block leading-snug`}>
                    {t('کمیٹی اکاؤنٹس و آڈٹ مانیٹر', 'कमेटी अकाउंट्स व ऑडिट मॉनिटर', 'Committee Accounts & Audit')}
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    {t('اکاؤنٹس کی نگرانی و لاگز', 'अकाउंट्स निगरानी व गतिविधि लॉग', 'Oversight & Activity Logs')}
                  </span>
                </span>
              </button>
            )}

            {isDeveloper && (
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className={`w-full min-h-[48px] px-3 py-2 rounded-xl flex items-center gap-3 text-start transition-colors cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-emerald-900 text-white'
                    : 'hover:bg-[#EFE9D8] text-slate-900'
                }`}
              >
                <Sliders className="w-5 h-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className={`${itemTitleFont} block leading-snug`}>
                    {t('ایڈمن سسٹم کنٹرول', 'एडमिन सिस्टम कंट्रोल', 'Admin System Control')}
                  </span>
                  <span className="text-[11px] opacity-75 block">
                    {t('مکمل سسٹم سیٹنگز', 'पूर्ण सिस्टम कॉन्फ़िगरेशन', 'Full System Configuration')}
                  </span>
                </span>
              </button>
            )}
          </section>

          {/* SECTION 3: Flattened Direct Settings */}
          <section className="px-4 py-4 space-y-3">
            <div className="px-1.5 flex items-center justify-between gap-2">
              <h3 className={`${headingFont} text-emerald-950`}>
                {t('فوری سیٹنگز و سہولیات', 'त्वरित सेटिंग्स व सुविधाएं', 'Quick Settings')}
              </h3>
            </div>

            {/* Inline Language Switcher */}
            <div className="px-1.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                <Globe className="w-3.5 h-3.5 text-emerald-800" />
                <span>{t('زبان', 'भाषा', 'Language')}</span>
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
                <span>{t('فونٹ سائز (تحریر کا سائز)', 'फ़ॉन्ट साइज़ (अक्षर आकार)', 'App Text Size')}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    {
                      id: 'normal' as GlobalFontScale,
                      label: t('عام', 'सामान्य', 'Normal'),
                      pct: '100%',
                    },
                    {
                      id: 'large' as GlobalFontScale,
                      label: t('بڑا', 'बड़ा', 'Large'),
                      pct: '115%',
                    },
                    {
                      id: 'xlarge' as GlobalFontScale,
                      label: t('بہت بڑا', 'अति बड़ा', 'XL'),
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
                <span>{t('کرنسی', 'मुद्रा', 'Currency')}</span>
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
                className={`w-full min-h-[46px] px-3 py-2 rounded-xl flex items-center gap-3 text-start transition-colors cursor-pointer ${
                  activeTab === 'app_settings'
                    ? 'bg-emerald-900 text-white'
                    : 'hover:bg-[#EFE9D8] text-slate-900'
                }`}
              >
                <Settings className={`w-4 h-4 shrink-0 ${activeTab === 'app_settings' ? 'text-amber-300' : 'text-emerald-800'}`} />
                <span className="text-xs font-black">
                  {t('مسجد پروفائل و مکمل سیٹنگز', 'मस्जिद प्रोफ़ाइल व पूर्ण सेटिंग्स', 'Mosque Profile & Full Settings')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('public_masjid')}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 shrink-0 text-emerald-800" />
                <span className="text-xs font-black">
                  {t('اوقاتِ نماز، قبلہ اور الرٹس', 'नमाज़ समय, क़िबला व अलर्ट्स', 'Namaz Timings, Qibla & Alerts')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('shopping')}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 shrink-0 text-amber-700" />
                <span className="text-xs font-black">
                  {t('اسلامی شاپنگ اسٹور', 'इस्लामिक शॉपिंग स्टोर', 'Islamic Shopping Store')}
                </span>
              </button>

              {currentUser && (
                <button
                  type="button"
                  onClick={() => handleNavigate('meeting')}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
                >
                  <Video className="w-4 h-4 shrink-0 text-indigo-700" />
                  <span className="text-xs font-black">
                    {t('کمیٹی ویڈیو میٹنگ', 'कमेटी वीडियो मीटिंग', 'Committee Video Meeting')}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFeedback();
                }}
                className="w-full min-h-[46px] px-3 py-2 rounded-xl hover:bg-[#EFE9D8] text-slate-900 flex items-center gap-3 text-start transition-colors cursor-pointer"
              >
                <MessageSquareHeart className="w-4 h-4 shrink-0 text-emerald-700" />
                <span className="text-xs font-black">
                  {t('مشورہ / فیڈبیک بھیجیں', 'सुझाव / फ़ीडबैक भेजें', 'Send Feedback')}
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
                className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D9CEB2] text-xs font-black text-slate-800 hover:bg-slate-50 truncate cursor-pointer flex-1 text-start"
              >
                {t('اکاؤنٹ و پاس ورڈ ری سیٹ', 'अकाउंट व पासवर्ड रीसेट', 'Account & Password Reset')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="min-h-[44px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <LogOut className={`w-4 h-4 ${isUrdu ? 'rotate-180' : ''}`} />
                <span>{t('سائن آؤٹ', 'साइन आउट', 'Sign Out')}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNavigate('login_more')}
              className="w-full min-h-[46px] rounded-xl bg-emerald-900 hover:bg-emerald-950 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className={`w-4 h-4 text-amber-300 ${isUrdu ? 'rotate-180' : ''}`} />
              <span>
                {t(
                  'اکاؤنٹ لاگ ان / ادارہ رجسٹریشن',
                  'अकाउंट लॉगिन / संस्था रजिस्ट्रेशन',
                  'Account Login / Entity Registration'
                )}
              </span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );

  return createPortal(drawerMarkup, document.body);
};
