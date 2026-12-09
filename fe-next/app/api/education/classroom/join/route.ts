import { NextRequest, NextResponse, after } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { z } from 'zod';
import logger from '@/utils/logger';
import { canAddStudent } from '@/lib/subscriptions';
import { captureStudentJoinEvents } from '@/lib/education/joinTelemetry';
import { lookupLiveClassroomGame, type LiveClassroomGame } from '@/lib/education/classroomGameLookup';
import { ROOM_LOCKED } from '@/shared/types/classroomLobbyLock';
import { lookupLiveGameForClassroom } from '@/lib/education/liveGameForClassroom';
import { lookupEndedClassroomSession, recordEndedCodeTry } from './endedSessionCode';
import { guestSignInData, joinMissBudgetSpent, joinRateLimited, recordJoinMiss, sanitizeGuestName } from './joinGuards';
import { foldJoinCode } from '@/lib/education/joinCodeInput';
import { honorRehearsalJoin } from '@/lib/education/paidDay0';
import { joinNameLocale, moderateJoinName } from '@/lib/education/joinNameModeration';
import { deriveGuestUsername } from '@/lib/education/guestStudent';
import { notifyFirstStudent } from '@/lib/education/firstStudentEmail';
import { findReclaimableSeat, reclaimSeat } from '@/lib/education/seatReclaim';
import { classifyJoinServerError } from '@/lib/education/joinServerErrorDetail';

const TEACHER_OWN_CLASS = 'TEACHER_OWN_CLASS';

const joinClassroomSchema = z.object({
  joinCode: z.string().min(1).max(10),
  rehearsal: z.boolean().optional(),
});

/**
 * POST /api/education/classroom/join
 * Join a classroom using join code with subscription tier enforcement
 *
 * Response codes:
 * - 200: Successfully joined
 * - 400: Invalid input or classroom not found
 * - 401: Unauthorized
 * - 403: Classroom at student limit (error code: STUDENT_LIMIT_REACHED)
 * - 423: Live game typed from the projector has a locked lobby (code: ROOM_LOCKED)
 * - 200: Already a member (idempotent — an earlier version of this comment claimed 409,
 *        which no branch below ever returns; callers treat a re-join as a success)
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  try {
    // Read the body ONCE, up front. It carries both `guestName` (guest path) and
    // `joinCode` (everyone), and a Request body is single-use: the guest path used
    // to read it here and the join code read it again below, which threw "Body is
    // unusable" and 400'd the guest — after their auth user and profile row had
    // already been written. Orphaned identity, no membership.
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    if (joinRateLimited(request) || joinMissBudgetSpent(request)) {
      return NextResponse.json({ error: 'Too many attempts. Wait a few minutes and try again.' }, { status: 429 });
    }

    const user = await getAuthedUser(request);
    let userId: string | undefined = user?.id;
    // Guests are created only after the code resolves and the class has a seat:
    // an anonymous auth user cannot be un-created.
    const typedName = sanitizeGuestName((body as { guestName?: unknown } | null)?.guestName);
    const shownName = moderateJoinName(typedName, joinNameLocale(request.headers.get('referer')));
    const nameReplaced = shownName !== typedName;
    const guestName = user ? '' : shownName;
    if (!user && !guestName) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Validate join code
    const parsed = joinClassroomSchema.safeParse(body);
    if (!parsed.success) {
      recordJoinMiss(request);
      return NextResponse.json(
        { error: 'Invalid join code' },
        { status: 400 }
      );
    }

    const { joinCode, rehearsal } = parsed.data;
    const normalizedCode = foldJoinCode(joinCode);

    // Validate code format
    if (!normalizedCode || normalizedCode.length !== 6) {
      recordJoinMiss(request);
      return NextResponse.json(
        { error: 'Invalid join code format (must be 6 characters)' },
        { status: 400 }
      );
    }

    if (!/^[A-Z0-9]+$/.test(normalizedCode)) {
      recordJoinMiss(request);
      return NextResponse.json(
        { error: 'Invalid join code format (letters and numbers only)' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Find classroom by join code (secure RPC to prevent enumeration)
    const { data: classroomResult, error: classroomError } = await supabase.rpc(
      'lookup_classroom_by_join_code',
      { p_join_code: normalizedCode }
    );

    if (classroomError) {
      logger.error('Error querying classroom:', classroomError);
      return NextResponse.json(
        { error: 'Classroom not found' },
        { status: 400 }
      );
    }

    let classroom = Array.isArray(classroomResult)
      ? classroomResult[0]
      : classroomResult;

    // Not a roster code? Try the code the student is far more likely to be holding: the LIVE
    // GAME code on the projector. Two systems mint six-character codes into the same
    // `/join/[code]` URL, and only the roster one used to resolve — so the common case, a
    // student typing what is on the board, answered "Classroom not found".
    //
    // Resolving it here enrols them AND hands back the room to walk into, which is the whole
    // journey ("join the class and play") in one request.
    let liveGameCode: string | null = null;
    if (!classroom) {
      try {
        const game = await lookupLiveClassroomGame(normalizedCode);
        if (game && isLockedOut(game, userId)) {
          return NextResponse.json({ error: 'Room locked', code: ROOM_LOCKED }, { status: 423 });
        }
        if (game) {
          classroom = { id: game.classroomId, teacher_id: game.teacherId };
          liveGameCode = normalizedCode;
        }
      } catch (gameLookupError) {
        // Redis down. Fall through to the not-found answer below rather than 500 — the
        // student's next action is the same either way (re-check the code).
        logger.error('Live game lookup failed during join:', gameLookupError);
      }
    }

    // A student holding yesterday's whiteboard code belongs to that class: enrol them there instead of a dead end.
    let endedSessionCode = false;
    if (!classroom) {
      const ended = await lookupEndedClassroomSession(normalizedCode);
      if (ended) {
        classroom = { id: ended.classroomId };
        endedSessionCode = true;
      }
    }

    if (!classroom) {
      recordJoinMiss(request);
      return NextResponse.json(
        { error: 'Classroom not found. Please check the code with your teacher.' },
        { status: 400 }
      );
    }

    // The OTHER direction of the same problem. Above resolves a projector code to
    // its classroom; this resolves a classroom to its projector code.
    //
    // The teacher posts ONE code in Google Classroom and it is the PERMANENT roster
    // code — the game code is minted per session and is only ever on the board. So
    // the code most students actually hold was the one that did not lead to the
    // game: they were enrolled, handed no `gameCode`, and `useJoinFlow` reads
    // exactly that field to choose between the room and the student hub. A green
    // "joined!" toast, a dashboard, and a class playing without them.
    //
    // Runs for BOTH the new student and the returning one — the "already a member"
    // branch below returns early, and returning students are the majority of any
    // second lesson.
    let lockedOutOfLiveGame = false;
    // Kept past the lobby-lock check below: a locked lobby never locks out its own teacher's board.
    let ownLiveGameCode = liveGameCode;
    if (!liveGameCode) {
      try {
        liveGameCode = await lookupLiveGameForClassroom(classroom.id);
        ownLiveGameCode = liveGameCode;
        // Enrolment is not a seat: a locked lobby still takes the student onto the roster, then says it is locked.
        const live = liveGameCode ? await lookupLiveClassroomGame(liveGameCode) : null;
        if (live && isLockedOut(live, userId)) {
          liveGameCode = null;
          lockedOutOfLiveGame = true;
        }
      } catch (liveGameError) {
        // Enrolment is the thing that must not be lost. A student on the roster with
        // no room can be walked in by the banner; a student refused outright cannot.
        logger.error('Live game lookup failed for classroom during join:', liveGameError);
      }
    }

    const fullClass = () => NextResponse.json({ error: 'STUDENT_LIMIT_REACHED' }, { status: 403 });
    // A class that is playing right now never turns a student in the room away over the
    // free roster cap; see lib/education/liveLessonSeats.ts. A locked lobby still counts:
    // the student is enrolled and then told the room is locked.
    const liveLesson = Boolean(ownLiveGameCode);
    // A guest typing the name of their own idle seat (wiped school PC, new device) takes it
    // back rather than being refused as "name taken". See lib/education/seatReclaim.ts.
    let reclaimFrom: string | null = null;
    const lookForSeat = async () =>
      typedName && rehearsal !== true
        ? findReclaimableSeat(createAdminClient(), classroom.id, shownName, { liveGameCode: ownLiveGameCode })
        : null;

    if (!userId) {
      // The browser already minted this guest and sent that session. Minting
      // again writes the membership to a user /student will never be. Refuse
      // so the client retries with the session it actually holds.
      if (presentedSession(request)) {
        logger.error('classroom join: presented session did not verify; not minting a second identity');
        return NextResponse.json({ error: 'Not authenticated', code: 'SESSION_MISMATCH' }, { status: 401 });
      }
      reclaimFrom = await lookForSeat();
      // Taking back a seat needs no new one.
      if (!reclaimFrom) {
        const seat = await canAddStudent(classroom.id, { liveLesson });
        if (seatRefused(seat)) return fullClass();
      }
      const { data: authData, error: authError } = await supabase.auth.signInAnonymously({
        options: { data: guestSignInData(guestName) },
      });
      if (authError || !authData.user) {
        logger.error('Failed to create guest session:', authError);
        return NextResponse.json(
          { error: 'Failed to create guest session', detail: classifyJoinServerError('guest_session_create', authError ?? undefined) },
          { status: 500 }
        );
      }
      userId = authData.user.id;
    }

    if (endedSessionCode && !liveGameCode) {
      await recordEndedCodeTry(classroom.id, userId);
    }
    const endedVerdict = endedSessionCode ? { verdict: 'class-join', endedSessionCode: true } : {};
    const lockedOut = () => NextResponse.json({ error: 'Room locked', code: ROOM_LOCKED, classroomId: classroom.id }, { status: 423 });
    const alreadyMember = () => lockedOutOfLiveGame ? lockedOut() : NextResponse.json(
      {
        message: 'Already a member of this classroom',
        classroomId: classroom.id,
        alreadyMember: true,
        ...endedVerdict,
        ...(liveGameCode ? { gameCode: liveGameCode } : {}),
      },
      { status: 200 }
    );

    if (user) {
      // A rehearsal link is the teacher testing the room on their own phone.
      if (rehearsal !== true && (await teachesClassroom(classroom, userId!))) {
        // Never on their own roster; the page offers the host board (live room) or a new game instead.
        return NextResponse.json(
          { error: 'Teachers cannot join their own class as a student', code: TEACHER_OWN_CLASS, classroomId: classroom.id, ...(ownLiveGameCode ? { gameCode: ownLiveGameCode } : {}) },
          { status: 409 }
        );
      }
      const { data: existing } = await supabase
        .from('classroom_memberships')
        .select('id')
        .eq('classroom_id', classroom.id)
        .eq('student_id', userId)
        .maybeSingle();
      if (existing) return alreadyMember();

      reclaimFrom = await lookForSeat();
      if (!reclaimFrom) {
        const studentCapCheck = await canAddStudent(classroom.id, { liveLesson });
        if (seatRefused(studentCapCheck)) return fullClass();
      }
    }

    // Membership writes are service-role only; the database re-checks the seat cap atomically.
    const admin = createAdminClient();
    if (!admin) {
      logger.error('classroom join: service role key not configured');
      return NextResponse.json(
        { error: 'Failed to join classroom', detail: classifyJoinServerError('service_role_missing') },
        { status: 500 }
      );
    }
    // The database re-checks every rule before it moves the seat; on any refusal this is an ordinary join.
    if (reclaimFrom && (await reclaimSeat(admin, { classroomId: classroom.id, fromStudentId: reclaimFrom, toStudentId: userId! }))) {
      if (lockedOutOfLiveGame) return lockedOut();
      return NextResponse.json(
        {
          message: 'Welcome back',
          classroomId: classroom.id,
          alreadyMember: true,
          seatReclaimed: true,
          ...endedVerdict,
          ...(liveGameCode ? { gameCode: liveGameCode } : {}),
        },
        { status: 200 }
      );
    }

    // A client-minted guest already carries the typed name; replace it before the roster sees it.
    if (user && nameReplaced) {
      const username = deriveGuestUsername(shownName);
      const [{ error: renameError }, { error: metaError }] = await Promise.all([
        admin.from('profiles').update({ display_name: shownName, ...(username ? { username } : {}) }).eq('id', userId),
        admin.auth.admin.updateUserById(userId!, { user_metadata: { full_name: shownName, ...(username ? { username } : {}) } }),
      ]);
      if (renameError || metaError) logger.error('classroom join: name moderation rename failed:', renameError ?? metaError);
    }
    const isRehearsal = await rehearsalSeat(admin, classroom.id, rehearsal === true);
    const { error: membershipError } = await insertMembership(admin, {
      classroomId: classroom.id,
      studentId: userId!,
      isRehearsal,
      liveLesson,
    });

    if (membershipError) {
      if (membershipError.code === '23505') return alreadyMember();
      if (membershipError.message?.includes('STUDENT_LIMIT_REACHED')) return fullClass();
      logger.error('Error joining classroom:', membershipError);
      return NextResponse.json(
        { error: 'Failed to join classroom', detail: classifyJoinServerError('membership_insert', membershipError) },
        { status: 500 }
      );
    }

    if (!isRehearsal) {
      await captureStudentJoinEvents(createAdminClient(), { classroomId: classroom.id, studentId: userId });
    }
    afterResponse(() =>
      notifyFirstStudent(admin, {
        classroomId: classroom.id,
        studentId: userId!,
        isRehearsal,
        liveGameCode: ownLiveGameCode,
      }),
    );
    if (lockedOutOfLiveGame) return lockedOut();

    return NextResponse.json(
      {
        message: 'Successfully joined classroom',
        classroomId: classroom.id,
        ...(nameReplaced ? { displayName: shownName } : {}),
        ...endedVerdict,
        ...(liveGameCode ? { gameCode: liveGameCode } : {}),
      },
      { status: 200 }
    );
  } catch (err) {
    const detail = classifyJoinServerError('unhandled', err);
    logger.error(`Exception in POST /api/education/classroom/join (${detail}):`, err);
    return NextResponse.json(
      { error: 'Internal server error', detail },
      { status: 500 }
    );
  }
}

/**
 * Only a count at or past the limit is "full". A seat check that could not run
 * (lookup error, no service key) used to answer allowed:false and read to the
 * student as a full class; it now falls through to the insert, where the
 * database trigger enforces the cap atomically either way.
 */
function seatRefused(seat: { allowed: boolean; currentCount: number; limit: number | null }): boolean {
  return !seat.allowed && seat.limit !== null && seat.currentCount >= seat.limit;
}

type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

/**
 * The plain insert first: under the cap nothing changes. When the cap trigger refuses
 * it during a live lesson, the row goes through `join_classroom_live_overflow`, the one
 * write the trigger lets past the free limit (up to its ceiling). If that function is
 * not deployed yet (the migration lands with this code), the refusal stands.
 */
async function insertMembership(
  admin: AdminClient,
  args: { classroomId: string; studentId: string; isRehearsal: boolean; liveLesson: boolean },
): Promise<{ error: { code?: string; message?: string } | null }> {
  const { error } = await admin.from('classroom_memberships').insert({
    classroom_id: args.classroomId,
    student_id: args.studentId,
    ...(args.isRehearsal ? { is_rehearsal: true } : {}),
  });
  if (!error || !args.liveLesson || !error.message?.includes('STUDENT_LIMIT_REACHED')) return { error };
  const overflow = await admin.rpc('join_classroom_live_overflow', {
    p_classroom_id: args.classroomId,
    p_student_id: args.studentId,
    p_is_rehearsal: args.isRehearsal,
  });
  if (overflow.error) {
    logger.error('classroom join: live lesson overflow insert failed:', overflow.error);
    return { error };
  }
  return { error: null };
}

/** Runs after the response is sent; outside a request scope (tests, scripts) it runs detached. Never throws. */
function afterResponse(task: () => Promise<unknown>): void {
  const run = () => task().catch((err) => logger.error('classroom join: post-join task failed:', err));
  try {
    after(run);
  } catch {
    void run();
  }
}

/** A bearer the browser already holds. Unverified is not a license to mint someone else. */
function presentedSession(request: NextRequest): boolean {
  return /^Bearer\s+\S+/i.test(request.headers.get('authorization') ?? '');
}

async function teachesClassroom(classroom: { id: string; teacher_id?: string | null }, userId: string): Promise<boolean> {
  if (classroom.teacher_id) return classroom.teacher_id === userId;
  try {
    const admin = createAdminClient();
    if (!admin) return false;
    const { data } = await admin.from('classrooms').select('teacher_id').eq('id', classroom.id).maybeSingle();
    return (data as { teacher_id?: string } | null)?.teacher_id === userId;
  } catch (err) {
    // Fail open: the old behaviour (enrol) beats refusing a real student over our own lookup error.
    logger.error('classroom join: teacher check failed:', err);
    return false;
  }
}

/** Restates backend `isRecordJoinLockedOut` (its module cannot be bundled by webpack): lobby-only, teacher and seated players exempt. */
function isLockedOut(game: LiveClassroomGame, userId: string | undefined): boolean {
  if (!game.settings?.lobbyLocked || game.status === 'playing') return false;
  if (!userId) return true;
  if (userId === game.teacherId || game.playerUserIds?.includes(userId)) return false;
  return !(game.settings.lobbyLockedSeats ?? []).includes(`a:${userId}`);
}

async function rehearsalSeat(
  admin: NonNullable<ReturnType<typeof createAdminClient>>,
  classroomId: string,
  requested: boolean,
): Promise<boolean> {
  if (!requested) return false;
  const { count, error } = await admin
    .from('classroom_memberships')
    .select('id', { count: 'exact', head: true })
    .eq('classroom_id', classroomId)
    .eq('is_rehearsal', true);
  if (error) return false;
  return honorRehearsalJoin(true, count ?? 0);
}
