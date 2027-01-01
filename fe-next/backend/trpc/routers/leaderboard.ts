import { z } from 'zod';
import { router, loggedProcedure } from '../trpc';
import { resolveDailyPlayer } from '../../routes/dailyChallenge/resolveDailyPlayer';
import { TRPCError } from '@trpc/server';
import logger from '../../utils/logger';
import { getSeasonRewards } from '@/lib/seasons';

import { getSupabase, isSupabaseConfigured } from '../../modules/supabaseServer';

export const leaderboardRouter = router({
  claimSeasonRewards: loggedProcedure
    .input(z.object({
      seasonId: z.number().int().positive(),
      playerId: z.string().uuid(),
    }))
    .mutation(async ({ input, ctx }) => {
      const player = await resolveDailyPlayer(ctx.req, input.playerId);
      if (!player.ok) throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Unauthorized' });

      const supabase = getSupabase();
      if (!supabase) {
        throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Database unavailable' });
      }

      // Look up player's archived peak tier for that season
      const { data: archived, error: archiveError } = await supabase
        .from('season_leaderboards')
        .select('peak_tier')
        .eq('season_id', input.seasonId)
        .eq('player_id', input.playerId)
        .maybeSingle();

      const tier = archived?.peak_tier ?? 'Bronze';
      const rewards = getSeasonRewards(tier, input.seasonId);
      const badgeIds = rewards.badges.map((b: { id: string }) => b.id);

      const { data, error } = await supabase.rpc('claim_season_rewards', {
        p_player_id: input.playerId,
        p_season_id: input.seasonId,
        p_coins: rewards.coins,
        p_badges: badgeIds,
      });

      if (error) {
        if (archiveError) {
          logger.warn('TRPC', 'Season archive lookup failed; proceeding with default tier', {
            error: archiveError.message,
          });
        }
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Reward claim failed: ${error.message}`,
        });
      }

      const claimedNow = data === true;
      return {
        success: claimedNow,
        alreadyClaimed: !claimedNow,
        rewards,
        tier,
      };
    }),

  getSeasonHistory: loggedProcedure
    .input(z.object({ playerId: z.string().uuid() }))
    .query(async ({ input }) => {
      const supabase = getSupabase();
      if (!supabase) {
        throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Database unavailable' });
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('season_peak_tier')
        .eq('id', input.playerId)
        .single();

      if (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Season history fetch failed: ${error.message}`,
        });
      }

      const peakTiers = Array.isArray(data?.season_peak_tier)
        ? (data.season_peak_tier as Array<{
            seasonId: number;
            tier: string;
            rankPosition?: number;
            claimedAt: string | null;
          }>)
        : [];

      return { data: peakTiers };
    }),

  getSeasonRecap: loggedProcedure
    .input(z.object({
      playerId: z.string().uuid(),
      seasonId: z.number().int().positive(),
    }))
    .query(async ({ input }) => {
      const supabase = getSupabase();
      if (!supabase) {
        throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Database unavailable' });
      }

      const { data, error } = await supabase
        .from('season_leaderboards')
        .select('total_score, games_played, games_won, ranked_mmr, rank_position, peak_tier')
        .eq('season_id', input.seasonId)
        .eq('player_id', input.playerId)
        .maybeSingle();

      if (error) {
        logger.warn('TRPC', 'getSeasonRecap fetch error', { error: error.message });
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Recap fetch failed: ${error.message}`,
        });
      }

      if (!data) {
        return { data: null };
      }

      return {
        data: {
          totalScore: data.total_score ?? 0,
          gamesPlayed: data.games_played ?? 0,
          gamesWon: data.games_won ?? 0,
          rankedMmr: data.ranked_mmr ?? 0,
          rankPosition: data.rank_position ?? null,
          peakTier: data.peak_tier ?? 'Bronze',
        },
      };
    }),

  getCurrentSeasonRank: loggedProcedure
    .input(z.object({ playerId: z.string().uuid() }))
    .query(async ({ input }) => {
      if (!isSupabaseConfigured()) {
        throw new TRPCError({ code: 'PRECONDITION_FAILED', message: 'Leaderboard service not available' });
      }
      const supabase = getSupabase();
      if (!supabase) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });
      }
      const { data, error } = await supabase
        .rpc('get_user_current_season_rank', { p_player_id: input.playerId });
      if (error) {
        logger.warn('TRPC', 'getCurrentSeasonRank RPC error', { error: error.message });
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: `RPC error: ${error.message}` });
      }
      const row = data?.[0];
      if (!row) return { data: null };
      return {
        data: {
          rankPosition: row.rank_position as number,
          totalScore: row.total_score as number,
          gamesPlayed: row.games_played as number,
          seasonId: row.season_id as number,
          totalPlayers: row.total_players as number,
          tierId: row.tier_id as string,
        },
      };
    }),
});
