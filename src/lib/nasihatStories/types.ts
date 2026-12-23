export type NasihatThemeId = 'honesty' | 'parents' | 'compassion' | 'prayer';

export type NasihatSettingId =
  | 'village_mosque'
  | 'bazaar_friends'
  | 'home_mother'
  | 'madrasa_group';

export type NasihatArtKey =
  | 'village_mosque'
  | 'bazaar_friends'
  | 'home_mother'
  | 'madrasa_group'
  | 'dusk_path'
  | 'lantern_reflection'
  | 'tarazu_scene1_bazaar'
  | 'tarazu_scene2_scale'
  | 'tarazu_scene3_dada_pota'
  | 'tarazu_scene4_honesty'
  | 'tarazu_scene5_mother_home'
  | 'tarazu_scene6_lantern_moral';

export type NasihatMotionPreset =
  | 'slow_zoom_in'
  | 'slow_zoom_out'
  | 'pan_left'
  | 'pan_right'
  | 'gentle_rise'
  | 'lantern_drift';

export type NasihatLang = 'hi' | 'ur' | 'en';

export type NasihatVoiceTone = 'elder' | 'youth' | 'mother' | 'child' | 'narrator' | 'friend';

export interface TrilingualText {
  hi: string;
  ur: string;
  en: string;
}

export interface NasihatCharacter {
  id: string;
  name: TrilingualText;
  role: TrilingualText;
  appearance: TrilingualText;
  voiceTone: NasihatVoiceTone;
  studioVoice?: 'Charon' | 'Puck' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Orus' | 'Sulafat';
  roleColor?: string;
  sampleLine?: TrilingualText;
}

export interface NasihatDialogueLine {
  speakerId: string;
  speakerName: TrilingualText;
  emotion: 'calm' | 'warm' | 'reflective' | 'gentle' | 'remorseful' | 'hopeful';
  text: TrilingualText;
}

export interface NasihatScene {
  index: 1 | 2 | 3 | 4 | 5 | 6;
  startSec: number;
  endSec: number;
  title: TrilingualText;
  artKey: NasihatArtKey;
  motionPreset: NasihatMotionPreset;
  lightingMood: 'dawn' | 'amber' | 'courtyard' | 'dusk' | 'night' | 'lantern';
  cameraNote: TrilingualText;
  visual: TrilingualText;
  dialogues: NasihatDialogueLine[];
}

export interface NasihatStory {
  id: string;
  episodeNumber: number;
  isFlagshipFilm?: boolean;
  theme: NasihatThemeId;
  setting: NasihatSettingId;
  durationSec: 180;
  title: TrilingualText;
  subtitle: TrilingualText;
  summary: TrilingualText;
  moral: TrilingualText;
  sourceNote: TrilingualText;
  characters: NasihatCharacter[];
  scenes: [
    NasihatScene,
    NasihatScene,
    NasihatScene,
    NasihatScene,
    NasihatScene,
    NasihatScene,
  ];
}

export interface NasihatThemeMeta {
  id: NasihatThemeId;
  label: TrilingualText;
  accentHex: string;
}

export interface NasihatSettingMeta {
  id: NasihatSettingId;
  label: TrilingualText;
  defaultArtKey: NasihatArtKey;
}
