import { Fragment, useEffect, useState } from 'react';
import { m } from 'framer-motion';
import { Hammer, Home, Medal, Send, Target, X } from 'lucide-react';
import { Coins } from '@/components/ui/CoinsIcon';
import { useRegisterHeaderAudioControl } from '@/contexts/NavigationContext';
import { DailyResultsHero } from '@/components/daily/results/DailyResultsHero';
import { DailyScoreboard } from '@/components/daily/results/DailyScoreboard';
import { DailyRivalsBlock } from '@/components/daily/results/DailyRivalsBlock';
import { DailyResultsHook } from '@/components/daily/results/DailyResultsHook';
import { DailyGuestNameSlot } from '@/components/daily/results/DailyGuestNameSlot';
import type { GuestNameT } from '@/components/daily/results/useGuestNameSave';
import { DailyRevealProvider, useDailyReveal } from '@/components/daily/results/reveal/DailyRevealContext';
import { REVEAL } from '@/components/daily/results/reveal/revealSequence';
import { floorsAt } from '@/lib/wordTowerV2/biomes';
import type { RevengeEntry, RivalView } from './useEstate';
import { RaidFlow } from './rivals/RaidFlow';
import { RivalBoard } from './rivals/RivalBoard';
import { ResultsMute } from './ResultsMute';
import { DailyChestRow } from './rewards/DailyChestRow';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { V2ResultsProps } from './V2Results';
import ResultsBannerSlot from '@/components/ads/ResultsBannerSlot';

type Props = V2ResultsProps & { daily: NonNullable<V2ResultsProps['daily']> };

const MAX_BRICKS = 12;

function GoalMeter({ t, daily, coins, floors }: { t: Props['t']; daily: Props['daily']; coins: React.ReactNode; floors: number }) {
  const hit = daily.targetM > 0 && daily.growthM >= daily.targetM;
  const pct = daily.targetM > 0 ? Math.min(100, (daily.growthM / daily.targetM) * 100) : 0;
  const unit = t('wordTowerV2.unitM');
  const reveal = useDailyReveal();
  const built = !reveal.active || reveal.stage >= REVEAL.stamp;
  const snap = reveal.skipped ? { duration: 0 } : undefined;
  return (
    <div data-testid="wt2-daily-meter" className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2 font-neo-display text-xs font-black uppercase tracking-wide text-neo-white/80">
        <Target className="h-3.5 w-3.5 shrink-0 text-neo-yellow" aria-hidden />
        <span className={hit ? 'text-neo-lime' : undefined}>
          {hit ? t('wordTowerV2.dailyTower.goalHit') : t('wordTowerV2.dailyTower.goal')}
        </span>
        <span className="tabular-nums text-neo-white">{`${Math.min(daily.growthM, daily.targetM)}/${daily.targetM}${unit}`}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-sm border-2 border-neo-cream bg-neo-navy" role="progressbar" aria-valuemin={0} aria-valuemax={daily.targetM} aria-valuenow={Math.min(daily.growthM, daily.targetM)}>
        <m.div
          className={`h-full origin-left ${hit ? 'bg-neo-lime' : 'bg-neo-yellow'}`}
          initial={reveal.active ? { scaleX: 0 } : false}
          animate={{ scaleX: built ? pct / 100 : 0 }}
          transition={snap ?? { type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
      {/* Today's floors, laid one on another on the stamp beat. */}
      <div aria-hidden data-testid="wt2-daily-bricks" className="flex flex-wrap items-end gap-0.5">
        {Array.from({ length: Math.min(floors, MAX_BRICKS) }, (_, i) => (
          <m.span
            key={i}
            className={`block h-2.5 w-4 rounded-[2px] border border-neo-black ${i % 2 ? 'bg-neo-cyan' : 'bg-neo-cream'}`}
            initial={reveal.active ? { y: -16, scale: 0.4 } : false}
            animate={built ? { y: 0, scale: 1 } : { y: -16, scale: 0.4 }}
            transition={snap ?? { type: 'spring', stiffness: 520, damping: 18, delay: i * 0.05 }}
          />
        ))}
        {floors > MAX_BRICKS && <span className="ms-1 font-neo-display text-[10px] font-black text-neo-white/70 tabular-nums">{`+${floors - MAX_BRICKS}`}</span>}
      </div>
      {coins}
    </div>
  );
}

/**
 * The daily tower's results: the same dark sheet and hero every daily mode
 * ends on, so finishing the tower reads like finishing the rest of the day.
 * Coins fill in when the server answers — the sheet never waits for it.
 */
export function DailyTowerResults(p: Props) {
  const { t, daily, run } = p;
  useRegisterHeaderAudioControl();
  const reducedMotion = usePrefersReducedMotion();
  const [target, setTarget] = useState<{ rival: RivalView; revenge: RevengeEntry | null } | null>(null);
  const onRaidOpen = p.rivals?.onRaidOpen;
  useEffect(() => {
    onRaidOpen?.(target !== null);
  }, [target, onRaidOpen]);
  const [renames, setRenames] = useState(0);
  const guestT: GuestNameT = (key, fallbackOrParams, params) =>
    t(key, typeof fallbackOrParams === 'object' ? fallbackOrParams : params);
  const { onClose } = p;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const floors = Math.max(run.floors, Math.floor(floorsAt(p.peakM) + 0.05));
  const hit = daily.targetM > 0 && daily.growthM >= daily.targetM;
  const headline = p.isBest ? t('wordTower.daily.newBest') : t('wordTowerV2.dailyResults.headline', { n: floors });
  const paid = p.payoutStatus?.status === 'paid';
  const coinsLine =
    p.payoutStatus && p.payoutStatus.status !== 'none' ? (
      <div data-testid="wt2-daily-coins" className="flex items-center gap-1.5 font-neo-display text-xs font-black uppercase tracking-wide text-neo-white/70">
        <Coins className="h-3.5 w-3.5 text-neo-yellow" aria-hidden />
        {paid ? (
          <span className="tabular-nums text-neo-yellow">{`+${p.payoutStatus.coins.toLocaleString()}`} {t('common.coins')}</span>
        ) : (
          <span aria-live="polite">{t('wordTowerV2.results.coinsLoading')}</span>
        )}
      </div>
    ) : null;

  const hero = (
    <DailyResultsHero
      mode="word-tower"
      outcome={p.isBest || hit ? 'win' : 'done'}
      headline={headline}
      eyebrow={p.dateLabel}
      score={daily.growthM}
      scoreLabel={t('wordTowerV2.dailyTower.grewToday')}
      celebrate={p.celebrate}
      rank={{ position: daily.rank }}
      meter={<GoalMeter t={t} daily={daily} coins={coinsLine} floors={floors} />}
      stats={[
        { value: floors, label: t('wordTowerV2.dailyResults.floors') },
        { value: `${p.peakM.toFixed(1)}${t('wordTowerV2.unitM')}`, label: t('wordTowerV2.dailyResults.height') },
        { value: p.bestWord ? p.bestWord.toUpperCase() : '—', label: t('wordTowerV2.dailyResults.bestWord') },
      ]}
    >
      {p.recapSrc || p.onShare ? (
        <div className="flex items-center gap-3">
          {p.recapSrc ? (
            // Runtime-generated recap PNG: next/image cannot optimize it.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.recapSrc}
              alt={t('wordTowerV2.recapAlt', { floors, m: p.peakM.toFixed(1) })}
              className="w-20 shrink-0 rounded-md border-2 border-neo-black"
              width={1200}
              height={630}
            />
          ) : null}
          {p.onShare ? (
            <m.button
              type="button"
              whileTap={{ scale: 0.92, rotate: -2 }}
              onClick={p.onShare}
              aria-label={t('wordTowerV2.wreck.share')}
              className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-neo border-3 border-neo-black bg-neo-cyan px-3 font-neo-display text-sm font-black uppercase text-neo-navy shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">{t('wordTowerV2.wreck.share')}</span>
            </m.button>
          ) : null}
        </div>
      ) : null}
    </DailyResultsHero>
  );

  const hook = (
    <DailyResultsHook mode="word-tower" score={daily.growthM}>
      <DailyChestRow t={t} payoutStatus={p.payoutStatus} reducedMotion={reducedMotion} />
      {p.badges.length > 0 ? (
        <ul className="flex flex-wrap justify-center gap-1.5" aria-label={t('wordTowerV2.results.badges')}>
          {p.badges.map((id) => (
            <li key={id} className="flex items-center gap-1 rounded-neo border-neo border-neo-black bg-neo-purple px-2 py-0.5 font-neo-display text-xs font-bold text-neo-white shadow-hard-sm">
              <Medal className="h-3.5 w-3.5" aria-hidden />
              {t(`wordTowerV2.ach.${id}.name`)}
            </li>
          ))}
        </ul>
      ) : null}
    </DailyResultsHook>
  );

  const board = p.boardSlot ? (
    <>
      <DailyGuestNameSlot t={guestT} rank={daily.rank} onRenamed={() => setRenames((n) => n + 1)} />
      {/* Remount refetches the board so the new name shows. */}
      <Fragment key={renames}>{p.boardSlot}</Fragment>
    </>
  ) : null;

  const rivalsAndEstate = p.rivals || p.extra || (p.onSmash && p.smashLabel) ? (
    <div className="flex flex-col gap-3">
      {p.rivals ? (
        <RivalBoard
          t={t}
          estate={p.rivals.estate}
          myTower={p.rivals.myTower}
          myHeightM={p.peakM}
          dailyLanguage={p.rivals.dailyLanguage}
          onPick={(rival, revenge) => setTarget({ rival, revenge })}
        />
      ) : null}
      {p.extra || (p.onSmash && p.smashLabel) ? (
        <div className="flex gap-2">
          {p.extra ? <div className="min-w-0 flex-1">{p.extra}</div> : null}
          {p.onSmash && p.smashLabel ? (
            <button
              type="button"
              onClick={p.onSmash}
              className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-neo border-neo-thick border-neo-black bg-neo-lime px-4 py-2.5 font-neo-display text-base font-black uppercase text-neo-navy shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-hard-pressed"
            >
              <Hammer className="h-5 w-5 shrink-0" aria-hidden />
              <span className="truncate">{p.smashLabel}</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <DailyRevealProvider celebrate={!!p.celebrate}>
      <div
        data-testid="wt2-daily-results"
        data-wt2-results-backdrop
        className="absolute inset-0 z-40 flex flex-col bg-neo-navy"
        role="dialog"
        aria-modal="true"
      >
        <div className="relative h-12 shrink-0 pt-[env(safe-area-inset-top)]">
          <ResultsMute />
          <button
            type="button"
            onClick={onClose}
            aria-label={t('wordTowerV2.results.close')}
            className="absolute end-3 top-[max(0.5rem,env(safe-area-inset-top))] flex h-8 w-8 items-center justify-center rounded-neo border-neo border-neo-black bg-neo-cream text-neo-navy shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <div data-wt2-results-scroll className="min-h-0 flex-1 overflow-y-auto pb-4">
          <DailyScoreboard
            testId="wt2-daily-results-frame"
            maxWidth="lg:max-w-4xl"
            hero={hero}
            rivals={<DailyRivalsBlock justFinished="word-tower" />}
            primary={p.nextSlot}
            hook={hook}
            board={board}
            folds={[{ id: 'rivals', title: t('wordTowerV2.rivals.title'), body: rivalsAndEstate }]}
            footer={<ResultsBannerSlot placement="word-tower-complete" className="mt-3" />}
          />
        </div>

        <div data-wt2-results-actions className="shrink-0 border-t-3 border-neo-cream bg-neo-navy-light p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom),var(--cap-safe-area-bottom,0px))]">
          <div className="mx-auto flex max-w-md items-center gap-2">
            <button
              type="button"
              onClick={p.onRestart}
              autoFocus
              className="flex h-12 flex-1 items-center justify-center rounded-neo border-neo-thick border-neo-cream bg-neo-navy px-6 font-neo-display text-lg font-black uppercase text-neo-cream shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              {t('wordTowerV2.dailyTower.keepBuilding')}
            </button>
            <button
              type="button"
              onClick={p.onHome}
              aria-label={t('wordTowerV2.results.home')}
              className="flex h-12 w-12 items-center justify-center rounded-neo border-neo border-neo-cream bg-neo-navy text-neo-cream shadow-hard-sm active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              <Home className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
      {p.rivals && target ? (
        <RaidFlow
          t={t}
          estate={p.rivals.estate}
          rival={target.rival}
          revenge={!!target.revenge}
          grievance={target.revenge}
          balls={p.rivals.balls}
          reducedMotion={p.rivals.reducedMotion}
          onClose={() => setTarget(null)}
        />
      ) : null}
    </DailyRevealProvider>
  );
}
