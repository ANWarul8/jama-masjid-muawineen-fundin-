import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useMosque } from './MosqueContext';
import {
  useAutoLocation,
  type GeolocationPermissionState,
  type LocationErrorCode,
} from '../hooks/useAutoLocation';
import {
  SadarLivePresenceState,
  useSadarLivePresence,
  useUserPresenceHeartbeat,
} from '../hooks/useUserPresence';
import {
  calculatePrayerTimes,
  Coordinates,
  DEFAULT_PRAYER_OFFSETS,
  fetchVerifiedDailyPrayerTimes,
  getCachedVerifiedTimings,
  NamazAlertKey,
  ObligatoryPrayerEntry,
  PrayerKey,
  PrayerTimeOffsets,
  PrayerTimesResult,
  VerifiedDailyTimings,
} from '../lib/prayerTimes';
import {
  getPrayerFazilat,
  speakPrayerFazilat,
  stopPrayerVoice,
  unlockPrayerAudio,
  VoicePlaybackStatus,
  warmAllPrayerVoicesForToday,
} from '../lib/prayerFazilat';
import { NamazAlertCloudConfig } from '../types';
import {
  ensureWebPushSubscriptionDetailed,
  getActiveSwRegistration,
  getPushRegistrationStatus,
  isIosBrowserNotStandalone,
  isNativeAndroidApkBridgeAvailable,
  isRunningInIframe,
  markNamazSentInSw,
  NamazScheduleSyncItem,
  PushErrorCode,
  PushSubscriptionState,
  sendTestNamazPushToThisDevice,
  sendTestWebPushToThisDevice,
  syncNamazScheduleToServer,
  unlockCallRingAudio,
  unsubscribeWebPush,
} from '../lib/callAlerts';

export interface QuietHoursConfig {
  enabled: boolean;
  start: string; // "HH:mm"
  end: string;   // "HH:mm"
}

export interface NamazAlertPrefs {
  enabled: boolean;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  muteUntil: number | null;
  quietHours: QuietHoursConfig;
}

export interface ActiveNamazAlert {
  id: string;
  key: NamazAlertKey;
  nameUrdu: string;
  nameHindi: string;
  nameEnglish: string;
  prayerTimeStr: string;
  remainingMinutes: number;
  locationName: string;
  highlightQuote: string;
  fazilatMessage: string;
  isTest?: boolean;
  triggeredAt: number;
}

export type SilenceReason =
  | 'disabled'
  | 'muted'
  | 'quiet_hours'
  | 'user_silent'
  | 'namaz_window'
  | null;

export type NamazSilentDurationMin = 15 | 20 | 30;

export interface AutoSilentNamazConfig {
  enabled: boolean;
  durationMin: NamazSilentDurationMin;
}

const PREFS_STORAGE_KEY = 'mosque_namaz_alert_prefs';
const OFFSETS_STORAGE_KEY = 'mosque_prayer_time_offsets';
const SENT_LOG_STORAGE_KEY = 'mosque_sent_namaz_alerts';
const USER_SILENT_STORAGE_KEY = 'mosque_user_personal_silent_v1';
const AUTO_SILENT_NAMAZ_KEY = 'mosque_namaz_auto_silent_v1';
const LEAD_MINUTES = 0;

function loadPrayerOffsets(): PrayerTimeOffsets {
  try {
    const raw = localStorage.getItem(OFFSETS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        fajr: Number(parsed.fajr) || 0,
        sunrise: Number(parsed.sunrise) || 0,
        dhuhr: Number(parsed.dhuhr) || 0,
        asr: Number(parsed.asr) || 0,
        maghrib: Number(parsed.maghrib) || 0,
        isha: Number(parsed.isha) || 0,
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_PRAYER_OFFSETS };
}

const DEFAULT_PREFS: NamazAlertPrefs = {
  enabled: true,
  soundEnabled: true,
  voiceEnabled: true,
  muteUntil: null,
  quietHours: {
    enabled: false,
    start: '10:00',
    end: '13:00',
  },
};

function loadAlertPrefs(): NamazAlertPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        voiceEnabled: typeof parsed.voiceEnabled === 'boolean' ? parsed.voiceEnabled : true,
        muteUntil: typeof parsed.muteUntil === 'number' ? parsed.muteUntil : null,
        quietHours: {
          enabled: Boolean(parsed.quietHours?.enabled),
          start: typeof parsed.quietHours?.start === 'string' ? parsed.quietHours.start : '10:00',
          end: typeof parsed.quietHours?.end === 'string' ? parsed.quietHours.end : '13:00',
        },
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return DEFAULT_PREFS;
}

function saveAlertPrefs(prefs: NamazAlertPrefs) {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

function loadUserSilentMode(): boolean {
  try {
    return localStorage.getItem(USER_SILENT_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadAutoSilentNamazConfig(): AutoSilentNamazConfig {
  try {
    const raw = localStorage.getItem(AUTO_SILENT_NAMAZ_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AutoSilentNamazConfig>;
      const dur = parsed.durationMin;
      const validDur: NamazSilentDurationMin = dur === 15 || dur === 20 || dur === 30 ? dur : 20;
      return {
        enabled: Boolean(parsed.enabled),
        durationMin: validDur,
      };
    }
  } catch {
    // ignore
  }
  return { enabled: false, durationMin: 20 };
}

function parseMinutesFromHHMM(hhmm: string): number {
  const parts = hhmm.split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function isTimeInQuietHours(now: Date, quietHours: QuietHoursConfig): boolean {
  if (!quietHours.enabled) return false;
  const startMin = parseMinutesFromHHMM(quietHours.start);
  const endMin = parseMinutesFromHHMM(quietHours.end);
  if (startMin === endMin) return false;

  const currentMin = now.getHours() * 60 + now.getMinutes();
  if (startMin < endMin) {
    return currentMin >= startMin && currentMin < endMin;
  }
  return currentMin >= startMin || currentMin < endMin;
}

function getLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadSentLog(): Record<string, number> {
  try {
    const raw = localStorage.getItem(SENT_LOG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, number>;
      const cutoff = Date.now() - 3 * 24 * 60 * 60 * 1000;
      const pruned: Record<string, number> = {};
      for (const [k, ts] of Object.entries(parsed)) {
        if (typeof ts === 'number' && ts > cutoff) {
          pruned[k] = ts;
        }
      }
      return pruned;
    }
  } catch {
    // ignore
  }
  return {};
}

function markAlertSent(logKey: string) {
  try {
    const log = loadSentLog();
    log[logKey] = Date.now();
    localStorage.setItem(SENT_LOG_STORAGE_KEY, JSON.stringify(log));
  } catch {
    // ignore
  }
}

function playSoftPrayerChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.8);
    });

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1800);
  } catch {
    // Ignore autoplay blocks prior to user interaction
  }
}

interface PrayerAlertContextValue {
  coords: Coordinates;
  locating: boolean;
  locationError: LocationErrorCode;
  locationPermissionState: GeolocationPermissionState;
  refreshLocation: () => void;
  setManualLocation: (next: Omit<Coordinates, 'source' | 'updatedAt'>) => void;
  resetToLiveGps: () => void;
  prayerData: PrayerTimesResult;
  leadMinutes: number;

  prayerOffsets: PrayerTimeOffsets;
  updatePrayerOffset: (key: PrayerKey, deltaMinutes: number) => void;
  resetPrayerOffsets: () => void;

  alertPrefs: NamazAlertPrefs;
  updatePrefs: (partial: Partial<NamazAlertPrefs>) => void;
  updateQuietHours: (partial: Partial<QuietHoursConfig>) => void;
  muteForHours: (hours: number) => void;
  muteUntilTomorrow: () => void;
  clearTemporaryMute: () => void;

  // Personal Silent / Vibrate guard available to all users
  userSilentMode: boolean;
  setUserSilentMode: (silent: boolean) => void;
  toggleUserSilentMode: () => void;

  // Auto-Silent Phone During Namaz feature
  autoSilentDuringNamaz: boolean;
  autoSilentDurationMin: NamazSilentDurationMin;
  setAutoSilentDuringNamaz: (enabled: boolean) => void;
  setAutoSilentDurationMin: (minutes: NamazSilentDurationMin) => void;
  isInNamazSilentWindow: boolean;
  activeSilentPrayerName: string | null;

  isMutedTemporarily: boolean;
  isQuietHoursActive: boolean;
  isSilencedNow: boolean;
  silenceReason: SilenceReason;

  notificationPermission: NotificationPermission | 'unsupported';
  pushSupported: boolean;
  pushSubscribed: boolean;
  pushState: PushSubscriptionState;
  pushErrorCode: PushErrorCode | null;
  pushErrorDetail: string | null;
  scheduledPrayerCount: number;
  nextScheduledPrayerMs: number | null;
  isNativeAndroidApk: boolean;
  backgroundScheduleSyncedAt: number | null;
  refreshPushStatus: () => Promise<void>;
  requestNotificationPermission: () => Promise<NotificationPermission | 'unsupported'>;
  enableAllUserAlerts: () => Promise<NotificationPermission | 'unsupported'>;
  disableBackgroundPush: () => Promise<boolean>;
  repairPushSubscription: () => Promise<boolean>;
  sendTestNamazBackgroundPush: (
    prayerKey?: NamazAlertKey,
    delaySeconds?: number
  ) => Promise<{ ok: boolean; error?: string; scheduled?: boolean; delaySeconds?: number; fireAtMs?: number }>;
  sendTestCallBackgroundPush: () => Promise<{ ok: boolean; error?: string }>;

  activeAlertBanner: ActiveNamazAlert | null;
  voiceStatus: VoicePlaybackStatus;
  dismissBanner: () => void;
  replayBannerVoice: () => void;
  triggerTestAlert: (prayerKey?: NamazAlertKey) => void;

  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;

  // Sadar-only live user & location analytics
  livePresence: SadarLivePresenceState;
}

const PrayerAlertContext = createContext<PrayerAlertContextValue | undefined>(undefined);

export const PrayerAlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, settings, updateSettings, isAdminRole } = useMosque();
  const {
    coords,
    locating,
    locationError,
    permissionState: locationPermissionState,
    refreshLocation,
    setManualLocation,
    resetToLiveGps,
  } = useAutoLocation(language);

  // Track anonymous user presence & resolved village/city locality in Firestore
  useUserPresenceHeartbeat(coords, language);
  const livePresence = useSadarLivePresence(isAdminRole);

  const [prayerOffsets, setPrayerOffsets] = useState<PrayerTimeOffsets>(loadPrayerOffsets);
  const [verifiedTimes, setVerifiedTimes] = useState<VerifiedDailyTimings | null>(() =>
    getCachedVerifiedTimings(new Date(), coords)
  );
  const [prayerData, setPrayerData] = useState<PrayerTimesResult>(() =>
    calculatePrayerTimes(
      new Date(),
      coords,
      loadPrayerOffsets(),
      getCachedVerifiedTimings(new Date(), coords)
    )
  );
  const [alertPrefs, setAlertPrefs] = useState<NamazAlertPrefs>(loadAlertPrefs);
  const [userSilentMode, setUserSilentModeState] = useState<boolean>(loadUserSilentMode);
  const [autoSilentConfig, setAutoSilentConfig] = useState<AutoSilentNamazConfig>(
    loadAutoSilentNamazConfig
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [activeAlertBanner, setActiveAlertBanner] = useState<ActiveNamazAlert | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<VoicePlaybackStatus>('idle');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [pushSupported, setPushSupported] = useState<boolean>(true);
  const [pushSubscribed, setPushSubscribed] = useState<boolean>(false);
  const [pushState, setPushState] = useState<PushSubscriptionState>('checking');
  const [pushErrorCode, setPushErrorCode] = useState<PushErrorCode | null>(null);
  const [pushErrorDetail, setPushErrorDetail] = useState<string | null>(null);
  const [scheduledPrayerCount, setScheduledPrayerCount] = useState<number>(0);
  const [nextScheduledPrayerMs, setNextScheduledPrayerMs] = useState<number | null>(null);
  const [backgroundScheduleSyncedAt, setBackgroundScheduleSyncedAt] = useState<number | null>(null);
  const isNativeAndroidApk = isNativeAndroidApkBridgeAvailable();

  const languageRef = useRef(language);
  const coordsRef = useRef(coords);
  const prayerOffsetsRef = useRef(prayerOffsets);
  const verifiedTimesRef = useRef(verifiedTimes);
  const alertPrefsRef = useRef(alertPrefs);
  const userSilentRef = useRef(userSilentMode);
  const isSadarRef = useRef(isAdminRole);

  useEffect(() => {
    const unlockOnce = () => {
      unlockPrayerAudio();
      unlockCallRingAudio();
    };
    window.addEventListener('pointerdown', unlockOnce, { capture: true, passive: true, once: true });
    window.addEventListener('touchstart', unlockOnce, { capture: true, passive: true, once: true });
    window.addEventListener('keydown', unlockOnce, { capture: true, passive: true, once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnce, { capture: true });
      window.removeEventListener('touchstart', unlockOnce, { capture: true });
      window.removeEventListener('keydown', unlockOnce, { capture: true });
      stopPrayerVoice();
    };
  }, []);

  useEffect(() => {
    isSadarRef.current = isAdminRole;
    if (!isAdminRole && isSettingsOpen) {
      setIsSettingsOpen(false);
    }
  }, [isAdminRole, isSettingsOpen]);

  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    coordsRef.current = coords;
  }, [coords]);

  useEffect(() => {
    userSilentRef.current = userSilentMode;
    try {
      localStorage.setItem(USER_SILENT_STORAGE_KEY, userSilentMode ? 'true' : 'false');
    } catch {
      // ignore
    }
    if (userSilentMode) {
      stopPrayerVoice();
      setVoiceStatus('idle');
    }
  }, [userSilentMode]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTO_SILENT_NAMAZ_KEY, JSON.stringify(autoSilentConfig));
    } catch {
      // ignore
    }
  }, [autoSilentConfig]);

  useEffect(() => {
    prayerOffsetsRef.current = prayerOffsets;
    try {
      localStorage.setItem(OFFSETS_STORAGE_KEY, JSON.stringify(prayerOffsets));
    } catch {
      // ignore
    }
  }, [prayerOffsets]);

  useEffect(() => {
    verifiedTimesRef.current = verifiedTimes;
  }, [verifiedTimes]);

  useEffect(() => {
    alertPrefsRef.current = alertPrefs;
    saveAlertPrefs(alertPrefs);
  }, [alertPrefs]);

  // Apply Sadar's synced Firestore namazAlertConfig onto every client device (persisted locally for offline runs)
  useEffect(() => {
    const cloud = settings.namazAlertConfig;
    if (!cloud) return;

    setAlertPrefs((prev) => ({
      ...prev,
      enabled: typeof cloud.enabled === 'boolean' ? cloud.enabled : prev.enabled,
      soundEnabled: typeof cloud.soundEnabled === 'boolean' ? cloud.soundEnabled : prev.soundEnabled,
      voiceEnabled: typeof cloud.voiceEnabled === 'boolean' ? cloud.voiceEnabled : prev.voiceEnabled,
      quietHours: cloud.quietHours
        ? {
            enabled: Boolean(cloud.quietHours.enabled),
            start: cloud.quietHours.start || prev.quietHours.start,
            end: cloud.quietHours.end || prev.quietHours.end,
          }
        : prev.quietHours,
    }));

    if (cloud.prayerOffsets) {
      setPrayerOffsets({
        fajr: Number(cloud.prayerOffsets.fajr) || 0,
        sunrise: Number(cloud.prayerOffsets.sunrise) || 0,
        dhuhr: Number(cloud.prayerOffsets.dhuhr) || 0,
        asr: Number(cloud.prayerOffsets.asr) || 0,
        maghrib: Number(cloud.prayerOffsets.maghrib) || 0,
        isha: Number(cloud.prayerOffsets.isha) || 0,
      });
    }
  }, [settings.namazAlertConfig]);

  // Clear expired temporary mute automatically
  useEffect(() => {
    if (alertPrefs.muteUntil && nowTick >= alertPrefs.muteUntil) {
      setAlertPrefs((prev) => ({ ...prev, muteUntil: null }));
    }
  }, [alertPrefs.muteUntil, nowTick]);

  // Fetch verified Karachi Hanafi timings for current GPS location when online or date changes
  useEffect(() => {
    let active = true;
    const today = new Date();
    const cached = getCachedVerifiedTimings(today, coords);
    if (cached) {
      setVerifiedTimes(cached);
    }
    if (typeof navigator === 'undefined' || navigator.onLine) {
      void fetchVerifiedDailyPrayerTimes(today, coords).then((fetched) => {
        if (active && fetched) {
          setVerifiedTimes(fetched);
        }
      });
    }
    return () => {
      active = false;
    };
  }, [coords.latitude, coords.longitude]);

  // Recompute prayer times immediately when coords, offsets, or verified timings change
  useEffect(() => {
    setPrayerData(calculatePrayerTimes(new Date(), coords, prayerOffsets, verifiedTimes));
  }, [coords, prayerOffsets, verifiedTimes]);

  // Recalculate offline/online every 15s AND immediately on screen wake/focus
  useEffect(() => {
    const refreshTick = () => {
      const now = new Date();
      setNowTick(now.getTime());
      setPrayerData(
        calculatePrayerTimes(now, coordsRef.current, prayerOffsetsRef.current, verifiedTimesRef.current)
      );
    };

    const interval = setInterval(refreshTick, 15000);
    const handleWake = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        refreshTick();
      }
    };
    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, []);

  const persistCloudAlertConfig = useCallback(
    (nextPrefs: NamazAlertPrefs, nextOffsets: PrayerTimeOffsets) => {
      if (!isSadarRef.current) return;
      const cloudPayload: NamazAlertCloudConfig = {
        enabled: nextPrefs.enabled,
        soundEnabled: nextPrefs.soundEnabled,
        voiceEnabled: nextPrefs.voiceEnabled,
        quietHours: {
          enabled: nextPrefs.quietHours.enabled,
          start: nextPrefs.quietHours.start,
          end: nextPrefs.quietHours.end,
        },
        prayerOffsets: { ...nextOffsets },
        updatedAt: new Date().toISOString(),
      };
      void updateSettings({ namazAlertConfig: cloudPayload }).catch(() => {
        // Offline writes queue via Firestore persistentLocalCache cleanly
      });
    },
    [updateSettings]
  );

  const nowDate = new Date(nowTick);
  const isMutedTemporarily =
    alertPrefs.muteUntil !== null && nowTick < alertPrefs.muteUntil;
  const isQuietHoursActive = isTimeInQuietHours(nowDate, alertPrefs.quietHours);

  // Start Auto-Silent 60 seconds AFTER exact prayer start so the exact-time prayer alert fires first cleanly
  const activeSilentPrayer = autoSilentConfig.enabled
    ? prayerData.obligatoryPrayers.find(
        (p) =>
          nowTick >= p.timestampMs + 60 * 1000 &&
          nowTick <= p.timestampMs + autoSilentConfig.durationMin * 60 * 1000
      ) || null
    : null;
  const isInNamazSilentWindow = activeSilentPrayer !== null;
  const activeSilentPrayerName = activeSilentPrayer
    ? language === 'ur'
      ? activeSilentPrayer.nameUrdu
      : language === 'hi'
        ? activeSilentPrayer.nameHindi
        : activeSilentPrayer.nameEnglish
    : null;

  useEffect(() => {
    if (isInNamazSilentWindow) {
      stopPrayerVoice();
      setVoiceStatus('idle');
    }
    try {
      const bridge = (
        window as unknown as {
          AndroidBridge?: { setNamazSilentMode?: (active: boolean) => void };
        }
      ).AndroidBridge;
      bridge?.setNamazSilentMode?.(isInNamazSilentWindow);
    } catch {
      // Ignore outside native Android APK container
    }
  }, [isInNamazSilentWindow]);

  const silenceReason: SilenceReason = userSilentMode
    ? 'user_silent'
    : isInNamazSilentWindow
      ? 'namaz_window'
      : !alertPrefs.enabled
        ? 'disabled'
        : isMutedTemporarily
          ? 'muted'
          : isQuietHoursActive
            ? 'quiet_hours'
            : null;
  const isSilencedNow = silenceReason !== null;

  const dispatchNotification = useCallback(
    async (
      prayer: ObligatoryPrayerEntry,
      remainingMin: number,
      isTest = false,
      options?: { showNowPlayingBar?: boolean; skipOsNotification?: boolean }
    ) => {
      const now = new Date();
      const lang = languageRef.current;
      const cleanCity = (coordsRef.current.locationName || 'ڈہرپور (Daharpur)').replace(
        /^📍\s*/,
        ''
      );

      const prayerName =
        lang === 'ur'
          ? prayer.nameUrdu
          : lang === 'hi'
            ? prayer.nameHindi
            : prayer.nameEnglish;

      const fazilat = getPrayerFazilat(prayer.key, lang, now);

      // Never play audio if personal Silent Mode is active on scheduled alerts
      if (!isTest && userSilentRef.current) {
        stopPrayerVoice();
        setVoiceStatus('idle');
        return;
      }

      const isForeground =
        typeof document === 'undefined' || document.visibilityState === 'visible';

      // Strictly speak pure Urdu Fazilat & Hadith voice regardless of UI language
      const shouldSpeakNow = isTest || isForeground || Boolean(options?.showNowPlayingBar);

      if (shouldSpeakNow) {
        setActiveAlertBanner({
          id: `${prayer.key}_${now.getTime()}`,
          key: prayer.key,
          nameUrdu: prayer.nameUrdu,
          nameHindi: prayer.nameHindi,
          nameEnglish: prayer.nameEnglish,
          prayerTimeStr: prayer.time,
          remainingMinutes: remainingMin,
          locationName: cleanCity,
          highlightQuote: fazilat.highlightQuote,
          fazilatMessage: fazilat.message,
          isTest,
          triggeredAt: now.getTime(),
        });

        if (alertPrefsRef.current.voiceEnabled) {
          void speakPrayerFazilat(prayer.key, 'ur', remainingMin, setVoiceStatus, now);
        } else {
          stopPrayerVoice();
          setVoiceStatus('idle');
          if (alertPrefsRef.current.soundEnabled) {
            playSoftPrayerChime();
          }
        }
      }

      if (options?.skipOsNotification) {
        return;
      }

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        const title =
          lang === 'ur'
            ? remainingMin > 0
              ? `${prayerName} (${remainingMin} منٹ باقی) · ${fazilat.highlightQuote}`
              : `${prayerName} کا وقت ہو گیا ہے · ${fazilat.highlightQuote}`
            : lang === 'hi'
              ? remainingMin > 0
                ? `${prayerName} (${remainingMin} मिनट बाकी) · ${fazilat.highlightQuote}`
                : `${prayerName} का वक़्त हो गया है · ${fazilat.highlightQuote}`
              : remainingMin > 0
                ? `${prayerName} (${remainingMin}m left) · ${fazilat.highlightQuote}`
                : `${prayerName} time has begun · ${fazilat.highlightQuote}`;

        const body = `${fazilat.message} (${fazilat.reference}) — ${prayer.time} · ${cleanCity}`;

        // If we are already speaking Urdu Fazilat aloud in foreground, keep OS notification quiet so tones don't clash
        const osSilent = userSilentRef.current || (shouldSpeakNow && alertPrefsRef.current.voiceEnabled);

        const notifOptions: NotificationOptions = {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `namaz-alert-${getLocalDateKey(now)}-${prayer.key}`,
          silent: osSilent,
          requireInteraction: false,
          data: {
            type: 'namaz_alert',
            prayerKey: prayer.key,
            dayIndex: fazilat.dayIndex,
            url: `/?playNamazAlert=${encodeURIComponent(prayer.key)}&day=${fazilat.dayIndex}`,
          },
        };

        try {
          if ('serviceWorker' in navigator) {
            const reg = await getActiveSwRegistration();
            if (reg) {
              await reg.showNotification(title, notifOptions);
              return;
            }
          }
        } catch {
          // fallback to standard Notification
        }

        try {
          new Notification(title, notifOptions);
        } catch {
          // ignore if blocked by browser context
        }
      }
    },
    []
  );

  // Evaluate 15-minute pre-Namaz + 2-minute safety grace window on every tick (works 100% offline too)
  useEffect(() => {
    if (isSilencedNow) return;

    const now = new Date(nowTick);
    const nowMs = now.getTime();
    const todayKey = getLocalDateKey(now);
    const sentLog = loadSentLog();

    for (const prayer of prayerData.obligatoryPrayers) {
      const leadWindowStart = prayer.timestampMs - LEAD_MINUTES * 60 * 1000;
      const catchupEndMs = prayer.timestampMs + 2 * 60 * 1000;
      if (nowMs >= leadWindowStart && nowMs <= catchupEndMs) {
        const sentKey = `${todayKey}_${prayer.key}`;
        if (!sentLog[sentKey]) {
          markAlertSent(sentKey);
          markNamazSentInSw(sentKey);
          const remainingMin = Math.max(0, Math.ceil((prayer.timestampMs - nowMs) / 60000));
          void dispatchNotification(prayer, remainingMin, false, { showNowPlayingBar: true });
        }
      }
    }
  }, [isSilencedNow, nowTick, prayerData, dispatchNotification]);

  // Listen for Service Worker background Namaz push / notification tap & URL deep-link /?playNamazAlert=<key>
  const prayerDataRef = useRef(prayerData);
  prayerDataRef.current = prayerData;

  const playNamazFromBackgroundTrigger = useCallback(
    (prayerKeyRaw: string, isTest = false) => {
      const validKeys: NamazAlertKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
      const key = validKeys.includes(prayerKeyRaw as NamazAlertKey)
        ? (prayerKeyRaw as NamazAlertKey)
        : 'fajr';
      const entry =
        prayerDataRef.current.obligatoryPrayers.find((p) => p.key === key) ||
        prayerDataRef.current.obligatoryPrayers[0];
      if (!entry) return;
      unlockPrayerAudio();
      const todayKey = getLocalDateKey(new Date());
      if (!isTest) {
        markAlertSent(`${todayKey}_${entry.key}`);
        markNamazSentInSw(`${todayKey}_${entry.key}`);
      }
      void dispatchNotification(entry, LEAD_MINUTES, isTest, {
        showNowPlayingBar: true,
        skipOsNotification: true,
      });
    },
    [dispatchNotification]
  );

  const refreshPushStatusRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const deepKey = params.get('playNamazAlert');
      if (deepKey) {
        playNamazFromBackgroundTrigger(deepKey, false);
        params.delete('playNamazAlert');
        params.delete('day');
        params.delete('hadithId');
        const nextQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
      }
    } catch {}

    const handleSwNamazMsg = (event: MessageEvent) => {
      const type = event.data?.type;
      if (type === 'PUSH_SUBSCRIPTION_REFRESHED') {
        void refreshPushStatusRef.current?.();
        return;
      }
      if (type === 'PLAY_NAMAZ_ALERT' || type === 'INCOMING_NAMAZ_PUSH') {
        const namaz = event.data?.namaz;
        if (!namaz?.prayerKey) return;
        if (type === 'PLAY_NAMAZ_ALERT' || !userSilentRef.current) {
          playNamazFromBackgroundTrigger(String(namaz.prayerKey), Boolean(namaz.isTest));
        }
      }
    };

    navigator.serviceWorker?.addEventListener('message', handleSwNamazMsg);
    return () => {
      navigator.serviceWorker?.removeEventListener('message', handleSwNamazMsg);
    };
  }, [playNamazFromBackgroundTrigger]);

  // Pre-warm all 5 daily prayers' pure Urdu Fazilat WAVs quietly into CacheStorage so offline alarms never fail
  const warmedDayKeyRef = useRef<string>('');
  useEffect(() => {
    if (isSilencedNow || !alertPrefs.enabled || !alertPrefs.voiceEnabled) return;
    const today = new Date(nowTick);
    const todayKey = getLocalDateKey(today);
    if (warmedDayKeyRef.current === todayKey) return;

    const timer = window.setTimeout(() => {
      warmedDayKeyRef.current = todayKey;
      void warmAllPrayerVoicesForToday(today);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [isSilencedNow, alertPrefs.enabled, alertPrefs.voiceEnabled, nowTick]);

  // Stable fingerprint representing ONLY inputs that actually change the 7-day Namaz schedule
  // (Prevents the 15-second refreshTick from re-syncing to Express & Firestore 5,760 times/day!)
  const todayDateKey = getLocalDateKey(new Date(nowTick));
  const todayPrayerTimesSig = prayerData.obligatoryPrayers
    .map((p) => `${p.key}:${p.time}:${p.timestampMs}`)
    .join('|');
  const scheduleSyncFingerprint = [
    todayDateKey,
    todayPrayerTimesSig,
    coords.latitude.toFixed(3),
    coords.longitude.toFixed(3),
    coords.locationName || '',
    language,
    alertPrefs.enabled ? '1' : '0',
    isMutedTemporarily ? '1' : '0',
    isQuietHoursActive ? '1' : '0',
    userSilentMode ? '1' : '0',
    notificationPermission,
    pushSubscribed ? '1' : '0',
  ].join('||');
  const lastSyncedScheduleFingerprintRef = useRef<string>('');

  // Sync 7-day rolling EXACT prayer-start schedules to Service Worker, Server Push Scheduler, Firestore & Android APK
  const syncScheduleToServiceWorker = useCallback(async (forceSync = false) => {
    if (typeof window === 'undefined') return;
    if (!forceSync && lastSyncedScheduleFingerprintRef.current === scheduleSyncFingerprint) {
      return;
    }
    lastSyncedScheduleFingerprintRef.current = scheduleSyncFingerprint;
    try {
      const now = new Date();
      const cleanCity = (coordsRef.current.locationName || 'ڈہرپور (Daharpur)').replace(/^📍\s*/, '');
      const lang = languageRef.current;

      const buildItems = (dateObj: Date, entries: ObligatoryPrayerEntry[]): NamazScheduleSyncItem[] => {
        const dKey = getLocalDateKey(dateObj);
        return entries.map((p) => {
          const f = getPrayerFazilat(p.key, lang, dateObj);
          const pName = lang === 'ur' ? p.nameUrdu : lang === 'hi' ? p.nameHindi : p.nameEnglish;
          return {
            prayerKey: p.key,
            dateKey: dKey,
            dayIndex: f.dayIndex,
            hadithId: f.id,
            prayerTimeStr: p.time,
            triggerAtMs: p.timestampMs - LEAD_MINUTES * 60 * 1000,
            prayerAtMs: p.timestampMs,
            title:
              lang === 'ur'
                ? `${pName} کا وقت ہو گیا (${p.time}) · ${f.highlightQuote}`
                : lang === 'hi'
                  ? `${pName} का वक़्त हो गया (${p.time}) · ${f.highlightQuote}`
                  : `${pName} Prayer Time (${p.time}) · ${f.highlightQuote}`,
            body: `${f.message} — ${p.time} · ${cleanCity}`,
          };
        });
      };

      const items: NamazScheduleSyncItem[] = [
        ...buildItems(now, prayerDataRef.current.obligatoryPrayers),
      ];
      for (let dayOffset = 1; dayOffset <= 6; dayOffset++) {
        const futureDate = new Date(now);
        futureDate.setDate(futureDate.getDate() + dayOffset);
        const futureData = calculatePrayerTimes(
          futureDate,
          coordsRef.current,
          prayerOffsetsRef.current,
          null
        );
        items.push(...buildItems(futureDate, futureData.obligatoryPrayers));
      }

      // IMPORTANT: Never disable the 7-day background schedule just because a single prayer's Auto-Silent window is active
      const effectiveBackgroundEnabled =
        alertPrefsRef.current.enabled && !isMutedTemporarily && !isQuietHoursActive;

      const nowMs = Date.now();
      const upcoming = items
        .filter((it) => it.triggerAtMs > nowMs - 2 * 60 * 1000)
        .sort((a, b) => a.triggerAtMs - b.triggerAtMs);

      // 1. Sync into Service Worker IndexedDB & TimestampTrigger
      if ('serviceWorker' in navigator) {
        const reg = await getActiveSwRegistration();
        if (reg) {
          reg.active?.postMessage({
            type: 'SYNC_PRAYER_SCHEDULE',
            payload: {
              enabled: effectiveBackgroundEnabled,
              userSilent: userSilentRef.current,
              locationName: cleanCity,
              items,
            },
          });

          const periodicSync = (reg as unknown as {
            periodicSync?: { register: (tag: string, opts: { minInterval: number }) => Promise<void> };
          }).periodicSync;
          if (periodicSync && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            void periodicSync.register('namaz-alert-check', { minInterval: 15 * 60 * 1000 }).catch(() => {});
          }
        }
      }

      // 2. Sync into Express real-time push scheduler, Firestore & Native Android APK AlarmManager
      const syncResult = await syncNamazScheduleToServer({
        enabled: effectiveBackgroundEnabled,
        userSilent: userSilentRef.current,
        language: lang,
        locationName: cleanCity,
        items,
      });
      if (syncResult.ok || isNativeAndroidApkBridgeAvailable()) {
        setBackgroundScheduleSyncedAt(syncResult.syncedAt);
        setScheduledPrayerCount(upcoming.length);
        setNextScheduledPrayerMs(upcoming[0]?.triggerAtMs ?? null);
      }
    } catch {
      // Ignore if browser restricts background APIs
    }
  }, [scheduleSyncFingerprint, isMutedTemporarily, isQuietHoursActive]);

  useEffect(() => {
    void syncScheduleToServiceWorker();
  }, [syncScheduleToServiceWorker]);

  const refreshPushStatus = useCallback(async () => {
    const status = await getPushRegistrationStatus();
    setPushSupported(status.supported);
    setNotificationPermission(status.permission);

    if (typeof status.scheduledCount === 'number' && status.scheduledCount > 0) {
      setScheduledPrayerCount(status.scheduledCount);
    }
    if (status.nextTriggerAtMs) {
      setNextScheduledPrayerMs(status.nextTriggerAtMs);
    }

    if (status.permission === 'granted' && status.supported) {
      if (status.subscribed && status.serverVerified) {
        setPushSubscribed(true);
        setPushState('active');
        setPushErrorCode(null);
        setPushErrorDetail(null);
      } else {
        // Permission is already granted, silently ensure subscription & server binding
        const ensured = await ensureWebPushSubscriptionDetailed(languageRef.current);
        setPushSubscribed(ensured.ok);
        setPushState(ensured.state);
        setPushErrorCode(ensured.errorCode || null);
        setPushErrorDetail(ensured.errorMessage || null);
      }
    } else {
      setPushSubscribed(false);
      setPushState(status.state);
      setPushErrorCode(status.errorCode);
      setPushErrorDetail(null);
    }
  }, []);

  refreshPushStatusRef.current = refreshPushStatus;

  const lastFocusPushRefreshRef = useRef<number>(0);

  useEffect(() => {
    lastFocusPushRefreshRef.current = Date.now();
    void refreshPushStatus();
    const handleFocusRefresh = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFocusPushRefreshRef.current < 5 * 60 * 1000) return;
      lastFocusPushRefreshRef.current = now;
      void refreshPushStatus();
    };
    window.addEventListener('focus', handleFocusRefresh);
    window.addEventListener('online', handleFocusRefresh);
    return () => {
      window.removeEventListener('focus', handleFocusRefresh);
      window.removeEventListener('online', handleFocusRefresh);
    };
  }, [refreshPushStatus]);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined') {
      setNotificationPermission('unsupported');
      setPushState('unsupported');
      setPushErrorCode('unsupported_browser');
      return 'unsupported' as const;
    }
    if (window.isSecureContext === false) {
      setPushState('unsupported');
      setPushErrorCode('insecure_context');
      return 'unsupported' as const;
    }
    if (isIosBrowserNotStandalone() && !('PushManager' in window)) {
      setPushState('ios_install_required');
      setPushErrorCode('ios_not_standalone');
      return 'unsupported' as const;
    }
    if (!('Notification' in window)) {
      setNotificationPermission('unsupported');
      setPushState('unsupported');
      setPushErrorCode('unsupported_browser');
      return 'unsupported' as const;
    }

    setPushState('subscribing');
    setPushErrorCode(null);
    setPushErrorDetail(null);

    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);

      if (perm === 'denied') {
        setPushSubscribed(false);
        const iframeBlocked = isRunningInIframe();
        setPushState(iframeBlocked ? 'iframe_blocked' : 'denied');
        setPushErrorCode(iframeBlocked ? 'iframe_restricted' : 'permission_denied');
        return perm;
      }

      if (perm !== 'granted') {
        setPushSubscribed(false);
        setPushState('prompt');
        setPushErrorCode('permission_dismissed');
        return perm;
      }

      const subResult = await ensureWebPushSubscriptionDetailed(languageRef.current);
      setPushSubscribed(subResult.ok);
      setPushState(subResult.state);
      setPushErrorCode(subResult.errorCode || null);
      setPushErrorDetail(subResult.errorMessage || null);

      if (subResult.ok) {
        await syncScheduleToServiceWorker();
      }
      return perm;
    } catch (err: any) {
      const currentPerm = Notification.permission;
      setNotificationPermission(currentPerm);
      setPushSubscribed(false);
      if (isRunningInIframe()) {
        setPushState('iframe_blocked');
        setPushErrorCode('iframe_restricted');
      } else {
        setPushState('error');
        setPushErrorCode('unknown');
        setPushErrorDetail(err?.message || 'Permission request failed');
      }
      return currentPerm;
    }
  }, [syncScheduleToServiceWorker]);

  const enableAllUserAlerts = useCallback(async () => {
    unlockPrayerAudio();
    unlockCallRingAudio();
    if (userSilentRef.current) {
      setUserSilentModeState(false);
    }
    const perm = await requestNotificationPermission();
    if (perm === 'granted') {
      void warmAllPrayerVoicesForToday(new Date());
    }
    return perm;
  }, [requestNotificationPermission]);

  const disableBackgroundPush = useCallback(async (): Promise<boolean> => {
    setPushState('subscribing');
    const res = await unsubscribeWebPush();
    if (res.ok) {
      setPushSubscribed(false);
      setPushState('prompt');
      setPushErrorCode(null);
      setPushErrorDetail(null);
      await syncScheduleToServiceWorker();
      return true;
    }
    setPushState('error');
    setPushErrorCode('unknown');
    setPushErrorDetail(res.error || 'Failed to unsubscribe');
    return false;
  }, [syncScheduleToServiceWorker]);

  const repairPushSubscription = useCallback(async (): Promise<boolean> => {
    setPushState('subscribing');
    setPushErrorCode(null);
    setPushErrorDetail(null);
    await unsubscribeWebPush();
    const perm = await requestNotificationPermission();
    return perm === 'granted';
  }, [requestNotificationPermission]);

  const updatePrefs = useCallback(
    (partial: Partial<NamazAlertPrefs>) => {
      if (!isSadarRef.current) return;
      setAlertPrefs((prev) => {
        const next = { ...prev, ...partial };
        persistCloudAlertConfig(next, prayerOffsetsRef.current);
        return next;
      });
    },
    [persistCloudAlertConfig]
  );

  const updateQuietHours = useCallback(
    (partial: Partial<QuietHoursConfig>) => {
      if (!isSadarRef.current) return;
      setAlertPrefs((prev) => {
        const next = {
          ...prev,
          quietHours: {
            ...prev.quietHours,
            ...partial,
          },
        };
        persistCloudAlertConfig(next, prayerOffsetsRef.current);
        return next;
      });
    },
    [persistCloudAlertConfig]
  );

  const muteForHours = useCallback((hours: number) => {
    stopPrayerVoice();
    setVoiceStatus('idle');
    setAlertPrefs((prev) => ({
      ...prev,
      muteUntil: Date.now() + hours * 60 * 60 * 1000,
    }));
  }, []);

  const muteUntilTomorrow = useCallback(() => {
    stopPrayerVoice();
    setVoiceStatus('idle');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(4, 0, 0, 0);
    setAlertPrefs((prev) => ({
      ...prev,
      muteUntil: tomorrow.getTime(),
    }));
  }, []);

  const clearTemporaryMute = useCallback(() => {
    setAlertPrefs((prev) => ({ ...prev, muteUntil: null }));
  }, []);

  const setUserSilentMode = useCallback((silent: boolean) => {
    setUserSilentModeState(silent);
  }, []);

  const toggleUserSilentMode = useCallback(() => {
    setUserSilentModeState((prev) => !prev);
  }, []);

  const setAutoSilentDuringNamaz = useCallback((enabled: boolean) => {
    setAutoSilentConfig((prev) => ({ ...prev, enabled }));
  }, []);

  const setAutoSilentDurationMin = useCallback((durationMin: NamazSilentDurationMin) => {
    setAutoSilentConfig((prev) => ({ ...prev, durationMin }));
  }, []);

  const dismissBanner = useCallback(() => {
    stopPrayerVoice();
    setVoiceStatus('idle');
    setActiveAlertBanner(null);
  }, []);

  const replayBannerVoice = useCallback(() => {
    if (!activeAlertBanner) return;
    unlockPrayerAudio();
    void speakPrayerFazilat(
      activeAlertBanner.key,
      'ur',
      activeAlertBanner.remainingMinutes,
      setVoiceStatus
    );
  }, [activeAlertBanner]);

  const sendTestNamazBackgroundPush = useCallback(
    async (
      prayerKey?: NamazAlertKey,
      delaySeconds = 0
    ): Promise<{ ok: boolean; error?: string; scheduled?: boolean; delaySeconds?: number; fireAtMs?: number }> => {
      unlockPrayerAudio();
      const now = new Date();
      const target =
        (prayerKey
          ? prayerDataRef.current.obligatoryPrayers.find((p) => p.key === prayerKey)
          : undefined) ||
        prayerDataRef.current.obligatoryPrayers.find((p) => p.timestampMs > Date.now()) ||
        prayerDataRef.current.obligatoryPrayers[0];

      const lang = languageRef.current;
      const cleanCity = (coordsRef.current.locationName || 'ڈہرپور (Daharpur)').replace(/^📍\s*/, '');
      const f = getPrayerFazilat(target.key, lang, now);
      const pName =
        lang === 'ur' ? target.nameUrdu : lang === 'hi' ? target.nameHindi : target.nameEnglish;

      const title =
        lang === 'ur'
          ? `${pName} کا وقت (ٹیسٹ) · ${f.highlightQuote}`
          : lang === 'hi'
            ? `${pName} का वक़्त (टेस्ट) · ${f.highlightQuote}`
            : `${pName} Prayer Time (Test) · ${f.highlightQuote}`;

      const body = `${f.message} — ${target.time} · ${cleanCity}`;

      const res = await sendTestNamazPushToThisDevice({
        prayerKey: target.key,
        dayIndex: f.dayIndex,
        hadithId: f.id,
        prayerTimeStr: target.time,
        locationName: cleanCity,
        title,
        body,
        delaySeconds,
      });
      return res;
    },
    []
  );

  const sendTestCallBackgroundPush = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    unlockCallRingAudio();
    return sendTestWebPushToThisDevice();
  }, []);

  const triggerTestAlert = useCallback(
    (prayerKey?: NamazAlertKey) => {
      if (!isSadarRef.current) return;
      unlockPrayerAudio();
      const target =
        (prayerKey
          ? prayerData.obligatoryPrayers.find((p) => p.key === prayerKey)
          : undefined) ||
        prayerData.obligatoryPrayers.find((p) => p.timestampMs > Date.now()) ||
        prayerData.obligatoryPrayers[0];
      void dispatchNotification(target, LEAD_MINUTES, true, { showNowPlayingBar: true });
    },
    [prayerData, dispatchNotification]
  );

  const updatePrayerOffset = useCallback(
    (key: PrayerKey, deltaMinutes: number) => {
      if (!isSadarRef.current) return;
      setPrayerOffsets((prev) => {
        const nextVal = Math.max(-15, Math.min(15, (prev[key] || 0) + deltaMinutes));
        const next = { ...prev, [key]: nextVal };
        persistCloudAlertConfig(alertPrefsRef.current, next);
        return next;
      });
    },
    [persistCloudAlertConfig]
  );

  const resetPrayerOffsets = useCallback(() => {
    if (!isSadarRef.current) return;
    const next = { ...DEFAULT_PRAYER_OFFSETS };
    setPrayerOffsets(next);
    persistCloudAlertConfig(alertPrefsRef.current, next);
  }, [persistCloudAlertConfig]);

  const openSettings = useCallback(() => {
    if (!isSadarRef.current) return;
    setIsSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  return (
    <PrayerAlertContext.Provider
      value={{
        coords,
        locating,
        locationError,
        locationPermissionState,
        refreshLocation,
        setManualLocation,
        resetToLiveGps,
        prayerData,
        leadMinutes: LEAD_MINUTES,
        prayerOffsets,
        updatePrayerOffset,
        resetPrayerOffsets,
        alertPrefs,
        updatePrefs,
        updateQuietHours,
        muteForHours,
        muteUntilTomorrow,
        clearTemporaryMute,
        userSilentMode,
        setUserSilentMode,
        toggleUserSilentMode,
        autoSilentDuringNamaz: autoSilentConfig.enabled,
        autoSilentDurationMin: autoSilentConfig.durationMin,
        setAutoSilentDuringNamaz,
        setAutoSilentDurationMin,
        isInNamazSilentWindow,
        activeSilentPrayerName,
        isMutedTemporarily,
        isQuietHoursActive,
        isSilencedNow,
        silenceReason,
        notificationPermission,
        pushSupported,
        pushSubscribed,
        pushState,
        pushErrorCode,
        pushErrorDetail,
        scheduledPrayerCount,
        nextScheduledPrayerMs,
        isNativeAndroidApk,
        backgroundScheduleSyncedAt,
        refreshPushStatus,
        requestNotificationPermission,
        enableAllUserAlerts,
        disableBackgroundPush,
        repairPushSubscription,
        sendTestNamazBackgroundPush,
        sendTestCallBackgroundPush,
        activeAlertBanner,
        voiceStatus,
        dismissBanner,
        replayBannerVoice,
        triggerTestAlert,
        isSettingsOpen,
        openSettings,
        closeSettings,
        livePresence,
      }}
    >
      {children}
    </PrayerAlertContext.Provider>
  );
};

export const usePrayerAlerts = (): PrayerAlertContextValue => {
  const ctx = useContext(PrayerAlertContext);
  if (!ctx) {
    throw new Error('usePrayerAlerts must be used within a PrayerAlertProvider');
  }
  return ctx;
};
