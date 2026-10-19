import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { SecurityCredentials } from '../types';
import { 
  ShieldCheck, 
  X, 
  Lock, 
  KeyRound, 
  Mail, 
  CheckCircle2, 
  Building2, 
  HeartHandshake, 
  Crown, 
  Save, 
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface SadarSecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SadarSecurityModal: React.FC<SadarSecurityModalProps> = ({ isOpen, onClose }) => {
  const { 
    language, 
    isSadar, 
    loginSadar, 
    logoutSadar, 
    getCredentials, 
    requestSadarOtp, 
    verifySadarOtpAndSaveCredentials 
  } = useMosque();

  // Steps: 1 = Sadar Login, 2 = OTP Request & Verify, 3 = Credentials Editor
  const [step, setStep] = useState<'login' | 'otp' | 'editor'>(isSadar ? 'editor' : 'login');

  // Sadar login state
  const [sadarId, setSadarId] = useState<string>('');
  const [sadarPass, setSadarPass] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  // OTP state
  const [otpCode, setOtpCode] = useState<string>('');
  const [generatedOtpDisplay, setGeneratedOtpDisplay] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string>('');

  // Credentials editor state
  const creds = getCredentials();
  const [masjidId, setMasjidId] = useState<string>(creds.masjid.id);
  const [masjidPass, setMasjidPass] = useState<string>(creds.masjid.pass);

  const [muawinId, setMuawinId] = useState<string>(creds.muawin.id);
  const [muawinPass, setMuawinPass] = useState<string>(creds.muawin.pass);

  const [newSadarPass, setNewSadarPass] = useState<string>(creds.sadar.pass);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [editorError, setEditorError] = useState<string>('');

  if (!isOpen) return null;

  // Handle Sadar login
  const handleSadarLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = loginSadar(sadarId, sadarPass);
    if (res.success) {
      // Prompt OTP step for verification
      const otp = requestSadarOtp();
      setGeneratedOtpDisplay(otp);
      setStep('otp');
    } else {
      setLoginError(res.error || 'Invalid credentials');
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

    // Refresh inputs with latest credentials
    const current = getCredentials();
    setMasjidId(current.masjid.id);
    setMasjidPass(current.masjid.pass);
    setMuawinId(current.muawin.id);
    setMuawinPass(current.muawin.pass);
    setNewSadarPass(current.sadar.pass);

    setStep('editor');
  };

  // Save new credentials to Firestore
  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditorError('');
    setSaveSuccess(false);

    if (!masjidId.trim() || !masjidPass.trim() || !muawinId.trim() || !muawinPass.trim() || !newSadarPass.trim()) {
      setEditorError(
        language === 'ur' ? 'براہ کرم تمام خانے پر کریں' : language === 'hi' ? 'कृपया सभी फ़ील्ड भरें' : 'Please fill all fields'
      );
      return;
    }

    setSaving(true);
    const updated: SecurityCredentials = {
      masjid: {
        id: masjidId.trim(),
        pass: masjidPass.trim()
      },
      muawin: {
        id: muawinId.trim(),
        pass: muawinPass.trim()
      },
      sadar: {
        id: creds.sadar.id,
        pass: newSadarPass.trim(),
        email: creds.sadar.email || 'r15anwarul80@gmail.com'
      }
    };

    const res = await verifySadarOtpAndSaveCredentials(otpCode, updated);
    setSaving(false);

    if (res.success) {
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 2500);
    } else {
      setEditorError(res.error || 'Failed to save');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-amber-200 my-auto animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Top Banner */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-100 bg-amber-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-700 text-white shadow-xs">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {language === 'ur' ? 'صدر کنٹرول پینل و پاس ورڈ مینجر' : language === 'hi' ? 'सदर सुरक्षा पोर्टल व पासवर्ड मैनेजर' : 'Sadar Security & Password Manager'}
              </h3>
              <p className="text-[11px] text-amber-900 font-semibold">
                {language === 'ur' ? 'خزانچیان کے پاس ورڈز کی تصدیقی تبدیلی' : language === 'hi' ? 'ख़ज़ांची पासवर्ड परिवर्तन एवं नियंत्रण' : 'Manage Khazanchi credentials with OTP'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Sadar Login */}
        {step === 'login' && (
          <form onSubmit={handleSadarLogin} className="p-6 space-y-4">
            
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 font-medium flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                {language === 'ur' 
                  ? 'صرف صدر مجلس یا مجاز نگران کو خزانچی کے پاس ورڈز تبدیل کرنے کا اختیار ہے۔' 
                  : language === 'hi' 
                    ? 'केवल सदर (अध्यक्ष) को ख़ज़ांची के पासवर्ड बदलने का अधिकार है।' 
                    : 'Only the Sadar (President) is authorized to modify Khazanchi passwords.'}
              </span>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
                {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'صدر یوزر آئی ڈی' : language === 'hi' ? 'सदर यूज़र आईडी' : 'Sadar User ID'} *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={sadarId}
                onChange={(e) => setSadarId(e.target.value)}
                placeholder={language === 'ur' ? 'صدر یوزر آئی ڈی درج کریں' : language === 'hi' ? 'सदर यूज़र आईडी दर्ज करें' : 'Enter Sadar User ID'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'صدر ماسٹر پاس ورڈ' : language === 'hi' ? 'सदर मास्टर पासवर्ड' : 'Sadar Master Password'} *
              </label>
              <input
                type="password"
                required
                value={sadarPass}
                onChange={(e) => setSadarPass(e.target.value)}
                placeholder="••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="p-2.5 bg-amber-50/60 rounded-xl border border-amber-200/80 text-[11px] text-amber-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                {language === 'ur' 
                  ? 'محفوظ داخلہ: صدر کی تصدیق خفیہ سیکیورٹی پروٹوکول کے تحت ہوتی ہے' 
                  : language === 'hi' 
                    ? 'सुरक्षित लॉगिन: सदर सत्यापन गोपनीय सुरक्षा प्रोटोकॉल के तहत होता है' 
                    : 'Secure Access: President authorization is verified confidentially'}
              </span>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-black shadow-md shadow-amber-700/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Crown className="w-4 h-4" />
                <span>{language === 'ur' ? 'لاگ ان و تصدیق' : language === 'hi' ? 'लॉगिन व सत्यापन' : 'Verify as Sadar'}</span>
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
                  ? `پاس ورڈز کی حفاظت کے لیے رجسٹرڈ ای میل (${creds.sadar.email || 'r15anwarul80@gmail.com'}) پر 6 ہندسوں کا او ٹی پی بھیجا گیا ہے۔`
                  : `पासवर्ड सुरक्षा हेतु रजिस्टर्ड ईमेल (${creds.sadar.email || 'r15anwarul80@gmail.com'}) पर 6 अंकों का OTP भेजा गया है।`}
              </p>
            </div>

            {/* Simulated Live Alert Display for Immediate User Access */}
            {generatedOtpDisplay && (
              <div className="p-3.5 bg-linear-to-r from-amber-500/10 to-emerald-500/10 border-2 border-dashed border-amber-400 rounded-xl text-center">
                <span className="text-[10px] font-bold text-amber-900 uppercase tracking-widest block">
                  {language === 'ur' ? 'آپ کا تصدیقی OTP کوڈ' : language === 'hi' ? 'आपका सत्यापन OTP कोड' : 'Your Verification OTP Code'}
                </span>
                <span className="text-2xl font-black font-mono tracking-widest text-slate-900 mt-1 block">
                  {generatedOtpDisplay}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  (درج ذیل خانے میں یہ 6 ہندسوں کا کوڈ لکھیں)
                </span>
              </div>
            )}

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

        {/* Step 3: Credentials Editor (Only after OTP Verification!) */}
        {step === 'editor' && (
          <form onSubmit={handleSaveCredentials} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            
            {saveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{language === 'ur' ? 'تمام پاس ورڈز کامیابی کے ساتھ کلاؤڈ پر اپڈیٹ ہو گئے!' : language === 'hi' ? 'सभी पासवर्ड सफलतापूर्वक क्लाउड पर अपडेट हो गए!' : 'All passwords updated successfully!'}</span>
              </div>
            )}

            {editorError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold">
                {editorError}
              </div>
            )}

            {/* 1. Jamia Masjid Khazanchi Credentials */}
            <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-black text-xs border-b border-emerald-200 pb-2">
                <Building2 className="w-4 h-4 text-emerald-700" />
                <span>{language === 'ur' ? 'خزانچی جامع مسجد' : language === 'hi' ? 'ख़ज़ांची जामा मस्जिद' : 'Jamia Masjid Khazanchi'}</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'یوزر آئی ڈی (جامع مسجد)' : language === 'hi' ? 'यूज़र आईडी (जामा मस्जिद)' : 'User ID'} *
                </label>
                <input
                  type="text"
                  required
                  value={masjidId}
                  onChange={(e) => setMasjidId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'پاس ورڈ (جامع مسجد)' : language === 'hi' ? 'पासवर्ड (जामा मस्जिद)' : 'Password'} *
                </label>
                <input
                  type="text"
                  required
                  value={masjidPass}
                  onChange={(e) => setMasjidPass(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* 2. Muawineen Funding Khazanchi Credentials */}
            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-200 space-y-3">
              <div className="flex items-center gap-2 text-indigo-900 font-black text-xs border-b border-indigo-200 pb-2">
                <HeartHandshake className="w-4 h-4 text-indigo-700" />
                <span>{language === 'ur' ? 'خزانچی معاونین فنڈنگ' : language === 'hi' ? 'ख़ज़ांची मुआविनीन फ़ंडिंग' : 'Muawineen Funding Khazanchi'}</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'یوزر آئی ڈی (معاونین فنڈنگ)' : language === 'hi' ? 'यूज़र आईडी (मुआविनीन)' : 'User ID'} *
                </label>
                <input
                  type="text"
                  required
                  value={muawinId}
                  onChange={(e) => setMuawinId(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'پاس ورڈ (معاونین فنڈنگ)' : language === 'hi' ? 'पासवर्ड (मुआविनीन)' : 'Password'} *
                </label>
                <input
                  type="text"
                  required
                  value={muawinPass}
                  onChange={(e) => setMuawinPass(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* 3. Sadar Master Password */}
            <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-200 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-black text-xs border-b border-amber-200 pb-2">
                <Crown className="w-4 h-4 text-amber-700" />
                <span>{language === 'ur' ? 'صدر ماسٹر پاس ورڈ' : language === 'hi' ? 'सदर मास्टर पासवर्ड' : 'Sadar Master Password'}</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  {language === 'ur' ? 'نیا صدر پاس ورڈ' : language === 'hi' ? 'नया सदर पासवर्ड' : 'New Sadar Password'} *
                </label>
                <input
                  type="text"
                  required
                  value={newSadarPass}
                  onChange={(e) => setNewSadarPass(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'بند کریں' : language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{saving ? 'محفوظ ہو رہا ہے...' : (language === 'ur' ? 'کلاؤڈ پر محفوظ کریں' : language === 'hi' ? 'क्लाउड पर सुरक्षित करें' : 'Save Credentials')}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
