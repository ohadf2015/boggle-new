/** One big thing to climb toward in each sky: a silhouette in the HUD until you get there. */

import { BIOMES, type BiomeId } from './biomes';

/** Floors above a sky's first floor where its landmark hangs. */
const ABOVE_ENTRY = 1;

export const landmarkSrc = (id: BiomeId): string => `/images/tower-landmarks/${id}.webp`;

export const LANDMARKS = BIOMES.slice(1).map((b, i) => ({
  id: b.id,
  floor: b.fromFloor + ABOVE_ENTRY,
  side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
}));
