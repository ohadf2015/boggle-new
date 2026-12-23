import { describe, expect, it } from 'vitest';
import enGlobe from '../../../shared/v2/globe/data/en.json';
import heGlobe from '../../../shared/v2/globe/data/he.json';
import { cleanClues, cleanWords, isRude, isRudeName } from '../clean';

describe('what goes on a screen teenagers look at', () => {
  it('keeps rude words out of every game', () => {
    for (const w of ['fucked', 'shitting', 'ejaculate', 'coon', 'whores']) expect(isRude(w), w).toBe(true);
    // Answers arrive without final letters.
    for (const w of ['זונה', 'שרמוטה', 'מניאק', 'מזדיינ']) expect(isRude(w), w).toBe(true);
  });

  it('leaves innocent words alone', () => {
    for (const w of ['raccoon', 'cocoon', 'therapist', 'grape', 'peacock', 'pussycat', 'shiitake', 'balls', 'god', 'butter', 'analyst']) expect(isRude(w), w).toBe(false);
    for (const w of ['כוס', 'הכוס', 'תזונה', 'חילזונ', 'סקסופונ', 'ביצימ']) expect(isRude(w), w).toBe(false);
  });

  it('cleans the word lists it is given', () => {
    const en = cleanWords(enGlobe).words.split(' ');
    expect(en).not.toContain('fucked');
    expect(en.length).toBeGreaterThan(enGlobe.words.split(' ').length - 15);
    expect(cleanWords(heGlobe).words.split(' ')).not.toContain('כוסית');
    expect(cleanClues([{ id: 'c', text: 'c', kind: 'list', crowd: { coon: 3, moon: 9 }, show: {} }])[0].crowd).toEqual({ moon: 9 });
  });

  it('sees through tricks in names', () => {
    for (const n of ['fuck', 'fu\u200bck', 'f.u.c.k', 'f u c k', 'fuckyou', 'xXfuckXx', 'FUCK_YOU', 'sh1t', 'fuuuck', 'בן זונה', 'ז.ו.נ.ה', 'puta']) expect(isRudeName(n), n).toBe(true);
    for (const n of ['Noa', 'Yoshitaka', 'Dan 7', 'כוס תה', 'Mr. Biscuit', 'Hancock', 'Cassandra', 'ינון']) expect(isRudeName(n), n).toBe(false);
  });
});
