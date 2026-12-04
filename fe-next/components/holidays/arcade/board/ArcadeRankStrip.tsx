'use client';

import { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';
import { pointsToPass, type BoardYou } from '@/lib/holidays/arcade/board';
import { cn } from '@/lib/utils';
import { safeToLocaleString } from '@/utils/bcp47Locale';
import { fetchArcadeBoard } from './useArcadeBoard';

interface Props {
  game: ArcadeGameId;
  /** True once this round's score is saved, so the rank includes it. */
  saved: boolean;
  onOpen: () => void;
}

/** The results screen's line into the leaderboard: your season place and the next one to pass. */
export default function ArcadeRankStrip({ game, saved, onOpen }: Props) {
  const { t, language } = useLanguage();
  const [you, setYou] = useState<BoardYou | null>(null);

  useEffect(() => {
    if (!saved) return;
    let live = true;
    fetchArcadeBoard(game, 'season')
      .then((b) => live && setYou(b.you))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [game, saved]);

  const pass = pointsToPass(you);
  return (
    <button
      type="button"
      data-testid="arcade-rank-strip"
      onClick={onOpen}
      className={cn(
        'flex min-h-12 w-full max-w-xs items-center gap-3 rounded-xl border-[3px] border-black px-3 py-2 text-start shadow-hard active:translate-x-px active:translate-y-px active:shadow-hard-pressed',
        you ? 'bg-neo-cream text-neo-navy' : 'bg-neo-navy-light text-neo-white',
      )}
    >
      <Trophy className={cn('size-6 shrink-0', you ? 'text-neo-navy' : 'text-neo-lime')} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block font-neo-display text-base font-black leading-tight">
          {you ? t('holiday.arcade.board.rankLine', { rank: you.rank }) : t('holiday.arcade.board.open')}
        </span>
        {you && (
          <span dir="auto" className="block truncate text-xs font-bold text-neo-navy/75">
            {pass === null
              ? t('holiday.arcade.board.onTop')
              : you.ahead?.name
                ? t('holiday.arcade.board.toPass', { points: safeToLocaleString(pass, language), name: you.ahead.name })
                : t('holiday.arcade.board.toMoveUp', { points: safeToLocaleString(pass, language) })}
          </span>
        )}
      </span>
    </button>
  );
}
