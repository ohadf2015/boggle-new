import type { Pad, Point } from './types';

export const WORLD_W = 600;
export const WORLD_H = 800;
export const PATH_HALF_WIDTH = 26;
export const CASTLE: Point = { x: 300, y: 742 };

const CORNERS: Point[] = [
  { x: 90, y: -40 }, { x: 90, y: 100 }, { x: 450, y: 100 }, { x: 450, y: 270 }, { x: 150, y: 270 },
  { x: 150, y: 440 }, { x: 450, y: 440 }, { x: 450, y: 610 }, { x: 300, y: 610 }, { x: 300, y: 712 },
];

function chaikin(points: Point[], rounds: number): Point[] {
  let pts = points;
  for (let r = 0; r < rounds; r++) {
    const next: Point[] = [pts[0]!];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    next.push(pts[pts.length - 1]!);
    pts = next;
  }
  return pts;
}

function trace(corners: Point[]) {
  const path = chaikin(corners, 3);
  const cumulative: number[] = [0];
  for (let i = 1; i < path.length; i++) {
    cumulative.push(cumulative[i - 1]! + Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y));
  }
  return { path, cumulative, length: cumulative[cumulative.length - 1]! };
}

/** Route 0 is the long road; route 1 is the tunnel the tunneler boss digs straight down past the loop. */
const ROUTES = [trace(CORNERS), trace([...CORNERS.slice(0, 4), ...CORNERS.slice(6)])];

export const PATH: readonly Point[] = ROUTES[0]!.path;
export const SHORTCUT_PATH: readonly Point[] = ROUTES[1]!.path;
export const PATH_LENGTH = ROUTES[0]!.length;
export const routeLength = (route: 0 | 1) => ROUTES[route]!.length;

export function pointAt(dist: number, route: 0 | 1 = 0): Point {
  const { path, cumulative, length } = ROUTES[route]!;
  const d = Math.max(0, Math.min(length, dist));
  let lo = 0;
  let hi = cumulative.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid]! <= d) lo = mid;
    else hi = mid;
  }
  const span = cumulative[hi]! - cumulative[lo]! || 1;
  const t = (d - cumulative[lo]!) / span;
  const a = path[lo]!;
  const b = path[hi]!;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Where the tunnel leaves the long road, measured along route 0. */
export const TUNNEL_START = (() => {
  let best = 0;
  for (let d = 0; d < PATH_LENGTH; d += 2) {
    const a = pointAt(d, 0);
    const b = pointAt(d, 1);
    if (Math.hypot(a.x - b.x, a.y - b.y) > 1) break;
    best = d;
  }
  return best;
})();

export const PADS: readonly Pad[] = [
  { id: 0, x: 300, y: 185 },
  { id: 1, x: 540, y: 190 },
  { id: 2, x: 62, y: 355 },
  { id: 3, x: 300, y: 355 },
  { id: 4, x: 540, y: 525 },
  { id: 5, x: 300, y: 525 },
  { id: 6, x: 170, y: 640 },
  { id: 7, x: 440, y: 705 },
];

/** A point beside the road centre: positive lanes sit to the walker's right. */
export function laneAt(dist: number, lane: number, route: 0 | 1 = 0): Point {
  const p = pointAt(dist, route);
  if (!lane) return p;
  const a = pointAt(dist - 3, route);
  const b = pointAt(dist + 3, route);
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: p.x - ((b.y - a.y) / len) * lane, y: p.y + ((b.x - a.x) / len) * lane };
}

/** Pads close enough for their towers to combo. */
export const NEIGHBOURS: readonly (readonly number[])[] = PADS.map((a) =>
  PADS.filter((b) => b.id !== a.id && Math.hypot(a.x - b.x, a.y - b.y) <= 250).map((b) => b.id),
);

/** Deterministic 0..1 noise from an integer, so crowds vary without randomness. */
export const hash01 = (n: number) => (Math.imul(n ^ 0x9e3779b9, 2654435761) >>> 0) / 4294967296;
