/**
 * Guards the quality of daily Word Hunt answers. Players complained about words like געשיות
 * (an inflected adjective) after unvetted scraped words reached the daily board.
 */
import { describe, it, expect } from 'vitest';
import { DAILY_WORD_LANGUAGES, DAILY_WORD_POOL, isPlayableDailyWord } from '../dailyWordPool';
import { generateDailyPuzzle, isWordOnGrid } from '../gridGeneration';
import { TARGET_WORD_LISTS } from '../wordLists';
import { normalizeHebrewFinalLetters } from '../constants';

const HEBREW_FINAL_MID_WORD = /[ךםןףץ](?=.)/;
const HEBREW_REGULAR_AT_END = /[כמנצ]$/;

describe('daily word pool', () => {
  it.each(DAILY_WORD_LANGUAGES)('%s holds more than a year of distinct words', (lang) => {
    const pool = DAILY_WORD_POOL[lang];
    expect(new Set(pool).size).toBe(pool.length);
    // A year of history plus the month being filled.
    expect(pool.length).toBeGreaterThanOrEqual(396);
  });

  it.each(DAILY_WORD_LANGUAGES)('every %s word can be shown as tiles and guessed', (lang) => {
    expect(DAILY_WORD_POOL[lang].filter((w) => w !== w.toUpperCase() || !isPlayableDailyWord(w, lang))).toEqual([]);
  });

  it('Hebrew words use final letters correctly', () => {
    const wrong = DAILY_WORD_POOL.he.filter((w) => HEBREW_FINAL_MID_WORD.test(w) || HEBREW_REGULAR_AT_END.test(w));
    expect(wrong).toEqual([]);
  });

  it('Russian and Spanish words use only letters the filler tiles have, so no tile gives the answer away', () => {
    expect(DAILY_WORD_POOL.ru.filter((w) => w.includes('Ё'))).toEqual([]);
    expect(DAILY_WORD_POOL.es.filter((w) => /[ÁÉÍÓÚÜ]/.test(w))).toEqual([]);
  });

  it.each([
    ['he', ['געשיות', 'אלבומה', 'הפארקימ', 'ארנדט', 'פוענחו', 'פדרליות', 'אותנו', 'בדירה', 'כמוהו']],
    ['sv', ['TENSEI', 'BRADLEY', 'SEYMOUR', 'ÖSTBERG', 'HAMMARS']],
    ['ru', ['КОНЦЕПЦИИ', 'СТРУКТУРЫ', 'ЭМОЦИИ', 'ЯРКИЕ']],
    ['en', ['AMONG', 'WIDELY', 'MADDEN', 'GABBY']],
  ] as const)('keeps out %s words that players got and did not know', (lang, words) => {
    const pool = new Set(DAILY_WORD_POOL[lang]);
    expect(words.filter((w) => pool.has(w))).toEqual([]);
  });

  it.each(DAILY_WORD_LANGUAGES)('boards with no stored %s word still answer from the pool', (lang) => {
    expect(TARGET_WORD_LISTS[lang]).toBe(DAILY_WORD_POOL[lang]);
    const junkNouns = ['ZZZZZ', 'QQQQQQ', 'געשיות'];
    for (let d = 1; d <= 20; d++) {
      const date = `2027-03-${String(d).padStart(2, '0')}`;
      const { targetWord } = generateDailyPuzzle(date, lang, undefined, undefined, undefined, junkNouns);
      // Hebrew boards hold regular letters only, so the answer comes back without final forms.
      expect(DAILY_WORD_POOL[lang].map(normalizeHebrewFinalLetters)).toContain(targetWord);
    }
  });

  it('refuses words the board cannot show', () => {
    expect(isPlayableDailyWord('מַסּוֹק', 'he')).toBe(false);
    expect(isPlayableDailyWord('פנימיות', 'he')).toBe(false);
    expect(isPlayableDailyWord('MOLEKYL', 'sv')).toBe(false);
    expect(isPlayableDailyWord('ציפור', 'he')).toBe(true);
    expect(isPlayableDailyWord('図書館', 'ja')).toBe(true);
  });

  it.each(DAILY_WORD_LANGUAGES)('every %s word is really on its board', (lang) => {
    const missing = DAILY_WORD_POOL[lang].filter((word, i) => {
      const date = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
      const { grid, targetWord } = generateDailyPuzzle(date, lang, word);
      return targetWord !== normalizeHebrewFinalLetters(word) || !isWordOnGrid(word, grid);
    });
    expect(missing).toEqual([]);
  }, 60_000);
});
