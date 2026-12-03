/**
 * Daily Word Tower score — submit + leaderboard.
 *
 * Word Tower had no daily-scoped score at all: `word_tower_progress` is a
 * lifetime, auth-only, one-row-per-player table, so the mode was absent from
 * every daily leaderboard its siblings appear on.
 *
 * The daily run has no end (the tower persists across UTC days and a miss never
 * ends it), so there is no "final score" moment to submit. The score is instead
 * BEST CLIMB TODAY — metres built since the day's baseline — which the client
 * maintains at `wt-daily-climb-${utcDateKey()}`. Every new personal best for the
 * day is submitted and the row keeps the maximum, so the leaderboard converges on
 * the same number whether you climb in one sitting or five.
 *
 * `heightM` is a DELTA, not the tower height. It used to be the tower height,
 * which made this a lifetime board wearing a daily label: returning players
 * re-posted an unchanged number on a later day (334 -> 334, 99 -> 99 across
 * 2026-08-19..25) while a newcomer's first word ranked 2m against 453m. Rows
 * written before 2026-08-25 hold cumulative values and will out-rank real climbs
 * until their `puzzle_date` rolls over.
 *
 * Follows the per-mode triplet convention (`daily_word_wheel_attempts` +
 * `_leaderboard` view), NOT the legacy `daily_puzzle_attempts` table — that one
 * is uniquely keyed on (player, date, language) with no mode column, so two
 * modes sharing it would overwrite each other daily.
 *
 * Guests submit too (siblings accept `guest_fingerprint`); the older
 * `/api/word-tower/leaderboard` is auth-only, which is part of why the mode
 * never felt like a daily challenge.
 */

import { NextRequest, NextResponse } from 'next/server';
import { checkApiRateLimit } from '@/lib/apiRateLimit';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { scheduleDailyPassCheck } from '@/lib/daily/dailyPassCheck';
import { getSupabaseAdmin } from '@/lib/email';
import { captureApiError } from '@/utils/sentry';
import { mergeDailyBest } from '@/lib/wordTower/dailyBest';
import { utcDateKey } from '@/lib/wordTower/dailySeed';
import { creditDailyQuests } from '@/lib/daily/questSeams';
import { questResultForWordTower } from '@/shared/dailyQuestPool';
import { acceptGuestBoardName } from '@/lib/daily/guestBoardName';
import { dailyTowerWords } from '@/lib/wordTowerV2/towerWords';
import { claimDailyTowerXp } from '@/lib/wordTower/towerXp';
import { mergeLevelUps } from '@/backend/modules/xpGrant';

export const runtime = 'nodejs';

const TOP_N = 50;
/** Sanity ceiling on one day's growth: 1000 floors of 3 m, far past any real
 *  session. Anything above is a malformed or forged payload, not a climb. */
const MAX_HEIGHT_M = 3_000;

interface SubmitBody {
  heightM?: number;
  floors?: number;
  language?: string;
  guestFingerprint?: string | null;
  longestWord?: string | null;
  /** A guest's own chosen name; generated defaults are dropped so the board never shows them. */
  displayName?: string | null;
  /**
   * Set only by the client's exit/pagehide flush, i.e. the climb is banked. The
   * 1.5 s ticks submit mid-climb heights for the leaderboard, but a total
   * collapse reverts today's growth, so those must not complete a quest (the
   * toast would fire for metres the player then loses).
   */
  final?: boolean;
  /** The standing tower's words, so today's rivals can see and wreck it. */
  towerWords?: unknown;
}

export async function POST(request: NextRequest) {
  try {
    const rl = checkApiRateLimit(request, 'word-tower-daily-score', { maxRequests: 30, windowMs: 60_000 });
    if (!rl.success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

    const body = (await request.json().catch(() => ({}))) as SubmitBody;
    const heightM = Math.floor(Number(body.heightM) || 0);
    const language = String(body.language || 'en').slice(0, 8);

    if (!Number.isFinite(heightM) || heightM <= 0 || heightM > MAX_HEIGHT_M) {
      return NextResponse.json({ error: 'invalid height' }, { status: 400 });
    }

    const user = await getAuthedUser(request);
    const guestFingerprint = user ? null : (body.guestFingerprint || null);
    // One identity or the other — never both, never neither. Matches the two
    // separate unique constraints on the table.
    if (!user && !guestFingerprint) {
      return NextResponse.json({ error: 'no identity' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: 'db unavailable' }, { status: 503 });

    const guestName = user ? null : acceptGuestBoardName(body.displayName);
    const isFinal = body.final === true;
    const puzzleDate = utcDateKey();
    const identity = user
      ? { column: 'player_id' as const, value: user.id }
      : { column: 'guest_fingerprint' as const, value: guestFingerprint as string };

    const reply = async (payload: Record<string, unknown>, questCredit?: ReturnType<typeof creditDailyQuests>) => {
      if (isFinal) scheduleDailyPassCheck(supabase, { date: puzzleDate, identity: user ? `u:${user.id}` : `g:${guestFingerprint}`, mode: 'word-tower' });
      if (!isFinal || !user) return NextResponse.json(payload);
      const [xp, questLevelUp] = await Promise.all([
        claimDailyTowerXp(supabase, user.id, puzzleDate, language),
        questCredit,
      ]);
      const levelUp = mergeLevelUps(xp.levelUp, questLevelUp);
      return NextResponse.json({ ...payload, ...xp, ...(levelUp ? { levelUp } : {}) });
    };

    const floors = Math.floor(Number(body.floors) || 0);
    const towerWords = dailyTowerWords(body.towerWords);
    const lookup = () =>
      supabase
        .from('daily_word_tower_attempts')
        .select('id, best_height_m, floors')
        .eq(identity.column, identity.value)
        .eq('puzzle_date', puzzleDate)
        .eq('language', language)
        .maybeSingle();

    const mergeInto = async (existing: { id: string; best_height_m: number; floors: number }) => {
      // Keep the MAX, never last-write — a later, worse session must not clobber
      // a better one. `mergeDailyBest` is the same helper the client uses for the
      // localStorage best, so both sides agree on what "today's best" means.
      const best = Number(existing.best_height_m) || 0;
      const merged = mergeDailyBest(best, heightM);
      if (merged <= best) {
        const questCredit = isFinal
          ? creditDailyQuests(user?.id, questResultForWordTower({ heightM: best, floors: Number(existing.floors) || 0 }))
          : undefined;
        return reply({ ok: true, bestHeightM: best, improved: false }, questCredit);
      }
      const mergedFloors = Math.max(Number(existing.floors) || 0, floors);
      const { error } = await supabase
        .from('daily_word_tower_attempts')
        .update({
          best_height_m: merged,
          floors: mergedFloors,
          longest_word: body.longestWord ?? null,
          completed_at: new Date().toISOString(),
          ...(guestName ? { display_name: guestName } : {}),
          ...(towerWords ? { tower_words: towerWords } : {}),
        })
        .eq('id', existing.id);
      if (error) {
        captureApiError(error as unknown as Error, 'word-tower-daily-score-update');
        return NextResponse.json({ error: 'failed to save' }, { status: 500 });
      }
      const questCredit = isFinal
        ? creditDailyQuests(user?.id, questResultForWordTower({ heightM: merged, floors: mergedFloors }))
        : undefined;
      return reply({ ok: true, bestHeightM: merged, improved: true }, questCredit);
    };

    const { data: existing } = await lookup();
    if (existing) return mergeInto(existing);

    const { error } = await supabase.from('daily_word_tower_attempts').insert({
      puzzle_date: puzzleDate,
      language,
      player_id: user?.id ?? null,
      guest_fingerprint: guestFingerprint,
      display_name: guestName,
      best_height_m: heightM,
      floors,
      longest_word: body.longestWord ?? null,
      completed_at: new Date().toISOString(),
      tower_words: towerWords,
    });

    if (error) {
      // 23505: a concurrent tick inserted today's row first — merge into it.
      if ((error as { code?: string }).code === '23505') {
        const { data: raced } = await lookup();
        if (raced) return mergeInto(raced);
      }
      captureApiError(error as unknown as Error, 'word-tower-daily-score-insert');
      return NextResponse.json({ error: 'failed to save' }, { status: 500 });
    }

    const questCredit = isFinal ? creditDailyQuests(user?.id, questResultForWordTower({ heightM, floors })) : undefined;
    return reply({ ok: true, bestHeightM: heightM, improved: true }, questCredit);
  } catch (err) {
    captureApiError(err as Error, 'word-tower-daily-score');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const rl = checkApiRateLimit(request, 'word-tower-daily-leaderboard', { maxRequests: 30, windowMs: 60_000 });
    if (!rl.success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

    const { searchParams } = new URL(request.url);
    const puzzleDate = searchParams.get('date') || utcDateKey();
    const language = (searchParams.get('language') || 'en').slice(0, 8);

    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ error: 'db unavailable' }, { status: 503 });

    // Read the VIEW, which resolves display name/avatar via a LEFT JOIN on
    // profiles with COALESCE onto the row's own denormalized columns. The join
    // must stay LEFT: `profiles` SELECT is own-row-only, so an inner join would
    // return zero rows with error:null for every other player.
    const { data: rows, error } = await supabase
      .from('daily_word_tower_leaderboard')
      .select('player_id, guest_fingerprint, display_name, avatar_emoji, avatar_color, custom_avatar, best_height_m, floors, rank_position, tower_words')
      .eq('puzzle_date', puzzleDate)
      .eq('language', language)
      .order('rank_position', { ascending: true })
      .limit(TOP_N);

    if (error) {
      captureApiError(error as unknown as Error, 'word-tower-daily-leaderboard');
      return NextResponse.json({ error: 'failed to load' }, { status: 500 });
    }

    // `isYou` is resolved against the caller when authed; guests get it from the
    // fingerprint they pass, so a guest still sees their own row highlighted.
    const user = await getAuthedUser(request);
    const guestFingerprint = searchParams.get('guestFingerprint');

    const leaderboard = (rows ?? []).map((r) => ({
      rank: Number(r.rank_position) || 0,
      isGuest: !r.player_id,
      isYou: user
        ? r.player_id === user.id
        : Boolean(guestFingerprint) && r.guest_fingerprint === guestFingerprint,
      username: r.display_name || 'Player',
      avatarConfig: r.custom_avatar ?? null,
      avatarEmoji: r.avatar_emoji ?? null,
      avatarColor: r.avatar_color ?? null,
      bestHeightM: Number(r.best_height_m) || 0,
      floors: r.floors ?? 0,
      words: Array.isArray(r.tower_words) ? (r.tower_words as string[]) : [],
    }));

    return NextResponse.json(
      { leaderboard, puzzleDate },
      { headers: { 'Cache-Control': 'private, max-age=30, stale-while-revalidate=60' } },
    );
  } catch (err) {
    captureApiError(err as Error, 'word-tower-daily-leaderboard');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
