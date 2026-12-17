import { sanitizeQuestionBrackets } from './questionSanitizer';
import { CtetFullQuestion, CtetSectionDef } from './types';

/**
 * Deterministic PRNG (Mulberry32) seeded from a string so each exam booklet
 * always produces the exact same well-mixed, balanced A/B/C/D answer key.
 */
function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seedStr: string): () => number {
  let a = hashSeed(seedStr) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ANCHOR_LAST_REGEX =
  /उपरोक्त\s*सभी|उपर्युक्त\s*सभी|इनमें\s*से\s*कोई\s*नहीं|उपरोक्त\s*में\s*से\s*कोई\s*नहीं|उपर्युक्त\s*में\s*से\s*कोई\s*नहीं|all\s+of\s+the\s+above|all\s+of\s+these|none\s+of\s+the\s+above|none\s+of\s+these|مذکورہ\s*بالا\s*سبھی|مندرجہ\s*بالا\s*سبھی|ان\s*میں\s*سے\s*کوئی\s*نہیں|ان\s*میں\s*سے\s*سبھی|اوپر\s*کے\s*سبھی/i;

const CROSS_REF_OPTION_REGEX =
  /विकल्प\s*[\(\[]?[A-Da-d1-4]|option\s*[\(\[]?[A-Da-d1-4]|آپشن\s*[\(\[]?[A-Da-d1-4]/i;

type ShuffleConstraint = 'free' | 'lock_last' | 'lock_all';

function getConstraint(q: CtetFullQuestion): ShuffleConstraint {
  const allOptions = [
    ...(q.optionsHi || []),
    ...(q.optionsEn || []),
    ...(q.optionsUr || []),
  ];

  // If any option explicitly cross-references option letters (e.g., "Option A and B"), lock all 4
  if (allOptions.some((opt) => CROSS_REF_OPTION_REGEX.test(opt))) {
    return 'lock_all';
  }

  // If index 3 (D) is an "All of the above" / "None of the above" anchor, keep index 3 fixed
  const lastOptions = [q.optionsHi?.[3], q.optionsEn?.[3], q.optionsUr?.[3]].filter(Boolean) as string[];
  if (lastOptions.some((opt) => ANCHOR_LAST_REGEX.test(opt))) {
    return 'lock_last';
  }

  // If an anchor phrase appears in any earlier slot, lock all to avoid weird ordering
  if (allOptions.some((opt) => ANCHOR_LAST_REGEX.test(opt))) {
    return 'lock_all';
  }

  return 'free';
}

function permuteTuple(
  tuple: [string, string, string, string] | undefined,
  perm: [number, number, number, number]
): [string, string, string, string] | undefined {
  if (!tuple) return undefined;
  return [tuple[perm[0]], tuple[perm[1]], tuple[perm[2]], tuple[perm[3]]];
}

function buildPermutation(
  oldCorrect: 0 | 1 | 2 | 3,
  newCorrect: 0 | 1 | 2 | 3,
  lockLast: boolean,
  rng: () => number
): [number, number, number, number] {
  const indices = lockLast ? [0, 1, 2] : [0, 1, 2, 3];
  const distractors = indices.filter((idx) => idx !== oldCorrect);

  // Fisher-Yates shuffle of distractors
  for (let i = distractors.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = distractors[i];
    distractors[i] = distractors[j];
    distractors[j] = tmp;
  }

  const out: number[] = lockLast ? [-1, -1, -1, 3] : [-1, -1, -1, -1];
  out[newCorrect] = oldCorrect;

  let dPtr = 0;
  for (let slot = 0; slot < (lockLast ? 3 : 4); slot++) {
    if (out[slot] === -1) {
      out[slot] = distractors[dPtr++];
    }
  }

  return out as [number, number, number, number];
}

/**
 * Balances correct answer positions evenly across A (0), B (1), C (2), and D (3)
 * (~25% each) within every section AND across the full 150-question paper:
 * - Preserves 1-to-1 lockstep alignment of optionsHi, optionsEn, and optionsUr
 * - Respects positional options ("All of the above" / "None of the above")
 * - Prevents >2 consecutive identical answer letters wherever possible
 * - Deterministic per paperId so exam keys & score reviews never drift
 */
export function balancePaperOptions(
  paperId: string,
  sections: CtetSectionDef[],
  questions: CtetFullQuestion[]
): CtetFullQuestion[] {
  const result = questions.map((q) => sanitizeQuestionBrackets(q));
  const rng = createRng(`ctet_balance_v2_${paperId}`);

  // Track global A/B/C/D counts across the 150-Q paper to keep total ~37-38 each
  const globalCounts = [0, 0, 0, 0];

  for (const sec of sections) {
    const start = sec.startIndex;
    const end = Math.min(sec.endIndex, result.length - 1);
    const secCounts = [0, 0, 0, 0];
    let prevAns = -1;
    let streak = 0;

    for (let idx = start; idx <= end; idx++) {
      const q = result[idx];
      const constraint = getConstraint(q);

      // Fixed questions (lock_all or lock_last when correctIndex === 3) keep their slot
      if (constraint === 'lock_all' || (constraint === 'lock_last' && q.correctIndex === 3)) {
        secCounts[q.correctIndex]++;
        globalCounts[q.correctIndex]++;
        if (q.correctIndex === prevAns) {
          streak++;
        } else {
          prevAns = q.correctIndex;
          streak = 1;
        }
        continue;
      }

      const allowedSlots: (0 | 1 | 2 | 3)[] =
        constraint === 'lock_last' ? [0, 1, 2] : [0, 1, 2, 3];

      // Score each allowed slot: prefer lower section count, lower global count, avoid streaks >= 2
      let bestScore = Infinity;
      let candidates: (0 | 1 | 2 | 3)[] = [];

      for (const slot of allowedSlots) {
        const streakPenalty =
          slot === prevAns ? (streak >= 2 ? 100 : 1.35) : 0;
        const score =
          secCounts[slot] * 2.2 +
          globalCounts[slot] * 0.45 +
          streakPenalty +
          rng() * 0.6;

        if (score < bestScore - 0.15) {
          bestScore = score;
          candidates = [slot];
        } else if (Math.abs(score - bestScore) <= 0.15) {
          candidates.push(slot);
        }
      }

      const targetSlot = candidates[Math.floor(rng() * candidates.length)];
      const perm = buildPermutation(
        q.correctIndex,
        targetSlot,
        constraint === 'lock_last',
        rng
      );

      result[idx] = {
        ...q,
        optionsHi: permuteTuple(q.optionsHi, perm),
        optionsEn: permuteTuple(q.optionsEn, perm),
        optionsUr: permuteTuple(q.optionsUr, perm),
        correctIndex: targetSlot,
      };

      secCounts[targetSlot]++;
      globalCounts[targetSlot]++;
      if (targetSlot === prevAns) {
        streak++;
      } else {
        prevAns = targetSlot;
        streak = 1;
      }
    }
  }

  return result;
}
