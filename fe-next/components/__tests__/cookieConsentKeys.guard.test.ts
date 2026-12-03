import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { en } from '@/translations/en';
import { he } from '@/translations/he';
import { es } from '@/translations/es';
import { sv } from '@/translations/sv';
import { ja } from '@/translations/ja';
import { ru } from '@/translations/ru';

type Tree = { [k: string]: string | Tree };
const LOCALES = { en, he, es, sv, ja, ru } as unknown as Record<string, Tree>;

function resolve(tree: Tree, key: string): unknown {
  return key.split('.').reduce<unknown>((node, part) => (node as Tree | undefined)?.[part], tree);
}

const source = readFileSync(path.resolve(__dirname, '../CookieConsent.tsx'), 'utf8');
const keys = [...new Set([...source.matchAll(/'((?:cookieConsent|eduStudent|eg2Fix)\.[a-zA-Z0-9_.]+)'/g)].map((m) => m[1]))];

describe('cookie banner copy exists in every locale', () => {
  it('finds the banner keys', () => {
    expect(keys).toEqual(expect.arrayContaining(['cookieConsent.oneLine.afterGame', 'cookieConsent.oneLine.browsing']));
  });

  it.each(Object.keys(LOCALES))('%s resolves every key the banner reads', (locale) => {
    const missing = keys.filter((key) => typeof resolve(LOCALES[locale], key) !== 'string');
    expect(missing).toEqual([]);
  });
});
