// @vitest-environment happy-dom
/**
 * Tests for useDailyMissions hook
 */

import { vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

// Mock supabase — must use inline factory to avoid hoisting issues
const { mockSingle } = vi.hoisted(() => {
  const mockSingle = vi.fn();
  return { mockSingle };
});
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: (...args: unknown[]) => mockSingle(...args),
          }),
        }),
      }),
    }),
  },
}));

// Controllable pathname so we can simulate in-app navigation after a game.
const { pathnameRef } = vi.hoisted(() => ({ pathnameRef: { current: '/multiplayer' } }));
vi.mock('next/navigation', () => ({
  usePathname: () => pathnameRef.current,
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-123' } }),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string) => key,
    language: 'en',
    dir: 'ltr',
  }),
}));

vi.mock('@/components/quests/QuestCompletionToast', () => ({
  showQuestCompletionToast: vi.fn(),
}));

vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => ({ playQuestCompleteSound: vi.fn() }),
}));

vi.mock('@/hooks/useInterstitialAd', () => ({
  useInterstitialAd: () => ({
    showInterstitial: vi.fn().mockResolvedValue(undefined),
  }),
}));

// Fix rotation to specific quest IDs for all tests
vi.mock('@/shared/dailyQuestPool', async () => {
  const actual = await vi.importActual<typeof import('@/shared/dailyQuestPool')>('@/shared/dailyQuestPool');
  return {
    ...actual,
    getDailyQuests: vi.fn().mockReturnValue([
      {
        id: 'long_word_6',
        type: 'longWord',
        target: 6,
        family: 'skill',
        titleKey: 'quests.daily.long_word_6.title',
        descKey: 'quests.daily.long_word_6.desc',
        href: '/daily',
        icon: '📏',
      },
      {
        id: 'mp_win',
        type: 'mpWin',
        target: 1,
        family: 'pvp',
        titleKey: 'quests.daily.mp_win.title',
        descKey: 'quests.daily.mp_win.desc',
        href: '/multiplayer',
        icon: '👑',
      },
      {
        id: 'play_brain',
        type: 'playMode',
        target: 1,
        family: 'discovery',
        titleKey: 'quests.daily.play_brain.title',
        descKey: 'quests.daily.play_brain.desc',
        href: '/brain',
        icon: '🧠',
        mode: 'brain',
      },
    ]),
  };
});

const { mockAddCoins } = vi.hoisted(() => ({ mockAddCoins: vi.fn() }));
vi.mock('@/utils/coinManager', async () => {
  const actual = await vi.importActual<typeof import('@/utils/coinManager')>('@/utils/coinManager');
  return { ...actual, addCoins: mockAddCoins };
});

import { useDailyMissions } from '../useDailyMissions';
import { showQuestCompletionToast } from '@/components/quests/QuestCompletionToast';
import { GRAND_SLAM_BONUS } from '@/utils/coinManager';
import { requestQuestCheck } from '@/lib/quests/questCheck';

beforeEach(() => {
  vi.clearAllMocks();
  pathnameRef.current = '/multiplayer';
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ newlyCelebrated: true }),
  }) as unknown as typeof fetch;
});

// Only the celebrate POSTs: analytics beacons from the app (session_start, quest_completed) can land
// on the same fetch spy late, from a test that ran before, on a busy CI runner.
const celebrateCalls = () =>
  (global.fetch as ReturnType<typeof vi.fn>).mock.calls.filter((c) => String(c[0]).includes('/api/daily-missions/celebrate'));

const EMPTY_DATA = {
  word_hunt_completed: false,
  adventure_completed: false,
  community_completed: false,
  grand_slam_claimed: false,
};

const FULL_DATA = {
  word_hunt_completed: true,
  adventure_completed: true,
  community_completed: true,
  grand_slam_claimed: false,
};

describe('useDailyMissions', () => {
  it('returns loading true initially then resolves', async () => {
    mockSingle.mockResolvedValueOnce({ data: EMPTY_DATA, error: null });

    const { result } = renderHook(() => useDailyMissions());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.missions).toHaveLength(3);
    expect(result.current.completedCount).toBe(0);
    expect(result.current.isGrandSlam).toBe(false);
  });

  it('calculates completedCount and isGrandSlam correctly', async () => {
    mockSingle.mockResolvedValueOnce({ data: FULL_DATA, error: null });

    const { result } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.completedCount).toBe(3);
    expect(result.current.isGrandSlam).toBe(true);
    expect(result.current.grandSlamClaimed).toBe(false);
  });

  it('handles no row (PGRST116) gracefully', async () => {
    mockSingle.mockResolvedValueOnce({
      data: null,
      error: { code: 'PGRST116', message: 'No rows' },
    });

    const { result } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.completedCount).toBe(0);
    expect(result.current.missions.every(m => !m.completed)).toBe(true);
  });

  it('provides correct hrefs for each mission', async () => {
    mockSingle.mockResolvedValueOnce({ data: EMPTY_DATA, error: null });

    const { result } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Mocked quests: [long_word_6, mp_win, play_brain] → hrefs from each quest
    const hrefs = result.current.missions.map(m => m.href);
    expect(hrefs).toEqual(['/daily', '/multiplayer', '/brain']);
  });

  it('passes new daily-mode quest types and hrefs through to missions', async () => {
    const pool = await import('@/shared/dailyQuestPool');
    const original = vi.mocked(pool.getDailyQuests).getMockImplementation();
    const originalReturn = pool.getDailyQuests();
    vi.mocked(pool.getDailyQuests).mockReturnValue([
      { id: 'tower_climb_25', type: 'towerMetres', target: 25, family: 'skill',
        titleKey: 'quests.daily.tower_climb_25.title', descKey: 'quests.daily.tower_climb_25.desc',
        href: '/word-tower/daily', icon: '🏗️' },
      { id: 'connections_solve_3', type: 'puzzlesSolved', target: 3, family: 'skill',
        titleKey: 'quests.daily.connections_solve_3.title', descKey: 'quests.daily.connections_solve_3.desc',
        href: '/connections/daily', icon: '🧩' },
      { id: 'long_word_6', type: 'longWord', target: 6, family: 'skill',
        titleKey: 'quests.daily.long_word_6.title', descKey: 'quests.daily.long_word_6.desc',
        href: '/daily', icon: '📏' },
    ] as never);
    mockSingle.mockResolvedValueOnce({ data: EMPTY_DATA, error: null });

    try {
      const { result } = renderHook(() => useDailyMissions());
      await waitFor(() => expect(result.current.loading).toBe(false));

      expect(result.current.missions.map(m => [m.type, m.href])).toEqual([
        ['towerMetres', '/word-tower/daily'],
        ['puzzlesSolved', '/connections/daily'],
        ['longWord', '/daily'],
      ]);
    } finally {
      if (original) vi.mocked(pool.getDailyQuests).mockImplementation(original);
      else vi.mocked(pool.getDailyQuests).mockReturnValue(originalReturn);
    }
  });

  it('sets grandSlamClaimed from DB data', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...FULL_DATA, grand_slam_claimed: true },
      error: null,
    });

    const { result } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.grandSlamClaimed).toBe(true);
  });

  it('shows Grand Slam toast when all 3 missions complete', async () => {
    mockSingle.mockResolvedValueOnce({
      data: {
        ...FULL_DATA,
        word_hunt_celebrated: true,
        adventure_celebrated: true,
        community_celebrated: true,
      },
      error: null,
    });

    renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(showQuestCompletionToast).toHaveBeenCalledWith(
        expect.objectContaining({
          isGrandSlam: true,
          xpReward: 500,
          // Coins ARE granted server-side (GRAND_SLAM_COIN_REWARD=200); the toast
          // must surface the amount so the reward doesn't feel invisible.
          goldReward: 200,
        }),
      );
    });
  });

  it('shows Grand Slam toast (XP is server-granted, not client-side)', async () => {
    // Grand Slam coin grant is server-side via checkAndClaimGrandSlam RPC.
    // This test verifies the toast still fires for UX, but NOT the client-side coin grant.
    mockSingle.mockResolvedValueOnce({
      data: {
        ...FULL_DATA,
        word_hunt_celebrated: true,
        adventure_celebrated: true,
        community_celebrated: true,
      },
      error: null,
    });

    renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(showQuestCompletionToast).toHaveBeenCalledWith(
        expect.objectContaining({
          isGrandSlam: true,
          xpReward: 500,
        }),
      );
    });
    // Should NOT call addCoins (coins are server-granted)
    expect(mockAddCoins).not.toHaveBeenCalled();
  });

  it('does NOT show Grand Slam toast when missions are incomplete', async () => {
    mockSingle.mockResolvedValueOnce({ data: EMPTY_DATA, error: null });

    renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(showQuestCompletionToast).not.toHaveBeenCalled();
    });
  });

  it('does NOT fire per-quest toast on initial mount (pre-existing completions)', async () => {
    // One mission already completed at mount — this is the initial state, not a transition.
    mockSingle.mockResolvedValueOnce({
      data: {
        ...EMPTY_DATA,
        word_hunt_completed: true,
        word_hunt_celebrated: true,
      },
      error: null,
    });

    const { result } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Should not celebrate a mission that was already celebrated server-side.
    expect(showQuestCompletionToast).not.toHaveBeenCalled();
  });

  it('refetches and toasts after in-app navigation (post-game route change)', async () => {
    // Reproduces the real flow: a classic game completes a skill quest
    // server-side (fire-and-forget), the player navigates back in-app WITHOUT
    // backgrounding the tab. The persistent hook must refetch on route change
    // and fire the toast — otherwise it never re-reads the row this session.
    mockSingle
      .mockResolvedValueOnce({ data: EMPTY_DATA, error: null })
      .mockResolvedValue({
        data: { ...EMPTY_DATA, word_hunt_completed: true },
        error: null,
      });

    const { rerender } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(showQuestCompletionToast).not.toHaveBeenCalled();
    });

    // Player leaves the game route → returns to a hub route.
    pathnameRef.current = '/';
    rerender();

    await waitFor(() => {
      expect(showQuestCompletionToast).toHaveBeenCalledWith(
        expect.objectContaining({
          questName: 'quests.daily.long_word_6.title',
          xpReward: 100,
        }),
      );
    });
  });

  it('given a game just ended on the same screen, when a quest check is requested, then the toast fires with no navigation', async () => {
    mockSingle
      .mockResolvedValueOnce({ data: EMPTY_DATA, error: null })
      .mockResolvedValue({ data: { ...EMPTY_DATA, word_hunt_completed: true }, error: null });

    const { result, unmount } = renderHook(() => useDailyMissions());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(showQuestCompletionToast).not.toHaveBeenCalled();

    requestQuestCheck();

    await waitFor(() => {
      expect(showQuestCompletionToast).toHaveBeenCalledWith(
        expect.objectContaining({ questName: 'quests.daily.long_word_6.title', xpReward: 100 }),
      );
    });
    unmount();
  });

  it('fires per-quest toast when a mission transitions false → true after refetch', async () => {
    // First fetch: all incomplete. Second fetch (after visibility change): wordHunt done.
    mockSingle
      .mockResolvedValueOnce({ data: EMPTY_DATA, error: null })
      .mockResolvedValueOnce({
        data: { ...EMPTY_DATA, word_hunt_completed: true },
        error: null,
      });

    const { result } = renderHook(() => useDailyMissions());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(showQuestCompletionToast).not.toHaveBeenCalled();

    // Simulate user returning to tab after finishing Word Hunt.
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      // Mocked quests: slot 0 = long_word_6 → toast with quest titleKey
      expect(showQuestCompletionToast).toHaveBeenCalledWith(
        expect.objectContaining({
          questName: 'quests.daily.long_word_6.title',
          xpReward: 100,
        }),
      );
    });
  });
});

describe('useDailyMissions — celebrate flow only fires for truly complete missions', () => {
  it('never POSTs /celebrate nor toasts when no mission is complete', async () => {
    mockSingle.mockResolvedValueOnce({ data: EMPTY_DATA, error: null });

    const { result } = renderHook(() => useDailyMissions());
    await waitFor(() => expect(result.current.loading).toBe(false));
    // let any pending effects / dynamic imports flush
    await new Promise(r => setTimeout(r, 0));

    expect(celebrateCalls()).toHaveLength(0);
    expect(showQuestCompletionToast).not.toHaveBeenCalled();
  });

  it('celebrates only the completed slot, not its incomplete siblings', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...EMPTY_DATA, adventure_completed: true },
      error: null,
    });

    const { result } = renderHook(() => useDailyMissions());
    await waitFor(() => expect(showQuestCompletionToast).toHaveBeenCalledTimes(1));

    const bodies = celebrateCalls().map(c => JSON.parse(c[1].body).key);
    expect(bodies).toEqual(['adventure']);
    expect(result.current.isGrandSlam).toBe(false);
  });

  it('does not fire the Grand Slam celebration with 2 of 3 complete', async () => {
    mockSingle.mockResolvedValueOnce({
      data: { ...EMPTY_DATA, word_hunt_completed: true, adventure_completed: true },
      error: null,
    });

    const { result } = renderHook(() => useDailyMissions());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await waitFor(() => expect(celebrateCalls()).toHaveLength(2));
    await new Promise(r => setTimeout(r, 0));

    const keys = celebrateCalls().map(c => JSON.parse(c[1].body).key);
    expect(keys).not.toContain('grand_slam');
    expect(showQuestCompletionToast).not.toHaveBeenCalledWith(expect.objectContaining({ isGrandSlam: true }));
  });
});
