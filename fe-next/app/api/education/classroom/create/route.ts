import { NextRequest, NextResponse, after } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { z } from 'zod';
import logger from '@/utils/logger';
import { canCreateClass } from '@/lib/subscriptions';
import { captureEduServerEvents } from '@/backend/utils/educationTelemetry';
import { buildClassroomCreatedEvent, isQaEmail } from '@/backend/utils/educationRoundTelemetry';
import { isAnyTestAccount } from '@/lib/education/eduTestAccount';
import { createAdminClient } from '@/utils/supabase/admin';
import {
  buildTeacherActivationFunnelStepEvent,
  resolveTeacherActivationPlan,
} from '@/lib/education/teacherActivationFunnelServer';
import { emitTeacherFunnelStep } from '@/lib/education/teacherFunnelStepServer';
import { EDUCATION_LANGUAGES } from '@/lib/supabase/education/types';
import { parseCapDetail } from '@/lib/education/capDetail';
import { TEACHER_CARD_REQUIRED } from '@/lib/education/teacherPlanRule';
import { classCreatedWhileAtStudentCap } from '@/lib/education/atCapWorkaround';
import { autoSendClassLink } from '@/lib/education/classLinkAutoSend';

const createClassroomSchema = z.object({
  name: z.string().trim().min(1).max(100),
  language: z.enum(EDUCATION_LANGUAGES),
  /** The page language, for the automatic class-link email; the class's own language stays `language`. */
  uiLocale: z.string().max(10).optional().nullable(),
});

/**
 * POST /api/education/classroom/create
 * Create a new classroom with subscription tier enforcement
 *
 * Response codes:
 * - 201: Classroom created
 * - 400: Invalid input
 * - 401: Unauthorized
 * - 403: Limit reached (CLASS_LIMIT_REACHED), or no card trial yet (TEACHER_CARD_REQUIRED)
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse request body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    // Validate input
    const parsed = createClassroomSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, language, uiLocale } = parsed.data;

    // Check subscription tier limits
    const capCheck = await canCreateClass(user.id);
    if (!capCheck.allowed) {
      return NextResponse.json(
        {
          error: capCheck.needsCard ? TEACHER_CARD_REQUIRED : 'CLASS_LIMIT_REACHED',
          message: capCheck.reason,
          currentCount: capCheck.currentCount,
          limit: capCheck.limit,
        },
        { status: 403 }
      );
    }

    // Create classroom in Supabase
    const supabase = await createClient();

    // Once-only funnel gate for the first_classroom step, counted BEFORE the
    // insert. A read failure (null) skips only the funnel event — the insert,
    // the cap check and edu_classroom_created are all untouched.
    let classroomsBeforeInsert: number | null = null;
    try {
      const { count, error: countError } = await supabase
        .from('classrooms')
        .select('id', { count: 'exact', head: true })
        .eq('teacher_id', user.id);
      if (!countError && typeof count === 'number') {
        classroomsBeforeInsert = count;
      }
    } catch {
      /* funnel gate unreadable — insert proceeds, step is skipped */
    }

    const { data: classroom, error: createError } = await supabase
      .from('classrooms')
      .insert({
        teacher_id: user.id,
        name,
        language,
      })
      .select()
      .single();

    if (createError) {
      if (createError.message?.includes('CLASS_LIMIT_REACHED')) {
        const cap = parseCapDetail(createError.details);
        if (cap.cardRequired) return NextResponse.json({ error: TEACHER_CARD_REQUIRED }, { status: 403 });
        return NextResponse.json(
          {
            error: 'CLASS_LIMIT_REACHED',
            message: `You've reached the free tier limit of ${cap.limit ?? capCheck.limit} classes. Upgrade to Pro for unlimited classes.`,
            currentCount: cap.currentCount ?? capCheck.currentCount,
            limit: cap.limit ?? capCheck.limit,
          },
          { status: 403 }
        );
      }
      logger.error('Error creating classroom:', createError);
      return NextResponse.json(
        { error: 'Failed to create classroom' },
        { status: 500 }
      );
    }

    const isTestAccount = isQaEmail(user.email) || (await isAnyTestAccount(createAdminClient(), [user.id]));
    captureEduServerEvents([
      buildClassroomCreatedEvent({ teacherId: user.id, classroomId: classroom.id, language, isTestAccount }),
    ]);

    // First classroom ever → activation funnel step 2. Completed is NOT
    // emitted here; it fires client-side on the first assignment.
    if (classroomsBeforeInsert === 0) {
      captureEduServerEvents([
        buildTeacherActivationFunnelStepEvent({
          teacherId: user.id,
          step: 'first_classroom',
          locale: language,
          plan: await resolveTeacherActivationPlan(user.id),
          isTestAccount,
        }),
      ]);
      emitTeacherFunnelStep({
        teacherId: user.id,
        step: 'classroom_created',
        isTestAccount,
        locale: language,
        classroomId: classroom.id,
      });
    }

    try {
      const admin = createAdminClient();
      if (admin && !isTestAccount) {
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        const { data } = await admin
          .from('subscription_events')
          .select('created_at, payload')
          .eq('user_id', user.id)
          .in('event_type', ['teacher_trial_paywall_viewed', 'student_cap_impression'])
          .gte('created_at', since);
        const impressions = (data ?? []).map((row) => {
          const payload = (row as { payload?: { placement?: string } }).payload;
          return {
            at: String((row as { created_at?: string }).created_at ?? ''),
            placement: payload?.placement ?? null,
          };
        });
        if (classCreatedWhileAtStudentCap(impressions, Date.now())) {
          captureEduServerEvents([{
            distinctId: user.id,
            event: 'teacher_class_created_while_at_cap',
            properties: { teacher_id: user.id, classroom_id: classroom.id, locale: language },
          }]);
          await admin.from('subscription_events').insert({
            user_id: user.id,
            event_type: 'teacher_class_created_while_at_cap',
            payload: { classroom_id: classroom.id, locale: language },
          });
        }
      }
    } catch {
      /* analytics must never fail class creation */
    }

    // New teachers leave before Teacher Home; email the class link now, after the response so creation stays fast.
    runAfterResponse(() => autoSendClassLink({
      admin: createAdminClient(),
      user: { id: user.id, email: user.email },
      room: { id: classroom.id, name: classroom.name ?? name, join_code: classroom.join_code ?? null, language: classroom.language ?? language },
      classesBefore: classroomsBeforeInsert,
      locale: uiLocale,
      isTestAccount,
    }));

    return NextResponse.json(
      {
        data: classroom,
        message: 'Classroom created successfully',
      },
      { status: 201 }
    );
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error';
    logger.error('Exception in POST /api/education/classroom/create:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/** Runs after the response is sent; outside a request scope (tests, scripts) it runs detached. Never throws. */
function runAfterResponse(task: () => Promise<unknown>): void {
  const run = () => task().catch((err) => logger.error('classroom create: post-create task failed:', err));
  try {
    after(run);
  } catch {
    void run();
  }
}
