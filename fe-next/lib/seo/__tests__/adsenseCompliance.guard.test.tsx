// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import sitemap from '@/app/sitemap';
import { layoutTranslations } from '@/translations/layout';
import { contentByLocale as about } from '@/app/[locale]/about/content';

const LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
let pathname = '/en/about';
vi.mock('next/navigation', async (orig) => ({ ...(await orig<object>()), usePathname: () => pathname }));

type Meta = { robots?: unknown; alternates?: { canonical?: string; languages?: Record<string, string> } };
const metaOf = async (mod: Record<string, any>, locale: string): Promise<Meta> =>
  mod.metadata ?? (await mod.generateMetadata({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) }));
const paths = new Set(sitemap().map((r) => new URL(r.url).pathname));

describe('screens with no publisher content stay out of the index', () => {
  const screens = {
    '/adventure/achievements': () => import('@/app/[locale]/adventure/achievements/page'),
    '/brain/drills/pattern-switcher': () => import('@/app/[locale]/brain/drills/pattern-switcher/page'),
    '/student/lessons/preview': () => import('@/app/[locale]/student/lessons/preview/page'),
    '/student/quest/preview': () => import('@/app/[locale]/student/quest/preview/page'),
    '/sitemap': () => import('@/app/[locale]/sitemap/page'),
  };
  it.each(Object.entries(screens))('%s', async (_path, load) => {
    expect((await metaOf(await load(), 'en')).robots).toMatchObject({ index: false });
  });
});

describe('a page written in one language is indexed only in that language', () => {
  const pages = {
    'lexiclash-contra-wordle': ['es', () => import('@/app/[locale]/lexiclash-contra-wordle/page')],
    'lexiclash-neged-wordle': ['he', () => import('@/app/[locale]/lexiclash-neged-wordle/page')],
    'juegos-vocabulario-aula': ['es', () => import('@/app/[locale]/juegos-vocabulario-aula/page')],
    'japanese-word-game': ['ja', () => import('@/app/[locale]/japanese-word-game/page')],
    'hebrew-multiplayer-word-game': ['he', () => import('@/app/[locale]/hebrew-multiplayer-word-game/page')],
  } as const;
  it.each(Object.entries(pages))('%s', async (slug, [home, load]) => {
    for (const locale of LOCALES) {
      const meta = await metaOf(await load(), locale);
      expect(meta.robots, locale).toMatchObject({ index: locale === home });
      expect(meta.alternates?.canonical).toBe(`https://www.lexiclash.live/${home}/${slug}`);
    }
    expect(paths.has(`/${home}/${slug}`)).toBe(true);
  });
});

describe('near copies of the elementary English-games page', () => {
  const pages = {
    'english-games-middle-school': () => import('@/app/[locale]/education/english-games-middle-school/page'),
    'english-vocabulary-topics': () => import('@/app/[locale]/education/english-vocabulary-topics/page'),
  };
  it.each(Object.entries(pages))('%s is indexed only where its text is its own', async (slug, load) => {
    for (const locale of LOCALES) {
      const own = !['he', 'sv', 'ru'].includes(locale);
      const meta = await metaOf(await load(), locale);
      expect(meta.robots, locale).toMatchObject({ index: own });
      expect(Object.values(meta.alternates?.languages ?? {}).some((u) => /\/(he|sv|ru)\//.test(u))).toBe(false);
      expect(paths.has(`/${locale}/education/${slug}`), locale).toBe(own);
    }
  });
  it('keeps the elementary page in every language', () => {
    for (const l of LOCALES) expect(paths.has(`/${l}/education/english-games-elementary`)).toBe(true);
  });
});

describe('trademark notice', () => {
  beforeEach(() => { pathname = '/en/about'; });
  const mount = async (path: string) => {
    pathname = path;
    const { default: TrademarkNotice } = await import('@/app/[locale]/TrademarkNotice');
    return render(<TrademarkNotice>notice</TrademarkNotice>);
  };
  it('is written in every language', () => {
    for (const l of LOCALES) expect(layoutTranslations[l].nav.trademarkNotice, l).toMatch(/Boggle/);
    expect(new Set(LOCALES.map((l) => layoutTranslations[l].nav.trademarkNotice)).size).toBe(6);
  });
  it.each(['/en', '/', '/en/lexiclash-vs-kahoot', '/sv/blog/boggle-vs-wordle', '/es/education/boggle-for-kids', '/en/tools/word-solver'])('shows on %s', async (p) => {
    await mount(p);
    expect(screen.getByText('notice')).toBeVisible();
  });
  it.each(['/en/multiplayer', '/en/quick-play', '/en/teacher', '/en/education/live', '/en/blast', '/en/admin', '/en/pricing'])('stays off the app screen %s', async (p) => {
    await mount(p);
    expect(screen.queryByText('notice')).toBeNull();
  });
  it('is mounted by the locale layout', () => {
    expect(readFileSync('app/[locale]/layout.tsx', 'utf8')).toMatch(/trademarkNotice/);
  });
});

it('education articles link to the privacy policy, terms and contact page', () => {
  expect(readFileSync('components/landing/education/EducationKitLanding.tsx', 'utf8')).toMatch(/<EducationFooter/);
  for (const p of ['for-principals', 'student-data']) expect(readFileSync(`app/[locale]/education/${p}/page.tsx`, 'utf8'), p).toMatch(/<EducationFooter/);
});

it('names one real operator and claims no team, scale or ad-free service', () => {
  const text = JSON.stringify(about) + readFileSync('app/[locale]/about/page.tsx', 'utf8');
  expect(text).not.toMatch(/thousands of|our team|small team|a team of|education specialists|sin anuncios|utan annonser|広告なし/i);
  for (const l of LOCALES) expect(readFileSync(`translations/${l}.js`, 'utf8'), l).not.toMatch(/LexiClash Ltd/);
});

it('publishes only an address that receives mail (the domain has no mail server)', () => {
  const files = ['components/blog/AuthorBioCard.tsx', 'components/seo/BlogJsonLd.tsx', 'app/[locale]/editorial-policy/page.tsx', 'app/[locale]/about/ohad-fisher/page.tsx'];
  for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/@lexiclash\.live/);
});

it('gives the founder no personal history or credential they have not confirmed', () => {
  const files = [
    'app/[locale]/about/ohad-fisher/page.tsx',
    'app/[locale]/about/content.ts',
    'app/[locale]/blog/most-popular-word-games-2026/content.ts',
    'components/seo/BlogJsonLd.tsx',
    'components/blog/AuthorBioCard.tsx',
    ...LOCALES.map((l) => `translations/${l}.js`),
  ];
  const invented =
    /last eight\s+years|competitive Boggle player|cognitive-science reading|'Linguistics'|for a living|למחייתי|levebröd|仕事でワードゲーム|gano la vida|Fisher, grew up|פישר, גדל|Fisher, växte upp|Fisher, creció|ゲームを楽しみながら育ち/;
  for (const f of files) expect(readFileSync(f, 'utf8').match(invented)?.[0], f).toBeUndefined();
});
