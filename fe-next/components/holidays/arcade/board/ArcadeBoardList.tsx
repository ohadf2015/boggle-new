'use client';

import Avatar from '@/components/Avatar';
import LeaderboardPodium from '@/components/leaderboard/LeaderboardPodium';
import { PlayerSummaryTrigger } from '@/components/players/PlayerSummaryTrigger';
import { TitleBadge } from '@/components/progression/TitleBadge';
import { useLanguage } from '@/contexts/LanguageContext';
import type { BoardEntry } from '@/lib/holidays/arcade/board';
import { cn } from '@/lib/utils';
import { safeToLocaleString } from '@/utils/bcp47Locale';

interface Props {
  entries: BoardEntry[];
  youId?: string | null;
}

function Row({ entry, you, guest, language }: { entry: BoardEntry; you: boolean; guest: string; language: string }) {
  const name = entry.name ?? guest;
  const body = (
    <span className="flex min-w-0 items-center gap-2.5">
      <span className="shrink-0 rounded-full">
        <Avatar customAvatar={entry.avatar} userId={entry.id} size="sm" disableEffects />
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        <span dir="auto" data-testid="arcade-board-name" className={cn('max-w-full truncate text-sm font-bold', you ? 'text-neo-lime' : entry.name ? 'text-neo-white' : 'text-neo-white/60')}>
          {name}
        </span>
        {entry.name && <TitleBadge title={entry.title} className="max-w-full" />}
      </span>
    </span>
  );
  return (
    <li
      data-testid="arcade-board-row"
      aria-current={you ? 'true' : undefined}
      className={cn(
        'grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2.5',
        you && 'bg-neo-lime/15 shadow-[inset_4px_0_0_var(--neo-lime)] rtl:shadow-[inset_-4px_0_0_var(--neo-lime)]',
      )}
    >
      <span className="text-center font-neo-display text-base font-black tabular-nums text-neo-cream/50">{entry.rank}</span>
      {entry.name ? (
        <PlayerSummaryTrigger player={{ id: entry.id, name, customAvatar: entry.avatar, title: entry.title }} surface="holiday_arcade_board" labelled>
          {body}
        </PlayerSummaryTrigger>
      ) : (
        body
      )}
      <span data-testid="arcade-board-score" className={cn('font-neo-display text-lg font-black tabular-nums', you ? 'text-neo-lime' : 'text-neo-white')}>
        {safeToLocaleString(entry.score, language)}
      </span>
    </li>
  );
}

/** Podium for the top three, then a ranked list: the same shape as the main leaderboard. */
export default function ArcadeBoardList({ entries, youId }: Props) {
  const { t, language } = useLanguage();
  const guest = t('holiday.arcade.board.guest');
  const podium = entries.slice(0, 3).map((e) => ({ player_id: e.id, display_name: e.name ?? guest, avatar_config: e.avatar, total_score: e.score }));
  return (
    <div className="flex flex-col gap-5">
      <LeaderboardPodium entries={podium} language={language} currentUserId={youId ?? undefined} className="pt-1" />
      {entries.length > 3 && (
        <ol start={4} data-testid="arcade-board-table" className="divide-y-2 divide-neo-black/40 overflow-hidden rounded-2xl border-[3px] border-black bg-neo-navy-light shadow-hard">
          {entries.slice(3).map((e) => (
            <Row key={e.id} entry={e} you={!!youId && e.id === youId} guest={guest} language={language} />
          ))}
        </ol>
      )}
    </div>
  );
}
