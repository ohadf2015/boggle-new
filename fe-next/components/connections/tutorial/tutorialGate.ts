import { getPuzzlesForLocale } from '@/lib/connections/puzzles';
import { loadDailyResult } from '@/lib/connections/dailyResultStore';
import type { ConnectionPuzzle } from '@/lib/connections/types';
import { whyItWorks } from '@/lib/connections/whyItWorks';

export const TUTORIAL_SEEN_KEY = 'lc:connections-daily-tutorial-seen';
/** Written by every finished Word Bridge daily, before this tutorial existed too. */
const PLAYED_KEY = 'connections-daily-played';

/** One easy, short, well-known riddle per locale, taken from the curated pool. */
const TUTORIAL_PUZZLE_ID: Record<string, string> = {
  en: 'en-e-122',
  he: 'he-e-075',
  es: 'es-r26-012',
  sv: 'sv-r26-008',
  ja: 'ja-v-017',
  ru: 'ru-a-012',
};

const FALLBACK: ConnectionPuzzle = { id: 'tutorial', word1: 'GOLD', bridge: 'FISH', word2: 'POND', difficulty: 'easy' };

export function tutorialPuzzle(locale: string): ConnectionPuzzle {
  const find = (l: string) => getPuzzlesForLocale(l).find((p) => p.id === TUTORIAL_PUZZLE_ID[l]);
  return find(locale) ?? find('en') ?? FALLBACK;
}

/**
 * A solved example shown above the lesson riddle, so the rule is seen before it
 * is tried. Never the lesson riddle itself, which would give its answer away.
 */
const EXAMPLE_PUZZLE_ID: Record<string, string> = {
  en: 'en-e-099',
  he: 'he-h-020',
  es: 'es-e-003',
  sv: 'sv-e-001',
  ja: 'ja-e-005',
  ru: 'ru-a-004',
};

const EXAMPLE_FALLBACK: ConnectionPuzzle = {
  id: 'example', word1: 'SUN', bridge: 'FLOWER', word2: 'POT', difficulty: 'easy',
  examples: [{ w1: 'sunflower', w2: 'flowerpot', bridge: 'flower' }],
};

export interface TutorialExample {
  word1: string;
  bridge: string;
  word2: string;
  /** word1 + bridge, e.g. "sunflower". */
  left: string;
  /** bridge + word2, e.g. "flowerpot". */
  right: string;
}

export function tutorialExample(locale: string): TutorialExample {
  const find = (l: string) => getPuzzlesForLocale(l).find((p) => p.id === EXAMPLE_PUZZLE_ID[l]);
  const local = find(locale);
  const puzzle = local ?? find('en') ?? EXAMPLE_FALLBACK;
  const { left, right } = whyItWorks(puzzle, local ? locale : 'en');
  return { word1: puzzle.word1, bridge: puzzle.bridge, word2: puzzle.word2, left, right };
}

/** First visit only: never for a player who has finished a Word Bridge daily before. */
export function shouldAutoShowTutorial(today: string, language: string): boolean {
  try {
    if (window.localStorage.getItem(TUTORIAL_SEEN_KEY)) return false;
    if (window.localStorage.getItem(PLAYED_KEY)) return false;
    return loadDailyResult(today, language) == null;
  } catch {
    return false;
  }
}

export function markTutorialSeen(): void {
  try {
    window.localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch { /* storage off */ }
}
