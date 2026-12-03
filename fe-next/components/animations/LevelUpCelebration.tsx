'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { useDevicePerformance } from '@/hooks/useDevicePerformance';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { fireConfetti } from '@/utils/confettiUtils';
import { Star, Trophy, Crown, Sparkles } from 'lucide-react';
import styles from './levelUp.module.css';
import { CelebrationMascotWithEntrance } from '@/components/ui/CelebrationMascot';
import { SharedFxApp } from '@/lib/pixiFx/SharedFxApp';
import { TitleBadge } from '@/components/progression/TitleBadge';

interface LevelUpCelebrationProps {
  /** New level reached */
  level: number;
  /** Whether to show the celebration */
  show: boolean;
  /** Callback when celebration is dismissed */
  onDismiss?: () => void;
  /** Auto-dismiss after duration (ms). Set to 0 to disable */
  autoDismissAfter?: number;
  /** Rewards earned with level up */
  rewards?: {
    coins?: number;
    unlocks?: string[];
  };
  /** Title unlocked by this level-up, announced under the level */
  title?: string | null;
  /** Extra control under the level (e.g. Brag); it must stop click propagation itself. */
  action?: ReactNode;
  /** Additional className */
  className?: string;
}

/**
 * LevelUpCelebration - the level-up moment, staged in one column so nothing overlaps:
 * 1. A lime flash and turning sun rays behind the coin
 * 2. The "Level up!" sticker slams in, the coin drops and spins in
 * 3. The number rolls from the old level to the new one, with a punch and confetti
 * 4. The reached line, title, rewards and the share button rise in after it
 * The mascot cheers from the coin's corner, inside the coin's own box.
 *
 * @example
 * ```tsx
 * const [showLevelUp, setShowLevelUp] = useState(false);
 * const [newLevel, setNewLevel] = useState(1);
 *
 * const handleLevelUp = (level: number) => {
 *   setNewLevel(level);
 *   setShowLevelUp(true);
 * };
 *
 * <LevelUpCelebration
 *   level={newLevel}
 *   show={showLevelUp}
 *   onDismiss={() => setShowLevelUp(false)}
 *   rewards={{ coins: 100 }}
 * />
 * ```
 */
export function LevelUpCelebration({
  level,
  show,
  onDismiss,
  autoDismissAfter = 4000,
  rewards,
  title,
  action,
  className,
}: LevelUpCelebrationProps) {
  const { t } = useLanguage();
  const { isLowEnd, prefersReducedMotion, enableGlowEffects, enableComplexAnimations } =
    useDevicePerformance();
  const badgeRef = useRef<HTMLDivElement>(null);
  // The coin first shows the level you left, then rolls over to the new one.
  const [rolled, setRolled] = useState(false);

  const LevelIcon = level >= 50 ? Crown : level >= 25 ? Trophy : level >= 10 ? Star : Sparkles;
  const still = prefersReducedMotion;
  const lively = !still && !isLowEnd;

  useEffect(() => {
    if (!show) { setRolled(false); return undefined; }
    if (still) { setRolled(true); return undefined; }
    const roll = setTimeout(() => {
      setRolled(true);
      if (enableComplexAnimations) {
        fireConfetti();
        setTimeout(() => fireConfetti(), 300);
      }
    }, ROLL_AT_MS);
    return () => clearTimeout(roll);
  }, [show, still, enableComplexAnimations]);

  // Auto dismiss
  useEffect(() => {
    if (!show || autoDismissAfter <= 0 || !onDismiss) return;
    const timer = setTimeout(onDismiss, autoDismissAfter);
    return () => clearTimeout(timer);
  }, [show, autoDismissAfter, onDismiss]);

  // Pixi particle burst bridge (replaces 8 framer-motion divs)
  useEffect(() => {
    if (!show) return;
    if (prefersReducedMotion || isLowEnd || !enableComplexAnimations) return;
    const el = badgeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    SharedFxApp.spawnBurst('level-up-burst', x, y);
  }, [show, prefersReducedMotion, isLowEnd, enableComplexAnimations]);

  // Reduced motion variant
  if (prefersReducedMotion && show) {
    return (
      <div role="dialog" aria-modal="true"
        className={cn(
          'fixed inset-0 z-60 flex items-center justify-center bg-neo-black/80',
          className
        )}
        onClick={onDismiss}
      >
        <div className="text-center">
          <div className="w-24 h-24 mx-auto rounded-full bg-neo-lime text-neo-black border-4 border-neo-black flex items-center justify-center mb-4">
            <span className="text-4xl font-black text-neo-black">{level}</span>
          </div>
          <h2 className="text-2xl font-black text-neo-lime">
            {t('levelUp.title')}
          </h2>
          {title && (
            <div className="mt-2 flex justify-center">
              <TitleBadge title={title} size="lg" announce />
            </div>
          )}
          {rewards?.coins ? (
            <p className="text-neo-white mt-2">+{rewards.coins} {t('common.coins')}</p>
          ) : null}
          {action && <div className="mt-4 flex justify-center">{action}</div>}
        </div>
      </div>
    );
  }

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { type: 'spring' as const, stiffness: 420, damping: 26, delay },
  });
  const shownLevel = rolled ? level : Math.max(level - 1, 1);

  return (
    <AnimatePresence>
      {show && (
        <m.div role="dialog" aria-modal="true"
          data-testid="level-up"
          className={cn(
            'fixed inset-0 z-60 flex items-center justify-center overflow-hidden',
            className
          )}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onDismiss}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-neo-navy" />

          {/* Sun rays turning behind the coin, and a glow that swells when the number rolls */}
          {lively && <div aria-hidden className={styles.rays} />}
          {enableGlowEffects && !isLowEnd && (
            <div aria-hidden className={styles.glow} data-rolled={rolled ? 'true' : 'false'} />
          )}

          {/* Flash */}
          <div aria-hidden className={cn('absolute inset-0 bg-neo-lime pointer-events-none', styles.flash)} />

          {/* One column: every piece has its own row, so nothing sits on top of the title */}
          <div className="relative z-10 flex w-full max-w-sm flex-col items-center px-6 text-center">
            <m.span
              data-testid="level-up-sticker"
              className="relative z-20 -mb-2 rounded-neo border-3 border-neo-black bg-neo-pink px-5 py-1.5 font-neo-display text-2xl font-black uppercase tracking-wide text-neo-white shadow-hard"
              initial={{ scale: 2.4, rotate: -16, opacity: 0 }}
              animate={{ scale: 1, rotate: -4, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 16, delay: 0.15 }}
            >
              {t('levelUp.title')}
            </m.span>

            <m.div
              ref={badgeRef}
              className="level-badge relative mt-1"
              initial={{ y: -120, scale: 0.4, rotate: -200 }}
              animate={{ y: 0, scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.25 }}
            >
              {!isLowEnd && (
                <span aria-hidden className={cn('absolute -inset-3 rounded-full border-4 border-dashed border-neo-lime/60', styles.ring)} />
              )}
              <m.div
                className="relative flex h-36 w-36 items-center justify-center rounded-full border-4 border-neo-black bg-[radial-gradient(circle_at_50%_30%,#fff6b0_0%,#ffe135_45%,#ffb020_100%)] shadow-[6px_6px_0_#000,inset_0_-8px_0_rgba(150,80,0,0.3)]"
                animate={rolled && lively ? { scale: [1, 1.18, 0.96, 1] } : { scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                <span aria-hidden className="absolute inset-3 rounded-full border-3 border-dashed border-amber-700/40" />
                <LevelIcon aria-hidden className="absolute top-3 h-6 w-6 text-amber-800/60" />
                <span className="level-number relative h-[3.5rem] overflow-hidden px-1 font-neo-display text-6xl font-black leading-[3.5rem] text-neo-black tabular-nums">
                  <AnimatePresence initial={false} mode="popLayout">
                    <m.span
                      key={shownLevel}
                      data-testid="level-up-number"
                      className="block"
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '-100%' }}
                      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                    >
                      {shownLevel}
                    </m.span>
                  </AnimatePresence>
                </span>
                {rolled && lively && <span aria-hidden className={styles.shock} />}
              </m.div>

              {/* The mascot cheers from the coin's corner: inside the coin's box, clear of the text below */}
              <div className="pointer-events-none absolute -bottom-4 -end-[7.25rem]">
                <CelebrationMascotWithEntrance
                  variant="celebration"
                  size="xs"
                  delay={0.9}
                  clipShape="circle"
                  clipBorder="lime"
                  clipBg="bg-neo-navy"
                 
                />
              </div>
            </m.div>

            <m.p {...rise(0.9)} className="level-title mt-6 font-neo-display text-xl font-black text-neo-lime drop-shadow-[0_3px_0_black]">
              {t('levelUp.reached', { level })}
            </m.p>

            {title && (
              <m.div {...rise(1.05)} data-testid="level-up-title" className="level-title mt-3 flex justify-center">
                <TitleBadge title={title} size="lg" announce />
              </m.div>
            )}

            {rewards && (rewards.coins || rewards.unlocks?.length) && (
              <m.div {...rise(1.15)} className="level-rewards mt-3 space-y-2">
                {!!rewards.coins && (
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-neo bg-linear-to-r from-amber-400 to-yellow-400 border-3 border-neo-black shadow-hard">
                    <span className="text-xl">💰</span>
                    <span className="font-black text-neo-black">
                      +{rewards.coins} {t('common.coins')}
                    </span>
                  </div>
                )}
                {rewards.unlocks?.map((unlock) => (
                  <div key={unlock} className="block text-neo-lime font-bold">
                    🔓 {unlock}
                  </div>
                ))}
              </m.div>
            )}

            {action && (
              <m.div {...rise(1.25)} className="relative z-10 mt-5 flex justify-center">
                {action}
              </m.div>
            )}

            <m.p
              className="mt-6 text-sm font-bold text-neo-white/70"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0.55, 1] }}
              transition={{ delay: 1.6, duration: 1.6 }}
            >
              {t('common.tapToContinue')}
            </m.p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** When the coin rolls from the old level to the new one. */
export const ROLL_AT_MS = 750;

export default LevelUpCelebration;
