import { TAQREER_MONTHS_1_TO_3 } from './months1to3';
import { TAQREER_MONTHS_4_TO_6 } from './months4to6';
import { TAQREER_MONTHS_7_TO_9 } from './months7to9';
import { TAQREER_MONTHS_10_TO_12 } from './months10to12';
import { TAQREER_EXTENSIONS_1_TO_3 } from './extensions1to3';
import { TAQREER_EXTENSIONS_4_TO_6 } from './extensions4to6';
import { TAQREER_EXTENSIONS_7_TO_9 } from './extensions7to9';
import { TAQREER_EXTENSIONS_10_TO_12 } from './extensions10to12';
import {
  FullTaqreerSpeech,
  HIJRI_MONTH_FOLDERS,
  HijriMonthFolderMeta,
  HijriMonthId,
  TaqreerSpeech,
  TaqreerSpeechExtension,
} from './types';

export * from './types';

const ALL_EXTENSIONS: Record<string, TaqreerSpeechExtension> = {
  ...TAQREER_EXTENSIONS_1_TO_3,
  ...TAQREER_EXTENSIONS_4_TO_6,
  ...TAQREER_EXTENSIONS_7_TO_9,
  ...TAQREER_EXTENSIONS_10_TO_12,
};

const RAW_SPEECHES: TaqreerSpeech[] = [
  ...TAQREER_MONTHS_1_TO_3,
  ...TAQREER_MONTHS_4_TO_6,
  ...TAQREER_MONTHS_7_TO_9,
  ...TAQREER_MONTHS_10_TO_12,
];

export const ALL_TAQREER_SPEECHES: FullTaqreerSpeech[] = RAW_SPEECHES.map((speech) => {
  const extension = ALL_EXTENSIONS[speech.id];
  if (!extension) {
    throw new Error(`Missing TaqreerSpeechExtension for speech id: ${speech.id}`);
  }
  return {
    ...speech,
    extension,
  };
});

/**
 * Strictly returns ONLY the speeches belonging to the specified Hijri month folder,
 * sorted deterministically by orderInMonth (1, 2, 3).
 */
export function getSpeechesByHijriMonth(monthId: HijriMonthId): FullTaqreerSpeech[] {
  return ALL_TAQREER_SPEECHES.filter((speech) => speech.monthId === monthId).sort(
    (a, b) => a.orderInMonth - b.orderInMonth
  );
}

export function getHijriMonthMeta(monthId: HijriMonthId): HijriMonthFolderMeta | undefined {
  return HIJRI_MONTH_FOLDERS.find((folder) => folder.id === monthId);
}
