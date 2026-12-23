'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';

/** The multiplayer page reads `?room=` only when it loads, so from there a room change needs a real page load. */
export function useGoToRoom(): (roomCode: string) => void {
  const router = useRouter();
  const { language } = useLanguage();
  return useCallback(
    (roomCode: string) => {
      // Left behind by an earlier exit, this makes the page ignore `?room=`.
      try { sessionStorage.removeItem('boggle_intentional_exit'); } catch { /* storage blocked */ }
      const url = `/${language}/multiplayer?room=${encodeURIComponent(roomCode)}`;
      if (window.location.pathname.includes('/multiplayer')) window.location.assign(url);
      else router.push(url);
    },
    [router, language],
  );
}
