import type { PoetryAudioStyle } from './urduPoetryData';
import {
  ALL_EXCLUSIVE_VIDEO_POEMS,
  VIDEO_POETRY_CATEGORIES,
  type ExclusiveVideoPoem,
  type VideoPoetryAspectRatio,
  type VideoPoetryCategoryId,
} from './poetryVideos';
import {
  ALVIDA_SCENES,
  MAA_SCENES,
  RAATON_SCENES,
  selectUniqueMoodScenes,
  WALID_SCENES,
  YEH_DIL_SCENES,
} from './poetrySceneLibrary';
import {
  TAWAKKUL_STORY_BACKGROUNDS,
  TAWAKKUL_STORY_CAPTIONS_HI,
  TAWAKKUL_STORY_SHOTS,
  TAWAKKUL_STORY_STANZAS,
  type StoryShotConfig,
} from './poetryStoryTawakkul';
import type { NoorFrameShotCue } from './noorFrameVisualEngine';
import {
  NOORFRAME_PARENTS_DUA_CAPTIONS_HI,
  NOORFRAME_PARENTS_DUA_SHOTS,
  NOORFRAME_PARENTS_DUA_STANZAS,
} from './poetryStoryNoorFrame';

export type { NoorFrameShotCue, StoryShotConfig };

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
  /** Optional final rotation angle in degrees */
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
  /** 4 to 9 distinct 2-line couplet stanzas */
  stanzas: Array<[string, string]>;
  totalVerses: number;
  totalLines: number;
  estimatedSeconds: number;
  moodBadgeUr: string;
  moodBadgeHi: string;
  moodBadgeEn: string;
  /** Unique HD painted scene backgrounds matched 1-to-1 with each sher (or line) */
  lineBackgrounds?: string[];
  /** Sync mode for lineBackgrounds: per-couplet (benchmark default) or per-line */
  sceneDisplayMode?: 'per-line' | 'per-couplet';
  /** Optional legacy per-line kinetic typography choreography */
  kineticLines?: KineticCue[][];
  /** Default recitation style (taht_ul_lafz benchmark across all 105 videos) */
  defaultStyle?: PoetryAudioStyle;
  /** Marks original bespoke cinematic videos featured at the top of the folder */
  featured?: boolean;
  /** Optional 3D animated story flag (places subtitles cleanly in lower safe zone) */
  isAnimatedStory?: boolean;
  /** Optional per-shot camera crop, motion, color grade & FX cues for animated stories */
  storyShots?: StoryShotConfig[];
  /** Optional Hindi subtitle line paired with each stanza for bilingual storytelling */
  captionHiLines?: string[];
  /** Uses procedural canvas nature scenes + strict backlit silhouette-only characters */
  useProceduralScenes?: boolean;
  /** Per-shot procedural nature & silhouette cues synced word-by-word to audio */
  noorFrameCues?: NoorFrameShotCue[];
}

export const VIDEO_INTRO_SECONDS = 3.0;
export const VIDEO_OUTRO_SECONDS = 2.5;
export const VIDEO_STANZA_PAUSE_SECONDS = 1.65;
const SECONDS_PER_SHER_HOLD = 8.2; // Comfortable 7–10s hold per sher for high watch time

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
    // Slow emotional Taht-ul-Lafz delivery (~7–10s comfortable hold per sher)
    return sum + Math.max(SECONDS_PER_SHER_HOLD, Math.round(stanzaWords / 1.2) + 2.4);
  }, 0);

  const pausesTotal = Math.max(0, poem.stanzas.length - 1) * VIDEO_STANZA_PAUSE_SECONDS;
  const wordBasedFloor = Math.round(wordCount / 1.25) + poem.stanzas.length * 1.4;
  const rawTotal =
    VIDEO_INTRO_SECONDS + Math.max(speechTotal, wordBasedFloor) + pausesTotal + VIDEO_OUTRO_SECONDS;

  return Math.max(60, Math.min(90, Math.round(rawTotal)));
}

/**
 * Builds 100 exclusive non-repeating Urdu Nazm/Qit'a videos directly from
 * ALL_EXCLUSIVE_VIDEO_POEMS, each paired with unique mood-matched HD painted
 * scenes (1 unique painting per sher), per-couplet transitions, and slow
 * Taht-ul-Lafz recitation pacing targeting 60–90 seconds.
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
      lineBackgrounds: selectUniqueMoodScenes(poem.id, poem.category, Math.max(6, totalVerses)),
      sceneDisplayMode: 'per-couplet',
      defaultStyle: 'taht_ul_lafz',
    };
  });
}

/**
 * Featured Original Edition: "Meri Maa — Duaaon Ka Saaya"
 * 7 emotional sher, 7 unique HD painted scenes, slow Taht-ul-Lafz (~71s).
 */
export const MAA_CINEMATIC_VIDEO: PoetryVideoItem = {
  id: 'vp-maa-original',
  index: 0,
  category: 'dard',
  titleUr: 'میری ماں… دعاؤں کا سایہ',
  titleHi: 'मेरी माँ… दुआओं का साया',
  titleEn: 'Meri Maa — Duaaon Ka Saaya HD',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['مجھے جب نیند نہ آتی تھی راتوں کے اندھیرے میں', 'مرے سرہانے جاگی ماں سحر کے ہر سویرے میں'],
    ['چھپا کر بھوک اپنی وہ ہمیشہ مسکراتی تھی', 'مرا حصہ بڑھا کر آپ آدھی روٹی کھاتی تھی'],
    ['مرے ہر دکھ پہ روتی تھی مرے سر کی دوا بن کر', 'کھڑی رہتی تھی طوفانوں میں وہ ٹھنڈی ہوا بن کر'],
    ['تھکن چہرے پہ تھی لیکن کبھی شکوہ نہ کرتی تھی', 'ہماری مسکراہٹ پر وہ اپنی جان دیتی تھی'],
    ['فجر کی روشنی میں ہاتھ اُٹھا کر وہ دعا دیتی', 'مرے ہر درد کی قیمت وہ اپنے اشک سے دیتی'],
    ['بڑے ہو کر زمانے کی ہواؤں میں نکل آئے', 'مگر ماں کی دعائیں ساتھ ہر رستے پہ چل آئیں'],
    ['خدایا قدر کرنے کا سلیقہ بخش دے ہم کو', 'کہ ماں جیسا خزانہ پھر نہیں ملتا ہے آدم کو'],
  ],
  totalVerses: 7,
  totalLines: 14,
  estimatedSeconds: 71,
  moodBadgeUr: 'ماں کی محبت · 7 ایچ ڈی مناظر',
  moodBadgeHi: 'माँ की मोहब्बत · 7 HD सीन',
  moodBadgeEn: 'Maa Tribute · 7 HD Scenes',
  lineBackgrounds: MAA_SCENES,
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
};

/**
 * Benchmark Original Edition: "Mere Abbu — Walid Ki Azmat"
 * 9 emotional sher, 9 unique HD painted scenes, slow Taht-ul-Lafz (~93s).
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
  estimatedSeconds: 93,
  moodBadgeUr: 'والد کی یاد · 9 ایچ ڈی مناظر',
  moodBadgeHi: 'वालिद की याद · 9 HD सीन',
  moodBadgeEn: 'Walid Tribute · 9 HD Scenes',
  lineBackgrounds: WALID_SCENES,
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
};

/**
 * Expanded Original Edition (3 → 6 sher, ~65s): "Dosto, Alvida"
 * 1 unique bespoke Alvida painting per sher with slow Taht-ul-Lafz delivery.
 */
export const ALVIDA_CINEMATIC_VIDEO: PoetryVideoItem = {
  id: 'vp-alvida-original',
  index: 0,
  category: 'dard',
  titleUr: 'دوستو… الوداع… ساتھیو… الوداع',
  titleHi: 'दोस्तो… अलविदा… साथियो… अलविदा',
  titleEn: 'Dosto, Alvida — Farewell HD Edition',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['ختم آخر ہوا یہ سفر دوستو', 'اب نہ جانے ملیں گے کدھر دوستو'],
    ['دل ہے مغموم زخمی جگر دوستو', 'چھوڑ جائیں گے پیارا نگر دوستو'],
    ['مل کے بیٹھے رہے ہم اسی چھاؤں میں', 'یاد آئیں گے وہ شام و سحر دوستو'],
    ['ہم نے بانٹی تھیں خوشیاں و غم ایک ساتھ', 'بھول پائیں نہ اب وہ ڈگر دوستو'],
    ['پھر ملیں گے کبھی یہ دعا ہے مری', 'دل میں بسنے دو الفت کی لہر دوستو'],
    ['اشک جاری ہے آنکھوں سے یوں بے بہا', 'دوستو… الوداع… ساتھیو… الوداع…'],
  ],
  totalVerses: 6,
  totalLines: 12,
  estimatedSeconds: 66,
  moodBadgeUr: 'الوداعی کلام · 6 ایچ ڈی مناظر',
  moodBadgeHi: 'अलविदाई कलाम · 6 HD सीन',
  moodBadgeEn: 'Farewell · 6 HD Scenes',
  lineBackgrounds: ALVIDA_SCENES,
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
};

/**
 * Expanded Original Edition (2 → 6 sher, ~64s): "Yeh Dil Duniya Mein Uljha Hai"
 * Unified on the Walid benchmark style (6 unique HD scenes, bold shadow-glow
 * #FFD166/white Nastaleeq, slow soulful Taht-ul-Lafz, mood-matched audio).
 */
export const YEH_DIL_KINETIC_VIDEO: PoetryVideoItem = {
  id: 'vp-yeh-dil-original',
  index: 0,
  category: 'taubah',
  titleUr: 'یہ دل دنیا میں الجھا ہے',
  titleHi: 'यह दिल दुनिया में उलझा है',
  titleEn: 'Yeh Dil Duniya — Munajat HD Edition',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['یہ دل دنیا میں الجھا ہے', 'ہدایت کی ہوا دے دے'],
    ['تو اپنی ذات سے مجھ کو', 'محبت کی دوا دے دے'],
    ['اندھیری رات میں یا رب', 'دلوں کو روشنی دے دے'],
    ['میں بھٹکا ہوں مگر تیرا', 'مجھے سیدھا پتہ دے دے'],
    ['گناہوں سے تھکا دل ہے', 'مجھے توبے کی دعا دے دے'],
    ['سکونِ قلب مل جائے', 'مرے مولا وفا دے دے'],
  ],
  totalVerses: 6,
  totalLines: 12,
  estimatedSeconds: 64,
  moodBadgeUr: 'دُعائیہ کلام · 6 ایچ ڈی مناظر',
  moodBadgeHi: 'दुआइया कलाम · 6 HD सीन',
  moodBadgeEn: 'Munajat · 6 HD Scenes',
  lineBackgrounds: YEH_DIL_SCENES,
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
};

/**
 * Expanded Original Edition (2 → 6 sher, ~68s): "Raaton Ko Uth Ke Rota Hoon"
 * Unified on the Walid benchmark style (6 unique HD scenes, bold shadow-glow
 * #FFD166/white Nastaleeq, slow soulful Taht-ul-Lafz, mood-matched audio).
 */
export const RAATON_KINETIC_VIDEO: PoetryVideoItem = {
  id: 'vp-raaton-ko-original',
  index: 0,
  category: 'dard',
  titleUr: 'راتوں کو اٹھ کے روتا ہوں',
  titleHi: 'रातों को उठ के रोता हूँ',
  titleEn: 'Raaton Ko Uth Ke — Iltija HD Edition',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: [
    ['راتوں کو اٹھ کے روتا ہوں خلوت میں زار زار', 'دل میں بپا ہے درد کا اک حشرِ بے قرار'],
    ['اس دردِ لا دوا کی کہیں بھی دوا نہیں', 'تیری عطا نہ ہو تو میرا آسرا نہیں'],
    ['بھٹکا ہوا مسافرِ منزل ہوں یا خدا', 'اپنے کرم کے نور سے رستہ دکھا ذرا'],
    ['آنکھوں میں اشک لے کے پکاروں تجھے میں اب', 'سنتا ہے ٹوٹے دل کی صدائیں تو ہی یا رب'],
    ['دنیا کے غم سے تھک کے ترے در پہ آ گیا', 'رحمت کے بادلوں میں ترا نام چھا گیا'],
    ['بخشش کی اک نگاہ ہو مجھ پر کرم کی آج', 'میری دعا قبول ہو یا رب رحیم آج'],
  ],
  totalVerses: 6,
  totalLines: 12,
  estimatedSeconds: 68,
  moodBadgeUr: 'درد بھری التجا · 6 ایچ ڈی مناظر',
  moodBadgeHi: 'दर्द-भरी इल्तिजा · 6 HD सीन',
  moodBadgeEn: 'Nocturnal Iltija · 6 HD Scenes',
  lineBackgrounds: RAATON_SCENES,
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
};

/**
 * Flagship Copyright-Free 3D Animated Storybook Edition:
 * "Chabi Ghumao, Gaadi Woh Chalayega" — 12 cinematic animated shots (~79s).
 */
export const TAWAKKUL_STORY_VIDEO: PoetryVideoItem = {
  id: 'vp-tawakkul-story',
  index: 0,
  category: 'hosla',
  titleUr: 'چابی گھماؤ… گاڑی وہ چلائے گا',
  titleHi: 'चाबी घुमाओ… गाड़ी वह चलाएगा',
  titleEn: 'Chabi Ghumao — Tawakkul 3D Story',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: TAWAKKUL_STORY_STANZAS,
  totalVerses: TAWAKKUL_STORY_STANZAS.length,
  totalLines: TAWAKKUL_STORY_STANZAS.length * 2,
  estimatedSeconds: 79,
  moodBadgeUr: 'توکل کی کہانی · 12 اینی میٹڈ شاٹس',
  moodBadgeHi: 'तवक्कुल कहानी · 12 एनिमेटेड शॉट्स',
  moodBadgeEn: '3D Tawakkul Story · 12 Shots',
  lineBackgrounds: TAWAKKUL_STORY_BACKGROUNDS,
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'taht_ul_lafz',
  featured: true,
  isAnimatedStory: true,
  storyShots: TAWAKKUL_STORY_SHOTS,
  captionHiLines: TAWAKKUL_STORY_CAPTIONS_HI,
};

export const NOORFRAME_PARENTS_DUA_VIDEO: PoetryVideoItem = {
  id: 'vp-noorframe-parents-dua',
  index: 0,
  category: 'sabr',
  titleUr: 'صبر، یقین اور والدین کی دعا',
  titleHi: 'सब्र, यक़ीन और माँ-बाप की दुआ',
  titleEn: 'Sabr, Yaqeen & Parents Dua (NoorFrame)',
  penNameUr: 'معاونین یونیفائیڈ ہب',
  penNameHi: 'मुआविनीन यूनिफ़ाइड हब',
  penNameEn: 'Muawineen Unified Hub',
  stanzas: NOORFRAME_PARENTS_DUA_STANZAS,
  totalVerses: NOORFRAME_PARENTS_DUA_STANZAS.length,
  totalLines: NOORFRAME_PARENTS_DUA_STANZAS.length * 2,
  estimatedSeconds: 80,
  moodBadgeUr: 'نور فریم · لفظ بہ لفظ اینی میشن',
  moodBadgeHi: 'नूरफ्रेम · शब्द-दर-शब्द एनिमेशन',
  moodBadgeEn: 'NoorFrame · Word-Synced Story',
  sceneDisplayMode: 'per-couplet',
  defaultStyle: 'tarannum',
  featured: true,
  isAnimatedStory: true,
  useProceduralScenes: true,
  noorFrameCues: NOORFRAME_PARENTS_DUA_SHOTS,
  captionHiLines: NOORFRAME_PARENTS_DUA_CAPTIONS_HI,
};

export const ALL_POETRY_VIDEOS: PoetryVideoItem[] = [
  NOORFRAME_PARENTS_DUA_VIDEO,
  TAWAKKUL_STORY_VIDEO,
  MAA_CINEMATIC_VIDEO,
  WALID_CINEMATIC_VIDEO,
  ALVIDA_CINEMATIC_VIDEO,
  YEH_DIL_KINETIC_VIDEO,
  RAATON_KINETIC_VIDEO,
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
