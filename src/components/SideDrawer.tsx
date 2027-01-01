import React from 'react';
import { useMosque } from '../context/MosqueContext';
import { TabType } from './Navigation';
import {
  X,
  BookOpen,
  BookOpenText,
  ChevronRight,
  ShoppingBag,
  Video,
  Sliders,
  Home,
  Lock,
  LogOut,
  Building2,
  HeartHandshake,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onGoToLogin?: () => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  isOpen,
  onClose,
  activeTab,
  setActiveTab,
  onGoToLogin,
}) => {
  const {
    language,
    activeMeeting,
    canHostMeeting,
    hasFinancialAccess,
    canViewFolder,
    activeTenant,
    activeRoleLabel,
    getFolderTitle,
    logoutTenantSession,
  } = useMosque();

  if (!isOpen) return null;

  const handleSelectTab = (tab: TabType) => {
    setActiveTab(tab);
    onClose();
  };

  const handleJumpToLogin = () => {
    onClose();
    if (onGoToLogin) {
      onGoToLogin();
    } else {
      setActiveTab('home');
      setTimeout(() => {
        document.getElementById('member-login-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const activeMosqueName = activeTenant
    ? language === 'ur'
      ? activeTenant.nameUrdu || activeTenant.nameEnglish
      : language === 'hi'
        ? activeTenant.nameHindi || activeTenant.nameEnglish
        : activeTenant.nameEnglish
    : '';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden no-print">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      <div className="fixed inset-y-0 end-0 max-w-full flex ps-10">
        <div
          className={`w-screen max-w-sm bg-white shadow-2xl flex flex-col justify-between border-s border-slate-200 animate-in duration-250 ${
            language === 'ur' ? 'slide-in-from-left' : 'slide-in-from-right'
          }`}
        >
          {/* Drawer Header & Scrollable Content */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="p-6 bg-linear-to-r from-emerald-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-emerald-900/40 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-800/60 border border-emerald-500/40 flex items-center justify-center text-emerald-300">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight text-white">
                    {language === 'ur'
                      ? 'مینو و فولڈرز'
                      : language === 'hi'
                        ? 'मेन्यू व फ़ोल्डर्स'
                        : 'Menu & Folders'}
                  </h3>
                  <p className="text-[11px] text-emerald-300/80 font-medium">
                    {hasFinancialAccess && activeMosqueName
                      ? `${activeMosqueName} · ${activeRoleLabel}`
                      : language === 'ur'
                        ? 'پبلک سروسز و ممبر لاگ ان'
                        : language === 'hi'
                          ? 'पब्लिक सेवाएं व मेंबर लॉगिन'
                          : 'Public Services & Member Login'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                aria-label={language === 'ur' ? 'مینو بند کریں' : language === 'hi' ? 'मेनू बंद करें' : 'Close Menu'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Options List */}
            <div className="p-5 space-y-2.5 overflow-y-auto flex-1">
              {/* 0. Home (Public & Login) */}
              <button
                type="button"
                onClick={() => handleSelectTab('home')}
                className={`w-full min-h-[56px] p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                  activeTab === 'home'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      activeTab === 'home'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white'
                    }`}
                  >
                    <Home className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`text-sm font-black block truncate ${
                        activeTab === 'home' ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {language === 'ur'
                        ? 'ہوم پیج (پبلک و لاگ ان)'
                        : language === 'hi'
                          ? 'होम पेज (पब्लिक व लॉगिन)'
                          : 'Home (Public & Login)'}
                    </span>
                    <p
                      className={`text-[11px] mt-0.5 truncate ${
                        activeTab === 'home' ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {language === 'ur'
                        ? 'اسٹور، روزانہ حدیث اور کمیٹی لاگ ان'
                        : language === 'hi'
                          ? 'स्टोर, दैनिक हदीस और कमेटी लॉगिन'
                          : 'Storefront, daily Hadith & committee login'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 ${language === 'ur' ? 'rotate-180' : ''} ${
                    activeTab === 'home' ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                />
              </button>

              {/* Public Section Heading */}
              <div className="pt-2 pb-0.5 px-1">
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  {language === 'ur'
                    ? 'پبلک خدمات (بغیر لاگ ان)'
                    : language === 'hi'
                      ? 'पब्लिक सेवाएं (बिना लॉगिन)'
                      : 'Public Services (No Login)'}
                </p>
              </div>

              {/* 1. Shopping Store */}
              <button
                type="button"
                onClick={() => handleSelectTab('shopping')}
                className={`w-full min-h-[60px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                  activeTab === 'shopping'
                    ? 'bg-emerald-50 border-emerald-500/80 shadow-xs'
                    : 'bg-white hover:bg-emerald-50/50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                      activeTab === 'shopping'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-100 text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white'
                    }`}
                  >
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate">
                      {language === 'ur'
                        ? 'شاپنگ اسٹور'
                        : language === 'hi'
                          ? 'शॉपिंग स्टोर'
                          : 'Shopping Store'}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {language === 'ur'
                        ? 'سامان خریدیں، پن کوڈ سے لوکیشن اور UPI سے فوری ادائیگی کریں'
                        : language === 'hi'
                          ? 'सामान खरीदें, पिन कोड से लोकेशन व UPI से ऑर्डर करें'
                          : 'Browse store, auto PIN-code address & UPI checkout'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${language === 'ur' ? 'rotate-180' : ''} text-slate-400 group-hover:text-slate-700`}
                />
              </button>

              {/* 2. Group Video Meeting */}
              <button
                type="button"
                onClick={() => handleSelectTab('meeting')}
                className={`w-full min-h-[60px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                  activeTab === 'meeting'
                    ? 'bg-emerald-50 border-emerald-500/80 shadow-xs'
                    : activeMeeting
                      ? 'bg-emerald-950 text-white border-emerald-700 shadow-sm'
                      : 'bg-white hover:bg-emerald-50/50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                      activeTab === 'meeting'
                        ? 'bg-emerald-700 text-white'
                        : activeMeeting
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-emerald-100 text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white'
                    }`}
                  >
                    <Video className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-black block truncate ${
                          activeMeeting && activeTab !== 'meeting' ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {language === 'ur'
                          ? 'گروپ ویڈیو میٹنگ'
                          : language === 'hi'
                            ? 'ग्रुप वीडियो मीटिंग'
                            : 'Group Video Meeting'}
                      </span>
                      {activeMeeting && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-300 shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          LIVE
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 truncate ${
                        activeMeeting && activeTab !== 'meeting' ? 'text-emerald-200' : 'text-slate-500'
                      }`}
                    >
                      {activeMeeting
                        ? activeMeeting.title
                        : canHostMeeting
                          ? language === 'ur'
                            ? 'میٹنگ شروع کریں — سبھی صارفین 1-ٹچ سے جڑ سکیں گے'
                            : language === 'hi'
                              ? 'मीटिंग शुरू करें — सभी यूज़र्स 1-टच से जुड़ सकेंगे'
                              : 'Start a live call for all installed app users'
                          : language === 'ur'
                            ? 'صدر یا خزانچی کی لائیو میٹنگ میں 1-ٹچ سے شامل ہوں'
                            : language === 'hi'
                              ? 'सदर या ख़ज़ानची की लाइव मीटिंग में 1-टच से जुड़ें'
                              : 'Join committee video meetings with 1 tap'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${language === 'ur' ? 'rotate-180' : ''} ${
                    activeMeeting && activeTab !== 'meeting'
                      ? 'text-emerald-300'
                      : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                />
              </button>

              {/* 3. Public Hadith & Namaz Virtues Folder */}
              <button
                type="button"
                onClick={() => handleSelectTab('hadith')}
                className={`w-full min-h-[60px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                  activeTab === 'hadith'
                    ? 'bg-emerald-50 border-emerald-500/80 shadow-xs'
                    : 'bg-white hover:bg-emerald-50/50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                      activeTab === 'hadith'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-100 text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white'
                    }`}
                  >
                    <BookOpenText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate">
                      {language === 'ur'
                        ? 'کتاب و حدیث و اسلامی نام'
                        : language === 'hi'
                          ? 'किताब व हदीस और इस्लामी नाम'
                          : 'Kitab o Hadees & Islamic Names'}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {language === 'ur'
                        ? 'احادیثِ مبارکہ، فضائلِ اعمال، فیروز اللغات اور بچوں و بچیوں کے اسلامی نام (ا تا ی)'
                        : language === 'hi'
                          ? 'हदीस, फ़ज़ाइल-ए-आमाल, फ़ीरोज़ुल लुग़ात व बच्चों के इस्लामी नाम (अलिफ़ से या)'
                          : 'Hadiths, Fazail-e-Amaal, Lughat & Islamic boys/girls names (Alif to Yaa)'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${language === 'ur' ? 'rotate-180' : ''} text-slate-400 group-hover:text-slate-700`}
                />
              </button>

              {/* 3b. Public CTET 2026 Urdu Mock Test Folder */}
              <button
                type="button"
                onClick={() => handleSelectTab('ctet')}
                className={`w-full min-h-[60px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                  activeTab === 'ctet'
                    ? 'bg-emerald-50 border-emerald-500/80 shadow-xs'
                    : 'bg-white hover:bg-emerald-50/50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                      activeTab === 'ctet'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-100 text-emerald-800 group-hover:bg-emerald-700 group-hover:text-white'
                    }`}
                  >
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate">
                      {language === 'ur'
                        ? 'سی ٹی ای ٹی 2026 و 2024 — مکمل 150 سوالات'
                        : language === 'hi'
                          ? 'CTET 2026 व 2024 — सभी 150-प्रश्नीय टेस्ट'
                          : 'CTET 2026 & 2024 — All 150-Q Mock Tests'}
                    </span>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {language === 'ur'
                        ? 'جنوری، جولائی، دسمبر 2024 اور فروری 2026 · پیپر 1 و 2 (SST و ریاضی-سائنس) مع وضاحت'
                        : language === 'hi'
                          ? 'जनवरी, जुलाई, दिसंबर 2024 व फरवरी 2026 · पेपर 1 व 2 (SST व गणित-विज्ञान) व्याख्या सहित'
                          : 'Jan, Jul, Dec 2024 & Feb 2026 · Paper 1 & 2 (SST + Math-Sci) with full Wikhya'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${language === 'ur' ? 'rotate-180' : ''} text-slate-400 group-hover:text-slate-700`}
                />
              </button>

              {/* 4. Standalone Open Cash Book */}
              <button
                type="button"
                onClick={() => handleSelectTab('cash_book')}
                className={`w-full min-h-[60px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                  activeTab === 'cash_book'
                    ? 'bg-emerald-50 border-emerald-500/80 shadow-xs'
                    : 'bg-white hover:bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2.5 rounded-xl transition-colors shrink-0 ${
                      activeTab === 'cash_book'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-700 group-hover:bg-emerald-100 group-hover:text-emerald-800'
                    }`}
                  >
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-slate-900 truncate">
                        {language === 'ur'
                          ? 'ماہانہ کیش بک (کھلا کھاتہ)'
                          : language === 'hi'
                            ? 'मासिक कैश बुक (ओपन)'
                            : 'Monthly Cash Book'}
                      </span>
                      <span className="text-[11px] font-semibold text-amber-800 shrink-0">
                        {language === 'ur' ? '· بغیر پاس ورڈ' : language === 'hi' ? '· बिना पासवर्ड' : '· Open'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {language === 'ur'
                        ? 'آمد و خرچ کا آزاد کھاتہ، اپنا فولڈر نام مقرر کریں'
                        : language === 'hi'
                          ? 'स्वतंत्र आमद-ख़र्च, कस्टम फ़ोल्डर नाम'
                          : 'Open cash book with custom folder name'}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${language === 'ur' ? 'rotate-180' : ''} text-slate-400 group-hover:text-slate-700`}
                />
              </button>

              {/* Protected Financial Section (RBAC-enforced) */}
              <div className="pt-3 pb-0.5 px-1">
                <p className="text-[10px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {hasFinancialAccess
                      ? language === 'ur'
                        ? 'محفوظ مالی کھاتے (لاگ ان فعال)'
                        : language === 'hi'
                          ? 'सुरक्षित वित्तीय खाते (लॉगिन सक्रिय)'
                          : 'Protected Financial Accounts'
                      : language === 'ur'
                        ? 'کمیٹی مالی کھاتے (لاگ ان ضروری)'
                        : language === 'hi'
                          ? 'कमेटी वित्तीय खाते (लॉगिन ज़रूरी)'
                          : 'Committee Accounts (Login Required)'}
                  </span>
                </p>
              </div>

              {hasFinancialAccess ? (
                <div className="space-y-2">
                  {canViewFolder('jama_masjid') && (
                    <button
                      type="button"
                      onClick={() => handleSelectTab('jama_masjid')}
                      className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between ${
                        activeTab === 'jama_masjid'
                          ? 'bg-emerald-50 border-emerald-500'
                          : 'bg-white hover:bg-emerald-50/40 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Building2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="text-xs font-black text-slate-900 truncate">
                          {getFolderTitle('jama_masjid')}
                        </span>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
                    </button>
                  )}

                  {canViewFolder('muawineen') && (
                    <button
                      type="button"
                      onClick={() => handleSelectTab('muawineen')}
                      className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between ${
                        activeTab === 'muawineen'
                          ? 'bg-indigo-50 border-indigo-500'
                          : 'bg-white hover:bg-indigo-50/40 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <HeartHandshake className="w-4 h-4 text-indigo-700 shrink-0" />
                        <span className="text-xs font-black text-slate-900 truncate">
                          {getFolderTitle('muawineen')}
                        </span>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
                    </button>
                  )}

                  {canViewFolder('madrasa_nizamia') && (
                    <button
                      type="button"
                      onClick={() => handleSelectTab('madrasa_nizamia')}
                      className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between ${
                        activeTab === 'madrasa_nizamia'
                          ? 'bg-amber-50 border-amber-500'
                          : 'bg-white hover:bg-amber-50/40 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GraduationCap className="w-4 h-4 text-amber-700 shrink-0" />
                        <span className="text-xs font-black text-slate-900 truncate">
                          {getFolderTitle('madrasa_nizamia')}
                        </span>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSelectTab('student_directory')}
                    className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between ${
                      activeTab === 'student_directory'
                        ? 'bg-emerald-50 border-emerald-500'
                        : 'bg-white hover:bg-emerald-50/40 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Users className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-xs font-black text-slate-900 truncate">
                        {language === 'ur'
                          ? 'طلباء ڈائریکٹری (QURAAN SHAREEF)'
                          : language === 'hi'
                            ? 'छात्र डायरेक्टरी (QURAAN SHAREEF)'
                            : 'Student Directory (QURAAN SHAREEF)'}
                      </span>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      logoutTenantSession();
                      onClose();
                    }}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-black transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>
                      {language === 'ur'
                        ? 'لاگ آؤٹ / مسجد تبدیل کریں'
                        : language === 'hi'
                          ? 'लॉगआउट / मस्जिद बदलें'
                          : 'Logout / Switch Mosque'}
                    </span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleJumpToLogin}
                  className="w-full min-h-[60px] p-4 rounded-2xl border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-50 text-start transition-all cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 rounded-xl bg-emerald-700 text-white shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-black text-emerald-950 block truncate">
                        {language === 'ur'
                          ? 'ممبر و کمیٹی لاگ ان'
                          : language === 'hi'
                            ? 'मेंबर व कमेटी लॉगिन'
                            : 'Member & Committee Login'}
                      </span>
                      <p className="text-[11px] text-emerald-800 mt-0.5 truncate">
                        {language === 'ur'
                          ? 'مسجد، معاونین اور مدرسہ کا حساب دیکھنے کے لیے لاگ ان کریں'
                          : language === 'hi'
                            ? 'मस्जिद, मुआविनीन व मदरसा हिसाब देखने के लिए लॉगिन करें'
                            : 'Sign in as Sadar or Khazanchi to view ledgers'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-emerald-700 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
          </div>

          {/* 5. Consolidated Settings Folder */}
          <div className="p-4 border-t border-slate-100 bg-slate-50 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectTab('app_settings')}
              className={`w-full min-h-[56px] p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between group ${
                activeTab === 'app_settings'
                  ? 'bg-emerald-50 border-emerald-500 shadow-xs'
                  : 'bg-slate-900 hover:bg-slate-800 border-slate-900 text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    activeTab === 'app_settings'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span
                    className={`text-xs font-black block truncate ${
                      activeTab === 'app_settings' ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {language === 'ur'
                      ? 'سیٹنگز و خصوصی سروسز'
                      : language === 'hi'
                        ? 'सेटिंग्स व विशेष सेवाएं'
                        : 'Settings & App Preferences'}
                  </span>
                  <span
                    className={`text-[10px] block truncate ${
                      activeTab === 'app_settings' ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {hasFinancialAccess
                      ? language === 'ur'
                        ? 'محفوظ کھاتے، وصولی شیٹ، نماز الرٹس، بیک اپ و پورٹل'
                        : language === 'hi'
                          ? 'मुख्य खाते, वसूली शीट, नमाज़ अलर्ट, बैकअप व पोर्टल'
                          : 'Ledgers, Wasooli sheet, alerts, backup & portal'
                      : language === 'ur'
                        ? 'نماز الرٹس، زبان، کرنسی اور فیڈبیک'
                        : language === 'hi'
                          ? 'नमाज़ अलर्ट, भाषा, मुद्रा व फ़ीडबैक'
                          : 'Namaz alerts, language, currency & feedback'}
                  </span>
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 shrink-0 ${language === 'ur' ? 'rotate-180' : ''} ${
                  activeTab === 'app_settings' ? 'text-slate-700' : 'text-emerald-400'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
