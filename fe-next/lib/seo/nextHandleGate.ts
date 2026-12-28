import { isPastDailyDate } from '../../utils/dailyChallenge/constants';
import { INVITE_LINK_RE } from '../navigation/inviteLinks';

/**
 * Decide whether a request should reach Next's App Router.
 *
 * Idle old-space growth at games=0 is Next handle() SSR of the 718-line
 * [locale] layout. proxy.ts used to *rewrite* unlocalized bot hits into
 * /{locale}/… to save crawl-budget redirects — which also injected every
 * scanner slug into the locale tree (unique overflow ~5/min, old-space
 * +0.14 GB/h). Drop those before handle() so the router LRU / RSC path
 * never sees them.
 */
export const LOCALES = ['en', 'he', 'sv', 'ja', 'es', 'ru'] as const;
export type Locale = (typeof LOCALES)[number];

const LOCALE_SET = new Set<string>(LOCALES);

/**
 * First URL segment under `app/[locale]/` (route groups like `(home)` omitted).
 * Keep in sync with that directory — `__tests__/nextHandleGate.guard.test.ts` asserts it.
 */
export const KNOWN_APP_ROOT_SEGMENTS: ReadonlySet<string> = new Set([
  'about',
  'accessibility',
  'account',
  'admin',
  'adventure',
  'ai-fanfare-demo',
  'ai-info',
  'anagram',
  'arabic-word-game',
  'auth',
  'avatar-test',
  'balda-onlayn',
  'bell-ringer-word-games',
  'best-online-word-games',
  'blast',
  'blast-3d',
  'blog',
  'boggle-word-shake-free',
  'brag',
  'brain',
  'brain-training-word-games',
  'challenge',
  'christmas-games-for-kids',
  'christmas-word-game',
  'classroom',
  'comeback-test',
  'community',
  'competitive-word-games',
  'connections',
  'contact',
  'create',
  'crossword',
  'curator',
  'custom',
  'daily',
  'daily-word-wheel',
  'dev',
  'download-word-game-android',
  'editorial-policy',
  'education',
  'embed',
  'erudit-onlayn',
  'faq',
  'filvordy-onlayn',
  'free-multiplayer-word-game',
  'friend-challenge',
  'friends',
  'glossary',
  'guides',
  'hamila-hayomit',
  'hanukkah-games-for-kids',
  'hanukkah-word-game',
  'hebrew-classroom-vocabulary-games',
  'hebrew-multiplayer-word-game',
  'holiday-arcade',
  'holiday-classroom-games',
  'how-to-play',
  'igra-v-assotsiatsii-onlayn',
  'igry-v-slova-onlayn',
  'japanese-word-game',
  'join',
  'juegos-de-navidad',
  'julspel',
  'kurisumasu-gemu',
  'laabat-kalimat-arabiya',
  'juego-de-palabras-multijugador',
  'juegos-vocabulario-aula',
  'leaderboard',
  'legal',
  'lexiclash-contra-wordle',
  'lexiclash-join',
  'lexiclash-neged-wordle',
  'lexiclash-vs-apalabrados',
  'lexiclash-vs-blooket',
  'lexiclash-vs-cabanagrams',
  'lexiclash-vs-classpoint',
  'lexiclash-vs-flocabulary',
  'lexiclash-vs-freerice',
  'lexiclash-vs-gimkit',
  'lexiclash-vs-kahoot',
  'lexiclash-vs-kahoot-gimkit-vocabulary',
  'lexiclash-vs-mentimeter',
  'lexiclash-vs-nearpod',
  'lexiclash-vs-padlet',
  'lexiclash-vs-peardeck',
  'lexiclash-vs-popple',
  'lexiclash-vs-puzzly-words',
  'lexiclash-vs-quizlet',
  'lexiclash-vs-scrabble',
  'lexiclash-vs-socrative',
  'lexiclash-vs-vocabularyspellingcity',
  'lexiclash-vs-wayground',
  'lexiclash-vs-wooclap',
  'lexiclash-vs-wordfeud',
  'lexiclash-vs-wordle',
  'lexiclash-vs-wordwall',
  'lexiclash-vs-wordwall-kahoot-quizlet',
  'llms.txt',
  'mischakei-chanuka-lakita',
  'mischakei-chanuka-lyeladim',
  'mischakim-lechanuka',
  'mischaqey-safa-imun-kogniti',
  'multiplayer',
  'multiplayer-word-game-online',
  'novogodnie-igry',
  'online-word-games-with-friends',
  'party',
  'play-boggle-5x5-online',
  'play-boggle-online-free',
  'player',
  'pricing',
  'web-handoff',
  'profile',
  'quests',
  'quick-play',
  'referrals',
  'report',
  'rules',
  'scrabble-alternative-online',
  'settings',
  'singleplayer',
  'sitemap',
  'slovo-dnya',
  'sostav-slova-iz-bukv',
  'student',
  'substitute-teacher-word-games',
  'swedish-multiplayer-word-game',
  'teacher',
  'tools',
  'u',
  'unsubscribe',
  'v2',
  'vocabulary-games-for-middle-school',
  'word-blast-game',
  'word-craft',
  'word-craft-game',
  'word-craft-landing',
  'word-finder',
  'wordle-solver',
  'word-games-for-the-classroom',
  'word-games-online-free',
  'word-of-the-day',
  'word-tower',
  'words',
  'words-with-friends-alternative',
]);

/**
 * Segments that exist only as next.config redirect sources. Next applies those
 * redirects inside handle(), so the gate must pass them or they answer 404.
 * `__tests__/nextHandleGate.guard.test.ts` asserts every static redirect source passes.
 */
export const REDIRECT_ONLY_SEGMENTS: ReadonlySet<string> = new Set([
  'cookies',
  'for-schools',
  'play',
  'practice',
  'progression',
  'quests',
  'privacy',
  'privacy-policy',
  'ranks',
  'room',
  'schools',
  'scrabble',
  'scrabble-multijugador-online',
  'scrabble-online-en-espanol',
  'scrabble-online-multijugador',
  'terms',
  'terms-of-service',
  'word-tower-v2',
]);

/**
 * Top-level directories under `public/`. Files inside them are static assets
 * that Next serves from disk. Keep in sync — `__tests__/nextHandleGate.guard.test.ts` asserts it.
 */
export const PUBLIC_DIRS: ReadonlySet<string> = new Set([
  '.well-known',
  'adventure-v2',
  'archetypes',
  'assets',
  'audio',
  'badges',
  'blast',
  'brain-drills',
  'collectibles',
  'daily',
  'email',
  'email-assets',
  'fonts',
  'gifs',
  'holidays',
  'home',
  // Gitignored build output; only non-brotli clients reach the gate for it.
  'i18n',
  'images',
  'landing',
  'logos',
  'marketing',
  'mascot',
  'mascot-new',
  'mascots',
  'modes',
  'multiplayer',
  'music',
  'og',
  'onboarding',
  'practice',
  'progression',
  'quests',
  'screenshots',
  'seasons',
  'showcase3d',
  'sounds',
  // Generated by scripts/copy-sql-wasm.mjs (gitignored). Daily Word Hunt
  // fetches /sql/sql-wasm.wasm; omitting this dir 404s the asset at the gate.
  'sql',
  'textures',
  'themes',
  'v2',
  'vendor',
  'videos',
  'word-craft',
]);

/** Root segment of the public MCP endpoint (/mcp, /mcp/server-card). Not under [locale]. */
export const MCP_ROOT_SEGMENT = 'mcp';

/** Scanner/secret probes. Same family as proxy.ts PROBE_RE. */
export const PROBE_RE =
  /^\/(?:\.(?:env|git|aws|ssh|DS_Store)|wp-admin|wp-login|wp-includes|wp-content|phpmyadmin|phpinfo|xmlrpc\.php|config\.json|credentials|secrets\.json|backup\.zip|admin\.php|\.well-known\/security\.txt)/i;

const SEO_BOT_RE =
  /googlebot|bingbot|yandexbot|duckduckbot|baiduspider|sogou|ahrefsbot|semrushbot|mj12bot|dotbot|bytespider|gptbot|claudebot|anthropic-ai|ccbot|applebot|petalbot|google-inspectiontool|google-extended/i;

const SOCIAL_UNFURL_RE =
  /whatsapp|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|telegrambot|discordbot|pinterest|redditbot/i;

/** noindex room/code URLs — unique per invite, not for SEO crawlers. Social unfurlers still pass. */
const HIGH_CARDINALITY_NOINDEX_RE = INVITE_LINK_RE;

export type NextHandleDropReason = 'probe' | 'unknown-segment' | 'cardinality' | 'too-long' | 'dotted-misroute';

export type NextHandleDecision =
  | { action: 'pass' }
  | { action: 'drop'; reason: NextHandleDropReason }
  | { action: 'redirect'; location: string };

const MAX_PATH = 512;
/** Must match lib/i18n.js defaultLocale. Locale-less real pages live under /en. */
const DEFAULT_LOCALE = LOCALES[0];

/** Reject path tricks before we build a Location. Known-page head is not enough:
 *  /sitemap.xml/blog/../../evil would otherwise 308 off-site. */
function isSafePathSegment(segment: string): boolean {
  if (!segment || segment.length > 200) return false;
  if (segment === '.' || segment === '..') return false;
  if (/[/\\:@]|%2e|%2f|%5c/i.test(segment)) return false;
  try {
    const decoded = decodeURIComponent(segment);
    if (decoded.includes('/') || decoded.includes('\\') || decoded.includes('..')) return false;
  } catch {
    return false;
  }
  return true;
}

/**
 * /sitemap.xml/<page> is not a sitemap route. The first segment contains a dot,
 * so it used to pass this gate and app/[locale] rendered it as English HTML (200).
 * A real page under that prefix 308s to /en/<rest>; anything else 404s.
 * Bare files (sitemap.xml, robots.txt) and public dirs (.well-known) stay pass.
 */
function dottedNonLocaleDecision(parts: string[]): NextHandleDecision | null {
  const first = parts[0];
  if (!first || !first.includes('.')) return null;
  if (parts.length === 1 || PUBLIC_DIRS.has(first)) return { action: 'pass' };
  const rest = parts.slice(1);
  if (!rest.every(isSafePathSegment)) return { action: 'drop', reason: 'dotted-misroute' };
  const restHead = rest[0];
  if (!KNOWN_APP_ROOT_SEGMENTS.has(restHead) && !REDIRECT_ONLY_SEGMENTS.has(restHead)) {
    return { action: 'drop', reason: 'dotted-misroute' };
  }
  return { action: 'redirect', location: `/${DEFAULT_LOCALE}/${rest.join('/')}` };
}

export function pathSegments(pathname: string): string[] {
  const cut = (pathname.split('?')[0] || '/').replace(/\/+$/, '') || '/';
  if (cut === '/') return [];
  return cut.split('/').filter(Boolean);
}

export function isSeoCrawler(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  if (SOCIAL_UNFURL_RE.test(userAgent)) return false;
  return SEO_BOT_RE.test(userAgent);
}

export function decideNextHandle(
  pathname: string,
  userAgent?: string | null,
): NextHandleDecision {
  const raw = pathname.split('?')[0] || '/';
  if (raw.length > MAX_PATH) return { action: 'drop', reason: 'too-long' };
  if (PROBE_RE.test(raw)) return { action: 'drop', reason: 'probe' };

  const parts = pathSegments(raw);
  if (parts.length === 0) return { action: 'pass' };

  const first = parts[0];
  if (first === '_next' || first === 'static' || first === 'api' || first === 'lcx') return { action: 'pass' };
  // MCP server + its SEP-2127 card: next.config rewrites /mcp → /api/mcp (lib/seo/agentDiscovery.mjs).
  if (first === MCP_ROOT_SEGMENT) return { action: 'pass' };
  const dotted = dottedNonLocaleDecision(parts);
  if (dotted) return dotted;
  // Static files in public/ subdirectories (/mascot/winner.webp,
  // /mascots/styles/arcade.png, /home/daily-streak.webp …). These never hit the
  // locale layout SSR, so the leak gate must not 404 them — it did, which broke
  // every mascot (incl. the homepage loader) in production.
  if (PUBLIC_DIRS.has(first) && /\.[a-z0-9]{1,8}$/i.test(parts[parts.length - 1])) {
    return { action: 'pass' };
  }

  if (LOCALE_SET.has(first)) {
    if (parts.length === 1) return { action: 'pass' };
    const second = parts[1];
    if (!KNOWN_APP_ROOT_SEGMENTS.has(second) && !REDIRECT_ONLY_SEGMENTS.has(second)) {
      return { action: 'drop', reason: 'unknown-segment' };
    }
    if (second === 'daily' && parts[2] === 'archive' && parts.length === 4 && !isPastDailyDate(parts[3])) {
      return { action: 'drop', reason: 'cardinality' };
    }
    if (isSeoCrawler(userAgent) && HIGH_CARDINALITY_NOINDEX_RE.test(raw)) {
      return { action: 'drop', reason: 'cardinality' };
    }
    return { action: 'pass' };
  }

  if (KNOWN_APP_ROOT_SEGMENTS.has(first) || REDIRECT_ONLY_SEGMENTS.has(first)) return { action: 'pass' };
  return { action: 'drop', reason: 'unknown-segment' };
}
