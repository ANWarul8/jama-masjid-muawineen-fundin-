import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useMosque } from './context/MosqueContext';
import { Header } from './components/Header';
import { TabType } from './components/Navigation';
import { BottomFolderNav } from './components/BottomFolderNav';
import { InstantAiSheet, type InstantAiLaunchRequest } from './components/InstantAiSheet';
import { type AiAssistantMode } from './lib/instantAiClient';
import { NamazNowPlayingBar } from './components/NamazNowPlayingBar';
import { Transaction, FolderType, TransactionType, Muawin } from './types';
import { Loader2, Lock, ShoppingBag, Newspaper, RefreshCw, Sparkles } from 'lucide-react';
import { useMandatoryAppUpdate } from './hooks/useMandatoryAppUpdate';
import { MandatoryUpdateModal } from './components/MandatoryUpdateModal';
import { PrayerAlertProvider } from './context/PrayerAlertContext';
import { CustomizableIslamicClock } from './components/CustomizableIslamicClock';
import { LibraryBookId, LibraryHomeShowcase } from './components/LibraryHomeShowcase';
import { StartupPermissionPrompt } from './components/StartupPermissionPrompt';
import { hasActiveCtetSession } from './lib/ctet/sessionStorage';
import { resolveCtetProgressScopeKey } from './lib/ctet/progressStorage';
import { auth } from './lib/firebase';
import { MandatoryInstallGate } from './components/MandatoryInstallGate';
import { OfflineIndicator } from './components/OfflineIndicator';
import { usePWAInstall } from './hooks/usePWAInstall';
import { applyGlobalFontScale, loadGlobalFontScale } from './lib/fontScale';

const CHUNK_RELOAD_GUARD_KEY = 'hisab_chunk_reload_guard_ts';

function isDynamicImportError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('error loading dynamically imported module') ||
    msg.includes('ChunkLoadError') ||
    msg.includes('Loading chunk')
  );
}

function triggerSingleSafeChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const lastTs = Number(sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY) || '0');
    if (lastTs && Date.now() - lastTs < 15_000) {
      return false;
    }
    sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, String(Date.now()));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

// Resilient React.lazy wrapper: retries transient network/dev-server drops up to 3 times before falling back
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const delays = [350, 900, 1800];
    let lastError: unknown;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < delays.length) {
          await new Promise((resolve) => window.setTimeout(resolve, delays[attempt]));
        }
      }
    }
    if (isDynamicImportError(lastError) && triggerSingleSafeChunkReload()) {
      return new Promise<{ default: T }>(() => {});
    }
    throw lastError;
  });
}

// Route-level & on-demand modal code splitting (reduces initial bundle by ~85–90%)
const KashkolNavDrawer = lazyWithRetry(() =>
  import('./components/KashkolNavDrawer').then((m) => ({ default: m.KashkolNavDrawer }))
);
const PublicMasjidInfoView = lazyWithRetry(() =>
  import('./components/PublicMasjidInfoView').then((m) => ({ default: m.PublicMasjidInfoView }))
);
const UnifiedFolderView = lazyWithRetry(() =>
  import('./components/UnifiedFolderView').then((m) => ({ default: m.UnifiedFolderView }))
);
const MonthlyMatrixView = lazyWithRetry(() =>
  import('./components/MonthlyMatrixView').then((m) => ({ default: m.MonthlyMatrixView }))
);
const HadithCollectionView = lazyWithRetry(() =>
  import('./components/HadithCollectionView').then((m) => ({ default: m.HadithCollectionView }))
);
const ShoppingStoreView = lazyWithRetry(() =>
  import('./components/ShoppingStoreView').then((m) => ({ default: m.ShoppingStoreView }))
);
const VideoMeetingView = lazyWithRetry(() =>
  import('./components/VideoMeetingView').then((m) => ({ default: m.VideoMeetingView }))
);
const LiveMeetingBanner = lazyWithRetry(() =>
  import('./components/LiveMeetingBanner').then((m) => ({ default: m.LiveMeetingBanner }))
);
const FirstOpenCallPermissionModal = lazyWithRetry(() =>
  import('./components/FirstOpenCallPermissionModal').then((m) => ({
    default: m.FirstOpenCallPermissionModal,
  }))
);
const SettingsFolderView = lazyWithRetry(() =>
  import('./components/SettingsFolderView').then((m) => ({ default: m.SettingsFolderView }))
);
const SimpleEntryModal = lazyWithRetry(() =>
  import('./components/SimpleEntryModal').then((m) => ({ default: m.SimpleEntryModal }))
);
const SettingsView = lazyWithRetry(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const ReceiptModal = lazyWithRetry(() =>
  import('./components/ReceiptModal').then((m) => ({ default: m.ReceiptModal }))
);
const SadarSecurityModal = lazyWithRetry(() =>
  import('./components/SadarSecurityModal').then((m) => ({ default: m.SadarSecurityModal }))
);
const KhazanchiLoginModal = lazyWithRetry(() =>
  import('./components/KhazanchiLoginModal').then((m) => ({ default: m.KhazanchiLoginModal }))
);
const DataExportModal = lazyWithRetry(() =>
  import('./components/DataExportModal').then((m) => ({ default: m.DataExportModal }))
);
const FeedbackModal = lazyWithRetry(() =>
  import('./components/FeedbackModal').then((m) => ({ default: m.FeedbackModal }))
);
const MandatoryAuthGate = lazyWithRetry(() =>
  import('./components/MandatoryAuthGate').then((m) => ({ default: m.MandatoryAuthGate }))
);
const AccountDashboardOverview = lazyWithRetry(() =>
  import('./components/AccountDashboardOverview').then((m) => ({
    default: m.AccountDashboardOverview,
  }))
);
const EntityRegistrationView = lazyWithRetry(() =>
  import('./components/EntityRegistrationView').then((m) => ({
    default: m.EntityRegistrationView,
  }))
);
const NamazAlertSettingsModal = lazyWithRetry(() =>
  import('./components/NamazAlertSettingsModal').then((m) => ({
    default: m.NamazAlertSettingsModal,
  }))
);
const GlobalTranslatorHub = lazyWithRetry(() =>
  import('./components/GlobalTranslatorHub').then((m) => ({ default: m.GlobalTranslatorHub }))
);
const HomeAnnouncementsBanner = lazyWithRetry(() =>
  import('./components/HomeAnnouncementsBanner').then((m) => ({
    default: m.HomeAnnouncementsBanner,
  }))
);
const PrintableMasjidCalendar = lazyWithRetry(() =>
  import('./components/PrintableMasjidCalendar').then((m) => ({
    default: m.PrintableMasjidCalendar,
  }))
);
const CommunityNewsHubView = lazyWithRetry(() =>
  import('./components/CommunityNewsHubView').then((m) => ({ default: m.CommunityNewsHubView }))
);
const AdminMasterPortalView = lazyWithRetry(() =>
  import('./components/AdminMasterPortalView').then((m) => ({ default: m.AdminMasterPortalView }))
);
const CtetUrduMockTestView = lazyWithRetry(() =>
  import('./components/CtetUrduMockTestView').then((m) => ({ default: m.CtetUrduMockTestView }))
);

class LazyChunkErrorBoundary extends React.Component<
  { language: string; resetKey: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { language: string; resetKey: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { resetKey: string }) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      const lang = this.props.language;
      return (
        <div className="max-w-md mx-auto my-8 rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-3 shadow-xs">
          <p className="text-sm font-bold text-slate-900">
            {lang === 'ur'
              ? 'یہ حصہ لوڈ نہیں ہو سکا۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔'
              : lang === 'hi'
                ? 'यह फ़ोल्डर लोड नहीं हो सका। इंटरनेट जाँचें और पुनः प्रयास करें।'
                : 'Could not load this section. Check your connection and retry.'}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            className="min-h-[42px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{lang === 'ur' ? 'دوبارہ کوشش کریں' : lang === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const ALL_ACCESSIBLE_TABS: TabType[] = [
  'hadith',
  'calendar',
  'community_news',
  'lughat_translate',
  'shopping',
  'public_masjid',
  'ctet',
  'login_more',
  'register_entity',
  'admin_portal',
  'jama_masjid',
  'muawineen',
  'madrasa_nizamia',
  'matrix',
  'app_settings',
  'settings',
  'meeting',
];

export const App: React.FC = () => {
  useEffect(() => {
    applyGlobalFontScale(loadGlobalFontScale());
    const handlePreloadError = (event: Event) => {
      event.preventDefault();
      triggerSingleSafeChunkReload();
    };
    window.addEventListener('vite:preloadError', handlePreloadError);
    return () => {
      window.removeEventListener('vite:preloadError', handlePreloadError);
    };
  }, []);

  const {
    loading,
    language,
    firebaseAuthReady,
    currentUser,
    currentMember,
    transactions,
    formatMoney,
    settings,
    isSadar,
    isDeveloper,
    rbacTier,
    canManageCredentials,
    hasFinancialAccess,
    isMemberReadOnly,
    canViewFolder,
    canEditFolder,
    getDefaultAuthorizedTab,
    logoutTenantSession,
    ensureShopProductsSubscribed,
    ensureLedgerSubscribed,
  } = useMosque();

  const {
    isCheckingBoot,
    isUpdateRequired,
    isUpdating,
    currentBuildId,
    latestBuildId,
    updateMessage,
    performUpdate,
  } = useMandatoryAppUpdate({
    remoteUpdateNonce: settings.forceUpdateNonce,
    remoteUpdateMessage: settings.forceUpdateMessage,
    settingsLoaded: !loading,
  });

  const {
    isInstallable,
    isInstalled,
    justInstalled,
    isPreviewIframe,
    bypassInstallGate,
    isIOS,
    isAndroid,
    isInAppBrowser,
    install,
    continueInBrowser,
  } = usePWAInstall();

  // Show install prompt only in standard browser tabs (auto-unlocked inside Play Store AAB,
  // TWA, installed PWA, preview iframe, or after clicking "Continue in Browser").
  const mustShowInstallGate = !isInstalled && !isPreviewIframe && !bypassInstallGate;

  // Launch directly into an unsubmitted active CTET exam if present for THIS user + device,
  // otherwise launch into public content (Hadith + Clock)
  const initialActiveTab: TabType = hasActiveCtetSession(
    resolveCtetProgressScopeKey(auth.currentUser?.uid)
  )
    ? 'ctet'
    : 'hadith';
  const [activeTab, setActiveTab] = useState<TabType>(initialActiveTab);
  const [activeLibraryBook, setActiveLibraryBook] = useState<LibraryBookId | null>(null);
  const [autoJoinNonce, setAutoJoinNonce] = useState<number>(0);
  const [showExitToast, setShowExitToast] = useState<boolean>(false);

  // Top-right RTL Kashkol-e-Urdu Hamburger Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // In-app navigation history stack + child sub-view back interceptor (for mobile hardware Back button)
  const activeTabRef = useRef<TabType>(initialActiveTab);
  const activeLibraryBookRef = useRef<LibraryBookId | null>(null);
  const tabHistoryRef = useRef<TabType[]>(
    initialActiveTab === 'ctet' ? ['hadith', 'ctet'] : ['hadith']
  );
  const subViewBackHandlerRef = useRef<(() => boolean) | null>(null);
  const lastHomeBackPressRef = useRef<number>(0);
  const exitToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activeLibraryBookRef.current = activeLibraryBook;
  }, [activeLibraryBook]);

  useEffect(() => {
    activeTabRef.current = activeTab;
    // Activate Firestore streams strictly on demand when the user opens Shopping or Masjid/Ledger tabs
    if (activeTab === 'shopping' || activeTab === 'admin_portal' || activeTab === 'settings') {
      ensureShopProductsSubscribed();
    }
    if (
      activeTab === 'public_masjid' ||
      activeTab === 'jama_masjid' ||
      activeTab === 'muawineen' ||
      activeTab === 'madrasa_nizamia' ||
      activeTab === 'matrix' ||
      activeTab === 'login_more' ||
      activeTab === 'register_entity' ||
      activeTab === 'admin_portal' ||
      activeTab === 'app_settings' ||
      activeTab === 'settings' ||
      activeTab === 'meeting'
    ) {
      ensureLedgerSubscribed();
    }
  }, [activeTab, ensureShopProductsSubscribed, ensureLedgerSubscribed]);

  const registerSubViewBackHandler = useCallback(
    (handler: (() => boolean) | null) => {
      subViewBackHandlerRef.current = handler;
    },
    []
  );

  const pushSubViewHistory = useCallback((tag: string) => {
    try {
      window.history.pushState({ appNav: true, subView: tag, ts: Date.now() }, '');
    } catch {
      // ignore history errors in restricted frames
    }
  }, []);

  const openLibraryBook = useCallback(
    (bookId: LibraryBookId) => {
      pushSubViewHistory(`book-${bookId}`);
      setActiveLibraryBook(bookId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushSubViewHistory]
  );

  const closeLibraryBook = useCallback(() => {
    setActiveLibraryBook(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToTab = useCallback((nextTab: TabType) => {
    setActiveLibraryBook(null);
    setActiveTab((prev) => {
      if (prev === nextTab) return prev;
      const history = tabHistoryRef.current;
      if (history[history.length - 1] !== nextTab) {
        tabHistoryRef.current = [...history.slice(-24), nextTab];
      }
      try {
        window.history.pushState({ appNav: true, tab: nextTab, ts: Date.now() }, '');
      } catch {
        // ignore
      }
      return nextTab;
    });
  }, []);

  // Google Maps Platform quota warning banner state (kept at root so it persists across tab switches)
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Global Module Permission Gate (first-login prompt, drawer unlock, or read-only write attempt)
  const [isModuleGateOpen, setIsModuleGateOpen] = useState<boolean>(false);
  const [moduleGateFolder, setModuleGateFolder] = useState<FolderType>('all');
  const [moduleGateIsFirstLogin, setModuleGateIsFirstLogin] = useState<boolean>(false);
  const [pendingAfterUnlock, setPendingAfterUnlock] = useState<(() => void) | null>(null);

  const pendingDashboardRedirectRef = useRef<boolean>(false);

  // Direct Post-Login / Post-Registration Dashboard Redirect (Zero 4-Digit PIN)
  // As soon as Email & Password authentication completes and member RBAC loads,
  // direct Sadar Mukammal Ikhtiyarat to the full dashboard and Khazanchi straight to their assigned group.
  useEffect(() => {
    if (!currentUser || !currentMember) return;
    if (
      pendingDashboardRedirectRef.current ||
      activeTab === 'login_more' ||
      activeTab === 'register_entity'
    ) {
      if (pendingDashboardRedirectRef.current) {
        pendingDashboardRedirectRef.current = false;
        setActiveTab(getDefaultAuthorizedTab());
      }
    }
  }, [currentUser, currentMember, activeTab, getDefaultAuthorizedTab]);

  // Keep active tab valid when enabled modules change dynamically
  useEffect(() => {
    if (!ALL_ACCESSIBLE_TABS.includes(activeTab)) {
      setActiveTab('hadith');
      return;
    }
    if (!isDeveloper && activeTab === 'settings') {
      setActiveTab('jama_masjid');
      return;
    }
    if (activeTab === 'muawineen' && !canViewFolder('muawineen')) {
      setActiveTab('jama_masjid');
      return;
    }
    if (activeTab === 'madrasa_nizamia' && !canViewFolder('madrasa_nizamia')) {
      setActiveTab('jama_masjid');
      return;
    }
    if (activeTab === 'matrix' && !canViewFolder('muawineen')) {
      setActiveTab('jama_masjid');
    }
  }, [isDeveloper, activeTab, canViewFolder]);

  // Deep-link straight into Group Video Meeting or Mosque Announcements when opened from a push notification
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      let urlChanged = false;
      if (params.get('joinMeeting') === '1') {
        setActiveTab(currentUser ? 'meeting' : 'login_more');
        setAutoJoinNonce((n) => n + 1);
        params.delete('joinMeeting');
        urlChanged = true;
      } else if (params.get('openAnnouncement')) {
        setActiveTab('public_masjid');
        params.delete('openAnnouncement');
        urlChanged = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (urlChanged) {
        const nextQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch {}

    const handleCustomOpen = () => {
      setActiveTab(currentUser ? 'meeting' : 'login_more');
      setAutoJoinNonce((n) => n + 1);
    };
    window.addEventListener('open-video-meeting-request', handleCustomOpen);

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OPEN_VIDEO_MEETING') {
        setActiveTab(currentUser ? 'meeting' : 'login_more');
        setAutoJoinNonce((n) => n + 1);
      } else if (event.data?.type === 'OPEN_ANNOUNCEMENT') {
        setActiveTab('public_masjid');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    navigator.serviceWorker?.addEventListener('message', handleSwMessage);

    return () => {
      window.removeEventListener('open-video-meeting-request', handleCustomOpen);
      navigator.serviceWorker?.removeEventListener('message', handleSwMessage);
    };
  }, [currentUser]);

  // Modals
  const [isEntryModalOpen, setIsEntryModalOpen] = useState<boolean>(false);
  const [entryModalFolder, setEntryModalFolder] = useState<FolderType>('jama_masjid');
  const [entryModalType, setEntryModalType] = useState<TransactionType>('income');
  const [entryToEdit, setEntryToEdit] = useState<Transaction | null>(null);

  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);
  const [isSadarModalOpen, setIsSadarModalOpen] = useState<boolean>(false);
  const [sadarInitialTab, setSadarInitialTab] = useState<
    'credentials' | 'accounts' | 'feedback' | 'live_users'
  >('credentials');
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState<boolean>(false);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState<boolean>(false);
  const [aiLaunchRequest, setAiLaunchRequest] = useState<InstantAiLaunchRequest | null>(null);

  const openInstantAi = useCallback(
    (req?: Omit<InstantAiLaunchRequest, 'nonce'>) => {
      const contextualMode: AiAssistantMode =
        req?.preferredMode ??
        (activeTab === 'ctet'
          ? 'ctet'
          : activeLibraryBook === 'taqreer'
            ? 'taqreer'
            : activeTab === 'lughat_translate' ||
                activeLibraryBook === 'lughat' ||
                activeLibraryBook === 'names'
              ? 'translate_names'
              : activeLibraryBook === 'hadith' ||
                  activeLibraryBook === 'fazail' ||
                  activeLibraryBook === 'khutbat_shaheed' ||
                  activeTab === 'public_masjid'
                ? 'islamic'
                : 'all');
      setAiLaunchRequest({
        ...(req || {}),
        preferredMode: contextualMode,
        nonce: Date.now() + Math.random(),
      });
      setIsAiSheetOpen(true);
    },
    [activeTab, activeLibraryBook]
  );

  const openModuleGate = (folder: FolderType = 'all', afterSuccess?: () => void) => {
    ensureLedgerSubscribed();
    setModuleGateFolder(folder);
    setModuleGateIsFirstLogin(false);
    setPendingAfterUnlock(() => afterSuccess || null);
    setIsModuleGateOpen(true);
  };

  const handleOpenEntry = (
    folder: FolderType,
    type: TransactionType,
    editTx: Transaction | null = null
  ) => {
    if (!canEditFolder(folder)) {
      openModuleGate(folder, () => {
        setEntryModalFolder(folder);
        setEntryModalType(type);
        setEntryToEdit(editTx);
        setIsEntryModalOpen(true);
      });
      return;
    }
    setEntryModalFolder(folder);
    setEntryModalType(type);
    setEntryToEdit(editTx);
    setIsEntryModalOpen(true);
  };

  const handleOpenReceipt = (tx: Transaction) => {
    setActiveReceiptTx(tx);
  };

  const handleEntrySuccess = (newTx: Transaction) => {
    setIsEntryModalOpen(false);
    setActiveReceiptTx(newTx);
  };

  const handleQuickCollectFromMatrix = (_m: Muawin) => {
    if (!canEditFolder('muawineen')) {
      openModuleGate('muawineen', () => {
        setEntryModalFolder('muawineen');
        setEntryModalType('income');
        setEntryToEdit(null);
        setIsEntryModalOpen(true);
      });
      return;
    }
    setEntryModalFolder('muawineen');
    setEntryModalType('income');
    setEntryToEdit(null);
    setIsEntryModalOpen(true);
  };

  const handleGoToAccountTab = () => {
    setIsEntryModalOpen(false);
    setIsExportModalOpen(false);
    setIsSadarModalOpen(false);
    setActiveReceiptTx(null);
    setActiveTab('login_more');
  };

  const handleLogout = async () => {
    setIsEntryModalOpen(false);
    setIsExportModalOpen(false);
    setIsSadarModalOpen(false);
    setIsModuleGateOpen(false);
    setActiveReceiptTx(null);
    pendingDashboardRedirectRef.current = false;
    await logoutTenantSession();
    setActiveLibraryBook(null);
    setActiveTab('hadith');
  };

  const handleSelectFolder = (tab: TabType) => {
    if (!ALL_ACCESSIBLE_TABS.includes(tab)) return;
    if (!isDeveloper && tab === 'settings') return;
    navigateToTab(tab);
  };

  // Push history anchor when any global drawer/modal opens so mobile Back closes it cleanly
  const isAnyGlobalOverlayOpen =
    isDrawerOpen ||
    isModuleGateOpen ||
    isEntryModalOpen ||
    !!activeReceiptTx ||
    isSadarModalOpen ||
    isExportModalOpen ||
    isFeedbackModalOpen ||
    isAiSheetOpen;

  const prevOverlayOpenRef = useRef<boolean>(false);
  useEffect(() => {
    if (isAnyGlobalOverlayOpen && !prevOverlayOpenRef.current) {
      pushSubViewHistory('overlay');
    }
    prevOverlayOpenRef.current = isAnyGlobalOverlayOpen;
  }, [isAnyGlobalOverlayOpen, pushSubViewHistory]);

  const overlaysRef = useRef({
    isDrawerOpen,
    isModuleGateOpen,
    isEntryModalOpen,
    hasReceipt: !!activeReceiptTx,
    isSadarModalOpen,
    isExportModalOpen,
    isFeedbackModalOpen,
    isAiSheetOpen,
  });

  useEffect(() => {
    overlaysRef.current = {
      isDrawerOpen,
      isModuleGateOpen,
      isEntryModalOpen,
      hasReceipt: !!activeReceiptTx,
      isSadarModalOpen,
      isExportModalOpen,
      isFeedbackModalOpen,
      isAiSheetOpen,
    };
  }, [
    isDrawerOpen,
    isModuleGateOpen,
    isEntryModalOpen,
    activeReceiptTx,
    isSadarModalOpen,
    isExportModalOpen,
    isFeedbackModalOpen,
    isAiSheetOpen,
  ]);

  const triggerInAppBack = useCallback((): boolean => {
    const ov = overlaysRef.current;
    if (ov.isAiSheetOpen) {
      setIsAiSheetOpen(false);
      return true;
    }
    if (ov.isFeedbackModalOpen) {
      setIsFeedbackModalOpen(false);
      return true;
    }
    if (ov.isExportModalOpen) {
      setIsExportModalOpen(false);
      return true;
    }
    if (ov.isSadarModalOpen) {
      setIsSadarModalOpen(false);
      return true;
    }
    if (ov.hasReceipt) {
      setActiveReceiptTx(null);
      return true;
    }
    if (ov.isEntryModalOpen) {
      setIsEntryModalOpen(false);
      return true;
    }
    if (ov.isModuleGateOpen) {
      setIsModuleGateOpen(false);
      setPendingAfterUnlock(null);
      return true;
    }
    if (ov.isDrawerOpen) {
      setIsDrawerOpen(false);
      return true;
    }

    // Let active sub-views (e.g. CTET active mock test or inner book chapter/speech) intercept first
    if (subViewBackHandlerRef.current && subViewBackHandlerRef.current()) {
      return true;
    }

    // If a dedicated book page is open on Home, close it cleanly back to the Main Home Page
    if (activeTabRef.current === 'hadith' && activeLibraryBookRef.current !== null) {
      setActiveLibraryBook(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }

    // Step back through visited folders
    const currentTab = activeTabRef.current;
    if (tabHistoryRef.current.length > 1) {
      const nextStack = tabHistoryRef.current.slice(0, -1);
      const prevTab = nextStack[nextStack.length - 1] || 'hadith';
      tabHistoryRef.current = nextStack;
      setActiveTab(prevTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }

    if (currentTab !== 'hadith') {
      tabHistoryRef.current = ['hadith'];
      setActiveTab('hadith');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }

    return false;
  }, []);

  // Sync mobile hardware/gesture Back button (popstate) with in-app navigation stack
  useEffect(() => {
    if (mustShowInstallGate) return;

    try {
      window.history.replaceState({ appRoot: true }, '');
      window.history.pushState({ appNav: true, tab: activeTabRef.current }, '');
    } catch {
      // ignore in restricted environments
    }

    const handlePopState = () => {
      const handled = triggerInAppBack();
      if (handled) {
        try {
          window.history.pushState({ appNav: true, tab: activeTabRef.current, ts: Date.now() }, '');
        } catch {
          // ignore
        }
        return;
      }

      // Already at root Home ('hadith'): protect against accidental single-tap app exit
      const now = Date.now();
      if (now - lastHomeBackPressRef.current < 2500) {
        setShowExitToast(false);
        return;
      }

      lastHomeBackPressRef.current = now;
      setShowExitToast(true);
      if (exitToastTimerRef.current) {
        window.clearTimeout(exitToastTimerRef.current);
      }
      exitToastTimerRef.current = window.setTimeout(() => {
        setShowExitToast(false);
      }, 2500);

      try {
        window.history.pushState({ appNav: true, tab: 'hadith', ts: now }, '');
      } catch {
        // ignore
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (exitToastTimerRef.current) {
        window.clearTimeout(exitToastTimerRef.current);
      }
    };
  }, [mustShowInstallGate, triggerInAppBack]);

  const handleBackFromSubView = () => {
    if (subViewBackHandlerRef.current && subViewBackHandlerRef.current()) {
      return;
    }
    if (activeTab === 'hadith' && activeLibraryBook !== null) {
      setActiveLibraryBook(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (activeTab === 'matrix' && canViewFolder('muawineen')) {
      navigateToTab('muawineen');
      return;
    }
    if (tabHistoryRef.current.length > 1) {
      const nextStack = tabHistoryRef.current.slice(0, -1);
      const prevTab = nextStack[nextStack.length - 1] || 'hadith';
      tabHistoryRef.current = nextStack;
      setActiveTab(prevTab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    tabHistoryRef.current = ['hadith'];
    setActiveTab('hadith');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isCheckingBoot) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white p-6 text-center">
        <Loader2 className="w-10 h-10 text-emerald-400 animate-spin mb-4" />
        <h2 className="text-xl font-bold font-arabic text-emerald-400 mb-1">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </h2>
        <p className="text-sm text-slate-300">
          {language === 'ur'
            ? 'ایپ تیار ہو رہی ہے...'
            : language === 'hi'
              ? 'ऐप तैयार हो रहा है...'
              : 'Loading application...'}
        </p>
      </div>
    );
  }

  // Non-blocking install screen for direct browser visitors (Play Store app & TWA bypass automatically)
  if (mustShowInstallGate) {
    return (
      <MandatoryInstallGate
        isInstallable={isInstallable}
        justInstalled={justInstalled}
        isIOS={isIOS}
        isAndroid={isAndroid}
        isInAppBrowser={isInAppBrowser}
        onInstall={install}
        onContinueInBrowser={continueInBrowser}
      />
    );
  }

  if (isUpdateRequired) {
    return (
      <div className="min-h-screen bg-slate-950">
        <MandatoryUpdateModal
          language={language}
          isUpdating={isUpdating}
          updateMessage={updateMessage}
          currentBuildId={currentBuildId}
          latestBuildId={latestBuildId}
          onUpdateNow={performUpdate}
        />
      </div>
    );
  }

  const renderRestrictedGate = () => (
    <div className="max-w-xl mx-auto rounded-3xl bg-slate-900 text-white border border-slate-800 p-8 text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center mx-auto">
        <Lock className="w-7 h-7" />
      </div>
      <h2 className="text-xl font-black">
        {language === 'ur'
          ? 'یہ حصہ صرف مجاز ایڈمن کے لیے ہے'
          : language === 'hi'
            ? 'यह भाग केवल अधिकृत एडमिन के लिए है'
            : 'Restricted Administrative Section'}
      </h2>
      <p className="text-sm text-slate-300 leading-relaxed">
        {language === 'ur'
          ? 'اس سیکشن تک رسائی کے لیے ایڈمن یا صدر اسناد درکار ہیں۔'
          : language === 'hi'
            ? 'इस सेक्शन के लिए एडमिन या सदर क्रेडेंशियल आवश्यक हैं।'
            : 'Admin or Sadar credentials are required for this section.'}
      </p>
    </div>
  );

  const renderActiveModule = () => {
    // ── PUBLIC CONTENT FOLDERS ──
    if (activeTab === 'hadith') {
      // Dedicated Full-Page Book View when any book/folder is opened
      if (activeLibraryBook !== null) {
        return (
          <HadithCollectionView
            activeBook={activeLibraryBook}
            onBackToHome={closeLibraryBook}
            registerBackHandler={registerSubViewBackHandler}
            onPushHistory={pushSubViewHistory}
          />
        );
      }

      // Main Home Page: Slim Clock Bar at Top -> Daily Hadith Masthead + 5-Book Showcase -> Quick Links
      return (
        <div className="space-y-6">
          <CustomizableIslamicClock slimBar />

          <LibraryHomeShowcase
            onOpenBook={openLibraryBook}
            onOpenCalendar={() => navigateToTab('calendar')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 no-print">
            <button
              type="button"
              onClick={() => navigateToTab('community_news')}
              className="min-h-[56px] px-4 py-3 rounded-2xl bg-white hover:bg-emerald-50/70 border border-slate-200 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Newspaper className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="text-sm font-black text-slate-900 block truncate">
                    {language === 'ur'
                      ? 'کمیونٹی پوسٹس اور اردو نیوز'
                      : language === 'hi'
                        ? 'कम्युनिटी पोस्ट्स व लाइव उर्दू न्यूज़'
                        : 'Community Posts & Urdu News'}
                  </span>
                  <span className="text-xs text-slate-500 block truncate">
                    {language === 'ur'
                      ? 'اپنے نام سے پوسٹر و پوسٹ شیئر کریں'
                      : language === 'hi'
                        ? 'फ़ोटो/पोस्टर शेयर करें और ताज़ा उर्दू ख़बरें पढ़ें'
                        : 'Share posters & read live Urdu journalism'}
                  </span>
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateToTab('shopping')}
              className="min-h-[56px] px-4 py-3 rounded-2xl bg-white hover:bg-emerald-50/70 border border-slate-200 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </span>
                <span className="min-w-0">
                  <span className="text-sm font-black text-slate-900 block truncate">
                    {language === 'ur'
                      ? 'شاپنگ اسٹور'
                      : language === 'hi'
                        ? 'शॉपिंग स्टोर (सीधा प्रवेश)'
                        : 'Shopping Store'}
                  </span>
                  <span className="text-xs text-slate-500 block truncate">
                    {language === 'ur'
                      ? 'بغیر لاگ ان کے آرڈر اور مصنوعات دیکھیں'
                      : language === 'hi'
                        ? 'बिना लॉगिन के उत्पाद देखें और ऑर्डर करें'
                        : 'Browse Islamic products & order directly'}
                  </span>
                </span>
              </span>
            </button>
          </div>
        </div>
      );
    }

    if (activeTab === 'calendar') {
      return <PrintableMasjidCalendar />;
    }

    if (activeTab === 'community_news') {
      return <CommunityNewsHubView onOpenShopping={() => navigateToTab('shopping')} />;
    }

    if (activeTab === 'lughat_translate') {
      return <GlobalTranslatorHub />;
    }

    if (activeTab === 'shopping') {
      return <ShoppingStoreView />;
    }

    if (activeTab === 'public_masjid') {
      return (
        <PublicMasjidInfoView
          onOpenLogin={() =>
            currentUser ? openModuleGate('all') : navigateToTab('login_more')
          }
        />
      );
    }

    if (activeTab === 'ctet') {
      return (
        <CtetUrduMockTestView
          registerBackHandler={registerSubViewBackHandler}
          onPushHistory={pushSubViewHistory}
        />
      );
    }

    // ── SEPARATE ISOLATED NEW ENTITY REGISTRATION VIEW ──
    if (activeTab === 'register_entity') {
      return (
        <EntityRegistrationView
          onBackToLogin={() => navigateToTab('login_more')}
          onRegistrationComplete={() => {
            pendingDashboardRedirectRef.current = true;
          }}
        />
      );
    }

    // ── DIRECT EMAIL & PASSWORD LOGIN / SIGNED-IN ACCOUNT OVERVIEW (ZERO 4-DIGIT PIN) ──
    if (activeTab === 'login_more') {
      if (!firebaseAuthReady) {
        return (
          <div className="max-w-md mx-auto rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-emerald-700 animate-spin mx-auto" />
            <p className="text-sm font-bold text-slate-700">
              {language === 'ur'
                ? 'اکاؤنٹ سیشن کی تصدیق جاری ہے...'
                : language === 'hi'
                  ? 'अकाउंट सत्र सत्यापित किया जा रहा है...'
                  : 'Verifying account session...'}
            </p>
          </div>
        );
      }

      if (!currentUser) {
        return (
          <MandatoryAuthGate
            onOpenEntityRegistration={() => setActiveTab('register_entity')}
            onLoginSuccess={() => {
              pendingDashboardRedirectRef.current = true;
            }}
          />
        );
      }

      return (
        <AccountDashboardOverview
          onSelectTab={handleSelectFolder}
          onOpenEntityRegistration={() => setActiveTab('register_entity')}
          onRequestOfficerUnlock={() => openModuleGate('all')}
          onLogout={() => void handleLogout()}
        />
      );
    }

    // ── FINANCIAL MODULES (Accessible Read-Only; Write Controls Gated by Module ID & Password) ──
    switch (activeTab) {
      case 'muawineen':
        return canViewFolder('muawineen') ? (
          <UnifiedFolderView
            folder="muawineen"
            onOpenEntryModal={(type, editTx) => handleOpenEntry('muawineen', type, editTx)}
            onOpenReceipt={handleOpenReceipt}
            onOpenMatrix={() => setActiveTab('matrix')}
          />
        ) : (
          renderRestrictedGate()
        );

      case 'madrasa_nizamia':
        return canViewFolder('madrasa_nizamia') ? (
          <UnifiedFolderView
            folder="madrasa_nizamia"
            onOpenEntryModal={(type, editTx) => handleOpenEntry('madrasa_nizamia', type, editTx)}
            onOpenReceipt={handleOpenReceipt}
          />
        ) : (
          renderRestrictedGate()
        );

      case 'matrix':
        return canViewFolder('muawineen') ? (
          <MonthlyMatrixView
            onQuickCollect={handleQuickCollectFromMatrix}
            onOpenReceipt={handleOpenReceipt}
          />
        ) : (
          renderRestrictedGate()
        );

      case 'meeting':
        return currentUser ? (
          <VideoMeetingView autoJoinNonce={autoJoinNonce} />
        ) : (
          <MandatoryAuthGate
            onOpenEntityRegistration={() => setActiveTab('register_entity')}
            onLoginSuccess={() => {
              pendingDashboardRedirectRef.current = true;
            }}
          />
        );

      case 'app_settings':
        return (
          <SettingsFolderView
            onSelectTab={(tab) => handleSelectFolder(tab)}
            onOpenSadar={() => {
              setSadarInitialTab('credentials');
              setIsSadarModalOpen(true);
            }}
            onOpenSadarAccounts={() => {
              setSadarInitialTab('accounts');
              setIsSadarModalOpen(true);
            }}
            onOpenSadarLiveUsers={() => {
              setSadarInitialTab('live_users');
              setIsSadarModalOpen(true);
            }}
            onOpenExport={() => {
              if (canEditFolder('jama_masjid') || canEditFolder('muawineen') || canEditFolder('madrasa_nizamia')) {
                setIsExportModalOpen(true);
              } else {
                openModuleGate('all', () => setIsExportModalOpen(true));
              }
            }}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
            onGoToLogin={handleGoToAccountTab}
          />
        );

      case 'admin_portal':
        return (
          <AdminMasterPortalView
            onSelectTab={(tab) => handleSelectFolder(tab)}
            onOpenSadar={() => {
              setSadarInitialTab('credentials');
              setIsSadarModalOpen(true);
            }}
            onOpenSadarAccounts={() => {
              setSadarInitialTab('accounts');
              setIsSadarModalOpen(true);
            }}
            onOpenSadarLiveUsers={() => {
              setSadarInitialTab('live_users');
              setIsSadarModalOpen(true);
            }}
            onOpenExport={() => setIsExportModalOpen(true)}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
          />
        );

      case 'settings':
        return isDeveloper ? <SettingsView /> : renderRestrictedGate();

      case 'jama_masjid':
      default:
        return (
          <UnifiedFolderView
            folder="jama_masjid"
            onOpenEntryModal={(type, editTx) => handleOpenEntry('jama_masjid', type, editTx)}
            onOpenReceipt={handleOpenReceipt}
          />
        );
    }
  };

  return (
    <PrayerAlertProvider>
      <div
        className={`min-h-screen max-w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col antialiased selection:bg-emerald-500 selection:text-white ${
          language === 'ur' ? 'font-nastaleeq' : 'font-sans'
        }`}
      >
        {mapsQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm no-print">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <OfflineIndicator />

        {/* Sleek Top App Bar with Universal Back/Cancel Button on Non-Home Folders & Dedicated Book Pages */}
        <Header
          activeTab={activeTab}
          showBackButton={activeTab !== 'hadith' || activeLibraryBook !== null}
          onBackFromSubView={handleBackFromSubView}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onOpenModuleUnlock={(folder) => openModuleGate(folder || 'all')}
        />

        {/* Top-Right RTL Kashkol-e-Urdu Slide-Over Navigation Drawer (mounted when opened) */}
        {isDrawerOpen && (
          <Suspense fallback={null}>
            <KashkolNavDrawer
              isOpen={isDrawerOpen}
              onClose={() => setIsDrawerOpen(false)}
              activeTab={activeTab}
              onSelectTab={handleSelectFolder}
              onOpenModuleUnlock={(folder) => openModuleGate(folder || 'all')}
              onOpenEntityRegistration={() => setActiveTab('register_entity')}
              onOpenSadarPortal={(tab) => {
                ensureLedgerSubscribed();
                setSadarInitialTab(tab || 'credentials');
                setIsSadarModalOpen(true);
              }}
              onOpenFeedback={() => setIsFeedbackModalOpen(true)}
              onLogout={() => void handleLogout()}
            />
          </Suspense>
        )}

        {/* Global Live Video Meeting Incoming Call Ring Banner & Overlay */}
        {hasFinancialAccess && (
          <div className="no-print">
            <Suspense fallback={null}>
              <LiveMeetingBanner
                hidden={activeTab === 'meeting'}
                onJoinClick={() => {
                  setAutoJoinNonce((n) => n + 1);
                  setActiveTab('meeting');
                }}
              />
            </Suspense>
          </div>
        )}

        {/* Compact Now-Playing Bar for 15-Min Pre-Namaz Urdu Fazilat Alerts */}
        <div className="no-print">
          <NamazNowPlayingBar />
        </div>

        {/* Active Module Viewport */}
        <main
          className={`flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 ${
            activeTab === 'hadith' && activeLibraryBook === null ? 'pb-36' : 'pb-16'
          }`}
        >
          {hasFinancialAccess &&
            activeLibraryBook === null &&
            activeTab !== 'app_settings' &&
            activeTab !== 'calendar' &&
            activeTab !== 'ctet' && (
              <div className="mb-4 no-print">
                <Suspense fallback={null}>
                  <HomeAnnouncementsBanner />
                </Suspense>
              </div>
            )}
          <LazyChunkErrorBoundary
            language={language}
            resetKey={`${activeTab}:${activeLibraryBook ?? 'home'}`}
          >
            <Suspense
              fallback={
                <div className="min-h-[42vh] flex flex-col items-center justify-center gap-3 text-center py-12">
                  <Loader2 className="w-7 h-7 text-emerald-700 animate-spin" />
                  <p className="text-xs sm:text-sm font-bold text-slate-600">
                    {language === 'ur'
                      ? 'فولڈر کھل رہا ہے...'
                      : language === 'hi'
                        ? 'फ़ोल्डर खुल रहा है...'
                        : 'Loading section...'}
                  </p>
                </div>
              }
            >
              {renderActiveModule()}
            </Suspense>
          </LazyChunkErrorBoundary>
        </main>

        {/* Bottom Navigation Bar + Instant AI Bar Directly Above All 8 Folders */}
        {activeTab === 'hadith' && activeLibraryBook === null ? (
          <BottomFolderNav
            activeTab={activeTab}
            onSelectTab={handleSelectFolder}
            onLogout={() => void handleLogout()}
            onOpenAi={openInstantAi}
          />
        ) : (
          <button
            type="button"
            onClick={() => openInstantAi()}
            aria-label="Open All-in-One Instant AI"
            className="fixed bottom-4 right-4 z-40 h-11 px-3.5 rounded-2xl bg-emerald-900 hover:bg-emerald-950 active:scale-95 text-white shadow-lg border border-amber-300/35 flex items-center gap-1.5 transition-all cursor-pointer no-print"
          >
            <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-xs font-extrabold tracking-tight">AI</span>
          </button>
        )}

        {/* All-in-One Instant AI Sheet (Live Streaming Text, Voice Mic & Photo Q&A) */}
        <InstantAiSheet
          isOpen={isAiSheetOpen}
          onClose={() => setIsAiSheetOpen(false)}
          launchRequest={aiLaunchRequest}
        />

        {/* Global Module ID & Password Permission Gate (mounted strictly when open) */}
        {isModuleGateOpen && (
          <Suspense fallback={null}>
            <KhazanchiLoginModal
              isOpen={isModuleGateOpen}
              folder={moduleGateFolder}
              isFirstLoginPrompt={moduleGateIsFirstLogin}
              onClose={() => {
                setIsModuleGateOpen(false);
                setPendingAfterUnlock(null);
              }}
              onSuccess={() => {
                const cb = pendingAfterUnlock;
                setPendingAfterUnlock(null);
                if (cb) {
                  cb();
                } else if (moduleGateIsFirstLogin) {
                  setActiveTab(getDefaultAuthorizedTab());
                }
              }}
            />
          </Suspense>
        )}

        {/* Financial Entry Modal (Strictly gated to assigned module / Sadar / Admin, mounted when open) */}
        {isEntryModalOpen && canEditFolder(entryModalFolder) && (
          <Suspense fallback={null}>
            <SimpleEntryModal
              isOpen={isEntryModalOpen}
              onClose={() => setIsEntryModalOpen(false)}
              folder={entryModalFolder}
              initialType={entryModalType}
              entryToEdit={entryToEdit}
              onSuccess={handleEntrySuccess}
            />
          </Suspense>
        )}

        {/* Printable Receipt & Voucher Modal (mounted when a receipt is selected) */}
        {activeReceiptTx && (
          <Suspense fallback={null}>
            <ReceiptModal
              transaction={activeReceiptTx}
              onClose={() => setActiveReceiptTx(null)}
            />
          </Suspense>
        )}

        {/* Sadar/Admin Master Security & Credential Manager Modal */}
        {isSadarModalOpen && (
          <Suspense fallback={null}>
            <SadarSecurityModal
              isOpen={isSadarModalOpen}
              onClose={() => setIsSadarModalOpen(false)}
              initialEditorTab={sadarInitialTab}
            />
          </Suspense>
        )}

        {/* Data Export Modal (pulls heavy PDF libraries strictly on demand when open) */}
        {isExportModalOpen && (canManageCredentials || !isMemberReadOnly) && (
          <Suspense fallback={null}>
            <DataExportModal
              isOpen={isExportModalOpen}
              onClose={() => setIsExportModalOpen(false)}
              transactions={transactions}
              folder={
                activeTab === 'madrasa_nizamia'
                  ? 'madrasa_nizamia'
                  : activeTab === 'muawineen'
                    ? 'muawineen'
                    : 'jama_masjid'
              }
              language={language}
              formatMoney={formatMoney}
            />
          </Suspense>
        )}

        {/* Community & User Feedback Modal */}
        {isFeedbackModalOpen && (
          <Suspense fallback={null}>
            <FeedbackModal
              isOpen={isFeedbackModalOpen}
              onClose={() => setIsFeedbackModalOpen(false)}
            />
          </Suspense>
        )}

        {/* Admin-Only Namaz Alert & Timing Settings Modal */}
        {isDeveloper && (
          <Suspense fallback={null}>
            <NamazAlertSettingsModal />
          </Suspense>
        )}

        {/* First-open-only Call Alert permission prompt (only inside installed app for signed-in accounting users) */}
        {hasFinancialAccess && (
          <Suspense fallback={null}>
            <FirstOpenCallPermissionModal isInstalledApp={isInstalled} />
          </Suspense>
        )}

        {/* One-time dismissible Notification Prompt (shown ONLY after app is downloaded/installed) */}
        <StartupPermissionPrompt isInstalledApp={isInstalled} />

        {/* Subtle Mobile Back-Again-To-Exit Toast (shown only when pressing Back on root Home tab) */}
        {showExitToast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg whitespace-nowrap no-print"
          >
            {language === 'ur'
              ? 'ایپ بند کرنے کے لیے دوبارہ بیک دبائیں'
              : language === 'hi'
                ? 'ऐप से बाहर निकलने के लिए दोबारा बैक दबाएँ'
                : 'Press Back again to exit app'}
          </div>
        )}
      </div>
    </PrayerAlertProvider>
  );
};

export default App;
