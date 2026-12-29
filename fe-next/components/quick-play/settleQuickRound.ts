/**
 * Everything a finished round is worth: local progress, the words collected,
 * the server's outcome, and the rival it was measured against. No step here is
 * allowed to cost the player their results screen.
 */
import posthog from '@/lib/analytics/lazyPosthog';
import { bestScoreFor, quickCoinsFor, quickXpFor, recordGuestRound } from '@/lib/quickPlay/guestProgress';
import { getQuickPlayWordProgress } from '@/lib/quickPlay/wordCollection';
import { rollRoundLuck } from '@/shared/utils/roundLuck';
import { updateGuestStatsAfterGame } from '@/utils/guestManager';
import type { QuickRival } from './QuickPlayResults';
import type { CollectedWord } from './QuickWordsCollected';
import type { ChallengeInfo } from './useQuickChallenge';
import type { QuickRoundResult, QuickSubmitOutcome } from './types';

/** Which of this round's words the player had never found before. A failed
 * lookup costs the ★ badges and leaves the total unknown (null). */
export async function collectWords(result: QuickRoundResult, userId: string | null): Promise<{ words: CollectedWord[]; total: number | null }> {
  const roundWords = result.words ?? [];
  try {
    const progress = await getQuickPlayWordProgress(roundWords, userId);
    const fresh = new Set(progress.new.map((w) => w.toLowerCase()));
    return { words: roundWords.map((w) => ({ ...w, isNew: fresh.has(w.word.toLowerCase()) })), total: progress.total };
  } catch {
    return { words: roundWords.map((w) => ({ ...w, isNew: false })), total: null };
  }
}

/**
 * Saves the round on this device. The day streak has no server home and a
 * signed-out player's whole progression lives here. The returned outcome is
 * what results show when the server can't be reached or refuses a guest.
 */
export function recordLocally(result: QuickRoundResult, userId: string | null) {
  const { mode, scorePct, score } = result;
  const prevBest = bestScoreFor(mode);
  // Guests never reach the server roll; their pending coins are display-only, so a local roll is safe.
  const luck = userId || scorePct <= 0 ? null : rollRoundLuck(`guest|${result.seed}`, quickCoinsFor(scorePct));
  const local = recordGuestRound({ mode, scorePct, score, bonusCoins: luck?.bonusCoins });
  if (!userId) {
    // The signup modal's teaser reads this shared guest ledger, so quick
    // rounds feed it their score too, not only their game count.
    const longest = (result.words ?? []).reduce((best, w) => (w.word.length > best.length ? w.word : best), '');
    updateGuestStatsAfterGame({ score, wordCount: result.wordsFound, longestWord: longest || undefined });
  }
  const outcome: QuickSubmitOutcome = {
    scorePct,
    coins: quickCoinsFor(scorePct) + (luck?.bonusCoins ?? 0),
    xp: quickXpFor(scorePct),
    percentileToday: 0,
    history: local.history,
    totalPoints: local.points,
    luck,
  };
  return { prevBest, dayStreak: local.dayStreak, outcome };
}

/** The server's outcome, or `fallback` when it can't be reached. */
export async function submitRound(
  result: QuickRoundResult,
  { language, challengeId, fallback }: { language: string; challengeId: string | undefined; fallback: QuickSubmitOutcome },
): Promise<QuickSubmitOutcome> {
  const { mode, seed, score, wordsFound, durationMs } = result;
  try {
    const res = await fetch('/api/quick-play/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, language, seed, score, wordsFound, durationMs, challengeId }),
    });
    return res.ok ? await res.json() : fallback;
  } catch {
    return fallback;
  }
}

function challengeRival(challenge: ChallengeInfo, result: QuickRoundResult): QuickRival {
  posthog.capture('quick_play_challenge_accepted', { mode: result.mode, seed: result.seed });
  return {
    name: challenge.challengerName,
    theirValue: challenge.challengerScorePct,
    myValue: result.scorePct,
    type: 'challenge',
    // The challenger's real user id powers the add-friend CTA (and their real
    // avatar). Row-less guest links have neither.
    userId: challenge.challengerId ?? undefined,
    avatarUserId: challenge.challengerId ?? (challenge.id || undefined),
    avatarConfig: null,
  };
}

/** The weekly rivalry compares CUMULATIVE weekly points on both sides; the
 * submit has already added this round to the player's. */
async function weeklyRival(userId: string): Promise<QuickRival | null> {
  try {
    const res = await fetch(`/api/ghost-rival?userId=${userId}`);
    const data = res.ok ? await res.json() : null;
    if (!data?.rival) return null;
    return {
      name: data.rival.display_name || data.rival.username || 'Rival',
      theirValue: Number(data.rival.score ?? 0),
      myValue: Number(data.player?.score ?? 0),
      type: 'weekly',
      // Real player → seed a real avatar off their id.
      avatarUserId: data.rival.id ? String(data.rival.id) : undefined,
      avatarConfig: data.rival.customAvatar ?? null,
    };
  } catch {
    return null;
  }
}

/** Who the results compare against: the challenger, else a signed-in player's weekly rival. */
export async function findRival(result: QuickRoundResult, challenge: ChallengeInfo | null, userId: string | null): Promise<QuickRival | null> {
  const rival = challenge ? challengeRival(challenge, result) : userId ? await weeklyRival(userId) : null;
  if (rival && rival.myValue > rival.theirValue) {
    posthog.capture('quick_play_rival_beaten', { mode: result.mode, rivalType: rival.type });
  }
  return rival;
}
