import { NASIHAT_STORIES_PART_1 } from './storiesPart1';
import { NASIHAT_STORIES_PART_2 } from './storiesPart2';
import { NASIHAT_STORIES_PART_3 } from './storiesPart3';
import {
  NasihatArtKey,
  NasihatLang,
  NasihatSettingId,
  NasihatSettingMeta,
  NasihatStory,
  NasihatThemeId,
  NasihatThemeMeta,
} from './types';

export * from './types';

export const NASIHAT_ART_URLS: Record<NasihatArtKey, string> = {
  village_mosque: '/src/assets/images/nasihat_village_mosque_1797965950915.jpg',
  bazaar_friends: '/src/assets/images/nasihat_islamic_bazaar_1797965952495.jpg',
  home_mother: '/src/assets/images/nasihat_mother_home_1797965952663.jpg',
  madrasa_group: '/src/assets/images/nasihat_madrasa_courtyard_1797965953539.jpg',
  dusk_path: '/src/assets/images/nasihat_dusk_crescent_path_1797965954064.jpg',
  lantern_reflection: '/src/assets/images/nasihat_lantern_reflection_1797965954116.jpg',
  tarazu_scene1_bazaar: '/src/assets/images/tarazu_scene1_bazaar_1797968604587.jpg',
  tarazu_scene2_scale: '/src/assets/images/tarazu_scene2_scale_1797968602608.jpg',
  tarazu_scene3_dada_pota: '/src/assets/images/tarazu_scene3_dada_pota_1797968605576.jpg',
  tarazu_scene4_honesty: '/src/assets/images/tarazu_scene4_honesty_1797968606161.jpg',
  tarazu_scene5_mother_home: '/src/assets/images/tarazu_scene5_mother_home_1797968606815.jpg',
  tarazu_scene6_lantern_moral: '/src/assets/images/tarazu_scene6_lantern_moral_1797968606336.jpg',
};

export const NASIHAT_THEMES: NasihatThemeMeta[] = [
  {
    id: 'honesty',
    label: { hi: 'ईमानदारी व सच', ur: 'دیانت و سچائی', en: 'Honesty & Truth' },
    accentHex: '#064E3B',
  },
  {
    id: 'parents',
    label: { hi: 'वालिदैन की ख़िदमत', ur: 'والدین کی خدمت', en: 'Parents & Respect' },
    accentHex: '#92400E',
  },
  {
    id: 'compassion',
    label: { hi: 'रहमदिली व पड़ोसी', ur: 'رحم دلی و ہمدردی', en: 'Mercy & Neighbors' },
    accentHex: '#0F766E',
  },
  {
    id: 'prayer',
    label: { hi: 'नमाज़ व सब्र', ur: 'نماز اور صبر', en: 'Prayer & Patience' },
    accentHex: '#1E3A5F',
  },
];

export const NASIHAT_SETTINGS: NasihatSettingMeta[] = [
  {
    id: 'village_mosque',
    label: { hi: 'दादा-पोता · गाँव व मस्जिद', ur: 'دادا پوتا · گاؤں و مسجد', en: 'Village & Mosque' },
    defaultArtKey: 'village_mosque',
  },
  {
    id: 'bazaar_friends',
    label: { hi: 'दो दोस्त · पुराना बाज़ार', ur: 'دو دوست · پرانا بازار', en: 'Old Bazaar Friends' },
    defaultArtKey: 'bazaar_friends',
  },
  {
    id: 'home_mother',
    label: { hi: 'माँ-बच्चा · सादा घर', ur: 'ماں بچہ · سادہ گھر', en: 'Quiet Home & Mother' },
    defaultArtKey: 'home_mother',
  },
  {
    id: 'madrasa_group',
    label: { hi: 'बच्चे व उस्ताद · मदरसा', ur: 'بچے و استاد · مدرسہ', en: 'Madrasa Courtyard' },
    defaultArtKey: 'madrasa_group',
  },
];

export const ALL_NASIHAT_STORIES: NasihatStory[] = [
  ...NASIHAT_STORIES_PART_1,
  ...NASIHAT_STORIES_PART_2,
  ...NASIHAT_STORIES_PART_3,
];

export function getNasihatThemeMeta(id: NasihatThemeId): NasihatThemeMeta {
  return NASIHAT_THEMES.find((t) => t.id === id) || NASIHAT_THEMES[0];
}

export function getNasihatSettingMeta(id: NasihatSettingId): NasihatSettingMeta {
  return NASIHAT_SETTINGS.find((s) => s.id === id) || NASIHAT_SETTINGS[0];
}

/** Deterministic daily rotation so a fresh 3-minute story appears each day of the year. */
export function getDailyNasihatStory(date: Date = new Date()): {
  story: NasihatStory;
  dayNumber: number;
} {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  const index = ((dayOfYear % ALL_NASIHAT_STORIES.length) + ALL_NASIHAT_STORIES.length) % ALL_NASIHAT_STORIES.length;
  return {
    story: ALL_NASIHAT_STORIES[index],
    dayNumber: index + 1,
  };
}

export function formatStoryTimestamp(totalSec: number): string {
  const clamped = Math.max(0, Math.round(totalSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function buildSceneNarrationText(story: NasihatStory, sceneIndex: number, lang: NasihatLang): string {
  const scene = story.scenes[sceneIndex] || story.scenes[0];
  return scene.dialogues
    .map((line) => {
      const speaker = line.speakerId === 'narrator' ? '' : `${line.speakerName[lang]}: `;
      return `${speaker}${line.text[lang]}`;
    })
    .join(' ');
}

export function buildFullStoryNarrationText(story: NasihatStory, lang: NasihatLang): string {
  const intro = story.title[lang];
  const body = story.scenes
    .map((scene) =>
      scene.dialogues
        .map((line) => {
          const speaker = line.speakerId === 'narrator' ? '' : `${line.speakerName[lang]}: `;
          return `${speaker}${line.text[lang]}`;
        })
        .join(' ')
    )
    .join('\n');
  return `${intro}\n${body}`;
}
