/**
 * Every [locale] route renders per request, so a loading.tsx at /education put each
 * landing and help page behind a Suspense boundary: the first HTML showed the mascot
 * loader and the article arrived later inside <div hidden>. Text-only readers (Growth
 * Radar's audit: "/en/education 0 words", the AdSense review) saw near-empty pages.
 * Only the live game screens keep their own loader.
 */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const EDU = join(__dirname, '..');

describe('education content pages arrive in the first HTML', () => {
  it('Given the /education segment, Then it has no loading.tsx of its own', () => {
    expect(existsSync(join(EDU, 'loading.tsx'))).toBe(false);
  });

  it('Given the live game screens, Then they keep their own loader', () => {
    expect(existsSync(join(EDU, 'live', 'loading.tsx'))).toBe(true);
    expect(existsSync(join(EDU, 'classroom-game', 'loading.tsx'))).toBe(true);
  });
});
