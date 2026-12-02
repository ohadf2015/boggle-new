import { describe, it, expect } from 'vitest';
import type { GameUser } from '@/shared/types/game';
import { getPlayersReadyCount, type ReadyStateGameBase } from '../readyStateManager.js';

const user = (extra: Partial<GameUser> = {}): GameUser => ({ username: 'x', socketId: 's', ...extra }) as GameUser;

function game(users: Record<string, GameUser>, ready: string[]): ReadyStateGameBase {
  return { users, playersReadyForNextGame: Object.fromEntries(ready.map((n) => [n, true])) };
}

describe('getPlayersReadyCount', () => {
  it('counts connected students who confirmed ready', () => {
    const g = game({ host: user({ isHost: true }), a: user(), b: user() }, ['a']);
    expect(getPlayersReadyCount(g)).toEqual({ readyCount: 1, totalPlayers: 2, readyUsernames: ['a'] });
  });

  // Given 8 connected students, 7 ready and 1 not, when a READY student's phone drops,
  // the stale mark must not make 7/7 fire "everyone is ready" while a connected student is not.
  it('does not count a ready student whose phone dropped, so readyCount cannot reach total early', () => {
    const g = game(
      { host: user({ isHost: true }), a: user(), b: user({ disconnected: true }), c: user() },
      ['a', 'b'],
    );
    const result = getPlayersReadyCount(g)!;
    expect(result.totalPlayers).toBe(2);
    expect(result.readyCount).toBe(1);
    expect(result.readyUsernames).toEqual(['a']);
  });

  it('ignores ready marks of students who already left the room', () => {
    const g = game({ host: user({ isHost: true }), a: user() }, ['a', 'gone']);
    const result = getPlayersReadyCount(g)!;
    expect(result.readyCount).toBe(1);
    expect(result.readyUsernames).toEqual(['a']);
  });

  it('keeps the mark for a student who reconnects', () => {
    const users = { host: user({ isHost: true }), a: user({ disconnected: true }) };
    const g = game(users, ['a']);
    expect(getPlayersReadyCount(g)!.readyCount).toBe(0);
    users.a = user();
    expect(getPlayersReadyCount(g)!.readyCount).toBe(1);
  });

  it('never counts bots or the host toward ready', () => {
    const g = game({ host: user({ isHost: true }), bot: user({ isBot: true }), a: user() }, ['host', 'bot', 'a']);
    const result = getPlayersReadyCount(g)!;
    expect(result.readyCount).toBe(1);
    expect(result.totalPlayers).toBe(1);
  });
});
