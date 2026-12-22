export * from './urduPoetryTypes';
import type {
  PoetryCategoryId,
  PoetryFormId,
  UrduPoetryEntry,
} from './urduPoetryTypes';
import { URDU_POETRY_PART_1 } from './urduPoetryPart1';
import { URDU_POETRY_PART_2 } from './urduPoetryPart2';
import { URDU_POETRY_PART_3 } from './urduPoetryPart3';
import { URDU_POETRY_MULTILINE } from './urduPoetryMultiline';

export const ALL_URDU_POETRY: UrduPoetryEntry[] = [
  ...URDU_POETRY_PART_1,
  ...URDU_POETRY_PART_2,
  ...URDU_POETRY_PART_3,
  ...URDU_POETRY_MULTILINE,
];

export function getEntryLinesUr(entry: UrduPoetryEntry): string[] {
  return [entry.line1Ur, entry.line2Ur, ...(entry.extraLinesUr || [])];
}

export function getEntryLinesHi(entry: UrduPoetryEntry): string[] {
  return [entry.line1Hi, entry.line2Hi, ...(entry.extraLinesHi || [])];
}

export function getEntryLinesRoman(entry: UrduPoetryEntry): string[] {
  return [entry.line1Roman, entry.line2Roman, ...(entry.extraLinesRoman || [])];
}

export function getEntryLineCount(entry: UrduPoetryEntry): number {
  return 2 + (entry.extraLinesUr?.length || 0);
}

export function isMultilineEntry(entry: UrduPoetryEntry): boolean {
  return getEntryLineCount(entry) > 2;
}

export function getEntryForm(entry: UrduPoetryEntry): PoetryFormId {
  if (entry.form) return entry.form;
  const count = getEntryLineCount(entry);
  if (count <= 2) return 'sher';
  if (count === 4) return 'qita';
  return 'nazm';
}

export interface PoetOption {
  nameUr: string;
  nameHi: string;
  nameEn: string;
  count: number;
}

export function getUniquePoets(
  entries: UrduPoetryEntry[] = ALL_URDU_POETRY
): PoetOption[] {
  const map = new Map<string, PoetOption>();
  for (const item of entries) {
    const existing = map.get(item.poetEn);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(item.poetEn, {
        nameUr: item.poetUr,
        nameHi: item.poetHi,
        nameEn: item.poetEn,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function getPoetryCategoryCount(category: PoetryCategoryId): number {
  return ALL_URDU_POETRY.filter((item) => item.category === category).length;
}
