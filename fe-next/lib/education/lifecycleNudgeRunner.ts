// Every read throws: an unknown roster or ledger must not turn into an email.
import type { SupabaseClient } from '@supabase/supabase-js';
import logger from '@/utils/logger';
import { loadLifecycleAudience, reachFor, sendLifecycleEmail } from '@/lib/email/lifecycleUnsubscribe';
import { teacherLifecycleNudge } from '@/lib/email/templates/teacherLifecycleNudge';
import { fetchInChunks, type Result } from './pro/fetchAll';
import { claimSend, loadLedger, releaseSend } from './lifecycleLedger';
import { planLifecycleNudges, stageLedgerKind, type StageTeacher } from './lifecycleNudges';
import type { ActivationNudgeRow } from './activationNudge';
import type { TeacherLocale } from './types';
import { proUserIdsFrom, type SubscriptionRowLike } from './proGrant';
import { freePlanKeepers } from './teacherPlanAccessServer';

const LOCALES: readonly TeacherLocale[] = ['en', 'he', 'sv', 'ja', 'es', 'ru'];
const ONCE = 'once';

function must<T>(table: string, r: Result<T>): T[] {
  if (r.error) throw new Error(`${table} select failed: ${r.error.message}`);
  return r.data;
}

function stageTeachers(rows: readonly ActivationNudgeRow[]): StageTeacher[] {
  return rows
    .filter((r): r is ActivationNudgeRow & { user_id: string } => Boolean(r.user_id && r.email))
    .map((r) => ({
      userId: r.user_id,
      email: r.email.trim(),
      fullName: r.full_name || 'Teacher',
      locale: LOCALES.includes(r.locale as TeacherLocale) ? (r.locale as TeacherLocale) : 'en',
    }));
}

/**
 * These emails say "share your code" and "start a game". A teacher whose card trial ended has
 * closed classes, so only teachers on Pro or on the kept free plan get them.
 */
async function withoutClosedClasses(sb: SupabaseClient, teachers: StageTeacher[], nowMs: number): Promise<StageTeacher[]> {
  const ids = [...new Set(teachers.map((t) => t.userId))];
  const keepers = await freePlanKeepers(sb, ids);
  if (keepers === null) return teachers;
  const rest = ids.filter((id) => !keepers.has(id));
  if (rest.length === 0) return teachers;
  const subs = must('subscriptions', await fetchInChunks<SubscriptionRowLike & { user_id: string }>(
    sb, 'subscriptions', 'id, user_id, tier, status, source, current_period_end, provider_event_at', 'user_id', rest,
  ));
  const pro = proUserIdsFrom(subs, nowMs);
  return teachers.filter((t) => keepers.has(t.userId) || pro.has(t.userId));
}

export async function runLifecycleStageNudges(
  sb: SupabaseClient,
  args: { rows: readonly ActivationNudgeRow[]; dry: boolean; nowMs: number },
) {
  const everyone = stageTeachers(args.rows);
  const teachers = await withoutClosedClasses(sb, everyone, args.nowMs);
  const userIds = [...new Set(teachers.map((t) => t.userId))];
  if (userIds.length === 0) return { due: 0, sent: 0, failed: 0, skipped: { testAccount: 0, cooldown: 0 } };

  const classrooms = must('classrooms', await fetchInChunks<{ id: string; teacher_id: string; created_at: string; join_code: string | null; language: string | null }>(
    sb, 'classrooms', 'id, teacher_id, created_at, join_code, language', 'teacher_id', userIds,
  ));
  const teacherOf = new Map(classrooms.map((c) => [c.id, c.teacher_id]));
  const [members, rounds, tests, ledger, paid] = await Promise.all([
    fetchInChunks<{ classroom_id: string; student_id: string; is_rehearsal?: boolean }>(
      sb, 'classroom_memberships', 'id, classroom_id, student_id, is_rehearsal', 'classroom_id', classrooms.map((c) => c.id),
    ),
    fetchInChunks<{ teacher_id: string; completed_at: string; player_count: number | null }>(
      sb, 'classroom_rounds', 'id, teacher_id, completed_at, player_count', 'teacher_id', userIds,
      [{ op: 'gte', column: 'player_count', value: 1 }, { op: 'notNull', column: 'completed_at' }],
    ),
    fetchInChunks<{ id: string }>(sb, 'profiles', 'id', 'id', userIds, [{ op: 'eq', column: 'is_test_account', value: true }]),
    loadLedger(sb, userIds),
    fetchInChunks<{ id: string }>(
      sb, 'profiles', 'id', 'id', userIds, [{ op: 'eq', column: 'utm_medium', value: 'paid' }],
    ),
  ]);

  const studentCounts = new Map<string, number>();
  for (const m of must('classroom_memberships', members)) {
    if (m.student_id === teacherOf.get(m.classroom_id)) continue;
    if (m.is_rehearsal) continue;
    studentCounts.set(m.classroom_id, (studentCounts.get(m.classroom_id) ?? 0) + 1);
  }

  const plan = planLifecycleNudges(teachers, {
    classrooms: classrooms.map((c) => ({ id: c.id, teacherId: c.teacher_id, createdAt: c.created_at, joinCode: c.join_code, language: c.language })),
    studentCounts,
    liveRounds: must('classroom_rounds', rounds).map((r) => ({
      teacherId: r.teacher_id, completedAt: r.completed_at, playerCount: r.player_count ?? 0,
    })),
    ledger,
    testUserIds: new Set(must('profiles', tests).map((p) => p.id)),
    paidDay0UserIds: new Set(must('profiles', paid).map((p) => p.id)),
  }, args.nowMs);

  const audience = await loadLifecycleAudience(sb, plan.due.map((d) => d.userId), { mint: !args.dry });
  const due = plan.due.flatMap((d) => {
    const reach = reachFor(audience, [d.userId]);
    return 'token' in reach ? [{ ...d, token: reach.token }] : [];
  });

  if (args.dry) {
    return { dry: true, due: due.length, skipped: plan.skipped, plan: due.map((d) => ({ email: d.email, stage: d.stage })) };
  }

  let sent = 0;
  let failed = 0;
  for (const d of due) {
    const key = { userId: d.userId, kind: stageLedgerKind(d.stage), periodKey: ONCE };
    if (!(await claimSend(sb, key))) continue;
    const tpl = teacherLifecycleNudge({ fullName: d.fullName, locale: d.locale, stage: d.stage, classroom: d.classroom });
    const result = await sendLifecycleEmail({
      to: d.email, subject: tpl.subject, html: tpl.html, replyTo: tpl.replyTo, locale: d.locale, token: d.token,
    });
    // An address that can't take mail is not a failure: keep the claim, so nothing retries it.
    if (result.skipped) continue;
    if (!result.ok) {
      failed++;
      await releaseSend(sb, key);
      logger.error(`[Lifecycle Nudge] send failed for ${d.email} (${d.stage}): ${result.error}`);
      continue;
    }
    sent++;
  }
  logger.log(`[Lifecycle Nudge] ${sent} sent, ${failed} failed of ${due.length} due; skipped ${JSON.stringify(plan.skipped)}`);
  return { due: due.length, sent, failed, skipped: plan.skipped };
}
