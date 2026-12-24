import type { SupabaseClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';
import { teacherHasProAccess } from './accessTrialServer';
import { keeperRowIsLive, teacherPlanAccessFrom, type TeacherPlanAccess } from './teacherPlanRule';

/** Null when the read failed (the table not being there yet included), which callers let through. */
async function readKeeper(userId: string): Promise<{ keeps: boolean | null; isAdmin: boolean | null }> {
  try {
    const admin = createAdminClient();
    if (!admin) return { keeps: null, isAdmin: null };
    const [keeper, profile] = await Promise.all([
      admin.from('teacher_free_plan_keepers').select('ends_at').eq('user_id', userId).maybeSingle(),
      admin.from('profiles').select('is_admin').eq('id', userId).maybeSingle(),
    ]);
    if (keeper.error) logger.error('[teacher-plan] keeper lookup failed, letting the teacher through:', keeper.error.message);
    return {
      keeps: keeper.error ? null : keeperRowIsLive(keeper.data as { ends_at?: string | null } | null, Date.now()),
      isAdmin: profile.error ? null : (profile.data as { is_admin?: boolean | null } | null)?.is_admin === true,
    };
  } catch (error) {
    logger.error('[teacher-plan] keeper lookup threw, letting the teacher through:', error instanceof Error ? error.message : String(error));
    return { keeps: null, isAdmin: null };
  }
}

/** What this teacher may do right now. See teacherPlanRule.ts; null = could not tell, let them through. */
export async function teacherPlanAccess(
  userId: string,
  subscription: { has_pro: boolean; lookup_failed?: boolean },
): Promise<TeacherPlanAccess | null> {
  if (subscription.has_pro) return 'pro';
  const [proAccess, keeper] = await Promise.all([teacherHasProAccess(userId, subscription), readKeeper(userId)]);
  return teacherPlanAccessFrom({ proAccess, keepsFreePlan: keeper.keeps, isAdmin: keeper.isAdmin });
}

/** Which of these teachers keep the free plan after Pro ends; null when it could not be read. */
export async function freePlanKeepers(
  db: Pick<SupabaseClient, 'from'>,
  userIds: readonly string[],
): Promise<Set<string> | null> {
  if (userIds.length === 0) return new Set();
  const { data, error } = await db.from('teacher_free_plan_keepers').select('user_id, ends_at').in('user_id', [...userIds]);
  if (error) {
    logger.error('[teacher-plan] keeper list failed:', error.message);
    return null;
  }
  const rows = (data ?? []) as Array<{ user_id: string; ends_at: string | null }>;
  return new Set(rows.filter((r) => keeperRowIsLive(r, Date.now())).map((r) => r.user_id));
}
