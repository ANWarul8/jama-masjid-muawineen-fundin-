export * from './types';
import type { ExclusiveVideoPoem, VideoPoetryCategoryId } from './types';
import { VIDEO_POEMS_PART_1 } from './poemsPart1';
import { VIDEO_POEMS_PART_2 } from './poemsPart2';
import { VIDEO_POEMS_PART_3 } from './poemsPart3';
import { VIDEO_POEMS_PART_4 } from './poemsPart4';

export const ALL_EXCLUSIVE_VIDEO_POEMS: ExclusiveVideoPoem[] = [
  ...VIDEO_POEMS_PART_1,
  ...VIDEO_POEMS_PART_2,
  ...VIDEO_POEMS_PART_3,
  ...VIDEO_POEMS_PART_4,
];

export function getVideoPoemCategoryCount(category: VideoPoetryCategoryId): number {
  return ALL_EXCLUSIVE_VIDEO_POEMS.filter((p) => p.category === category).length;
}

export function getUniqueVideoPenNames() {
  const map = new Map<string, { ur: string; hi: string; en: string; count: number }>();
  for (const p of ALL_EXCLUSIVE_VIDEO_POEMS) {
    const existing = map.get(p.penNameEn);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(p.penNameEn, {
        ur: p.penNameUr,
        hi: p.penNameHi,
        en: p.penNameEn,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}
