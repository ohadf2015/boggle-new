import { getCacheClient } from '@/backend/cache/redisCache';
import { classroomGameKey } from '@/lib/education/classroomGameLookup';
import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';

/** How long a finished class game's code still leads its students back to the class. */
export const ENDED_GAME_CODE_DAYS = 30;

/**
 * The class an ended session code belonged to. The live record lasts 4h; after that a round
 * played under the code in the last ENDED_GAME_CODE_DAYS answers. Rejects when a read fails.
 */
export async function readEndedClassroomSession(gameCode: string): Promise<{ classroomId: string } | null> {
  const raw = await getCacheClient().get(classroomGameKey(gameCode));
  if (!raw) return readFinishedClassGame(gameCode);
  let game: { classroomId?: string; status?: string; endedAt?: string };
  try {
    game = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!game?.classroomId) return null;
  if (game.status !== 'ended' && !game.endedAt) return null;
  return { classroomId: game.classroomId };
}

async function readFinishedClassGame(gameCode: string): Promise<{ classroomId: string } | null> {
  const admin = createAdminClient();
  if (!admin) throw new Error('service role unavailable');
  const since = new Date(Date.now() - ENDED_GAME_CODE_DAYS * 86_400_000).toISOString();
  const { data, error } = await admin
    .from('classroom_rounds')
    .select('classroom_id')
    .eq('game_code', gameCode)
    .gte('completed_at', since)
    .order('completed_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  const classroomId = (data as { classroom_id?: string | null } | null)?.classroom_id;
  return classroomId ? { classroomId } : null;
}

export async function lookupEndedClassroomSession(gameCode: string): Promise<{ classroomId: string } | null> {
  try {
    return await readEndedClassroomSession(gameCode);
  } catch (err) {
    logger.warn('ended session lookup failed:', err);
    return null;
  }
}

export { recordEndedCodeTry, countEndedCodeTries, countRecentEndedCodeTries, clearEndedCodeTries } from '@/lib/education/endedCodeTries';
