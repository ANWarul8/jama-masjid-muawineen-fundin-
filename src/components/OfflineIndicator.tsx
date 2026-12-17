import React, { useEffect, useState } from 'react';
import { WifiOff, X } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';

export const OfflineIndicator: React.FC = () => {
  const { language } = useMosque();
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [dismissed, setDismissed] = useState<boolean>(false);

  useEffect(() => {
    const handleOffline = () => {
      setIsOffline(true);
      setDismissed(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
      setDismissed(false);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      dir={language === 'ur' ? 'rtl' : 'ltr'}
      className="bg-amber-950 text-amber-50 border-b border-amber-800 px-3 sm:px-6 py-2 no-print"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 text-xs font-bold">
          <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="truncate">
            {language === 'ur'
              ? 'آف لائن موڈ — محفوظ اسلامی کتب اور احادیث ابھی بھی دستیاب ہیں۔'
              : language === 'hi'
                ? 'ऑफ़लाइन मोड — सहेजी गई इस्लामी किताबें और हदीस अभी भी पढ़ सकते हैं।'
                : 'Offline Mode — Saved Islamic books and cached pages remain readable.'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="min-h-[32px] min-w-[32px] rounded-lg hover:bg-white/10 text-amber-200 flex items-center justify-center shrink-0 cursor-pointer"
          aria-label="Dismiss offline notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
