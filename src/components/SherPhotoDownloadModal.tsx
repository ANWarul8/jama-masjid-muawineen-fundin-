import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, Loader2, Smartphone, Square, X } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import type { UrduPoetryEntry } from '../lib/urduPoetryData';
import {
  downloadSherPhotoPng,
  renderSherPhotoCardToCanvas,
  type SherPhotoAspect,
} from '../lib/sherPhotoExporter';

interface SherPhotoDownloadModalProps {
  entry: UrduPoetryEntry | null;
  onClose: () => void;
}

export const SherPhotoDownloadModal: React.FC<SherPhotoDownloadModalProps> = ({
  entry,
  onClose,
}) => {
  const { language } = useMosque();
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [aspect, setAspect] = useState<SherPhotoAspect>('1:1');
  const [rendering, setRendering] = useState<boolean>(false);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!entry) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  useEffect(() => {
    if (!entry || !canvasRef.current) return;
    let cancelled = false;
    setRendering(true);
    setErrorText(null);
    setSavedNotice(false);

    renderSherPhotoCardToCanvas(canvasRef.current, entry, aspect)
      .catch(() => {
        if (!cancelled) {
          setErrorText(
            isUrdu
              ? 'تصویر تیار کرنے میں مسئلہ آیا۔'
              : isHindi
                ? 'फ़ोटो बनाने में समस्या आई।'
                : 'Could not render preview image.'
          );
        }
      })
      .finally(() => {
        if (!cancelled) setRendering(false);
      });

    return () => {
      cancelled = true;
    };
  }, [entry, aspect, isUrdu, isHindi]);

  if (!entry) return null;

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setErrorText(null);
    try {
      await downloadSherPhotoPng(entry, aspect);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } catch {
      setErrorText(
        isUrdu
          ? 'ڈاؤن لوڈ نہیں ہو سکا۔ دوبارہ کوشش کریں۔'
          : isHindi
            ? 'डाउनलोड नहीं हो सका। पुनः प्रयास करें।'
            : 'Download failed. Please try again.'
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'شعر فوٹو ڈاؤن لوڈ' : isHindi ? 'शेर फ़ोटो डाउनलोड' : 'Download Sher Photo'}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-[#FBF6EC] border border-[#D8C9AA] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#E4D7BE]">
          <div className="min-w-0">
            <h3 className={`font-black text-[#064E3B] text-base sm:text-lg ${isUrdu ? 'font-nastaleeq leading-relaxed' : ''}`}>
              {isUrdu
                ? 'شعر فوٹو کارڈ ڈاؤن لوڈ'
                : isHindi
                  ? 'शेर फ़ोटो कार्ड डाउनलोड'
                  : 'Sher HD Photo Card'}
            </h3>
            <p className="text-[11px] font-bold text-[#7A6850] tabular-nums">
              {aspect === '1:1' ? '1080 × 1080 HD PNG · Post' : '1080 × 1920 HD PNG · Status / Reels'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white hover:bg-[#F2E9D6] border border-[#D8C9AA] text-[#3F3528] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Aspect Ratio Selector */}
        <div className="px-4 sm:px-5 pt-3.5">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#F2E9D6] border border-[#D8C9AA]">
            <button
              type="button"
              onClick={() => setAspect('1:1')}
              className={`min-h-[42px] px-3 rounded-xl inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black transition-colors cursor-pointer ${
                aspect === '1:1'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'text-[#064E3B] hover:bg-white/70'
              }`}
            >
              <Square className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? '1:1 مربع پوسٹ' : isHindi ? '1:1 स्क्वायर' : '1:1 Square'}</span>
            </button>

            <button
              type="button"
              onClick={() => setAspect('9:16')}
              className={`min-h-[42px] px-3 rounded-xl inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-black transition-colors cursor-pointer ${
                aspect === '9:16'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'text-[#064E3B] hover:bg-white/70'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? '9:16 اسٹیٹس' : isHindi ? '9:16 स्टेटस' : '9:16 Status'}</span>
            </button>
          </div>
        </div>

        {/* Live HD Canvas Preview */}
        <div className="p-4 sm:p-5 flex-1 min-h-0 flex items-center justify-center overflow-auto">
          <div
            className={`relative rounded-2xl overflow-hidden shadow-lg ring-1 ring-[#064E3B]/20 bg-[#052E22] flex items-center justify-center ${
              aspect === '1:1' ? 'w-full max-w-[340px] aspect-square' : 'h-[400px] sm:h-[440px] aspect-[9/16]'
            }`}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain block"
            />
            {rendering && (
              <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-[#FFD166]" />
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 space-y-2.5">
          {errorText && (
            <p className="text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 text-center">
              {errorText}
            </p>
          )}
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading || rendering}
            className="w-full min-h-[48px] px-5 rounded-2xl bg-[#064E3B] hover:bg-emerald-950 disabled:opacity-60 text-white text-sm sm:text-base font-black inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            ) : savedNotice ? (
              <Check className="w-4 h-4 text-[#FFD166] shrink-0" />
            ) : (
              <Download className="w-4 h-4 shrink-0" />
            )}
            <span>
              {downloading
                ? isUrdu
                  ? 'ڈاؤن لوڈ ہو رہا ہے...'
                  : isHindi
                    ? 'डाउनलोड हो रहा है...'
                    : 'Saving HD Photo...'
                : savedNotice
                  ? isUrdu
                    ? 'محفوظ ہو گیا!'
                    : isHindi
                      ? 'सेव हो गया!'
                      : 'Photo Saved!'
                  : isUrdu
                    ? `HD تصویر ڈاؤن لوڈ کریں (${aspect})`
                    : isHindi
                      ? `HD फ़ोटो डाउनलोड करें (${aspect})`
                      : `Download HD Photo (${aspect})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
