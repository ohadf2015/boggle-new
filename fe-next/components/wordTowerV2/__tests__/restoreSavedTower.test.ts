import { describe, it, expect } from 'vitest';
import { PX_PER_M, createTowerWorld, getTowerHeightM, stepWorld } from '@/lib/wordTowerV2/engine';
import { BLOCK_HEIGHT_PX } from '@/lib/wordTowerV2/scoring';
import { RESTORE_LIVE_TOP, restoreSavedTower, seededPeakM } from '../runHelpers';

const FLOOR_M = BLOCK_HEIGHT_PX / PX_PER_M;
const words = (n: number) => Array.from({ length: n }, (_, i) => ['sun', 'moon', 'stars', 'tree', 'rocket', 'wave'][i % 6]);

describe('restoreSavedTower', () => {
  it('Given a saved 100-floor daily tower, When it is rebuilt, Then every floor is still standing a few seconds later', () => {
    const world = createTowerWorld({ seed: 1 });
    const labels = new Map<string, string>();
    const n = restoreSavedTower(world, labels, words(100));
    for (let t = 0; t < 5000; t += 16.667) stepWorld(world, 16.667);
    expect(n).toBe(100);
    expect(labels.size).toBe(100);
    expect(getTowerHeightM(world)).toBeGreaterThan(100 * FLOOR_M * 0.97);
    expect(seededPeakM(world, n)).toBeGreaterThanOrEqual(100 * FLOOR_M * 0.97);
  });

  it('Given a rebuilt tower, Then only the top floors are live physics and the rest are welded like a rebar crate', () => {
    const world = createTowerWorld({ seed: 1 });
    restoreSavedTower(world, new Map(), words(40));
    const live = [...world.blocks.values()].filter((b) => !b.isStatic);
    expect(live).toHaveLength(RESTORE_LIVE_TOP);
    // Every restored floor counts as landed, so height and the collapse check see it.
    expect(world.landed.size).toBe(40);
  });

  it('Given a short tower, Then nothing is welded and it stands', () => {
    const world = createTowerWorld({ seed: 1 });
    restoreSavedTower(world, new Map(), words(2));
    expect([...world.blocks.values()].every((b) => !b.isStatic)).toBe(true);
    expect(getTowerHeightM(world)).toBeGreaterThan(2 * FLOOR_M * 0.95);
  });
});
