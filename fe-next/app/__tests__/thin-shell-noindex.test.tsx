import { describe, it, expect } from 'vitest';

/**
 * AdSense low-value-content remediation, round 2 (2026-07-02).
 * The 2026-06-04 round noindexed /daily/archive/[date]; this round extends the
 * same treatment to the remaining near-empty game shells the reviewer lands on:
 *   /blast (38 crawlable words), /word-craft (30), /daily/word-hunt (~282),
 *   /daily/word-wheel, /brain/drills/* (~212), /word-of-the-day/[date] (~216).
 * Search intent stays covered by the content-rich siblings that remain indexed:
 *   /word-craft-game, /daily-word-wheel, /guides/*, /daily/archive,
 *   /word-of-the-day (hub). No gameplay UX changes — pages stay fully playable.
 */

const cases: Array<{ name: string; load: () => Promise<any>; params: Record<string, string> }> = [
  { name: '/word-craft', load: () => import('../[locale]/word-craft/page'), params: { locale: 'en' } },
  { name: '/daily/word-hunt', load: () => import('../[locale]/daily/word-hunt/page'), params: { locale: 'en' } },
  { name: '/daily/word-wheel', load: () => import('../[locale]/daily/word-wheel/page'), params: { locale: 'en' } },
  { name: '/brain/drills/combo-master', load: () => import('../[locale]/brain/drills/combo-master/page'), params: { locale: 'en' } },
  { name: '/brain/drills/lightning-round', load: () => import('../[locale]/brain/drills/lightning-round/page'), params: { locale: 'en' } },
  { name: '/brain/drills/memory-hunt', load: () => import('../[locale]/brain/drills/memory-hunt/page'), params: { locale: 'en' } },
  { name: '/brain/drills/rare-gems', load: () => import('../[locale]/brain/drills/rare-gems/page'), params: { locale: 'en' } },
  { name: '/word-of-the-day/[date]', load: () => import('../[locale]/word-of-the-day/[date]/page'), params: { locale: 'en', date: '2026-03-05' } },
  { name: '/daily layout', load: () => import('../[locale]/daily/layout'), params: { locale: 'en' } },
  { name: '/daily/archive', load: () => import('../[locale]/daily/archive/page'), params: { locale: 'en' } },
  { name: '/adventure', load: () => import('../[locale]/adventure/page'), params: { locale: 'en' } },
  { name: '/adventure layout', load: () => import('../[locale]/adventure/layout'), params: { locale: 'en' } },
  { name: '/word-tower', load: () => import('../[locale]/word-tower/page'), params: { locale: 'en' } },
  { name: '/connections', load: () => import('../[locale]/connections/page'), params: { locale: 'en' } },
  { name: '/leaderboard', load: () => import('../[locale]/leaderboard/page'), params: { locale: 'en' } },
  { name: '/leaderboard layout', load: () => import('../[locale]/leaderboard/layout'), params: { locale: 'en' } },
  { name: '/community', load: () => import('../[locale]/community/page'), params: { locale: 'en' } },
  { name: '/accessibility', load: () => import('../[locale]/accessibility/page'), params: { locale: 'en' } },
  { name: '/tools', load: () => import('../[locale]/tools/page'), params: { locale: 'en' } },
  { name: '/word-of-the-day', load: () => import('../[locale]/word-of-the-day/page'), params: { locale: 'en' } },
  { name: '/words', load: () => import('../[locale]/words/page'), params: { locale: 'en' } },
  { name: '/teacher/upgrade', load: () => import('../[locale]/teacher/upgrade/page'), params: { locale: 'en' } },
  { name: '/quick-play', load: () => import('../[locale]/quick-play/page'), params: { locale: 'en' } },
  { name: '/friends', load: () => import('../[locale]/friends/page'), params: { locale: 'en' } },
  { name: '/community/create', load: () => import('../[locale]/community/create/page'), params: { locale: 'en' } },
  { name: '/custom', load: () => import('../[locale]/custom/page'), params: { locale: 'en' } },
];

describe('thin game-shell pages are noindexed (AdSense remediation)', () => {
  for (const c of cases) {
    it(`${c.name} emits robots index:false`, async () => {
      const mod = await c.load();
      const meta = await mod.generateMetadata({ params: Promise.resolve(c.params), searchParams: Promise.resolve({}) });
      expect(meta.robots).toMatchObject({ index: false, follow: true });
    });
  }

  it('/blast emits robots index:false via static metadata', async () => {
    const mod = await import('../[locale]/blast/page');
    expect(mod.metadata?.robots).toMatchObject({ index: false });
  });

  it('/crossword emits robots index:false via static metadata (37 crawlable words, not on the home hub)', async () => {
    const mod = await import('../[locale]/crossword/page');
    expect(mod.metadata?.robots).toMatchObject({ index: false });
  });

  it('keeps follow:true so outbound links still pass crawl signal', async () => {
    const mod = await import('../[locale]/word-craft/page');
    const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'en' }) });
    expect(meta.robots).toMatchObject({ index: false, follow: true });
  });
});

describe('app screens stay out of the sitemap', () => {
  it('lists no APP_SCREEN_PATHS entry in any locale', async () => {
    const { APP_SCREEN_PATHS, isAppScreenUrl } = await import('@/lib/seo/appScreens');
    const sitemap = (await import('../sitemap')).default;
    const urls = (await sitemap()).map((e: { url: string }) => e.url);
    expect(APP_SCREEN_PATHS.length).toBeGreaterThan(0);
    expect(urls.filter(isAppScreenUrl)).toEqual([]);
  });
});
