'use client';

import Link from 'next/link';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { trackLandingCtaClick } from '@/utils/growthTracking';
import { CrewAvatarSlot } from '../CrewAvatarSlot';

interface ProfileChipProps {
  lang: string;
  /** null until auth and this device's avatar have both resolved. */
  avatar: { userId: string; customAvatar: CustomAvatarConfig | null } | null;
  /** The signed-in name; null for a guest. */
  name: string | null;
  guestLabel: string;
  label: string;
}

/** The player in the poster's corner: their face and name, opening their profile. A guest gets the same chip with a guest label. */
export function ProfileChip({ lang, avatar, name, guestLabel, label }: ProfileChipProps) {
  if (!avatar) {
    return <span data-testid="hp-event-chip" data-state="pending" aria-hidden="true" className="block h-11 w-11 shrink-0 rounded-full border-[3px] border-black/40 bg-black/10" />;
  }
  return (
    <Link
      href={`/${lang}/profile`}
      data-testid="hp-event-chip"
      data-state={name ? 'member' : 'guest'}
      aria-label={`${label}: ${name ?? guestLabel}`}
      onClick={() => trackLandingCtaClick('home_profile_chip', { signed_in: !!name })}
      className="group flex h-11 max-w-[46%] shrink-0 items-center gap-1.5 rounded-full border-[3px] border-black bg-black pe-3 text-neo-cream transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40 lg:h-12"
    >
      <CrewAvatarSlot slotKey="event-me" userId={avatar.userId} customAvatar={avatar.customAvatar} pixelSize={38} className="-ms-[3px] border-2" />
      <span dir="auto" className="truncate font-neo-display text-sm font-bold leading-none lg:text-base">{name ?? guestLabel}</span>
    </Link>
  );
}
