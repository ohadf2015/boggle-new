'use client';

/**
 * The Academy's top bar — an illustrated plaque over the sky (adventure RunHud /
 * WT2 V2TopBar weight): framed avatar with a level medallion, a gold-trimmed
 * XP bar that counts up and catches a shine, and coin-style totals.
 */

import Image from 'next/image';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { useCompositorLoop } from '@/lib/education/motion/compositorLoop';
import { UserX } from 'lucide-react';
import Avatar from '@/components/Avatar';
import { useLanguage } from '@/contexts/LanguageContext';
import { useEffect } from 'react';
import { useCountUp } from '@/hooks/useCountUp';
import { getXpProgress } from '@/backend/modules/xpManager';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { InkPanel, Medallion, toneStyle } from './chrome';
import { StreakMark } from './StreakMark';

interface Props {
  userId: string;
  name: string;
  avatarConfig?: CustomAvatarConfig | null;
  totalXp: number;
  streak: number;
  /** Last play was yesterday — today's flame can still be saved. */
  streakAtRisk?: boolean;
  stars: number;
  isGuest: boolean;
  onSignOut: () => void;
  reducedMotion: boolean;
  /** The class (or the Academy's name) — the page title, worn as a tag beside the name. */
  title?: string | null;
  /** Wide screens get a taller plaque; a phone on its side a slim one. */
  size?: 'compact' | 'normal' | 'wide';
}

/**
 * What each student's HUD last showed, for the life of the tab. Coming back to the map (from a lesson, a
 * game, the class page) must open on the real numbers; only a change seen from there counts up.
 */
const lastShown = new Map<string, number>();

function useHudCount(key: string, target: number, duration: number, startDelay: number, immediate: boolean): number {
  const shown = useCountUp({ target, duration, startDelay, immediate, initial: lastShown.get(key) ?? target });
  useEffect(() => { lastShown.set(key, shown); }, [key, shown]);
  return shown;
}

export function AcademyHud({ userId, name, avatarConfig, totalXp, streak, streakAtRisk = false, stars, isGuest, onSignOut, reducedMotion, title, size = 'normal' }: Props) {
  const wide = size === 'wide';
  const compact = size === 'compact';
  const { t } = useLanguage();
  const osReduced = useEduReducedMotion();
  const still = reducedMotion || !!osReduced;
  const xp = getXpProgress(totalXp);
  const shownXp = useHudCount(`${userId}:xp`, xp.xpInCurrentLevel, 1100, 250, still);
  const shownStars = useHudCount(`${userId}:stars`, stars, 900, 400, still);
  const shine = useCompositorLoop<HTMLSpanElement>(still ? null : { keyframes: [{ transform: 'translateX(-100%)' }, { transform: 'translateX(400%)' }], duration: 1300, repeatDelay: 2600, delay: 1400 });
  const pct = xp.xpNeededForNextLevel > 0 ? Math.min(100, (shownXp / xp.xpNeededForNextLevel) * 100) : xp.progressPercent;

  return (
    <InkPanel
      // Not <header>: a global landscape-phone rule repositions every header and forces its svgs to 20px.
      role="banner"
      tone="night"
      data-testid="academy-hud"
      data-size={size}
      className={
        compact
          ? 'flex w-full items-center gap-2 p-1 pe-1'
          : `mx-auto flex w-full items-center gap-2 p-1.5 pe-1.5 sm:gap-3 sm:p-2 ${wide ? 'max-w-5xl' : 'max-w-xl'}`
      }
    >
      {/* Avatar in a gold frame, level medallion on its corner. */}
      <div className="relative shrink-0">
        <span className="block rounded-full border-3 border-neo-black p-[3px]" style={toneStyle('gold', { shadow: 2, trim: 1 })}>
          <span className="block overflow-hidden rounded-full border-2 border-neo-black bg-neo-cyan">
            <Avatar customAvatar={avatarConfig ?? null} userId={userId} pixelSize={wide ? 52 : compact ? 26 : 38} disableEffects />
          </span>
        </span>
        <span
          role="img"
          aria-label={t('academy.student.level', 'Level {level}', { level: xp.currentLevel })}
          className="absolute -bottom-1.5 -end-2"
        >
          <Medallion tone="lime" size={compact ? 20 : 24} shadow={1}>
            <span className="font-neo-display text-xs font-black leading-none text-neo-black">{xp.currentLevel}</span>
          </Medallion>
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <p dir="auto" className={`min-w-0 shrink truncate font-neo-display font-black leading-tight text-edu-ink ${wide ? 'text-2xl' : compact ? 'text-sm' : 'text-xl sm:text-2xl'}`}>
            {name}
          </p>
          {title && (
            <span
              dir="auto"
              data-testid="academy-class-tag"
              className={`min-w-0 max-w-full truncate rounded-full border-2 border-neo-black px-2 font-neo-display font-black uppercase leading-[18px] tracking-wide text-edu-ink ${wide ? 'text-xs leading-[22px]' : 'text-xs'}`}
              style={toneStyle('pink', { shadow: 0, trim: 1 })}
            >
              {title}
            </span>
          )}
        </div>
        <div
          role="progressbar"
          aria-label={t('academy.student.xpToNext', 'XP to next level')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={xp.progressPercent}
          className={`relative mt-1 w-full overflow-hidden rounded-full border-2 border-edu-line bg-edu-surface ${wide ? 'h-5' : compact ? 'h-3' : 'h-4'}`}
        >
          <div
            className="absolute inset-y-[2px] start-[2px] rounded-full"
            style={{
              width: `calc(${pct}% - 4px)`,
              minWidth: pct > 0 ? 8 : 0,
              backgroundColor: 'var(--neo-lime)',
            }}
          >
            {!still && (
              <span
                ref={shine}
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-6 -skew-x-12 bg-edu-paper/60"
              />
            )}
          </div>
        </div>
        <p dir="ltr" className={`mt-0.5 text-start ${compact ? 'sr-only' : ''} font-neo-display text-xs font-black uppercase tracking-wider text-edu-ink tabular-nums rtl:text-end`}>
          {t('academy.student.xpLine', '{xp} / {need} XP', { xp: shownXp, need: xp.xpNeededForNextLevel })}
        </p>
      </div>

      <span
        data-testid="academy-hud-tray"
        className={`flex shrink-0 items-center gap-1.5 rounded-[14px] border-2 border-edu-line bg-edu-surface py-1 ps-1 pe-2 ${wide ? 'gap-3 ps-1.5 pe-3' : ''}`}
      >
      <span className="flex items-center gap-1" title={t('education.xp.streak', 'Day Streak')}>
        <StreakMark streak={streak} atRisk={streakAtRisk} still={still} size={wide ? 36 : compact ? 22 : 28} t={t} />
        <span className="sr-only">{t('education.xp.streak', 'Day Streak')}</span>
        <span className={`min-w-[1ch] font-neo-display ${compact ? 'text-base' : 'text-lg'} font-black tabular-nums text-edu-ink`}>{streak}</span>
      </span>
      <span aria-hidden="true" className="h-5 w-[2px] rounded-full bg-edu-ink/20" />
      <span className="flex items-center gap-1" title={t('academy.student.stars', 'Stars')}>
        <span className={`relative drop-shadow-[0_2px_0_#101114] ${wide ? 'h-9 w-9' : compact ? 'h-[22px] w-[22px]' : 'h-7 w-7'}`}>
          <Image src="/images/adventure/loot/gold-coin.webp" alt="" aria-hidden="true" fill unoptimized sizes="32px" className="object-contain" />
        </span>
        <span className="sr-only">{t('academy.student.stars', 'Stars')}</span>
        <span className={`min-w-[1ch] font-neo-display ${compact ? 'text-base' : 'text-lg'} font-black tabular-nums text-edu-ink`}>{shownStars}</span>
      </span>
      </span>

      {isGuest && (
        <button
          type="button"
          onClick={onSignOut}
          className="icon-only flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full border-2 border-edu-line px-2 font-neo-body text-xs font-bold text-edu-ink hover:border-neo-pink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neo-cyan"
        >
          <UserX className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t('student.notYou', 'Not you?')}</span>
        </button>
      )}
    </InkPanel>
  );
}
