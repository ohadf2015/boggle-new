'use client';

import HolidayHideSpot from '@/components/holidays/hunt/HolidayHideSpot';
import { Suspense, useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { DailyChallengeLanding } from './DailyChallengeLanding';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDailyRivalChallenge } from '@/hooks/useDailyRivalChallenge';
import { DailyLoadingFallback } from './DailyLoadingFallback';
import {
  hasEverPlayedWordHunt,
  hasEverPlayedWordWheel,
  hasPlayedWordWheelToday,
} from '@/utils/dailyChallenge/storage';
import { hasWorldArrival } from './world/arrival';
import type { Language } from '@/types';

const AUTO_WHEEL_SESSION_KEY = 'lexiclash_daily_auto_wheel';

// Once per session: the wheel's exit goes back to /daily, which must then show the hub.
// Never from home: the poster, its done button and its board link all promise the daily hub.
function wantsAutoWheel(language: Language, fromHome: boolean): boolean {
  if (fromHome) return false;
  if (new URLSearchParams(window.location.search).has('whName')) return false;
  if (hasWorldArrival()) return false;
  if (!hasEverPlayedWordHunt(language) && !hasEverPlayedWordWheel(language)) return false;
  if (hasPlayedWordWheelToday(language)) return false;
  try {
    return !sessionStorage.getItem(AUTO_WHEEL_SESSION_KEY);
  } catch {
    return false;
  }
}

const noopSubscribe = () => () => {};

/**
 * Isolated so useSearchParams (inside useDailyRivalChallenge) cannot suspend
 * the hub. Nested fallback is empty — never PageLoader — or Next SSRs
 * "Loading Daily Challenge..." and throws React #419.
 */
function DailyRivalChallengeCapture() {
  useDailyRivalChallenge();
  return null;
}

interface DailyRedirectProps {
  /** Arrived from home (`?from=home`, read on the server): always the hub, never the wheel shortcut. */
  fromHome?: boolean;
  /** Offer the 3D beta games (off when v2 is closed on the server). */
  party3d?: boolean;
}

/** The /daily hub. Returning players who come from anywhere but home skip it once per session and land in today's Word Wheel. */
export default function DailyRedirect({ fromHome = false, party3d = false }: DailyRedirectProps = {}) {
  const { language } = useLanguage();
  const router = useRouter();
  // False only while hydrating, so client navigations decide before the hub ever mounts.
  const canReadStorage = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [autoWheel, setAutoWheel] = useState(() => canReadStorage && wantsAutoWheel(language as Language, fromHome));

  // Read during render: the world uses the note up in its own effect, before this component's effect runs.
  const [launched] = useState(() => canReadStorage && hasWorldArrival());

  useEffect(() => {
    if (launched || !wantsAutoWheel(language as Language, fromHome)) return;
    try {
      sessionStorage.setItem(AUTO_WHEEL_SESSION_KEY, '1');
    } catch {
      setAutoWheel(false);
      return;
    }
    setAutoWheel(true);
    const url = `/${language}/daily/word-wheel?start=1`;
    try {
      router.replace(url);
    } catch {
      // On a cold load this can run before Next has initialized the app router.
      window.location.replace(url);
    }
  }, [language, router, launched, fromHome]);

  if (autoWheel) return <DailyLoadingFallback mode="wordWheel" />;

  return (
    <div className="flex-1 flex flex-col bg-neo-navy min-h-screen page-content-safe">
      <HolidayHideSpot slot="daily" />
      <Header />
      <DailyChallengeLanding
        onSelectWordHunt={() => router.push(`/${language}/daily/word-hunt`)}
        onSelectWordWheel={() => router.push(`/${language}/daily/word-wheel`)}
        currentLanguage={language as Language}
        party3d={party3d}
      />
      <Suspense fallback={null}>
        <DailyRivalChallengeCapture />
      </Suspense>
    </div>
  );
}
