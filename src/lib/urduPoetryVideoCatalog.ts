import {
  ALL_EXCLUSIVE_VIDEO_POEMS,
  VIDEO_POETRY_CATEGORIES,
  type ExclusiveVideoPoem,
  type VideoPoetryAspectRatio,
  type VideoPoetryCategoryId,
} from './poetryVideos';

export type PoetryVideoAspectRatio = VideoPoetryAspectRatio;

export interface PoetryVideoItem {
  id: string;
  index: number; // 1..100
  category: VideoPoetryCategoryId;
  titleUr: string;
  titleHi: string;
  titleEn: string;
  penNameUr: string;
  penNameHi: string;
  penNameEn: string;
  /** 4 to 5 exclusive non-repeating 2-line couplet stanzas (8–10 Urdu lines total) */
  stanzas: Array<[string, string]>;
  totalVerses: number;
  totalLines: number;
  estimatedSeconds: number; // Calibrated strictly within 50–90 seconds
  moodBadgeUr: string;
  moodBadgeHi: string;
  moodBadgeEn: string;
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

export const ALL_POETRY_VIDEOS: PoetryVideoItem[] = buildExclusiveVideoCatalog();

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
