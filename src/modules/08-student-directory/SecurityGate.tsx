import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RotateCcw,
  Sparkles,
  UserRound,
} from 'lucide-react';
import {
  DEFAULT_AUTH_ID,
  DEFAULT_AUTH_PASSWORD,
  isRtlScript,
  resetDirectoryCredentialsToDefault,
  verifyDirectoryCredentials,
  type DirectoryAuthRecord,
  type DirectoryScript,
} from './TransliterationUtil';

const LANGUAGE_OPTIONS: ReadonlyArray<{ id: DirectoryScript; label: string }> = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'roman', label: 'Roman Urdu' },
  { id: 'ur', label: 'اردو' },
];

interface SecurityGateProps {
  script: DirectoryScript;
  instituteTitle: string;
  onChangeScript: (script: DirectoryScript) => void;
  onUnlock: (auth: DirectoryAuthRecord) => void;
}

export const SecurityGate: React.FC<SecurityGateProps> = ({
  script,
  instituteTitle,
  onChangeScript,
  onUnlock,
}) => {
  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = (en: string, hi: string, roman: string, ur: string) =>
    isUrdu ? ur : isHindi ? hi : isRoman ? roman : en;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!username.trim() || !password) {
      setError(
        t(
          'Please enter both User ID and password.',
          'कृपया यूज़र आईडी और पासवर्ड दोनों दर्ज करें।',
          'Barah-e-karam User ID aur Password dono darj karein.',
          'براہِ کرم یوزر آئی ڈی اور پاس ورڈ دونوں درج کریں۔'
        )
      );
      return;
    }

    setBusy(true);
    try {
      const { ok, auth } = await verifyDirectoryCredentials(username, password);
      if (ok) {
        onUnlock(auth);
      } else {
        setError(
          t(
            'Invalid User ID or password. Try again or use Reset to Default.',
            'ग़लत आईडी या पासवर्ड। दोबारा कोशिश करें या Reset to Default दबाएँ।',
            'Galat ID ya Password. Dobara koshish karein ya Reset to Default dabayein.',
            'غلط آئی ڈی یا پاس ورڈ۔ دوبارہ کوشش کریں یا ڈیفالٹ ری سیٹ استعمال کریں۔'
          )
        );
      }
    } catch {
      setError(
        t(
          'Verification failed. Please try again.',
          'जाँच में समस्या आई। कृपया दोबारा प्रयास करें।',
          'Verify karne mein masla aaya. Dobara koshish karein.',
          'تصدیق میں مسئلہ آیا۔ دوبارہ کوشش کریں۔'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleAutoFillDefault = () => {
    setUsername(DEFAULT_AUTH_ID);
    setPassword(DEFAULT_AUTH_PASSWORD);
    setError(null);
    setNotice(
      t(
        'Default ID and password filled in.',
        'डिफ़ॉल्ट आईडी और पासवर्ड भर दिया गया।',
        'Default ID aur Password bhar diya gaya.',
        'ڈیفالٹ آئی ڈی اور پاس ورڈ بھر دیا گیا۔'
      )
    );
  };

  const handleResetToDefault = async () => {
    setBusy(true);
    setError(null);
    try {
      await resetDirectoryCredentialsToDefault();
      setUsername(DEFAULT_AUTH_ID);
      setPassword(DEFAULT_AUTH_PASSWORD);
      setNotice(
        t(
          'Credentials reset to default (admin / 1234).',
          'आईडी और पासवर्ड डिफ़ॉल्ट (admin / 1234) पर रीसेट हो गए।',
          'ID aur Password default (admin / 1234) par reset ho gaye.',
          'لاگ ان آئی ڈی اور پاس ورڈ ڈیفالٹ (admin / 1234) پر ری سیٹ ہو گیا۔'
        )
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className={`min-h-[68vh] flex items-center justify-center p-4 ${
        isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
      }`}
    >
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl shadow-xs overflow-hidden">
        {/* Jama Masjid Fund Pattern Header */}
        <div className="p-6 pb-5 border-b border-slate-100 space-y-4">
          <div className="flex items-start gap-3">
            <span className="w-12 h-12 rounded-2xl bg-emerald-700 text-white shadow-md shadow-emerald-700/20 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                className={`font-black text-slate-900 break-words [overflow-wrap:anywhere] ${
                  isUrdu ? 'text-2xl leading-[1.7]' : 'text-lg sm:text-xl leading-snug tracking-tight'
                }`}
              >
                {t(
                  'Student Directory Login',
                  'छात्र डायरेक्टरी लॉगिन',
                  'Talaba Directory Login',
                  'طلباء ڈائریکٹری لاگ ان'
                )}
              </h2>
              <p className={`text-slate-500 mt-0.5 break-words [overflow-wrap:anywhere] ${isUrdu ? 'text-sm leading-[1.7]' : 'text-xs'}`}>
                {instituteTitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeScript(opt.id)}
                className={`min-h-[34px] px-3 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                  script === opt.id
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Single-Column Vertical Login Form */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sd-login-id"
              className="text-xs font-black text-slate-700"
            >
              {t('User ID', 'यूज़र आईडी', 'User ID', 'یوزر آئی ڈی')}
            </label>
            <div className="relative">
              <UserRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="sd-login-id"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full min-h-[46px] ps-10 pe-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sd-login-pass"
              className="text-xs font-black text-slate-700"
            >
              {t('Password', 'पासवर्ड', 'Password', 'پاس ورڈ')}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="sd-login-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full min-h-[46px] ps-10 pe-12 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-700/25 focus:border-emerald-700"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide Password' : 'Show Password'}
                className="absolute end-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg text-slate-500 hover:bg-slate-200/70 flex items-center justify-center cursor-pointer transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-800"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800"
            >
              {notice}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-black transition-colors cursor-pointer shadow-xs"
            >
              {busy
                ? t('Unlocking…', 'खुल रहा है…', 'Khul raha hai…', 'کھل رہا ہے…')
                : t('Login to Directory', 'लॉगिन करें', 'Directory Kholein', 'ڈائریکٹری کھولیں')}
            </button>

            <button
              type="button"
              onClick={handleAutoFillDefault}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Auto-fill Default</span>
            </button>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-center space-y-1.5">
            <p
              dir="ltr"
              className="font-mono text-xs font-bold text-slate-800 tracking-wide"
            >
              Default ID: {DEFAULT_AUTH_ID} | Password: {DEFAULT_AUTH_PASSWORD}
            </p>
            <button
              type="button"
              onClick={() => void handleResetToDefault()}
              disabled={busy}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 underline underline-offset-2 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 shrink-0" />
              <span>Reset to Default</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
