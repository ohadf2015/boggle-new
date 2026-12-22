import { describe, expect, it, vi } from 'vitest';
import { patchHowlerUnloadWithoutClock } from '../audioLoader';

function fakeHowler(unload: () => unknown) {
  return {
    unload,
    _setup: vi.fn(),
    _muted: false,
    _volume: 0.8,
    ctx: { destination: 'speakers' },
    masterGain: { gain: { value: 1 }, connect: vi.fn() },
  };
}

describe('patchHowlerUnloadWithoutClock', () => {
  it('finishes the rebuild when the new context has no clock yet', () => {
    const howler = fakeHowler(() => {
      throw new TypeError('The provided value is non-finite');
    });
    patchHowlerUnloadWithoutClock(howler);
    expect(howler.unload()).toBe(howler);
    expect(howler.masterGain.gain.value).toBe(0.8);
    expect(howler.masterGain.connect).toHaveBeenCalledWith('speakers');
    expect(howler._setup).toHaveBeenCalledOnce();
  });

  it('keeps a muted player muted', () => {
    const howler = fakeHowler(() => {
      throw new TypeError('The provided value is non-finite');
    });
    howler._muted = true;
    patchHowlerUnloadWithoutClock(howler);
    howler.unload();
    expect(howler.masterGain.gain.value).toBe(0);
  });

  it('leaves a normal rebuild and other errors alone', () => {
    const fine = fakeHowler(() => 'done');
    patchHowlerUnloadWithoutClock(fine);
    expect(fine.unload()).toBe('done');
    expect(fine._setup).not.toHaveBeenCalled();

    const broken = fakeHowler(() => {
      throw new Error('something else');
    });
    patchHowlerUnloadWithoutClock(broken);
    expect(() => broken.unload()).toThrow('something else');
  });
});
