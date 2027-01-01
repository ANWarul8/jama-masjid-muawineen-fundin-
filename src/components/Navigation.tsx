import React from 'react';
import { useMosque } from '../context/MosqueContext';
import {
  Building2,
  HeartHandshake,
  GraduationCap,
  BookOpen,
  ShoppingBag,
  Video,
  Home,
  BookOpenText,
  Lock,
  LogOut,
  ShieldCheck,
  Languages,
} from 'lucide-react';

export type TabType =
  | 'home'
  | 'public_masjid'
  | 'lughat_translate'
  | 'login_more'
  | 'register_entity'
  | 'calendar'
  | 'community_news'
  | 'jama_masjid'
  | 'muawineen'
  | 'madrasa_nizamia'
  | 'matrix'
  | 'cash_book'
  | 'hadith'
  | 'ctet'
  | 'shopping'
  | 'meeting'
  | 'admin_portal'
  | 'settings'
  | 'app_settings'
  | 'student_directory';

interface NavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onGoToLogin?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  onGoToLogin,
}) => {
  const {
    language,
    muawineen,
    transactions,
    getFolderTitle,
    hasFinancialAccess,
    canViewFolder,
    activeTenant,
    activeRoleLabel,
    logoutTenantSession,
  } = useMosque();

  const activeMosqueName = activeTenant
    ? language === 'ur'
      ? activeTenant.nameUrdu || activeTenant.nameEnglish
      : language === 'hi'
        ? activeTenant.nameHindi || activeTenant.nameEnglish
        : activeTenant.nameEnglish
    : '';

  // PUBLIC NAVIGATION BAR (Logged-out users see ONLY Public Sections & Member Login — zero financial ledgers)
  if (!hasFinancialAccess) {
    const publicTabs: {
      id: TabType;
      label: string;
      icon: React.FC<{ className?: string }>;
      activeClass: string;
    }[] = [
      {
        id: 'home',
        label: language === 'ur' ? 'ہوم' : language === 'hi' ? 'होम' : 'Home',
        icon: Home,
        activeClass: 'bg-slate-900 text-white shadow-sm',
      },
      {
        id: 'shopping',
        label: language === 'ur' ? 'شاپنگ اسٹور' : language === 'hi' ? 'शॉपिंग स्टोर' : 'Store',
        icon: ShoppingBag,
        activeClass: 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/20',
      },
      {
        id: 'hadith',
        label: language === 'ur' ? 'کتاب و حدیث' : language === 'hi' ? 'किताब व हदीस' : 'Kitab o Hadees',
        icon: BookOpenText,
        activeClass: 'bg-amber-700 text-white shadow-sm shadow-amber-700/20',
      },
      {
        id: 'lughat_translate',
        label: language === 'ur' ? 'لغات و ترجمہ' : language === 'hi' ? 'लुग़ात/अनुवाद' : 'Lughat & Translate',
        icon: Languages,
        activeClass: 'bg-emerald-800 text-white shadow-sm shadow-emerald-800/20',
      },
      {
        id: 'meeting',
        label: language === 'ur' ? 'ویڈیو میٹنگ' : language === 'hi' ? 'मीटिंग' : 'Meeting',
        icon: Video,
        activeClass: 'bg-indigo-700 text-white shadow-sm shadow-indigo-700/20',
      },
    ];

    return (
      <nav className="bg-white border-b border-slate-200/80 px-2.5 sm:px-8 lg:px-10 z-20 shadow-xs no-print">
        <div className="max-w-7xl mx-auto py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-5 sm:flex sm:items-center gap-1.5 sm:gap-2 flex-1 min-w-0">
            {publicTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[42px] flex items-center justify-center gap-1.5 px-2 sm:px-3.5 py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all cursor-pointer overflow-hidden ${
                    isActive
                      ? tab.activeClass
                      : 'bg-slate-100/80 text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 border border-slate-200/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (onGoToLogin) {
                onGoToLogin();
              } else {
                setActiveTab('home');
                setTimeout(() => {
                  document.getElementById('member-login-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              }
            }}
            className="min-h-[42px] w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-300 text-xs font-black transition-colors cursor-pointer shrink-0"
          >
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {language === 'ur'
                ? 'ممبر و کمیٹی لاگ ان'
                : language === 'hi'
                  ? 'मेंबर व कमेटी लॉगिन'
                  : 'Member Login'}
            </span>
          </button>
        </div>
      </nav>
    );
  }

  // AUTHENTICATED COMMITTEE NAVIGATION BAR (Shows ONLY authorized financial ledgers for active tenant)
  const fullMadrasaTitle = getFolderTitle('madrasa_nizamia');
  const compactMadrasaLabel =
    fullMadrasaTitle.includes('مدرسہ نظامیہ')
      ? 'مدرسہ نظامیہ'
      : fullMadrasaTitle.includes('मदरसा निज़ामिया')
        ? 'मदरसा निज़ामिया'
        : fullMadrasaTitle.includes('Madrasa Nizamia')
          ? 'Madrasa Nizamia'
          : fullMadrasaTitle;

  const allLedgerTabs: {
    id: 'jama_masjid' | 'muawineen' | 'madrasa_nizamia';
    label: string;
    fullTitle: string;
    icon: React.FC<{ className?: string }>;
    badge?: number | null;
    activeClass: string;
    activeIconClass: string;
    activeBadgeClass: string;
  }[] = [
    {
      id: 'jama_masjid',
      label: getFolderTitle('jama_masjid'),
      fullTitle: getFolderTitle('jama_masjid'),
      icon: Building2,
      badge:
        transactions.filter((t) =>
          t.folder ? t.folder === 'jama_masjid' : !t.muawinId && t.category !== 'cat_muawin_pledge'
        ).length || null,
      activeClass: 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20',
      activeIconClass: 'text-emerald-100',
      activeBadgeClass: 'bg-emerald-900/60 text-white',
    },
    {
      id: 'muawineen',
      label: getFolderTitle('muawineen'),
      fullTitle: getFolderTitle('muawineen'),
      icon: HeartHandshake,
      badge: muawineen.length > 0 ? muawineen.length : null,
      activeClass: 'bg-indigo-700 text-white shadow-md shadow-indigo-700/20',
      activeIconClass: 'text-indigo-100',
      activeBadgeClass: 'bg-indigo-900/60 text-white',
    },
    {
      id: 'madrasa_nizamia',
      label: compactMadrasaLabel,
      fullTitle: fullMadrasaTitle,
      icon: GraduationCap,
      badge: transactions.filter((t) => t.folder === 'madrasa_nizamia').length || null,
      activeClass: 'bg-amber-700 text-white shadow-md shadow-amber-700/20',
      activeIconClass: 'text-amber-100',
      activeBadgeClass: 'bg-amber-900/60 text-white',
    },
  ];

  const permittedLedgerTabs = allLedgerTabs.filter((tab) => canViewFolder(tab.id));

  return (
    <nav className="bg-white border-b border-slate-200/80 px-2.5 sm:px-8 lg:px-10 z-20 shadow-xs no-print">
      <div className="max-w-7xl mx-auto py-3 space-y-2.5">
        {/* Active Tenant & Role Session Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/90 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="font-black text-emerald-950 truncate">{activeMosqueName}</span>
            {activeTenant?.code && (
              <span className="text-[10px] font-mono font-bold text-emerald-800 bg-white border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">
                {activeTenant.code}
              </span>
            )}
            <span className="text-emerald-800 font-bold truncate hidden sm:inline">
              · {activeRoleLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors cursor-pointer flex items-center gap-1 ${
                activeTab === 'home'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>{language === 'ur' ? 'ہوم' : language === 'hi' ? 'होम' : 'Home'}</span>
            </button>

            <button
              type="button"
              onClick={logoutTenantSession}
              className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-black transition-colors cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{language === 'ur' ? 'لاگ آؤٹ' : language === 'hi' ? 'लॉगआउट' : 'Logout'}</span>
            </button>
          </div>
        </div>

        {/* Permitted Financial Folder Tabs */}
        {permittedLedgerTabs.length > 0 && (
          <div
            className={`grid gap-1.5 sm:gap-3 w-full ${
              permittedLedgerTabs.length === 1
                ? 'grid-cols-1'
                : permittedLedgerTabs.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-3'
            }`}
          >
            {permittedLedgerTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={tab.fullTitle}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full min-h-[46px] flex items-center justify-center gap-1 sm:gap-2 px-1.5 sm:px-4 py-2 rounded-2xl text-[11px] sm:text-sm font-black transition-all cursor-pointer overflow-hidden ${
                    isActive
                      ? tab.activeClass
                      : 'bg-slate-100/80 text-slate-700 hover:text-slate-900 hover:bg-slate-200/70 border border-slate-200/80'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${
                      isActive ? tab.activeIconClass : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{tab.label}</span>
                  {tab.badge !== null && tab.badge !== undefined && (
                    <span
                      className={`px-1 sm:px-1.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-mono font-bold tabular-nums shrink-0 ${
                        isActive ? tab.activeBadgeClass : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Secondary Folder Indicator */}
        {(activeTab === 'cash_book' ||
          activeTab === 'matrix' ||
          activeTab === 'hadith' ||
          activeTab === 'ctet' ||
          activeTab === 'shopping' ||
          activeTab === 'meeting') && (
          <div className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold animate-in fade-in">
            {activeTab === 'shopping' ? (
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            ) : activeTab === 'meeting' ? (
              <Video className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            ) : activeTab === 'ctet' ? (
              <GraduationCap className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            ) : (
              <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            )}
            <span>
              {activeTab === 'cash_book'
                ? language === 'ur'
                  ? 'کھلا کیش بک فعال ہے'
                  : language === 'hi'
                    ? 'खुली कैश बुक सक्रिय है'
                    : 'Active: Open Cash Book'
                : activeTab === 'hadith'
                  ? language === 'ur'
                    ? 'کتاب و حدیث فولڈر فعال ہے'
                    : language === 'hi'
                      ? 'किताब व हदीस फ़ोल्डर सक्रिय है'
                      : 'Active: Kitab o Hadees'
                  : activeTab === 'ctet'
                    ? language === 'ur'
                      ? 'سی ٹی ای ٹی 2026 و 2024 (150 سوالات) ماک ٹیسٹ فعال ہے'
                      : language === 'hi'
                        ? 'CTET 2026 व 2024 (150 प्रश्न) मॉक टेस्ट सक्रिय है'
                        : 'Active: CTET 2026 & 2024 (150-Q Mock Tests)'
                    : activeTab === 'shopping'
                      ? language === 'ur'
                        ? 'شاپنگ اسٹور فعال ہے'
                        : language === 'hi'
                          ? 'शॉपिंग स्टोर सक्रिय है'
                          : 'Active: Shopping Store'
                      : activeTab === 'meeting'
                        ? language === 'ur'
                          ? 'گروپ ویڈیو میٹنگ فعال ہے'
                          : language === 'hi'
                            ? 'ग्रुप वीडियो मीटिंग सक्रिय है'
                            : 'Active: Group Video Meeting'
                        : language === 'ur'
                          ? 'ماہانہ وصولی شیٹ فعال ہے'
                          : language === 'hi'
                            ? 'मासिक संग्रह शीट सक्रिय है'
                            : 'Active: Collection Sheet'}
            </span>
          </div>
        )}
      </div>
    </nav>
  );
};
