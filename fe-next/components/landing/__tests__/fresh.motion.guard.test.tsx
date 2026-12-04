/**
 * Motion contract for the homepage and the education landing: every animation
 * and transition sits behind `prefers-reduced-motion: no-preference`, and no
 * reveal starts from a transparent frame, so reduced motion, no-JS, crawlers
 * and a paused capture all see finished content.
 */
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..', '..');
const read = (rel: string) => readFileSync(path.join(root, rel), 'utf8');

const MOTION_CSS = [
  'landing/fresh/FreshBoard.module.css',
  'education/landing/landingMotion.module.css',
];

/** Removes every `@media (prefers-reduced-motion: no-preference) {…}` block (brace matched). */
function stripMotionSafe(css: string): string {
  let out = '';
  let i = 0;
  const marker = /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{/g;
  for (let m = marker.exec(css); m; m = marker.exec(css)) {
    out += css.slice(i, m.index);
    let depth = 1;
    let j = m.index + m[0].length;
    while (depth > 0 && j < css.length) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    i = j;
    marker.lastIndex = j;
  }
  return out + css.slice(i);
}

/** Removes @keyframes definitions (they only run when an animation names them). */
const stripKeyframes = (css: string) => css.replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');

describe.each(MOTION_CSS)('%s', (file) => {
  const css = read(file).replace(/\/\*[\s\S]*?\*\//g, '');

  it('declares animation and transition only inside a prefers-reduced-motion: no-preference block', () => {
    const outside = stripKeyframes(stripMotionSafe(css));
    expect(outside).not.toMatch(/\banimation(-name|-timeline)?\s*:/);
    expect(outside).not.toMatch(/\btransition\s*:/);
  });

  it('never starts a keyframe from a see-through frame (no opacity below 1 anywhere)', () => {
    for (const m of css.matchAll(/opacity\s*:\s*([\d.]+)/g)) expect(Number(m[1])).toBe(1);
  });

  it('scroll-linked reveals are feature-detected, so unsupported browsers keep the resting frame', () => {
    if (!/animation-timeline/.test(css)) return;
    const gated = /@supports\s*\(animation-timeline:\s*view\(\)\)/.test(css);
    expect(gated).toBe(true);
  });

  it('declares scroll timelines as longhands: the build folds a shorthand + timeline into one invalid `animation`', () => {
    expect(css).not.toMatch(/\banimation\s*:[^;]*;\s*animation-timeline/);
  });
});
