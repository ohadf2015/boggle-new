import { describe, expect, it } from 'vitest';
import { mulberry32 } from '@/lib/rng/seededRandom';
import { buildTileBank, canFill, decoyLetters, matchTypedTile, sameLetter, slotsOf, textDir } from '../questLetters';

describe('slotsOf', () => {
  it('makes one slot per letter and keeps spaces and hyphens fixed', () => {
    expect(slotsOf('ice cream').map((s) => (s.fixed ? `[${s.char}]` : s.char)).join('')).toBe('ice[ ]cream');
    expect(slotsOf('well-known').filter((s) => s.fixed).map((s) => s.char)).toEqual(['-']);
    expect(slotsOf("don't").filter((s) => s.fixed).map((s) => s.char)).toEqual(["'"]);
  });

  it('keeps accents and Hebrew vowel marks on their letter', () => {
    expect(slotsOf('café').map((s) => s.char)).toEqual(['c', 'a', 'f', 'é']);
    expect(slotsOf('שָׁלוֹם')).toHaveLength(4);
  });
});

describe('canFill', () => {
  it('needs 2 to 12 letters (separators do not count)', () => {
    expect(canFill('a')).toBe(false);
    expect(canFill('ox')).toBe(true);
    expect(canFill('ice cream')).toBe(true);
    expect(canFill('antidisestablishment')).toBe(false);
    expect(canFill('   ')).toBe(false);
  });
});

describe('decoyLetters', () => {
  it('takes letters from other words that are not in the answer', () => {
    const d = decoyLetters('owl', ['bat', 'frog'], 2, mulberry32(1));
    expect(d).toHaveLength(2);
    for (const l of d) expect('batfrg').toContain(l);
    for (const l of d) expect('owl').not.toContain(l);
  });

  it('falls back to the alphabet of the answer script', () => {
    expect(decoyLetters('кот', [], 2, mulberry32(2)).every((l) => /[а-я]/.test(l))).toBe(true);
    expect(decoyLetters('ספר', [], 2, mulberry32(2)).every((l) => /[א-ת]/.test(l))).toBe(true);
    expect(decoyLetters('cat', [], 2, mulberry32(2)).every((l) => /[a-z]/.test(l))).toBe(true);
  });
});

describe('buildTileBank', () => {
  it('holds every letter after the given first one plus the decoys', () => {
    const bank = buildTileBank('nocturnal', ['d', 'i'], mulberry32(3));
    expect(bank.map((t) => t.char).sort()).toEqual([...'octurnal', 'd', 'i'].sort());
    expect(new Set(bank.map((t) => t.id)).size).toBe(bank.length);
  });

  it('leaves separators out of the bank', () => {
    const bank = buildTileBank('ice cream', ['x', 'z'], mulberry32(4));
    expect(bank.some((t) => t.char.trim() === '')).toBe(false);
    expect(bank).toHaveLength(7 + 2);
  });

  it('never deals the answer already in order', () => {
    for (let s = 0; s < 30; s++) {
      const bank2 = buildTileBank('abc', [], mulberry32(s));
      expect(bank2.map((t) => t.char).join('')).not.toBe('bc');
    }
  });
});

describe('letters and typing', () => {
  it('compares letters without case', () => {
    expect(sameLetter('N', 'n')).toBe(true);
    expect(sameLetter('é', 'e')).toBe(false);
  });

  it('matches a typed key to a tile: exact first, then without accents or Hebrew final forms', () => {
    const tiles = [{ id: 'a', char: 'é' }, { id: 'b', char: 'e' }];
    expect(matchTypedTile('e', tiles)?.id).toBe('b');
    expect(matchTypedTile('E', [{ id: 'a', char: 'é' }])?.id).toBe('a');
    expect(matchTypedTile('מ', [{ id: 'm', char: 'ם' }])?.id).toBe('m');
    expect(matchTypedTile('ש', [{ id: 's', char: 'שָׁ' }])?.id).toBe('s');
    expect(matchTypedTile('q', tiles)).toBeNull();
  });

  it('reads Hebrew lessons right to left whatever the UI language', () => {
    expect(textDir('he', 'שלום')).toBe('rtl');
    expect(textDir('en', 'שלום')).toBe('rtl');
    expect(textDir('he', 'hello')).toBe('ltr');
    expect(textDir('en', 'hello')).toBe('ltr');
  });
});
