import { createHash } from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { validateBlastResult } from '@/app/api/blast/utils';
import type { ServerSubmission } from '@/lib/offline/serverRevalidate';

type Awards = Record<string, unknown>;

/** No request works on one game this long: a claim still without awards belongs to one that died. */
const ABANDONED_AFTER_MS = 10 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The player is part of the key, so two players who send the same id never meet. */
export function claimIdFor(userId: string, submissionId: string): string {
  const hex = createHash('sha256').update(`${userId}:${submissionId.toLowerCase()}`).digest('hex');
  return hex.slice(0, 32).replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
}

/** 'mine': this request pays. 'busy': another one is paying now. Otherwise the awards already given. */
export async function claimAward(
  db: SupabaseClient, claimId: string, userId: string, mode: string,
): Promise<'mine' | 'busy' | Awards> {
  const { error } = await db.from('offline_award_log').insert({ submission_id: claimId, user_id: userId, mode });
  if (!error) return 'mine';
  if (error.code !== '23505') throw new Error(`offline_award_log claim failed: ${error.message}`);

  const { data, error: readError } = await db
    .from('offline_award_log').select('awards').eq('submission_id', claimId).eq('user_id', userId).maybeSingle();
  if (readError) throw new Error(`offline_award_log read failed: ${readError.message}`);
  if (data?.awards) return data.awards as Awards;

  const { data: takenOver, error: takeError } = await db
    .from('offline_award_log')
    .update({ awarded_at: new Date().toISOString() })
    .eq('submission_id', claimId)
    .is('awards', null)
    .lt('awarded_at', new Date(Date.now() - ABANDONED_AFTER_MS).toISOString())
    .select('submission_id');
  if (takeError) throw new Error(`offline_award_log takeover failed: ${takeError.message}`);
  return takenOver?.length ? 'mine' : 'busy';
}

export async function storeAwards(db: SupabaseClient, claimId: string, awards: Awards): Promise<void> {
  const { error } = await db.from('offline_award_log').update({ awards }).eq('submission_id', claimId);
  if (error) throw new Error(`offline_award_log awards not stored: ${error.message}`);
}

export async function releaseAward(db: SupabaseClient, claimId: string): Promise<void> {
  const { error } = await db.from('offline_award_log').delete().eq('submission_id', claimId).is('awards', null);
  if (error) throw new Error(`offline_award_log release failed: ${error.message}`);
}

/**
 * Whether an earlier request saved this game. Brain and Blast save the game first
 * and pay after, so a saved game may be paid and an unsaved one never is.
 * Connections keeps one row a day and pays nothing twice by itself.
 */
export async function isGameSaved(db: SupabaseClient, sub: ServerSubmission, userId: string): Promise<boolean> {
  const payload = sub.payload as Record<string, unknown>;
  let query;
  if (sub.mode === 'brain') {
    const extra = payload.extraData as Record<string, unknown> | undefined;
    query = db.from('drill_sessions').select('id').eq('user_id', userId)
      .filter('extra_data->>submissionId', 'eq', String(extra?.submissionId || sub.id));
  } else if (sub.mode === 'blast') {
    const { data } = validateBlastResult(payload);
    if (!data) return false;
    // A Blast row does not carry the id. A day's slack covers a wrong device clock.
    query = db.from('blast_results').select('id').eq('user_id', userId)
      .eq('score', data.score).eq('tiles_cleared', data.tilesCleared).eq('words_found', data.wordsFound.length)
      .eq('best_word', data.bestWord).eq('max_combo', data.maxCombo).eq('difficulty', data.difficulty).eq('language', data.language)
      .gte('created_at', new Date(sub.clientCompletedAt - DAY_MS).toISOString());
  } else {
    return false;
  }
  const { data, error } = await query.limit(1);
  if (error) throw new Error(`saved game lookup failed: ${error.message}`);
  return !!data?.length;
}
