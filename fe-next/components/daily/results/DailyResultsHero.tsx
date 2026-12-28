'use client';

import { useResultsXp } from '@/components/progression/resultsXpStore';
import { ResultsSocialSlot } from '@/components/results/ResultsSocialSlot';
import React, { useEffect, useRef, useState } from 'react';
import { m, animate as fmAnimate } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { useReducedEffects } from '@/hooks/useReducedEffects';
import { dailyResultsModeDef, type DailyResultsModeId } from '@/lib/dailyModes';
import { SPRING_PRESETS } from '@/lib/animation/presets';
import { MOTION } from '@/components/motion/tokens';
import { fireConfetti } from '@/utils/confettiUtils';
import { triggerHaptic } from '@/utils/hapticFeedback';
import { useAuth } from '@/contexts/AuthContext';
import { useHeroCheer } from '@/lib/quickPlay/useHeroCheer';
import { getOrCreateStoredCustomAvatar } from '@/utils/profileStorage';
import { ResultsAvatarStage } from '@/components/results/stage/ResultsAvatarStage';
import { useDailyReveal, useMountedAfterReveal } from './reveal/DailyRevealContext';
import { REVEAL, useRevealSequence, type RevealStage } from './reveal/revealSequence';

export interface DailyResultsStat {
  value: React.ReactNode;
  label: string;
}

export interface DailyResultsRank {
  position: number | null;
  total?: number;
}

export interface DailyResultsHeroProps {
  mode: DailyResultsModeId;
  outcome: 'win' | 'loss' | 'done';
  headline: string;
  /** Small line above the headline, e.g. the puzzle number or the solved word. */
  eyebrow?: React.ReactNode;
  score?: number;
  scoreLabel?: string;
  stats?: DailyResultsStat[];
  /** Mode-specific strip under the headline (rank ladder, answer tiles). */
  meter?: React.ReactNode;
  /** True only on the first view right after finishing: plays the entrance + confetti. */
  celebrate?: boolean;
  /** Today's place; `position: null` reserves the line until it arrives. */
  rank?: DailyResultsRank | null;
  /** Footer row inside the card (share buttons). */
  children?: React.ReactNode;
  className?: string;
}

/* Full class strings: Tailwind emits nothing for `text-neo-${accent}`. */
const ACCENT = {
  orange: { text: 'text-neo-orange', bg: 'bg-neo-orange', ring: 'ring-neo-orange' },
  yellow: { text: 'text-neo-yellow', bg: 'bg-neo-yellow', ring: 'ring-neo-yellow' },
  cyan: { text: 'text-neo-cyan', bg: 'bg-neo-cyan', ring: 'ring-neo-cyan' },
  purple: { text: 'text-neo-purple', bg: 'bg-neo-purple', ring: 'ring-neo-purple' },
} as const;

const ACCENT_HEX: Record<keyof typeof ACCENT, string> = {
  orange: '#ff6b35',
  yellow: '#ffcb3d',
  cyan: '#00ffff',
  purple: '#8b5cf6',
};

const RESULTS_REFRESH_MS = 1500;

/** fireConfetti skips these devices, so a win there falls back to the in-card puff. */
function confettiSkipped(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('low-end-device');
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** The top of every daily results screen: the player on rays, outcome, score and today's place. */
export function DailyResultsHero({
  mode, outcome, headline, eyebrow, score, scoreLabel, stats, meter, rank, celebrate = false, children, className,
}: DailyResultsHeroProps) {
  const { t } = useLanguage();
  const played = useDailyPlayedStatus();
  const def = dailyResultsModeDef(mode);
  const accent = ACCENT[def.accent];
  const [osReduced] = useState(prefersReducedMotion);
  const [noConfetti] = useState(confettiSkipped);
  const [effectsReduced] = useReducedEffects();
  const reduced = osReduced || effectsReduced;
  const shared = useDailyReveal();
  // Every visit gets an entrance: the long one right after finishing, a short one on a revisit.
  // Only the OS reduced-motion setting turns it off; the in-game effects switch only drops particles.
  const local = useRevealSequence(!shared.inProvider && !osReduced, celebrate ? 'full' : 'short');
  const seq = shared.inProvider ? shared : local;
  const late = useMountedAfterReveal();
  const animateIn = !osReduced && !late && (!shared.inProvider || shared.active);
  const entrance = animateIn ? (celebrate ? 'full' : 'short') : 'none';
  const celebration = outcome === 'win' && animateIn && !effectsReduced ? (celebrate && !noConfetti ? 'confetti' : 'puff') : 'none';
  const [shown, setShown] = useState(animateIn ? 0 : score ?? 0);
  const celebrated = useRef(false);
  const scoreEl = useRef<HTMLSpanElement>(null);
  const { user, profile } = useAuth();
  const [guestAvatar] = useState(() => (user ? null : getOrCreateStoredCustomAvatar()));
  const cheering = outcome !== 'loss';
  const mood = useHeroCheer(cheering, !reduced);
  const scoreGo = seq.stage >= REVEAL.score;

  useEffect(() => {
    if (score == null) return;
    if (!animateIn || score === 0 || seq.skipped) { setShown(score); return; }
    if (!scoreGo) return;
    // Ticks write the digits straight to the node: a React render per frame cost ~10ms at 4x CPU.
    const controls = fmAnimate(0, score, {
      duration: celebrate ? 0.9 : 0.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: v => { if (scoreEl.current) scoreEl.current.textContent = String(Math.round(v)); },
      onComplete: () => setShown(score),
    });
    return () => controls?.stop?.();
  }, [score, animateIn, scoreGo, seq.skipped, celebrate]);

  // The mode's score post is fire-and-forget; re-ask once it has likely landed
  // (silent revalidation — the hook line's trail and streak update in place, no skeleton).
  const refreshPlayed = useRef(played.refresh);
  refreshPlayed.current = played.refresh;
  useEffect(() => {
    const id = setTimeout(() => { void refreshPlayed.current(); }, RESULTS_REFRESH_MS);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (celebration !== 'confetti' || celebrated.current) return;
    // Marked inside the timer: StrictMode's effect re-run clears the first one.
    const id = setTimeout(() => {
      celebrated.current = true;
      if (shared.claimCelebration()) fireConfetti({ particleCount: 90, spread: 100, origin: { y: 0.3 } });
    }, 450);
    return () => clearTimeout(id);
  }, [celebration, shared]);

  const pop = (delay: number) => (animateIn && celebrate
    ? { initial: { scale: 0.6, y: 10 }, animate: { scale: 1, y: 0 }, transition: { ...SPRING_PRESETS.bouncy, delay } }
    : {});
  // Stage-gated pose: held at `from` until the beat, then springs home. Space is reserved from the first frame.
  const beat = (stage: RevealStage, from: Record<string, number>, delay = 0) => {
    if (!animateIn) return {};
    const home = Object.fromEntries(Object.keys(from).map(k => [k, k.startsWith('scale') ? 1 : 0]));
    return {
      initial: from,
      animate: seq.stage >= stage ? home : from,
      transition: seq.skipped ? { duration: 0 } : { ...SPRING_PRESETS.bouncy, delay },
    };
  };
  const tapFeel = { whileTap: { scale: 0.88 }, onPointerDown: () => { triggerHaptic('light'); } };
  const skipping = animateIn && celebrate && !seq.done;

  const rankLine = rank ? rankText(rank, t) : null;

  return (
    <section
      data-testid="daily-results-hero"
      data-mode={mode}
      data-outcome={outcome}
      data-reveal={seq.done ? 'done' : 'playing'}
      data-entrance={entrance}
      data-celebration={celebration}
      onClick={skipping ? seq.skip : undefined}
      className={cn('relative w-full rounded-neo border-3 border-neo-black bg-neo-navy-light shadow-hard-lg overflow-hidden', className)}
    >
      <span aria-hidden className={cn('absolute inset-x-0 top-0 z-10 h-1.5', accent.bg)} />
      {skipping && <span className="absolute end-2 top-2.5 z-20 text-[11px] font-black text-neo-white/50">{t('blastProgress.tapToSkip')}</span>}

      <div className="relative flex items-center">
        <div className="relative w-[42%] shrink-0 h-[148px] overflow-hidden">
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
            <ResultsAvatarStage
              compact
              avatar={{ userId: user?.id ?? 'guest', customAvatar: profile?.avatar_config ?? guestAvatar }}
              mood={mood}
              accentHex={ACCENT_HEX[def.accent]}
              animate={!reduced}
              cheering={cheering}
              confettiCount={celebration === 'puff' ? 12 : 0}
            />
          </div>
          <span aria-hidden className="absolute inset-y-0 end-0 w-10 ltr:bg-linear-to-r rtl:bg-linear-to-l from-transparent to-neo-navy-light" />
        </div>
        <div className="relative z-10 min-w-0 flex-1 py-3 pe-4">
          <span className={cn('block truncate text-xs font-black uppercase tracking-[0.18em] rtl:tracking-normal', accent.text)}>
            {t(def.titleKey)}{eyebrow != null && <span className="text-neo-white/60"> · {eyebrow}</span>}
          </span>
          <m.h2
            className="font-neo-display font-black text-2xl sm:text-3xl text-neo-white leading-tight origin-[0%_60%] rtl:origin-[100%_60%] line-clamp-2"
            {...beat(REVEAL.stamp, { scale: 0, rotate: -10 })}
          >
            {headline}
          </m.h2>
          {score != null && (
            <m.div className="flex items-baseline gap-1.5 mt-0.5 w-fit cursor-pointer select-none" {...pop(0.3)} {...tapFeel}>
              <span
                ref={scoreEl}
                data-testid="daily-results-score"
                className={cn('font-neo-display font-black text-4xl tabular-nums leading-none', accent.text, animateIn && !scoreGo && !seq.skipped && 'invisible')}
              >
                {shown}
              </span>
              <span className="text-xs font-bold uppercase tracking-wide text-neo-white/65">{scoreLabel ?? t('daily.results.heroScore')}</span>
            </m.div>
          )}
          {rank && (
            <p data-testid="daily-results-rank" className="mt-1 min-h-5 text-sm font-black text-neo-white tabular-nums">
              {rankLine && (
                <m.span
                  key={rank.position}
                  data-entrance={osReduced ? undefined : 'pop'}
                  className="inline-flex flex-wrap items-center gap-x-1.5 origin-[0%_50%] rtl:origin-[100%_50%]"
                  {...(osReduced ? {} : { initial: { scale: 0.7, y: 6 }, animate: { scale: 1, y: 0 }, transition: { ...MOTION.pop, delay: late ? 0 : 0.15 } })}
                >
                  <span>{rankLine.place}</span>
                  {rankLine.top && <span className="rounded-full border-2 border-neo-black bg-neo-lime px-1.5 text-xs leading-4 text-neo-black">{rankLine.top}</span>}
                </m.span>
              )}
            </p>
          )}
        </div>
      </div>

      {meter && <m.div className="px-4 pb-3" {...beat(REVEAL.stamp, { y: 10 }, 0.1)}>{meter}</m.div>}

      {stats && stats.length > 0 && (
        <div
          className="grid border-t-3 border-neo-black divide-x-3 rtl:divide-x-reverse divide-neo-black"
          style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
        >
          {stats.map((s, i) => (
            <m.div
              key={s.label}
              data-testid="daily-results-stat"
              className="px-2 py-2 flex flex-col items-center gap-0.5 min-w-0 cursor-pointer select-none"
              {...beat(REVEAL.stats, { scale: 0, y: 14 }, i * 0.08)}
              {...tapFeel}
            >
              <span dir="auto" className="font-neo-display font-black text-xl text-neo-white tabular-nums leading-none truncate max-w-full">
                {s.value}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wide text-neo-white/65 text-center">{s.label}</span>
            </m.div>
          ))}
        </div>
      )}

      {children && (
        <div className="border-t-3 border-neo-black bg-neo-black/20 p-2.5">
          <m.div {...beat(REVEAL.details, { y: 16, scale: 0.94 })}>{children}</m.div>
        </div>
      )}
    </section>
  );
}

type HeroT = ReturnType<typeof useLanguage>['t'];

function rankText(rank: DailyResultsRank, t: HeroT): { place: string; top: string | null } | null {
  if (rank.position == null) return null;
  const total = rank.total ?? 0;
  if (total < rank.position || total === 0) {
    return { place: t('daily.results.rankToday', '#{rank} today', { rank: rank.position }), top: null };
  }
  const pct = Math.max(1, Math.ceil((rank.position / total) * 100));
  return {
    place: t('daily.results.rankOf', '#{rank} of {total} today', { rank: rank.position, total }),
    top: total >= 5 && pct <= 50 ? t('daily.results.topPercent', 'Top {pct}%', { pct }) : null,
  };
}

/** The shared social block (record, rival, next unlock, guest save) — below the CTA, never inside the hero. */
export function DailyResultsSocial({ mode, score }: { mode: DailyResultsModeId; score?: number }) {
  const xp = useResultsXp(`daily:${mode}`);
  // DailyScoreboard owns the guest sign-up ask, so the slot never adds a second one.
  // The rivals block under the hero is the daily rival; a second, differently picked one read as a contradiction.
  return <ResultsSocialSlot mode="daily" score={score} subMode={mode} xp={xp} rival={null} worldRecord={false} holdNamePrompt holdGuestSave />;
}

export default DailyResultsHero;
