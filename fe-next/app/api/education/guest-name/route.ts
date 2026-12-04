import { NextResponse } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { suggestAvailableGuestName } from '@/lib/education/guestNameCollision';
import { lookupLiveClassroomGame } from '@/lib/education/classroomGameLookup';
import { lookupLiveGameForClassroom } from '@/lib/education/liveGameForClassroom';
import { seatVerdict } from '@/lib/education/liveLessonSeats';
import logger from '@/utils/logger';
import { checkApiRateLimit } from '@/lib/apiRateLimit';
import { canAddStudent } from '@/lib/subscriptions';
import { foldJoinCode } from '@/lib/education/joinCodeInput';
import { ROOM_LOCKED } from '@/shared/types/classroomLobbyLock';
import { isProfaneJoinName, joinNameLocale } from '@/lib/education/joinNameModeration';
import { suggestPlayerName } from '@/utils/onboardingNameSuggestions';
import { findReclaimableSeat } from '@/lib/education/seatReclaim';

/**
 * POST /api/education/guest-name  { name, joinCode? }
 *   → 200 { available: true }  |  409 { code: 'NAME_TAKEN', suggestedName }  |  422 { code: 'NAME_NOT_ALLOWED', suggestedName }  |  423 { code: 'ROOM_LOCKED' }
 *
 * Answers one question: is this display name already used by someone in THIS
 * classroom?
 *
 * It used to answer a different and much worse question — is this username
 * taken anywhere on the platform — because `profiles.username` is globally
 * unique and the guest slug was derived straight from the typed name. The first
 * Priya in a brand-new class was refused because another school had a Priya.
 * `deriveGuestUsername` now appends a random suffix, so usernames never collide
 * and the underlying Supabase 500 is gone at its source; this route no longer
 * has anything to say about usernames at all.
 *
 * Without a `joinCode` there is no classroom to scope to, so the answer is
 * "available". That is not a gap: with unique usernames there is nothing left
 * that can fail, and refusing a join because we could not identify the room
 * would be inventing a new dead end to prevent a cosmetic one.
 *
 * Service-role, because `classroom_memberships` and `profiles` are not readable
 * by an unauthenticated browser — own-row RLS returns zero rows with a null
 * error, which would call every name free. It returns a single suggestion and
 * nothing else: no roster, no count, no other student's name.
 *
 * FAILS OPEN throughout. A duplicate name is a cosmetic problem; a student who
 * cannot join because our lookup broke is a real one.
 *
 * A name held by an IDLE guest seat is not a clash: it is that student coming
 * back on a wiped device, and the join route hands them their seat
 * (lib/education/seatReclaim.ts). The answer is `available: true` with no hint
 * of whose seat it is, so the route still names nobody on the roster.
 */
export async function POST(request: Request) {
  // Sized for a class behind one school NAT; a roster prober needs far more.
  const limit = checkApiRateLimit(request as never, 'education-guest-name', { maxRequests: 120, windowMs: 60_000 });
  if (!limit.success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const payload = body as { name?: unknown; joinCode?: unknown } | null;
  const name = typeof payload?.name === 'string' ? payload.name.trim() : '';
  if (!name) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 });
  }

  if (isProfaneJoinName(name)) {
    const suggestedName = suggestPlayerName(joinNameLocale(request.headers.get('referer')));
    return NextResponse.json({ available: false, code: 'NAME_NOT_ALLOWED', suggestedName }, { status: 422 });
  }

  const joinCode =
    typeof payload?.joinCode === 'string' ? foldJoinCode(payload.joinCode) : '';
  // No room named → nothing local to compare against. See the note above: this
  // is a deliberate pass, not a missing check.
  if (!joinCode) {
    return NextResponse.json({ available: true, name });
  }

  const admin = createAdminClient();
  if (!admin) {
    logger.error('guest-name: no admin client; skipping duplicate-name check');
    return NextResponse.json({ available: true, name });
  }

  try {
    let classroomId: string | null = null;
    // A live game for this class means a full roster still admits the student
    // (lib/education/liveLessonSeats.ts) — the join route decides the same way.
    let liveLesson = false;
    const { data: classroomRow, error: classroomError } = await admin
      .from('classrooms')
      .select('id')
      .eq('join_code', joinCode)
      .maybeSingle();

    if (classroomRow?.id) {
      classroomId = (classroomRow as { id: string }).id;
    } else {
      try {
        const liveGame = await lookupLiveClassroomGame(joinCode);
        // A guest has no seat to keep, so any locked lobby refuses them before an account exists.
        if (liveGame?.settings?.lobbyLocked && liveGame.status !== 'playing') {
          return NextResponse.json({ code: ROOM_LOCKED }, { status: 423 });
        }
        if (liveGame?.classroomId) {
          classroomId = liveGame.classroomId;
          liveLesson = true;
        }
      } catch (err) {
        logger.warn('guest-name: lookupLiveClassroomGame failed', err);
      }
    }

    // An unknown code is the join route's problem to report, not ours — and it
    // must not read as "that name is taken".
    if (!classroomId) {
      return NextResponse.json({ available: true, name });
    }

    if (await classIsFull(classroomId, liveLesson)) {
      // A returning student takes back a seat; they do not need a new one.
      if (await findReclaimableSeat(admin, classroomId, name, { liveGameCode: liveLesson ? joinCode : null })) {
        return NextResponse.json({ available: true, name });
      }
      return NextResponse.json({ code: 'STUDENT_LIMIT_REACHED' }, { status: 403 });
    }

    // TWO reads, not an embed. `classroom_memberships` has exactly two foreign
    // keys — `classroom_id` -> `public.classrooms` and `student_id` ->
    // **`auth.users`** — and none to `public.profiles`, so PostgREST cannot
    // resolve `profiles(...)` off this table. It answers PGRST200 ("could not
    // find a relationship"), which this route's fail-open path swallowed into
    // "available": the check was dormant and every name came back free.
    // Proven live: FirstTapAda was one of 7 members of UY6W8L and the route
    // still said available:true.
    const { data: memberRows, error: membershipError } = await admin
      .from('classroom_memberships')
      .select('student_id')
      .eq('classroom_id', classroomId);

    if (membershipError) {
      logger.error('guest-name: membership lookup failed', membershipError);
      return NextResponse.json({ available: true, name });
    }

    const studentIds = ((memberRows ?? []) as Array<{ student_id?: unknown }>)
      .map((r) => r.student_id)
      .filter((id): id is string => typeof id === 'string' && id !== '');

    // An empty class has nothing to clash with, and `.in('id', [])` is a
    // round trip a joining student would wait on for no reason.
    if (studentIds.length === 0) {
      return NextResponse.json({ available: true, name });
    }

    const { data: profileRows, error: profilesError } = await admin
      .from('profiles')
      .select('display_name')
      .in('id', studentIds);

    if (profilesError) {
      logger.error('guest-name: profile lookup failed', profilesError);
      return NextResponse.json({ available: true, name });
    }

    // Compare against what students actually SEE. `username` is an opaque
    // internal handle now (it carries a random suffix), so it is not a name
    // anyone would recognise as a clash; `display_name` is what the roster and
    // the projected standings render.
    const takenNames = new Set(
      ((profileRows ?? []) as Array<{ display_name?: unknown }>)
        .map((r) => r.display_name)
        .filter((n): n is string => typeof n === 'string' && n.trim() !== '')
    );

    const suggestion = suggestAvailableGuestName(name, takenNames);
    if (suggestion.available) {
      return NextResponse.json({ available: true, name });
    }
    if (await findReclaimableSeat(admin, classroomId, name, { liveGameCode: liveLesson ? joinCode : null })) {
      return NextResponse.json({ available: true, name });
    }

    return NextResponse.json(
      { available: false, code: 'NAME_TAKEN', name, suggestedName: suggestion.name },
      { status: 409 }
    );
  } catch (err) {
    logger.error('guest-name: unexpected failure', err);
    return NextResponse.json({ available: true, name });
  }
}

async function classIsFull(classroomId: string, typedLiveCode: boolean): Promise<boolean> {
  try {
    const seat = await canAddStudent(classroomId);
    if (seat.allowed || seat.limit === null || seat.currentCount < seat.limit) return false;
    // Roster code typed while the class plays: the class is live all the same.
    const liveLesson = typedLiveCode || Boolean(await lookupLiveGameForClassroom(classroomId));
    return seatVerdict(seat.currentCount, seat.limit, liveLesson) === 'full';
  } catch (err) {
    logger.warn('guest-name: seat check failed', err);
    return false;
  }
}
