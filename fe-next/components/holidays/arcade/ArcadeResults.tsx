'use client';

import { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { RotateCcw, Share2, LayoutGrid, Users } from 'lucide-react';
import { Coins } from '@/components/ui/CoinsIcon';
import { useLanguage } from '@/contexts/LanguageContext';
import { pluralKeyOf } from '@/lib/i18n/pluralKey';
import { shareNative } from '@/components/daily/holiday/holidayShare';
import { ARCADE_GAMES, type ArcadeGameId } from '@/lib/holidays/arcade/games';
import type { BestResult } from '@/lib/holidays/arcade/best';
import { cn } from '@/lib/utils';
import type { RoundEnd, Settle } from './useArcadeRound';
import styles from './arcade.module.css';
import { useFreshTap } from './useFreshTap';
import ArcadeStarGoal, { type StarGoalView } from './ArcadeStarGoal';
import ArcadeRecap from './ArcadeRecap';
import { STAR_STAT_KEY } from '@/lib/holidays/arcade/stars';
import ArcadeRankStrip from './board/ArcadeRankStrip';
import { PLAYER_BG } from './family/playerChip';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

const small = 'flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border-[3px] border-black px-1 py-1 font-neo-display text-xs font-black leading-tight shadow-hard active:translate-x-px active:translate-y-px active:shadow-hard-pressed';

interface Props {
  game: ArcadeGameId;
  end: RoundEnd;
  settle: Settle;
  best: BestResult;
  /** exp-arcade-star-goals-v1 (solo rounds only). */
  goal?: StarGoalView | null;
  headline: string;
  onAgain: () => void;
  onHub: () => void;
  onBoard?: () => void;
  /** Back to the player picker, with the last names filled in. */
  onPlayers?: () => void;
}

const btn = 'flex h-12 items-center justify-center gap-2 rounded-xl border-[3px] border-black font-neo-display text-base font-black shadow-hard active:translate-x-px active:translate-y-px active:shadow-hard-pressed';

export default function ArcadeResults({ game, end, settle, best, goal, headline, onAgain, onHub, onBoard, onPlayers }: Props) {
  const { t, language } = useLanguage();
  const [authOpen, setAuthOpen] = useState(false);
  const { surface, guard } = useFreshTap();
  // Focus Play again without scrolling the header and score off a short phone.
  const focusStill = useCallback((el: HTMLButtonElement | null) => el?.focus({ preventScroll: true }), []);
  const shown = end.champion ? (end.championScore ?? end.score) : end.score;

  const share = () => {
    const url = `${window.location.origin}/${language}/holiday-arcade?g=${game}`;
    void shareNative(t('holiday.arcade.shareText', { score: shown, game: t(`holiday.arcade.${game}.title`) }), url);
  };

  return (
    <div {...surface} role="dialog" aria-modal="true" aria-labelledby="arcade-results-title" className="flex min-h-full flex-col items-center justify-center gap-2 text-center">
      <div className="w-full max-w-xs shrink-0 overflow-hidden rounded-2xl border-[3px] border-black bg-neo-cream text-neo-navy shadow-hard-lg">
        <div className="relative grid h-20 place-items-center overflow-hidden border-b-[3px] border-black bg-[var(--arcade-accent)]">
          <span aria-hidden="true" className={styles.rays} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={end.champion ? '/holidays/arcade/spr-trophy.webp' : ARCADE_GAMES[game].hero} alt="" className={cn('relative h-16 w-auto drop-shadow-[3px_3px_0_rgb(var(--neo-black))]', styles.pop)} />
        </div>
        <div className="flex flex-col items-center gap-1 px-3 py-2">
          {end.champion ? (
            <p data-testid="arcade-champion" className="font-neo-display text-2xl font-black leading-tight">{t('holiday.arcade.family.champion', { name: end.champion })}</p>
          ) : (
            <p className="font-neo-display text-sm font-black uppercase tracking-wide text-neo-navy/70">{headline}</p>
          )}
          <h2 id="arcade-results-title" className={cn('font-neo-display font-black tabular-nums leading-none', end.standings ? 'sr-only' : 'text-5xl')}>
            {shown}
          </h2>
          {end.standings && (
            <ol data-testid="arcade-standings" className="mt-1 grid w-full gap-1.5">
              {end.standings.map((p, i) => (
                <li
                  key={i}
                  style={{ animationDelay: `${(end.standings!.length - i) * 110}ms` }}
                  className={cn('flex items-center gap-2 rounded-xl border-[3px] border-black px-2 py-1 font-neo-display font-black', PLAYER_BG[p.color], p.place === 1 ? 'text-xl shadow-hard' : 'text-base', styles.rowIn)}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-black bg-neo-cream text-sm">{p.place}</span>
                  <span dir="auto" className="min-w-0 flex-1 truncate text-start">{p.name}</span>
                  <span className="tabular-nums">{p.score}</span>
                </li>
              ))}
            </ol>
          )}
          {best.verdict && (
            <p
              data-testid="arcade-best"
              className={cn('-rotate-2 rounded-full border-[3px] border-black px-4 py-0.5 font-neo-display text-base font-black shadow-hard-sm', best.verdict === 'close' ? 'bg-neo-pink text-neo-white' : 'bg-neo-lime text-neo-navy', styles.pop)}
            >
              {best.verdict === 'close' ? t('holiday.arcade.soClose', { gap: best.best - shown }) : t(`holiday.arcade.${best.verdict === 'new' ? 'newBest' : 'tieBest'}`)}
            </p>
          )}
          {best.verdict !== 'new' && !end.champion && <p className="font-neo-display text-sm font-black text-neo-navy/70">{t('holiday.arcade.bestScore', { score: best.best })}</p>}
        </div>
      </div>
      {goal && !end.champion && <ArcadeStarGoal goal={goal} />}
      {end.recap && !end.champion && (
        <ArcadeRecap recap={goal ? Object.fromEntries(Object.entries(end.recap).filter(([k]) => k !== STAR_STAT_KEY[game])) : end.recap} />
      )}
      {(end.players ?? 1) > 1 && settle.state !== 'guest' && <p className="text-xs text-neo-white/80">{t('holiday.arcade.family.yourScore')}</p>}

      {settle.state !== 'guest' && (
        <div role="status" className="flex min-h-10 items-center gap-2 rounded-xl border-2 border-black bg-neo-navy-light px-3 py-2 text-sm font-bold">
          <Coins className="size-5 text-neo-holiday-gold" aria-hidden="true" />
          {settle.state === 'saving' && <span>{t('holiday.arcade.saving')}</span>}
          {settle.state === 'error' && <span>{t('holiday.arcade.saveError')}</span>}
          {settle.state === 'done' && settle.coinError && <span>{t('holiday.arcade.saveError')}</span>}
          {settle.state === 'done' && !settle.coinError && (
            <span>{settle.coins > 0 ? t(pluralKeyOf('holiday.arcade.coins', settle.coins, language), { count: settle.coins }) : t('holiday.arcade.capReached')}</span>
          )}
        </div>
      )}

      {onBoard && <ArcadeRankStrip game={game} saved={settle.state === 'done'} onOpen={guard(onBoard)} />}

      <button type="button" ref={focusStill} onClick={guard(onAgain)} className={cn(btn, 'sticky bottom-0 z-10 w-full max-w-xs shrink-0 bg-neo-lime text-neo-navy')}>
        <RotateCcw className="size-5" aria-hidden="true" />
        {t('holiday.arcade.again')}
      </button>

      <div className="grid w-full max-w-xs gap-2">
        <div className={cn('grid gap-2', onPlayers ? 'grid-cols-3' : 'grid-cols-2')}>
          {onPlayers && (
            <button type="button" onClick={guard(onPlayers)} className={cn(small, 'bg-neo-cyan text-neo-navy')}>
              <Users className="size-5" aria-hidden="true" />
              {t('holiday.arcade.family.changePlayers')}
            </button>
          )}
          <button type="button" onClick={guard(share)} className={cn(small, 'bg-neo-cream text-neo-navy')}>
            <Share2 className="size-5" aria-hidden="true" />
            {t('holiday.arcade.share')}
          </button>
          <button type="button" onClick={guard(onHub)} className={cn(small, 'bg-neo-navy-light text-neo-white')}>
            <LayoutGrid className="size-5" aria-hidden="true" />
            {t('holiday.arcade.hub')}
          </button>
        </div>
        {settle.state === 'guest' && (
          <>
            <button type="button" onClick={() => setAuthOpen(true)} className={cn(btn, 'bg-[var(--arcade-accent)] text-neo-white')}>
              {t('holiday.arcade.signIn')}
            </button>
            <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} initialMode="signup" />
          </>
        )}
      </div>
    </div>
  );
}
