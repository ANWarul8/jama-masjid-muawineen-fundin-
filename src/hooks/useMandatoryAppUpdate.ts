import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export const ACCEPTED_UPDATE_NONCE_KEY = 'hisab_accepted_force_update_nonce';
const RELOADED_FOR_BUILD_KEY = 'hisab_reloaded_for_build';
const AUTO_RELOAD_TS_KEY = 'hisab_auto_upd_ts';
const PRESERVED_CACHE_NAMES = new Set<string>(['namaz-fazilat-audio-v3-ur']);

export function markUpdateNonceAcceptedLocally(nonce: string) {
  try {
    if (nonce) {
      localStorage.setItem(ACCEPTED_UPDATE_NONCE_KEY, nonce);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

interface UseMandatoryAppUpdateOptions {
  remoteUpdateNonce?: string;
  remoteUpdateMessage?: string;
  settingsLoaded: boolean;
}

interface VersionPayload {
  buildId?: string;
  updatedAt?: string;
}

export function useMandatoryAppUpdate({
  remoteUpdateNonce,
  remoteUpdateMessage,
  settingsLoaded,
}: UseMandatoryAppUpdateOptions) {
  const isProdMode = import.meta.env.PROD;

  const currentBuildId =
    import.meta.env.VITE_APP_BUILD_ID ||
    (typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev');

  // Never block initial Home screen paint behind a network spinner; verify updates quietly in the background
  const [isCheckingBoot, setIsCheckingBoot] = useState<boolean>(false);
  const [swUpdateReady, setSwUpdateReady] = useState<boolean>(false);
  const [buildMismatch, setBuildMismatch] = useState<boolean>(false);
  const [latestBuildId, setLatestBuildId] = useState<string | null>(null);
  const [remoteUpdateRequired, setRemoteUpdateRequired] = useState<boolean>(false);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const updateSwFnRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const isUpdatingRef = useRef<boolean>(false);

  // Clean cache-busting query param from URL after an update reload
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('_upd')) {
        url.searchParams.delete('_upd');
        const cleaned = `${url.pathname}${url.search}${url.hash}`;
        window.history.replaceState({}, document.title, cleaned || '/');
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  // Once we are actually running a build matching our last reload marker, clear the loop guard
  useEffect(() => {
    if (!isProdMode) return;
    try {
      const marker = sessionStorage.getItem(RELOADED_FOR_BUILD_KEY);
      if (marker && marker === currentBuildId) {
        sessionStorage.removeItem(RELOADED_FOR_BUILD_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [isProdMode, currentBuildId]);

  // Fetch server version JSON bypassing all caches across both /version.json and /api/version
  const fetchVersionEndpoint = useCallback(
    async (
      endpoint: string,
      timeoutMs: number
    ): Promise<{ reached: boolean; mismatch: boolean; buildId?: string }> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

      try {
        const res = await fetch(`${endpoint}?t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'same-origin',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
          },
          signal: controller.signal,
        });

        window.clearTimeout(timeoutId);

        if (!res.ok) return { reached: false, mismatch: false };
        const text = await res.text();
        if (!text || text.trimStart().startsWith('<')) {
          return { reached: false, mismatch: false };
        }

        const data = JSON.parse(text) as VersionPayload;
        if (!data?.buildId) {
          return { reached: false, mismatch: false };
        }

        if (data.buildId !== currentBuildId) {
          setLatestBuildId(data.buildId);
          setBuildMismatch(true);
          return { reached: true, mismatch: true, buildId: data.buildId };
        }

        // Server matches currently executing bundle: clear any stale waiting flags
        setBuildMismatch(false);
        setSwUpdateReady(false);
        return { reached: true, mismatch: false, buildId: data.buildId };
      } catch {
        window.clearTimeout(timeoutId);
        return { reached: false, mismatch: false };
      }
    },
    [currentBuildId]
  );

  const checkServerVersion = useCallback(
    async (timeoutMs = 8000): Promise<{ reached: boolean; mismatch: boolean; buildId?: string }> => {
      if (!isProdMode) {
        return { reached: true, mismatch: false };
      }
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { reached: false, mismatch: false };
      }

      const primary = await fetchVersionEndpoint('/version.json', timeoutMs);
      if (primary.reached) return primary;

      // Fallback to /api/version in case an older SW or proxy intercepted /version.json
      return fetchVersionEndpoint('/api/version', timeoutMs);
    },
    [isProdMode, fetchVersionEndpoint]
  );

  // Register a single Service Worker lifecycle without duplicate registration or unregister loops
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Wait-to-reload only in Published builds; in Preview mode just keep SW passive
    const watchRegistration = (registration: ServiceWorkerRegistration) => {
      swRegRef.current = registration;

      if (!isProdMode) return;

      // Check server version whenever a waiting or newly installed worker shows up,
      // instead of blindly showing the update modal if currentBuildId is already up to date.
      const verifyBeforeFlaggingSwUpdate = async () => {
        if (isUpdatingRef.current) return;
        const result = await checkServerVersion(6000);
        if (result.mismatch) {
          setSwUpdateReady(true);
        }
      };

      if (registration.waiting) {
        void verifyBeforeFlaggingSwUpdate();
      }

      const watchWorker = (worker: ServiceWorker | null) => {
        if (!worker) return;
        worker.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            void verifyBeforeFlaggingSwUpdate();
          }
        });
      };

      if (registration.installing) {
        watchWorker(registration.installing);
      }

      registration.addEventListener('updatefound', () => {
        watchWorker(registration.installing);
      });

      if (navigator.onLine) {
        registration.update().catch(() => {});
      }
    };

    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          if (!isProdMode) return;
          void checkServerVersion(6000).then((result) => {
            if (result.mismatch) {
              setSwUpdateReady(true);
            }
          });
        },
        onRegisteredSW(_swUrl, registration) {
          if (registration) {
            watchRegistration(registration);
          }
        },
        onRegisterError() {
          // Non-fatal in preview/restricted iframes
        },
      });
      updateSwFnRef.current = updateSW;
    } catch {
      // Ignore registration error when SW is unsupported
    }

    navigator.serviceWorker
      .getRegistration()
      .then((existingReg) => {
        if (existingReg) {
          watchRegistration(existingReg);
        }
      })
      .catch(() => {});
  }, [isProdMode, checkServerVersion]);

  // Boot Gate + Active Foreground / Mobile Resume Polling (Published PROD only)
  useEffect(() => {
    if (!isProdMode) {
      setIsCheckingBoot(false);
      return;
    }

    let mounted = true;
    const retryTimers: number[] = [];

    const runBootCheck = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (mounted) setIsCheckingBoot(false);
        return;
      }

      const firstAttempt = await checkServerVersion(5000);
      if (swRegRef.current && navigator.onLine) {
        swRegRef.current.update().catch(() => {});
      }

      if (mounted) {
        setIsCheckingBoot(false);
      }

      if (!firstAttempt.reached && mounted) {
        for (const delay of [4000, 12000]) {
          const timerId = window.setTimeout(async () => {
            if (!mounted || !navigator.onLine) return;
            await checkServerVersion(10000);
            if (swRegRef.current) {
              swRegRef.current.update().catch(() => {});
            }
          }, delay);
          retryTimers.push(timerId);
        }
      }
    };

    // Start version check shortly after first paint so it never delays UI startup
    const bootDelayTimer = window.setTimeout(() => {
      if (mounted) void runBootCheck();
    }, 600);
    retryTimers.push(bootDelayTimer);

    let lastActiveCheckAt = 0;
    const triggerActiveCheck = () => {
      if (!navigator.onLine) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const now = Date.now();
      // Throttle foreground/focus/pageshow bursts so rapid switches never trigger duplicate fetches
      if (now - lastActiveCheckAt < 45_000) return;
      lastActiveCheckAt = now;
      void checkServerVersion(8000);
      if (swRegRef.current) {
        swRegRef.current.update().catch(() => {});
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerActiveCheck();
      }
    };

    window.addEventListener('focus', triggerActiveCheck);
    window.addEventListener('online', triggerActiveCheck);
    window.addEventListener('pageshow', triggerActiveCheck);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Jittered 5–6 minute interval avoids 100-user synchronized polling spikes
    const jitteredIntervalMs = 300_000 + Math.floor(Math.random() * 60_000);
    const intervalId = window.setInterval(triggerActiveCheck, jitteredIntervalMs);

    return () => {
      mounted = false;
      retryTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('focus', triggerActiveCheck);
      window.removeEventListener('online', triggerActiveCheck);
      window.removeEventListener('pageshow', triggerActiveCheck);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [isProdMode, checkServerVersion]);

  // Real-time Firestore remote force-update broadcast monitor (Published PROD only)
  useEffect(() => {
    if (!isProdMode || !settingsLoaded || !remoteUpdateNonce) return;

    try {
      const accepted = localStorage.getItem(ACCEPTED_UPDATE_NONCE_KEY);
      if (!accepted) {
        // First time seeing any remote update nonce on this session -> initialize baseline cleanly
        localStorage.setItem(ACCEPTED_UPDATE_NONCE_KEY, remoteUpdateNonce);
        return;
      }
      if (accepted !== remoteUpdateNonce) {
        setRemoteUpdateRequired(true);
      } else {
        setRemoteUpdateRequired(false);
      }
    } catch {
      // Ignore storage error
    }
  }, [isProdMode, settingsLoaded, remoteUpdateNonce]);

  const performUpdate = useCallback(async () => {
    if (isUpdating || isUpdatingRef.current) return;
    isUpdatingRef.current = true;
    setIsUpdating(true);

    try {
      const targetBuild = latestBuildId || currentBuildId;
      try {
        sessionStorage.setItem(AUTO_RELOAD_TS_KEY, String(Date.now()));
        if (targetBuild) {
          sessionStorage.setItem(RELOADED_FOR_BUILD_KEY, targetBuild);
        }
      } catch {
        // Ignore sessionStorage restriction errors
      }

      if (remoteUpdateNonce) {
        markUpdateNonceAcceptedLocally(remoteUpdateNonce);
      }
      setRemoteUpdateRequired(false);

      // Activate waiting SW cleanly WITHOUT unregistering (unregistering caused fresh reinstall loops)
      if (swRegRef.current?.waiting) {
        try {
          swRegRef.current.waiting.postMessage({ type: 'SKIP_WAITING' });
        } catch {
          // Ignore postMessage failure
        }
      }

      if (updateSwFnRef.current) {
        try {
          await Promise.race([
            updateSwFnRef.current(false),
            new Promise((r) => setTimeout(r, 800)),
          ]);
        } catch {
          // Continue cache purge & single clean reload
        }
      }

      // Clear stale Workbox/HTML caches while preserving offline Namaz Urdu voice clips
      if ('caches' in window) {
        try {
          const cacheKeys = await caches.keys();
          await Promise.all(
            cacheKeys
              .filter((key) => !PRESERVED_CACHE_NAMES.has(key))
              .map((key) => caches.delete(key))
          );
        } catch {
          // Ignore cache deletion error
        }
      }
    } finally {
      try {
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set('_upd', String(Date.now()));
        window.location.replace(nextUrl.toString());
      } catch {
        window.location.reload();
      }
    }
  }, [isUpdating, remoteUpdateNonce, latestBuildId, currentBuildId]);

  // Never show mandatory update blocker in Preview mode (DEV)
  const isUpdateRequired = isProdMode && (buildMismatch || swUpdateReady || remoteUpdateRequired);

  // Auto-reload cleanly ONCE when a new Published build is detected, never loop on the same target build
  useEffect(() => {
    if (!isProdMode || !isUpdateRequired || isUpdating || isUpdatingRef.current) return;

    let canAutoReload = true;
    try {
      const lastAutoTs = Number(sessionStorage.getItem(AUTO_RELOAD_TS_KEY) || '0');
      const reloadedForBuild = sessionStorage.getItem(RELOADED_FOR_BUILD_KEY);
      if (lastAutoTs && Date.now() - lastAutoTs < 30000) {
        canAutoReload = false;
      }
      if (reloadedForBuild && latestBuildId && reloadedForBuild === latestBuildId) {
        // Already reloaded once for this exact server build; do not enter an automatic reload loop
        canAutoReload = false;
      }
    } catch {
      // Ignore storage error
    }

    if (!canAutoReload) return;

    const timer = window.setTimeout(() => {
      void performUpdate();
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [isProdMode, isUpdateRequired, isUpdating, latestBuildId, performUpdate]);

  const updateSource: 'build' | 'sw' | 'remote' | null = !isProdMode
    ? null
    : buildMismatch
      ? 'build'
      : swUpdateReady
        ? 'sw'
        : remoteUpdateRequired
          ? 'remote'
          : null;

  return {
    isCheckingBoot,
    isUpdateRequired,
    updateSource,
    isUpdating,
    currentBuildId,
    latestBuildId,
    updateMessage: remoteUpdateMessage,
    performUpdate,
  };
}
