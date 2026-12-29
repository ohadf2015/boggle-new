/**
 * World trail geometry for the level map: one silhouette per level kind, node
 * positions on a board that climbs from level 1 (bottom) to the boss (top),
 * node status, and the per-world difficulty ramp. Pure: no React.
 */
import { getPlayLevel, LEVELS_PER_WORLD, type LevelKind } from '@/lib/adventure/play/levels';
import { levelThreat } from './levelKinds';

export type NodeShape = 'square' | 'diamond' | 'hexagon' | 'cloud' | 'bomb' | 'shield' | 'burst';

/** Every kind reads by outline alone, before colour or icon. */
export const NODE_SHAPE: Record<LevelKind, NodeShape> = {
  classic: 'square',
  hunt: 'diamond',
  chain: 'hexagon',
  fog: 'cloud',
  bomb: 'bomb',
  elite: 'shield',
  boss: 'burst',
};

/** Board units: the map keeps this aspect at every width (phone and TV). */
export const TRAIL_W = 100;
export const TRAIL_H = 176;

export interface RampStep { level: number; kind: LevelKind; threat: number }

/** Threat per level for one world (the header's difficulty strip). */
export function rampOf(world: number): RampStep[] {
  return Array.from({ length: LEVELS_PER_WORLD }, (_, i) => {
    const lvl = getPlayLevel(world, i + 1);
    return { level: i + 1, kind: lvl.kind, threat: levelThreat(lvl) };
  });
}
