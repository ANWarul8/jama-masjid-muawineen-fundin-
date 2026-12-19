import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import {
  DEFAULT_APK_FILENAME,
  isRunningInsideNativeApk,
  resolveAndroidApkDownloadUrl,
} from '../lib/apkConfig';

/**
 * Floating home-screen anchor linked directly to the Android APK file
 * using the HTML `download` attribute for immediate one-tap download.
 * Automatically hidden in print mode and when already inside the native APK.
 */
export const FloatingApkDownloadButton: React.FC = () => {
  const { language } = useMosque();

  const apkUrl = useMemo(() => resolveAndroidApkDownloadUrl(), []);
  const isNative = useMemo(() => isRunningInsideNativeApk(), []);

  if (isNative) return null;

  const label =
    language === 'ur'
      ? 'APK ڈاؤن لوڈ'
      : language === 'hi'
        ? 'APK डाउनलोड'
        : 'Download APK';

  const ariaLabel =
    language === 'ur'
      ? 'اینڈرائیڈ APK ڈاؤن لوڈ کریں'
      : language === 'hi'
        ? 'एंड्रॉइड APK डाउनलोड करें'
        : 'Download Android APK';

  return (
    <a
      href={apkUrl}
      download={DEFAULT_APK_FILENAME}
      aria-label={ariaLabel}
      className="fixed bottom-[calc(7.6rem+env(safe-area-inset-bottom))] sm:bottom-[calc(7.25rem+env(safe-area-inset-bottom))] start-3 sm:start-5 z-40 min-h-[44px] px-4 py-2.5 rounded-2xl bg-emerald-900 hover:bg-emerald-950 active:scale-95 text-white border border-emerald-700/40 shadow-lg inline-flex items-center gap-2 text-xs sm:text-[13px] font-bold tracking-tight whitespace-nowrap shrink-0 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 no-print"
    >
      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
};
