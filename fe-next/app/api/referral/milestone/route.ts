import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { captureApiError } from '@/utils/sentry';

/** What the referrer gets, and how many games the friend must really have played for it. */
const MILESTONES: Record<string, { games: number; xp: number; coins: number; description: string }> = {
  first_game_played: { games: 1, xp: 50, coins: 5, description: 'Your friend played their first game' },
  five_games_played: { games: 5, xp: 100, coins: 10, description: 'Your friend played 5 games' },
  ten_games_played: { games: 10, xp: 200, coins: 20, description: 'Your friend played 10 games' },
};

async function payReferrer(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  { referrerId, referralId, userId, name, reward }:
    { referrerId: string; referralId: string; userId: string; name: string; reward: (typeof MILESTONES)[string] },
) {
  // Grant reward XP to referrer
  const { error: xpError } = await admin.rpc('increment_profile_xp', {
    p_player_id: referrerId,
    p_xp_amount: reward.xp,
  });

  if (xpError) {
    console.error('Error granting milestone XP:', xpError);
    captureApiError(new Error(xpError.message), '/api/referral/milestone', {
      method: 'POST',
      userId,
      statusCode: 500,
    });
    // Try direct update if RPC fails
    const { data: fallbackProfile } = await admin
      .from('profiles')
      .select('referral_reward_xp, total_xp')
      .eq('id', referrerId)
      .single();

    const { error: fallbackError } = await admin
      .from('profiles')
      .update({
        total_xp: (fallbackProfile?.total_xp || 0) + reward.xp,
        referral_reward_xp: (fallbackProfile?.referral_reward_xp || 0) + reward.xp,
      })
      .eq('id', referrerId);

    if (fallbackError) {
      console.error('Fallback XP update also failed:', fallbackError);
    }
  }

  // Grant reward coins to referrer via atomic sync_coins RPC
  const { error: coinError } = await admin.rpc('sync_coins', {
    p_user_id: referrerId,
    p_amount: reward.coins,
    p_reason: `referral_milestone_${name}`,
    p_metadata: { referred_user_id: userId, milestone: name },
  });

  if (coinError) {
    console.error('Error granting milestone coins:', coinError);
    captureApiError(new Error(coinError.message), '/api/referral/milestone', {
      method: 'POST',
      userId,
      statusCode: 500,
    });
  }

  // Record the reward
  const { error: rewardError } = await admin.from('referral_rewards').insert({
    player_id: referrerId,
    referral_id: referralId,
    reward_type: `milestone_${name}`,
    reward_description: reward.description,
    xp_amount: reward.xp,
    coin_amount: reward.coins,
    metadata: {
      referred_user_id: userId,
      milestone: name,
    },
  });

  if (rewardError) {
    console.error('Error recording referral reward:', rewardError);
    captureApiError(new Error(rewardError.message), '/api/referral/milestone', {
      method: 'POST',
      userId,
      statusCode: 500,
    });
  }
}

/**
 * POST /api/referral/milestone
 * Track milestone events for referred users and grant rewards to referrers
 * Called when a referred user completes important actions (first game, etc.)
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { milestone } = body;

    if (!Object.keys(MILESTONES).includes(milestone)) {
      return NextResponse.json({ error: 'Invalid milestone' }, { status: 400 });
    }

    // Every reward below lands on the REFERRER's rows, and a request-scoped
    // client cannot touch them: `profiles` is own-row-only and `referrals` UPDATE
    // is policy `false`. So this handler was a silent no-op — 0 reward rows have
    // ever been written. What bounds the elevated client is that the caller can
    // only ever pay the referrer their OWN profile already names
    // (`profile.referred_by`, read below), never an arbitrary player.
    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json({ error: 'Referral service unavailable' }, { status: 503 });
    }

    // Check if this user was referred
    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('referred_by, total_games')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      captureApiError(new Error(profileError.message), '/api/referral/milestone', {
        method: 'POST',
        userId: user.id,
        statusCode: 500,
      });
      return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
    }

    if (!profile.referred_by) {
      // User wasn't referred, no milestone to track
      return NextResponse.json({
        success: true,
        message: 'User not referred, no milestone tracked',
      });
    }

    // Get the referral record
    const { data: referral, error: referralError } = await admin
      .from('referrals')
      .select('*')
      .eq('referrer_id', profile.referred_by)
      .eq('referred_id', user.id)
      .single();

    if (referralError || !referral) {
      console.error('Error fetching referral record:', referralError);
      if (referralError) {
        captureApiError(new Error(referralError.message), '/api/referral/milestone', {
          method: 'POST',
          userId: user.id,
          statusCode: 404,
        });
      }
      return NextResponse.json({ error: 'Referral record not found' }, { status: 404 });
    }

    const totalGames = profile.total_games ?? 0;
    if (totalGames < MILESTONES[milestone].games) {
      return NextResponse.json({ success: false, message: 'Milestone not reached yet' });
    }

    // Everything between the count already paid for and the real one is owed now,
    // so the order the milestones are reported in does not matter.
    const paidUpTo = referral.referred_games_played ?? 0;
    const owed = Object.entries(MILESTONES).filter(([, m]) => m.games > paidUpTo && m.games <= totalGames);
    if (!owed.length) {
      return NextResponse.json({ success: true, message: 'Milestone already granted' });
    }

    // Moving the count claims them: of two requests that read the same count, one pays.
    const write = admin
      .from('referrals')
      .update({ referred_first_game_played: true, referred_games_played: totalGames })
      .eq('id', referral.id);
    const { data: claimed, error: updateError } = await (referral.referred_games_played === null
      ? write.is('referred_games_played', null)
      : write.eq('referred_games_played', paidUpTo)
    ).select('id');

    if (updateError) {
      console.error('Error updating referral milestone:', updateError);
      captureApiError(new Error(updateError.message), '/api/referral/milestone', {
        method: 'POST',
        userId: user.id,
        statusCode: 500,
      });
      return NextResponse.json({ error: 'Failed to record milestone' }, { status: 500 });
    }
    if (!claimed?.length) {
      return NextResponse.json({ success: true, message: 'Milestone already granted' });
    }

    for (const [name, reward] of owed) {
      await payReferrer(admin, { referrerId: profile.referred_by, referralId: referral.id, userId: user.id, name, reward });
    }

    return NextResponse.json({
      success: true,
      message: 'Milestone tracked and reward granted',
      data: {
        milestone,
        rewardXp: owed.reduce((sum, [, m]) => sum + m.xp, 0),
        rewardCoins: owed.reduce((sum, [, m]) => sum + m.coins, 0),
        referrerId: profile.referred_by,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Error in POST /api/referral/milestone:', errorMessage);
    captureApiError(
      error instanceof Error ? error : new Error(String(error)),
      '/api/referral/milestone',
      { method: 'POST', statusCode: 500 }
    );
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
