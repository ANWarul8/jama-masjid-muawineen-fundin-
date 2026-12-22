export * from './jumuahTypes';
import type { HijriMonthId, TaqreerScript } from './types';
import {
  buildJumuahCacheKey,
  JUMUAH_CHAPTER_SPECS,
  type JumuahChapterId,
  type JumuahChapterMap,
  type JumuahGeneratedChapter,
  type JumuahSpeechBlueprint,
} from './jumuahTypes';
import { JUMUAH_CATALOG_1_TO_6 } from './jumuahCatalog1to6';
import { JUMUAH_CATALOG_7_TO_12 } from './jumuahCatalog7to12';

export const ALL_JUMUAH_BLUEPRINTS: JumuahSpeechBlueprint[] = [
  ...JUMUAH_CATALOG_1_TO_6,
  ...JUMUAH_CATALOG_7_TO_12,
];

export function getJumuahByHijriMonth(monthId: HijriMonthId): JumuahSpeechBlueprint[] {
  return ALL_JUMUAH_BLUEPRINTS.filter((item) => item.monthId === monthId).sort(
    (a, b) => a.fridayNumber - b.fridayNumber
  );
}

export function getJumuahById(id: string): JumuahSpeechBlueprint | undefined {
  return ALL_JUMUAH_BLUEPRINTS.find((item) => item.id === id);
}

const STORAGE_PREFIX = 'jumuah_taqreer_v1_';

export function loadSavedJumuahChapters(
  speechId: string,
  script: TaqreerScript
): JumuahChapterMap {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${buildJumuahCacheKey(speechId, script)}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as JumuahChapterMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveJumuahChapter(
  speechId: string,
  script: TaqreerScript,
  chapter: JumuahGeneratedChapter
): JumuahChapterMap {
  const existing = loadSavedJumuahChapters(speechId, script);
  const updated: JumuahChapterMap = {
    ...existing,
    [chapter.id]: chapter,
  };
  try {
    localStorage.setItem(
      `${STORAGE_PREFIX}${buildJumuahCacheKey(speechId, script)}`,
      JSON.stringify(updated)
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
  return updated;
}

export function getJumuahCompletionCount(chapters: JumuahChapterMap): number {
  return JUMUAH_CHAPTER_SPECS.filter((spec) => Boolean(chapters[spec.id])).length;
}

export function getJumuahTotalWords(chapters: JumuahChapterMap): number {
  return Object.values(chapters).reduce(
    (sum, ch) => sum + (ch?.wordCount || 0),
    0
  );
}

export function getEstimatedMinutesFromWords(words: number): number {
  if (words <= 0) return 0;
  // Passionate South Asian Mimbar delivery averages ~115 spoken words/min
  return Math.max(1, Math.round(words / 115));
}

export function isJumuahSpeechSaved(
  speechId: string,
  script: TaqreerScript
): boolean {
  const chapters = loadSavedJumuahChapters(speechId, script);
  return getJumuahCompletionCount(chapters) === JUMUAH_CHAPTER_SPECS.length;
}

export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function getOrderedJumuahChapters(
  chapters: JumuahChapterMap
): JumuahGeneratedChapter[] {
  const out: JumuahGeneratedChapter[] = [];
  for (const spec of JUMUAH_CHAPTER_SPECS) {
    const ch = chapters[spec.id];
    if (ch) out.push(ch);
  }
  return out;
}

export function getChapterSpeechText(chapter: JumuahGeneratedChapter): string {
  const parts: string[] = [chapter.heading];
  if (chapter.arabicBlock) {
    if (chapter.arabicBlock.arabic) parts.push(chapter.arabicBlock.arabic);
    if (chapter.arabicBlock.translation) parts.push(chapter.arabicBlock.translation);
  }
  if (chapter.hadithBlock) {
    parts.push(chapter.hadithBlock.reference, chapter.hadithBlock.text);
  }
  parts.push(...chapter.paragraphs);
  if (chapter.couplets && chapter.couplets.length > 0) {
    for (const c of chapter.couplets) {
      parts.push(c.line1, c.line2);
    }
  }
  return parts.filter(Boolean).join('\n');
}

export function getNextMissingChapterId(
  chapters: JumuahChapterMap
): JumuahChapterId | null {
  for (const spec of JUMUAH_CHAPTER_SPECS) {
    if (!chapters[spec.id]) return spec.id;
  }
  return null;
}
