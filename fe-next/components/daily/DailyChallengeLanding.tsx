'use client';

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CalendarDays } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

import { playedBlastToday } from '@/components/v2/dailyMark';
import { getWordWheelStatusToday, hasPlayedWordWheelToday } from '@/utils/dailyChallenge/storage';
import { getDailyChallengeDate, getPuzzleNumber } from '@/utils/dailyChallenge/dateUtils';
import { parseRivalFromParams } from '@/utils/dailyChallenge/rivalChallenge';
import { useDailyChallengeStatus } from '@/hooks/useDailyChallengeStatus';
import { useDailyPlayedStatus } from '@/hooks/useDailyPlayedStatus';
import { useStreakView } from '@/hooks/useStreakView';
import { StreakCardConnected } from '@/components/streak/StreakCardConnected';
import type { Language } from '@/types';
import type { PendingChest } from '@/hooks/useWeeklyChest';

import {
  DAILY_MODES,
  dailyModeEvent,
  dailyModesFor,
  requiredDailyModes,
  dailyModeHref,
  pickPrimaryMode,
  type DailyModeDef,
  type DailyModePlayState,
  type DailyModeId,
} from '@/lib/dailyModes';
import { hasPlayedConnectionsToday } from '@/lib/connections/dailyClient';
import { ScoreGauntletBanner } from './ScoreGauntletBanner';
import { DailyHubHeader } from './landing/DailyHubHeader';
import { DailyHubIntro } from './landing/DailyHubIntro';
import { DailyWorld } from './world/DailyWorld';
import useReducedMotion from '@/hooks/useReducedMotion';
import { DailyAllClearCard } from './landing/DailyAllClearCard';
import { TodayChestCard } from './prize/TodayChestCard';
import { useTodayChestOpened } from './prize/useTodayChestOpened';
import { openTodayChest } from './prize/dayPrizeStore';
import { DailyBeta3d } from './landing/DailyBeta3d';
import { LeaderboardTeaser } from './landing/LeaderboardTeaser';
import { DailyBoardSheet } from './landing/DailyBoardSheet';
import { useUtcDay } from '@/hooks/useUtcDay';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { WeeklyChestPlaceholder } from './WeeklyChestPlaceholder';
import { WeeklyThemeCard } from './WeeklyThemeCard';

// Below the fold and authed-only: keep gsap + the chest modals out of the hub's first load.
const WeeklyChestCard = dynamic(() => import('./WeeklyChestCard'), {
  ssr: false,
  loading: () => <WeeklyChestPlaceholder />,
});
const WeeklyChestModal = dynamic(() => import('./WeeklyChestModal'), { ssr: false });

interface DailyChallengeLandingProps {
  onSelectWordHunt: () => void;
  onSelectWordWheel: () => void;
  currentLanguage: Language;
  party3d?: boolean;
}

const REQUIRED_COUNT = requiredDailyModes(DAILY_MODES).length;

/**
 * Isolated so useSearchParams cannot suspend the quest cards. Nested fallback
 * is empty — never PageLoader — or the hub SSRs "Loading Daily Challenge..."
 * and React throws minified #419. Only a challenge for TODAY's puzzle shows.
 */
function DailyShareDecorations({ t }: { t: (key: string) => string }) {
  const searchParams = useSearchParams();
  const params: Record<string, string | undefined> = {};
  for (const key of ['whName', 'whId', 'whScore', 'whPuzzle']) {
    params[key] = searchParams?.get(key) ?? undefined;
  }
  const rival = parseRivalFromParams(params, getPuzzleNumber());
  if (!rival) return null;

  return (
    <ScoreGauntletBanner
      challengerName={rival.name}
      challengerScore={rival.score}
      challengerId={rival.playerId}
      t={t}
    />
  );
}

export function DailyChallengeLanding({
  onSelectWordHunt,
  onSelectWordWheel,
  currentLanguage,
  party3d = false,
}: DailyChallengeLandingProps) {
  const { t } = useLanguage();
  // With the 3D games closed on the server, Word Hunt is back in its place.
  const modes = party3d ? dailyModesFor(currentLanguage) : DAILY_MODES;
  const { user } = useAuth();
  const router = useRouter();
  const day = useUtcDay();

  const dailyStatus = useDailyChallengeStatus(currentLanguage);
  const dailyPlayedStatus = useDailyPlayedStatus();
  const streakView = useStreakView();

  const reducedMotion = useReducedMotion();
  const [claimedChest, setClaimedChest] = useState<PendingChest | null>(null);
  const [boardOpen, setBoardOpen] = useState(false);

  // This device's played markers (Word Wheel result, Connections marker). Read in a LAYOUT effect so the first client paint already
  // has them — a passive effect painted the optimistic all-unplayed hub (Word
  // Wheel hero) and flipped a frame later. `resolved` stays false through SSR,
  // where storage cannot be read, so the server HTML is the neutral skeleton.
  const [local, setLocal] = useState<{ resolved: boolean; wheel: boolean; blast: boolean; connections: boolean; scores: Partial<Record<DailyModeId, string>> }>({ resolved: false, wheel: false, blast: false, connections: false, scores: {} });
  const readLocal = useCallback(() => {
    const next = { resolved: true, wheel: false, blast: playedBlastToday(getDailyChallengeDate()), connections: false, scores: {} as Partial<Record<DailyModeId, string>> };
    try { next.wheel = hasPlayedWordWheelToday(currentLanguage); } catch { /* storage disabled */ }
    try {
      const wheel = getWordWheelStatusToday(currentLanguage);
      if (wheel) next.scores['word-wheel'] = wheel.score.toLocaleString(currentLanguage);
    } catch { /* storage disabled */ }
    try { next.connections = hasPlayedConnectionsToday(); } catch { /* storage disabled */ }
    setLocal(next);
  }, [currentLanguage]);

  useLayoutEffect(() => {
    readLocal();
  }, [readLocal, user?.id]);

  // The status hooks refetch on mount and tab return themselves; the hub only
  // re-reads this device's markers then, and refreshes on back/forward (bfcache).
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') readLocal();
    };
    const onPopState = () => {
      readLocal();
      dailyStatus.refresh();
      dailyPlayedStatus.refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('popstate', onPopState);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readLocal, user?.id]);

  // A tab left open past 00:00 UTC: drop yesterday's markers and hunt result.
  const firstDay = useRef(day);
  useEffect(() => {
    if (day === firstDay.current) return;
    firstDay.current = day;
    readLocal();
    dailyStatus.refresh();
    void dailyPlayedStatus.refresh();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day]);

  // Per-mode "done" comes from ONE rule for every mode: the unified played
  // hook (server-backed when signed in, merged with this device's flags) OR
  // this device's own marker. Played only ever moves forward within a day.
  const played = dailyPlayedStatus.today;
  const wordWheelPlayed = played.wordWheel || local.wheel;

  // Word Hunt keeps its won/lost LABEL from the hunt status (a lost hunt stays
  // the hero for the retry). NOT gated on `loading`: every refresh flips
  // loading on while keeping the last-known hasPlayed (rules/60 Class 1).
  // Played on another device but unknown to the hunt status yet → done.
  // Blast 3D in this place has no lost run, and a Word Hunt solved today fills it
  // as well. A failed one does not: Blast is still open to keep the streak.
  const blast = modes.some((mode) => mode.game === 'blast-3d');
  const wordHuntStatus: 'new' | 'won' | 'lost' = blast
    ? local.blast || dailyStatus.hasSolved || (played.wordHunt && !dailyStatus.hasPlayed) ? 'won' : 'new'
    : dailyStatus.hasPlayed
    ? dailyStatus.hasSolved
      ? 'won'
      : 'lost'
    : played.wordHunt
      ? 'won'
      : 'new';
  const wordHuntPlayed = wordHuntStatus !== 'new';

  const playedById: Record<DailyModeId, boolean> = {
    'word-wheel': wordWheelPlayed,
    'word-hunt': wordHuntPlayed,
    connections: played.connections || local.connections,
  };

  // Pessimistic until every source of played-state has resolved: render a
  // neutral skeleton rather than a Word Wheel hero that flips.
  const statusReady = local.resolved && !dailyPlayedStatus.loading;
  const anyPlayedToday = Object.values(playedById).some(Boolean);
  const isNewcomer = statusReady && !dailyPlayedStatus.failed && !dailyPlayedStatus.hasPlayedBefore && !anyPlayedToday;

  const completedCount = requiredDailyModes(modes).filter((mode) => playedById[mode.id]).length;

  const playState: DailyModePlayState = {
    wordHunt: wordHuntStatus,
    wordWheel: wordWheelPlayed ? 'played' : 'new',
    connections: playedById.connections,
  };
  const primaryModeId = pickPrimaryMode(playState);

  const playMode = (mode: DailyModeDef) => {
    trackGrowthEvent('daily_mode_selected', {
      mode: dailyModeEvent(mode),
      primary: mode.id === primaryModeId,
      played: playedById[mode.id],
      completed: completedCount,
    });
    if (mode.id === 'word-wheel') onSelectWordWheel();
    else if (mode.id === 'word-hunt' && !mode.game) onSelectWordHunt();
    else router.push(dailyModeHref(mode, currentLanguage));
  };

  const viewTracked = useRef(false);
  useEffect(() => {
    if (!statusReady || viewTracked.current) return;
    viewTracked.current = true;
    trackGrowthEvent('daily_hub_viewed', {
      completed: completedCount,
      newcomer: isNewcomer,
      day_cleared: modes.every((mode) => playedById[mode.id]),
      streak: dailyPlayedStatus.streak.current,
      from: new URLSearchParams(window.location.search).get('from'),
    });
  });

  // Whole day done → closure card in the hero slot. A LOST Word Hunt is not
  // "done": it stays the hero so the retry is one tap away.
  const dayCleared = modes.every((mode) => playedById[mode.id]) && wordHuntStatus !== 'lost';
  const chestProgress = {
    wordWheel: wordWheelPlayed,
    wordHunt: wordHuntStatus === 'won',
    connections: playedById.connections,
  };
  const primaryMode = dayCleared ? undefined : modes.find((mode) => mode.id === primaryModeId);
  // The chest at the end of the map shows the same state as the chest card, and opens through it.
  const chestOpened = useTodayChestOpened(Boolean(user));
  const worldChest = {
    state: !user ? 'guest' as const : chestOpened ? 'opened' as const : chestProgress.wordWheel && chestProgress.wordHunt ? 'ready' as const : 'locked' as const,
    coins: chestOpened?.coins,
    onOpen: openTodayChest,
  };
  const showChest = Boolean(user) && statusReady && !isNewcomer;

  return (
    // No full-page opacity-0 entrance: the hub appears with its content
    // (rules/60 Class 5 — fullscreen opacity tweens flash on mobile Chromium).
    <div
      className="flex-1 flex flex-col items-center px-3 py-2 sm:px-4 sm:py-2 pb-bottom-stack sm:pb-2 max-w-3xl mx-auto w-full relative gap-3"
    >
      <DailyHubHeader />

      {/* Score Gauntlet Banner: shown when arriving via a challenge share link.
          Nested empty Suspense so useSearchParams does not deopt the hub SSR. */}
      <Suspense fallback={null}>
        <DailyShareDecorations t={t} />
      </Suspense>

      <DailyWorld
        lang={currentLanguage}
        t={t as never}
        animate={!reducedMotion}
        day={day}
        ready={statusReady}
        modes={modes.map((mode) => ({
          id: mode.id,
          title: t(mode.titleKey),
          art: mode.art,
          accent: mode.accent,
          optional: Boolean(mode.optional),
          isNew: mode.isNew,
          state: mode.id === 'word-hunt' && wordHuntStatus === 'lost' ? 'lost' : playedById[mode.id] ? 'done' : mode.id === primaryMode?.id ? 'next' : 'todo',
          score: local.scores[mode.id] ?? null,
          busy: mode.id === 'word-hunt' && !mode.game ? dailyStatus.loading : false,
          onPlay: () => playMode(mode),
        }))}
        streak={{ loading: streakView.loading, current: streakView.current, nextChest: streakView.milestone?.next ?? null }}
        progress={{ done: completedCount, total: REQUIRED_COUNT }}
        chest={worldChest}
      />

      {statusReady ? (
        <>
        {dailyPlayedStatus.failed && (
          <button
            type="button"
            onClick={() => void dailyPlayedStatus.refresh()}
            className="w-full text-center text-sm font-bold text-neo-cream/80 underline underline-offset-2"
            data-testid="daily-status-retry"
          >
            {t('errors.loadFailed')}
          </button>
        )}

        {completedCount >= REQUIRED_COUNT && wordHuntStatus !== 'lost' && !dayCleared && (
          <p className="w-full text-center text-sm font-black text-neo-lime" data-testid="required-done-note">
            {t('daily.hub.requiredDone')}
          </p>
        )}

        {dayCleared && <DailyAllClearCard streak={streakView.current} />}

        {/* A cleared day shows its chest inside the all-clear card. */}
        {!dayCleared && <TodayChestCard progress={chestProgress} />}

        {!isNewcomer && <StreakCardConnected source="daily_hub" className="w-full" />}
        </>
      ) : (
        <div className="w-full flex flex-col gap-3" aria-hidden="true" data-testid="hub-status-skeleton">
          <div className="w-full h-56 rounded-xl skeleton" />
          <div className="w-full h-14 rounded-xl skeleton" />
          <div className="w-full h-14 rounded-xl skeleton" />
        </div>
      )}

      <DailyHubIntro />

      {party3d && <DailyBeta3d lang={currentLanguage} day={day} t={t} blastIsDaily={blast} />}

      <LeaderboardTeaser
        key={day}
        onViewFull={() => setBoardOpen(true)}
      />
      <DailyBoardSheet open={boardOpen} onOpenChange={setBoardOpen} language={currentLanguage} />

      {/* This week's themed board: same board for everyone, all week. */}
      <WeeklyThemeCard lang={currentLanguage} t={t as never} source="daily_hub" />

      {/* Weekly Chest: 7-day progress + tier reward (authed, after a first daily) */}
      {showChest && (
        <div className="w-full" data-testid="weekly-chest-slot">
          <WeeklyChestCard onChestClaimed={setClaimedChest} />
        </div>
      )}

      <Link
        href={`/${currentLanguage}/daily/archive`}
        data-testid="daily-archive-link"
        className="inline-flex items-center gap-1.5 min-h-11 px-3 text-xs font-bold text-neo-white/70 underline-offset-4 hover:text-neo-white hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-neo-cyan rounded-md"
      >
        <CalendarDays className="w-4 h-4" aria-hidden="true" />
        {t('daily.hub.pastPuzzles')}
      </Link>

      {claimedChest && (
        <WeeklyChestModal
          chest={claimedChest}
          streak={streakView.current}
          onClose={() => setClaimedChest(null)}
        />
      )}
    </div>
  );
}
