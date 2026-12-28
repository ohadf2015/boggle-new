import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../depth.module.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** Body of every @keyframes block. */
const keyframes = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => ({ name: m[1], body: m[2] }));

describe('3D board cost', () => {
  it('moves by transform and opacity only, so a frame never repaints a block', () => {
    expect(keyframes.length).toBeGreaterThan(5);
    for (const { name, body } of keyframes) {
      const props = [...body.matchAll(/[{;]\s*([a-z-]+)\s*:/g)].map((m) => m[1]);
      expect(props.filter((p) => !['transform', 'opacity'].includes(p)), name).toEqual([]);
    }
  });

  it('runs no endless animation on the blocks themselves outside the coach hint', () => {
    const endless = [...css.matchAll(/([^{}]+)\{[^{}]*infinite[^{}]*\}/g)].map((m) => m[1].trim());
    expect(endless).toHaveLength(3);
    expect(endless.filter((sel) => sel.includes('[data-tile]') && !sel.includes('[data-coaching]'))).toEqual([]);
  });

  it('blurs only the four small far blocks', () => {
    expect(css.match(/\bfilter:/g)).toHaveLength(1);
    expect(css).not.toContain('backdrop-filter');
  });
});
