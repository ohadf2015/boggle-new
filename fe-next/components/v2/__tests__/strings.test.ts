import { describe, expect, it } from 'vitest';
import { en } from '../strings/en';
import { fill, loadStrings } from '../strings';

type Tree = Record<string, unknown>;
const flat = (o: Tree, path = ''): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' && v ? flat(v as Tree, `${path}${k}.`) : [[path + k, String(v)] as [string, string]]));
const gaps = (s: string) => [...new Set(s.match(/\{\w+\}/g))].sort().join();

describe('v2 words in every language', () => {
  const base = new Map(flat(en));
  it.each(['he', 'sv', 'ja', 'es', 'ru'])('%s has every line, with the same gaps, and nothing left in English', async (locale) => {
    const other = new Map(flat((await loadStrings(locale)) as unknown as Tree));
    expect([...other.keys()]).toEqual([...base.keys()]);
    const same: string[] = [];
    for (const [k, v] of other) {
      expect(v.trim(), k).not.toBe('');
      expect(gaps(v), k).toBe(gaps(base.get(k)!));
      if (v === base.get(k) && v.length > 9) same.push(k);
    }
    expect(same).toEqual([]);
  });
  it('fills gaps and leaves unknown ones alone', () => {
    expect(fill('{a} of {b}', { a: 1 })).toBe('1 of {b}');
  });
  it('falls back to English', async () => {
    expect(await loadStrings('xx')).toBe(en);
  });
});
