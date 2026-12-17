import React, { useState, useEffect } from 'react';
import { useMosque } from '../context/MosqueContext';
import { FolderType } from '../types';
import { 
  X, 
  Edit3, 
  Building2, 
  HeartHandshake, 
  GraduationCap,
  Save, 
  RotateCcw, 
  CheckCircle2, 
  ShieldAlert, 
  Loader2,
  Lock
} from 'lucide-react';

interface EditFolderTitleModalProps {
  isOpen: boolean;
  onClose: () => void;
  folder: FolderType;
}

export const EditFolderTitleModal: React.FC<EditFolderTitleModalProps> = ({
  isOpen,
  onClose,
  folder
}) => {
  const { 
    settings, 
    updateSettings, 
    language, 
    isSadar, 
    canEditFolder 
  } = useMosque();

  const isMasjid = folder === 'jama_masjid';
  const isMadrasa = folder === 'madrasa_nizamia';
  const isAuthorized = isSadar || canEditFolder(folder);

  const defaultTitles = isMadrasa
    ? {
        ur: 'مدرسہ نظامیہ اسعد العلوم ڈہرپور',
        hi: 'मदरसा निज़ामिया असअदुल उलूम डहरपुर',
        en: 'Madrasa Nizamia Asad-ul-Uloom Daharpur'
      }
    : isMasjid
      ? {
          ur: 'جامع مسجد',
          hi: 'जामा मस्जिद',
          en: 'Jama Masjid'
        }
      : {
          ur: 'معاونین فنڈنگ',
          hi: 'मुआविनीन फंडिंग',
          en: 'Muawineen Funding'
        };

  const [titleUrdu, setTitleUrdu] = useState<string>('');
  const [titleHindi, setTitleHindi] = useState<string>('');
  const [titleEnglish, setTitleEnglish] = useState<string>('');

  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Populate form with current settings whenever modal opens or settings change
  useEffect(() => {
    if (isOpen) {
      if (isMadrasa) {
        setTitleUrdu(settings.madrasaTitleUrdu || defaultTitles.ur);
        setTitleHindi(settings.madrasaTitleHindi || defaultTitles.hi);
        setTitleEnglish(settings.madrasaTitleEnglish || defaultTitles.en);
      } else if (isMasjid) {
        setTitleUrdu(settings.jamaMasjidTitleUrdu || settings.mosqueNameUrdu || defaultTitles.ur);
        setTitleHindi(settings.jamaMasjidTitleHindi || settings.mosqueNameHindi || defaultTitles.hi);
        setTitleEnglish(settings.jamaMasjidTitleEnglish || settings.mosqueNameEnglish || defaultTitles.en);
      } else {
        setTitleUrdu(settings.muawineenTitleUrdu || defaultTitles.ur);
        setTitleHindi(settings.muawineenTitleHindi || defaultTitles.hi);
        setTitleEnglish(settings.muawineenTitleEnglish || defaultTitles.en);
      }
      setSaveSuccess(false);
      setErrorMessage('');
    }
  }, [isOpen, folder, settings, isMasjid, isMadrasa]);

  if (!isOpen) return null;

  const handleResetDefaults = () => {
    setTitleUrdu(defaultTitles.ur);
    setTitleHindi(defaultTitles.hi);
    setTitleEnglish(defaultTitles.en);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      setErrorMessage(
        language === 'ur'
          ? 'آپ کے پاس نام تبدیل کرنے کا اختیار نہیں ہے۔ برائے مہربانی پہلے صدر یا خزانچی لاگ ان کریں۔'
          : 'You are not authorized to edit titles. Please log in as Sadar or Treasurer first.'
      );
      return;
    }

    if (!titleUrdu.trim()) {
      setErrorMessage(
        language === 'ur'
          ? 'اردو میں عنوان درج کرنا ضروری ہے۔'
          : 'Urdu title cannot be empty.'
      );
      return;
    }

    setSaving(true);
    setErrorMessage('');
    try {
      if (isMadrasa) {
        await updateSettings({
          madrasaTitleUrdu: titleUrdu.trim(),
          madrasaTitleHindi: titleHindi.trim() || defaultTitles.hi,
          madrasaTitleEnglish: titleEnglish.trim() || defaultTitles.en
        });
      } else if (isMasjid) {
        await updateSettings({
          jamaMasjidTitleUrdu: titleUrdu.trim(),
          jamaMasjidTitleHindi: titleHindi.trim() || defaultTitles.hi,
          jamaMasjidTitleEnglish: titleEnglish.trim() || defaultTitles.en,
          // Keep mosqueName in sync for receipts & footer
          mosqueNameUrdu: titleUrdu.trim(),
          mosqueNameHindi: titleHindi.trim() || defaultTitles.hi,
          mosqueNameEnglish: titleEnglish.trim() || defaultTitles.en
        });
      } else {
        await updateSettings({
          muawineenTitleUrdu: titleUrdu.trim(),
          muawineenTitleHindi: titleHindi.trim() || defaultTitles.hi,
          muawineenTitleEnglish: titleEnglish.trim() || defaultTitles.en
        });
      }

      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1000);
    } catch (err: any) {
      console.error('Error updating title:', err);
      setErrorMessage(
        language === 'ur'
          ? 'عنوان محفوظ کرنے میں خرابی پیش آگئی، دوبارہ کوشش کریں۔'
          : 'Failed to update title. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 no-print animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-emerald-900/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-800/80 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shadow-inner">
              {isMadrasa ? <GraduationCap className="w-6 h-6" /> : isMasjid ? <Building2 className="w-6 h-6" /> : <HeartHandshake className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black tracking-tight text-white">
                  {language === 'ur'
                    ? (isMadrasa ? 'عنوان تبدیل کریں: مدرسہ نظامیہ' : isMasjid ? 'عنوان تبدیل کریں: جامع مسجد' : 'عنوان تبدیل کریں: معاونین فنڈنگ')
                    : (isMadrasa ? 'Edit Title: Madrasa Nizamia' : isMasjid ? 'Edit Title: Jama Masjid' : 'Edit Title: Muawineen Funding')}
                </h3>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-900/80 px-2 py-0.5 rounded-md border border-emerald-500/30">
                  {language === 'ur' ? 'محفوظ ایڈیٹر' : 'Protected'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-300/80 font-medium mt-0.5">
                {language === 'ur' 
                  ? 'ہیڈر، نیویگیشن اور پی ڈی ایف رپورٹ میں یہ عنوان نظر آئے گا' 
                  : 'This title will appear in header, tabs, and PDF reports'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            title="بند کریں"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {/* Security Guard Warning if not logged in */}
          {!isAuthorized && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold flex items-start gap-3">
              <Lock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-rose-950 mb-1">
                  {language === 'ur' ? 'تبدیلی کا اختیار محدود ہے' : 'Access Restricted'}
                </p>
                <p className="text-rose-800 font-medium">
                  {language === 'ur'
                    ? 'صرف لاگ ان شدہ صدر یا خزانچی ہی اس عنوان کو ایڈٹ کر سکتے ہیں۔ عام وزٹرز کے لیے ترمیم کی اجازت نہیں ہے۔'
                    : 'Only logged-in Sadar or Treasurers can edit headings. Public viewers cannot make changes.'}
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-bold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'ur'
                  ? 'نیا عنوان کامیابی کے ساتھ محفوظ ہو گیا!'
                  : 'New title saved successfully!'}
              </span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            
            {/* Urdu Title Input */}
            <div>
              <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center justify-between">
                <span>عنوان (اردو میں) *</span>
                <span className="text-[10px] text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  بنیادی عنوان (Primary)
                </span>
              </label>
              <input
                type="text"
                required
                disabled={!isAuthorized || saving}
                value={titleUrdu}
                onChange={(e) => setTitleUrdu(e.target.value)}
                placeholder={defaultTitles.ur}
                dir="rtl"
                className="w-full bg-slate-50 border border-slate-300 focus:border-emerald-600 focus:bg-white rounded-2xl px-4 py-3 text-base font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-nastaleeq transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
            </div>

            {/* Hindi Title Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>عنوان (हिन्दी में)</span>
                <span className="text-[10px] text-slate-500">वैकल्पिक (Optional)</span>
              </label>
              <input
                type="text"
                disabled={!isAuthorized || saving}
                value={titleHindi}
                onChange={(e) => setTitleHindi(e.target.value)}
                placeholder={defaultTitles.hi}
                className="w-full bg-slate-50 border border-slate-300 focus:border-emerald-600 focus:bg-white rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 font-hindi transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
            </div>

            {/* English Title Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Title (in English)</span>
                <span className="text-[10px] text-slate-500">Optional</span>
              </label>
              <input
                type="text"
                disabled={!isAuthorized || saving}
                value={titleEnglish}
                onChange={(e) => setTitleEnglish(e.target.value)}
                placeholder={defaultTitles.en}
                className="w-full bg-slate-50 border border-slate-300 focus:border-emerald-600 focus:bg-white rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all disabled:opacity-50 disabled:bg-slate-100"
              />
            </div>

            {/* Live Preview Box */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">
                {language === 'ur' ? 'لائیو پری ویو (Live Preview)' : 'Live Preview'}
              </span>
              <div className="flex items-center gap-2 pt-0.5">
                <span className="text-base font-black text-emerald-950 font-nastaleeq">
                  {titleUrdu.trim() || defaultTitles.ur}
                </span>
                {titleHindi.trim() && (
                  <span className="text-xs text-slate-500 font-bold font-hindi">
                    • {titleHindi.trim()}
                  </span>
                )}
                {titleEnglish.trim() && (
                  <span className="text-xs text-slate-400 font-medium">
                    ({titleEnglish.trim()})
                  </span>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleResetDefaults}
                disabled={!isAuthorized || saving}
                className="px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
                title={language === 'ur' ? 'طے شدہ عنوان پر واپس لائیں' : 'Reset to Default'}
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>{language === 'ur' ? 'طے شدہ نام (Reset)' : 'Default'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 rounded-xl cursor-pointer"
                >
                  {language === 'ur' ? 'منسوخ' : 'Cancel'}
                </button>

                <button
                  type="submit"
                  disabled={!isAuthorized || saving}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-md shadow-emerald-700/20 cursor-pointer transition-all"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{language === 'ur' ? 'عنوان محفوظ کریں' : 'Save Title'}</span>
                </button>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};
