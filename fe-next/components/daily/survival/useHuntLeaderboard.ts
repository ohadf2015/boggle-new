'use client';

import { useEffect, useState } from 'react';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

export interface HuntLeaderboardEntry {
  rank: number;
  displayName: string;
  score: number;
  solved: boolean;
  playerId?: string;
  guestFingerprint?: string;
  avatar_image?: string | null;
  custom_avatar?: CustomAvatarConfig | null;
}

const POLL_INTERVAL = 30000;

/** Today's top ten for this puzzle, refreshed every 30s while the tab is visible. */
export function useHuntLeaderboard(puzzleDate: string | undefined, language: string, guestFingerprint: string | null) {
  const [entries, setEntries] = useState<HuntLeaderboardEntry[]>([]);
  const [totalPlayers, setTotalPlayers] = useState(0);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (!puzzleDate) return undefined;
    let live = true;
    const fetchLeaderboard = async () => {
      try {
        const fp = guestFingerprint ? `&fp=${encodeURIComponent(guestFingerprint)}` : '';
        const response = await fetch(`/api/daily-challenge/word-hunt/leaderboard/${puzzleDate}/${language}?limit=10${fp}`);
        if (!response.ok) return;
        const data = await response.json();
        // A response for a previous puzzle/language must not overwrite the current board.
        if (!live) return;
        setEntries((data.data || []).map((row: Record<string, unknown>, idx: number) => ({
          rank: (row.rank_position as number) ?? idx + 1,
          displayName: (row.display_name as string) || 'Anonymous',
          score: (row.efficiency_score as number) ?? 0,
          solved: (row.solved as boolean) ?? false,
          playerId: row.player_id as string | undefined,
          guestFingerprint: row.guest_fingerprint as string | undefined,
          avatar_image: row.avatar_image as string | null,
          custom_avatar: (row.custom_avatar as CustomAvatarConfig | null) ?? null,
        })));
        setTotalPlayers(data.totalPlayers || data.totalParticipants || 0);
      } catch {
        // The leaderboard is optional during play.
      } finally {
        if (live) setHasLoaded(true);
      }
    };
    const fetchIfVisible = () => {
      if (!document.hidden) void fetchLeaderboard();
    };
    void fetchLeaderboard();
    const interval = setInterval(fetchIfVisible, POLL_INTERVAL);
    document.addEventListener('visibilitychange', fetchIfVisible);
    return () => {
      live = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', fetchIfVisible);
    };
  }, [puzzleDate, language, guestFingerprint]);

  return { entries, totalPlayers, hasLoaded };
}
