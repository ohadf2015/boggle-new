import { EDUCATION_PAGES } from '@/lib/seo/educationPageLinks';
import { stripLocalePrefix } from '@/lib/perf/heavyGamePath';

// First-path-segment classification (exact match — see `segment` below).
// GAME_ROUTES: interactive gameplay screens. Hide the full footer; desktop
// lobbies fall back to a compact legal strip. Their SEO marketing landing pages
// (e.g. word-craft-game, word-craft-landing, anagram) are deliberately
// NOT listed — those keep the full footer for internal-link SEO.
export const GAME_ROUTES = new Set([
  'quick-play',
  'singleplayer',
  'multiplayer',
  'daily',
  'practice',
  'adventure',
  'education',
  'student',
  'teacher',
  // Public Teacher Pro checkout URL shares EducationShell (h-dvh + body
  // edu-shell-locked) with /teacher/upgrade. Without this entry the full
  // marketing footer stays shrink-0 beside the shell; on desktop that footer
  // is taller than the locked viewport, main flex-1 min-h-0 collapses to 0,
  // and only the footer is visible (exploratory QA 2026-09-22 /en/pricing).
  'pricing',
  'blast',
  'word-of-the-day',
  'challenge',
  'brain',
  'join',
  'create',
  'custom',
  'quests',
  'connections',
  'crossword',
  'word-tower',
  'word-craft',
  // Private parent report: a parent reading (or printing) a child's progress gets no marketing footer.
  'report',
]);

// NO_FOOTER_ROUTES: admin panels + internal dev/test screens. No footer at all,
// not even the compact legal strip.
export const NO_FOOTER_ROUTES = new Set([
  'admin',
  'curator',
  'ai-fanfare-demo',
  'avatar-test',
  'comeback-test',
  'dev',
  'holiday-arcade',
]);

const EDUCATION_ARTICLES: ReadonlySet<string> = new Set(
  EDUCATION_PAGES.filter((p) => p.slug !== 'lists').map((p) => `/education/${p.slug}`),
);

/** Pages people read, as opposed to game, classroom and admin screens. */
export function isReadingPage(pathname: string): boolean {
  const path = stripLocalePrefix(pathname).replace(/(.)\/+$/, '$1');
  const segment = path.split('/')[1] ?? '';
  return EDUCATION_ARTICLES.has(path) || (!GAME_ROUTES.has(segment) && !NO_FOOTER_ROUTES.has(segment));
}
