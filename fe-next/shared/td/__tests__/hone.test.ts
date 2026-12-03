import { describe, it, expect } from 'vitest';
import { build, createGame, hone, honeCost, sell, upgrade, sellValue } from '../engine';
import { HONE } from '../config';
import { towerStats } from '../stats';
import type { TdState } from '../types';

const rich = (): TdState => {
  const s = createGame({ seed: 3 });
  s.gold = 100_000;
  return s;
};
const maxed = (s: TdState, pad = 0) => {
  build(s, pad, 'arrow');
  upgrade(s, pad);
  upgrade(s, pad, 0);
  return s.towers[pad]!;
};

describe('hone: the repeatable gold sink on a maxed tower', () => {
  it('Given a tower below tier 3, then it cannot be honed', () => {
    const s = rich();
    build(s, 0, 'arrow');
    expect(honeCost(s.towers[0])).toBeNull();
    expect(hone(s, 0)).toBe(false);
  });

  it('Given a tier-3 tower, when honed repeatedly, then each rank costs more and adds damage', () => {
    const s = rich();
    const t = maxed(s);
    const base = towerStats(s, t).damage;
    const costs: number[] = [];
    for (let i = 0; i < 4; i++) {
      costs.push(honeCost(t)!);
      const before = s.gold;
      expect(hone(s, 0)).toBe(true);
      expect(before - s.gold).toBe(costs[i]);
    }
    expect(t.rank).toBe(4);
    for (let i = 1; i < costs.length; i++) expect(costs[i]!).toBeGreaterThan(costs[i - 1]!);
    expect(towerStats(s, t).damage).toBeCloseTo(base * (1 + 4 * HONE.damage), 5);
  });

  it('Given a honed barracks, then its soldiers get tougher too', () => {
    const s = rich();
    build(s, 4, 'barracks');
    upgrade(s, 4);
    upgrade(s, 4, 0);
    const before = towerStats(s, s.towers[4]!).soldierHp!;
    hone(s, 4);
    expect(towerStats(s, s.towers[4]!).soldierHp!).toBeGreaterThan(before);
  });

  it('Given the top rank, then honing stops', () => {
    const s = rich();
    const t = maxed(s);
    for (let i = 0; i < HONE.maxRank; i++) expect(hone(s, 0)).toBe(true);
    expect(honeCost(t)).toBeNull();
    expect(hone(s, 0)).toBe(false);
  });

  it('Given too little gold, then honing fails and keeps the gold', () => {
    const s = rich();
    maxed(s);
    s.gold = honeCost(s.towers[0])! - 1;
    expect(hone(s, 0)).toBe(false);
    expect(s.gold).toBe(honeCost(s.towers[0])! - 1);
  });

  it('Given a honed tower is sold, then the hone spend counts toward the refund like any upgrade', () => {
    const s = rich();
    const t = maxed(s);
    const spentBefore = t.spent;
    const cost = honeCost(t)!;
    hone(s, 0);
    expect(t.spent).toBe(spentBefore + cost);
    const value = sellValue(t);
    const gold = s.gold;
    sell(s, 0);
    expect(s.gold).toBe(gold + value);
  });

  it('Given all ranks bought on one tower, then the total cost soaks up thousands of gold', () => {
    let total = 0;
    for (let r = 0; r < HONE.maxRank; r++) total += Math.round(HONE.base * HONE.growth ** r);
    expect(total).toBeGreaterThan(3000);
  });
});
