/**
 * Facts for /en/ai-info, the page AI answer engines read to describe LexiClash.
 *
 * Every `quote` is copied character for character from visible text on the English
 * page at `source`. Never write a fact the site doesn't already say: change the
 * source page first, then copy its sentence here. `aiInfoFacts.guard.test.ts` fails
 * when a quote no longer appears in its source page's content.
 *
 * The visible page and its JSON-LD both render from this one list, so they can't drift.
 */
import { AI_INFO_PATH } from './paths';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';

export const AI_INFO_SITE = 'https://www.lexiclash.live';
export const AI_INFO_URL = `${AI_INFO_SITE}${AI_INFO_PATH}`;
export const AI_INFO_UPDATED = '2026-12-09';
/** Same @id the root layout and /about declare. */
export const AI_INFO_ORG_ID = `${AI_INFO_SITE}/#organization`;
export const AI_INFO_TITLE = 'Facts about LexiClash';
export const AI_INFO_INTRO = `Every fact below is quoted from LexiClash's own pages, with a link to the page that says it. Updated ${AI_INFO_UPDATED}.`;

export const AI_INFO_GROUPS = [
  { id: 'product', label: 'Company/Product' },
  { id: 'prices', label: 'Plans and prices' },
  { id: 'policies', label: 'Policies and terms' },
  { id: 'contact', label: 'Contact' },
] as const;

export type AiInfoGroupId = (typeof AI_INFO_GROUPS)[number]['id'];

export interface AiInfoFact {
  /** URL fragment on the page and the Claim @id suffix. */
  id: string;
  group: AiInfoGroupId;
  label: string;
  /** The fact in a few words. */
  value: string;
  /** Exact visible sentence from `source`. */
  quote: string;
  /** Absolute URL of the English page that shows `quote`. */
  source: string;
}

const page = (path: string) => `${AI_INFO_SITE}/en${path}`;

export const AI_INFO_FACTS: readonly AiInfoFact[] = [
  {
    id: 'what-it-is',
    group: 'product',
    label: 'What LexiClash is',
    value: 'A free, real-time multiplayer word game',
    quote: 'LexiClash is a free, real-time multiplayer word game built for players who love language.',
    source: page('/about'),
  },
  {
    id: 'how-a-game-works',
    group: 'product',
    label: 'How a game works',
    value: 'Players compete to find words on a shared letter grid',
    quote: 'LexiClash is a real-time multiplayer word game where players compete to find words on a shared letter grid.',
    source: page('/how-to-play'),
  },
  {
    id: 'game-modes',
    group: 'product',
    label: 'Game modes',
    value: 'Classic, Blast, Word Hunt, Adventure and Daily Challenges',
    quote: 'Multiple game modes — Classic, Blast, Word Hunt, Adventure, and Daily Challenges',
    source: page('/about'),
  },
  {
    id: 'players-per-room',
    group: 'product',
    label: 'Players per room',
    value: `2 to ${MAX_PLAYERS_PER_ROOM} players`,
    quote: `LexiClash supports 2 to ${MAX_PLAYERS_PER_ROOM} players in a single room.`,
    source: page('/how-to-play'),
  },
  {
    id: 'devices',
    group: 'product',
    label: 'Devices',
    value: 'Runs in a web browser on desktop, tablet or phone',
    quote: 'LexiClash runs in your web browser on any device - desktop, tablet, or mobile phone.',
    source: page('/how-to-play'),
  },
  {
    id: 'languages',
    group: 'product',
    label: 'Languages',
    value: 'English, Hebrew, Swedish, Japanese, Spanish and Russian',
    quote: 'LexiClash supports English, Hebrew, Swedish, Japanese, Spanish, and Russian.',
    source: page('/how-to-play'),
  },
  {
    id: 'founded',
    group: 'product',
    label: 'Founded',
    value: '2024',
    quote: 'Founded in 2024, our mission is to make word games accessible, competitive, and fun for everyone — in any language.',
    source: page('/about'),
  },
  {
    id: 'operator',
    group: 'product',
    label: 'Operator',
    value: 'Ohad Fisher, a sole proprietor based in Israel',
    quote:
      'Welcome to LexiClash, a multiplayer word game and classroom platform at lexiclash.live, operated by Ohad Fisher, an individual sole proprietor based in Israel ("we", "us").',
    source: page('/legal/terms'),
  },
  {
    id: 'for-teachers',
    group: 'product',
    label: 'For teachers',
    value: 'A class joins with a 6-character code',
    quote: 'Create a LexiClash Education class and share a 6-character join code.',
    source: page('/education'),
  },
  {
    id: 'student-access',
    group: 'product',
    label: 'Student access',
    value: 'No app, email or student account needed',
    quote: 'Students open any browser on a Chromebook, phone, or tablet and play immediately — no app, email, or student account.',
    source: page('/education'),
  },
  {
    id: 'always-free',
    group: 'prices',
    label: 'Always free',
    value: 'Students, printable worksheets and regular multiplayer rooms',
    quote:
      'Students always play free, and so are the printable worksheets and regular multiplayer rooms for up to 50 players.',
    source: page('/education'),
  },
  {
    id: 'teacher-pro',
    group: 'prices',
    label: 'Teacher Pro',
    value: '$9/month after 7 free days, card needed to start',
    quote: 'Teacher Pro is $9/month after 7 free days. A card is needed to start, and you can cancel anytime.',
    source: page('/education'),
  },
  {
    id: 'minimum-age',
    group: 'policies',
    label: 'Minimum age for an account',
    value: '13',
    quote: 'You must be at least 13 years old to create your own account.',
    source: page('/legal/terms'),
  },
  {
    id: 'classroom-ads',
    group: 'policies',
    label: 'Ads on classroom pages',
    value: 'None',
    quote:
      'We never show ads on teacher, student, classroom, or education pages, or during a multiplayer game linked to a classroom.',
    source: page('/legal/privacy'),
  },
  {
    id: 'contact-email',
    group: 'contact',
    label: 'Email',
    value: 'lexiclash.game@gmail.com',
    quote: "Email us at lexiclash.game@gmail.com and we'll get back to you.",
    source: page('/legal/privacy'),
  },
];

export function aiInfoGroupLabel(id: AiInfoGroupId): string {
  return AI_INFO_GROUPS.find((g) => g.id === id)?.label ?? id;
}

/** Groups that hold at least one fact, in display order. */
export function aiInfoSections(facts: readonly AiInfoFact[] = AI_INFO_FACTS) {
  return AI_INFO_GROUPS.map((g) => ({ ...g, facts: facts.filter((f) => f.group === g.id) })).filter(
    (g) => g.facts.length > 0,
  );
}

export function buildAiInfoJsonLd(facts: readonly AiInfoFact[] = AI_INFO_FACTS) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': AI_INFO_ORG_ID, name: 'LexiClash', url: `${AI_INFO_SITE}/` },
      {
        '@type': 'WebPage',
        '@id': `${AI_INFO_URL}#entity-map`,
        url: AI_INFO_URL,
        name: AI_INFO_TITLE,
        dateModified: AI_INFO_UPDATED,
        about: { '@id': AI_INFO_ORG_ID },
        hasPart: facts.map((f) => ({
          '@type': 'Claim',
          '@id': `${AI_INFO_URL}#${f.id}`,
          name: f.label,
          text: f.value,
          keywords: aiInfoGroupLabel(f.group),
          appearance: {
            '@type': 'Quotation',
            text: f.quote,
            isPartOf: { '@type': 'WebPage', url: f.source },
          },
        })),
      },
    ],
  };
}
