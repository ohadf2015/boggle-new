/**
 * Which board a round plays, and fetching it. No React here: the hub owns the
 * screen, this owns the request.
 */
import { COACH_SEED_PREFIX } from '@/shared/utils/coachBoard';
import { weeklySeed } from '@/shared/utils/weeklyTheme';
import { quickRoundsPlayed, recentAveragePct } from '@/lib/quickPlay/guestProgress';
import { seededRoundRequest } from '@/lib/quickPlay/seededChallengeLink';
import type { ChallengeInfo } from './useQuickChallenge';
import { QUICK_MODES, type ModeSelection, type QuickMode, type QuickRoundConfig } from './types';

/** First auto-started round only: the coached first game or this week's themed board. */
export type BoardVariant = 'coach' | 'weekly';

export type RoundFailure = { reason: 'http'; status: number } | { reason: 'invalid_payload' | 'network' };

interface BoardPick {
  mode: QuickMode;
  /** Undefined lets the server pick a fresh board. */
  seed: string | undefined;
}

function randomSeedId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** A challenge locks the friend's board; a variant is always classic; else the player's pick. */
export function pickBoard(
  selection: ModeSelection,
  { challenge, variant, language }: { challenge: ChallengeInfo | null; variant?: BoardVariant; language: string },
): BoardPick {
  const friendBoard = challenge
    ? seededRoundRequest(
        {
          mode: challenge.mode,
          seed: challenge.seed,
          score: 0,
          scorePct: challenge.challengerScorePct,
          name: challenge.challengerName || null,
        },
        language,
      )
    : null;
  if (friendBoard) return { mode: friendBoard.mode, seed: friendBoard.seed };
  if (variant === 'coach') return { mode: 'classic', seed: `${COACH_SEED_PREFIX}${randomSeedId()}`.slice(0, 64) };
  if (variant === 'weekly') return { mode: 'classic', seed: weeklySeed() };
  const mode = selection === 'random' ? QUICK_MODES[Math.floor(Math.random() * QUICK_MODES.length)] : selection;
  return { mode, seed: undefined };
}

export async function requestRound(
  { mode, seed }: BoardPick,
  { language, firstRound }: { language: string; firstRound: boolean },
): Promise<{ round: QuickRoundConfig } | { failure: RoundFailure }> {
  try {
    const res = await fetch('/api/quick-play/round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // recentPct lets the server aim the rival field at THIS player: without
      // it a beginner passes nobody and a strong player passes everyone,
      // every round. Local history, so guests are covered too; 0 = unknown.
      // firstRound: the server names one short word, the adapter shortens the clock.
      body: JSON.stringify({ mode, language, seed, recentPct: recentAveragePct(), ...(firstRound ? { firstRound } : {}) }),
    });
    if (!res.ok) return { failure: { reason: 'http', status: res.status } };
    const round = (await res.json()) as QuickRoundConfig;
    if (!Array.isArray(round?.grid) || !round.language || !(round.durationSec > 0)) {
      return { failure: { reason: 'invalid_payload' } };
    }
    return { round };
  } catch {
    return { failure: { reason: 'network' } };
  }
}

/** The very first round on this device, unless it already plays a chosen board. */
export function isFirstRound(challenge: ChallengeInfo | null, variant?: BoardVariant): boolean {
  return variant !== 'coach' && !challenge && quickRoundsPlayed() === 0;
}
