import { NextRequest, NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { readGuestId } from '@/lib/auth/guestCookie';
import { createAdminClient } from '@/utils/supabase/admin';
import { captureApiError } from '@/utils/sentry';
import { pyramidLocalesOn } from '@/lib/connections/daily';
import { scopeDailyBoard } from '@/lib/connections/dailyBoard';
import { hiddenFromSignedOut } from '@/lib/leaderboard/signedOutScope';
import { fetchTestAccountIds } from '@/lib/leaderboard/testAccountIds';
import { isPlaceholderName } from '@/lib/displayName';
import { friendlyPlayerName } from '@/lib/friendlyPlayerName';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEADROOM = 20;

interface RouteParams {
  params: Promise<{ date: string }>;
}

interface RankKey { score: number; time_taken_seconds: number; created_at: string }

const sameRow = (a: RankKey, b: RankKey) =>
  a.score === b.score && a.time_taken_seconds === b.time_taken_seconds && a.created_at === b.created_at;

/** The view's order: score DESC, time_taken_seconds ASC, created_at ASC. */
const isAhead = (a: RankKey, of: RankKey) =>
  a.score > of.score
  || (a.score === of.score && a.time_taken_seconds < of.time_taken_seconds)
  || (a.score === of.score && a.time_taken_seconds === of.time_taken_seconds && a.created_at < of.created_at);

/** The date's chain-board rows that belong to QA accounts. Empty when the lookup fails (fail open). */
async function qaRowsOn(admin: SupabaseClient, date: string): Promise<RankKey[]> {
  const testIds = await fetchTestAccountIds(admin);
  if (!testIds?.length) return [];
  const { data } = await scopeDailyBoard(
    admin.from('connections_daily_scores').select('score, time_taken_seconds, created_at').eq('puzzle_date', date).in('player_id', testIds),
    date,
    null,
  );
  return (data ?? []) as RankKey[];
}

/** The date's chain-board rows that signed-out visitors do not see. Throws when a lookup fails. */
async function signedOutHiddenRowsOn(admin: SupabaseClient, date: string): Promise<RankKey[]> {
  const { data, error } = await scopeDailyBoard(
    admin.from('connections_daily_scores').select('player_id, score, time_taken_seconds, created_at').eq('puzzle_date', date).not('player_id', 'is', null),
    date,
    null,
  ).order('score', { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as Array<RankKey & { player_id: string }>;
  const hidden = await hiddenFromSignedOut(admin, rows.map((r) => r.player_id));
  return rows.filter((r) => hidden.has(r.player_id));
}

/**
 * GET /api/connections/daily/[date]/leaderboard?limit=50
 * Top-N of the date's 5-riddle chain board (no identifiers leaked) plus the
 * caller's own rank. Guests are identified by the signed cookie the score
 * route issues, never by a client-supplied id. QA accounts never rank.
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { date } = await params;
    if (!DATE_RE.test(date)) return NextResponse.json({ error: 'invalid date' }, { status: 400 });

    const url = new URL(request.url);
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10) || 50));

    const admin = createAdminClient();
    if (!admin) return NextResponse.json({ error: 'service unavailable' }, { status: 503 });

    const user = await getAuthedUser(request);
    const signedOutHidden = user ? [] : await signedOutHiddenRowsOn(admin, date);

    const topQuery = admin
      .from('connections_daily_leaderboard')
      .select(
        'rank_position, display_name, custom_avatar, score, time_taken_seconds, streak, puzzles_solved, language, created_at',
      )
      .eq('puzzle_date', date)
      .order('rank_position', { ascending: true })
      .limit(limit + HEADROOM + signedOutHidden.length);
    const [{ data: top, error }, { count: totalCount }, qaRows] = await Promise.all([
      scopeDailyBoard(topQuery, date, null),
      scopeDailyBoard(
        admin.from('connections_daily_scores').select('id', { count: 'exact', head: true }).eq('puzzle_date', date),
        date,
        null,
      ),
      qaRowsOn(admin, date),
    ]);
    if (error) throw error;
    const skipped = [...signedOutHidden, ...qaRows.filter((qa) => !signedOutHidden.some((h) => sameRow(h, qa)))];
    // The view ranks every row of the date (pyramid runs and QA included), so renumber.
    const kept = ((top ?? []) as Array<Record<string, unknown> & RankKey>)
      .filter((row) => !skipped.some((s) => sameRow(s, row)))
      .slice(0, limit);
    const taken = new Set(kept.map((r) => r.display_name as string).filter((n) => !isPlaceholderName(n)));
    const leaderboard = kept.map(({ created_at: createdAt, ...row }, i) => ({
      ...row,
      display_name: isPlaceholderName(row.display_name as string)
        ? friendlyPlayerName(`${row.display_name ?? ''}|${createdAt}`, (row.language as string) || 'en', taken)
        : row.display_name,
      rank_position: i + 1,
    }));
    const totalPlayers = Math.max(0, (totalCount ?? 0) - skipped.length);

    const guestId = user ? null : readGuestId(request);
    let ownRank: number | null = null;
    if (user || guestId) {
      const idCol = user ? 'player_id' : 'guest_fingerprint';
      const idVal = user ? user.id : (guestId as string);
      const { data: ownRow } = await admin
        .from('connections_daily_scores')
        .select('score, time_taken_seconds, created_at, language')
        .eq('puzzle_date', date)
        .eq(idCol, idVal)
        .maybeSingle();
      if (ownRow && !pyramidLocalesOn(date).includes(ownRow.language)) {
        const { score: s, time_taken_seconds: t, created_at: c } = ownRow;
        const { count: better } = await scopeDailyBoard(
          admin.from('connections_daily_scores').select('id', { count: 'exact', head: true }).eq('puzzle_date', date),
          date,
          null,
        ).or(`score.gt.${s},and(score.eq.${s},time_taken_seconds.lt.${t}),and(score.eq.${s},time_taken_seconds.eq.${t},created_at.lt."${c}")`);
        const skippedAhead = skipped.filter((s) => isAhead(s, ownRow)).length;
        ownRank = Math.max(0, (better ?? 0) - skippedAhead) + 1;
      }
    }

    const personalized = !!(user || guestId);
    return NextResponse.json(
      { success: true, puzzleDate: date, totalPlayers, leaderboard, ownRank },
      {
        headers: {
          'Cache-Control': personalized
            ? 'private, max-age=5'
            : 'public, s-maxage=30, stale-while-revalidate=60',
        },
      },
    );
  } catch (error) {
    captureApiError(error instanceof Error ? error : new Error(String(error)), '/api/connections/daily/leaderboard', {
      method: 'GET',
    });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
