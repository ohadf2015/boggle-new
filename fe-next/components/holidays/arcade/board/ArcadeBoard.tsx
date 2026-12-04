'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import type { HolidayKey } from '@/lib/holidays/calendar';
import { ARCADE_GAMES, gamesFor, type ArcadeGameId } from '@/lib/holidays/arcade/games';
import { BOARD_SCOPES, pointsToPass, type BoardPayload, type BoardScope } from '@/lib/holidays/arcade/board';
import { cn } from '@/lib/utils';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { safeToLocaleString } from '@/utils/bcp47Locale';
import ArcadeBoardList from './ArcadeBoardList';
import { useArcadeBoard } from './useArcadeBoard';

interface Props {
  holiday: HolidayKey;
  game: ArcadeGameId;
  onGame: (game: ArcadeGameId) => void;
  /** Where the board was opened from, for analytics. */
  surface: 'results' | 'hub' | 'leaderboard_page';
  onPlay?: (game: ArcadeGameId) => void;
  onSignIn?: () => void;
  version?: number;
}

const chip = 'flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border-[3px] border-black px-2 font-neo-display text-sm font-black leading-tight shadow-hard-sm active:translate-x-px active:translate-y-px active:shadow-none';

function YouLine({ data, signedIn, onSignIn }: { data: BoardPayload | null; signedIn: boolean; onSignIn?: () => void }) {
  const { t, language } = useLanguage();
  if (!signedIn) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border-[3px] border-black bg-neo-navy-light p-3 shadow-hard-sm">
        <p className="text-sm font-bold text-neo-white/85">{t('holiday.arcade.board.joinBoard')}</p>
        {onSignIn && (
          <button type="button" onClick={onSignIn} className={cn(chip, 'shrink-0 bg-neo-lime px-3 text-neo-navy')}>
            {t('holiday.arcade.board.signIn')}
          </button>
        )}
      </div>
    );
  }
  if (!data) return null;
  const you = data.you;
  const pass = pointsToPass(you);
  return (
    <div data-testid="arcade-board-you" className="flex items-center gap-3 rounded-2xl border-[3px] border-black bg-neo-lime p-3 text-neo-navy shadow-hard-sm">
      <span className="font-neo-display text-3xl font-black tabular-nums leading-none">{you ? `#${you.rank}` : '—'}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-neo-display text-base font-black leading-tight">
          {you ? t('holiday.arcade.board.yourBest', { score: safeToLocaleString(you.score, language) }) : t('holiday.arcade.board.notRanked')}
        </span>
        {you && (
          <span dir="auto" className="block text-sm font-bold leading-tight text-neo-navy/80">
            {pass === null
              ? t('holiday.arcade.board.onTop')
              : you.ahead?.name
                ? t('holiday.arcade.board.toPass', { points: safeToLocaleString(pass, language), name: you.ahead.name })
                : t('holiday.arcade.board.toMoveUp', { points: safeToLocaleString(pass, language) })}
          </span>
        )}
      </span>
    </div>
  );
}

export default function ArcadeBoard({ holiday, game, onGame, surface, onPlay, onSignIn, version = 0 }: Props) {
  const { t } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const signedIn = !!user;
  const [scope, setScope] = useState<BoardScope>('season');
  const { state, reload } = useArcadeBoard(game, scope, !authLoading && !(scope === 'friends' && !signedIn), version, user?.id);
  const seen = useRef(false);
  useEffect(() => {
    if (seen.current) return;
    seen.current = true;
    trackGrowthEvent('holiday_arcade_board_viewed', { surface, game, holiday });
  }, [surface, game, holiday]);

  const data = state.status === 'ready' ? state.data : null;
  const friendsLocked = scope === 'friends' && !signedIn;

  return (
    <div className="flex flex-col gap-3 text-neo-white" data-testid="arcade-board">
      <div role="tablist" aria-label={t('holiday.arcade.board.gameLabel')} className="grid grid-cols-3 gap-2">
        {gamesFor(holiday).map((g) => (
          <button
            key={g}
            type="button"
            role="tab"
            aria-selected={g === game}
            data-testid={`arcade-board-game-${g}`}
            onClick={() => onGame(g)}
            className={cn(chip, 'flex-col gap-0.5 py-1.5 text-xs', g === game ? 'bg-neo-lime text-neo-navy' : 'bg-neo-navy-light text-neo-white/80')}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ARCADE_GAMES[g].hero} alt="" className="size-7 object-contain" />
            <span className="line-clamp-2 text-center">{t(`holiday.arcade.${g}.title`)}</span>
          </button>
        ))}
      </div>

      <div role="tablist" aria-label={t('holiday.arcade.board.scopeLabel')} className="grid grid-cols-3 gap-1 rounded-xl border-[3px] border-black bg-neo-navy p-1">
        {BOARD_SCOPES.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={s === scope}
            data-testid={`arcade-board-scope-${s}`}
            onClick={() => setScope(s)}
            className={cn('min-h-9 rounded-lg font-neo-display text-sm font-black', s === scope ? 'bg-neo-cream text-neo-navy' : 'text-neo-white/70')}
          >
            {t(`holiday.arcade.board.${s}`)}
          </button>
        ))}
      </div>

      {!authLoading && <YouLine data={data} signedIn={signedIn} onSignIn={onSignIn} />}

      {friendsLocked ? null : state.status === 'loading' ? (
        <div className="h-64 animate-pulse rounded-2xl bg-neo-navy-light/60" role="status" aria-label={t('holiday.arcade.loading')} />
      ) : state.status === 'error' ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-[3px] border-black bg-neo-navy-light p-5 text-center">
          <p className="text-sm font-bold">{t('holiday.arcade.board.error')}</p>
          <button type="button" onClick={reload} className={cn(chip, 'bg-neo-cream px-4 text-neo-navy')}>
            <RotateCcw className="size-4" aria-hidden="true" />
            {t('holiday.arcade.board.retry')}
          </button>
        </div>
      ) : data && data.entries.length === 0 ? (
        <div data-testid="arcade-board-empty" className="flex flex-col items-center gap-3 rounded-2xl border-[3px] border-dashed border-neo-white/30 p-6 text-center">
          <p className="font-neo-display text-lg font-black">{t(`holiday.arcade.board.${scope === 'friends' ? 'emptyFriends' : 'empty'}`)}</p>
        </div>
      ) : data ? (
        <ArcadeBoardList entries={data.entries} youId={user?.id} />
      ) : null}

      {onPlay && (
        <button type="button" data-testid="arcade-board-play" onClick={() => onPlay(game)} className={cn(chip, 'min-h-12 bg-neo-lime text-base text-neo-navy')}>
          <Play className="size-5" aria-hidden="true" />
          {t('holiday.arcade.board.play', { game: t(`holiday.arcade.${game}.title`) })}
        </button>
      )}
    </div>
  );
}
