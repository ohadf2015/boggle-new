import { describe, expect, it } from 'vitest';
import { boardHeat, decideBoard3d, roomArm } from '../decide';

const base = { share: 'half' as const, gameCode: 'ABC123', eligible: true, weak: false, reduced: false, override: null };
const codes = Array.from({ length: 4000 }, (_, i) => (i * 7919 + 100000).toString(36).toUpperCase());

describe('roomArm', () => {
  it('gives everyone in a room the same arm, whatever the case of the code', () => {
    for (const c of codes.slice(0, 50)) expect(roomArm(c.toLowerCase(), 'half')).toBe(roomArm(c, 'half'));
  });
  it('puts about half the rooms in each arm', () => {
    const deep = codes.filter((c) => roomArm(c, 'half') === '3d').length / codes.length;
    expect(deep).toBeGreaterThan(0.46);
    expect(deep).toBeLessThan(0.54);
  });
  it('is off without the switch, and everywhere with "all"', () => {
    expect(roomArm('ABC123', 'off')).toBeNull();
    expect(codes.slice(0, 50).every((c) => roomArm(c, 'all') === '3d')).toBe(true);
    expect(roomArm('', 'half')).toBeNull();
  });
});

describe('decideBoard3d', () => {
  const deepRoom = codes.find((c) => roomArm(c, 'half') === '3d')!;
  const flatRoom = codes.find((c) => roomArm(c, 'half') === 'flat')!;
  it('shows the 3D board only in 3D rooms', () => {
    expect(decideBoard3d({ ...base, gameCode: deepRoom })).toEqual({ arm: '3d', shown: '3d', why: 'arm' });
    expect(decideBoard3d({ ...base, gameCode: flatRoom })).toEqual({ arm: 'flat', shown: 'flat', why: 'arm' });
  });
  it('keeps the flat board on weak phones and with reduced motion, and still records the room arm', () => {
    expect(decideBoard3d({ ...base, gameCode: deepRoom, weak: true })).toEqual({ arm: '3d', shown: 'flat', why: 'weak' });
    expect(decideBoard3d({ ...base, gameCode: deepRoom, reduced: true })).toEqual({ arm: '3d', shown: 'flat', why: 'motion' });
  });
  it('never touches a class round or another mode, override or not', () => {
    expect(decideBoard3d({ ...base, gameCode: deepRoom, eligible: false, override: true })).toEqual({ arm: null, shown: 'flat', why: 'mode' });
  });
  it('turns off everywhere when the switch is off', () => {
    expect(decideBoard3d({ ...base, gameCode: deepRoom, share: 'off' })).toEqual({ arm: null, shown: 'flat', why: 'off' });
  });
  it('lets a tester force either board, but never against reduced motion', () => {
    expect(decideBoard3d({ ...base, share: 'off', weak: true, override: true }).shown).toBe('3d');
    expect(decideBoard3d({ ...base, gameCode: deepRoom, override: false }).shown).toBe('flat');
    expect(decideBoard3d({ ...base, override: true, reduced: true }).shown).toBe('flat');
  });
});

it('heats the arena with the combo', () => {
  expect([0, 1, 2, 3, 4, 5, 6, 12].map(boardHeat)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
});
