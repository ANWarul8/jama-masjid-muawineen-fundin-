export const DEFAULT_APK_DOWNLOAD_PATH = '/download/Hisab-O-Kitab.apk';
export const DEFAULT_APK_FILENAME = 'Hisab-O-Kitab.apk';

export interface MasjidAndroidBridgeApi {
  isNativeApk?: () => boolean;
  syncNamazAlarms?: (payloadJson: string) => void;
  printPage?: (jobName?: string) => void;
  downloadVideo?: (url: string, fileName: string, mimeType: string, title: string) => string;
  cancelVideoDownload?: (downloadId: string) => boolean;
}

declare global {
  interface Window {
    MasjidAndroidBridge?: MasjidAndroidBridgeApi;
  }
}

/**
 * Resolves the direct APK download URL from VITE_ANDROID_APK_URL when configured,
 * validating safe http(s) or root-relative paths, with a safe local fallback.
 */
export function resolveAndroidApkDownloadUrl(): string {
  const configured = String(import.meta.env?.VITE_ANDROID_APK_URL || '').trim();
  if (configured) {
    if (
      configured.startsWith('/') &&
      !configured.startsWith('//')
    ) {
      return configured;
    }
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      // fall through to default path
    }
  }
  return DEFAULT_APK_DOWNLOAD_PATH;
}

/**
 * Detects whether the app is already running inside the native Android APK WebView
 * so the floating APK download CTA hides automatically for installed APK users.
 */
export function isRunningInsideNativeApk(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.MasjidAndroidBridge?.isNativeApk?.() === true) {
      return true;
    }
  } catch {
    // ignore bridge errors
  }
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  return /masjidandroidapk|muawineenplaystoreapp/i.test(ua);
}
