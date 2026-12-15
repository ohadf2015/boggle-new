import { describe, it, expect } from 'vitest';
import { leaderboardToWheelRivals } from '../mpWheelRivals';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';

const FACE = resolveAvatarConfig(null, 'bob');

const board = [
  { username: 'alice', score: 30 },
  { username: 'bob', score: 42, avatar: { customAvatar: FACE } },
  { username: 'cy', score: 0 },
  { username: 'dee', score: 12 },
];

describe('leaderboardToWheelRivals', () => {
  it('turns the room board into the wheel rivals, lowest first, without me', () => {
    const rivals = leaderboardToWheelRivals(board, 'alice', false);
    expect(rivals.map(r => r.name)).toEqual(['cy', 'dee', 'bob']);
    expect(rivals[2]).toMatchObject({ score: 42, playerId: 'bob', customAvatar: FACE });
  });

  it('hides every opponent score while the fog is on', () => {
    expect(leaderboardToWheelRivals(board, 'alice', true)).toEqual([]);
  });

  it('copes with an empty or missing board', () => {
    expect(leaderboardToWheelRivals(undefined, 'alice', false)).toEqual([]);
  });
});
