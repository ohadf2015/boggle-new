import { afterEach, describe, it, expect, vi } from 'vitest';

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  notFound: () => { throw new Error('404'); },
}));

import WordExplorerPage, { generateMetadata } from '../page';

/**
 * Route-merge fix (2026-06-17): /words/ had two conflicting sibling dynamic segments
 * ([word] + [n]-letter-words) → Next couldn't match /words/{x} → BOTH 404'd. Merged:
 * the [word] route now serves /words/{n}-letter-words too, delegating to the N-letter
 * view (moved to private _nletter/). This verifies the discrimination + robots.
 * Spec: docs/2026-06-17-adsense-thin-page-noindex-spec.md
 */
const meta = (locale: string, word: string) =>
  generateMetadata({ params: Promise.resolve({ locale, word }) });

describe('/words/[word] — N-letter-words delegation', () => {
  it('serves /words/3-letter-words as the N-letter content page', async () => {
    const m = await meta('en', '3-letter-words');
    expect(String(m.title)).toMatch(/3-Letter Words/i);
  });

  // Was 'EN indexable'. Reversed 2026-08-09: the page still RENDERS everywhere, it is
  // just no longer offered to search — auto-generated word lists are the "low value
  // content" AdSense rejected this domain over, which is what keeps the web ad line
  // (~5x native session volume) earning nothing. Zero pageviews in 60d, so no cost.
  it('noindexes the N-letter page in every locale, EN included', async () => {
    for (const locale of ['en', 'he']) {
      const m = await meta(locale, '3-letter-words');
      expect(String(m.title)).toMatch(/3-Letter Words/i);
      expect(m.robots).toMatchObject({ index: false });
    }
  });

  it('handles all valid lengths 3–8', async () => {
    for (const n of [3, 4, 5, 6, 7, 8]) {
      const m = await meta('en', `${n}-letter-words`);
      expect(String(m.title), `length ${n}`).toMatch(new RegExp(`${n}-Letter Words`, 'i'));
    }
  });

  it('an out-of-range length (9) is NOT treated as an N-letter page', async () => {
    const m = await meta('en', '9-letter-words');
    expect(String(m.title)).not.toMatch(/9-Letter Words/i);
  });
});

describe('/words/[word] — regular word pages (noindex by design)', () => {
  it('a real word renders the word page, noindexed', async () => {
    const m = await meta('en', 'care');
    expect(String(m.title)).toMatch(/CARE/);
    expect(m.robots).toMatchObject({ index: false });
  });

  it('an invalid word param is noindexed (not a leaking soft-404)', async () => {
    const m = await meta('en', 'x'); // length 1 → sanitizeWord null
    expect(m.robots).toMatchObject({ index: false });
  });
});

describe('/words/[word] — only real words get a page', () => {
  afterEach(() => vi.unstubAllGlobals());
  const open = (locale: string, word: string) => WordExplorerPage({ params: Promise.resolve({ locale, word }) });

  it('letters that are no word are a 404', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ isValid: false, source: 'unknown' }));
    await expect(open('en', 'zzqx')).rejects.toThrow(/404/);
  });

  it('a real word opens, and still opens while the word check is down', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ isValid: true, source: 'dictionary' }));
    await expect(open('en', 'rabbit')).resolves.toBeTruthy();
    vi.stubGlobal('fetch', async () => { throw new TypeError('fetch failed'); });
    await expect(open('en', 'rabbit')).resolves.toBeTruthy();
  });

  it('a crude word is a 404 in its own language', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ isValid: true, source: 'dictionary' }));
    await expect(open('es', 'puta')).rejects.toThrow(/404/);
  });
});
