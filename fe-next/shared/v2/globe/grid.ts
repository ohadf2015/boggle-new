/**
 * The globe: 162 tiles, one on every corner of a finely split icosahedron.
 * Twelve tiles touch 5 others, the rest touch 6. Worked out the same way on the
 * server and on every screen, so a tile is just its number.
 */
export type Vec = readonly [number, number, number];

export interface Tile {
  /** Middle of the tile, on a ball of radius 1. */
  at: Vec;
  /** Corners in order around it, on the same ball. */
  corners: Vec[];
  /** Tiles that touch it, in order around it. */
  near: number[];
}

/** Every edge of the icosahedron is split into this many pieces. */
const SPLIT = 4;

const unit = (v: Vec): Vec => {
  const d = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / d, v[1] / d, v[2] / d];
};
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function icosahedron(): { points: Vec[]; faces: [number, number, number][] } {
  const t = (1 + Math.sqrt(5)) / 2;
  const points = ([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]] as Vec[]).map(unit);
  return {
    points,
    faces: [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ],
  };
}

function build(): Tile[] {
  const { points, faces } = icosahedron();
  const at: Vec[] = [];
  const seen = new Map<string, number>();
  const id = (v: Vec): number => {
    const u = unit(v);
    const key = u.map((x) => Math.round(x * 1e4) + 0).join();
    let i = seen.get(key);
    if (i === undefined) seen.set(key, (i = at.push(u) - 1));
    return i;
  };
  const triangles: [number, number, number][] = [];
  for (const [a, b, c] of faces) {
    const spot = (i: number, j: number) => {
      const k = SPLIT - i - j;
      const [p, q, r] = [points[a], points[b], points[c]];
      return id([p[0] * k + q[0] * i + r[0] * j, p[1] * k + q[1] * i + r[1] * j, p[2] * k + q[2] * i + r[2] * j]);
    };
    for (let i = 0; i < SPLIT; i++) {
      for (let j = 0; j < SPLIT - i; j++) {
        triangles.push([spot(i, j), spot(i + 1, j), spot(i, j + 1)]);
        if (i + j < SPLIT - 1) triangles.push([spot(i + 1, j), spot(i + 1, j + 1), spot(i, j + 1)]);
      }
    }
  }
  const tiles = at.map((v) => ({ at: v, corners: [] as Vec[], near: [] as number[] }));
  for (const tri of triangles) {
    const mid = unit([0, 1, 2].map((k) => at[tri[0]][k] + at[tri[1]][k] + at[tri[2]][k]) as unknown as Vec);
    tri.forEach((i, k) => {
      tiles[i].corners.push(mid);
      for (const n of [tri[(k + 1) % 3], tri[(k + 2) % 3]]) if (!tiles[i].near.includes(n)) tiles[i].near.push(n);
    });
  }
  for (const t of tiles) {
    // Two directions along the ground at this tile, to sort everything around it by angle.
    const x = unit(cross(Math.abs(t.at[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], t.at));
    const y = cross(t.at, x);
    const turn = (v: Vec) => Math.atan2(dot(v, y), dot(v, x));
    t.corners.sort((a, b) => turn(a) - turn(b));
    t.near.sort((a, b) => turn(at[a]) - turn(at[b]));
  }
  return tiles;
}

export const TILES: readonly Tile[] = build();
export const TILE_COUNT = TILES.length;

/** The tile under a point on the ball. */
export function tileNear(v: Vec): number {
  let best = 0;
  let close = -2;
  TILES.forEach((t, i) => {
    const d = dot(t.at, v);
    if (d > close) {
      close = d;
      best = i;
    }
  });
  return best;
}

/** The tile farthest from all of `taken`, so everybody starts with room around them. */
export function farthest(taken: readonly number[], rng: () => number, ok: (i: number) => boolean = () => true): number {
  if (!taken.length) return Math.floor(rng() * TILE_COUNT);
  let best = 0;
  let low = Infinity;
  TILES.forEach((t, i) => {
    if (!ok(i)) return;
    const d = Math.max(...taken.map((k) => dot(t.at, TILES[k].at))) + rng() * 0.02;
    if (d < low) {
      low = d;
      best = i;
    }
  });
  return best;
}

/** A finger can only go from a tile to one that touches it, and never twice over the same one. */
export function isPath(path: readonly number[]): boolean {
  return path.every((i, k) => i >= 0 && i < TILE_COUNT && path.indexOf(i) === k && (k === 0 || TILES[path[k - 1]].near.includes(i)));
}
