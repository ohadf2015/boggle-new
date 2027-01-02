import { describe, expect, it } from 'vitest';
import { mpRoundKey, roomGroup } from '../roomGroup';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const codes = Array.from({ length: 20000 }, (_, i) => {
  let n = (i + 1) * 104729;
  return Array.from({ length: 6 }, () => {
    const ch = ALPHABET[n % 32];
    n = Math.floor(n / 32) + i;
    return ch;
  }).join('');
});

describe('roomGroup', () => {
  it('gives everyone in a room the same group, however the code was typed', () => {
    expect(roomGroup('abc234')).toBe(roomGroup('ABC234'));
    expect(roomGroup('ABC234')).toMatch(/^[0-9a-f]{3}$/);
  });

  it('cannot be turned back into a code: many codes share each group', () => {
    const groups = new Set(codes.map(roomGroup));
    expect(groups.size).toBeGreaterThan(3500);
    expect(groups.size).toBeLessThanOrEqual(4096);
  });

  it('is nothing without a room', () => {
    expect(roomGroup('')).toBeUndefined();
    expect(roomGroup(undefined)).toBeUndefined();
  });
});

describe('mpRoundKey', () => {
  it('uses the session the server gave the round', () => {
    expect(mpRoundKey({ gameSessionId: 42, gameCode: 'ABC234', round: 3 })).toBe('mp:42');
  });

  it('never holds the room code, and still tells two rounds of a room apart', () => {
    const first = mpRoundKey({ gameSessionId: 0, gameCode: 'ABC234', round: 1 });
    const second = mpRoundKey({ gameCode: 'ABC234', round: 2 });
    expect(first).toBe(`mp:${roomGroup('ABC234')}:1`);
    expect(second).not.toBe(first);
    expect(first).not.toContain('ABC234');
  });

  it('is nothing without a session or a room', () => {
    expect(mpRoundKey({})).toBeUndefined();
  });
});
