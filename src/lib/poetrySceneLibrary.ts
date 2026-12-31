type VideoPoetryCategoryId =
  | 'hamd'
  | 'naat'
  | 'sabr'
  | 'taubah'
  | 'dard'
  | 'akhlaq'
  | 'hosla';
import type { PoetryCategoryId } from './urduPoetryTypes';
import sunlitTurquoiseDome from '../assets/images/sunlit_turquoise_dome_1798200255439.jpg';
import sunlitMarbleArches from '../assets/images/sunlit_marble_arches_1798200254976.jpg';
import sunlitRehalDawn from '../assets/images/sunlit_rehal_dawn_1798200255761.jpg';
import sunlitMashrabiyaRays from '../assets/images/sunlit_mashrabiya_rays_1798200257664.jpg';
import sunlitBrassLanterns from '../assets/images/sunlit_brass_lanterns_arch_1798200255046.jpg';
import sunlitOliveCourtyard from '../assets/images/sunlit_olive_courtyard_1798200259691.jpg';
import moodClassicalCandles from '../assets/images/mood_classical_candles_roses_1798301160629.jpg';
import moodIqbalPeak from '../assets/images/mood_iqbal_sunlit_peak_1798301160975.jpg';
import moodHomelandGarden from '../assets/images/mood_homeland_garden_stream_1798301162051.jpg';
import moodNaatStainedGlass from '../assets/images/mood_naat_stained_glass_1798301161812.jpg';
import moodWisdomDesk from '../assets/images/mood_wisdom_desk_lantern_1798301162856.jpg';
import moodSabrDunes from '../assets/images/mood_sabr_golden_dunes_1798301162530.jpg';
import moodTaubahRain from '../assets/images/mood_taubah_rain_lantern_1798199318242.jpg';
import moodSabrOasis from '../assets/images/mood_sabr_desert_oasis_1798199281522.jpg';
import moodAkhlaqVeranda from '../assets/images/mood_akhlaq_lantern_veranda_1798199280746.jpg';
import moodHoslaMountain from '../assets/images/mood_hosla_mountain_rise_1798199283475.jpg';
import munajat1Scene1 from '../assets/images/munajat1_scene1_lanterns_1798176873629.jpg';
import munajat1Scene2 from '../assets/images/munajat1_scene2_hidayat_1798176874464.jpg';
import munajat1Scene3 from '../assets/images/munajat1_scene3_courtyard_1798176872989.jpg';
import munajat1Scene4 from '../assets/images/munajat1_scene4_garden_1798176876896.jpg';
import munajat2Scene1 from '../assets/images/munajat2_scene1_balcony_1798176877267.jpg';
import munajat2Scene2 from '../assets/images/munajat2_scene2_storm_fullbleed_1798176900414.jpg';
import munajat2Scene3 from '../assets/images/munajat2_scene3_rain_lane_1798176882184.jpg';
import munajat2Scene4 from '../assets/images/munajat2_scene4_sunrise_lake_1798176879174.jpg';

/**
 * 100% Zero-Human Symbolic HD Scene Sets (no faces, silhouettes, portraits,
 * hands, or human figures anywhere — strictly sunlit domes, golden skies,
 * stained glass, brass lanterns, candles, peaks, dunes, desks, and gardens).
 */

export const WALID_SCENES = [
  sunlitRehalDawn,
  moodWisdomDesk,
  sunlitOliveCourtyard,
  moodAkhlaqVeranda,
  moodSabrDunes,
  munajat2Scene1,
  munajat1Scene1,
  moodIqbalPeak,
  sunlitBrassLanterns,
];

export const MAA_SCENES = [
  sunlitOliveCourtyard,
  moodClassicalCandles,
  sunlitRehalDawn,
  sunlitMarbleArches,
  moodHomelandGarden,
  munajat1Scene4,
  munajat2Scene4,
];

export const ALVIDA_SCENES = [
  sunlitBrassLanterns,
  moodClassicalCandles,
  moodTaubahRain,
  munajat2Scene3,
  munajat2Scene4,
  sunlitTurquoiseDome,
];

export const YEH_DIL_SCENES = [
  moodNaatStainedGlass,
  sunlitMashrabiyaRays,
  sunlitRehalDawn,
  munajat1Scene2,
  moodTaubahRain,
  sunlitMarbleArches,
];

export const RAATON_SCENES = [
  munajat2Scene1,
  moodTaubahRain,
  moodClassicalCandles,
  munajat2Scene3,
  sunlitBrassLanterns,
  munajat2Scene4,
];

/** Complete 24-painting visually audited zero-human sunlit & lantern library */
const ALL_SCENES_POOL: string[] = [
  sunlitTurquoiseDome,
  moodNaatStainedGlass,
  sunlitMarbleArches,
  sunlitRehalDawn,
  sunlitMashrabiyaRays,
  sunlitBrassLanterns,
  sunlitOliveCourtyard,
  moodHomelandGarden,
  moodIqbalPeak,
  moodSabrDunes,
  moodWisdomDesk,
  moodClassicalCandles,
  moodHoslaMountain,
  moodSabrOasis,
  moodAkhlaqVeranda,
  moodTaubahRain,
  munajat1Scene2,
  munajat1Scene3,
  munajat2Scene4,
  munajat1Scene4,
  munajat1Scene1,
  munajat2Scene1,
  munajat2Scene3,
  munajat2Scene2,
];

const MOOD_PRIORITY_SCENES: Record<VideoPoetryCategoryId, string[]> = {
  hamd: [
    sunlitTurquoiseDome,
    moodNaatStainedGlass,
    sunlitMashrabiyaRays,
    moodHomelandGarden,
    sunlitMarbleArches,
    munajat1Scene2,
    munajat2Scene4,
    moodHoslaMountain,
    sunlitOliveCourtyard,
    moodSabrDunes,
  ],
  naat: [
    moodNaatStainedGlass,
    sunlitMarbleArches,
    sunlitTurquoiseDome,
    sunlitBrassLanterns,
    sunlitRehalDawn,
    munajat1Scene3,
    moodHomelandGarden,
    sunlitOliveCourtyard,
    moodAkhlaqVeranda,
    sunlitMashrabiyaRays,
  ],
  taubah: [
    sunlitRehalDawn,
    moodTaubahRain,
    moodClassicalCandles,
    sunlitMashrabiyaRays,
    munajat1Scene3,
    munajat2Scene1,
    sunlitBrassLanterns,
    munajat2Scene3,
    munajat1Scene1,
    munajat2Scene4,
  ],
  sabr: [
    moodSabrDunes,
    moodSabrOasis,
    sunlitOliveCourtyard,
    moodIqbalPeak,
    sunlitMashrabiyaRays,
    moodHoslaMountain,
    munajat2Scene4,
    sunlitTurquoiseDome,
    munajat1Scene2,
    sunlitRehalDawn,
  ],
  dard: [
    moodClassicalCandles,
    sunlitBrassLanterns,
    moodTaubahRain,
    munajat2Scene1,
    munajat2Scene3,
    munajat2Scene2,
    munajat1Scene1,
    sunlitRehalDawn,
    munajat1Scene4,
    munajat2Scene4,
  ],
  akhlaq: [
    moodWisdomDesk,
    moodAkhlaqVeranda,
    sunlitOliveCourtyard,
    sunlitMarbleArches,
    sunlitRehalDawn,
    moodHomelandGarden,
    sunlitBrassLanterns,
    sunlitTurquoiseDome,
    munajat1Scene4,
    moodSabrOasis,
  ],
  hosla: [
    moodIqbalPeak,
    moodHoslaMountain,
    moodSabrDunes,
    sunlitTurquoiseDome,
    moodHomelandGarden,
    munajat1Scene2,
    sunlitMashrabiyaRays,
    moodSabrOasis,
    munajat2Scene4,
    sunlitMarbleArches,
  ],
};

/** Mood-matched scene priority pools for all 160 text sher / rubai / qit'a / nazm cards */
const SHER_CATEGORY_SCENES: Record<PoetryCategoryId, string[]> = {
  hamd: [
    sunlitTurquoiseDome,
    sunlitMashrabiyaRays,
    munajat1Scene2,
    moodHomelandGarden,
    munajat2Scene4,
    moodNaatStainedGlass,
    sunlitMarbleArches,
    moodHoslaMountain,
  ],
  naat: [
    moodNaatStainedGlass,
    sunlitMarbleArches,
    sunlitBrassLanterns,
    sunlitTurquoiseDome,
    sunlitRehalDawn,
    munajat1Scene3,
    sunlitOliveCourtyard,
    munajat1Scene4,
  ],
  iqbal: [
    moodIqbalPeak,
    moodSabrDunes,
    moodHoslaMountain,
    moodWisdomDesk,
    sunlitMashrabiyaRays,
    munajat1Scene2,
    munajat2Scene4,
    moodSabrOasis,
  ],
  ghalib: [
    moodClassicalCandles,
    sunlitBrassLanterns,
    moodWisdomDesk,
    munajat1Scene1,
    munajat2Scene1,
    moodTaubahRain,
    munajat2Scene3,
    moodAkhlaqVeranda,
  ],
  classical: [
    moodClassicalCandles,
    moodAkhlaqVeranda,
    sunlitBrassLanterns,
    munajat1Scene4,
    moodWisdomDesk,
    munajat2Scene1,
    munajat2Scene2,
    sunlitOliveCourtyard,
  ],
  wisdom: [
    moodWisdomDesk,
    sunlitRehalDawn,
    sunlitOliveCourtyard,
    moodSabrDunes,
    moodSabrOasis,
    moodAkhlaqVeranda,
    munajat1Scene3,
    sunlitMarbleArches,
  ],
  homeland: [
    moodHomelandGarden,
    moodIqbalPeak,
    moodHoslaMountain,
    sunlitTurquoiseDome,
    sunlitOliveCourtyard,
    munajat2Scene4,
    munajat1Scene2,
    moodSabrDunes,
  ],
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Deterministically picks a bright, mood-matched zero-human HD photo for any
 * of the 160 text sher / rubai / qit'a / nazm cards so every card and its
 * downloaded HD photo stay 100% consistent and visually varied.
 */
export function getSherCardBackground(
  entryId: string,
  category: PoetryCategoryId
): string {
  const pool = SHER_CATEGORY_SCENES[category] || ALL_SCENES_POOL;
  const idx = hashSeed(`${entryId}:${category}`) % pool.length;
  return pool[idx];
}

/**
 * Deterministically picks `count` UNIQUE, non-repeating zero-human sunlit &
 * symbolic HD scenes for any video inside the Sher Video Folder. Every video
 * starts with a bright sunlit/lantern mood-signature painting and never repeats
 * a scene within the same video.
 */
export function selectUniqueMoodScenes(
  videoId: string,
  category: VideoPoetryCategoryId,
  count: number
): string[] {
  const safeCount = Math.max(6, Math.min(ALL_SCENES_POOL.length, count));
  const primary = MOOD_PRIORITY_SCENES[category] || [];
  const seed = hashSeed(`${videoId}:${category}`);

  const ordered: string[] = [];
  const seen = new Set<string>();

  if (primary.length > 0) {
    const startIdx = seed % Math.min(4, primary.length);
    for (let i = 0; i < primary.length && ordered.length < safeCount; i += 1) {
      const candidate = primary[(startIdx + i) % primary.length];
      if (!seen.has(candidate)) {
        seen.add(candidate);
        ordered.push(candidate);
      }
    }
  }

  for (let i = 0; i < ALL_SCENES_POOL.length && ordered.length < safeCount; i += 1) {
    const candidate = ALL_SCENES_POOL[(seed + i * 5) % ALL_SCENES_POOL.length];
    if (!seen.has(candidate)) {
      seen.add(candidate);
      ordered.push(candidate);
    }
  }

  return ordered;
}
