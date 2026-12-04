import type { ArcadeGameId } from './games';

/**
 * Star goals for a solo round (exp-arcade-star-goals-v1). Each game is graded
 * on one count in its own words (perfect flips, doughnuts caught, tower
 * height…). Latke and catch are tuned from simulated play (2026-12-04): a
 * reaction-lagged catch bot lands 72-92 doughnuts, a casual latke flipper ~25
 * perfects and a careful one ~70, while tap-mashing gets 0 perfects. The other
 * four start at the game's own win line as the third star and are retuned from
 * the stars logged on growth:holiday_arcade_round_ended.
 */
export const STAR_GOALS: Record<ArcadeGameId, readonly [number, number, number]> = {
  latke: [8, 20, 40],
  spin: [1, 2, 4],
  catch: [30, 60, 90],
  presents: [3, 5, 8],
  splat: [6, 12, 20],
  dash: [12, 25, 40],
};

export const MAX_STARS = 3;

/** The recap count each game's stars grade, so the results don't show it twice. */
export const STAR_STAT_KEY: Record<ArcadeGameId, string> = {
  latke: 'perfects', spin: 'wins', catch: 'caught', presents: 'bestHeight', splat: 'hits', dash: 'collected',
};

export function starsFor(game: ArcadeGameId, stat: number): number {
  return STAR_GOALS[game].filter((goal) => stat >= goal).length;
}

/** The next goal to reach, or null once all three stars are earned. */
export function nextGoal(game: ArcadeGameId, stat: number): number | null {
  return STAR_GOALS[game].find((goal) => stat < goal) ?? null;
}

const key = (game: ArcadeGameId) => `holiday-arcade-stars:${game}`;

export function readStars(game: ArcadeGameId): number {
  try {
    const n = Number(localStorage.getItem(key(game)));
    return Number.isFinite(n) && n > 0 ? Math.min(MAX_STARS, Math.floor(n)) : 0;
  } catch {
    return 0;
  }
}

/** Keeps the most stars ever earned in this game; returns that best. */
export function recordStars(game: ArcadeGameId, stars: number): number {
  const best = Math.max(readStars(game), stars);
  try {
    localStorage.setItem(key(game), String(best));
  } catch {
    // blocked storage: this round still shows its stars
  }
  return best;
}
