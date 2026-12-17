import React, { useState } from 'react';
import {
  ShieldCheck,
  HardDriveDownload,
  MessageSquareHeart,
  Coins,
  Smartphone,
  Sliders,
  ChevronRight,
  Building2,
  HeartHandshake,
  GraduationCap,
  CalendarCheck,
  Settings,
  Users,
  Volume2,
  VolumeX,
  Lock,
  PhoneCall,
  Radio,
  Clock,
  CheckCircle2,
  Video,
  UserCog,
  BookOpenText,
  CalendarDays,
  Languages,
  ShoppingBag,
  Newspaper,
  Crown,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { Currency } from '../types';
import { TabType } from './Navigation';
import { PWAInstallModal } from './PWAInstallModal';
import { RolePinAndEmailManagerCard } from './RolePinAndEmailManagerCard';
import { HomeAnnouncementsBanner } from './HomeAnnouncementsBanner';
import { UserGuideModal } from './UserGuideModal';
import { PlayStoreComplianceSection } from './PlayStoreComplianceSection';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsFolderViewProps {
  onSelectTab: (tab: TabType) => void;
  onOpenSadar: () => void;
  onOpenSadarAccounts?: () => void;
  onOpenSadarLiveUsers: () => void;
  onOpenExport: () => void;
  onOpenFeedback: () => void;
  onGoToLogin?: () => void;
}

export const SettingsFolderView: React.FC<SettingsFolderViewProps> = ({
  onSelectTab,
  onOpenSadar,
  onOpenSadarAccounts,
  onOpenSadarLiveUsers,
  onOpenExport,
  onOpenFeedback,
  onGoToLogin,
}) => {
  const {
    language,
    currency,
    setCurrency,
    getFolderTitle,
    isSadar,
    isDeveloper,
    isMasjidKhazanchi,
    isMuawinKhazanchi,
    isMadrasaKhazanchi,
    hasFinancialAccess,
    isMemberReadOnly,
    canManagePinsAndEmail,
    canManageAnnouncements,
    canViewFolder,
    lockAllFolders,
    activeOrg,
    activeTenant,
    activeRoleLabel,
  } = useMosque();

  const {
    userSilentMode,
    toggleUserSilentMode,
    isSilencedNow,
    silenceReason,
    notificationPermission,
    pushSubscribed,
    isNativeAndroidApk,
    backgroundScheduleSyncedAt,
    enableAllUserAlerts,
    sendTestNamazBackgroundPush,
    sendTestCallBackgroundPush,
    openSettings,
    livePresence,
  } = usePrayerAlerts();

  const { isInstalled } = usePWAInstall();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [testingCallPush, setTestingCallPush] = useState(false);
  const [testingNamazPush, setTestingNamazPush] = useState(false);
  const [testPushFeedback, setTestPushFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleTestCallPush = async () => {
    setTestingCallPush(true);
    setTestPushFeedback(null);
    try {
      if (notificationPermission !== 'granted') {
        await enableAllUserAlerts();
      }
      const res = await sendTestCallBackgroundPush();
      if (res.ok) {
        setTestPushFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? 'کال بیک گراؤنڈ پش بھیج دیا گیا! نوٹیفکیشن ٹرے چیک کریں۔'
              : language === 'hi'
                ? 'कॉल बैकग्राउंड पुश भेज दिया गया! नोटिफ़िकेशन ट्रे देखें।'
                : 'Closed-app call push dispatched! Check your notification tray.',
        });
      } else {
        setTestPushFeedback({
          type: 'err',
          text:
            language === 'ur'
              ? 'پہلے نوٹیفکیشن کی اجازت دیں (یا ایپ کو ہوم اسکرین پر انسٹال کریں)۔'
              : language === 'hi'
                ? 'पहले नोटिफ़िकेशन अनुमति दें (या ऐप को होम स्क्रीन पर इंस्टॉल करें)।'
                : 'Please allow notifications first (or install the app on iOS Home Screen).',
        });
      }
    } finally {
      setTestingCallPush(false);
    }
  };

  const handleTestNamazPush = async () => {
    setTestingNamazPush(true);
    setTestPushFeedback(null);
    try {
      if (notificationPermission !== 'granted') {
        await enableAllUserAlerts();
      }
      const res = await sendTestNamazBackgroundPush();
      if (res.ok) {
        setTestPushFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? '15 منٹ نماز اردو فضیلت بیک گراؤنڈ پش بھیج دیا گیا!'
              : language === 'hi'
                ? '15 मिनट नमाज़ उर्दू फ़ज़ीलत बैकग्राउंड पुश भेज दिया गया!'
                : '15-min Namaz Urdu Fazilat background push sent!',
        });
      } else {
        setTestPushFeedback({
          type: 'err',
          text:
            language === 'ur'
              ? 'پش سبسکرپشن فعال نہیں — اوپر "نماز نوٹیفکیشن چالو کریں" پر دبائیں۔'
              : language === 'hi'
                ? 'पुश सक्रिय नहीं है — ऊपर "नमाज़ नोटिफ़िकेशन चालू करें" दबाएं।'
                : 'Push subscription not active — tap Enable Namaz Alerts above first.',
        });
      }
    } finally {
      setTestingNamazPush(false);
    }
  };

  const currencies: { code: Currency; label: string }[] = [
    { code: 'INR', label: '₹ INR' },
    { code: 'PKR', label: '₨ PKR' },
    { code: 'USD', label: '$ USD' },
    { code: 'SAR', label: 'SAR' },
    { code: 'AED', label: 'AED' },
    { code: 'BDT', label: '৳ BDT' },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0">
            <Sliders className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-black text-slate-900">
              {language === 'ur'
                ? 'سیٹنگز و تمام فولڈرز'
                : language === 'hi'
                  ? 'सेटिंग्स व सभी फ़ोल्डर्स'
                  : 'Settings & App Preferences'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">
              {hasFinancialAccess && (activeOrg || activeTenant)
                ? `${activeOrg?.nameEnglish || activeTenant?.nameEnglish} (${activeOrg?.orgCode || activeTenant?.code}) · ${activeRoleLabel}`
                : language === 'ur'
                  ? 'خصوصی سروسز، نماز الرٹس، کرنسی اور کمیٹی لاگ ان'
                  : language === 'hi'
                    ? 'विशेष सेवाएं, नमाज़ अलर्ट, मुद्रा व कमेटी लॉगिन'
                    : 'Profile, committee roles, namaz alerts & preferences'}
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BookOpenText className="w-4 h-4 shrink-0" />
            <span>
              {language === 'ur' ? 'استعمال کی رہنمائی' : language === 'hi' ? 'उपयोगकर्ता मार्गदर्शिका' : 'User Guide'}
            </span>
          </button>
        </div>
      </div>

      {/* Officer Home Screen Announcements Publisher (Sadar, Admin & all 3 Khazanchis) */}
      {canManageAnnouncements && <HomeAnnouncementsBanner showManageWhenEmpty />}

      {/* Section 1: Protected Main Khate & Records (Strictly RBAC Gated) */}
      <section className="space-y-3">
        <div className="px-1">
          <h3 className="text-sm font-black text-slate-900">
            {language === 'ur'
              ? 'مین مالی کھاتے و ریکارڈز (Protected)'
              : language === 'hi'
                ? 'मुख्य वित्तीय खाते व रिकॉर्ड्स (Protected)'
                : 'Protected Financial Folders & Records'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {hasFinancialAccess
              ? language === 'ur'
                ? 'آپ کے عہدے کے مطابق مجاز کھاتے اور ترتیبات'
                : language === 'hi'
                  ? 'आपके पद के अनुसार अधिकृत खाते व तरतीबात'
                  : 'Ledgers authorized for your active committee role'
              : language === 'ur'
                ? 'مسجد، معاونین اور مدرسہ کا مالی ڈیٹا صرف مجاز کمیٹی لاگ ان کے بعد کھلتا ہے'
                : language === 'hi'
                  ? 'मस्जिद, मुआविनीन और मदरसे का वित्तीय डेटा केवल अधिकृत कमेटी लॉगिन के बाद दिखता है'
                  : 'Mosque, Muawineen, and Madrasa ledgers require authorized committee login'}
          </p>
        </div>

        {!hasFinancialAccess ? (
          <div className="rounded-2xl bg-slate-900 text-white p-5 sm:p-6 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-black">
                  {language === 'ur'
                    ? 'مالی کھاتے مقفل ہیں — ممبر لاگ ان کریں'
                    : language === 'hi'
                      ? 'वित्तीय खाते सुरक्षित (लॉक) हैं — मेंबर लॉगिन करें'
                      : 'Financial Accounts Locked — Member Login Required'}
                </h4>
                <p className="text-xs text-slate-300 mt-1">
                  {language === 'ur'
                    ? 'اپنی مسجد یا گروپ کے صدر یا خزانچی اکاؤنٹ سے لاگ ان کریں تاکہ صرف آپ کی کمیٹی کا علیحدہ ڈیٹا لوڈ ہو۔'
                    : language === 'hi'
                      ? 'अपनी मस्जिद या ग्रुप के सदर या ख़ज़ानची अकाउंट से लॉगिन करें ताकि केवल आपकी कम्युनिटी का सुरक्षित डेटा खुले।'
                      : 'Sign in with your Mosque Sadar or Khazanchi credentials to unlock your isolated community ledgers.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (onGoToLogin) {
                  onGoToLogin();
                } else {
                  onSelectTab('home');
                }
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-colors cursor-pointer shrink-0"
            >
              {language === 'ur'
                ? 'ممبر لاگ ان کھولیں'
                : language === 'hi'
                  ? 'मेंबर लॉगिन खोलें'
                  : 'Open Member Login'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Jama Masjid */}
            {canViewFolder('jama_masjid') && (
              <button
                type="button"
                onClick={() => onSelectTab('jama_masjid')}
                className="min-h-[64px] p-4 rounded-2xl bg-white hover:bg-emerald-50/50 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate font-nastaleeq">
                      {getFolderTitle('jama_masjid')}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {language === 'ur'
                        ? 'آمد و خرچ اور بیلنس ریکارڈ'
                        : language === 'hi'
                          ? 'आमद, ख़र्च व बैलेंस रिकॉर्ड'
                          : 'Masjid income, expenses & balance'}
                    </span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Muawineen Funding */}
            {canViewFolder('muawineen') && (
              <button
                type="button"
                onClick={() => onSelectTab('muawineen')}
                className="min-h-[64px] p-4 rounded-2xl bg-white hover:bg-indigo-50/50 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate font-nastaleeq">
                      {getFolderTitle('muawineen')}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {language === 'ur'
                        ? 'معاونین فنڈنگ کھاتہ'
                        : language === 'hi'
                          ? 'मुआविनीन फंडिंग खाता'
                          : 'Supporter contributions ledger'}
                    </span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Madrasa Nizamia */}
            {canViewFolder('madrasa_nizamia') && (
              <button
                type="button"
                onClick={() => onSelectTab('madrasa_nizamia')}
                className="min-h-[64px] p-4 rounded-2xl bg-white hover:bg-amber-50/50 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate font-nastaleeq">
                      {getFolderTitle('madrasa_nizamia')}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {language === 'ur'
                        ? 'ٹیکٹس، ٹیکس و مدرسہ کھاتہ'
                        : language === 'hi'
                          ? 'टिकट, टैक्स व मदरसा खाता'
                          : 'Madrasa tickets, tax & accounts'}
                    </span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Mahana Wasooli Sheet */}
            {canViewFolder('muawineen') && (
              <button
                type="button"
                onClick={() => onSelectTab('matrix')}
                className="min-h-[64px] p-4 rounded-2xl bg-white hover:bg-indigo-50/50 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate">
                      {language === 'ur'
                        ? 'ماہانہ وصولی شیٹ'
                        : language === 'hi'
                          ? 'मासिक वसूली शीट'
                          : 'Monthly Collection Sheet'}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {language === 'ur'
                        ? 'تمام معاونین کی ماہانہ فنڈنگ کا گرڈ ویو'
                        : language === 'hi'
                          ? 'सभी मुआविनीन की मासिक फंडिंग मैट्रिक्स'
                          : 'Monthly Muawineen collection matrix'}
                    </span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
              </button>
            )}

            {/* Core System Settings, Titles, UPI & QR (Developer Only — restricted from Sadar) */}
            {isDeveloper && (
              <button
                type="button"
                onClick={() => onSelectTab('settings')}
                className="min-h-[64px] sm:col-span-2 p-4 rounded-2xl bg-white hover:bg-emerald-50/40 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isMasjidKhazanchi
                        ? 'bg-emerald-100 text-emerald-800'
                        : isMuawinKhazanchi
                          ? 'bg-indigo-100 text-indigo-800'
                          : isMadrasaKhazanchi
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    <Settings className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-sm font-black text-slate-900 block truncate">
                      {isSadar
                        ? language === 'ur'
                          ? 'ترتیبات و کیو آر (مکمل کنٹرول)'
                          : language === 'hi'
                            ? 'तरतीबात व क्यूआर (पूर्ण नियंत्रण)'
                            : 'Tartibat, Titles & All QR Codes'
                        : isMasjidKhazanchi
                          ? language === 'ur'
                            ? 'جامع مسجد سیٹنگز و کیو آر'
                            : 'Masjid Settings & QR'
                          : isMuawinKhazanchi
                            ? language === 'ur'
                              ? 'معاونین سیٹنگز و کیو آر'
                              : 'Muawin Settings & QR'
                            : isMadrasaKhazanchi
                              ? language === 'ur'
                                ? 'مدرسہ سیٹنگز و کیو آر'
                                : 'Madrasa Settings & QR'
                              : language === 'ur'
                                ? 'ترتیبات، یو پی آئی و کیو آر'
                                : language === 'hi'
                                  ? 'तरतीबात, यूपीआई व क्यूआर'
                                  : 'Tartibat, UPI & QR Codes'}
                    </span>
                    <span className="text-xs text-slate-500 block truncate">
                      {language === 'ur'
                        ? 'فولڈر عنوانات، یو پی آئی آئی ڈی، کیو آر کوڈ اور شاپنگ ای میل'
                        : language === 'hi'
                          ? 'फ़ोल्डर शीर्षक, यूपीआई आईडी, क्यूआर कोड व शॉपिंग ईमेल'
                          : 'Folder headings, UPI IDs, QR codes & shopping order email'}
                    </span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>
        )}
      </section>

      {/* Section 2: Khususi Services & Namaz Alerts */}
      <section className="space-y-3">
        <div className="px-1">
          <h3 className="text-sm font-black text-slate-900">
            {language === 'ur'
              ? 'خصوصی سروسز و نماز الرٹس'
              : language === 'hi'
                ? 'विशेष सेवाएं व नमाज़ अलर्ट'
                : 'Khususi Services & Namaz Alerts'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'ur'
              ? 'لائیو یوزرز، فون نوٹیفکیشن اور نماز الرٹ آواز کنٹرول'
              : language === 'hi'
                ? 'लाइव यूज़र्स, फ़ोन नोटिफ़िकेशन व नमाज़ अलर्ट आवाज़ नियंत्रण'
                : 'Live users, phone notifications, sound mute & timing controls'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Group Video Meeting (Available inside Settings post-login) */}
          <button
            type="button"
            onClick={() => onSelectTab('meeting')}
            className="min-h-[64px] sm:col-span-2 p-4 rounded-2xl bg-indigo-50/70 hover:bg-indigo-50 border border-indigo-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-700 text-white flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {language === 'ur'
                    ? 'گروپ ویڈیو میٹنگ'
                    : language === 'hi'
                      ? 'ग्रुप वीडियो मीटिंग'
                      : 'Group Video Meeting'}
                </span>
                <span className="text-xs text-slate-600 block truncate mt-0.5">
                  {language === 'ur'
                    ? 'کمیٹی اور کمیونٹی کے لیے لائیو گروپ ویڈیو کال شروع یا جوائن کریں'
                    : language === 'hi'
                      ? 'कमेटी व कम्युनिटी लाइव ग्रुप वीडियो कॉल शुरू या ज्वाइन करें'
                      : 'Start or join live committee & community video meetings'}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-indigo-700 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
          </button>

          {/* Admin-Only Live Users & Locations */}
          {isDeveloper && (
            <button
              type="button"
              onClick={onOpenSadarLiveUsers}
              className="min-h-[64px] sm:col-span-2 p-4 rounded-2xl bg-amber-50/70 hover:bg-amber-50 border border-amber-300 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-700 text-white flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-slate-900">
                    <span className="text-sm font-black truncate">
                      {language === 'ur'
                        ? 'لائیو یوزرز و لوکیشن (صرف ایڈمن)'
                        : language === 'hi'
                          ? 'लाइव यूज़र्स व लोकेशन (केवल एडमिन)'
                          : 'Live Users & Locations (Admin Only)'}
                    </span>
                    <span className="text-xs font-bold text-emerald-800 tabular-nums shrink-0">
                      · {livePresence.onlineCount} Online
                    </span>
                  </div>
                  <span className="text-xs text-amber-900/90 block truncate mt-0.5">
                    {livePresence.locationStats.length > 0
                      ? livePresence.locationStats
                          .slice(0, 3)
                          .map((loc) => `${loc.locationName} (${loc.onlineCount || loc.totalCount})`)
                          .join(' · ')
                      : language === 'ur'
                        ? 'کتنے افراد ایپ استعمال کر رہے ہیں دیکھیں'
                        : language === 'hi'
                          ? 'सक्रिय यूज़र्स और उनकी लोकेशन देखें'
                          : 'View active users & village/city locations'}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-amber-800 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          )}

          {/* 1-Tap Namaz Notification & Offline Voice Activation */}
          <button
            type="button"
            onClick={() => void enableAllUserAlerts()}
            className={`min-h-[64px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs ${
              notificationPermission === 'granted'
                ? 'bg-emerald-50/70 hover:bg-emerald-50 border-emerald-200'
                : notificationPermission === 'denied'
                  ? 'bg-rose-50/80 hover:bg-rose-50 border-rose-200'
                  : 'bg-amber-50 hover:bg-amber-100/80 border-amber-300'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  notificationPermission === 'granted'
                    ? 'bg-emerald-700 text-white'
                    : notificationPermission === 'denied'
                      ? 'bg-rose-600 text-white'
                      : 'bg-amber-600 text-white'
                }`}
              >
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {notificationPermission === 'granted'
                    ? language === 'ur'
                      ? 'فجر تا عشاء نوٹیفکیشن'
                      : language === 'hi'
                        ? 'फ़ज्र से इशा नोटिफ़िकेशन'
                        : 'Namaz Notifications'
                    : notificationPermission === 'denied'
                      ? language === 'ur'
                        ? 'فون سیٹنگز سے اجازت دیں'
                        : language === 'hi'
                          ? 'फ़ोन सेटिंग्स से अनुमति दें'
                          : 'Notifications Blocked'
                      : language === 'ur'
                        ? 'نماز نوٹیفکیشن چالو کریں'
                        : language === 'hi'
                          ? 'नमाज़ नोटिफ़िकेशन चालू करें'
                          : 'Enable Namaz Alerts'}
                </span>
                <span className="text-xs text-slate-600 block truncate mt-0.5">
                  {notificationPermission === 'granted'
                    ? language === 'ur'
                      ? 'فعال · آف لائن اردو آڈیو ریفریش کریں'
                      : language === 'hi'
                        ? 'सक्रिय · ऑफ़लाइन ऑडियो सेव करें'
                        : 'Ready · Tap to refresh today’s 5 clips'
                    : language === 'ur'
                      ? 'فجر تا عشاء فون الرٹ کے لیے دبائیں'
                      : language === 'hi'
                        ? 'फ़ज्र से इशा अलर्ट पाने के लिए दबाएं'
                        : 'Tap once for Fajr to Isha phone alerts'}
                </span>
              </div>
            </div>
            <span
              className={`text-xs font-black shrink-0 ${
                notificationPermission === 'granted'
                  ? 'text-emerald-800'
                  : notificationPermission === 'denied'
                    ? 'text-rose-700'
                    : 'text-amber-800'
              }`}
            >
              {notificationPermission === 'granted'
                ? language === 'ur'
                  ? 'آن'
                  : language === 'hi'
                    ? 'चालू'
                    : 'On'
                : notificationPermission === 'denied'
                  ? language === 'ur'
                    ? 'بند'
                    : language === 'hi'
                      ? 'बंद'
                      : 'Blocked'
                  : language === 'ur'
                    ? 'آن کریں'
                    : language === 'hi'
                      ? 'चालू करें'
                      : 'Allow'}
            </span>
          </button>

          {/* Personal 1-Tap Mute / Silent Mode Toggle */}
          <button
            type="button"
            onClick={toggleUserSilentMode}
            className={`min-h-[64px] p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs ${
              userSilentMode
                ? 'bg-amber-50/80 hover:bg-amber-50 border-amber-300'
                : 'bg-emerald-50/70 hover:bg-emerald-50 border-emerald-200'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  userSilentMode ? 'bg-amber-200 text-amber-900' : 'bg-emerald-700 text-white'
                }`}
              >
                {userSilentMode ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {language === 'ur'
                    ? userSilentMode
                      ? 'نماز الرٹ آواز: میوٹ'
                      : 'نماز الرٹ آواز: چالو'
                    : language === 'hi'
                      ? userSilentMode
                        ? 'नमाज़ अलर्ट आवाज़: म्यूट'
                        : 'नमाज़ अलर्ट आवाज़: चालू'
                      : userSilentMode
                        ? 'Namaz Alert Sound: Muted'
                        : 'Namaz Alert Sound: Active'}
                </span>
                <span className="text-xs text-slate-600 block truncate mt-0.5">
                  {language === 'ur'
                    ? 'فون سائلنٹ کرنے یا آواز بحال کرنے کے لیے دبائیں'
                    : language === 'hi'
                      ? 'आवाज़ बंद या चालू करने के लिए दबाएं'
                      : 'Tap to mute or unmute alerts on your phone'}
                </span>
              </div>
            </div>
            <span className={`text-xs font-black shrink-0 ${userSilentMode ? 'text-amber-900' : 'text-emerald-800'}`}>
              {userSilentMode
                ? language === 'ur'
                  ? 'میوٹ'
                  : language === 'hi'
                    ? 'म्यूट'
                    : 'Muted'
                : language === 'ur'
                  ? 'چالو'
                  : language === 'hi'
                    ? 'चालू'
                    : 'Active'}
            </span>
          </button>

          {/* Admin-Only Global Namaz Alert & Timing Settings */}
          {isDeveloper && (
            <button
              type="button"
              onClick={openSettings}
              className="min-h-[64px] sm:col-span-2 p-4 rounded-2xl bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isSilencedNow ? 'bg-amber-100 text-amber-800' : 'bg-emerald-700 text-white'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-black text-slate-900 block truncate">
                    {language === 'ur'
                      ? 'نماز الرٹس و اوقات کی سیٹنگز (صرف ایڈمن)'
                      : language === 'hi'
                        ? 'नमाज़ अलर्ट व समय सेटिंग्स (केवल एडमिन)'
                        : 'Namaz Alert & Timing Settings (Admin Only)'}
                  </span>
                  <span className="text-xs text-slate-600 block truncate mt-0.5">
                    {silenceReason === 'muted' || silenceReason === 'quiet_hours' || silenceReason === 'user_silent'
                      ? language === 'ur'
                        ? 'اس وقت خاموش / میوٹ موڈ فعال ہے'
                        : language === 'hi'
                          ? 'अभी साइलेंट / म्यूट मोड सक्रिय है'
                          : 'Currently silenced'
                      : silenceReason === 'disabled'
                        ? language === 'ur'
                          ? 'الرٹس بند ہیں — آن کرنے کے لیے کھولیں'
                          : language === 'hi'
                            ? 'अलर्ट बंद हैं — चालू करने के लिए खोलें'
                            : 'Alerts off — tap to enable'
                        : language === 'ur'
                          ? 'فعال · اوقات، خاموش شیڈول اور آواز ٹیسٹ کریں'
                          : language === 'hi'
                            ? 'सक्रिय · नमाज़ समय व अलर्ट बदलें'
                            : 'Active · Edit timings, quiet hours & test voice'}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          )}

          {/* Closed-App Background Video Call & 5-Min Pre-Namaz Alarm Diagnostics + Test */}
          <div className="sm:col-span-2 rounded-2xl bg-slate-900 text-white border border-slate-800 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white">
                    {language === 'ur'
                      ? 'بیک گراؤنڈ کال رنگ اور عین نماز کے وقت الارم'
                      : language === 'hi'
                        ? 'बैकग्राउंड कॉल रिंग व सटीक नमाज़ अलार्म'
                        : 'Closed-App Call Ring & Exact Prayer Alarms'}
                  </h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {language === 'ur'
                      ? 'ایپ بند ہونے پر بھی ویڈیو کال رنگ اور عین نماز کے وقت اردو فضیلت و حدیث کا ریئل ٹائم پش الرٹ۔'
                      : language === 'hi'
                        ? 'ऐप बंद होने पर भी वीडियो कॉल रिंग और ठीक नमाज़ के समय उर्दू फ़ज़ीलत व हदीस का रीयल-टाइम पुश अलर्ट।'
                        : 'Real-time background push for video call ringing and exact prayer-start Urdu Fazilat alerts.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {language === 'ur' ? 'ویب پش سروس' : language === 'hi' ? 'वेब पुश सर्विस' : 'Web Push'}
                </span>
                <span className={`font-black ${pushSubscribed ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {pushSubscribed
                    ? language === 'ur'
                      ? 'فعال'
                      : language === 'hi'
                        ? 'सक्रिय'
                        : 'Active'
                    : language === 'ur'
                      ? 'اجازت باقی'
                      : language === 'hi'
                        ? 'अनुमति बाकी'
                        : 'Pending'}
                </span>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {language === 'ur' ? 'عین وقت شیڈول' : language === 'hi' ? 'सटीक नमाज़ शेड्यूल' : 'Exact-Time Schedule'}
                </span>
                <span className={`font-black ${backgroundScheduleSyncedAt ? 'text-emerald-300' : 'text-slate-400'}`}>
                  {backgroundScheduleSyncedAt
                    ? language === 'ur'
                      ? 'سنک شدہ'
                      : language === 'hi'
                        ? 'सिंक हुआ'
                        : 'Synced'
                    : language === 'ur'
                      ? 'انتظار...'
                      : language === 'hi'
                        ? 'प्रतीक्षा...'
                        : 'Syncing...'}
                </span>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
                <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {language === 'ur' ? 'پلیٹ فارم' : language === 'hi' ? 'प्लेटफ़ॉर्म' : 'Platform'}
                </span>
                <span className="font-black text-emerald-200">
                  {isNativeAndroidApk ? 'Android APK' : isInstalled ? 'Installed PWA' : 'Web Browser'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={testingCallPush}
                onClick={() => void handleTestCallPush()}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 text-xs font-black flex items-center gap-2 cursor-pointer transition-colors"
              >
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>
                  {testingCallPush
                    ? language === 'ur'
                      ? 'بھیجا جا رہا ہے...'
                      : language === 'hi'
                        ? 'भेजा जा रहा है...'
                        : 'Sending...'
                    : language === 'ur'
                      ? 'کال بیک گراؤنڈ الرٹ ٹیسٹ'
                      : language === 'hi'
                        ? 'कॉल बैकग्राउंड अलर्ट टेस्ट'
                        : 'Test Closed-App Call Alert'}
                </span>
              </button>

              <button
                type="button"
                disabled={testingNamazPush}
                onClick={() => void handleTestNamazPush()}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 disabled:opacity-60 text-white text-xs font-black flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Volume2 className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>
                  {testingNamazPush
                    ? language === 'ur'
                      ? 'بھیجا جا رہا ہے...'
                      : language === 'hi'
                        ? 'भेजा जा रहा है...'
                        : 'Sending...'
                    : language === 'ur'
                      ? 'نماز بیک گراؤنڈ پش ٹیسٹ'
                      : language === 'hi'
                        ? 'नमाज़ बैकग्राउंड पुश टेस्ट'
                        : 'Test Prayer Background Push'}
                </span>
              </button>
            </div>

            {testPushFeedback && (
              <p
                className={`text-xs font-bold rounded-xl px-3 py-2 border ${
                  testPushFeedback.type === 'ok'
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                    : 'bg-amber-500/15 border-amber-400/35 text-amber-200'
                }`}
              >
                {testPushFeedback.text}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 3: Admin Tools & Preferences */}
      <section className="space-y-3">
        <div className="px-1">
          <h3 className="text-sm font-black text-slate-900">
            {language === 'ur'
              ? 'ایڈمن ٹولز و ایپ ترتیبات'
              : language === 'hi'
                ? 'एडमिन टूल्स व ऐप सेटिंग्स'
                : 'Admin Tools & Preferences'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'ur'
              ? 'صدر سیکیورٹی پورٹل، بیک اپ، فیڈبیک، زبان، کرنسی اور ایپ انسٹالیشن'
              : language === 'hi'
                ? 'सदर सिक्योरिटी पोर्टल, बैकअप, फ़ीडबैक, भाषा, मुद्रा व ऐप इंस्टॉलेशन'
                : 'Sadar security portal, data export, feedback, language, currency & install'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Admin-Only Account Oversight, Password Reset & Activity Monitor */}
          {isDeveloper && onOpenSadarAccounts && (
            <button
              type="button"
              onClick={onOpenSadarAccounts}
              className="min-h-[64px] sm:col-span-2 p-4 rounded-2xl bg-emerald-950 hover:bg-emerald-900 text-white border border-emerald-800 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                  <UserCog className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-black block truncate">
                    {language === 'ur'
                      ? 'اکاؤنٹس کنٹرول، پاس ورڈ ری سیٹ اور مانیٹر (صرف ایڈمن)'
                      : language === 'hi'
                        ? 'खाता नियंत्रण, पासवर्ड रीसेट और मॉनिटर (केवल एडमिन)'
                        : 'Accounts Oversight, Password Reset & Monitor (Admin Only)'}
                  </span>
                  <span className="text-xs text-emerald-200 block truncate mt-0.5">
                    {language === 'ur'
                      ? 'اکاؤنٹس، ری سیٹ لنک اور سرگرمی لاگ دیکھیں'
                      : language === 'hi'
                        ? 'खाते, रीसेट लिंक और गतिविधि लॉग देखें'
                        : 'Reset passwords, assign roles & audit live activity'}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-emerald-300 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          )}

          {/* Dedicated Admin Master Portal Folder (Full App Access & Owner Google Reset) */}
          <button
            type="button"
            onClick={() => onSelectTab('admin_portal')}
            className="min-h-[64px] p-4 rounded-2xl bg-emerald-950 hover:bg-emerald-900 text-white border border-amber-400/40 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black block truncate">
                  {language === 'ur'
                    ? 'ایڈمن ماسٹر پورٹل'
                    : language === 'hi'
                      ? 'एडमिन मास्टर पोर्टल'
                      : 'Admin Master Portal'}
                </span>
                <span className="text-xs text-emerald-200 block truncate mt-0.5">
                  {language === 'ur'
                    ? 'مکمل ایپ کنٹرول اور مالک گوگل تصدیق سے ایڈمن پاس ورڈ ری سیٹ'
                    : language === 'hi'
                      ? 'पूरा ऐप कंट्रोल व मालिक Google सत्यापन से एडमिन पासवर्ड रीसेट'
                      : 'Full App Control & Owner Google Admin Password Reset'}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-amber-300 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
          </button>

          {/* Sadar Security Portal (Accessible to Sadar & Admin) */}
          {(isSadar || isDeveloper) && (
            <button
              type="button"
              onClick={onOpenSadar}
              className="min-h-[64px] p-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-black block truncate">
                    {language === 'ur'
                      ? 'صدر سیکیورٹی پورٹل'
                      : language === 'hi'
                        ? 'सदर सिक्योरिटी पोर्टल'
                        : 'Sadar Security Portal'}
                  </span>
                  <span className="text-xs text-slate-300 block truncate mt-0.5">
                    {language === 'ur'
                      ? 'خزانچی آئی ڈی/پاس ورڈ اور ایپ لاگ ان ای میل'
                      : language === 'hi'
                        ? 'ख़ज़ांची आईडी/पासवर्ड व ऐप लॉगिन ईमेल'
                        : 'Khazanchi IDs & App Login Email/Password'}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          )}

          {/* Data Backup & Export (Treasurer / Admin / Sadar Only — Hidden for Public Read-Only) */}
          {hasFinancialAccess && !isMemberReadOnly && (
            <button
              type="button"
              onClick={onOpenExport}
              className="min-h-[64px] p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3 shadow-2xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                  <HardDriveDownload className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-sm font-black text-slate-900 block truncate">
                    {language === 'ur'
                      ? 'ڈیٹا بیک اپ و ایکسپورٹ'
                      : language === 'hi'
                        ? 'डेटा बैकअप व एक्सपोर्ट'
                        : 'Backup & Export'}
                  </span>
                  <span className="text-xs text-slate-500 block truncate mt-0.5">
                    {language === 'ur'
                      ? 'حساب کتاب کا بیک اپ محفوظ یا ڈاؤن لوڈ کریں'
                      : language === 'hi'
                        ? 'हिसाब-किताब का बैकअप सेव या डाउनलोड करें'
                        : 'Download full ledger backup & reports'}
                  </span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
            </button>
          )}

          {/* Fingerprint Quick Unlock + Role PINs, Primary Email, Active Folders & Migration Manager */}
          <RolePinAndEmailManagerCard />

          {/* Quick Access to Direct Public Content Folders */}
          <div className="sm:col-span-2 rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
            <h4 className="text-sm font-black text-slate-900">
              {language === 'ur'
                ? 'عمومی اسلامی فولڈرز'
                : language === 'hi'
                  ? 'सार्वजनिक इस्लामिक फ़ोल्डर'
                  : 'Public Content Folders'}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                {
                  tab: 'hadith' as TabType,
                  icon: BookOpenText,
                  label: language === 'ur' ? 'احادیث' : language === 'hi' ? 'अहादीस' : 'Hadith',
                },
                {
                  tab: 'calendar' as TabType,
                  icon: CalendarDays,
                  label: language === 'ur' ? 'کیلنڈر' : language === 'hi' ? 'कैलेंडर' : 'Calendar',
                },
                {
                  tab: 'community_news' as TabType,
                  icon: Newspaper,
                  label: language === 'ur' ? 'کمیونٹی و نیوز' : language === 'hi' ? 'कम्युनिटी व न्यूज़' : 'Community & News',
                },
                {
                  tab: 'lughat_translate' as TabType,
                  icon: Languages,
                  label: language === 'ur' ? 'لغات و ترجمہ' : language === 'hi' ? 'लुग़ात/अनुवाद' : 'Lughat & Translate',
                },
                {
                  tab: 'shopping' as TabType,
                  icon: ShoppingBag,
                  label: language === 'ur' ? 'شاپنگ اسٹور' : language === 'hi' ? 'शॉपिंग स्टोर' : 'Shopping Store',
                },
                {
                  tab: 'public_masjid' as TabType,
                  icon: Clock,
                  label: language === 'ur' ? 'اوقاتِ نماز' : language === 'hi' ? 'नमाज़ समय' : 'Mosque Timetable',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => onSelectTab(item.tab)}
                    className="min-h-[48px] px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-800 text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Send Feedback & Suggestions */}
          <button
            type="button"
            onClick={onOpenFeedback}
            className="min-h-[64px] sm:col-span-2 p-4 rounded-2xl bg-white hover:bg-emerald-50/40 border border-slate-200 text-start transition-all cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                <MessageSquareHeart className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {language === 'ur'
                    ? 'رائے و فیڈبیک ارسال کریں'
                    : language === 'hi'
                      ? 'राय व फ़ीडबैक भेजें'
                      : 'Send Feedback & Suggestions'}
                </span>
                <span className="text-xs text-slate-500 block truncate mt-0.5">
                  {language === 'ur'
                    ? 'کمیٹی کو اپنی تجویز یا شکایت براہِ راست بھیجیں'
                    : language === 'hi'
                      ? 'कमेटी को अपना सुझाव या संदेश भेजें'
                      : 'Send suggestions or issues to committee'}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${language === 'ur' ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Currency Selector (Language selector lives exclusively on the Accounting Login screen) */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2 text-slate-900">
            <Coins className="w-4 h-4 text-emerald-700" />
            <h4 className="text-sm font-black">
              {language === 'ur'
                ? 'کرنسی منتخب کریں'
                : language === 'hi'
                  ? 'मुद्रा (करेंसी) चुनें'
                  : 'Display Currency'}
            </h4>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {currencies.map((cur) => (
              <button
                key={cur.code}
                type="button"
                onClick={() => setCurrency(cur.code)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold font-mono tabular-nums transition-all cursor-pointer border ${
                  currency === cur.code
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {cur.label}
              </button>
            ))}
          </div>
        </div>

        {/* App Installation Card */}
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-black text-slate-900">
                {language === 'ur'
                  ? 'موبائل ایپ انسٹالیشن'
                  : language === 'hi'
                    ? 'मोबाइल ऐप इंस्टॉलेशन'
                    : 'Mobile App Installation'}
              </h4>
              <p className="text-xs text-slate-500">
                {isInstalled
                  ? language === 'ur'
                    ? 'ایپ آپ کے فون میں انسٹال ہے۔'
                    : language === 'hi'
                      ? 'ऐप आपके फ़ोन में इंस्टॉल है।'
                      : 'App is installed on your device.'
                  : language === 'ur'
                    ? 'تیز رفتار استعمال اور آف لائن سپورٹ کے لیے فون میں انسٹال کریں'
                    : language === 'hi'
                      ? 'तेज़ उपयोग और ऑफ़लाइन सपोर्ट के लिए फ़ोन में इंस्टॉल करें'
                      : 'Install on your phone for instant launch & offline support'}
              </p>
            </div>
          </div>
          <PWAInstallModal />
        </div>
      </section>

      {/* Section 4: Privacy, Terms, Account Deletion & Google Play Store Publishing Hub */}
      <PlayStoreComplianceSection />

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        initialLanguage={language}
      />
    </div>
  );
};
