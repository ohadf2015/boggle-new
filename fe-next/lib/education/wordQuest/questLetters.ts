import type { Language } from '@/shared/types/game';
import { graphemes } from '@/lib/education/missedWordsReview';

export const MAX_FILL_LETTERS = 12;

export interface LetterSlot {
  char: string;
  /** Spaces, hyphens and apostrophes are printed in place, never built. */
  fixed: boolean;
}

export interface Tile {
  id: string;
  char: string;
}

const SEPARATOR = /^[\s\-‐-―'’.·]$/u;
const RTL = /[֐-׿؀-ۿ]/u;
const LTR = /[A-Za-zÀ-ɏЀ-ӿ]/u;
const KANA = /[぀-ヿ]/u;
const HEBREW_FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const ALPHABETS: Array<[RegExp, string]> = [
  [/[֐-׿]/u, 'אבגדהוזחטיכלמנסעפצקרשת'],
  [/[Ѐ-ӿ]/u, 'абвгдежзиклмнопрстуфхцчшщыэюя'],
  [/[A-Za-zÀ-ɏ]/u, 'abcdefghijklmnopqrstuvwxyz'],
];

export const slotsOf = (word: string): LetterSlot[] => graphemes(word.trim()).map((char) => ({ char, fixed: SEPARATOR.test(char) }));

const lettersOf = (word: string) => slotsOf(word).filter((s) => !s.fixed).map((s) => s.char);
const lower = (g: string) => g.normalize('NFC').toLocaleLowerCase();

export function canFill(word: string): boolean {
  const n = lettersOf(word).length;
  return n >= 2 && n <= MAX_FILL_LETTERS;
}

export const sameLetter = (a: string, b: string) => lower(a) === lower(b);

/** Typing-level match: no case, no accents or vowel marks, Hebrew finals as their base letter. */
function fold(g: string): string {
  const l = lower(g);
  const bare = KANA.test(l) ? l : l.normalize('NFD').replace(/\p{M}/gu, '');
  return [...bare].map((c) => HEBREW_FINALS[c] ?? c).join('');
}

export function decoyLetters(word: string, otherWords: readonly string[], count: number, rand: () => number): string[] {
  const own = new Set(lettersOf(word).map(fold));
  const pool: string[] = [];
  const add = (g: string) => {
    const l = lower(g);
    if (!own.has(fold(l)) && !pool.some((p) => fold(p) === fold(l))) pool.push(l);
  };
  otherWords.forEach((w) => lettersOf(w).forEach(add));
  if (pool.length < count) {
    const alphabet = ALPHABETS.find(([re]) => re.test(word))?.[1] ?? '';
    [...alphabet].forEach(add);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/** Every letter after the given first one, plus the decoys, shuffled (never already in order). */
export function buildTileBank(word: string, decoys: readonly string[], rand: () => number): Tile[] {
  const rest = lettersOf(word).slice(1);
  const chars = [...rest, ...decoys];
  for (let i = chars.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  if (chars.length > 1 && rest.length > 0 && chars.slice(0, rest.length).join('') === rest.join('')) chars.push(chars.shift()!);
  return chars.map((char, i) => ({ id: `t${i}`, char }));
}

export function matchTypedTile<T extends Tile>(key: string, tiles: readonly T[]): T | null {
  return tiles.find((t) => sameLetter(t.char, key)) ?? tiles.find((t) => fold(t.char) === fold(key)) ?? null;
}

/** Direction of the lesson word itself; the UI locale never flips it. */
export function textDir(language: Language, text: string): 'rtl' | 'ltr' {
  if (RTL.test(text)) return 'rtl';
  if (LTR.test(text)) return 'ltr';
  return language === 'he' ? 'rtl' : 'ltr';
}
