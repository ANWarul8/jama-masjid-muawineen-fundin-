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
  SCRIPT_OPTIONS,
  isRtlScript,
  resetDirectoryCredentialsToDefault,
  verifyDirectoryCredentials,
  type DirectoryAuthRecord,
  type DirectoryScript,
} from './TransliterationUtil';

interface SecurityGateProps {
  script: DirectoryScript;
  onChangeScript: (script: DirectoryScript) => void;
  onUnlock: (auth: DirectoryAuthRecord) => void;
}

export const SecurityGate: React.FC<SecurityGateProps> = ({
  script,
  onChangeScript,
  onUnlock,
}) => {
  const rtl = isRtlScript(script);
  const isUrdu = script === 'ur';
  const isHindi = script === 'hi';
  const isRoman = script === 'roman';

  const t = (ur: string, hi: string, roman: string, en: string) =>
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
          'براہِ کرم آئی ڈی اور پاس ورڈ دونوں درج کریں۔',
          'कृपया आईडी और पासवर्ड दोनों दर्ज करें।',
          'Barah-e-karam ID aur Password dono darj karein.',
          'Please enter both ID and password.'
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
            'غلط آئی ڈی یا پاس ورڈ۔ دوبارہ کوشش کریں یا ڈیفالٹ ری سیٹ استعمال کریں۔',
            'ग़लत आईडी या पासवर्ड। दोबारा कोशिश करें या Reset to Default इस्तेमाल करें।',
            'Galat ID ya Password. Dobara koshish karein ya Reset to Default dabayein.',
            'Invalid ID or password. Try again or use Reset to Default.'
          )
        );
      }
    } catch {
      setError(
        t(
          'تصدیق میں مسئلہ آیا۔ دوبارہ کوشش کریں۔',
          'जाँच में समस्या आई। कृपया दोबारा प्रयास करें।',
          'Verify karne mein masla aaya. Dobara koshish karein.',
          'Verification failed. Please try again.'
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
        'ڈیفالٹ آئی ڈی اور پاس ورڈ بھر دیا گیا۔',
        'डिफ़ॉल्ट आईडी और पासवर्ड भर दिया गया।',
        'Default ID aur Password bhar diya gaya.',
        'Default ID and password filled in.'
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
          'لاگ ان آئی ڈی اور پاس ورڈ ڈیفالٹ (admin / 1234) پر ری سیٹ ہو گیا۔',
          'आईडी और पासवर्ड डिफ़ॉल्ट (admin / 1234) पर रीसेट हो गए।',
          'ID aur Password default (admin / 1234) par reset ho gaye.',
          'Credentials reset to default (admin / 1234).'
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
      <div className="w-full max-w-md bg-[#FBF6EC] border border-[#D8C9AA] rounded-2xl shadow-sm overflow-hidden">
        {/* Top Emerald Header Strip */}
        <div className="bg-[#064E3B] text-white px-6 py-5 border-b-2 border-[#B45309]/60">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-white/12 border border-amber-300/35 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-amber-300" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black leading-snug truncate">
                  {t(
                    'طلباء ڈائریکٹری لاگ ان',
                    'छात्र डायरेक्टरी लॉगिन',
                    'Student Directory Login',
                    'Student Directory Login'
                  )}
                </h2>
                <p className="text-xs text-emerald-100/90 truncate">
                  {t(
                    'قرآن شریف بیچ اور تمام طلباء کا محفوظ ریکارڈ',
                    'QURAAN SHAREEF बैच व सभी छात्रों का सुरक्षित रिकॉर्ड',
                    'QURAAN SHAREEF batch aur sabhi students ka mehfooz record',
                    'Protected QURAAN SHAREEF batch & student roster'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Script Switcher */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {SCRIPT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeScript(opt.id)}
                className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  script === opt.id
                    ? 'bg-amber-400 text-[#064E3B]'
                    : 'bg-white/10 text-emerald-50 hover:bg-white/20'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="sd-login-id"
              className="block text-xs font-bold text-[#064E3B]"
            >
              {t('یوزر آئی ڈی', 'यूज़र आईडी (Username)', 'User ID (Username)', 'User ID (Username)')}
            </label>
            <div className="relative">
              <UserRound className="w-4 h-4 text-[#78716C] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="sd-login-id"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-white border border-[#D8C9AA] text-sm font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sd-login-pass"
              className="block text-xs font-bold text-[#064E3B]"
            >
              {t('پاس ورڈ', 'पासवर्ड (Password)', 'Password', 'Password')}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#78716C] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="sd-login-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••"
                className="w-full min-h-[44px] ps-9 pe-11 rounded-xl bg-white border border-[#D8C9AA] text-sm font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#064E3B]/30"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide Password' : 'Show Password'}
                className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#57534E] hover:bg-[#F2E9D6] flex items-center justify-center cursor-pointer transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800"
            >
              {error}
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900"
            >
              {notice}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#064E3B] hover:bg-[#053D2E] disabled:opacity-60 text-white text-sm font-black transition-colors cursor-pointer"
            >
              {busy
                ? t('کھل رہا ہے...', 'खुल रहा है...', 'Khul raha hai...', 'Unlocking...')
                : t('ڈائریکٹری کھولیں', 'डायरेक्टरी खोलें', 'Unlock Directory', 'Unlock Directory')}
            </button>

            <button
              type="button"
              onClick={handleAutoFillDefault}
              className="min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#064E3B] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
              <span>Auto-fill Default</span>
            </button>
          </div>

          {/* Required Default Credentials Info Box / Hint Badge */}
          <div className="rounded-xl bg-[#F2E9D6] border border-[#D8C9AA] px-3.5 py-2.5 text-center space-y-1.5">
            <p
              dir="ltr"
              className="font-mono text-xs font-bold text-[#064E3B] tracking-wide"
            >
              Default ID: {DEFAULT_AUTH_ID} | Password: {DEFAULT_AUTH_PASSWORD}
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => void handleResetToDefault()}
                disabled={busy}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#92400E] hover:text-[#78350F] underline underline-offset-2 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 shrink-0" />
                <span>Reset to Default</span>
              </button>
            </div>
            <p className="text-[11px] text-[#57534E] leading-snug">
              {t(
                'یہ اس ڈیوائس پر صرف لوکل پرائیویسی لاک ہے (براؤزر لوکل اسٹوریج میں محفوظ)۔',
                'यह इस डिवाइस पर लोकल प्राइवेसी लॉक है (ब्राउज़र localStorage में सेव)।',
                'Yeh is device par local privacy lock hai (browser localStorage mein save).',
                'On-device local privacy lock stored in your browser.'
              )}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
