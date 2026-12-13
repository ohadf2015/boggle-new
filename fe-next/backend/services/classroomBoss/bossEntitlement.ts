import { getSupabase } from '../../modules/supabase/client.js';
import logger from '../../utils/logger.js';
import { resolveProEntitlement, type SubscriptionRowLike } from '@/lib/education/proGrant';
import { liveAccessTrialExpiry } from '@/lib/education/accessTrialServer';
import { FREE_CLASSROOM_BOSS_ID, isClassroomBossId, type ClassroomBossId, type ClassroomTwistId } from '@/shared/types/classroomBoss';
import { SIEGE_ID } from '@/shared/types/classroomSiege';

interface ProLookup {
  row: SubscriptionRowLike | null;
  error?: string;
}

interface TryLookup {
  used: boolean;
  error?: string;
}

interface Deps {
  lookup: (teacherId: string) => Promise<ProLookup>;
  isAdmin?: (teacherId: string) => Promise<boolean>;
  accessTrial?: (teacherId: string) => Promise<boolean>;
  tryUsed?: (teacherId: string, bossId: ClassroomBossId) => Promise<TryLookup>;
}

export interface BossGrant {
  bossId: ClassroomTwistId | undefined;
  /** A non-Pro teacher's one free game with this locked boss; spent when the round starts. */
  freeTry: boolean;
}

/** Word Siege is in beta: admins only. Fails closed. */
async function lookupIsAdmin(teacherId: string): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;
  const { data, error } = await client.from('profiles').select('is_admin').eq('id', teacherId).maybeSingle();
  if (error) logger.warn('CLASSROOM_BOSS', `admin lookup failed for ${teacherId}: ${error.message}`);
  return !!(data as { is_admin?: boolean } | null)?.is_admin;
}

async function lookupSubscription(teacherId: string): Promise<ProLookup> {
  const client = getSupabase();
  if (!client) return { row: null, error: 'supabase not configured' };
  const { data, error } = await client
    .from('subscriptions')
    .select('tier,status,source,current_period_end,provider_event_at')
    .eq('user_id', teacherId)
    .maybeSingle();
  return { row: (data as SubscriptionRowLike | null) ?? null, error: error?.message };
}

async function lookupAccessTrial(teacherId: string): Promise<boolean> {
  return (await liveAccessTrialExpiry(teacherId)) !== null;
}

async function lookupTryUsed(teacherId: string, bossId: ClassroomBossId): Promise<TryLookup> {
  const client = getSupabase();
  if (!client) return { used: false, error: 'supabase not configured' };
  const { data, error } = await client
    .from('teacher_boss_tries')
    .select('boss_id')
    .eq('teacher_id', teacherId)
    .eq('boss_id', bossId)
    .maybeSingle();
  return { used: !!data, error: error?.message };
}

const FREE_GRANT: BossGrant = { bossId: FREE_CLASSROOM_BOSS_ID, freeTry: false };

/** The roster is a Pro perk the client only displays; the server decides which boss a room really fights. Every failed read lands on the free boss. */
export async function resolveBossGrant(
  teacherId: string,
  requested: unknown,
  wantsTry: boolean,
  deps: Deps = { lookup: lookupSubscription },
): Promise<BossGrant> {
  if (requested === SIEGE_ID) {
    try {
      return { bossId: (await (deps.isAdmin ?? lookupIsAdmin)(teacherId)) ? SIEGE_ID : undefined, freeTry: false };
    } catch (err) {
      logger.warn('CLASSROOM_BOSS', `admin lookup threw for ${teacherId}: ${(err as Error).message}`);
      return { bossId: undefined, freeTry: false };
    }
  }
  if (!isClassroomBossId(requested)) return { bossId: undefined, freeTry: false };
  if (requested === FREE_CLASSROOM_BOSS_ID) return FREE_GRANT;
  try {
    const { row, error } = await deps.lookup(teacherId);
    if (error) {
      logger.warn('CLASSROOM_BOSS', `Pro lookup failed for ${teacherId} (${error}); using the free boss`);
      return FREE_GRANT;
    }
    if (resolveProEntitlement(row, Date.now()).hasPro) return { bossId: requested, freeTry: false };
    if (await (deps.accessTrial ?? lookupAccessTrial)(teacherId)) return { bossId: requested, freeTry: false };
    if (!wantsTry) return FREE_GRANT;
    const tried = await (deps.tryUsed ?? lookupTryUsed)(teacherId, requested);
    if (tried.error) {
      logger.warn('CLASSROOM_BOSS', `boss try lookup failed for ${teacherId} (${tried.error}); using the free boss`);
      return FREE_GRANT;
    }
    return tried.used ? FREE_GRANT : { bossId: requested, freeTry: true };
  } catch (err) {
    logger.warn('CLASSROOM_BOSS', `boss lookup threw for ${teacherId}: ${(err as Error).message}; using the free boss`);
    return FREE_GRANT;
  }
}

export async function resolveBossForTeacher(teacherId: string, requested: unknown, deps?: Deps): Promise<ClassroomTwistId | undefined> {
  return (await resolveBossGrant(teacherId, requested, false, deps)).bossId;
}
