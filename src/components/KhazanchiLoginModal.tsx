import React, { useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FolderType } from '../types';
import { SadarSecurityModal } from './SadarSecurityModal';
import { X, Lock, ShieldCheck, Building2, HeartHandshake, Crown, Eye, EyeOff, Shield } from 'lucide-react';

interface KhazanchiLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder?: FolderType;
  onSuccess?: () => void;
}

export const KhazanchiLoginModal: React.FC<KhazanchiLoginModalProps> = ({
  isOpen,
  onClose,
  folder = 'jama_masjid',
  onSuccess
}) => {
  const { loginFolderKhazanchi, loginKhazanchi, language } = useMosque();

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isSadarModalOpen, setIsSadarModalOpen] = useState<boolean>(false);

  if (!isOpen) return null;

  const isMuawineen = folder === 'muawineen';
  const folderTitle = isMuawineen
    ? (language === 'ur' ? 'معاونین فنڈنگ' : language === 'hi' ? 'मुआविनीन फ़ंडिंग' : 'Muawineen Funding')
    : (language === 'ur' ? 'جامع مسجد' : language === 'hi' ? 'जामा मस्जिद' : 'Jamia Masjid');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = loginFolderKhazanchi(folder, username, password);
    if (res.success) {
      onClose();
      if (onSuccess) onSuccess();
    } else {
      // Also try general khazanchi/sadar fallback
      const fallback = loginKhazanchi(username, password);
      if (fallback) {
        onClose();
        if (onSuccess) onSuccess();
      } else {
        setError(res.error || (
          language === 'ur'
            ? `آئی ڈی یا پاس ورڈ غلط ہے! (${folderTitle} کا مجاز پاس ورڈ درج کریں)`
            : language === 'hi'
              ? `आईडी या पासवर्ड ग़लत है! (${folderTitle} का अधिकृत पासवर्ड दर्ज करें)`
              : `Invalid credentials for ${folderTitle}!`
        ));
      }
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
          
          {/* Modal Top */}
          <div className={`flex items-center justify-between px-6 py-4 border-b ${
            isMuawineen ? 'border-indigo-100 bg-indigo-50/70' : 'border-emerald-100 bg-emerald-50/70'
          }`}>
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl text-white ${
                isMuawineen ? 'bg-indigo-600 shadow-indigo-600/20 shadow-md' : 'bg-emerald-700 shadow-emerald-700/20 shadow-md'
              }`}>
                {isMuawineen ? <HeartHandshake className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {language === 'ur' 
                    ? `خزانچی لاگ ان (${folderTitle})` 
                    : language === 'hi' 
                      ? `ख़ज़ांची लॉगिन (${folderTitle})` 
                      : `Treasurer Login (${folderTitle})`}
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  {language === 'ur' ? 'صرف اس فنڈ کے مجاز خزانچی کا محفوظ داخلہ' : language === 'hi' ? 'केवल इस फ़ंड के अधिकृत ख़ज़ांची हेतु' : 'Authorized folder access only'}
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

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold leading-relaxed">
                {error}
              </div>
            )}

            {/* User ID */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'یوزر آئی ڈی' : language === 'hi' ? 'यूज़र आईडी' : 'Username / User ID'} *
              </label>
              <input
                type="text"
                required
                autoFocus
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={language === 'ur' ? 'اپنی یوزر آئی ڈی درج کریں' : language === 'hi' ? 'अपनी यूज़र आईडी दर्ज करें' : 'Enter User ID'}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'پاس ورڈ' : language === 'hi' ? 'पासवर्ड' : 'Password'} *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 pe-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Security Assurance Notice */}
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/90 text-[11px] text-slate-500 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'ur'
                  ? 'سیکیورٹی محفوظ ہے: اسناد خفیہ طور پر محفوظ ہیں'
                  : language === 'hi'
                    ? 'सुरक्षा सुरक्षित है: क्रेडेंशियल्स सुरक्षित रूप से संग्रहीत हैं'
                    : 'Encrypted verification: Credentials are read securely'}
              </span>
            </div>

            {/* Link to Sadar Security Portal */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setIsSadarModalOpen(true);
                }}
                className="text-[11px] font-bold text-amber-800 hover:text-amber-950 underline flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5 text-amber-700" />
                <span>{language === 'ur' ? 'پاس ورڈ تبدیل کریں (صدر سیکیورٹی پورٹل)' : language === 'hi' ? 'पासवर्ड बदलें (सदर सुरक्षा पोर्टल)' : 'Change Passwords (Sadar Portal)'}</span>
              </button>
            </div>

            {/* Submit */}
            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                {language === 'ur' ? 'منسوخ' : language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className={`px-5 py-2.5 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                  isMuawineen ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20' : 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-700/20'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{language === 'ur' ? 'لاگ ان کریں' : language === 'hi' ? 'लॉगइन करें' : 'Sign In'}</span>
              </button>
            </div>

          </form>

        </div>
      </div>

      {/* Sadar Master Security Modal */}
      <SadarSecurityModal
        isOpen={isSadarModalOpen}
        onClose={() => setIsSadarModalOpen(false)}
      />
    </>
  );
};
