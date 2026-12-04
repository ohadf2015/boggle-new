'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import type { HolidayKey } from '@/lib/holidays/calendar';
import { gamesFor, type ArcadeGameId } from '@/lib/holidays/arcade/games';
import ArcadeBoard from './ArcadeBoard';

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false });

/** The leaderboard page's holiday tab: the arcade boards while the holiday is on. */
export default function HolidayBoardTab({ holiday }: { holiday: HolidayKey }) {
  const { language } = useLanguage();
  const router = useRouter();
  const [game, setGame] = useState<ArcadeGameId>(() => gamesFor(holiday)[0]);
  const [authOpen, setAuthOpen] = useState(false);
  return (
    <>
      <ArcadeBoard
        holiday={holiday}
        game={game}
        onGame={setGame}
        surface="leaderboard_page"
        onPlay={(g) => router.push(`/${language}/holiday-arcade?g=${g}`)}
        onSignIn={() => setAuthOpen(true)}
      />
      {authOpen && <AuthModal isOpen onClose={() => setAuthOpen(false)} initialMode="signup" />}
    </>
  );
}
