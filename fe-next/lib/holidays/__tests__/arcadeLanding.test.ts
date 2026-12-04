import { describe, expect, it } from 'vitest';
import {
  ARCADE_LANDINGS,
  arcadeGameHref,
  arcadeLandingAlternates,
  arcadeLandingBySlug,
  arcadeLandingMetadata,
  arcadeLandingsLinkedFrom,
} from '../arcadeLanding';
import { arcadeLandingCopy } from '../arcadeLandingCopy';
import { gamesFor } from '../arcade/games';
import { HOLIDAY_LANDINGS } from '../landing';
import { KNOWN_APP_ROOT_SEGMENTS } from '@/lib/seo/nextHandleGate';
import { PUBLIC_ROUTES } from '@/utils/generatedRoutes';

describe('arcade landings', () => {
  it('Given every page, When checked, Then slugs are unique, routed, and never collide with the word-game landings', () => {
    const slugs = ARCADE_LANDINGS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) {
      expect(KNOWN_APP_ROOT_SEGMENTS.has(s)).toBe(true);
      expect(PUBLIC_ROUTES).toContain(`/${s}`);
      expect(HOLIDAY_LANDINGS.some((h) => h.slug === s)).toBe(false);
    }
  });

  it('Given every page, When its copy loads, Then each game it lists has a name, blurb and how-to', () => {
    for (const p of ARCADE_LANDINGS) {
      const copy = arcadeLandingCopy(p);
      for (const h of p.holidays) {
        for (const g of gamesFor(h)) {
          expect(copy.games[g]?.name, `${p.slug} ${g}`).toBeTruthy();
          expect(copy.games[g]?.how, `${p.slug} ${g}`).toBeTruthy();
        }
      }
      expect(p.title.length).toBeLessThanOrEqual(65);
      expect(p.description.length).toBeLessThanOrEqual(165);
    }
  });

  it('Given the en kids Hanukkah page, When metadata builds, Then it is canonical, indexed only in English, with an hreflang pair', () => {
    const p = arcadeLandingBySlug('hanukkah-games-for-kids');
    const meta = arcadeLandingMetadata(p, 'en');
    expect(meta.alternates?.canonical).toBe('https://www.lexiclash.live/en/hanukkah-games-for-kids');
    expect(arcadeLandingAlternates(p)).toEqual({
      en: 'https://www.lexiclash.live/en/hanukkah-games-for-kids',
      he: 'https://www.lexiclash.live/he/mischakei-chanuka-lyeladim',
      'x-default': 'https://www.lexiclash.live/en/hanukkah-games-for-kids',
    });
    expect(meta.robots).toEqual({ index: true, follow: true });
    expect(arcadeLandingMetadata(p, 'he').robots).toEqual({ index: false, follow: true });
  });

  it('Given a game, When building its link, Then it carries the holiday and only party games get the TV mode', () => {
    expect(arcadeGameHref('he', 'hanukkah', 'catch', true)).toBe('/he/holiday-arcade?holiday=hanukkah&g=catch&mode=tv');
    expect(arcadeGameHref('en', 'hanukkah', 'latke', true)).toBe('/en/holiday-arcade?holiday=hanukkah&g=latke');
  });

  it('Given the word-game pages, When asking which arcade pages to link, Then each language gets its own', () => {
    expect(arcadeLandingsLinkedFrom('hanukkah', 'he').map((p) => p.slug)).toEqual(['mischakei-chanuka-lyeladim', 'mischakei-chanuka-lakita']);
    expect(arcadeLandingsLinkedFrom('christmas', 'en').map((p) => p.slug)).toEqual(['christmas-games-for-kids', 'holiday-classroom-games']);
    expect(arcadeLandingsLinkedFrom('christmas', 'es')).toEqual([]);
  });
});
