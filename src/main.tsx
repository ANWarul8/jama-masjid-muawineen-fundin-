import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { MosqueProvider } from './context/MosqueContext';
import './index.css';

// Tier 1 Google Maps Platform runtime quota & auth failure listener
if (typeof window !== 'undefined') {
  (window as any).gm_authFailure = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };
  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    origConsoleError.apply(console, args);
    const msg = args.map((a) => String(a)).join(' ');
    if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  };
}

// Ensure PWA Service Worker registers reliably even when Vite HMR is disabled in preview
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Fallback: register our classic alert & push Service Worker directly
        void navigator.serviceWorker.register('/sw-namaz-alerts.js', { scope: '/' }).catch(() => {});
      },
    });
  } catch {
    void navigator.serviceWorker.register('/sw-namaz-alerts.js', { scope: '/' }).catch(() => {});
  }

  // Verify an active Service Worker exists shortly after boot; if Vite dev HMR shim skipped registration, mount /sw-namaz-alerts.js directly
  window.setTimeout(() => {
    void navigator.serviceWorker
      .getRegistration('/')
      .then((reg) => {
        if (!reg) {
          return navigator.serviceWorker.register('/sw-namaz-alerts.js', { scope: '/' });
        }
        return reg;
      })
      .catch(() => {
        void navigator.serviceWorker.register('/sw-namaz-alerts.js', { scope: '/' }).catch(() => {});
      });
  }, 1200);
}

createRoot(document.getElementById('root')!).render(
  <MosqueProvider>
    <App />
  </MosqueProvider>
);
