import { describe, it, expect } from 'vitest';
import { getPlayLevel, LEVELS_PER_WORLD, WORLD_COUNT, type LevelKind } from '@/lib/adventure/play/levels';
import { NODE_SHAPE, rampOf } from '../trailLayout';

const KINDS: LevelKind[] = ['classic', 'hunt', 'chain', 'fog', 'bomb', 'elite', 'boss'];
const kindsOf = (w: number) => Array.from({ length: LEVELS_PER_WORLD }, (_, i) => getPlayLevel(w, i + 1).kind);

describe('trailLayout', () => {
  it('Given every level kind, When mapped to node shapes, Then each kind has its own silhouette', () => {
    const shapes = KINDS.map((k) => NODE_SHAPE[k]);
    expect(new Set(shapes).size).toBe(KINDS.length);
  });

  it('Given a world, When the ramp is built, Then threat never drops before the boss and the boss is max', () => {
    for (let w = 1; w <= WORLD_COUNT; w++) {
      const ramp = rampOf(w);
      expect(ramp).toHaveLength(LEVELS_PER_WORLD);
      expect(ramp[LEVELS_PER_WORLD - 1].threat).toBe(5);
      expect(ramp[3].kind).toBe('elite');
      expect(ramp[3].threat).toBeGreaterThan(ramp[0].threat);
    }
  });

  it('Given later worlds, When compared, Then the opening level is at least as threatening as world 1', () => {
    expect(rampOf(10)[0].threat).toBeGreaterThanOrEqual(rampOf(1)[0].threat);
  });
});
