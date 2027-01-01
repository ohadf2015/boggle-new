import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../wheel3d.module.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const keyframes = [...css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => ({ name: m[1], body: m[2] }));

describe('3D Word Wheel cost and manners', () => {
  it('moves by translate, scale and opacity only', () => {
    expect(keyframes.length).toBeGreaterThan(2);
    for (const { name, body } of keyframes) {
      const props = [...body.matchAll(/[{;]\s*([a-z-]+)\s*:/g)].map((m) => m[1]);
      expect(props.filter((p) => !['translate', 'scale', 'opacity'].includes(p)), name).toEqual([]);
    }
  });
  it('never spins the wheel and never loops', () => {
    expect(css).not.toMatch(/infinite/);
    expect(keyframes.some(({ body }) => /rotate/.test(body))).toBe(false);
  });
  it('blurs nothing', () => {
    expect(css).not.toMatch(/\bfilter:|backdrop-filter/);
  });
  it('reserves the plate\'s side under the wheel in every size rule', () => {
    const sizes = css.match(/--ws:[^;]+;/g) ?? [];
    expect(sizes.length).toBeGreaterThanOrEqual(3);
    for (const s of sizes) expect(s, s).toContain('100cqb');
  });

  it('holds a fresh lamp at its own size until the word lands on it', () => {
    const pop = css.split('\n').find((line) => line.includes('animation: lampPop'));
    expect(pop).toBeTruthy();
    expect(pop).not.toMatch(/backwards|both/);
  });
});
