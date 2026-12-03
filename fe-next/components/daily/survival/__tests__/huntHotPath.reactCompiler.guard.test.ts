/**
 * Production runs the React Compiler; a component it skips re-creates every child prop on each
 * render. The hunt screen re-renders every second (life drain) and on each drag step, so a skipped
 * file here re-renders the whole board on each tick.
 */
import fs from 'node:fs';
import path from 'node:path';
import { transformSync } from '@babel/core';
import { describe, expect, it } from 'vitest';

const DAILY = path.resolve(__dirname, '../..');
const HOT_PATH = [
  'DailyWordHuntSurvival.tsx',
  'survival/SurvivalClueBoxes.tsx',
  'survival/hunt/HuntBoard.tsx',
  'survival/hunt/HuntPlayfield.tsx',
];

function skippedFunctions(file: string): string[] {
  const skipped: string[] = [];
  transformSync(fs.readFileSync(path.join(DAILY, file), 'utf8'), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['jsx', 'typescript'] },
    plugins: [['babel-plugin-react-compiler', {
      panicThreshold: 'none',
      logger: {
        logEvent: (_f: string | null, e: { kind: string; fnLoc?: { start?: { line: number } } | null; detail?: { reason?: string; options?: { reason?: string } } }) => {
          if (e.kind === 'CompileError' || e.kind === 'CompileSkip') {
            skipped.push(`${file}:${e.fnLoc?.start?.line ?? '?'} ${e.detail?.reason ?? e.detail?.options?.reason ?? e.kind}`);
          }
        },
      },
    }]],
  });
  return skipped;
}

describe('word hunt hot path under the React Compiler', () => {
  it.each(HOT_PATH)('%s compiles without a skipped function', (file) => {
    expect(skippedFunctions(file)).toEqual([]);
  });
});
