import { auth, sendPasswordResetEmail } from './firebase';
import { Language } from '../types';

const COOLDOWN_STORAGE_KEY = 'mosque_pwd_reset_cooldowns_v1';
export const PASSWORD_RESET_COOLDOWN_SECONDS = 60;

export interface PasswordResetResult {
  ok: boolean;
  cooldownSeconds: number;
  usedFallback?: boolean;
  errorCode?: string;
  message: string;
  showDiagnostics?: boolean;
  showConsoleHint?: boolean;
}

export interface PasswordResetChecklistItem {
  id: string;
  title: string;
  detail: string;
}

function readCooldownMap(): Record<string, number> {
  try {
    const raw = sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeCooldownMap(map: Record<string, number>): void {
  try {
    // Prune expired entries to keep storage small
    const now = Date.now();
    const cleaned: Record<string, number> = {};
    for (const [k, v] of Object.entries(map)) {
      if (typeof v === 'number' && v > now) {
        cleaned[k] = v;
      }
    }
    sessionStorage.setItem(COOLDOWN_STORAGE_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function getResetCooldownSeconds(email: string): number {
  const clean = email.trim().toLowerCase();
  if (!clean) return 0;
  const map = readCooldownMap();
  const unlockAt = map[clean];
  if (!unlockAt || unlockAt <= Date.now()) return 0;
  return Math.max(1, Math.ceil((unlockAt - Date.now()) / 1000));
}

export function setResetCooldown(
  email: string,
  seconds: number = PASSWORD_RESET_COOLDOWN_SECONDS
): number {
  const clean = email.trim().toLowerCase();
  if (!clean) return 0;
  const map = readCooldownMap();
  map[clean] = Date.now() + seconds * 1000;
  writeCooldownMap(map);
  return seconds;
}

export function getPasswordResetChecklist(language: Language): PasswordResetChecklistItem[] {
  if (language === 'ur') {
    return [
      {
        id: 'console',
        title: '1. Firebase Console میں Email/Password آن کریں',
        detail:
          'Firebase Console → Authentication → Sign-in method → Email/Password کو Enable کر کے Save کریں۔ اگر یہ بند ہو تو لنک کھولتے ہی "expired or already used" ایرر آتا ہے۔',
      },
      {
        id: 'latest',
        title: '2. Gmail میں صرف سب سے نیا (آخری) ای میل کھولیں',
        detail:
          'نیا لنک بھیجتے ہی پرانا لنک فوراً منسوخ ہو جاتا ہے۔ Gmail تھریڈ میں نیچے سکرول کر کے سب سے تازہ ای میل والا لنک کھولیں۔',
      },
      {
        id: 'browser',
        title: '3. لنک کاپی کر کے براہِ راست Chrome / Safari میں کھولیں',
        detail:
          'کچھ ای میل ایپس سیکیورٹی اسکین کے لیے لنک پہلے ہی بیک گراؤنڈ میں کھول دیتی ہیں جس سے لنک استعمال شدہ ہو جاتا ہے۔ لنک کو دبا کر کاپی کریں اور براؤزر میں پیسٹ کریں۔',
      },
    ];
  }
  if (language === 'hi') {
    return [
      {
        id: 'console',
        title: '1. Firebase Console में Email/Password ऑन करें',
        detail:
          'Firebase Console → Authentication → Sign-in method → Email/Password को Enable करके Save करें। यह बंद होने पर लिंक खोलते ही "expired or already used" एरर आता है।',
      },
      {
        id: 'latest',
        title: '2. Gmail में केवल सबसे नया (आखिरी) ईमेल खोलें',
        detail:
          'नया लिंक भेजते ही पिछला लिंक तुरंत एक्सपायर हो जाता है। Gmail थ्रेड में नीचे स्क्रॉल करके सबसे ताज़ा ईमेल का लिंक खोलें।',
      },
      {
        id: 'browser',
        title: '3. लिंक कॉपी करके सीधे Chrome / Safari में खोलें',
        detail:
          'कुछ ईमेल ऐप लिंक को पहले से प्री-लोड कर देते हैं जिससे वन-टाइम लिंक उपयोग हुआ मान लिया जाता है। लिंक कॉपी करके ब्राउज़र में पेस्ट करें।',
      },
    ];
  }
  return [
    {
      id: 'console',
      title: '1. Enable Email/Password in Firebase Console',
      detail:
        'Open Firebase Console → Authentication → Sign-in method → Email/Password → Enable & Save. When disabled, Firebase’s hosted reset page shows "expired or already used".',
    },
    {
      id: 'latest',
      title: '2. Open ONLY the newest email at the bottom of the Gmail thread',
      detail:
        'Sending a new reset email immediately invalidates every earlier link. Scroll to the bottom of the email thread and use only the latest message.',
    },
    {
      id: 'browser',
      title: '3. Copy & paste the reset link directly into Chrome / Safari',
      detail:
        'Some mail apps and security scanners pre-fetch links in the background, consuming the one-time token before you tap it. Long-press to copy and open directly in your browser.',
    },
  ];
}

/**
 * Hardened Firebase password reset dispatcher:
 * - Enforces a 60-second per-email cooldown so double-clicks never invalidate a fresh link.
 * - Attempts continue-URL delivery and automatically falls back if preview domain is not allowlisted.
 * - Returns clear, enumeration-safe localized feedback + diagnostics.
 */
export async function sendHardenedPasswordReset(
  rawEmail: string,
  language: Language
): Promise<PasswordResetResult> {
  const cleanEmail = rawEmail.trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      cooldownSeconds: 0,
      errorCode: 'auth/invalid-email',
      message:
        language === 'ur'
          ? 'براہِ کرم درست ایڈمن ای میل ایڈریس درج کریں۔'
          : language === 'hi'
            ? 'कृपया सही एडमिन ईमेल पता दर्ज करें।'
            : 'Please enter a valid officer email address.',
    };
  }

  const remaining = getResetCooldownSeconds(cleanEmail);
  if (remaining > 0) {
    return {
      ok: false,
      cooldownSeconds: remaining,
      errorCode: 'cooldown_active',
      showDiagnostics: true,
      message:
        language === 'ur'
          ? `تازہ لنک پہلے ہی بھیجا جا چکا ہے۔ دوبارہ بھیجنے سے پرانا لنک منسوخ ہو جائے گا — براہِ کرم ${remaining} سیکنڈ انتظار کریں اور اپنا ان باکس چیک کریں۔`
          : language === 'hi'
            ? `ताज़ा लिंक पहले ही भेजा जा चुका है। दोबारा भेजने से पुराना लिंक एक्सपायर हो जाएगा — कृपया ${remaining} सेकंड प्रतीक्षा करें और इनबॉक्स देखें।`
            : `A fresh reset link was just sent. Requesting another link immediately invalidates the previous one — please wait ${remaining}s and check the newest email in your inbox.`,
    };
  }

  const genericSuccessMsg =
    language === 'ur'
      ? 'تازہ پاس ورڈ ری سیٹ لنک بھیج دیا گیا ہے۔ صرف سب سے نیا ای میل کھولیں (دوبارہ کلک نہ کریں ورنہ یہ لنک منسوخ ہو جائے گا)۔'
      : language === 'hi'
        ? 'ताज़ा पासवर्ड रीसेट लिंक भेज दिया गया है। केवल सबसे नया ईमेल खोलें (दोबारा क्लिक न करें वरना यह लिंक एक्सपायर हो जाएगा)।'
        : 'A fresh Firebase password reset link has been sent. Open ONLY the newest email in your inbox or Spam folder (avoid requesting another link, as each new request invalidates earlier links).';

  const continueUrl =
    typeof window !== 'undefined' && window.location?.origin?.startsWith('http')
      ? window.location.origin
      : undefined;

  let usedFallback = false;

  try {
    if (continueUrl) {
      try {
        await sendPasswordResetEmail(auth, cleanEmail, {
          url: continueUrl,
          handleCodeInApp: false,
        });
      } catch (primaryErr: any) {
        const primaryCode = String(primaryErr?.code || '');
        if (
          primaryCode === 'auth/unauthorized-continue-uri' ||
          primaryCode === 'auth/invalid-continue-uri' ||
          primaryCode === 'auth/missing-continue-uri'
        ) {
          usedFallback = true;
          await sendPasswordResetEmail(auth, cleanEmail);
        } else {
          throw primaryErr;
        }
      }
    } else {
      await sendPasswordResetEmail(auth, cleanEmail);
    }

    const cooldownSeconds = setResetCooldown(cleanEmail);
    return {
      ok: true,
      cooldownSeconds,
      usedFallback,
      message: genericSuccessMsg,
      showDiagnostics: true,
    };
  } catch (err: any) {
    const code = String(err?.code || '');
    if (code === 'auth/user-not-found') {
      // Enumeration-safe confirmation while still applying cooldown
      const cooldownSeconds = setResetCooldown(cleanEmail);
      return {
        ok: true,
        cooldownSeconds,
        usedFallback,
        message: genericSuccessMsg,
        showDiagnostics: true,
      };
    }

    if (code === 'auth/operation-not-allowed') {
      return {
        ok: false,
        cooldownSeconds: 0,
        errorCode: code,
        showConsoleHint: true,
        showDiagnostics: true,
        message:
          language === 'ur'
            ? 'Firebase Console میں Email/Password سائن اِن ابھی بند (Disabled) ہے۔ براہِ کرم Authentication → Sign-in method → Email/Password کو Enable کریں، یا فوری طور پر Google سائن اِن یا Role ID & Password استعمال کریں۔'
            : language === 'hi'
              ? 'Firebase Console में Email/Password साइन-इन अभी बंद (Disabled) है। कृपया Authentication → Sign-in method → Email/Password को Enable करें, या तुरंत Google Sign-In या Role ID & Password का उपयोग करें।'
              : 'Email/Password sign-in is currently disabled in Firebase Console. Enable it under Authentication → Sign-in method → Email/Password, or sign in immediately with Google Sign-In or Role ID & Password.',
      };
    }

    if (code === 'auth/too-many-requests') {
      const cooldownSeconds = setResetCooldown(cleanEmail, 90);
      return {
        ok: false,
        cooldownSeconds,
        errorCode: code,
        showDiagnostics: true,
        message:
          language === 'ur'
            ? 'بہت زیادہ ری سیٹ کوششیں ہو چکی ہیں۔ براہِ کرم چند منٹ انتظار کریں، یا Google سائن اِن / Role ID & Password سے لاگ ان کریں۔'
            : language === 'hi'
              ? 'बहुत अधिक रीसेट प्रयास किए गए हैं। कृपया कुछ मिनट रुकें, या Google Sign-In / Role ID & Password से लॉगिन करें।'
              : 'Too many reset attempts were triggered for this email. Please wait a few minutes before retrying, or use Google Sign-In / Role ID & Password.',
      };
    }

    if (code === 'auth/invalid-email') {
      return {
        ok: false,
        cooldownSeconds: 0,
        errorCode: code,
        message:
          language === 'ur'
            ? 'ای میل ایڈریس کا فارمیٹ درست نہیں ہے۔'
            : language === 'hi'
              ? 'ईमेल पते का प्रारूप सही नहीं है।'
              : 'The email address format is invalid.',
      };
    }

    if (code === 'auth/network-request-failed') {
      return {
        ok: false,
        cooldownSeconds: 0,
        errorCode: code,
        message:
          language === 'ur'
            ? 'انٹرنیٹ کنکشن کا مسئلہ پیش آیا۔ براہِ کرم نیٹ ورک چیک کر کے دوبارہ کوشش کریں۔'
            : language === 'hi'
              ? 'इंटरनेट कनेक्शन की समस्या है। कृपया नेटवर्क जांच कर पुनः प्रयास करें।'
              : 'Network error while contacting Firebase. Check your connection and try again.',
      };
    }

    return {
      ok: false,
      cooldownSeconds: 0,
      errorCode: code || 'unknown',
      showDiagnostics: true,
      message:
        language === 'ur'
          ? 'پاس ورڈ ری سیٹ ای میل بھیجنے میں دشواری پیش آئی۔ نیچے دی گئی ہدایات دیکھیں یا Google / Role ID سے لاگ ان کریں۔'
          : language === 'hi'
            ? 'पासवर्ड रीसेट ईमेल भेजने में समस्या हुई। नीचे दिए गए निर्देश देखें या Google / Role ID से लॉगिन करें।'
            : 'Could not send reset email right now. Check the troubleshooting steps below or sign in using Google or Role ID & Password.',
    };
  }
}
