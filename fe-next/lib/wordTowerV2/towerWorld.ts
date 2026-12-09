import type { Body, Engine } from 'matter-js';

export interface TowerWorld {
  engine: Engine;
  blocks: Map<string, Body>;
  accumulatorMs: number;
  peakHeightPx: number;
  /** Tallest the tower has EVER stood this run — survives a reviveWorld. */
  runPeakPx: number;
  /** Height a saved tower already had when this world rebuilt it. */
  seededM?: number;
  collapsed: boolean;
  /** Time the tower has continuously been below its peak, ms. */
  collapseHeldMs: number;
  /** Tallest block height seen, used to scale the collapse threshold. */
  tallestBlockPx: number;
  /** Matter body id -> block id, for resolving collision events. */
  bodyToId: Map<number, string>;
  /** Blocks that have touched something at least once. */
  landed: Set<string>;
  /** Per-block time spent continuously below the rest thresholds, ms. */
  restMs: Map<string, number>;
  /** Contacts observed since the last read — drives impact audio/particles. */
  pendingImpacts: Array<{ id: string; speed: number }>;
  /** Half-width of the playfield for despawn calculations. */
  despawnHalfWidthPx: number;
}
