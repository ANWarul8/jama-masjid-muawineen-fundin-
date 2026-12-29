// Persistent Service Worker for Exact Prayer-Time Web Push, Auto-Renewal & Video Call Alerts
// Imported into VitePWA Workbox SW (importScripts) or registered standalone at /sw-namaz-alerts.js

self.addEventListener('install', () => {
  if (typeof self.skipWaiting === 'function') {
    void self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  if (self.clients && typeof self.clients.claim === 'function') {
    event.waitUntil(self.clients.claim());
  }
});

const DB_NAME = 'masjid-namaz-sw-v1';
const STORE_NAME = 'schedules';
const SCHEDULE_KEY = 'active_schedule';
const SENT_KEY = 'sent_triggers';
const DECLINED_MEETINGS_KEY = 'declined_meetings';
const PUSH_META_KEY = 'push_meta';

function openSwDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readDbValue(key) {
  try {
    const db = await openSwDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeDbValue(key, value) {
  try {
    const db = await openSwDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore IndexedDB errors
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = self.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function markMeetingDeclinedLocally(meetingId) {
  if (!meetingId) return;
  const key = String(meetingId);
  const now = Date.now();
  const existing = (await readDbValue(DECLINED_MEETINGS_KEY)) || {};
  const pruned = {};
  const cutoff = now - 6 * 60 * 60 * 1000;
  for (const [id, ts] of Object.entries(existing)) {
    if (typeof ts === 'number' && ts > cutoff) {
      pruned[id] = ts;
    }
  }
  pruned[key] = now;
  await writeDbValue(DECLINED_MEETINGS_KEY, pruned);

  try {
    const list = await self.registration.getNotifications();
    for (const notif of list) {
      if (
        notif.tag === `meeting-live-${key}` ||
        (notif.data && String(notif.data.meetingId || '') === key)
      ) {
        notif.close();
      }
    }
  } catch {}
}

async function isMeetingDeclinedLocally(meetingId) {
  if (!meetingId) return false;
  const existing = (await readDbValue(DECLINED_MEETINGS_KEY)) || {};
  const ts = existing[String(meetingId)];
  return typeof ts === 'number' && Date.now() - ts < 6 * 60 * 60 * 1000;
}

async function markNamazSentLocally(sentId) {
  if (!sentId) return;
  const now = Date.now();
  const sentMap = (await readDbValue(SENT_KEY)) || {};
  sentMap[String(sentId)] = now;
  const cutoff = now - 3 * 24 * 60 * 60 * 1000;
  const pruned = {};
  for (const [k, ts] of Object.entries(sentMap)) {
    if (typeof ts === 'number' && ts > cutoff) pruned[k] = ts;
  }
  await writeDbValue(SENT_KEY, pruned);
}

async function scheduleTimestampTriggersIfSupported(items) {
  if (!Array.isArray(items)) return;
  if (typeof self.TimestampTrigger !== 'function') return;

  try {
    const existing = await self.registration.getNotifications({ includeTriggered: true });
    for (const notif of existing) {
      if (notif.tag && notif.tag.startsWith('namaz-sched-')) {
        notif.close();
      }
    }
  } catch {
    // ignore getNotifications errors on unsupported implementations
  }

  const now = Date.now();
  for (const item of items) {
    if (!item || typeof item.triggerAtMs !== 'number') continue;
    if (item.triggerAtMs <= now + 5000) continue;
    const pKey = item.prayerKey || item.key || 'fajr';
    const dayIdx = Number(item.dayIndex || 0);
    try {
      await self.registration.showNotification(item.title, {
        body: item.body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: `namaz-sched-${item.dateKey}-${pKey}`,
        silent: false,
        vibrate: [400, 150, 400, 150, 600],
        showTrigger: new self.TimestampTrigger(item.triggerAtMs),
        data: {
          type: 'namaz_alert',
          url: `/?playNamazAlert=${encodeURIComponent(pKey)}&day=${dayIdx}`,
          prayerKey: pKey,
          dayIndex: dayIdx,
          hadithId: item.hadithId || '',
          prayerTimeStr: item.prayerTimeStr || '',
          title: item.title,
          body: item.body,
          scheduled: true,
        },
      });
    } catch {
      // Browser declined TimestampTrigger; server Web Push handles closed-app delivery
    }
  }
}

async function checkPendingScheduleFromSw() {
  const payload = await readDbValue(SCHEDULE_KEY);
  if (!payload || !payload.enabled || payload.userSilent || !Array.isArray(payload.items)) return;

  const sentMap = (await readDbValue(SENT_KEY)) || {};
  const now = Date.now();
  let changed = false;

  for (const item of payload.items) {
    if (!item || typeof item.triggerAtMs !== 'number' || typeof item.prayerAtMs !== 'number') continue;
    const pKey = item.prayerKey || item.key || 'fajr';
    const dayIdx = Number(item.dayIndex || 0);
    const catchupEnd = item.prayerAtMs + 2 * 60 * 1000;
    const sentId = `${item.dateKey}_${pKey}`;
    if (now >= item.triggerAtMs && now <= catchupEnd && !sentMap[sentId]) {
      sentMap[sentId] = now;
      changed = true;
      try {
        await self.registration.showNotification(item.title, {
          body: item.body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `namaz-alert-${item.dateKey}-${pKey}`,
          renotify: true,
          requireInteraction: true,
          silent: false,
          vibrate: [400, 150, 400, 150, 600],
          actions: [
            { action: 'listen', title: 'Listen Fazilat' },
            { action: 'dismiss', title: 'Dismiss' },
          ],
          data: {
            type: 'namaz_alert',
            url: `/?playNamazAlert=${encodeURIComponent(pKey)}&day=${dayIdx}`,
            prayerKey: pKey,
            dayIndex: dayIdx,
            hadithId: item.hadithId || '',
            prayerTimeStr: item.prayerTimeStr || '',
            locationName: payload.locationName || '',
            title: item.title,
            body: item.body,
          },
        });
      } catch {
        // ignore permission loss
      }
    }
  }

  if (changed) {
    const cutoff = now - 3 * 24 * 60 * 60 * 1000;
    const pruned = {};
    for (const [k, ts] of Object.entries(sentMap)) {
      if (typeof ts === 'number' && ts > cutoff) pruned[k] = ts;
    }
    await writeDbValue(SENT_KEY, pruned);
  }
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  if (data.type === 'SKIP_WAITING' && typeof self.skipWaiting === 'function') {
    void self.skipWaiting();
    return;
  }

  if (data.type === 'DECLINE_MEETING_LOCAL' && data.meetingId) {
    event.waitUntil(markMeetingDeclinedLocally(data.meetingId));
    return;
  }

  if (data.type === 'MARK_NAMAZ_SENT' && data.sentId) {
    event.waitUntil(markNamazSentLocally(data.sentId));
    return;
  }

  if (data.type === 'VIDEO_DOWNLOAD_NOTIFY' && data.payload) {
    const p = data.payload;
    const dlId = String(p.id || 'video');
    const tag = `video-dl-${dlId}`;
    event.waitUntil(
      (async () => {
        try {
          if (self.Notification && self.Notification.permission !== 'granted') return;
          const isComplete = p.status === 'complete';
          const isError = p.status === 'error';
          const isCancelled = p.status === 'cancelled';
          await self.registration.showNotification(String(p.title || '9:16 Video Download'), {
            body: String(p.body || ''),
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag,
            silent: !isComplete && !isError,
            renotify: isComplete || isError || isCancelled,
            requireInteraction: isError,
            actions: isError
              ? [
                  { action: 'retry_video_download', title: 'Retry Download' },
                  { action: 'dismiss_video_download', title: 'Dismiss' },
                ]
              : isComplete
                ? [{ action: 'open_video_download', title: 'Open' }]
                : [],
            data: {
              type: 'video_download',
              id: dlId,
              status: String(p.status || 'downloading'),
              fileName: String(p.fileName || ''),
              url: '/?openPoetryVideoDownload=' + encodeURIComponent(dlId),
            },
          });
        } catch {
          // ignore notification permission revocation
        }
      })()
    );
    return;
  }

  if (data.type === 'VIDEO_DOWNLOAD_CLOSE_NOTIF' && data.id) {
    const targetTag = `video-dl-${String(data.id)}`;
    event.waitUntil(
      (async () => {
        try {
          const list = await self.registration.getNotifications({ tag: targetTag });
          for (const n of list) n.close();
        } catch {
          // ignore
        }
      })()
    );
    return;
  }

  if (data.type === 'SYNC_PUSH_META' && data.payload) {
    event.waitUntil(
      (async () => {
        const existing = (await readDbValue(PUSH_META_KEY)) || {};
        await writeDbValue(PUSH_META_KEY, {
          ...existing,
          vapidPublicKey: data.payload.vapidPublicKey || existing.vapidPublicKey || '',
          deviceId: data.payload.deviceId || existing.deviceId || '',
          platform: data.payload.platform || existing.platform || 'desktop',
          language: data.payload.language || existing.language || 'ur',
          updatedAt: Date.now(),
        });
      })()
    );
    return;
  }

  if (data.type !== 'SYNC_PRAYER_SCHEDULE') return;

  event.waitUntil(
    (async () => {
      await writeDbValue(SCHEDULE_KEY, data.payload || null);
      if (data.payload && data.payload.enabled && !data.payload.userSilent) {
        await scheduleTimestampTriggersIfSupported(data.payload.items);
      } else if (typeof self.TimestampTrigger === 'function') {
        try {
          const existing = await self.registration.getNotifications({ includeTriggered: true });
          for (const notif of existing) {
            if (notif.tag && notif.tag.startsWith('namaz-sched-')) {
              notif.close();
            }
          }
        } catch {
          // ignore
        }
      }
    })()
  );
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'namaz-alert-check') {
    event.waitUntil(checkPendingScheduleFromSw());
  }
});

// Automatic Push Subscription Renewal when the browser rotates endpoints while the app is closed
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const meta = (await readDbValue(PUSH_META_KEY)) || {};
        let vapidKey = String(meta.vapidPublicKey || '').trim();

        if (!vapidKey) {
          try {
            const keyRes = await fetch('/api/push/vapid-public-key', { cache: 'no-store' });
            if (keyRes.ok) {
              const keyJson = await keyRes.json();
              if (keyJson && keyJson.publicKey) {
                vapidKey = String(keyJson.publicKey).trim();
              }
            }
          } catch {}
        }

        let applicationServerKey =
          event.oldSubscription &&
          event.oldSubscription.options &&
          event.oldSubscription.options.applicationServerKey
            ? event.oldSubscription.options.applicationServerKey
            : null;

        if (!applicationServerKey && vapidKey) {
          applicationServerKey = urlBase64ToUint8Array(vapidKey).buffer;
        }

        if (!applicationServerKey) return;

        const newSub = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        });

        const subJson = newSub.toJSON();
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription: subJson,
            platform: meta.platform || 'desktop',
          }),
        });

        // Re-bind the active 7-day Namaz schedule to the newly rotated push subscription
        const sched = await readDbValue(SCHEDULE_KEY);
        if (sched && meta.deviceId && Array.isArray(sched.items)) {
          await fetch('/api/namaz/schedule', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              deviceId: meta.deviceId,
              subscription: subJson,
              enabled: Boolean(sched.enabled),
              userSilent: Boolean(sched.userSilent),
              language: meta.language || 'ur',
              locationName: sched.locationName || 'Daharpur',
              items: sched.items,
            }),
          });
        }

        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          if ('postMessage' in client) {
            client.postMessage({ type: 'PUSH_SUBSCRIPTION_REFRESHED' });
          }
        }
      } catch {
        // Non-fatal: client will self-heal on next foreground visit
      }
    })()
  );
});

// Real Web Push delivery for closed/backgrounded web apps & PWAs (Exact Prayer Time & Video Calls)
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    try {
      payload = { body: event.data ? event.data.text() : '' };
    } catch {
      payload = {};
    }
  }

  // 1. Host ended call — dismiss lingering call notification cleanly on all devices
  if (payload && payload.type === 'meeting_ended') {
    const endedId = payload.meetingId || '';
    event.waitUntil(
      (async () => {
        try {
          const list = await self.registration.getNotifications();
          for (const notif of list) {
            if (
              !endedId ||
              notif.tag === `meeting-live-${endedId}` ||
              (notif.data && String(notif.data.meetingId || '') === String(endedId))
            ) {
              notif.close();
            }
          }
          const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
          for (const client of clientList) {
            if ('postMessage' in client) {
              client.postMessage({ type: 'MEETING_ENDED_PUSH', meetingId: String(endedId) });
            }
          }
        } catch {}
      })()
    );
    return;
  }

  // 2. Real-Time Exact Prayer-Start Background Push Alarm
  if (payload && payload.type === 'namaz_alert') {
    const prayerKey = String(payload.prayerKey || 'fajr');
    const dateKey = String(payload.dateKey || new Date().toISOString().slice(0, 10));
    const dayIndex = Number(payload.dayIndex || 0);
    const isTest = Boolean(payload.isTest);
    const sentId = `${dateKey}_${prayerKey}`;
    const title = payload.notificationTitle || 'نماز کا وقت ہو گیا ہے · اوقاتِ نماز الرٹ';
    const body =
      payload.body ||
      'نماز کا وقت شروع ہو گیا ہے — اردو فضیلت و حدیث سننے کے لیے دبائیں۔';
    const deepLinkUrl =
      payload.url || `/?playNamazAlert=${encodeURIComponent(prayerKey)}&day=${dayIndex}`;

    event.waitUntil(
      (async () => {
        if (!isTest) {
          const sentMap = (await readDbValue(SENT_KEY)) || {};
          if (sentMap[sentId]) {
            return;
          }
          await markNamazSentLocally(sentId);
        }

        await self.registration.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: isTest ? `namaz-test-${Date.now()}` : `namaz-alert-${dateKey}-${prayerKey}`,
          renotify: true,
          requireInteraction: true,
          silent: false,
          vibrate: [400, 150, 400, 150, 600],
          actions: [
            { action: 'listen', title: 'Listen Fazilat' },
            { action: 'dismiss', title: 'Dismiss' },
          ],
          data: {
            type: 'namaz_alert',
            isTest,
            prayerKey,
            dateKey,
            dayIndex,
            hadithId: payload.hadithId || '',
            prayerTimeStr: payload.prayerTimeStr || '',
            locationName: payload.locationName || '',
            title,
            body,
            url: deepLinkUrl,
          },
        });

        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          if ('postMessage' in client) {
            client.postMessage({
              type: 'INCOMING_NAMAZ_PUSH',
              namaz: {
                prayerKey,
                dateKey,
                dayIndex,
                hadithId: payload.hadithId || '',
                prayerTimeStr: payload.prayerTimeStr || '',
                locationName: payload.locationName || '',
                title,
                body,
                isTest,
              },
            });
          }
        }
      })()
    );
    return;
  }

  // 2b. Mosque Announcement Push Notification (works even when app is closed)
  if (payload && payload.type === 'announcement_alert') {
    const announcementId = String(payload.announcementId || Date.now());
    const title = payload.notificationTitle || '🕌 مسجد کا نیا اعلان';
    const body = payload.body || 'جامع مسجد کی جانب سے نیا اعلان جاری کیا گیا ہے — پڑھنے کے لیے دبائیں۔';
    const deepLinkUrl = payload.url || `/?openAnnouncement=${encodeURIComponent(announcementId)}`;

    event.waitUntil(
      (async () => {
        await self.registration.showNotification(title, {
          body,
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `announcement-${announcementId}`,
          renotify: true,
          requireInteraction: payload.priority === 'urgent',
          silent: false,
          vibrate: payload.priority === 'urgent' ? [500, 150, 500, 150, 500] : [300, 150, 300],
          data: {
            type: 'announcement_alert',
            announcementId,
            url: deepLinkUrl,
          },
        });

        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          if ('postMessage' in client) {
            client.postMessage({
              type: 'INCOMING_ANNOUNCEMENT_PUSH',
              announcementId,
              title,
              body,
            });
          }
        }
      })()
    );
    return;
  }

  // 3. Incoming Live Group Video Call Push (WhatsApp-style ringing cadence)
  const isMeeting = payload && payload.type === 'meeting_started';
  const isTestPush = payload && payload.type === 'test_push';
  const meetingId = String(payload.meetingId || Date.now());
  const title =
    payload.notificationTitle ||
    (isMeeting
      ? `📹 Live Video Call: ${payload.title || 'Committee Call'}`
      : isTestPush
        ? 'Closed-App Push Alert Working!'
        : 'Jama Masjid Daharpur');
  const body =
    payload.body ||
    (isMeeting
      ? `${payload.hostName || 'Host'} ne video call shuru ki hai — 1-tap se judne ke liye kholein.`
      : isTestPush
        ? 'Mubarak! App band hone par bhi aapke phone par notification aayega.'
        : 'New committee announcement');

  event.waitUntil(
    (async () => {
      if (isMeeting && (await isMeetingDeclinedLocally(meetingId))) {
        return;
      }

      await self.registration.showNotification(title, {
        body,
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: isMeeting ? `meeting-live-${meetingId}` : isTestPush ? 'masjid-push-test' : 'masjid-push-alert',
        renotify: true,
        requireInteraction: isMeeting,
        silent: false,
        vibrate: isMeeting ? [800, 200, 800, 200, 800, 200, 800] : [300, 150, 300],
        actions: isMeeting
          ? [
              { action: 'join', title: 'Join Call' },
              { action: 'decline', title: 'Decline' },
            ]
          : [],
        data: {
          type: payload.type || 'general',
          meetingId,
          url: isMeeting ? '/?joinMeeting=1' : payload.url || '/',
        },
      });

      if (isMeeting) {
        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          if ('postMessage' in client) {
            client.postMessage({
              type: 'INCOMING_MEETING_PUSH',
              meeting: {
                id: meetingId,
                title: payload.title || 'Live Video Meeting',
                hostName: payload.hostName || 'Host',
                hostRole: payload.hostRole || 'sadar',
                startedAt: payload.startedAt || new Date().toISOString(),
              },
            });
          }
        }
      }
    })()
  );
});

const VIDEO_BG_CACHE_NAME = 'muawineen-video-downloads-v1';

async function broadcastToClients(message) {
  try {
    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientList) {
      if ('postMessage' in client) {
        client.postMessage(message);
      }
    }
  } catch {
    // ignore
  }
}

self.addEventListener('backgroundfetchsuccess', (event) => {
  const bgFetch = event.registration;
  const dlId = String(bgFetch.id || 'video');
  event.waitUntil(
    (async () => {
      try {
        const records = await bgFetch.matchAll();
        const cache = await caches.open(VIDEO_BG_CACHE_NAME);
        let storedUrl = '';
        let sizeBytes = 0;

        for (const record of records) {
          const resp = await record.responseReady;
          if (resp && resp.ok) {
            storedUrl = record.request.url;
            const cl = Number(resp.headers.get('content-length') || 0);
            if (Number.isFinite(cl) && cl > 0) sizeBytes = cl;
            await cache.put(record.request, resp.clone());
          }
        }

        if (typeof event.updateUI === 'function') {
          await event.updateUI({ title: 'Download Complete – Tap to open' }).catch(() => {});
        }

        await broadcastToClients({
          type: 'VIDEO_BG_FETCH_SUCCESS',
          id: dlId,
          cacheName: VIDEO_BG_CACHE_NAME,
          storedUrl,
          sizeBytes,
        });

        await self.registration.showNotification('Download Complete – Tap to open', {
          body: 'Your 9:16 poetry video is ready to save.',
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `video-dl-${dlId}`,
          renotify: true,
          actions: [{ action: 'open_video_download', title: 'Open Video' }],
          data: {
            type: 'video_download',
            id: dlId,
            status: 'complete',
            storedUrl,
            url: '/?openPoetryVideoDownload=' + encodeURIComponent(dlId),
          },
        });
      } catch {
        await broadcastToClients({ type: 'VIDEO_BG_FETCH_FAIL', id: dlId, reason: 'SAVE_ERROR' });
      }
    })()
  );
});

self.addEventListener('backgroundfetchfail', (event) => {
  const bgFetch = event.registration;
  const dlId = String(bgFetch.id || 'video');
  event.waitUntil(
    (async () => {
      if (typeof event.updateUI === 'function') {
        await event.updateUI({ title: 'Download interrupted — tap to retry' }).catch(() => {});
      }
      await broadcastToClients({
        type: 'VIDEO_BG_FETCH_FAIL',
        id: dlId,
        reason: bgFetch.failureReason || 'NETWORK_ERROR',
      });
      try {
        await self.registration.showNotification('Video Download Interrupted', {
          body: 'Connection dropped while downloading your 9:16 video.',
          icon: '/pwa-192x192.png',
          badge: '/pwa-192x192.png',
          tag: `video-dl-${dlId}`,
          renotify: true,
          requireInteraction: true,
          actions: [
            { action: 'retry_video_download', title: 'Retry Download' },
            { action: 'dismiss_video_download', title: 'Dismiss' },
          ],
          data: {
            type: 'video_download',
            id: dlId,
            status: 'error',
            url: '/?openPoetryVideoDownload=' + encodeURIComponent(dlId),
          },
        });
      } catch {
        // ignore permission loss
      }
    })()
  );
});

self.addEventListener('backgroundfetchabort', (event) => {
  const bgFetch = event.registration;
  const dlId = String(bgFetch.id || 'video');
  event.waitUntil(
    (async () => {
      await broadcastToClients({ type: 'VIDEO_BG_FETCH_ABORT', id: dlId });
      try {
        const list = await self.registration.getNotifications({ tag: `video-dl-${dlId}` });
        for (const n of list) n.close();
      } catch {
        // ignore
      }
    })()
  );
});

self.addEventListener('backgroundfetchclick', (event) => {
  const dlId = String((event.registration && event.registration.id) || '');
  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({ type: 'OPEN_VIDEO_DOWNLOAD', id: dlId });
          await client.focus();
          return;
        }
      }
      if (self.clients.openWindow) {
        await self.clients.openWindow('/?openPoetryVideoDownload=' + encodeURIComponent(dlId));
      }
    })()
  );
});

self.addEventListener('notificationclick', (event) => {
  const notif = event.notification;
  const tag = notif && notif.tag ? notif.tag : '';
  const data = (notif && notif.data) || {};
  const isMeeting = tag.startsWith('meeting-') || data.type === 'meeting_started';
  const isNamaz = tag.startsWith('namaz-') || data.type === 'namaz_alert';
  const isAnnouncement = tag.startsWith('announcement-') || data.type === 'announcement_alert';
  const isVideoDownload = tag.startsWith('video-dl-') || data.type === 'video_download';

  if (isVideoDownload) {
    notif.close();
    if (event.action === 'dismiss_video_download') return;
    const isRetry = event.action === 'retry_video_download';
    const dlId = String(data.id || '');
    event.waitUntil(
      (async () => {
        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          if ('focus' in client) {
            client.postMessage({
              type: isRetry ? 'RETRY_VIDEO_DOWNLOAD' : 'OPEN_VIDEO_DOWNLOAD',
              id: dlId,
              storedUrl: data.storedUrl || '',
            });
            await client.focus();
            return;
          }
        }
        if (self.clients.openWindow) {
          await self.clients.openWindow(
            '/?openPoetryVideoDownload=' + encodeURIComponent(dlId) + (isRetry ? '&retry=1' : '')
          );
        }
      })()
    );
    return;
  }

  if (!isMeeting && !isNamaz && !isAnnouncement) return;

  notif.close();

  if (isMeeting && (event.action === 'decline' || event.action === 'silence')) {
    const meetingId = String(data.meetingId || '');
    event.waitUntil(
      (async () => {
        await markMeetingDeclinedLocally(meetingId);
        const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of clientList) {
          if ('postMessage' in client) {
            client.postMessage({ type: 'DECLINE_MEETING_LOCAL', meetingId });
          }
        }
      })()
    );
    return;
  }

  if (isNamaz && event.action === 'dismiss') {
    return;
  }

  const targetUrl = isMeeting
    ? '/?joinMeeting=1'
    : isAnnouncement
      ? data.url || `/?openAnnouncement=${encodeURIComponent(data.announcementId || '1')}`
      : data.url || `/?playNamazAlert=${encodeURIComponent(data.prayerKey || 'fajr')}&day=${Number(data.dayIndex || 0)}`;

  event.waitUntil(
    (async () => {
      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        if ('focus' in client) {
          if ('postMessage' in client) {
            if (isMeeting) {
              client.postMessage({
                type: 'OPEN_VIDEO_MEETING',
                meetingId: data.meetingId || null,
              });
            } else if (isAnnouncement) {
              client.postMessage({
                type: 'OPEN_ANNOUNCEMENT',
                announcementId: data.announcementId || null,
              });
            } else if (isNamaz) {
              client.postMessage({
                type: 'PLAY_NAMAZ_ALERT',
                namaz: {
                  prayerKey: data.prayerKey || 'fajr',
                  dayIndex: Number(data.dayIndex || 0),
                  hadithId: data.hadithId || '',
                  prayerTimeStr: data.prayerTimeStr || '',
                  locationName: data.locationName || '',
                  title: data.title || '',
                  body: data.body || '',
                  isTest: Boolean(data.isTest),
                },
              });
            }
          }
          await client.focus();
          return;
        }
      }
      if (self.clients.openWindow) {
        await self.clients.openWindow(targetUrl);
      }
    })()
  );
});
