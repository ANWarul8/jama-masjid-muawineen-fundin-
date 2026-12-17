import { CtetFullQuestion } from './types';

/**
 * Determines whether a parenthetical expression `(...)` is strictly essential
 * for CBSE CTET exam structure, mathematical/chemical notation, or legal clauses.
 * All unnecessary English translations, glosses, and redundant asides are stripped.
 */
function shouldKeepParenthetical(inner: string, before: string, after: string): boolean {
  const t = inner.trim();
  if (!t) return false;

  // 1. Essential CBSE structural exam markers: (A), (B), (C), (D), (R), (I)-(VI), (i)-(vi), (a)-(f), (1)-(6), (क)-(घ)
  if (/^([A-DR]|I{1,3}|IV|VI?|i{1,3}|iv|vi?|[a-f]|[1-6]|क|ख|ग|घ)$/.test(t)) {
    return true;
  }

  // 2. Legal / constitutional sub-clauses directly attached to article/section numbers (e.g., 21(A), 350(A), 51(A), 343(1))
  if (/^[A-Za-z0-9]{1,3}$/.test(t) && /\d\s*$/.test(before)) {
    return true;
  }

  // 3. Chemical formulas like Ca(OH)2, Mg(OH)2, Al2(SO4)3, (NH4)2SO4
  if (
    /^[A-Z][a-z]?\d*(?:[A-Z][a-z]?\d*)*$/.test(t) &&
    (/[A-Za-z0-9₀-₉]$/.test(before) || /^[0-9₀-₉]/.test(after))
  ) {
    return true;
  }

  // Reject English glosses that happen to contain '/', ':', or '-' (e.g., (Automaticity/Rate), (Comprehensible Input: i+1), (Sulh-i-Kul))
  if (/[a-zA-Z]{3,}\s*[/:\-–]\s*[a-zA-Z]{2,}/.test(t) || /^[A-Z][a-z]+\s+[A-Z]?[a-z]+.*:/.test(t)) {
    return false;
  }

  // 4. Mathematical equations, algebraic factors, geographic degrees, Hindi sandhi-vicched, and negative numbers
  if (/[=×÷^<>≤≥π√°]/.test(t)) {
    return true;
  }
  if (/^[-−]\d+(\.\d+)?$/.test(t)) {
    return true;
  }
  // Coordinate pairs like (2, 3) or (-1, 4)
  if (/^[-−]?\d+(\.\d+)?(\s*,\s*[-−]?\d+(\.\d+)?)+$/.test(t)) {
    return true;
  }
  // Short Hindi sandhi/pratyay breakdown like (ज्ञान + अर्जन), (समूह + इक) — strictly 2 Devanagari words joined by +
  if (/^[\u0900-\u097F]+\s*\+\s*[\u0900-\u097F]+$/.test(t)) {
    return true;
  }
  // Short algebraic / arithmetic expressions with +, -, −, / like (x − 4), (x + 5), (2/3), (i+1)
  if (
    /^[a-zA-Z0-9\s.+\-−×÷/^]+$/.test(t) &&
    /[+\-−×÷/^=]/.test(t) &&
    t.length <= 16 &&
    !/[a-zA-Z]{3,}/.test(t)
  ) {
    return true;
  }

  return false;
}

/**
 * Removes unnecessary parenthetical glosses/asides from question stems and options
 * while preserving essential structural labels, math/chemical formulas, and legal clauses.
 */
export function sanitizeBrackets(text: string): string {
  if (!text || !text.includes('(')) return text;

  let out = '';
  let i = 0;

  while (i < text.length) {
    if (text[i] === '(') {
      const close = text.indexOf(')', i + 1);
      if (close !== -1) {
        const inner = text.slice(i + 1, close);
        // Handle single-level parens safely
        if (!inner.includes('(')) {
          const before = out;
          const after = text.slice(close + 1);
          if (shouldKeepParenthetical(inner, before, after)) {
            out += text.slice(i, close + 1);
          } else {
            // Omit unnecessary bracketed aside; ensure clean word boundary if needed
            if (
              out.length > 0 &&
              !/\s$/.test(out) &&
              after.length > 0 &&
              !/^[\s،,।.?!؟:;'"’”»\-–—]/.test(after)
            ) {
              out += ' ';
            }
          }
          i = close + 1;
          continue;
        }
      }
    }
    out += text[i];
    i++;
  }

  return out
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([،,।.?!؟:;])/g, '$1')
    .replace(/([‘“«])\s+/g, '$1')
    .replace(/\s+([’”»])/g, '$1')
    .replace(/""|''|“”/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function sanitizeOptionsTuple(
  tuple: [string, string, string, string] | undefined
): [string, string, string, string] | undefined {
  if (!tuple) return undefined;
  const cleaned = tuple.map((opt) => sanitizeBrackets(opt)) as [string, string, string, string];

  // Safety guard: never allow empty option or newly created duplicate options
  const hasEmpty = cleaned.some((c) => c.length === 0);
  const hasDup = new Set(cleaned.map((c) => c.toLowerCase())).size < 4;
  if (hasEmpty || hasDup) {
    return tuple;
  }
  return cleaned;
}

/**
 * Applies minimal-bracket hygiene across a question's stems and option tuples.
 */
export function sanitizeQuestionBrackets(q: CtetFullQuestion): CtetFullQuestion {
  return {
    ...q,
    questionHi: q.questionHi ? sanitizeBrackets(q.questionHi) : q.questionHi,
    questionEn: q.questionEn ? sanitizeBrackets(q.questionEn) : q.questionEn,
    questionUr: q.questionUr ? sanitizeBrackets(q.questionUr) : q.questionUr,
    optionsHi: sanitizeOptionsTuple(q.optionsHi),
    optionsEn: sanitizeOptionsTuple(q.optionsEn),
    optionsUr: sanitizeOptionsTuple(q.optionsUr),
  };
}
