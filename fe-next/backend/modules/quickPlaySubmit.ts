/**
 * Quick Play submit pipeline: validate vs recomputed perfect, persist,
 * award coins/XP, update rival + challenge rows, return the results payload.
 * Pure over an injected supabase-like client so it's unit-testable.
 */
import { buildQuickRound, type QuickMode } from './quickPlayRound';
import { awardCoinsServer } from '../services/economy/awardCoins';
import { updateRivalScore } from './ghostRivalManager';
import { savePlayerWord } from './supabase/words';
import logger from '../utils/logger';
import { grantDailyXp } from '@/lib/economy/dailyXp';
import { claimOnce, releaseClaim } from '@/lib/server/claimOnce';
import { rollRoundLuck, type RoundLuck } from '@/shared/utils/roundLuck';

type SupabaseLike = {
  rpc: (name: string, params?: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }>;
  from: (table: string) => any;
};

export interface QuickSubmitInput {
  userId: string;
  mode: QuickMode;
  language: string;
  seed: string;
  score: number;
  wordsFound: number;
  durationMs: number;
  challengeId?: string;
  words?: Array<{ word: string; score: number }>;
}

export interface QuickSubmitOutcome {
  scorePct: number;
  coins: number;
  /** XP actually granted after the daily cap and level diminishing returns */
  xp: number;
  /** Player's total XP after this grant; null when the grant failed */
  newTotalXp?: number | null;
  percentileToday: number;
  /** Last 10 same-mode scorePct values (most recent first), for the improvement chip */
  history: number[];
  /** All-time sum of score_pct across every quick round — Quick Rank points */
  totalPoints: number;
  levelUp: { oldLevel: number; newLevel: number } | null;
  /** Lucky or jackpot round; its bonus is already inside `coins`. */
  luck: RoundLuck | null;
}

const POINTS_PAGE_SIZE = 1000;
const QUICK_XP_BASE = 20;
const QUICK_XP_PCT_FACTOR = 0.8; // 100% round = 100 XP total
const COINS_FLAT = 25;
const COINS_CAP = 200;
// Blast cascades legitimately exceed the initial-grid solver max; anything past
// 3x is a forged payload. Other modes cannot exceed perfect at all.
const BLAST_OVERSHOOT_LIMIT = 3;
const MIN_GAP_BETWEEN_REWARDS_MS = 20_000;

export function quickPlayCoinsFor(scorePct: number): number {
  return Math.min(COINS_CAP, COINS_FLAT + Math.round(scorePct));
}

/** Postgres: the same round was saved by another request a moment ago. */
const UNIQUE_VIOLATION = '23505';

export async function processQuickSubmit(
  db: SupabaseLike,
  input: QuickSubmitInput,
  /** Service role: XP is granted by the server, never by the player's own session. */
  admin: SupabaseLike | null,
): Promise<QuickSubmitOutcome> {
  const { userId, mode, language, seed, score, challengeId, words } = input;

  const round = await buildQuickRound(mode, language, seed);
  const limit = mode === 'blast' ? round.perfectScore * BLAST_OVERSHOOT_LIMIT : round.perfectScore;
  if (!Number.isFinite(score) || score < 0 || score > limit) {
    throw new Error(`Implausible score ${score} for ${mode} round (perfect=${round.perfectScore})`);
  }

  // Measured against the 60-second par; perfect only bounds what is plausible.
  const target = round.parScore > 0 ? round.parScore : round.perfectScore;
  const scorePct = Math.min(100, Math.round((score / target) * 100));

  const withoutReward = async (): Promise<QuickSubmitOutcome> => {
    if (challengeId) await acceptChallenge(db, challengeId, userId, score, scorePct);
    const stats = await readStandings(db, userId, mode, scorePct);
    return { scorePct, coins: 0, xp: 0, newTotalXp: null, levelUp: null, luck: null, ...stats };
  };
  if (!(await roundEarnsReward(db, userId, mode, seed))) return withoutReward();
  // Rounds sent at the same moment all pass the check above; one of them gets the claim. Without Redis the check alone decides.
  const pause = `quick-play:${userId}`;
  if ((await claimOnce(pause, MIN_GAP_BETWEEN_REWARDS_MS / 1000)) === 'taken') return withoutReward();

  const { data: resultRow, error: insertError } = await db.from('quick_play_results').insert({
    user_id: userId,
    mode,
    seed,
    score,
    perfect_score: round.perfectScore,
    score_pct: scorePct,
  }).select('id').single();
  if (insertError) await releaseClaim(pause);
  if (insertError?.code === UNIQUE_VIOLATION) return withoutReward();
  if (insertError) throw new Error(`quick_play_results insert failed: ${insertError.message}`);

  // Save words to player's collection (best-effort, non-blocking)
  if (words && words.length > 0) {
    try {
      for (const w of words) {
        // ponytail: savePlayerWord is async but we don't await; words save in background
        savePlayerWord({
          word: w.word,
          language,
          gameCode: `quick-${mode}`,
          playerId: userId,
        }).catch(err => {
          logger.warn('QUICK_PLAY', `Failed to save word "${w.word}" for ${userId}: ${String(err)}`);
        });
      }
    } catch (err) {
      logger.warn('QUICK_PLAY', `Word collection save failed: ${String(err)}`);
    }
  }

  const baseCoins = quickPlayCoinsFor(scorePct);
  // Keyed on the server-made row id: the seed comes from the client, so a player could pick lucky ones.
  const luck = scorePct > 0 && resultRow?.id ? rollRoundLuck(`${userId}|${resultRow.id}`, baseCoins) : null;
  const coins = baseCoins + (luck?.bonusCoins ?? 0);
  await awardCoinsServer(userId, coins, 'quick_play_round', { mode, seed, scorePct, luck: luck?.tier ?? 'none' });

  const xpRequested = Math.round(QUICK_XP_BASE + scorePct * QUICK_XP_PCT_FACTOR);
  const levelBefore = await readLevel(db, userId);
  const grant = await grantDailyXp(admin, userId, xpRequested);
  const xp = grant?.xpEarned ?? 0;
  const newTotalXp = grant?.newTotalXp ?? null;
  const newLevel = grant?.newLevel ?? null;
  const levelUp = levelBefore !== null && newLevel !== null && newLevel > levelBefore
    ? { oldLevel: levelBefore, newLevel }
    : null;

  // Weekly ghost rival keeps ticking from quick rounds too (best-effort)
  try {
    await updateRivalScore(userId, scorePct);
  } catch (e) {
    logger.warn('QUICK_PLAY', `rival update failed for ${userId}: ${String(e)}`);
  }

  if (challengeId) await acceptChallenge(db, challengeId, userId, score, scorePct);
  const { percentileToday, history, totalPoints } = await readStandings(db, userId, mode, scorePct);

  return { scorePct, coins, xp, newTotalXp, percentileToday, history, totalPoints, levelUp, luck };
}

// A replayed board or a result faster than any real round pays nothing. A failed check pays: a real player never loses a round to a DB hiccup.
async function roundEarnsReward(db: SupabaseLike, userId: string, mode: QuickMode, seed: string): Promise<boolean> {
  const since = new Date(Date.now() - MIN_GAP_BETWEEN_REWARDS_MS).toISOString();
  const [sameBoard, recent] = await Promise.all([
    db.from('quick_play_results').select('id', { count: 'exact', head: true })
      .eq('user_id', userId).eq('mode', mode).eq('seed', seed),
    db.from('quick_play_results').select('id', { count: 'exact', head: true })
      .eq('user_id', userId).gt('created_at', since),
  ]);
  for (const r of [sameBoard, recent]) {
    if (r.error) logger.error('QUICK_PLAY', `reward check failed for ${userId}: ${r.error.message}`);
  }
  if ((sameBoard.count ?? 0) > 0 || (recent.count ?? 0) > 0) {
    logger.info('QUICK_PLAY', `no reward for ${userId}: ${(sameBoard.count ?? 0) > 0 ? 'replayed board' : 'too soon'} (${mode})`);
    return false;
  }
  return true;
}

async function acceptChallenge(db: SupabaseLike, challengeId: string, userId: string, score: number, scorePct: number): Promise<void> {
  await db.from('quick_play_challenges')
    .update({ accepted_by: userId, accepted_score: score, accepted_score_pct: scorePct })
    .eq('id', challengeId)
    .is('accepted_by', null);
}

async function readStandings(db: SupabaseLike, userId: string, mode: QuickMode, scorePct: number) {
  const { data: pctData, error: pctError } = await db.rpc('quick_play_percentile_today', {
    p_score_pct: scorePct,
  });
  if (pctError) logger.warn('QUICK_PLAY', `percentile RPC failed: ${pctError.message}`);
  const percentileToday = Number(pctData ?? 0);

  // Quick Rank points: lifetime sum of score_pct (rank ladder computed client-side).
  // PostgREST aggregate functions are disabled on this database, so add up the rows here.
  let points = 0;
  let offset = 0;
  let total: number | null = null;
  for (;;) {
    const { data, error, count } = await db.from('quick_play_results')
      .select('score_pct', offset === 0 ? { count: 'exact' } : undefined)
      .eq('user_id', userId)
      .order('id', { ascending: true })
      .range(offset, offset + POINTS_PAGE_SIZE - 1);
    if (error) {
      logger.warn('QUICK_PLAY', `rank points read failed: ${error.message}`);
      points = 0;
      break;
    }
    if (offset === 0 && typeof count === 'number') total = count;
    const rows = (data ?? []) as { score_pct: number | string | null }[];
    for (const row of rows) points += Number(row.score_pct ?? 0);
    offset += rows.length;
    if (rows.length === 0 || (total !== null && offset >= total)) break;
  }
  const totalPoints = Math.round(points);

  const { data: historyRows } = await db.from('quick_play_results')
    .select('score_pct')
    .eq('user_id', userId)
    .eq('mode', mode)
    .order('created_at', { ascending: false })
    .limit(10);
  const history = (historyRows ?? []).map((r: { score_pct: number }) => Number(r.score_pct));
  return { percentileToday, history, totalPoints };
}

// The level only drives the level-up celebration, so a failed read skips it rather than the submit.
async function readLevel(db: SupabaseLike, userId: string): Promise<number | null> {
  try {
    const { data } = await db.from('profiles').select('current_level').eq('id', userId).maybeSingle();
    return typeof data?.current_level === 'number' ? data.current_level : null;
  } catch (err) {
    logger.error('QUICK_PLAY', `Level read failed for ${userId}: ${(err as Error).message}`);
    return null;
  }
}

export async function createQuickChallenge(
  db: SupabaseLike,
  args: { userId: string; mode: QuickMode; seed: string; score: number; scorePct: number }
): Promise<{ id: string }> {
  const { data, error } = await db.from('quick_play_challenges')
    .insert({
      challenger_id: args.userId,
      mode: args.mode,
      seed: args.seed,
      challenger_score: args.score,
      challenger_score_pct: args.scorePct,
    })
    .select('id')
    .single();
  if (error) throw new Error(`challenge insert failed: ${error.message}`);
  return { id: (data as { id: string }).id };
}
