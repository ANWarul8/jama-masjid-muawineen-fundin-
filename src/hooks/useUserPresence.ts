import { useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { realtimeClient } from '../lib/realtimeClient';
import { Coordinates } from '../lib/prayerTimes';
import { Language, UserPresenceRecord } from '../types';

const DEVICE_ID_STORAGE_KEY = 'mosque_presence_device_id';
const HEARTBEAT_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes (WebSocket only, zero Firestore writes)
const ONLINE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const DAY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{4,128}$/.test(existing)) {
      return existing;
    }
    const randomPart =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    const nextId = `dev_${randomPart}`.slice(0, 64);
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, nextId);
    return nextId;
  } catch {
    return `dev_${Date.now().toString(36)}`;
  }
}

function getDeviceType(): 'mobile' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
    ? 'mobile'
    : 'desktop';
}

function sanitizeLocationName(raw: string | undefined): string {
  const cleaned = (raw || 'ڈہرپور (Daharpur)').replace(/^📍\s*/, '').trim();
  return (cleaned || 'ڈہرپور (Daharpur)').slice(0, 150);
}

/**
 * Publishes anonymous device presence & resolved village/town locality via real-time WebSocket
 * with zero Firestore write consumption.
 */
export function useUserPresenceHeartbeat(coords: Coordinates, language: Language): void {
  const deviceIdRef = useRef<string>(getOrCreateDeviceId());
  const latestStateRef = useRef({ coords, language });

  useEffect(() => {
    latestStateRef.current = { coords, language };
  }, [coords, language]);

  useEffect(() => {
    const sendHeartbeat = () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;

      const { coords: currentCoords, language: currentLang } = latestStateRef.current;
      const deviceId = deviceIdRef.current;
      const locName = sanitizeLocationName(currentCoords.locationName);
      const locSource = currentCoords.source === 'gps' ? ('gps' as const) : ('default' as const);
      const devType = getDeviceType();

      realtimeClient.sendPresenceHeartbeat({
        deviceId,
        locationName: locName,
        locationSource: locSource,
        language: currentLang,
        deviceType: devType,
      });
    };

    const initialTimer = window.setTimeout(sendHeartbeat, 1800);

    const interval = window.setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        sendHeartbeat();
      }
    }, HEARTBEAT_INTERVAL_MS);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        sendHeartbeat();
      }
    };
    const onOnline = () => {
      sendHeartbeat();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
    };
  }, [coords.locationName, coords.source, language]);
}

export interface LocationUserSummary {
  locationName: string;
  onlineCount: number;
  todayCount: number;
  totalCount: number;
  latestSeenAt: number;
}

export interface SadarLivePresenceState {
  records: UserPresenceRecord[];
  loading: boolean;
  onlineCount: number;
  todayCount: number;
  locationStats: LocationUserSummary[];
}

/**
 * Subscribes to live device presence & location analytics ONLY when Sadar is logged in.
 */
export function useSadarLivePresence(isSadar: boolean): SadarLivePresenceState {
  const [fsRecords, setFsRecords] = useState<UserPresenceRecord[]>([]);
  const [wsRecords, setWsRecords] = useState<UserPresenceRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const [signedInUid, setSignedInUid] = useState<string | null>(() => auth.currentUser?.uid || null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setSignedInUid(user?.uid || null);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isSadar || !signedInUid) {
      setFsRecords([]);
      setWsRecords([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const presencePath = `mosques/${signedInUid}/user_presence`;
    const q = query(
      collection(db, 'mosques', signedInUid, 'user_presence'),
      orderBy('lastSeenAt', 'desc'),
      limit(200)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: UserPresenceRecord[] = [];
        snap.forEach((d) => {
          const data = d.data() as Omit<UserPresenceRecord, 'id'>;
          if (data && typeof data.lastSeenAt === 'number') {
            items.push({
              ...data,
              id: d.id,
            });
          }
        });
        setFsRecords(items);
        setLoading(false);
        setNowTick(Date.now());
      },
      (err) => {
        setLoading(false);
        try {
          handleFirestoreError(err, OperationType.LIST, presencePath);
        } catch {
          // handled safely
        }
      }
    );

    realtimeClient.setPresenceAnalyticsSubscribed(true);
    const unsubWs = realtimeClient.subscribeMessages((msg) => {
      const incomingList =
        msg?.type === 'presence:summary' && Array.isArray(msg.records)
          ? msg.records
          : msg?.type === 'sync:ready' && Array.isArray(msg.presence?.records)
            ? msg.presence.records
            : null;
      if (!incomingList) return;
      const mapped: UserPresenceRecord[] = incomingList
        .filter((r: any) => r?.deviceId && typeof r.lastSeenAt === 'number')
        .map((r: any) => ({
          id: String(r.deviceId),
          deviceId: String(r.deviceId),
          locationName: String(r.locationName || 'ڈہرپور (Daharpur)'),
          locationSource: r.locationSource === 'gps' ? 'gps' : 'default',
          language: (r.language || 'ur') as Language,
          deviceType: r.deviceType === 'mobile' ? 'mobile' : 'desktop',
          lastSeenAt: Number(r.lastSeenAt),
          updatedAt: new Date(Number(r.lastSeenAt)).toISOString(),
        }));
      setWsRecords(mapped);
      setLoading(false);
      setNowTick(Date.now());
    });

    const clock = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => {
      realtimeClient.setPresenceAnalyticsSubscribed(false);
      unsub();
      unsubWs();
      window.clearInterval(clock);
    };
  }, [isSadar, signedInUid]);

  const records = useMemo(() => {
    const merged = new Map<string, UserPresenceRecord>();
    for (const r of fsRecords) {
      merged.set(r.deviceId || r.id, r);
    }
    for (const r of wsRecords) {
      const key = r.deviceId || r.id;
      const prev = merged.get(key);
      if (!prev || r.lastSeenAt >= prev.lastSeenAt) {
        merged.set(key, r);
      }
    }
    return Array.from(merged.values()).sort((a, b) => b.lastSeenAt - a.lastSeenAt);
  }, [fsRecords, wsRecords]);

  return useMemo(() => {
    let onlineCount = 0;
    let todayCount = 0;
    const byLocation = new Map<string, LocationUserSummary>();

    for (const r of records) {
      const age = nowTick - r.lastSeenAt;
      const isOnline = age <= ONLINE_WINDOW_MS;
      const isToday = age <= DAY_WINDOW_MS;

      if (isOnline) onlineCount += 1;
      if (isToday) todayCount += 1;

      const locKey = sanitizeLocationName(r.locationName);
      const existing = byLocation.get(locKey);
      if (existing) {
        if (isOnline) existing.onlineCount += 1;
        if (isToday) existing.todayCount += 1;
        existing.totalCount += 1;
        if (r.lastSeenAt > existing.latestSeenAt) {
          existing.latestSeenAt = r.lastSeenAt;
        }
      } else {
        byLocation.set(locKey, {
          locationName: locKey,
          onlineCount: isOnline ? 1 : 0,
          todayCount: isToday ? 1 : 0,
          totalCount: 1,
          latestSeenAt: r.lastSeenAt,
        });
      }
    }

    const locationStats = Array.from(byLocation.values()).sort((a, b) => {
      if (b.onlineCount !== a.onlineCount) return b.onlineCount - a.onlineCount;
      if (b.todayCount !== a.todayCount) return b.todayCount - a.todayCount;
      return b.latestSeenAt - a.latestSeenAt;
    });

    return {
      records,
      loading,
      onlineCount,
      todayCount,
      locationStats,
    };
  }, [records, nowTick]);
}
