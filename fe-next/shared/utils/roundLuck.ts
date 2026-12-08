import { seededRandom } from './goldenTile';

export type RoundLuckTier = 'lucky' | 'jackpot';

export interface RoundLuck {
  tier: RoundLuckTier;
  multiplier: number;
  /** Coins on top of the round's base payout. */
  bonusCoins: number;
}

export const ROUND_JACKPOT_ODDS = 0.04;
export const ROUND_LUCKY_ODDS = 0.14;

/** A pure roll of (player|round seed), so the server, a retry and the client always agree. */
export function rollRoundLuck(key: string, baseCoins: number): RoundLuck | null {
  if (baseCoins <= 0) return null;
  const roll = seededRandom(`${key}#luck`)();
  const multiplier = roll < ROUND_JACKPOT_ODDS ? 3 : roll < ROUND_JACKPOT_ODDS + ROUND_LUCKY_ODDS ? 2 : 1;
  if (multiplier === 1) return null;
  return { tier: multiplier === 3 ? 'jackpot' : 'lucky', multiplier, bonusCoins: baseCoins * (multiplier - 1) };
}
