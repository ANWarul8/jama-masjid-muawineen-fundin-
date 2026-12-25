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
import munajat1Scene1 from '../assets/images/munajat1_scene1_lanterns_1798176873629.jpg';
import munajat1Scene2 from '../assets/images/munajat1_scene2_hidayat_1798176874464.jpg';
import munajat1Scene3 from '../assets/images/munajat1_scene3_courtyard_1798176872989.jpg';
import munajat1Scene4 from '../assets/images/munajat1_scene4_garden_1798176876896.jpg';
import munajat2Scene1 from '../assets/images/munajat2_scene1_balcony_1798176877267.jpg';
import munajat2Scene2 from '../assets/images/munajat2_scene2_storm_fullbleed_1798176900414.jpg';
import munajat2Scene3 from '../assets/images/munajat2_scene3_rain_lane_1798176882184.jpg';
import munajat2Scene4 from '../assets/images/munajat2_scene4_sunrise_lake_1798176879174.jpg';
import walidScene1 from '../assets/images/walid_scene1_june_heat_1798182422209.jpg';
import walidScene2 from '../assets/images/walid_scene2_barefoot_road_1798182421533.jpg';
import walidScene3 from '../assets/images/walid_scene3_weary_homecoming_1798182424167.jpg';
import walidScene4 from '../assets/images/walid_scene4_simple_bread_1798182421160.jpg';
import walidScene5 from '../assets/images/walid_scene5_woven_mat_1798182424398.jpg';
import walidScene6 from '../assets/images/walid_scene6_ageing_father_1798182425593.jpg';
import walidScene7 from '../assets/images/walid_scene7_departure_sky_1798182426843.jpg';
import walidScene8 from '../assets/images/walid_scene8_empty_villa_1798182425481.jpg';
import walidScene9 from '../assets/images/walid_scene9_rain_window_1798182424433.jpg';

export type PoetryVideoAspectRatio = VideoPoetryAspectRatio;

export type KineticFontKind = 'display' | 'urdu' | 'italic';
export type KineticAnimKind =
  | 'pop'
  | 'slide-left'
  | 'slide-right'
  | 'rise'
  | 'backdrop-zoom'
  | 'rotate-in';
export type KineticColorToken = 'ivory' | 'rose' | 'champagne' | 'sage' | 'muted_backdrop';

export interface KineticCue {
  text: string;
  font: KineticFontKind;
  color: KineticColorToken;
  /** Relative onset inside the line (0..1) */
  at: number;
  /** Relative font scale multiplied by min(width, height) */
  size: number;
  /** Portrait (9:16) normalized offset from center (-0.5..0.5) */
  xP: number;
  yP: number;
  /** Optional Landscape (16:9) normalized offset from center (-0.5..0.5) */
  xL?: number;
  yL?: number;
  /** Optional final rotation angle in degrees (e.g. -90 for side-locked display word) */
  rot?: number;
  anim: KineticAnimKind;
  opacity?: number;
  /** Drawing layer order: 0 = giant backdrop, 1 = midground, 2 = foreground pop */
  layer?: 0 | 1 | 2;
  /** Optional early exit fraction inside line (0..1) */
  exitAt?: number;
}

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
  /** 2 to 5 distinct 2-line couplet stanzas */
  stanzas: Array<[string, string]>;
  totalVerses: number;
  totalLines: number;
  estimatedSeconds: number;
  moodBadgeUr: string;
  moodBadgeHi: string;
  moodBadgeEn: string;
  /** Optional 1-to-1 original painted scene backgrounds matched to each lyric line or couplet */
  lineBackgrounds?: string[];
  /** Sync mode for lineBackgrounds: per-line (default) or per-couplet (1 painting per 2-line sher) */
  sceneDisplayMode?: 'per-line' | 'per-couplet';
  /** Optional per-line giant mixed-font kinetic typography choreography */
  kineticLines?: KineticCue[][];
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

/**
 * Featured Original Kinetic-Typography Edition #1:
 * "Yeh Dil Duniya Mein Uljha Hai" — 4 breathtaking HD scenic views paired with
 * giant bold condensed Roman-Urdu + oversized Jameel Noori Nastaleeq kinetic motion.
 */
export const YEH_DIL_KINETIC_VIDEO: PoetryVideoItem = {
  id: 'vp-yeh-dil-original',
  index: 0,
  category: 'taubah',
  titleUr: 'یہ دل دنیا میں الجھا ہے',
  titleHi: 'यह दिल दुनिया में उलझा है',
  titleEn: 'Yeh Dil Duniya — Kinetic HD Edition',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['یہ دل دنیا میں الجھا ہے', 'ہدایت کی ہوا دے دے'],
    ['تو اپنی ذات سے مجھ کو', 'محبت کی دوا دے دے'],
  ],
  totalVerses: 2,
  totalLines: 4,
  estimatedSeconds: 20,
  moodBadgeUr: 'دُعائیہ کلام · کائنیٹک ایچ ڈی',
  moodBadgeHi: 'दुआइया कलाम · काइनेटिक HD',
  moodBadgeEn: 'Munajat · Kinetic HD',
  lineBackgrounds: [munajat1Scene1, munajat1Scene2, munajat1Scene3, munajat1Scene4],
  kineticLines: [
    // Line 1: یہ دل دنیا میں الجھا ہے
    [
      { text: 'YEH', font: 'display', color: 'ivory', at: 0.0, size: 0.21, xP: -0.29, yP: -0.02, xL: -0.32, yL: 0.0, rot: -90, anim: 'rotate-in', layer: 0, opacity: 0.94 },
      { text: 'دل', font: 'urdu', color: 'rose', at: 0.14, size: 0.27, xP: 0.08, yP: -0.14, xL: 0.02, yL: -0.18, anim: 'pop', layer: 2 },
      { text: 'دنیا', font: 'urdu', color: 'sage', at: 0.34, size: 0.15, xP: 0.2, yP: 0.02, xL: 0.22, yL: 0.01, anim: 'slide-right', layer: 1 },
      { text: 'میں', font: 'urdu', color: 'champagne', at: 0.5, size: 0.15, xP: -0.02, yP: 0.07, xL: 0.02, yL: 0.08, anim: 'rise', layer: 2 },
      { text: 'الجھا', font: 'urdu', color: 'ivory', at: 0.64, size: 0.17, xP: -0.09, yP: 0.16, xL: -0.14, yL: 0.15, anim: 'pop', layer: 2 },
      { text: 'ہے', font: 'urdu', color: 'rose', at: 0.8, size: 0.15, xP: 0.19, yP: 0.17, xL: 0.18, yL: 0.17, anim: 'slide-left', layer: 2 },
    ],
    // Line 2: ہدایت کی ہوا دے دے
    [
      { text: 'HAWA', font: 'display', color: 'muted_backdrop', at: 0.38, size: 0.27, xP: 0.0, yP: 0.03, xL: 0.0, yL: 0.02, anim: 'backdrop-zoom', layer: 0, opacity: 0.42 },
      { text: 'ہدایت', font: 'urdu', color: 'sage', at: 0.0, size: 0.19, xP: 0.12, yP: -0.13, xL: 0.16, yL: -0.16, anim: 'slide-right', layer: 1 },
      { text: 'KI', font: 'italic', color: 'champagne', at: 0.24, size: 0.14, xP: -0.22, yP: -0.1, xL: -0.22, yL: -0.11, rot: -8, anim: 'pop', layer: 2 },
      { text: 'ہوا', font: 'urdu', color: 'ivory', at: 0.5, size: 0.21, xP: -0.02, yP: 0.03, xL: -0.02, yL: 0.04, anim: 'pop', layer: 2 },
      { text: 'دے دے', font: 'urdu', color: 'rose', at: 0.72, size: 0.16, xP: 0.14, yP: 0.17, xL: 0.15, yL: 0.2, anim: 'rise', layer: 2 },
    ],
    // Line 3: تو اپنی ذات سے مجھ کو
    [
      { text: 'TU', font: 'display', color: 'ivory', at: 0.0, size: 0.19, xP: -0.24, yP: -0.08, xL: -0.26, yL: -0.1, anim: 'slide-left', layer: 1 },
      { text: 'اپنی', font: 'urdu', color: 'ivory', at: 0.16, size: 0.21, xP: 0.16, yP: -0.09, xL: 0.16, yL: -0.11, anim: 'slide-right', layer: 2 },
      { text: 'ZAAT', font: 'display', color: 'champagne', at: 0.34, size: 0.22, xP: -0.14, yP: 0.05, xL: -0.18, yL: 0.06, anim: 'backdrop-zoom', layer: 1 },
      { text: 'سے', font: 'urdu', color: 'sage', at: 0.5, size: 0.17, xP: 0.22, yP: 0.05, xL: 0.2, yL: 0.07, anim: 'pop', layer: 2 },
      { text: 'MUJH', font: 'display', color: 'ivory', at: 0.66, size: 0.17, xP: -0.12, yP: 0.19, xL: -0.14, yL: 0.22, anim: 'rise', layer: 1 },
      { text: 'کو', font: 'urdu', color: 'rose', at: 0.8, size: 0.18, xP: 0.19, yP: 0.19, xL: 0.18, yL: 0.22, anim: 'pop', layer: 2 },
    ],
    // Line 4: محبت کی دوا دے دے
    [
      { text: 'کی', font: 'urdu', color: 'champagne', at: 0.04, size: 0.24, xP: 0.22, yP: -0.15, xL: 0.22, yL: -0.16, anim: 'slide-right', layer: 1 },
      { text: 'محبت', font: 'urdu', color: 'ivory', at: 0.22, size: 0.22, xP: -0.06, yP: -0.02, xL: -0.06, yL: -0.02, anim: 'pop', layer: 2 },
      { text: 'دوا', font: 'urdu', color: 'rose', at: 0.52, size: 0.2, xP: -0.18, yP: 0.14, xL: -0.18, yL: 0.16, anim: 'rise', layer: 2 },
      { text: 'DE DE…', font: 'display', color: 'champagne', at: 0.72, size: 0.14, xP: 0.18, yP: 0.15, xL: 0.18, yL: 0.17, anim: 'pop', layer: 2 },
    ],
  ],
  defaultStyle: 'tarannum',
  featured: true,
};

/**
 * Featured Original Kinetic-Typography Edition #2:
 * "Raaton Ko Uth Ke Rota Hoon" — 4 atmospheric HD scenic views paired with
 * bold uppercase Roman-Urdu backdrop words, oversized Nastaleeq, and delicate italic accents.
 */
export const RAATON_KINETIC_VIDEO: PoetryVideoItem = {
  id: 'vp-raaton-ko-original',
  index: 0,
  category: 'dard',
  titleUr: 'راتوں کو اٹھ کے روتا ہوں',
  titleHi: 'रातों को उठ के रोता हूँ',
  titleEn: 'Raaton Ko Uth Ke — Kinetic HD Edition',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['راتوں کو اٹھ کے روتا ہوں خلوت میں زار زار', 'دل میں بپا ہے درد کا اک حشرِ بے قرار'],
    ['اس دردِ لا دوا کی کہیں بھی دوا نہیں', 'تیری عطا نہ ہو تو میرا آسرا نہیں'],
  ],
  totalVerses: 2,
  totalLines: 4,
  estimatedSeconds: 26,
  moodBadgeUr: 'درد بھری التجا · کائنیٹک ایچ ڈی',
  moodBadgeHi: 'दर्द-भरी इल्तिजा · काइनेटिक HD',
  moodBadgeEn: 'Nocturnal Prayer · Kinetic HD',
  lineBackgrounds: [munajat2Scene1, munajat2Scene2, munajat2Scene3, munajat2Scene4],
  kineticLines: [
    // Line 1: راتوں کو اٹھ کے روتا ہوں خلوت میں زار زار
    [
      { text: 'راتوں', font: 'urdu', color: 'rose', at: 0.0, size: 0.19, xP: 0.14, yP: -0.15, xL: 0.16, yL: -0.17, anim: 'slide-right', layer: 2 },
      { text: 'کو', font: 'urdu', color: 'champagne', at: 0.16, size: 0.15, xP: -0.02, yP: -0.06, xL: -0.02, yL: -0.05, anim: 'pop', layer: 1 },
      { text: 'اُٹھ', font: 'urdu', color: 'sage', at: 0.28, size: 0.18, xP: 0.16, yP: 0.01, xL: 0.18, yL: 0.02, anim: 'rise', layer: 2 },
      { text: 'ke', font: 'italic', color: 'ivory', at: 0.4, size: 0.13, xP: -0.2, yP: -0.04, xL: -0.22, yL: -0.03, rot: -6, anim: 'slide-left', layer: 2 },
      { text: 'HUN', font: 'display', color: 'rose', at: 0.56, size: 0.17, xP: -0.19, yP: 0.08, xL: -0.2, yL: 0.1, anim: 'pop', layer: 1 },
      { text: 'روتا', font: 'urdu', color: 'ivory', at: 0.64, size: 0.15, xP: 0.1, yP: 0.09, xL: 0.12, yL: 0.11, anim: 'pop', layer: 2 },
      { text: 'خلوت میں زار زار', font: 'urdu', color: 'champagne', at: 0.78, size: 0.11, xP: 0.0, yP: 0.2, xL: 0.0, yL: 0.23, anim: 'rise', layer: 2 },
    ],
    // Line 2: دل میں بپا ہے درد کا اک حشرِ بے قرار
    [
      { text: 'DARD', font: 'display', color: 'muted_backdrop', at: 0.36, size: 0.29, xP: 0.0, yP: 0.02, xL: 0.0, yL: 0.02, anim: 'backdrop-zoom', layer: 0, opacity: 0.46 },
      { text: 'بپا', font: 'urdu', color: 'sage', at: 0.0, size: 0.17, xP: 0.16, yP: -0.15, xL: 0.18, yL: -0.18, anim: 'slide-right', layer: 1 },
      { text: 'HAI', font: 'display', color: 'rose', at: 0.18, size: 0.16, xP: -0.2, yP: -0.13, xL: -0.22, yL: -0.16, anim: 'slide-left', layer: 1 },
      { text: 'درد', font: 'urdu', color: 'champagne', at: 0.44, size: 0.21, xP: 0.0, yP: 0.02, xL: 0.0, yL: 0.02, anim: 'pop', layer: 2 },
      { text: 'Ik hashar Beqarar…', font: 'italic', color: 'ivory', at: 0.68, size: 0.095, xP: -0.08, yP: 0.15, xL: -0.08, yL: 0.17, anim: 'slide-left', layer: 2 },
      { text: 'اک حشرِ بے قرار', font: 'urdu', color: 'ivory', at: 0.78, size: 0.115, xP: 0.06, yP: 0.23, xL: 0.06, yL: 0.26, anim: 'rise', layer: 2 },
    ],
    // Line 3: اس دردِ لا دوا کی کہیں بھی دوا نہیں
    [
      { text: 'NADWA', font: 'display', color: 'muted_backdrop', at: 0.28, size: 0.24, xP: 0.0, yP: 0.09, xL: 0.0, yL: 0.1, anim: 'backdrop-zoom', layer: 0, opacity: 0.4 },
      { text: 'اِس', font: 'urdu', color: 'sage', at: 0.0, size: 0.26, xP: -0.12, yP: -0.06, xL: -0.14, yL: -0.06, anim: 'pop', layer: 1 },
      { text: 'درد', font: 'urdu', color: 'champagne', at: 0.2, size: 0.2, xP: 0.15, yP: -0.13, xL: 0.16, yL: -0.15, anim: 'slide-right', layer: 2 },
      { text: 'لا دوا', font: 'urdu', color: 'rose', at: 0.46, size: 0.17, xP: 0.12, yP: 0.09, xL: 0.14, yL: 0.1, anim: 'pop', layer: 2 },
      { text: 'کی کہیں بھی دوا نہیں', font: 'urdu', color: 'ivory', at: 0.68, size: 0.115, xP: 0.0, yP: 0.21, xL: 0.0, yL: 0.24, anim: 'rise', layer: 2 },
    ],
    // Line 4: تیری عطا نہ ہو تو میرا آسرا نہیں
    [
      { text: 'MERA', font: 'display', color: 'muted_backdrop', at: 0.44, size: 0.28, xP: 0.0, yP: 0.02, xL: 0.0, yL: 0.02, anim: 'backdrop-zoom', layer: 0, opacity: 0.42 },
      { text: 'TERI', font: 'display', color: 'champagne', at: 0.0, size: 0.19, xP: -0.18, yP: -0.14, xL: -0.2, yL: -0.16, anim: 'slide-left', layer: 1 },
      { text: 'تیری', font: 'urdu', color: 'sage', at: 0.14, size: 0.17, xP: 0.16, yP: -0.14, xL: 0.18, yL: -0.16, anim: 'slide-right', layer: 2 },
      { text: 'عطا نہ ہو', font: 'urdu', color: 'ivory', at: 0.32, size: 0.145, xP: 0.02, yP: -0.01, xL: 0.02, yL: 0.0, anim: 'pop', layer: 2 },
      { text: 'آسرا', font: 'urdu', color: 'champagne', at: 0.62, size: 0.2, xP: 0.06, yP: 0.11, xL: 0.08, yL: 0.13, anim: 'rise', layer: 2 },
      { text: 'nahin…', font: 'italic', color: 'rose', at: 0.8, size: 0.125, xP: -0.18, yP: 0.21, xL: -0.18, yL: 0.24, anim: 'slide-left', layer: 2 },
    ],
  ],
  defaultStyle: 'tarannum',
  featured: true,
};

/**
 * Featured Original Emotional Tribute Edition:
 * "Mere Abbu — Walid Ki Azmat" — 9 custom emotional HD painted scenes synced
 * 1-to-1 with each couplet (sher) of the 18-line nazm, defaulting to soulful
 * slow Taht-ul-Lafz recitation with mood-matched dard background soundscape.
 */
export const WALID_CINEMATIC_VIDEO: PoetryVideoItem = {
  id: 'vp-walid-original',
  index: 0,
  category: 'dard',
  titleUr: 'میرے ابو… والد کی عظمت',
  titleHi: 'मेरे अब्बू… वालिद की अज़मत',
  titleEn: 'Mere Abbu — Walid Tribute HD',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['مجھے جب یاد آتی ہے کڑکتی جون کی گرمی', 'بدن طاقت سے لاغر اور نہ باقی خون کی گرمی'],
    ['تمازت سے وہ کچے راستے گویا کہ جلتے تھے', 'میرے ابو انہی سڑکوں پہ ننگے پیر چلتے تھے'],
    ['بجھی آنکھیں شکستہ پا قدم بھی لڑکھڑاتے تھے', 'تھکے ہارے ہوئے جب کام سے گھر لوٹ آتے تھے'],
    ['بساطِ زندگی پہ روز قسمت مات کھاتی تھی', 'مقابل بھوک اور روٹی کے روٹی ہار جاتی تھی'],
    ['شکایت تھی کسی سے اور نہ قسمت کا رونا تھا', 'بنا بجلی بنا پنکھا چٹائی پر بچھونا تھا'],
    ['کبھی روتے کبھی لڑتے کبھی ڈرتے ہوئے دیکھا', 'غریبی سے مسلسل باپ کو مرتے ہوئے دیکھا'],
    ['حسیں یادوں کی اک اونچی عمارت ہو گئے ابو', 'غریبی میں ہی اس دنیا سے رخصت ہو گئے ابو'],
    ['حویلی کار دولت ہے ملازم ٹھاٹھ سب کچھ ہے', 'مگر اب وہ نہیں ہیں اور میرے پاس سب کچھ ہے'],
    ['اب ان آسائشوں میں بھی چبھن محسوس ہوتی ہے', 'مجھے اے سی کے کمرے میں گھٹن محسوس ہوتی ہے'],
  ],
  totalVerses: 9,
  totalLines: 18,
  estimatedSeconds: 78,
  moodBadgeUr: 'والد کی یاد · 9 ایچ ڈی مناظر',
  moodBadgeHi: 'वालिद की याद · 9 HD सीन',
  moodBadgeEn: 'Walid Tribute · 9 HD Scenes',
  lineBackgrounds: [
    walidScene1,
    walidScene2,
    walidScene3,
    walidScene4,
    walidScene5,
    walidScene6,
    walidScene7,
    walidScene8,
    walidScene9,
  ],
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
};

export const ALL_POETRY_VIDEOS: PoetryVideoItem[] = [
  WALID_CINEMATIC_VIDEO,
  YEH_DIL_KINETIC_VIDEO,
  RAATON_KINETIC_VIDEO,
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
