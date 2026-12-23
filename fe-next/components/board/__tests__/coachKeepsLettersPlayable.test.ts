import fs from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';

it('the coach never fades letters that can still be played', () => {
  const css = fs.readFileSync(path.join(__dirname, '../LetterBoard.module.css'), 'utf8');
  const coaching = css.match(/[^{}]*\[data-coaching\][^{]*\{[^}]*\}/g) ?? [];
  expect(coaching.length).toBeGreaterThan(0);
  for (const rule of coaching) expect(rule).not.toMatch(/opacity|filter/);
});
