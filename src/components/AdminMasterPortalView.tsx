import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  Crown,
  Database,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  MessageSquareHeart,
  Newspaper,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Table2,
  UserCog,
  Users,
  Video,
  BookOpenText,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { auth, googleProvider, signInWithPopup } from '../lib/firebase';
import { PRIMARY_OWNER_EMAIL } from '../lib/mosqueMigration';
import { TabType } from './Navigation';

interface AdminMasterPortalViewProps {
  onSelectTab: (tab: TabType) => void;
  onOpenSadar: () => void;
  onOpenSadarAccounts: () => void;
  onOpenSadarLiveUsers: () => void;
  onOpenExport: () => void;
  onOpenFeedback: () => void;
}

/**
 * Dedicated Standalone "Admin Master Portal" Folder.
 * - Preserves all existing folders, Sadar Security Portal, and older credentials untouched.
 * - Lets Admin sign in with Admin ID & Password to unlock unrestricted full-app control.
 * - Lets the verified primary owner (r15anwarul80@gmail.com via Google Sign-In popup)
 *   create or reset the Admin ID & Password directly into the salted SHA-256 RBAC vault.
 * - When unlocked as Admin, renders a unified full-application Command Center.
 */
export const AdminMasterPortalView: React.FC<AdminMasterPortalViewProps> = ({
  onSelectTab,
  onOpenSadar,
  onOpenSadarAccounts,
  onOpenSadarLiveUsers,
  onOpenExport,
  onOpenFeedback,
}) => {
  const {
    language,
    currentUser,
    isAdminRole,
    moduleUnlock,
    rbacVault,
    unlockModuleWithCredentials,
    lockModuleSession,
    resetAdminCredentialsAsOwner,
    getFolderTitle,
  } = useMosque();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  // Standard Admin ID & Password Login State
  const [loginId, setLoginId] = useState<string>(rbacVault?.admin?.id || 'admin');
  const [loginPass, setLoginPass] = useState<string>('');
  const [showLoginPass, setShowLoginPass] = useState<boolean>(false);
  const [loginSubmitting, setLoginSubmitting] = useState<boolean>(false);
  const [loginFeedback, setLoginFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Verified Owner Google Sign-In Reset State (strictly r15anwarul80@gmail.com)
  const [showResetPanel, setShowResetPanel] = useState<boolean>(false);
  const [ownerGoogleVerified, setOwnerGoogleVerified] = useState<boolean>(false);
  const [verifyingGoogle, setVerifyingGoogle] = useState<boolean>(false);
  const [newAdminId, setNewAdminId] = useState<string>(rbacVault?.admin?.id || 'admin');
  const [newAdminPass, setNewAdminPass] = useState<string>('');
  const [confirmAdminPass, setConfirmAdminPass] = useState<string>('');
  const [showNewPass, setShowNewPass] = useState<boolean>(false);
  const [savingReset, setSavingReset] = useState<boolean>(false);
  const [resetFeedback, setResetFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const liveOwnerSignedIn =
    (auth.currentUser?.email || currentUser?.email || '').trim().toLowerCase() === PRIMARY_OWNER_EMAIL;

  const activeAdminId = rbacVault?.admin?.id || moduleUnlock?.actorId || 'admin';

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginFeedback(null);
    const cleanId = loginId.trim();
    const cleanPass = loginPass.trim();
    if (!cleanId || !cleanPass) {
      setLoginFeedback({
        type: 'err',
        text: isUrdu
          ? 'براہِ کرم ایڈمن آئی ڈی اور پاس ورڈ دونوں درج کریں۔'
          : isHindi
            ? 'कृपया एडमिन आईडी और पासवर्ड दोनों दर्ज करें।'
            : 'Please enter both Admin ID and Password.',
      });
      return;
    }

    setLoginSubmitting(true);
    try {
      const res = await unlockModuleWithCredentials('all', cleanId, cleanPass);
      if (res.success && res.tier === 'admin') {
        setLoginPass('');
        setLoginFeedback({
          type: 'ok',
          text: isUrdu
            ? 'ایڈمن ماسٹر سیشن ان لاک ہو گیا ہے۔ اب آپ پوری ایپلیکیشن کو کنٹرول کر سکتے ہیں۔'
            : isHindi
              ? 'एडमिन मास्टर सत्र अनलॉक हो गया है। अब आप पूरे एप्लिकेशन को नियंत्रित कर सकते हैं।'
              : 'Admin Master session unlocked. You now have full access across the entire application.',
        });
        return;
      }

      if (res.success && res.tier !== 'admin') {
        // Strictly keep this folder Admin-only; do not allow Sadar/Khazanchi credentials to open Admin Portal
        lockModuleSession();
        setLoginFeedback({
          type: 'err',
          text: isUrdu
            ? 'یہ فولڈر صرف ایڈمن کے لیے مخصوص ہے۔ صدر یا خزانچی اپنے مخصوص فولڈر سے لاگ ان کریں۔'
            : isHindi
              ? 'यह फ़ोल्डर केवल एडमिन के लिए है। सदर या ख़ज़ांची अपने संबंधित फ़ोल्डर से लॉगिन करें।'
              : 'This folder is strictly for Admin credentials. Sadar or Khazanchi should sign in via their own portal.',
        });
        return;
      }

      setLoginFeedback({
        type: 'err',
        text:
          res.error ||
          (isUrdu
            ? 'ایڈمن آئی ڈی یا پاس ورڈ غلط ہے۔ اگر پاس ورڈ بھول گئے ہیں تو نیچے Google تصدیق سے نیا پاس ورڈ سیٹ کریں۔'
            : isHindi
              ? 'एडमिन आईडी या पासवर्ड गलत है। पासवर्ड भूल गए हों तो नीचे Google सत्यापन से नया पासवर्ड सेट करें।'
              : 'Invalid Admin ID or Password. Use Owner Google Verification below to set or reset it.'),
      });
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleVerifyOwnerGoogle = async () => {
    setResetFeedback(null);
    setVerifyingGoogle(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = (cred.user?.email || '').trim().toLowerCase();
      if (signedEmail !== PRIMARY_OWNER_EMAIL) {
        setOwnerGoogleVerified(false);
        setResetFeedback({
          type: 'err',
          text: isUrdu
            ? `تصدیق مسترد: صرف مجاز مالک کا گوگل اکاؤنٹ (${PRIMARY_OWNER_EMAIL}) ہی ایڈمن آئی ڈی اور پاس ورڈ تبدیل کر سکتا ہے۔`
            : isHindi
              ? `सत्यापन अस्वीकृत: केवल अधिकृत मालिक का Google अकाउंट (${PRIMARY_OWNER_EMAIL}) ही एडमिन आईडी व पासवर्ड बदल सकता है।`
              : `Verification denied: Only the authorized owner Google account (${PRIMARY_OWNER_EMAIL}) can set or reset Admin credentials.`,
        });
        return;
      }
      setOwnerGoogleVerified(true);
      setNewAdminId(rbacVault?.admin?.id || 'admin');
      setResetFeedback({
        type: 'ok',
        text: isUrdu
          ? 'مالک کے گوگل اکاؤنٹ کی تصدیق مکمل ہو گئی۔ اب نیچے اپنی نئی ایڈمن آئی ڈی اور پاس ورڈ سیٹ کریں۔'
          : isHindi
            ? 'मालिक के Google अकाउंट का सत्यापन पूरा हुआ। अब नीचे अपनी नई एडमिन आईडी और पासवर्ड सेट करें।'
            : 'Owner Google account verified. Enter your new Admin ID and Password below.',
      });
    } catch (err: any) {
      const code = String(err?.code || '');
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setResetFeedback({
          type: 'err',
          text: isUrdu
            ? 'گوگل تصدیق کی ونڈو بند کر دی گئی۔ دوبارہ کوشش کریں۔'
            : isHindi
              ? 'Google सत्यापन विंडो बंद कर दी गई। कृपया पुनः प्रयास करें।'
              : 'Google sign-in popup was closed. Please try again.',
        });
      } else if (code === 'auth/popup-blocked') {
        setResetFeedback({
          type: 'err',
          text: isUrdu
            ? 'براؤزر نے گوگل پاپ اپ بلاک کر دیا ہے۔ براہِ کرم پاپ اپ کی اجازت دیں اور دوبارہ کلک کریں۔'
            : isHindi
              ? 'ब्राउज़र ने Google पॉपअप ब्लॉक कर दिया है। कृपया पॉपअप की अनुमति दें और दोबारा क्लिक करें।'
              : 'Browser blocked the Google popup. Please allow popups and try again.',
        });
      } else {
        setResetFeedback({
          type: 'err',
          text: isUrdu
            ? 'گوگل تصدیق مکمل نہیں ہو سکی۔ براہِ کرم دوبارہ کوشش کریں۔'
            : isHindi
              ? 'Google सत्यापन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
              : 'Could not complete Google verification. Please try again.',
        });
      }
    } finally {
      setVerifyingGoogle(false);
    }
  };

  const handleSaveNewAdminCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetFeedback(null);

    if (!ownerGoogleVerified || !liveOwnerSignedIn) {
      setResetFeedback({
        type: 'err',
        text: isUrdu
          ? 'پہلے مالک کے گوگل اکاؤنٹ سے تصدیق مکمل کریں۔'
          : isHindi
            ? 'पहले मालिक के Google अकाउंट से सत्यापन पूरा करें।'
            : 'Please complete Owner Google Sign-In verification first.',
      });
      return;
    }

    const cleanId = newAdminId.trim();
    const cleanPass = newAdminPass.trim();
    if (!cleanId) {
      setResetFeedback({
        type: 'err',
        text: isUrdu
          ? 'ایڈمن آئی ڈی خالی نہیں ہو سکتی۔'
          : isHindi
            ? 'एडमिन आईडी खाली नहीं हो सकती।'
            : 'Admin ID cannot be empty.',
      });
      return;
    }
    if (cleanPass.length < 6) {
      setResetFeedback({
        type: 'err',
        text: isUrdu
          ? 'نیا ایڈمن پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔'
          : isHindi
            ? 'नया एडमिन पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
            : 'New Admin password must be at least 6 characters long.',
      });
      return;
    }
    if (cleanPass !== confirmAdminPass.trim()) {
      setResetFeedback({
        type: 'err',
        text: isUrdu
          ? 'نیا پاس ورڈ اور تصدیقی پاس ورڈ آپس میں میل نہیں کھاتے۔'
          : isHindi
            ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
            : 'New password and confirmation do not match.',
      });
      return;
    }

    setSavingReset(true);
    try {
      const res = await resetAdminCredentialsAsOwner(cleanId, cleanPass);
      if (res.success) {
        setLoginId(cleanId);
        setNewAdminPass('');
        setConfirmAdminPass('');
        setResetFeedback({
          type: 'ok',
          text: isUrdu
            ? `نئی ایڈمن آئی ڈی (${cleanId}) اور پاس ورڈ محفوظ ہو گئے ہیں اور ایڈمن کنٹرول ان لاک ہو گیا ہے۔ پرانے صدر اور خزانچی اسناد محفوظ ہیں۔`
            : isHindi
              ? `नई एडमिन आईडी (${cleanId}) और पासवर्ड सेव हो गए हैं और एडमिन कंट्रोल अनलॉक हो गया है। पुराने सदर व ख़ज़ांची क्रेडेंशियल सुरक्षित हैं।`
              : `New Admin ID (${cleanId}) and Password saved successfully, and full Admin access is now unlocked. Existing Sadar & Khazanchi credentials remain untouched.`,
        });
      } else {
        setResetFeedback({
          type: 'err',
          text: res.error || 'Could not save Admin credentials.',
        });
      }
    } finally {
      setSavingReset(false);
    }
  };

  const renderOwnerResetBox = () => (
    <div className="rounded-2xl bg-amber-50/75 border border-amber-200 p-4 sm:p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm sm:text-base font-black text-amber-950">
            {isUrdu
              ? 'ایڈمن آئی ڈی / پاس ورڈ سیٹ یا ری سیٹ کریں (مالک کی گوگل تصدیق)'
              : isHindi
                ? 'एडमिन आईडी / पासवर्ड सेट या रीसेट करें (मालिक Google सत्यापन)'
                : 'Set / Reset Admin ID & Password (Owner Google Verification)'}
          </h3>
          <p className="text-xs text-amber-900/90 leading-relaxed">
            {isUrdu
              ? 'صرف مجاز مالک اپنے گوگل اکاؤنٹ سے تصدیق کر کے نئی ایڈمن آئی ڈی اور پاس ورڈ سیٹ کر سکتے ہیں۔ پرانے صدر، خزانچی اور تمام فولڈرز بالکل محفوظ رہیں گے۔'
              : isHindi
                ? 'केवल अधिकृत मालिक अपने Google अकाउंट से सत्यापन करके नई एडमिन आईडी और पासवर्ड सेट कर सकते हैं। पुराने सदर, ख़ज़ांची और सभी फ़ोल्डर सुरक्षित रहेंगे।'
                : 'Only the verified app owner can set or reset Admin credentials via Google Sign-In. All existing Sadar, Khazanchi, and older folders remain completely untouched.'}
          </p>
        </div>
      </div>

      {resetFeedback && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold border flex items-start gap-2 ${
            resetFeedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {resetFeedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <span>{resetFeedback.text}</span>
        </div>
      )}

      {!ownerGoogleVerified || !liveOwnerSignedIn ? (
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={verifyingGoogle}
            onClick={() => void handleVerifyOwnerGoogle()}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            {verifyingGoogle ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-amber-300" />
            )}
            <span>
              {verifyingGoogle
                ? isUrdu
                  ? 'گوگل تصدیق جاری ہے...'
                  : isHindi
                    ? 'Google सत्यापन जारी है...'
                    : 'Verifying Owner Google Account...'
                : isUrdu
                  ? 'مالک کے گوگل اکاؤنٹ سے تصدیق کریں'
                  : isHindi
                    ? 'मालिक के Google अकाउंट से सत्यापित करें'
                    : 'Verify with Owner Google Sign-In'}
            </span>
          </button>
          <p className="text-[11px] font-semibold text-amber-900/80 text-center" dir="ltr">
            Authorized Owner: {PRIMARY_OWNER_EMAIL}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSaveNewAdminCredentials} className="space-y-3.5 pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-black">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              {isUrdu
                ? 'مالک کی گوگل تصدیق مکمل'
                : isHindi
                  ? 'मालिक Google सत्यापित'
                  : 'Owner Google Verified'}
            </span>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-black text-slate-800">
              {isUrdu ? 'نئی ایڈمن آئی ڈی' : isHindi ? 'नई एडमिन आईडी' : 'New Admin ID'}
            </label>
            <input
              type="text"
              dir="ltr"
              required
              value={newAdminId}
              onChange={(e) => setNewAdminId(e.target.value)}
              placeholder="admin"
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-black text-slate-800">
                {isUrdu
                  ? 'نیا ایڈمن پاس ورڈ (کم از کم 6 حروف)'
                  : isHindi
                    ? 'नया एडमिन पासवर्ड (कम से कम 6 अक्षर)'
                    : 'New Admin Password (min 6 chars)'}
              </label>
              <div className="relative" dir="ltr">
                <input
                  type={showNewPass ? 'text' : 'password'}
                  dir="ltr"
                  required
                  minLength={6}
                  value={newAdminPass}
                  onChange={(e) => setNewAdminPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[48px] ps-3.5 pe-14 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((v) => !v)}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-black text-slate-800">
                {isUrdu
                  ? 'نیا پاس ورڈ دوبارہ درج کریں'
                  : isHindi
                    ? 'नया पासवर्ड दोबारा दर्ज करें'
                    : 'Confirm New Password'}
              </label>
              <input
                type={showNewPass ? 'text' : 'password'}
                dir="ltr"
                required
                minLength={6}
                value={confirmAdminPass}
                onChange={(e) => setConfirmAdminPass(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingReset}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {savingReset ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4 text-amber-300" />
            )}
            <span>
              {savingReset
                ? isUrdu
                  ? 'محفوظ کیا جا رہا ہے...'
                  : isHindi
                    ? 'सेव किया जा रहा है...'
                    : 'Saving Admin Credentials...'
                : isUrdu
                  ? 'نئی ایڈمن آئی ڈی اور پاس ورڈ محفوظ کریں'
                  : isHindi
                    ? 'नई एडमिन आईडी व पासवर्ड सेव करें'
                    : 'Save New Admin ID & Password'}
            </span>
          </button>
        </form>
      )}
    </div>
  );

  // Command Center Launchpad Groups (Strictly rendered when Admin is unlocked)
  const financialCards: Array<{
    key: string;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      key: 'jama_masjid',
      label: getFolderTitle('jama_masjid'),
      sub: isUrdu ? 'مکمل آمد و خرچ ایڈٹ' : isHindi ? 'पूर्ण आय-व्यय एडिट' : 'Full Ledger Edit',
      icon: Building2,
      onClick: () => onSelectTab('jama_masjid'),
    },
    {
      key: 'muawineen',
      label: getFolderTitle('muawineen'),
      sub: isUrdu ? 'ممبران اور چندہ ایڈٹ' : isHindi ? 'सदस्य व चंदा एडिट' : 'Members & Pledges',
      icon: HeartHandshake,
      onClick: () => onSelectTab('muawineen'),
    },
    {
      key: 'madrasa_nizamia',
      label: getFolderTitle('madrasa_nizamia'),
      sub: isUrdu ? 'مدرسہ حساب کتاب ایڈٹ' : isHindi ? 'मदरसा हिसाब एडिट' : 'Madrasa Ledger Edit',
      icon: GraduationCap,
      onClick: () => onSelectTab('madrasa_nizamia'),
    },
    {
      key: 'matrix',
      label: isUrdu ? 'ماہانہ چندہ میٹرکس' : isHindi ? 'मासिक चंदा मैट्रिक्स' : 'Monthly Matrix',
      sub: isUrdu ? 'فوری ماہانہ وصولی' : isHindi ? 'त्वरित मासिक संग्रह' : 'Quick Monthly Collect',
      icon: Table2,
      onClick: () => onSelectTab('matrix'),
    },
  ];

  const appControlCards: Array<{
    key: string;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }> = [
    {
      key: 'shopping',
      label: isUrdu ? 'شاپنگ اسٹور و آرڈرز' : isHindi ? 'शॉपिंग स्टोर व ऑर्डर' : 'Shopping Store & Orders',
      sub: isUrdu ? 'پروڈکٹس، قیمتیں اور آرڈرز' : isHindi ? 'उत्पाद, कीमतें व ऑर्डर' : 'Admin Store Control',
      icon: ShoppingBag,
      onClick: () => onSelectTab('shopping'),
    },
    {
      key: 'settings',
      label: isUrdu ? 'مکمل سسٹم سیٹنگز' : isHindi ? 'पूर्ण सिस्टम सेटिंग्स' : 'Full System Settings',
      sub: isUrdu ? 'مسجد پروفائل، اوقات و الرٹس' : isHindi ? 'मस्जिद प्रोफ़ाइल, नमाज़ व अलर्ट' : 'Mosque Profile & Alerts',
      icon: Sliders,
      onClick: () => onSelectTab('settings'),
    },
    {
      key: 'sadar_portal',
      label: isUrdu ? 'صدر سیکیورٹی پورٹل' : isHindi ? 'सदर सिक्योरिटी पोर्टल' : 'Sadar Security Portal',
      sub: isUrdu ? 'خزانچی اسناد و سیٹنگز' : isHindi ? 'ख़ज़ांची आईडी व सेटिंग्स' : 'Credentials & Roles',
      icon: ShieldCheck,
      onClick: onOpenSadar,
    },
    {
      key: 'accounts_audit',
      label: isUrdu ? 'کمیٹی اکاؤنٹس و آڈٹ' : isHindi ? 'कमेटी अकाउंट्स व ऑडिट' : 'Accounts & Audit Logs',
      sub: isUrdu ? 'لاگ ان ہسٹری اور ممبران' : isHindi ? 'लॉगिन हिस्ट्री व सदस्य' : 'Committee Oversight',
      icon: UserCog,
      onClick: onOpenSadarAccounts,
    },
    {
      key: 'community_news',
      label: isUrdu ? 'کمیونٹی نیوز و پوسٹرز' : isHindi ? 'कम्युनिटी न्यूज़ व पोस्टर' : 'Community News & Posters',
      sub: isUrdu ? 'پوسٹس، اعلانات اور موڈریشن' : isHindi ? 'पोस्ट, घोषणाएँ व मॉडरेशन' : 'News & Moderation',
      icon: Newspaper,
      onClick: () => onSelectTab('community_news'),
    },
    {
      key: 'meeting',
      label: isUrdu ? 'ویڈیو میٹنگ (ہوسٹ)' : isHindi ? 'वीडियो मीटिंग (होस्ट)' : 'Video Meetings (Host)',
      sub: isUrdu ? 'میٹنگ شروع اور کنٹرول کریں' : isHindi ? 'मीटिंग शुरू व नियंत्रित करें' : 'Start & Moderate Calls',
      icon: Video,
      onClick: () => onSelectTab('meeting'),
    },
    {
      key: 'calendar',
      label: isUrdu ? 'مسجد کیلنڈر' : isHindi ? 'मस्जिद कैलेंडर' : 'Masjid Calendar',
      sub: isUrdu ? 'اسلامی تاریخ اور پرنٹ' : isHindi ? 'इस्लामी तारीख़ व प्रिंट' : 'Hijri & Printable View',
      icon: CalendarDays,
      onClick: () => onSelectTab('calendar'),
    },
    {
      key: 'hadith',
      label: isUrdu ? 'احادیث و اوقاتِ نماز' : isHindi ? 'अहादीस व नमाज़ समय' : 'Hadith & Prayer Times',
      sub: isUrdu ? 'آڈیو احادیث اور اعلانات' : isHindi ? 'ऑडियो हदीस व घोषणाएँ' : 'Audio & Announcements',
      icon: BookOpenText,
      onClick: () => onSelectTab('hadith'),
    },
    {
      key: 'live_users',
      label: isUrdu ? 'لائیو یوزرز مانیٹر' : isHindi ? 'लाइव यूज़र्स मॉनिटर' : 'Live Users Monitor',
      sub: isUrdu ? 'آن لائن ڈیوائسز دیکھیں' : isHindi ? 'ऑनलाइन डिवाइस देखें' : 'Active Devices',
      icon: Radio,
      onClick: onOpenSadarLiveUsers,
    },
    {
      key: 'account_dashboard',
      label: isUrdu ? 'ایپ لاگ ان اکاؤنٹ' : isHindi ? 'ऐप लॉगिन अकाउंट' : 'App Login Account',
      sub: isUrdu ? 'ای میل اور پاس ورڈ کنٹرول' : isHindi ? 'ईमेल व पासवर्ड कंट्रोल' : 'Email & Password Panel',
      icon: Users,
      onClick: () => onSelectTab('login_more'),
    },
    {
      key: 'export',
      label: isUrdu ? 'ڈیٹا ایکسپورٹ و بیک اپ' : isHindi ? 'डेटा एक्सपोर्ट व बैकअप' : 'Data Export & Backup',
      sub: isUrdu ? 'مکمل ریکارڈ ڈاؤن لوڈ کریں' : isHindi ? 'पूरा रिकॉर्ड डाउनलोड करें' : 'Download Full Ledger',
      icon: Database,
      onClick: onOpenExport,
    },
    {
      key: 'feedback',
      label: isUrdu ? 'فیڈ بیک اور پیغامات' : isHindi ? 'फ़ीडबैक व संदेश' : 'Feedback & Messages',
      sub: isUrdu ? 'صارفین کی تجاویز دیکھیں' : isHindi ? 'उपयोगकर्ता सुझाव देखें' : 'Review Submissions',
      icon: MessageSquareHeart,
      onClick: onOpenFeedback,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-2 sm:py-4 space-y-5">
      {/* Main Admin Master Portal Card */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {/* Institutional Emerald & Gold Masthead */}
        <div className="bg-emerald-950 text-white px-5 sm:px-7 py-6 border-b-2 border-amber-500/45">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/45 text-amber-300 flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black text-amber-300 tracking-wide">
                  {isUrdu
                    ? 'مکمل ایپلیکیشن کنٹرول فولڈر'
                    : isHindi
                      ? 'संपूर्ण एप्लिकेशन कंट्रोल फ़ोल्डर'
                      : 'Full Application Control Folder'}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5 leading-snug">
                  {isUrdu
                    ? 'ایڈمن ماسٹر پورٹل'
                    : isHindi
                      ? 'एडमिन मास्टर पोर्टल'
                      : 'Admin Master Portal'}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/85 mt-1">
                  {isAdminRole
                    ? isUrdu
                      ? `ایڈمن سیشن فعال ہے (${activeAdminId}) — آپ پوری ایپلیکیشن میں کہیں بھی تبدیلی کر سکتے ہیں۔`
                      : isHindi
                        ? `एडमिन सत्र सक्रिय है (${activeAdminId}) — आप पूरे एप्लिकेशन में कहीं भी बदलाव कर सकते हैं।`
                        : `Admin session active (${activeAdminId}) — unrestricted access across all folders and settings.`
                    : isUrdu
                      ? 'ایڈمن آئی ڈی اور پاس ورڈ سے لاگ ان کریں، یا مالک کے گوگل اکاؤنٹ سے نیا ایڈمن پاس ورڈ سیٹ کریں۔'
                      : isHindi
                        ? 'एडमिन आईडी और पासवर्ड से लॉगिन करें, या मालिक के Google अकाउंट से नया एडमिन पासवर्ड सेट करें।'
                        : 'Sign in with your Admin ID & Password, or verify with Owner Google Sign-In to set or reset it.'}
                </p>
              </div>
            </div>

            {isAdminRole && (
              <button
                type="button"
                onClick={() => {
                  lockModuleSession();
                  setLoginFeedback(null);
                  setShowResetPanel(false);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400/20 hover:bg-rose-600 border border-amber-300/40 hover:border-rose-500 text-amber-100 hover:text-white text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Lock className="w-4 h-4 shrink-0" />
                <span>
                  {isUrdu
                    ? 'ایڈمن سیشن لاک کریں'
                    : isHindi
                      ? 'एडमिन सत्र लॉक करें'
                      : 'Lock Admin Session'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 space-y-6">
          {!isAdminRole ? (
            <>
              {/* Admin Login Form */}
              <form onSubmit={handleAdminSignIn} className="space-y-4">
                <div className="flex items-center gap-2 text-slate-900">
                  <KeyRound className="w-5 h-5 text-emerald-800 shrink-0" />
                  <h3 className="text-base font-black">
                    {isUrdu
                      ? 'ایڈمن آئی ڈی اور پاس ورڈ لاگ ان'
                      : isHindi
                        ? 'एडमिन आईडी व पासवर्ड लॉगिन'
                        : 'Admin ID & Password Sign In'}
                  </h3>
                </div>

                {loginFeedback && (
                  <div
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-bold border flex items-start gap-2.5 ${
                      loginFeedback.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    {loginFeedback.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <span>{loginFeedback.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="block text-xs sm:text-sm font-black text-slate-800">
                      {isUrdu ? 'ایڈمن آئی ڈی' : isHindi ? 'एडमिन आईडी' : 'Admin ID'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      required
                      autoComplete="username"
                      value={loginId}
                      onChange={(e) => setLoginId(e.target.value)}
                      placeholder="admin"
                      className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm sm:text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs sm:text-sm font-black text-slate-800">
                      {isUrdu ? 'ایڈمن پاس ورڈ' : isHindi ? 'एडमिन पासवर्ड' : 'Admin Password'}
                    </label>
                    <div className="relative" dir="ltr">
                      <input
                        type={showLoginPass ? 'text' : 'password'}
                        dir="ltr"
                        required
                        autoComplete="current-password"
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        placeholder="••••••••"
                        className="w-full min-h-[48px] ps-4 pe-14 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm sm:text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass((s) => !s)}
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginSubmitting}
                  className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  {loginSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Crown className="w-5 h-5 text-amber-300" />
                  )}
                  <span>
                    {loginSubmitting
                      ? isUrdu
                        ? 'تصدیق جاری ہے...'
                        : isHindi
                          ? 'सत्यापन जारी है...'
                          : 'Verifying Admin Credentials...'
                      : isUrdu
                        ? 'ایڈمن کنٹرول ان لاک کریں'
                        : isHindi
                          ? 'एडमिन कंट्रोल अनलॉक करें'
                          : 'Unlock Full Admin Control'}
                  </span>
                </button>
              </form>

              <div className="border-t border-slate-200 pt-5">
                {renderOwnerResetBox()}
              </div>
            </>
          ) : (
            <>
              {/* Unlocked Admin Full-Application Command Center */}
              {resetFeedback && (
                <div
                  className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-bold border flex items-start gap-2.5 ${
                    resetFeedback.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {resetFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <span>{resetFeedback.text}</span>
                </div>
              )}

              {/* Section 1: Financial Ledgers */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {isUrdu
                      ? 'مالیاتی کھاتے (مکمل ایڈٹ اختیار)'
                      : isHindi
                        ? 'वित्तीय खाते (पूर्ण एडिट अधिकार)'
                        : 'Financial Ledgers (Full Edit Access)'}
                  </h3>
                  <span className="text-xs font-bold text-emerald-800">
                    {isUrdu ? 'تمام فولڈر ان لاک' : isHindi ? 'सभी फ़ोल्डर अनलॉक' : 'All Unlocked'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {financialCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.key}
                        type="button"
                        onClick={card.onClick}
                        className="min-h-[88px] p-4 rounded-2xl bg-emerald-50/75 hover:bg-emerald-100/80 border border-emerald-200 text-start transition-colors cursor-pointer space-y-2"
                      >
                        <div className="w-9 h-9 rounded-xl bg-emerald-900 text-amber-300 flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-emerald-950 leading-snug">
                            {card.label}
                          </p>
                          <p className="text-[11px] font-semibold text-emerald-800/80 mt-0.5">
                            {card.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Entire Application Control Modules */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <h3 className="text-sm sm:text-base font-black text-slate-900">
                  {isUrdu
                    ? 'پوری ایپلیکیشن کے تمام سیکشنز اور کنٹرول'
                    : isHindi
                      ? 'पूरे एप्लिकेशन के सभी सेक्शन और कंट्रोल'
                      : 'All Application Modules & System Controls'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {appControlCards.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.key}
                        type="button"
                        onClick={card.onClick}
                        className="min-h-[74px] p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-start transition-colors cursor-pointer flex items-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-emerald-900 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-black text-slate-900 truncate leading-snug">
                            {card.label}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {card.sub}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: Collapsible Update Admin ID & Password (Owner Google Verified) */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetPanel((v) => !v);
                    setResetFeedback(null);
                  }}
                  aria-expanded={showResetPanel}
                  className="w-full sm:w-auto min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    {showResetPanel
                      ? isUrdu
                        ? 'ایڈمن پاس ورڈ اپڈیٹ پینل بند کریں'
                        : isHindi
                          ? 'एडमिन पासवर्ड अपडेट पैनल बंद करें'
                          : 'Hide Admin ID & Password Update'
                      : isUrdu
                        ? 'ایڈمن آئی ڈی اور پاس ورڈ تبدیل / ری سیٹ کریں'
                        : isHindi
                          ? 'एडमिन आईडी व पासवर्ड बदलें / रीसेट करें'
                          : 'Change / Reset Admin ID & Password'}
                  </span>
                </button>

                {showResetPanel && renderOwnerResetBox()}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
