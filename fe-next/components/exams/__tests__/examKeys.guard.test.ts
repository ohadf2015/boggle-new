import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SKILLS } from '@/lib/exams/types';
import { en } from '@/translations/en';
import { es } from '@/translations/es';
import { he } from '@/translations/he';
import { ja } from '@/translations/ja';
import { ru } from '@/translations/ru';
import { sv } from '@/translations/sv';

type Tree = { [k: string]: string | Tree };
const LOCALES = { en, he, sv, ja, es, ru } as unknown as Record<string, { examTrainer: Tree }>;
const DIR = path.resolve(__dirname, '..');
const flat = (tree: Tree, at = 'examTrainer'): [string, string][] =>
  Object.entries(tree).flatMap(([k, v]) => (typeof v === 'string' ? [[`${at}.${k}`, v] as [string, string]] : flat(v, `${at}.${k}`)));
const holes = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('exam trainer words', () => {
  const english = new Map(flat(LOCALES.en.examTrainer));

  it.each(Object.keys(LOCALES))('%s has every key with the same placeholders', (locale) => {
    const own = new Map(flat(LOCALES[locale].examTrainer));
    expect([...own.keys()].sort()).toEqual([...english.keys()].sort());
    for (const [key, text] of own) {
      expect(text.trim(), key).not.toBe('');
      expect(holes(text), key).toEqual(holes(english.get(key)!));
    }
  });

  it('every key the screens use exists', () => {
    const used = readdirSync(DIR).filter((f) => /\.tsx?$/.test(f)).flatMap((f) =>
      [...readFileSync(path.join(DIR, f), 'utf8').matchAll(/'(examTrainer\.[\w.]+)'/g)].map((m) => m[1]));
    expect(used.length).toBeGreaterThan(50);
    expect(used.filter((k) => !english.has(k))).toEqual([]);
    for (const skill of Object.values(SKILLS).flat()) expect(english.has(`examTrainer.skills.${skill}`), skill).toBe(true);
  });

  it('claims no accuracy and no link with the testing body', () => {
    expect(english.get('examTrainer.notProven')).toBe('Not yet proven');
    for (const { examTrainer } of Object.values(LOCALES)) {
      for (const [key, text] of flat(examTrainer)) expect(text, key).not.toMatch(/\bNITE\b|מאל"ו|מאל״ו|המרכז הארצי|guarantee|מובטח|9\d ?%/i);
    }
  });
});
