import { checkTeacherSubscription } from '@/lib/subscriptions';
import { teacherPlanAccess } from '@/lib/education/teacherPlanAccessServer';
import type { TeacherPlanAccess } from '@/lib/education/teacherPlanRule';
import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';
import { captureApiError } from '@/utils/sentry';
import { AI_LIST_DAILY_CAP, aiListAllowance, monthStartUtc, type AiListAllowance } from './aiWordList';

const TABLE = 'teacher_ai_list_generations';

async function readAccess(userId: string): Promise<TeacherPlanAccess | null> {
  try {
    return await teacherPlanAccess(userId, await checkTeacherSubscription(userId));
  } catch (error) {
    logger.warn('ai-list: plan lookup failed, allowing', error);
    return null;
  }
}

const hasProFrom = (access: TeacherPlanAccess | null): boolean | null => (access === null ? null : access === 'pro');

/** Each list is a paid model call, so a teacher who has not started the card trial has none. */
const NO_LISTS_YET: AiListAllowance = { allowed: false, unlimited: false, used: 0, limit: 0 };

async function countThisMonth(userId: string, now: Date): Promise<number | null> {
  try {
    const admin = createAdminClient();
    if (!admin) {
      logger.warn('ai-list: no service client, allowing');
      return null;
    }
    const { count, error } = await admin
      .from(TABLE)
      .select('id', { count: 'exact', head: true })
      .eq('teacher_id', userId)
      .gte('created_at', monthStartUtc(now));
    if (error || typeof count !== 'number') {
      logger.warn('ai-list: usage count failed, allowing', error);
      return null;
    }
    return count;
  } catch (error) {
    logger.warn('ai-list: usage count threw, allowing', error);
    return null;
  }
}

export async function readAiListAllowance(userId: string, now = new Date()): Promise<AiListAllowance> {
  const access = await readAccess(userId);
  if (access === 'needs_card') return NO_LISTS_YET;
  const hasPro = hasProFrom(access);
  if (hasPro !== false) return aiListAllowance({ hasPro, used: null });
  return aiListAllowance({ hasPro, used: await countThisMonth(userId, now) });
}

export type AiListReservation =
  | { status: 'reserved'; id: string | null; allowance: AiListAllowance }
  | { status: 'limit'; allowance: AiListAllowance }
  | { status: 'daily' };

function reportReserveFailure(userId: string, error: unknown): void {
  logger.error('ai-list: reserve failed, allowing', error);
  captureApiError(error instanceof Error ? error : new Error(`ai-list reserve failed: ${JSON.stringify(error)}`), 'education-word-list-reserve', { userId });
}

/** Takes one generation off the allowance atomically before the model call; id is null when the reserve itself failed (soft limit). */
export async function reserveAiListGeneration(userId: string, language: string): Promise<AiListReservation> {
  const access = await readAccess(userId);
  if (access === 'needs_card') return { status: 'limit', allowance: NO_LISTS_YET };
  const hasPro = hasProFrom(access);
  const limit = hasPro === false ? aiListAllowance({ hasPro: false, used: 0 }).limit : null;
  const unknown: AiListReservation = { status: 'reserved', id: null, allowance: aiListAllowance({ hasPro: null, used: null }) };
  try {
    const admin = createAdminClient();
    if (!admin) throw new Error('no service client');
    const { data, error } = await admin.rpc('reserve_ai_list_generation', {
      p_teacher: userId,
      p_language: language,
      p_limit: limit,
      p_daily_cap: AI_LIST_DAILY_CAP,
    });
    if (error) throw error;
    const row = data as { ok?: unknown; reason?: unknown; id?: unknown; used?: unknown } | null;
    if (!row || typeof row !== 'object' || typeof row.ok !== 'boolean' || typeof row.used !== 'number') {
      throw new Error('unexpected reserve answer');
    }
    if (!row.ok) {
      if (row.reason === 'daily') return { status: 'daily' };
      return { status: 'limit', allowance: aiListAllowance({ hasPro: false, used: row.used }) };
    }
    if (typeof row.id !== 'string') throw new Error('reserve answer without id');
    const allowance = hasPro === true ? aiListAllowance({ hasPro: true, used: row.used }) : hasPro === false ? aiListAllowance({ hasPro: false, used: row.used }) : unknown.allowance;
    return { status: 'reserved', id: row.id, allowance };
  } catch (error) {
    reportReserveFailure(userId, error);
    return unknown;
  }
}

export async function finishAiListGeneration(id: string | null, wordCount: number): Promise<void> {
  if (!id) return;
  try {
    const admin = createAdminClient();
    if (!admin) throw new Error('no service client');
    const { error } = await admin.from(TABLE).update({ status: 'done', word_count: wordCount }).eq('id', id);
    if (error) throw error;
  } catch (error) {
    logger.error('ai-list: could not mark a generation done', error);
  }
}

export async function refundAiListGeneration(id: string | null): Promise<void> {
  if (!id) return;
  try {
    const admin = createAdminClient();
    if (!admin) throw new Error('no service client');
    const { error } = await admin.from(TABLE).delete().eq('id', id).eq('status', 'pending');
    if (error) throw error;
  } catch (error) {
    logger.error('ai-list: could not refund a generation', error);
  }
}
