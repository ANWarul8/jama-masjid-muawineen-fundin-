import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import {
  AlertTriangle,
  ExternalLink,
  ImagePlus,
  Loader2,
  MapPin,
  MessageSquarePlus,
  Newspaper,
  RefreshCw,
  Send,
  ShoppingBag,
  Square,
  Trash2,
  User,
  Users,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { useMosque } from '../context/MosqueContext';
import { usePrayerAlerts } from '../context/PrayerAlertContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { sanitizeInstitutionalLabel } from '../lib/privacySanitizer';
import {
  speakUrduMaleTts,
  stopPrayerVoice,
  VoicePlaybackStatus,
} from '../lib/prayerFazilat';
import {
  fetchLiveUrduNews,
  getUrduNewsErrorMessage,
  loadPersistedUrduNews,
  sanitizeSafeHttpsUrl,
  type UrduNewsErrorKind,
  type UrduNewsItem,
  type UrduNewsSourceMode,
} from '../lib/urduNewsClient';

type HubSubTab = 'posts' | 'news';
type PostFilter = 'all' | 'mine';
type PostCategory = 'general' | 'islamic' | 'event' | 'poster';

interface CommunityPostRecord {
  id: string;
  authorName: string;
  authorId: string;
  authorUid?: string;
  authorLocation?: string;
  category: PostCategory;
  text: string;
  imageDataUrl?: string;
  createdAt: string;
  createdAtMs: number;
}

interface CommunityNewsHubViewProps {
  onOpenShopping?: () => void;
}

const AUTHOR_ID_STORAGE_KEY = 'community_author_id_v1';
const AUTHOR_NAME_STORAGE_KEY = 'community_author_name_v1';
const HIDDEN_POSTS_STORAGE_KEY = 'community_hidden_posts_v1';

function getOrCreateLocalAuthorId(): string {
  try {
    const existing = localStorage.getItem(AUTHOR_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated = `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(AUTHOR_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `guest_${Date.now().toString(36)}`;
  }
}

function loadSavedAuthorName(): string {
  try {
    return localStorage.getItem(AUTHOR_NAME_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function loadHiddenPostIds(): string[] {
  try {
    const raw = localStorage.getItem(HIDDEN_POSTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === 'string');
    }
  } catch {
    // ignore
  }
  return [];
}

/**
 * Resizes and compresses an uploaded photo/poster to fit cleanly inside Firestore (< 380 KB Data URL).
 */
async function compressPosterImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 960;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unsupported'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.76;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 360_000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        if (dataUrl.length > 395_000) {
          // Downscale once more if image has very high entropy
          const scale = 0.72;
          canvas.width = Math.max(320, Math.round(width * scale));
          canvas.height = Math.max(320, Math.round(height * scale));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function formatRelativeTime(ms: number, lang: 'ur' | 'hi' | 'en'): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) {
    return lang === 'ur' ? 'ابھی' : lang === 'hi' ? 'अभी' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === 'ur'
      ? `${diffMin} منٹ پہلے`
      : lang === 'hi'
        ? `${diffMin} मिनट पहले`
        : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return lang === 'ur'
      ? `${diffHr} گھنٹے پہلے`
      : lang === 'hi'
        ? `${diffHr} घंटे पहले`
        : `${diffHr}h ago`;
  }
  const d = new Date(ms);
  return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatNewsDateUrdu(isoStr: string): string {
  const ms = Date.parse(isoStr);
  if (Number.isNaN(ms)) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - ms) / 60000));
  if (diffMin < 60) return `${diffMin || 1} منٹ پہلے`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} گھنٹے پہلے`;
  return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const CommunityNewsHubView: React.FC<CommunityNewsHubViewProps> = ({
  onOpenShopping,
}) => {
  const { language, currentUser, currentMember, isSadar, isDeveloper } = useMosque();
  const { coords } = usePrayerAlerts();

  const isUrdu = language === 'ur';
  const isHindi = language === 'hi';

  const [subTab, setSubTab] = useState<HubSubTab>('news');
  const [postFilter, setPostFilter] = useState<PostFilter>('all');

  // Author identity (works both with login AND without login)
  const localAuthorId = useMemo(() => getOrCreateLocalAuthorId(), []);
  const defaultMemberName = sanitizeInstitutionalLabel(
    currentMember?.displayName ||
      currentUser?.displayName ||
      loadSavedAuthorName(),
    ''
  );

  const [authorName, setAuthorName] = useState<string>(defaultMemberName);
  const [category, setCategory] = useState<PostCategory>('general');
  const [postText, setPostText] = useState<string>('');
  const [posterImageUrl, setPosterImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [submittingPost, setSubmittingPost] = useState<boolean>(false);
  const [postFeedback, setPostFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [posts, setPosts] = useState<CommunityPostRecord[]>([]);
  const [loadingPosts, setLoadingPosts] = useState<boolean>(true);
  const [hiddenPostIds, setHiddenPostIds] = useState<string[]>(loadHiddenPostIds);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; author: string; caption: string } | null>(null);

  // Automated Urdu News state (pre-hydrated from persistent localStorage cache so reloads never blank out)
  const initialCachedNews = useMemo(() => loadPersistedUrduNews(), []);
  const [newsItems, setNewsItems] = useState<UrduNewsItem[]>(() => initialCachedNews?.items || []);
  const [newsSources, setNewsSources] = useState<string[]>(() => initialCachedNews?.sources || []);
  const [selectedNewsSource, setSelectedNewsSource] = useState<string>('ALL');
  const [loadingNews, setLoadingNews] = useState<boolean>(false);
  const [newsRetryAttempt, setNewsRetryAttempt] = useState<number>(0);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [newsErrorKind, setNewsErrorKind] = useState<UrduNewsErrorKind | null>(null);
  const [newsIsStale, setNewsIsStale] = useState<boolean>(
    () => Boolean(initialCachedNews && !initialCachedNews.isFresh)
  );
  const [newsSourceMode, setNewsSourceMode] = useState<UrduNewsSourceMode | null>(
    () => initialCachedNews?.sourceMode || null
  );
  const [newsFetchedAt, setNewsFetchedAt] = useState<string | null>(
    () => initialCachedNews?.fetchedAt || null
  );

  // Unified Male Urdu Voice playback state (shared across News articles & Community Posts)
  const [speakingItemId, setSpeakingItemId] = useState<string | null>(null);
  const [speakingStatus, setSpeakingStatus] = useState<VoicePlaybackStatus>('idle');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hasAttemptedNewsFetchRef = useRef<boolean>(Boolean(initialCachedNews?.isFresh));
  const isFetchingNewsRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      stopPrayerVoice();
    };
  }, []);

  const handleToggleSpeakItem = useCallback(
    (itemId: string, textToRead: string, style: 'news' | 'post') => {
      if (speakingItemId === itemId && (speakingStatus === 'loading' || speakingStatus === 'playing' || speakingStatus === 'fallback')) {
        stopPrayerVoice();
        setSpeakingItemId(null);
        setSpeakingStatus('idle');
        return;
      }

      const clean = textToRead.trim();
      if (!clean) return;
      setSpeakingItemId(itemId);
      setSpeakingStatus('loading');
      void speakUrduMaleTts(clean, style, clean, (status) => {
        setSpeakingStatus(status);
        if (status === 'idle' || status === 'error') {
          setSpeakingItemId((prev) => (prev === itemId ? null : prev));
        }
      }, language);
    },
    [speakingItemId, speakingStatus, language]
  );

  // Keep authorName synced if user logs in later and field is empty
  useEffect(() => {
    if (!authorName.trim() && defaultMemberName) {
      setAuthorName(defaultMemberName);
    }
  }, [defaultMemberName, authorName]);

  // Real-time Firestore listener for /community_posts (readable by everyone)
  useEffect(() => {
    const postsQuery = query(
      collection(db, 'community_posts'),
      orderBy('createdAtMs', 'desc'),
      limit(60)
    );
    const unsub = onSnapshot(
      postsQuery,
      (snap) => {
        const loaded: CommunityPostRecord[] = [];
        snap.forEach((d) => {
          const data = d.data() as Partial<CommunityPostRecord>;
          if (data && typeof data.authorName === 'string' && typeof data.createdAtMs === 'number') {
            loaded.push({
              id: d.id,
              authorName: data.authorName,
              authorId: data.authorId || '',
              authorUid: data.authorUid,
              authorLocation: data.authorLocation,
              category:
                data.category === 'islamic' ||
                data.category === 'event' ||
                data.category === 'poster'
                  ? data.category
                  : 'general',
              text: data.text || '',
              imageDataUrl: data.imageDataUrl,
              createdAt: data.createdAt || new Date(data.createdAtMs).toISOString(),
              createdAtMs: data.createdAtMs,
            });
          }
        });
        setPosts(loaded);
        setLoadingPosts(false);
      },
      (err) => {
        setLoadingPosts(false);
        try {
          handleFirestoreError(err, OperationType.LIST, 'community_posts');
        } catch {
          // Logged by handleFirestoreError; keep UI functional
        }
      }
    );

    return () => unsub();
  }, []);

  // Multi-tier Live Urdu News loader: /api/urdu-news (with timeout & backoff retry) -> HTTPS mirror -> localStorage cache
  const fetchUrduNews = useCallback(
    async (forceRefresh = false) => {
      if (isFetchingNewsRef.current) return;
      isFetchingNewsRef.current = true;
      hasAttemptedNewsFetchRef.current = true;
      setLoadingNews(true);
      setNewsRetryAttempt(0);
      setNewsError(null);
      setNewsErrorKind(null);

      try {
        const outcome = await fetchLiveUrduNews({
          forceRefresh,
          onRetryAttempt: (attempt) => {
            setNewsRetryAttempt(attempt);
          },
        });

        if (outcome.ok && outcome.items.length > 0) {
          setNewsItems(outcome.items);
          setNewsSources(outcome.sources);
          setNewsFetchedAt(outcome.fetchedAt);
          setNewsIsStale(outcome.stale);
          setNewsSourceMode(outcome.sourceMode);
          if (outcome.errorKind) {
            setNewsErrorKind(outcome.errorKind);
            setNewsError(getUrduNewsErrorMessage(outcome.errorKind, language, outcome.httpStatus));
          } else {
            setNewsErrorKind(null);
            setNewsError(null);
          }
        } else {
          setNewsIsStale(false);
          setNewsSourceMode(null);
          setNewsErrorKind(outcome.errorKind || 'network');
          setNewsError(
            getUrduNewsErrorMessage(outcome.errorKind || 'network', language, outcome.httpStatus)
          );
        }
      } catch {
        setNewsErrorKind('network');
        setNewsError(getUrduNewsErrorMessage('network', language));
      } finally {
        isFetchingNewsRef.current = false;
        setLoadingNews(false);
        setNewsRetryAttempt(0);
      }
    },
    [language]
  );

  useEffect(() => {
    if (subTab === 'news' && !hasAttemptedNewsFetchRef.current) {
      void fetchUrduNews(false);
    }
  }, [subTab, fetchUrduNews]);

  const isMyPost = useCallback(
    (post: CommunityPostRecord) => {
      if (currentUser?.uid && post.authorUid && post.authorUid === currentUser.uid) {
        return true;
      }
      return post.authorId === localAuthorId;
    },
    [currentUser?.uid, localAuthorId]
  );

  const visiblePosts = useMemo(() => {
    const base = posts.filter((p) => !hiddenPostIds.includes(p.id));
    if (postFilter === 'mine') {
      return base.filter((p) => isMyPost(p));
    }
    return base;
  }, [posts, hiddenPostIds, postFilter, isMyPost]);

  const myPostCount = useMemo(
    () => posts.filter((p) => !hiddenPostIds.includes(p.id) && isMyPost(p)).length,
    [posts, hiddenPostIds, isMyPost]
  );

  const filteredNews = useMemo(() => {
    if (selectedNewsSource === 'ALL') return newsItems;
    return newsItems.filter((item) => item.source === selectedNewsSource);
  }, [newsItems, selectedNewsSource]);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPostFeedback({
        type: 'err',
        text: isUrdu
          ? 'براہ کرم صرف تصویر یا پوسٹر فائل منتخب کریں۔'
          : isHindi
            ? 'कृपया केवल फ़ोटो या पोस्टर इमेज चुनें।'
            : 'Please select a valid image or poster file.',
      });
      return;
    }

    setUploadingImage(true);
    setPostFeedback(null);
    try {
      const compressed = await compressPosterImage(file);
      setPosterImageUrl(compressed);
      if (category === 'general') {
        setCategory('poster');
      }
    } catch {
      setPostFeedback({
        type: 'err',
        text: isUrdu
          ? 'تصویر پروسیس کرنے میں خرابی ہوئی، دوسری تصویر منتخب کریں۔'
          : isHindi
            ? 'फ़ोटो अपलोड में समस्या आई, कृपया दूसरी तस्वीर चुनें।'
            : 'Could not process image. Please try another photo.',
      });
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handlePublishPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = authorName.trim().slice(0, 80);
    const cleanText = postText.trim().slice(0, 2000);

    if (!cleanName) {
      setPostFeedback({
        type: 'err',
        text: isUrdu
          ? 'پوسٹ شائع کرنے کے لیے اپنا نام لکھنا ضروری ہے۔'
          : isHindi
            ? 'पोस्ट करने के लिए कृपया अपना नाम दर्ज करें।'
            : 'Please enter your name before publishing.',
      });
      return;
    }

    if (!cleanText && !posterImageUrl) {
      setPostFeedback({
        type: 'err',
        text: isUrdu
          ? 'براہ کرم کوئی پیغام لکھیں یا تصویر / پوسٹر اپ لوڈ کریں۔'
          : isHindi
            ? 'कृपया कोई संदेश लिखें या फ़ोटो / पोस्टर चुनें।'
            : 'Write a message or attach a photo/poster to post.',
      });
      return;
    }

    setSubmittingPost(true);
    setPostFeedback(null);

    try {
      try {
        localStorage.setItem(AUTHOR_NAME_STORAGE_KEY, cleanName);
      } catch {
        // ignore
      }

      const nowMs = Date.now();
      const postId = `post_${nowMs.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      const cleanLocation = (coords.locationName || '').replace(/^📍\s*/, '').slice(0, 120);

      const payload: Record<string, unknown> = {
        id: postId,
        authorName: cleanName,
        authorId: localAuthorId,
        category,
        text: cleanText,
        createdAt: new Date(nowMs).toISOString(),
        createdAtMs: nowMs,
      };
      if (currentUser?.uid) {
        payload.authorUid = currentUser.uid;
      }
      if (cleanLocation) {
        payload.authorLocation = cleanLocation;
      }
      if (posterImageUrl) {
        payload.imageDataUrl = posterImageUrl;
      }

      await setDoc(doc(db, 'community_posts', postId), payload);

      setPostText('');
      setPosterImageUrl(null);
      setCategory('general');
      setPostFeedback({
        type: 'ok',
        text: isUrdu
          ? 'آپ کی پوسٹ کامیابی سے شائع ہو گئی!'
          : isHindi
            ? 'आपकी पोस्ट सफलतापूर्वक प्रकाशित हो गई!'
            : 'Your community post is now live!',
      });
      window.setTimeout(() => setPostFeedback(null), 3500);
    } catch (err) {
      setPostFeedback({
        type: 'err',
        text: isUrdu
          ? 'پوسٹ محفوظ کرنے میں خرابی ہوئی، دوبارہ کوشش کریں۔'
          : isHindi
            ? 'पोस्ट सेव करने में त्रुटि हुई, कृपया पुनः प्रयास करें।'
            : 'Could not publish post. Please try again.',
      });
      try {
        handleFirestoreError(err, OperationType.CREATE, 'community_posts');
      } catch {
        // Logged cleanly
      }
    } finally {
      setSubmittingPost(false);
    }
  };

  const canHardDeletePost = (post: CommunityPostRecord): boolean => {
    if (isDeveloper) return true;
    if (currentUser?.uid && post.authorUid && post.authorUid === currentUser.uid) {
      return true;
    }
    return false;
  };

  const handleDeleteOrHidePost = async (post: CommunityPostRecord) => {
    if (canHardDeletePost(post)) {
      try {
        await deleteDoc(doc(db, 'community_posts', post.id));
        return;
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.DELETE, `community_posts/${post.id}`);
        } catch {
          // Fallback to local hide if unprivileged
        }
      }
    }
    const nextHidden = Array.from(new Set([...hiddenPostIds, post.id]));
    setHiddenPostIds(nextHidden);
    try {
      localStorage.setItem(HIDDEN_POSTS_STORAGE_KEY, JSON.stringify(nextHidden));
    } catch {
      // ignore
    }
  };

  const getCategoryLabel = (cat: PostCategory): string => {
    if (cat === 'islamic') return isUrdu ? 'دینی پیغام' : isHindi ? 'इस्लामिक पोस्ट' : 'Islamic';
    if (cat === 'event') return isUrdu ? 'اعلان / پروگرام' : isHindi ? 'कार्यक्रम / ऐलान' : 'Event / Notice';
    if (cat === 'poster') return isUrdu ? 'پوسٹر / تصویر' : isHindi ? 'पोस्टर / फ़ोटो' : 'Poster';
    return isUrdu ? 'کمیونٹی' : isHindi ? 'कम्युनिटी' : 'Community';
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Hub Header & Sub-Tab Switcher */}
      <section className="rounded-3xl bg-emerald-950 text-white border border-emerald-900 p-5 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
              {isUrdu
                ? 'کمیونٹی پوسٹس اور لائیو اردو نیوز'
                : isHindi
                  ? 'कम्युनिटी पोस्ट्स व लाइव उर्दू न्यूज़'
                  : 'Community Posts & Live Urdu News'}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-200/90 mt-1">
              {isUrdu
                ? 'اپنے نام کے ساتھ پوسٹ و پوسٹر شیئر کریں اور مستند اردو صحافت کی تازہ ترین خبریں پڑھیں'
                : isHindi
                  ? 'अपने नाम से पोस्ट व पोस्टर साझा करें और उर्दू मीडिया व सहाफ़ियों की ताज़ा ख़बरें पढ़ें'
                  : 'Share community updates & posters with your name, and read live automated Urdu journalism'}
            </p>
          </div>

          {onOpenShopping && (
            <button
              type="button"
              onClick={onOpenShopping}
              className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-emerald-100 text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                {isUrdu ? 'شاپنگ اسٹور' : isHindi ? 'शॉपिंग स्टोर' : 'Shopping Store'}
              </span>
            </button>
          )}
        </div>

        {/* Segmented Sub-Tab Switcher (Live Urdu News first & default) */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-emerald-900/70 border border-emerald-800/80">
          <button
            type="button"
            onClick={() => setSubTab('news')}
            className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              subTab === 'news'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Newspaper className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? 'لائیو اردو نیوز'
                : isHindi
                  ? 'ऑटोमेटेड उर्दू न्यूज़'
                  : 'Live Urdu News'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('posts')}
            className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              subTab === 'posts'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? 'کمیونٹی پوسٹس'
                : isHindi
                  ? 'कम्युनिटी पोस्ट्स'
                  : 'Community Posts'}
            </span>
          </button>
        </div>
      </section>

      {/* ══════════ SUB-TAB 1: COMMUNITY POSTS ══════════ */}
      {subTab === 'posts' && (
        <div className="space-y-5">
          {/* Open Post Composer (No Login Required — Author Name Required & Prominently Displayed) */}
          <form
            onSubmit={(e) => void handlePublishPost(e)}
            className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <MessageSquarePlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    {isUrdu
                      ? 'نئی پوسٹ یا پوسٹر شیئر کریں'
                      : isHindi
                        ? 'नई पोस्ट या फ़ोटो/पोस्टर साझा करें'
                        : 'Create a Community Post or Poster'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isUrdu
                      ? 'آپ کا نام ہر پوسٹ پر نمایاں نظر آئے گا'
                      : isHindi
                        ? 'आपका नाम हर पोस्ट पर प्रमुखता से दिखेगा (बिना लॉगिन भी पोस्ट करें)'
                        : 'Your name will be displayed clearly on your post (open to everyone)'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  {isUrdu
                    ? 'آپ کا نام (مثلاً آپ کا نام)'
                    : isHindi
                      ? 'लेखक का नाम (मसलन आपका नाम)'
                      : 'Author Name (Maslan Aapka Naam)'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'مثلاً آپ کا نام'
                        : isHindi
                          ? 'मसलन आपका नाम'
                          : 'Maslan Aapka Naam (e.g. Your Name)'
                    }
                    className="w-full min-h-[44px] ps-9 pe-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  {isUrdu ? 'زمرہ (کیٹیگری)' : isHindi ? 'श्रेणी (कैटेगरी)' : 'Category'}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['general', 'islamic', 'event', 'poster'] as PostCategory[]).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`min-h-[44px] px-1.5 rounded-xl text-[11px] font-black transition-colors cursor-pointer border truncate ${
                        category === cat
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {getCategoryLabel(cat)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <textarea
                rows={3}
                maxLength={2000}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'مسجد، کمیونٹی، دینی پیغام یا کسی پروگرام کے بارے میں لکھیں...'
                    : isHindi
                      ? 'मस्जिद, कम्युनिटी, इस्लामिक पैग़ाम या किसी जलसे/कार्यक्रम के बारे में लिखें...'
                      : 'Write an update, Islamic reminder, or community announcement...'
                }
                className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white resize-y"
              />
            </div>

            {/* Uploaded Poster Preview */}
            {posterImageUrl && (
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 max-h-80 flex items-center justify-center">
                <img
                  src={posterImageUrl}
                  alt="Poster preview"
                  className="max-h-80 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setPosterImageUrl(null)}
                  aria-label="Remove image"
                  className="absolute top-2.5 end-2.5 w-9 h-9 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handleImagePick(e)}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[44px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {uploadingImage ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ImagePlus className="w-4 h-4 text-emerald-700" />
                  )}
                  <span>
                    {isUrdu
                      ? 'فوٹو / پوسٹر اپ لوڈ کریں'
                      : isHindi
                        ? 'फ़ोटो / पोस्टर अपलोड करें'
                        : 'Upload Photo / Poster'}
                  </span>
                </button>
              </div>

              <button
                type="submit"
                disabled={submittingPost || uploadingImage}
                className="min-h-[44px] px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center gap-2 transition-colors cursor-pointer"
              >
                {submittingPost ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {submittingPost
                    ? isUrdu
                      ? 'شائع ہو رہا ہے...'
                      : isHindi
                        ? 'पोस्ट हो रहा है...'
                        : 'Publishing...'
                    : isUrdu
                      ? 'پوسٹ شائع کریں'
                      : isHindi
                        ? 'पोस्ट प्रकाशित करें'
                        : 'Publish Post'}
                </span>
              </button>
            </div>

            {postFeedback && (
              <p
                className={`text-xs font-bold rounded-xl px-3.5 py-2.5 border ${
                  postFeedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {postFeedback.text}
              </p>
            )}
          </form>

          {/* All Posts vs My Posts Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-2xl bg-slate-200/80 p-1 gap-1">
              <button
                type="button"
                onClick={() => setPostFilter('all')}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  postFilter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isUrdu
                  ? `سب کی پوسٹس (${posts.filter((p) => !hiddenPostIds.includes(p.id)).length})`
                  : isHindi
                    ? `सबकी पोस्ट्स (${posts.filter((p) => !hiddenPostIds.includes(p.id)).length})`
                    : `All Posts (${posts.filter((p) => !hiddenPostIds.includes(p.id)).length})`}
              </button>

              <button
                type="button"
                onClick={() => setPostFilter('mine')}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  postFilter === 'mine'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isUrdu
                  ? `میری پوسٹس (${myPostCount})`
                  : isHindi
                    ? `मेरी पोस्ट्स (${myPostCount})`
                    : `My Posts (${myPostCount})`}
              </button>
            </div>
          </div>

          {/* Community Posts Feed */}
          {loadingPosts ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <Loader2 className="w-7 h-7 text-emerald-700 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                {isUrdu
                  ? 'کمیونٹی پوسٹس لوڈ ہو رہی ہیں...'
                  : isHindi
                    ? 'कम्युनिटी पोस्ट्स लोड हो रही हैं...'
                    : 'Loading community posts...'}
              </p>
            </div>
          ) : visiblePosts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <Users className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-black text-slate-800">
                {postFilter === 'mine'
                  ? isUrdu
                    ? 'ابھی تک آپ نے کوئی پوسٹ نہیں کی'
                    : isHindi
                      ? 'अभी तक आपने कोई पोस्ट साझा नहीं की है'
                      : 'You have not published any posts yet'
                  : isUrdu
                    ? 'پہلی کمیونٹی پوسٹ یا پوسٹر اوپر سے شیئر کریں'
                    : isHindi
                      ? 'ऊपर दिए गए बॉक्स से पहली कम्युनिटी पोस्ट या पोस्टर साझा करें'
                      : 'Be the first to share a community post or poster above'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const mine = isMyPost(post);
                const initial = post.authorName.trim().charAt(0).toUpperCase() || 'M';
                return (
                  <article
                    key={post.id}
                    className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3.5"
                  >
                    {/* Author Header — Author Name Prominently Displayed */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-emerald-950 text-emerald-200 font-black text-base flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <h4 className="text-sm sm:text-base font-black text-slate-950 truncate">
                              {post.authorName}
                            </h4>
                            {mine && (
                              <span className="text-[11px] font-black text-emerald-700">
                                ({isUrdu ? 'میری پوسٹ' : isHindi ? 'मेरी पोस्ट' : 'You'})
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                            <span className="font-bold text-emerald-800">
                              {getCategoryLabel(post.category)}
                            </span>
                            {post.authorLocation && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3 shrink-0" />
                                  {post.authorLocation}
                                </span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatRelativeTime(post.createdAtMs, language)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {post.text && (
                          <button
                            type="button"
                            onClick={() =>
                              handleToggleSpeakItem(
                                `post_${post.id}`,
                                `${post.authorName}: ${post.text}`,
                                'post'
                              )
                            }
                            aria-label={isUrdu ? 'پوسٹ سنیں' : isHindi ? 'पोस्ट सुनें' : 'Listen to post'}
                            className={`min-h-[40px] px-3 rounded-xl text-xs font-black inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                              speakingItemId === `post_${post.id}`
                                ? 'bg-emerald-800 text-white border-emerald-800'
                                : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            {speakingItemId === `post_${post.id}` && speakingStatus === 'loading' ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                            ) : speakingItemId === `post_${post.id}` ? (
                              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>
                              {speakingItemId === `post_${post.id}`
                                ? isUrdu
                                  ? 'بند کریں'
                                  : isHindi
                                    ? 'रोकें'
                                    : 'Stop'
                                : isUrdu
                                  ? 'سنیں'
                                  : isHindi
                                    ? 'सुनें'
                                    : 'Listen'}
                            </span>
                          </button>
                        )}

                        {(canHardDeletePost(post) || mine) && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteOrHidePost(post)}
                            title={isUrdu ? 'ہٹائیں' : isHindi ? 'हटाएँ' : 'Remove'}
                            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-400 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {post.text && (
                      <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                        {post.text}
                      </p>
                    )}

                    {post.imageDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            url: post.imageDataUrl!,
                            author: post.authorName,
                            caption: post.text,
                          })
                        }
                        className="block w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 cursor-pointer group"
                      >
                        <img
                          src={post.imageDataUrl}
                          alt={`Post by ${post.authorName}`}
                          loading="lazy"
                          className="w-full max-h-[460px] object-contain mx-auto group-hover:opacity-95 transition-opacity"
                        />
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══════════ SUB-TAB 2: AUTOMATED LIVE URDU NEWS (RTL JAMEEL NOORI NASTALEEQ) ══════════ */}
      {subTab === 'news' && (
        <div className="space-y-4">
          {/* Controls & Source Filter Strip */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedNewsSource('ALL')}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-black transition-colors cursor-pointer border ${
                  selectedNewsSource === 'ALL'
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {isUrdu ? 'تمام ذرائع' : isHindi ? 'सभी उर्दू मीडिया' : 'All Sources'}
              </button>

              {newsSources.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedNewsSource(src)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold font-nastaleeq transition-colors cursor-pointer border ${
                    selectedNewsSource === src
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {src}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={loadingNews}
              onClick={() => void fetchUrduNews(true)}
              className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
              <span>
                {loadingNews
                  ? isUrdu
                    ? 'تازہ خبریں...'
                    : isHindi
                      ? 'ताज़ा ख़बरें...'
                      : 'Refreshing...'
                  : isUrdu
                    ? 'تازہ ترین کریں'
                    : isHindi
                      ? 'रिफ्रेश करें'
                      : 'Refresh News'}
              </span>
            </button>
          </div>

          {/* Non-blocking status strip when serving saved/offline cache or HTTPS backup mirror */}
          {(newsIsStale || newsSourceMode === 'mirror') && newsItems.length > 0 && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-amber-900">
              <div className="flex items-center gap-2 text-xs font-bold">
                {newsErrorKind === 'offline' ? (
                  <WifiOff className="w-4 h-4 shrink-0 text-amber-700" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                )}
                <span>
                  {newsSourceMode === 'mirror'
                    ? isUrdu
                      ? 'بیک اپ HTTPS فیڈ سے تازہ خبریں دکھائی جا رہی ہیں'
                      : isHindi
                        ? 'बैकअप HTTPS फ़ीड से ताज़ा ख़बरें दिखाई जा रही हैं'
                        : 'Showing live headlines via backup HTTPS mirror'
                    : isUrdu
                      ? `آخری محفوظ خبریں دکھائی جا رہی ہیں${newsFetchedAt ? ` (${formatNewsDateUrdu(newsFetchedAt)})` : ''}`
                      : isHindi
                        ? `पिछली सेव की गई ख़बरें दिखाई जा रही हैं${newsFetchedAt ? ` (${formatNewsDateUrdu(newsFetchedAt)})` : ''}`
                        : `Showing saved headlines${newsFetchedAt ? ` (${formatNewsDateUrdu(newsFetchedAt)})` : ''}`}
                </span>
              </div>
              <button
                type="button"
                disabled={loadingNews}
                onClick={() => void fetchUrduNews(true)}
                className="min-h-[34px] px-3 rounded-xl bg-amber-800 hover:bg-amber-900 disabled:opacity-60 text-white text-[11px] font-black cursor-pointer shrink-0 inline-flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${loadingNews ? 'animate-spin' : ''}`} />
                <span>{isUrdu ? 'دوبارہ کوشش' : isHindi ? 'पुनः प्रयास' : 'Retry'}</span>
              </button>
            </div>
          )}

          {newsFetchedAt && !loadingNews && !newsIsStale && newsSourceMode !== 'mirror' && (
            <p className="text-[11px] font-semibold text-slate-500 px-1">
              {isUrdu
                ? 'آٹومیٹڈ اردو میڈیا اور صحافیوں کی لائیو فیڈ'
                : isHindi
                  ? 'ऑटोमेटेड उर्दू मीडिया व सहाफ़ियों की लाइव न्यूज़ फ़ीड (जमील नूरी नस्तालीक़)'
                  : 'Automated live Urdu journalism feed rendered in Jameel Noori Nastaleeq'}
            </p>
          )}

          {loadingNews && newsItems.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-2">
              <Loader2 className="w-7 h-7 text-emerald-700 animate-spin mx-auto" />
              <p className="text-sm font-nastaleeq font-bold text-slate-700" dir="rtl">
                {newsRetryAttempt > 0
                  ? `کنکشن دوبارہ چیک کیا جا رہا ہے (کوشش ${newsRetryAttempt}/2)...`
                  : 'اردو میڈیا اور صحافیوں کی تازہ ترین خبریں لوڈ ہو رہی ہیں...'}
              </p>
              {newsRetryAttempt > 0 && !isUrdu && (
                <p className="text-xs font-semibold text-slate-500">
                  {isHindi
                    ? `पुनः प्रयास किया जा रहा है (${newsRetryAttempt}/2)...`
                    : `Retrying live feed (${newsRetryAttempt}/2)...`}
                </p>
              )}
            </div>
          ) : newsError && newsItems.length === 0 ? (
            <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center space-y-3">
              {newsErrorKind === 'offline' ? (
                <WifiOff className="w-8 h-8 text-rose-600 mx-auto" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
              )}
              <p className="text-sm font-bold text-rose-700 max-w-md mx-auto leading-relaxed">
                {newsError}
              </p>
              <p className="text-xs text-slate-500">
                {isUrdu
                  ? 'یہ مسئلہ عارضی ہو سکتا ہے — بیک اپ فیڈز بھی خودکار آزمائی گئیں۔'
                  : isHindi
                    ? 'बैकअप HTTPS फ़ीड्स भी आज़माई जा चुकी हैं — कृपया थोड़ी देर बाद दोबारा कोशिश करें।'
                    : 'Backup HTTPS feeds were also tried automatically. Tap Retry to refresh.'}
              </p>
              <button
                type="button"
                disabled={loadingNews}
                onClick={() => void fetchUrduNews(true)}
                className="min-h-[44px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-black cursor-pointer inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
                <span>{isUrdu ? 'دوبارہ کوشش کریں' : isHindi ? 'पुनः प्रयास करें' : 'Retry'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" dir="rtl">
              {filteredNews.map((item) => {
                const safeImage = sanitizeSafeHttpsUrl(item.imageUrl);
                const safeLink = sanitizeSafeHttpsUrl(item.link);
                return (
                <article
                  key={item.id}
                  className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between hover:border-emerald-300 transition-colors"
                >
                  {safeImage && (
                    <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={safeImage}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.currentTarget.parentElement as HTMLElement).style.display = 'none';
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3 text-right">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-nastaleeq">
                        <span className="font-bold text-emerald-800">{item.source}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatNewsDateUrdu(item.publishedAt)}</span>
                      </div>

                      <h3 className="font-nastaleeq text-xl sm:text-[22px] font-bold text-slate-950 leading-[1.9]">
                        {item.title}
                      </h3>

                      {item.summary && (
                        <p className="font-nastaleeq text-base text-slate-600 leading-[1.9] line-clamp-3">
                          {item.summary}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleSpeakItem(
                            `news_${item.id}`,
                            `${item.title}۔ ${item.summary || ''}`,
                            'news'
                          )
                        }
                        className={`min-h-[40px] px-3.5 rounded-xl text-sm font-nastaleeq font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                          speakingItemId === `news_${item.id}`
                            ? 'bg-emerald-800 text-white border-emerald-800'
                            : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {speakingItemId === `news_${item.id}` && speakingStatus === 'loading' ? (
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        ) : speakingItemId === `news_${item.id}` ? (
                          <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                        ) : (
                          <Volume2 className="w-4 h-4 shrink-0" />
                        )}
                        <span>
                          {speakingItemId === `news_${item.id}`
                            ? speakingStatus === 'loading'
                              ? 'آواز تیار ہو رہی ہے...'
                              : 'آواز بند کریں'
                            : 'خبر سنیں (اردو آواز)'}
                        </span>
                      </button>

                      {safeLink && (
                        <a
                          href={safeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-nastaleeq font-bold text-emerald-800 hover:text-emerald-950"
                        >
                          <span>مکمل خبر پڑھیں</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Fullscreen Lightbox for Community Posters */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs p-4 flex flex-col items-center justify-center gap-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 flex items-center justify-between border-b border-slate-800 text-white">
              <div className="min-w-0">
                <p className="text-sm font-black truncate">{lightboxImage.author}</p>
                {lightboxImage.caption && (
                  <p className="text-xs text-slate-300 truncate">{lightboxImage.caption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close"
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 bg-slate-950 flex items-center justify-center max-h-[78vh]">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.author}
                className="max-h-[72vh] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
