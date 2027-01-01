// @vitest-environment happy-dom
import { renderHook, waitFor } from '@testing-library/react';

const sync = vi.hoisted(() => vi.fn());
const auth = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock('@/lib/supabase', () => ({ syncCoinsToDatabase: sync }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => auth.current }));
const refreshCoins = vi.hoisted(() => vi.fn());
vi.mock('@/contexts/CoinContext', () => ({ useCoinContext: () => ({ refreshCoins }) }));
vi.mock('@/hooks/useWinStreak', () => ({ useWinStreak: () => ({ currentStreak: 0, bestStreak: 0, lastWinDate: null, recordWin: vi.fn() }) }));
vi.mock('@/hooks/useSaveCognitiveScore', () => ({ useSaveCognitiveScore: () => ({ saveCognitiveScore: vi.fn(async () => null) }) }));
vi.mock('@/hooks/useMpWinStreak', () => ({ useMpWinStreak: () => ({ recordWin: vi.fn(), recordLoss: vi.fn(), recordResult: vi.fn() }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGameCompletion: vi.fn(), trackStreakMilestone: vi.fn() }));
vi.mock('@/utils/ghostRivalSync', () => ({ syncGhostRivalScore: vi.fn(async () => undefined) }));
vi.mock('@/hooks/useDailyModeQuest', () => ({ markModePlayedLogic: vi.fn() }));

import { useResultsSideEffects } from '../useResultsSideEffects';
import { DAILY_COIN_LIMIT_ERROR } from '@/utils/coinManager';

const config = {
  currentPlayerData: { score: 300, allWords: [] },
  currentPlayerValidWords: [],
  isCurrentUserWinner: false,
  currentPlayerRank: 2,
  totalPlayers: 2,
  sortedScores: [{ score: 400 }, { score: 300 }],
  username: 'sam',
  gameCode: 'ROOM1',
  showWordFeedback: false,
  normalizeUsername: (n: string | undefined | null) => n ?? '',
};

describe('coins on the multiplayer results', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.stubGlobal('requestAnimationFrame', (run: () => void) => setTimeout(run, 0));
    vi.stubGlobal('cancelAnimationFrame', clearTimeout);
    auth.current = { user: { id: 'u1' }, isAuthenticated: true };
  });

  afterEach(() => vi.unstubAllGlobals());

  it('are the credited ones', async () => {
    sync.mockResolvedValue({ success: true, newBalance: 900 });
    const { result } = renderHook(() => useResultsSideEffects(config));
    await waitFor(() => expect(result.current.coinReward).not.toBeNull());
    expect(result.current.coinReward).toMatchObject({ awarded: sync.mock.calls[0][1], limitReached: false });
  });

  it('are none once the day\'s coins are used up', async () => {
    sync.mockResolvedValue({ success: false, error: DAILY_COIN_LIMIT_ERROR });
    const { result } = renderHook(() => useResultsSideEffects(config));
    await waitFor(() => expect(result.current.coinReward).toMatchObject({ awarded: 0, limitReached: true }));
  });

  it('are not shown when the claim failed', async () => {
    sync.mockResolvedValue({ success: false, error: 'Failed to sync coins' });
    const { result } = renderHook(() => useResultsSideEffects(config));
    await waitFor(() => expect(refreshCoins).toHaveBeenCalled());
    expect(result.current.coinReward).toBeNull();
  });

  it('still tease a guest without a claim', async () => {
    auth.current = { user: null, isAuthenticated: false };
    const { result } = renderHook(() => useResultsSideEffects(config));
    await waitFor(() => expect(result.current.coinReward?.awarded).toBeGreaterThan(0));
    expect(sync).not.toHaveBeenCalled();
  });
});
