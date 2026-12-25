import type { PoetryAudioStyle } from './urduPoetryData';
import {
  ALL_EXCLUSIVE_VIDEO_POEMS,
  VIDEO_POETRY_CATEGORIES,
  type ExclusiveVideoPoem,
  type VideoPoetryAspectRatio,
  type VideoPoetryCategoryId,
} from './poetryVideos';
import alvidaScene1 from '../assets/images/alvida_scene_1_journey_1798174870848.jpg';
import alvidaScene2 from '../assets/images/alvida_scene_2_crossroads_1798174870118.jpg';
import alvidaScene3 from '../assets/images/alvida_scene_3_heartache_1798174870586.jpg';
import alvidaScene4 from '../assets/images/alvida_scene_4_beloved_town_1798174871602.jpg';
import alvidaScene5 from '../assets/images/alvida_scene_5_tears_rain_1798174869349.jpg';
import alvidaScene6 from '../assets/images/alvida_scene_6_farewell_horizon_1798174873724.jpg';

export type PoetryVideoAspectRatio = VideoPoetryAspectRatio;

export interface PoetryVideoItem {
  id: string;
  index: number; // 0 for featured original editions, 1..100 for exclusive poems
  category: VideoPoetryCategoryId;
  titleUr: string;
  titleHi: string;
  titleEn: string;
  penNameUr: string;
  penNameHi: string;
  penNameEn: string;
  /** 3 to 5 distinct 2-line couplet stanzas */
  stanzas: Array<[string, string]>;
  totalVerses: number;
  totalLines: number;
  estimatedSeconds: number;
  moodBadgeUr: string;
  moodBadgeHi: string;
  moodBadgeEn: string;
  /** Optional 1-to-1 original painted scene backgrounds matched to each individual lyric line */
  lineBackgrounds?: string[];
  /** Optional default recitation style applied when selecting this video */
  defaultStyle?: PoetryAudioStyle;
  /** Marks original bespoke cinematic videos featured at the top of the folder */
  featured?: boolean;
}

export const VIDEO_INTRO_SECONDS = 2.8;
export const VIDEO_OUTRO_SECONDS = 3.0;
export const VIDEO_STANZA_PAUSE_SECONDS = 1.65;
const SECONDS_PER_LINE_RUHANI = 5.6; // Unhurried dard-bhari ruhani mushaira pacing

const CATEGORY_MOOD_MAP = new Map<
  VideoPoetryCategoryId,
  { ur: string; hi: string; en: string }
>(VIDEO_POETRY_CATEGORIES.map((cat) => [cat.id, { ur: cat.ur, hi: cat.hi, en: cat.en }]));

function estimatePoemDurationSeconds(poem: ExclusiveVideoPoem): number {
  const allLines = poem.stanzas.flatMap((pair) => pair);
  const wordCount = allLines
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const speechTotal = poem.stanzas.reduce((sum, [line1, line2]) => {
    const stanzaWords = `${line1} ${line2}`
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    // Ruhani late-night mushaira delivery is intentionally measured (~1.35 words/sec)
    return sum + Math.max(2 * SECONDS_PER_LINE_RUHANI, Math.round(stanzaWords / 1.35) + 2.2);
  }, 0);

  const pausesTotal = Math.max(0, poem.stanzas.length - 1) * VIDEO_STANZA_PAUSE_SECONDS;
  const wordBasedFloor = Math.round(wordCount / 1.4) + allLines.length * 1.1;
  const rawTotal =
    VIDEO_INTRO_SECONDS + Math.max(speechTotal, wordBasedFloor) + pausesTotal + VIDEO_OUTRO_SECONDS;

  return Math.max(50, Math.min(90, Math.round(rawTotal)));
}

/**
 * Builds 100 exclusive non-repeating Urdu Nazm/Qit'a videos directly from
 * ALL_EXCLUSIVE_VIDEO_POEMS with zero overlap against the 160 reading anthology.
 */
function buildExclusiveVideoCatalog(): PoetryVideoItem[] {
  return ALL_EXCLUSIVE_VIDEO_POEMS.map((poem, idx) => {
    const mood = CATEGORY_MOOD_MAP.get(poem.category) || {
      ur: 'روحانی کلام',
      hi: 'रूहानी कलाम',
      en: 'Spiritual Verse',
    };
    const totalVerses = poem.stanzas.length;
    const totalLines = totalVerses * 2;
    const estimatedSeconds = estimatePoemDurationSeconds(poem);

    return {
      id: poem.id,
      index: idx + 1,
      category: poem.category,
      titleUr: poem.titleUr,
      titleHi: poem.titleHi,
      titleEn: poem.titleEn,
      penNameUr: poem.penNameUr,
      penNameHi: poem.penNameHi,
      penNameEn: poem.penNameEn,
      stanzas: poem.stanzas,
      totalVerses,
      totalLines,
      estimatedSeconds,
      moodBadgeUr: mood.ur,
      moodBadgeHi: mood.hi,
      moodBadgeEn: mood.en,
    };
  });
}

/**
 * 100% original copyright-free recreation of the farewell ("Alvida") poetry video.
 * Pairs 6 freshly painted cinematic scenes 1-to-1 with each Urdu lyric line and
 * defaults to soulful Urdu Tarannum voice with Mushaira Warmth mastering.
 */
export const ALVIDA_CINEMATIC_VIDEO: PoetryVideoItem = {
  id: 'vp-alvida-original',
  index: 0,
  category: 'dard',
  titleUr: 'دوستو… الوداع… ساتھیو… الوداع',
  titleHi: 'दोस्तो… अलविदा… साथियो… अलविदा',
  titleEn: 'Dosto, Alvida — Farewell Edition',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['ختم آخر ہوا یہ سفر دوستو', 'اب نہ جانے ملیں گے کدھر دوستو'],
    ['دل ہے مغموم زخمی جگر دوستو', 'چھوڑ جائیں گے پیارا نگر دوستو'],
    ['اشک جاری ہے آنکھوں سے یوں بے بہا', 'دوستو… الوداع… ساتھیو… الوداع…'],
  ],
  totalVerses: 3,
  totalLines: 6,
  estimatedSeconds: 40,
  moodBadgeUr: 'الوداعی کلام · اوریجنل ایڈیشن',
  moodBadgeHi: 'अलविदाई कलाम · ओरिजिनल एडिशन',
  moodBadgeEn: 'Farewell · Original Edition',
  lineBackgrounds: [
    alvidaScene1,
    alvidaScene2,
    alvidaScene3,
    alvidaScene4,
    alvidaScene5,
    alvidaScene6,
  ],
  defaultStyle: 'tarannum',
  featured: true,
};

export const ALL_POETRY_VIDEOS: PoetryVideoItem[] = [
  ALVIDA_CINEMATIC_VIDEO,
  ...buildExclusiveVideoCatalog(),
];

export function getExclusiveVideoPenNames() {
  const map = new Map<string, { ur: string; hi: string; en: string; count: number }>();
  for (const v of ALL_POETRY_VIDEOS) {
    const existing = map.get(v.penNameEn);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(v.penNameEn, {
        ur: v.penNameUr,
        hi: v.penNameHi,
        en: v.penNameEn,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function formatVideoDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
