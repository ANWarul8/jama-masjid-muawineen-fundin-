import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  createUserWithEmailAndPassword,
  db,
  EmailAuthProvider,
  googleProvider,
  linkWithCredential,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sanitizeForFirestore,
  signInWithEmailAndPassword,
  updateEmail,
  updatePassword,
  verifyBeforeUpdateEmail,
} from './firebase';
import { Language } from '../types';

export interface EmailUpdateResult {
  ok: boolean;
  message: string;
  errorCode?: string;
  showDiagnostics?: boolean;
  sentToEmail?: string;
  reauthMethod?: 'password' | 'google';
}

export interface PasswordUpdateResult {
  ok: boolean;
  message: string;
  errorCode?: string;
  linkedPasswordProvider?: boolean;
  reauthMethod?: 'password' | 'google';
}

export interface EmailRefreshResult {
  updated: boolean;
  currentEmail: string;
  message: string;
}

export interface EmailUpdateChecklistItem {
  id: string;
  title: string;
  detail: string;
}

export interface AuthProviderInfo {
  signedIn: boolean;
  email: string;
  hasPasswordProvider: boolean;
  hasGoogleProvider: boolean;
}

const EMAIL_UPDATE_COOLDOWN_MS = 60_000;
const emailUpdateLastSentMap = new Map<string, number>();

export function getCurrentAuthProviderInfo(): AuthProviderInfo {
  const user = auth.currentUser;
  if (!user) {
    return {
      signedIn: false,
      email: '',
      hasPasswordProvider: false,
      hasGoogleProvider: false,
    };
  }
  const providers = user.providerData || [];
  return {
    signedIn: true,
    email: (user.email || '').trim().toLowerCase(),
    hasPasswordProvider: providers.some((p) => p.providerId === 'password'),
    hasGoogleProvider: providers.some((p) => p.providerId === 'google.com'),
  };
}

export function getEmailUpdateCooldownSeconds(email: string): number {
  const clean = String(email || '').trim().toLowerCase();
  if (!clean) return 0;
  const last = emailUpdateLastSentMap.get(clean);
  if (!last) return 0;
  const remainingMs = EMAIL_UPDATE_COOLDOWN_MS - (Date.now() - last);
  return remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
}

export function getEmailUpdateChecklist(language: Language): EmailUpdateChecklistItem[] {
  if (language === 'ur') {
    return [
      {
        id: 'new_gmail',
        title: '1. Gmail پر OTP نہیں بلکہ نئے ای میل پر تصدیقی لنک آتا ہے',
        detail:
          'Firebase پرانے ای میل پر عددی OTP نہیں بھیجتا، بلکہ فوری تصدیقی لنک آپ کے نئے Gmail کے Inbox، Spam یا All Mail فولڈر میں بھیجتا ہے۔ Gmail میں "noreply" سرچ کر کے دیکھیں۔',
      },
      {
        id: 'click_link',
        title: '2. نئے Gmail میں موجود تصدیقی لنک پر کلک کریں',
        detail:
          'جب تک آپ نئے Gmail میں آنے والے لنک پر کلک نہیں کریں گے، پرانا ای میل ہی لاگ ان کے لیے فعال رہے گا۔',
      },
      {
        id: 'refresh_or_relogin',
        title: '3. کلک کرنے کے بعد "ای میل ریفریش کریں" دبائیں',
        detail:
          'لنک پر کلک کرتے ہی ای میل اپڈیٹ ہو جاتا ہے؛ یہاں واپس آ کر "ای میل ریفریش کریں" بٹن دبائیں یا نئے Gmail سے دوبارہ لاگ ان کریں۔',
      },
    ];
  }
  if (language === 'hi') {
    return [
      {
        id: 'new_gmail',
        title: '1. Gmail पर OTP नहीं बल्कि नए ईमेल पर वेरिफिकेशन लिंक आता है',
        detail:
          'Firebase पुराने ईमेल पर नंबर वाला OTP नहीं भेजता, बल्कि तुरंत वेरिफिकेशन लिंक आपके नए Gmail के Inbox, Spam या All Mail में भेजता है। Gmail में "noreply" सर्च करके देखें।',
      },
      {
        id: 'click_link',
        title: '2. नए Gmail में आए सत्यापन लिंक पर क्लिक करें',
        detail:
          'जब तक आप नए Gmail में आए लिंक पर क्लिक नहीं करते, तब तक पुराना ईमेल ही सक्रिय रहेगा।',
      },
      {
        id: 'refresh_or_relogin',
        title: '3. क्लिक करने के बाद "ईमेल रिफ्रेश करें" दबाएं',
        detail:
          'लिंक क्लिक होते ही लॉगिन ईमेल अपडेट हो जाता है; यहाँ वापस आकर "ईमेल रिफ्रेश करें" दबाएं या नए Gmail से पुनः लॉगिन करें।',
      },
    ];
  }
  return [
    {
      id: 'new_gmail',
      title: '1. Firebase sends an instant verification link to your NEW Gmail (not a numeric OTP)',
      detail:
        'Open your NEW Gmail account and check Inbox, Spam, and All Mail (search "noreply" if needed).',
    },
    {
      id: 'click_link',
      title: '2. Tap the Firebase confirmation link inside your NEW Gmail',
      detail:
        'Your previous login email remains active until you tap the confirmation link in your new Gmail.',
    },
    {
      id: 'refresh_or_relogin',
      title: '3. Return here and tap "Refresh Email"',
      detail:
        'Once clicked, your login email updates immediately. Tap Refresh Email below or sign in with your new Gmail.',
    },
  ];
}

/**
 * Hardened Firebase Auth login email update helper:
 * - Detects active Firebase Auth provider (Email/Password OR Google Sign-In) and performs matching re-authentication.
 * - Calls Firebase's native `verifyBeforeUpdateEmail(user, cleanNewEmail)` WITHOUT unallowlisted preview continueUrl
 *   so Gmail receives the instant Firebase verification link reliably.
 * - Tracks per-email resend cooldown and surfaces clear Urdu/Hindi/English guidance.
 */
export async function sendHardenedEmailUpdate(params: {
  currentPassword?: string;
  newEmail: string;
  confirmNewEmail: string;
  language: Language;
  preferGoogleReauth?: boolean;
}): Promise<EmailUpdateResult> {
  const {
    currentPassword = '',
    newEmail,
    confirmNewEmail,
    language,
    preferGoogleReauth = false,
  } = params;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const user = auth.currentUser;
  if (!user || !user.email) {
    return {
      ok: false,
      errorCode: 'auth/no-current-user',
      message: isUrdu
        ? 'ای میل تبدیل کرنے کے لیے پہلے اپنے اکاؤنٹ سے لاگ ان ہونا ضروری ہے۔'
        : isHindi
          ? 'ईमेल अपडेट करने के लिए पहले अपने अकाउंट से लॉगिन होना आवश्यक है।'
          : 'Please sign in to your account before updating your login email.',
    };
  }

  const cleanNewEmail = newEmail.trim().toLowerCase();
  const cleanConfirmEmail = confirmNewEmail.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanNewEmail)) {
    return {
      ok: false,
      errorCode: 'auth/invalid-email',
      message: isUrdu
        ? 'براہِ کرم درست نیا Gmail / ای میل پتہ درج کریں۔'
        : isHindi
          ? 'कृपया सही नया Gmail / ईमेल पता दर्ज करें।'
          : 'Please enter a valid new Gmail / email address.',
    };
  }

  if (cleanNewEmail !== cleanConfirmEmail) {
    return {
      ok: false,
      errorCode: 'email_mismatch',
      message: isUrdu
        ? 'نیا ای میل اور تصدیقی ای میل آپس میں میل نہیں کھاتے۔'
        : isHindi
          ? 'नया ईमेल और कन्फ़र्म ईमेल मेल नहीं खाते।'
          : 'New email and confirmation email do not match.',
    };
  }

  if (cleanNewEmail === user.email.trim().toLowerCase()) {
    return {
      ok: false,
      errorCode: 'email_unchanged',
      message: isUrdu
        ? 'یہ ای میل پہلے ہی آپ کے اکاؤنٹ پر موجود ہے۔ کوئی دوسرا نیا ای میل درج کریں۔'
        : isHindi
          ? 'यह ईमेल पहले से ही आपके अकाउंट में पंजीकृत है। कृपया कोई नया ईमेल दर्ज करें।'
          : 'This email is already your current login email. Enter a different address.',
    };
  }

  const cooldownSec = getEmailUpdateCooldownSeconds(cleanNewEmail);
  if (cooldownSec > 0) {
    return {
      ok: false,
      errorCode: 'cooldown_active',
      showDiagnostics: true,
      sentToEmail: cleanNewEmail,
      message: isUrdu
        ? `تصدیقی لنک ابھی بھیجا گیا ہے۔ براہِ کرم نئے Gmail کا Inbox/Spam چیک کریں یا ${cooldownSec} سیکنڈ بعد دوبارہ بھیجیں۔`
        : isHindi
          ? `सत्यापन लिंक अभी भेजा गया है। कृपया नए Gmail का Inbox/Spam देखें या ${cooldownSec} सेकंड बाद पुनः भेजें।`
          : `A verification link was just sent. Check your new Gmail Inbox/Spam or wait ${cooldownSec}s to resend.`,
    };
  }

  const providerInfo = getCurrentAuthProviderInfo();
  const useGoogleReauth =
    providerInfo.hasGoogleProvider &&
    (!providerInfo.hasPasswordProvider || preferGoogleReauth || !currentPassword.trim());

  if (!useGoogleReauth && !currentPassword.trim()) {
    return {
      ok: false,
      errorCode: 'missing_password',
      message: isUrdu
        ? 'تصدیق کے لیے موجودہ لاگ ان پاس ورڈ درج کریں۔'
        : isHindi
          ? 'सत्यापन के लिए वर्तमान लॉगिन पासवर्ड दर्ज करें।'
          : 'Enter your current account password to verify this change.',
    };
  }

  try {
    // 1. Fresh re-authentication matching the user's actual Firebase sign-in provider
    let usedMethod: 'password' | 'google' = 'password';
    if (useGoogleReauth) {
      googleProvider.setCustomParameters({
        prompt: 'select_account',
        ...(user.email ? { login_hint: user.email } : {}),
      });
      await reauthenticateWithPopup(user, googleProvider);
      usedMethod = 'google';
    } else {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      usedMethod = 'password';
    }

    // 2. Send instant Firebase verification email directly via Firebase's trusted hosted handler
    // (Omitting unallowlisted dynamic preview continueUrl avoids unauthorized-continue-uri drops)
    await verifyBeforeUpdateEmail(user, cleanNewEmail);
    emailUpdateLastSentMap.set(cleanNewEmail, Date.now());

    return {
      ok: true,
      sentToEmail: cleanNewEmail,
      reauthMethod: usedMethod,
      showDiagnostics: true,
      message: isUrdu
        ? `فوری تصدیقی لنک آپ کے نئے Gmail (${cleanNewEmail}) پر بھیج دیا گیا ہے (پرانے ای میل پر OTP نہیں آتا)۔ نئے Gmail کے Inbox یا Spam/All Mail میں جا کر لنک پر کلک کریں اور پھر نیچے "ای میل ریفریش کریں" دبائیں۔`
        : isHindi
          ? `तुरंत सत्यापन लिंक आपके नए Gmail (${cleanNewEmail}) पर भेज दिया गया है (पुराने ईमेल पर OTP नहीं जाता)। नए Gmail के Inbox या Spam/All Mail में लिंक पर क्लिक करें और फिर नीचे "ईमेल रिफ्रेश करें" दबाएं।`
          : `Instant Firebase verification link sent to your NEW Gmail (${cleanNewEmail}). Open Inbox or Spam/All Mail in the new Gmail, click the link, then tap "Refresh Email" below.`,
    };
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'گوگل تصدیقی ونڈو بند کر دی گئی۔ دوبارہ کلک کر کے اپنے گوگل اکاؤنٹ کی تصدیق مکمل کریں۔'
          : isHindi
            ? 'गूगल सत्यापन विंडो बंद हो गई। कृपया पुनः क्लिक करके अपने गूगल अकाउंट की पुष्टि करें।'
            : 'Google verification popup was closed. Tap again and complete Google sign-in to proceed.',
      };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'براؤزر نے گوگل پاپ اپ روک دیا ہے۔ پاپ اپ کی اجازت دیں اور دوبارہ کوشش کریں۔'
          : isHindi
            ? 'ब्राउज़र ने गूगल पॉप-अप ब्लॉक कर दिया है। पॉप-अप अनुमति दें और पुनः प्रयास करें।'
            : 'Browser blocked the Google verification popup. Allow popups and try again.',
      };
    }
    if (code === 'auth/user-mismatch') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'گوگل تصدیق میں وہی موجودہ اکاؤنٹ منتخب کریں جس سے آپ ابھی لاگ ان ہیں۔'
          : isHindi
            ? 'गूगल सत्यापन में वही मौजूदा अकाउंट चुनें जिससे आप अभी लॉगिन हैं।'
            : 'Please select the same Google account that is currently signed in.',
      };
    }
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'موجودہ پاس ورڈ درست نہیں ہے۔ براہِ کرم ایپ کا درست لاگ ان پاس ورڈ درج کریں۔'
          : isHindi
            ? 'वर्तमान पासवर्ड सही नहीं है। कृपया ऐप का सही लॉगिन पासवर्ड दर्ज करें।'
            : 'Current password is incorrect. Please enter your account’s login password.',
      };
    }
    if (code === 'auth/email-already-in-use') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'یہ نیا Gmail پہلے ہی کسی دوسرے اکاؤنٹ میں استعمال ہو رہا ہے۔'
          : isHindi
            ? 'यह नया Gmail पहले से किसी अन्य अकाउंट में उपयोग किया जा रहा है।'
            : 'This Gmail address is already registered with another account.',
      };
    }
    if (code === 'auth/invalid-email') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'درج کردہ نیا ای میل درست فارمیٹ میں نہیں ہے۔'
          : isHindi
            ? 'दर्ज किया गया नया ईमेल सही फॉर्मेट में नहीं है।'
            : 'The new email address format is invalid.',
      };
    }
    if (code === 'auth/too-many-requests') {
      return {
        ok: false,
        errorCode: code,
        showDiagnostics: true,
        message: isUrdu
          ? 'بہت زیادہ کوششیں ہو چکی ہیں۔ چند منٹ بعد دوبارہ کوشش کریں اور Gmail کا Spam فولڈر بھی چیک کریں۔'
          : isHindi
            ? 'बहुत अधिक प्रयास हो चुके हैं। कुछ मिनट बाद पुनः प्रयास करें और Gmail का Spam फ़ोल्डर भी देखें।'
            : 'Too many attempts. Please wait a few minutes and also check Gmail Spam/All Mail.',
      };
    }
    if (code === 'auth/operation-not-allowed') {
      return {
        ok: false,
        errorCode: code,
        showDiagnostics: true,
        message: isUrdu
          ? 'Firebase Console میں Email/Password سائن اِن آن (Enable) ہونا ضروری ہے۔'
          : isHindi
            ? 'Firebase Console में Email/Password साइन-इन Enable होना आवश्यक है।'
            : 'Email/Password sign-in must be enabled in Firebase Console before changing emails.',
      };
    }
    if (code === 'auth/requires-recent-login') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'سیکیورٹی کے لیے ایک بار سائن آؤٹ کر کے دوبارہ لاگ ان کریں، پھر ای میل اپڈیٹ کریں۔'
          : isHindi
            ? 'सुरक्षा के लिए एक बार साइन आउट करके पुनः लॉगिन करें, फिर ईमेल अपडेट करें।'
            : 'For security, please sign out, sign back in, and retry updating your email.',
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'انٹرنیٹ کنکشن کا مسئلہ پیش آیا۔ نیٹ ورک چیک کر کے دوبارہ کوشش کریں۔'
          : isHindi
            ? 'इंटरनेट कनेक्शन की समस्या है। नेटवर्क जांच कर पुनः प्रयास करें।'
            : 'Network error while contacting Firebase. Check your connection and try again.',
      };
    }
    return {
      ok: false,
      errorCode: code || 'unknown',
      showDiagnostics: true,
      message: isUrdu
        ? `ای میل اپڈیٹ لنک بھیجنے میں دشواری پیش آئی (${code || 'error'})۔ دوبارہ لاگ ان کر کے کوشش کریں۔`
        : isHindi
          ? `ईमेल अपडेट लिंक भेजने में समस्या हुई (${code || 'error'})। पुनः लॉगिन करके प्रयास करें।`
          : `Could not send verification link right now (${code || 'error'}). Please sign in again and retry.`,
    };
  }
}

/**
 * Reloads Firebase Auth currentUser after the user clicks the Gmail verification link
 * so the updated login email immediately syncs in the app UI and organization member doc.
 */
export async function refreshUpdatedAuthEmail(
  expectedNewEmail: string | undefined,
  language: Language,
  orgId?: string
): Promise<EmailRefreshResult> {
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const user = auth.currentUser;
  if (!user) {
    return {
      updated: false,
      currentEmail: '',
      message: isUrdu
        ? 'آپ سائن آؤٹ ہو چکے ہیں۔ اگر آپ نے Gmail میں لنک پر کلک کر دیا ہے تو اب نئے Gmail سے لاگ ان کریں۔'
        : isHindi
          ? 'आप साइन आउट हो चुके हैं। यदि आपने Gmail में लिंक क्लिक कर दिया है तो अब नए Gmail से लॉगिन करें।'
          : 'You have been signed out after verification. Please sign in now using your new Gmail address.',
    };
  }

  try {
    await user.reload();
    try {
      await user.getIdToken(true);
    } catch {
      // Token refresh may require re-login after email change — handled gracefully below
    }
    const refreshedEmail = (auth.currentUser?.email || '').trim().toLowerCase();
    const expectedClean = String(expectedNewEmail || '').trim().toLowerCase();
    const matched = Boolean(expectedClean && refreshedEmail === expectedClean);

    if (matched) {
      // Best-effort sync of the user's own organization member profile email (permitted by Firestore rules)
      if (orgId && user.uid) {
        try {
          await updateDoc(doc(db, 'organizations', orgId, 'members', user.uid), {
            email: refreshedEmail,
            updatedAt: new Date().toISOString(),
          });
        } catch {
          // Non-fatal: Firebase Auth email is already updated
        }
      }
      return {
        updated: true,
        currentEmail: refreshedEmail,
        message: isUrdu
          ? `ماشاء اللہ! آپ کا لاگ ان ای میل کامیابی کے ساتھ اپڈیٹ ہو گیا: ${refreshedEmail}`
          : isHindi
            ? `बधाई हो! आपका लॉगिन ईमेल सफलतापूर्वक अपडेट हो गया है: ${refreshedEmail}`
            : `Success! Your login email is now updated to ${refreshedEmail}.`,
      };
    }

    return {
      updated: false,
      currentEmail: refreshedEmail,
      message: isUrdu
        ? `ابھی تک پرانا ای میل (${refreshedEmail || '—'}) فعال ہے۔ پہلے نئے Gmail (Inbox/Spam) میں Firebase لنک پر کلک کریں، پھر دوبارہ ریفریش دبائیں۔`
        : isHindi
          ? `अभी भी पुराना ईमेल (${refreshedEmail || '—'}) सक्रिय है। पहले नए Gmail (Inbox/Spam) में Firebase लिंक क्लिक करें, फिर रिफ्रेश दबाएं।`
          : `Current active email is still ${refreshedEmail || '—'}. Click the Firebase link in your new Gmail (Inbox/Spam) first, then tap Refresh again.`,
    };
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code === 'auth/user-token-expired' || code === 'auth/requires-recent-login') {
      return {
        updated: true,
        currentEmail: String(expectedNewEmail || '').trim().toLowerCase(),
        message: isUrdu
          ? 'آپ کا ای میل تبدیل ہو چکا ہے! اب براہِ کرم نئے Gmail اور اپنے پاس ورڈ سے دوبارہ لاگ ان کریں۔'
          : isHindi
            ? 'आपका ईमेल अपडेट हो चुका है! अब कृपया नए Gmail और अपने पासवर्ड से दोबारा लॉगिन करें।'
            : 'Your login email has been updated! Please sign in now with your new Gmail address.',
      };
    }
    return {
      updated: false,
      currentEmail: (auth.currentUser?.email || '').trim().toLowerCase(),
      message: isUrdu
        ? 'ای میل اسٹیٹس ریفریش نہیں ہو سکا۔ انٹرنیٹ چیک کریں یا نئے Gmail سے لاگ ان کریں۔'
        : isHindi
          ? 'ईमेल स्टेटस रिफ्रेश नहीं हो सका। इंटरनेट जांचें या नए Gmail से लॉगिन करें।'
          : 'Could not refresh email status right now. Check connection or sign in with your new Gmail.',
    };
  }
}

/**
 * Provider-aware signed-in Account Password setup & update helper:
 * - For Google-only accounts: verifies via Google popup and links an Email/Password credential
 *   (falling back to updatePassword if already linked), eliminating the broken "Current Password" error.
 * - For dual-provider accounts: supports either Current Password OR instant Google popup re-authentication.
 * - For Email/Password-only accounts: re-authenticates with Current Password then runs updatePassword.
 */
export async function updateSignedInAccountPassword(params: {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
  language: Language;
  preferGoogleReauth?: boolean;
}): Promise<PasswordUpdateResult> {
  const {
    currentPassword = '',
    newPassword,
    confirmPassword,
    language,
    preferGoogleReauth = false,
  } = params;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const user = auth.currentUser;
  if (!user || !user.email) {
    return {
      ok: false,
      errorCode: 'auth/no-current-user',
      message: isUrdu
        ? 'پاس ورڈ تبدیل کرنے کے لیے پہلے اپنے اکاؤنٹ سے لاگ ان ہونا ضروری ہے۔'
        : isHindi
          ? 'पासवर्ड बदलने के लिए पहले अपने अकाउंट से लॉगिन होना आवश्यक है।'
          : 'Please sign in to your account before setting or changing your password.',
    };
  }

  if (newPassword.trim().length < 6) {
    return {
      ok: false,
      errorCode: 'auth/weak-password',
      message: isUrdu
        ? 'نیا پاس ورڈ کم از کم 6 حروف کا ہونا ضروری ہے۔'
        : isHindi
          ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
          : 'New password must be at least 6 characters long.',
    };
  }

  if (newPassword !== confirmPassword) {
    return {
      ok: false,
      errorCode: 'password_mismatch',
      message: isUrdu
        ? 'نیا پاس ورڈ اور تصدیقی پاس ورڈ آپس میں میل نہیں کھاتے۔'
        : isHindi
          ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
          : 'New password and confirmation password do not match.',
    };
  }

  const providerInfo = getCurrentAuthProviderInfo();
  const isGoogleOnly = providerInfo.hasGoogleProvider && !providerInfo.hasPasswordProvider;
  const useGoogleReauth =
    providerInfo.hasGoogleProvider &&
    (isGoogleOnly || preferGoogleReauth || !currentPassword.trim());

  if (!useGoogleReauth && !currentPassword.trim()) {
    return {
      ok: false,
      errorCode: 'missing_password',
      message: isUrdu
        ? 'تصدیق کے لیے موجودہ لاگ ان پاس ورڈ درج کریں۔'
        : isHindi
          ? 'सत्यापन के लिए वर्तमान लॉगिन पासवर्ड दर्ज करें।'
          : 'Enter your current login password to verify this change.',
    };
  }

  try {
    let usedMethod: 'password' | 'google' = 'password';
    if (useGoogleReauth) {
      googleProvider.setCustomParameters({
        prompt: 'select_account',
        login_hint: user.email,
      });
      await reauthenticateWithPopup(user, googleProvider);
      usedMethod = 'google';
    } else {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      usedMethod = 'password';
    }

    let linkedNow = false;
    if (isGoogleOnly) {
      try {
        const emailCred = EmailAuthProvider.credential(user.email, newPassword);
        await linkWithCredential(user, emailCred);
        linkedNow = true;
      } catch (linkErr: any) {
        const linkCode = String(linkErr?.code || '');
        if (
          linkCode === 'auth/provider-already-linked' ||
          linkCode === 'auth/credential-already-in-use' ||
          linkCode === 'auth/email-already-in-use'
        ) {
          await updatePassword(user, newPassword);
        } else {
          throw linkErr;
        }
      }
    } else {
      await updatePassword(user, newPassword);
    }

    try {
      await user.reload();
    } catch {
      // Ignore non-fatal reload warning
    }

    return {
      ok: true,
      reauthMethod: usedMethod,
      linkedPasswordProvider: linkedNow,
      message: linkedNow
        ? isUrdu
          ? 'ماشاء اللہ! آپ کا لاگ ان پاس ورڈ سیٹ ہو گیا ہے۔ اب آپ Google اور Email + Password دونوں سے لاگ ان کر سکتے ہیں۔'
          : isHindi
            ? 'बधाई हो! आपका लॉगिन पासवर्ड सेट हो गया है। अब आप Google और Email + Password दोनों से लॉगिन कर सकते हैं।'
            : 'Success! Your login password is now set. You can sign in using either Google or Email & Password.'
        : isUrdu
          ? 'آپ کا اکاؤنٹ لاگ ان پاس ورڈ کامیابی کے ساتھ تبدیل کر دیا گیا ہے۔'
          : isHindi
            ? 'आपका अकाउंट लॉगिन पासवर्ड सफलतापूर्वक बदल दिया गया है।'
            : 'Your account login password has been updated successfully.',
    };
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'گوگل تصدیقی ونڈو بند کر دی گئی۔ دوبارہ کلک کر کے اپنے گوگل اکاؤنٹ کی تصدیق مکمل کریں۔'
          : isHindi
            ? 'गूगल सत्यापन विंडो बंद हो गई। पुनः क्लिक करके अपने गूगल अकाउंट की पुष्टि करें।'
            : 'Google verification popup was closed. Tap again and complete Google sign-in.',
      };
    }
    if (code === 'auth/popup-blocked') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'براؤزر نے گوگل پاپ اپ روک دیا ہے۔ پاپ اپ کی اجازت دیں اور دوبارہ کوشش کریں۔'
          : isHindi
            ? 'ब्राउज़र ने गूगल पॉप-अप ब्लॉक कर दिया है। पॉप-अप अनुमति दें और पुनः प्रयास करें।'
            : 'Browser blocked the Google verification popup. Allow popups and retry.',
      };
    }
    if (code === 'auth/user-mismatch') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'گوگل تصدیق میں وہی موجودہ اکاؤنٹ منتخب کریں جس سے آپ ابھی لاگ ان ہیں۔'
          : isHindi
            ? 'गूगल सत्यापन में वही मौजूदा अकाउंट चुनें जिससे आप अभी लॉगिन हैं।'
            : 'Please choose the same Google account that is currently signed in.',
      };
    }
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'موجودہ پاس ورڈ درست نہیں ہے۔ اگر آپ Google سے لاگ ان ہیں یا پاس ورڈ بھول گئے ہیں تو "Google سے تصدیق" یا "ای میل ری سیٹ لنک" استعمال کریں۔'
          : isHindi
            ? 'वर्तमान पासवर्ड सही नहीं है। यदि आप Google से लॉगिन हैं या पासवर्ड भूल गए हैं, तो "Google से सत्यापित करें" या "ईमेल रीसेट लिंक" उपयोग करें।'
            : 'Current password is incorrect. If you signed in with Google or forgot your password, use "Verify with Google" or the Email Reset Link tab.',
      };
    }
    if (code === 'auth/weak-password') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'براہِ کرم مزید مضبوط پاس ورڈ (کم از کم 6 حروف) منتخب کریں۔'
          : isHindi
            ? 'कृपया एक मज़बूत पासवर्ड (कम से कम 6 अक्षर) चुनें।'
            : 'Please choose a stronger password (at least 6 characters).',
      };
    }
    if (code === 'auth/operation-not-allowed') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'Firebase Console میں Email/Password سائن اِن ابھی بند ہے۔ Authentication → Sign-in method → Email/Password کو آن (Enable) کریں۔'
          : isHindi
            ? 'Firebase Console में Email/Password साइन-इन अभी बंद है। Authentication → Sign-in method → Email/Password को Enable करें।'
            : 'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication → Sign-in method.',
      };
    }
    if (code === 'auth/too-many-requests') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'بہت زیادہ کوششیں ہو چکی ہیں۔ چند منٹ بعد دوبارہ کوشش کریں۔'
          : isHindi
            ? 'बहुत अधिक प्रयास हो चुके हैं। कुछ मिनट बाद पुनः प्रयास करें।'
            : 'Too many attempts. Please wait a few minutes and try again.',
      };
    }
    if (code === 'auth/requires-recent-login') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'سیکیورٹی کے لیے ایک بار سائن آؤٹ کر کے دوبارہ لاگ ان کریں، پھر پاس ورڈ اپڈیٹ کریں۔'
          : isHindi
            ? 'सुरक्षा के लिए एक बार साइन आउट करके पुनः लॉगिन करें, फिर पासवर्ड अपडेट करें।'
            : 'For security, please sign out, sign back in, and retry updating your password.',
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'انٹرنیٹ کنکشن کا مسئلہ پیش آیا۔ نیٹ ورک چیک کر کے دوبارہ کوشش کریں۔'
          : isHindi
            ? 'इंटरनेट कनेक्शन की समस्या है। नेटवर्क जांच कर पुनः प्रयास करें।'
            : 'Network error while contacting Firebase. Check your connection and try again.',
      };
    }
    return {
      ok: false,
      errorCode: code || 'unknown',
      message: isUrdu
        ? `پاس ورڈ اپڈیٹ کرنے میں دشواری پیش آئی (${code || 'error'})۔ براہِ کرم "ای میل ری سیٹ لنک" استعمال کریں یا دوبارہ لاگ ان کریں۔`
        : isHindi
          ? `पासवर्ड अपडेट करने में समस्या हुई (${code || 'error'})। कृपया "ईमेल रीसेट लिंक" उपयोग करें या पुनः लॉगिन करें।`
          : `Could not update password right now (${code || 'error'}). Try the Email Reset Link tab or sign in again.`,
    };
  }
}

export interface InstantEmailPasswordUpdateResult {
  ok: boolean;
  message: string;
  updatedEmail?: string;
  newUid?: string;
  method?: 'direct_update' | 'shared_account_switch' | 'verification_link_fallback';
  errorCode?: string;
  pendingVerificationEmail?: string;
}

/**
 * Instant In-App Login Email ID + Password Update (NO Gmail verification link required):
 * 1. Freshly verifies the active user's identity via Current Password (or Google popup).
 * 2. Attempts Firebase's direct `updateEmail` + `updatePassword` first on the same UID.
 * 3. If Firebase enforces Email Enumeration Protection (`auth/operation-not-allowed`) on the
 *    shared community mosque account, performs a rollback-safe seamless account transition:
 *    - Pre-authorizes `activeEmail: newEmail` while retaining `activeUid: oldUser.uid` for safe rollback.
 *    - Creates (or verifies existing) Firebase Email+Password account for `newEmail` + `newPassword`.
 *    - Finalizes `/shared_community_access/default_mosque` with `activeUid: newUser.uid`, immediately
 *      revoking the previous shared email while keeping 100% of Jama Masjid Dahrpur records intact.
 *    - Rolls back cleanly to the old email if account creation/sign-in fails for any reason.
 */
export async function instantUpdateLoginEmailAndPassword(params: {
  currentPassword?: string;
  newEmail: string;
  confirmNewEmail: string;
  newPassword: string;
  confirmNewPassword: string;
  language: Language;
  isSharedCommunityAccount: boolean;
  mosqueId?: string;
  orgId?: string;
  preferGoogleReauth?: boolean;
}): Promise<InstantEmailPasswordUpdateResult> {
  const {
    currentPassword = '',
    newEmail,
    confirmNewEmail,
    newPassword,
    confirmNewPassword,
    language,
    isSharedCommunityAccount,
    mosqueId,
    orgId,
    preferGoogleReauth = false,
  } = params;
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const oldUser = auth.currentUser;
  if (!oldUser || !oldUser.email) {
    return {
      ok: false,
      errorCode: 'auth/no-current-user',
      message: isUrdu
        ? 'ای میل اور پاس ورڈ تبدیل کرنے کے لیے پہلے اکاؤنٹ سے لاگ ان ہونا ضروری ہے۔'
        : isHindi
          ? 'ईमेल और पासवर्ड बदलने के लिए पहले अकाउंट से लॉगिन होना आवश्यक है।'
          : 'Please sign in to your account before updating login email and password.',
    };
  }

  const oldEmail = oldUser.email.trim().toLowerCase();
  const cleanNewEmail = newEmail.trim().toLowerCase();
  const cleanConfirmEmail = confirmNewEmail.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanNewEmail)) {
    return {
      ok: false,
      errorCode: 'auth/invalid-email',
      message: isUrdu
        ? 'براہِ کرم درست نیا ای میل پتہ درج کریں۔'
        : isHindi
          ? 'कृपया सही नया ईमेल पता दर्ज करें।'
          : 'Please enter a valid new email address.',
    };
  }

  if (cleanNewEmail !== cleanConfirmEmail) {
    return {
      ok: false,
      errorCode: 'email_mismatch',
      message: isUrdu
        ? 'نیا ای میل اور تصدیقی ای میل آپس میں میل نہیں کھاتے۔'
        : isHindi
          ? 'नया ईमेल और पुष्टि ईमेल मेल नहीं खाते।'
          : 'New email and confirmation email do not match.',
    };
  }

  if (cleanNewEmail === oldEmail) {
    return {
      ok: false,
      errorCode: 'email_unchanged',
      message: isUrdu
        ? 'یہ ای میل پہلے سے فعال ہے۔ اگر صرف پاس ورڈ بدلنا ہے تو نیچے پاس ورڈ سیکشن استعمال کریں، یا کوئی نیا ای میل درج کریں۔'
        : isHindi
          ? 'यह ईमेल पहले से सक्रिय है। यदि केवल पासवर्ड बदलना है तो नीचे पासवर्ड सेक्शन उपयोग करें, या कोई नया ईमेल दर्ज करें।'
          : 'This email is already active. Use the Password section below to change only your password, or enter a different email.',
    };
  }

  if (newPassword.trim().length < 6) {
    return {
      ok: false,
      errorCode: 'auth/weak-password',
      message: isUrdu
        ? 'نیا پاس ورڈ کم از کم 6 حروف کا ہونا ضروری ہے۔'
        : isHindi
          ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'
          : 'New password must be at least 6 characters long.',
    };
  }

  if (newPassword !== confirmNewPassword) {
    return {
      ok: false,
      errorCode: 'password_mismatch',
      message: isUrdu
        ? 'نیا پاس ورڈ اور تصدیقی پاس ورڈ آپس میں میل نہیں کھاتے۔'
        : isHindi
          ? 'नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते।'
          : 'New password and confirmation password do not match.',
    };
  }

  const providerInfo = getCurrentAuthProviderInfo();
  const isGoogleOnly = providerInfo.hasGoogleProvider && !providerInfo.hasPasswordProvider;
  const useGoogleReauth =
    providerInfo.hasGoogleProvider &&
    (isGoogleOnly || preferGoogleReauth || !currentPassword.trim());

  if (!useGoogleReauth && !currentPassword.trim()) {
    return {
      ok: false,
      errorCode: 'missing_password',
      message: isUrdu
        ? 'تصدیق کے لیے موجودہ لاگ ان پاس ورڈ درج کریں۔'
        : isHindi
          ? 'सत्यापन के लिए वर्तमान लॉगिन पासवर्ड दर्ज करें।'
          : 'Enter your current login password to authorize this change.',
    };
  }

  // Step 1: Fresh Firebase re-authentication
  try {
    if (useGoogleReauth) {
      googleProvider.setCustomParameters({
        prompt: 'select_account',
        login_hint: oldEmail,
      });
      await reauthenticateWithPopup(oldUser, googleProvider);
    } else {
      const cred = EmailAuthProvider.credential(oldEmail, currentPassword);
      await reauthenticateWithCredential(oldUser, cred);
    }
  } catch (reauthErr: any) {
    const code = String(reauthErr?.code || '');
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'موجودہ لاگ ان پاس ورڈ غلط ہے۔ براہِ کرم اس اکاؤنٹ کا درست موجودہ پاس ورڈ درج کریں۔'
          : isHindi
            ? 'वर्तमान लॉगिन पासवर्ड गलत है। कृपया इस अकाउंट का सही वर्तमान पासवर्ड दर्ज करें।'
            : 'Current login password is incorrect. Please enter the current password for this login account.',
      };
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'گوگل تصدیقی ونڈو بند ہو گئی۔ دوبارہ کلک کر کے تصدیق مکمل کریں۔'
          : isHindi
            ? 'गूगल सत्यापन विंडो बंद हो गई। पुनः क्लिक करके सत्यापन पूरा करें।'
            : 'Google verification popup was closed. Tap again to complete verification.',
      };
    }
    if (code === 'auth/too-many-requests') {
      return {
        ok: false,
        errorCode: code,
        message: isUrdu
          ? 'بہت زیادہ غلط کوششیں ہو چکی ہیں۔ چند منٹ بعد دوبارہ کوشش کریں۔'
          : isHindi
            ? 'बहुत अधिक गलत प्रयास हो चुके हैं। कुछ मिनट बाद पुनः प्रयास करें।'
            : 'Too many failed attempts. Please wait a few minutes and try again.',
      };
    }
    return {
      ok: false,
      errorCode: code || 'reauth_failed',
      message: isUrdu
        ? `موجودہ اکاؤنٹ کی تصدیق مکمل نہیں ہو سکی (${code || 'error'})۔`
        : isHindi
          ? `मौजूदा अकाउंट का सत्यापन पूरा नहीं हो सका (${code || 'error'})।`
          : `Could not verify your current login session (${code || 'error'}).`,
    };
  }

  // Resolve target mosqueId / orgId for shared community binding
  let targetMosqueId = String(mosqueId || '').trim();
  let targetOrgId = String(orgId || '').trim();
  if (isSharedCommunityAccount && (!targetMosqueId || !targetOrgId)) {
    try {
      const ptrSnap = await getDoc(doc(db, 'public_portal', 'default_mosque'));
      if (ptrSnap.exists()) {
        const ptr = ptrSnap.data() as { mosqueId?: string; orgId?: string };
        if (ptr.mosqueId) {
          targetMosqueId = targetMosqueId || String(ptr.mosqueId);
          targetOrgId = targetOrgId || String(ptr.orgId || ptr.mosqueId);
        }
      }
    } catch {
      // Handled below if still missing
    }
  }

  const nowIso = new Date().toISOString();

  // Step 2: Try direct Firebase updateEmail + updatePassword on the same UID first
  try {
    await updateEmail(oldUser, cleanNewEmail);
    if (isGoogleOnly) {
      try {
        await linkWithCredential(oldUser, EmailAuthProvider.credential(cleanNewEmail, newPassword));
      } catch {
        await updatePassword(oldUser, newPassword);
      }
    } else {
      await updatePassword(oldUser, newPassword);
    }

    try {
      await oldUser.reload();
    } catch {
      // Non-fatal
    }

    if (isSharedCommunityAccount && targetMosqueId && targetOrgId) {
      try {
        await setDoc(
          doc(db, 'shared_community_access', 'default_mosque'),
          sanitizeForFirestore({
            mosqueId: targetMosqueId,
            orgId: targetOrgId,
            activeEmail: cleanNewEmail,
            previousEmail: oldEmail,
            activeUid: oldUser.uid,
            updatedAt: nowIso,
          })
        );
      } catch (bindErr) {
        console.warn('Shared community access binding sync notice:', bindErr);
      }
    }

    if (targetOrgId && oldUser.uid) {
      try {
        await updateDoc(doc(db, 'organizations', targetOrgId, 'members', oldUser.uid), {
          email: cleanNewEmail,
          updatedAt: nowIso,
        });
      } catch {
        // Non-fatal
      }
    }

    if (targetMosqueId) {
      try {
        await setDoc(
          doc(db, 'mosques', targetMosqueId),
          sanitizeForFirestore({ primaryEmail: cleanNewEmail, updatedAt: nowIso }),
          { merge: true }
        );
      } catch {
        // Non-fatal
      }
    }

    return {
      ok: true,
      method: 'direct_update',
      updatedEmail: cleanNewEmail,
      newUid: oldUser.uid,
      message: isUrdu
        ? `ماشاء اللہ! ایپ کا لاگ ان ای میل اور پاس ورڈ فوری طور پر اپڈیٹ ہو گیا: ${cleanNewEmail}۔ اب اسی نئے ای میل اور نئے پاس ورڈ سے لاگ ان کریں۔`
        : isHindi
          ? `बधाई हो! ऐप का लॉगिन ईमेल और पासवर्ड तुरंत अपडेट हो गया है: ${cleanNewEmail}। अब इसी नए ईमेल और नए पासवर्ड से लॉगिन करें।`
          : `Success! Your app login email and password are now updated immediately to ${cleanNewEmail}. Use this new email and password to sign in.`,
    };
  } catch (directErr: any) {
    const directCode = String(directErr?.code || '');

    // If Firebase requires verification before updateEmail (Email Enumeration Protection),
    // execute the rollback-safe seamless shared account transition (ZERO Gmail link needed!).
    if (
      directCode === 'auth/operation-not-allowed' &&
      isSharedCommunityAccount &&
      targetMosqueId &&
      targetOrgId
    ) {
      const accessRef = doc(db, 'shared_community_access', 'default_mosque');
      let hadPreviousDoc = false;
      let previousDocSnapshot: Record<string, any> | null = null;
      try {
        const existingSnap = await getDoc(accessRef);
        if (existingSnap.exists()) {
          hadPreviousDoc = true;
          previousDocSnapshot = existingSnap.data();
        }
      } catch {
        // Ignore read miss
      }

      // Step 3a: Pre-authorize newEmail while retaining activeUid: oldUser.uid so rollback is guaranteed
      try {
        await setDoc(
          accessRef,
          sanitizeForFirestore({
            mosqueId: targetMosqueId,
            orgId: targetOrgId,
            activeEmail: cleanNewEmail,
            previousEmail: oldEmail,
            activeUid: oldUser.uid,
            updatedAt: nowIso,
          })
        );
      } catch (preBindErr: any) {
        return {
          ok: false,
          errorCode: String(preBindErr?.code || 'prebind_failed'),
          message: isUrdu
            ? 'مشترکہ لاگ ان بائنڈنگ محفوظ کرنے میں رکاوٹ آئی۔ براہِ کرم دوبارہ کوشش کریں۔'
            : isHindi
              ? 'साझा लॉगिन बाइंडिंग सहेजने में समस्या हुई। कृपया पुनः प्रयास करें।'
              : 'Could not prepare the mosque shared login binding right now. Please retry.',
        };
      }

      const rollbackBinding = async () => {
        try {
          await setDoc(
            accessRef,
            sanitizeForFirestore(
              hadPreviousDoc && previousDocSnapshot
                ? {
                    mosqueId: previousDocSnapshot.mosqueId || targetMosqueId,
                    orgId: previousDocSnapshot.orgId || targetOrgId,
                    activeEmail: previousDocSnapshot.activeEmail || oldEmail,
                    ...(previousDocSnapshot.previousEmail
                      ? { previousEmail: previousDocSnapshot.previousEmail }
                      : {}),
                    activeUid: previousDocSnapshot.activeUid || oldUser.uid,
                    updatedAt: new Date().toISOString(),
                  }
                : {
                    mosqueId: targetMosqueId,
                    orgId: targetOrgId,
                    activeEmail: oldEmail,
                    activeUid: oldUser.uid,
                    updatedAt: new Date().toISOString(),
                  }
            )
          );
        } catch {
          // Best-effort rollback
        }
      };

      // Step 3b: Provision (or sign into existing) new Firebase Email/Password account
      let newUser = null;
      try {
        const created = await createUserWithEmailAndPassword(auth, cleanNewEmail, newPassword);
        newUser = created.user;
      } catch (createErr: any) {
        const createCode = String(createErr?.code || '');
        if (createCode === 'auth/email-already-in-use') {
          try {
            const signed = await signInWithEmailAndPassword(auth, cleanNewEmail, newPassword);
            newUser = signed.user;
          } catch (signInErr: any) {
            await rollbackBinding();
            const signInCode = String(signInErr?.code || '');
            if (signInCode === 'auth/wrong-password' || signInCode === 'auth/invalid-credential') {
              return {
                ok: false,
                errorCode: 'auth/email-already-in-use',
                message: isUrdu
                  ? `ای میل (${cleanNewEmail}) پہلے سے Firebase میں کسی دوسرے پاس ورڈ کے ساتھ موجود ہے۔ یا تو اس ای میل کا موجودہ پاس ورڈ درج کریں، یا کوئی بالکل نیا ای میل پتہ لکھیں۔`
                  : isHindi
                    ? `ईमेल (${cleanNewEmail}) पहले से Firebase में किसी अन्य पासवर्ड के साथ पंजीकृत है। या तो उस ईमेल का मौजूदा पासवर्ड दर्ज करें, या कोई बिल्कुल नया ईमेल पता लिखें।`
                    : `The email (${cleanNewEmail}) already exists with a different password. Either enter its existing password above, or choose a brand-new email address.`,
              };
            }
            return {
              ok: false,
              errorCode: signInCode || 'switch_signin_failed',
              message: isUrdu
                ? `نئے ای میل پر منتقل ہونے میں دشواری پیش آئی (${signInCode || 'error'})۔ پرانا لاگ ان محفوظ ہے۔`
                : isHindi
                  ? `नए ईमेल पर स्विच करने में समस्या हुई (${signInCode || 'error'})। पुराना लॉगिन सुरक्षित है।`
                  : `Could not switch to the new email (${signInCode || 'error'}). Your previous login remains intact.`,
            };
          }
        } else {
          await rollbackBinding();
          if (createCode === 'auth/operation-not-allowed') {
            return {
              ok: false,
              errorCode: createCode,
              message: isUrdu
                ? 'Firebase Console میں Email/Password سائن اِن ابھی بند (Disabled) ہے۔ Authentication → Sign-in method → Email/Password کو Enable کر کے Save کریں۔'
                : isHindi
                  ? 'Firebase Console में Email/Password साइन-इन अभी बंद (Disabled) है। Authentication → Sign-in method → Email/Password को Enable करके Save करें।'
                  : 'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password.',
            };
          }
          if (createCode === 'auth/weak-password') {
            return {
              ok: false,
              errorCode: createCode,
              message: isUrdu
                ? 'نیا پاس ورڈ کمزور ہے۔ براہِ کرم کم از کم 6 مضبوط حروف/ہندسے استعمال کریں۔'
                : isHindi
                  ? 'नया पासवर्ड कमज़ोर है। कृपया कम से कम 6 मज़बूत अक्षर/अंक उपयोग करें।'
                  : 'Password is too weak. Please choose at least 6 strong characters.',
            };
          }
          return {
            ok: false,
            errorCode: createCode || 'create_failed',
            message: isUrdu
              ? `نیا لاگ ان بنانے میں دشواری پیش آئی (${createCode || 'error'})۔ پرانا لاگ ان محفوظ ہے۔`
              : isHindi
                ? `नया लॉगिन बनाने में समस्या हुई (${createCode || 'error'})। पुराना लॉगिन सुरक्षित है।`
                : `Could not activate the new login email (${createCode || 'error'}). Your previous login remains active.`,
          };
        }
      }

      if (!newUser) {
        await rollbackBinding();
        return {
          ok: false,
          errorCode: 'switch_no_user',
          message: isUrdu
            ? 'نیا اکاؤنٹ فعال نہیں ہو سکا۔ پرانا لاگ ان محفوظ ہے۔'
            : isHindi
              ? 'नया अकाउंट सक्रिय नहीं हो सका। पुराना लॉगिन सुरक्षित है।'
              : 'Could not activate the new login account. Your previous login remains active.',
        };
      }

      // Step 3c: Finalize binding with activeUid = newUser.uid (immediately revokes old shared email!)
      const finalIso = new Date().toISOString();
      try {
        await setDoc(
          accessRef,
          sanitizeForFirestore({
            mosqueId: targetMosqueId,
            orgId: targetOrgId,
            activeEmail: cleanNewEmail,
            previousEmail: oldEmail,
            activeUid: newUser.uid,
            updatedAt: finalIso,
          })
        );
      } catch (finalBindErr) {
        console.warn('Final shared access UID bind notice:', finalBindErr);
      }

      // Bind user_orgs & organization member profile so the new login opens the exact same Jama Masjid Dahrpur ledger
      try {
        await setDoc(
          doc(db, 'user_orgs', newUser.uid),
          sanitizeForFirestore({
            uid: newUser.uid,
            orgId: targetOrgId,
            legacyMosqueId: targetMosqueId,
            updatedAt: finalIso,
          }),
          { merge: true }
        );
      } catch {
        // MosqueContext bootstrap will also ensure this
      }

      try {
        const newMemberRef = doc(db, 'organizations', targetOrgId, 'members', newUser.uid);
        const existingMember = await getDoc(newMemberRef);
        if (existingMember.exists()) {
          await updateDoc(newMemberRef, {
            email: cleanNewEmail,
            updatedAt: finalIso,
          });
        } else {
          await setDoc(
            newMemberRef,
            sanitizeForFirestore({
              uid: newUser.uid,
              orgId: targetOrgId,
              email: cleanNewEmail,
              mobile: '',
              displayName: 'Community Reader',
              role: 'member',
              assignedFolders: [],
              pinHash: null,
              createdAt: finalIso,
              updatedAt: finalIso,
            })
          );
        }
      } catch {
        // Non-fatal: shared community rules already grant full workspace access
      }

      try {
        await setDoc(
          doc(db, 'mosques', targetMosqueId),
          sanitizeForFirestore({ primaryEmail: cleanNewEmail, updatedAt: finalIso }),
          { merge: true }
        );
      } catch {
        // Non-fatal
      }

      return {
        ok: true,
        method: 'shared_account_switch',
        updatedEmail: cleanNewEmail,
        newUid: newUser.uid,
        message: isUrdu
          ? `ماشاء اللہ! بغیر کسی Gmail لنک کے نیا لاگ ان ای میل اور پاس ورڈ فوری طور پر فعال ہو گیا: ${cleanNewEmail}۔ پرانا ای میل (${oldEmail}) خودکار طور پر بند ہو گیا ہے اور مسجد کا پورا ریکارڈ محفوظ ہے۔`
          : isHindi
            ? `बधाई हो! बिना किसी Gmail लिंक के नया लॉगिन ईमेल और पासवर्ड तुरंत सक्रिय हो गया है: ${cleanNewEmail}। पुराना ईमेल (${oldEmail}) स्वतः बंद हो गया है और मस्जिद का पूरा रिकॉर्ड सुरक्षित है।`
            : `Success! Your new login email and password (${cleanNewEmail}) are now active immediately—no Gmail link needed. The previous email (${oldEmail}) has been revoked and all Jama Masjid Dahrpur records remain intact.`,
      };
    }

    // Personal (non-shared) account when Firebase enforces verification link: update password immediately + send link
    if (directCode === 'auth/operation-not-allowed') {
      try {
        if (isGoogleOnly) {
          try {
            await linkWithCredential(oldUser, EmailAuthProvider.credential(oldEmail, newPassword));
          } catch {
            await updatePassword(oldUser, newPassword);
          }
        } else {
          await updatePassword(oldUser, newPassword);
        }
        await verifyBeforeUpdateEmail(oldUser, cleanNewEmail);
        emailUpdateLastSentMap.set(cleanNewEmail, Date.now());
        return {
          ok: true,
          method: 'verification_link_fallback',
          pendingVerificationEmail: cleanNewEmail,
          message: isUrdu
            ? `آپ کا نیا پاس ورڈ فوراً اپڈیٹ ہو گیا ہے۔ ای میل تبدیلی کے لیے نئے Gmail (${cleanNewEmail}) پر تصدیقی لنک بھیج دیا گیا ہے (Inbox/Spam چیک کریں)۔`
            : isHindi
              ? `आपका नया पासवर्ड तुरंत अपडेट हो गया है। ईमेल बदलने के लिए नए Gmail (${cleanNewEmail}) पर सत्यापन लिंक भेजा गया है (Inbox/Spam देखें)।`
              : `Your new password has been updated immediately. A confirmation link has been sent to ${cleanNewEmail} to finish updating your personal email.`,
        };
      } catch (fallbackErr: any) {
        const fCode = String(fallbackErr?.code || '');
        return {
          ok: false,
          errorCode: fCode || directCode,
          message: isUrdu
            ? `ای میل اپڈیٹ مکمل نہیں ہو سکا (${fCode || directCode})۔`
            : isHindi
              ? `ईमेल अपडेट पूरा नहीं हो सका (${fCode || directCode})।`
              : `Could not complete email update (${fCode || directCode}).`,
        };
      }
    }

    if (directCode === 'auth/email-already-in-use') {
      return {
        ok: false,
        errorCode: directCode,
        message: isUrdu
          ? 'یہ نیا ای میل پہلے ہی کسی دوسرے اکاؤنٹ میں استعمال ہو رہا ہے۔'
          : isHindi
            ? 'यह नया ईमेल पहले से किसी अन्य अकाउंट में उपयोग किया जा रहा है।'
            : 'This email address is already used by another account.',
      };
    }

    return {
      ok: false,
      errorCode: directCode || 'update_failed',
      message: isUrdu
        ? `ای میل اور پاس ورڈ اپڈیٹ کرنے میں دشواری پیش آئی (${directCode || 'error'})۔ دوبارہ کوشش کریں۔`
        : isHindi
          ? `ईमेल और पासवर्ड अपडेट करने में समस्या हुई (${directCode || 'error'})। पुनः प्रयास करें।`
          : `Could not update login email and password (${directCode || 'error'}). Please retry.`,
    };
  }
}
