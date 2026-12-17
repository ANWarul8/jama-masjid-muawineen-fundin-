import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Info,
  Mail,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
  AlertTriangle,
  Globe,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { deleteUser } from 'firebase/auth';
import { deleteDoc, doc } from 'firebase/firestore';
import { useMosque } from '../context/MosqueContext';
import { auth, db } from '../lib/firebase';

type LegalModalTab = 'privacy' | 'terms' | 'safety' | 'delete';

interface ReadinessData {
  appName: string;
  developerName: string;
  supportEmail: string;
  version: string;
  packageName: string;
  targetSdk: number;
  minSdk: number;
  sha256Configured: boolean;
  urls: {
    app: string;
    manifest: string;
    assetLinks: string;
    privacyPolicy: string;
    termsOfService: string;
    accountDeletion: string;
    androidAabZip: string;
  };
}

const DEVELOPER_NAME = 'Muawineen Unified Hub';
const SUPPORT_EMAIL = 'r15anwarul80@gmail.com';
const APP_VERSION = '1.0.0';
const SHARED_COMMUNITY_EMAIL = 'jamamasjiddaharpur@gmail.com';

export const PlayStoreComplianceSection: React.FC = () => {
  const { language, currentUser, isMemberReadOnly, logoutTenantSession } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [activeModalTab, setActiveModalTab] = useState<LegalModalTab | null>(null);
  const [readiness, setReadiness] = useState<ReadinessData | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showStoreHub, setShowStoreHub] = useState<boolean>(true);

  // Account & Local Data Deletion state
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState<{
    type: 'success' | 'error' | 'reauth';
    message: string;
  } | null>(null);

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';

  useEffect(() => {
    let cancelled = false;
    const loadReadiness = async () => {
      try {
        const res = await fetch('/api/playstore/readiness');
        if (!res.ok) return;
        const data = (await res.json()) as ReadinessData;
        if (!cancelled) {
          setReadiness(data);
        }
      } catch {
        // Fallback to window.location.origin URLs when offline
      }
    };
    void loadReadiness();
    return () => {
      cancelled = true;
    };
  }, []);

  const urls = readiness?.urls || {
    app: origin,
    manifest: `${origin}/manifest.webmanifest`,
    assetLinks: `${origin}/.well-known/assetlinks.json`,
    privacyPolicy: `${origin}/privacy-policy`,
    termsOfService: `${origin}/terms`,
    accountDeletion: `${origin}/delete-account`,
    androidAabZip: `${origin}/api/playstore/android-aab-project.zip`,
  };

  const packageName = readiness?.packageName || 'com.muawineen.unifiedhub';
  const targetSdk = readiness?.targetSdk || 35;

  const signedInEmail = (auth.currentUser?.email || currentUser?.email || '').toLowerCase();
  const isSharedCommunityLogin =
    isMemberReadOnly || signedInEmail === SHARED_COMMUNITY_EMAIL;
  const canSelfDeleteFirebaseUser = Boolean(auth.currentUser) && !isSharedCommunityLogin;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  const handleClearLocalData = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      setDeleteStatus({
        type: 'success',
        message: isUrdu
          ? 'اس ڈیوائس پر محفوظ تمام لوکل ڈیٹا، بک مارکس اور سیٹنگز صاف کر دی گئی ہیں۔'
          : isHindi
            ? 'इस डिवाइस पर सहेजा गया सारा लोकल डेटा, बुकमार्क्स और सेटिंग्स साफ़ कर दी गई हैं।'
            : 'All local device data, bookmarks, and preferences have been cleared.',
      });
    } catch {
      setDeleteStatus({
        type: 'error',
        message: isUrdu
          ? 'لوکل اسٹوریج صاف کرنے میں دشواری پیش آئی۔'
          : isHindi
            ? 'लोकल स्टोरेज साफ़ करने में समस्या आई।'
            : 'Could not clear local browser storage.',
      });
    }
  };

  const handlePermanentAccountDelete = async () => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || isSharedCommunityLogin) return;
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') return;

    setDeleting(true);
    setDeleteStatus(null);
    const uid = firebaseUser.uid;

    try {
      // Attempt best-effort cleanup of user-owned Firestore profile/presence docs
      const cleanupPaths: Array<[string, string]> = [
        ['users', uid],
        ['livePresence', uid],
        ['userProfiles', uid],
      ];
      await Promise.all(
        cleanupPaths.map(async ([col, docId]) => {
          try {
            await deleteDoc(doc(db, col, docId));
          } catch {
            // Non-fatal if doc does not exist or rules restrict it
          }
        })
      );

      // Permanently delete Firebase Auth user
      await deleteUser(firebaseUser);

      // Clear local caches & session
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch {
        // ignore
      }
      await logoutTenantSession();

      setDeleteConfirmText('');
      setDeleteStatus({
        type: 'success',
        message: isUrdu
          ? 'آپ کا اکاؤنٹ اور ذاتی ڈیٹا مستقل طور پر حذف کر دیا گیا ہے۔'
          : isHindi
            ? 'आपका अकाउंट और व्यक्तिगत डेटा स्थायी रूप से हटा दिया गया है।'
            : 'Your account and personal data have been permanently deleted.',
      });
    } catch (err: unknown) {
      const code = String((err as { code?: string })?.code || '');
      if (code === 'auth/requires-recent-login') {
        setDeleteStatus({
          type: 'reauth',
          message: isUrdu
            ? 'حفاظتی وجوہات کی بنا پر اکاؤنٹ حذف کرنے سے پہلے دوبارہ لاگ ان کرنا ضروری ہے۔ براہ کرم لاگ آؤٹ کر کے فوراً دوبارہ سائن ان کریں اور پھر کوشش کریں۔'
            : isHindi
              ? 'सुरक्षा कारणों से अकाउंट हटाने से पहले हाल का लॉगिन आवश्यक है। कृपया साइन आउट करके तुरंत दोबारा लॉगिन करें और फिर कोशिश करें।'
              : 'For security, Firebase requires a recent sign-in before deleting your account. Please sign out, sign back in, and retry deletion.',
        });
      } else {
        setDeleteStatus({
          type: 'error',
          message: isUrdu
            ? `اکاؤنٹ حذف کرنے میں خرابی آئی۔ مدد کے لیے ${SUPPORT_EMAIL} پر ای میل کریں۔`
            : isHindi
              ? `अकाउंट हटाने में त्रुटि आई। सहायता के लिए ${SUPPORT_EMAIL} पर ईमेल करें।`
              : `Could not delete account right now. Please contact ${SUPPORT_EMAIL} for immediate assistance.`,
        });
      }
    } finally {
      setDeleting(false);
    }
  };

  const dataSafetyQuickCopy = [
    `App: ${DEVELOPER_NAME}`,
    `Package ID: ${packageName}`,
    `Developer Email: ${SUPPORT_EMAIL}`,
    `Privacy Policy URL: ${urls.privacyPolicy}`,
    `Account Deletion URL: ${urls.accountDeletion}`,
    `Data Encrypted in Transit: Yes (HTTPS / TLS)`,
    `Data Shared with Third Parties / Ads: No`,
    `User Can Request Account & Data Deletion: Yes (In-App Settings + Web URL)`,
    `App Access for Reviewers: Islamic Library, Daily Hadith, Calendar, Translator & Store open without login. Optional committee login for financial ledger management.`,
  ].join('\n');

  const playConsoleLinks = [
    {
      key: 'privacy',
      label: isUrdu
        ? 'پرائیویسی پالیسی لنک'
        : isHindi
          ? 'प्राइवेसी पॉलिसी URL'
          : 'Privacy Policy URL',
      url: urls.privacyPolicy,
    },
    {
      key: 'delete',
      label: isUrdu
        ? 'اکاؤنٹ ڈیلیٹ لنک (Play Console لازمی)'
        : isHindi
          ? 'अकाउंट डिलीट URL (Play Console अनिवार्य)'
          : 'Account Deletion URL (Play Mandatory)',
      url: urls.accountDeletion,
    },
    {
      key: 'terms',
      label: isUrdu
        ? 'شرائط و ضوابط لنک'
        : isHindi
          ? 'नियम व शर्तें URL'
          : 'Terms of Service URL',
      url: urls.termsOfService,
    },
    {
      key: 'assetlinks',
      label: 'Digital Asset Links (TWA Verification)',
      url: urls.assetLinks,
    },
    {
      key: 'manifest',
      label: 'PWA Web Manifest (PWABuilder)',
      url: urls.manifest,
    },
  ];

  return (
    <section className="space-y-4">
      {/* Card 1: Legal, Privacy & Account Deletion (Always visible to every user & Play reviewer) */}
      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                {isUrdu
                  ? 'پرائیویسی، قانونی شرائط اور اکاؤنٹ ڈیلیٹ'
                  : isHindi
                    ? 'प्राइवेसी पॉलिसी, नियम व अकाउंट डिलीट'
                    : 'Privacy, Legal & Account Controls'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {DEVELOPER_NAME} · v{APP_VERSION} · {SUPPORT_EMAIL}
              </p>
            </div>
          </div>
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Muawineen Unified Hub Support')}`}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Mail className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              {isUrdu ? 'سپورٹ ای میل' : isHindi ? 'सपोर्ट ईमेल' : 'Support Email'}
            </span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveModalTab('privacy')}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-[#FBF6EC] hover:bg-amber-50 border border-amber-200/80 text-slate-900 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-emerald-800 shrink-0" />
              <span className="truncate">
                {isUrdu
                  ? 'پرائیویسی پالیسی'
                  : isHindi
                    ? 'प्राइवेसी पॉलिसी'
                    : 'Privacy Policy'}
              </span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModalTab('terms')}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-[#FBF6EC] hover:bg-amber-50 border border-amber-200/80 text-slate-900 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-emerald-800 shrink-0" />
              <span className="truncate">
                {isUrdu
                  ? 'استعمال کی شرائط (Terms)'
                  : isHindi
                    ? 'उपयोग की शर्तें (Terms)'
                    : 'Terms of Service'}
              </span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModalTab('safety')}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-900 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="truncate">
                {isUrdu
                  ? 'ڈیٹا سیفٹی اور پرمیشنز'
                  : isHindi
                    ? 'डेटा सेफ़्टी व परमिशन जानकारी'
                    : 'Data Safety & Permissions'}
              </span>
            </span>
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              setDeleteStatus(null);
              setDeleteConfirmText('');
              setActiveModalTab('delete');
            }}
            className="min-h-[48px] px-4 py-3 rounded-xl bg-rose-50 hover:bg-rose-100/80 border border-rose-200 text-rose-900 text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Trash2 className="w-4 h-4 text-rose-700 shrink-0" />
              <span className="truncate">
                {isUrdu
                  ? 'اکاؤنٹ اور ڈیٹا حذف کریں'
                  : isHindi
                    ? 'अकाउंट व डेटा डिलीट करें'
                    : 'Delete Account & Data'}
              </span>
            </span>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          </button>
        </div>
      </div>

      {/* Card 2: Google Play Store Publishing Readiness Hub */}
      <div className="rounded-3xl bg-emerald-950 text-white border border-emerald-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-white">
                {isUrdu
                  ? 'Google Play Store پبلشنگ ہب (AAB + TWA)'
                  : isHindi
                    ? 'Google Play Store पब्लिशिंग हब (AAB + TWA)'
                    : 'Google Play Store Publishing Hub (AAB + TWA)'}
              </h3>
              <p className="text-xs text-emerald-200/90 mt-0.5 leading-relaxed">
                {isUrdu
                  ? `Android ${targetSdk} (API 35) ریلیز پروجیکٹ، PWABuilder TWA اور Play Console کے تمام لازمی لنکس تیار ہیں۔`
                  : isHindi
                    ? `Android 15 (targetSdk ${targetSdk}) रिलीज़ .aab प्रोजेक्ट, PWABuilder TWA और Play Console के सभी ज़रूरी लिंक तैयार हैं।`
                    : `Android 15 (targetSdk ${targetSdk}) release AAB project, PWABuilder TWA manifest, and all Play Console compliance URLs are ready.`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowStoreHub((prev) => !prev)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-emerald-100 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {showStoreHub
              ? isUrdu
                ? 'مختصر کریں'
                : isHindi
                  ? 'छोटा करें'
                  : 'Collapse'
              : isUrdu
                ? 'تفصیلات کھولیں'
                : isHindi
                  ? 'विवरण खोलें'
                  : 'Expand'}
          </button>
        </div>

        {showStoreHub && (
          <div className="space-y-4">
            {/* Primary Download: Android Studio Release AAB Project */}
            <div className="rounded-2xl bg-white/8 border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="text-xs sm:text-sm font-black text-amber-300">
                  {isUrdu
                    ? '1. Android Studio Play Store پروجیکٹ (.aab بلڈ)'
                    : isHindi
                      ? '1. Android Studio Play Store प्रोजेक्ट (.aab बिल्ड)'
                      : '1. Android Studio Release AAB Project (Recommended)'}
                </div>
                <p className="text-xs text-emerald-100/90 leading-relaxed">
                  {isUrdu
                    ? `پیکیج: ${packageName} · targetSdk ${targetSdk} · صرف محفوظ پرمیشنز (Play Store پالیسی کے مطابق)۔`
                    : isHindi
                      ? `पैकेज: ${packageName} · targetSdk ${targetSdk} · केवल सुरक्षित परमिशन (Play Store नीति के अनुसार) व रियल आइकन शामिल।`
                      : `Package: ${packageName} · targetSdk ${targetSdk} · Play-safe permissions only, Edge-to-Edge UI, real brand icons & keystore guide.`}
                </p>
              </div>
              <a
                href={urls.androidAabZip}
                download="muawineen-playstore-android-aab-project.zip"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 text-xs font-black inline-flex items-center justify-center gap-2 transition-colors shrink-0 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {isUrdu
                    ? 'AAB پروجیکٹ ZIP ڈاؤن لوڈ'
                    : isHindi
                      ? 'AAB प्रोजेक्ट ZIP डाउनलोड'
                      : 'Download AAB Project (.zip)'}
                </span>
              </a>
            </div>

            {/* Track 2: PWABuilder TWA & Digital Asset Links */}
            <div className="rounded-2xl bg-white/6 border border-white/12 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-emerald-300 shrink-0" />
                  {isUrdu
                    ? '2. PWABuilder / Bubblewrap TWA طریقہ'
                    : isHindi
                      ? '2. PWABuilder / Bubblewrap TWA तरीका'
                      : '2. PWABuilder / Bubblewrap TWA Path'}
                </span>
                <span
                  className={`text-[11px] font-bold ${
                    readiness?.sha256Configured ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {readiness?.sha256Configured
                    ? isHindi
                      ? 'SHA-256 सेट है'
                      : 'SHA-256 Configured'
                    : isHindi
                      ? 'अपलोड के बाद SHA-256 जोड़ें'
                      : 'Add SHA-256 after Play Signing'}
                </span>
              </div>
              <p className="text-xs text-emerald-100/85 leading-relaxed">
                {isUrdu
                  ? 'pwabuilder.com پر اپنا لائیو ایپ URL ڈال کر Android .aab بنائیں۔ پھر Play Console -> App Integrity سے SHA-256 کاپی کر کے PLAYSTORE_SHA256_CERT_FINGERPRINTS میں ڈال دیں تاکہ اوپر براؤزر بار ہٹ جائے۔'
                  : isHindi
                    ? 'pwabuilder.com पर अपना लाइव ऐप URL डालकर Android .aab बनाएँ। फिर Play Console → Setup → App Integrity से SHA-256 कॉपी करके PLAYSTORE_SHA256_CERT_FINGERPRINTS एनवायरनमेंट वेरिएबल में सेट करें ताकि ऐप फुल-स्क्रीन (बिना एड्रेस बार) खुले।'
                    : 'Paste your live app URL into pwabuilder.com to package an Android TWA .aab, then paste your Google Play App Signing SHA-256 fingerprint into PLAYSTORE_SHA256_CERT_FINGERPRINTS to verify assetlinks.json and hide the browser URL bar.'}
              </p>
            </div>

            {/* Mandatory Play Console URLs Copy List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-emerald-200 uppercase tracking-wider">
                  {isUrdu
                    ? 'Play Console میں پیسٹ کرنے کے لازمی لنکس'
                    : isHindi
                      ? 'Play Console में पेस्ट करने के अनिवार्य लिंक'
                      : 'Mandatory Play Console Links'}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('safety-summary', dataSafetyQuickCopy)}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-emerald-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'safety-summary' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>{isHindi ? 'कॉपी हुआ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>
                        {isUrdu
                          ? 'Data Safety سمری کاپی'
                          : isHindi
                            ? 'Data Safety समरी कॉपी'
                            : 'Copy Data Safety Summary'}
                      </span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                {playConsoleLinks.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl bg-black/20 border border-white/10 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-emerald-300">{item.label}</div>
                      <div className="text-xs font-mono text-white/90 truncate" dir="ltr">
                        {item.url}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopy(item.key, item.url)}
                        className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        {copiedKey === item.key ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
                            <span>{isHindi ? 'कॉपी' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{isHindi ? 'कॉपी' : 'Copy'}</span>
                          </>
                        )}
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[36px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-200 inline-flex items-center justify-center"
                        aria-label={`Open ${item.label}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Verification Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-emerald-100">
              {[
                isHindi
                  ? 'बिना लॉगिन के पब्लिक लाइब्रेरी व पॉलिसी पेज खुलते हैं'
                  : 'Public library & policy pages accessible without login',
                isHindi
                  ? 'इन-ऐप व वेब अकाउंट डिलीट सुविधा सक्रिय है'
                  : 'In-app & web Account Deletion active',
                isHindi
                  ? 'targetSdk 35 (Android 15) + सुरक्षित परमिशन तैयार'
                  : 'Android 15 (targetSdk 35) + Play-safe permissions',
                isHindi
                  ? 'कोई थर्ड-पार्टी विज्ञापन SDK या डेटा बिक्री नहीं'
                  : 'Zero third-party ad SDKs or data selling',
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* In-App Legal / Data Safety / Account Deletion Modal */}
      {activeModalTab && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div
            dir={isUrdu ? 'rtl' : 'ltr'}
            className="w-full max-w-2xl max-h-[88vh] bg-[#FBF6EC] border border-amber-300/70 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-900"
          >
            {/* Modal Header */}
            <div className="bg-emerald-950 text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-black truncate">{DEVELOPER_NAME}</h4>
                <p className="text-[11px] text-emerald-200 truncate">
                  {SUPPORT_EMAIL} · v{APP_VERSION}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalTab(null)}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  {
                    id: 'privacy',
                    label: isUrdu ? 'پرائیویسی' : isHindi ? 'प्राइवेसी' : 'Privacy Policy',
                  },
                  {
                    id: 'terms',
                    label: isUrdu ? 'شرائط' : isHindi ? 'शर्तें' : 'Terms',
                  },
                  {
                    id: 'safety',
                    label: isUrdu ? 'ڈیٹا سیفٹی' : isHindi ? 'डेटा सेफ़्टी' : 'Data Safety',
                  },
                  {
                    id: 'delete',
                    label: isUrdu
                      ? 'اکاؤنٹ ڈیلیٹ'
                      : isHindi
                        ? 'अकाउंट डिलीट'
                        : 'Delete Account',
                  },
                ] as Array<{ id: LegalModalTab; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveModalTab(tab.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    activeModalTab === tab.id
                      ? tab.id === 'delete'
                        ? 'bg-rose-700 text-white'
                        : 'bg-emerald-800 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Scroll Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-slate-800">
              {activeModalTab === 'privacy' && (
                <div className="space-y-3">
                  <h5 className="text-base font-black text-emerald-950">
                    {isUrdu
                      ? 'پرائیویسی پالیسی'
                      : isHindi
                        ? 'प्राइवेसी पॉलिसी (गोपनीयता नीति)'
                        : 'Privacy Policy'}
                  </h5>
                  <p>
                    {isUrdu
                      ? `${DEVELOPER_NAME} صارفین کی رازداری کا مکمل احترام کرتا ہے۔ اسلامی کتب، روزانہ حدیث، کیلنڈر اور لغت بغیر کسی لاگ ان کے استعمال کیے جا سکتے ہیں۔`
                      : isHindi
                        ? `${DEVELOPER_NAME} आपकी गोपनीयता का पूरा सम्मान करता है। इस्लामी किताबें, रोज़ाना हदीस, कैलेंडर और अनुवाद बिना किसी लॉगिन के उपलब्ध हैं।`
                        : `${DEVELOPER_NAME} respects your privacy. The Islamic library, daily Hadith, masjid calendar, and translator are available without creating an account.`}
                  </p>
                  <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm">
                    <li>
                      {isHindi
                        ? 'खाता जानकारी (ईमेल/नाम) केवल तभी एकत्र होती है जब आप स्वेच्छा से कमेटी लॉगिन या साइन-अप करते हैं।'
                        : 'Account details (email/display name) are collected only if you choose to sign in for mosque or madrasa committee tools.'}
                    </li>
                    <li>
                      {isHindi
                        ? 'कैमरा, माइक्रोफ़ोन या नोटिफ़िकेशन अनुमति केवल संबंधित फ़ीचर (वीडियो मीटिंग / नमाज़ अलर्ट) चलाने पर ही माँगी जाती है।'
                        : 'Camera, microphone, and notification permissions are requested strictly when you open video meetings or enable prayer alerts.'}
                    </li>
                    <li>
                      {isHindi
                        ? 'सभी डेटा HTTPS/TLS एन्क्रिप्शन के साथ सुरक्षित रहता है और किसी भी विज्ञापन कंपनी को बेचा या साझा नहीं किया जाता।'
                        : 'All data is encrypted in transit over HTTPS/TLS. We never sell personal data or display third-party ad networks.'}
                    </li>
                  </ul>
                  <a
                    href={urls.privacyPolicy}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 underline"
                  >
                    <span>{isHindi ? 'पब्लिक प्राइवेसी पेज खोलें' : 'Open Public Privacy Policy Page'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {activeModalTab === 'terms' && (
                <div className="space-y-3">
                  <h5 className="text-base font-black text-emerald-950">
                    {isUrdu
                      ? 'استعمال کی شرائط'
                      : isHindi
                        ? 'उपयोग की शर्तें (Terms of Service)'
                        : 'Terms of Service'}
                  </h5>
                  <ul className="list-disc ps-5 space-y-1.5 text-xs sm:text-sm">
                    <li>
                      {isHindi
                        ? 'यह ऐप धार्मिक शिक्षा, दैनिक हदीस, पठन-पाठन और मस्जिद/मदरसा कम्युनिटी प्रबंधन के लिए बनाया गया है।'
                        : 'This application provides Islamic reading materials, daily Hadith, prayer calendars, and authorized community ledger management.'}
                    </li>
                    <li>
                      {isHindi
                        ? 'वित्तीय खाते केवल अधिकृत सदर या ख़ज़ानची सदस्यों के लिए हैं। अपने पासवर्ड की सुरक्षा उपयोगकर्ता की ज़िम्मेदारी है।'
                        : 'Committee financial ledgers are restricted to authorized Sadar and Khazanchi officers who are responsible for keeping credentials secure.'}
                    </li>
                    <li>
                      {isHindi
                        ? 'पुस्तक पृष्ठों का प्रिंट और उपयोग व्यक्तिगत अध्ययन व सामुदायिक लाभ के लिए है।'
                        : 'Printable book views and calendars are provided for personal study and community benefit.'}
                    </li>
                    <li>
                      {isHindi
                        ? `किसी भी सहायता या शिकायत के लिए ${SUPPORT_EMAIL} पर संपर्क करें।`
                        : `For support or content inquiries, contact ${DEVELOPER_NAME} at ${SUPPORT_EMAIL}.`}
                    </li>
                  </ul>
                  <a
                    href={urls.termsOfService}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 underline"
                  >
                    <span>{isHindi ? 'पब्लिक नियम व शर्तें पेज खोलें' : 'Open Public Terms Page'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {activeModalTab === 'safety' && (
                <div className="space-y-3">
                  <h5 className="text-base font-black text-emerald-950">
                    {isUrdu
                      ? 'Google Play ڈیٹا سیفٹی تفصیلات'
                      : isHindi
                        ? 'Google Play डेटा सेफ़्टी विवरण'
                        : 'Google Play Data Safety Summary'}
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-white border border-slate-200 p-3">
                      <div className="font-black text-emerald-900">Data Sold / Ads</div>
                      <div className="text-slate-600 mt-0.5">None · Zero ad trackers</div>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3">
                      <div className="font-black text-emerald-900">Encryption in Transit</div>
                      <div className="text-slate-600 mt-0.5">Yes · HTTPS / TLS + Firebase</div>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3">
                      <div className="font-black text-emerald-900">Account Deletion</div>
                      <div className="text-slate-600 mt-0.5">Supported In-App & Public Web URL</div>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-3">
                      <div className="font-black text-emerald-900">Optional Permissions</div>
                      <div className="text-slate-600 mt-0.5">
                        Notifications, Camera & Mic (only on demand)
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModalTab === 'delete' && (
                <div className="space-y-4">
                  <h5 className="text-base font-black text-rose-900">
                    {isUrdu
                      ? 'اکاؤنٹ اور ڈیٹا مستقل حذف کریں'
                      : isHindi
                        ? 'अकाउंट और डेटा स्थायी रूप से हटाएँ'
                        : 'Delete Account & Personal Data'}
                  </h5>

                  {canSelfDeleteFirebaseUser ? (
                    <div className="rounded-2xl bg-white border border-rose-200 p-4 space-y-3">
                      <p className="text-xs sm:text-sm text-slate-700">
                        {isUrdu
                          ? `موجودہ لاگ ان اکاؤنٹ: ${signedInEmail}۔ حذف کرنے سے آپ کا Firebase اکاؤنٹ، ذاتی پروفائل اور اس ڈیوائس کا تمام لوکل ڈیٹا مستقل طور پر مٹ جائے گا۔`
                          : isHindi
                            ? `वर्तमान लॉगिन अकाउंट: ${signedInEmail}। इसे हटाने पर आपका Firebase अकाउंट, व्यक्तिगत प्रोफ़ाइल और इस डिवाइस का सारा लोकल डेटा स्थायी रूप से मिट जाएगा।`
                            : `Signed in as ${signedInEmail}. Deleting removes your Firebase authentication account, personal profile records, and all local data on this device permanently.`}
                      </p>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="confirm-delete-input"
                          className="block text-xs font-bold text-slate-800"
                        >
                          {isUrdu
                            ? 'تصدیق کے لیے نیچے DELETE لکھیں:'
                            : isHindi
                              ? 'पुष्टि करने के लिए नीचे DELETE लिखें:'
                              : 'Type DELETE below to confirm permanent removal:'}
                        </label>
                        <input
                          id="confirm-delete-input"
                          type="text"
                          value={deleteConfirmText}
                          onChange={(e) => setDeleteConfirmText(e.target.value)}
                          placeholder="DELETE"
                          dir="ltr"
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-rose-300 bg-rose-50/40 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                        />
                      </div>
                      <button
                        type="button"
                        disabled={
                          deleting || deleteConfirmText.trim().toUpperCase() !== 'DELETE'
                        }
                        onClick={() => void handlePermanentAccountDelete()}
                        className="w-full min-h-[46px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 disabled:opacity-45 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>
                          {deleting
                            ? isHindi
                              ? 'हटाया जा रहा है...'
                              : 'Deleting Account...'
                            : isUrdu
                              ? 'میرا اکاؤنٹ مستقل حذف کریں'
                              : isHindi
                                ? 'मेरा अकाउंट स्थायी रूप से हटाएँ'
                                : 'Permanently Delete My Account'}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
                      <p className="text-xs sm:text-sm text-slate-700">
                        {isSharedCommunityLogin
                          ? isHindi
                            ? 'आप इस समय साझा कम्युनिटी रीड-ओनली अकाउंट पर हैं। आप नीचे से इस डिवाइस का अपना पूरा लोकल डेटा तुरंत साफ़ कर सकते हैं। किसी संस्थागत अकाउंट को हटाने के लिए नीचे ईमेल करें।'
                            : 'You are viewing with a shared community read-only login. You can clear all local data stored on this device immediately below, or email us to remove an institutional account.'
                          : isHindi
                            ? 'आप अभी बिना लॉगिन के ऐप उपयोग कर रहे हैं। आप इस डिवाइस पर सहेजा गया सारा लोकल डेटा तुरंत साफ़ कर सकते हैं, या किसी पुराने अकाउंट को हटाने के लिए हमें ईमेल करें।'
                            : 'You are browsing without a personal signed-in account. You can clear all locally stored data on this device below, or request full server-side deletion by email.'}
                      </p>
                      <button
                        type="button"
                        onClick={handleClearLocalData}
                        className="w-full min-h-[44px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4 shrink-0" />
                        <span>
                          {isUrdu
                            ? 'اس ڈیوائس کا تمام لوکل ڈیٹا صاف کریں'
                            : isHindi
                              ? 'इस डिवाइस का सारा लोकल डेटा साफ़ करें'
                              : 'Clear All Local Device Data'}
                        </span>
                      </button>
                    </div>
                  )}

                  {deleteStatus && (
                    <div
                      className={`rounded-xl p-3.5 text-xs font-bold border space-y-2 ${
                        deleteStatus.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-300 text-amber-950'
                      }`}
                    >
                      <p>{deleteStatus.message}</p>
                      {deleteStatus.type === 'reauth' && (
                        <button
                          type="button"
                          onClick={() => {
                            void logoutTenantSession();
                            setActiveModalTab(null);
                          }}
                          className="min-h-[38px] px-3.5 rounded-lg bg-amber-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {isHindi ? 'साइन आउट करें' : 'Sign Out Now'}
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600">
                    <a
                      href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Account Deletion Request - Muawineen Unified Hub')}`}
                      className="font-bold text-emerald-800 underline inline-flex items-center gap-1"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{SUPPORT_EMAIL}</span>
                    </a>
                    <a
                      href={urls.accountDeletion}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-800 underline inline-flex items-center gap-1"
                    >
                      <span>{isHindi ? 'वेब डिलीट पेज खोलें' : 'Open Web Deletion Page'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
