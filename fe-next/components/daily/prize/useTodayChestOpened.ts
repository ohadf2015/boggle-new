'use client';

import { useEffect, useState } from 'react';
import type { DayPrizeClaimResponse } from '@/lib/daily/dayPrize';
import { fetchOpenedToday, readOpenedPrize, subscribeTodayChest } from './dayPrizeStore';

export function openedTodayLocal(): DayPrizeClaimResponse | null {
  return readOpenedPrize('perfect') ?? readOpenedPrize('clear');
}

/**
 * Today's chest as an opened prize, or null while it is shut. Read from this device after mount
 * (the hub SSRs), then from the server, and again whenever the page comes back into view, so a
 * chest opened on another device never shows as waiting. Every caller updates together.
 */
export function useTodayChestOpened(signedIn: boolean): DayPrizeClaimResponse | null {
  const [opened, setOpened] = useState<DayPrizeClaimResponse | null>(null);

  useEffect(() => {
    let live = true;
    const readLocal = () => {
      if (live) setOpened(openedTodayLocal());
    };
    const askServer = () => {
      if (!signedIn || openedTodayLocal()) return;
      // A server answer that finds it open is remembered, which tells every listener.
      void fetchOpenedToday();
    };
    readLocal();
    askServer();
    const unsubscribe = subscribeTodayChest(readLocal);
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      readLocal();
      askServer();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      live = false;
      unsubscribe();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [signedIn]);

  return opened;
}
