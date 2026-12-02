/** Mutable mulberry32 state. A plain object so a party sim survives JSON. */
export interface RngBox {
  seed: number;
}

/** Same step as `mulberry32` in utils/dailyChallenge/prng.ts. The seed lives on the box. */
export function rngFromBox(box: RngBox): () => number {
  return function () {
    let t = (box.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function freshRng(seed: number): { rng: () => number; rngBox: RngBox } {
  const rngBox: RngBox = { seed };
  return { rng: rngFromBox(rngBox), rngBox };
}
