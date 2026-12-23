/** Letters as the games compare them, and words as people read them. */
import type { V2Lang } from './types';

const HEBREW_FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const TO_FINAL: Record<string, string> = { כ: 'ך', מ: 'ם', נ: 'ן', פ: 'ף', צ: 'ץ' };

/** Letters only, lower case, Hebrew final letters as their ordinary form. */
export function normalizeAnswer(word: string): string {
  return word
    .toLowerCase()
    .replace(/[ךםןףץ]/g, (c) => HEBREW_FINALS[c])
    .replace(/[^a-zא-ת]/g, '');
}

/** A word as it is written: Hebrew gets its final letter back. */
export function restoreFinal(word: string): string {
  const last = word[word.length - 1];
  return TO_FINAL[last] ? word.slice(0, -1) + TO_FINAL[last] : word;
}

export type IsWord = (word: string, lang: V2Lang) => boolean;
