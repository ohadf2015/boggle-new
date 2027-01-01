// Mock supabaseServer before importing the router
vi.mock('../../modules/supabaseServer', () => ({
  isSupabaseConfigured: vi.fn(() => true),
  getSupabase: vi.fn(() => ({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        order: vi.fn(() => ({
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
        })),
        eq: vi.fn(() => ({
          single: vi.fn().mockResolvedValue({ data: null, error: { code: 'PGRST116' } }),
        })),
        gte: vi.fn(() => ({
          order: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue({ data: [], error: null }),
          })),
        })),
      })),
    })),
  })),
}));

vi.mock('@/lib/seasons', () => ({
  getSeasonRewards: () => ({
    coins: 500,
    badges: [{ id: 'gold-season-1', name: 'Gold Season 1' }],
    exclusives: [],
  }),
}));

const session = vi.hoisted(() => ({ ok: true }));
vi.mock('../../routes/dailyChallenge/resolveDailyPlayer', () => ({ resolveDailyPlayer: async () => session }));

import { vi } from 'vitest';
import { appRouter } from '../../trpc/root';
import { getSupabase } from '../../modules/supabaseServer';

describe('tRPC leaderboard router', () => {
  const caller = appRouter.createCaller({ req: {} as any, res: {} as any });

  beforeEach(() => {
    vi.clearAllMocks();
    session.ok = true;
  });

  it('claimSeasonRewards needs the session of the player it credits', async () => {
    session.ok = false;
    const rpc = vi.fn();
    (getSupabase as any).mockReturnValue({ rpc });
    await expect(
      caller.leaderboard.claimSeasonRewards({ seasonId: 1, playerId: '11111111-1111-4111-8111-111111111111' }),
    ).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect(rpc).not.toHaveBeenCalled();
  });

  it('claimSeasonRewards calls the Postgres RPC and returns rewards on success', async () => {
    const rpcSpy = vi.fn().mockResolvedValue({ data: true, error: null });
    const archiveChain = {
      select: () => archiveChain,
      eq: () => archiveChain,
      maybeSingle: () => Promise.resolve({ data: { peak_tier: 'Gold' }, error: null }),
    };
    (getSupabase as any).mockReturnValue({
      rpc: rpcSpy,
      from: () => archiveChain,
    });

    const result = await caller.leaderboard.claimSeasonRewards({
      seasonId: 1,
      playerId: '11111111-1111-4111-8111-111111111111',
    });

    expect(rpcSpy).toHaveBeenCalledWith('claim_season_rewards', {
      p_player_id: '11111111-1111-4111-8111-111111111111',
      p_season_id: 1,
      p_coins: 500,
      p_badges: ['gold-season-1'],
    });
    expect(result.success).toBe(true);
    expect(result.alreadyClaimed).toBe(false);
    expect(result.rewards.coins).toBe(500);
  });

  it('claimSeasonRewards returns alreadyClaimed when RPC returns FALSE', async () => {
    const rpcSpy = vi.fn().mockResolvedValue({ data: false, error: null });
    const archiveChain = {
      select: () => archiveChain,
      eq: () => archiveChain,
      maybeSingle: () => Promise.resolve({ data: { peak_tier: 'Gold' }, error: null }),
    };
    (getSupabase as any).mockReturnValue({
      rpc: rpcSpy,
      from: () => archiveChain,
    });

    const result = await caller.leaderboard.claimSeasonRewards({
      seasonId: 1,
      playerId: '11111111-1111-4111-8111-111111111111',
    });

    expect(result.success).toBe(false);
    expect(result.alreadyClaimed).toBe(true);
  });
});
