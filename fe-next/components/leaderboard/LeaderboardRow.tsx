'use client';

import Avatar from '@/components/Avatar';
import { FriendQuickAction } from '@/components/friends/FriendQuickAction';
import { PlayerSummaryTrigger } from '@/components/players/PlayerSummaryTrigger';
import type { PlayerSummarySeed } from '@/components/players/playerSummaryModel';
import { TitleBadge } from '@/components/progression/TitleBadge';
import { RecordHolderCrown } from '@/components/records/RecordHolderCrown';
import { TierBadge } from '@/components/ui/TierBadge';
import { cn } from '@/lib/utils';
import type { LeaderboardTierDef as LeaderboardTier } from '@/lib/ranked/leaderboardTiers';
import { safeToLocaleString } from '@/utils/bcp47Locale';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';

export interface LeaderboardRowEntry {
  player_id: string;
  display_name?: string;
  username?: string;
  avatar_image?: string;
  avatar_config?: CustomAvatarConfig | null;
  total_score?: number;
  title?: string | null;
}

interface LeaderboardRowProps {
  entry: LeaderboardRowEntry;
  rank: number;
  tier: LeaderboardTier;
  isCurrentUser: boolean;
  language: string;
}

const summarySeed = (entry: LeaderboardRowEntry): PlayerSummarySeed => ({
  id: entry.player_id,
  name: entry.display_name || entry.username || '',
  avatarImage: entry.avatar_image,
  customAvatar: entry.avatar_config,
  title: entry.title,
});

export function LeaderboardRow({ entry, rank, tier, isCurrentUser, language }: LeaderboardRowProps) {
  const seed = summarySeed(entry);
  const name = entry.display_name || entry.username || '';
  return (
    <li
      data-testid="leaderboard-row"
      aria-current={isCurrentUser ? 'true' : undefined}
      className={cn(
        'grid grid-cols-[1.75rem_minmax(0,1fr)_auto_auto] items-center gap-2 px-3 py-2.5 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto_auto] sm:gap-3',
        isCurrentUser ? 'bg-neo-cyan/15 shadow-[inset_4px_0_0_var(--neo-cyan)]' : 'hover:bg-neo-navy-elevated/40',
      )}
    >
      <span className="text-center font-neo-display text-base font-black tabular-nums text-neo-cream/50">
        {rank}
      </span>
      {/* Name gets the whole line; the title badge sits under it instead of
          squeezing it to a couple of letters on a phone. */}
      <div className="flex min-w-0 items-center gap-2.5">
        <PlayerSummaryTrigger player={seed} surface="global_leaderboard" labelled>
          <span className="shrink-0 rounded-full">
            <Avatar customAvatar={entry.avatar_config} userId={entry.player_id} size="sm" />
          </span>
        </PlayerSummaryTrigger>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <div className="flex w-full min-w-0 items-center gap-1.5">
            <PlayerSummaryTrigger player={seed} surface="global_leaderboard">
              <span
                dir="auto"
                data-testid="leaderboard-row-name"
                className={cn('min-w-0 truncate text-sm font-bold hover:underline', isCurrentUser ? 'text-neo-cyan' : 'text-neo-white')}
              >
                {name}
              </span>
            </PlayerSummaryTrigger>
            <RecordHolderCrown userId={entry.player_id} />
          </div>
          <TitleBadge title={entry.title} className="max-w-full" />
        </div>
      </div>
      <span className="flex items-center justify-end gap-1.5">
        <TierBadge tier={tier} size="xs" animated={isCurrentUser} />
        <span
          data-testid="leaderboard-row-score"
          className={cn('font-neo-display text-base font-black tabular-nums', isCurrentUser ? 'text-neo-cyan' : 'text-neo-white')}
        >
          {safeToLocaleString(entry.total_score ?? 0, language)}
        </span>
      </span>
      <span className="flex w-9 justify-end">
        <FriendQuickAction userId={entry.player_id} name={name} surface="global_leaderboard" />
      </span>
    </li>
  );
}

export default LeaderboardRow;
