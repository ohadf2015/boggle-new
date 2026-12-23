import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const css = readFileSync(join(__dirname, '../v2.module.css'), 'utf8');

it('keeps the menus flat: no gradients, and every shadow is hard', () => {
  expect(css.match(/(linear|radial)-gradient/g)).toBeNull();
  const shadows = [...css.matchAll(/(?:box|text)-shadow:([^;}]+)/g)].map((m) => m[1].trim());
  const soft = shadows.flatMap((s) => s.split(/,(?![^(]*\))/)).filter((one) => {
    const [, , blur] = one.replace(/calc\((?:[^()]|\([^()]*\))*\)/g, '1px').replace(/inset/, '').match(/(?<![\w#.-])-?[\d.]+(?:px)?(?![\w%])|var\(--sh\)/g) ?? [];
    return blur !== undefined && parseFloat(blur) !== 0;
  });
  expect(soft).toEqual([]);
});
