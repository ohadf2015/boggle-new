import type { Metadata } from 'next';
import { ARCADE_GAMES, gamesFor, type ArcadeGameId } from './arcade/games';
import { isPartyGame } from './arcade/party/games';
import type { HolidayKey } from './calendar';
import { LANDING_BASE_URL, heroArt, landingSeason, type LandingFaq, type LandingSeason } from './landing';

export type ArcadeLandingKind = 'kids' | 'classroom';
export type ArcadeLandingLocale = 'en' | 'he';

export interface ArcadeLandingPage {
  /** Pages in one group are translations of each other (hreflang). */
  group: 'hanukkah-kids' | 'christmas-kids' | 'classroom';
  kind: ArcadeLandingKind;
  locale: ArcadeLandingLocale;
  slug: string;
  linkLabel: string;
  /** First holiday leads the page; a classroom page can cover both. */
  holidays: readonly HolidayKey[];
  title: string;
  h1: string;
  description: string;
  keywords: string;
}

export const ARCADE_LANDINGS: readonly ArcadeLandingPage[] = [
  {
    group: 'hanukkah-kids',
    kind: 'kids',
    locale: 'en',
    slug: 'hanukkah-games-for-kids',
    linkLabel: 'Hanukkah games for kids',
    holidays: ['hanukkah'],
    title: 'Hanukkah Games for Kids: Free Dreidel & Latke Games Online',
    h1: 'Hanukkah games for kids, free in your browser',
    description:
      'Spin a dreidel, flip latkes and catch sufganiyot. Three free one-minute Hanukkah games for kids and families on a phone or the TV. No download, no sign-up.',
    keywords: 'hanukkah games for kids, hanukkah games online, dreidel game online, chanukah games for kids, free hanukkah games, hanukkah family games',
  },
  {
    group: 'hanukkah-kids',
    kind: 'kids',
    locale: 'he',
    slug: 'mischakei-chanuka-lyeladim',
    linkLabel: 'משחקי חנוכה לילדים',
    holidays: ['hanukkah'],
    title: 'משחקי חנוכה לילדים אונליין: סביבון, לביבות וסופגניות',
    h1: 'משחקי חנוכה לילדים, בחינם ובלי להוריד כלום',
    description:
      'מסובבים סביבון, הופכים לביבות ותופסים סופגניות. שלושה משחקי חנוכה קצרים לילדים ולכל המשפחה, בטלפון או בטלוויזיה. בחינם, בלי הורדה ובלי הרשמה.',
    keywords: 'משחקי חנוכה לילדים, משחקים לחנוכה לילדים, משחק סביבון אונליין, משחקי חנוכה אונליין, משחקים לחנוכה בחינם, משחקי חנוכה למשפחה',
  },
  {
    group: 'christmas-kids',
    kind: 'kids',
    locale: 'en',
    slug: 'christmas-games-for-kids',
    linkLabel: 'Christmas games for kids',
    holidays: ['christmas'],
    title: 'Christmas Games for Kids Online: Free Snowball & Sleigh Games',
    h1: 'Christmas games for kids, free in your browser',
    description:
      'Throw snowballs, fly the sleigh and stack presents. Three free one-minute Christmas games for kids and families, on a phone or the big screen. No download.',
    keywords: 'christmas games for kids, christmas games online, free christmas games, christmas games for kids online, snowball game online, christmas family games',
  },
  {
    group: 'classroom',
    kind: 'classroom',
    locale: 'en',
    slug: 'holiday-classroom-games',
    linkLabel: 'Holiday games for the classroom',
    holidays: ['christmas', 'hanukkah'],
    title: 'Holiday Classroom Games: Free Christmas & Hanukkah Games',
    h1: 'Holiday games for the last week before break',
    description:
      'Free Christmas and Hanukkah games for the classroom: put one on the board, students join from phones with a code, and a round takes a minute. No accounts needed.',
    keywords: 'christmas classroom games, holiday classroom games, christmas games for the classroom, hanukkah classroom activities, holiday party games for class, winter break classroom games',
  },
  {
    group: 'classroom',
    kind: 'classroom',
    locale: 'he',
    slug: 'mischakei-chanuka-lakita',
    linkLabel: 'משחקי חנוכה לכיתה',
    holidays: ['hanukkah'],
    title: 'משחקי חנוכה לכיתה: משחק על הלוח והתלמידים מהטלפון',
    h1: 'משחקי חנוכה לכיתה, לשיעור שלפני החופשה',
    description:
      'משחקי חנוכה בחינם לכיתה: מעלים משחק על הלוח, התלמידים מצטרפים מהטלפון עם קוד, וכל סבב לוקח דקה. בלי חשבונות ובלי התקנה.',
    keywords: 'משחקי חנוכה לכיתה, פעילות חנוכה לכיתה, משחקים לחנוכה בכיתה, פעילות לחנוכה לתלמידים, משחקי חנוכה לבית הספר',
  },
];

const OG_LOCALE: Record<ArcadeLandingLocale, string> = { en: 'en_US', he: 'he_IL' };

export function arcadeLandingBySlug(slug: string): ArcadeLandingPage {
  const page = ARCADE_LANDINGS.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown arcade landing ${slug}`);
  return page;
}

export function arcadeLandingFor(group: ArcadeLandingPage['group'], locale: string): ArcadeLandingPage | null {
  return ARCADE_LANDINGS.find((p) => p.group === group && p.locale === locale) ?? null;
}

/** Arcade pages a holiday word-game page should link to, same language. */
export function arcadeLandingsLinkedFrom(holiday: HolidayKey, locale: string): ArcadeLandingPage[] {
  return ARCADE_LANDINGS.filter((p) => p.locale === locale && p.holidays.includes(holiday));
}

export function arcadeLandingPath(p: ArcadeLandingPage): string {
  return `/${p.locale}/${p.slug}`;
}

export function arcadeLandingUrl(p: ArcadeLandingPage): string {
  return `${LANDING_BASE_URL}${arcadeLandingPath(p)}`;
}

export function arcadeLandingAlternates(p: ArcadeLandingPage): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of ARCADE_LANDINGS.filter((x) => x.group === p.group)) out[s.locale] = arcadeLandingUrl(s);
  out['x-default'] = out.en ?? arcadeLandingUrl(p);
  return out;
}

/** Straight into one game. The holiday param flips the theme for visitors outside its region. */
export function arcadeGameHref(locale: string, holiday: HolidayKey, game: ArcadeGameId, tv = false): string {
  const q = new URLSearchParams({ holiday, g: game });
  if (tv && isPartyGame(game)) q.set('mode', 'tv');
  return `/${locale}/holiday-arcade?${q.toString()}`;
}

export interface ArcadeLandingHoliday {
  holiday: HolidayKey;
  season: LandingSeason;
  games: ArcadeGameId[];
}

export function arcadeLandingHolidays(p: ArcadeLandingPage, now: Date): ArcadeLandingHoliday[] {
  return p.holidays.map((holiday) => ({ holiday, season: landingSeason(holiday, p.locale, now), games: gamesFor(holiday) }));
}

export function arcadeLandingMetadata(p: ArcadeLandingPage, requestLocale: string): Metadata {
  const url = arcadeLandingUrl(p);
  const hero = heroArt(p.holidays[0]);
  const image = { url: `${LANDING_BASE_URL}${hero.url}`, width: hero.width, height: hero.height, alt: p.h1 };
  return {
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    openGraph: { title: p.title, description: p.description, locale: OG_LOCALE[p.locale], type: 'website', url, images: [image] },
    twitter: { card: 'summary_large_image', title: p.title, description: p.description, images: [image.url] },
    alternates: { canonical: url, languages: arcadeLandingAlternates(p) },
    robots: { index: requestLocale === p.locale, follow: true },
  };
}

export function arcadeLandingJsonLd(
  p: ArcadeLandingPage,
  holidays: readonly ArcadeLandingHoliday[],
  names: Partial<Record<ArcadeGameId, string>>,
  faqs: readonly LandingFaq[],
) {
  const url = arcadeLandingUrl(p);
  const image = `${LANDING_BASE_URL}${heroArt(p.holidays[0]).url}`;
  const games = holidays.flatMap((h) => h.games.map((g) => ({ holiday: h.holiday, g })));
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${url}#page`,
      url,
      name: p.title,
      description: p.description,
      inLanguage: p.locale,
      primaryImageOfPage: image,
      mainEntity: { '@id': `${url}#games` },
      ...(p.kind === 'classroom' ? { audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' } } : {}),
    },
    {
      '@type': 'ItemList',
      '@id': `${url}#games`,
      itemListElement: games.map(({ holiday, g }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'VideoGame',
          name: names[g] ?? g,
          url: `${LANDING_BASE_URL}${arcadeGameHref(p.locale, holiday, g)}`,
          image: `${LANDING_BASE_URL}${ARCADE_GAMES[g].cover}`,
          genre: ['Arcade', 'Party game'],
          gamePlatform: ['Web browser'],
          playMode: isPartyGame(g) ? ['MultiPlayer', 'SinglePlayer'] : ['SinglePlayer', 'MultiPlayer'],
          inLanguage: p.locale,
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  return { '@context': 'https://schema.org', '@graph': graph };
}
