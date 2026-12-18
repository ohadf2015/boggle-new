// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// A fire-and-forget import() whose file fails to download reloads the whole page (ChunkErrorRecovery).
const BARE_IMPORT = /^\s*(?:void\s+)?import\(.*$/gm;

function bareImports(source: string): string[] {
  return [...source.matchAll(BARE_IMPORT)]
    .filter((m) => !/\.catch\(/.test(source.slice(m.index, source.indexOf('\n\n', m.index) + 1 || undefined)))
    .map((m) => m[0].trim());
}

describe('fire-and-forget imports', () => {
  it('spots a bare import and accepts a guarded one', () => {
    expect(bareImports("    import('../app/animations.css');\n")).toHaveLength(1);
    expect(bareImports("    void importOptional(() => import('../app/animations.css'));\n")).toEqual([]);
    expect(bareImports("  void import('x').then(() => {\n  }).catch(() => {});\n")).toEqual([]);
  });

  it('decorative files load through importOptional', () => {
    const files = [
      'components/AnimationsLoader.tsx',
      'utils/preloadResults.ts',
      ...execFileSync('git', ['grep', '-l', "import('@/utils/confettiUtils')", '--', 'components', 'app', 'hooks', 'utils', 'lib'], { encoding: 'utf8' })
        .trim().split('\n').filter((f) => !f.includes('__tests__')),
    ];
    const found = files.flatMap((f) => bareImports(readFileSync(f, 'utf8')).map((line) => `${f}: ${line}`));
    expect(found).toEqual([]);
  });
});
