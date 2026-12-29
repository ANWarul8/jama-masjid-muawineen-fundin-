import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useMosque } from '../context/MosqueContext';
import { SecurityCredentials, FeedbackSubmission, TenantMemberRecord, AuditLogEntry, TenantRole, AccountStatus } from '../types';
import { auth, db } from '../lib/firebase';
import {
  sendHardenedPasswordReset,
  getResetCooldownSeconds,
  getPasswordResetChecklist,
} from '../lib/passwordResetHelper';
import {
  AuthProviderInfo,
  instantUpdateLoginEmailAndPassword,
  sendHardenedEmailUpdate,
  getCurrentAuthProviderInfo,
  getEmailUpdateChecklist,
  getEmailUpdateCooldownSeconds,
  refreshUpdatedAuthEmail,
  updateSignedInAccountPassword,
} from '../lib/emailUpdateHelper';
import {
  resolveSadarVisiblePasswords,
  ResolvedSadarPasswordSet,
  SadarVisiblePasswordMap,
} from '../lib/rbacCrypto';
import { maskEmailAddress, sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import { collection, getDocs, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { 
  ShieldCheck,
  Eye,
  EyeOff, 
  X, 
  Lock, 
  KeyRound, 
  Mail, 
  CheckCircle2, 
  Building2, 
  HeartHandshake, 
  GraduationCap,
  Crown, 
  Save, 
  RefreshCw,
  AlertTriangle,
  Trash2,
  MessageSquareHeart,
  Inbox,
  Check,
  Phone,
  Users,
  MapPin,
  Smartphone,
  Monitor,
  Clock,
  UserCog,
  Activity,
  Ban,
  RotateCcw,
  AtSign,
  Copy,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { usePrayerAlerts } from '../context/PrayerAlertContext';

interface SadarSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialEditorTab?: 'credentials' | 'app_account' | 'accounts' | 'feedback' | 'live_users';
}

export const SadarSecurityModal: React.FC<SadarSecurityModalProps> = ({
  isOpen,
  onClose,
  initialEditorTab = 'credentials',
}) => {
  const { 
    language, 
    isSadar, 
    isAdminRole,
    currentUser,
    rbacTier,
    rbacVault,
    canManageCredentials,
    isSharedCommunityAccount,
    mosqueProfile,
    activeOrg,
    activeTenant,
    loginSadar, 
    logoutSadar, 
    unlockModuleWithCredentials,
    saveRbacVaultCredentials,
    getCredentials, 
    requestSadarOtp, 
    verifySadarOtpAndSaveCredentials,
    clearAllTransactions,
    clearFolderTransactions,
    transactions,
    fetchTenantMembers,
    updateTenantMemberAccount,
    fetchTenantAuditLogs,
    writeAuditLog,
  } = useMosque();
  const { livePresence } = usePrayerAlerts();

  // Steps: 1 = Sadar Login, 2 = OTP Request & Verify, 3 = Credentials Editor, 4 = Live Users, 5 = Accounts & Monitor (Sadar-only direct)
  const [step, setStep] = useState<'login' | 'otp' | 'editor' | 'live_users' | 'accounts'>('login');
  const [isWiping, setIsWiping] = useState<boolean>(false);
  const [wipeSuccess, setWipeSuccess] = useState<boolean>(false);
  const [confirmWipeAll, setConfirmWipeAll] = useState<boolean>(false);
  const [isWipingMadrasa, setIsWipingMadrasa] = useState<boolean>(false);
  const [madrasaWipeResult, setMadrasaWipeResult] = useState<{ count: number } | null>(null);
  const [confirmWipeMadrasa, setConfirmWipeMadrasa] = useState<boolean>(false);
  const [confirmDeleteFeedbackId, setConfirmDeleteFeedbackId] = useState<string | null>(null);

  const madrasaEntryCount = transactions.filter(
    (tx) => tx.folder === 'madrasa_nizamia' || (!tx.folder && tx.category?.startsWith('cat_madrasa_'))
  ).length;
  
  // Password masking toggle states
  const [showMasjidPass, setShowMasjidPass] = useState<boolean>(false);
  const [showMuawinPass, setShowMuawinPass] = useState<boolean>(false);
  const [showMadrasaPass, setShowMadrasaPass] = useState<boolean>(false);
  const [showAdminPass, setShowAdminPass] = useState<boolean>(false);
  const [showSadarPass, setShowSadarPass] = useState<boolean>(false);

  // Sadar / Admin login state
  const [sadarId, setSadarId] = useState<string>('');
  const [sadarPass, setSadarPass] = useState<string>('');
  const [showLoginPass, setShowLoginPass] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>('');

  // OTP state
  const [otpCode, setOtpCode] = useState<string>('');
  const [generatedOtpDisplay, setGeneratedOtpDisplay] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string>('');

  // Strict memory-only Sadar unlock state (NEVER persisted to storage; wiped on modal close)
  // Passwords for Sadar + 3 Khazanchis are shown STRICTLY when portalUnlockedBy === 'sadar' && !isAdminRole.
  const [portalUnlockedBy, setPortalUnlockedBy] = useState<'sadar' | 'admin' | null>(null);
  const [sadarSessionSecret, setSadarSessionSecret] = useState<string>('');
  const [resolvedSadarPasswords, setResolvedSadarPasswords] = useState<ResolvedSadarPasswordSet>({
    masjid: null,
    muawin: null,
    madrasa: null,
    sadar: null,
  });
  const [revealRolePass, setRevealRolePass] = useState<
    Record<'masjid' | 'muawin' | 'madrasa' | 'sadar', boolean>
  >({
    masjid: true,
    muawin: true,
    madrasa: true,
    sadar: true,
  });

  // Credentials update state (Active IDs shown; active passwords shown STRICTLY for Sadar login only, never Admin)
  const creds = getCredentials();
  const activeMasjidId = rbacVault?.masjid?.id || creds.masjid.id || 'masjid';
  const activeMuawinId = rbacVault?.muawin?.id || creds.muawin.id || 'muawin';
  const activeMadrasaId = rbacVault?.madrasa?.id || creds.madrasa.id || 'madrasa';
  const activeSadarId = rbacVault?.sadar?.id || creds.sadar.id || 'sadar';
  const activeAdminId = rbacVault?.admin?.id || creds.admin?.id || 'admin';
  const [copiedRoleId, setCopiedRoleId] = useState<string | null>(null);

  const isSadarPasswordViewAllowed =
    portalUnlockedBy === 'sadar' && !isAdminRole && Boolean(sadarSessionSecret.trim());

  const [masjidId, setMasjidId] = useState<string>('');
  const [masjidPass, setMasjidPass] = useState<string>('');
  const [masjidEmail, setMasjidEmail] = useState<string>('');

  const [muawinId, setMuawinId] = useState<string>('');
  const [muawinPass, setMuawinPass] = useState<string>('');
  const [muawinEmail, setMuawinEmail] = useState<string>('');

  const [madrasaId, setMadrasaId] = useState<string>('');
  const [madrasaPass, setMadrasaPass] = useState<string>('');
  const [madrasaEmail, setMadrasaEmail] = useState<string>('');

  const [adminId, setAdminId] = useState<string>('');
  const [adminPass, setAdminPass] = useState<string>('');
  const [adminEmail, setAdminEmail] = useState<string>('');

  const [sadarMasterId, setSadarMasterId] = useState<string>('');
  const [newSadarPass, setNewSadarPass] = useState<string>('');
  const [sadarEmail, setSadarEmail] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [editorError, setEditorError] = useState<string>('');

  // Sub-tabs in Editor ('app_account' available to Sadar & Admin; 'accounts'/'feedback'/'live_users' Admin-only)
  const [editorSubTab, setEditorSubTab] = useState<'credentials' | 'app_account' | 'accounts' | 'feedback' | 'live_users'>('credentials');
  const [feedbackList, setFeedbackList] = useState<FeedbackSubmission[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState<boolean>(false);

  // Embedded App Login Email & Password Management State (Sadar & Admin)
  const [liveAppAuthEmail, setLiveAppAuthEmail] = useState<string>('');
  const appAccountEmail = (
    liveAppAuthEmail ||
    auth.currentUser?.email ||
    currentUser?.email ||
    ''
  )
    .trim()
    .toLowerCase();
  const [appAuthProviderInfo, setAppAuthProviderInfo] = useState<AuthProviderInfo>(() =>
    getCurrentAuthProviderInfo()
  );
  const refreshAppProviderInfo = () => setAppAuthProviderInfo(getCurrentAuthProviderInfo());
  const isAppGoogleOnly =
    appAuthProviderInfo.hasGoogleProvider && !appAuthProviderInfo.hasPasswordProvider;
  const [appEmailMode, setAppEmailMode] = useState<'instant' | 'gmail_link'>('instant');
  const [appEmailCurrentPass, setAppEmailCurrentPass] = useState<string>('');
  const [showAppEmailCurrentPass, setShowAppEmailCurrentPass] = useState<boolean>(false);
  const [appNewEmail, setAppNewEmail] = useState<string>('');
  const [appConfirmNewEmail, setAppConfirmNewEmail] = useState<string>('');
  const [appInstantNewPass, setAppInstantNewPass] = useState<string>('');
  const [appInstantConfirmPass, setAppInstantConfirmPass] = useState<string>('');
  const [showAppInstantPass, setShowAppInstantPass] = useState<boolean>(false);
  const [updatingAppEmail, setUpdatingAppEmail] = useState<boolean>(false);
  const [appEmailPendingTarget, setAppEmailPendingTarget] = useState<string>('');
  const [appEmailCooldown, setAppEmailCooldown] = useState<number>(0);
  const [refreshingAppEmail, setRefreshingAppEmail] = useState<boolean>(false);
  const [appEmailFeedback, setAppEmailFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    showDiag?: boolean;
  } | null>(null);

  const [appPassMode, setAppPassMode] = useState<'in_app' | 'email_link'>('in_app');
  const [appCurrentPass, setAppCurrentPass] = useState<string>('');
  const [appNewPass, setAppNewPass] = useState<string>('');
  const [appConfirmPass, setAppConfirmPass] = useState<string>('');
  const [showAppCurrentPass, setShowAppCurrentPass] = useState<boolean>(false);
  const [showAppNewPass, setShowAppNewPass] = useState<boolean>(false);
  const [updatingAppPass, setUpdatingAppPass] = useState<boolean>(false);
  const [appPassFeedback, setAppPassFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [appResetEmail, setAppResetEmail] = useState<string>(appAccountEmail);
  const [sendingAppResetLink, setSendingAppResetLink] = useState<boolean>(false);
  const [appResetCooldown, setAppResetCooldown] = useState<number>(0);
  const [appResetFeedback, setAppResetFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
    showDiag?: boolean;
  } | null>(null);

  // Admin Accounts Oversight & Audit Logs state
  const [tenantMembers, setTenantMembers] = useState<TenantMemberRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingOversight, setLoadingOversight] = useState<boolean>(false);
  const [auditSearch, setAuditSearch] = useState<string>('');
  const [resetFeedback, setResetFeedback] = useState<{ type: 'ok' | 'err'; text: string; showDiag?: boolean } | null>(null);
  const [sendingResetFor, setSendingResetFor] = useState<string | null>(null);
  const [updatingMemberUid, setUpdatingMemberUid] = useState<string | null>(null);
  const [, setCooldownTick] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    refreshAppProviderInfo();
  }, [isOpen, editorSubTab, currentUser, liveAppAuthEmail]);

  useEffect(() => {
    if (!isOpen || (step !== 'accounts' && editorSubTab !== 'accounts')) return;
    const timer = window.setInterval(() => {
      setCooldownTick((t) => (t + 1) % 10000);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, step, editorSubTab]);

  useEffect(() => {
    if (!isOpen || editorSubTab !== 'app_account' || appPassMode !== 'email_link') return;
    const target = (appResetEmail || appAccountEmail).trim().toLowerCase();
    const tick = () => setAppResetCooldown(getResetCooldownSeconds(target));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, editorSubTab, appPassMode, appResetEmail, appAccountEmail]);

  useEffect(() => {
    if (!isOpen || editorSubTab !== 'app_account') return;
    const target = (appEmailPendingTarget || appNewEmail).trim().toLowerCase();
    if (!target) {
      setAppEmailCooldown(0);
      return;
    }
    const tick = () => setAppEmailCooldown(getEmailUpdateCooldownSeconds(target));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [isOpen, editorSubTab, appEmailPendingTarget, appNewEmail]);

  // Immediately wipe Sadar's volatile in-memory password & decrypted map when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPortalUnlockedBy(null);
      setSadarSessionSecret('');
      setResolvedSadarPasswords({ masjid: null, muawin: null, madrasa: null, sadar: null });
      setRevealRolePass({ masjid: true, muawin: true, madrasa: true, sadar: true });
      setAppEmailPendingTarget('');
      setAppEmailCooldown(0);
    }
  }, [isOpen]);

  // Decrypt & cryptographically verify Sadar + 3 Khazanchi passwords ONLY when unlocked by Sadar (never Admin)
  useEffect(() => {
    let cancelled = false;
    if (!isOpen || !isSadarPasswordViewAllowed) {
      setResolvedSadarPasswords({ masjid: null, muawin: null, madrasa: null, sadar: null });
      return;
    }
    void resolveSadarVisiblePasswords(sadarSessionSecret, rbacVault, getCredentials()).then((res) => {
      if (!cancelled) {
        setResolvedSadarPasswords(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isSadarPasswordViewAllowed, sadarSessionSecret, rbacVault]);

  const loadOversightData = async () => {
    if (!isAdminRole) return;
    setLoadingOversight(true);
    try {
      const [membersData, logsData] = await Promise.all([
        fetchTenantMembers(),
        fetchTenantAuditLogs(),
      ]);
      setTenantMembers(membersData);
      setAuditLogs(logsData);
    } finally {
      setLoadingOversight(false);
    }
  };

  const fetchFeedback = async () => {
    setLoadingFeedback(true);
    try {
      const q = query(collection(db, 'feedback_submissions'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const items: FeedbackSubmission[] = [];
      snap.forEach(d => {
        items.push({ id: d.id, ...d.data() } as FeedbackSubmission);
      });
      setFeedbackList(items);
    } catch (err) {
      console.warn('Error fetching feedback:', err);
    } finally {
      setLoadingFeedback(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    // Strict Write-Only Security: Never populate existing IDs, passwords, or emails into editable fields
    setMasjidId('');
    setMasjidPass('');
    setMasjidEmail('');
    setMuawinId('');
    setMuawinPass('');
    setMuawinEmail('');
    setMadrasaId('');
    setMadrasaPass('');
    setMadrasaEmail('');
    setAdminId('');
    setAdminPass('');
    setAdminEmail('');
    setSadarMasterId('');
    setNewSadarPass('');
    setSadarEmail('');
    setSadarId('');
    setSadarPass('');
    setShowLoginPass(false);
    setAppEmailCurrentPass('');
    setAppNewEmail('');
    setAppConfirmNewEmail('');
    setAppEmailFeedback(null);
    setAppCurrentPass('');
    setAppNewPass('');
    setAppConfirmPass('');
    setAppPassFeedback(null);
    setAppResetEmail(appAccountEmail);
    setAppResetFeedback(null);

    setLoginError('');
    setOtpError('');
    setEditorError('');
    setSaveSuccess(false);
    setResetFeedback(null);
    setConfirmWipeAll(false);
    setConfirmWipeMadrasa(false);
    setConfirmDeleteFeedbackId(null);
    setOtpCode('');
    setGeneratedOtpDisplay(null);

    if (initialEditorTab === 'live_users' && isAdminRole) {
      setPortalUnlockedBy('admin');
      setStep('live_users');
    } else if (initialEditorTab === 'accounts' && isAdminRole) {
      setPortalUnlockedBy('admin');
      setStep('accounts');
      void loadOversightData();
    } else if (isAdminRole) {
      // Admin gets direct management access, NEVER Sadar password reveal
      setPortalUnlockedBy('admin');
      setSadarSessionSecret('');
      setStep('editor');
      setEditorSubTab(
        initialEditorTab === 'feedback'
          ? 'feedback'
          : initialEditorTab === 'accounts'
            ? 'accounts'
            : initialEditorTab === 'live_users'
              ? 'live_users'
              : initialEditorTab === 'app_account'
                ? 'app_account'
                : 'credentials'
      );
    } else if (portalUnlockedBy === 'sadar' && sadarSessionSecret.trim()) {
      // Already verified Sadar inside this open modal session
      setStep('editor');
      setEditorSubTab(initialEditorTab === 'app_account' ? 'app_account' : 'credentials');
    } else {
      // Always ask Sadar to verify Sadar ID & Password at the Sadar Security Portal gate
      // so the encrypted 4-role vault decrypts cleanly into memory strictly for Sadar.
      setStep('login');
      setEditorSubTab(initialEditorTab === 'app_account' ? 'app_account' : 'credentials');
    }
  }, [isOpen, initialEditorTab, isAdminRole, activeTenant?.id, appAccountEmail]);

  useEffect(() => {
    if (step === 'editor' && isAdminRole) {
      fetchFeedback();
      void loadOversightData();
    }
  }, [step, isAdminRole]);

  const formatLastSeen = (ts: number): string => {
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) {
      return language === 'ur' ? 'ابھی ابھی' : language === 'hi' ? 'अभी' : 'Just now';
    }
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) {
      return language === 'ur' ? `${mins} منٹ پہلے` : language === 'hi' ? `${mins} मिनट पहले` : `${mins}m ago`;
    }
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) {
      return language === 'ur' ? `${hrs} گھنٹے پہلے` : language === 'hi' ? `${hrs} घंटे पहले` : `${hrs}h ago`;
    }
    return new Date(ts).toLocaleDateString();
  };

  const renderLiveUsersPanel = (showCredentialsShortcut: boolean) => (
    <div className="p-5 sm:p-6 space-y-4 overflow-y-auto max-h-[calc(80vh-70px)]">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{language === 'ur' ? 'ابھی آن لائن' : language === 'hi' ? 'अभी ऑनलाइन' : 'Online Now'}</span>
          </div>
          <p className="text-2xl font-black text-emerald-950 mt-1">{livePresence.onlineCount}</p>
          <p className="text-[10px] text-emerald-700 font-semibold">
            {language === 'ur' ? 'گزشتہ 5 منٹ' : language === 'hi' ? 'पिछले 5 मिनट' : 'Last 5m'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-amber-900">
            <MapPin className="w-3.5 h-3.5 text-amber-700" />
            <span>{language === 'ur' ? 'مقامات' : language === 'hi' ? 'स्थान' : 'Locations'}</span>
          </div>
          <p className="text-2xl font-black text-amber-950 mt-1">{livePresence.locationStats.length}</p>
          <p className="text-[10px] text-amber-800 font-semibold">
            {language === 'ur' ? 'علاقے / شہر' : language === 'hi' ? 'क्षेत्र / शहर' : 'Areas'}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
          <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700">
            <Users className="w-3.5 h-3.5 text-slate-600" />
            <span>{language === 'ur' ? 'آج کے یوزرز' : language === 'hi' ? 'आज के यूज़र' : 'Today (24h)'}</span>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{livePresence.todayCount}</p>
          <p className="text-[10px] text-slate-500 font-semibold">
            {language === 'ur' ? 'کل 24 گھنٹے' : language === 'hi' ? 'पिछले 24 घंटे' : '24h Active'}
          </p>
        </div>
      </div>

      {/* Location Breakdown */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              {language === 'ur'
                ? 'علاقے / مقامات کے لحاظ سے یوزرز'
                : language === 'hi'
                  ? 'स्थान के अनुसार सक्रिय यूज़र'
                  : 'Users by Location'}
            </span>
          </h4>
          <span className="text-[10px] text-slate-500 font-semibold">
            {language === 'ur' ? 'لائیو کلاؤڈ اپڈیٹ' : language === 'hi' ? 'लाइव अपडेट' : 'Live Sync'}
          </span>
        </div>

        {livePresence.loading ? (
          <div className="py-8 text-center text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1.5 text-emerald-600" />
            <p className="text-xs">{language === 'ur' ? 'لوڈ ہو رہا ہے...' : 'Loading live users...'}</p>
          </div>
        ) : livePresence.locationStats.length === 0 ? (
          <div className="py-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
            <p className="text-xs font-bold text-slate-600">
              {language === 'ur' ? 'ابھی تک کوئی ڈیوائس رجسٹر نہیں ہوئی' : 'No active devices recorded yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {livePresence.locationStats.map((loc) => (
              <div
                key={loc.locationName}
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 shadow-2xs"
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <div className={`p-2 rounded-lg shrink-0 ${loc.onlineCount > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 truncate">{loc.locationName}</p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      {language === 'ur'
                        ? `آج: ${loc.todayCount} • کل ریکارڈ: ${loc.totalCount}`
                        : language === 'hi'
                          ? `आज: ${loc.todayCount} • कुल: ${loc.totalCount}`
                          : `Today: ${loc.todayCount} • Total: ${loc.totalCount}`}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-1.5">
                  {loc.onlineCount > 0 ? (
                    <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-black px-2.5 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                      {loc.onlineCount} {language === 'ur' ? 'آن لائن' : language === 'hi' ? 'ऑनलाइन' : 'Online'}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-400 px-2 py-1 rounded-full bg-slate-100">
                      0 {language === 'ur' ? 'آن لائن' : 'Online'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Devices List */}
      {livePresence.records.length > 0 && (
        <div className="space-y-2 pt-1">
          <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-600" />
            <span>
              {language === 'ur'
                ? 'حالیہ ایکٹو ڈیوائسز'
                : language === 'hi'
                  ? 'हाल के सक्रिय डिवाइस'
                  : 'Recent Active Devices'}
            </span>
          </h4>
          <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            {livePresence.records.slice(0, 30).map((rec) => {
              const isOnline = Date.now() - rec.lastSeenAt <= 5 * 60 * 1000;
              return (
                <div
                  key={rec.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px]"
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    {rec.deviceType === 'mobile' ? (
                      <Smartphone className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    ) : (
                      <Monitor className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <span className="font-bold text-slate-800 truncate">{rec.locationName}</span>
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase shrink-0 ${
                      rec.locationSource === 'gps' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}>
                      {rec.locationSource === 'gps' ? 'GPS' : 'Default'}
                    </span>
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 uppercase shrink-0">
                      {rec.language}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500 shrink-0 ms-2">
                    {formatLastSeen(rec.lastSeenAt)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        {showCredentialsShortcut ? (
          <button
            type="button"
            onClick={() => setStep('login')}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-700" />
            <span>
              {language === 'ur'
                ? 'پاس ورڈز مینجر کھولیں (OTP)'
                : language === 'hi'
                  ? 'पासवर्ड मैनेजर खोलें (OTP)'
                  : 'Open Password Manager (OTP)'}
            </span>
          </button>
        ) : (
          <div />
        )}
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
        >
          {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
        </button>
      </div>
    </div>
  );

  const handleDeleteFeedback = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'feedback_submissions', id));
      setFeedbackList(prev => prev.filter(f => f.id !== id));
      setConfirmDeleteFeedbackId(null);
    } catch (err) {
      console.error('Failed to delete feedback:', err);
    }
  };

  const handleToggleReviewed = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'reviewed' ? 'unread' : 'reviewed';
      await updateDoc(doc(db, 'feedback_submissions', id), { status: newStatus });
      setFeedbackList(prev => prev.map(f => f.id === id ? { ...f, status: newStatus as any } : f));
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleTriggerOfficerPasswordReset = async (targetEmail: string, roleLabel: string) => {
    const clean = targetEmail.trim().toLowerCase();
    if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setResetFeedback({
        type: 'err',
        text: language === 'ur' ? 'اس اکاؤنٹ کے لیے درست ای میل محفوظ نہیں ہے۔' : 'No valid email configured for this account.',
      });
      return;
    }
    setSendingResetFor(clean);
    setResetFeedback(null);
    try {
      const res = await sendHardenedPasswordReset(clean, language);
      if (res.ok) {
        void writeAuditLog('SADAR_PASSWORD_RESET_SENT', `Sent reset link to ${clean} (${roleLabel})`, clean);
        setResetFeedback({
          type: 'ok',
          text: `${clean}: ${res.message}`,
          showDiag: true,
        });
      } else {
        setResetFeedback({
          type: 'err',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      }
      setCooldownTick((t) => (t + 1) % 10000);
    } finally {
      setSendingResetFor(null);
    }
  };

  const handleToggleMemberStatus = async (member: TenantMemberRecord) => {
    const nextStatus: AccountStatus = member.status === 'suspended' ? 'active' : 'suspended';
    setUpdatingMemberUid(member.uid);
    setResetFeedback(null);
    try {
      const res = await updateTenantMemberAccount(member.uid, { status: nextStatus });
      if (res.success) {
        setTenantMembers((prev) =>
          prev.map((m) => (m.uid === member.uid ? { ...m, status: nextStatus } : m))
        );
        void loadOversightData();
      } else {
        setResetFeedback({ type: 'err', text: res.error || 'Could not update status.' });
      }
    } finally {
      setUpdatingMemberUid(null);
    }
  };

  const handleChangeMemberRole = async (
    member: TenantMemberRecord,
    nextRole: Exclude<TenantRole, 'member_readonly'>
  ) => {
    setUpdatingMemberUid(member.uid);
    setResetFeedback(null);
    try {
      const res = await updateTenantMemberAccount(member.uid, { role: nextRole });
      if (res.success) {
        setTenantMembers((prev) =>
          prev.map((m) => (m.uid === member.uid ? { ...m, role: nextRole } : m))
        );
        void loadOversightData();
      } else {
        setResetFeedback({ type: 'err', text: res.error || 'Could not update role.' });
      }
    } finally {
      setUpdatingMemberUid(null);
    }
  };

  const renderAccountsOversightPanel = (showTopCloseRow: boolean) => {
    const latestCreds = getCredentials();
    const configuredRoles: Array<{
      role: Exclude<TenantRole, 'member_readonly'>;
      label: string;
      email: string;
    }> = [
      { role: 'sadar', label: language === 'ur' ? 'صدر' : 'Sadar', email: latestCreds.sadar.email || '' },
      { role: 'admin', label: language === 'ur' ? 'ایڈمن' : 'Admin', email: latestCreds.admin?.email || '' },
      { role: 'masjid_khazanchi', label: language === 'ur' ? 'مسجد خزانچی' : 'Masjid Khazanchi', email: latestCreds.masjid.email || '' },
      { role: 'madrasa_khazanchi', label: language === 'ur' ? 'مدرسہ خزانچی' : 'Madrasa Khazanchi', email: latestCreds.madrasa.email || '' },
      { role: 'muawin_khazanchi', label: language === 'ur' ? 'معاونین خزانچی' : 'Muawineen Khazanchi', email: latestCreds.muawin.email || '' },
    ];

    const filteredLogs = auditLogs.filter((l) => {
      const q = auditSearch.trim().toLowerCase();
      if (!q) return true;
      return `${l.action} ${l.actorLabel} ${l.actorRole} ${l.details || ''} ${l.targetEmail || ''}`
        .toLowerCase()
        .includes(q);
    });

    return (
      <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[calc(80vh-60px)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-black text-slate-900">
              {language === 'ur'
                ? 'اکاؤنٹس کنٹرول، پاس ورڈ ری سیٹ اور سرگرمی مانیٹر'
                : language === 'hi'
                  ? 'खाता नियंत्रण, पासवर्ड रीसेट और गतिविधि मॉनिटर'
                  : 'Committee Accounts, Password Reset & Activity Monitor'}
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {language === 'ur'
                ? 'صدر تمام عہدیداران کے اکاؤنٹس معطل/بحال کر سکتے ہیں، پاس ورڈ ری سیٹ بھیج سکتے ہیں اور لاگ ان سرگرمیاں دیکھ سکتے ہیں۔'
                : 'Sadar has full authority to reset passwords, change roles, suspend/reactivate accounts, and audit activity.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadOversightData()}
            disabled={loadingOversight}
            className="min-h-[36px] px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOversight ? 'animate-spin' : ''}`} />
            <span>{language === 'ur' ? 'ریفریش' : 'Refresh'}</span>
          </button>
        </div>

        {resetFeedback && (
          <div className="space-y-2">
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs font-bold border flex items-start gap-2 ${
                resetFeedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {resetFeedback.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
              )}
              <span>{resetFeedback.text}</span>
            </div>
            {resetFeedback.showDiag && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-1.5 text-[11px] text-amber-950">
                {getPasswordResetChecklist(language).map((item) => (
                  <p key={item.id}>
                    <span className="font-black">{item.title}:</span> {item.detail}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section A: One-Click Password Reset for Configured Role Emails */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
          <h5 className="text-xs font-black text-slate-800">
            {language === 'ur'
              ? 'رجسٹرڈ عہدہ ای میلز — فوری پاس ورڈ ری سیٹ'
              : language === 'hi'
                ? 'पंजीकृत पद ईमेल — तुरंत पासवर्ड रीसेट'
                : 'Configured Role Emails — One-Click Password Reset'}
          </h5>
          <div className="space-y-2">
            {configuredRoles.map((r) => {
              const cooldownSec = r.email ? getResetCooldownSeconds(r.email) : 0;
              const isBusy = sendingResetFor === r.email.toLowerCase();
              return (
                <div
                  key={r.role}
                  className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900">{r.label}</p>
                    <p className="text-[11px] font-mono text-slate-500 truncate" dir="ltr">
                      {r.email
                        ? maskEmailAddress(r.email)
                        : language === 'ur'
                          ? 'ابھی ای میل سیٹ نہیں (پاس ورڈز ٹیب میں شامل کریں)'
                          : 'Not configured yet (set in Credentials tab)'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!r.email || isBusy || cooldownSec > 0}
                    onClick={() => void handleTriggerOfficerPasswordReset(r.email, r.label)}
                    className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer shrink-0 tabular-nums"
                  >
                    {cooldownSec > 0 ? (
                      <Clock className="w-3.5 h-3.5 text-amber-300" />
                    ) : (
                      <Mail className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>
                      {isBusy
                        ? '...'
                        : cooldownSec > 0
                          ? `${cooldownSec}s`
                          : language === 'ur'
                            ? 'ری سیٹ لنک بھیجیں'
                            : 'Send Reset Link'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section B: Active Firebase Officer Accounts (Role & Suspend/Reactivate Controls) */}
        <div className="space-y-2.5">
          <h5 className="text-xs font-black text-slate-800 tabular-nums">
            {language === 'ur'
              ? `سائن اِن شدہ کمیٹی اکاؤنٹس (${tenantMembers.length})`
              : `Registered Officer Accounts (${tenantMembers.length})`}
          </h5>
          {loadingOversight ? (
            <div className="py-6 text-center text-xs text-slate-500">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-1 text-emerald-600" />
              Loading...
            </div>
          ) : tenantMembers.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
              {language === 'ur'
                ? 'جب عہدیداران ای میل یا گوگل سے لاگ ان کریں گے تو ان کے اکاؤنٹس یہاں ظاہر ہوں گے۔'
                : 'Officer accounts appear here automatically once they sign in via Email/Password or Google.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {tenantMembers.map((member) => {
                const isSuspended = member.status === 'suspended';
                const isSelf = auth.currentUser?.uid === member.uid;
                return (
                  <div
                    key={member.uid}
                    className={`rounded-2xl border p-3.5 space-y-2.5 ${
                      isSuspended ? 'bg-rose-50/50 border-rose-200' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate">
                          {sanitizeInstitutionalLabel(member.displayName, member.role.replace(/_/g, ' '))}{' '}
                          {isSelf ? (language === 'ur' ? '(آپ)' : '(You)') : ''}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 truncate" dir="ltr">
                          {member.email ? maskEmailAddress(member.email) : '••••••'}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                          {isSuspended
                            ? language === 'ur' ? 'حالت: معطل (Suspended)' : 'Status: Suspended'
                            : language === 'ur' ? 'حالت: فعال (Active)' : 'Status: Active'}
                          {member.lastLoginAt
                            ? ` · Last login: ${new Date(member.lastLoginAt).toLocaleString()}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {member.email && (
                          <button
                            type="button"
                            disabled={sendingResetFor === member.email.toLowerCase()}
                            onClick={() => void handleTriggerOfficerPasswordReset(member.email, member.role)}
                            className="min-h-[34px] px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Mail className="w-3 h-3" />
                            <span>{language === 'ur' ? 'ری سیٹ' : 'Reset'}</span>
                          </button>
                        )}
                        {!isSelf && (
                          <button
                            type="button"
                            disabled={updatingMemberUid === member.uid}
                            onClick={() => void handleToggleMemberStatus(member)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-black inline-flex items-center gap-1 cursor-pointer ${
                              isSuspended
                                ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                                : 'bg-rose-600 hover:bg-rose-700 text-white'
                            }`}
                          >
                            {isSuspended ? <RotateCcw className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                            <span>
                              {isSuspended
                                ? language === 'ur' ? 'بحال کریں' : 'Reactivate'
                                : language === 'ur' ? 'معطل کریں' : 'Suspend'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>

                    {!isSelf && (
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                        <span className="text-[11px] font-bold text-slate-600">
                          {language === 'ur' ? 'عہدہ تبدیل کریں:' : 'Assign Role:'}
                        </span>
                        <select
                          value={member.role}
                          disabled={updatingMemberUid === member.uid}
                          onChange={(e) =>
                            void handleChangeMemberRole(
                              member,
                              e.target.value as Exclude<TenantRole, 'member_readonly'>
                            )
                          }
                          className="min-h-[34px] px-2.5 rounded-lg border border-slate-300 bg-slate-50 text-xs font-bold text-slate-900 cursor-pointer"
                        >
                          <option value="sadar">Sadar</option>
                          <option value="admin">Admin</option>
                          <option value="masjid_khazanchi">Masjid Khazanchi</option>
                          <option value="madrasa_khazanchi">Madrasa Khazanchi</option>
                          <option value="muawin_khazanchi">Muawineen Khazanchi</option>
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section C: Live Activity & Audit Monitor */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-700" />
              <span>
                {language === 'ur'
                  ? `اکاؤنٹ سرگرمی مانیٹر (${filteredLogs.length})`
                  : `Activity & Audit Monitor (${filteredLogs.length})`}
              </span>
            </h5>
            <input
              type="text"
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              placeholder={language === 'ur' ? 'تلاش کریں...' : 'Filter activity...'}
              className="min-h-[34px] px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {filteredLogs.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4 bg-slate-50 rounded-xl border border-slate-200">
              {language === 'ur' ? 'کوئی سرگرمی ریکارڈ نہیں ملی۔' : 'No audit activity recorded yet.'}
            </p>
          ) : (
            <div className="space-y-1.5 max-h-60 overflow-y-auto pe-1">
              {filteredLogs.slice(0, 40).map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-black text-slate-900 text-[11px]">{log.action}</span>
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700">
                    {sanitizeInstitutionalLabel(log.actorLabel, log.actorRole)} ({log.actorRole})
                    {log.details ? ` · ${sanitizeInstitutionalLabel(log.details, '')}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {showTopCloseRow && (
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStep('login')}
              className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              {language === 'ur' ? 'پاس ورڈز اور ای میلز تبدیل کریں →' : 'Manage Credentials & Emails →'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
            >
              {language === 'ur' ? 'بند کریں' : 'Close'}
            </button>
          </div>
        )}
      </div>
    );
  };

  if (!isOpen) return null;

  // Handle Sadar / Admin login (verifies against Firestore SHA-256 RBAC vault first, then legacy fallback)
  const handleSadarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const submittedPass = sadarPass.trim();
    const rbacRes = await unlockModuleWithCredentials('all', sadarId, submittedPass);
    if (rbacRes.success && (rbacRes.tier === 'sadar' || rbacRes.tier === 'admin')) {
      if (rbacRes.tier === 'sadar') {
        // Strictly Sadar login: hold verified Sadar password in component state memory to decrypt Sadar + 3 Khazanchis
        setPortalUnlockedBy('sadar');
        setSadarSessionSecret(submittedPass);
        setEditorSubTab(initialEditorTab === 'app_account' ? 'app_account' : 'credentials');
      } else {
        // Admin login: NEVER enable Sadar password reveal
        setPortalUnlockedBy('admin');
        setSadarSessionSecret('');
      }
      setSadarPass('');
      setStep('editor');
      return;
    }
    const res = loginSadar(sadarId, submittedPass);
    if (res.success) {
      const otp = requestSadarOtp();
      setGeneratedOtpDisplay(otp);
      setOtpCode(otp);
      setPortalUnlockedBy('sadar');
      setSadarSessionSecret(submittedPass);
      setSadarPass('');
      setEditorSubTab(initialEditorTab === 'app_account' ? 'app_account' : 'credentials');
      setStep('editor');
    } else {
      setLoginError(
        rbacRes.error ||
          res.error ||
          (language === 'ur'
            ? 'صدر سیکیورٹی پورٹل کے لیے درست صدر یا ایڈمن آئی ڈی اور پاس ورڈ درج کریں'
            : language === 'hi'
              ? 'सदर सिक्योरिटी पोर्टल के लिए सही सदर या एडमिन आईडी व पासवर्ड दर्ज करें'
              : 'Invalid Sadar Security Portal credentials.')
      );
    }
  };

  const handleCopyRoleId = async (roleKey: string, idValue: string) => {
    if (!idValue) return;
    try {
      await navigator.clipboard.writeText(idValue);
      setCopiedRoleId(roleKey);
      window.setTimeout(() => setCopiedRoleId((cur) => (cur === roleKey ? null : cur)), 1800);
    } catch {
      // Clipboard fallback ignored inside iframe
    }
  };

  const handleInstantUpdateAppEmailAndPassword = async (
    e: React.FormEvent,
    preferGoogleReauth = false
  ) => {
    e.preventDefault();
    setAppEmailFeedback(null);
    setUpdatingAppEmail(true);
    try {
      const targetEmail = appNewEmail.trim().toLowerCase();
      const targetConfirm = appConfirmNewEmail.trim().toLowerCase();
      const res = await instantUpdateLoginEmailAndPassword({
        currentPassword: appEmailCurrentPass,
        newEmail: targetEmail,
        confirmNewEmail: targetConfirm,
        newPassword: appInstantNewPass,
        confirmNewPassword: appInstantConfirmPass,
        language,
        isSharedCommunityAccount,
        mosqueId: activeOrg?.legacyMosqueId || mosqueProfile?.mosqueId || activeTenant?.id,
        orgId: activeOrg?.orgId || mosqueProfile?.mosqueId,
        preferGoogleReauth: preferGoogleReauth || isAppGoogleOnly,
      });
      if (res.ok) {
        setAppEmailCurrentPass('');
        setAppInstantNewPass('');
        setAppInstantConfirmPass('');
        if (res.updatedEmail) {
          setLiveAppAuthEmail(res.updatedEmail);
          setAppResetEmail(res.updatedEmail);
          setAppNewEmail('');
          setAppConfirmNewEmail('');
          setAppEmailPendingTarget('');
          void writeAuditLog(
            'credentials_updated',
            `Updated app login email to ${maskEmailAddress(res.updatedEmail)} (instant in-app)`
          ).catch(() => undefined);
        } else if (res.pendingVerificationEmail) {
          setAppEmailPendingTarget(res.pendingVerificationEmail);
          setAppEmailCooldown(getEmailUpdateCooldownSeconds(res.pendingVerificationEmail));
        }
        refreshAppProviderInfo();
        setAppEmailFeedback({
          type: 'ok',
          text: res.message,
          showDiag: Boolean(res.pendingVerificationEmail),
        });
      } else {
        setAppEmailFeedback({
          type: 'err',
          text: res.message,
          showDiag: false,
        });
      }
    } finally {
      setUpdatingAppEmail(false);
    }
  };

  const handleUpdateAppLoginEmail = async (e: React.FormEvent, preferGoogleReauth = false) => {
    e.preventDefault();
    setAppEmailFeedback(null);
    setUpdatingAppEmail(true);
    try {
      const targetEmail = appNewEmail.trim().toLowerCase() || appEmailPendingTarget;
      const targetConfirm = appConfirmNewEmail.trim().toLowerCase() || appEmailPendingTarget;
      const res = await sendHardenedEmailUpdate({
        currentPassword: appEmailCurrentPass,
        newEmail: targetEmail,
        confirmNewEmail: targetConfirm,
        language,
        preferGoogleReauth: preferGoogleReauth || isAppGoogleOnly,
      });
      if (res.ok) {
        const sentTo = res.sentToEmail || targetEmail;
        setAppEmailPendingTarget(sentTo);
        setAppEmailCooldown(getEmailUpdateCooldownSeconds(sentTo));
        setAppEmailCurrentPass('');
        setAppNewEmail(sentTo);
        setAppConfirmNewEmail(sentTo);
        setAppEmailFeedback({
          type: 'ok',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      } else {
        if (res.sentToEmail) {
          setAppEmailPendingTarget(res.sentToEmail);
          setAppEmailCooldown(getEmailUpdateCooldownSeconds(res.sentToEmail));
        }
        setAppEmailFeedback({
          type: 'err',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      }
    } finally {
      setUpdatingAppEmail(false);
    }
  };

  const handleRefreshAppLoginEmail = async () => {
    setRefreshingAppEmail(true);
    try {
      const res = await refreshUpdatedAuthEmail(
        appEmailPendingTarget || appNewEmail,
        language,
        activeOrg?.orgId
      );
      if (res.currentEmail) {
        setLiveAppAuthEmail(res.currentEmail);
      }
      refreshAppProviderInfo();
      setAppEmailFeedback({
        type: res.updated ? 'ok' : 'err',
        text: res.message,
        showDiag: !res.updated,
      });
      if (res.updated) {
        setAppEmailPendingTarget('');
        setAppNewEmail('');
        setAppConfirmNewEmail('');
      }
    } finally {
      setRefreshingAppEmail(false);
    }
  };

  const handleDirectAppPasswordChange = async (
    e: React.FormEvent,
    preferGoogleReauth = false
  ) => {
    e.preventDefault();
    setAppPassFeedback(null);
    setUpdatingAppPass(true);
    try {
      const res = await updateSignedInAccountPassword({
        currentPassword: appCurrentPass,
        newPassword: appNewPass,
        confirmPassword: appConfirmPass,
        language,
        preferGoogleReauth: preferGoogleReauth || isAppGoogleOnly,
      });
      if (res.ok) {
        setAppCurrentPass('');
        setAppNewPass('');
        setAppConfirmPass('');
        refreshAppProviderInfo();
        setAppPassFeedback({ type: 'ok', text: res.message });
      } else {
        setAppPassFeedback({ type: 'err', text: res.message });
      }
    } finally {
      setUpdatingAppPass(false);
    }
  };

  const handleSendAppPasswordResetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setAppResetFeedback(null);
    const targetEmail = (appResetEmail || appAccountEmail).trim().toLowerCase();
    setSendingAppResetLink(true);
    try {
      const res = await sendHardenedPasswordReset(targetEmail, language);
      if (res.ok) {
        setAppResetCooldown(getResetCooldownSeconds(targetEmail));
        setAppResetFeedback({ type: 'ok', text: res.message, showDiag: true });
      } else {
        setAppResetFeedback({
          type: 'err',
          text: res.message,
          showDiag: Boolean(res.showDiagnostics),
        });
      }
    } finally {
      setSendingAppResetLink(false);
    }
  };

  const handleRequestNewOtp = () => {
    const otp = requestSadarOtp();
    setGeneratedOtpDisplay(otp);
    setOtpError('');
  };

  // Handle OTP verification
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError('');

    if (!otpCode.trim() || otpCode.trim() !== generatedOtpDisplay) {
      setOtpError(
        language === 'ur' 
          ? 'درج کردہ OTP درست نہیں ہے۔ براہ کرم صحیح 6 ہندسوں کا کوڈ لکھیں' 
          : language === 'hi' 
            ? 'दर्ज किया गया OTP गलत है। कृपया सही 6 अंकों का कोड दर्ज करें' 
            : 'Invalid OTP code. Please enter the correct 6-digit code'
      );
      return;
    }

    // Keep all credential inputs strictly blank (write-only) after OTP verification
    setMasjidId('');
    setMasjidPass('');
    setMasjidEmail('');
    setMuawinId('');
    setMuawinPass('');
    setMuawinEmail('');
    setMadrasaId('');
    setMadrasaPass('');
    setMadrasaEmail('');
    setAdminId('');
    setAdminPass('');
    setAdminEmail('');
    setSadarMasterId('');
    setNewSadarPass('');
    setSadarEmail('');

    setStep('editor');
  };

  // Save write-only hashed RBAC credentials to Firestore (/mosques/{mosqueId}/rbac_credentials/vault)
  // Blank fields automatically preserve existing hidden IDs/hashes without ever displaying them.
  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorError('');
    setSaveSuccess(false);

    const anyFieldEntered = Boolean(
      masjidId.trim() ||
        masjidPass.trim() ||
        masjidEmail.trim() ||
        muawinId.trim() ||
        muawinPass.trim() ||
        muawinEmail.trim() ||
        madrasaId.trim() ||
        madrasaPass.trim() ||
        madrasaEmail.trim() ||
        adminId.trim() ||
        adminPass.trim() ||
        adminEmail.trim() ||
        sadarMasterId.trim() ||
        newSadarPass.trim() ||
        sadarEmail.trim()
    );

    if (!anyFieldEntered) {
      setEditorError(
        language === 'ur'
          ? 'تبدیلی محفوظ کرنے کے لیے کم از کم کسی ایک خانے میں نئی آئی ڈی، پاس ورڈ یا ای میل درج کریں۔'
          : language === 'hi'
            ? 'अपडेट सहेजने के लिए कम से कम किसी एक फ़ील्ड में नई आईडी, पासवर्ड या ईमेल दर्ज करें।'
            : 'Enter at least one new ID, password, or email to update.'
      );
      return;
    }

    const latestCreds = getCredentials();
    const resolvedMasjidId = masjidId.trim() || rbacVault?.masjid?.id || latestCreds.masjid.id;
    const resolvedMuawinId = muawinId.trim() || rbacVault?.muawin?.id || latestCreds.muawin.id;
    const resolvedMadrasaId = madrasaId.trim() || rbacVault?.madrasa?.id || latestCreds.madrasa.id;
    const resolvedSadarId = sadarMasterId.trim() || rbacVault?.sadar?.id || latestCreds.sadar.id;
    const resolvedAdminId = adminId.trim() || rbacVault?.admin?.id || latestCreds.admin?.id || 'admin';

    const currentVisiblePasswords: SadarVisiblePasswordMap = {
      sadar: resolvedSadarPasswords.sadar?.value,
      masjid: resolvedSadarPasswords.masjid?.value,
      muawin: resolvedSadarPasswords.muawin?.value,
      madrasa: resolvedSadarPasswords.madrasa?.value,
    };

    const nextSadarPasswordTyped = newSadarPass.trim();

    setSaving(true);
    const vaultRes = await saveRbacVaultCredentials(
      {
        masjid: { id: resolvedMasjidId, pass: masjidPass.trim() },
        muawin: { id: resolvedMuawinId, pass: muawinPass.trim() },
        madrasa: { id: resolvedMadrasaId, pass: madrasaPass.trim() },
        sadar: { id: resolvedSadarId, pass: nextSadarPasswordTyped },
        admin: rbacTier === 'admin' ? { id: resolvedAdminId, pass: adminPass.trim() } : undefined,
      },
      isSadarPasswordViewAllowed
        ? {
            sadarAuthPassword: sadarSessionSecret,
            currentVisiblePasswords,
          }
        : undefined
    );

    // Also sync legacy OTP credential settings if OTP was used
    if (otpCode.trim()) {
      const updated: SecurityCredentials = {
        masjid: {
          id: resolvedMasjidId,
          pass: masjidPass.trim() || latestCreds.masjid.pass,
          email: masjidEmail.trim().toLowerCase() || latestCreds.masjid.email || undefined,
        },
        muawin: {
          id: resolvedMuawinId,
          pass: muawinPass.trim() || latestCreds.muawin.pass,
          email: muawinEmail.trim().toLowerCase() || latestCreds.muawin.email || undefined,
        },
        madrasa: {
          id: resolvedMadrasaId,
          pass: madrasaPass.trim() || latestCreds.madrasa.pass,
          email: madrasaEmail.trim().toLowerCase() || latestCreds.madrasa.email || undefined,
        },
        admin: {
          id: resolvedAdminId,
          pass: adminPass.trim() || latestCreds.admin?.pass || '',
          email: adminEmail.trim().toLowerCase() || latestCreds.admin?.email || undefined,
        },
        sadar: {
          id: resolvedSadarId,
          pass: nextSadarPasswordTyped || latestCreds.sadar.pass,
          email: sadarEmail.trim().toLowerCase() || latestCreds.sadar.email || undefined,
        },
      };
      await verifySadarOtpAndSaveCredentials(otpCode, updated);
    }

    setSaving(false);

    if (vaultRes.success) {
      if (isSadarPasswordViewAllowed && nextSadarPasswordTyped) {
        setSadarSessionSecret(nextSadarPasswordTyped);
      }
      setSaveSuccess(true);
      setMasjidId('');
      setMasjidPass('');
      setMasjidEmail('');
      setMuawinId('');
      setMuawinPass('');
      setMuawinEmail('');
      setMadrasaId('');
      setMadrasaPass('');
      setMadrasaEmail('');
      setAdminId('');
      setAdminPass('');
      setAdminEmail('');
      setSadarMasterId('');
      setNewSadarPass('');
      setSadarEmail('');
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3500);
    } else {
      setEditorError(vaultRes.error || 'Failed to save encrypted credentials.');
    }
  };

  // Reusable active ID + (Sadar-login-only) active Password display strip for Sadar & 3 Khazanchis ONLY (never Admin)
  const renderRoleCredentialDisplay = (
    roleKey: 'masjid' | 'muawin' | 'madrasa' | 'sadar',
    activeId: string,
    idLabel: string,
    accent: {
      border: string;
      labelText: string;
      btnBg: string;
      btnText: string;
      badgeBg: string;
      badgeText: string;
    }
  ) => {
    const passInfo = isSadarPasswordViewAllowed ? resolvedSadarPasswords[roleKey] : null;
    const isRevealed = revealRolePass[roleKey];
    const passCopyKey = `${roleKey}_pass`;
    const sourceBadgeLabel =
      passInfo?.source === 'default'
        ? language === 'ur'
          ? 'ڈیفالٹ'
          : language === 'hi'
            ? 'डिफ़ॉल्ट'
            : 'Default'
        : passInfo?.source === 'session'
          ? language === 'ur'
            ? 'موجودہ لاگ ان'
            : language === 'hi'
              ? 'सक्रिय लॉगिन'
              : 'Active Login'
          : language === 'ur'
            ? 'محفوظ شدہ'
            : language === 'hi'
              ? 'सेव किया गया'
              : 'Saved';

    return (
      <div className="space-y-2.5">
        {/* Active User ID Row */}
        <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white border ${accent.border}`}>
          <div className="space-y-0.5 min-w-0">
            <span className={`block text-xs sm:text-sm font-bold ${accent.labelText}`}>
              {idLabel}
            </span>
            <span className="block text-lg sm:text-xl font-mono font-black text-slate-950 tracking-wide break-all" dir="ltr">
              {activeId}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyRoleId(roleKey, activeId)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl ${accent.btnBg} ${accent.btnText} text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer shrink-0`}
          >
            {copiedRoleId === roleKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedRoleId === roleKey ? (language === 'ur' ? 'کاپی ہو گیا' : 'Copied') : (language === 'ur' ? 'آئی ڈی کاپی' : 'Copy ID')}</span>
          </button>
        </div>

        {/* Active Password Row — STRICTLY SADAR LOGIN ONLY (Never visible to Admin, Khazanchi, or Viewers) */}
        {isSadarPasswordViewAllowed && (
          <div className={`flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 rounded-xl bg-white border ${accent.border}`}>
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs sm:text-sm font-bold ${accent.labelText}`}>
                  {language === 'ur'
                    ? 'موجودہ پاس ورڈ (صرف صدر کے لیے):'
                    : language === 'hi'
                      ? 'मौजूदा पासवर्ड (केवल सदर हेतु):'
                      : 'Current Password (Sadar Only):'}
                </span>
                {passInfo && (
                  <span className={`px-2 py-0.5 rounded-md text-[11px] font-black ${accent.badgeBg} ${accent.badgeText}`}>
                    {sourceBadgeLabel}
                  </span>
                )}
              </div>

              {passInfo ? (
                <span className="block text-lg sm:text-xl font-mono font-black text-slate-950 tracking-wide break-all" dir="ltr">
                  {isRevealed ? passInfo.value : '••••••••'}
                </span>
              ) : (
                <p className="text-xs sm:text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 leading-relaxed">
                  {language === 'ur'
                    ? 'پرانا کسٹم پاس ورڈ ون-وے انکرپٹڈ ہے۔ نیچے نیا پاس ورڈ لکھ کر "تبدیلیاں محفوظ کریں" دبائیں — اس کے بعد پاس ورڈ ہمیشہ یہاں نظر آئے گا۔'
                    : language === 'hi'
                      ? 'पुराना कस्टम पासवर्ड वन-वे एन्क्रिप्टेड है। नीचे नया पासवर्ड लिखकर सेव करें — इसके बाद पासवर्ड हमेशा यहाँ दिखाई देगा।'
                      : 'Previous custom password was one-way hashed. Enter a new password below and Save once to display it here permanently.'}
                </p>
              )}
            </div>

            {passInfo && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setRevealRolePass((prev) => ({ ...prev, [roleKey]: !prev[roleKey] }))
                  }
                  className="min-h-[42px] min-w-[42px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center cursor-pointer"
                  title={isRevealed ? 'Hide Password' : 'Show Password'}
                >
                  {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyRoleId(passCopyKey, passInfo.value)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl ${accent.btnBg} ${accent.btnText} text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer`}
                >
                  {copiedRoleId === passCopyKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>
                    {copiedRoleId === passCopyKey
                      ? language === 'ur'
                        ? 'کاپی ہو گیا'
                        : 'Copied'
                      : language === 'ur'
                        ? 'پاس ورڈ کاپی'
                        : 'Copy Pass'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const handleResetAllAccounts = async () => {
    setConfirmWipeAll(false);
    setIsWiping(true);
    setWipeSuccess(false);
    const success = await clearAllTransactions();
    setIsWiping(false);
    if (success) {
      setWipeSuccess(true);
      setTimeout(() => setWipeSuccess(false), 5000);
    }
  };

  const handleResetMadrasaFolder = async () => {
    setConfirmWipeMadrasa(false);
    setIsWipingMadrasa(true);
    setMadrasaWipeResult(null);
    try {
      const result = await clearFolderTransactions('madrasa_nizamia');
      if (result.success) {
        setMadrasaWipeResult({ count: result.deletedCount });
        setTimeout(() => setMadrasaWipeResult(null), 6000);
      }
    } catch (err) {
      console.error('Failed to reset Madrasa entries:', err);
    } finally {
      setIsWipingMadrasa(false);
    }
  };

  if (typeof document === 'undefined') return null;

  const emailUpdateChecklist = getEmailUpdateChecklist(language);
  const passwordResetChecklist = getPasswordResetChecklist(language);
  const maskedAppEmail = appAccountEmail ? maskEmailAddress(appAccountEmail) : '';

  const modalMarkup = (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className={`bg-white rounded-3xl shadow-2xl w-full overflow-hidden border border-amber-200 my-auto ${
        step === 'editor' || step === 'live_users' || step === 'accounts' ? 'max-w-2xl' : 'max-w-lg'
      }`}>
        
        {/* Modal Top Banner — Renamed cleanly to "Sadar Security Portal / صدر سیکیورٹی پورٹل" with enlarged typography */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 border-b border-amber-200 bg-amber-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-900 text-white shadow-xs shrink-0">
              {step === 'live_users' ? (
                <Users className="w-6 h-6" />
              ) : step === 'accounts' ? (
                <UserCog className="w-6 h-6" />
              ) : (
                <ShieldCheck className="w-6 h-6" />
              )}
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {step === 'live_users'
                  ? (language === 'ur' ? 'صدر سیکیورٹی پورٹل — لائیو صارفین' : language === 'hi' ? 'सदर सिक्योरिटी पोर्टल — लाइव यूज़र्स' : 'Sadar Security Portal · Live Users')
                  : step === 'accounts'
                    ? (language === 'ur' ? 'صدر سیکیورٹی پورٹل — اکاؤنٹس و ری سیٹ' : language === 'hi' ? 'सदर सिक्योरिटी पोर्टल — खाते व रीसेट' : 'Sadar Security Portal · Accounts & Resets')
                    : (language === 'ur' ? 'صدر سیکیورٹی پورٹل' : language === 'hi' ? 'सदर सिक्योरिटी पोर्टल' : 'Sadar Security Portal')}
              </h3>
              <p className="text-xs sm:text-sm text-amber-950 font-semibold mt-0.5">
                {activeTenant?.code ? `${activeTenant.nameEnglish} (${activeTenant.code}) · ` : ''}
                {step === 'live_users'
                  ? (language === 'ur' ? 'ایپ استعمال کرنے والے فعال یوزرز اور ان کے علاقے' : language === 'hi' ? 'ऐप उपयोग करने वाले सक्रिय यूज़र और उनके क्षेत्र' : 'Real-time active app devices & locations')
                  : step === 'accounts'
                    ? (language === 'ur' ? 'اکاؤنٹس، رولز، پاس ورڈ ری سیٹ اور سرگرمی مانیٹر' : language === 'hi' ? 'खाते, रोल, पासवर्ड रीसेट और गतिविधि मॉनिटर' : 'Manage roles, status, password resets & audit logs')
                    : (language === 'ur' ? 'خزانچی اسناد، ایپ لاگ ان ای میل اور پاس ورڈ مینجمنٹ' : language === 'hi' ? 'ख़ज़ांची क्रेडेंशियल, ऐप लॉगिन ईमेल व पासवर्ड प्रबंधन' : 'Khazanchi IDs, instant password reset & App Login Email/Password')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sadar Security Portal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-amber-100 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Step 1: Sadar / Admin Login */}
        {step === 'login' && (
          <form onSubmit={handleSadarLogin} className="p-6 sm:p-7 space-y-5">
            
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-sm sm:text-base text-amber-950 font-semibold flex items-start gap-3 leading-relaxed">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <span>
                {language === 'ur' 
                  ? 'صدر سیکیورٹی پورٹل میں صدر یا ایڈمن کی آئی ڈی اور پاس ورڈ سے لاگ ان کریں تاکہ تینوں فولڈرز کے خزانچیوں کی آئی ڈیز دیکھ سکیں اور پاس ورڈ یا ایپ لاگ ان ای میل اپڈیٹ کر سکیں۔' 
                  : language === 'hi' 
                    ? 'सदर सिक्योरिटी पोर्टल में सदर या एडमिन की आईडी व पासवर्ड से लॉगिन करें ताकि तीनों फ़ोल्डरों के ख़ज़ांची की आईडी देख सकें और पासवर्ड या ऐप लॉगिन ईमेल अपडेट कर सकें।' 
                    : 'Sign in with Sadar or Admin credentials to view all Khazanchi IDs, reset Khazanchi passwords, and manage App Login Email & Password.'}
              </span>
            </div>

            {loginError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm font-bold flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm sm:text-base font-bold text-slate-800 mb-1.5">
                {language === 'ur' ? 'صدر سیکیورٹی پورٹل آئی ڈی' : language === 'hi' ? 'सदर सिक्योरिटी पोर्टल आईडी' : 'Sadar Security Portal ID'} *
              </label>
              <input
                type="text"
                required
                autoFocus
                dir="ltr"
                value={sadarId}
                onChange={(e) => setSadarId(e.target.value)}
                placeholder={language === 'ur' ? 'صدر یا ایڈمن آئی ڈی درج کریں' : language === 'hi' ? 'सदर या एडमिन आईडी दर्ज करें' : 'Enter Sadar or Admin ID'}
                className="w-full min-h-[48px] bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-base font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base font-bold text-slate-800 mb-1.5">
                {language === 'ur' ? 'صدر سیکیورٹی پورٹل پاس ورڈ' : language === 'hi' ? 'सदर सिक्योरिटी पोर्टल पासवर्ड' : 'Sadar Security Portal Password'} *
              </label>
              <div className="relative" dir="ltr">
                <input
                  type={showLoginPass ? 'text' : 'password'}
                  required
                  dir="ltr"
                  value={sadarPass}
                  onChange={(e) => setSadarPass(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[48px] bg-slate-50 border border-slate-300 rounded-xl ps-4 pe-14 py-3 text-base font-mono font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                  className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showLoginPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="p-3.5 bg-amber-50/70 rounded-xl border border-amber-200/80 text-sm text-amber-950 font-medium flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                {language === 'ur' 
                  ? 'محفوظ داخلہ: تمام پاس ورڈز انکرپٹڈ محفوظ رہتے ہیں' 
                  : language === 'hi' 
                    ? 'सुरक्षित लॉगिन: सभी पासवर्ड एन्क्रिप्टेड रूप में सुरक्षित रहते हैं' 
                    : 'Secure Access: All stored passwords remain encrypted'}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[48px] px-5 py-2.5 text-sm sm:text-base font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="min-h-[48px] px-6 py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-sm sm:text-base font-black shadow-md shadow-amber-700/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>{language === 'ur' ? 'لاگ ان و پورٹل کھولیں' : language === 'hi' ? 'लॉगिन व पोर्टल खोलें' : 'Verify & Open Portal'}</span>
              </button>
            </div>

          </form>
        )}

        {/* Step 2: OTP Security Verification */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="p-6 space-y-4">
            
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950">
              <div className="flex items-center gap-2 font-bold mb-1 text-emerald-900">
                <Mail className="w-4 h-4 text-emerald-700" />
                <span>{language === 'ur' ? 'سیکیورٹی تصدیقی کوڈ (OTP) جاری کر دیا گیا' : language === 'hi' ? 'सुरक्षा सत्यापन कोड (OTP) भेजा गया' : 'Security Verification Code Generated'}</span>
              </div>
              <p className="text-[11px] leading-relaxed text-emerald-800">
                {language === 'ur'
                  ? `پاس ورڈز کی حفاظت کے لیے رجسٹرڈ ای میل (${creds.sadar.email ? maskEmailAddress(creds.sadar.email) : '••••••'}) پر 6 ہندسوں کا تصدیقی کوڈ جاری کیا گیا ہے۔`
                  : language === 'hi'
                    ? `पासवर्ड सुरक्षा हेतु पंजीकृत ईमेल (${creds.sadar.email ? maskEmailAddress(creds.sadar.email) : '••••••'}) के लिए 6 अंकों का सत्यापन कोड जारी किया गया है।`
                    : `A 6-digit verification code was generated for your registered email (${creds.sadar.email ? maskEmailAddress(creds.sadar.email) : '••••••'}).`}
              </p>
            </div>

            {otpError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
                {otpError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? '6 ہندسوں کا سیکیورٹی OTP درج کریں' : language === 'hi' ? '6 अंकों का OTP दर्ज करें' : 'Enter 6-digit Security OTP'} *
              </label>
              <input
                type="text"
                required
                maxLength={6}
                autoFocus
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="123456"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xl font-mono font-black text-center tracking-widest text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleRequestNewOtp}
                className="text-amber-800 hover:text-amber-950 font-bold underline flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{language === 'ur' ? 'نیا کوڈ حاصل کریں' : language === 'hi' ? 'नया OTP प्राप्त करें' : 'Resend Code'}</span>
              </button>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStep('login')}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'پیچھے' : language === 'hi' ? 'पीछे' : 'Back'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'ur' ? 'کوڈ کی تصدیق کریں' : language === 'hi' ? 'OTP सत्यापित करें' : 'Verify OTP'}</span>
              </button>
            </div>

          </form>
        )}

        {/* Step 3: Sadar Security Portal Control Center */}
        {step === 'editor' && (
          <div className="flex flex-col max-h-[85vh]">
            
            {/* Sub-Tab Navigation Bar — Enlarged touch targets & Admin-only gating */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 sm:px-6 pt-3 overflow-x-auto">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorSubTab('credentials')}
                  className={`py-3 px-4 text-sm font-black border-b-2 transition cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
                    editorSubTab === 'credentials'
                      ? 'border-amber-600 text-amber-950 bg-white rounded-t-xl border-t border-x border-slate-200 -mb-px'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{language === 'ur' ? 'خزانچی و صدر اسناد' : language === 'hi' ? 'ख़ज़ांची व सदर आईडी' : 'Khazanchi & Sadar IDs'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditorSubTab('app_account')}
                  className={`py-3 px-4 text-sm font-black border-b-2 transition cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
                    editorSubTab === 'app_account'
                      ? 'border-emerald-700 text-emerald-950 bg-white rounded-t-xl border-t border-x border-slate-200 -mb-px'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <AtSign className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{language === 'ur' ? 'ایپ لاگ ان ای میل و پاس ورڈ' : language === 'hi' ? 'ऐप लॉगिन ईमेल व पासवर्ड' : 'App Email & Password'}</span>
                </button>

                {isAdminRole && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditorSubTab('accounts');
                        void loadOversightData();
                      }}
                      className={`py-3 px-4 text-sm font-black border-b-2 transition cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
                        editorSubTab === 'accounts'
                          ? 'border-slate-900 text-slate-900 bg-white rounded-t-xl border-t border-x border-slate-200 -mb-px'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <UserCog className="w-4 h-4 text-slate-700 shrink-0" />
                      <span>{language === 'ur' ? 'اکاؤنٹس و مانیٹر' : language === 'hi' ? 'खाते व मॉनिटर' : 'Accounts'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditorSubTab('feedback');
                        fetchFeedback();
                      }}
                      className={`py-3 px-4 text-sm font-black border-b-2 transition cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
                        editorSubTab === 'feedback'
                          ? 'border-emerald-600 text-emerald-900 bg-white rounded-t-xl border-t border-x border-slate-200 -mb-px'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Inbox className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{language === 'ur' ? 'فیڈبیک' : language === 'hi' ? 'फीडबैक' : 'Feedback'}</span>
                      {feedbackList.length > 0 && (
                        <span className="bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                          {feedbackList.length}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditorSubTab('live_users')}
                      className={`py-3 px-4 text-sm font-black border-b-2 transition cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap ${
                        editorSubTab === 'live_users'
                          ? 'border-emerald-600 text-emerald-900 bg-white rounded-t-xl border-t border-x border-slate-200 -mb-px'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{language === 'ur' ? 'لائیو یوزرز' : language === 'hi' ? 'लाइव यूज़र्स' : 'Live Users'}</span>
                      <span className="bg-emerald-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                        {livePresence.onlineCount}
                      </span>
                    </button>
                  </>
                )}
              </div>

              {isAdminRole && editorSubTab === 'feedback' && (
                <button
                  type="button"
                  onClick={fetchFeedback}
                  disabled={loadingFeedback}
                  className="pb-2 text-slate-600 hover:text-emerald-700 flex items-center gap-1.5 text-sm font-bold cursor-pointer shrink-0"
                  title="تازہ کریں / Refresh"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingFeedback ? 'animate-spin text-emerald-600' : ''}`} />
                  <span className="hidden sm:inline">{language === 'ur' ? 'ریفریش' : 'Refresh'}</span>
                </button>
              )}
            </div>

            {/* TAB 1: Khazanchi & Sadar Active IDs + Instant Password Reset */}
            {editorSubTab === 'credentials' && (
              <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[calc(85vh-68px)]">
                <form onSubmit={handleSaveCredentials} className="space-y-5">
            
            {saveSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-sm sm:text-base font-bold text-emerald-900 flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{language === 'ur' ? 'تمام نئی آئی ڈیز اور پاس ورڈز کامیابی کے ساتھ محفوظ ہو گئے!' : language === 'hi' ? 'सभी नई आईडी और पासवर्ड सफलतापूर्वक क्लाउड पर अपडेट हो गए!' : 'All updated IDs and passwords saved successfully!'}</span>
              </div>
            )}

            {editorError && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm sm:text-base font-bold flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{editorError}</span>
              </div>
            )}

            {/* Clear High-Legibility Overview Banner */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950 text-emerald-50 space-y-1.5">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-amber-300 shrink-0" />
                <p className="text-base sm:text-lg font-black text-white">
                  {isSadarPasswordViewAllowed
                    ? language === 'ur'
                      ? 'تینوں خزانچیوں اور صدر کی آئی ڈی و پاس ورڈ (صرف صدر لاگ ان)'
                      : language === 'hi'
                        ? 'तीनों ख़ज़ांचियों और सदर की आईडी व पासवर्ड (केवल सदर लॉगिन)'
                        : 'All 3 Khazanchis & Sadar IDs & Passwords (Sadar Login Only)'
                    : language === 'ur'
                      ? 'تینوں فولڈرز کے خزانچیوں کی آئی ڈیز اور فوری پاس ورڈ ری سیٹ'
                      : language === 'hi'
                        ? 'तीनों फ़ोल्डरों के ख़ज़ांची की आईडी व तुरंत पासवर्ड रीसेट'
                        : 'All 3 Folder Khazanchi IDs & Instant Password Reset'}
                </p>
              </div>
              <p className="text-sm text-emerald-100 leading-relaxed">
                {isSadarPasswordViewAllowed
                  ? language === 'ur'
                    ? 'نیچے تینوں فولڈرز کے خزانچیوں اور صدر کی موجودہ آئی ڈی کے ساتھ پاس ورڈ بھی محفوظ طریقے سے دکھایا جا رہا ہے (ایڈمن اسناد شامل نہیں ہیں)۔ نیا پاس ورڈ یا آئی ڈی لکھ کر "تبدیلیاں محفوظ کریں" دبائیں تو فوراً اپڈیٹ ہو جائے گا۔'
                    : language === 'hi'
                      ? 'नीचे तीनों फ़ोल्डरों के ख़ज़ांचियों और सदर की मौजूदा आईडी के साथ पासवर्ड भी सुरक्षित रूप से दिखाया जा रहा है (एडमिन क्रेडेंशियल शामिल नहीं हैं)। नया पासवर्ड या आईडी लिखकर सेव दबाएं तो तुरंत अपडेट हो जाएगा।'
                      : 'Active IDs and passwords for all 3 Khazanchis and Sadar are decrypted below exclusively for your Sadar session (Admin credentials are excluded). Enter any new ID or password below and tap Save to update.'
                  : language === 'ur'
                    ? 'نیچے ہر فولڈر کے خزانچی اور صدر کی موجودہ یوزر آئی ڈی درج ہے۔ پاس ورڈ دیکھنا صرف صدر لاگ ان کے لیے مخصوص ہے؛ نیا پاس ورڈ لکھ کر "تبدیلیاں محفوظ کریں" دبانے پر فوراً ری سیٹ ہو جائے گا۔'
                    : language === 'hi'
                      ? 'नीचे हर फ़ोल्डर के ख़ज़ांची और सदर की मौजूदा यूज़र आईडी दर्ज है। पासवर्ड देखना केवल सदर लॉगिन के लिए सीमित है; नया पासवर्ड लिखकर सेव दबाने पर तुरंत रीसेट हो जाएगा।'
                      : 'Current login IDs for all 3 Khazanchis and Sadar are shown below. Viewing decrypted passwords is restricted strictly to Sadar login; enter a new password below to reset instantly.'}
              </p>
            </div>

            {/* 1. Jama Masjid Khazanchi Card */}
            <div className="p-5 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-emerald-950 font-black text-base sm:text-lg border-b border-emerald-200 pb-3">
                <span className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <span>{language === 'ur' ? 'خزانچی جامع مسجد' : language === 'hi' ? 'ख़ज़ांची जामा मस्जिद' : 'Jama Masjid Khazanchi'}</span>
                </span>
              </div>

              {renderRoleCredentialDisplay(
                'masjid',
                activeMasjidId,
                language === 'ur' ? 'موجودہ خزانچی آئی ڈی:' : language === 'hi' ? 'मौजूदा ख़ज़ांची आईडी:' : 'Current Khazanchi ID:',
                {
                  border: 'border-emerald-300',
                  labelText: 'text-emerald-800',
                  btnBg: 'bg-emerald-100 hover:bg-emerald-200',
                  btnText: 'text-emerald-950',
                  badgeBg: 'bg-emerald-100',
                  badgeText: 'text-emerald-900',
                }
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نئی یوزر آئی ڈی (تبدیل کرنے کے لیے)' : language === 'hi' ? 'नई यूज़र आईडी (बदलने हेतु)' : 'Change User ID (Optional)'}
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    dir="ltr"
                    value={masjidId}
                    onChange={(e) => setMasjidId(e.target.value)}
                    placeholder={activeMasjidId}
                    className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نیا پاس ورڈ سیٹ کریں (فوری ری سیٹ)' : language === 'hi' ? 'नया पासवर्ड सेट करें (तुरंत रीसेट)' : 'Set New Password (Instant Reset)'}
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      type={showMasjidPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      dir="ltr"
                      value={masjidPass}
                      onChange={(e) => setMasjidPass(e.target.value)}
                      placeholder={language === 'ur' ? 'نیا پاس ورڈ لکھیں' : language === 'hi' ? 'नया पासवर्ड लिखें' : 'Enter new password'}
                      className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl ps-4 pe-14 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMasjidPass(!showMasjidPass)}
                      className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                      title={showMasjidPass ? 'Hide Password' : 'Show Password'}
                    >
                      {showMasjidPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Muawineen Funding Khazanchi Card */}
            <div className="p-5 bg-indigo-50/60 rounded-2xl border border-indigo-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-indigo-950 font-black text-base sm:text-lg border-b border-indigo-200 pb-3">
                <span className="flex items-center gap-2.5">
                  <HeartHandshake className="w-5 h-5 text-indigo-700 shrink-0" />
                  <span>{language === 'ur' ? 'خزانچی معاونین فنڈنگ' : language === 'hi' ? 'ख़ज़ांची मुआविनीन फ़ंडिंग' : 'Muawineen Funding Khazanchi'}</span>
                </span>
              </div>

              {renderRoleCredentialDisplay(
                'muawin',
                activeMuawinId,
                language === 'ur' ? 'موجودہ خزانچی آئی ڈی:' : language === 'hi' ? 'मौजूदा ख़ज़ांची आईडी:' : 'Current Khazanchi ID:',
                {
                  border: 'border-indigo-300',
                  labelText: 'text-indigo-800',
                  btnBg: 'bg-indigo-100 hover:bg-indigo-200',
                  btnText: 'text-indigo-950',
                  badgeBg: 'bg-indigo-100',
                  badgeText: 'text-indigo-900',
                }
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نئی یوزر آئی ڈی (تبدیل کرنے کے لیے)' : language === 'hi' ? 'नई यूज़र आईडी (बदलने हेतु)' : 'Change User ID (Optional)'}
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    dir="ltr"
                    value={muawinId}
                    onChange={(e) => setMuawinId(e.target.value)}
                    placeholder={activeMuawinId}
                    className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نیا پاس ورڈ سیٹ کریں (فوری ری سیٹ)' : language === 'hi' ? 'नया पासवर्ड सेट करें (तुरंत रीसेट)' : 'Set New Password (Instant Reset)'}
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      type={showMuawinPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      dir="ltr"
                      value={muawinPass}
                      onChange={(e) => setMuawinPass(e.target.value)}
                      placeholder={language === 'ur' ? 'نیا پاس ورڈ لکھیں' : language === 'hi' ? 'नया पासवर्ड लिखें' : 'Enter new password'}
                      className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl ps-4 pe-14 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMuawinPass(!showMuawinPass)}
                      className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                      title={showMuawinPass ? 'Hide Password' : 'Show Password'}
                    >
                      {showMuawinPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Madrasa Nizamia Khazanchi Card */}
            <div className="p-5 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-amber-950 font-black text-base sm:text-lg border-b border-amber-200 pb-3">
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="w-5 h-5 text-amber-700 shrink-0" />
                  <span>{language === 'ur' ? 'خزانچی مدرسہ نظامیہ اسعد العلوم' : language === 'hi' ? 'ख़ज़ांची मदरसा निज़ामिया' : 'Madrasa Nizamia Khazanchi'}</span>
                </span>
              </div>

              {renderRoleCredentialDisplay(
                'madrasa',
                activeMadrasaId,
                language === 'ur' ? 'موجودہ خزانچی آئی ڈی:' : language === 'hi' ? 'मौजूदा ख़ज़ांची आईडी:' : 'Current Khazanchi ID:',
                {
                  border: 'border-amber-300',
                  labelText: 'text-amber-800',
                  btnBg: 'bg-amber-100 hover:bg-amber-200',
                  btnText: 'text-amber-950',
                  badgeBg: 'bg-amber-100',
                  badgeText: 'text-amber-900',
                }
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نئی یوزر آئی ڈی (تبدیل کرنے کے لیے)' : language === 'hi' ? 'नई यूज़र आईडी (बदलने हेतु)' : 'Change User ID (Optional)'}
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    dir="ltr"
                    value={madrasaId}
                    onChange={(e) => setMadrasaId(e.target.value)}
                    placeholder={activeMadrasaId}
                    className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نیا پاس ورڈ سیٹ کریں (فوری ری سیٹ)' : language === 'hi' ? 'नया पासवर्ड सेट करें (तुरंत रीसेट)' : 'Set New Password (Instant Reset)'}
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      type={showMadrasaPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      dir="ltr"
                      value={madrasaPass}
                      onChange={(e) => setMadrasaPass(e.target.value)}
                      placeholder={language === 'ur' ? 'نیا پاس ورڈ لکھیں' : language === 'hi' ? 'नया पासवर्ड लिखें' : 'Enter new password'}
                      className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl ps-4 pe-14 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowMadrasaPass(!showMadrasaPass)}
                      className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                      title={showMadrasaPass ? 'Hide Password' : 'Show Password'}
                    >
                      {showMadrasaPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Sadar Account Credentials Card */}
            <div className="p-5 bg-purple-50/60 rounded-2xl border border-purple-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-purple-950 font-black text-base sm:text-lg border-b border-purple-200 pb-3">
                <span className="flex items-center gap-2.5">
                  <Crown className="w-5 h-5 text-purple-700 shrink-0" />
                  <span>{language === 'ur' ? 'صدر اسناد (Sadar ID & Password)' : language === 'hi' ? 'सदर क्रेडेंशियल (Sadar ID & Password)' : 'Sadar Credentials'}</span>
                </span>
              </div>

              {renderRoleCredentialDisplay(
                'sadar',
                activeSadarId,
                language === 'ur' ? 'موجودہ صدر آئی ڈی:' : language === 'hi' ? 'मौजूदा सदर आईडी:' : 'Current Sadar ID:',
                {
                  border: 'border-purple-300',
                  labelText: 'text-purple-800',
                  btnBg: 'bg-purple-100 hover:bg-purple-200',
                  btnText: 'text-purple-950',
                  badgeBg: 'bg-purple-100',
                  badgeText: 'text-purple-900',
                }
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نئی صدر آئی ڈی (اختیاری)' : language === 'hi' ? 'नई सदर आईडी (वैकल्पिक)' : 'New Sadar ID (Optional)'}
                  </label>
                  <input
                    type="text"
                    autoComplete="off"
                    dir="ltr"
                    value={sadarMasterId}
                    onChange={(e) => setSadarMasterId(e.target.value)}
                    placeholder={activeSadarId}
                    className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-1.5">
                    {language === 'ur' ? 'نیا صدر پاس ورڈ (اختیاری)' : language === 'hi' ? 'नया सदर पासवर्ड (वैकल्पिक)' : 'New Sadar Password (Optional)'}
                  </label>
                  <div className="relative" dir="ltr">
                    <input
                      type={showSadarPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      dir="ltr"
                      value={newSadarPass}
                      onChange={(e) => setNewSadarPass(e.target.value)}
                      placeholder={language === 'ur' ? 'نیا پاس ورڈ لکھیں' : language === 'hi' ? 'नया पासवर्ड लिखें' : 'Enter new password'}
                      className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl ps-4 pe-14 py-2.5 text-base font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSadarPass(!showSadarPass)}
                      className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                      title={showSadarPass ? 'Hide Password' : 'Show Password'}
                    >
                      {showSadarPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Admin Account Update — STRICTLY ADMIN ONLY */}
            {isAdminRole && (
              <div className="p-5 bg-slate-100/80 rounded-2xl border border-slate-300 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-900 font-black text-base sm:text-lg border-b border-slate-200 pb-3">
                  <span className="flex items-center gap-2.5">
                    <UserCog className="w-5 h-5 text-slate-700 shrink-0" />
                    <span>{language === 'ur' ? 'ایڈمن اکاؤنٹ (صرف ایڈمن)' : language === 'hi' ? 'एडमिन अकाउंट (केवल एडमिन)' : 'Admin Account (Admin Only)'}</span>
                  </span>
                  <span className="text-sm font-mono font-black text-slate-700" dir="ltr">
                    ID: {activeAdminId}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      {language === 'ur' ? 'نئی ایڈمن آئی ڈی (اختیاری)' : 'New Admin ID (Optional)'}
                    </label>
                    <input
                      type="text"
                      autoComplete="off"
                      dir="ltr"
                      value={adminId}
                      onChange={(e) => setAdminId(e.target.value)}
                      placeholder={activeAdminId}
                      className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-base font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-800 mb-1.5">
                      {language === 'ur' ? 'نیا ایڈمن پاس ورڈ (اختیاری)' : 'New Admin Password'}
                    </label>
                    <div className="relative" dir="ltr">
                      <input
                        type={showAdminPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        dir="ltr"
                        value={adminPass}
                        onChange={(e) => setAdminPass(e.target.value)}
                        placeholder={language === 'ur' ? 'نیا پاس ورڈ لکھیں' : 'Enter new password'}
                        className="w-full min-h-[48px] bg-white border border-slate-300 rounded-xl ps-4 pe-14 py-2.5 text-base font-mono font-bold text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPass(!showAdminPass)}
                        className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        {showAdminPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. Danger Zone Wipes — STRICTLY ADMIN ONLY */}
            {isAdminRole && (
              <>
                {/* Madrasa Nizamia Folder-Only Reset */}
                <div className="p-5 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-amber-950 font-black text-base">
                      <GraduationCap className="w-5 h-5 text-amber-700 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? 'صرف مدرسہ نظامیہ اندراجات حذف کریں (صرف ایڈمن)'
                          : language === 'hi'
                            ? 'सिर्फ़ मदरसा निज़ामिया प्रविष्टियां हटाएं (केवल एडमिन)'
                            : 'Reset Madrasa Nizamia Entries Only (Admin)'}
                      </span>
                    </div>
                    <span className="text-sm font-mono tabular-nums font-bold text-amber-900">
                      {madrasaEntryCount}{' '}
                      {language === 'ur' ? 'اندراجات' : language === 'hi' ? 'प्रविष्टियां' : 'entries'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {language === 'ur'
                      ? 'صرف مدرسہ نظامیہ فولڈر کی تمام آمد و خرچ انٹریاں ڈیلیٹ ہوں گی۔ جامع مسجد، معاونین اور مدرسہ کی UPI/QR و عنوانات محفوظ رہیں گی۔'
                      : language === 'hi'
                        ? 'सिर्फ़ मदरसा निज़ामिया फ़ोल्डर की सभी आमद व ख़र्च प्रविष्टियां हटेंगी। जामा मस्जिद, मुआविनीन और मदरसा के शीर्षक व UPI/QR सेटिंग्स सुरक्षित रहेंगी।'
                        : 'Deletes only Madrasa Nizamia income & expense entries. Jama Masjid, Muawineen records, and Madrasa titles/UPI/QR settings stay untouched.'}
                  </p>

                  {madrasaWipeResult && (
                    <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl text-sm font-bold text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? `مدرسہ نظامیہ کے ${madrasaWipeResult.count} اندراجات کامیابی سے حذف ہو گئے!`
                          : language === 'hi'
                            ? `मदरसा निज़ामिया की ${madrasaWipeResult.count} प्रविष्टियां सफलतापूर्वक हटा दी गईं!`
                            : `${madrasaWipeResult.count} Madrasa entries deleted successfully!`}
                      </span>
                    </div>
                  )}

                  {confirmWipeMadrasa ? (
                    <div className="rounded-xl bg-white border border-amber-300 p-3.5 space-y-2.5">
                      <p className="text-sm font-bold text-amber-950">
                        {language === 'ur'
                          ? `کیا واقعی صرف مدرسہ کی ${madrasaEntryCount} انٹریاں حذف کریں؟`
                          : `Confirm deleting all ${madrasaEntryCount} Madrasa entries?`}
                      </p>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setConfirmWipeMadrasa(false)}
                          className="flex-1 min-h-[44px] py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold cursor-pointer"
                        >
                          {language === 'ur' ? 'منسوخ' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResetMadrasaFolder()}
                          className="flex-1 min-h-[44px] py-2 rounded-xl bg-amber-700 text-white text-sm font-black cursor-pointer"
                        >
                          {language === 'ur' ? 'جی ہاں، حذف کریں' : 'Confirm Delete'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmWipeMadrasa(true)}
                      disabled={isWipingMadrasa || isWiping || madrasaEntryCount === 0}
                      className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                    >
                      {isWipingMadrasa ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      <span>
                        {isWipingMadrasa
                          ? (language === 'ur' ? 'حذف ہو رہا ہے...' : language === 'hi' ? 'हटाया जा रहा है...' : 'Deleting Madrasa Entries...')
                          : madrasaEntryCount === 0
                            ? (language === 'ur' ? 'مدرسہ فولڈر پہلے سے خالی ہے (0 اندراجات)' : language === 'hi' ? 'मदरसा फ़ोल्डर पहले से खाली है (0)' : 'Madrasa Folder Already Empty (0)')
                            : (language === 'ur' ? `صرف مدرسہ کی تمام ${madrasaEntryCount} انٹریاں حذف کریں` : language === 'hi' ? `सिर्फ़ मदरसा की सभी ${madrasaEntryCount} एंट्री डिलीट करें` : `Delete All ${madrasaEntryCount} Madrasa Entries`)}
                      </span>
                    </button>
                  )}
                </div>

                {/* Reset All Accounts */}
                <div className="p-5 bg-rose-50/70 rounded-2xl border border-rose-200 space-y-3">
                  <div className="flex items-center gap-2 text-rose-900 font-black text-base">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>{language === 'ur' ? 'تمام حسابات ری سیٹ کریں (صرف ایڈمن)' : language === 'hi' ? 'सभी हिसाब-किताब रीसेट करें (केवल एडमिन)' : 'Reset All Accounting Data (Admin)'}</span>
                  </div>
                  
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {language === 'ur'
                      ? 'تمام پرانے لین دین، رسیدیں اور کیش بک اندراجات ڈیلیٹ کر کے کھاتہ صفر سے شروع کریں۔ ڈونرز اور سیٹنگز برقرار رہیں گی۔'
                      : language === 'hi'
                        ? 'सभी पुराने लेन-देन, रसीदें और कैश बुक प्रविष्टियां हटाकर खाता शून्य से शुरू करें।'
                        : 'Permanently wipe all transactions across all folders and start fresh at zero.'}
                  </p>

                  {wipeSuccess && (
                    <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl text-sm font-bold text-emerald-900 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>{language === 'ur' ? 'تمام حسابات کامیابی کے ساتھ ڈیلیٹ ہو گئے!' : language === 'hi' ? 'सभी रिकॉर्ड सफलतापूर्वक हटा दिए गए!' : 'All transactions wiped successfully!'}</span>
                    </div>
                  )}

                  {confirmWipeAll ? (
                    <div className="rounded-xl bg-white border border-rose-300 p-3.5 space-y-2.5">
                      <p className="text-sm font-bold text-rose-900">
                        {language === 'ur'
                          ? 'یہ عمل واپس نہیں ہو سکتا۔ کیا تمام حسابات صفر کر دیں؟'
                          : 'This cannot be undone. Confirm wiping all transactions?'}
                      </p>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setConfirmWipeAll(false)}
                          className="flex-1 min-h-[44px] py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold cursor-pointer"
                        >
                          {language === 'ur' ? 'منسوخ' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResetAllAccounts()}
                          className="flex-1 min-h-[44px] py-2 rounded-xl bg-rose-600 text-white text-sm font-black cursor-pointer"
                        >
                          {language === 'ur' ? 'جی ہاں، ری سیٹ کریں' : 'Confirm Reset'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmWipeAll(true)}
                      disabled={isWiping}
                      className="w-full min-h-[48px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                    >
                      {isWiping ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                      <span>{isWiping ? 'ڈیلیٹ ہو رہا ہے...' : (language === 'ur' ? 'تمام پرانے حسابات حذف کریں (Reset to Zero)' : language === 'hi' ? 'सभी पुराने रिकॉर्ड हटाएं (Reset to 0)' : 'Reset All Transactions to Zero')}</span>
                    </button>
                  )}
                </div>
              </>
            )}

            {/* Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-[48px] px-5 py-2.5 text-sm sm:text-base font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[48px] px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-sm sm:text-base font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                {saving ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                <span>{saving ? (language === 'ur' ? 'محفوظ ہو رہا ہے...' : 'Saving...') : (language === 'ur' ? 'تبدیلیاں محفوظ کریں' : language === 'hi' ? 'क्लाउड पर सुरक्षित करें' : 'Save Credentials')}</span>
              </button>
            </div>

          </form>
              </div>
        )}

            {/* TAB 1b: Embedded App Login Email & Password Management (Available to Sadar & Admin) */}
            {editorSubTab === 'app_account' && (
              <div className="p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[calc(85vh-68px)]">
                {/* Current Login Email Strip */}
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950 text-white flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="block text-xs sm:text-sm font-bold text-emerald-200">
                      {language === 'ur'
                        ? 'ایپلیکیشن کا موجودہ لاگ ان ای میل:'
                        : language === 'hi'
                          ? 'एप्लिकेशन का वर्तमान लॉगिन ईमेल:'
                          : 'Current Application Login Email:'}
                    </span>
                    <span className="block text-base sm:text-lg font-mono font-black text-white" dir="ltr">
                      {maskedAppEmail || '—'}
                    </span>
                  </div>
                  <AtSign className="w-7 h-7 text-amber-300 shrink-0" />
                </div>

                {/* Section A: Update Application Login Email ID & Password */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                        <Mail className="w-5 h-5 text-emerald-700 shrink-0" />
                        <span>
                          {language === 'ur'
                            ? 'ایپلیکیشن لاگ ان ای میل آئی ڈی اور پاس ورڈ اپڈیٹ کریں'
                            : language === 'hi'
                              ? 'एप्लिकेशन लॉगिन ईमेल आईडी व पासवर्ड अपडेट करें'
                              : 'Update Application Login Email & Password'}
                        </span>
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {appEmailMode === 'instant'
                          ? language === 'ur'
                            ? 'بغیر کسی Gmail تصدیقی لنک کے نیا لاگ ان ای میل اور پاس ورڈ فوراً یہیں ایپ میں اپڈیٹ کریں۔ مسجد کا پورا ریکارڈ محفوظ رہے گا۔'
                            : language === 'hi'
                              ? 'बिना किसी Gmail वेरिफिकेशन लिंक के नया लॉगिन ईमेल और पासवर्ड तुरंत यहीं ऐप में अपडेट करें। मस्जिद का पूरा रिकॉर्ड सुरक्षित रहेगा।'
                              : 'Update your login email and password immediately inside the app—no Gmail verification link needed. All Jama Masjid Dahrpur records stay intact.'
                          : language === 'ur'
                            ? 'تصدیق کے بعد Firebase تصدیقی لنک نئے Gmail (Inbox/Spam/All Mail) پر بھیجتا ہے۔ اگر Gmail لنک نہ آئے تو "فوری اپڈیٹ" استعمال کریں۔'
                            : language === 'hi'
                              ? 'सत्यापन के बाद Firebase वेरिफिकेशन लिंक नए Gmail (Inbox/Spam/All Mail) पर भेजता है। अगर लिंक न आए तो "तुरंत अपडेट" उपयोग करें।'
                              : 'Sends a Firebase confirmation link to your new Gmail. If Gmail links do not arrive, switch to "Instant Update" instead.'}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-xl shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setAppEmailMode('instant');
                          setAppEmailFeedback(null);
                        }}
                        className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap ${
                          appEmailMode === 'instant'
                            ? 'bg-emerald-900 text-white'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {language === 'ur'
                          ? 'فوری اپڈیٹ (بغیر لنک)'
                          : language === 'hi'
                            ? 'तुरंत अपडेट (बिना लिंक)'
                            : 'Instant (No Link)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAppEmailMode('gmail_link');
                          setAppEmailFeedback(null);
                        }}
                        className={`min-h-[40px] px-3 rounded-lg text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap ${
                          appEmailMode === 'gmail_link'
                            ? 'bg-emerald-900 text-white'
                            : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {language === 'ur'
                          ? 'Gmail لنک'
                          : language === 'hi'
                            ? 'Gmail लिंक'
                            : 'Gmail Link'}
                      </button>
                    </div>
                  </div>

                  {appEmailMode === 'instant' ? (
                    <form
                      onSubmit={(e) => void handleInstantUpdateAppEmailAndPassword(e, false)}
                      className="space-y-4"
                    >
                      {appEmailFeedback && (
                        <div className="space-y-2.5">
                          <div
                            className={`rounded-xl px-4 py-3 text-sm font-bold border flex items-start gap-2.5 ${
                              appEmailFeedback.type === 'ok'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                : 'bg-rose-50 border-rose-300 text-rose-800'
                            }`}
                          >
                            {appEmailFeedback.type === 'ok' ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                            )}
                            <span>{appEmailFeedback.text}</span>
                          </div>
                        </div>
                      )}

                      {appEmailPendingTarget && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-4 space-y-2.5">
                          <p className="text-sm font-bold text-emerald-950">
                            {language === 'ur'
                              ? `نیا Gmail (${appEmailPendingTarget}) کھولیں، Firebase لنک پر کلک کریں، پھر نیچے ریفریش دبائیں:`
                              : language === 'hi'
                                ? `नया Gmail (${appEmailPendingTarget}) खोलें, Firebase लिंक क्लिक करें, फिर नीचे रिफ्रेश दबाएं:`
                                : `Open your NEW Gmail (${appEmailPendingTarget}), tap the Firebase link, then tap Refresh below:`}
                          </p>
                          <button
                            type="button"
                            disabled={refreshingAppEmail}
                            onClick={() => void handleRefreshAppLoginEmail()}
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <RefreshCw className={`w-4 h-4 ${refreshingAppEmail ? 'animate-spin' : ''}`} />
                            <span>
                              {language === 'ur'
                                ? 'میں نے لنک پر کلک کر دیا — ای میل ریفریش کریں'
                                : language === 'hi'
                                  ? 'मैंने लिंक पर क्लिक कर दिया — ईमेल रिफ्रेश करें'
                                  : 'I Clicked the Link — Refresh Email Now'}
                            </span>
                          </button>
                        </div>
                      )}

                      {isAppGoogleOnly ? (
                        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-950">
                          {language === 'ur'
                            ? 'آپ Google اکاؤنٹ سے لاگ ان ہیں۔ نیچے نیا ای میل و پاس ورڈ درج کر کے بٹن دبائیں اور Google پاپ اپ سے تصدیق مکمل کریں۔'
                            : language === 'hi'
                              ? 'आप Google अकाउंट से लॉगिन हैं। नीचे नया ईमेल व पासवर्ड दर्ज करके बटन दबाएं और Google पॉप-अप से सत्यापन पूरा करें।'
                              : 'You are signed in with Google. Enter your new email and password below and confirm via the Google popup.'}
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur'
                              ? 'موجودہ لاگ ان پاس ورڈ (تصدیق کے لیے) *'
                              : language === 'hi'
                                ? 'वर्तमान लॉगिन पासवर्ड (सत्यापन हेतु) *'
                                : 'Current Account Login Password (for verification) *'}
                          </label>
                          <div className="relative" dir="ltr">
                            <input
                              type={showAppEmailCurrentPass ? 'text' : 'password'}
                              required={!appAuthProviderInfo.hasGoogleProvider}
                              dir="ltr"
                              autoComplete="current-password"
                              value={appEmailCurrentPass}
                              onChange={(e) => setAppEmailCurrentPass(e.target.value)}
                              placeholder="••••••••"
                              className="w-full min-h-[48px] ps-4 pe-14 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            <button
                              type="button"
                              onClick={() => setShowAppEmailCurrentPass((v) => !v)}
                              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              {showAppEmailCurrentPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نیا لاگ ان ای میل پتہ *' : language === 'hi' ? 'नया लॉगिन ईमेल पता *' : 'New Login Email Address *'}
                          </label>
                          <input
                            type="email"
                            required
                            dir="ltr"
                            value={appNewEmail}
                            onChange={(e) => setAppNewEmail(e.target.value)}
                            placeholder="newmasjid@gmail.com"
                            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نئے ای میل کی تصدیق *' : language === 'hi' ? 'नए ईमेल की पुष्टि *' : 'Confirm New Email *'}
                          </label>
                          <input
                            type="email"
                            required
                            dir="ltr"
                            value={appConfirmNewEmail}
                            onChange={(e) => setAppConfirmNewEmail(e.target.value)}
                            placeholder="newmasjid@gmail.com"
                            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نیا لاگ ان پاس ورڈ (کم از کم 6 حروف) *' : language === 'hi' ? 'नया लॉगिन पासवर्ड (कम से कम 6 अक्षर) *' : 'New Login Password (min 6) *'}
                          </label>
                          <div className="relative" dir="ltr">
                            <input
                              type={showAppInstantPass ? 'text' : 'password'}
                              required
                              minLength={6}
                              dir="ltr"
                              autoComplete="new-password"
                              value={appInstantNewPass}
                              onChange={(e) => setAppInstantNewPass(e.target.value)}
                              placeholder="••••••••"
                              className="w-full min-h-[48px] ps-4 pe-14 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            <button
                              type="button"
                              onClick={() => setShowAppInstantPass((v) => !v)}
                              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              {showAppInstantPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نئے پاس ورڈ کی تصدیق *' : language === 'hi' ? 'नए पासवर्ड की पुष्टि *' : 'Confirm New Password *'}
                          </label>
                          <input
                            type={showAppInstantPass ? 'text' : 'password'}
                            required
                            minLength={6}
                            dir="ltr"
                            autoComplete="new-password"
                            value={appInstantConfirmPass}
                            onChange={(e) => setAppInstantConfirmPass(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="submit"
                          disabled={updatingAppEmail}
                          className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {updatingAppEmail ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-5 h-5 text-amber-300" />
                          )}
                          <span>
                            {updatingAppEmail
                              ? language === 'ur'
                                ? 'ای میل اور پاس ورڈ اپڈیٹ ہو رہا ہے...'
                                : language === 'hi'
                                  ? 'ईमेल और पासवर्ड अपडेट हो रहा है...'
                                  : 'Updating Email & Password...'
                              : language === 'ur'
                                ? 'فوری طور پر ای میل اور پاس ورڈ اپڈیٹ کریں'
                                : language === 'hi'
                                  ? 'तुरंत ईमेल और पासवर्ड अपडेट करें'
                                  : 'Update Email & Password Now'}
                          </span>
                        </button>

                        {appAuthProviderInfo.hasGoogleProvider && appAuthProviderInfo.hasPasswordProvider && (
                          <button
                            type="button"
                            disabled={updatingAppEmail}
                            onClick={(e) => void handleInstantUpdateAppEmailAndPassword(e, true)}
                            className="min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 border border-slate-300 text-slate-800 text-sm font-black cursor-pointer whitespace-nowrap"
                          >
                            {language === 'ur' ? 'Google سے تصدیق' : language === 'hi' ? 'Google से सत्यापित करें' : 'Verify with Google'}
                          </button>
                        )}
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={(e) => void handleUpdateAppLoginEmail(e, false)} className="space-y-4">
                      {appEmailFeedback && (
                        <div className="space-y-2.5">
                          <div
                            className={`rounded-xl px-4 py-3 text-sm font-bold border flex items-start gap-2.5 ${
                              appEmailFeedback.type === 'ok'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                : 'bg-rose-50 border-rose-300 text-rose-800'
                            }`}
                          >
                            {appEmailFeedback.type === 'ok' ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                            )}
                            <span>{appEmailFeedback.text}</span>
                          </div>
                          {appEmailFeedback.showDiag && (
                            <ul className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-sm text-amber-950 list-disc ps-6">
                              {emailUpdateChecklist.map((item) => (
                                <li key={item.id}>
                                  <span className="font-black">{item.title}:</span> {item.detail}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {appEmailPendingTarget && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-4 space-y-2.5">
                          <p className="text-sm font-bold text-emerald-950">
                            {language === 'ur'
                              ? `نیا Gmail (${appEmailPendingTarget}) کھولیں، Firebase لنک پر کلک کریں، پھر نیچے ریفریش دبائیں:`
                              : language === 'hi'
                                ? `नया Gmail (${appEmailPendingTarget}) खोलें, Firebase लिंक क्लिक करें, फिर नीचे रिफ्रेश दबाएं:`
                                : `Open your NEW Gmail (${appEmailPendingTarget}), tap the Firebase link, then tap Refresh below:`}
                          </p>
                          <button
                            type="button"
                            disabled={refreshingAppEmail}
                            onClick={() => void handleRefreshAppLoginEmail()}
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <RefreshCw className={`w-4 h-4 ${refreshingAppEmail ? 'animate-spin' : ''}`} />
                            <span>
                              {language === 'ur'
                                ? 'میں نے لنک پر کلک کر دیا — ای میل ریفریش کریں'
                                : language === 'hi'
                                  ? 'मैंने लिंक पर क्लिक कर दिया — ईमेल रिफ्रेश करें'
                                  : 'I Clicked the Link — Refresh Email Now'}
                            </span>
                          </button>
                        </div>
                      )}

                      {isAppGoogleOnly ? (
                        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-950">
                          {language === 'ur'
                            ? 'آپ Google اکاؤنٹ سے لاگ ان ہیں۔ نیچے بٹن دبانے پر Google پاپ اپ سے فوری تصدیق ہوگی اور نئے Gmail پر لنک چلا جائے گا۔'
                            : language === 'hi'
                              ? 'आप Google अकाउंट से लॉगिन हैं। नीचे बटन दबाने पर Google पॉप-अप से तुरंत सत्यापन होगा और नए Gmail पर लिंक चला जाएगा।'
                              : 'You are signed in with Google. Tapping Send below will verify your Google sign-in via popup and send the instant link to your new Gmail.'}
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur'
                              ? 'موجودہ لاگ ان پاس ورڈ (تصدیق کے لیے) *'
                              : language === 'hi'
                                ? 'वर्तमान लॉगिन पासवर्ड (सत्यापन हेतु) *'
                                : 'Current Account Password (for verification) *'}
                          </label>
                          <div className="relative" dir="ltr">
                            <input
                              type={showAppEmailCurrentPass ? 'text' : 'password'}
                              required={!appAuthProviderInfo.hasGoogleProvider}
                              dir="ltr"
                              autoComplete="current-password"
                              value={appEmailCurrentPass}
                              onChange={(e) => setAppEmailCurrentPass(e.target.value)}
                              placeholder="••••••••"
                              className="w-full min-h-[48px] ps-4 pe-14 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            <button
                              type="button"
                              onClick={() => setShowAppEmailCurrentPass((v) => !v)}
                              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              {showAppEmailCurrentPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نیا Gmail / ای میل پتہ *' : language === 'hi' ? 'नया Gmail / ईमेल पता *' : 'New Gmail / Email Address *'}
                          </label>
                          <input
                            type="email"
                            required
                            dir="ltr"
                            value={appNewEmail}
                            onChange={(e) => setAppNewEmail(e.target.value)}
                            placeholder="newemail@gmail.com"
                            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نئے ای میل کی تصدیق *' : language === 'hi' ? 'नए ईमेल की पुष्टि *' : 'Confirm New Email *'}
                          </label>
                          <input
                            type="email"
                            required
                            dir="ltr"
                            value={appConfirmNewEmail}
                            onChange={(e) => setAppConfirmNewEmail(e.target.value)}
                            placeholder="newemail@gmail.com"
                            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="submit"
                          disabled={updatingAppEmail || appEmailCooldown > 0}
                          className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer tabular-nums"
                        >
                          {updatingAppEmail ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : appEmailCooldown > 0 ? (
                            <Clock className="w-5 h-5 text-amber-300" />
                          ) : (
                            <Mail className="w-5 h-5 text-amber-300" />
                          )}
                          <span>
                            {updatingAppEmail
                              ? language === 'ur'
                                ? 'تصدیقی لنک بھیجا جا رہا ہے...'
                                : 'Sending Verification Link...'
                              : appEmailCooldown > 0
                                ? language === 'ur'
                                  ? `دوبارہ بھیجنے کے لیے ${appEmailCooldown} سیکنڈ انتظار کریں`
                                  : language === 'hi'
                                    ? `पुनः भेजने के लिए ${appEmailCooldown}s प्रतीक्षा करें`
                                    : `Resend Link in ${appEmailCooldown}s`
                                : language === 'ur'
                                  ? 'نئے Gmail پر تصدیقی لنک بھیجیں'
                                  : language === 'hi'
                                    ? 'नए Gmail पर सत्यापन लिंक भेजें'
                                    : 'Send Link to New Gmail'}
                          </span>
                        </button>

                        {appAuthProviderInfo.hasGoogleProvider && appAuthProviderInfo.hasPasswordProvider && (
                          <button
                            type="button"
                            disabled={updatingAppEmail || appEmailCooldown > 0}
                            onClick={(e) => void handleUpdateAppLoginEmail(e, true)}
                            className="min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 border border-slate-300 text-slate-800 text-sm font-black cursor-pointer whitespace-nowrap"
                          >
                            {language === 'ur' ? 'Google سے تصدیق' : language === 'hi' ? 'Google से सत्यापित करें' : 'Verify with Google'}
                          </button>
                        )}
                      </div>
                    </form>
                  )}
                </div>

                {/* Section B: Change / Reset Application Login Password */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                      <Lock className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span>
                        {language === 'ur'
                          ? 'ایپلیکیشن لاگ ان پاس ورڈ تبدیل / ری سیٹ کریں'
                          : language === 'hi'
                            ? 'एप्लिकेशन लॉगिन पासवर्ड बदलें / रीसेट करें'
                            : 'Change / Reset App Login Password'}
                      </span>
                    </h4>

                    <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-300 rounded-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setAppPassMode('in_app');
                          setAppPassFeedback(null);
                          setAppResetFeedback(null);
                        }}
                        className={`min-h-[40px] px-3.5 rounded-lg text-sm font-black cursor-pointer ${
                          appPassMode === 'in_app' ? 'bg-emerald-900 text-white' : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {language === 'ur' ? 'براہِ راست تبدیلی' : language === 'hi' ? 'सीधे बदलें' : 'In-App'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAppPassMode('email_link');
                          setAppPassFeedback(null);
                          setAppResetFeedback(null);
                        }}
                        className={`min-h-[40px] px-3.5 rounded-lg text-sm font-black cursor-pointer ${
                          appPassMode === 'email_link' ? 'bg-emerald-900 text-white' : 'text-slate-700 hover:text-slate-950'
                        }`}
                      >
                        {language === 'ur' ? 'ای میل ری سیٹ لنک' : language === 'hi' ? 'ईमेल रीसेट लिंक' : 'Reset Link'}
                      </button>
                    </div>
                  </div>

                  {appPassMode === 'in_app' ? (
                    <form onSubmit={(e) => void handleDirectAppPasswordChange(e, false)} className="space-y-4">
                      {appPassFeedback && (
                        <div
                          className={`rounded-xl px-4 py-3 text-sm font-bold border flex items-start gap-2.5 ${
                            appPassFeedback.type === 'ok'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                              : 'bg-rose-50 border-rose-300 text-rose-800'
                          }`}
                        >
                          {appPassFeedback.type === 'ok' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                          )}
                          <span>{appPassFeedback.text}</span>
                        </div>
                      )}

                      {isAppGoogleOnly ? (
                        <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-950">
                          {language === 'ur'
                            ? 'آپ Google اکاؤنٹ سے لاگ ان ہیں (پرانے پاس ورڈ کی ضرورت نہیں)۔ نیا پاس ورڈ لکھیں اور Google پاپ اپ سے تصدیق کر کے فوراً سیٹ کریں۔'
                            : language === 'hi'
                              ? 'आप Google अकाउंट से लॉगिन हैं (पुराने पासवर्ड की आवश्यकता नहीं है)। नया पासवर्ड लिखें और Google पॉप-अप से सत्यापित करके तुरंत सेट करें।'
                              : 'You are signed in with Google (no current password needed). Enter a new password below and verify via Google popup to set it immediately.'}
                        </div>
                      ) : (
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'موجودہ پاس ورڈ *' : language === 'hi' ? 'वर्तमान पासवर्ड *' : 'Current Password *'}
                          </label>
                          <div className="relative" dir="ltr">
                            <input
                              type={showAppCurrentPass ? 'text' : 'password'}
                              required={!appAuthProviderInfo.hasGoogleProvider}
                              dir="ltr"
                              autoComplete="current-password"
                              value={appCurrentPass}
                              onChange={(e) => setAppCurrentPass(e.target.value)}
                              placeholder="••••••••"
                              className="w-full min-h-[48px] ps-4 pe-14 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            <button
                              type="button"
                              onClick={() => setShowAppCurrentPass((v) => !v)}
                              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              {showAppCurrentPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نیا پاس ورڈ (کم از کم 6 حروف) *' : language === 'hi' ? 'नया पासवर्ड (कम से कम 6 अक्षर) *' : 'New Password (min 6) *'}
                          </label>
                          <div className="relative" dir="ltr">
                            <input
                              type={showAppNewPass ? 'text' : 'password'}
                              required
                              minLength={6}
                              dir="ltr"
                              autoComplete="new-password"
                              value={appNewPass}
                              onChange={(e) => setAppNewPass(e.target.value)}
                              placeholder="••••••••"
                              className="w-full min-h-[48px] ps-4 pe-14 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                            />
                            <button
                              type="button"
                              onClick={() => setShowAppNewPass((v) => !v)}
                              className="absolute end-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                            >
                              {showAppNewPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-slate-800 mb-1.5">
                            {language === 'ur' ? 'نئے پاس ورڈ کی تصدیق *' : language === 'hi' ? 'नए पासवर्ड की पुष्टि *' : 'Confirm New Password *'}
                          </label>
                          <input
                            type={showAppNewPass ? 'text' : 'password'}
                            required
                            minLength={6}
                            dir="ltr"
                            autoComplete="new-password"
                            value={appConfirmPass}
                            onChange={(e) => setAppConfirmPass(e.target.value)}
                            placeholder="••••••••"
                            className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <button
                          type="submit"
                          disabled={updatingAppPass}
                          className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {updatingAppPass ? <Loader2 className="w-5 h-5 animate-spin" /> : <KeyRound className="w-5 h-5 text-amber-300" />}
                          <span>
                            {updatingAppPass
                              ? language === 'ur'
                                ? 'پاس ورڈ اپڈیٹ ہو رہا ہے...'
                                : language === 'hi'
                                  ? 'पासवर्ड अपडेट हो रहा है...'
                                  : 'Updating Password...'
                              : isAppGoogleOnly
                                ? language === 'ur'
                                  ? 'Google سے تصدیق کر کے پاس ورڈ سیٹ کریں'
                                  : language === 'hi'
                                    ? 'Google से सत्यापित करके पासवर्ड सेट करें'
                                    : 'Verify with Google & Set Password'
                                : language === 'ur'
                                  ? 'نیا ایپ پاس ورڈ محفوظ کریں'
                                  : language === 'hi'
                                    ? 'नया ऐप पासवर्ड सहेजें'
                                    : 'Update App Password'}
                          </span>
                        </button>

                        {appAuthProviderInfo.hasGoogleProvider && appAuthProviderInfo.hasPasswordProvider && (
                          <button
                            type="button"
                            disabled={updatingAppPass}
                            onClick={(e) => void handleDirectAppPasswordChange(e, true)}
                            className="min-h-[48px] px-4 py-3 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 border border-slate-300 text-slate-800 text-sm font-black cursor-pointer whitespace-nowrap"
                          >
                            {language === 'ur'
                              ? 'Google سے تصدیق کریں'
                              : language === 'hi'
                                ? 'Google से सत्यापित करें'
                                : 'Verify with Google'}
                          </button>
                        )}
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={handleSendAppPasswordResetLink} className="space-y-4">
                      {appResetFeedback && (
                        <div className="space-y-2.5">
                          <div
                            className={`rounded-xl px-4 py-3 text-sm font-bold border flex items-start gap-2.5 ${
                              appResetFeedback.type === 'ok'
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                : 'bg-rose-50 border-rose-300 text-rose-800'
                            }`}
                          >
                            {appResetFeedback.type === 'ok' ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                            )}
                            <span>{appResetFeedback.text}</span>
                          </div>
                          {appResetFeedback.showDiag && (
                            <ul className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-sm text-amber-950 list-disc ps-6">
                              {passwordResetChecklist.map((item) => (
                                <li key={item.id}>
                                  <span className="font-black">{item.title}:</span> {item.detail}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-bold text-slate-800 mb-1.5">
                          {language === 'ur'
                            ? 'رجسٹرڈ ای میل پتہ *'
                            : language === 'hi'
                              ? 'पंजीकृत ईमेल पता *'
                              : 'Registered Account Email *'}
                        </label>
                        <input
                          type="email"
                          required
                          dir="ltr"
                          value={appResetEmail}
                          onChange={(e) => setAppResetEmail(e.target.value)}
                          placeholder="account@example.com"
                          className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-base text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={sendingAppResetLink || appResetCooldown > 0}
                        className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer tabular-nums"
                      >
                        {sendingAppResetLink ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : appResetCooldown > 0 ? (
                          <Clock className="w-5 h-5 text-amber-300" />
                        ) : (
                          <Mail className="w-5 h-5 text-amber-300" />
                        )}
                        <span>
                          {appResetCooldown > 0
                            ? language === 'ur'
                              ? `دوبارہ بھیجنے کے لیے ${appResetCooldown} سیکنڈ انتظار کریں`
                              : `Wait ${appResetCooldown}s`
                            : language === 'ur'
                              ? 'پاس ورڈ ری سیٹ لنک ای میل پر بھیجیں'
                              : language === 'hi'
                                ? 'पासवर्ड रीसेट लिंक ईमेल पर भेजें'
                                : 'Send Password Reset Link'}
                        </span>
                      </button>
                    </form>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[46px] px-5 py-2.5 text-sm sm:text-base font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                  >
                    {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
                  </button>
                </div>
              </div>
            )}

        {/* TAB 2: Received Feedback Messages (STRICTLY ADMIN ONLY) */}
        {isAdminRole && editorSubTab === 'feedback' && (
          <div className="p-6 space-y-3.5 overflow-y-auto max-h-[calc(80vh-60px)]">
            
            <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-start gap-2">
              <Mail className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">jamamasjiddaharpur@gmail.com</span>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  {language === 'ur'
                    ? 'تمام فیڈبیک اس ای میل پر ڈائریکٹ بھیجے جاتے ہیں اور یہاں محفوظ ریکارڈ دیکھا جا سکتا ہے۔'
                    : 'All feedback is delivered directly to this inbox and archived here.'}
                </p>
              </div>
            </div>

            {loadingFeedback ? (
              <div className="py-12 text-center text-slate-400">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-600" />
                <p className="text-xs">{language === 'ur' ? 'پیغامات لوڈ ہو رہے ہیں...' : 'Loading feedback...'}</p>
              </div>
            ) : feedbackList.length === 0 ? (
              <div className="py-12 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6">
                <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h5 className="text-xs font-bold text-slate-700">
                  {language === 'ur' ? 'ابھی تک کوئی فیڈبیک موصول نہیں ہوا' : 'No feedback messages received yet'}
                </h5>
                <p className="text-[11px] text-slate-400 mt-1">
                  {language === 'ur' ? 'جب بھی کوئی صارف فیڈبیک فارم جمع کرے گا وہ یہاں ظاہر ہوگا۔' : 'Messages submitted by users will appear here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {feedbackList.map((item) => (
                  <div 
                    key={item.id}
                    className={`p-4 rounded-xl border transition-all text-xs space-y-2.5 ${
                      item.status === 'reviewed' 
                        ? 'bg-slate-50 border-slate-200 opacity-80' 
                        : 'bg-white border-emerald-300 shadow-xs'
                    }`}
                  >
                    {/* Header: Name, Category, Date */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 text-sm">{item.name}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.category === 'suggestion' ? 'bg-amber-100 text-amber-800' :
                          item.category === 'issue' ? 'bg-rose-100 text-rose-800' :
                          item.category === 'appreciation' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {item.category === 'suggestion' ? 'مشورہ / تجویز' :
                           item.category === 'issue' ? 'شکایت / Issue' :
                           item.category === 'appreciation' ? 'تعریف و ستائش' : 'عام'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span className={item.status === 'reviewed' ? 'text-slate-500 font-semibold' : 'text-emerald-700 font-bold'}>
                          {item.status === 'reviewed' ? 'جانچ لیا گیا (Reviewed)' : 'نیا (New)'}
                        </span>
                      </div>
                    </div>

                    {/* Contact details */}
                    <div className="flex items-center gap-2 text-slate-600 text-[11px]">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span className="font-semibold text-slate-800">{item.contact}</span>
                      {item.subject && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-700 font-medium italic">"{item.subject}"</span>
                        </>
                      )}
                    </div>

                    {/* Message body */}
                    <div className="p-3 bg-slate-50 rounded-lg text-slate-800 leading-relaxed font-medium whitespace-pre-wrap">
                      {item.message}
                    </div>

                    {/* Footer buttons */}
                    <div className="flex items-center justify-between pt-1 text-[11px]">
                      <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>jamamasjiddaharpur@gmail.com</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleReviewed(item.id, item.status)}
                          className="text-slate-600 hover:text-emerald-700 font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
                        >
                          {item.status === 'reviewed' ? 'مارک ان ریڈ (Unread)' : 'جانچ لیا (Mark Reviewed)'}
                        </button>
                        {confirmDeleteFeedbackId === item.id ? (
                          <button
                            type="button"
                            onClick={() => void handleDeleteFeedback(item.id)}
                            className="bg-rose-600 text-white font-black px-2 py-1 rounded-lg text-[10px] cursor-pointer"
                          >
                            {language === 'ur' ? 'حذف؟' : 'Confirm'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteFeedbackId(item.id)}
                            className="text-rose-600 hover:text-rose-800 p-1 rounded-lg hover:bg-rose-50 cursor-pointer"
                            title="حذف کریں / Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'بند کریں' : 'Close'}
              </button>
            </div>

            </div>
            )}

            {/* TAB 2b: Admin-Only Accounts Oversight & Activity Monitor */}
            {isAdminRole && editorSubTab === 'accounts' && renderAccountsOversightPanel(false)}

            {/* TAB 3: Admin-Only Live Users & Locations */}
            {isAdminRole && editorSubTab === 'live_users' && renderLiveUsersPanel(false)}

      </div>
    )}

        {/* Step 4: Admin-Only Direct Live Users & Locations View */}
        {step === 'live_users' && isAdminRole && (
          <div className="flex flex-col max-h-[85vh]">
            {renderLiveUsersPanel(true)}
          </div>
        )}

        {/* Step 5: Admin-Only Direct Accounts Oversight & Activity Monitor View */}
        {step === 'accounts' && isAdminRole && (
          <div className="flex flex-col max-h-[85vh]">
            {renderAccountsOversightPanel(true)}
          </div>
        )}

      </div>
    </div>
  );

  return createPortal(modalMarkup, document.body);
};
