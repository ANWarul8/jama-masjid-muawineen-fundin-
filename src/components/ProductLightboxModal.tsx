import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ShopProduct, ShopProductVariant } from '../types';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ShoppingCart,
  Plus,
  Minus,
} from 'lucide-react';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;

interface ProductLightboxModalProps {
  product: ShopProduct;
  variants: ShopProductVariant[];
  activeVariant?: ShopProductVariant;
  images: string[];
  activeIndex: number;
  price: number;
  inStock: boolean;
  qtyInCart: number;
  language: string;
  onSelectIndex: (index: number) => void;
  onSelectVariant: (variantId: string) => void;
  onUpdateCartQty: (delta: number) => void;
  onClose: () => void;
}

function formatVariantLabel(variant: { designName?: string; colorName?: string }): string {
  return [variant.designName?.trim(), variant.colorName?.trim()].filter(Boolean).join(' · ');
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export const ProductLightboxModal: React.FC<ProductLightboxModalProps> = ({
  product,
  variants,
  activeVariant,
  images,
  activeIndex,
  price,
  inStock,
  qtyInCart,
  language,
  onSelectIndex,
  onSelectVariant,
  onUpdateCartQty,
  onClose,
}) => {
  const safeIndex = images.length > 0 ? clamp(activeIndex, 0, images.length - 1) : 0;
  const currentImg = images[safeIndex] || '';

  // Continuous zoom (1x -> 4x) & pan translation in px
  const [scale, setScale] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const [swipeDeltaX, setSwipeDeltaX] = useState<number>(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);

  // Gesture refs for butter-smooth 60fps touch pinch, pan, double-tap, and swipe
  const pinchStartRef = useRef<{
    distance: number;
    initialScale: number;
    initialOffset: { x: number; y: number };
    midX: number;
    midY: number;
  } | null>(null);

  const panStartRef = useRef<{
    x: number;
    y: number;
    initialOffset: { x: number; y: number };
  } | null>(null);

  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const mouseDragRef = useRef<{
    x: number;
    y: number;
    initialOffset: { x: number; y: number };
    moved: boolean;
  } | null>(null);

  const clampOffset = useCallback((nextScale: number, rawX: number, rawY: number) => {
    if (nextScale <= 1.01) return { x: 0, y: 0 };
    const stage = stageRef.current;
    const maxX = stage ? ((nextScale - 1) * stage.clientWidth) / 2 : 300;
    const maxY = stage ? ((nextScale - 1) * stage.clientHeight) / 2 : 300;
    return {
      x: clamp(rawX, -maxX, maxX),
      y: clamp(rawY, -maxY, maxY),
    };
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setSwipeDeltaX(0);
  }, []);

  // Reset zoom whenever the displayed image or variant changes
  useEffect(() => {
    resetZoom();
  }, [safeIndex, activeVariant?.id, resetZoom]);

  // Smoothly scroll active thumbnail into view in the filmstrip
  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [safeIndex, activeVariant?.id]);

  // Lock background page scroll while modal is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const stepAngle = useCallback(
    (delta: number) => {
      if (images.length <= 1) return;
      const next = (safeIndex + delta + images.length) % images.length;
      onSelectIndex(next);
    },
    [images.length, safeIndex, onSelectIndex]
  );

  const applyZoomStep = useCallback(
    (nextScaleRaw: number, focalClientX?: number, focalClientY?: number) => {
      const nextScale = clamp(Number(nextScaleRaw.toFixed(2)), MIN_ZOOM, MAX_ZOOM);
      if (nextScale <= 1.01) {
        setScale(1);
        setOffset({ x: 0, y: 0 });
        return;
      }
      setScale((prevScale) => {
        if (
          stageRef.current &&
          focalClientX !== undefined &&
          focalClientY !== undefined &&
          prevScale !== nextScale
        ) {
          const rect = stageRef.current.getBoundingClientRect();
          const cx = focalClientX - (rect.left + rect.width / 2);
          const cy = focalClientY - (rect.top + rect.height / 2);
          const ratio = nextScale / prevScale;
          setOffset((prevOff) =>
            clampOffset(
              nextScale,
              cx - (cx - prevOff.x) * ratio,
              cy - (cy - prevOff.y) * ratio
            )
          );
        } else {
          setOffset((prevOff) => clampOffset(nextScale, prevOff.x, prevOff.y));
        }
        return nextScale;
      });
    },
    [clampOffset]
  );

  const toggleDoubleTapZoom = useCallback(
    (clientX: number, clientY: number) => {
      if (scale > 1.2) {
        resetZoom();
      } else {
        applyZoomStep(2.5, clientX, clientY);
      }
    },
    [scale, resetZoom, applyZoomStep]
  );

  // Keyboard navigation: Esc, Arrows, +, -, 0
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        stepAngle(1);
      } else if (e.key === 'ArrowLeft') {
        stepAngle(-1);
      } else if (e.key === '+' || e.key === '=') {
        applyZoomStep(scale + 0.5);
      } else if (e.key === '-' || e.key === '_') {
        applyZoomStep(scale - 0.5);
      } else if (e.key === '0') {
        resetZoom();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, stepAngle, applyZoomStep, scale, resetZoom]);

  // Touch handlers: Two-finger Pinch-to-Zoom, Single-finger Pan (when zoomed), Swipe (when 1x), Double-Tap
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      pinchStartRef.current = {
        distance: Math.max(10, dist),
        initialScale: scale,
        initialOffset: offset,
        midX: (t1.clientX + t2.clientX) / 2,
        midY: (t1.clientY + t2.clientY) / 2,
      };
      panStartRef.current = null;
      swipeStartRef.current = null;
      setIsInteracting(true);
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      pinchStartRef.current = null;

      // Detect double-tap to zoom into tapped spot
      const now = Date.now();
      if (now - lastTapTimeRef.current < 280) {
        lastTapTimeRef.current = 0;
        toggleDoubleTapZoom(t.clientX, t.clientY);
        return;
      }
      lastTapTimeRef.current = now;

      if (scale > 1.02) {
        panStartRef.current = {
          x: t.clientX,
          y: t.clientY,
          initialOffset: offset,
        };
        swipeStartRef.current = null;
        setIsInteracting(true);
      } else {
        swipeStartRef.current = { x: t.clientX, y: t.clientY };
        panStartRef.current = null;
        setIsInteracting(true);
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    // Pinch zoom + simultaneous two-finger pan
    if (e.touches.length === 2 && pinchStartRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const midX = (t1.clientX + t2.clientX) / 2;
      const midY = (t1.clientY + t2.clientY) / 2;

      const { distance, initialScale, initialOffset, midX: startMidX, midY: startMidY } =
        pinchStartRef.current;
      const nextScale = clamp(initialScale * (dist / distance), MIN_ZOOM, MAX_ZOOM);

      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const ratio = nextScale / initialScale;
        const focalX = startMidX - centerX;
        const focalY = startMidY - centerY;
        const rawX = focalX - (focalX - initialOffset.x) * ratio + (midX - startMidX);
        const rawY = focalY - (focalY - initialOffset.y) * ratio + (midY - startMidY);
        setScale(nextScale);
        setOffset(clampOffset(nextScale, rawX, rawY));
      } else {
        setScale(nextScale);
      }
      return;
    }

    // Single-finger pan when zoomed in
    if (e.touches.length === 1 && panStartRef.current && scale > 1.02) {
      const t = e.touches[0];
      const dx = t.clientX - panStartRef.current.x;
      const dy = t.clientY - panStartRef.current.y;
      setOffset(
        clampOffset(
          scale,
          panStartRef.current.initialOffset.x + dx,
          panStartRef.current.initialOffset.y + dy
        )
      );
      return;
    }

    // Single-finger horizontal swipe preview when at 1x
    if (e.touches.length === 1 && swipeStartRef.current && scale <= 1.02 && images.length > 1) {
      const t = e.touches[0];
      const dx = t.clientX - swipeStartRef.current.x;
      const dy = t.clientY - swipeStartRef.current.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        setSwipeDeltaX(clamp(dx, -160, 160));
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pinchStartRef.current && e.touches.length < 2) {
      pinchStartRef.current = null;
      if (scale <= 1.05) {
        resetZoom();
      }
    }

    if (panStartRef.current && e.touches.length === 0) {
      panStartRef.current = null;
    }

    if (swipeStartRef.current && e.touches.length === 0) {
      const finalDelta = swipeDeltaX;
      swipeStartRef.current = null;
      setSwipeDeltaX(0);
      if (Math.abs(finalDelta) >= 48 && images.length > 1) {
        stepAngle(finalDelta < 0 ? 1 : -1);
      }
    }

    if (e.touches.length === 0) {
      setIsInteracting(false);
    }
  };

  // Desktop mouse wheel zoom
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    applyZoomStep(scale + delta, e.clientX, e.clientY);
  };

  // Desktop click-and-drag pan when zoomed
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (scale <= 1.02 || e.button !== 0) return;
    e.preventDefault();
    mouseDragRef.current = {
      x: e.clientX,
      y: e.clientY,
      initialOffset: offset,
      moved: false,
    };
    setIsInteracting(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mouseDragRef.current) return;
    const dx = e.clientX - mouseDragRef.current.x;
    const dy = e.clientY - mouseDragRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      mouseDragRef.current.moved = true;
    }
    setOffset(
      clampOffset(
        scale,
        mouseDragRef.current.initialOffset.x + dx,
        mouseDragRef.current.initialOffset.y + dy
      )
    );
  };

  const handleMouseUp = () => {
    mouseDragRef.current = null;
    setIsInteracting(false);
  };

  if (!currentImg) return null;

  const zoomPercent = Math.round(scale * 100);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/96 flex flex-col select-none"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-5 py-3 border-b border-white/10 text-white shrink-0">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm sm:text-base font-black truncate">{product.name}</h3>
          {activeVariant && (
            <p className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 truncate mt-0.5">
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                style={{ backgroundColor: activeVariant.colorHex }}
                aria-hidden="true"
              />
              <span className="truncate">{formatVariantLabel(activeVariant)}</span>
            </p>
          )}
        </div>

        {/* Zoom & Counter Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {images.length > 1 && (
            <span className="px-2.5 py-1.5 rounded-lg bg-white/10 font-mono text-xs font-bold tabular-nums text-white">
              {safeIndex + 1} / {images.length}
            </span>
          )}

          <div className="flex items-center rounded-xl bg-white/10 p-0.5">
            <button
              type="button"
              disabled={scale <= MIN_ZOOM}
              onClick={() => applyZoomStep(scale - 0.5)}
              aria-label="Zoom out"
              className="w-8 h-8 rounded-lg hover:bg-white/15 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              title="Reset zoom (100%)"
              className="px-2 h-8 rounded-lg hover:bg-white/15 font-mono text-[11px] font-bold tabular-nums text-white cursor-pointer flex items-center gap-1"
            >
              <span>{zoomPercent}%</span>
              {scale > 1.05 && <RotateCcw className="w-3 h-3 text-emerald-300" />}
            </button>
            <button
              type="button"
              disabled={scale >= MAX_ZOOM}
              onClick={() => applyZoomStep(scale + 0.5)}
              aria-label="Zoom in"
              className="w-8 h-8 rounded-lg hover:bg-white/15 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="min-h-[38px] min-w-[38px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Interactive High-Resolution Pinch / Pan / Swipe Stage */}
      <div
        ref={stageRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={(e) => toggleDoubleTapZoom(e.clientX, e.clientY)}
        className={`relative flex-1 min-h-0 flex items-center justify-center overflow-hidden p-3 sm:p-6 touch-none ${
          scale > 1.02
            ? isInteracting
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
      >
        <img
          src={currentImg}
          alt={`${product.name} angle ${safeIndex + 1}`}
          referrerPolicy="no-referrer"
          draggable={false}
          style={{
            transform: `translate3d(${offset.x + swipeDeltaX}px, ${offset.y}px, 0) scale(${scale})`,
            transition: isInteracting ? 'none' : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="max-h-full max-w-full object-contain rounded-xl will-change-transform pointer-events-none"
        />

        {/* Prev / Next Angle Arrows */}
        {images.length > 1 && scale <= 1.05 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepAngle(-1);
              }}
              aria-label="Previous angle"
              className="absolute start-3 sm:start-5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepAngle(1);
              }}
              aria-label="Next angle"
              className="absolute end-3 sm:end-5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Quiet Gesture Helper */}
        <div className="pointer-events-none absolute bottom-2.5 inset-x-0 flex justify-center">
          <span className="px-3 py-1 rounded-full bg-slate-900/75 border border-white/10 text-[10px] font-semibold text-slate-300">
            {scale > 1.05
              ? language === 'ur'
                ? 'گھسیٹ کر تفصیل دیکھیں · ڈبل ٹیپ سے ری سیٹ کریں'
                : language === 'hi'
                  ? 'ड्रैग करके बारीकी देखें · डबल-टैप से रीसेट करें'
                  : 'Drag to inspect details · Double-tap to reset'
              : language === 'ur'
                ? 'زوم کے لیے پِنچ یا ڈبل ٹیپ کریں · اینگل کے لیے سوائپ کریں'
                : language === 'hi'
                  ? 'ज़ूम के लिए पिंच या डबल-टैप करें · एंगल के लिए स्वाइप करें'
                  : 'Pinch or double-tap to zoom · Swipe for angles'}
          </span>
        </div>
      </div>

      {/* Bottom Filmstrip + Variant Switcher + Cart Controls */}
      <div className="bg-slate-900 border-t border-white/10 px-4 py-3 space-y-3 shrink-0">
        {images.length > 1 && (
          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto snap-x snap-mandatory pb-1">
            {images.map((thumbUrl, tIdx) => {
              const isActive = tIdx === safeIndex;
              return (
                <button
                  key={`lb-thumb-${tIdx}`}
                  ref={isActive ? activeThumbRef : null}
                  type="button"
                  onClick={() => onSelectIndex(tIdx)}
                  aria-label={`View angle ${tIdx + 1}`}
                  className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 snap-center transition-all cursor-pointer ${
                    isActive
                      ? 'border-emerald-400 ring-2 ring-emerald-400/40 opacity-100 scale-105'
                      : 'border-white/15 opacity-60 hover:opacity-95'
                  }`}
                >
                  <img
                    src={thumbUrl}
                    alt={`Angle ${tIdx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-0.5 end-0.5 px-1 rounded bg-slate-950/75 font-mono text-[9px] font-bold text-white tabular-nums">
                    {tIdx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Inline Design / Color Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {variants.map((variant) => {
              const isSelected = variant.id === activeVariant?.id;
              const vLabel = formatVariantLabel(variant);
              return (
                <button
                  key={`lb-var-${variant.id}`}
                  type="button"
                  onClick={() => onSelectVariant(variant.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/20'
                  } ${!variant.inStock ? 'opacity-55' : ''}`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: variant.colorHex }}
                    aria-hidden="true"
                  />
                  <span className={!variant.inStock ? 'line-through' : ''}>{vLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Price + Direct Cart Action */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div className="text-white tabular-nums">
              <span className="text-lg font-black">₹{price.toLocaleString('en-IN')}</span>
              {!inStock && (
                <span className="ms-2 text-xs font-bold text-rose-400">
                  {language === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock'}
                </span>
              )}
            </div>

            {qtyInCart === 0 ? (
              <button
                type="button"
                disabled={!inStock}
                onClick={() => onUpdateCartQty(1)}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-400 text-white text-xs font-black flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>
                  {language === 'ur'
                    ? 'کارٹ میں شامل کریں'
                    : language === 'hi'
                      ? 'कार्ट में जोड़ें'
                      : 'Add to Cart'}
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-white/10 border border-emerald-400/50 rounded-xl px-2 py-1 text-white">
                <button
                  type="button"
                  onClick={() => onUpdateCartQty(-1)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-[28px] text-center font-mono text-sm font-black tabular-nums">
                  {qtyInCart}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateCartQty(1)}
                  className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
