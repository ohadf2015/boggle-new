/**
 * GET /api/education/miss-gap/progress?classKey=&dueDate= — who played, how they
 * did, and where the class streak stands.
 *
 * PRIVACY GATE. The class key travels inside the homework share link, so anyone
 * holding that link could ask this route for the roster. They don't get one:
 *
 *   anyone else      → counts only (players, average accuracy, stars, streak).
 *                      The student's own completion screen needs exactly this
 *                      much to say "you and 11 classmates are keeping it alive".
 *   owning teacher   → the named list, for the teacher's assignment card. The
 *                      key is guessable text, so being a teacher is not enough:
 *                      the first teacher to open the card claims the key
 *                      (miss_gap_class_owners) and only that teacher sees names
 *                      and gets the signed class token (`k`) the share link carries.
 *
 * Names are first names a student typed themselves; no email, no roster row.
 */
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkApiRateLimit } from '@/lib/apiRateLimit';
import { MISS_GAP_PROGRESS_RATE_LIMIT } from '@/lib/education/missGapRateLimits';
import { normalizeDay } from '@/lib/education/classStreakMath';
import { normalizeMissGapClassKey, MAX_STUDENTS_PER_ASSIGNMENT } from '@/lib/education/missGapClassKey';
import { isTeacherProfile } from '@/lib/education/teacherRole';
import { classTokenStatus, signMissGapClassToken } from '@/lib/education/missGapClassToken';
import logger from '@/utils/logger';

export const dynamic = 'force-dynamic';

const MAX_RUNS = MAX_STUDENTS_PER_ASSIGNMENT;

/** From here on a claim shows names only for runs filed after it; earlier owners keep the list they already had. */
const NAMES_AFTER_CLAIM_SINCE = Date.parse('2027-01-01T00:00:00Z');

interface RunRow {
  student_name?: string | null;
  student_key?: string | null;
  stars?: number | null;
  accuracy?: number | null;
  words_correct?: number | null;
  words_total?: number | null;
  best_streak?: number | null;
  duration_ms?: number | null;
  on_time?: boolean | null;
  is_guest?: boolean | null;
  completed_at?: string | null;
}

export async function GET(request: NextRequest) {
  // Per-IP, and a class shares one — see lib/education/missGapRateLimits.ts.
  const limit = checkApiRateLimit(
    request,
    'education-miss-gap-progress',
    MISS_GAP_PROGRESS_RATE_LIMIT,
  );
  if (!limit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const url = new URL(request.url);
  const classKey = normalizeMissGapClassKey(url.searchParams.get('classKey'));
  if (!classKey) {
    return NextResponse.json({ error: 'classKey required' }, { status: 400 });
  }
  // A link without `k` predates class tokens and keeps its counts; a wrong `k` reads nothing.
  if (classTokenStatus(url.searchParams.get('k'), classKey) === 'invalid') {
    return NextResponse.json({ error: 'Invalid class link' }, { status: 400 });
  }
  // A MISSING `dueDate` means "every assignment for this class" — the teacher
  // composing on a URL with no `due=` must not be answered with the rows filed
  // under the empty due key. Only an explicitly supplied date narrows the query.
  const hasDueDate = url.searchParams.has('dueDate');
  const dueKey = normalizeDay(url.searchParams.get('dueDate'));

  const supabase = createAdminClient();
  if (!supabase) {
    logger.error('[miss-gap] progress: no admin client');
    return NextResponse.json({ error: 'Storage unavailable' }, { status: 503 });
  }

  const user = await getAuthedUser(request);
  const ownership =
    user && (await callerIsTeacher(supabase, user.id))
      ? await callerOwnsClassKey(supabase, user.id, classKey)
      : null;
  const showNames = ownership !== null;

  const [{ data: runData, error: runError }, { data: streakRow }] = await Promise.all([
    (() => {
      const query = supabase
        .from('miss_gap_homework_runs')
        .select(
          'student_name, student_key, stars, accuracy, words_correct, words_total, best_streak, duration_ms, on_time, is_guest, completed_at',
        )
        .eq('class_key', classKey);
      return (hasDueDate ? query.eq('due_key', dueKey) : query)
        .order('completed_at', { ascending: true })
        .limit(MAX_RUNS);
    })(),
    supabase.from('miss_gap_class_streaks').select('*').eq('class_key', classKey).maybeSingle(),
  ]);

  if (runError) {
    logger.error('[miss-gap] progress: run read failed', runError);
    return NextResponse.json({ error: 'Could not read progress' }, { status: 500 });
  }

  const rows = (Array.isArray(runData) ? runData : []) as RunRow[];
  const players = rows.length;
  const averageAccuracy = players
    ? Math.round(rows.reduce((sum, r) => sum + (r.accuracy ?? 0), 0) / players)
    : 0;
  const totalStars = rows.reduce((sum, r) => sum + (r.stars ?? 0), 0);
  const perfect = rows.filter((r) => (r.accuracy ?? 0) >= 100).length;

  const streak = {
    currentStreak: (streakRow as { current_streak?: number } | null)?.current_streak ?? 0,
    longestStreak: (streakRow as { longest_streak?: number } | null)?.longest_streak ?? 0,
    lastCompletionDate:
      (streakRow as { last_completion_date?: string | null } | null)?.last_completion_date ??
      null,
    totalCompletions:
      (streakRow as { total_completions?: number } | null)?.total_completions ?? 0,
  };

  return NextResponse.json({
    ok: true,
    ...(showNames ? ownerClassToken(classKey) : {}),
    players,
    averageAccuracy,
    totalStars,
    perfect,
    streak,
    // Named roster for a teacher only — see the privacy gate above.
    runs: ownership
      ? rows.filter((r) => namesVisible(r, ownership.claimedAt)).map((r) => ({
          name: (r.student_name || '').trim(),
          stars: r.stars ?? 0,
          accuracy: r.accuracy ?? 0,
          wordsCorrect: r.words_correct ?? 0,
          wordsTotal: r.words_total ?? 0,
          bestStreak: r.best_streak ?? 0,
          durationMs: r.duration_ms ?? 0,
          onTime: r.on_time ?? false,
          isGuest: r.is_guest ?? true,
          completedAt: r.completed_at ?? null,
        }))
      : [],
  });
}

function ownerClassToken(classKey: string): { classToken?: string } {
  try {
    return { classToken: signMissGapClassToken(classKey) };
  } catch (err) {
    logger.error('[miss-gap] progress: class token not signed', err);
    return {};
  }
}

function namesVisible(run: RunRow, claimedAt: number): boolean {
  if (claimedAt < NAMES_AFTER_CLAIM_SINCE) return true;
  return Date.parse(run.completed_at ?? '') >= claimedAt;
}

async function callerOwnsClassKey(
  supabase: NonNullable<ReturnType<typeof createAdminClient>>,
  userId: string,
  classKey: string,
): Promise<{ claimedAt: number } | null> {
  const { error: claimError } = await supabase
    .from('miss_gap_class_owners')
    .upsert({ class_key: classKey, owner_id: userId }, { onConflict: 'class_key', ignoreDuplicates: true });
  if (claimError) {
    logger.error('[miss-gap] progress: owner claim failed', claimError);
    return null;
  }
  const { data, error } = await supabase
    .from('miss_gap_class_owners')
    .select('owner_id, claimed_at')
    .eq('class_key', classKey)
    .maybeSingle();
  if (error) {
    logger.error('[miss-gap] progress: owner read failed', error);
    return null;
  }
  const row = data as { owner_id?: string; claimed_at?: string } | null;
  return row?.owner_id === userId ? { claimedAt: Date.parse(row.claimed_at ?? '') || 0 } : null;
}

async function callerIsTeacher(
  supabase: NonNullable<ReturnType<typeof createAdminClient>>,
  userId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from('profiles')
    .select('user_role, is_admin')
    .eq('id', userId)
    .maybeSingle();
  if (error) {
    logger.error('[miss-gap] progress: role read failed', error);
    return false;
  }
  return isTeacherProfile(data as { user_role?: string | null; is_admin?: boolean | null } | null);
}
