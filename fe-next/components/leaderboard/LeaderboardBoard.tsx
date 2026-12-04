'use client';

import LeaderboardPodium from '@/components/leaderboard/LeaderboardPodium';
import { LeaderboardRow, type LeaderboardRowEntry } from '@/components/leaderboard/LeaderboardRow';
import { getGlobalLeaderboardTier, type LeaderboardTierDef } from '@/lib/ranked/leaderboardTiers';

interface LeaderboardBoardProps {
  entries: LeaderboardRowEntry[];
  tiers?: Map<string, LeaderboardTierDef>;
  currentUserId?: string;
  language: string;
}

/** Top-three podium and the ranked list below it (rank 4 onward). */
export function LeaderboardBoard({ entries, tiers, currentUserId, language }: LeaderboardBoardProps) {
  return (
    <>
      {entries.length > 0 && (
        <div className="mb-6 px-1 pt-1">
          <LeaderboardPodium entries={entries.slice(0, 3)} language={language} currentUserId={currentUserId} />
        </div>
      )}

      {entries.length > 3 && (
        <ol
          data-testid="leaderboard-table"
          start={4}
          className="divide-y-2 divide-neo-black/40 overflow-hidden rounded-neo-lg border-neo-thick border-neo-black bg-neo-navy-light shadow-hard"
        >
          {entries.slice(3).map((entry, index) => (
            <LeaderboardRow
              key={entry.player_id}
              entry={entry}
              rank={index + 4}
              tier={tiers?.get(entry.player_id) ?? getGlobalLeaderboardTier(entry.total_score ?? 0)}
              isCurrentUser={currentUserId === entry.player_id}
              language={language}
            />
          ))}
        </ol>
      )}
    </>
  );
}

export default LeaderboardBoard;
