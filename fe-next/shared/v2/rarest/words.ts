import type { V2Lang } from '../types';
import type { ClueData, ClueRule } from './types';

const HEBREW_FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Letters only, lower case, Hebrew final letters as their ordinary form. */
export function normalizeAnswer(word: string): string {
  return word
    .toLowerCase()
    .replace(/[ךםןףץ]/g, (c) => HEBREW_FINALS[c])
    .replace(/[^a-zא-ת]/g, '');
}

export function fitsRule(word: string, rule: ClueRule): boolean {
  const starts = normalizeAnswer(rule.starts ?? '');
  const ends = normalizeAnswer(rule.ends ?? '');
  const contains = normalizeAnswer(rule.contains ?? '');
  return (
    word.length >= starts.length + ends.length &&
    word.startsWith(starts) &&
    word.endsWith(ends) &&
    word.includes(contains)
  );
}

/** Other spellings a player may well mean: one glove, two drums, "the" in Hebrew. */
function* spellings(word: string, lang: V2Lang): Generator<string> {
  yield word;
  if (lang === 'he') {
    if (word.length > 3 && word[0] === 'ה') yield word.slice(1);
    return;
  }
  if (word.endsWith('ies')) yield `${word.slice(0, -3)}y`;
  if (word.endsWith('es')) yield word.slice(0, -2);
  if (word.endsWith('s')) yield word.slice(0, -1);
  yield `${word}s`;
}

export type Judged =
  | { ok: true; word: string }
  | { ok: false; why: 'too-short' | 'no-fit' | 'unknown' | 'is-clue' };

/** Decide whether an answer counts, and under which spelling. */
export function judge(
  raw: string,
  clue: ClueData,
  lang: V2Lang,
  isWord: (word: string, lang: V2Lang) => boolean,
): Judged {
  const word = normalizeAnswer(raw);
  if (word.length < 2) return { ok: false, why: 'too-short' };
  if (clue.kind === 'list') {
    for (const s of spellings(word, lang)) {
      if (Object.prototype.hasOwnProperty.call(clue.crowd, s)) return { ok: true, word: s };
    }
    return { ok: false, why: 'unknown' };
  }
  const rule = clue.rule ?? {};
  if (!fitsRule(word, rule)) return { ok: false, why: 'no-fit' };
  if (word === normalizeAnswer(rule.contains ?? rule.starts ?? rule.ends ?? '')) return { ok: false, why: 'is-clue' };
  if (word.length < 3) return { ok: false, why: 'too-short' };
  const known = Object.prototype.hasOwnProperty.call(clue.crowd, word) || isWord(word, lang);
  return known ? { ok: true, word } : { ok: false, why: 'unknown' };
}

export const spelled = (word: string, clue: ClueData): string => clue.show[word] ?? restoreFinal(word);

const TO_FINAL: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' };
function restoreFinal(word: string): string {
  const last = word[word.length - 1];
  return TO_FINAL[last] ? word.slice(0, -1) + TO_FINAL[last] : word;
}
