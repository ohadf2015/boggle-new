'use client';

import Link from 'next/link';
import { ChevronDown, Crown, RotateCw } from 'lucide-react';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import type { MergedLeaderboardEntry } from '@/lib/daily/mergeDailyLeaderboard';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { CrewAvatarSlot } from '../CrewAvatarSlot';
import type { EventBoardState } from './useEventBoard';
import { dailyHubFromHome } from '@/components/daily/world/arrival';

type T = (key: string, params?: Record<string, string | number>) => string;
export const BOARD_ID = 'hp-event-board';
const MEDAL = ['bg-neo-yellow', 'bg-neo-cream', 'bg-neo-orange'];

function Face({ entry, slot, size, className = '' }: { entry: MergedLeaderboardEntry; slot: string; size: number; className?: string }) {
  return (
    <CrewAvatarSlot
      slotKey={`${slot}-${entry.key ?? entry.rank}`}
      userId={entry.key ?? entry.name}
      customAvatar={(entry.customAvatar as CustomAvatarConfig | null) ?? null}
      avatarImage={entry.avatarImage}
      pixelSize={size}
      className={className}
    />
  );
}

/** One thin line on the poster: the podium faces and where you stand. Tapping it brings the board into view. */
export function EventBoardPeek({ state, t }: { state: EventBoardState; t: T }) {
  // Loading and a failed read show nothing: an empty pill on the poster reads as a glitch.
  if (state.status !== 'ready') return null;
  const { top, you, total, passedBy } = state.board;
  const line = passedBy.length > 0 ? `${t('daily.rivalsPassedYou', { name: passedBy[0] })}${passedBy.length > 1 ? ` +${passedBy.length - 1}` : ''}` : total === 0 ? t('daily.beFirstToPlay') : you ? t('homePlay.event.peekYou', { rank: you.rank, n: total }) : t('homePlay.event.peekPlayers', { n: total });
  return (
    <a
      href={`#${BOARD_ID}`}
      data-testid="hp-event-peek"
      data-state="ready"
      onClick={() => trackLandingCtaClick('home_board_peek', { players: total, on_board: !!you, passed_by: passedBy.length })}
      className="flex h-8 max-w-full items-center gap-2 rounded-full pe-2 font-neo-display text-sm font-bold text-black focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black"
    >
      {top.length > 0 ? (
        <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse" aria-hidden="true">
          {top.map((entry) => <Face key={entry.key ?? entry.rank} entry={entry} slot="peek" size={28} className="border-2" />)}
        </span>
      ) : null}
      <span className="truncate">{line}</span>
      <ChevronDown className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
    </a>
  );
}

/** Today's board, compact: the first rows with your own kept in sight. Below the fold on a phone, a quiet rail on desktop. */
export function EventBoard({ state, lang, t, className = '' }: { state: EventBoardState; lang: string; t: T; className?: string }) {
  return (
    <section id={BOARD_ID} aria-labelledby="hp-event-board-title" data-testid="hp-event-board" data-state={state.status} className={`flex scroll-mt-20 flex-col rounded-3xl border-[3px] border-black bg-black text-neo-cream ${className}`}>
      <h2 id="hp-event-board-title" className="flex items-center gap-2 px-4 pb-1 pt-3 font-neo-display text-base font-bold uppercase tracking-wide">
        <Crown className="h-4 w-4 text-neo-yellow" strokeWidth={3} aria-hidden="true" />
        {t('daily.todaysTopPlayers')}
      </h2>

      {state.status === 'loading' ? (
        <ul aria-hidden="true" className="px-2 pb-2">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex h-12 items-center gap-3 px-2">
              <span className="h-9 w-9 rounded-full bg-neo-cream/10" />
              <span className="h-3 flex-1 rounded-full bg-neo-cream/10" />
            </li>
          ))}
        </ul>
      ) : state.status === 'error' ? (
        <button type="button" onClick={state.retry} data-testid="hp-event-board-retry" className="flex min-h-12 w-full items-center justify-center gap-2 px-4 pb-4 pt-2 text-sm font-bold text-neo-cream/80 underline underline-offset-2">
          <RotateCw className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
          {t('errors.loadFailed')}
        </button>
      ) : state.board.rows.length === 0 ? (
        <p data-testid="hp-event-board-empty" className="px-4 pb-4 pt-2 text-sm font-bold text-neo-cream/75">{t('daily.beFirstToPlay')}</p>
      ) : (
        <ol className="min-h-0 flex-1 overflow-hidden px-2 pb-1">
          {[...state.board.rows, ...state.board.more].sort((a, b) => a.rank - b.rank).map((entry) => (
            <li
              key={entry.key ?? entry.rank}
              data-testid={`hp-event-row-${entry.rank}`}
              data-you={entry.isYou ? 'true' : undefined}
              className={`flex h-12 items-center gap-2.5 rounded-2xl px-2 ${entry.isYou ? 'bg-neo-cream/15' : ''} ${state.board.more.includes(entry) ? 'max-lg:hidden' : ''}`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-neo-display text-xs font-bold tabular-nums ${entry.rank <= 3 ? `${MEDAL[entry.rank - 1]} text-black` : 'text-neo-cream/70'}`}>{entry.rank}</span>
              <Face entry={entry} slot="board" size={36} className="border-2" />
              <span dir="auto" className="min-w-0 flex-1 truncate text-sm font-bold">
                {entry.isYou ? t('leaderboard.you') : entry.name || t('daily.aPlayer')}
              </span>
              <span className="shrink-0 font-neo-display text-sm font-bold tabular-nums text-neo-lime">{entry.total.toLocaleString(lang)}</span>
            </li>
          ))}
        </ol>
      )}

      {state.status === 'ready' && state.board.total > 0 ? (
        <Link
          href={dailyHubFromHome(lang)}
          data-testid="hp-event-board-all"
          onClick={() => trackLandingCtaClick('home_board_full', { players: state.board.total })}
          className="mt-auto flex min-h-11 shrink-0 items-center justify-center border-t-2 border-neo-cream/15 px-4 text-xs font-bold text-neo-cyan underline underline-offset-2 hover:text-neo-lime"
        >
          {t('homePlay.event.boardAll', { n: state.board.total })}
        </Link>
      ) : null}
    </section>
  );
}
