import { getSupabase } from '../../modules/supabase/client.js';
import logger from '../../utils/logger.js';
import { captureEduServerEvents } from '../../utils/educationTelemetry.js';
import { FREE_CLASSROOM_BOSS_ID, isClassroomBossId, type ClassroomTwistId } from '@/shared/types/classroomBoss';

export type BossTryClaim = 'claimed' | 'used' | 'error';

interface Deps {
  claim: (teacherId: string, bossId: string) => Promise<BossTryClaim>;
  onStarted: (teacherId: string, bossId: string) => void;
  timeoutMs?: number;
}

async function claimTryRow(teacherId: string, bossId: string): Promise<BossTryClaim> {
  const client = getSupabase();
  if (!client) return 'error';
  const { data, error } = await client
    .from('teacher_boss_tries')
    .upsert({ teacher_id: teacherId, boss_id: bossId }, { onConflict: 'teacher_id,boss_id', ignoreDuplicates: true })
    .select('boss_id');
  if (error) {
    logger.warn('CLASSROOM_BOSS', `boss try write failed for ${teacherId}/${bossId}: ${error.message}`);
    return 'error';
  }
  return Array.isArray(data) && data.length > 0 ? 'claimed' : 'used';
}

function trackTryStarted(teacherId: string, bossId: string): void {
  captureEduServerEvents([{ distinctId: teacherId, event: 'boss_try_started', properties: { boss: bossId, surface: 'live_class', mode: 'classic' } }]);
}

const DEFAULT_DEPS: Deps = { claim: claimTryRow, onStarted: trackTryStarted };

/** The boss a starting round really fights: a free try is spent here, so a cancelled lobby never burns it; any failure fights the free boss. */
export async function settleRoundBoss(
  teacherId: string,
  bossId: ClassroomTwistId | undefined,
  freeTry: boolean,
  deps: Deps = DEFAULT_DEPS,
): Promise<ClassroomTwistId | undefined> {
  if (!freeTry || !isClassroomBossId(bossId) || bossId === FREE_CLASSROOM_BOSS_ID) return bossId;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<BossTryClaim>((resolve) => {
      timer = setTimeout(() => resolve('error'), deps.timeoutMs ?? 1500);
    });
    const result = await Promise.race([deps.claim(teacherId, bossId), timeout]);
    if (result !== 'claimed') return FREE_CLASSROOM_BOSS_ID;
    deps.onStarted(teacherId, bossId);
    return bossId;
  } catch (err) {
    logger.warn('CLASSROOM_BOSS', `boss try claim threw for ${teacherId}: ${(err as Error).message}`);
    return FREE_CLASSROOM_BOSS_ID;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
