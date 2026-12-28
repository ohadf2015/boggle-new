'use client';

import Image from 'next/image';
import { Loader2, Users, Zap, type LucideIcon } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNetworkState } from '@/hooks/useNetworkState';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { PressSurface } from '@/components/motion/PressSurface';
import { PopIn } from '@/components/motion/PopIn';
import { MascotRig } from '@/components/motion/MascotRig';
import { useSkipAnimations } from '@/components/motion/AdaptiveMotion';
import { cn } from '@/lib/utils';
import { CtaGlint } from './CtaGlint';

export type EntryChoice = 'play_now' | 'friends' | 'code' | 'create' | 'browse' | 'blast3d';

/** One event for every entry path, so the funnel reads which door players take. */
export function trackEntryChoice(choice: EntryChoice): void {
  trackGrowthEvent('mp_entry_choice', { choice });
}

interface EntryChoicesProps {
  onPlayNow: () => void;
  onPlayWithFriends: () => void;
  /** Quick play is joining. */
  playNowBusy?: boolean;
  /** The friends room is being made. */
  friendsBusy?: boolean;
}

interface ChoiceCardProps {
  testId: string;
  icon: LucideIcon;
  label: string;
  sublabel: string;
  mascot: string;
  busy: boolean;
  inert: boolean;
  offline: boolean;
  onPress: () => void;
  surface: string;
  iconTile: string;
  index: number;
  glint?: boolean;
}

/**
 * One big choice: a chunky card that sinks under the thumb, with a mascot
 * sticker leaning over its top edge. The card's own box clips the glint; the
 * sticker sits outside it, so it can overlap. While its join runs the sticker
 * hops and the icon turns into a spinner — the beat between tap and lobby.
 */
function ChoiceCard({ testId, icon: Icon, label, sublabel, mascot, busy, inert, offline, onPress, surface, iconTile, index, glint }: ChoiceCardProps) {
  return (
    <PopIn index={index} delay={0.05} className="relative pt-3">
      <PressSurface
        data-testid={testId}
        disabled={inert}
        aria-busy={busy ? true : undefined}
        data-offline={offline ? 'true' : undefined}
        onClick={inert ? undefined : onPress}
        className={cn(
          'relative flex w-full min-h-[calc(84px*var(--mp-u,1))] items-center gap-3 overflow-hidden rounded-neo-xl border-3 px-4 py-3 text-start',
          '[@media(hover:hover)]:hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-neo-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-neo-navy',
          'disabled:cursor-not-allowed data-[offline=true]:opacity-60',
          surface,
        )}
      >
        <span
          aria-hidden="true"
          className={cn('flex h-11 w-11 tv:h-16 tv:w-16 shrink-0 items-center justify-center rounded-neo border-2 border-neo-black', iconTile)}
        >
          {busy ? <Loader2 className="h-6 w-6 tv:h-9 tv:w-9 animate-spin" /> : <Icon className="h-6 w-6 tv:h-9 tv:w-9" />}
        </span>
        {/* The verb never truncates: it wraps. The end padding keeps it clear of the sticker. */}
        <span className="flex min-w-0 flex-1 flex-col pe-14 tv:pe-24">
          <span className="font-neo-display text-xl sm:text-2xl tv:text-4xl font-bold uppercase leading-tight text-balance">{label}</span>
          <span className="text-xs sm:text-sm tv:text-xl font-bold leading-snug opacity-80">{sublabel}</span>
        </span>
        {glint && <CtaGlint delayMs={900} />}
      </PressSurface>
      <span aria-hidden="true" className="pointer-events-none absolute -top-1 end-3 tv:end-5">
        <MascotRig state={busy ? 'hop' : 'idle'}>
          <Image src={mascot} alt="" width={160} height={160} loading="eager" className="h-16 w-16 tv:h-24 tv:w-24 object-contain" />
        </MascotRig>
      </span>
    </PopIn>
  );
}

/**
 * The entry's two big choices (redesign 2026-12). PLAY NOW — quick play, the
 * one solid primary — and PLAY WITH FRIENDS — a private room in one tap, a
 * navy card with a pink edge so the eye still lands on PLAY NOW first.
 *
 * One join at a time: either busy locks both. Offline (onboarding friction
 * audit 2026-08-07) both go inert and PLAY NOW says it is reconnecting rather
 * than inviting a tap that cannot work. Entrance is transform-only (no opacity
 * start, so the first HTML paints them visible); reduced motion renders still.
 */
export function EntryChoices({ onPlayNow, onPlayWithFriends, playNowBusy = false, friendsBusy = false }: EntryChoicesProps) {
  const { t } = useLanguage();
  const { online } = useNetworkState();
  const still = useSkipAnimations();
  const offline = !online;
  const inert = offline || playNowBusy || friendsBusy;

  return (
    <div data-testid="entry-choices" data-motion={still ? 'still' : 'spring'} className="flex flex-col gap-2 tv:gap-4">
      <ChoiceCard
        index={0}
        testId="arena-quick-start"
        icon={Zap}
        label={offline ? t('mp.quality.reconnecting') : t('mpUi.entry.playNow')}
        sublabel={playNowBusy ? t('mpUi.entry.findingMatch') : t('mpUi.entry.playNowSub')}
        mascot="/mascot/stills/powerup-nobg.webp"
        busy={playNowBusy && !offline}
        inert={inert}
        offline={offline}
        onPress={() => {
          trackEntryChoice('play_now');
          onPlayNow();
        }}
        surface="border-neo-black bg-neo-lime text-neo-black"
        iconTile="bg-neo-cream text-neo-black"
        glint
      />
      <ChoiceCard
        index={1}
        testId="entry-play-friends"
        icon={Users}
        label={t('mpUi.entry.playFriends')}
        sublabel={friendsBusy ? t('mpUi.entry.settingUp') : t('mpUi.entry.playFriendsSub')}
        mascot="/mascot/hello-nobg.webp"
        busy={friendsBusy && !offline}
        inert={inert}
        offline={offline}
        onPress={() => {
          trackEntryChoice('friends');
          onPlayWithFriends();
        }}
        surface="border-neo-pink bg-neo-navy-light text-neo-white shadow-neo-pink"
        iconTile="bg-neo-pink text-neo-black"
      />
    </div>
  );
}
