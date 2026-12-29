import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import type { AiAttachedImage, AppUiLang } from '../lib/instantAiClient';
import { detectRtlText } from '../lib/instantAiClient';

type EditorPreset = 'original' | 'study_bw' | 'warm' | 'vibrant';
type FrameStyle = 'none' | 'emerald_gold' | 'minimal_white';

interface AiImageEditorModalProps {
  isOpen: boolean;
  sourceImage: AiAttachedImage | null;
  language: AppUiLang;
  onClose: () => void;
  onApply: (edited: AiAttachedImage) => void;
}

export const AiImageEditorModal: React.FC<AiImageEditorModalProps> = ({
  isOpen,
  sourceImage,
  language,
  onClose,
  onApply,
}) => {
  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';
  const t = (ur: string, hi: string, en: string) => (isUrdu ? ur : isHindi ? hi : en);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const [imgReady, setImgReady] = useState(false);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [grayscale, setGrayscale] = useState<number>(0);
  const [sepia, setSepia] = useState<number>(0);
  const [preset, setPreset] = useState<EditorPreset>('original');
  const [frame, setFrame] = useState<FrameStyle>('none');
  const [caption, setCaption] = useState<string>('');

  const resetControls = useCallback(() => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setGrayscale(0);
    setSepia(0);
    setPreset('original');
    setFrame('none');
    setCaption('');
  }, []);

  useEffect(() => {
    if (!isOpen || !sourceImage) {
      loadedImgRef.current = null;
      setImgReady(false);
      return;
    }
    resetControls();
    const img = new Image();
    img.onload = () => {
      loadedImgRef.current = img;
      setImgReady(true);
    };
    img.onerror = () => {
      loadedImgRef.current = null;
      setImgReady(false);
    };
    img.src = sourceImage.dataUrl;
  }, [isOpen, sourceImage, resetControls]);

  const applyPreset = (p: EditorPreset) => {
    setPreset(p);
    if (p === 'original') {
      setBrightness(100);
      setContrast(100);
      setSaturation(100);
      setGrayscale(0);
      setSepia(0);
    } else if (p === 'study_bw') {
      setBrightness(112);
      setContrast(138);
      setSaturation(0);
      setGrayscale(100);
      setSepia(0);
    } else if (p === 'warm') {
      setBrightness(106);
      setContrast(108);
      setSaturation(110);
      setGrayscale(0);
      setSepia(30);
    } else if (p === 'vibrant') {
      setBrightness(104);
      setContrast(114);
      setSaturation(135);
      setGrayscale(0);
      setSepia(0);
    }
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;

    const rot = ((rotation % 360) + 360) % 360;
    const swapped = rot === 90 || rot === 270;
    const baseW = swapped ? img.naturalHeight || img.height : img.naturalWidth || img.width;
    const baseH = swapped ? img.naturalWidth || img.width : img.naturalHeight || img.height;

    const maxDim = 1024;
    let drawW = baseW;
    let drawH = baseH;
    if (drawW > maxDim || drawH > maxDim) {
      const ratio = Math.min(maxDim / drawW, maxDim / drawH);
      drawW = Math.max(1, Math.round(drawW * ratio));
      drawH = Math.max(1, Math.round(drawH * ratio));
    }

    const pad = frame === 'none' ? 0 : Math.max(16, Math.round(Math.min(drawW, drawH) * 0.04));
    const trimmedCaption = caption.trim();
    const captionHeight = trimmedCaption ? Math.max(54, Math.round(drawH * 0.11)) : 0;

    canvas.width = drawW + pad * 2;
    canvas.height = drawH + pad * 2 + captionHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Frame background
    if (frame === 'emerald_gold') {
      ctx.fillStyle = '#022c22';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = Math.max(3, Math.round(pad * 0.16));
      const inset = Math.round(pad * 0.35);
      ctx.strokeRect(inset, inset, canvas.width - inset * 2, canvas.height - inset * 2);
    } else if (frame === 'minimal_white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Draw transformed & filtered image
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, drawW, drawH);
    ctx.clip();

    ctx.translate(pad + drawW / 2, pad + drawH / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

    const imgW = swapped ? drawH : drawW;
    const imgH = swapped ? drawW : drawH;
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%) sepia(${sepia}%)`;
    ctx.drawImage(img, -imgW / 2, -imgH / 2, imgW, imgH);
    ctx.restore();

    // Optional caption banner
    if (trimmedCaption) {
      const capY = pad + drawH;
      if (frame === 'emerald_gold') {
        ctx.fillStyle = '#022c22';
        ctx.fillRect(pad, capY, drawW, captionHeight);
        ctx.fillStyle = '#fef3c7';
      } else if (frame === 'minimal_white') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(pad, capY, drawW, captionHeight);
        ctx.fillStyle = '#0f172a';
      } else {
        ctx.fillStyle = '#064e3b';
        ctx.fillRect(0, capY, canvas.width, captionHeight);
        ctx.fillStyle = '#ffffff';
      }

      const fontSize = Math.max(16, Math.min(30, Math.round(captionHeight * 0.42)));
      ctx.font = `700 ${fontSize}px system-ui, -apple-system, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = detectRtlText(trimmedCaption) ? 'rtl' : 'ltr';
      ctx.fillText(trimmedCaption.slice(0, 80), canvas.width / 2, capY + captionHeight / 2, canvas.width - 28);
    }
  }, [brightness, caption, contrast, flipH, flipV, frame, grayscale, rotation, saturation, sepia]);

  useEffect(() => {
    if (imgReady) {
      drawCanvas();
    }
  }, [imgReady, drawCanvas]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !sourceImage) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const cleanBase = (sourceImage.fileName || 'edited-image').replace(/\.[^.]+$/, '');
    a.download = `${cleanBase}-edited.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleApplyToChat = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
    const cleanBase = (sourceImage.fileName || 'image').replace(/\.[^.]+$/, '');
    onApply({
      dataUrl,
      base64,
      mimeType: 'image/jpeg',
      fileName: `${cleanBase}-edited.jpg`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-950/70 backdrop-blur-[2px] p-0 sm:p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label={t('فوٹو ایڈیٹر', 'फ़ोटो एडिटर', 'Photo Editor')}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        className="w-full sm:max-w-2xl h-[92dvh] sm:h-auto sm:max-h-[90dvh] bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-emerald-950 text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-amber-300 shrink-0" />
            <h3 className={`font-black truncate ${isUrdu ? 'font-nastaleeq text-lg' : 'text-sm sm:text-base'}`}>
              {t('فوٹو ایڈیٹر و فریم اسٹوڈیو', 'फ़ोटो एडिटर व फ़्रेम स्टूडियो', 'Photo Editor & Frame Studio')}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={resetControls}
              className="min-h-[36px] px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-100 text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {t('ری سیٹ', 'रीसेट', 'Reset')}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('بند کریں', 'बंद करें', 'Close')}
              className="min-h-[38px] min-w-[38px] rounded-lg hover:bg-white/10 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-4 bg-[#f8faf9]">
          {/* Preview Canvas */}
          <div className="w-full rounded-2xl bg-slate-900/95 p-3 flex items-center justify-center min-h-[220px] max-h-[320px] overflow-hidden border border-slate-200">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[296px] rounded-lg shadow-lg object-contain"
            />
          </div>

          {/* Honest note about generative AI key requirement */}
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11.5px] text-amber-950 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="leading-snug">
              {t(
                'یہ ایڈیٹر فوری طور پر آپ کے ڈیوائس پر کام کرتا ہے (کروپ/روٹیٹ، کلر، B&W اسکین، فریم اور کیپشن)۔ پرامپٹ سے AI امیج جنریشن کے لیے پیڈ API کی ضروری ہے، جو فی الحال فعال نہیں ہے۔',
                'यह एडिटर तुरंत आपके डिवाइस पर काम करता है (रोटेट, ब्राइटनेस, B&W स्कैन, फ़्रेम व कैप्शन)। प्रॉम्प्ट-आधारित जनरेटिव AI इमेज एडिट के लिए पेड API कुंजी आवश्यक होती है।',
                'All studio edits (rotate, flip, color, B&W study scan, emerald/gold frames & captions) run instantly on-device. Prompt-based generative AI image editing requires a paid API key.'
              )}
            </p>
          </div>

          {/* Transform Buttons */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setRotation((r) => r - 90)}
              className="min-h-[42px] px-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-xs font-bold text-slate-800 flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('بائیں', 'बाएं', '-90°')}</span>
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => r + 90)}
              className="min-h-[42px] px-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-xs font-bold text-slate-800 flex items-center justify-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('دائیں', 'दाएं', '+90°')}</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipH((v) => !v)}
              className={`min-h-[42px] px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                flipH
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-500'
              }`}
            >
              <FlipHorizontal2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('افقی', 'पलटें H', 'Flip H')}</span>
            </button>
            <button
              type="button"
              onClick={() => setFlipV((v) => !v)}
              className={`min-h-[42px] px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer ${
                flipV
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-500'
              }`}
            >
              <FlipVertical2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('عمودی', 'पलटें V', 'Flip V')}</span>
            </button>
          </div>

          {/* 1-Tap Presets */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-700">
              {t('فوری فلٹر پری سیٹس', 'क्विक फ़िल्टर प्रीसेट', 'Quick Presets')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'original' as EditorPreset, label: t('اصل', 'ओरिजिनल', 'Original') },
                  { id: 'study_bw' as EditorPreset, label: t('اسٹڈی اسکین', 'स्टडी स्कैन', 'Study Scan') },
                  { id: 'warm' as EditorPreset, label: t('وارم پیپر', 'वॉर्म पेपर', 'Warm Paper') },
                  { id: 'vibrant' as EditorPreset, label: t('واضح رنگ', 'वाइब्रेंट', 'Vibrant') },
                ]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyPreset(item.id)}
                  className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    preset === item.id
                      ? 'bg-emerald-900 text-white border-emerald-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <label className="space-y-1 text-xs font-bold text-slate-700">
              <span className="flex justify-between">
                <span>{t('روشنی', 'ब्राइटनेस', 'Brightness')}</span>
                <span className="font-mono tabular-nums text-emerald-800">{brightness}%</span>
              </span>
              <input
                type="range"
                min={50}
                max={160}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              <span className="flex justify-between">
                <span>{t('کنٹراسٹ', 'कंट्रास्ट', 'Contrast')}</span>
                <span className="font-mono tabular-nums text-emerald-800">{contrast}%</span>
              </span>
              <input
                type="range"
                min={60}
                max={180}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-emerald-700"
              />
            </label>
            <label className="space-y-1 text-xs font-bold text-slate-700">
              <span className="flex justify-between">
                <span>{t('رنگ کی گہرائی', 'सैचुरेशन', 'Saturation')}</span>
                <span className="font-mono tabular-nums text-emerald-800">{saturation}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={180}
                value={saturation}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSaturation(val);
                  if (val > 0 && grayscale === 100) setGrayscale(0);
                }}
                className="w-full accent-emerald-700"
              />
            </label>
          </div>

          {/* Frame Selector */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-700">
              {t('فریم اسٹائل', 'फ़्रेम स्टाइल', 'Frame Style')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'none' as FrameStyle, label: t('بغیر فریم', 'कोई नहीं', 'None') },
                  { id: 'emerald_gold' as FrameStyle, label: t('سبز و سنہری', 'हरा व सुनहरा', 'Emerald Gold') },
                  { id: 'minimal_white' as FrameStyle, label: t('سفید بارڈر', 'सफ़ेद बॉर्डर', 'White Border') },
                ]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFrame(item.id)}
                  className={`min-h-[38px] px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    frame === item.id
                      ? 'bg-emerald-900 text-white border-emerald-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Caption Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-emerald-800" />
              <span>{t('تصویر پر کیپشن (اختیاری)', 'फ़ोटो पर कैप्शन (वैकल्पिक)', 'Caption Strip (Optional)')}</span>
            </label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={80}
              dir={caption ? (detectRtlText(caption) ? 'rtl' : 'ltr') : isUrdu ? 'rtl' : 'ltr'}
              placeholder={t(
                'مثال: آج کی اہم حدیث یا نوٹس...',
                'उदाहरण: आज की ज़रूरी बात या नोट्स...',
                'e.g., Study notes or daily reminder...'
              )}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 outline-none text-sm text-slate-900"
            />
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownload}
            className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{t('ڈاؤن لوڈ PNG', 'डाउनलोड PNG', 'Download PNG')}</span>
          </button>

          <button
            type="button"
            onClick={handleApplyToChat}
            className="min-h-[44px] px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{t('AI چیٹ میں شامل کریں', 'AI चैट में लगाएं', 'Use in AI Chat')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
