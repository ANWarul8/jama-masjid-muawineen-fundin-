import React from 'react';
import { createPortal } from 'react-dom';
import {
  BRAND_LOGO_SRC,
  BRAND_WATERMARK_TEXT_UPPER,
  PRINT_WATERMARK_OPACITY,
} from '../lib/brandWatermark';

/**
 * Global print-only brand overlay.
 * Completely hidden on screen; repeats automatically on every printed page with:
 *  - Crisp small official app logo in the top-right corner
 *  - Centered -30° diagonal faint (6% opacity, ink-saving) "Muawineen Unified Hub" + logo
 */
export const PrintBrandWatermark: React.FC = () => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div id="print-brand-watermark" className="print-brand-watermark" aria-hidden="true">
      {/* Top-right corner official app logo */}
      <img
        src={BRAND_LOGO_SRC}
        alt=""
        className="print-brand-corner-logo"
      />

      {/* Centered diagonal faint watermark (logo + Muawineen Unified Hub) */}
      <div
        className="print-brand-center-wm"
        style={{ opacity: PRINT_WATERMARK_OPACITY }}
      >
        <img src={BRAND_LOGO_SRC} alt="" className="print-brand-wm-logo" />
        <div className="print-brand-wm-text">{BRAND_WATERMARK_TEXT_UPPER}</div>
      </div>
    </div>,
    document.body
  );
};
