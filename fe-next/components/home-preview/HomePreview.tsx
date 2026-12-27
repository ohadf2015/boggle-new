'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { hasCrosswordPuzzles } from '@/lib/crossword/locales';
import { useLanguage } from '@/contexts/LanguageContext';
import useReducedMotion from '@/hooks/useReducedMotion';
import { useStreakView } from '@/hooks/useStreakView';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { getOrCreateStoredCustomAvatar } from '@/utils/profileStorage';
import { hasSupabaseSession } from '@/utils/onboardingStorage';
import type { CustomAvatarConfig } from '@/shared/types/customAvatar';
import { EventHero } from './EventHero';
import { NewLookNote } from './NewLookNote';
import { ModeRail } from './ModeRail';
import { getDailyChallengeDate } from '@/utils/dailyChallenge/dateUtils';
import { StreakSavedToast } from '@/components/streak/StreakSavedToast';
import { StreakMilestoneCheer } from '@/components/streak/StreakMilestoneCheer';
import { MoreGames } from './MoreGames';
import { Party3dCard } from './Party3dCard';
import { AllGames } from './AllGames';
import { ClassroomStrip } from './ClassroomStrip';
import { HolidayArcadeCard } from './HolidayArcadeCard';
import { HomeEducationCardConnected } from '@/components/education/HomeEducationCardConnected';
import { FreshAdSlot } from '@/components/landing/fresh/FreshAdSlot';
import { pickHeroAvatar, type HeroAvatar } from './heroAvatar';
import { readLastAccountAvatar } from '@/utils/accountAvatarCache';

// Admins only, so nobody else downloads it.
const PartyDoor = dynamic(() => import('./PartyDoor'), { ssr: false });

interface HomePreviewProps {
  onPlay?: () => void;
  /** Today's puzzle day as the server rendered it, so the poster's colour and costume are in the first paint. */
  day?: string;
}

const noopSubscribe = () => () => {};

export function HomePreview({ onPlay, day: serverDay }: HomePreviewProps = {}) {
  // True when this mount adopted server HTML (a page load), false on a client navigation to home.
  // A server-painted poster is already on screen, so it skips its entrance (EventPoster `enter`).
  const hydrating = useSyncExternalStore(noopSubscribe, () => false, () => true);
  const [serverPainted] = useState(hydrating);
  const { t, language } = useLanguage();
  const { user, profile, loading: authLoading, canSeeInWorkModes, isAdmin } = useAuth();
  const reduced = useReducedMotion();
  const streakView = useStreakView();
  const { current: streak, loading: streakLoading } = streakView;
  // Done means a daily was played: the streak also counts quick rounds and multiplayer.
  const daily = useDailyPlayedStatus();
  const [guestAvatar, setGuestAvatar] = useState<CustomAvatarConfig | null>(null);
  const [mounted, setMounted] = useState(false);
  const [lastAccount, setLastAccount] = useState<HeroAvatar | null>(null);
  // Without a server day nothing day-specific paints until this device's clock is read; a page cached across midnight is corrected the same way.
  const [day, setDay] = useState<string | null>(serverDay ?? null);

  useEffect(() => {
    setMounted(true);
    setDay(getDailyChallengeDate());
    setGuestAvatar(getOrCreateStoredCustomAvatar());
    const last = readLastAccountAvatar();
    setLastAccount(last ? { userId: last.userId, customAvatar: last.config } : null);
  }, []);

  const ready = mounted && (!authLoading || !hasSupabaseSession());
  // While a saved session is still being restored, the last account's avatar
  // (or the placeholder) holds the spot: no guest face, no id-generated face.
  const avatar = ready ? pickHeroAvatar(user?.id ?? null, profile, guestAvatar) : mounted ? lastAccount : null;
  const name = profile?.display_name || profile?.username;
  const tt = t as (key: string, params?: Record<string, string | number>) => string;
  const animate = mounted && !reduced;

  return (
    <div className="overflow-x-clip bg-neo-navy pb-8" data-testid="home-preview">
      <EventHero
        lang={language}
        t={tt}
        animate={animate}
        enter={!serverPainted}
        day={day}
        streak={streak}
        streakLoading={streakLoading}
        atRisk={streakView.atRisk}
        // A daily challenge game, not Word Tower's own daily (it left the challenge).
        cleared={daily.loading || !mounted ? null : daily.today.wordHunt || daily.today.wordWheel || daily.today.connections}
        avatar={avatar}
        name={ready && user ? name ?? null : null}
        onPlay={onPlay}
        notice={mounted && !streakLoading ? <NewLookNote t={tt} streak={streak} /> : null}
        // Teachers: their class rides the top of the poster, so the slide to play stays on the first screen.
        top={<HomeEducationCardConnected slot="top" />}
      />

      {mounted && isAdmin ? (
        <div className="mx-auto w-full max-w-[480px] px-4 pt-6 lg:max-w-[560px] lg:pt-10">
          <PartyDoor lang={language} t={tt} />
        </div>
      ) : null}

      {/* Right under the poster: further down, too few visitors get close enough for the test to count them. */}
      {ready && !isAdmin ? (
        <div className="mx-auto w-full max-w-[480px] px-4 lg:max-w-[560px]">
          <Party3dCard lang={language} t={tt} />
        </div>
      ) : null}

      {/* The holiday arcade, right under the poster while a holiday is on or announced. Held from first paint by the page class. */}
      <div data-testid="hp-holiday-arcade-slot" className="mx-auto hidden w-full max-w-[480px] px-4 pt-6 lg:max-w-[560px] lg:pt-10 [html.holiday-live_&]:block [html.holiday-preview_&]:block">
        <HolidayArcadeCard lang={language} t={tt} />
      </div>

      <div id="hp-all-games" className="mx-auto flex w-full max-w-[480px] scroll-mt-20 flex-col gap-5 px-4 pt-8 text-center lg:max-w-[560px] lg:pt-12">
        <div>
          <h1 id="hp-play-title" className="text-balance font-neo-display text-[19px] font-bold leading-tight text-neo-cream lg:text-2xl">
            {tt('homePlay.dailyHeroLine')}
          </h1>
          <p className="mt-0.5 text-xs text-neo-white/60 lg:text-sm">{tt('homePlay.intro')}</p>
        </div>
        <ModeRail lang={language} t={tt} animate={animate} />
      </div>

      {/* grid-cols-1, not an implicit column: an implicit `auto` track sizes itself
          to its widest unbreakable content (a truncated crew line, the week strip),
          grows past the phone, and overflow-x-clip above cuts every card on one edge.
          min-w-0 on each cell lets truncate/wrap work inside the track. */}
      <div
        data-testid="hp-cards"
        className="mx-auto mt-10 grid w-full max-w-[480px] grid-cols-1 gap-8 lg:mt-10 lg:max-w-4xl lg:grid-cols-2 lg:gap-6 lg:px-6"
      >
        <div className="min-w-0 px-4 empty:hidden lg:col-span-2 lg:px-0">
          <StreakSavedToast saved={streakView.loading ? null : streakView.freezeSaved} />
          <StreakMilestoneCheer view={streakView} />
        </div>
        <div className="min-w-0 px-4 lg:col-span-2 lg:px-0">
          <MoreGames lang={language} t={tt} showCrossword={canSeeInWorkModes && hasCrosswordPuzzles(language)} />
        </div>
        <div className="min-w-0 px-4 lg:col-span-2 lg:px-0">
          <AllGames lang={language} t={tt} />
        </div>
      </div>

      <div className="mt-8 empty:hidden">
        <FreshAdSlot />
      </div>

      <div className="mt-10 lg:mt-16">
        <ClassroomStrip lang={language} t={tt} />
      </div>
    </div>
  );
}
