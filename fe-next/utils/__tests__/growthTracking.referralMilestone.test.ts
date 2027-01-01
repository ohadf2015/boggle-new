// @vitest-environment happy-dom
/**
 * The last link in the referral chain: friend clicks the link → claims the code
 * → plays their first game → the referrer actually gets paid.
 *
 * `POST /api/referral/milestone` grants that reward and had never been called by
 * anything (0 reward rows, ever). `markFirstGameActivation` runs in every game, so
 * it reports until the server answers that the milestone is settled.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const postMock = vi.fn();
vi.mock('@/utils/authFetch', () => ({
  postWithAuth: (...args: unknown[]) => postMock(...args),
}));

import { markFirstGameActivation } from '@/utils/growthTracking';
import posthog from '@/lib/analytics/lazyPosthog';
import { armActivationCapture } from '@/utils/activationGate';

const args = { won: false, score: 120, wordCount: 8, mode: 'classic' };

const answer = (success: boolean) => ({ ok: true, status: 200, json: async () => ({ success }) }) as Response;
const playGame = async () => {
  markFirstGameActivation(args);
  await vi.runAllTimersAsync();
};

describe('markFirstGameActivation → referral milestone', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    sessionStorage.clear();
    armActivationCapture();
    vi.spyOn(posthog, 'isLoaded').mockReturnValue(true);
    postMock.mockReset();
    postMock.mockResolvedValue(answer(true));
  });
  afterEach(() => { vi.useRealTimers(); });

  it('reports the first-game milestone so the referrer gets their reward', async () => {
    await playGame();

    expect(postMock).toHaveBeenCalledWith(
      '/api/referral/milestone',
      { milestone: 'first_game_played' },
      { requireSession: true },
    );
  });

  it('stops reporting on this device once the server has settled it', async () => {
    await playGame();
    await playGame();
    await playGame();

    expect(postMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['the game is not saved yet', () => postMock.mockResolvedValueOnce(answer(false))],
    ['nobody is signed in yet', () => postMock.mockResolvedValueOnce({ ok: false, status: 401 } as Response)],
    ['the report fails', () => postMock.mockRejectedValueOnce(new Error('offline'))],
  ])('reports again on the next game when %s', async (_why, first) => {
    first();
    await playGame();
    await playGame();
    await playGame();

    expect(postMock).toHaveBeenCalledTimes(2);
  });
});
