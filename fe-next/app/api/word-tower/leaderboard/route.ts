import { NextRequest, NextResponse } from 'next/server';
import { checkApiRateLimit } from '@/lib/apiRateLimit';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { getSupabaseAdmin } from '@/lib/email';
import { captureApiError } from '@/utils/sentry';
import { rivalDeps } from '@/lib/rivals/rivalDeps';
import { shownPlayerName } from '@/lib/friendlyPlayerName';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { resolveAvatarConfig } from '@/shared/utils/resolveAvatarConfig';

export const runtime = 'nodejs';

const TOP_N = 50;

export async function GET(request: NextRequest) {
  try {
    const rl = checkApiRateLimit(request, 'word-tower-leaderboard', { maxRequests: 30, windowMs: 60_000 });
    if (!rl.success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

    const user = await getAuthedUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: 'db unavailable' }, { status: 503 });

    const { data: rows, error } = await supabase
      .from('word_tower_progress')
      .select('player_id, best_height_m, best_floors, highest_biome')
      .gt('best_height_m', 0)
      .order('best_height_m', { ascending: false })
      .limit(TOP_N * 2);

    if (error) {
      captureApiError(error as unknown as Error, 'word-tower-leaderboard');
      return NextResponse.json({ error: 'failed to load' }, { status: 500 });
    }

    const others = (rows ?? []).map((r) => r.player_id).filter((id) => id !== user.id);
    const left = new Set(others.length > 0 ? await rivalDeps(supabase).excludedIds(user.id, others) : []);
    const listed = (rows ?? []).filter((r) => !left.has(r.player_id)).slice(0, TOP_N);
    const ids = listed.map((r) => r.player_id);
    const profileMap = new Map<string, { username?: string; display_name?: string; avatar_config?: CustomAvatarConfig | null }>();
    if (ids.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_config')
        .in('id', ids);
      for (const p of profiles ?? []) profileMap.set(p.id, p);
    }

    const lang = new URL(request.url).searchParams.get('lang') || 'en';
    const taken = new Set<string>();
    const leaderboard = listed.map((r, i) => {
      const p = profileMap.get(r.player_id);
      return {
        rank: i + 1,
        playerId: r.player_id,
        isYou: r.player_id === user.id,
        username: shownPlayerName({ id: r.player_id, display_name: p?.display_name, username: p?.username }, lang, taken),
        avatarConfig: resolveAvatarConfig(p?.avatar_config, r.player_id),
        bestHeightM: Number(r.best_height_m) || 0,
        bestFloors: r.best_floors ?? 0,
        highestBiome: r.highest_biome ?? 'city',
      };
    });

    return NextResponse.json(
      { leaderboard },
      // Per-user payload (rows carry `isYou`) — MUST be `private` so shared CDN/proxy
      // caches never serve one user's marked leaderboard to another. Browsers honor
      // max-age (not s-maxage), so use max-age for the per-user browser cache.
      { headers: { 'Cache-Control': 'private, max-age=30, stale-while-revalidate=60' } }
    );
  } catch (err) {
    captureApiError(err as Error, 'word-tower-leaderboard');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
