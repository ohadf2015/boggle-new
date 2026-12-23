import type { V2Lang } from '../types';
import { normalizeAnswer, restoreFinal } from '../letters';
import type { ClueData, ClueRule } from './types';

export { normalizeAnswer };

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
function* spellings(raw: string, lang: V2Lang): Generator<string> {
  const word = normalizeAnswer(raw);
  yield word;
  const parts = raw.split(/[\s\-־]+/).map(normalizeAnswer).filter(Boolean);
  if (lang === 'he') {
    // "בית השחי" and "בית שחי" are the same place, and so is every other way to put the ה.
    const ways = parts.slice(0, 4).map((p) => (p.length > 2 && p[0] === 'ה' ? [p, p.slice(1)] : [p, `ה${p}`]));
    let all = [''];
    for (const way of ways) all = all.flatMap((start) => way.map((p) => start + p));
    yield* all.map((start) => start + parts.slice(4).join(''));
    return;
  }
  const bare = parts.length > 1 && /^(a|an|the)$/.test(parts[0]) ? parts.slice(1) : parts;
  yield bare.join('');
  yield* numbers(bare.join(''));
  // "birds of prey" is a bird of prey.
  for (const first of bare.length > 1 ? numbers(bare[0]) : []) yield first + bare.slice(1).join('');
}

/** One of it, or many of it. */
function* numbers(word: string): Generator<string> {
  if (word.endsWith('ies')) yield `${word.slice(0, -3)}y`;
  if (word.endsWith('es')) yield word.slice(0, -2);
  if (word.endsWith('s')) yield word.slice(0, -1);
  yield `${word}s`;
}

const has = (clue: ClueData, word: string) => Object.prototype.hasOwnProperty.call(clue.crowd, word);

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
    for (const s of spellings(raw, lang)) if (has(clue, s)) return { ok: true, word: s };
    return { ok: false, why: 'unknown' };
  }
  const rule = clue.rule ?? {};
  if (!fitsRule(word, rule)) return { ok: false, why: 'no-fit' };
  if (word === normalizeAnswer(rule.contains ?? rule.starts ?? rule.ends ?? '')) return { ok: false, why: 'is-clue' };
  if (word.length < 3) return { ok: false, why: 'too-short' };
  // A phrase counts when we list it; two words glued together are not a word.
  const known = has(clue, word) || (!/\S[\s\-־]+\S/.test(raw) && isWord(word, lang));
  return known ? { ok: true, word } : { ok: false, why: 'unknown' };
}

export const spelled = (word: string, clue: ClueData): string => clue.show[word] ?? restoreFinal(word);
