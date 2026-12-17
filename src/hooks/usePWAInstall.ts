import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const BROWSER_CONTINUE_KEY = 'muh_browser_continue';
const NATIVE_LAUNCH_KEY = 'muh_native_app_launch';

function detectStandaloneInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  const isStandaloneMode =
    window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const isFullscreenMode =
    window.matchMedia?.('(display-mode: fullscreen)').matches ?? false;
  const isMinimalUiMode =
    window.matchMedia?.('(display-mode: minimal-ui)').matches ?? false;
  const isNavigatorStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  const isAndroidTwa =
    typeof document !== 'undefined' &&
    document.referrer.startsWith('android-app://');

  const hasAndroidBridge = Boolean(
    (window as unknown as { MasjidAndroidBridge?: unknown }).MasjidAndroidBridge
  );
  const ua = window.navigator.userAgent || '';
  const isNativeWebViewUa = /MuawineenPlayStoreApp|MasjidAndroidAPK/i.test(ua);

  let isStoreLaunchQuery = false;
  try {
    const params = new URLSearchParams(window.location.search);
    const source = (params.get('source') || '').toLowerCase();
    if (source === 'playstore' || source === 'twa' || source === 'pwa') {
      isStoreLaunchQuery = true;
      sessionStorage.setItem(NATIVE_LAUNCH_KEY, '1');
    } else if (sessionStorage.getItem(NATIVE_LAUNCH_KEY) === '1') {
      isStoreLaunchQuery = true;
    }
  } catch {
    // ignore storage/URL errors
  }

  return (
    isStandaloneMode ||
    isFullscreenMode ||
    isMinimalUiMode ||
    isNavigatorStandalone ||
    isAndroidTwa ||
    hasAndroidBridge ||
    isNativeWebViewUa ||
    isStoreLaunchQuery
  );
}

function detectPreviewIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    // Cross-origin iframe (e.g., AI Studio Preview pane)
    return true;
  }
}

function detectBrowserContinueBypass(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(BROWSER_CONTINUE_KEY) === '1';
  } catch {
    return false;
  }
}

function detectInAppBrowser(ua: string): boolean {
  if (/muawineenplaystoreapp|masjidandroidapk/i.test(ua)) return false;
  return /whatsapp|fban|fbav|instagram|line\/|snapchat|micromessenger|wv\)/i.test(ua);
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(detectStandaloneInstalled);
  const [justInstalled, setJustInstalled] = useState<boolean>(false);
  const [isPreviewIframe] = useState<boolean>(detectPreviewIframe);
  const [bypassInstallGate, setBypassInstallGate] = useState<boolean>(
    detectBrowserContinueBypass
  );
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isAndroid, setIsAndroid] = useState<boolean>(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState<boolean>(false);

  useEffect(() => {
    const syncInstalled = () => {
      setIsInstalled(detectStandaloneInstalled());
    };

    syncInstalled();

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));
    setIsAndroid(/android/.test(ua));
    setIsInAppBrowser(detectInAppBrowser(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setJustInstalled(true);
      setDeferredPrompt(null);
      try {
        localStorage.setItem('app_pwa_installed', 'true');
      } catch {
        // ignore
      }
      syncInstalled();
    };

    const standaloneQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayChange = () => syncInstalled();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneQuery?.addEventListener?.('change', handleDisplayChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneQuery?.removeEventListener?.('change', handleDisplayChange);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setJustInstalled(true);
      try {
        localStorage.setItem('app_pwa_installed', 'true');
      } catch {
        // ignore
      }
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  const markAsInstalled = () => {
    setJustInstalled(true);
    setIsInstalled(true);
    try {
      localStorage.setItem('app_pwa_installed', 'true');
    } catch {
      // ignore
    }
  };

  const continueInBrowser = () => {
    setBypassInstallGate(true);
    try {
      sessionStorage.setItem(BROWSER_CONTINUE_KEY, '1');
    } catch {
      // ignore
    }
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    justInstalled,
    isPreviewIframe,
    bypassInstallGate,
    isIOS,
    isAndroid,
    isInAppBrowser,
    install,
    markAsInstalled,
    continueInBrowser,
  };
}
