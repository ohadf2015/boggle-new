'use client';

import { Trophy } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useLanguage } from '@/contexts/LanguageContext';
import type { HolidayKey } from '@/lib/holidays/calendar';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';
import ArcadeBoard from './ArcadeBoard';

interface Props {
  open: boolean;
  onClose: () => void;
  holiday: HolidayKey;
  game: ArcadeGameId;
  onGame: (game: ArcadeGameId) => void;
  surface: 'results' | 'hub';
  onPlay?: (game: ArcadeGameId) => void;
  onSignIn?: () => void;
  version?: number;
}

/** The holiday arcade leaderboard over whatever screen opened it. */
export default function ArcadeBoardSheet({ open, onClose, holiday, game, onGame, surface, onPlay, onSignIn, version }: Props) {
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent noDescription closeButtonLabel={t('common.close')} className="bg-neo-navy p-4 pt-5 text-neo-white sm:p-5" data-testid="arcade-board-sheet">
        <DialogTitle className="mb-3 flex items-center gap-2 pe-10 font-neo-display text-2xl font-black text-neo-white">
          <Trophy className="size-6 text-neo-lime" aria-hidden="true" />
          {t('holiday.arcade.board.title', { holiday: t(`holiday.arcade.board.holiday.${holiday}`) })}
        </DialogTitle>
        {open && <ArcadeBoard holiday={holiday} game={game} onGame={onGame} surface={surface} onPlay={onPlay} onSignIn={onSignIn} version={version} />}
      </DialogContent>
    </Dialog>
  );
}
