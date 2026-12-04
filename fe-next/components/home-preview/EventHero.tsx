'use client';

import type { ReactNode } from 'react';

import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { EventPoster } from './event/EventPoster';
import { EventBoard, EventBoardPeek } from './event/EventBoard';
import { ProfileChip } from './event/ProfileChip';
import { useEventBoard } from './event/useEventBoard';

interface EventHeroProps {
  lang: string;
  t: (key: string, params?: Record<string, string | number>) => string;
  animate: boolean;
  /** Play the poster's entrance (false when the server already painted it). */
  enter?: boolean;
  day: string | null;
  streak: number;
  streakLoading: boolean;
  atRisk: boolean;
  /** A daily is played today; null while the streak is still resolving. */
  cleared: boolean | null;
  avatar: { userId: string; customAvatar: CustomAvatarConfig | null } | null;
  /** The signed-in display name; null for a guest. */
  name: string | null;
  onPlay?: () => void;
  notice?: ReactNode;
  /** A teacher's class bar for the poster's top row. */
  top?: ReactNode;
}

/** The poster with the player around it: the profile chip, and today's board (a peek on phones, a rail on desktop). */
export function EventHero({ lang, t, animate, enter, day, streak, streakLoading, atRisk, cleared, avatar, name, onPlay, notice, top }: EventHeroProps) {
  const board = useEventBoard(day);

  return (
    <div className="relative">
      <EventPoster
        lang={lang}
        t={t}
        animate={animate}
        enter={enter}
        day={day}
        streak={streak}
        streakLoading={streakLoading}
        atRisk={atRisk}
        cleared={cleared}
        chip={<ProfileChip lang={lang} avatar={avatar} name={name} guestLabel={t('common.guest')} label={t('homePlay.event.profileAria')} />}
        peek={<EventBoardPeek state={board} t={t} />}
        onPlay={onPlay}
        notice={notice}
        top={top}
      />
      <div className="mx-auto w-full max-w-[480px] px-4 pt-6 lg:absolute lg:bottom-8 lg:end-10 lg:top-24 lg:z-30 lg:w-[320px] lg:max-w-none lg:px-0 lg:pt-0">
        <EventBoard state={board} lang={lang} t={t} className="lg:h-full" />
      </div>
    </div>
  );
}
