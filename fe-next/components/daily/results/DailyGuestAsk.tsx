'use client';

import { useEffect, useRef, useState } from 'react';
import { GuestSaveCard, isGuestSaveDue } from '@/components/progression/GuestSaveCard';
import { useCrazyGames } from '@/components/CrazyGamesSDK';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { revalidateDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { refreshWeeklyChestStatus } from '@/hooks/useWeeklyChest';

const SOURCE = 'daily_results';

export interface DailyGuestAskOptions {
  /** This finish is one a new account carries over (`streakCarryover.server.ts`); the streak is offered only then. */
  counted: boolean;
  /** Runs on the sign-in tap, before Google or the sign-up form opens. */
  onIntent?: () => void;
}

/** Whether this results screen carries the guest ask; also puts the carried days on screen after a sign-up made here. */
export function useDailyGuestAskDue(): boolean {
  const { user, loading } = useAuth();
  const { isOnCrazyGamesPlatform } = useCrazyGames();
  const [due] = useState(isGuestSaveDue);
  const anonymous = (user as { is_anonymous?: boolean } | null)?.is_anonymous === true;
  const guest = !loading && (!user || anonymous);
  const signedIn = !loading && !!user && !anonymous;
  const wasGuest = useRef(false);

  useEffect(() => {
    if (guest) wasGuest.current = true;
    if (!signedIn || !wasGuest.current) return;
    wasGuest.current = false;
    // The chest call copies the guest days onto the account, so a status read that started before it is stale.
    void refreshWeeklyChestStatus()
      .then(revalidateDailyPlayedStatus)
      .then(revalidateDailyPlayedStatus)
      .catch(() => undefined);
  }, [guest, signedIn]);

  return guest && due && !isOnCrazyGamesPlatform;
}

export function DailyGuestAsk({ counted, onIntent }: DailyGuestAskOptions) {
  const { t } = useLanguage();
  return (
    <GuestSaveCard
      gained={0}
      secondary
      source={SOURCE}
      onIntent={onIntent}
      offer={counted ? { title: t('daily.results.guestAskTitle'), body: t('daily.results.guestAskBody') } : undefined}
    />
  );
}
