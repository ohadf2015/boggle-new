import { checkTeacherSubscription } from '@/lib/subscriptions';
import { teacherHasProAccess } from '@/lib/education/accessTrialServer';
import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';
import { aiListAllowance, monthStartUtc, type AiListAllowance } from './aiWordList';

const TABLE = 'teacher_ai_list_generations';

async function readHasPro(userId: string): Promise<boolean | null> {
  try {
    return await teacherHasProAccess(userId, await checkTeacherSubscription(userId));
  } catch (error) {
    logger.warn('ai-list: Pro lookup failed, allowing', error);
    return null;
  }
}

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
  const hasPro = await readHasPro(userId);
  if (hasPro !== false) return aiListAllowance({ hasPro, used: 0 });
  return aiListAllowance({ hasPro, used: await countThisMonth(userId, now) });
}

export async function recordAiListGeneration(userId: string, language: string, wordCount: number): Promise<void> {
  try {
    const admin = createAdminClient();
    if (!admin) throw new Error('no service client');
    const { error } = await admin.from(TABLE).insert({ teacher_id: userId, language, word_count: wordCount });
    if (error) throw error;
  } catch (error) {
    logger.error('ai-list: could not record a generation', error);
  }
}
