// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ARRIVAL_FRESH_MS, dropWipe, holdWipe, leaveForWorld, takeWorldArrival } from '../arrival';

const note = { art: '/mascot/event/pirate.webp', bg: 'bg-neo-orange' };

describe('world arrival note', () => {
  beforeEach(() => sessionStorage.clear());

  it('hands the costume over once', () => {
    leaveForWorld(note, 1000);
    expect(takeWorldArrival(1500)).toEqual({ ...note, at: 1000 });
    expect(takeWorldArrival(1600)).toBeNull();
  });

  it('ignores a note older than the handoff window', () => {
    leaveForWorld(note, 1000);
    expect(takeWorldArrival(1000 + ARRIVAL_FRESH_MS + 1)).toBeNull();
  });

  it('refuses anything that is not a mascot sprite and a neo colour', () => {
    sessionStorage.setItem('lexiclash:world-arrival', JSON.stringify({ art: 'https://x.test/a.png', bg: 'bg-neo-orange', at: 1000 }));
    expect(takeWorldArrival(1001)).toBeNull();
    sessionStorage.setItem('lexiclash:world-arrival', JSON.stringify({ art: note.art, bg: 'x" onload="', at: 1000 }));
    expect(takeWorldArrival(1001)).toBeNull();
  });

  it('reads nothing when there is no note or it is garbage', () => {
    expect(takeWorldArrival()).toBeNull();
    sessionStorage.setItem('lexiclash:world-arrival', '{');
    expect(takeWorldArrival()).toBeNull();
  });

  it('accepts a holiday costume and refuses any other folder', () => {
    leaveForWorld({ art: '/holidays/m-hanukkah.webp', bg: 'bg-neo-holiday-blue' });
    expect(takeWorldArrival()?.art).toBe('/holidays/m-hanukkah.webp');
    leaveForWorld({ art: '/holidays/../x.webp', bg: 'bg-neo-holiday-blue' });
    expect(takeWorldArrival()).toBeNull();
  });

  it('holds one full-screen colour over the route change and drops it on arrival', () => {
    vi.useFakeTimers();
    holdWipe('bg-neo-orange');
    holdWipe('bg-neo-orange');
    const held = document.querySelectorAll('[data-world-wipe]');
    expect(held).toHaveLength(1);
    expect(held[0].className).toContain('bg-neo-orange');
    dropWipe();
    expect(document.querySelector('[data-world-wipe]')).toBeNull();
    holdWipe('bg-neo-orange');
    vi.advanceTimersByTime(5000);
    expect(document.querySelector('[data-world-wipe]')).toBeNull();
    vi.useRealTimers();
  });

  it('refuses a colour that is not a theme token', () => {
    holdWipe('x" onload="y');
    expect(document.querySelector('[data-world-wipe]')).toBeNull();
  });
});
