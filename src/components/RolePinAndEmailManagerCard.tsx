import React, { useEffect, useState } from 'react';
import {
  KeyRound,
  Mail,
  FolderKanban,
  ShieldCheck,
  Eye,
  EyeOff,
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Fingerprint,
  Trash2,
  Users,
  Copy,
  Check,
  RotateCcw,
  UserCheck,
  Smartphone,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { ActiveFolderConfig, OrgFolderId, OrgMemberProfile, OrgRole } from '../types';
import { ALL_ORG_FOLDERS } from '../lib/mosqueMigration';
import { maskEmailAddress, sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import {
  BiometricEnrollmentRecord,
  clearFingerprintEnrollment,
  enrollFingerprintForRole,
  getEnrolledFingerprint,
  isFingerprintSupported,
} from '../lib/biometricAuth';

export const RolePinAndEmailManagerCard: React.FC = () => {
  const {
    language,
    currentUser,
    mosqueProfile,
    activeOrg,
    currentMember,
    orgMembers,
    isDeveloper,
    migrationStatus,
    settings,
    activeFolders,
    activeTenantSession,
    activeRoleLabel,
    updateMemberProfileEmail,
    changeOwnPin,
    updateOrgMemberRoleAndFolders,
    resetOrgMemberPin,
    updateActiveFolders,
    rerunJamaMasjidMigrationAndCleanup,
  } = useMosque();

  const isExactSadar = currentMember?.role === 'sadar';
  const canManageOrgMembers = currentMember?.role === 'sadar' || currentMember?.role === 'developer';

  // Copy Org Code feedback
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Fingerprint Quick Unlock State
  const [bioSupported, setBioSupported] = useState<boolean>(false);
  const [enrolledBio, setEnrolledBio] = useState<BiometricEnrollmentRecord | null>(null);
  const [bioBusy, setBioBusy] = useState<boolean>(false);
  const [bioFeedback, setBioFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Edit Profile Email Form State (Available to ALL authenticated members)
  const [emailInput, setEmailInput] = useState<string>(
    currentMember?.email || currentUser?.email || ''
  );
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [savingEmail, setSavingEmail] = useState<boolean>(false);
  const [emailFeedback, setEmailFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Change Own 4-Digit Security PIN Form State (Native Mobile Keyboard Only)
  const [curPin, setCurPin] = useState<string>('');
  const [newPin, setNewPin] = useState<string>('');
  const [confirmNewPin, setConfirmNewPin] = useState<string>('');
  const [showPins, setShowPins] = useState<boolean>(false);
  const [savingOwnPin, setSavingOwnPin] = useState<boolean>(false);
  const [pinFeedback, setPinFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Member RBAC Management State (Sadar & Developer)
  const [memberDrafts, setMemberDrafts] = useState<
    Record<string, { role: OrgRole; assignedFolders: OrgFolderId[] }>
  >({});
  const [savingMemberUid, setSavingMemberUid] = useState<string | null>(null);
  const [confirmResetUid, setConfirmResetUid] = useState<string | null>(null);
  const [resettingPinUid, setResettingPinUid] = useState<string | null>(null);
  const [memberFeedback, setMemberFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Developer-Only Active Folders & Migration Verification State
  const [foldersDraft, setFoldersDraft] = useState<ActiveFolderConfig>(activeFolders);
  const [savingFolders, setSavingFolders] = useState<boolean>(false);
  const [folderFeedback, setFolderFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [verifyingMigration, setVerifyingMigration] = useState<boolean>(false);
  const [migrationFeedback, setMigrationFeedback] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    void isFingerprintSupported().then((supported) => {
      if (!mounted) return;
      setBioSupported(supported);
      setEnrolledBio(getEnrolledFingerprint(currentUser?.uid));
    });
    return () => {
      mounted = false;
    };
  }, [currentUser?.uid]);

  useEffect(() => {
    setEmailInput(currentMember?.email || currentUser?.email || '');
  }, [currentMember?.email, currentUser?.email]);

  useEffect(() => {
    setFoldersDraft(activeFolders);
  }, [activeFolders]);

  useEffect(() => {
    const drafts: Record<string, { role: OrgRole; assignedFolders: OrgFolderId[] }> = {};
    orgMembers.forEach((m) => {
      drafts[m.uid] = {
        role: m.role,
        assignedFolders: Array.isArray(m.assignedFolders) ? [...m.assignedFolders] : [],
      };
    });
    setMemberDrafts(drafts);
  }, [orgMembers]);

  const handleCopyOrgCode = async () => {
    const code = activeOrg?.orgCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Clipboard blocked in iframe fallback
    }
  };

  const handleEnrollFingerprint = async () => {
    if (!currentUser || !activeTenantSession) return;
    setBioBusy(true);
    setBioFeedback(null);
    try {
      const mosqueName = activeOrg?.nameEnglish || mosqueProfile?.nameEnglish || settings.mosqueNameEnglish || 'Masjid Portal';
      const res = await enrollFingerprintForRole(
        currentUser.uid,
        mosqueName,
        activeTenantSession.role,
        activeRoleLabel || activeTenantSession.actorLabel
      );
      if (res.ok && res.record) {
        setEnrolledBio(res.record);
        setBioFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? 'اس ڈیوائس پر فنگر پرنٹ فوری ان لاک فعال ہو گیا۔'
              : language === 'hi'
                ? 'इस डिवाइस पर फ़िंगरप्रिंट क्विक अनलॉक चालू हो गया।'
                : 'Fingerprint Quick Unlock enabled on this device.',
        });
      } else {
        setBioFeedback({
          type: 'err',
          text: res.error || 'Could not enable Fingerprint unlock.',
        });
      }
    } finally {
      setBioBusy(false);
    }
  };

  const handleRemoveFingerprint = () => {
    if (!currentUser) return;
    clearFingerprintEnrollment(currentUser.uid);
    setEnrolledBio(null);
    setBioFeedback({
      type: 'ok',
      text:
        language === 'ur'
          ? 'اس ڈیوائس سے فنگر پرنٹ ان لاک ہٹا دیا گیا۔'
          : language === 'hi'
            ? 'इस डिवाइस से फ़िंगरप्रिंट अनलॉक हटा दिया गया।'
            : 'Fingerprint Quick Unlock removed from this device.',
    });
  };

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEmail(true);
    setEmailFeedback(null);
    try {
      const res = await updateMemberProfileEmail(emailInput, currentPassword || undefined);
      if (res.success) {
        setCurrentPassword('');
        setEmailFeedback({
          type: 'ok',
          text:
            res.message ||
            (language === 'ur'
              ? 'رجسٹرڈ ای میل اپڈیٹ ہو گئی۔'
              : language === 'hi'
                ? 'पंजीकृत ईमेल अपडेट हो गया।'
                : 'Registered email updated successfully.'),
        });
      } else {
        setEmailFeedback({ type: 'err', text: res.error || 'Could not update email.' });
      }
    } finally {
      setSavingEmail(false);
    }
  };

  const handleChangeOwnPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOwnPin(true);
    setPinFeedback(null);
    try {
      const res = await changeOwnPin(curPin, newPin, confirmNewPin);
      if (res.success) {
        setCurPin('');
        setNewPin('');
        setConfirmNewPin('');
        setEnrolledBio(null);
        setPinFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? 'آپ کا 4 ہندسوں کا سیکیورٹی پن کامیابی سے تبدیل ہو گیا۔'
              : language === 'hi'
                ? 'आपका 4-अंकों का सुरक्षा पिन सफलतापूर्वक बदल दिया गया।'
                : 'Your 4-digit security PIN has been updated securely.',
        });
      } else {
        setPinFeedback({ type: 'err', text: res.error || 'Could not update PIN.' });
      }
    } finally {
      setSavingOwnPin(false);
    }
  };

  const updateMemberDraftRole = (uid: string, nextRole: OrgRole) => {
    setMemberDrafts((prev) => {
      const cur = prev[uid] || { role: 'member', assignedFolders: [] };
      const nextFolders =
        nextRole === 'sadar' || nextRole === 'developer'
          ? [...ALL_ORG_FOLDERS]
          : nextRole === 'member'
            ? []
            : cur.assignedFolders;
      return {
        ...prev,
        [uid]: {
          role: nextRole,
          assignedFolders: nextFolders,
        },
      };
    });
  };

  const toggleMemberDraftFolder = (uid: string, folderId: OrgFolderId) => {
    setMemberDrafts((prev) => {
      const cur = prev[uid] || { role: 'khajanchi', assignedFolders: [] };
      const exists = cur.assignedFolders.includes(folderId);
      const nextFolders = exists
        ? cur.assignedFolders.filter((f) => f !== folderId)
        : [...cur.assignedFolders, folderId];
      return {
        ...prev,
        [uid]: {
          ...cur,
          assignedFolders: nextFolders,
        },
      };
    });
  };

  const handleSaveMemberRbac = async (member: OrgMemberProfile) => {
    const draft = memberDrafts[member.uid];
    if (!draft) return;
    setSavingMemberUid(member.uid);
    setMemberFeedback(null);
    try {
      const res = await updateOrgMemberRoleAndFolders(
        member.uid,
        draft.role,
        draft.assignedFolders
      );
      if (res.success) {
        const safeTarget =
          sanitizeInstitutionalLabel(member.displayName, '') ||
          (member.email ? maskEmailAddress(member.email) : '') ||
          roleLabels[member.role];
        setMemberFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? `${safeTarget} کا رول اور فولڈر اختیارات محفوظ ہو گئے۔`
              : language === 'hi'
                ? `${safeTarget} की भूमिका और फ़ोल्डर अनुमतियाँ सहेजी गईं।`
                : `Updated role & assigned folders for ${safeTarget}.`,
        });
      } else {
        setMemberFeedback({ type: 'err', text: res.error || 'Failed to update member.' });
      }
    } finally {
      setSavingMemberUid(null);
    }
  };

  const handleSadarResetPin = async (member: OrgMemberProfile) => {
    if (!isExactSadar) return;
    if (confirmResetUid !== member.uid) {
      setConfirmResetUid(member.uid);
      return;
    }
    setConfirmResetUid(null);
    setResettingPinUid(member.uid);
    setMemberFeedback(null);
    try {
      const res = await resetOrgMemberPin(member.uid);
      if (res.success) {
        const safeTarget =
          sanitizeInstitutionalLabel(member.displayName, '') ||
          (member.email ? maskEmailAddress(member.email) : '') ||
          roleLabels[member.role];
        setMemberFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? `${safeTarget} کی سیکیورٹی اسناد ری سیٹ کر دی گئیں۔`
              : language === 'hi'
                ? `${safeTarget} की सुरक्षा जानकारी रीसेट कर दी गई।`
                : `Security status reset for ${safeTarget}.`,
        });
      } else {
        setMemberFeedback({ type: 'err', text: res.error || 'Could not reset PIN.' });
      }
    } finally {
      setResettingPinUid(null);
    }
  };

  const handleToggleFolder = async (key: 'muawineen' | 'madrasa_nizamia') => {
    if (!isDeveloper) return;
    const next: ActiveFolderConfig = {
      jama_masjid: true,
      muawineen: key === 'muawineen' ? !foldersDraft.muawineen : foldersDraft.muawineen,
      madrasa_nizamia: key === 'madrasa_nizamia' ? !foldersDraft.madrasa_nizamia : foldersDraft.madrasa_nizamia,
    };
    setFoldersDraft(next);
    setSavingFolders(true);
    setFolderFeedback(null);
    try {
      const res = await updateActiveFolders(next);
      if (res.success) {
        setFolderFeedback({
          type: 'ok',
          text:
            language === 'ur'
              ? 'فعال فولڈرز اپڈیٹ ہو گئے۔'
              : language === 'hi'
                ? 'सक्रिय फ़ोल्डर अपडेट हो गए।'
                : 'Active folders updated.',
        });
      } else {
        setFolderFeedback({ type: 'err', text: res.error || 'Failed to update folders.' });
      }
    } finally {
      setSavingFolders(false);
    }
  };

  const handleVerifyMigration = async () => {
    if (!isDeveloper) return;
    setVerifyingMigration(true);
    setMigrationFeedback(null);
    try {
      const res = await rerunJamaMasjidMigrationAndCleanup();
      if (res.success && res.status) {
        setMigrationFeedback(
          language === 'ur'
            ? `تصدیق مکمل: ${res.status.migratedTransactions} ٹرانزیکشنز، ${res.status.migratedMembers} ممبرز سنک۔`
            : language === 'hi'
              ? `सत्यापन पूर्ण: ${res.status.migratedTransactions} लेन-देन, ${res.status.migratedMembers} सदस्य सिंक।`
              : `Verified: ${res.status.migratedTransactions} transactions synced, ${res.status.migratedMembers} members synced.`
        );
      } else {
        setMigrationFeedback(res.error || 'Verification failed.');
      }
    } finally {
      setVerifyingMigration(false);
    }
  };

  const folderLabels: Record<OrgFolderId, string> = {
    masjid: language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jama Masjid',
    muawineen: language === 'ur' ? 'معاونین' : language === 'hi' ? 'मुआविनीन' : 'Muawineen',
    madrassa_nizamia: language === 'ur' ? 'مدرسہ نظامیہ' : language === 'hi' ? 'मदरसा निज़ामिया' : 'Madrasa Nizamia',
  };

  const roleLabels: Record<OrgRole, string> = {
    developer: language === 'ur' ? 'ایڈمن (مکمل اختیارات)' : language === 'hi' ? 'एडमिन (पूर्ण अधिकार)' : 'Admin (All Groups)',
    sadar: language === 'ur' ? 'صدر مکمل اختیارات' : language === 'hi' ? 'सदर मुकम्मल इख़्तियारात' : 'Sadar Mukammal Ikhtiyarat',
    khajanchi: language === 'ur' ? 'خزانچی (مخصوص گروپ)' : language === 'hi' ? 'ख़ज़ांची (नियुक्त ग्रुप)' : 'Khazanchi (Assigned Group)',
    member: language === 'ur' ? 'ممبر (صرف مطالعہ)' : language === 'hi' ? 'सदस्य (केवल देखें)' : 'Member (Read-Only)',
  };

  return (
    <div className="sm:col-span-2 space-y-4">
      {/* 1. EDIT PROFILE (Registered Email, Mobile, Role & Org Code — All Authenticated Users) */}
      <form
        onSubmit={handleSaveEmail}
        className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm sm:text-base font-black text-slate-900">
                {language === 'ur'
                  ? 'پروفائل ایڈٹ کریں (رجسٹرڈ ای میل)'
                  : language === 'hi'
                    ? 'प्रोफ़ाइल संपादित करें (पंजीकृत ईमेल)'
                    : 'Edit Profile (Registered Email & Account Info)'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {language === 'ur'
                  ? 'اپنا رجسٹرڈ ای میل پتہ اپڈیٹ کریں اور اپنے رول کی تفصیلات دیکھیں۔'
                  : language === 'hi'
                    ? 'अपना पंजीकृत ईमेल पता अपडेट करें और अपनी भूमिका का विवरण देखें।'
                    : 'Update your registered email address and view your assigned role & organization code.'}
              </p>
            </div>
          </div>

          {activeOrg?.orgCode && (
            <button
              type="button"
              onClick={() => void handleCopyOrgCode()}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-mono font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Copy Mosque Organization Code"
            >
              <span>{activeOrg.orgCode}</span>
              {copiedCode ? (
                <Check className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>
          )}
        </div>

        {/* Account Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">
              {language === 'ur' ? 'آپ کا رول' : language === 'hi' ? 'आपकी भूमिका' : 'Your Role'}
            </span>
            <span className="font-black text-slate-900">
              {currentMember ? roleLabels[currentMember.role] : activeRoleLabel}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">
              {language === 'ur' ? 'رجسٹرڈ موبائل' : language === 'hi' ? 'पंजीकृत मोबाइल' : 'Registered Mobile'}
            </span>
            <span className="font-mono font-bold text-slate-900 flex items-center gap-1" dir="ltr">
              <Smartphone className="w-3 h-3 text-slate-400 shrink-0" />
              {currentMember?.mobile || currentUser?.phoneNumber || '—'}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">
              {language === 'ur' ? 'تفویض کردہ فولڈرز' : language === 'hi' ? 'आवंटित फ़ोल्डर' : 'Assigned Folders'}
            </span>
            <span className="font-bold text-emerald-900">
              {currentMember?.role === 'developer' || currentMember?.role === 'sadar'
                ? language === 'ur'
                  ? 'تمام محکمے'
                  : language === 'hi'
                    ? 'सभी विभाग'
                    : 'All Departments'
                : currentMember?.assignedFolders?.length
                  ? currentMember.assignedFolders.map((f) => folderLabels[f]).join(', ')
                  : language === 'ur'
                    ? 'صرف مطالعہ'
                    : language === 'hi'
                      ? 'केवल देखने हेतु'
                      : 'View Only'}
            </span>
          </div>
        </div>

        {/* Update Registered Email Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              {language === 'ur'
                ? 'رجسٹرڈ ای میل پتہ'
                : language === 'hi'
                  ? 'पंजीकृत ईमेल पता'
                  : 'Registered Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="email"
                required
                dir="ltr"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="member@example.com"
                className="w-full min-h-[44px] ps-9 pe-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-slate-700">
              {language === 'ur'
                ? 'موجودہ پاس ورڈ (ای میل لاگ ان کی تصدیق کے لیے اختیاری)'
                : language === 'hi'
                  ? 'वर्तमान पासवर्ड (लॉगिन ईमेल बदलने हेतु वैकल्पिक)'
                  : 'Current Password (if changing Auth login email)'}
            </label>
            <input
              type="password"
              dir="ltr"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-emerald-700"
            />
          </div>
        </div>

        {emailFeedback && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 border ${
              emailFeedback.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {emailFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span>{emailFeedback.text}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={savingEmail}
          className="min-h-[44px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {savingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>
            {language === 'ur'
              ? 'پروفائل ای میل محفوظ کریں'
              : language === 'hi'
                ? 'प्रोफ़ाइल ईमेल अपडेट करें'
                : 'Update Profile Email'}
          </span>
        </button>
      </form>

      {/* 2. MEMBER ROLES & ASSIGNED GROUP CONTROLS (Sadar Mukammal Ikhtiyarat & Admin) */}
      {canManageOrgMembers && (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 text-emerald-300 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-black text-slate-900">
                  {language === 'ur'
                    ? 'ممبران کے رول اور خزانچی گروپ تفویض'
                    : language === 'hi'
                      ? 'सदस्य भूमिका व ख़ज़ांची ग्रुप आवंटन'
                      : 'Member Roles & Group Treasurer Assignment'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'ur'
                    ? 'صدر مکمل اختیارات کو تمام گروپس پر ایڈٹ حق ملتا ہے، جبکہ خزانچی صرف اپنے مخصوص تفویض کردہ گروپ میں ترمیم کر سکتا ہے۔'
                    : language === 'hi'
                      ? 'सदर मुकम्मल इख़्तियारात को सभी ग्रुपों में एडिट अधिकार मिलता है, जबकि ख़ज़ांची केवल अपने आवंटित ग्रुप में ही बदलाव कर सकता है।'
                      : 'Sadar Mukammal Ikhtiyarat retains edit access across all groups, while each Khazanchi is strictly restricted to editing their assigned group.'}
                </p>
              </div>
            </div>
          </div>

          {memberFeedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 border ${
                memberFeedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {memberFeedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              )}
              <span>{memberFeedback.text}</span>
            </div>
          )}

          {orgMembers.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">
              {language === 'ur'
                ? 'ابھی کوئی ممبر رجسٹرڈ نہیں۔ مسجد کوڈ شیئر کر کے ممبران کو جوائن کروائیں۔'
                : language === 'hi'
                  ? 'अभी कोई सदस्य पंजीकृत नहीं है। मस्जिद कोड साझा करके सदस्यों को जोड़ें।'
                  : 'No members registered yet. Share your Mosque Org Code above so members can join.'}
            </p>
          ) : (
            <div className="space-y-3">
              {orgMembers.map((member) => {
                const isSelf = member.uid === currentUser?.uid;
                const isTargetDeveloper = member.role === 'developer';
                const draft = memberDrafts[member.uid] || {
                  role: member.role,
                  assignedFolders: member.assignedFolders || [],
                };
                const canEditThisMember = !isSelf && (!isTargetDeveloper || isDeveloper);
                const canResetThisPin = isExactSadar && !isSelf && !isTargetDeveloper;

                return (
                  <div
                    key={member.uid}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                          {sanitizeInstitutionalLabel(member.displayName, roleLabels[member.role])}
                          {isSelf && (
                            <span className="ms-1.5 text-[11px] font-bold text-emerald-700">
                              ({language === 'ur' ? 'آپ' : language === 'hi' ? 'आप' : 'You'})
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 truncate" dir="ltr">
                          {[member.email ? maskEmailAddress(member.email) : '', member.mobile].filter(Boolean).join(' · ') || roleLabels[member.role]}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-black">
                        <span className="text-emerald-900">{roleLabels[member.role]}</span>
                        {member.role === 'khajanchi' && member.assignedFolders?.length > 0 && (
                          <span className="text-slate-500 font-bold">
                            · {member.assignedFolders.map((f) => folderLabels[f]).join(', ')}
                          </span>
                        )}
                      </div>
                    </div>

                    {canEditThisMember && (
                      <div className="space-y-3 pt-1 border-t border-slate-200">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-slate-600">
                              {language === 'ur' ? 'رول منتخب کریں' : language === 'hi' ? 'भूमिका चुनें' : 'Assigned Role'}
                            </label>
                            <select
                              value={draft.role}
                              onChange={(e) => updateMemberDraftRole(member.uid, e.target.value as OrgRole)}
                              className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-700"
                            >
                              <option value="member">{roleLabels.member}</option>
                              <option value="khajanchi">{roleLabels.khajanchi}</option>
                              <option value="sadar">{roleLabels.sadar}</option>
                            </select>
                          </div>

                          {draft.role === 'khajanchi' && (
                            <div className="space-y-1">
                              <span className="block text-[11px] font-bold text-slate-600">
                                {language === 'ur'
                                  ? 'تفویض کردہ محکمہ فولڈرز'
                                  : language === 'hi'
                                    ? 'आवंटित विभाग फ़ोल्डर'
                                    : 'Assigned Department Folders'}
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {ALL_ORG_FOLDERS.map((fid) => {
                                  const checked = draft.assignedFolders.includes(fid);
                                  return (
                                    <button
                                      key={fid}
                                      type="button"
                                      onClick={() => toggleMemberDraftFolder(member.uid, fid)}
                                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-black border transition-colors cursor-pointer ${
                                        checked
                                          ? 'bg-emerald-800 border-emerald-800 text-white'
                                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                                      }`}
                                    >
                                      {folderLabels[fid]}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={savingMemberUid === member.uid}
                            onClick={() => void handleSaveMemberRbac(member)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            {savingMemberUid === member.uid ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {language === 'ur'
                                ? 'اختیارات محفوظ کریں'
                                : language === 'hi'
                                  ? 'अनुमतियाँ सेव करें'
                                  : 'Save Role & Folders'}
                            </span>
                          </button>

                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. DEVELOPER-ONLY SYSTEM SETTINGS (Restricted from Sadar) */}
      {isDeveloper && (
        <>
          <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <FolderKanban className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-black text-slate-900">
                  {language === 'ur'
                    ? 'فعال تنظیمی فولڈرز (صرف ڈیولپر)'
                    : language === 'hi'
                      ? 'सक्रिय विभाग फ़ोल्डर (केवल डेवलपर)'
                      : 'Active Department Folders (Developer System Setting)'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'ur'
                    ? 'کون سے محکمہ فولڈرز ایپ میں فعال ہوں، یہ صرف ڈیولپر ترتیب دے سکتے ہیں۔'
                    : language === 'hi'
                      ? 'ऐप में कौन से विभाग फ़ोल्डर सक्रिय रहेंगे, यह केवल डेवलपर नियंत्रित कर सकते हैं।'
                      : 'Core app configuration restricted to Developer role.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-black text-emerald-950 truncate">{folderLabels.masjid}</p>
                  <p className="text-[11px] text-emerald-800">
                    {language === 'ur' ? 'ہمیشہ فعال' : language === 'hi' ? 'हमेशा सक्रिय' : 'Always Active'}
                  </p>
                </div>
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              </div>

              <button
                type="button"
                disabled={savingFolders}
                onClick={() => void handleToggleFolder('muawineen')}
                className={`min-h-[60px] rounded-2xl border p-3.5 text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  foldersDraft.muawineen
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-950'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-black truncate">{folderLabels.muawineen}</p>
                  <p className="text-[11px] font-bold">
                    {foldersDraft.muawineen
                      ? language === 'ur' ? 'فعال' : language === 'hi' ? 'सक्रिय' : 'Active'
                      : language === 'ur' ? 'پوشیدہ' : language === 'hi' ? 'छिपा हुआ' : 'Hidden'}
                  </p>
                </div>
                <span
                  className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 shrink-0 ${
                    foldersDraft.muawineen ? 'bg-indigo-700 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white block" />
                </span>
              </button>

              <button
                type="button"
                disabled={savingFolders}
                onClick={() => void handleToggleFolder('madrasa_nizamia')}
                className={`min-h-[60px] rounded-2xl border p-3.5 text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  foldersDraft.madrasa_nizamia
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-black truncate">{folderLabels.madrassa_nizamia}</p>
                  <p className="text-[11px] font-bold">
                    {foldersDraft.madrasa_nizamia
                      ? language === 'ur' ? 'فعال' : language === 'hi' ? 'सक्रिय' : 'Active'
                      : language === 'ur' ? 'پوشیدہ' : language === 'hi' ? 'छिपा हुआ' : 'Hidden'}
                  </p>
                </div>
                <span
                  className={`w-9 h-5 rounded-full transition-colors flex items-center px-0.5 shrink-0 ${
                    foldersDraft.madrasa_nizamia ? 'bg-amber-700 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-white block" />
                </span>
              </button>
            </div>

            {folderFeedback && (
              <p className="text-xs font-bold text-emerald-800">{folderFeedback.text}</p>
            )}
          </div>

          <div className="rounded-3xl bg-slate-900 text-white border border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 min-w-0 flex-1">
              <h4 className="text-sm font-black text-white">
                {language === 'ur'
                  ? 'جامع مسجد ڈہرپور ڈیٹا مائیگریشن و تصدیق (ڈیولپر)'
                  : language === 'hi'
                    ? 'जामा मस्जिद डहरपुर डेटा सत्यापन (डेवलपर)'
                    : 'Jama Masjid Dahrpur Data Integrity (Developer)'}
              </h4>
              <p className="text-xs text-slate-300">
                {language === 'ur'
                  ? `محفوظ شدہ ریکارڈز: ${mosqueProfile?.migratedCounts?.transactions ?? migrationStatus.migratedTransactions} ٹرانزیکشنز · ${mosqueProfile?.migratedCounts?.members ?? migrationStatus.migratedMembers} ممبرز۔`
                  : language === 'hi'
                    ? `सुरक्षित रिकॉर्ड: ${mosqueProfile?.migratedCounts?.transactions ?? migrationStatus.migratedTransactions} लेन-देन · ${mosqueProfile?.migratedCounts?.members ?? migrationStatus.migratedMembers} सदस्य।`
                    : `Preserved records: ${mosqueProfile?.migratedCounts?.transactions ?? migrationStatus.migratedTransactions} transactions · ${mosqueProfile?.migratedCounts?.members ?? migrationStatus.migratedMembers} members.`}
              </p>
              {migrationFeedback && (
                <p className="text-xs font-bold text-emerald-300 pt-1">{migrationFeedback}</p>
              )}
            </div>

            <button
              type="button"
              disabled={verifyingMigration}
              onClick={() => void handleVerifyMigration()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 text-xs font-black flex items-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              {verifyingMigration ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>
                {language === 'ur'
                  ? 'دوبارہ تصدیق کریں'
                  : language === 'hi'
                    ? 'पुनः सत्यापित करें'
                    : 'Re-Verify Sync'}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};
