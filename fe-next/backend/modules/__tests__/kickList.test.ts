import { describe, it, expect } from 'vitest';
import { isKicked, rememberKick } from '../kickList';
import type { GameState } from '../gameState/types';

const room = (users: Record<string, object>) => ({ users } as unknown as GameState);

describe('kick list', () => {
  it('leaves a key alone while another seat holds it', () => {
    const game = room({ Ann: { authUserId: 'ann-1', guestTokenHash: 'device' } });
    rememberKick(game, { username: 'Sloth', guestTokenHash: 'device' });
    expect(isKicked(game, { username: 'Ann', authUserId: 'ann-1', guestTokenHash: 'device' })).toBe(false);
    expect(isKicked(game, { username: 'Sloth' })).toBe(true);
  });

  it('still covers the account of a kicked player who shared a device', () => {
    const game = room({ Sloth: { guestTokenHash: 'device' } });
    rememberKick(game, { username: 'Ann', authUserId: 'ann-1', guestTokenHash: 'device' });
    expect(isKicked(game, { username: 'New name', authUserId: 'ann-1' })).toBe(true);
  });

  it('covers a new name when nobody else holds the key', () => {
    const game = room({ Ben: { guestTokenHash: 'other' } });
    rememberKick(game, { username: 'Sloth', guestTokenHash: 'device' });
    expect(isKicked(game, { username: 'New name', guestTokenHash: 'device' })).toBe(true);
  });
});
