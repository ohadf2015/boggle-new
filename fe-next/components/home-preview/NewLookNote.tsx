'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, Sparkles } from 'lucide-react';
import { hasSupabaseSession } from '@/utils/onboardingStorage';
import { quickRoundsPlayed } from '@/lib/quickPlay/guestProgress';
import { trackLandingCtaClick } from '@/utils/growthTracking';

const SEEN_KEY = 'lexiclash:home-new-look';

/** One visit's heads-up for players who knew the old home: where the other games went. */
export function NewLookNote({ t, streak }: { t: (key: string) => string; streak: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN_KEY) !== null) return;
      if (!(streak > 0 || quickRoundsPlayed() > 0 || hasSupabaseSession())) return;
      // Written when shown, not on tap, so a reload does not repeat it.
      localStorage.setItem(SEEN_KEY, '1');
      setShow(true);
    } catch {
      /* storage blocked: no note */
    }
  }, [streak]);
  if (!show) return null;
  return (
    <a
      href="#hp-all-games"
      data-testid="hp-new-look"
      onClick={() => trackLandingCtaClick('home_new_look')}
      className="flex min-h-7 w-max max-w-[calc(100cqw-32px)] -rotate-1 items-center gap-1.5 rounded-full border-2 border-black bg-neo-lime px-2.5 py-0.5 font-neo-display text-xs font-bold leading-none text-black focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-black/40 lg:text-sm"
    >
      <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
      <span className="min-w-0 truncate">{t('homePlay.newLook')}</span>
      <ArrowDown className="h-3.5 w-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
    </a>
  );
}
