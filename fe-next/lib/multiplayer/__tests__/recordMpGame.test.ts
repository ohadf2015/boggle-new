// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

const track = vi.hoisted(() => vi.fn());
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: track }));
vi.mock('@/lib/auth/postGameCompleted', () => ({ markPostGameCompleted: vi.fn() }));

import { readMpSessionGames, recordMpGame } from '../mpSessionGames';

describe('recordMpGame', () => {
  beforeEach(() => {
    sessionStorage.clear();
    track.mockClear();
  });

  it('counts each finished game and reports it as mp_session_game, never game_completed', () => {
    recordMpGame('word-hunt');
    recordMpGame('classic');
    expect(readMpSessionGames()).toBe(2);
    expect(track.mock.calls.map(([name]) => name)).toEqual(['mp_session_game', 'mp_session_game']);
    expect(track.mock.calls[1][1]).toMatchObject({ mode: 'classic', gameMode: 'classic', isGuest: true, mpSessionGame: 2 });
  });
});
