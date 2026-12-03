'use client';

/**
 * DEV-ONLY gallery for the daily results screens: /[locale]/dev/daily-results?s=<mode>&o=win|loss&auth=1&fresh=1&mount=late (fresh = first finish; late = mount after hydration)
 * Fixture data only. `auth=1` fakes a signed-in viewer for layout; no API writes succeed locally without Supabase.
 */

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { AuthContext, useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import DailyWordHuntResults from '@/components/daily/DailyWordHuntResults';
import WordWheelResults from '@/components/daily/WordWheelResults';
import RegularDailyResults from '@/components/connections/RegularDailyResults';
import PyramidDailyResults from '@/components/connections/pyramid/PyramidDailyResults';
import { DailyTowerResults } from '@/components/wordTowerV2/DailyTowerResults';
import { NextQuestCta } from '@/components/daily/results/NextQuestCta';
import type { Language } from '@/types';

const noop = () => undefined;
const DATE = '2026-12-02';

function FakeAuth({ on, children }: { on: boolean; children: ReactNode }) {
  const real = useAuth();
  if (!on) return <>{children}</>;
  const profile = { ...(real.profile ?? {}), id: 'dev-user', display_name: 'Maya', username: 'maya', avatar_emoji: '🦊' };
  return (
    <AuthContext.Provider value={{ ...real, loading: false, isAuthenticated: true, user: { id: 'dev-user' } as never, profile: profile as never }}>
      {children}
    </AuthContext.Provider>
  );
}

function Hunt({ won, fresh }: { won: boolean; fresh: boolean }) {
  const words = ['stone', 'notes', 'tones', 'rate', 'tear', 'seat'].map((word, i) => ({ word, timestamp: i, lifeGained: 3, tokensGained: 0 }));
  return (
    <div className="flex h-dvh flex-col">
      <DailyWordHuntResults
        result={{
          puzzleNumber: 412, puzzleDate: DATE, language: 'en', solved: won, attemptsUsed: won ? 4 : 10, targetWord: 'QUARTZ',
          meaning: 'a hard mineral', attempts: [], wordsDiscovered: words, lifeRemaining: won ? 42 : 0, efficiencyScore: won ? 1840 : 620,
          streakDays: 3, completedAt: new Date().toISOString(),
        } as never}
        puzzleNumber={412}
        puzzleDate={DATE}
        language={'en' as Language}
        countdown="05:12:44"
        isNewCompletion={fresh}
        onBack={noop}
        onRetry={noop}
      />
    </div>
  );
}

function Wheel({ won, authed, fresh }: { won: boolean; authed: boolean; fresh: boolean }) {
  return (
    <div className="min-h-dvh bg-neo-navy">
      <WordWheelResults
        result={{ wordsFound: won ? ['quartz', 'stone', 'notes', 'tones', 'rate', 'tear', 'seat'] : [], score: won ? 96 : 0, timeSeconds: 120 }}
        puzzleNumber={233}
        puzzleDate={DATE}
        language={'en' as Language}
        currentGuestFingerprint="dev-fp"
        isAuthenticated={authed}
        alreadyPlayed={!fresh}
        onPracticeAgain={noop}
      />
    </div>
  );
}

const PUZZLES = Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, word1: 'SUN', word2: 'LIGHT', bridge: ['FLASH', 'SPOT', 'MOON', 'DAY', 'STAR'][i], difficulty: 'easy' }));

function Bridge({ won, fresh }: { won: boolean; fresh: boolean }) {
  const outcomes = PUZZLES.map((_, i) => ({ reached: true, solved: won ? i < 4 : i < 1, wrongAttempts: i % 2, hintUsed: false }));
  return (
    <div className="min-h-dvh bg-neo-navy">
      <RegularDailyResults
        score={won ? 360 : 60}
        solvedCount={won ? 4 : 1}
        outcomes={outcomes}
        puzzles={PUZZLES as never}
        dateISO={DATE}
        celebrate={fresh}
        shareText="Word Bridge 🟩🟩🟩🟩🟥"
        board={{ rows: [], rank: 7, totalPlayers: 120, loading: false }}
      />
    </div>
  );
}

function Pyramid({ won, fresh }: { won: boolean; fresh: boolean }) {
  const outcomes = [0, 1, 2, 3].map((i) => ({ reached: true, solved: won || i < 2, wrongAttempts: 1, hintUsed: false }));
  return (
    <div className="min-h-dvh bg-neo-navy">
      <PyramidDailyResults
        pyramid={{ base: PUZZLES.slice(0, 3), metaAnswer: 'LIGHT' } as never}
        state={{ status: won ? 'won' : 'lost', score: won ? 300 : 90, solvedBridges: won ? ['FLASH', 'SPOT', 'MOON'] : ['FLASH', 'SPOT'], gaveUpBase: [false, false, !won] } as never}
        outcomes={outcomes}
        celebrate={fresh}
        shareText="Pyramid 🟩🟩🟩"
      />
    </div>
  );
}

function Tower({ won, fresh }: { won: boolean; fresh: boolean }) {
  const { t, language } = useLanguage();
  return (
    <div className="relative h-dvh">
      <DailyTowerResults
        t={t as never}
        peakM={won ? 38.4 : 12.1}
        score={won ? 4200 : 900}
        bestM={40}
        isBest={won}
        run={{ floors: won ? 14 : 5, balls: 0, bonus: 0 } as never}
        badges={won ? ['groundbreaker'] : []}
        unlocked={new Set()}
        payoutStatus={{ status: 'paid', coins: 40 } as never}
        onRestart={noop}
        onHome={noop}
        onClose={noop}
        onShare={noop}
        celebrate={fresh}
        dateLabel="Dec 2"
        bestWord="quartz"
        daily={{ growthM: won ? 26 : 8, targetM: 20, totalM: 120, rank: 4 }}
        nextSlot={<NextQuestCta justFinished="word-tower" currentLanguage={language as Language} source="word_tower_results" onAllClearShare={noop} />}
        boardSlot={<div className="h-40 rounded-neo border-3 border-neo-black bg-neo-navy-light" />}
      />
    </div>
  );
}

export default function DevDailyResultsPage() {
  const params = useSearchParams();
  const s = params.get('s') ?? 'hunt';
  const won = params.get('o') !== 'loss';
  const authed = params.get('auth') === '1';
  const fresh = params.get('fresh') === '1';
  // mount=late renders the screen after hydration, the way real results mount after play.
  const lateMount = params.get('mount') === 'late';
  const [ready, setReady] = useState(!lateMount);
  useEffect(() => {
    if (!lateMount) return;
    const id = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(id);
  }, [lateMount]);
  const body =
    s === 'wheel' ? <Wheel won={won} authed={authed} fresh={fresh} /> :
    s === 'bridge' ? <Bridge won={won} fresh={fresh} /> :
    s === 'pyramid' ? <Pyramid won={won} fresh={fresh} /> :
    s === 'tower' ? <Tower won={won} fresh={fresh} /> :
    <Hunt won={won} fresh={fresh} />;
  if (!ready) return <div className="min-h-dvh bg-neo-navy" />;
  return <FakeAuth on={authed}>{body}</FakeAuth>;
}
