/**
 * Resilient Live Urdu News client with:
 * - Persistent localStorage cache (migrates legacy sessionStorage v1)
 * - Tier 1: Same-origin /api/urdu-news with AbortController timeout & 2 backoff retries
 * - Tier 2: Direct HTTPS RSS-to-JSON mirror fallback (allowlisted HTTPS feeds only)
 * - Tier 3: Graceful stale-cache fallback so devices keep reading saved headlines
 * - Clear error classification (offline / timeout / network / server / empty)
 */

export interface UrduNewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  sourceId?: string;
  publishedAt: string;
  publishedMs?: number;
  imageUrl?: string;
}

export type UrduNewsErrorKind = 'offline' | 'timeout' | 'network' | 'server' | 'empty';
export type UrduNewsSourceMode = 'live' | 'mirror' | 'cache';

export interface UrduNewsSourceHealth {
  id: string;
  name: string;
  ok: boolean;
  count: number;
  via: 'direct' | 'mirror' | 'failed';
  error?: string;
}

interface CachedUrduNewsPayload {
  cachedAtMs: number;
  fetchedAt: string;
  sources: string[];
  items: UrduNewsItem[];
  sourceMode?: UrduNewsSourceMode;
}

interface ServerUrduNewsResponse {
  ok?: boolean;
  cached?: boolean;
  stale?: boolean;
  partial?: boolean;
  fetchedAt?: string;
  sources?: Array<string | { id?: string; name?: string }>;
  sourceHealth?: UrduNewsSourceHealth[];
  items?: UrduNewsItem[];
  articles?: UrduNewsItem[];
  error?: string;
}

export interface UrduNewsFetchOutcome {
  ok: boolean;
  items: UrduNewsItem[];
  sources: string[];
  fetchedAt: string | null;
  stale: boolean;
  partial: boolean;
  sourceMode: UrduNewsSourceMode | null;
  errorKind: UrduNewsErrorKind | null;
  httpStatus?: number;
  sourceHealth?: UrduNewsSourceHealth[];
}

const LOCAL_CACHE_KEY = 'urdu_news_feed_cache_v2';
const LEGACY_SESSION_CACHE_KEY = 'urdu_news_feed_cache_v1';

/** Fresh window before background refresh runs automatically */
export const URDU_NEWS_FRESH_TTL_MS = 10 * 60 * 1000;
/** Max age for keeping saved offline headlines readable on flaky networks */
const URDU_NEWS_STALE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const CLIENT_MIRROR_FEEDS: Array<{ id: string; name: string; url: string }> = [
  { id: 'bbc_urdu', name: 'بی بی سی اردو (BBC Urdu)', url: 'https://feeds.bbci.co.uk/urdu/rss.xml' },
  {
    id: 'independent_urdu',
    name: 'انڈپینڈنٹ اردو (Independent Urdu)',
    url: 'https://www.independenturdu.com/rss.xml',
  },
  {
    id: 'google_urdu_india',
    name: 'ہندوستان اردو خبریں (India Urdu Media)',
    url: 'https://news.google.com/rss?hl=ur&gl=IN&ceid=IN:ur',
  },
];

export function sanitizeSafeHttpsUrl(raw: string | undefined | null): string | undefined {
  if (!raw || typeof raw !== 'string') return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:') {
      parsed.protocol = 'https:';
    }
    if (parsed.protocol !== 'https:') return undefined;
    if (!parsed.hostname) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function stripMarkupToText(raw: string): string {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeItems(items: UrduNewsItem[]): UrduNewsItem[] {
  const clean: UrduNewsItem[] = [];
  for (const item of items) {
    if (!item || typeof item.title !== 'string') continue;
    const safeLink = sanitizeSafeHttpsUrl(item.link);
    if (!safeLink) continue;
    const safeImage = item.imageUrl ? sanitizeSafeHttpsUrl(item.imageUrl) : undefined;
    clean.push({
      id: item.id || `${item.source || 'news'}_${safeLink.slice(-16)}`,
      title: stripMarkupToText(item.title).slice(0, 260),
      summary: stripMarkupToText(item.summary || '').slice(0, 320),
      link: safeLink,
      source: stripMarkupToText(item.source || 'Urdu News'),
      sourceId: item.sourceId,
      publishedAt: item.publishedAt || new Date().toISOString(),
      publishedMs:
        typeof item.publishedMs === 'number'
          ? item.publishedMs
          : Date.parse(item.publishedAt || '') || Date.now(),
      ...(safeImage ? { imageUrl: safeImage } : {}),
    });
  }
  return clean;
}

export function loadPersistedUrduNews(): (CachedUrduNewsPayload & { isFresh: boolean }) | null {
  if (typeof window === 'undefined') return null;

  const tryParse = (raw: string | null): CachedUrduNewsPayload | null => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<CachedUrduNewsPayload>;
      if (
        typeof parsed.cachedAtMs === 'number' &&
        Date.now() - parsed.cachedAtMs < URDU_NEWS_STALE_MAX_AGE_MS &&
        Array.isArray(parsed.items) &&
        parsed.items.length > 0
      ) {
        const items = normalizeItems(parsed.items);
        if (items.length === 0) return null;
        return {
          cachedAtMs: parsed.cachedAtMs,
          fetchedAt: parsed.fetchedAt || new Date(parsed.cachedAtMs).toISOString(),
          sources: Array.isArray(parsed.sources)
            ? parsed.sources.filter((s): s is string => typeof s === 'string' && Boolean(s))
            : Array.from(new Set(items.map((it) => it.source).filter(Boolean))),
          items,
          sourceMode: parsed.sourceMode || 'live',
        };
      }
    } catch {
      return null;
    }
    return null;
  };

  try {
    const local = tryParse(window.localStorage.getItem(LOCAL_CACHE_KEY));
    if (local) {
      return { ...local, isFresh: Date.now() - local.cachedAtMs < URDU_NEWS_FRESH_TTL_MS };
    }
  } catch {
    // ignore storage errors
  }

  // One-time seamless migration from legacy sessionStorage v1 cache
  try {
    const legacy = tryParse(window.sessionStorage.getItem(LEGACY_SESSION_CACHE_KEY));
    if (legacy) {
      savePersistedUrduNews(legacy);
      return { ...legacy, isFresh: Date.now() - legacy.cachedAtMs < URDU_NEWS_FRESH_TTL_MS };
    }
  } catch {
    // ignore storage errors
  }

  return null;
}

export function savePersistedUrduNews(payload: CachedUrduNewsPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  options?: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

function classifyFetchError(err: unknown, httpStatus?: number): UrduNewsErrorKind {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return 'offline';
  }
  if (typeof httpStatus === 'number' && httpStatus >= 500) {
    return 'server';
  }
  if (typeof httpStatus === 'number' && httpStatus >= 400) {
    return 'server';
  }
  if (err instanceof DOMException && err.name === 'AbortError') {
    return 'timeout';
  }
  if (err instanceof Error && err.name === 'AbortError') {
    return 'timeout';
  }
  return 'network';
}

async function fetchDirectMirrorFallback(): Promise<{
  items: UrduNewsItem[];
  sources: string[];
}> {
  const results = await Promise.allSettled(
    CLIENT_MIRROR_FEEDS.map(async (feed) => {
      const mirrorUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
      const resp = await fetchWithTimeout(mirrorUrl, 8500, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!resp.ok) return [] as UrduNewsItem[];
      const data = (await resp.json()) as {
        status?: string;
        items?: Array<{
          title?: string;
          link?: string;
          description?: string;
          pubDate?: string;
          thumbnail?: string;
          enclosure?: { link?: string };
        }>;
      };
      if (data.status !== 'ok' || !Array.isArray(data.items)) return [] as UrduNewsItem[];

      const mapped: UrduNewsItem[] = [];
      for (const raw of data.items.slice(0, 12)) {
        const safeLink = sanitizeSafeHttpsUrl(raw?.link);
        const title = stripMarkupToText(raw?.title || '');
        if (!safeLink || !title) continue;
        const parsedMs = raw?.pubDate ? Date.parse(raw.pubDate) : NaN;
        const publishedMs = Number.isNaN(parsedMs) ? Date.now() : parsedMs;
        const imageUrl =
          sanitizeSafeHttpsUrl(raw?.thumbnail) ||
          sanitizeSafeHttpsUrl(raw?.enclosure?.link);
        mapped.push({
          id: `${feed.id}_${safeLink.slice(-14)}`,
          title: title.slice(0, 260),
          summary: stripMarkupToText(raw?.description || '').slice(0, 320),
          link: safeLink,
          source: feed.name,
          sourceId: feed.id,
          publishedAt: new Date(publishedMs).toISOString(),
          publishedMs,
          ...(imageUrl && imageUrl.startsWith('https://') ? { imageUrl } : {}),
        });
      }
      return mapped;
    })
  );

  const seen = new Set<string>();
  const merged: UrduNewsItem[] = [];
  for (const r of results) {
    if (r.status !== 'fulfilled') continue;
    for (const item of r.value) {
      const key = item.title.toLowerCase().slice(0, 72);
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
  }
  merged.sort((a, b) => (b.publishedMs || 0) - (a.publishedMs || 0));
  const items = merged.slice(0, 36);
  const sources = Array.from(new Set(items.map((it) => it.source).filter(Boolean)));
  return { items, sources };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function fetchLiveUrduNews(options?: {
  forceRefresh?: boolean;
  onRetryAttempt?: (attempt: number, maxRetries: number) => void;
}): Promise<UrduNewsFetchOutcome> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const maxRetries = 2;
  const cached = loadPersistedUrduNews();

  // Fast offline handling: immediately serve saved localStorage headlines if present
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (cached && cached.items.length > 0) {
      return {
        ok: true,
        items: cached.items,
        sources: cached.sources,
        fetchedAt: cached.fetchedAt,
        stale: true,
        partial: false,
        sourceMode: 'cache',
        errorKind: 'offline',
      };
    }
    return {
      ok: false,
      items: [],
      sources: [],
      fetchedAt: null,
      stale: false,
      partial: false,
      sourceMode: null,
      errorKind: 'offline',
    };
  }

  // Tier 1: Primary same-origin backend proxy (/api/urdu-news) with retry & backoff
  const endpoint = forceRefresh ? '/api/urdu-news?refresh=1' : '/api/urdu-news';
  let lastErrorKind: UrduNewsErrorKind = 'network';
  let lastStatus: number | undefined;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    if (attempt > 0) {
      options?.onRetryAttempt?.(attempt, maxRetries);
      await wait(attempt === 1 ? 800 : 1800);
    }

    try {
      const resp = await fetchWithTimeout(endpoint, 12000, {
        method: 'GET',
        cache: forceRefresh ? 'no-store' : 'default',
        headers: { Accept: 'application/json' },
      });
      lastStatus = resp.status;

      if (!resp.ok) {
        lastErrorKind = classifyFetchError(null, resp.status);
        // Only retry on 5xx / 429 / 408
        if (resp.status >= 400 && resp.status < 500 && resp.status !== 408 && resp.status !== 429) {
          break;
        }
        continue;
      }

      const data = (await resp.json()) as ServerUrduNewsResponse;
      const rawItems = Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.articles)
          ? data.articles
          : [];
      const items = normalizeItems(rawItems);
      const sources = Array.isArray(data.sources)
        ? data.sources
            .map((s) => (typeof s === 'string' ? s : typeof s?.name === 'string' ? s.name : ''))
            .filter(Boolean)
        : Array.from(new Set(items.map((it) => it.source).filter(Boolean)));

      if (data.ok && items.length > 0) {
        const fetchedAt = data.fetchedAt || new Date().toISOString();
        const isStale = Boolean(data.stale);
        if (!isStale) {
          savePersistedUrduNews({
            cachedAtMs: Date.now(),
            fetchedAt,
            sources,
            items,
            sourceMode: 'live',
          });
        }
        return {
          ok: true,
          items,
          sources,
          fetchedAt,
          stale: isStale,
          partial: Boolean(data.partial),
          sourceMode: isStale ? 'cache' : 'live',
          errorKind: null,
          sourceHealth: data.sourceHealth,
        };
      }

      if (data.ok && items.length === 0) {
        lastErrorKind = 'empty';
        break;
      }
      lastErrorKind = 'server';
    } catch (err) {
      lastErrorKind = classifyFetchError(err);
    }
  }

  // Tier 2: Direct HTTPS RSS-to-JSON mirror fallback when /api/urdu-news fails on device
  try {
    const mirror = await fetchDirectMirrorFallback();
    if (mirror.items.length > 0) {
      const fetchedAt = new Date().toISOString();
      savePersistedUrduNews({
        cachedAtMs: Date.now(),
        fetchedAt,
        sources: mirror.sources,
        items: mirror.items,
        sourceMode: 'mirror',
      });
      return {
        ok: true,
        items: mirror.items,
        sources: mirror.sources,
        fetchedAt,
        stale: false,
        partial: true,
        sourceMode: 'mirror',
        errorKind: null,
      };
    }
  } catch {
    // fall through to localStorage cache
  }

  // Tier 3: Persistent localStorage stale cache fallback
  if (cached && cached.items.length > 0) {
    return {
      ok: true,
      items: cached.items,
      sources: cached.sources,
      fetchedAt: cached.fetchedAt,
      stale: true,
      partial: false,
      sourceMode: 'cache',
      errorKind: lastErrorKind,
      httpStatus: lastStatus,
    };
  }

  return {
    ok: false,
    items: [],
    sources: [],
    fetchedAt: null,
    stale: false,
    partial: false,
    sourceMode: null,
    errorKind: lastErrorKind,
    httpStatus: lastStatus,
  };
}

export function getUrduNewsErrorMessage(
  kind: UrduNewsErrorKind | null,
  lang: 'ur' | 'hi' | 'en',
  httpStatus?: number
): string {
  const statusSuffix = httpStatus ? ` (HTTP ${httpStatus})` : '';
  switch (kind) {
    case 'offline':
      return lang === 'ur'
        ? 'ڈیوائس آف لائن ہے — براہ کرم اپنا انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔'
        : lang === 'hi'
          ? 'डिवाइस ऑफ़लाइन है — कृपया अपना इंटरनेट कनेक्शन जाँचें और पुनः प्रयास करें।'
          : 'Your device appears offline. Check your internet connection and tap Retry.';
    case 'timeout':
      return lang === 'ur'
        ? 'نیوز سرور سے جواب آنے میں زیادہ وقت لگ گیا (ٹائم آؤٹ)۔ دوبارہ کوشش کریں۔'
        : lang === 'hi'
          ? 'न्यूज़ सर्वर से जवाब मिलने में समय अधिक लगा (टाइम-आउट)। पुनः प्रयास करें।'
          : 'The news server took too long to respond (timeout). Please tap Retry.';
    case 'server':
      return lang === 'ur'
        ? `نیوز سروس عارضی طور پر مصروف یا بند ہے${statusSuffix}۔ کچھ لمحوں بعد دوبارہ کوشش کریں۔`
        : lang === 'hi'
          ? `न्यूज़ सेवा अस्थायी रूप से व्यस्त या उपलब्ध नहीं है${statusSuffix}। कुछ देर बाद पुनः प्रयास करें।`
          : `The news service is temporarily unavailable${statusSuffix}. Please try again shortly.`;
    case 'empty':
      return lang === 'ur'
        ? 'اس وقت کوئی تازہ خبر دستیاب نہیں، تھوڑی دیر بعد ریفریش کریں۔'
        : lang === 'hi'
          ? 'इस समय कोई ताज़ा ख़बर उपलब्ध नहीं है, कृपया थोड़ी देर बाद रिफ्रेश करें।'
          : 'No headlines returned right now. Tap Refresh to try again.';
    case 'network':
    default:
      return lang === 'ur'
        ? 'نیوز فیڈ سرور سے رابطہ عارضی طور پر بلاک یا منقطع ہے — دوبارہ کوشش کریں۔'
        : lang === 'hi'
          ? 'न्यूज़ फ़ीड सर्वर से संपर्क अस्थायी रूप से बाधित है — कृपया पुनः प्रयास करें।'
          : 'Could not connect to the news feed proxy right now. Please tap Retry.';
  }
}
