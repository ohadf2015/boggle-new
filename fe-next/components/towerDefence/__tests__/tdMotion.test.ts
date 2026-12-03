import { describe, it, expect } from 'vitest';
import { approachScale, cameraFocus, nextVariant, shotPose, slowMoMix } from '../stage/tdMotion';

const shot = (age: number, flight = 1, arc = 40) => ({ from: { x: 0, y: 100 }, to: { x: 200, y: 100 }, x: 200 * Math.min(1, age / flight), y: 100, age, flight, arc });

describe('shot pose', () => {
  it('Given an arcing arrow, then it points up while rising, level at the top and down while falling', () => {
    const up = shotPose(shot(0.1)).angle;
    const top = shotPose(shot(0.5)).angle;
    const down = shotPose(shot(0.9)).angle;
    expect(up).toBeLessThan(-0.1);
    expect(Math.abs(top)).toBeLessThan(0.15);
    expect(down).toBeGreaterThan(0.1);
  });

  it('Given a shot flying left, then it faces left', () => {
    const p = { ...shot(0.5), from: { x: 200, y: 100 }, to: { x: 0, y: 100 }, x: 100 };
    expect(Math.abs(shotPose(p).angle)).toBeGreaterThan(Math.PI - 0.15);
  });

  it('Given the same shot sampled twice with no time passing, then the angle does not change', () => {
    expect(shotPose(shot(0.3)).angle).toBe(shotPose(shot(0.3)).angle);
  });

  it('Given the arc, then the shot is lifted most at mid-flight', () => {
    expect(shotPose(shot(0.5)).z).toBeGreaterThan(shotPose(shot(0.1)).z);
    expect(shotPose(shot(0.5)).y).toBeLessThan(100);
  });
});

describe('slow-motion time ramp', () => {
  it('Given a drop into slow motion, then the scale eases down over a few frames instead of snapping', () => {
    let s = 1;
    const seen: number[] = [];
    for (let i = 0; i < 30; i++) seen.push((s = approachScale(s, 0.25, 1 / 60)));
    expect(seen[0]).toBeLessThan(1);
    expect(seen[0]).toBeGreaterThan(0.6);
    expect(seen[29]).toBeCloseTo(0.25, 1);
    for (let i = 1; i < seen.length; i++) expect(seen[i]!).toBeLessThanOrEqual(seen[i - 1]!);
  });

  it('Given a pause, then time stops at once', () => {
    expect(approachScale(1, 0, 1 / 60)).toBe(0);
  });

  it('Given a long frame, then the ramp never overshoots', () => {
    expect(approachScale(1, 0.25, 2)).toBe(0.25);
    expect(approachScale(0.25, 1, 2)).toBe(1);
  });

  it('Given the scale, then the slow-motion look is full at 0.25 and gone at 1', () => {
    expect(slowMoMix(0.25)).toBeCloseTo(1);
    expect(slowMoMix(1)).toBe(0);
    expect(slowMoMix(2)).toBe(0);
    expect(slowMoMix(0.6)).toBeGreaterThan(0);
  });
});

describe('camera focus', () => {
  it('Given a target near the map edge, then the zoomed camera stays inside the map', () => {
    const f = cameraFocus({ x: 5, y: 5 }, 1.25, { w: 600, h: 800 });
    expect(f.x).toBeGreaterThanOrEqual(600 / 1.25 / 2);
    expect(f.y).toBeGreaterThanOrEqual(800 / 1.25 / 2);
  });

  it('Given no zoom, then the camera looks at the map centre', () => {
    expect(cameraFocus({ x: 5, y: 5 }, 1, { w: 600, h: 800 })).toEqual({ x: 300, y: 400 });
  });
});

describe('animation variants', () => {
  it('Given many draws, then a variant never plays twice in a row and every variant shows up', () => {
    let last = -1;
    const seen = new Set<number>();
    let r = 0.1;
    const rng = () => (r = (r * 9301 + 0.49297) % 1);
    for (let i = 0; i < 200; i++) {
      const v = nextVariant(3, last, rng);
      expect(v).not.toBe(last);
      seen.add(v);
      last = v;
    }
    expect(seen.size).toBe(3);
  });

  it('Given a single variant, then it is always used', () => {
    expect(nextVariant(1, 0)).toBe(0);
  });
});
