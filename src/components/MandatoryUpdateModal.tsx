import React, { useEffect } from 'react';
import { RefreshCw, ShieldAlert, ArrowDownToLine, Loader2 } from 'lucide-react';
import { Language } from '../types';

interface MandatoryUpdateModalProps {
  language: Language;
  isUpdating: boolean;
  updateMessage?: string;
  currentBuildId: string;
  latestBuildId?: string | null;
  onUpdateNow: () => void;
}

export const MandatoryUpdateModal: React.FC<MandatoryUpdateModalProps> = ({
  language,
  isUpdating,
  updateMessage,
  currentBuildId,
  latestBuildId,
  onUpdateNow,
}) => {
  // Lock page scrolling & block Escape key while mandatory update gate is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, []);

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const title = isUrdu
    ? 'نیا اپڈیٹ دستیاب ہے — ایپ اپڈیٹ کریں'
    : isHindi
      ? 'नया अपडेट उपलब्ध है — ऐप अपडेट करें'
      : 'App Update Required';

  const subtitle = 'Muawineen Unified Hub';

  const bodyText = isUrdu
    ? 'ایپلیکیشن میں نئی تبدیلیاں اور ضروری اپڈیٹ شامل کیے گئے ہیں۔ ایپ کھولنے اور استعمال کرنے کے لیے پہلے اپڈیٹ کرنا لازمی ہے۔'
    : isHindi
      ? 'एप्लिकेशन में नए बदलाव और ज़रूरी अपडेट शामिल किए गए हैं। ऐप खोलने और उपयोग करने के लिए पहले अपडेट करना अनिवार्य है।'
      : 'A new version of the application has been published. Please update now to open and continue using the app.';

  const ctaLabel = isUpdating
    ? isUrdu
      ? 'اپڈیٹ انسٹال ہو رہا ہے...'
      : isHindi
        ? 'अपडेट इंस्टॉल हो रहा है...'
        : 'Updating Application...'
    : isUrdu
      ? 'ابھی اپڈیٹ کریں اور کھولیں'
      : isHindi
        ? 'अभी अपडेट करें और खोलें'
        : 'Update Now & Open App';

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mandatory-update-title"
      dir={isUrdu ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-md bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
          isUrdu ? 'font-nastaleeq' : isHindi ? 'font-hindi' : 'font-sans'
        }`}
      >
        {/* Top Accent Header */}
        <div className="bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-950 px-6 py-6 text-white text-center border-b border-emerald-800/40">
          <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-emerald-800/70 border border-emerald-400/30 flex items-center justify-center shadow-inner relative">
            <RefreshCw className={`w-8 h-8 text-emerald-300 ${isUpdating ? 'animate-spin' : ''}`} />
            <span className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md border-2 border-emerald-950">
              <ShieldAlert className="w-3.5 h-3.5" />
            </span>
          </div>

          <p className="text-xs text-emerald-300 font-bold mb-1">
            {subtitle}
          </p>
          <h2
            id="mandatory-update-title"
            className="text-xl sm:text-2xl font-black text-white leading-snug"
          >
            {title}
          </h2>
        </div>

        {/* Popup Body */}
        <div className="p-6 space-y-5">
          <p className="text-sm sm:text-base font-bold text-slate-700 leading-relaxed text-center">
            {bodyText}
          </p>

          {updateMessage && updateMessage.trim() !== '' && (
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-xs font-black text-slate-500 mb-1">
                {isUrdu ? 'اپڈیٹ کی تفصیل' : isHindi ? 'अपडेट विवरण' : 'Update Details'}
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                {updateMessage}
              </p>
            </div>
          )}

          {/* Unboxed Version Metadata with clean typographic separator */}
          <div className="flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
            <span>{currentBuildId.slice(0, 14)}</span>
            {latestBuildId && (
              <>
                <span aria-hidden="true">→</span>
                <span className="font-bold text-emerald-700">{latestBuildId.slice(0, 14)}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{isUrdu ? 'لازمی اپڈیٹ' : isHindi ? 'अनिवार्य अपडेट' : 'Required'}</span>
          </div>

          {/* Primary Non-Dismissible Action Button */}
          <button
            type="button"
            onClick={onUpdateNow}
            disabled={isUpdating}
            className="w-full min-h-[52px] px-6 py-3.5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] disabled:opacity-75 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-700/25 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40"
          >
            {isUpdating ? (
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            ) : (
              <ArrowDownToLine className="w-5 h-5 shrink-0" />
            )}
            <span>{ctaLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
