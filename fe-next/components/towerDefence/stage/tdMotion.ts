import type { Point } from '@/shared/td/types';

interface ShotLike extends Point {
  from: Point;
  to: Point;
  age: number;
  flight: number;
  arc: number;
}

/**
 * Where a shot is drawn and which way it points. The angle comes from the arc's derivative,
 * not from frame-to-frame movement, so a paused or slowed shot keeps its heading.
 */
export function shotPose(p: ShotLike): { x: number; y: number; z: number; angle: number } {
  const k = Math.min(1, p.age / Math.max(0.001, p.flight));
  const z = p.arc * Math.sin(Math.PI * k) + 22 * (1 - k);
  const vx = (p.to.x - p.from.x) / Math.max(0.001, p.flight);
  const vy = (p.to.y - p.from.y) / Math.max(0.001, p.flight);
  const dz = ((p.arc * Math.PI * Math.cos(Math.PI * k) - 22) / Math.max(0.001, p.flight));
  return { x: p.x, y: p.y - z, z, angle: Math.atan2(vy - dz, vx || 0.0001) };
}

const RAMP_PER_SECOND = 9;

/** Eases the game's time scale toward its target; stopping is instant, everything else ramps. */
export function approachScale(current: number, target: number, realDt: number): number {
  if (target === 0) return 0;
  const next = current + (target - current) * Math.min(1, realDt * RAMP_PER_SECOND);
  return Math.abs(next - target) < 0.01 || realDt >= 0.5 ? target : next;
}

/** 0 at normal speed, 1 at full slow motion (scale 0.25). */
export const slowMoMix = (scale: number) => (scale >= 1 || scale <= 0 ? 0 : Math.min(1, (1 - scale) / 0.75));

/** Camera centre in world units for a zoom toward `target`, clamped so the map edges never show. */
export function cameraFocus(target: Point, zoom: number, world: { w: number; h: number }): Point {
  if (zoom <= 1) return { x: world.w / 2, y: world.h / 2 };
  const hw = world.w / zoom / 2;
  const hh = world.h / zoom / 2;
  return { x: Math.min(world.w - hw, Math.max(hw, target.x)), y: Math.min(world.h - hh, Math.max(hh, target.y)) };
}

/** Index of the next animation variant, never the one that just played. */
export function nextVariant(count: number, last: number, rng: () => number = Math.random): number {
  if (count <= 1) return 0;
  const pick = Math.floor(rng() * (count - 1));
  return pick >= last && last >= 0 ? pick + 1 : pick;
}
