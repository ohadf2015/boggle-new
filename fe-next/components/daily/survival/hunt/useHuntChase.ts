'use client';

import { useHuntLeaderboard } from '../useHuntLeaderboard';
import { chaseStanding } from './huntChase';

/** The daily run's live score against today's finished players; null when there is nothing honest to show. */
export function useHuntChase({ enabled, puzzleDate, language, playerId, guestFingerprint, liveScore, wordsFound }: {
  enabled: boolean;
  /** The live score is untouched until a word lands, so no standing is claimed before then. */
  wordsFound: number;
  puzzleDate?: string;
  language: string;
  playerId: string | null;
  guestFingerprint: string | null;
  liveScore: number;
}) {
  const { entries, totalPlayers } = useHuntLeaderboard(enabled ? puzzleDate : undefined, language, guestFingerprint);
  if (!enabled || wordsFound === 0) return null;
  const others = entries.filter(
    (e) => !(playerId && e.playerId === playerId) && !(guestFingerprint && e.guestFingerprint === guestFingerprint),
  );
  return chaseStanding(others, liveScore, totalPlayers);
}
