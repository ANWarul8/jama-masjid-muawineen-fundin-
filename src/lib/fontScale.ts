export type GlobalFontScale = 'normal' | 'large' | 'xlarge';

const FONT_SCALE_STORAGE_KEY = 'mosque_global_font_scale_v1';
const FONT_SCALE_EVENT = 'mosque:font-scale-change';

export const DEFAULT_GLOBAL_FONT_SCALE: GlobalFontScale = 'large';

export function loadGlobalFontScale(): GlobalFontScale {
  if (typeof window === 'undefined') return DEFAULT_GLOBAL_FONT_SCALE;
  try {
    const raw = window.localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    if (raw === 'normal' || raw === 'large' || raw === 'xlarge') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_GLOBAL_FONT_SCALE;
}

export function applyGlobalFontScale(scale: GlobalFontScale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-font-scale', scale);
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, scale);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent<GlobalFontScale>(FONT_SCALE_EVENT, { detail: scale }));
  }
}

export function subscribeGlobalFontScale(listener: (scale: GlobalFontScale) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = (e: Event) => {
    const custom = e as CustomEvent<GlobalFontScale>;
    if (custom.detail === 'normal' || custom.detail === 'large' || custom.detail === 'xlarge') {
      listener(custom.detail);
    }
  };
  window.addEventListener(FONT_SCALE_EVENT, handler);
  return () => window.removeEventListener(FONT_SCALE_EVENT, handler);
}
