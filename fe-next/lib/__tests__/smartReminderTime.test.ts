import { describe, it, expect } from 'vitest';
import { addMinutesWrap, inWindow } from '../smartReminderTime';

describe('addMinutesWrap', () => {
  it('wraps forward across midnight', () => {
    expect(addMinutesWrap(1430, 30)).toBe(20);
  });

  it('wraps backward below 0', () => {
    expect(addMinutesWrap(0, -30)).toBe(1410);
  });

  it('does not wrap when in range', () => {
    expect(addMinutesWrap(720, 60)).toBe(780);
  });

  it('handles deltas larger than a full day', () => {
    expect(addMinutesWrap(0, 1440)).toBe(0);
    expect(addMinutesWrap(60, 2880)).toBe(60);
  });
});

describe('inWindow', () => {
  it('start is inclusive', () => {
    expect(inWindow(720, 720, 60)).toBe(true);
  });

  it('end is exclusive', () => {
    expect(inWindow(780, 720, 60)).toBe(false);
  });

  it('mid-window true', () => {
    expect(inWindow(750, 720, 60)).toBe(true);
  });

  it('before start false', () => {
    expect(inWindow(719, 720, 60)).toBe(false);
  });

  it('window wraps across midnight: target 23:30, window 60min covers 23:30..00:30', () => {
    expect(inWindow(1410, 1410, 60)).toBe(true); // 23:30
    expect(inWindow(1430, 1410, 60)).toBe(true); // 23:50
    expect(inWindow(10, 1410, 60)).toBe(true); // 00:10
    expect(inWindow(29, 1410, 60)).toBe(true); // 00:29
    expect(inWindow(30, 1410, 60)).toBe(false); // 00:30 = exclusive end
    expect(inWindow(1409, 1410, 60)).toBe(false); // 23:29 — before start
  });
});
