import { describe, expect, it } from 'vitest';
import { nextSky } from '../biomes';

describe('nextSky', () => {
  it('names the next sky, the floors left and the progress through this one', () => {
    expect(nextSky(0)).toEqual({ id: 'sunset', left: 3, progress: 0 });
    expect(nextSky(4)).toMatchObject({ id: 'clouds', left: 2 });
    expect(nextSky(4)!.progress).toBeCloseTo(1 / 3);
  });

  it('has nothing left to chase in the last sky', () => {
    expect(nextSky(28)).toBeNull();
    expect(nextSky(60)).toBeNull();
  });
});
