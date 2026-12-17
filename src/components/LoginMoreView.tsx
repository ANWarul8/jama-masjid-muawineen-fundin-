import React, { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useMosque, DEFAULT_TENANT_ID } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { auth, db, sanitizeForFirestore } from '../lib/firebase';
import {
  sendHardenedPasswordReset,
  getResetCooldownSeconds,
  getPasswordResetChecklist,
} from '../lib/passwordResetHelper';
import { realtimeClient } from '../lib/realtimeClient';
import { Language, TenantRole } from '../types';
import { TabType } from './Navigation';
import { PWAInstallModal } from './PWAInstallModal';
import { sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import {
  ShieldCheck,
  KeyRound,
  Mail,
  Lock,
  Delete,
  Eye,
  EyeOff,
  Building2,
  PlusCircle,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Video,
  BookOpen,
  Globe,
  Volume2,
  VolumeX,
  Smartphone,
  MessageSquareHeart,
  ChevronRight,
  HelpCircle,
  Phone,
  MessageCircle,
  Send,
  X,
  Crown,
  UserCog,
  HeartHandshake,
  GraduationCap,
  Clock,
  Info,
} from 'lucide-react';

interface LoginMoreViewProps {
  onAuthenticated: (targetTab: 'jama_masjid' | 'muawineen' | 'madrasa_nizamia') => void;
  onOpenToolTab: (tab: TabType) => void;
  onOpenFeedback: () => void;
}

export const LoginMoreView: React.FC<LoginMoreViewProps> = ({
  onAuthenticated,
  onOpenToolTab,
  onOpenFeedback,
}) => {
  const {
    language,
    setLanguage,
    tenants,
    loginAdminWithEmailPassword,
    loginWithGoogleForTenant,
    loginWithRoleCredentials,
    loginMemberWithPin,
    registerNewTenant,
    getDefaultAuthorizedTab,
  } = useMosque();

  const {
    notificationPermission,
    enableAllUserAlerts,
    userSilentMode,
    toggleUserSilentMode,
    openSettings: _openSettings,
  } = usePrayerAlerts();

  const isUrdu = language === 'ur';

  // Dual-Mode Login Switch: 'member_pin' | 'admin'
  const [authMode, setAuthMode] = useState<'member_pin' | 'admin'>('member_pin');
  const [selectedTenantId, setSelectedTenantId] = useState<string>(
    tenants[0]?.id || DEFAULT_TENANT_ID
  );

  // Member PIN state (dynamically synced to mosque's configured 4 or 6 digits)
  const [configuredPinLength, setConfiguredPinLength] = useState<4 | 6>(4);
  const [pinLengthLoading, setPinLengthLoading] = useState<boolean>(false);
  const [pinDigits, setPinDigits] = useState<string>('');
  const [pinSubmitting, setPinSubmitting] = useState<boolean>(false);

  // Forgot PIN recovery state (shows committee contact + sends Admin Inbox request)
  const [showForgotPin, setShowForgotPin] = useState<boolean>(false);
  const [committeeContact, setCommitteeContact] = useState<{
    mosqueName: string;
    presidentName: string;
    treasurerName: string;
    phone: string;
    address: string;
  } | null>(null);
  const [contactLoading, setContactLoading] = useState<boolean>(false);
  const [recoveryName, setRecoveryName] = useState<string>('');
  const [recoveryPhone, setRecoveryPhone] = useState<string>('');
  const [recoveryNote, setRecoveryNote] = useState<string>('');
  const [recoverySubmitting, setRecoverySubmitting] = useState<boolean>(false);
  const [recoverySuccess, setRecoverySuccess] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);

  // Officer Role Selection & Multi-Method Login state
  const [selectedAdminRole, setSelectedAdminRole] = useState<Exclude<TenantRole, 'member_readonly'>>('sadar');
  const [officerAuthMethod, setOfficerAuthMethod] = useState<'email_google' | 'role_id'>('email_google');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [adminSubmitting, setAdminSubmitting] = useState<boolean>(false);
  const [googleSubmitting, setGoogleSubmitting] = useState<boolean>(false);

  // Committee Role ID & Password login state
  const [roleLoginId, setRoleLoginId] = useState<string>('');
  const [roleLoginPass, setRoleLoginPass] = useState<string>('');
  const [showRolePass, setShowRolePass] = useState<boolean>(false);
  const [roleSubmitting, setRoleSubmitting] = useState<boolean>(false);

  // Forgot Password (Hardened Firebase Auth sendPasswordResetEmail with 60s cooldown + diagnostics)
  const [showForgotPassword, setShowForgotPassword] = useState<boolean>(false);
  const [resetEmail, setResetEmail] = useState<string>('');
  const [resetSubmitting, setResetSubmitting] = useState<boolean>(false);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetCooldownSec, setResetCooldownSec] = useState<number>(0);
  const [showResetDiagnostics, setShowResetDiagnostics] = useState<boolean>(false);

  useEffect(() => {
    if (!showForgotPassword) return;
    setResetCooldownSec(getResetCooldownSeconds(resetEmail));
  }, [showForgotPassword, resetEmail]);

  useEffect(() => {
    if (resetCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setResetCooldownSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resetCooldownSec]);

  // New Mosque Registration toggle
  const [showRegisterForm, setShowRegisterForm] = useState<boolean>(false);
  const [regNameEn, setRegNameEn] = useState<string>('');
  const [regNameUr, setRegNameUr] = useState<string>('');
  const [regCity, setRegCity] = useState<string>('');
  const [regCode, setRegCode] = useState<string>('');
  const [regSadarName, setRegSadarName] = useState<string>('');
  const [regSadarEmail, setRegSadarEmail] = useState<string>('');
  const [regSadarId, setRegSadarId] = useState<string>('sadar');
  const [regSadarPass, setRegSadarPass] = useState<string>('');
  const [regSubmitting, setRegSubmitting] = useState<boolean>(false);

  // Feedback message
  const [authError, setAuthError] = useState<string | null>(null);
  const [authHint, setAuthHint] = useState<string | null>(null);

  // Fetch exact configured Member PIN length (4 or 6 digits) for selected mosque
  useEffect(() => {
    let cancelled = false;
    setPinLengthLoading(true);
    fetch(`/api/auth/member-pin/status?tenantId=${encodeURIComponent(selectedTenantId)}`, {
      cache: 'no-store',
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        const nextLen: 4 | 6 = data && data.length === 6 ? 6 : 4;
        setConfiguredPinLength(nextLen);
        setPinDigits((prev) => prev.slice(0, nextLen));
      })
      .catch(() => {
        if (!cancelled) {
          setConfiguredPinLength(4);
          setPinDigits((prev) => prev.slice(0, 4));
        }
      })
      .finally(() => {
        if (!cancelled) setPinLengthLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedTenantId]);

  // Live update PIN box count if Sadar/Khazanchi rotates PIN while login screen is open
  useEffect(() => {
    const unsubscribe = realtimeClient.subscribeMessages((msg) => {
      if (msg?.type === 'member_pin:rotated') {
        const msgTenant = typeof msg.tenantId === 'string' ? msg.tenantId : '';
        if (!msgTenant || msgTenant === selectedTenantId) {
          if (msg.length === 4 || msg.length === 6) {
            setConfiguredPinLength(msg.length);
            setPinDigits('');
            setAuthError(null);
          }
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [selectedTenantId]);

  // Load non-sensitive committee contact info for Forgot PIN drawer
  useEffect(() => {
    if (!showForgotPin) return;
    let cancelled = false;
    setContactLoading(true);
    const tenantObj = tenants.find((t) => t.id === selectedTenantId);
    const settingsRef =
      selectedTenantId === DEFAULT_TENANT_ID
        ? doc(db, 'mosque_settings', 'general')
        : doc(db, 'tenants', selectedTenantId, 'settings', 'general');

    getDoc(settingsRef)
      .then((snap) => {
        if (cancelled) return;
        const data = snap.exists() ? (snap.data() as Record<string, any>) : {};
        setCommitteeContact({
          mosqueName:
            (isUrdu
              ? data.mosqueNameUrdu || tenantObj?.nameUrdu
              : language === 'hi'
                ? data.mosqueNameHindi || tenantObj?.nameHindi
                : data.mosqueNameEnglish || tenantObj?.nameEnglish) ||
            tenantObj?.nameEnglish ||
            'Mosque Committee',
          presidentName: sanitizeInstitutionalLabel(String(data.presidentName || '').trim(), ''),
          treasurerName: sanitizeInstitutionalLabel(String(data.treasurerName || '').trim(), ''),
          phone: String(data.phone || '').trim(),
          address: String(data.address || tenantObj?.city || '').trim(),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setCommitteeContact({
            mosqueName: tenantObj?.nameEnglish || 'Mosque Committee',
            presidentName: '',
            treasurerName: '',
            phone: '',
            address: tenantObj?.city || '',
          });
        }
      })
      .finally(() => {
        if (!cancelled) setContactLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [showForgotPin, selectedTenantId, tenants, isUrdu, language]);


  const handleMemberPinSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError(null);
    setAuthHint(null);
    if (pinDigits.length !== configuredPinLength) {
      setAuthError(
        isUrdu
          ? `براہِ کرم مکمل ${configuredPinLength} ہندسوں کا ممبر پن درج کریں۔`
          : language === 'hi'
            ? `कृपया पूरे ${configuredPinLength} अंकों का मेंबर पिन दर्ज करें।`
            : `Please enter the complete ${configuredPinLength}-digit Member PIN.`
      );
      return;
    }
    setPinSubmitting(true);
    try {
      const res = await loginMemberWithPin(selectedTenantId, pinDigits);
      if (res.success && res.session) {
        setPinDigits('');
        onAuthenticated(getDefaultAuthorizedTab(res.session.role));
      } else {
        setAuthError(res.error || 'Incorrect Member PIN.');
      }
    } finally {
      setPinSubmitting(false);
    }
  };

  const handleSubmitPinRecoveryRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError(null);
    setRecoverySuccess(null);

    const cleanName = recoveryName.trim();
    const cleanPhone = recoveryPhone.trim();
    const cleanNote = recoveryNote.trim();

    if (cleanName.length < 2) {
      setRecoveryError(
        isUrdu
          ? 'براہِ کرم اپنا پورا نام درج کریں۔'
          : language === 'hi'
            ? 'कृपया अपना पूरा नाम दर्ज करें।'
            : 'Please enter your full name.'
      );
      return;
    }
    if (cleanPhone.length < 7) {
      setRecoveryError(
        isUrdu
          ? 'براہِ کرم درست موبائل نمبر درج کریں تاکہ صدر/خزانچی رابطہ کر سکیں۔'
          : language === 'hi'
            ? 'कृपया सही मोबाइल नंबर दर्ज करें ताकि सदर/ख़ज़ांची संपर्क कर सकें।'
            : 'Please enter a valid mobile number so the Sadar/Khazanchi can reach you.'
      );
      return;
    }

    setRecoverySubmitting(true);
    try {
      const tenantObj = tenants.find((t) => t.id === selectedTenantId);
      const mosqueLabel = tenantObj?.nameEnglish || selectedTenantId;
      const submissionId = `pinreq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      await setDoc(
        doc(db, 'feedback_submissions', submissionId),
        sanitizeForFirestore({
          id: submissionId,
          name: cleanName,
          contact: cleanPhone,
          category: 'pin_recovery',
          subject: `[PIN Recovery] ${mosqueLabel} — ${cleanName}`,
          message:
            cleanNote ||
            `Member requested the current ${configuredPinLength}-digit Read-Only Member PIN for ${mosqueLabel}.`,
          status: 'unread',
          createdAt: new Date().toISOString(),
          emailSent: false,
          targetEmail: '',
          tenantId: selectedTenantId,
        })
      );

      setRecoveryName('');
      setRecoveryPhone('');
      setRecoveryNote('');
      setRecoverySuccess(
        isUrdu
          ? 'آپ کی درخواست صدر / خزانچی کے ایڈمن ان باکس میں محفوظ طریقے سے بھیج دی گئی ہے۔'
          : language === 'hi'
            ? 'आपका अनुरोध सदर / ख़ज़ांची के एडमिन इनबॉक्स में सुरक्षित रूप से भेज दिया गया है।'
            : 'Your PIN recovery request has been delivered securely to the Sadar / Khazanchi Admin Inbox.'
      );
    } catch (err) {
      console.error('PIN recovery request write failed:', err);
      setRecoveryError(
        isUrdu
          ? 'درخواست بھیجنے میں مسئلہ پیش آیا۔ براہِ کرم اوپر دیے گئے فون یا واٹس ایپ کے ذریعے رابطہ کریں۔'
          : language === 'hi'
            ? 'अनुरोध भेजने में समस्या हुई। कृपया ऊपर दिए गए फ़ोन या व्हाट्सएप से संपर्क करें।'
            : 'Could not send request right now. Please contact the Sadar/Khazanchi via phone or WhatsApp above.'
      );
    } finally {
      setRecoverySubmitting(false);
    }
  };

  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    setResetSubmitting(true);
    try {
      const res = await sendHardenedPasswordReset(resetEmail, language);
      if (res.cooldownSeconds > 0) {
        setResetCooldownSec(res.cooldownSeconds);
      }
      if (res.showDiagnostics) {
        setShowResetDiagnostics(true);
      }
      if (res.ok) {
        setResetSuccess(res.message);
      } else {
        setResetError(res.message);
      }
    } finally {
      setResetSubmitting(false);
    }
  };

  const handleRoleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthHint(null);
    setRoleSubmitting(true);
    try {
      const res = await loginWithRoleCredentials(
        selectedTenantId,
        selectedAdminRole,
        roleLoginId,
        roleLoginPass
      );
      if (res.success && res.session) {
        setRoleLoginPass('');
        onAuthenticated(getDefaultAuthorizedTab(res.session.role));
      } else {
        setAuthError(res.error || 'Invalid Role ID or Password.');
      }
    } finally {
      setRoleSubmitting(false);
    }
  };

  const handleAdminEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthHint(null);
    setAdminSubmitting(true);
    try {
      const res = await loginAdminWithEmailPassword(
        selectedTenantId,
        adminEmail,
        adminPassword,
        selectedAdminRole
      );
      if (res.success && res.session) {
        setAdminPassword('');
        onAuthenticated(getDefaultAuthorizedTab(res.session.role));
      } else {
        setAuthError(res.error || 'Admin sign-in failed.');
        if (res.needsProviderSetup) {
          setAuthHint(
            isUrdu
              ? 'نوٹ: Firebase Console → Authentication → Sign-in method میں Email/Password آن کریں، یا فوراً Google سائن اِن استعمال کریں۔'
              : language === 'hi'
                ? 'नोट: Firebase Console → Authentication → Sign-in method में Email/Password चालू करें, या तुरंत Google साइन-इन उपयोग करें।'
                : 'Tip: Enable Email/Password under Firebase Console → Authentication → Sign-in method, or use Google Sign-In below right away.'
          );
        }
      }
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleGoogleAdminLogin = async () => {
    setAuthError(null);
    setAuthHint(null);
    setGoogleSubmitting(true);
    try {
      const res = await loginWithGoogleForTenant(selectedTenantId, selectedAdminRole);
      if (res.success && res.session) {
        onAuthenticated(getDefaultAuthorizedTab(res.session.role));
      } else {
        setAuthError(res.error || 'Google sign-in failed.');
      }
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleRegisterMosque = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setRegSubmitting(true);
    try {
      const res = await registerNewTenant({
        nameEnglish: regNameEn,
        nameUrdu: regNameUr || regNameEn,
        nameHindi: regNameEn,
        city: regCity,
        code: regCode,
        sadarName: regSadarName,
        sadarEmail: regSadarEmail,
        sadarId: regSadarId,
        sadarPass: regSadarPass,
      });
      if (res.success && res.session) {
        onAuthenticated(getDefaultAuthorizedTab(res.session.role));
      } else {
        setAuthError(res.error || 'Could not register mosque.');
      }
    } finally {
      setRegSubmitting(false);
    }
  };

  const languages: Array<{ code: Language; label: string }> = [
    { code: 'ur', label: 'اردو' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'en', label: 'English' },
  ];


  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Dual-Mode Secure Authentication Portal */}
      <section className="rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Top Portal Strip */}
        <div className="bg-slate-900 text-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white">
                  {isUrdu
                    ? 'محفوظ لاگ ان پورٹل (ایڈمن و ممبر)'
                    : language === 'hi'
                      ? 'सुरक्षित लॉगिन पोर्टल (एडमिन व मेंबर)'
                      : 'Secure Portal Login (Admin & Members)'}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {isUrdu
                    ? 'مسجد، معاونین فنڈنگ اور مدرسہ کے مالی کھاتوں تک رسائی'
                    : language === 'hi'
                      ? 'मस्जिद, मुआविनीन फंडिंग और मदरसा खातों तक सुरक्षित पहुँच'
                      : 'Access Masjid Management, Muawineen Funding & Madrasa Nizamia ledgers'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowRegisterForm((v) => !v);
                setAuthError(null);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-emerald-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>
                {showRegisterForm
                  ? isUrdu ? 'واپس لاگ ان' : language === 'hi' ? 'वापस लॉगिन' : 'Back to Login'
                  : isUrdu ? 'نئی مسجد رجسٹر' : language === 'hi' ? 'नई मस्जिद जोड़ें' : 'Register Mosque'}
              </span>
            </button>
          </div>

          {/* Mosque / Community Tenant Selector */}
          {!showRegisterForm && (
            <div className="mt-4">
              <label className="text-[11px] font-bold text-slate-300 block mb-1.5">
                {isUrdu
                  ? 'مسجد / کمیونٹی منتخب کریں'
                  : language === 'hi'
                    ? 'मस्जिद / कम्युनिटी चुनें'
                    : 'Select Mosque / Community'}
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-emerald-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedTenantId}
                  onChange={(e) => {
                    setSelectedTenantId(e.target.value);
                    setAuthError(null);
                  }}
                  className="w-full min-h-[44px] bg-slate-800 border border-slate-700 text-white text-sm font-bold rounded-xl ps-10 pe-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {isUrdu
                        ? `${t.nameUrdu || t.nameEnglish} (${t.code})`
                        : language === 'hi'
                          ? `${t.nameHindi || t.nameEnglish} (${t.code})`
                          : `${t.nameEnglish} (${t.code})`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7">
          {showRegisterForm ? (
            <form onSubmit={handleRegisterMosque} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'مسجد کا نام (انگریزی)' : language === 'hi' ? 'मस्जिद का नाम (English)' : 'Mosque Name (English)'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={regNameEn}
                    onChange={(e) => setRegNameEn(e.target.value)}
                    placeholder="e.g. Jama Masjid Noor"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'مسجد کا نام (اردو)' : language === 'hi' ? 'मस्जिद का नाम (उर्दू/हिन्दी)' : 'Mosque Name (Urdu/Local)'}
                  </label>
                  <input
                    type="text"
                    value={regNameUr}
                    onChange={(e) => setRegNameUr(e.target.value)}
                    placeholder="جامع مسجد نور"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'شہر / گاؤں' : language === 'hi' ? 'शहर / गाँव' : 'City / Village'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'منفرد مسجد کوڈ' : language === 'hi' ? 'यूनिक मस्जिद कोड' : 'Unique Mosque Code'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={regCode}
                    onChange={(e) => setRegCode(e.target.value.toUpperCase())}
                    placeholder="NOOR01"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono font-bold uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'صدر کا نام' : language === 'hi' ? 'सदर का नाम' : 'Sadar Name'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={regSadarName}
                    onChange={(e) => setRegSadarName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'صدر گوگل / ایڈمن ای میل' : language === 'hi' ? 'सदर ईमेल (Google/Email Login)' : 'Sadar Admin Email'} *
                  </label>
                  <input
                    type="email"
                    required
                    value={regSadarEmail}
                    onChange={(e) => setRegSadarEmail(e.target.value)}
                    placeholder="sadar@example.com"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'صدر یوزر آئی ڈی' : language === 'hi' ? 'सदर यूज़र आईडी' : 'Sadar ID'} *
                  </label>
                  <input
                    type="text"
                    required
                    value={regSadarId}
                    onChange={(e) => setRegSadarId(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    {isUrdu ? 'پاس ورڈ' : language === 'hi' ? 'पासवर्ड' : 'Password'} *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={regSadarPass}
                    onChange={(e) => setRegSadarPass(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {authError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full min-h-[48px] rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {regSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>
                  {isUrdu ? 'نئی مسجد رجسٹر کریں' : language === 'hi' ? 'नई मस्जिद रजिस्टर करें' : 'Create Isolated Mosque Workspace'}
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Dual-Mode Segmented Control */}
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('member_pin');
                    setAuthError(null);
                    setAuthHint(null);
                  }}
                  className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    authMode === 'member_pin'
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'ممبر پن (صرف مطالعہ)'
                      : language === 'hi'
                        ? 'मेंबर पिन (रीड-ओनली)'
                        : 'Member PIN (Read-Only)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('admin');
                    setAuthError(null);
                    setAuthHint(null);
                  }}
                  className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    authMode === 'admin'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'ایڈمن (صدر / خزانچی)'
                      : language === 'hi'
                        ? 'एडमिन (सदर / ख़ज़ांची)'
                        : 'Admin (Sadar / Khazanchi)'}
                  </span>
                </button>
              </div>

              {/* Error & Guidance Banners */}
              {authError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}
              {authHint && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs font-semibold text-amber-900">
                  {authHint}
                </div>
              )}

              {/* MODE 1: MEMBER PIN READ-ONLY KEYPAD */}
              {authMode === 'member_pin' ? (
                <div className="max-w-sm mx-auto space-y-5">
                  <form onSubmit={handleMemberPinSubmit} className="space-y-5">
                    <div className="text-center space-y-1">
                      <p className="text-sm font-black text-slate-900 tabular-nums">
                        {isUrdu
                          ? `${configuredPinLength} ہندسوں کا ممبر پن درج کریں`
                          : language === 'hi'
                            ? `${configuredPinLength} अंकों का मेंबर पिन दर्ज करें`
                            : `Enter ${configuredPinLength}-Digit Member PIN`}
                      </p>
                      <p className="text-xs text-slate-500">
                        {isUrdu
                          ? 'مسجد، معاونین اور مدرسہ کی رپورٹس صرف دیکھنے (Read-Only) کے لیے'
                          : language === 'hi'
                            ? 'मस्जिद, मुआविनीन और मदरसा रिपोर्ट्स केवल देखने (Read-Only) के लिए'
                            : 'Read-Only access to Masjid, Muawineen & Madrasa financial ledgers'}
                      </p>
                    </div>

                    {/* Dynamic Masked PIN Boxes (strictly matches mosque's 4 or 6-digit PIN length) */}
                    <div className="space-y-2.5">
                      <div
                        className="flex items-center justify-center gap-2.5"
                        dir="ltr"
                        aria-label={`${configuredPinLength}-digit PIN`}
                      >
                        {Array.from({ length: configuredPinLength }, (_, idx) => {
                          const filled = idx < pinDigits.length;
                          return (
                            <div
                              key={idx}
                              className={`${
                                configuredPinLength === 4 ? 'w-12 h-13' : 'w-10 h-12'
                              } rounded-xl border-2 flex items-center justify-center transition-all ${
                                filled
                                  ? 'border-emerald-600 bg-emerald-50'
                                  : 'border-slate-300 bg-white'
                              }`}
                            >
                              {filled ? (
                                <span className="w-3 h-3 rounded-full bg-emerald-700" />
                              ) : null}
                            </div>
                          );
                        })}
                      </div>

                      <input
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={configuredPinLength}
                        value={pinDigits}
                        onChange={(e) => {
                          setAuthError(null);
                          setPinDigits(
                            e.target.value.replace(/\D/g, '').slice(0, configuredPinLength)
                          );
                        }}
                        placeholder={
                          isUrdu
                            ? `${configuredPinLength} ہندسوں کا پن درج کریں`
                            : language === 'hi'
                              ? `${configuredPinLength} अंकों का पिन दर्ज करें`
                              : `Enter ${configuredPinLength}-digit PIN`
                        }
                        className="w-full min-h-[48px] text-center font-mono tracking-[0.45em] text-lg font-black bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={
                        pinSubmitting ||
                        pinLengthLoading ||
                        pinDigits.length !== configuredPinLength
                      }
                      className="w-full min-h-[48px] rounded-2xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-sm font-black flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20 transition-colors cursor-pointer"
                    >
                      {pinSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <KeyRound className="w-4 h-4" />
                      )}
                      <span>
                        {isUrdu
                          ? 'مالی رپورٹس کھولیں (صرف مطالعہ)'
                          : language === 'hi'
                            ? 'वित्तीय रिपोर्ट्स खोलें (रीड-ओनली)'
                            : 'Unlock Read-Only Reports'}
                      </span>
                    </button>
                  </form>

                  {/* Forgot PIN? Toggle */}
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPin((v) => !v);
                        setRecoveryError(null);
                        setRecoverySuccess(null);
                      }}
                      className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs font-black text-emerald-800 hover:text-emerald-950 hover:underline cursor-pointer"
                    >
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      <span>
                        {isUrdu
                          ? 'ممبر پن بھول گئے؟ صدر / خزانچی سے رابطہ یا درخواست بھیجیں'
                          : language === 'hi'
                            ? 'मेंबर पिन भूल गए? सदर / ख़ज़ांची से संपर्क या अनुरोध भेजें'
                            : 'Forgot PIN? Contact Sadar / Khazanchi or Request PIN'}
                      </span>
                    </button>
                  </div>

                  {/* Inline Forgot PIN Recovery Panel */}
                  {showForgotPin && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-black text-slate-900">
                            {isUrdu
                              ? 'ممبر پن حاصل کرنے کا محفوظ طریقہ'
                              : language === 'hi'
                                ? 'मेंबर पिन प्राप्त करने का सुरक्षित तरीका'
                                : 'Member PIN Recovery'}
                          </h4>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {isUrdu
                              ? 'سکیورٹی کے پیشِ نظر پن اسکرین پر ظاہر نہیں کیا جاتا۔ کمیٹی سے رابطہ کریں یا ان باکس میں درخواست بھیجیں۔'
                              : language === 'hi'
                                ? 'सुरक्षा के कारण पिन यहाँ नहीं दिखाया जाता। कमेटी से संपर्क करें या एडमिन इनबॉक्स में अनुरोध भेजें।'
                                : 'For security, the PIN is never shown here. Contact your committee or send a request directly to the Admin Inbox.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowForgotPin(false)}
                          aria-label="Close Forgot PIN panel"
                          className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Mosque Committee Contact Details */}
                      <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
                        {contactLoading ? (
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                            <span>
                              {isUrdu
                                ? 'مسجد کمیٹی کی تفصیلات لوڈ ہو رہی ہیں...'
                                : language === 'hi'
                                  ? 'मस्जिद कमेटी विवरण लोड हो रहा है...'
                                  : 'Loading committee contact details...'}
                            </span>
                          </div>
                        ) : (
                          <>
                            <p className="text-xs font-black text-slate-900">
                              {committeeContact?.mosqueName}
                            </p>
                            <div className="text-xs text-slate-600 space-y-1">
                              {committeeContact?.presidentName && (
                                <p>
                                  <span className="font-bold text-slate-800">
                                    {isUrdu ? 'صدر:' : language === 'hi' ? 'सदर:' : 'Sadar:'}{' '}
                                  </span>
                                  {committeeContact.presidentName}
                                </p>
                              )}
                              {committeeContact?.treasurerName && (
                                <p>
                                  <span className="font-bold text-slate-800">
                                    {isUrdu
                                      ? 'خزانچی:'
                                      : language === 'hi'
                                        ? 'ख़ज़ांची:'
                                        : 'Khazanchi:'}{' '}
                                  </span>
                                  {committeeContact.treasurerName}
                                </p>
                              )}
                              {committeeContact?.address && (
                                <p className="text-slate-500">{committeeContact.address}</p>
                              )}
                            </div>

                            {committeeContact?.phone && (
                              <div className="grid grid-cols-2 gap-2 pt-1">
                                <a
                                  href={`tel:${committeeContact.phone.replace(/[^\d+]/g, '')}`}
                                  className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Phone className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {isUrdu ? 'کال کریں' : language === 'hi' ? 'कॉल करें' : 'Call'}
                                  </span>
                                </a>
                                <a
                                  href={`https://wa.me/${committeeContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(
                                    `Assalamu Alaikum, please share the current Member Read-Only PIN for ${committeeContact.mosqueName}.`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[42px] px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                  <span>WhatsApp</span>
                                </a>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {/* Send PIN Recovery Request directly to Sadar/Khazanchi Admin Inbox */}
                      <form onSubmit={handleSubmitPinRecoveryRequest} className="space-y-2.5">
                        <p className="text-xs font-black text-slate-800">
                          {isUrdu
                            ? 'ایڈمن ان باکس میں پن کی درخواست بھیجیں'
                            : language === 'hi'
                              ? 'एडमिन इनबॉक्स में पिन अनुरोध भेजें'
                              : 'Send PIN Request to Admin Inbox'}
                        </p>

                        <input
                          type="text"
                          required
                          value={recoveryName}
                          onChange={(e) => setRecoveryName(e.target.value)}
                          placeholder={
                            isUrdu ? 'آپ کا پورا نام *' : language === 'hi' ? 'आपका पूरा नाम *' : 'Your Full Name *'
                          }
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />

                        <input
                          type="tel"
                          required
                          value={recoveryPhone}
                          onChange={(e) => setRecoveryPhone(e.target.value)}
                          placeholder={
                            isUrdu
                              ? 'موبائل / واٹس ایپ نمبر *'
                              : language === 'hi'
                                ? 'मोबाइल / व्हाट्सएप नंबर *'
                                : 'Mobile / WhatsApp Number *'
                          }
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />

                        <textarea
                          rows={2}
                          value={recoveryNote}
                          onChange={(e) => setRecoveryNote(e.target.value)}
                          placeholder={
                            isUrdu
                              ? 'مختصر پیغام (اختیاری)'
                              : language === 'hi'
                                ? 'संक्षिप्त संदेश (वैकल्पिक)'
                                : 'Short note (optional)'
                          }
                          className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                        />

                        {recoveryError && (
                          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-start gap-1.5">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{recoveryError}</span>
                          </div>
                        )}

                        {recoverySuccess && (
                          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900 flex items-start gap-1.5">
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                            <span>{recoverySuccess}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={recoverySubmitting}
                          className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          {recoverySubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                          <span>
                            {isUrdu
                              ? 'ایڈمن ان باکس میں درخواست بھیجیں'
                              : language === 'hi'
                                ? 'एडमिन इनबॉक्स में अनुरोध भेजें'
                                : 'Send Request to Admin Inbox'}
                          </span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              ) : (
                /* MODE 2: ROLE-SPECIFIC OFFICER LOGIN (SADAR, ADMIN & 3 DEPARTMENTAL KHAZANCHIS) */
                <div className="max-w-lg mx-auto space-y-5">
                  <div className="text-center space-y-1">
                    <p className="text-sm font-black text-slate-900">
                      {isUrdu
                        ? 'عہدہ منتخب کریں اور لاگ ان کریں'
                        : language === 'hi'
                          ? 'अपना पद चुनें और लॉगिन करें'
                          : 'Select Your Committee Role & Sign In'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isUrdu
                        ? 'صدر، ایڈمن، مسجد، مدرسہ اور معاونین خزانچی کے لیے الگ محفوظ رسائی'
                        : language === 'hi'
                          ? 'सदर, एडमिन, मस्जिद, मदरसा और मुआविनीन ख़ज़ांची के लिए अलग लॉगिन'
                          : 'Dedicated RBAC portals for Sadar, Admin, Masjid, Madrasa & Muawineen Khazanchis'}
                    </p>
                  </div>

                  {/* 5-Role Selector Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          role: 'sadar',
                          ur: 'صدر',
                          hi: 'सदर',
                          en: 'Sadar',
                          scopeUr: 'مکمل کنٹرول · تمام اکاؤنٹس، پاس ورڈ ری سیٹ اور مانیٹرنگ',
                          scopeHi: 'पूर्ण नियंत्रण · सभी खाते, पासवर्ड रीसेट और मॉनिटरिंग',
                          scopeEn: 'Full authority: all ledgers, announcements, account control & password resets',
                          icon: Crown,
                          activeCls: 'bg-slate-900 text-amber-300 border-slate-900',
                        },
                        {
                          role: 'admin',
                          ur: 'ایڈمن',
                          hi: 'एडमिन',
                          en: 'Admin',
                          scopeUr: 'تمام کھاتوں میں ترمیم اور ہوم اسکرین اعلانات',
                          scopeHi: 'सभी खातों का प्रबंधन और होम स्क्रीन सूचनाएं',
                          scopeEn: 'Edit all ledgers, manage Member PIN & publish Home Screen announcements',
                          icon: UserCog,
                          activeCls: 'bg-slate-800 text-emerald-300 border-slate-800',
                        },
                        {
                          role: 'masjid_khazanchi',
                          ur: 'مسجد خزانچی',
                          hi: 'मस्जिद ख़ज़ांची',
                          en: 'Masjid Khazanchi',
                          scopeUr: 'صرف مسجد کھاتہ ایڈٹ · دیگر کھاتے ریڈ اونلی · اعلانات',
                          scopeHi: 'केवल मस्जिद खाता एडिट · अन्य रीड-ओनली · सूचनाएं',
                          scopeEn: 'Edit Masjid ledger only · View Madrasa & Muawineen read-only · Post notices',
                          icon: Building2,
                          activeCls: 'bg-emerald-700 text-white border-emerald-700',
                        },
                        {
                          role: 'madrasa_khazanchi',
                          ur: 'مدرسہ خزانچی',
                          hi: 'मदरसा ख़ज़ांची',
                          en: 'Madrasa Khazanchi',
                          scopeUr: 'صرف مدرسہ کھاتہ ایڈٹ · دیگر کھاتے ریڈ اونلی · اعلانات',
                          scopeHi: 'केवल मदरसा खाता एडिट · अन्य रीड-ओनली · सूचनाएं',
                          scopeEn: 'Edit Madrasa ledger only · View Masjid & Muawineen read-only · Post notices',
                          icon: GraduationCap,
                          activeCls: 'bg-amber-700 text-white border-amber-700',
                        },
                        {
                          role: 'muawin_khazanchi',
                          ur: 'معاونین خزانچی',
                          hi: 'मुआविनीन ख़ज़ांची',
                          en: 'Muawineen Khazanchi',
                          scopeUr: 'صرف معاونین کھاتہ ایڈٹ · دیگر کھاتے ریڈ اونلی · اعلانات',
                          scopeHi: 'केवल मुआविनीन खाता एडिट · अन्य रीड-ओनली · सूचनाएं',
                          scopeEn: 'Edit Muawineen ledger only · View Masjid & Madrasa read-only · Post notices',
                          icon: HeartHandshake,
                          activeCls: 'bg-indigo-700 text-white border-indigo-700',
                        },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const active = selectedAdminRole === item.role;
                      return (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => {
                            setSelectedAdminRole(item.role);
                            setAuthError(null);
                          }}
                          className={`min-h-[48px] px-3 py-2 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            active
                              ? item.activeCls
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            {isUrdu ? item.ur : language === 'hi' ? item.hi : item.en}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Role Scope Hint */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700">
                    {selectedAdminRole === 'sadar'
                      ? isUrdu
                        ? 'صدر اختیار: تمام کھاتے، اعلانات، تمام اکاؤنٹس کا کنٹرول، پاس ورڈ ری سیٹ اور سرگرمی مانیٹرنگ۔'
                        : language === 'hi'
                          ? 'सदर अधिकार: सभी खाते, सूचनाएं, सभी खातों का नियंत्रण, पासवर्ड रीसेट और मॉनिटरिंग।'
                          : 'Sadar Access: Full control over all ledgers, announcements, committee accounts, password resets & activity monitor.'
                      : selectedAdminRole === 'admin'
                        ? isUrdu
                          ? 'ایڈمن اختیار: تمام مالی کھاتوں میں ترمیم اور ہوم اسکرین پر اعلانات شائع کرنے کا اختیار۔'
                          : language === 'hi'
                            ? 'एडमिन अधिकार: सभी वित्तीय खातों का प्रबंधन और होम स्क्रीन पर सूचनाएं प्रकाशित करना।'
                            : 'Admin Access: Edit all financial ledgers, manage Member PIN, and publish Home Screen announcements.'
                        : selectedAdminRole === 'masjid_khazanchi'
                          ? isUrdu
                            ? 'مسجد خزانچی اختیار: صرف جامع مسجد کھاتے میں اندراج/ترمیم · مدرسہ اور معاونین ریڈ اونلی · اعلانات۔'
                            : language === 'hi'
                              ? 'मस्जिद ख़ज़ांची: केवल जामा मस्जिद खाता एडिट · मदरसा व मुआविनीन रीड-ओनली · सूचनाएं।'
                              : 'Masjid Khazanchi: Edit Jama Masjid ledger only · View Madrasa & Muawineen read-only · Post announcements.'
                          : selectedAdminRole === 'madrasa_khazanchi'
                            ? isUrdu
                              ? 'مدرسہ خزانچی اختیار: صرف مدرسہ نظامیہ کھاتے میں اندراج/ترمیم · مسجد اور معاونین ریڈ اونلی · اعلانات۔'
                              : language === 'hi'
                                ? 'मदरसा ख़ज़ांची: केवल मदरसा निज़ामिया खाता एडिट · मस्जिद व मुआविनीन रीड-ओनली · सूचनाएं।'
                                : 'Madrasa Khazanchi: Edit Madrasa Nizamia ledger only · View Masjid & Muawineen read-only · Post announcements.'
                            : isUrdu
                              ? 'معاونین خزانچی اختیار: صرف معاونین فنڈنگ کھاتے میں اندراج/ترمیم · مسجد اور مدرسہ ریڈ اونلی · اعلانات۔'
                              : language === 'hi'
                                ? 'मुआविनीन ख़ज़ांची: केवल मुआविनीन फंडिंग खाता एडिट · मस्जिद व मदरसा रीड-ओनली · सूचनाएं।'
                                : 'Muawineen Khazanchi: Edit Muawineen Funding ledger only · View Masjid & Madrasa read-only · Post announcements.'}
                  </div>

                  {/* Sign-In Method Segmented Switcher: Email & Google | Role ID & Password */}
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setOfficerAuthMethod('email_google');
                        setAuthError(null);
                        setAuthHint(null);
                      }}
                      className={`min-h-[42px] px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        officerAuthMethod === 'email_google'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isUrdu
                          ? 'ای میل اور گوگل'
                          : language === 'hi'
                            ? 'ईमेल और गूगल'
                            : 'Email & Google'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOfficerAuthMethod('role_id');
                        setAuthError(null);
                        setAuthHint(null);
                      }}
                      className={`min-h-[42px] px-3 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        officerAuthMethod === 'role_id'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <KeyRound className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isUrdu
                          ? 'رول آئی ڈی اور پاس ورڈ'
                          : language === 'hi'
                            ? 'रोल आईडी व पासवर्ड'
                            : 'Role ID & Password'}
                      </span>
                    </button>
                  </div>

                  {officerAuthMethod === 'role_id' ? (
                    /* METHOD B: COMMITTEE ROLE ID & PASSWORD FORM */
                    <form onSubmit={handleRoleCredentialSubmit} className="space-y-3.5">
                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          {isUrdu
                            ? 'عہدہ یوزر آئی ڈی (Role ID)'
                            : language === 'hi'
                              ? 'पद यूज़र आईडी (Role ID)'
                              : 'Committee Role User ID'}
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            autoComplete="username"
                            value={roleLoginId}
                            onChange={(e) => {
                              setRoleLoginId(e.target.value);
                              setAuthError(null);
                            }}
                            placeholder={
                              selectedAdminRole === 'sadar'
                                ? 'sadar'
                                : selectedAdminRole === 'admin'
                                  ? 'admin'
                                  : selectedAdminRole === 'masjid_khazanchi'
                                    ? 'masjid_admin'
                                    : selectedAdminRole === 'madrasa_khazanchi'
                                      ? 'madrasa_admin'
                                      : 'muawin_admin'
                            }
                            className="w-full min-h-[46px] ps-10 pe-3.5 py-2 rounded-xl border border-slate-300 font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-700 block mb-1">
                          {isUrdu ? 'پاس ورڈ' : language === 'hi' ? 'पासवर्ड' : 'Role Password'}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={showRolePass ? 'text' : 'password'}
                            required
                            autoComplete="current-password"
                            value={roleLoginPass}
                            onChange={(e) => {
                              setRoleLoginPass(e.target.value);
                              setAuthError(null);
                            }}
                            placeholder="••••••••"
                            className="w-full min-h-[46px] ps-10 pe-11 py-2 rounded-xl border border-slate-300 font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRolePass((v) => !v)}
                            aria-label={showRolePass ? 'Hide password' : 'Show password'}
                            className="absolute end-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
                          >
                            {showRolePass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={roleSubmitting}
                        className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        {roleSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        )}
                        <span>
                          {isUrdu
                            ? 'رول آئی ڈی اور پاس ورڈ سے لاگ ان کریں'
                            : language === 'hi'
                              ? 'रोल आईडी व पासवर्ड से लॉगिन करें'
                              : 'Sign In with Role ID & Password'}
                        </span>
                      </button>

                      <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-[11px] font-semibold text-amber-950 flex items-start gap-2">
                        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <span>
                          {isUrdu
                            ? 'یہ آئی ڈی اور پاس ورڈ صدر سیکیورٹی پورٹل سے کنٹرول ہوتے ہیں۔ کلاؤڈ ڈیٹابیس میں نئے اندراجات محفوظ کرنے کے لیے گوگل سائن اِن (نیچے) بھی جوڑنا بہتر ہے۔'
                            : language === 'hi'
                              ? 'यह आईडी और पासवर्ड सदर सिक्योरिटी पोर्टल से नियंत्रित होते हैं। क्लाउड डेटाबेस में नई एंट्री सेव करने के लिए नीचे Google Sign-In से जुड़ना सुनिश्चित करें।'
                              : 'These credentials are managed in the Sadar Security Portal. Note: Cloud Firestore writes also verify a signed-in Google/Firebase account.'}
                        </span>
                      </div>
                    </form>
                  ) : (
                    /* METHOD A: EMAIL & PASSWORD + HARDENED FORGOT PASSWORD */
                    <>
                      <form onSubmit={handleAdminEmailSubmit} className="space-y-3.5">
                        <div>
                          <label className="text-xs font-bold text-slate-700 block mb-1">
                            {isUrdu ? 'رجسٹرڈ ای میل' : language === 'hi' ? 'पंजीकृत ईमेल' : 'Registered Officer Email'}
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              autoComplete="email"
                              value={adminEmail}
                              onChange={(e) => {
                                setAdminEmail(e.target.value);
                                setAuthError(null);
                              }}
                              placeholder="admin@example.com"
                              className="w-full min-h-[46px] ps-10 pe-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <label className="text-xs font-bold text-slate-700">
                              {isUrdu ? 'پاس ورڈ' : language === 'hi' ? 'पासवर्ड' : 'Password'}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setShowForgotPassword((v) => !v);
                                setResetEmail((prev) => prev || adminEmail.trim());
                                setResetError(null);
                                setResetSuccess(null);
                              }}
                              className="text-xs font-black text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer py-1"
                            >
                              {isUrdu
                                ? 'پاس ورڈ بھول گئے؟'
                                : language === 'hi'
                                  ? 'पासवर्ड भूल गए?'
                                  : 'Forgot Password?'}
                            </button>
                          </div>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="password"
                              required
                              autoComplete="current-password"
                              value={adminPassword}
                              onChange={(e) => {
                                setAdminPassword(e.target.value);
                                setAuthError(null);
                              }}
                              placeholder="••••••••"
                              className="w-full min-h-[46px] ps-10 pe-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={adminSubmitting}
                          className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          {adminSubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          )}
                          <span>
                            {isUrdu
                              ? 'ای میل و پاس ورڈ سے لاگ ان کریں'
                              : language === 'hi'
                                ? 'ईमेल व पासवर्ड से लॉगिन करें'
                                : 'Sign In with Email & Password'}
                          </span>
                        </button>
                      </form>

                      {/* Inline Hardened Firebase Forgot Password Reset Drawer */}
                      {showForgotPassword && (
                        <form
                          onSubmit={handleSendPasswordReset}
                          className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-sm font-black text-slate-900">
                                {isUrdu
                                  ? 'فائربیس پاس ورڈ ری سیٹ لنک'
                                  : language === 'hi'
                                    ? 'फ़ायरबेस पासवर्ड रीसेट लिंक'
                                    : 'Reset Officer Password'}
                              </h4>
                              <p className="text-xs text-slate-600 mt-0.5">
                                {isUrdu
                                  ? 'صرف ایک مرتبہ لنک بھیجیں اور ای میل تھریڈ کا سب سے نیا لنک کھولیں۔'
                                  : language === 'hi'
                                    ? 'केवल एक बार लिंक भेजें और ईमेल थ्रेड का सबसे नया लिंक खोलें।'
                                    : 'Send once and open only the newest email link (sending again invalidates earlier links).'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowForgotPassword(false)}
                              aria-label="Close Forgot Password panel"
                              className="min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              autoComplete="email"
                              value={resetEmail}
                              onChange={(e) => {
                                setResetEmail(e.target.value);
                                setResetError(null);
                              }}
                              placeholder="admin@example.com"
                              className="w-full min-h-[44px] ps-10 pe-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                          </div>

                          {resetError && (
                            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 flex items-start gap-1.5">
                              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{resetError}</span>
                            </div>
                          )}

                          {resetSuccess && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900 flex items-start gap-1.5">
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                              <span>{resetSuccess}</span>
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={resetSubmitting || resetCooldownSec > 0}
                            className="w-full min-h-[44px] rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
                          >
                            {resetSubmitting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : resetCooldownSec > 0 ? (
                              <Clock className="w-4 h-4" />
                            ) : (
                              <Mail className="w-4 h-4" />
                            )}
                            <span>
                              {resetCooldownSec > 0
                                ? isUrdu
                                  ? `دوبارہ بھیجنے کے لیے ${resetCooldownSec} سیکنڈ انتظار کریں`
                                  : language === 'hi'
                                    ? `दोबारा भेजने के लिए ${resetCooldownSec}s प्रतीक्षा करें`
                                    : `Wait ${resetCooldownSec}s before resending`
                                : isUrdu
                                  ? 'پاس ورڈ ری سیٹ لنک بھیجیں'
                                  : language === 'hi'
                                    ? 'पासवर्ड रीसेट लिंक भेजें'
                                    : 'Send Password Reset Link'}
                            </span>
                          </button>

                          {/* Actionable Expired / Already Used Link Diagnostics Toggle */}
                          <div className="pt-1 border-t border-slate-200">
                            <button
                              type="button"
                              onClick={() => setShowResetDiagnostics((v) => !v)}
                              className="w-full min-h-[36px] text-start text-xs font-black text-amber-900 hover:text-amber-950 flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <HelpCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                                <span>
                                  {isUrdu
                                    ? '"لنک ایکسپائر یا استعمال شدہ" ایرر آ رہا ہے؟ حل دیکھیں'
                                    : language === 'hi'
                                      ? '"लिंक एक्सपायर या उपयोग हो चुका" एरर आ रहा है? समाधान देखें'
                                      : 'Seeing "expired or already used" link error? View fix'}
                                </span>
                              </span>
                              <span className="text-[11px] font-bold text-amber-700">
                                {showResetDiagnostics ? '−' : '+'}
                              </span>
                            </button>

                            {showResetDiagnostics && (
                              <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2.5 text-xs text-amber-950">
                                {getPasswordResetChecklist(language).map((step) => (
                                  <div key={step.id} className="space-y-0.5">
                                    <p className="font-black text-slate-900">{step.title}</p>
                                    <p className="text-[11px] text-slate-700 leading-relaxed">{step.detail}</p>
                                  </div>
                                ))}
                                <div className="pt-2 border-t border-amber-200/80 flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setShowForgotPassword(false);
                                      void handleGoogleAdminLogin();
                                    }}
                                    className="min-h-[36px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-black cursor-pointer"
                                  >
                                    {isUrdu ? 'گوگل سے فوری لاگ ان کریں' : language === 'hi' ? 'Google से तुरंत लॉगिन करें' : 'Use Google Sign-In Now'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setShowForgotPassword(false);
                                      setOfficerAuthMethod('role_id');
                                    }}
                                    className="min-h-[36px] px-3 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-[11px] font-black cursor-pointer"
                                  >
                                    {isUrdu ? 'رول آئی ڈی اور پاس ورڈ استعمال کریں' : language === 'hi' ? 'रोल आईडी व पासवर्ड उपयोग करें' : 'Use Role ID & Password'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </form>
                      )}
                    </>
                  )}

                  {/* Divider */}
                  <div className="relative flex items-center py-1">
                    <div className="flex-1 border-t border-slate-200" />
                    <span className="px-3 text-[11px] font-bold text-slate-400 uppercase">
                      {isUrdu ? 'یا' : language === 'hi' ? 'या' : 'OR'}
                    </span>
                    <div className="flex-1 border-t border-slate-200" />
                  </div>

                  {/* Fallback: Google Sign-In */}
                  <button
                    type="button"
                    disabled={googleSubmitting}
                    onClick={() => void handleGoogleAdminLogin()}
                    className="w-full min-h-[48px] rounded-xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-900 text-sm font-black flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                  >
                    {googleSubmitting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                    ) : (
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                        />
                        <path
                          fill="#34A853"
                          d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                        />
                      </svg>
                    )}
                    <span>
                      {isUrdu
                        ? 'Google ایڈمن اکاؤنٹ سے جاری رکھیں'
                        : language === 'hi'
                          ? 'Google एडमिन अकाउंट से जारी रखें'
                          : 'Continue with Google (Admin)'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Pre-Login Community Tools & App Preferences */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-black text-slate-900">
            {isUrdu
              ? 'اضافی ٹولز اور ایپ سیٹنگز'
              : language === 'hi'
                ? 'अन्य टूल्स व ऐप सेटिंग्स'
                : 'Community Tools & Preferences'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isUrdu
              ? 'گروپ ویڈیو میٹنگ، نماز الرٹس، زبان اور ایپ انسٹالیشن'
              : language === 'hi'
                ? 'ग्रुप वीडियो मीटिंग, नमाज़ अलर्ट, भाषा और ऐप इंस्टॉल'
                : 'Group Video Meeting, Namaz Alerts, Language & App Install'}
          </p>
        </div>

        {/* Language Switcher */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-emerald-700 shrink-0" />
            <span className="text-xs font-black text-slate-800">
              {isUrdu ? 'زبان منتخب کریں' : language === 'hi' ? 'भाषा चुनें' : 'App Language'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  language === l.code
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Group Video Meeting */}
          <button
            type="button"
            onClick={() => onOpenToolTab('meeting')}
            className="min-h-[60px] p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/70 border border-slate-200 text-start flex items-center justify-between gap-3 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {isUrdu ? 'گروپ ویڈیو میٹنگ' : language === 'hi' ? 'ग्रुप वीडियो मीटिंग' : 'Group Video Meeting'}
                </span>
                <span className="text-xs text-slate-500 block truncate">
                  {isUrdu ? 'لائیو کمیونٹی ویڈیو کال' : language === 'hi' ? 'लाइव वीडियो कॉल जुड़ें' : 'Join live community video call'}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
          </button>

          {/* Open Cash Book */}
          <button
            type="button"
            onClick={() => onOpenToolTab('cash_book')}
            className="min-h-[60px] p-3.5 rounded-2xl bg-slate-50 hover:bg-amber-50/70 border border-slate-200 text-start flex items-center justify-between gap-3 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {isUrdu ? 'عام کیش بک' : language === 'hi' ? 'आम रोकड़ बही' : 'Open Cash Book'}
                </span>
                <span className="text-xs text-slate-500 block truncate">
                  {isUrdu ? 'ذاتی آمد و خرچ کا کھلا کھاتہ' : language === 'hi' ? 'निजी आय-व्यय नोटबुक' : 'Personal open ledger tool'}
                </span>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 text-slate-400 shrink-0 ${isUrdu ? 'rotate-180' : ''}`} />
          </button>

          {/* Enable 5-Min Pre-Namaz Alerts */}
          <button
            type="button"
            onClick={() => void enableAllUserAlerts()}
            className="min-h-[60px] p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200 text-start flex items-center justify-between gap-3 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {isUrdu ? 'نماز بیک گراؤنڈ الرٹس' : language === 'hi' ? 'नमाज़ बैकग्राउंड अलर्ट' : 'Namaz Alerts'}
                </span>
                <span className="text-xs text-slate-500 block truncate">
                  {notificationPermission === 'granted'
                    ? isUrdu ? 'فعال (5 منٹ قبل)' : language === 'hi' ? 'सक्रिय (5 मिनट पूर्व)' : 'Active (5 min before)'
                    : isUrdu ? 'چالو کرنے کے لیے دبائیں' : language === 'hi' ? 'चालू करने के लिए दबाएं' : 'Tap to activate'}
                </span>
              </div>
            </div>
            <span className="text-xs font-black text-emerald-800 shrink-0">
              {notificationPermission === 'granted' ? 'On' : 'Allow'}
            </span>
          </button>

          {/* Sound Mute / Unmute */}
          <button
            type="button"
            onClick={toggleUserSilentMode}
            className="min-h-[60px] p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-start flex items-center justify-between gap-3 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                {userSilentMode ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <span className="text-sm font-black text-slate-900 block truncate">
                  {isUrdu ? 'نماز الرٹ آواز' : language === 'hi' ? 'नमाज़ अलर्ट आवाज़' : 'Alert Sound'}
                </span>
                <span className="text-xs text-slate-500 block truncate">
                  {userSilentMode
                    ? isUrdu ? 'اس وقت میوٹ ہے' : language === 'hi' ? 'अभी म्यूट है' : 'Currently muted'
                    : isUrdu ? 'اردو فضیلت آواز چالو' : language === 'hi' ? 'उर्दू फ़ज़ीलत चालू' : 'Urdu Fazilat active'}
                </span>
              </div>
            </div>
            <span className="text-xs font-black text-slate-700 shrink-0">
              {userSilentMode ? 'Muted' : 'On'}
            </span>
          </button>
        </div>

        {/* App Install & Feedback Footer Row */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
          <PWAInstallModal />
          <button
            type="button"
            onClick={onOpenFeedback}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <MessageSquareHeart className="w-4 h-4 text-emerald-700" />
            <span>{isUrdu ? 'رائے / فیڈبیک' : language === 'hi' ? 'फ़ीडबैक भेजें' : 'Send Feedback'}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
