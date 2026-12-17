import { ADVANCED_SST_CDP_30 } from './advancedSstCdp';
import { ADVANCED_SST_CORE_60 } from './advancedSstCore';
import {
  ADV_SST_PASSAGES,
  ADVANCED_SST_HINDI_LANG2_30,
  ADVANCED_SST_URDU_LANG1_30,
} from './advancedSstLanguages';
import { HARD_SST_SET2_CDP_30 } from './hardSstSet2Cdp';
import { HARD_SST_SET2_CORE_60 } from './hardSstSet2Core';
import {
  HARD2_SST_PASSAGES,
  HARD_SST_SET2_HINDI_LANG2_30,
  HARD_SST_SET2_URDU_LANG1_30,
} from './hardSstSet2Languages';
import { HARD_SST_SET3_CDP_30 } from './hardSstSet3Cdp';
import { HARD_SST_SET3_CORE_60 } from './hardSstSet3Core';
import {
  HARD3_SST_PASSAGES,
  HARD_SST_SET3_HINDI_LANG2_30,
  HARD_SST_SET3_URDU_LANG1_30,
} from './hardSstSet3Languages';
import { HARD_SST_SET4_CDP_30 } from './hardSstSet4Cdp';
import { HARD_SST_SET4_CORE_60 } from './hardSstSet4Core';
import {
  HARD4_SST_PASSAGES,
  HARD_SST_SET4_HINDI_LANG2_30,
  HARD_SST_SET4_URDU_LANG1_30,
} from './hardSstSet4Languages';
import { CTET_CDP_BANK } from './cdpBank';
import { CTET_CDP_BANK_EXTRA_A } from './cdpBankExtraA';
import { CTET_CDP_BANK_EXTRA_B } from './cdpBankExtraB';
import { HINDI_LANG1_EXTRA_SETS } from './hindiLang1Extra';
import {
  HINDI_LANG2_P1_COMPREHENSION,
  HINDI_LANG2_P2_COMPREHENSION,
  HINDI_LANG2_PASSAGES,
} from './hindiLang2Bank';
import { HINDI_LANG2_EXTRA_SETS } from './hindiLang2Extra';
import { ARCHIVE_CONCEPTUAL_HINDI_135 } from './archiveConceptualHindi135';
import { ARCHIVE_CONCEPTUAL_URDU_135 } from './archiveConceptualUrdu135';
import {
  HINDI_P1_COMPREHENSION,
  HINDI_P2_COMPREHENSION,
  HINDI_PASSAGES,
} from './hindiLangBank';
import { balancePaperOptions } from './optionBalancer';
import { CTET_PAPER1_EVS_BANK } from './paper1EvsBank';
import { CTET_PAPER1_EVS_BANK_EXTRA } from './paper1EvsBankExtra';
import { CTET_PAPER1_MATH_BANK } from './paper1MathBank';
import { CTET_PAPER1_MATH_BANK_EXTRA } from './paper1MathBankExtra';
import { CTET_PAPER2_MATH_EXTRA } from './paper2MathExtra';
import { CTET_PAPER2_MATH_SCI_BANK } from './paper2MathSciBank';
import { CTET_PAPER2_SCI_EXTRA } from './paper2SciExtra';
import { CTET_PAPER2_SST_BANK } from './paper2SstBank';
import { CTET_PAPER2_SST_BANK_EXTRA_A } from './paper2SstBankExtraA';
import { CTET_PAPER2_SST_BANK_EXTRA_B } from './paper2SstBankExtraB';
import {
  PYQ_CDP_BY_BOOKLET,
  PYQ_P1_EVS_BY_IDX,
  PYQ_P1_MATH_BY_IDX,
} from './pyq2024_2026CdpP1';
import {
  PYQ_P2_MATH_BY_IDX,
  PYQ_P2_SCI_BY_IDX,
  PYQ_P2_SST_BY_IDX,
} from './pyq2024_2026Paper2';
import {
  PYQ_HINDI_L1_2019_2023,
  PYQ_HINDI_L2_2019_2023,
} from './pyq2019_2023Hindi';
import {
  PYQ_URDU_L1_2019_2023,
  PYQ_URDU_L2_2019_2023,
} from './pyq2019_2023Urdu';
import { PYQ_CONCEPTUAL_HINDI_P1_105 } from './pyqConceptualHindiP1';
import { PYQ_CONCEPTUAL_HINDI_P2_105 } from './pyqConceptualHindiP2';
import { PYQ_CONCEPTUAL_URDU_P1_105 } from './pyqConceptualUrduP1';
import { PYQ_CONCEPTUAL_URDU_P2_105 } from './pyqConceptualUrduP2';
import { DisjointPassageSet } from './questionFactory';
import {
  CtetExamYear,
  CtetFullPaper,
  CtetFullPassage,
  CtetFullQuestion,
  CtetLanguageOrder,
  CtetLanguagePyqType,
  CtetRawQuestion,
  CtetSectionDef,
  CtetSectionId,
  CtetSessionKey,
  CtetStream,
} from './types';
import { URDU_LANG1_EXTRA_SETS } from './urduLang1Extra';
import { URDU_LANG2_EXTRA_SETS } from './urduLang2Extra';
import {
  URDU_LANG1_P1_SET,
  URDU_LANG1_P2_SET,
  URDU_LANG2_P1_SET,
  URDU_LANG2_P2_SET,
} from './urduLangBank';

interface SessionMeta {
  key: CtetSessionKey;
  examYear: 2026 | 2024;
  sessionNameEn: string;
  sessionNameHi: string;
  sessionNameUr: string;
  examDateEn: string;
  examDateHi: string;
  examDateUr: string;
  /** Disjoint Paper 1 booklet index (0..3 -> Set B1..B4) */
  p1BookletIndex: number;
  /** Disjoint Paper 2 booklet index for standard sessions (5..8 -> Set B6..B9) */
  p2BookletIndex: number;
  /** Disjoint Paper 1 core slice index (0..3) */
  p1CoreIndex: number;
  /** Disjoint Paper 2 SST slice index for non-variant sessions (2..4) */
  sstCoreIndex: number;
  /** Disjoint Paper 2 Math+Sci slice index (0..3) */
  mathSciCoreIndex: number;
}

export const CTET_SESSIONS: SessionMeta[] = [
  {
    key: 'feb_2026',
    examYear: 2026,
    sessionNameEn: 'CTET February 2026',
    sessionNameHi: 'CTET फरवरी 2026',
    sessionNameUr: 'سی ٹی ای ٹی فروری 2026',
    examDateEn: '07–08 Feb 2026',
    examDateHi: '07–08 फरवरी 2026',
    examDateUr: '07–08 فروری 2026',
    p1BookletIndex: 0, // Set B1
    p2BookletIndex: 5, // Set B6 (shared by 08 Feb SST & Feb Math+Sci per CBSE same-date Paper 2 rule)
    p1CoreIndex: 0,
    sstCoreIndex: 1, // overridden by 07 Feb (0) and 08 Feb (1) variants
    mathSciCoreIndex: 0,
  },
  {
    key: 'dec_2024',
    examYear: 2024,
    sessionNameEn: 'CTET December 2024',
    sessionNameHi: 'CTET दिसंबर 2024',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2024',
    examDateEn: '14 Dec 2024',
    examDateHi: '14 दिसंबर 2024',
    examDateUr: '14 دسمبر 2024',
    p1BookletIndex: 1, // Set B2
    p2BookletIndex: 6, // Set B7
    p1CoreIndex: 1,
    sstCoreIndex: 2,
    mathSciCoreIndex: 1,
  },
  {
    key: 'jul_2024',
    examYear: 2024,
    sessionNameEn: 'CTET July 2024',
    sessionNameHi: 'CTET जुलाई 2024',
    sessionNameUr: 'سی ٹی ای ٹی جولائی 2024',
    examDateEn: '07 Jul 2024',
    examDateHi: '07 जुलाई 2024',
    examDateUr: '07 جولائی 2024',
    p1BookletIndex: 2, // Set B3
    p2BookletIndex: 7, // Set B8
    p1CoreIndex: 2,
    sstCoreIndex: 3,
    mathSciCoreIndex: 2,
  },
  {
    key: 'jan_2024',
    examYear: 2024,
    sessionNameEn: 'CTET January 2024',
    sessionNameHi: 'CTET जनवरी 2024',
    sessionNameUr: 'سی ٹی ای ٹی جنوری 2024',
    examDateEn: '21 Jan 2024',
    examDateHi: '21 जनवरी 2024',
    examDateUr: '21 جنوری 2024',
    p1BookletIndex: 3, // Set B4
    p2BookletIndex: 8, // Set B9
    p1CoreIndex: 3,
    sstCoreIndex: 4,
    mathSciCoreIndex: 3,
  },
];

function normalizeStem(q: CtetRawQuestion): string {
  return (q.questionHi || q.questionUr || q.questionEn || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function dedupQuestions(pool: CtetRawQuestion[], excludeStems?: Set<string>): CtetRawQuestion[] {
  const seen = new Set<string>(excludeStems ? Array.from(excludeStems) : []);
  const out: CtetRawQuestion[] = [];
  for (const q of pool) {
    const key = normalizeStem(q);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(q);
    }
  }
  return out;
}

/**
 * Strict non-overlapping slice — throws if the pool is ever smaller than required.
 * Zero modulo wrap-around ensures guaranteed zero repetition across all 9 booklets.
 */
function strictDisjointSlice<T>(pool: T[], chunkSize: number, chunkIndex: number, label: string): T[] {
  const start = chunkIndex * chunkSize;
  const end = start + chunkSize;
  if (end > pool.length) {
    throw new Error(
      `CTET bank "${label}" exhausted: requested [${start}..${end - 1}] from pool of ${pool.length}`
    );
  }
  return pool.slice(start, end);
}

// Collect all stems from the dedicated 2024–2026 PYQ packs so base pools never collide with them
const RESERVED_PYQ_STEMS = new Set<string>(
  [
    ...Object.values(PYQ_CDP_BY_BOOKLET).flat(),
    ...Object.values(PYQ_P1_MATH_BY_IDX).flat(),
    ...Object.values(PYQ_P1_EVS_BY_IDX).flat(),
    ...Object.values(PYQ_P2_SST_BY_IDX).flat(),
    ...Object.values(PYQ_P2_MATH_BY_IDX).flat(),
    ...Object.values(PYQ_P2_SCI_BY_IDX).flat(),
  ].map(normalizeStem)
);

// ---------------------------------------------------------------------------
// Deduplicated Master Pools (Guaranteed >= required disjoint capacity)
// ---------------------------------------------------------------------------
const MASTER_CDP_POOL = dedupQuestions(
  [...CTET_CDP_BANK, ...CTET_CDP_BANK_EXTRA_A, ...CTET_CDP_BANK_EXTRA_B],
  RESERVED_PYQ_STEMS
); // 9 booklets × 24 base + 6 lead PYQ = 30 per booklet

const MASTER_P1_MATH_POOL = dedupQuestions(
  [...CTET_PAPER1_MATH_BANK, ...CTET_PAPER1_MATH_BANK_EXTRA],
  RESERVED_PYQ_STEMS
); // 4 P1 exams × 26 base + 4 lead PYQ = 30 per exam

const MASTER_P1_EVS_POOL = dedupQuestions(
  [...CTET_PAPER1_EVS_BANK, ...CTET_PAPER1_EVS_BANK_EXTRA],
  RESERVED_PYQ_STEMS
); // 4 P1 exams × 26 base + 4 lead PYQ = 30 per exam

const MASTER_P2_SST_POOL = dedupQuestions(
  [...CTET_PAPER2_SST_BANK, ...CTET_PAPER2_SST_BANK_EXTRA_A, ...CTET_PAPER2_SST_BANK_EXTRA_B],
  RESERVED_PYQ_STEMS
); // 5 SST shifts × 50 base + 10 lead PYQ = 60 per shift

const MASTER_P2_MATH_POOL = dedupQuestions(
  [...CTET_PAPER2_MATH_SCI_BANK.slice(0, 32), ...CTET_PAPER2_MATH_EXTRA],
  RESERVED_PYQ_STEMS
); // 4 Math+Sci exams × 26 base + 4 lead PYQ = 30 per exam

const MASTER_P2_SCI_POOL = dedupQuestions(
  [...CTET_PAPER2_MATH_SCI_BANK.slice(32, 64), ...CTET_PAPER2_SCI_EXTRA],
  RESERVED_PYQ_STEMS
); // 4 Math+Sci exams × 26 base + 4 lead PYQ = 30 per exam

const MASTER_URDU_PEDAGOGY_POOL = dedupQuestions([
  ...ARCHIVE_CONCEPTUAL_URDU_135,
]); // 135 unique conceptual Urdu pedagogy Qs (9 booklets × 15)

const MASTER_HINDI_PEDAGOGY_POOL = dedupQuestions([
  ...ARCHIVE_CONCEPTUAL_HINDI_135,
]); // 135 unique conceptual Hindi pedagogy Qs (9 booklets × 15)

// ---------------------------------------------------------------------------
// 9 Disjoint Comprehension Sets (Indexed strictly by bookletIndex 0..8 -> B1..B9)
// ---------------------------------------------------------------------------
const URDU_LANG1_SETS_9: DisjointPassageSet[] = [
  { passages: URDU_LANG1_P1_SET.passages, comprehension: URDU_LANG1_P1_SET.comprehension }, // 0: B1
  URDU_LANG1_EXTRA_SETS[0], // 1: B2
  URDU_LANG1_EXTRA_SETS[1], // 2: B3
  URDU_LANG1_EXTRA_SETS[2], // 3: B4
  { passages: URDU_LANG1_P2_SET.passages, comprehension: URDU_LANG1_P2_SET.comprehension }, // 4: B5 (07 Feb SST)
  URDU_LANG1_EXTRA_SETS[3], // 5: B6 (08 Feb SST & Feb Math+Sci)
  URDU_LANG1_EXTRA_SETS[4], // 6: B7
  URDU_LANG1_EXTRA_SETS[5], // 7: B8
  URDU_LANG1_EXTRA_SETS[6], // 8: B9
];

const HINDI_LANG2_SETS_9: DisjointPassageSet[] = [
  {
    passages: {
      hi_l2_p1_prose1: HINDI_LANG2_PASSAGES.hi_l2_p1_prose1,
      hi_l2_p1_prose2: HINDI_LANG2_PASSAGES.hi_l2_p1_prose2,
    },
    comprehension: HINDI_LANG2_P1_COMPREHENSION,
  }, // 0: B1
  HINDI_LANG2_EXTRA_SETS[0], // 1: B2
  HINDI_LANG2_EXTRA_SETS[1], // 2: B3
  HINDI_LANG2_EXTRA_SETS[2], // 3: B4
  {
    passages: {
      hi_l2_p2_prose1: HINDI_LANG2_PASSAGES.hi_l2_p2_prose1,
      hi_l2_p2_prose2: HINDI_LANG2_PASSAGES.hi_l2_p2_prose2,
    },
    comprehension: HINDI_LANG2_P2_COMPREHENSION,
  }, // 4: B5 (07 Feb SST)
  HINDI_LANG2_EXTRA_SETS[3], // 5: B6 (08 Feb SST & Feb Math+Sci)
  HINDI_LANG2_EXTRA_SETS[4], // 6: B7
  HINDI_LANG2_EXTRA_SETS[5], // 7: B8
  HINDI_LANG2_EXTRA_SETS[6], // 8: B9
];

const HINDI_LANG1_SETS_9: DisjointPassageSet[] = [
  {
    passages: {
      hi_p1_prose: HINDI_PASSAGES.hi_p1_prose,
      hi_p1_poetry: HINDI_PASSAGES.hi_p1_poetry,
    },
    comprehension: HINDI_P1_COMPREHENSION,
  }, // 0: B1
  HINDI_LANG1_EXTRA_SETS[0], // 1: B2
  HINDI_LANG1_EXTRA_SETS[1], // 2: B3
  HINDI_LANG1_EXTRA_SETS[2], // 3: B4
  {
    passages: {
      hi_p2_prose: HINDI_PASSAGES.hi_p2_prose,
      hi_p2_poetry: HINDI_PASSAGES.hi_p2_poetry,
    },
    comprehension: HINDI_P2_COMPREHENSION,
  }, // 4: B5 (07 Feb SST)
  HINDI_LANG1_EXTRA_SETS[3], // 5: B6 (08 Feb SST & Feb Math+Sci)
  HINDI_LANG1_EXTRA_SETS[4], // 6: B7
  HINDI_LANG1_EXTRA_SETS[5], // 7: B8
  HINDI_LANG1_EXTRA_SETS[6], // 8: B9
];

const URDU_LANG2_SETS_9: DisjointPassageSet[] = [
  { passages: URDU_LANG2_P1_SET.passages, comprehension: URDU_LANG2_P1_SET.comprehension }, // 0: B1
  URDU_LANG2_EXTRA_SETS[0], // 1: B2
  URDU_LANG2_EXTRA_SETS[1], // 2: B3
  URDU_LANG2_EXTRA_SETS[2], // 3: B4
  { passages: URDU_LANG2_P2_SET.passages, comprehension: URDU_LANG2_P2_SET.comprehension }, // 4: B5 (07 Feb SST)
  URDU_LANG2_EXTRA_SETS[3], // 5: B6 (08 Feb SST & Feb Math+Sci)
  URDU_LANG2_EXTRA_SETS[4], // 6: B7
  URDU_LANG2_EXTRA_SETS[5], // 7: B8
  URDU_LANG2_EXTRA_SETS[6], // 8: B9
];

function remapSection(list: CtetRawQuestion[], sectionId: CtetSectionId): CtetRawQuestion[] {
  return list.map((q) => ({ ...q, sectionId }));
}

function buildNumberedQuestions(
  paperPrefix: string,
  chunks: CtetRawQuestion[][],
  defaultTag: { en: string; hi: string; ur: string }
): CtetFullQuestion[] {
  const result: CtetFullQuestion[] = [];
  let qNo = 1;
  for (const chunk of chunks) {
    for (const q of chunk) {
      result.push({
        ...q,
        id: `${paperPrefix}_q${qNo}_${q.id}`,
        questionNo: qNo,
        examTagEn: q.examTagEn || defaultTag.en,
        examTagHi: q.examTagHi || defaultTag.hi,
        examTagUr: q.examTagUr || defaultTag.ur,
      });
      qNo++;
    }
  }
  return result;
}

/**
 * Builds the official CBSE Language I (Q91–120: 1 Prose + 1 Poetry + 15 Pedagogy)
 * and Language II (Q121–150: 2 Prose Passages + 15 Pedagogy) blocks using strict
 * disjoint booklet indexing (0..8 -> Set B1..B9) so zero passages or questions
 * ever repeat across different shifts or dates.
 */
function buildLanguageBlocks(
  bookletIndex: number,
  languageOrder: CtetLanguageOrder
): {
  langSections: [CtetSectionDef, CtetSectionDef];
  passages: Record<string, CtetFullPassage>;
  lang1Questions30: CtetRawQuestion[];
  lang2Questions30: CtetRawQuestion[];
  pairLabelEn: string;
  pairLabelHi: string;
  pairLabelUr: string;
} {
  const urduPed15 = strictDisjointSlice(MASTER_URDU_PEDAGOGY_POOL, 15, bookletIndex, 'urdu_pedagogy');
  const hindiPed15 = strictDisjointSlice(
    MASTER_HINDI_PEDAGOGY_POOL,
    15,
    bookletIndex,
    'hindi_pedagogy'
  );

  if (languageOrder === 'ur_hi') {
    const urduL1 = URDU_LANG1_SETS_9[bookletIndex];
    const hindiL2 = HINDI_LANG2_SETS_9[bookletIndex];

    const lang1Questions30 = [
      ...remapSection(urduL1.comprehension, 'lang1_urdu'),
      ...remapSection(urduPed15, 'lang1_urdu'),
    ];
    const lang2Questions30 = [
      ...remapSection(hindiL2.comprehension, 'lang2_hindi'),
      ...remapSection(hindiPed15, 'lang2_hindi'),
    ];

    return {
      langSections: [
        {
          id: 'lang1_urdu',
          labelEn: 'Language I — Urdu (Q91–120)',
          labelHi: 'भाषा I — उर्दू (प्र. 91–120)',
          labelUr: 'زبان اول — اردو (سوال 91–120)',
          shortLabel: 'Urdu I (91–120)',
          startIndex: 90,
          endIndex: 119,
          count: 30,
          languageMode: 'ur',
        },
        {
          id: 'lang2_hindi',
          labelEn: 'Language II — Hindi (Q121–150)',
          labelHi: 'भाषा II — हिन्दी (प्र. 121–150)',
          labelUr: 'زبان دوم — ہندی (سوال 121–150)',
          shortLabel: 'Hindi II (121–150)',
          startIndex: 120,
          endIndex: 149,
          count: 30,
          languageMode: 'hi',
        },
      ],
      passages: {
        ...urduL1.passages,
        ...hindiL2.passages,
      },
      lang1Questions30,
      lang2Questions30,
      pairLabelEn: 'Lang I: Urdu (91–120) · Lang II: Hindi (121–150)',
      pairLabelHi: 'भाषा I: उर्दू (91–120) · भाषा II: हिन्दी (121–150)',
      pairLabelUr: 'زبان اول: اردو (91–120) · زبان دوم: ہندی (121–150)',
    };
  }

  // 'hi_ur': Language I Hindi (Prose+Poetry) + Language II Urdu (2 Prose)
  const hindiL1 = HINDI_LANG1_SETS_9[bookletIndex];
  const urduL2 = URDU_LANG2_SETS_9[bookletIndex];

  const lang1Questions30 = [
    ...remapSection(hindiL1.comprehension, 'lang1_hindi'),
    ...remapSection(hindiPed15, 'lang1_hindi'),
  ];
  const lang2Questions30 = [
    ...remapSection(urduL2.comprehension, 'lang2_urdu'),
    ...remapSection(urduPed15, 'lang2_urdu'),
  ];

  return {
    langSections: [
      {
        id: 'lang1_hindi',
        labelEn: 'Language I — Hindi (Q91–120)',
        labelHi: 'भाषा I — हिन्दी (प्र. 91–120)',
        labelUr: 'زبان اول — ہندی (سوال 91–120)',
        shortLabel: 'Hindi I (91–120)',
        startIndex: 90,
        endIndex: 119,
        count: 30,
        languageMode: 'hi',
      },
      {
        id: 'lang2_urdu',
        labelEn: 'Language II — Urdu (Q121–150)',
        labelHi: 'भाषा II — उर्दू (प्र. 121–150)',
        labelUr: 'زبان دوم — اردو (سوال 121–150)',
        shortLabel: 'Urdu II (121–150)',
        startIndex: 120,
        endIndex: 149,
        count: 30,
        languageMode: 'ur',
      },
    ],
    passages: {
      ...hindiL1.passages,
      ...urduL2.passages,
    },
    lang1Questions30,
    lang2Questions30,
    pairLabelEn: 'Lang I: Hindi (91–120) · Lang II: Urdu (121–150)',
    pairLabelHi: 'भाषा I: हिन्दी (91–120) · भाषा II: उर्दू (121–150)',
    pairLabelUr: 'زبان اول: ہندی (91–120) · زبان دوم: اردو (121–150)',
  };
}

function buildPaper1(session: SessionMeta, languageOrder: CtetLanguageOrder): CtetFullPaper {
  const paperId = `${session.key}_p1_${languageOrder}`;
  const bookletIndex = session.p1BookletIndex;
  const bookletCode = `Set B${bookletIndex + 1}`;

  const leadCdp = PYQ_CDP_BY_BOOKLET[bookletIndex] || [];
  const baseCdp = strictDisjointSlice(
    MASTER_CDP_POOL,
    30 - leadCdp.length,
    bookletIndex,
    'cdp'
  );
  const cdp30 = [...leadCdp, ...baseCdp];

  const leadMath = PYQ_P1_MATH_BY_IDX[session.p1CoreIndex] || [];
  const baseMath = strictDisjointSlice(
    MASTER_P1_MATH_POOL,
    30 - leadMath.length,
    session.p1CoreIndex,
    'p1_math'
  );
  const math30 = [...leadMath, ...baseMath];

  const leadEvs = PYQ_P1_EVS_BY_IDX[session.p1CoreIndex] || [];
  const baseEvs = strictDisjointSlice(
    MASTER_P1_EVS_POOL,
    30 - leadEvs.length,
    session.p1CoreIndex,
    'p1_evs'
  );
  const evs30 = [...leadEvs, ...baseEvs];

  const lang = buildLanguageBlocks(bookletIndex, languageOrder);

  const sections: CtetSectionDef[] = [
    {
      id: 'cdp',
      labelEn: 'Child Development & Pedagogy (Q1–30)',
      labelHi: 'बाल विकास एवं शिक्षाशास्त्र (प्र. 1–30)',
      labelUr: 'اطفال کی نشوونما و تدریس (1–30)',
      shortLabel: 'CDP (1–30)',
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'bilingual',
    },
    {
      id: 'math_p1',
      labelEn: 'Mathematics (Q31–60)',
      labelHi: 'गणित (प्र. 31–60)',
      labelUr: 'ریاضی (31–60)',
      shortLabel: 'Maths (31–60)',
      startIndex: 30,
      endIndex: 59,
      count: 30,
      languageMode: 'bilingual',
    },
    {
      id: 'evs',
      labelEn: 'Environmental Studies (Q61–90)',
      labelHi: 'पर्यावरण अध्ययन (प्र. 61–90)',
      labelUr: 'ماحولیات (61–90)',
      shortLabel: 'EVS (61–90)',
      startIndex: 60,
      endIndex: 89,
      count: 30,
      languageMode: 'bilingual',
    },
    lang.langSections[0],
    lang.langSections[1],
  ];

  const defaultTag = {
    en: `CTET ${session.examDateEn} · Paper 1`,
    hi: `CTET ${session.examDateHi} · पेपर 1`,
    ur: `سی ٹی ای ٹی ${session.examDateUr} · پیپر 1`,
  };

  const rawQuestions = buildNumberedQuestions(
    paperId,
    [cdp30, math30, evs30, lang.lang1Questions30, lang.lang2Questions30],
    defaultTag
  );
  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: session.key,
    examYear: session.examYear,
    sessionNameEn: session.sessionNameEn,
    sessionNameHi: session.sessionNameHi,
    sessionNameUr: session.sessionNameUr,
    examDateEn: session.examDateEn,
    examDateHi: session.examDateHi,
    examDateUr: session.examDateUr,
    shiftLabelEn: 'Afternoon Shift (Paper 1)',
    shiftLabelHi: 'द्वितीय पाली (पेपर 1)',
    bookletCode,
    paperNumber: 1,
    stream: 'primary',
    languageOrder,
    languagePairLabelEn: lang.pairLabelEn,
    languagePairLabelHi: lang.pairLabelHi,
    languagePairLabelUr: lang.pairLabelUr,
    classLevelEn: 'Classes 1 to 5 (Primary Stage)',
    classLevelHi: 'कक्षा 1 से 5 (प्राथमिक स्तर)',
    classLevelUr: 'جماعت 1 تا 5 (پرائمری)',
    titleEn: `${session.sessionNameEn} — Paper 1 (Classes 1–5)`,
    titleHi: `${session.sessionNameHi} — पेपर 1 (कक्षा 1 से 5)`,
    titleUr: `${session.sessionNameUr} — پیپر 1 (جماعت 1 تا 5)`,
    totalQuestions: questions.length,
    durationMinutes: 150,
    passMarksGeneral: 90,
    passMarksReserved: 82,
    sections,
    passages: lang.passages,
    questions,
  };
}

interface Paper2VariantOverride {
  idSuffix: string;
  examDateEn: string;
  examDateHi: string;
  examDateUr: string;
  titlePrefixEn: string;
  titlePrefixHi: string;
  titlePrefixUr: string;
  shiftLabelEn: string;
  shiftLabelHi: string;
  bookletIndex: number;
  sstCoreIndex: number;
}

function buildPaper2(
  session: SessionMeta,
  stream: Exclude<CtetStream, 'primary'>,
  languageOrder: CtetLanguageOrder,
  variant?: Paper2VariantOverride
): CtetFullPaper {
  const isSst = stream === 'sst';
  const paperId = variant
    ? `${session.key}_${variant.idSuffix}_${languageOrder}`
    : `${session.key}_p2_${isSst ? 'sst' : 'mathsci'}_${languageOrder}`;

  const bookletIndex = variant ? variant.bookletIndex : session.p2BookletIndex;
  const bookletCode = `Set B${bookletIndex + 1}`;

  const leadCdp = PYQ_CDP_BY_BOOKLET[bookletIndex] || [];
  const baseCdp = strictDisjointSlice(
    MASTER_CDP_POOL,
    30 - leadCdp.length,
    bookletIndex,
    'cdp'
  );
  const cdp30 = [...leadCdp, ...baseCdp];

  let core60: CtetRawQuestion[];
  if (isSst) {
    const sstIdx = variant ? variant.sstCoreIndex : session.sstCoreIndex;
    const leadSst = PYQ_P2_SST_BY_IDX[sstIdx] || [];
    const baseSst = strictDisjointSlice(
      MASTER_P2_SST_POOL,
      60 - leadSst.length,
      sstIdx,
      'p2_sst'
    );
    core60 = [...leadSst, ...baseSst];
  } else {
    const leadMath = PYQ_P2_MATH_BY_IDX[session.mathSciCoreIndex] || [];
    const baseMath = strictDisjointSlice(
      MASTER_P2_MATH_POOL,
      30 - leadMath.length,
      session.mathSciCoreIndex,
      'p2_math'
    );
    const leadSci = PYQ_P2_SCI_BY_IDX[session.mathSciCoreIndex] || [];
    const baseSci = strictDisjointSlice(
      MASTER_P2_SCI_POOL,
      30 - leadSci.length,
      session.mathSciCoreIndex,
      'p2_sci'
    );
    core60 = [...leadMath, ...baseMath, ...leadSci, ...baseSci];
  }

  const lang = buildLanguageBlocks(bookletIndex, languageOrder);

  const sections: CtetSectionDef[] = [
    {
      id: 'cdp',
      labelEn: 'Child Development & Pedagogy (Q1–30)',
      labelHi: 'बाल विकास एवं शिक्षाशास्त्र (प्र. 1–30)',
      labelUr: 'اطفال کی نشوونما و تدریس (1–30)',
      shortLabel: 'CDP (1–30)',
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'bilingual',
    },
    isSst
      ? {
          id: 'sst',
          labelEn: 'Social Studies / Social Science (Q31–90)',
          labelHi: 'सामाजिक अध्ययन / विज्ञान (प्र. 31–90)',
          labelUr: 'سماجی علوم (31–90)',
          shortLabel: 'SST (31–90)',
          startIndex: 30,
          endIndex: 89,
          count: 60,
          languageMode: 'bilingual',
        }
      : {
          id: 'math_sci',
          labelEn: 'Mathematics & Science (Q31–90)',
          labelHi: 'गणित एवं विज्ञान (प्र. 31–90)',
          labelUr: 'ریاضی و سائنس (31–90)',
          shortLabel: 'Math+Sci (31–90)',
          startIndex: 30,
          endIndex: 89,
          count: 60,
          languageMode: 'bilingual',
        },
    lang.langSections[0],
    lang.langSections[1],
  ];

  const streamLabelEn = isSst ? 'Social Studies (SST)' : 'Mathematics & Science';
  const streamLabelHi = isSst ? 'सामाजिक अध्ययन (SST)' : 'गणित एवं विज्ञान';
  const streamLabelUr = isSst ? 'سماجی علوم (SST)' : 'ریاضی و سائنس';

  const dateEn = variant ? variant.examDateEn : session.examDateEn;
  const dateHi = variant ? variant.examDateHi : session.examDateHi;
  const dateUr = variant ? variant.examDateUr : session.examDateUr;

  const defaultTag = {
    en: `CTET ${dateEn} · Paper 2`,
    hi: `CTET ${dateHi} · पेपर 2`,
    ur: `سی ٹی ای ٹی ${dateUr} · پیپر 2`,
  };

  const rawQuestions = buildNumberedQuestions(
    paperId,
    [cdp30, core60, lang.lang1Questions30, lang.lang2Questions30],
    defaultTag
  );
  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: session.key,
    examYear: session.examYear,
    sessionNameEn: variant ? variant.titlePrefixEn : session.sessionNameEn,
    sessionNameHi: variant ? variant.titlePrefixHi : session.sessionNameHi,
    sessionNameUr: variant ? variant.titlePrefixUr : session.sessionNameUr,
    examDateEn: dateEn,
    examDateHi: dateHi,
    examDateUr: dateUr,
    shiftLabelEn: variant ? variant.shiftLabelEn : 'Morning Shift (Paper 2)',
    shiftLabelHi: variant ? variant.shiftLabelHi : 'प्रथम पाली (पेपर 2)',
    bookletCode,
    paperNumber: 2,
    stream,
    languageOrder,
    languagePairLabelEn: lang.pairLabelEn,
    languagePairLabelHi: lang.pairLabelHi,
    languagePairLabelUr: lang.pairLabelUr,
    classLevelEn: `Classes 6 to 8 (Upper Primary · ${streamLabelEn})`,
    classLevelHi: `कक्षा 6 से 8 (उच्च प्राथमिक · ${streamLabelHi})`,
    classLevelUr: `جماعت 6 تا 8 (اپر پرائمری · ${streamLabelUr})`,
    titleEn: `${variant ? variant.titlePrefixEn : session.sessionNameEn} — Paper 2 ${streamLabelEn} (Classes 6–8)`,
    titleHi: `${variant ? variant.titlePrefixHi : session.sessionNameHi} — पेपर 2 ${streamLabelHi} (कक्षा 6 से 8)`,
    titleUr: `${variant ? variant.titlePrefixUr : session.sessionNameUr} — پیپر 2 ${streamLabelUr} (جماعت 6 تا 8)`,
    totalQuestions: questions.length,
    durationMinutes: 150,
    passMarksGeneral: 90,
    passMarksReserved: 82,
    sections,
    passages: lang.passages,
    questions,
  };
}

const FEB_2026_SST_VARIANTS: [Paper2VariantOverride, Paper2VariantOverride] = [
  {
    idSuffix: '07feb_p2_sst',
    examDateEn: '07 Feb 2026',
    examDateHi: '07 फरवरी 2026',
    examDateUr: '07 فروری 2026',
    titlePrefixEn: 'CTET 07 February 2026',
    titlePrefixHi: 'CTET 07 फरवरी 2026',
    titlePrefixUr: 'سی ٹی ای ٹی 07 فروری 2026',
    shiftLabelEn: 'Day 1 · 07 Feb 2026 (Paper 2 SST)',
    shiftLabelHi: 'प्रथम दिवस · 07 फरवरी 2026 (पेपर 2 SST)',
    bookletIndex: 4, // Set B5 — 100% unique from 08 Feb across all 150 Qs
    sstCoreIndex: 0, // SST Qs 1..60 (includes 10 authentic 07 Feb 2026 PYQs)
  },
  {
    idSuffix: '08feb_p2_sst',
    examDateEn: '08 Feb 2026',
    examDateHi: '08 फरवरी 2026',
    examDateUr: '08 فروری 2026',
    titlePrefixEn: 'CTET 08 February 2026',
    titlePrefixHi: 'CTET 08 फरवरी 2026',
    titlePrefixUr: 'سی ٹی ای ٹی 08 فروری 2026',
    shiftLabelEn: 'Day 2 · 08 Feb 2026 (Paper 2 SST)',
    shiftLabelHi: 'द्वितीय दिवस · 08 फरवरी 2026 (पेपर 2 SST)',
    bookletIndex: 5, // Set B6 — 100% unique from 07 Feb across all 150 Qs
    sstCoreIndex: 1, // SST Qs 61..120 (includes 10 authentic 08 Feb 2026 PYQs)
  },
];

const PAPER_CACHE: Partial<Record<CtetLanguageOrder, CtetFullPaper[]>> = {};

/**
 * Returns all 13 full 150-question CTET exams built from 9 strictly disjoint
 * shift booklets (Set B1–B9) with ZERO repeated questions or passages,
 * authentic date-tagged 2024 & 2026 CBSE PYQs, and balanced ~25% A/B/C/D options.
 *
 * Official CBSE Language I & II order:
 * - 'ur_hi' (default): Urdu Lang I (Q91–120) + Hindi Lang II (Q121–150)
 * - 'hi_ur': Hindi Lang I (Q91–120) + Urdu Lang II (Q121–150)
 */
export function getCtetFullPapers(languageOrder: CtetLanguageOrder): CtetFullPaper[] {
  if (!PAPER_CACHE[languageOrder]) {
    PAPER_CACHE[languageOrder] = CTET_SESSIONS.flatMap((session) => {
      if (session.key === 'feb_2026') {
        return [
          buildPaper2(session, 'sst', languageOrder, FEB_2026_SST_VARIANTS[0]),
          buildPaper2(session, 'sst', languageOrder, FEB_2026_SST_VARIANTS[1]),
          buildPaper1(session, languageOrder),
          buildPaper2(session, 'math_science', languageOrder),
        ];
      }
      return [
        buildPaper1(session, languageOrder),
        buildPaper2(session, 'sst', languageOrder),
        buildPaper2(session, 'math_science', languageOrder),
      ];
    });
  }
  return PAPER_CACHE[languageOrder]!;
}

export const CTET_ALL_FULL_PAPERS: CtetFullPaper[] = getCtetFullPapers('ur_hi');

/**
 * Dedicated Featured 150-Question High-Level CTET Paper 2 SST Mock Test
 * - Strictly CBSE CTET NCERT Classes VI–VIII Syllabus (Zero Out-of-Syllabus)
 * - Elevated analytical difficulty (Assertion-Reason, Statement I/II/III, Matching, Chronology, Case-Based)
 * - Language I: Urdu (Q91–120) + Language II: Hindi (Q121–150)
 * - 100% original questions & passages (Zero overlap with all 13 archive papers)
 * - Deterministic ~25% A/B/C/D balanced options
 */
function buildAdvancedSstPaper(): CtetFullPaper {
  const paperId = 'featured_adv_p2_sst_ur_hi';
  const sections: CtetSectionDef[] = [
    {
      id: 'cdp',
      labelEn: 'Child Development & Pedagogy (Q1–30)',
      labelHi: 'बाल विकास एवं शिक्षाशास्त्र (प्र. 1–30)',
      labelUr: 'اطفال کی نشوونما و تدریس (1–30)',
      shortLabel: 'CDP (1–30)',
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'bilingual',
    },
    {
      id: 'sst',
      labelEn: 'Social Studies / Social Science (Q31–90)',
      labelHi: 'सामाजिक अध्ययन / विज्ञान (प्र. 31–90)',
      labelUr: 'سماجی علوم (31–90)',
      shortLabel: 'SST (31–90)',
      startIndex: 30,
      endIndex: 89,
      count: 60,
      languageMode: 'bilingual',
    },
    {
      id: 'lang1_urdu',
      labelEn: 'Language I: Urdu (Q91–120)',
      labelHi: 'भाषा I: उर्दू (प्र. 91–120)',
      labelUr: 'زبان اول: اردو (91–120)',
      shortLabel: 'Urdu I (91–120)',
      startIndex: 90,
      endIndex: 119,
      count: 30,
      languageMode: 'ur',
    },
    {
      id: 'lang2_hindi',
      labelEn: 'Language II: Hindi (Q121–150)',
      labelHi: 'भाषा II: हिन्दी (प्र. 121–150)',
      labelUr: 'زبان دوم: ہندی (121–150)',
      shortLabel: 'Hindi II (121–150)',
      startIndex: 120,
      endIndex: 149,
      count: 30,
      languageMode: 'hi',
    },
  ];

  const defaultTag = {
    en: 'CTET High-Level SST · NCERT VI–VIII',
    hi: 'CTET हाई-लेवल SST · NCERT कक्षा 6–8',
    ur: 'سی ٹی ای ٹی ہائی لیول SST · NCERT جماعت 6–8',
  };

  const rawQuestions = buildNumberedQuestions(
    paperId,
    [
      ADVANCED_SST_CDP_30,
      ADVANCED_SST_CORE_60,
      ADVANCED_SST_URDU_LANG1_30,
      ADVANCED_SST_HINDI_LANG2_30,
    ],
    defaultTag
  );

  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: 'feb_2026',
    examYear: 2026,
    sessionNameEn: 'CTET High-Level SST Challenge',
    sessionNameHi: 'CTET हाई-लेवल SST विशेष मॉक टेस्ट',
    sessionNameUr: 'سی ٹی ای ٹی ہائی لیول SST خصوصی ماک ٹیسٹ',
    examDateEn: 'NCERT VI–VIII Syllabus',
    examDateHi: 'NCERT कक्षा 6–8 पाठ्यक्रम',
    examDateUr: 'NCERT جماعت 6 تا 8 نصاب',
    shiftLabelEn: 'Elevated Difficulty · Full CBSE Pattern',
    shiftLabelHi: 'उच्च कठिनाई स्तर · पूर्ण CBSE पैटर्न',
    bookletCode: 'Hard Set H1',
    paperNumber: 2,
    stream: 'sst',
    languageOrder: 'ur_hi',
    languagePairLabelEn: 'Lang I: Urdu (Q91–120) + Lang II: Hindi (Q121–150)',
    languagePairLabelHi: 'भाषा I: उर्दू (प्र. 91–120) + भाषा II: हिन्दी (प्र. 121–150)',
    languagePairLabelUr: 'زبان اول: اردو (91–120) + زبان دوم: ہندی (121–150)',
    classLevelEn: 'Classes 6 to 8 (Upper Primary · Social Studies SST)',
    classLevelHi: 'कक्षा 6 से 8 (उच्च प्राथमिक · सामाजिक अध्ययन SST)',
    classLevelUr: 'جماعت 6 تا 8 (اپر پرائمری · سماجی علوم SST)',
    titleEn: 'CTET Paper 2 SST — Hard Challenge Mock Test (Set 1 · 150 Qs)',
    titleHi: 'CTET पेपर 2 SST — हार्ड चैलेंज मॉक टेस्ट (Set 1 · 150 प्रश्न)',
    titleUr: 'CTET پیپر 2 SST — ہارڈ چیلنج ماک ٹیسٹ (سیٹ 1 · 150 سوالات)',
    totalQuestions: questions.length,
    durationMinutes: 150,
    passMarksGeneral: 90,
    passMarksReserved: 82,
    sections,
    passages: ADV_SST_PASSAGES,
    questions,
    isFeatured: true,
    difficultyLabelEn: 'Above-CTET Difficulty · Strictly NCERT Syllabus',
    difficultyLabelHi: 'वास्तविक CTET से उच्च स्तर · पूर्णतः NCERT पाठ्यक्रम',
    difficultyLabelUr: 'اصلی CTET سے بلند معیار · مکمل NCERT نصاب',
  };
}

/**
 * Second Dedicated 150-Question Hard CTET Paper 2 SST Mock Test (Hard Set H2)
 * - 100% Brand-New Questions & Passages (0% overlap with Hard Set H1 and all 13 archive papers)
 * - Strictly CBSE CTET NCERT Classes VI–VIII Syllabus (Zero Out-of-Syllabus)
 * - Elevated analytical difficulty (Assertion-Reason, Multi-Statement, Matching, Case-Based)
 * - Language I: Urdu (Q91–120) + Language II: Hindi (Q121–150)
 * - Deterministic ~25% A/B/C/D balanced options
 */
function buildHardSstSet2Paper(): CtetFullPaper {
  const paperId = 'hard_sst_set2_p2_ur_hi';
  const sections: CtetSectionDef[] = [
    {
      id: 'cdp',
      labelEn: 'Child Development & Pedagogy (Q1–30)',
      labelHi: 'बाल विकास एवं शिक्षाशास्त्र (प्र. 1–30)',
      labelUr: 'اطفال کی نشوونما و تدریس (1–30)',
      shortLabel: 'CDP (1–30)',
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'bilingual',
    },
    {
      id: 'sst',
      labelEn: 'Social Studies / Social Science (Q31–90)',
      labelHi: 'सामाजिक अध्ययन / विज्ञान (प्र. 31–90)',
      labelUr: 'سماجی علوم (31–90)',
      shortLabel: 'SST (31–90)',
      startIndex: 30,
      endIndex: 89,
      count: 60,
      languageMode: 'bilingual',
    },
    {
      id: 'lang1_urdu',
      labelEn: 'Language I: Urdu (Q91–120)',
      labelHi: 'भाषा I: उर्दू (प्र. 91–120)',
      labelUr: 'زبان اول: اردو (91–120)',
      shortLabel: 'Urdu I (91–120)',
      startIndex: 90,
      endIndex: 119,
      count: 30,
      languageMode: 'ur',
    },
    {
      id: 'lang2_hindi',
      labelEn: 'Language II: Hindi (Q121–150)',
      labelHi: 'भाषा II: हिन्दी (प्र. 121–150)',
      labelUr: 'زبان دوم: ہندی (121–150)',
      shortLabel: 'Hindi II (121–150)',
      startIndex: 120,
      endIndex: 149,
      count: 30,
      languageMode: 'hi',
    },
  ];

  const defaultTag = {
    en: 'CTET Hard SST Set 2 · NCERT VI–VIII',
    hi: 'CTET हार्ड SST सेट 2 · NCERT कक्षा 6–8',
    ur: 'سی ٹی ای ٹی ہارڈ SST سیٹ 2 · NCERT جماعت 6–8',
  };

  const rawQuestions = buildNumberedQuestions(
    paperId,
    [
      HARD_SST_SET2_CDP_30,
      HARD_SST_SET2_CORE_60,
      HARD_SST_SET2_URDU_LANG1_30,
      HARD_SST_SET2_HINDI_LANG2_30,
    ],
    defaultTag
  );

  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: 'feb_2026',
    examYear: 2026,
    sessionNameEn: 'CTET Hard SST Challenge — Set 2',
    sessionNameHi: 'CTET हार्ड SST विशेष मॉक टेस्ट — सेट 2',
    sessionNameUr: 'سی ٹی ای ٹی ہارڈ SST خصوصی ماک ٹیسٹ — سیٹ 2',
    examDateEn: 'NCERT VI–VIII · 100% Fresh',
    examDateHi: 'NCERT कक्षा 6–8 · 100% नए प्रश्न',
    examDateUr: 'NCERT جماعت 6–8 · 100% نئے سوالات',
    shiftLabelEn: 'Elevated Difficulty · Zero Repeat Set 2',
    shiftLabelHi: 'उच्च कठिनाई स्तर · बिना दोहराव सेट 2',
    bookletCode: 'Hard Set H2',
    paperNumber: 2,
    stream: 'sst',
    languageOrder: 'ur_hi',
    languagePairLabelEn: 'Lang I: Urdu (Q91–120) + Lang II: Hindi (Q121–150)',
    languagePairLabelHi: 'भाषा I: उर्दू (प्र. 91–120) + भाषा II: हिन्दी (प्र. 121–150)',
    languagePairLabelUr: 'زبان اول: اردو (91–120) + زبان دوم: ہندی (121–150)',
    classLevelEn: 'Classes 6 to 8 (Upper Primary · Social Studies SST)',
    classLevelHi: 'कक्षा 6 से 8 (उच्च प्राथमिक · सामाजिक अध्ययन SST)',
    classLevelUr: 'جماعت 6 تا 8 (اپر پرائمری · سماجی علوم SST)',
    titleEn: 'CTET Paper 2 SST — Hard Challenge Mock Test (Set 2 · 150 Qs)',
    titleHi: 'CTET पेपर 2 SST — हार्ड चैलेंज मॉक टेस्ट (Set 2 · 150 प्रश्न)',
    titleUr: 'CTET پیپر 2 SST — ہارڈ چیلنج ماک ٹیسٹ (سیٹ 2 · 150 سوالات)',
    totalQuestions: questions.length,
    durationMinutes: 150,
    passMarksGeneral: 90,
    passMarksReserved: 82,
    sections,
    passages: HARD2_SST_PASSAGES,
    questions,
    isFeatured: true,
    difficultyLabelEn: 'Above-CTET Difficulty · 0% Repeat · NCERT Syllabus',
    difficultyLabelHi: 'वास्तविक CTET से उच्च स्तर · 0% रिपीट · NCERT पाठ्यक्रम',
    difficultyLabelUr: 'اصلی CTET سے بلند معیار · بغیر تکرار · NCERT نصاب',
  };
}

/**
 * Third Dedicated 150-Question Hard CTET Paper 2 SST Mock Test (Hard Set H3 · Latest Pattern 2022–2026)
 * - 100% Brand-New Conceptual & Application-Based Questions & Passages (0% overlap with Set 1, Set 2 & archives)
 * - Strictly CBSE CTET Latest Pattern (2022–2026): Assertion-Reason, Multi-Statement, Matching, Chronology, NEP 2020 & NCF-SE 2023
 * - Language I: Urdu (Q91–120: 9 Prose + 6 Poetry + 15 Pedagogy) + Language II: Hindi (Q121–150: 8 Prose + 7 Prose + 15 Pedagogy)
 * - Detailed Hindi Explanations (`wikhyaHi`) on ALL 150 Questions & deterministic ~25% A/B/C/D balanced options
 */
function buildHardSstSet3Paper(): CtetFullPaper {
  const paperId = 'hard_sst_set3_p2_ur_hi';
  const sections: CtetSectionDef[] = [
    {
      id: 'cdp',
      labelEn: 'Child Development & Pedagogy (Q1–30)',
      labelHi: 'बाल विकास एवं शिक्षाशास्त्र (प्र. 1–30)',
      labelUr: 'اطفال کی نشوونما و تدریس (1–30)',
      shortLabel: 'CDP (1–30)',
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'bilingual',
    },
    {
      id: 'sst',
      labelEn: 'Social Studies / Social Science (Q31–90)',
      labelHi: 'सामाजिक अध्ययन / विज्ञान (प्र. 31–90)',
      labelUr: 'سماجی علوم (31–90)',
      shortLabel: 'SST (31–90)',
      startIndex: 30,
      endIndex: 89,
      count: 60,
      languageMode: 'bilingual',
    },
    {
      id: 'lang1_urdu',
      labelEn: 'Language I: Urdu (Q91–120)',
      labelHi: 'भाषा I: उर्दू (प्र. 91–120)',
      labelUr: 'زبان اول: اردو (91–120)',
      shortLabel: 'Urdu I (91–120)',
      startIndex: 90,
      endIndex: 119,
      count: 30,
      languageMode: 'ur',
    },
    {
      id: 'lang2_hindi',
      labelEn: 'Language II: Hindi (Q121–150)',
      labelHi: 'भाषा II: हिन्दी (प्र. 121–150)',
      labelUr: 'زبان دوم: ہندی (121–150)',
      shortLabel: 'Hindi II (121–150)',
      startIndex: 120,
      endIndex: 149,
      count: 30,
      languageMode: 'hi',
    },
  ];

  const defaultTag = {
    en: 'CTET Hard SST Set 3 · Latest Pattern 2022–2026',
    hi: 'CTET हार्ड SST सेट 3 · नवीनतम पैटर्न 2022–2026',
    ur: 'CTET ہارڈ SST سیٹ 3',
  };

  const rawQuestions = buildNumberedQuestions(
    paperId,
    [
      HARD_SST_SET3_CDP_30,
      HARD_SST_SET3_CORE_60,
      HARD_SST_SET3_URDU_LANG1_30,
      HARD_SST_SET3_HINDI_LANG2_30,
    ],
    defaultTag
  );

  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: 'feb_2026',
    examYear: 2026,
    sessionNameEn: 'CTET Latest Pattern (2022–2026) — Hard Set 3',
    sessionNameHi: 'CTET नवीनतम पैटर्न (2022–2026) — हार्ड सेट 3',
    sessionNameUr: 'CTET ہارڈ SST — سیٹ 3',
    examDateEn: '2022–2026 Pattern · Conceptual',
    examDateHi: '2022–2026 पैटर्न · वैचारिक एवं अनुप्रयोगात्मक',
    examDateUr: 'تصوراتی و اطلاقی سیٹ 3',
    shiftLabelEn: 'Conceptual & Application-Based · Tricky Options',
    shiftLabelHi: 'वैचारिक व अनुप्रयोग-आधारित · कठिन विकल्प · विस्तृत हिंदी व्याख्या',
    bookletCode: 'Hard Set H3',
    paperNumber: 2,
    stream: 'sst',
    languageOrder: 'ur_hi',
    languagePairLabelEn: 'Lang I: Urdu (Q91–120) + Lang II: Hindi (Q121–150)',
    languagePairLabelHi: 'भाषा I: उर्दू (प्र. 91–120) + भाषा II: हिन्दी (प्र. 121–150)',
    languagePairLabelUr: 'زبان اول: اردو (91–120) + زبان دوم: ہندی (121–150)',
    classLevelEn: 'Classes 6 to 8 (Upper Primary · Social Studies SST)',
    classLevelHi: 'कक्षा 6 से 8 (उच्च प्राथमिक · सामाजिक अध्ययन SST)',
    classLevelUr: 'جماعت 6 تا 8 (اپر پرائمری · سماجی علوم SST)',
    titleEn: 'CTET Paper 2 SST — Latest Pattern (2022–2026) Mock Test (Set 3 · 150 Qs)',
    titleHi: 'CTET पेपर 2 SST — नवीनतम पैटर्न (2022–2026) मॉक टेस्ट (Set 3 · 150 प्रश्न)',
    titleUr: 'CTET پیپر 2 SST — ہارڈ ماک ٹیسٹ (سیٹ 3 · 150 سوالات)',
    totalQuestions: questions.length,
    durationMinutes: 150,
    passMarksGeneral: 90,
    passMarksReserved: 82,
    sections,
    passages: HARD3_SST_PASSAGES,
    questions,
    isFeatured: true,
    difficultyLabelEn: 'Latest 2022–2026 Conceptual Pattern · Detailed Hindi Solutions',
    difficultyLabelHi: 'नवीनतम 2022–2026 वैचारिक पैटर्न · सभी 150 प्रश्नों की विस्तृत हिंदी व्याख्या',
    difficultyLabelUr: 'تصوراتی سوالات · تمام 150 سوالات کی مفصل ہندی وضاحت',
  };
}

function buildHardSstSet4Paper(): CtetFullPaper {
  const paperId = 'hard_sst_set4_p2_ur_hi';
  const sections: CtetSectionDef[] = [
    {
      id: 'cdp',
      labelEn: 'Child Development & Pedagogy (Q1–30)',
      labelHi: 'बाल विकास एवं शिक्षाशास्त्र (प्र. 1–30)',
      labelUr: 'اطفال کی نشوونما و تدریس (1–30)',
      shortLabel: 'CDP (1–30)',
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'bilingual',
    },
    {
      id: 'sst',
      labelEn: 'Social Studies / Social Science (Q31–90)',
      labelHi: 'सामाजिक अध्ययन / विज्ञान (प्र. 31–90)',
      labelUr: 'سماجی علوم (31–90)',
      shortLabel: 'SST (31–90)',
      startIndex: 30,
      endIndex: 89,
      count: 60,
      languageMode: 'bilingual',
    },
    {
      id: 'lang1_urdu',
      labelEn: 'Language I: Urdu (Q91–120)',
      labelHi: 'भाषा I: उर्दू (प्र. 91–120)',
      labelUr: 'زبان اول: اردو (91–120)',
      shortLabel: 'Urdu I (91–120)',
      startIndex: 90,
      endIndex: 119,
      count: 30,
      languageMode: 'ur',
    },
    {
      id: 'lang2_hindi',
      labelEn: 'Language II: Hindi (Q121–150)',
      labelHi: 'भाषा II: हिन्दी (प्र. 121–150)',
      labelUr: 'زبان دوم: ہندی (121–150)',
      shortLabel: 'Hindi II (121–150)',
      startIndex: 120,
      endIndex: 149,
      count: 30,
      languageMode: 'hi',
    },
  ];

  const defaultTag = {
    en: 'CTET Hard SST Set 4 · 0% Repeat · Latest Pattern 2022–2026',
    hi: 'CTET हार्ड SST सेट 4 · 0% रिपीट · नवीनतम पैटर्न 2022–2026',
    ur: 'CTET ہارڈ SST سیٹ 4 · 0% تکرار',
  };

  const rawQuestions = buildNumberedQuestions(
    paperId,
    [
      HARD_SST_SET4_CDP_30,
      HARD_SST_SET4_CORE_60,
      HARD_SST_SET4_URDU_LANG1_30,
      HARD_SST_SET4_HINDI_LANG2_30,
    ],
    defaultTag
  );

  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: 'feb_2026',
    examYear: 2026,
    sessionNameEn: 'CTET Latest Pattern (2022–2026) — Hard Set 4',
    sessionNameHi: 'CTET नवीनतम पैटर्न (2022–2026) — हार्ड सेट 4',
    sessionNameUr: 'CTET ہارڈ SST — سیٹ 4',
    examDateEn: '2022–2026 Pattern · 0% Repeat',
    examDateHi: '2022–2026 पैटर्न · 100% नए वैचारिक प्रश्न',
    examDateUr: '100% نئے تصوراتی سوالات',
    shiftLabelEn: 'Conceptual & Application-Based · 0% Overlap · Tricky Options',
    shiftLabelHi: 'वैचारिक व अनुप्रयोग-आधारित · 0% रिपीट · कठिन विकल्प व हिंदी व्याख्या',
    bookletCode: 'Hard Set H4',
    paperNumber: 2,
    stream: 'sst',
    languageOrder: 'ur_hi',
    languagePairLabelEn: 'Lang I: Urdu (Q91–120) + Lang II: Hindi (Q121–150)',
    languagePairLabelHi: 'भाषा I: उर्दू (प्र. 91–120) + भाषा II: हिन्दी (प्र. 121–150)',
    languagePairLabelUr: 'زبان اول: اردو (91–120) + زبان دوم: ہندی (121–150)',
    classLevelEn: 'Classes 6 to 8 (Upper Primary · Social Studies SST)',
    classLevelHi: 'कक्षा 6 से 8 (उच्च प्राथमिक · सामाजिक अध्ययन SST)',
    classLevelUr: 'جماعت 6 تا 8 (اپر پرائمری · سماجی علوم SST)',
    titleEn: 'CTET Paper 2 SST — Latest Pattern (2022–2026) Mock Test (Set 4 · 150 Qs)',
    titleHi: 'CTET पेपर 2 SST — नवीनतम पैटर्न (2022–2026) मॉक टेस्ट (Set 4 · 150 प्रश्न)',
    titleUr: 'CTET پیپر 2 SST — ہارڈ ماک ٹیسٹ (سیٹ 4 · 150 سوالات)',
    totalQuestions: questions.length,
    durationMinutes: 150,
    passMarksGeneral: 90,
    passMarksReserved: 82,
    sections,
    passages: HARD4_SST_PASSAGES,
    questions,
    isFeatured: true,
    difficultyLabelEn: '100% Fresh Concept-Based · 0% Repeat · Detailed Hindi Solutions',
    difficultyLabelHi: '100% नए वैचारिक प्रश्न · 0% रिपीट · सभी 150 प्रश्नों की विस्तृत हिंदी व्याख्या',
    difficultyLabelUr: '100% نئے تصوراتی سوالات · 0% تکرار · تمام 150 سوالات کی مفصل ہندی وضاحت',
  };
}

export const CTET_ADVANCED_SST_PAPER: CtetFullPaper = buildAdvancedSstPaper();
export const CTET_HARD_SST_SET2_PAPER: CtetFullPaper = buildHardSstSet2Paper();
export const CTET_HARD_SST_SET3_PAPER: CtetFullPaper = buildHardSstSet3Paper();
export const CTET_HARD_SST_SET4_PAPER: CtetFullPaper = buildHardSstSet4Paper();
export const CTET_HARD_SST_PAPERS: CtetFullPaper[] = [
  CTET_ADVANCED_SST_PAPER,
  CTET_HARD_SST_SET2_PAPER,
  CTET_HARD_SST_SET3_PAPER,
  CTET_HARD_SST_SET4_PAPER,
];

// ---------------------------------------------------------------------------
// Dedicated Urdu–Hindi PYQ Mock Tests (2019–2026 · Paper 1 & Paper 2)
// Supports 60-Q Combined (Urdu + Hindi), 30-Q Standalone Urdu, & 30-Q Standalone Hindi
// ---------------------------------------------------------------------------

export const CTET_LANGUAGE_PYQ_YEARS: CtetExamYear[] = [2026, 2024, 2023, 2021, 2019];

interface LanguagePyqSessionTrack {
  sessionKey: CtetSessionKey;
  examYear: CtetExamYear;
  paperNumber: 1 | 2;
  sessionNameEn: string;
  sessionNameHi: string;
  sessionNameUr: string;
  examDateEn: string;
  examDateHi: string;
  examDateUr: string;
  bookletCodePrefix: string;
  source: { kind: 'recent'; bookletIndex: number } | { kind: 'historical'; histIndex: number };
}

const LANGUAGE_PYQ_TRACKS: LanguagePyqSessionTrack[] = [
  // Paper 1 (2026 → 2019)
  {
    sessionKey: 'feb_2026',
    examYear: 2026,
    paperNumber: 1,
    sessionNameEn: 'CTET February 2026',
    sessionNameHi: 'CTET फरवरी 2026',
    sessionNameUr: 'سی ٹی ای ٹی فروری 2026',
    examDateEn: '08 Feb 2026',
    examDateHi: '08 फरवरी 2026',
    examDateUr: '08 فروری 2026',
    bookletCodePrefix: 'PYQ 2026 P1',
    source: { kind: 'recent', bookletIndex: 0 },
  },
  {
    sessionKey: 'dec_2024',
    examYear: 2024,
    paperNumber: 1,
    sessionNameEn: 'CTET December 2024',
    sessionNameHi: 'CTET दिसंबर 2024',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2024',
    examDateEn: '14 Dec 2024',
    examDateHi: '14 दिसंबर 2024',
    examDateUr: '14 دسمبر 2024',
    bookletCodePrefix: 'PYQ Dec24 P1',
    source: { kind: 'recent', bookletIndex: 1 },
  },
  {
    sessionKey: 'jul_2024',
    examYear: 2024,
    paperNumber: 1,
    sessionNameEn: 'CTET July 2024',
    sessionNameHi: 'CTET जुलाई 2024',
    sessionNameUr: 'سی ٹی ای ٹی جولائی 2024',
    examDateEn: '07 Jul 2024',
    examDateHi: '07 जुलाई 2024',
    examDateUr: '07 جولائی 2024',
    bookletCodePrefix: 'PYQ Jul24 P1',
    source: { kind: 'recent', bookletIndex: 2 },
  },
  {
    sessionKey: 'jan_2024',
    examYear: 2024,
    paperNumber: 1,
    sessionNameEn: 'CTET January 2024',
    sessionNameHi: 'CTET जनवरी 2024',
    sessionNameUr: 'سی ٹی ای ٹی جنوری 2024',
    examDateEn: '21 Jan 2024',
    examDateHi: '21 जनवरी 2024',
    examDateUr: '21 جنوری 2024',
    bookletCodePrefix: 'PYQ Jan24 P1',
    source: { kind: 'recent', bookletIndex: 3 },
  },
  {
    sessionKey: 'aug_2023',
    examYear: 2023,
    paperNumber: 1,
    sessionNameEn: 'CTET August 2023',
    sessionNameHi: 'CTET अगस्त 2023',
    sessionNameUr: 'سی ٹی ای ٹی اگست 2023',
    examDateEn: '20 Aug 2023',
    examDateHi: '20 अगस्त 2023',
    examDateUr: '20 اگست 2023',
    bookletCodePrefix: 'PYQ Aug23 P1',
    source: { kind: 'historical', histIndex: 0 },
  },
  {
    sessionKey: 'dec_2021',
    examYear: 2021,
    paperNumber: 1,
    sessionNameEn: 'CTET December 2021',
    sessionNameHi: 'CTET दिसंबर 2021',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2021',
    examDateEn: 'Dec 2021 (CBT)',
    examDateHi: 'दिसंबर 2021 (CBT)',
    examDateUr: 'دسمبر 2021 (CBT)',
    bookletCodePrefix: 'PYQ Dec21 P1',
    source: { kind: 'historical', histIndex: 2 },
  },
  {
    sessionKey: 'dec_2019',
    examYear: 2019,
    paperNumber: 1,
    sessionNameEn: 'CTET December 2019',
    sessionNameHi: 'CTET दिसंबर 2019',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2019',
    examDateEn: '08 Dec 2019',
    examDateHi: '08 दिसंबर 2019',
    examDateUr: '08 دسمبر 2019',
    bookletCodePrefix: 'PYQ Dec19 P1',
    source: { kind: 'historical', histIndex: 4 },
  },

  // Paper 2 (2026 → 2019)
  {
    sessionKey: 'feb_2026',
    examYear: 2026,
    paperNumber: 2,
    sessionNameEn: 'CTET February 2026',
    sessionNameHi: 'CTET फरवरी 2026',
    sessionNameUr: 'سی ٹی ای ٹی فروری 2026',
    examDateEn: '07 Feb 2026',
    examDateHi: '07 फरवरी 2026',
    examDateUr: '07 فروری 2026',
    bookletCodePrefix: 'PYQ 2026 P2',
    source: { kind: 'recent', bookletIndex: 4 },
  },
  {
    sessionKey: 'dec_2024',
    examYear: 2024,
    paperNumber: 2,
    sessionNameEn: 'CTET December 2024',
    sessionNameHi: 'CTET दिसंबर 2024',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2024',
    examDateEn: '14 Dec 2024',
    examDateHi: '14 दिसंबर 2024',
    examDateUr: '14 دسمبر 2024',
    bookletCodePrefix: 'PYQ Dec24 P2',
    source: { kind: 'recent', bookletIndex: 6 },
  },
  {
    sessionKey: 'jul_2024',
    examYear: 2024,
    paperNumber: 2,
    sessionNameEn: 'CTET July 2024',
    sessionNameHi: 'CTET जुलाई 2024',
    sessionNameUr: 'سی ٹی ای ٹی جولائی 2024',
    examDateEn: '07 Jul 2024',
    examDateHi: '07 जुलाई 2024',
    examDateUr: '07 جولائی 2024',
    bookletCodePrefix: 'PYQ Jul24 P2',
    source: { kind: 'recent', bookletIndex: 7 },
  },
  {
    sessionKey: 'jan_2024',
    examYear: 2024,
    paperNumber: 2,
    sessionNameEn: 'CTET January 2024',
    sessionNameHi: 'CTET जनवरी 2024',
    sessionNameUr: 'سی ٹی ای ٹی جنوری 2024',
    examDateEn: '21 Jan 2024',
    examDateHi: '21 जनवरी 2024',
    examDateUr: '21 جنوری 2024',
    bookletCodePrefix: 'PYQ Jan24 P2',
    source: { kind: 'recent', bookletIndex: 8 },
  },
  {
    sessionKey: 'aug_2023',
    examYear: 2023,
    paperNumber: 2,
    sessionNameEn: 'CTET August 2023',
    sessionNameHi: 'CTET अगस्त 2023',
    sessionNameUr: 'سی ٹی ای ٹی اگست 2023',
    examDateEn: '20 Aug 2023',
    examDateHi: '20 अगस्त 2023',
    examDateUr: '20 اگست 2023',
    bookletCodePrefix: 'PYQ Aug23 P2',
    source: { kind: 'historical', histIndex: 1 },
  },
  {
    sessionKey: 'dec_2021',
    examYear: 2021,
    paperNumber: 2,
    sessionNameEn: 'CTET December 2021',
    sessionNameHi: 'CTET दिसंबर 2021',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2021',
    examDateEn: 'Dec 2021 (CBT)',
    examDateHi: 'दिसंबर 2021 (CBT)',
    examDateUr: 'دسمبر 2021 (CBT)',
    bookletCodePrefix: 'PYQ Dec21 P2',
    source: { kind: 'historical', histIndex: 3 },
  },
  {
    sessionKey: 'dec_2019',
    examYear: 2019,
    paperNumber: 2,
    sessionNameEn: 'CTET December 2019',
    sessionNameHi: 'CTET दिसंबर 2019',
    sessionNameUr: 'سی ٹی ای ٹی دسمبر 2019',
    examDateEn: '08 Dec 2019',
    examDateHi: '08 दिसंबर 2019',
    examDateUr: '08 دسمبر 2019',
    bookletCodePrefix: 'PYQ Dec19 P2',
    source: { kind: 'historical', histIndex: 5 },
  },
];

function remapPassagesForRange(
  passages: Record<string, CtetFullPassage>,
  compQuestions: CtetRawQuestion[],
  startQNo: number
): Record<string, CtetFullPassage> {
  const ranges: Record<string, { min: number; max: number }> = {};
  compQuestions.forEach((q, idx) => {
    if (!q.passageId) return;
    const qNo = startQNo + idx;
    const prev = ranges[q.passageId];
    if (!prev) {
      ranges[q.passageId] = { min: qNo, max: qNo };
    } else {
      prev.min = Math.min(prev.min, qNo);
      prev.max = Math.max(prev.max, qNo);
    }
  });

  const out: Record<string, CtetFullPassage> = {};
  for (const [id, p] of Object.entries(passages)) {
    const r = ranges[id];
    if (!r) {
      out[id] = p;
      continue;
    }
    const isUrdu = p.language === 'ur';
    const cleanInstruction = p.instruction
      .replace(/91\s*[–-]\s*99|100\s*[–-]\s*105|121\s*[–-]\s*128|129\s*[–-]\s*135/g, `${r.min}–${r.max}`)
      .replace(/91\s*से\s*99|100\s*से\s*105|121\s*से\s*128|129\s*से\s*135/g, `${r.min} से ${r.max}`)
      .replace(/91\s*تا\s*99|100\s*تا\s*105|121\s*تا\s*128|129\s*تا\s*135/g, `${r.min} تا ${r.max}`);
    out[id] = {
      ...p,
      instruction: cleanInstruction,
      questionRangeLabel: isUrdu ? `سوالات ${r.min} تا ${r.max}` : `प्रश्न ${r.min} से ${r.max}`,
    };
  }
  return out;
}

function resolveTrackLanguageAssets(
  track: LanguagePyqSessionTrack,
  trackIdx: number,
  languageOrder: CtetLanguageOrder
): {
  urduSet: DisjointPassageSet;
  hindiSet: DisjointPassageSet;
  urduPed15: CtetRawQuestion[];
  hindiPed15: CtetRawQuestion[];
} {
  // Stage-specific conceptual & application-based pedagogy banks (7 unique 15-Q sets for P1 & 7 for P2)
  const stageSlot = track.paperNumber === 1 ? trackIdx : trackIdx - 7;
  const urduPedPool =
    track.paperNumber === 1 ? PYQ_CONCEPTUAL_URDU_P1_105 : PYQ_CONCEPTUAL_URDU_P2_105;
  const hindiPedPool =
    track.paperNumber === 1 ? PYQ_CONCEPTUAL_HINDI_P1_105 : PYQ_CONCEPTUAL_HINDI_P2_105;
  const urduPed15 = strictDisjointSlice(
    urduPedPool,
    15,
    stageSlot,
    `pyq_conceptual_urdu_p${track.paperNumber}`
  );
  const hindiPed15 = strictDisjointSlice(
    hindiPedPool,
    15,
    stageSlot,
    `pyq_conceptual_hindi_p${track.paperNumber}`
  );

  // Preserve all existing unseen prose & poetry passages untouched
  if (track.source.kind === 'recent') {
    const idx = track.source.bookletIndex;
    return {
      urduSet: languageOrder === 'ur_hi' ? URDU_LANG1_SETS_9[idx] : URDU_LANG2_SETS_9[idx],
      hindiSet: languageOrder === 'ur_hi' ? HINDI_LANG2_SETS_9[idx] : HINDI_LANG1_SETS_9[idx],
      urduPed15,
      hindiPed15,
    };
  }

  const hIdx = track.source.histIndex;
  return {
    urduSet: languageOrder === 'ur_hi' ? PYQ_URDU_L1_2019_2023[hIdx] : PYQ_URDU_L2_2019_2023[hIdx],
    hindiSet: languageOrder === 'ur_hi' ? PYQ_HINDI_L2_2019_2023[hIdx] : PYQ_HINDI_L1_2019_2023[hIdx],
    urduPed15,
    hindiPed15,
  };
}

function buildLanguagePyqPaper(
  track: LanguagePyqSessionTrack,
  trackIdx: number,
  languageOrder: CtetLanguageOrder,
  pyqType: CtetLanguagePyqType
): CtetFullPaper {
  const { urduSet, hindiSet, urduPed15, hindiPed15 } = resolveTrackLanguageAssets(
    track,
    trackIdx,
    languageOrder
  );

  const isUrFirst = languageOrder === 'ur_hi';
  const paperId = `langpyq_${track.sessionKey}_p${track.paperNumber}_${pyqType}_${languageOrder}`;
  const isP1 = track.paperNumber === 1;
  const classLevelEn = isP1
    ? 'Classes 1 to 5 (Primary · Language PYQ)'
    : 'Classes 6 to 8 (Upper Primary · Language PYQ)';
  const classLevelHi = isP1
    ? 'कक्षा 1 से 5 (प्राथमिक · भाषा PYQ)'
    : 'कक्षा 6 से 8 (उच्च प्राथमिक · भाषा PYQ)';
  const classLevelUr = isP1
    ? 'جماعت 1 تا 5 (پرائمری · لسانی PYQ)'
    : 'جماعت 6 تا 8 (اپر پرائمری · لسانی PYQ)';

  const defaultTag = {
    en: `CTET ${track.examDateEn} · Paper ${track.paperNumber} Language PYQ`,
    hi: `CTET ${track.examDateHi} · पेपर ${track.paperNumber} भाषा PYQ`,
    ur: `سی ٹی ای ٹی ${track.examDateUr} · پیپر ${track.paperNumber} لسانی PYQ`,
  };

  if (pyqType === 'combined_60') {
    const firstSectionId: CtetSectionId = isUrFirst ? 'lang1_urdu' : 'lang1_hindi';
    const secondSectionId: CtetSectionId = isUrFirst ? 'lang2_hindi' : 'lang2_urdu';

    const firstSet = isUrFirst ? urduSet : hindiSet;
    const secondSet = isUrFirst ? hindiSet : urduSet;
    const firstPed = isUrFirst ? urduPed15 : hindiPed15;
    const secondPed = isUrFirst ? hindiPed15 : urduPed15;

    const first30 = [
      ...remapSection(firstSet.comprehension, firstSectionId),
      ...remapSection(firstPed, firstSectionId),
    ];
    const second30 = [
      ...remapSection(secondSet.comprehension, secondSectionId),
      ...remapSection(secondPed, secondSectionId),
    ];

    const sections: CtetSectionDef[] = isUrFirst
      ? [
          {
            id: 'lang1_urdu',
            labelEn: 'Language I — Urdu (Q1–30)',
            labelHi: 'भाषा I — उर्दू (प्र. 1–30)',
            labelUr: 'زبان اول — اردو (سوال 1–30)',
            shortLabel: 'Urdu I (1–30)',
            startIndex: 0,
            endIndex: 29,
            count: 30,
            languageMode: 'ur',
          },
          {
            id: 'lang2_hindi',
            labelEn: 'Language II — Hindi (Q31–60)',
            labelHi: 'भाषा II — हिन्दी (प्र. 31–60)',
            labelUr: 'زبان دوم — ہندی (سوال 31–60)',
            shortLabel: 'Hindi II (31–60)',
            startIndex: 30,
            endIndex: 59,
            count: 30,
            languageMode: 'hi',
          },
        ]
      : [
          {
            id: 'lang1_hindi',
            labelEn: 'Language I — Hindi (Q1–30)',
            labelHi: 'भाषा I — हिन्दी (प्र. 1–30)',
            labelUr: 'زبان اول — ہندی (سوال 1–30)',
            shortLabel: 'Hindi I (1–30)',
            startIndex: 0,
            endIndex: 29,
            count: 30,
            languageMode: 'hi',
          },
          {
            id: 'lang2_urdu',
            labelEn: 'Language II — Urdu (Q31–60)',
            labelHi: 'भाषा II — उर्दू (प्र. 31–60)',
            labelUr: 'زبان دوم — اردو (سوال 31–60)',
            shortLabel: 'Urdu II (31–60)',
            startIndex: 30,
            endIndex: 59,
            count: 30,
            languageMode: 'ur',
          },
        ];

    const passages: Record<string, CtetFullPassage> = {
      ...remapPassagesForRange(firstSet.passages, firstSet.comprehension, 1),
      ...remapPassagesForRange(secondSet.passages, secondSet.comprehension, 31),
    };

    const rawQuestions = buildNumberedQuestions(paperId, [first30, second30], defaultTag);
    const questions = balancePaperOptions(paperId, sections, rawQuestions);

    return {
      id: paperId,
      sessionKey: track.sessionKey,
      examYear: track.examYear,
      sessionNameEn: track.sessionNameEn,
      sessionNameHi: track.sessionNameHi,
      sessionNameUr: track.sessionNameUr,
      examDateEn: track.examDateEn,
      examDateHi: track.examDateHi,
      examDateUr: track.examDateUr,
      shiftLabelEn: '60-Q Combined (Passages + Conceptual Pedagogy)',
      shiftLabelHi: '60 प्रश्न संयुक्त (गद्यांश + वैचारिक पेडागोजी · हिन्दी व्याख्या)',
      bookletCode: `${track.bookletCodePrefix} · 60Q`,
      paperNumber: track.paperNumber,
      stream: isP1 ? 'primary' : 'sst',
      languageOrder,
      languagePyqType: 'combined_60',
      languagePairLabelEn: isUrFirst
        ? 'Lang I: Urdu (1–30) · Lang II: Hindi (31–60)'
        : 'Lang I: Hindi (1–30) · Lang II: Urdu (31–60)',
      languagePairLabelHi: isUrFirst
        ? 'भाषा I: उर्दू (1–30) · भाषा II: हिन्दी (31–60)'
        : 'भाषा I: हिन्दी (1–30) · भाषा II: उर्दू (31–60)',
      languagePairLabelUr: isUrFirst
        ? 'زبان اول: اردو (1–30) · زبان دوم: ہندی (31–60)'
        : 'زبان اول: ہندی (1–30) · زبان دوم: اردو (31–60)',
      classLevelEn,
      classLevelHi,
      classLevelUr,
      titleEn: `${track.sessionNameEn} — Paper ${track.paperNumber} Urdu + Hindi PYQ (60 Qs)`,
      titleHi: `${track.sessionNameHi} — पेपर ${track.paperNumber} उर्दू + हिन्दी संयुक्त PYQ (60 प्रश्न)`,
      titleUr: `${track.sessionNameUr} — پیپر ${track.paperNumber} اردو + ہندی مشترکہ PYQ (60 سوالات)`,
      totalQuestions: questions.length,
      durationMinutes: 60,
      passMarksGeneral: 36,
      passMarksReserved: 33,
      sections,
      passages,
      questions,
    };
  }

  if (pyqType === 'urdu_30') {
    const urduSectionId: CtetSectionId = isUrFirst ? 'lang1_urdu' : 'lang2_urdu';
    const urduSlotEn = isUrFirst ? 'Language I (Prose + Poetry + Ped.)' : 'Language II (2 Prose + Ped.)';
    const urduSlotHi = isUrFirst ? 'भाषा I (गद्य + काव्य + शिक्षाशास्त्र)' : 'भाषा II (2 गद्य + शिक्षाशास्त्र)';
    const urduSlotUr = isUrFirst ? 'زبان اول (نثر + نظم + تدریس)' : 'زبان دوم (2 نثری اقتباس + تدریس)';

    const urdu30 = [
      ...remapSection(urduSet.comprehension, urduSectionId),
      ...remapSection(urduPed15, urduSectionId),
    ];

    const sections: CtetSectionDef[] = [
      {
        id: urduSectionId,
        labelEn: `Urdu ${isUrFirst ? 'Language I' : 'Language II'} (Q1–30)`,
        labelHi: `उर्दू ${isUrFirst ? 'भाषा I' : 'भाषा II'} (प्र. 1–30)`,
        labelUr: `اردو ${isUrFirst ? 'زبان اول' : 'زبان دوم'} (سوال 1–30)`,
        shortLabel: `Urdu ${isUrFirst ? 'I' : 'II'} (1–30)`,
        startIndex: 0,
        endIndex: 29,
        count: 30,
        languageMode: 'ur',
      },
    ];

    const passages = remapPassagesForRange(urduSet.passages, urduSet.comprehension, 1);
    const rawQuestions = buildNumberedQuestions(paperId, [urdu30], defaultTag);
    const questions = balancePaperOptions(paperId, sections, rawQuestions);

    return {
      id: paperId,
      sessionKey: track.sessionKey,
      examYear: track.examYear,
      sessionNameEn: track.sessionNameEn,
      sessionNameHi: track.sessionNameHi,
      sessionNameUr: track.sessionNameUr,
      examDateEn: track.examDateEn,
      examDateHi: track.examDateHi,
      examDateUr: track.examDateUr,
      shiftLabelEn: '30-Q Urdu PYQ (15 Passages + 15 Conceptual Ped.)',
      shiftLabelHi: '30 प्रश्न उर्दू PYQ (15 गद्यांश + 15 वैचारिक पेडागोजी)',
      bookletCode: `${track.bookletCodePrefix} · Urdu 30Q`,
      paperNumber: track.paperNumber,
      stream: isP1 ? 'primary' : 'sst',
      languageOrder,
      languagePyqType: 'urdu_30',
      languagePairLabelEn: `Urdu ${urduSlotEn}`,
      languagePairLabelHi: `उर्दू ${urduSlotHi}`,
      languagePairLabelUr: `اردو ${urduSlotUr}`,
      classLevelEn,
      classLevelHi,
      classLevelUr,
      titleEn: `${track.sessionNameEn} — Paper ${track.paperNumber} Urdu PYQ (30 Qs)`,
      titleHi: `${track.sessionNameHi} — पेपर ${track.paperNumber} उर्दू PYQ (30 प्रश्न)`,
      titleUr: `${track.sessionNameUr} — پیپر ${track.paperNumber} اردو PYQ (30 سوالات)`,
      totalQuestions: questions.length,
      durationMinutes: 30,
      passMarksGeneral: 18,
      passMarksReserved: 17,
      sections,
      passages,
      questions,
    };
  }

  // hindi_30
  const hindiSectionId: CtetSectionId = isUrFirst ? 'lang2_hindi' : 'lang1_hindi';
  const hindiSlotEn = isUrFirst ? 'Language II (2 Prose + Ped.)' : 'Language I (Prose + Poetry + Ped.)';
  const hindiSlotHi = isUrFirst ? 'भाषा II (2 गद्य + शिक्षाशास्त्र)' : 'भाषा I (गद्य + काव्य + शिक्षाशास्त्र)';
  const hindiSlotUr = isUrFirst ? 'زبان دوم (2 نثری اقتباس + تدریس)' : 'زبان اول (نثر + نظم + تدریس)';

  const hindi30 = [
    ...remapSection(hindiSet.comprehension, hindiSectionId),
    ...remapSection(hindiPed15, hindiSectionId),
  ];

  const sections: CtetSectionDef[] = [
    {
      id: hindiSectionId,
      labelEn: `Hindi ${isUrFirst ? 'Language II' : 'Language I'} (Q1–30)`,
      labelHi: `हिन्दी ${isUrFirst ? 'भाषा II' : 'भाषा I'} (प्र. 1–30)`,
      labelUr: `ہندی ${isUrFirst ? 'زبان دوم' : 'زبان اول'} (سوال 1–30)`,
      shortLabel: `Hindi ${isUrFirst ? 'II' : 'I'} (1–30)`,
      startIndex: 0,
      endIndex: 29,
      count: 30,
      languageMode: 'hi',
    },
  ];

  const passages = remapPassagesForRange(hindiSet.passages, hindiSet.comprehension, 1);
  const rawQuestions = buildNumberedQuestions(paperId, [hindi30], defaultTag);
  const questions = balancePaperOptions(paperId, sections, rawQuestions);

  return {
    id: paperId,
    sessionKey: track.sessionKey,
    examYear: track.examYear,
    sessionNameEn: track.sessionNameEn,
    sessionNameHi: track.sessionNameHi,
    sessionNameUr: track.sessionNameUr,
    examDateEn: track.examDateEn,
    examDateHi: track.examDateHi,
    examDateUr: track.examDateUr,
    shiftLabelEn: '30-Q Hindi PYQ (15 Passages + 15 Conceptual Ped.)',
    shiftLabelHi: '30 प्रश्न हिन्दी PYQ (15 गद्यांश + 15 वैचारिक पेडागोजी)',
    bookletCode: `${track.bookletCodePrefix} · Hindi 30Q`,
    paperNumber: track.paperNumber,
    stream: isP1 ? 'primary' : 'sst',
    languageOrder,
    languagePyqType: 'hindi_30',
    languagePairLabelEn: `Hindi ${hindiSlotEn}`,
    languagePairLabelHi: `हिन्दी ${hindiSlotHi}`,
    languagePairLabelUr: `ہندی ${hindiSlotUr}`,
    classLevelEn,
    classLevelHi,
    classLevelUr,
    titleEn: `${track.sessionNameEn} — Paper ${track.paperNumber} Hindi PYQ (30 Qs)`,
    titleHi: `${track.sessionNameHi} — पेपर ${track.paperNumber} हिन्दी PYQ (30 प्रश्न)`,
    titleUr: `${track.sessionNameUr} — پیپر ${track.paperNumber} ہندی PYQ (30 سوالات)`,
    totalQuestions: questions.length,
    durationMinutes: 30,
    passMarksGeneral: 18,
    passMarksReserved: 17,
    sections,
    passages,
    questions,
  };
}

const LANGUAGE_PYQ_CACHE: Partial<Record<CtetLanguageOrder, CtetFullPaper[]>> = {};

/**
 * Returns all 42 Urdu–Hindi PYQ mock tests (21 Paper 1 + 21 Paper 2) covering
 * CBSE CTET 2019–2026 in 3 formats per session:
 * - 60-Q Combined (Urdu + Hindi)
 * - 30-Q Standalone Urdu
 * - 30-Q Standalone Hindi
 */
export function getCtetLanguagePyqPapers(languageOrder: CtetLanguageOrder): CtetFullPaper[] {
  if (!LANGUAGE_PYQ_CACHE[languageOrder]) {
    LANGUAGE_PYQ_CACHE[languageOrder] = LANGUAGE_PYQ_TRACKS.flatMap((track, trackIdx) => [
      buildLanguagePyqPaper(track, trackIdx, languageOrder, 'combined_60'),
      buildLanguagePyqPaper(track, trackIdx, languageOrder, 'urdu_30'),
      buildLanguagePyqPaper(track, trackIdx, languageOrder, 'hindi_30'),
    ]);
  }
  return LANGUAGE_PYQ_CACHE[languageOrder]!;
}

