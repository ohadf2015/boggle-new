import { describe, expect, it } from 'vitest';
import { QUEST_EASE, QUEST_FLIGHT_MS, flightKeyframes } from '../questMotion';

const rect = (x: number, y: number, w: number, h = w) => ({ left: x, top: y, width: w, height: h });

describe('flightKeyframes', () => {
  it('flies a tile from its pool spot into the slot, centre to centre, scaled from the tile size', () => {
    const kf = flightKeyframes(rect(100, 400, 60), rect(20, 200, 40, 44), false);
    expect(kf).toEqual([{ transform: 'translate(90px, 208px) scale(1.5, 1.364)' }, { transform: 'none' }]);
  });

  it('mirrors for right-to-left because it reads real positions', () => {
    const kf = flightKeyframes(rect(20, 400, 60), rect(300, 200, 60), false);
    expect(kf[0].transform).toBe('translate(-280px, 200px) scale(1, 1)');
  });

  it('with reduced motion only fades in place (no movement)', () => {
    expect(flightKeyframes(rect(100, 400, 60), rect(20, 200, 40), true)).toEqual([{ opacity: 0 }, { opacity: 1 }]);
  });

  it('is short and eased out', () => {
    expect(QUEST_FLIGHT_MS).toBeLessThanOrEqual(200);
    expect(QUEST_EASE).toBe('cubic-bezier(0.23, 1, 0.32, 1)');
  });
});
