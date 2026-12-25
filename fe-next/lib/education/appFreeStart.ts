import type { SupabaseClient } from '@supabase/supabase-js';
import logger from '@/utils/logger';
import { isNativeAppUserAgent } from '@/lib/native/nativeHandoff';

export type AppFreeStart = 'not_app' | 'started' | 'failed';

/**
 * Teacher Pro can't be bought in the Android app, so the card step there has no way on. An
 * account that becomes a teacher inside the app starts on the free plan instead: one row in
 * `teacher_free_plan_keepers`, which the page gate, the server and the triggers all read.
 *
 * Call it with the service-role client, before the role is written, and stop on 'failed': a
 * teacher with the role and no row would be stuck, because a second press returns early.
 *
 * The user agent is the only sign of the app, and it can be faked. That buys the free plan and
 * its caps, so it is not worth guarding harder. An existing teacher never reaches this.
 */
export async function startFreeFromApp(
  admin: Pick<SupabaseClient, 'from'>,
  userId: string,
  userAgent: string | null | undefined,
): Promise<AppFreeStart> {
  if (!isNativeAppUserAgent(userAgent)) return 'not_app';
  let problem = '';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const { error } = await admin
        .from('teacher_free_plan_keepers')
        .upsert({ user_id: userId }, { onConflict: 'user_id', ignoreDuplicates: true });
      if (!error) return 'started';
      problem = error.message;
    } catch (error) {
      problem = error instanceof Error ? error.message : String(error);
    }
  }
  logger.error('[teacher-plan] could not start an app teacher on the free plan:', userId, '-', problem);
  return 'failed';
}
