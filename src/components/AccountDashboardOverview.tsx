import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AtSign,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { FolderType } from '../types';
import { TabType } from './Navigation';
import { auth } from '../lib/firebase';
import {
  getPasswordResetChecklist,
  getResetCooldownSeconds,
  sendHardenedPasswordReset,
} from '../lib/passwordResetHelper';
import {
  AuthProviderInfo,
  getCurrentAuthProviderInfo,
  getEmailUpdateChecklist,
  getEmailUpdateCooldownSeconds,
  instantUpdateLoginEmailAndPassword,
  refreshUpdatedAuthEmail,
  sendHardenedEmailUpdate,
  updateSignedInAccountPassword,
} from '../lib/emailUpdateHelper';
import {
  maskEmailAddress,
  sanitizeInstitutionalLabel,
} from '../lib/privacySanitizer';

interface AccountDashboardOverviewProps {
  onSelectTab: (tab: TabType) => void;
  onOpenEntityRegistration: () => void;
  onRequestOfficerUnlock?: () => void;
  onLogout: () => void;
}

type ResetMode = 'in_app' | 'email_link';
type ActiveAccountPanel = 'none' | 'password' | 'email';

/**
 * Signed-In Account & Role Dashboard Overview.
 * - Zero personal admin names exposed anywhere.
 * - Shows Read-Only default status on Email login and Lock control when Khazanchi/Sadar/Admin is unlocked.
 * - Locks Email Update, Password Reset & Org Code strictly behind Sadar/Admin unlock so shared readers
 *   cannot modify the community login credentials.
 */
export const AccountDashboardOverview: React.FC<AccountDashboardOverviewProps> = ({
  onSelectTab,
  onOpenEntityRegistration,
  onRequestOfficerUnlock,
  onLogout,
}) => {
  const {
    language,
    currentUser,
    currentMember,
    activeOrg,
    activeTenant,
    mosqueProfile,
    activeRoleLabel,
    isSharedCommunityAccount,
    rbacTier,
    moduleUnlock,
    lockModuleSession,
    canViewFolder,
    canEditFolder,
    canManageCredentials,
    getFolderTitle,
  } = useMosque();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [activePanel, setActivePanel] = useState<ActiveAccountPanel>('none');
  const [resetMode, setResetMode] = useState<ResetMode>('in_app');

  // Direct In-App Password Change State
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showCurrentPass, setShowCurrentPass] = useState<boolean>(false);
  const [showNewPass, setShowNewPass] = useState<boolean>(false);
  const [updatingDirect, setUpdatingDirect] = useState<boolean>(false);
  const [directFeedback, setDirectFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Email Reset Link State
  const [liveAuthEmail, setLiveAuthEmail] = useState<string>('');
  const accountEmail = (
    liveAuthEmail ||
    auth.currentUser?.email ||
    currentUser?.email ||
    currentMember?.email ||
    ''
  )
    .trim()
    .toLowerCase();
  const [authProviderInfo, setAuthProviderInfo] = useState<AuthProviderInfo>(() =>
    getCurrentAuthProviderInfo()
  );
  const refreshProviderInfo = () => setAuthProviderInfo(getCurrentAuthProviderInfo());
  const isGoogleOnlyAccount =
    authProviderInfo.hasGoogleProvider && !authProviderInfo.hasPasswordProvider;
  // Personal signed-in accounts can always manage their own Login Email & Password (re-auth protected);
  // Shared community account (jamamasjiddaharpur@gmail.com) remains strictly locked unless Sadar/Admin unlocks.
  const canEditOwnAccount = Boolean(
    (auth.currentUser || currentUser) && (!isSharedCommunityAccount || canManageCredentials)
  );

  const [resetEmailInput, setResetEmailInput] = useState<string>(accountEmail);
  const [sendingEmailLink, setSendingEmailLink] = useState<boolean>(false);
  const [emailCooldown, setEmailCooldown] = useState<number>(0);
  const [emailFeedback, setEmailFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    showDiag?: boolean;
  } | null>(null);

  // Update Email State (Default: Instant In-App Email+Password Update — No Gmail Link Needed; Optional: Gmail Verification Link)
  const [emailUpdateMode, setEmailUpdateMode] = useState<'instant' | 'gmail_link'>('instant');
  const [emailCurrentPassword, setEmailCurrentPassword] = useState<string>('');
  const [showEmailCurrentPass, setShowEmailCurrentPass] = useState<boolean>(false);
  const [newEmailAddress, setNewEmailAddress] = useState<string>('');
  const [confirmNewEmailAddress, setConfirmNewEmailAddress] = useState<string>('');
  const [instantNewPassword, setInstantNewPassword] = useState<string>('');
  const [instantConfirmPassword, setInstantConfirmPassword] = useState<string>('');
  const [showInstantNewPass, setShowInstantNewPass] = useState<boolean>(false);
  const [updatingEmail, setUpdatingEmail] = useState<boolean>(false);
  const [emailPendingTarget, setEmailPendingTarget] = useState<string>('');
  const [emailUpdateCooldown, setEmailUpdateCooldown] = useState<number>(0);
  const [refreshingEmail, setRefreshingEmail] = useState<boolean>(false);
  const [updateEmailFeedback, setUpdateEmailFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    showDiag?: boolean;
  } | null>(null);

  useEffect(() => {
    if (accountEmail && !resetEmailInput) {
      setResetEmailInput(accountEmail);
    }
  }, [accountEmail, resetEmailInput]);

  useEffect(() => {
    if (activePanel !== 'password' || resetMode !== 'email_link') return;
    const target = (resetEmailInput || accountEmail).trim().toLowerCase();
    const tick = () => setEmailCooldown(getResetCooldownSeconds(target));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [activePanel, resetMode, resetEmailInput, accountEmail]);

  useEffect(() => {
    if (activePanel !== 'email') return;
    const target = (emailPendingTarget || newEmailAddress).trim().toLowerCase();
    if (!target) {
      setEmailUpdateCooldown(0);
      return;
    }
    const tick = () => setEmailUpdateCooldown(getEmailUpdateCooldownSeconds(target));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [activePanel, emailPendingTarget, newEmailAddress]);

  useEffect(() => {
    refreshProviderInfo();
  }, [currentUser, liveAuthEmail, activePanel]);

  // Immediately collapse sensitive credential panels when shared community account locks back to Read-Only
  useEffect(() => {
    if (!canEditOwnAccount && activePanel !== 'none') {
      setActivePanel('none');
      setDirectFeedback(null);
      setEmailFeedback(null);
      setUpdateEmailFeedback(null);
    }
  }, [canEditOwnAccount, activePanel]);

  const entityTitle =
    (isUrdu
      ? activeOrg?.nameUrdu || activeTenant?.nameUrdu
      : isHindi
        ? activeOrg?.nameHindi || activeTenant?.nameHindi
        : activeOrg?.nameEnglish || activeTenant?.nameEnglish) ||
    activeOrg?.nameEnglish ||
    activeTenant?.nameEnglish ||
    'Masjid Financial System';

  const orgCode = activeOrg?.orgCode || activeTenant?.code || '';

  // Strictly institutional subtitle — never surfaces personal admin names
  const safeMemberLabel = sanitizeInstitutionalLabel(currentMember?.displayName, '');
  const maskedAccountEmail = accountEmail ? maskEmailAddress(accountEmail) : '';
  const accountSubtitle = [safeMemberLabel, maskedAccountEmail].filter(Boolean).join(' · ');

  const handleCopyCode = async () => {
    if (!orgCode) return;
    try {
      await navigator.clipboard.writeText(orgCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard fallback ignored inside iframe
    }
  };

  const handleDirectPasswordChange = async (
    e: React.FormEvent,
    preferGoogleReauth = false
  ) => {
    e.preventDefault();
    if (!canEditOwnAccount) return;
    setDirectFeedback(null);
    setUpdatingDirect(true);
    try {
      const res = await updateSignedInAccountPassword({
        currentPassword,
        newPassword,
        confirmPassword,
        language,
        preferGoogleReauth: preferGoogleReauth || isGoogleOnlyAccount,
      });
      if (res.ok) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        refreshProviderInfo();
        setDirectFeedback({ type: 'ok', text: res.message });
      } else {
        setDirectFeedback({ type: 'err', text: res.message });
      }
    } finally {
      setUpdatingDirect(false);
    }
  };

  const handleSendResetEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditOwnAccount) return;
    setEmailFeedback(null);
    const targetEmail = (resetEmailInput || accountEmail).trim().toLowerCase();
    setSendingEmailLink(true);
    try {
      const res = await sendHardenedPasswordReset(targetEmail, language);
      if (res.ok) {
        setEmailCooldown(getResetCooldownSeconds(targetEmail));
        setEmailFeedback({
          type: 'ok',
          text: res.message,
          showDiag: true,
        });
      } else {
        setEmailFeedback({
          type: 'err',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      }
    } finally {
      setSendingEmailLink(false);
    }
  };

  const handleInstantEmailAndPasswordUpdate = async (
    e: React.FormEvent,
    preferGoogleReauth = false
  ) => {
    e.preventDefault();
    if (!canEditOwnAccount) return;
    setUpdateEmailFeedback(null);
    setUpdatingEmail(true);
    try {
      const targetEmail = newEmailAddress.trim().toLowerCase();
      const targetConfirm = confirmNewEmailAddress.trim().toLowerCase();
      const res = await instantUpdateLoginEmailAndPassword({
        currentPassword: emailCurrentPassword,
        newEmail: targetEmail,
        confirmNewEmail: targetConfirm,
        newPassword: instantNewPassword,
        confirmNewPassword: instantConfirmPassword,
        language,
        isSharedCommunityAccount,
        mosqueId: activeOrg?.legacyMosqueId || mosqueProfile?.mosqueId || activeTenant?.id,
        orgId: activeOrg?.orgId || mosqueProfile?.mosqueId,
        preferGoogleReauth: preferGoogleReauth || isGoogleOnlyAccount,
      });
      if (res.ok) {
        setEmailCurrentPassword('');
        setInstantNewPassword('');
        setInstantConfirmPassword('');
        if (res.updatedEmail) {
          setLiveAuthEmail(res.updatedEmail);
          setResetEmailInput(res.updatedEmail);
          setNewEmailAddress('');
          setConfirmNewEmailAddress('');
          setEmailPendingTarget('');
        } else if (res.pendingVerificationEmail) {
          setEmailPendingTarget(res.pendingVerificationEmail);
          setEmailUpdateCooldown(getEmailUpdateCooldownSeconds(res.pendingVerificationEmail));
        }
        refreshProviderInfo();
        setUpdateEmailFeedback({
          type: 'ok',
          text: res.message,
          showDiag: Boolean(res.pendingVerificationEmail),
        });
      } else {
        setUpdateEmailFeedback({
          type: 'err',
          text: res.message,
          showDiag: false,
        });
      }
    } finally {
      setUpdatingEmail(false);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent, preferGoogleReauth = false) => {
    e.preventDefault();
    if (!canEditOwnAccount) return;
    setUpdateEmailFeedback(null);
    setUpdatingEmail(true);
    try {
      const targetEmail = newEmailAddress.trim().toLowerCase() || emailPendingTarget;
      const targetConfirm = confirmNewEmailAddress.trim().toLowerCase() || emailPendingTarget;
      const res = await sendHardenedEmailUpdate({
        currentPassword: emailCurrentPassword,
        newEmail: targetEmail,
        confirmNewEmail: targetConfirm,
        language,
        preferGoogleReauth: preferGoogleReauth || isGoogleOnlyAccount,
      });
      if (res.ok) {
        const sentTo = res.sentToEmail || targetEmail;
        setEmailPendingTarget(sentTo);
        setEmailUpdateCooldown(getEmailUpdateCooldownSeconds(sentTo));
        setEmailCurrentPassword('');
        setNewEmailAddress(sentTo);
        setConfirmNewEmailAddress(sentTo);
        setUpdateEmailFeedback({
          type: 'ok',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      } else {
        if (res.sentToEmail) {
          setEmailPendingTarget(res.sentToEmail);
          setEmailUpdateCooldown(getEmailUpdateCooldownSeconds(res.sentToEmail));
        }
        setUpdateEmailFeedback({
          type: 'err',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      }
    } finally {
      setUpdatingEmail(false);
    }
  };

  const handleRefreshUpdatedEmail = async () => {
    setRefreshingEmail(true);
    try {
      const res = await refreshUpdatedAuthEmail(
        emailPendingTarget || newEmailAddress,
        language,
        activeOrg?.orgId
      );
      if (res.currentEmail) {
        setLiveAuthEmail(res.currentEmail);
      }
      refreshProviderInfo();
      setUpdateEmailFeedback({
        type: res.updated ? 'ok' : 'err',
        text: res.message,
        showDiag: !res.updated,
      });
      if (res.updated) {
        setEmailPendingTarget('');
        setNewEmailAddress('');
        setConfirmNewEmailAddress('');
      }
    } finally {
      setRefreshingEmail(false);
    }
  };

  const groups: Array<{
    tab: TabType;
    folder: FolderType;
    label: string;
    icon: React.FC<{ className?: string }>;
    visible: boolean;
  }> = [
    {
      tab: 'jama_masjid',
      folder: 'jama_masjid',
      label: getFolderTitle('jama_masjid'),
      icon: Building2,
      visible: true,
    },
    {
      tab: 'muawineen',
      folder: 'muawineen',
      label: getFolderTitle('muawineen'),
      icon: HeartHandshake,
      visible: canViewFolder('muawineen'),
    },
    {
      tab: 'madrasa_nizamia',
      folder: 'madrasa_nizamia',
      label: getFolderTitle('madrasa_nizamia'),
      icon: GraduationCap,
      visible: canViewFolder('madrasa_nizamia'),
    },
  ];

  const isSadarOrAdmin = rbacTier === 'sadar' || rbacTier === 'admin';
  const resetChecklist = getPasswordResetChecklist(language);
  const emailUpdateChecklist = getEmailUpdateChecklist(language);

  return (
    <div className="max-w-2xl mx-auto py-2 sm:py-4 space-y-5">
      {/* Main Signed-In Entity & Role Card */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="bg-emerald-950 text-white px-6 py-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
                {isSadarOrAdmin ? (
                  <Crown className="w-6 h-6 text-amber-300" />
                ) : (
                  <ShieldCheck className="w-6 h-6 text-emerald-300" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-300">
                  {activeRoleLabel}
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5 leading-snug truncate">
                  {entityTitle}
                </h2>
                {accountSubtitle && (
                  <p className="text-xs text-emerald-100/85 mt-1 truncate font-mono" dir="ltr">
                    {accountSubtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {moduleUnlock && (
                <button
                  type="button"
                  onClick={() => lockModuleSession()}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>{isUrdu ? 'صرف مطالعہ لاک' : isHindi ? 'रीड-ओनली लॉक' : 'Lock Session'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-rose-600 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>{isUrdu ? 'سائن آؤٹ' : isHindi ? 'साइन आउट' : 'Sign Out'}</span>
              </button>
            </div>
          </div>

          {/* Isolated Entity Invite Code Bar (Strictly visible to unlocked Sadar / Admin only) */}
          {orgCode && canManageCredentials && (
            <div className="pt-3 border-t border-emerald-800/80 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-emerald-200">
                <span>
                  {isUrdu
                    ? 'آپ کے ادارے کا علیحدہ آرگ کوڈ (خزانچی جوائن کرنے کے لیے):'
                    : isHindi
                      ? 'आपकी संस्था का पृथक ऑर्ग कोड (ख़ज़ांची जोड़ने के लिए):'
                      : 'Isolated Entity Org Code (share with your Treasurers):'}
                </span>
                <span className="ms-2 font-mono font-black text-white tracking-wider tabular-nums">
                  {orgCode}
                </span>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                className="min-h-[38px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>{isUrdu ? 'کاپی ہو گیا' : isHindi ? 'कॉपी हुआ' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'کوڈ کاپی کریں' : isHindi ? 'कोड कॉपी करें' : 'Copy Code'}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Group Access Matrix (Direct One-Tap Dashboard Navigation) */}
        <div className="p-5 sm:p-6 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900">
                {isUrdu
                  ? 'آپ کے مجاز مالیاتی گروپس'
                  : isHindi
                    ? 'आपके अधिकृत वित्तीय ग्रुप'
                    : 'Your Financial Dashboard Groups'}
              </h3>
              <span className="text-xs text-slate-500">
                {isUrdu
                  ? 'براہِ راست ڈیش بورڈ'
                  : isHindi
                    ? 'सीधा डैशबोर्ड प्रवेश'
                    : 'Direct Access'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {groups
                .filter((g) => g.visible)
                .map((g) => {
                  const Icon = g.icon;
                  const editable = canEditFolder(g.folder);
                  return (
                    <button
                      key={g.tab}
                      type="button"
                      onClick={() => onSelectTab(g.tab)}
                      className={`min-h-[84px] p-4 rounded-2xl border text-start transition-colors cursor-pointer space-y-2.5 ${
                        editable
                          ? 'bg-emerald-50/70 hover:bg-emerald-100/70 border-emerald-200 text-emerald-950'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon
                          className={`w-5 h-5 ${
                            editable ? 'text-emerald-800' : 'text-slate-500'
                          }`}
                        />
                        <span
                          className={`text-xs font-black flex items-center gap-1 ${
                            editable ? 'text-emerald-800' : 'text-slate-500'
                          }`}
                        >
                          {editable ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'ایڈٹ' : isHindi ? 'एडिट' : 'Edit'}</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'مطالعہ' : isHindi ? 'केवल देखें' : 'Read-Only'}</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-sm font-black leading-snug">{g.label}</p>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Account Controls, Email Update & Password Reset (Locked unless Sadar or Admin unlocks) */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-black text-slate-900">
              {isUrdu
                ? 'اکاؤنٹ کنٹرول، ای میل اپڈیٹ اور پاس ورڈ ری سیٹ'
                : isHindi
                  ? 'अकाउंट कंट्रोल, ईमेल अपडेट व पासवर्ड रीसेट'
                  : 'Account Controls, Email Update & Password Reset'}
            </h3>

            {!canEditOwnAccount ? (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 sm:p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-black text-amber-950">
                      {isSharedCommunityAccount
                        ? isUrdu
                          ? 'مشترکہ کمیونٹی اکاؤنٹ — صرف مطالعہ (Read-Only) محفوظ موڈ'
                          : isHindi
                            ? 'साझा कम्युनिटी अकाउंट — केवल पढ़ने के लिए (Read-Only) सुरक्षित'
                            : 'Shared Community Account — Protected Read-Only Mode'
                        : isUrdu
                          ? 'صرف مطالعہ موڈ — ای میل اور پاس ورڈ تبدیلی لاک ہے'
                          : isHindi
                            ? 'रीड-ओनली मोड — ईमेल और पासवर्ड बदलाव लॉक हैं'
                            : 'Read-Only Mode — Email & Password Controls Locked'}
                    </p>
                    <p className="text-xs text-amber-900/90 leading-relaxed">
                      {isUrdu
                        ? 'اس لاگ ان سے صرف مسجد، معاونین اور مدرسہ کی تفصیلات پڑھی جا سکتی ہیں۔ ای میل، پاس ورڈ یا کسی بھی ریکارڈ میں تبدیلی کے لیے صدر یا ایڈمن کی آئی ڈی و پاس ورڈ سے ان لاک کرنا ضروری ہے۔'
                        : isHindi
                          ? 'इस लॉगिन से केवल मस्जिद, मुआविनीन और मदरसा का विवरण पढ़ा जा सकता है। ईमेल, पासवर्ड या किसी भी रिकॉर्ड में बदलाव के लिए सदर या एडमिन की आईडी व पासवर्ड से अनलॉक करना आवश्यक है।'
                          : 'This login provides Read-Only access only. Changing the login email, password, or any records requires unlocking with Sadar or Admin Role ID & Password.'}
                    </p>
                  </div>
                </div>

                {onRequestOfficerUnlock && (
                  <button
                    type="button"
                    onClick={onRequestOfficerUnlock}
                    className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>
                      {isUrdu
                        ? 'صدر / ایڈمن آئی ڈی سے ان لاک کریں'
                        : isHindi
                          ? 'सदर / एडमिन आईडी से अनलॉक करें'
                          : 'Unlock as Sadar / Admin'}
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActivePanel((prev) => (prev === 'password' ? 'none' : 'password'));
                      setDirectFeedback(null);
                      setEmailFeedback(null);
                      refreshProviderInfo();
                    }}
                    aria-expanded={activePanel === 'password'}
                    className={`min-h-[48px] px-4 py-3 rounded-2xl border text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      activePanel === 'password'
                        ? 'bg-emerald-950 border-emerald-950 text-white'
                        : 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950'
                    }`}
                  >
                    <KeyRound
                      className={`w-4 h-4 shrink-0 ${
                        activePanel === 'password' ? 'text-amber-300' : 'text-amber-700'
                      }`}
                    />
                    <span className="truncate">
                      {isUrdu
                        ? 'پاس ورڈ ری سیٹ / تبدیل کریں'
                        : isHindi
                          ? 'पासवर्ड रीसेट / बदलें'
                          : 'Reset / Change Password'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActivePanel((prev) => (prev === 'email' ? 'none' : 'email'));
                      setUpdateEmailFeedback(null);
                      refreshProviderInfo();
                    }}
                    aria-expanded={activePanel === 'email'}
                    className={`min-h-[48px] px-4 py-3 rounded-2xl border text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      activePanel === 'email'
                        ? 'bg-emerald-950 border-emerald-950 text-white'
                        : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-950'
                    }`}
                  >
                    <AtSign
                      className={`w-4 h-4 shrink-0 ${
                        activePanel === 'email' ? 'text-emerald-300' : 'text-emerald-700'
                      }`}
                    />
                    <span className="truncate">
                      {isUrdu
                        ? 'ای میل تبدیل / اپڈیٹ کریں'
                        : isHindi
                          ? 'ईमेल बदलें / अपडेट करें'
                          : 'Update Email Address'}
                    </span>
                  </button>

                  {canManageCredentials && (
                    <button
                      type="button"
                      onClick={() => onSelectTab('app_settings')}
                      className="sm:col-span-2 min-h-[48px] px-4 py-3 rounded-2xl bg-emerald-900 hover:bg-emerald-800 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <UserCog className="w-4 h-4 text-amber-300 shrink-0" />
                      <span className="truncate">
                        {isUrdu
                          ? 'ممبران اور خزانچی گروپ مقرر کریں'
                          : isHindi
                            ? 'सदस्य व ख़ज़ांची ग्रुप नियुक्त करें'
                            : 'Assign Treasurers & Groups'}
                      </span>
                    </button>
                  )}
                </div>

                {/* Dual-Mode Password Reset Panel (Direct In-App Change + Firebase Email Reset Link) */}
                {activePanel === 'password' && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Lock className="w-4 h-4 text-emerald-800 shrink-0" />
                    <h4 className="text-sm font-black">
                      {isUrdu
                        ? 'اپنا پاس ورڈ ری سیٹ یا تبدیل کریں'
                        : isHindi
                          ? 'अपना पासवर्ड रीसेट या बदलें'
                          : 'Reset or Change Your Password'}
                    </h4>
                  </div>

                  {/* Mode Switcher */}
                  <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode('in_app');
                        setDirectFeedback(null);
                        setEmailFeedback(null);
                      }}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap ${
                        resetMode === 'in_app'
                          ? 'bg-emerald-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isUrdu
                        ? 'براہِ راست تبدیلی'
                        : isHindi
                          ? 'सीधे बदलें'
                          : 'Change In-App'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetMode('email_link');
                        setDirectFeedback(null);
                        setEmailFeedback(null);
                      }}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap ${
                        resetMode === 'email_link'
                          ? 'bg-emerald-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isUrdu
                        ? 'ای میل ری سیٹ لنک'
                        : isHindi
                          ? 'ईमेल रीसेट लिंक'
                          : 'Email Reset Link'}
                    </button>
                  </div>
                </div>

                {resetMode === 'in_app' ? (
                  <form onSubmit={(e) => void handleDirectPasswordChange(e, false)} className="space-y-3.5">
                    {directFeedback && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border flex items-start gap-2 ${
                          directFeedback.type === 'ok'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        {directFeedback.type === 'ok' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <span>{directFeedback.text}</span>
                      </div>
                    )}

                    {isGoogleOnlyAccount ? (
                      <div className="rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs font-semibold text-blue-950">
                        {isUrdu
                          ? 'آپ Google اکاؤنٹ سے لاگ ان ہیں (پرانے پاس ورڈ کی ضرورت نہیں)۔ نیچے نیا پاس ورڈ لکھیں اور بٹن دبانے پر Google پاپ اپ سے تصدیق ہو کر پاس ورڈ فوراً سیٹ ہو جائے گا۔'
                          : isHindi
                            ? 'आप Google अकाउंट से लॉगिन हैं (पुराने पासवर्ड की आवश्यकता नहीं है)। नीचे नया पासवर्ड लिखें और बटन दबाने पर Google पॉप-अप से सत्यापन होकर पासवर्ड तुरंत सेट हो जाएगा।'
                            : 'You are signed in with Google (no current password needed). Enter a new password below and confirm via the Google popup to set your login password immediately.'}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu
                            ? 'موجودہ پاس ورڈ *'
                            : isHindi
                              ? 'वर्तमान पासवर्ड *'
                              : 'Current Password *'}
                        </label>
                        <div className="relative" dir="ltr">
                          <input
                            type={showCurrentPass ? 'text' : 'password'}
                            required={!authProviderInfo.hasGoogleProvider}
                            dir="ltr"
                            autoComplete="current-password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[44px] ps-3.5 pe-14 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPass((v) => !v)}
                            aria-label={showCurrentPass ? 'Hide password' : 'Show password'}
                            className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu
                            ? 'نیا پاس ورڈ (کم از کم 6 حروف) *'
                            : isHindi
                              ? 'नया पासवर्ड (कम से कम 6 अक्षर) *'
                              : 'New Password (min 6 chars) *'}
                        </label>
                        <div className="relative" dir="ltr">
                          <input
                            type={showNewPass ? 'text' : 'password'}
                            required
                            minLength={6}
                            dir="ltr"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[44px] ps-3.5 pe-14 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPass((v) => !v)}
                            aria-label={showNewPass ? 'Hide password' : 'Show password'}
                            className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu
                            ? 'نئے پاس ورڈ کی تصدیق *'
                            : isHindi
                              ? 'नए पासवर्ड की पुष्टि *'
                              : 'Confirm New Password *'}
                        </label>
                        <input
                          type={showNewPass ? 'text' : 'password'}
                          required
                          minLength={6}
                          dir="ltr"
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={updatingDirect}
                        className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        {updatingDirect ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <KeyRound className="w-4 h-4 text-amber-300" />
                        )}
                        <span>
                          {updatingDirect
                            ? isUrdu
                              ? 'پاس ورڈ تبدیل ہو رہا ہے...'
                              : isHindi
                                ? 'पासवर्ड बदला जा रहा है...'
                                : 'Updating Password...'
                            : isGoogleOnlyAccount
                              ? isUrdu
                                ? 'Google سے تصدیق کر کے پاس ورڈ سیٹ کریں'
                                : isHindi
                                  ? 'Google से सत्यापित करके पासवर्ड सेट करें'
                                  : 'Verify with Google & Set Password'
                              : isUrdu
                                ? 'نیا پاس ورڈ محفوظ کریں'
                                : isHindi
                                  ? 'नया पासवर्ड सहेजें'
                                  : 'Update Password Now'}
                        </span>
                      </button>

                      {authProviderInfo.hasGoogleProvider && authProviderInfo.hasPasswordProvider && (
                        <button
                          type="button"
                          disabled={updatingDirect}
                          onClick={(e) => void handleDirectPasswordChange(e, true)}
                          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 border border-slate-300 text-slate-800 text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          {isUrdu
                            ? 'Google سے تصدیق کریں'
                            : isHindi
                              ? 'Google से सत्यापित करें'
                              : 'Verify with Google'}
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleSendResetEmail} className="space-y-3.5">
                    {emailFeedback && (
                      <div className="space-y-2">
                        <div
                          className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border flex items-start gap-2 ${
                            emailFeedback.type === 'ok'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-rose-50 border-rose-200 text-rose-800'
                          }`}
                        >
                          {emailFeedback.type === 'ok' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          )}
                          <span>{emailFeedback.text}</span>
                        </div>
                        {emailFeedback.showDiag && (
                          <ul className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-1.5 text-[11px] text-amber-950 list-disc ps-5">
                            {resetChecklist.map((item) => (
                              <li key={item.id}>
                                <span className="font-black">{item.title}:</span> {item.detail}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-700">
                        {isUrdu
                          ? 'پاس ورڈ ری سیٹ لنک کے لیے رجسٹرڈ ای میل درج کریں *'
                          : isHindi
                            ? 'पासवर्ड रीसेट लिंक के लिए पंजीकृत ईमेल दर्ज करें *'
                            : 'Registered Email Address for Reset Link *'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          required
                          dir="ltr"
                          value={resetEmailInput}
                          onChange={(e) => setResetEmailInput(e.target.value)}
                          placeholder="account@example.com"
                          className="w-full min-h-[44px] ps-10 pe-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={sendingEmailLink || emailCooldown > 0}
                      className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
                    >
                      {sendingEmailLink ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : emailCooldown > 0 ? (
                        <Clock className="w-4 h-4 text-amber-300" />
                      ) : (
                        <Mail className="w-4 h-4 text-amber-300" />
                      )}
                      <span>
                        {emailCooldown > 0
                          ? isUrdu
                            ? `دوبارہ بھیجنے کے لیے ${emailCooldown} سیکنڈ انتظار کریں`
                            : isHindi
                              ? `पुनः भेजने के लिए ${emailCooldown}s प्रतीक्षा करें`
                              : `Wait ${emailCooldown}s before resending`
                          : isUrdu
                            ? 'پاس ورڈ ری سیٹ لنک ای میل پر بھیجیں'
                            : isHindi
                              ? 'पासवर्ड रीसेट लिंक ईमेल पर भेजें'
                              : 'Send Password Reset Link'}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Verified Update Email & Password Panel (Instant In-App default + Optional Gmail Link) */}
            {activePanel === 'email' && (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-slate-900">
                      <AtSign className="w-4 h-4 text-emerald-800 shrink-0" />
                      <h4 className="text-sm font-black">
                        {isUrdu
                          ? 'لاگ ان ای میل پتہ اور پاس ورڈ اپڈیٹ کریں'
                          : isHindi
                            ? 'लॉगिन ईमेल पता व पासवर्ड अपडेट करें'
                            : 'Update Account Login Email & Password'}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {emailUpdateMode === 'instant'
                        ? isUrdu
                          ? `موجودہ ای میل: ${maskedAccountEmail || '—'}۔ بغیر کسی Gmail لنک کے نیا ای میل اور پاس ورڈ فوراً یہیں اپڈیٹ کریں۔`
                          : isHindi
                            ? `वर्तमान ईमेल: ${maskedAccountEmail || '—'}। बिना किसी Gmail लिंक के नया ईमेल और पासवर्ड तुरंत यहीं अपडेट करें।`
                            : `Current email: ${maskedAccountEmail || '—'}. Update your login email and password immediately in-app—no Gmail verification link needed.`
                        : isUrdu
                          ? `موجودہ ای میل: ${maskedAccountEmail || '—'}۔ تصدیق کے بعد Firebase تصدیقی لنک نئے Gmail پر بھیجتا ہے۔`
                          : isHindi
                            ? `वर्तमान ईमेल: ${maskedAccountEmail || '—'}। सत्यापन के बाद Firebase वेरिफिकेशन लिंक नए Gmail पर भेजता है।`
                            : `Current email: ${maskedAccountEmail || '—'}. Sends a Firebase confirmation link to your new Gmail.`}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEmailUpdateMode('instant');
                        setUpdateEmailFeedback(null);
                      }}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap ${
                        emailUpdateMode === 'instant'
                          ? 'bg-emerald-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isUrdu
                        ? 'فوری (بغیر لنک)'
                        : isHindi
                          ? 'तुरंत (बिना लिंक)'
                          : 'Instant (No Link)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailUpdateMode('gmail_link');
                        setUpdateEmailFeedback(null);
                      }}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-black transition-colors cursor-pointer whitespace-nowrap ${
                        emailUpdateMode === 'gmail_link'
                          ? 'bg-emerald-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {isUrdu
                        ? 'Gmail لنک'
                        : isHindi
                          ? 'Gmail लिंक'
                          : 'Gmail Link'}
                    </button>
                  </div>
                </div>

                {emailUpdateMode === 'instant' ? (
                  <form
                    onSubmit={(e) => void handleInstantEmailAndPasswordUpdate(e, false)}
                    className="space-y-3.5"
                  >
                    {updateEmailFeedback && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border flex items-start gap-2 ${
                          updateEmailFeedback.type === 'ok'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        {updateEmailFeedback.type === 'ok' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <span>{updateEmailFeedback.text}</span>
                      </div>
                    )}

                    {emailPendingTarget && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 space-y-2.5">
                        <p className="text-xs font-bold text-emerald-950">
                          {isUrdu
                            ? `نیا Gmail (${emailPendingTarget}) کھولیں اور Firebase لنک پر کلک کرنے کے بعد نیچے ریفریش دبائیں:`
                            : isHindi
                              ? `नया Gmail (${emailPendingTarget}) खोलें और Firebase लिंक क्लिक करने के बाद नीचे रिफ्रेश दबाएं:`
                              : `Open your NEW Gmail (${emailPendingTarget}), tap the Firebase verification link, then tap Refresh below:`}
                        </p>
                        <button
                          type="button"
                          disabled={refreshingEmail}
                          onClick={() => void handleRefreshUpdatedEmail()}
                          className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <RefreshCw className={`w-4 h-4 ${refreshingEmail ? 'animate-spin' : ''}`} />
                          <span>
                            {isUrdu
                              ? 'میں نے لنک پر کلک کر دیا — ای میل ریفریش کریں'
                              : isHindi
                                ? 'मैंने लिंक पर क्लिक कर दिया — ईमेल रिफ्रेश करें'
                                : 'I Clicked the Link — Refresh Email Now'}
                          </span>
                        </button>
                      </div>
                    )}

                    {isGoogleOnlyAccount ? (
                      <div className="rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs font-semibold text-blue-950">
                        {isUrdu
                          ? 'آپ Google اکاؤنٹ سے لاگ ان ہیں۔ نیچے نیا ای میل اور پاس ورڈ درج کر کے Google پاپ اپ سے تصدیق کریں۔'
                          : isHindi
                            ? 'आप Google अकाउंट से लॉगिन हैं। नीचे नया ईमेल और पासवर्ड दर्ज करके Google पॉप-अप से सत्यापित करें।'
                            : 'You are signed in with Google. Enter your new email and password below and confirm via the Google popup.'}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu
                            ? 'موجودہ پاس ورڈ (تصدیق کے لیے) *'
                            : isHindi
                              ? 'वर्तमान पासवर्ड (सत्यापन हेतु) *'
                              : 'Current Login Password (for verification) *'}
                        </label>
                        <div className="relative" dir="ltr">
                          <input
                            type={showEmailCurrentPass ? 'text' : 'password'}
                            required={!authProviderInfo.hasGoogleProvider}
                            dir="ltr"
                            autoComplete="current-password"
                            value={emailCurrentPassword}
                            onChange={(e) => setEmailCurrentPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[44px] ps-3.5 pe-14 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                          />
                          <button
                            type="button"
                            onClick={() => setShowEmailCurrentPass((v) => !v)}
                            aria-label={showEmailCurrentPass ? 'Hide password' : 'Show password'}
                            className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showEmailCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu ? 'نیا لاگ ان ای میل پتہ *' : isHindi ? 'नया लॉगिन ईमेल पता *' : 'New Login Email Address *'}
                        </label>
                        <input
                          type="email"
                          required
                          dir="ltr"
                          autoComplete="email"
                          value={newEmailAddress}
                          onChange={(e) => setNewEmailAddress(e.target.value)}
                          placeholder="newmasjid@gmail.com"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu ? 'نئے ای میل کی تصدیق *' : isHindi ? 'नए ईमेल की पुष्टि *' : 'Confirm New Email *'}
                        </label>
                        <input
                          type="email"
                          required
                          dir="ltr"
                          autoComplete="email"
                          value={confirmNewEmailAddress}
                          onChange={(e) => setConfirmNewEmailAddress(e.target.value)}
                          placeholder="newmasjid@gmail.com"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu ? 'نیا لاگ ان پاس ورڈ (کم از کم 6 حروف) *' : isHindi ? 'नया लॉगिन पासवर्ड (कम से कम 6 अक्षर) *' : 'New Login Password (min 6) *'}
                        </label>
                        <div className="relative" dir="ltr">
                          <input
                            type={showInstantNewPass ? 'text' : 'password'}
                            required
                            minLength={6}
                            dir="ltr"
                            autoComplete="new-password"
                            value={instantNewPassword}
                            onChange={(e) => setInstantNewPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[44px] ps-3.5 pe-14 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                          />
                          <button
                            type="button"
                            onClick={() => setShowInstantNewPass((v) => !v)}
                            aria-label={showInstantNewPass ? 'Hide password' : 'Show password'}
                            className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showInstantNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu ? 'نئے پاس ورڈ کی تصدیق *' : isHindi ? 'नए पासवर्ड की पुष्टि *' : 'Confirm New Password *'}
                        </label>
                        <input
                          type={showInstantNewPass ? 'text' : 'password'}
                          required
                          minLength={6}
                          dir="ltr"
                          autoComplete="new-password"
                          value={instantConfirmPassword}
                          onChange={(e) => setInstantConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={updatingEmail}
                        className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        {updatingEmail ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-amber-300" />
                        )}
                        <span>
                          {updatingEmail
                            ? isUrdu
                              ? 'ای میل اور پاس ورڈ اپڈیٹ ہو رہا ہے...'
                              : isHindi
                                ? 'ईमेल और पासवर्ड अपडेट हो रहा है...'
                                : 'Updating Email & Password...'
                            : isUrdu
                              ? 'فوری طور پر ای میل اور پاس ورڈ اپڈیٹ کریں'
                              : isHindi
                                ? 'तुरंत ईमेल और पासवर्ड अपडेट करें'
                                : 'Update Email & Password Now'}
                        </span>
                      </button>

                      {authProviderInfo.hasGoogleProvider && authProviderInfo.hasPasswordProvider && (
                        <button
                          type="button"
                          disabled={updatingEmail}
                          onClick={(e) => void handleInstantEmailAndPasswordUpdate(e, true)}
                          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 border border-slate-300 text-slate-800 text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          {isUrdu ? 'Google سے تصدیق کریں' : isHindi ? 'Google से सत्यापित करें' : 'Verify with Google'}
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <form onSubmit={(e) => void handleUpdateEmail(e, false)} className="space-y-3.5">
                    {updateEmailFeedback && (
                      <div className="space-y-2">
                        <div
                          className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border flex items-start gap-2 ${
                            updateEmailFeedback.type === 'ok'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-rose-50 border-rose-200 text-rose-800'
                          }`}
                        >
                          {updateEmailFeedback.type === 'ok' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          )}
                          <span>{updateEmailFeedback.text}</span>
                        </div>
                        {updateEmailFeedback.showDiag && (
                          <ul className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-1.5 text-xs text-amber-950 list-disc ps-5">
                            {emailUpdateChecklist.map((item) => (
                              <li key={item.id}>
                                <span className="font-black">{item.title}:</span> {item.detail}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {emailPendingTarget && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 space-y-2.5">
                        <p className="text-xs font-bold text-emerald-950">
                          {isUrdu
                            ? `نیا Gmail (${emailPendingTarget}) کھولیں اور Firebase لنک پر کلک کرنے کے بعد نیچے ریفریش دبائیں:`
                            : isHindi
                              ? `नया Gmail (${emailPendingTarget}) खोलें और Firebase लिंक क्लिक करने के बाद नीचे रिफ्रेश दबाएं:`
                              : `Open your NEW Gmail (${emailPendingTarget}), tap the Firebase verification link, then tap Refresh below:`}
                        </p>
                        <button
                          type="button"
                          disabled={refreshingEmail}
                          onClick={() => void handleRefreshUpdatedEmail()}
                          className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <RefreshCw className={`w-4 h-4 ${refreshingEmail ? 'animate-spin' : ''}`} />
                          <span>
                            {isUrdu
                              ? 'میں نے لنک پر کلک کر دیا — ای میل ریفریش کریں'
                              : isHindi
                                ? 'मैंने लिंक पर क्लिक कर दिया — ईमेल रिफ्रेश करें'
                                : 'I Clicked the Link — Refresh Email Now'}
                          </span>
                        </button>
                      </div>
                    )}

                    {isGoogleOnlyAccount ? (
                      <div className="rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs font-semibold text-blue-950">
                        {isUrdu
                          ? 'آپ Google اکاؤنٹ سے لاگ ان ہیں۔ نیچے بٹن دبانے پر Google پاپ اپ سے فوری تصدیق ہوگی اور نئے Gmail پر لنک چلا جائے گا۔'
                          : isHindi
                            ? 'आप Google अकाउंट से लॉगिन हैं। नीचे बटन दबाने पर Google पॉप-अप से तुरंत सत्यापन होगा और नए Gmail पर लिंक चला जाएगा।'
                            : 'You are signed in with Google. Tapping Send below will confirm your Google account via popup and send the instant verification link to your new Gmail.'}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu
                            ? 'موجودہ پاس ورڈ (تصدیق کے لیے) *'
                            : isHindi
                              ? 'वर्तमान पासवर्ड (सत्यापन हेतु) *'
                              : 'Current Password (for verification) *'}
                        </label>
                        <div className="relative" dir="ltr">
                          <input
                            type={showEmailCurrentPass ? 'text' : 'password'}
                            required={!authProviderInfo.hasGoogleProvider}
                            dir="ltr"
                            autoComplete="current-password"
                            value={emailCurrentPassword}
                            onChange={(e) => setEmailCurrentPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[44px] ps-3.5 pe-14 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                          />
                          <button
                            type="button"
                            onClick={() => setShowEmailCurrentPass((v) => !v)}
                            aria-label={showEmailCurrentPass ? 'Hide password' : 'Show password'}
                            className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showEmailCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu ? 'نیا Gmail / ای میل پتہ *' : isHindi ? 'नया Gmail / ईमेल पता *' : 'New Gmail / Email Address *'}
                        </label>
                        <input
                          type="email"
                          required
                          dir="ltr"
                          autoComplete="email"
                          value={newEmailAddress}
                          onChange={(e) => setNewEmailAddress(e.target.value)}
                          placeholder="newemail@gmail.com"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {isUrdu ? 'نئے ای میل کی تصدیق *' : isHindi ? 'नए ईमेल की पुष्टि *' : 'Confirm New Email *'}
                        </label>
                        <input
                          type="email"
                          required
                          dir="ltr"
                          autoComplete="email"
                          value={confirmNewEmailAddress}
                          onChange={(e) => setConfirmNewEmailAddress(e.target.value)}
                          placeholder="newemail@gmail.com"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={updatingEmail || emailUpdateCooldown > 0}
                        className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-900 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
                      >
                        {updatingEmail ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : emailUpdateCooldown > 0 ? (
                          <Clock className="w-4 h-4 text-amber-300" />
                        ) : (
                          <Mail className="w-4 h-4 text-amber-300" />
                        )}
                        <span>
                          {updatingEmail
                            ? isUrdu
                              ? 'تصدیقی لنک بھیجا جا رہا ہے...'
                              : isHindi
                                ? 'सत्यापन लिंक भेजा जा रहा है...'
                                : 'Sending Verification Link...'
                            : emailUpdateCooldown > 0
                              ? isUrdu
                                ? `دوبارہ بھیجنے کے لیے ${emailUpdateCooldown} سیکنڈ انتظار کریں`
                                : isHindi
                                  ? `पुनः भेजने के लिए ${emailUpdateCooldown}s प्रतीक्षा करें`
                                  : `Resend Link in ${emailUpdateCooldown}s`
                              : isUrdu
                                ? 'نئے Gmail پر تصدیقی لنک بھیجیں'
                                : isHindi
                                  ? 'नए Gmail पर सत्यापन लिंक भेजें'
                                  : 'Send Link to New Gmail'}
                        </span>
                      </button>

                      {authProviderInfo.hasGoogleProvider && authProviderInfo.hasPasswordProvider && (
                        <button
                          type="button"
                          disabled={updatingEmail || emailUpdateCooldown > 0}
                          onClick={(e) => void handleUpdateEmail(e, true)}
                          className="min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 border border-slate-300 text-slate-800 text-xs font-black cursor-pointer whitespace-nowrap"
                        >
                          {isUrdu ? 'Google سے تصدیق کریں' : isHindi ? 'Google से सत्यापित करें' : 'Verify with Google'}
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            )}
              </>
            )}
          </div>

          {/* Separate Isolated New Entity Registration Action */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              {isUrdu
                ? 'کسی اور مسجد یا ادارے کے لیے الگ آزاد نظام بنانا چاہتے ہیں؟'
                : isHindi
                  ? 'किसी अन्य मस्जिद या संस्था के लिए अलग स्वतंत्र सिस्टम बनाना चाहते हैं?'
                  : 'Need a separate independent system for another Masjid or Entity?'}
            </div>
            <button
              type="button"
              onClick={onOpenEntityRegistration}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 text-emerald-800 shrink-0" />
              <span>
                {isUrdu
                  ? 'نیا آزاد ادارہ رجسٹر کریں'
                  : isHindi
                    ? 'नई स्वतंत्र संस्था रजिस्टर करें'
                    : 'Register New Entity'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
