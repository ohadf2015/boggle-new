import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import logger from '@/utils/logger';
import { calculatePracticeXp, type PracticeSessionXp } from '@/backend/modules/educationXpManager';
import { checkApiRateLimit } from '@/lib/apiRateLimit';
import { CLASS_ADDRESS_LIMIT } from '@/lib/education/classAddressLimit';
import { canStudentPracticeLesson } from '@/lib/education/lessonAccess';
import { WORDCRAFT_SESSION_MODE } from '@/lib/education/wordcraftAssignment';
import { findSatisfiedAssignment, stampAssignmentCompletion, stampAssignmentStartForLesson } from '@/lib/education/assignmentCompletion';
import { captureStudentReturned } from '@/lib/education/studentReturnTelemetry';
import { gateWordCraftCompletion } from '@/lib/education/wordcraftCompletionGate';
import { practiceWordCounts } from '@/lib/education/practiceWordCounts';
import { allowedPracticeXp, capPracticeXpInput, readPracticeXpLimits } from '@/lib/education/practiceXpLimits';
import { isQuestBetaUser } from '@/lib/education/questBetaAccess';
import { MISSED_REVIEW_SESSION_MODE, startSessionSchema, tooManyRequests, updateSessionSchema } from '@/lib/education/practiceSessionSchemas';
import { grantPlayerXp, levelUpOf } from '@/backend/modules/xpGrant';
import { readAwardState, type AwardState } from '@/lib/education/grantStudentAwards';
import { grantPracticeRewards } from '@/lib/education/practiceRewards';
import { nextPracticeStreak, utcDay, type PracticeStreak } from '@/lib/education/practiceStreak';
import { recordPracticeWordReviews } from '@/lib/education/practiceWordReviews';

/**
 * GET /api/education/practice
 * Get practice sessions or progress
 * Query params:
 *   - sessionId: Get specific session
 *   - lessonId: Get all sessions for a lesson
 *   - progress: If true, get aggregated progress
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const user = await getAuthedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');
    const lessonId = searchParams.get('lessonId');
    const studentId = searchParams.get('studentId');
    const getProgress = searchParams.get('progress') === 'true';

    // Get single session by ID
    if (sessionId) {
      const { data: session, error } = await supabase
        .from('practice_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (error) {
        logger.error('Error fetching session:', error);
        return NextResponse.json({ error: 'Session not found' }, { status: 404 });
      }

      // Verify ownership (student or teacher of the lesson)
      if (session.student_id !== user.id) {
        const { data: lesson } = await supabase
          .from('vocabulary_lessons')
          .select('teacher_id')
          .eq('id', session.lesson_id)
          .single();

        if (!lesson || lesson.teacher_id !== user.id) {
          return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
        }
      }

      return NextResponse.json({ session });
    }

    // Get progress or sessions for a lesson
    if (!lessonId) {
      return NextResponse.json({ error: 'lessonId is required' }, { status: 400 });
    }

    // Determine whose sessions to fetch
    const targetStudentId = studentId || user.id;

    // If viewing another student's data, verify teacher access
    if (studentId && studentId !== user.id) {
      const { data: lesson } = await supabase
        .from('vocabulary_lessons')
        .select('teacher_id')
        .eq('id', lessonId)
        .single();

      if (!lesson || lesson.teacher_id !== user.id) {
        return NextResponse.json({ error: 'Not authorized to view student data' }, { status: 403 });
      }
    }

    // Get aggregated progress
    if (getProgress) {
      const { data: progress, error } = await supabase
        .from('student_practice_progress')
        .select('*')
        .eq('student_id', targetStudentId)
        .eq('lesson_id', lessonId)
        .single();

      if (error && error.code !== 'PGRST116') { // Not found is ok
        logger.error('Error fetching progress:', error);
        return NextResponse.json({ error: 'Failed to fetch progress' }, { status: 500 });
      }

      // Get mastery level. A failed RPC used to be swallowed into
      // 'not_started', which hid the vocabulary_words 42P01 for days — log it.
      const { data: masteryResult, error: masteryError } = await supabase
        .rpc('calculate_lesson_mastery', {
          p_student_id: targetStudentId,
          p_lesson_id: lessonId,
        });

      if (masteryError) {
        logger.error('calculate_lesson_mastery RPC failed:', masteryError);
      }

      return NextResponse.json({
        progress: progress || {
          student_id: targetStudentId,
          lesson_id: lessonId,
          total_flashcards_reviewed: 0,
          total_flashcards_correct: 0,
          total_practice_score: 0,
          total_vocabulary_words_found: 0,
          flashcard_sessions: 0,
          solo_board_sessions: 0,
          warmup_sessions: 0,
          word_list_views: 0,
          matching_sessions: 0,
          spelling_sessions: 0,
          blitz_sessions: 0,
          total_practice_time_seconds: 0,
          last_practice_at: null,
        },
        mastery: masteryResult || 'not_started',
      });
    }

    // Get all sessions for the lesson
    const { data: sessions, error } = await supabase
      .from('practice_sessions')
      .select('*')
      .eq('student_id', targetStudentId)
      .eq('lesson_id', lessonId)
      .order('started_at', { ascending: false });

    if (error) {
      logger.error('Error fetching sessions:', error);
      return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
    }

    return NextResponse.json({ sessions: sessions || [] });
  } catch (error) {
    logger.error('GET practice error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/education/practice
 * Start a new practice session
 */
export async function POST(request: NextRequest) {
  const limit = checkApiRateLimit(request, 'education-practice', CLASS_ADDRESS_LIMIT);
  if (!limit.success) return tooManyRequests(limit.retryAfter);

  try {
    const supabase = await createClient();

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parseResult = startSessionSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parseResult.error.issues },
        { status: 400 }
      );
    }

    const { lessonId, practiceType, focus, variant } = parseResult.data;

    // Access = owns the lesson or is in its classroom; `lesson_assignments` is metadata, never
    // the gate (lib/education/lessonAccess.ts). Service-role read: the student's own session sees
    // zero rows / error: null under the assignment-shaped `vocabulary_lessons` RLS policy.
    const admin = createAdminClient();
    if (!admin) {
      logger.error('POST practice: service-role client unavailable');
      return NextResponse.json({ error: 'Service unavailable' }, { status: 503 });
    }

    if (practiceType === 'daily_quest' && !(await isQuestBetaUser(admin, user.id))) {
      return NextResponse.json({ error: 'Not available' }, { status: 403 });
    }

    const hasAccess = await canStudentPracticeLesson(admin, user.id, lessonId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Not authorized to practice this lesson' },
        { status: 403 }
      );
    }

    // Create practice session. Targeted vocab practice also records WHICH
    // skill was drilled (mode + results JSON) so teachers can see it later.
    const insertData: Record<string, unknown> = {
      student_id: user.id,
      lesson_id: lessonId,
      practice_type: practiceType,
    };
    if (practiceType === 'vocab_focus' && focus) {
      insertData.mode = practiceType;
      insertData.results = { focus };
    }
    if ((practiceType === 'solo_board' && variant === WORDCRAFT_SESSION_MODE) || (practiceType === 'flashcard' && variant === MISSED_REVIEW_SESSION_MODE)) {
      insertData.mode = variant;
    }
    const { data: session, error } = await supabase
      .from('practice_sessions')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      logger.error('Error creating practice session:', error);
      return NextResponse.json({ error: 'Failed to create session' }, { status: 500 });
    }

    void captureStudentReturned(admin, { studentId: user.id, gameMode: variant ?? practiceType, surface: 'practice', lessonId });
    // Assignment loop: stamp the student's start on the lesson's assignment
    // (student_lesson_progress row, completed_at null) so the student gets a
    // resume card and the teacher sees started-but-unfinished. Fire-and-forget
    // — a stamp failure must not break session creation.
    void stampAssignmentStartForLesson(supabase, { studentId: user.id, lessonId });
    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    logger.error('POST practice error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PATCH /api/education/practice
 * Update a practice session (progress, completion)
 */
export async function PATCH(request: NextRequest) {
  const limit = checkApiRateLimit(request, 'education-practice', CLASS_ADDRESS_LIMIT);
  if (!limit.success) return tooManyRequests(limit.retryAfter);

  try {
    const supabase = await createClient();

    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const parseResult = updateSessionSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parseResult.error.issues },
        { status: 400 }
      );
    }

    const { sessionId, completed: completionRequested, wordResults, ...updateData } = parseResult.data;

    // Verify user owns the session + idempotency guard.
    // PERF: the extra columns are exactly the ones the completion path needs to
    // score the session. Reading them here (same round trip as the ownership
    // check) is what lets the handler compute xp_awarded BEFORE the write, so
    // completion is one write instead of two.
    const { data: existing, error: existingError } = await supabase
      .from('practice_sessions')
      .select(
        'id, student_id, lesson_id, completed_at, practice_type, mode, cards_reviewed, cards_correct, vocabulary_words_found, words_found, words_correct, words_attempted, max_combo'
      )
      .eq('id', sessionId)
      .eq('student_id', user.id)
      .single();

    if (existingError || !existing) {
      return NextResponse.json(
        { error: 'Session not found or not authorized' },
        { status: 403 }
      );
    }
    if (existing.practice_type === 'daily_quest' && !(await isQuestBetaUser(createAdminClient(), user.id))) {
      return NextResponse.json({ error: 'Not available' }, { status: 403 });
    }

    // Idempotency guard: if already completed, return existing session without re-awarding XP.
    // Only the three guard columns are returned — the wider select above is an
    // internal optimisation and must not change this response shape.
    if (existing.completed_at) {
      return NextResponse.json({
        session: {
          id: existing.id,
          student_id: existing.student_id,
          completed_at: existing.completed_at,
        },
      });
    }

    // Build update object with snake_case keys
    const updateObj: Record<string, unknown> = {};
    if (updateData.cardsReviewed !== undefined) updateObj.cards_reviewed = updateData.cardsReviewed;
    if (updateData.cardsCorrect !== undefined) updateObj.cards_correct = updateData.cardsCorrect;
    if (updateData.wordsFound !== undefined) updateObj.words_found = updateData.wordsFound;
    if (updateData.vocabularyWordsFound !== undefined) updateObj.vocabulary_words_found = updateData.vocabularyWordsFound;
    if (updateData.totalScore !== undefined) updateObj.total_score = updateData.totalScore;
    if (updateData.wordsAttempted !== undefined) updateObj.words_attempted = updateData.wordsAttempted;
    if (updateData.wordsCorrect !== undefined) updateObj.words_correct = updateData.wordsCorrect;
    if (updateData.accuracy !== undefined) updateObj.accuracy = updateData.accuracy;
    if (updateData.maxCombo !== undefined) updateObj.max_combo = updateData.maxCombo;
    if (updateData.timeSpentSeconds !== undefined) updateObj.time_spent_seconds = updateData.timeSpentSeconds;
    // Word Craft homework: below the bar = attempted (no completed_at/XP/stamp) — decided here, never by the client.
    const gate = await gateWordCraftCompletion(existing.mode === WORDCRAFT_SESSION_MODE && completionRequested ? createAdminClient() : null,
      { requested: completionRequested, sessionMode: existing.mode, lessonId: existing.lesson_id, ...updateData });
    const completed = gate.completed;
    if (gate.vocabularyWordsFound) updateObj.vocabulary_words_found = gate.vocabularyWordsFound;
    if (gate.results) updateObj.results = gate.results;
    if (completed) updateObj.completed_at = new Date().toISOString();

    // Server-side XP recalculation (H3 fix: never trust client-supplied xpAwarded).
    // PERF: scored from the MERGED row (what the session will look like after the
    // write) rather than from the write's return value, so xp_awarded goes into
    // the same UPDATE instead of costing a second write to the same row.
    let serverCalculatedXp = 0;
    let streakDays = 0;
    let satisfiedAssignment: { id: string; classroomId: string | null } | null = null;
    let awardState: AwardState | null = null;
    let nextStreak: PracticeStreak | null = null;

    if (completed) {
      const merged = { ...existing, ...updateObj } as typeof existing & Record<string, unknown>;
      const practiceType = merged.practice_type || merged.mode;
      const xpType = practiceType === 'solo_board' ? 'solo_board'
        : practiceType === 'warmup' ? 'solo_board'
        : practiceType === 'flashcard' ? 'flashcard'
        : practiceType === 'matching' ? 'matching'
        : practiceType === 'spelling' ? 'spelling'
        : practiceType === 'blitz' ? 'blitz'
        : practiceType === 'vocab_focus' ? 'flashcard' // 4-choice quiz → cards reviewed/correct
        : practiceType === 'daily_quest' ? 'daily_quest'
        : 'flashcard';

      const xpSession: PracticeSessionXp = {
        type: xpType,
        sessionData: {
          cardsReviewed: merged.cards_reviewed,
          cardsCorrect: merged.cards_correct,
          vocabularyWordsFound: merged.vocabulary_words_found || [],
          pairsMatched: merged.words_correct,
          totalPairs: merged.words_attempted,
          wordsSpelled: merged.words_correct,
          spellingStreak: merged.max_combo || 0,
          blitzWordsFound: merged.words_correct || (merged.words_found?.length ?? 0),
          blitzMaxCombo: merged.max_combo || 0,
        },
      };

      // B1 fix: streak for the bonus. In the same wave: which assignment (if any)
      // this round satisfies — the teacher's tracking reads the stamp below.
      const [{ data: progressData }, foundAssignment, xpLimits, awardsBefore] = await Promise.all([
        supabase.from('student_lesson_progress').select('current_streak, longest_streak, last_practice_date')
          .eq('student_id', existing.student_id).eq('lesson_id', existing.lesson_id).single(),
        findSatisfiedAssignment(supabase, {
          lessonId: existing.lesson_id,
          studentId: existing.student_id,
          sessionMode: existing.mode,
          extraWords: [
            ...(Array.isArray(merged.words_found) ? merged.words_found : []),
            ...(wordResults ?? []).map((r) => r.word),
          ],
          wordsAttempted:
            merged.words_attempted && typeof merged.words_attempted === 'object' && !Array.isArray(merged.words_attempted)
              ? (merged.words_attempted as Record<string, { attempts?: number }>)
              : null,
          vocabularyWordsFound: Array.isArray(merged.vocabulary_words_found) ? merged.vocabulary_words_found : [],
        })
          .catch((err) => { logger.error('Assignment lookup failed:', err); return null; }),
        readPracticeXpLimits(createAdminClient, { studentId: existing.student_id, lessonId: existing.lesson_id, nowMs: Date.now() }),
        readAwardState(createAdminClient, existing.student_id),
      ]);
      satisfiedAssignment = foundAssignment;
      awardState = awardsBefore;

      nextStreak = nextPracticeStreak(progressData, utcDay(Date.now()));
      streakDays = nextStreak.current;
      serverCalculatedXp = xpLimits
        ? allowedPracticeXp(
            calculatePracticeXp({
              ...xpSession,
              sessionData: capPracticeXpInput(xpSession.sessionData, xpLimits.deckSize),
              streakDays,
            }).totalXp,
            xpLimits.xpLast24h,
            { type: practiceType, questsLast24h: xpLimits.questsLast24h },
          )
        : 0;

      // Always write server-calculated XP (even if 0) to prevent client value sticking (B7 fix)
      updateObj.xp_awarded = serverCalculatedXp;
      // After scoring: client-reported counts belong on the report, not in the XP input.
      Object.assign(updateObj, practiceWordCounts(updateData));
    }

    // PERF: the session write and the two XP RPCs write to three independent
    // tables and none of them reads another's result, so they travel as ONE
    // round trip instead of three.
    // Trade-off, deliberate: if the session write fails while the RPCs succeed,
    // a client retry re-awards XP (award_education_xp and increment_player_xp are
    // blind increments, not idempotent). Previously the write was awaited first so
    // that could not happen. It needs the write to fail on a row whose ownership
    // SELECT succeeded milliseconds earlier.
    const sessionWrite = supabase
      .from('practice_sessions')
      .update(updateObj)
      .eq('id', sessionId)
      .select('*')
      .single();

    const shouldAwardXp = Boolean(completed) && serverCalculatedXp > 0;

    const awardEducationXp = shouldAwardXp
      ? Promise.resolve(
          supabase.rpc('award_education_xp', {
            p_student_id: existing.student_id,
            p_xp_amount: serverCalculatedXp,
            p_lesson_id: existing.lesson_id,
          })
        )
      : Promise.resolve(null);

    // BUG-02 fix: also bump global profile XP (single server-owned write path).
    // Previously the client called /api/education/record-xp separately, double-counting profile XP.
    const incrementProfileXp = shouldAwardXp
      ? grantPlayerXp(supabase, existing.student_id, serverCalculatedXp)
      : Promise.resolve(null);

    const stampAssignment = satisfiedAssignment ? stampAssignmentCompletion(supabase, { studentId: existing.student_id,
      lessonId: existing.lesson_id, assignmentId: satisfiedAssignment.id, classroomId: satisfiedAssignment.classroomId }).catch((err) => { logger.error('Assignment stamp failed:', err); return false; })
      : Promise.resolve(null);

    const wordMemory = completed
      ? recordPracticeWordReviews(createAdminClient, { studentId: existing.student_id, lessonId: existing.lesson_id,
          practiceType: existing.practice_type, mode: existing.mode, wordResults, nowMs: Date.now() })
          .catch((err) => logger.error('Word memory update failed:', err))
      : Promise.resolve();

    const [{ data: session, error }, xpResult, profileXp, stamped] = await Promise.all([
      sessionWrite,
      awardEducationXp,
      incrementProfileXp,
      stampAssignment,
      wordMemory,
    ]);

    if (error) {
      logger.error('Error updating session:', error);
      return NextResponse.json({ error: 'Failed to update session' }, { status: 500 });
    }

    if (shouldAwardXp) {
      if (xpResult?.error) {
        logger.error('Failed to award education XP:', xpResult.error);
      } else {
        logger.info(
          'EDUCATION',
          `Awarded ${serverCalculatedXp} XP (server-calculated, streak=${streakDays}d) to student ${existing.student_id} for lesson ${existing.lesson_id}`
        );
      }
    }

    const xpSaved = shouldAwardXp && !xpResult?.error;
    const rewards = completed && (xpSaved || !shouldAwardXp)
      ? await grantPracticeRewards({ getAdmin: createAdminClient, awardState, studentId: existing.student_id,
          lessonId: existing.lesson_id, xp: xpSaved ? serverCalculatedXp : 0, streak: xpSaved ? nextStreak : null })
      : null;

    return NextResponse.json({ session, assignmentCompleted: stamped === true, levelUp: levelUpOf(profileXp),
      newAwards: rewards?.newAwards ?? null, practiceStreak: rewards?.practiceStreak ?? null });
  } catch (error) {
    logger.error('PATCH practice error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
