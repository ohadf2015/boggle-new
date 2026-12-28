/** Daily-challenge mode registry: which modes the daily hub offers and where each one lives. */

/**
 * The daily challenge's modes. Word Tower was taken out of the daily challenge
 * (owner's call, 2026-12): its own /word-tower/daily climb still exists, but
 * the hub, hand-offs, chest, quests and combined board never offer or need it.
 */
export type DailyModeId = 'word-hunt' | 'word-wheel' | 'connections';

/** A mode whose results screen wears the daily results chrome: the challenge modes plus Word Tower's own daily climb. */
export type DailyResultsModeId = DailyModeId | 'word-tower';

export interface DailyModeDef<Id extends DailyResultsModeId = DailyModeId> {
  id: Id;
  /** Locale-relative path (the hub prefixes `/${locale}`). Keep any query intact. */
  path: string;
  /** Played against a clock (the hub labels it Timed vs No timer). */
  timed: boolean;
  /** Bonus quest: shown last, never required to clear the day. */
  optional?: boolean;
  /** i18n key for the card title. */
  titleKey: string;
  /** i18n key for the card tagline/description. */
  descKey: string;
  /** Accent family for the card chrome. */
  accent: 'orange' | 'yellow' | 'cyan' | 'purple';
  /**
   * Mode artwork under `public/daily`. Lives here so the hub hero, the hub's
   * compact rows and the end-of-game handoff all show the SAME picture for a
   * mode. Previously each surface picked art with its own inline ternary, and
   * the one that had no Connections branch silently rendered the Word Hunt
   * mascot for Connections.
   */
  art: string;
  /** The game played in this place, when it is not the one the place is named after. */
  game?: 'blast-3d';
  /** The hub hangs a "new" tag on it until it is played. */
  isNew?: boolean;
  /** The game opens on its own step/title card, so shared arrival surfaces stay bare. */
  ownsIntro?: boolean;
}

export const DAILY_MODES: readonly DailyModeDef[] = [
  {
    id: 'word-wheel',
    path: '/daily/word-wheel',
    timed: true,
    titleKey: 'wordWheel.hub.wordWheelQuest',
    descKey: 'wordWheel.hub.wordWheelDesc',
    accent: 'yellow',
    art: '/daily/modes/word-wheel.webp',
    ownsIntro: true,
  },
  {
    id: 'word-hunt',
    path: '/daily/word-hunt',
    timed: true,
    titleKey: 'daily.wordHunt.title',
    descKey: 'daily.wordHunt.desc',
    accent: 'orange',
    art: '/daily/modes/word-hunt.webp',
  },
  {
    id: 'connections',
    path: '/connections/daily',
    timed: false,
    optional: true,
    titleKey: 'connections.daily.questTitle',
    descKey: 'connections.daily.questDesc',
    accent: 'purple',
    art: '/daily/modes/connections.webp',
  },
];

/**
 * Blast 3D in Word Hunt's place (owner's call, 2026-12-28). It keeps the
 * place's id, so streaks, chests, quests and boards count either game the same
 * way; only what the player sees and where it leads differ. Word Hunt stays
 * playable at /daily/word-hunt.
 */
export const BLAST_DAILY: DailyModeDef = {
  id: 'word-hunt',
  game: 'blast-3d',
  isNew: true,
  path: '/daily/blast-3d',
  timed: false,
  titleKey: 'daily.hub.blast3d.title',
  descKey: 'daily.hub.blast3d.desc',
  accent: 'orange',
  art: '/daily/modes/blast-3d.webp',
};

/** Only these languages have the 3D game's words. */
const BLAST_LANGUAGES: readonly string[] = ['en', 'he'];

/** Is Blast 3D the daily here? NEXT_PUBLIC_BLAST_DAILY_OFF=1 puts Word Hunt back everywhere (needs a new build). */
export function blastIsDaily(language: string): boolean {
  return process.env.NEXT_PUBLIC_BLAST_DAILY_OFF !== '1' && BLAST_LANGUAGES.includes(language);
}

const WITH_BLAST = DAILY_MODES.map((mode) => (mode.id === 'word-hunt' ? BLAST_DAILY : mode));

/** Today's modes as this language plays them. Anything that names or links a mode reads this. */
export function dailyModesFor(language: string): readonly DailyModeDef[] {
  return blastIsDaily(language) ? WITH_BLAST : DAILY_MODES;
}

/** The mode's name in analytics: the game that is really played. */
export const dailyModeEvent = (mode: Pick<DailyModeDef, 'id' | 'game'>): string => mode.game ?? mode.id;

/**
 * Word Tower's own daily climb. NOT part of the daily challenge (kept out of
 * DAILY_MODES on purpose); only its results screen reads this, for its title
 * and accent in the shared daily results hero.
 */
export const WORD_TOWER_DAILY: DailyModeDef<'word-tower'> = {
  id: 'word-tower',
  path: '/word-tower/daily',
  timed: false,
  optional: true,
  titleKey: 'wordTower.daily.questTitle',
  descKey: 'wordTower.daily.questDesc',
  accent: 'cyan',
  art: '/daily/modes/word-tower.webp',
};

/** The def a daily results screen shows for `id`. */
export function dailyResultsModeDef(id: DailyResultsModeId): DailyModeDef<DailyResultsModeId> {
  return id === 'word-tower' ? WORD_TOWER_DAILY : (DAILY_MODES.find((mode) => mode.id === id) as DailyModeDef);
}

export function requiredDailyModes(modes: readonly DailyModeDef[]): DailyModeDef[] {
  return modes.filter((mode) => !mode.optional);
}

/** Absolute locale-prefixed href for a mode, query preserved. */
export function dailyModeHref(mode: DailyModeDef, locale: string): string {
  return `/${locale}${mode.path}`;
}

/** State of play for each daily mode. */
export interface DailyModePlayState {
  wordHunt: 'new' | 'won' | 'lost';
  wordWheel: 'new' | 'played';
  connections: boolean;
}

/**
 * Server/local "played today" flags -> the play state the pickers read. The
 * status still reports `wordTower` (its own daily); it is ignored here.
 */
export function playStateFromToday(today: {
  wordHunt: boolean;
  wordWheel: boolean;
  connections: boolean;
}): DailyModePlayState {
  return {
    wordHunt: today.wordHunt ? 'won' : 'new',
    wordWheel: today.wordWheel ? 'played' : 'new',
    connections: today.connections,
  };
}

/**
 * Determine which mode should be the primary action (most prominent on hub).
 *
 * Priority order: first unplayed mode in sequence, or word-wheel if all are played.
 * This ensures "what do I do right now" is answered by a single card.
 */
export function pickPrimaryMode(state: DailyModePlayState): DailyModeId {
  // Daily flow: Word Wheel → Word Hunt → (optional) Connections.
  // A lost Word Hunt stays the hero so the player can retry it.
  if (state.wordWheel === 'new') return 'word-wheel';
  if (state.wordHunt === 'new' || state.wordHunt === 'lost') return 'word-hunt';
  if (!state.connections) return 'connections';
  // All played → Word Wheel (first of the day, safe fallback).
  return 'word-wheel';
}

/** Priority order the hub and the end-of-game handoff both follow. */
export const MODE_PRIORITY: readonly DailyModeId[] = ['word-wheel', 'word-hunt', 'connections'];

/** Has this mode been played today, per the unified play state? */
function isModePlayed(state: DailyModePlayState, id: DailyModeId): boolean {
  switch (id) {
    case 'word-hunt':
      return state.wordHunt !== 'new';
    case 'word-wheel':
      return state.wordWheel === 'played';
    case 'connections':
      return state.connections;
  }
}

/**
 * What to play NEXT once `justFinished` is done — the next unplayed mode along
 * the Wheel → Hunt → Connections chain (wrapping), minus the mode just
 * completed, and `null` when the whole day is cleared.
 *
 * Distinct from pickPrimaryMode on purpose: that one falls back to 'word-wheel'
 * when everything is played, which is the right answer for a hub that must
 * always render a hero, and the WRONG answer for an end-of-game handoff, where
 * it would bounce the player back into a mode they already finished. Callers
 * must render the "come back tomorrow" state on null rather than a stale CTA.
 *
 * Note a LOST Word Hunt counts as played here: re-offering the mode the player
 * just failed is not a next step, and the retry affordance already exists on
 * the results screen itself.
 */
export function pickNextUnplayedMode(
  state: DailyModePlayState,
  justFinished: DailyResultsModeId,
): DailyModeId | null {
  // Walk the chain starting AFTER the mode just finished and wrapping around, so
  // Word Wheel hands off to Word Hunt and Connections wraps back to Word Wheel. Earlier modes are only offered once
  // everything later is done.
  return pickUnplayedModes(state, justFinished)[0] ?? null;
}

/**
 * Every mode still open today, in hand-off order (see pickNextUnplayedMode).
 * From outside the chain (Word Tower's own daily) the walk starts at the top.
 */
export function pickUnplayedModes(state: DailyModePlayState, justFinished: DailyResultsModeId): DailyModeId[] {
  if (justFinished === 'word-tower') return MODE_PRIORITY.filter((id) => !isModePlayed(state, id));
  const start = MODE_PRIORITY.indexOf(justFinished) + 1;
  const chain = [...MODE_PRIORITY.slice(start), ...MODE_PRIORITY.slice(0, start - 1)];
  return chain.filter((id) => !isModePlayed(state, id));
}
