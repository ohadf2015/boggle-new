'use client';

/**
 * Quick Play hub — the wait → play → results loop.
 * One screen at a time, zero pre-game config. This file only moves between the
 * screens; the board request, the challenge, the funnel events and what a
 * finished round is worth each live next door.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useAnnouncer } from '@/components/GameAnnouncer';
import { PageLoader } from '@/components/ui/PageLoader';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useBackOneLevel } from '@/hooks/useBackOneLevel';
import { publishLevelUp, type LevelUpLike } from '@/lib/avatar/revealTrigger';
import { useOverlayQuietZoneClaim } from '@/lib/overlayQuietZone';
import { quickRoundsPlayed } from '@/lib/quickPlay/guestProgress';
import { useQuickResultsCalmBridge } from '@/lib/quickPlay/resultsCalm';
import type { SeededChallengeLink } from '@/lib/quickPlay/seededChallengeLink';
import { preloadQuickMode } from './adapters/preloadQuickMode';
import { shareQuickResult } from './challengeShare';
import { strikeHoldMs } from './lightningPath';
import type { QuickRival } from './QuickPlayResults';
import { QuickRoundScreen } from './QuickRoundScreen';
import { isFirstRound, pickBoard, requestRound, type BoardVariant } from './quickRoundRequest';
import { QuickWaitScreen } from './QuickWaitScreen';
import type { CollectedWord } from './QuickWordsCollected';
import { collectWords, findRival, recordLocally, submitRound } from './settleQuickRound';
import {
  QUICK_MODES,
  roundTarget,
  type ModeSelection,
  type QuickRoundConfig,
  type QuickRoundResult,
  type QuickSubmitOutcome,
} from './types';
import { useQuickChallenge, type ChallengeInfo } from './useQuickChallenge';
import { useRoundFunnel } from './useRoundFunnel';

// Results screen (rival compare, avatar stage, leaderboard cards) is only
// needed after a round ends — split out of the initial quick-play bundle.
const QuickPlayResults = dynamic(() => import('./QuickPlayResults').then((m) => m.QuickPlayResults), {
  ssr: false,
  loading: () => <PageLoader nested priority={false} />,
});

type HubPhase = 'loading' | 'error' | 'playing' | 'results';

/** What the results screen shows about the round that just ended. */
interface SettledRound {
  result: QuickRoundResult;
  outcome: QuickSubmitOutcome;
  collected: CollectedWord[];
  dayStreak: number;
  /** Best raw score on this mode BEFORE this round (near-miss line). */
  prevBest: number;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isModeSelection(value: unknown): value is ModeSelection {
  return value === 'random' || (QUICK_MODES as readonly unknown[]).includes(value);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface QuickPlayHubProps {
  challengeId?: string | null;
  /** Parsed from the share URL. Plays that board with no account and no row fetch. */
  seeded?: SeededChallengeLink | null;
  backHref?: string;
  startMode?: ModeSelection | null;
  /**
   * Coached first game requested (home PLAY for a first-timer, /practice, the
   * end of onboarding). Honoured only when this device has never finished a
   * Quick Play round: returning players keep the plain quick round.
   */
  coach?: boolean;
  /** Start on this week's themed board (same seeded classic board for everyone). */
  weekly?: boolean;
}

export function QuickPlayHub({ challengeId, seeded = null, backHref, startMode, coach = false, weekly = false }: QuickPlayHubProps) {
  const { t, language } = useLanguage();
  const { user, profile } = useAuth();
  const { announce } = useAnnouncer();
  const userId = user?.id || null;
  const goBack = useBackOneLevel(backHref);
  const funnel = useRoundFunnel();
  const { challenge, clearChallenge, ready, answered } = useQuickChallenge({ challengeId, seeded, userId, language });

  const [phase, setPhase] = useState<HubPhase>('loading');
  const [rateLimited, setRateLimited] = useState(false);
  const [roundIndex, setRoundIndex] = useState(1);
  const [config, setConfig] = useState<QuickRoundConfig | null>(null);
  const [settled, setSettled] = useState<SettledRound | null>(null);
  const [rival, setRival] = useState<QuickRival | null>(null);
  const [totalPoints, setTotalPoints] = useState<number | null>(null);
  const [collectionTotal, setCollectionTotal] = useState(0);

  const holdCalmUntilResults = useQuickResultsCalmBridge(phase === 'results');
  useOverlayQuietZoneClaim(phase === 'results', 'quick-results');

  // Phase changes swap the whole screen with no page navigation, so screen
  // readers get no automatic signal. Results announce themselves.
  useEffect(() => {
    if (phase === 'error') announce(t('quickPlay.solo.loadError'));
    else if (phase === 'loading') announce(t('quickPlay.solo.loading'));
    else if (phase === 'playing') announce(t(`quickPlay.solo.mode.${config?.mode ?? 'classic'}`));
  }, [phase, config?.mode, announce, t]);

  const lastSelection = useRef<ModeSelection>(startMode ?? 'random');
  const loading = useRef(false);

  /** Fetches a board and puts it on screen. The challenge and the round number
   * are passed in, because "next round" starts before their state has moved. */
  const play = useCallback(
    async (selection: ModeSelection, round: { index: number; challenge: ChallengeInfo | null; variant?: BoardVariant }) => {
      if (loading.current) return;
      loading.current = true;
      lastSelection.current = selection;
      try {
        const board = pickBoard(selection, { ...round, language });
        const ref = { mode: board.mode, roundIndex: round.index };
        // The board's code downloads during the hold instead of on the clock.
        preloadQuickMode(board.mode);
        funnel.modeSelected(ref, selection, !!round.challenge);
        setRateLimited(false);
        setPhase('loading');

        // A fast server must not skip the loading beat.
        const hold = strikeHoldMs(prefersReducedMotion());
        const started = Date.now();
        funnel.boardLoading(ref);
        const response = await requestRound(board, {
          language,
          firstRound: isFirstRound(round.challenge, round.variant),
        });
        if ('failure' in response) {
          const { failure } = response;
          setRateLimited(failure.reason === 'http' && failure.status === 429);
          funnel.boardFailed(ref, failure);
          setPhase('error');
        } else {
          const next = round.variant === 'coach' ? { ...response.round, coach: true } : response.round;
          const elapsed = Date.now() - started;
          funnel.boardLoaded(ref, elapsed);
          if (elapsed < hold) await sleep(hold - elapsed);
          setConfig(next);
          setPhase('playing');
          funnel.roundStarted(ref, next, round.variant);
        }
      } finally {
        loading.current = false;
      }
    },
    [funnel, language],
  );

  // Decided once per mount: the coached board only for a true first-timer.
  const [coachFirst] = useState(() => coach && !challengeId && !seeded && quickRoundsPlayed() === 0);
  const autoStarted = useRef(false);
  useEffect(() => {
    // A challenge link waits for its board; if it can't load, play anyway.
    if (autoStarted.current || !ready) return;
    autoStarted.current = true;
    const variant = challengeId || seeded ? undefined : coachFirst ? 'coach' : weekly ? 'weekly' : undefined;
    void play(variant ? 'classic' : startMode ?? 'random', { index: 1, challenge, variant });
  }, [ready, play, startMode, challenge, challengeId, seeded, coachFirst, weekly]);

  const retry = useCallback(() => void play(lastSelection.current, { index: roundIndex, challenge }), [play, roundIndex, challenge]);

  const settling = useRef(false);
  const handleDone = useCallback(
    async (result: QuickRoundResult) => {
      if (settling.current) return;
      settling.current = true;
      funnel.roundEnded();
      holdCalmUntilResults();
      try {
        const local = recordLocally(result, userId);
        const collected = await collectWords(result, userId);
        if (collected.total !== null) setCollectionTotal(collected.total);
        const outcome = await submitRound(result, {
          language,
          challengeId: challenge?.id || undefined,
          fallback: local.outcome,
        });
        setSettled({ result, outcome, collected: collected.words, dayStreak: local.dayStreak, prevBest: local.prevBest });
        publishLevelUp((outcome as { levelUp?: LevelUpLike | null }).levelUp, 'quickPlay');
        if (outcome.totalPoints > 0) setTotalPoints(outcome.totalPoints);
        funnel.roundCompleted(result, outcome, roundIndex);
        setRival(await findRival(result, challenge, userId));
      } finally {
        settling.current = false;
        setPhase('results');
      }
    },
    [challenge, funnel, holdCalmUntilResults, language, roundIndex, userId],
  );

  /**
   * Next round: the mode the player named on the results screen, else a
   * random one. Anything that isn't a selection (a click event, a board's own
   * payload) means "random" rather than a board for "[object Object]".
   */
  const handleNextRound = useCallback(
    (next?: ModeSelection) => {
      setRoundIndex((i) => i + 1);
      setConfig(null);
      setSettled(null);
      setRival(null);
      clearChallenge();
      // The start events have always carried the number of the round just left.
      // Kept, so the funnel's history stays comparable.
      void play(isModeSelection(next) ? next : 'random', { index: roundIndex, challenge: null });
    },
    [clearChallenge, play, roundIndex],
  );

  /**
   * Quitting a round leaves Quick Play (the home screen is the mode picker).
   * Adapters also fire onQuit from their round timer, which can land after the
   * results screen is up; only a quit during play counts. The ref is set during
   * render, not in an effect: a quit tapped right after the board mounts can
   * run before passive effects flush, and would read 'loading'.
   */
  const phaseRef = useRef<HubPhase>('loading');
  phaseRef.current = phase;
  const handleQuit = useCallback(() => {
    if (phaseRef.current === 'playing') goBack();
  }, [goBack]);

  if (phase === 'playing' && config) {
    return (
      <QuickRoundScreen
        config={config}
        challenge={challenge}
        onDone={handleDone}
        onQuit={handleQuit}
        onNewRound={() => handleNextRound()}
      />
    );
  }

  if (phase === 'results' && settled) {
    const { result, dayStreak } = settled;
    return (
      <QuickPlayResults
        result={result}
        outcome={settled.outcome}
        rival={rival}
        rivals={config?.ghosts ?? []}
        collected={settled.collected}
        collectionTotal={collectionTotal}
        isGuest={!userId}
        dayStreak={dayStreak}
        prevBestScore={settled.prevBest}
        parWords={config ? roundTarget(config).words : result.totalWords}
        theme={config?.theme}
        onNextRound={handleNextRound}
        onChallenge={() =>
          shareQuickResult({
            result,
            locale: language,
            t,
            isGuest: !userId,
            dayStreak,
            // The recipient's banner names the challenger — a bare "A friend"
            // converts worse and made the loop anonymous.
            senderName: profile?.display_name || profile?.username || null,
          })
        }
        onExit={goBack}
      />
    );
  }

  return (
    <QuickWaitScreen
      loadError={phase !== 'error' ? null : rateLimited ? 'rateLimited' : 'failed'}
      roundIndex={roundIndex}
      totalPoints={totalPoints}
      challenge={challenge}
      answered={answered}
      onBack={goBack}
      onRetry={retry}
    />
  );
}
