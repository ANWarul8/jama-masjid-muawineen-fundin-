import { CtetFullPassage, CtetRawQuestion, CtetSectionId } from './types';

export type BilingualRow = [
  topic: string,
  questionHi: string,
  questionEn: string,
  optionsHi: [string, string, string, string],
  optionsEn: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  wikhyaHi: string,
  wikhyaEn?: string,
];

export type HindiRow = [
  topic: string,
  questionHi: string,
  optionsHi: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  wikhyaHi: string,
];

export type UrduRow = [
  topic: string,
  questionUr: string,
  optionsUr: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  wikhyaHi: string,
  wikhyaUr: string,
];

export function buildBilingualBank(
  sectionId: CtetSectionId,
  prefix: string,
  rows: BilingualRow[],
  level: 'p1' | 'p2' | 'both' = 'both'
): CtetRawQuestion[] {
  return rows.map((r, i) => ({
    id: `${prefix}_${String(i + 1).padStart(3, '0')}`,
    sectionId,
    topicTag: r[0],
    languageMode: 'bilingual',
    level,
    questionHi: r[1],
    questionEn: r[2],
    optionsHi: r[3],
    optionsEn: r[4],
    correctIndex: r[5],
    wikhyaHi: r[6],
    wikhyaEn: r[7] || r[6],
  }));
}

export function buildHindiBank(
  sectionId: CtetSectionId,
  prefix: string,
  rows: HindiRow[],
  passageId?: string,
  level: 'p1' | 'p2' | 'both' = 'both'
): CtetRawQuestion[] {
  return rows.map((r, i) => ({
    id: `${prefix}_${String(i + 1).padStart(3, '0')}`,
    sectionId,
    topicTag: r[0],
    languageMode: 'hi',
    level,
    passageId,
    questionHi: r[1],
    optionsHi: r[2],
    correctIndex: r[3],
    wikhyaHi: r[4],
  }));
}

export function buildUrduBank(
  sectionId: CtetSectionId,
  prefix: string,
  rows: UrduRow[],
  passageId?: string,
  level: 'p1' | 'p2' | 'both' = 'both'
): CtetRawQuestion[] {
  return rows.map((r, i) => ({
    id: `${prefix}_${String(i + 1).padStart(3, '0')}`,
    sectionId,
    topicTag: r[0],
    languageMode: 'ur',
    level,
    passageId,
    questionUr: r[1],
    optionsUr: r[2],
    correctIndex: r[3],
    wikhyaHi: r[4],
    wikhyaUr: r[5],
  }));
}

export interface DisjointPassageSet {
  passages: Record<string, CtetFullPassage>;
  comprehension: CtetRawQuestion[];
}
