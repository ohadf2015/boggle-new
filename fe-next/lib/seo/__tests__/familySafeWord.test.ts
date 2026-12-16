import { describe, it, expect } from 'vitest';
import seedWords from '@/app/[locale]/words/_utils/seed-words.json';
import { isFamilySafeWord } from '../familySafeWord';

describe('isFamilySafeWord', () => {
  it('Given an everyday word, Then it is safe', () => {
    for (const w of ['rabbit', 'race', 'grape', 'drapes', 'Nature', 'god', 'bloody', 'cocktail', 'scrape', 'dickens']) expect(isFamilySafeWord(w), w).toBe(true);
  });

  it('Given a word not fit for a family site, Then it is not safe in any case', () => {
    for (const w of ['rape', 'RAPED', 'Nazi', 'nazis', 'porn', 'shit']) expect(isFamilySafeWord(w), w).toBe(false);
  });

  it('Given an adult or crude word, Then it is not safe in any case', () => {
    for (const w of ['sex', 'SEXY', 'Sexual', 'anal', 'anus', 'nude', 'XXX', 'horny', 'erotic', 'fetish', 'piss', 'crap', 'damn', 'arse']) expect(isFamilySafeWord(w), w).toBe(false);
  });

  it('Given the public seed word lists, Then every word is family safe', () => {
    const all = [...Object.values(seedWords.byLength), ...Object.values(seedWords.byLetter)].flat() as string[];
    expect(all.filter((w) => !isFamilySafeWord(w))).toEqual([]);
  });
});
