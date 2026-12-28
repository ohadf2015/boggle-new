/**
 * What a finished daily Blast 3D run counts for outside the game. It fills the
 * same place in the day as Word Hunt: streak, quests, chests, season points and
 * the combined board. The result comes from this server's own game, never from
 * the phone.
 */
import type { getSupabase } from '../modules/supabaseServer';
import { completeDailyQuestsForResult } from '../modules/dailyMissionsManager';
import { leaderboardPointsForGame } from '../modules/leaderboardScoring';
import { updateLeaderboardEntry } from '../modules/supabase/leaderboard';
import { updateQuestProgress } from '../modules/weeklyQuestManager';
import { grantDailyAchievements } from '../routes/dailyChallenge/dailyAchievements';
import { updateDailyProfileStats } from '../routes/dailyChallenge/profileStats';
import { settleDailyChest } from '../routes/dailyChallenge/settleDailyChest';
import logger from '../utils/logger';
import { blastPoints } from '../../lib/daily/blastPoints';
import { scheduleDailyPassCheck } from '../../lib/daily/dailyPassCheck';
import { emptyQuestResult } from '../../shared/dailyQuestPool';
import { sanitizeGuestDisplayName } from '../../shared/guestDisplayName';
import { dayOf, type DailyOwner, type DailyResult, type DailySlot } from '../../shared/v2/daily';

type Db = NonNullable<ReturnType<typeof getSupabase>>;

const PODIUM = 3;
const DUPLICATE = '23505';

/** Throws only while the result itself is not stored, so asking again is safe and counts nothing twice. */
export async function creditDailyBlast(db: Db | null, slot: DailySlot, owner: DailyOwner, result: DailyResult): Promise<void> {
  const user = owner.user ?? null;
  const guest = user ? null : (owner.guest ?? null);
  if (slot.game !== 'run' || (!user && !guest)) return;
  if (!db) throw new Error('no database');

  const points = blastPoints(result.score);
  const { error } = await db.from('daily_blast_attempts').insert({
    puzzle_date: slot.day,
    language: slot.lang,
    player_id: user,
    guest_fingerprint: guest,
    display_name: sanitizeGuestDisplayName(result.name),
    score: result.score,
    points,
    wave: result.wave ?? 1,
    waves: result.waves ?? 1,
    stars: (result.stars ?? []).reduce((a, b) => a + b, 0),
    won: result.won,
  });
  // Already counted today, on this phone or another one.
  if (error?.code === DUPLICATE) return;
  if (error) throw new Error(`daily_blast_attempts: ${error.message}`);

  // Blast takes Word Hunt's place on the combined board, so it reports as that mode.
  scheduleDailyPassCheck(db, { date: slot.day, identity: user ? `u:${user}` : `g:${guest}`, mode: 'word-hunt' });
  if (!user) return;

  const failed = (what: string) => (err: unknown) => logger.error('API', `[DailyBlast] ${what} failed for ${user}: ${(err as Error).message}`);
  await Promise.all([
    completeDailyQuestsForResult(user, emptyQuestResult({ mode: 'word-hunt', longestWordLength: result.longest, wordsFound: result.words })).catch(failed('daily quests')),
    updateQuestProgress(user, { dailyChallengesCompleted: 1 }).catch(failed('weekly quest')),
    countScore(db, user, slot, points).catch(failed('profile stats')),
    settleDailyChest(db, user, { isCatchup: false, source: 'DailyBlast' }),
  ]);
  const place = await podium(db, slot, points).catch(() => null);
  await grantDailyAchievements(db, user, place, { isToday: slot.day === dayOf(Date.now()) });
}

/** The day's second place scores once: whoever also solved Word Hunt already has its points. */
async function countScore(db: Db, user: string, slot: DailySlot, points: number): Promise<void> {
  const { data } = await db
    .from('daily_word_hunt_attempts')
    .select('id')
    .eq('player_id', user)
    .eq('puzzle_date', slot.day)
    .eq('language', slot.lang)
    .eq('solved', true)
    .limit(1);
  await updateDailyProfileStats({ supabase: db, playerId: user, scoreToAdd: data?.length ? 0 : leaderboardPointsForGame('daily', points) });
  await updateLeaderboardEntry(user);
}

/** Place among signed-in players today, when it is on the podium. */
async function podium(db: Db, slot: DailySlot, points: number): Promise<number | null> {
  const { count } = await db
    .from('daily_blast_attempts')
    .select('id', { count: 'exact', head: true })
    .eq('puzzle_date', slot.day)
    .eq('language', slot.lang)
    .not('player_id', 'is', null)
    .gt('points', points);
  return count !== null && count < PODIUM ? count + 1 : null;
}
