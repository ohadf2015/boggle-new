import { trackGrowthEvent } from '@/utils/growthTracking';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';

/**
 * Holiday arcade round funnel: begun (first real move, after the player
 * picker) → ended → again. growth:game_started fires as the game screen
 * mounts, before anyone has picked players or moved, so it can't tell an
 * idle visitor from a player; these events can.
 *
 * Both experiment arms ride on every event so either test reads straight
 * off these three events.
 */
export interface ArcadeArms {
  first_move: string;
  star_goals: string;
}

const ended = new Map<ArcadeGameId, number>();

/** How many rounds of this game have ended since the page loaded (a "visit"). */
export const roundsThisVisit = (game: ArcadeGameId) => ended.get(game) ?? 0;

export function trackRoundBegun(game: ArcadeGameId, p: ArcadeArms & { players: number; seconds_to_move: number }) {
  trackGrowthEvent('holiday_arcade_round_begun', { game, round_in_visit: roundsThisVisit(game) + 1, ...p });
}

export function trackRoundEnded(
  game: ArcadeGameId,
  p: ArcadeArms & { players: number; score: number; stat: number | null; stars: number | null; moved: boolean; won: boolean; seconds: number },
) {
  const n = roundsThisVisit(game) + 1;
  ended.set(game, n);
  trackGrowthEvent('holiday_arcade_round_ended', { game, round_in_visit: n, ...p });
}

export function trackAgain(game: ArcadeGameId, p: ArcadeArms & { stars: number | null }) {
  trackGrowthEvent('holiday_arcade_again', { game, round_in_visit: roundsThisVisit(game), ...p });
}

/** Test hook. */
export function resetArcadeTelemetry() {
  ended.clear();
}
