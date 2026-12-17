export * from './khutbatShaheedTypes';
import type { KhutbahEntry } from './khutbatShaheedTypes';
import { KHUTBAT_PDF_PART_1 } from './khutbatShaheedPdfPart1';
import { KHUTBAT_PDF_PART_2 } from './khutbatShaheedPdfPart2';
import { KHUTBAT_PART_ONE } from './khutbatShaheedDataPart1';
import { KHUTBAT_PART_TWO_MONTHS } from './khutbatShaheedDataPart2';

// Keep complementary occasion, Nikah, and 12-month sermons after the 7 verbatim PDF sermons
// (omitting redundant generic Eid placeholders ks-10 / ks-11 since PDF Eidain 5-6 are authoritative)
const COMPLEMENTARY_KHUTBAT: KhutbahEntry[] = [
  ...KHUTBAT_PART_ONE.filter(
    (entry) => entry.id !== 'ks-10' && entry.id !== 'ks-11'
  ),
  ...KHUTBAT_PART_TWO_MONTHS,
].map((entry, idx) => ({
  ...entry,
  chapterNumber: 8 + idx,
}));

export const ALL_KHUTBAT_SHAHEED: KhutbahEntry[] = [
  ...KHUTBAT_PDF_PART_1,
  ...KHUTBAT_PDF_PART_2,
  ...COMPLEMENTARY_KHUTBAT,
];
