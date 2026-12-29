import React, { useEffect, useState } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FolderType } from '../types';
import { SadarSecurityModal } from './SadarSecurityModal';
import {
  X,
  ShieldCheck,
  Building2,
  HeartHandshake,
  GraduationCap,
  Crown,
  Eye,
  EyeOff,
  Shield,
  Loader2,
  KeyRound,
  Lock,
} from 'lucide-react';

interface KhazanchiLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder?: FolderType;
  actionHint?: string;
  isFirstLoginPrompt?: boolean;
  onSuccess?: () => void;
}

const MODULE_OPTIONS: Array<{ id: Exclude<FolderType, 'all'>; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'jama_masjid', icon: Building2 },
  { id: 'muawineen', icon: HeartHandshake },
  { id: 'madrasa_nizamia', icon: GraduationCap },
];

export const KhazanchiLoginModal: React.FC<KhazanchiLoginModalProps> = ({
  isOpen,
  onClose,
  folder = 'jama_masjid',
  actionHint,
  isFirstLoginPrompt = false,
  onSuccess,
}) => {
  const {
    unlockModuleWithCredentials,
    language,
    getFolderTitle,
    rbacTier,
    moduleUnlock,
    lockModuleSession,
  } = useMosque();

  const [selectedFolder, setSelectedFolder] = useState<Exclude<FolderType, 'all'>>(
    folder === 'all' ? 'jama_masjid' : folder
  );
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isSadarModalOpen, setIsSadarModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedFolder(folder === 'all' ? 'jama_masjid' : folder);
      setUsername('');
      setPassword('');
      setError('');
      setSubmitting(false);
    }
  }, [isOpen, folder]);

  if (!isOpen) return null;

  const activeFolder: Exclude<FolderType, 'all'> =
    folder === 'all' ? selectedFolder : folder;
  const isMuawineen = activeFolder === 'muawineen';
  const isMadrasa = activeFolder === 'madrasa_nizamia';
  const folderTitle = getFolderTitle(activeFolder);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await unlockModuleWithCredentials(activeFolder, username, password);
      if (res.success) {
        onClose();
        if (onSuccess) onSuccess();
      } else {
        setError(
          res.error ||
            (language === 'ur'
              ? `آئی ڈی یا پاس ورڈ غلط ہے! (${folderTitle} کا مجاز خزانچی، صدر یا ایڈمن پاس ورڈ درج کریں)`
              : language === 'hi'
                ? `आईडी या पासवर्ड ग़लत है! (${folderTitle} के अधिकृत ख़ज़ांची, सदर या एडमिन का पासवर्ड दर्ज करें)`
                : `Invalid credentials for ${folderTitle}. Enter this module's Treasurer, Sadar, or Admin ID & Password.`)
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
          {/* Modal Top */}
          <div
            className={`flex items-center justify-between px-5 py-4 border-b ${
              isMadrasa
                ? 'border-amber-200 bg-amber-50/75'
                : isMuawineen
                  ? 'border-indigo-100 bg-indigo-50/75'
                  : 'border-emerald-100 bg-emerald-50/75'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`p-2.5 rounded-xl text-white shrink-0 ${
                  isMadrasa
                    ? 'bg-amber-700'
                    : isMuawineen
                      ? 'bg-indigo-600'
                      : 'bg-emerald-700'
                }`}
              >
                {isMadrasa ? (
                  <GraduationCap className="w-5 h-5" />
                ) : isMuawineen ? (
                  <HeartHandshake className="w-5 h-5" />
                ) : (
                  <Building2 className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-slate-900 leading-tight">
                  {isFirstLoginPrompt
                    ? language === 'ur'
                      ? 'ماڈیول پرمیشن اَن لاک کریں'
                      : language === 'hi'
                        ? 'मॉड्यूल अनुमति अनलॉक करें'
                        : 'Unlock Financial Module Controls'
                    : language === 'ur'
                      ? `${folderTitle} — خزانچی / صدر تصدیق`
                      : language === 'hi'
                        ? `${folderTitle} — ख़ज़ांची / सदर सत्यापन`
                        : `${folderTitle} — Module Verification`}
                </h3>
                <p className="text-xs text-slate-600 font-medium mt-0.5 leading-snug">
                  {actionHint ||
                    (language === 'ur'
                      ? 'اندراج شامل یا ترمیم کرنے کے لیے ماڈیول کی آئی ڈی اور پاس ورڈ درج کریں'
                      : language === 'hi'
                        ? 'प्रविष्टि जोड़ने या संपादित करने हेतु इस मॉड्यूल की आईडी व पासवर्ड दर्ज करें'
                        : 'Enter this module’s ID & Password to unlock Add, Edit & Delete controls')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-white/80 rounded-lg transition-colors cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Optional Module Selector when opened from Drawer / First Login */}
            {folder === 'all' && (
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  {language === 'ur'
                    ? 'مالیاتی ماڈیول منتخب کریں'
                    : language === 'hi'
                      ? 'वित्तीय मॉड्यूल चुनें'
                      : 'Target Financial Module'}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODULE_OPTIONS.map(({ id, icon: Icon }) => {
                    const active = selectedFolder === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setSelectedFolder(id);
                          setError('');
                        }}
                        className={`min-h-[44px] px-2 py-2 rounded-xl border text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                          active
                            ? id === 'madrasa_nizamia'
                              ? 'bg-amber-50 border-amber-600 text-amber-950'
                              : id === 'muawineen'
                                ? 'bg-indigo-50 border-indigo-600 text-indigo-950'
                                : 'bg-emerald-50 border-emerald-700 text-emerald-950'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="line-clamp-1 text-center leading-tight">
                          {getFolderTitle(id)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Current Unlock Status Strip if already unlocked as another Khazanchi */}
            {moduleUnlock && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 truncate">
                    {language === 'ur'
                      ? `موجودہ سیشن: ${moduleUnlock.actorId} (${moduleUnlock.tier.toUpperCase()})`
                      : language === 'hi'
                        ? `वर्तमान सत्र: ${moduleUnlock.actorId} (${moduleUnlock.tier.toUpperCase()})`
                        : `Active unlock: ${moduleUnlock.actorId} (${moduleUnlock.tier.toUpperCase()})`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {moduleUnlock.assignedModule === 'all'
                      ? language === 'ur'
                        ? 'تمام 3 مالیاتی ماڈیولز اَن لاک ہیں'
                        : language === 'hi'
                          ? 'सभी 3 वित्तीय मॉड्यूल अनलॉक हैं'
                          : 'All 3 financial modules unlocked'
                      : moduleUnlock.assignedModule
                        ? language === 'ur'
                          ? `صرف ${getFolderTitle(moduleUnlock.assignedModule)} تک محدود`
                          : language === 'hi'
                            ? `केवल ${getFolderTitle(moduleUnlock.assignedModule)} तक सीमित`
                            : `Scoped only to ${getFolderTitle(moduleUnlock.assignedModule)}`
                        : language === 'ur'
                          ? 'صرف مطالعہ'
                          : language === 'hi'
                            ? 'केवल रीड-ओनली'
                            : 'Read-Only'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => lockModuleSession()}
                  className="shrink-0 min-h-[36px] px-2.5 rounded-lg border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{language === 'ur' ? 'لاک' : language === 'hi' ? 'लॉक' : 'Lock'}</span>
                </button>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold leading-relaxed">
                {error}
              </div>
            )}

            {/* User ID */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur'
                  ? 'ماڈیول آئی ڈی (خزانچی / صدر / ایڈمن)'
                  : language === 'hi'
                    ? 'मॉड्यूल आईडी (ख़ज़ांची / सदर / एडमिन)'
                    : 'Module ID (Khazanchi / Sadar / Admin)'}{' '}
                *
              </label>
              <input
                type="text"
                required
                autoFocus
                dir="ltr"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={
                  language === 'ur'
                    ? 'ماڈیول آئی ڈی درج کریں'
                    : language === 'hi'
                      ? 'मॉड्यूल आईडी दर्ज करें'
                      : 'Enter Module ID'
                }
                className="w-full min-h-[46px] bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {language === 'ur' ? 'پاس ورڈ' : language === 'hi' ? 'पासवर्ड' : 'Password'} *
              </label>
              <div className="relative" dir="ltr">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[46px] bg-slate-50 border border-slate-300 rounded-xl ps-3.5 pe-14 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  aria-label={
                    showPassword
                      ? language === 'ur' ? 'پاس ورڈ چھپائیں' : language === 'hi' ? 'पासवर्ड छुपाएं' : 'Hide password'
                      : language === 'ur' ? 'پاس ورڈ دیکھیں' : language === 'hi' ? 'पासवर्ड देखें' : 'Show password'
                  }
                  title={
                    showPassword
                      ? language === 'ur' ? 'پاس ورڈ چھپائیں' : language === 'hi' ? 'पासवर्ड छुपाएं' : 'Hide password'
                      : language === 'ur' ? 'پاس ورڈ دیکھیں' : language === 'hi' ? 'पासवर्ड देखें' : 'Show password'
                  }
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Three-Tier RBAC Notice */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>
                  {language === 'ur'
                    ? 'تین درجاتی محفوظ رسائی (RBAC)'
                    : language === 'hi'
                      ? 'त्रि-स्तरीय सुरक्षित भूमिका नियंत्रण (RBAC)'
                      : 'Three-Tier Role-Based Access Control'}
                </span>
              </div>
              <p className="leading-relaxed">
                {language === 'ur'
                  ? 'خزانچی صرف اپنے تفویض کردہ ماڈیول میں ترمیم کر سکتے ہیں۔ صدر اور ایڈمن کو تینوں مالیاتی ماڈیولز اور پاس ورڈ مینجمنٹ کا مکمل اختیار حاصل ہے۔'
                  : language === 'hi'
                    ? 'ख़ज़ांची केवल अपने निर्धारित मॉड्यूल में बदलाव कर सकते हैं। सदर व एडमिन को सभी 3 वित्तीय मॉड्यूल और पासवर्ड प्रबंधन का पूर्ण अधिकार है।'
                    : 'Khazanchi edit rights are strictly confined to their assigned module. Sadar & Admin unlock all 3 financial modules and credential management.'}
              </p>
            </div>

            {/* Link to Security Portal */}
            <div className="pt-0.5 text-center">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setIsSadarModalOpen(true);
                }}
                className="min-h-[36px] text-xs font-bold text-amber-800 hover:text-amber-950 underline inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                <span>
                  {language === 'ur'
                    ? 'صدر سیکیورٹی پورٹل کھولیں'
                    : language === 'hi'
                      ? 'सदर सिक्योरिटी पोर्टल खोलें'
                      : 'Open Sadar Security Portal'}
                </span>
              </button>
            </div>

            {/* Submit / Read-Only Dismiss */}
            <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
              >
                {isFirstLoginPrompt
                  ? language === 'ur'
                    ? 'صرف مطالعہ جاری رکھیں'
                    : language === 'hi'
                      ? 'रीड-ओनली जारी रखें'
                      : 'Continue Read-Only'
                  : language === 'ur'
                    ? 'منسوخ'
                    : language === 'hi'
                      ? 'रद्द करें'
                      : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`min-h-[44px] px-5 py-2.5 text-white rounded-xl text-xs font-black transition-all flex items-center gap-1.5 disabled:opacity-60 cursor-pointer ${
                  isMadrasa
                    ? 'bg-amber-700 hover:bg-amber-800'
                    : isMuawineen
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                }`}
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                <span>
                  {language === 'ur'
                    ? 'ماڈیول اَن لاک کریں'
                    : language === 'hi'
                      ? 'मॉड्यूल अनलॉक करें'
                      : 'Unlock Module'}
                </span>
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
