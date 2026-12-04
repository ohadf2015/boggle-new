/** One big thing to climb toward in each sky: a silhouette in the HUD until you get there. */

import { BIOMES, type BiomeId, nextSky } from './biomes';

/** Floors above a sky's first floor where its landmark hangs. */
const ABOVE_ENTRY = 1;

export const landmarkSrc = (id: BiomeId): string => `/images/tower-landmarks/${id}.webp`;

export const LANDMARKS = BIOMES.slice(1).map((b, i) => ({
  id: b.id,
  floor: b.fromFloor + ABOVE_ENTRY,
  side: (i % 2 === 0 ? -1 : 1) as -1 | 1,
}));

/** Colour once you are in its sky; the one above is a shadow; the rest stay a surprise. */
export function landmarkReveal(id: BiomeId, floors: number): 'full' | 'shadow' | 'hidden' {
  const own = BIOMES.find((b) => b.id === id)!;
  if (floors >= own.fromFloor) return 'full';
  return nextSky(floors)?.id === id ? 'shadow' : 'hidden';
}
