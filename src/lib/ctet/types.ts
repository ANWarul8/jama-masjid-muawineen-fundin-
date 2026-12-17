export type CtetSessionKey =
  | 'feb_2026'
  | 'dec_2024'
  | 'jul_2024'
  | 'jan_2024'
  | 'aug_2023'
  | 'dec_2021'
  | 'dec_2019'
  | 'jul_2019';

export type CtetExamYear = 2026 | 2024 | 2023 | 2021 | 2019;

export type CtetLanguagePyqType = 'combined_60' | 'urdu_30' | 'hindi_30';

export type CtetStream = 'primary' | 'sst' | 'math_science';

export type CtetLanguageOrder = 'ur_hi' | 'hi_ur';

export type CtetSectionId =
  | 'cdp'
  | 'math_p1'
  | 'evs'
  | 'sst'
  | 'math_sci'
  | 'lang1_hindi'
  | 'lang2_hindi'
  | 'lang1_urdu'
  | 'lang2_urdu';

export interface CtetFullPassage {
  id: string;
  kind: 'prose' | 'poetry';
  language: 'hi' | 'ur';
  title: string;
  instruction: string;
  lines: string[];
  questionRangeLabel: string;
}

export interface CtetRawQuestion {
  id: string;
  sectionId: CtetSectionId;
  topicTag: string;
  languageMode: 'bilingual' | 'hi' | 'ur';
  passageId?: string;
  questionHi?: string;
  questionEn?: string;
  questionUr?: string;
  optionsHi?: [string, string, string, string];
  optionsEn?: [string, string, string, string];
  optionsUr?: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  wikhyaHi: string;
  wikhyaEn?: string;
  wikhyaUr?: string;
  /** Optional tag indicating whether best suited for Paper 1, Paper 2, or both */
  level?: 'p1' | 'p2' | 'both';
  /** Official CBSE CTET exam date/shift badge displayed on each question */
  examTagEn?: string;
  examTagHi?: string;
  examTagUr?: string;
  /** CBSE question pattern tag (e.g., Assertion-Reason, Statement I/II, Matching, PYQ) */
  questionFormat?: CtetQuestionFormat;
}

export type CtetQuestionFormat =
  | 'standard'
  | 'assertion_reason'
  | 'statement'
  | 'matching'
  | 'chronology';

export interface CtetFullQuestion extends CtetRawQuestion {
  questionNo: number; // 1..150 (or 1..30 / 1..60 for language PYQ tests)
}

export interface CtetSectionDef {
  id: CtetSectionId;
  labelEn: string;
  labelHi: string;
  labelUr: string;
  shortLabel: string;
  startIndex: number; // 0-based inclusive
  endIndex: number; // 0-based inclusive
  count: number;
  languageMode: 'bilingual' | 'hi' | 'ur';
}

export interface CtetFullPaper {
  id: string;
  sessionKey: CtetSessionKey;
  examYear: CtetExamYear;
  sessionNameEn: string;
  sessionNameHi: string;
  sessionNameUr: string;
  examDateEn: string;
  examDateHi: string;
  examDateUr: string;
  shiftLabelEn: string;
  shiftLabelHi: string;
  bookletCode?: string;
  paperNumber: 1 | 2;
  stream: CtetStream;
  languageOrder: CtetLanguageOrder;
  languagePairLabelEn: string;
  languagePairLabelHi: string;
  languagePairLabelUr: string;
  classLevelEn: string;
  classLevelHi: string;
  classLevelUr: string;
  titleEn: string;
  titleHi: string;
  titleUr: string;
  totalQuestions: number; // 150 for full exam, 60 for combined lang PYQ, 30 for single lang PYQ
  durationMinutes: number; // 150, 60, or 30
  passMarksGeneral: number; // 60%: 90, 36, or 18
  passMarksReserved: number; // 55%: 82, 33, or 17
  sections: CtetSectionDef[];
  passages: Record<string, CtetFullPassage>;
  questions: CtetFullQuestion[];
  isFeatured?: boolean;
  languagePyqType?: CtetLanguagePyqType;
  difficultyLabelEn?: string;
  difficultyLabelHi?: string;
  difficultyLabelUr?: string;
}
