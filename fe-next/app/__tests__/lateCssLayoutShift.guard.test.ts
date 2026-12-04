import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * animations.css loads after the page is up (AnimationsLoader). Anything it does
 * to the fixed header's box lands seconds after first paint and pushes the page:
 * un-fixing the header on touch tablets held sideways moved the home page down by
 * the header's height (field CLS ~0.3 on Android tablets).
 */
const css = readFileSync(join(__dirname, '..', 'animations.css'), 'utf8');

/** Every `selectors { body }` rule, with nested @media bodies flattened. */
function rules(source: string): Array<{ selectors: string[]; body: string }> {
  const out: Array<{ selectors: string[]; body: string }> = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, '');
  let m: RegExpExecArray | null;
  while ((m = re.exec(stripped))) {
    const head = m[1].trim();
    if (head.startsWith('@')) continue;
    out.push({ selectors: head.split(',').map((s) => s.trim().replace(/^.*\{/, '').trim()), body: m[2] });
  }
  return out;
}

describe('late-loading animations.css never moves the fixed header', () => {
  it('no rule sets position on the header', () => {
    const offenders = rules(css).filter((r) => r.selectors.includes('header') && /(^|;|\s)position\s*:/.test(r.body));
    expect(offenders).toEqual([]);
  });
});

/**
 * --bottom-nav-height sizes the home poster before GlobalBottomNav measures itself.
 * A fallback that differs from the real bar (3px border + h-16 / h-14 / h-12, none
 * from sm up) resized the poster once the page woke up.
 */
describe('pre-JS bottom nav height matches the rendered bar', () => {
  const globals = readFileSync(join(__dirname, '..', 'globals.css'), 'utf8');
  it.each([
    [/--bottom-nav-height:\s*calc\(67px \+ env\(safe-area-inset-bottom, 0px\)\)/],
    [/@media \(max-height: 850px\)\s*\{\s*:root\s*\{\s*--bottom-nav-height:\s*calc\(59px/],
    [/@media \(max-height: 600px\)\s*\{\s*:root\s*\{\s*--bottom-nav-height:\s*calc\(51px/],
    [/@media \(min-width: 640px\)\s*\{\s*:root\s*\{\s*--bottom-nav-height:\s*0px/],
  ])('%s', (re) => {
    expect(globals).toMatch(re);
  });
});
