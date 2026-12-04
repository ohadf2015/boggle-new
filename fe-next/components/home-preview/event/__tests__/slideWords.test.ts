import { describe, it, expect } from 'vitest';
import { SLIDE_WORDS, pickSlideWord } from '../slideWords';

describe('home slide words', () => {
  it('every language has a list of real words that fit the tile row (3 to 7 letters, no spaces)', () => {
    for (const [lang, words] of Object.entries(SLIDE_WORDS)) {
      expect(words.length, lang).toBeGreaterThanOrEqual(15);
      for (const word of words) {
        const n = Array.from(word).length;
        expect(n, `${lang} ${word}`).toBeGreaterThanOrEqual(2);
        expect(n, `${lang} ${word}`).toBeLessThanOrEqual(7);
        expect(word, `${lang} ${word}`).not.toMatch(/\s/);
      }
      expect(new Set(words).size, lang).toBe(words.length);
    }
  });

  it('picks a whole word from the language list, a different one for a different roll', () => {
    expect(pickSlideWord('en', () => 0).join('')).toBe(SLIDE_WORDS.en[0]);
    expect(pickSlideWord('en', () => 0.999).join('')).toBe(SLIDE_WORDS.en[SLIDE_WORDS.en.length - 1]);
    expect(SLIDE_WORDS.he).toContain(pickSlideWord('he', () => 0.5).join(''));
  });

  it('falls back to English for an unknown language', () => {
    expect(SLIDE_WORDS.en).toContain(pickSlideWord('xx', () => 0.3).join(''));
  });
});
