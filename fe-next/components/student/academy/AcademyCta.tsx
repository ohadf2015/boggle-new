'use client';

/**
 * The ONE hero button, bound to the recommended island (see `pickNextAction`):
 *   live game → "JOIN LIVE GAME"   · no class → "Join your class"
 *   next lesson → "PLAY · <lesson>" · review due → "REVIEW · Missed Words" (+ due badge)
 *   boss unlocked → "FIGHT THE BOSS" · workshop → "PLAY · Word Workshop"
 *   nothing assigned and no live round → waiting for the teacher
 * Solo practice otherwise lives in a small secondary medallion beside it.
 */

import Image from 'next/image';
import { m } from 'framer-motion';
import { useEduReducedMotion } from '@/lib/education/motion/useEduReducedMotion';
import { useCompositorLoop } from '@/lib/education/motion/compositorLoop';
import { Hourglass, Loader2, Play, Sparkles, UserPlus } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { DirectionalIcon } from '@/components/ui/DirectionalIcon';
import { cn } from '@/lib/utils';
import type { ActiveGame } from '@/hooks/useActiveClassroomGame';
import type { AcademyIsland, NextActionKind } from './academyIslands';
import { Medallion, toneStyle, type Tone } from './chrome';
import { splitTrailingDate } from './splitTrailingDate';

export type CtaKind = NextActionKind;

interface Props {
  kind: CtaKind;
  activeGame: ActiveGame | null;
  target: AcademyIsland | undefined;
  targetLabel: string;
  isJoining: boolean;
  joinError: string | null;
  onPress: () => void;
  reducedMotion: boolean;
  /** big: desktop hero, centred under the map · compact: a phone on its side (one short row). */
  size?: 'compact' | 'normal' | 'big';
}

const ART: Partial<Record<CtaKind, string>> = {
  live: '/images/education/node-arena.webp',
  review: '/images/education/node-quiz.webp',
  boss: '/images/education/node-boss.webp',
  workshop: '/images/education/node-wordcraft.webp',
};

/** The hero's colour — the spotlight over the island wears the same one. */
export function ctaTone(kind: CtaKind): Tone {
  return kind === 'live' ? 'pink' : kind === 'waiting' ? 'teal' : kind === 'join-class' || kind === 'solo' ? 'teal' : 'lime';
}

/**
 * The hero's lead word. The spotlight pointer over the recommended island says
 * the SAME word in the same gold, so the button and the island read as one.
 */
export function useCtaOverline(kind: CtaKind): string {
  const { t } = useLanguage();
  return kind === 'live'
      ? t('academy.student.liveNow', 'Live now')
      : kind === 'review'
        ? t('academy.student.ctaReview', 'Review')
        : kind === 'boss'
          ? t('academy.student.ctaBoss', 'Boss unlocked')
          : kind === 'join-class'
            ? t('academy.student.ctaStart', 'Start here')
            : kind === 'solo'
              ? t('academy.student.ctaSoloOver', 'Warm up')
              : kind === 'waiting'
                ? t('academy.student.waitingOver', 'Hold on')
              : t('academy.student.ctaPlay', 'Play');
}

export function AcademyCta({ kind, activeGame, target, targetLabel, isJoining, joinError, onPress, reducedMotion, size = 'normal' }: Props) {
  const big = size === 'big';
  const compact = size === 'compact';
  const { t } = useLanguage();
  const sfx = useSoundEffects();
  const osReduced = useEduReducedMotion();
  const still = reducedMotion || !!osReduced;
  const overline = useCtaOverline(kind);
  const live = kind === 'live';
  // `scale`, not `transform`: the tap squash is framer's transform and composes with it.
  const pulse = useCompositorLoop<HTMLButtonElement>(still ? null : { keyframes: [{ scale: '1' }, { scale: '1.025' }, { scale: '1' }], duration: live ? 1000 : 1800 });
  const shine = useCompositorLoop<HTMLSpanElement>(still ? null : { keyframes: [{ transform: 'translateX(-100%)' }, { transform: 'translateX(400%)' }], duration: 1400, repeatDelay: live ? 500 : 2200 });

  const title =
    kind === 'live'
      ? isJoining
        ? t('student.activeGame.joining', 'Joining...')
        : t('academy.student.ctaLive', 'Join live game')
      : kind === 'join-class'
        ? t('student.joinClassroom', 'Join a Classroom')
        : kind === 'review'
          ? targetLabel
          : kind === 'boss'
            ? t('academy.student.ctaBossTitle', 'Fight the boss')
            : kind === 'solo'
              ? t('student.dashboard.soloPractice', 'Solo Practice')
              : kind === 'waiting'
                ? t('academy.student.waitingForTeacher', 'Waiting for your teacher')
              : targetLabel;

  const titleParts = splitTrailingDate(title);

  const sub =
    kind === 'live'
      ? t('student.activeGame.teacherStarted', '{teacher} started a classroom game', { teacher: activeGame?.teacherName ?? '' })
      : kind === 'join-class'
      ? t('academy.student.ctaJoinSub', 'Type the code from your teacher')
      : kind === 'waiting'
        ? t('academy.student.arenaWaiting', "Your teacher hasn't started a live game yet. This island lights up when they do.")
      : null;

  const tone = ctaTone(kind);
  const art = kind === 'next' ? `/images/education/node-${target?.type ?? 'lesson'}.webp` : ART[kind];

  return (
    <div className="relative">
      {joinError && (
        <p
          role="alert"
          className="absolute bottom-full mb-2 w-full rounded-neo border-3 border-neo-black bg-neo-red px-3 py-2 font-neo-body text-sm font-bold text-neo-black shadow-edu-lip-sm"
        >
          {joinError}
        </p>
      )}
      <m.button
        ref={pulse}
        type="button"
        data-testid="academy-cta"
        data-kind={kind}
        data-tone={tone}
        onClick={() => {
          if (kind === 'waiting' || isJoining) return;
          sfx.playButtonClickSound?.();
          onPress();
        }}
        disabled={isJoining}
        aria-disabled={kind === 'waiting' || undefined}
        className={cn(
          'icon-only relative flex w-full items-center gap-3 overflow-hidden rounded-[20px] border-3 border-neo-black ps-2 pe-2 text-start text-neo-black disabled:cursor-wait',
          kind === 'waiting' && 'cursor-default',
          big ? 'min-h-[92px] gap-4 ps-3 pe-3' : compact ? 'h-14 gap-2' : 'min-h-[68px] sm:min-h-[76px]',
          sub && !compact && 'py-2',
        )}
        // Its own layer: the endless pulse then never repaints the chrome around it.
        style={{ ...toneStyle(tone, { shadow: 5, trim: 2.5 }), willChange: 'transform' }}
        whileTap={{ scaleX: 1.04, scaleY: 0.9, y: 3 }}
      >
        {!still && (
          <span
            ref={shine}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-edu-paper/45"
          />
        )}
        <span className={cn('relative flex shrink-0 items-center justify-center', big ? 'h-20 w-20' : compact ? 'h-11 w-11' : 'h-14 w-14 sm:h-16 sm:w-16')}>
          {art ? (
            <>
              <Image src={art} alt="" aria-hidden="true" fill priority unoptimized sizes="64px" className="object-contain drop-shadow-[0_3px_0_rgba(16,17,20,0.3)]" />
              {target?.badge != null && (
                <span
                  className="absolute -top-1 -end-1"
                  aria-label={t('academy.student.reviewDueAria', '{count} words to review', { count: target.badge })}
                >
                  <Medallion tone="pink" size={24} shadow={1}>
                    <span className="font-neo-display text-xs font-black leading-none text-neo-black">{target.badge}</span>
                  </Medallion>
                </span>
              )}
            </>
          ) : (
            <Medallion tone="night" size={compact ? 40 : 48}>
              {kind === 'join-class' ? (
                <UserPlus className="h-6 w-6 text-edu-yellow-ink" strokeWidth={2.5} />
              ) : kind === 'waiting' ? (
                <Hourglass className="h-6 w-6 text-edu-yellow-ink" strokeWidth={2.5} />
              ) : (
                <Sparkles className="h-6 w-6 fill-neo-yellow text-neo-black" strokeWidth={2} />
              )}
            </Medallion>
          )}
        </span>
        <span className="relative min-w-0 flex-1">
          <span
            dir="auto"
            className={cn(
              'mb-0.5 inline-flex items-center gap-1 rounded-full border-2 border-neo-black px-2 font-neo-display text-xs font-black uppercase leading-4 tracking-widest',
              kind === 'live' ? 'bg-neo-black text-neo-lime' : 'bg-neo-black text-neo-yellow',
            )}
          >
            {kind === 'live' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neo-red" aria-hidden="true" />}
            {overline}
          </span>
          <span dir="auto" data-testid="academy-cta-title" className={cn('block line-clamp-2 font-neo-display font-black uppercase leading-[1.02] tracking-tight', big ? 'text-3xl' : compact ? 'text-lg' : 'text-xl sm:text-2xl')}>
            {titleParts.title}
            {titleParts.date && ' '}
            {titleParts.date && (
              // Same line of text for screen readers, quieter for the eye: the date
              // is context, the lesson name is the call to action.
              <span dir="ltr" data-testid="academy-cta-date" className="whitespace-nowrap text-xs font-bold tracking-normal opacity-70">
                {titleParts.date}
              </span>
            )}
          </span>
          {sub && !compact && (
            <span dir="auto" data-testid="academy-cta-sub" className="mt-0.5 block line-clamp-2 font-neo-body text-xs font-bold text-neo-black/75">
              {sub}
            </span>
          )}
        </span>
        <span className="relative flex shrink-0">
          <Medallion tone="night" size={big ? 58 : compact ? 38 : 46} shadow={2}>
            {isJoining ? (
              <Loader2 className="h-5 w-5 animate-spin text-edu-yellow-ink" aria-hidden="true" />
            ) : (
              <DirectionalIcon icon={Play} mirror className="h-6 w-6 fill-neo-black text-neo-black" />
            )}
          </Medallion>
        </span>
      </m.button>
    </div>
  );
}
