import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

const sync = vi.hoisted(() => vi.fn());
const toastError = vi.hoisted(() => vi.fn());
const earnedFx = vi.hoisted(() => vi.fn());

vi.mock('@/contexts/AuthContext', () => {
  const auth = { user: { id: 'u1' }, profile: { total_coins: 500 }, isAuthenticated: true, refreshProfile: async () => {} };
  return { useAuth: () => auth };
});
vi.mock('@/lib/supabase', () => ({
  syncCoinsToDatabase: sync,
  spendCoinsFromDatabase: vi.fn(),
  getProfile: async () => ({ data: { total_coins: 540 } }),
}));
vi.mock('@/utils/coinEarnedFx', () => ({ emitCoinEarned: earnedFx, emitCoinSpent: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: { error: toastError } }));

import { CoinProvider, useCoinContext } from '../CoinContext';
import { DAILY_AD_LIMIT_ERROR, DAILY_COIN_LIMIT_ERROR } from '@/utils/coinManager';

const wrapper = ({ children }: { children: ReactNode }) => <CoinProvider>{children}</CoinProvider>;
const game = (sessionId: string) => ({ sessionId, mode: 'singleplayer' as const, score: 300 });

describe('coins shown after a game', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  async function finish(sessionId: string) {
    const { result } = renderHook(() => useCoinContext(), { wrapper });
    let reward: Awaited<ReturnType<typeof result.current.awardGameCompletion>> = null;
    await act(async () => { reward = await result.current.awardGameCompletion(game(sessionId)); });
    return reward as Awaited<ReturnType<typeof result.current.awardGameCompletion>>;
  }

  it('are the credited ones', async () => {
    sync.mockResolvedValue({ success: true, newBalance: 540 });
    const reward = await finish('s1');
    expect(reward).toMatchObject({ awarded: sync.mock.calls[0][1], limitReached: false, newBalance: 540 });
    expect(earnedFx).toHaveBeenCalledTimes(1);
  });

  it('carry whether doubling them still pays', async () => {
    sync.mockResolvedValue({ success: true, newBalance: 540, canDouble: false });
    expect(await finish('s4')).toMatchObject({ canDouble: false });
  });

  it('are none, without an English error, once the day\'s ads are used up', async () => {
    sync.mockResolvedValue({ success: false, error: DAILY_AD_LIMIT_ERROR });
    const { result } = renderHook(() => useCoinContext(), { wrapper });
    await act(async () => {
      expect(await result.current.awardWatchedAd('admob')).toMatchObject({ awarded: 0, limitReached: true });
    });
    expect(toastError).not.toHaveBeenCalled();
  });

  it('are none, without an error, once the day\'s coins are used up', async () => {
    sync.mockResolvedValue({ success: false, error: DAILY_COIN_LIMIT_ERROR });
    expect(await finish('s2')).toMatchObject({ awarded: 0, limitReached: true });
    expect(earnedFx).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
  });

  it('are none when the claim failed', async () => {
    sync.mockResolvedValue({ success: false, error: 'Failed to sync coins' });
    expect(await finish('s3')).toBeNull();
    expect(toastError).toHaveBeenCalledTimes(1);
  });
});
