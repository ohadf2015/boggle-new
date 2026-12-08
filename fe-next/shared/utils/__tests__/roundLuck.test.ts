import { describe, expect, it } from 'vitest';
import { ROUND_JACKPOT_ODDS, ROUND_LUCKY_ODDS, rollRoundLuck } from '../roundLuck';

const keys = (n: number) => Array.from({ length: n }, (_, i) => `player-${i}|seed-${i * 7}`);

describe('rollRoundLuck', () => {
  it('gives the same answer for the same player and round, so a retry cannot re-roll', () => {
    expect(rollRoundLuck('p1|s1', 80)).toEqual(rollRoundLuck('p1|s1', 80));
  });

  it('lands near the stated odds over many rounds', () => {
    const rolls = keys(20_000).map((k) => rollRoundLuck(k, 100));
    const jackpot = rolls.filter((r) => r?.tier === 'jackpot').length / rolls.length;
    const lucky = rolls.filter((r) => r?.tier === 'lucky').length / rolls.length;
    expect(jackpot).toBeGreaterThan(ROUND_JACKPOT_ODDS - 0.01);
    expect(jackpot).toBeLessThan(ROUND_JACKPOT_ODDS + 0.01);
    expect(lucky).toBeGreaterThan(ROUND_LUCKY_ODDS - 0.015);
    expect(lucky).toBeLessThan(ROUND_LUCKY_ODDS + 0.015);
  });

  it('pays a lucky round double and a jackpot triple', () => {
    const rolls = keys(5_000).map((k) => rollRoundLuck(k, 60)).filter(Boolean);
    for (const r of rolls) {
      if (r!.tier === 'lucky') expect(r).toMatchObject({ multiplier: 2, bonusCoins: 60 });
      else expect(r).toMatchObject({ tier: 'jackpot', multiplier: 3, bonusCoins: 120 });
    }
  });

  it('never rolls on a round that paid nothing', () => {
    expect(keys(500).every((k) => rollRoundLuck(k, 0) === null)).toBe(true);
  });
});
