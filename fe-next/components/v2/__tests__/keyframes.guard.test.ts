import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

it('names every animation once: a second one with the same name silently replaces the first', () => {
  const names = [...readFileSync(join(__dirname, '../v2.module.css'), 'utf8').matchAll(/@keyframes (\w+)/g)].map((m) => m[1]);
  expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
});
