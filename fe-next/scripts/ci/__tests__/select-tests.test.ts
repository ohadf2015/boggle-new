import { describe, it, expect } from 'vitest';
import { extractSpecifiers, parseAliases, selectTests } from '../select-tests.mjs';

const aliases = parseAliases(
  `alias: {
    '@': path.resolve(__dirname, './'),
    'gsap': path.resolve(__dirname, './__mocks__/gsap.ts'),
  }`,
  '.',
);

const sources: Record<string, string> = {
  'lib/a.ts': `export const a = 1;`,
  'lib/b.ts': `import { a } from './a';\nexport const b = a;`,
  'lib/__tests__/b.test.ts': `import { b } from '@/lib/b';`,
  'lib/__tests__/locale.test.ts': 'const m = await import(`../../translations/${lang}.js`);',
  'lib/__tests__/mocked.test.ts': `vi.mock('@/lib/a', () => ({}));`,
  'lib/__tests__/other.test.ts': `import x from 'react';`,
  'lib/dir/index.ts': `export const d = 1;`,
  'lib/__tests__/dir.test.ts': `import { d } from '../dir/';`,
  'translations/he.js': `export default {};`,
};
const files = new Set(Object.keys(sources));
const tests = Object.keys(sources).filter((f) => f.endsWith('.test.ts'));
const select = (...changed: Array<[string, string]>) =>
  selectTests({
    changed: changed.map(([status, p]) => ({ status, path: p })),
    tests,
    files,
    aliases,
    read: (f: string) => sources[f],
  });

describe('select-tests', () => {
  it('given a deep dependency change, selects every test that reaches it through imports or vi.mock', () => {
    expect(select(['M', 'lib/a.ts']).files.sort()).toEqual(['lib/__tests__/b.test.ts', 'lib/__tests__/mocked.test.ts']);
  });

  it('given a translation change, selects tests that import it through a template path', () => {
    expect(select(['M', 'translations/he.js']).files).toEqual(['lib/__tests__/locale.test.ts']);
  });

  it('given a changed test file, selects it even with no importers', () => {
    expect(select(['M', 'lib/__tests__/other.test.ts']).files).toEqual(['lib/__tests__/other.test.ts']);
  });

  it('given a lockfile, mock or config change, runs everything', () => {
    for (const c of [['M', 'package-lock.json'], ['M', '__mocks__/gsap.ts'], ['M', 'vitest.setup.ts'], ['M', 'test/msw/handlers.ts']] as Array<[string, string]>) {
      expect(select(c).all).toBe(true);
    }
  });

  it('given a deleted file, selects the tests that still import it', () => {
    files.delete('lib/a.ts');
    try {
      expect(select(['D', 'lib/a.ts']).files.sort()).toEqual(['lib/__tests__/b.test.ts', 'lib/__tests__/mocked.test.ts']);
    } finally {
      files.add('lib/a.ts');
    }
  });

  it('given type-only references, ignores them; given runtime imports next to them, keeps those', () => {
    const src = [
      `import type { A } from './typeOnly';`,
      `import { type B, type C as D } from './inlineTypes';`,
      `export type { E } from './reexported';`,
      `let s: typeof import('./typeofImport');`,
      `let t: import('./typeRef').T;`,
      `export type Shape = { a: string }`,
      `import { real } from './real'`,
      `import { type F, g } from './mixed';`,
      `const lazy = import('./lazy').then((m) => m);`,
      `const awaited = await import('./awaited');`,
    ].join('\n');
    expect([...extractSpecifiers(src)].sort()).toEqual(['./awaited', './lazy', './mixed', './real']);
  });

  it('given a directory import with a trailing slash, resolves its index', () => {
    expect(select(['M', 'lib/dir/index.ts']).files).toEqual(['lib/__tests__/dir.test.ts']);
  });

  it('given only docs changed, selects nothing', () => {
    expect(select(['M', 'README.md'])).toMatchObject({ all: false, files: [] });
  });
});
