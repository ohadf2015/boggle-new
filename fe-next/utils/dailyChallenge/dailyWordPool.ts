/**
 * The only words the daily Word Hunt may pick as its answer.
 *
 * Every list is hand-picked: everyday words in their dictionary form, no names, no inflected
 * fragments, nothing scraped. Each holds more than a year of words, so an answer never repeats
 * within a year. Add words here, not in the database; dailyWordPool.guard.test.ts checks them.
 */
import type { Language } from '@/types';
import en from '@/lib/dailyChallenge/data/dailyWords.en.json';
import he from '@/lib/dailyChallenge/data/dailyWords.he.json';
import sv from '@/lib/dailyChallenge/data/dailyWords.sv.json';
import es from '@/lib/dailyChallenge/data/dailyWords.es.json';
import ru from '@/lib/dailyChallenge/data/dailyWords.ru.json';
import ja from '@/lib/dailyChallenge/data/dailyWords.ja.json';
import { getMinAnswerLength } from '@/shared/constants/gameConstants';
import { MAX_TARGET_WORD_LENGTH } from './constants';

export const DAILY_WORD_LANGUAGES = ['en', 'he', 'sv', 'es', 'ru', 'ja'] as const;
export type DailyWordLanguage = (typeof DAILY_WORD_LANGUAGES)[number];

export const DAILY_WORD_POOL: Record<DailyWordLanguage, string[]> = { en, he, sv, es, ru, ja };

/** Letters the board and its keyboard can show. Vowel marks, hyphens and foreign letters are out. */
const BOARD_LETTERS: Record<DailyWordLanguage, RegExp> = {
  en: /^[A-Z]+$/,
  he: /^[א-ת]+$/,
  sv: /^[A-ZÅÄÖ]+$/,
  es: /^[A-ZÑÁÉÍÓÚÜ]+$/,
  ru: /^[А-ЯЁ]+$/,
  ja: /^[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}ー]+$/u,
};

/** Whether a stored word can be shown as tiles and guessed at all. Says nothing about how familiar it is. */
export function isPlayableDailyWord(word: string, language: Language): boolean {
  const letters = BOARD_LETTERS[language as DailyWordLanguage];
  if (!letters) return true;
  return (
    letters.test(word.toUpperCase()) &&
    word.length >= getMinAnswerLength(language) &&
    word.length <= MAX_TARGET_WORD_LENGTH
  );
}
