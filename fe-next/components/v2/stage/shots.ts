/** Where everybody stands and where the camera looks, for every moment of the game. */
import type { PhaseName, RoomView } from '@/shared/v2/types';

export interface Shot {
  /** The point in the middle of the picture. */
  at: [number, number, number];
  /** Half of the width and height that must fit, in stage units. */
  w: number;
  h: number;
  /** Degrees above the horizon. */
  tilt: number;
  sky: string;
  /** How fast the camera gets there; 3 when left out. */
  rate?: number;
  /** The panel on top may cover the picture below this many pixels. */
  maxTop?: number;
}

export const SKY: Record<PhaseName, string> = {
  lobby: '#2b2359',
  countdown: '#1f3f6b',
  clue: '#0f5459',
  answer: '#0f5459',
  reveal: '#201848',
  standings: '#3b2a7c',
  grab: '#123a5c',
  count: '#2a1f66',
  blast: '#1d2a63',
  find: '#2b86cf',
  only: '#2b86cf',
  hunt: '#1c3f86',
  dig: '#2b3a92',
  finale: '#57235f',
};

/** Players in the game stand in one row; when they are many, half of them on benches behind. */
export function lineUp(count: number, i: number): { x: number; z: number; up: number } {
  if (count <= 4) return { x: (i - (count - 1) / 2) * 1.9, z: 2.5, up: 0 };
  const front = Math.ceil(count / 2);
  const back = count - front;
  // Benches stand in the gaps, so nobody hides behind anybody.
  const gap = 2.05;
  return i < front
    ? { x: (i - (front - 1) / 2) * gap - (front === back ? gap / 4 : 0), z: 3.3, up: 0 }
    : { x: (i - front - (back - 1) / 2) * gap + (front === back ? gap / 4 : 0), z: 1.4, up: 1.25 };
}

/** Pillars side by side, sorted by score. */
export const pillarX = (count: number, rank: number) => (rank - (count - 1) / 2) * (count <= 4 ? 1.75 : 1.2);

export const PODIUM = [
  { x: 0, z: -0.6, h: 1.9 },
  { x: -1.75, z: -0.3, h: 1.25 },
  { x: 1.75, z: -0.3, h: 0.8 },
] as const;

/** The podium from close by, then the whole floor again. */
export const finaleShot = (podium: boolean): Shot => (podium
  ? { at: [0, 2.15, -0.4], w: 3.55, h: 3.3, tilt: 7, sky: SKY.finale, rate: 2.4 }
  : { at: [0, 0.4, -0.3], w: 5, h: 4.6, tilt: 42, sky: SKY.finale });

export interface CrowdBox { w: number; h: number; d: number }

export function shotFor(view: RoomView, crowd: CrowdBox, moment: { winner: number | null; podium: boolean }): Shot {
  const { name } = view.phase;
  const n = view.seats.filter((s) => !s.waiting).length;
  const sky = SKY[name];
  switch (name) {
    case 'clue':
      return { at: [0, 2.6, -2], w: 4.6, h: 4.6, tilt: 14, sky };
    case 'answer':
      return { at: [0, n > 4 ? 1.7 : 1.0, 2.4], w: Math.max(2.9, Math.min(4.1, n * 1.05)), h: n > 4 ? 2.6 : 2.1, tilt: 16, sky };
    case 'reveal':
      return moment.winner === null
        ? { at: [0, crowd.h * 0.36, -2.5], w: 5.3, h: crowd.h * 0.58, tilt: 14, sky }
        : { at: [moment.winner, 1.5, 2.6], w: 2.5, h: 2.6, tilt: 8, sky };
    case 'standings':
      return { at: [0, 2.1, 1.5], w: Math.max(3.6, Math.abs(pillarX(n, 0)) + 1), h: 3.4, tilt: 10, sky };
    case 'finale':
      return finaleShot(moment.podium);
    default:
      return { at: [0, 0.4, -0.5], w: 5, h: 5, tilt: 44, sky };
  }
}
