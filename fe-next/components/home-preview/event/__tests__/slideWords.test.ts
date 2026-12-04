import { describe, it, expect } from 'vitest';
import { SLIDE_THEMES, SLIDE_WORDS, paintTiles, pickSlideWord, type SlideTheme } from '../slideWords';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('home slide words', () => {
  it('every language has a list of real words of 4 to 7 letters (no spaces), so each one reads as a word and fits the row', () => {
    for (const [lang, words] of Object.entries(SLIDE_WORDS)) {
      expect(words.length, lang).toBeGreaterThanOrEqual(20);
      for (const { word, theme } of words) {
        const n = Array.from(word).length;
        expect(n, `${lang} ${word}`).toBeGreaterThanOrEqual(4);
        expect(n, `${lang} ${word}`).toBeLessThanOrEqual(7);
        expect(word, `${lang} ${word}`).not.toMatch(/\s/);
        expect(SLIDE_THEMES[theme], `${lang} ${word}`).toBeDefined();
      }
      expect(new Set(words.map((e) => e.word)).size, lang).toBe(words.length);
    }
  });

  it('English and Hebrew each carry about 40 colored words', () => {
    expect(SLIDE_WORDS.en.length).toBeGreaterThanOrEqual(40);
    expect(SLIDE_WORDS.he.length).toBeGreaterThanOrEqual(40);
  });

  it('every tile color keeps its letter readable (contrast 4.5 or more)', () => {
    for (const [name, { tiles }] of Object.entries(SLIDE_THEMES)) {
      for (const { bg, fg } of tiles) {
        expect(contrast(bg, fg), `${name} ${bg}/${fg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('a gradient theme runs end to end, even on a short word', () => {
    const rainbow = SLIDE_THEMES.rainbow.tiles;
    const three = paintTiles('rainbow', 3);
    expect(three[0]).toEqual(rainbow[0]);
    expect(three[2]).toEqual(rainbow[rainbow.length - 1]);
    // A pattern theme repeats letter by letter.
    expect(paintTiles('piano', 4).map((t) => t.bg)).toEqual(['#FFFFFF', '#111111', '#FFFFFF', '#111111']);
  });

  it('picks a whole word from the language list, with one paint per letter', () => {
    const first = pickSlideWord('en', () => 0);
    expect(first.letters.join('')).toBe(SLIDE_WORDS.en[0].word);
    expect(first.tiles).toHaveLength(first.letters.length);
    expect(first.theme).toBe(SLIDE_WORDS.en[0].theme as SlideTheme);
    expect(pickSlideWord('en', () => 0.999).letters.join('')).toBe(SLIDE_WORDS.en[SLIDE_WORDS.en.length - 1].word);
    expect(SLIDE_WORDS.he.map((e) => e.word)).toContain(pickSlideWord('he', () => 0.5).letters.join(''));
  });

  it('falls back to English for an unknown language', () => {
    expect(SLIDE_WORDS.en.map((e) => e.word)).toContain(pickSlideWord('xx', () => 0.3).letters.join(''));
  });
});
