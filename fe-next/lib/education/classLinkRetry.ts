/**
 * Second chance for the automatic class-link email. It goes out right after a class is made (classLinkAutoSend.ts),
 * but a refusal from the mail provider (Dec 18: the shared daily quota was used up) loses it for good: the claim is
 * released and nothing tries again. This picks up every class made in the last 2 days that would have qualified and
 * has no class_link_auto claim, and sends it now. Runs hourly (cron teacher-class-link-retry), so a quota refusal is
 * retried soon after the UTC reset. Logged as growth:class_link_send_result { source: 'class_created_retry' }.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { captureEduServerEvents } from '@/backend/utils/educationTelemetry';
import { CLASS_LINK_AUTO_KIND, classLinkAutoPeriodKey } from './classLink';
import { CLASS_LINK_AUTO_MAX_PRIOR_CLASSES } from './classLinkAutoSend';
import { sendClassLinkEmail, type ClassLinkSendResult } from './classLinkSend';
import { fetchInChunks } from './pro/fetchAll';

export const RETRY_LOOKBACK_MS = 48 * 60 * 60_000;
/** Leave the first send (after the create response) time to finish before treating a class as missed. */
export const RETRY_MIN_AGE_MS = 15 * 60_000;
export const CLASS_LINK_RETRY_SOURCE = 'class_created_retry';

export interface RetryClassRow { id: string; teacher_id: string | null; name: string | null; join_code: string | null; language: string | null; created_at: string }
interface LedgerRow { user_id: string; kind: string; period_key: string }

/** Classes the automatic send should have covered and did not: recent, settled, a teacher's first few, no claim yet. */
export function missedClasses(
  recent: RetryClassRow[],
  teacherClasses: Array<Pick<RetryClassRow, 'id' | 'teacher_id' | 'created_at'>>,
  ledger: LedgerRow[],
  testTeacherIds: ReadonlySet<string>,
  nowMs: number,
): RetryClassRow[] {
  const claimed = new Set(ledger.filter((r) => r.kind === CLASS_LINK_AUTO_KIND).map((r) => r.period_key));
  const earlier = (c: RetryClassRow) =>
    teacherClasses.filter((o) => o.teacher_id === c.teacher_id && o.id !== c.id && o.created_at < c.created_at).length;
  return recent.filter((c) => {
    if (!c.teacher_id || !c.join_code || testTeacherIds.has(c.teacher_id)) return false;
    const age = nowMs - Date.parse(c.created_at);
    if (age < RETRY_MIN_AGE_MS || age > RETRY_LOOKBACK_MS) return false;
    if (claimed.has(classLinkAutoPeriodKey(c.id))) return false;
    return earlier(c) < CLASS_LINK_AUTO_MAX_PRIOR_CLASSES;
  });
}

type Admin = Pick<SupabaseClient, 'from'> & { auth?: { admin?: { getUserById: (id: string) => Promise<{ data: { user: { email?: string | null } | null } }> } } };

async function authEmail(admin: Admin, userId: string): Promise<string | null> {
  try {
    const res = await admin.auth?.admin?.getUserById(userId);
    return res?.data.user?.email ?? null;
  } catch {
    return null;
  }
}

export interface RetrySummary { missed: number; results: Record<string, number> }

export async function retryMissedClassLinks(admin: Admin, now = new Date()): Promise<RetrySummary> {
  const since = new Date(now.getTime() - RETRY_LOOKBACK_MS).toISOString();
  const { data, error } = await admin
    .from('classrooms')
    .select('id, teacher_id, name, join_code, language, created_at')
    .gte('created_at', since)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) throw new Error(`classrooms select failed: ${error.message}`);
  const recent = (data ?? []) as RetryClassRow[];
  const teacherIds = [...new Set(recent.map((c) => c.teacher_id).filter((t): t is string => !!t))];
  if (teacherIds.length === 0) return { missed: 0, results: {} };

  const [all, profiles, ledger] = await Promise.all([
    fetchInChunks<Pick<RetryClassRow, 'id' | 'teacher_id' | 'created_at'>>(admin, 'classrooms', 'id, teacher_id, created_at', 'teacher_id', teacherIds),
    fetchInChunks<{ id: string; is_test_account: boolean | null }>(admin, 'profiles', 'id, is_test_account', 'id', teacherIds),
    fetchInChunks<LedgerRow>(admin, 'teacher_lifecycle_sends', 'user_id, kind, period_key', 'user_id', teacherIds,
      [{ op: 'eq', column: 'kind', value: CLASS_LINK_AUTO_KIND }], ['user_id', 'kind', 'period_key']),
  ]);
  if (all.error) throw new Error(`classrooms select failed: ${all.error.message}`);
  if (profiles.error) throw new Error(`profiles select failed: ${profiles.error.message}`);
  if (ledger.error) throw new Error(`teacher_lifecycle_sends select failed: ${ledger.error.message}`);
  const tests = new Set(profiles.data.filter((p) => p.is_test_account).map((p) => p.id));

  const missed = missedClasses(recent, all.data, ledger.data, tests, now.getTime());
  const results: Record<string, number> = {};
  for (const room of missed) {
    const teacherId = room.teacher_id!;
    let out: ClassLinkSendResult;
    try {
      out = await sendClassLinkEmail({ admin, user: { id: teacherId, email: await authEmail(admin, teacherId) }, room, trigger: 'auto', now });
    } catch {
      out = { result: 'send_failed' };
    }
    results[out.result] = (results[out.result] ?? 0) + 1;
    captureEduServerEvents([{
      distinctId: teacherId,
      event: 'growth:class_link_send_result',
      properties: { classroom_id: room.id, source: CLASS_LINK_RETRY_SOURCE, result: out.result },
    }]);
    // The mail provider still refuses: later classes would fail the same way, so wait for the next run.
    if (out.result === 'send_failed') break;
  }
  return { missed: missed.length, results };
}
