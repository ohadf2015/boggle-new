import { describe, expect, it } from 'vitest';
import { hostSeatHandsOver } from '../exitConfirmModel';

const host = { username: 'Ann', isHost: true };

describe('hostSeatHandsOver', () => {
  it('is true when another connected person is in the room', () => {
    expect(hostSeatHandsOver({ players: [host, { username: 'Ben' }], username: 'Ann', closesWithHost: false })).toBe(true);
  });

  it('is false when only bots or disconnected players remain, so the room closes', () => {
    const players = [host, { username: 'Bot', isBot: true }, { username: 'Ben', disconnected: true }];
    expect(hostSeatHandsOver({ players, username: 'Ann', closesWithHost: false })).toBe(false);
    expect(hostSeatHandsOver({ players: [host], username: 'Ann', closesWithHost: false })).toBe(false);
  });

  it('is false in a tournament or ranked room: the server closes it', () => {
    expect(hostSeatHandsOver({ players: [host, { username: 'Ben' }], username: 'Ann', closesWithHost: true })).toBe(false);
  });
});
