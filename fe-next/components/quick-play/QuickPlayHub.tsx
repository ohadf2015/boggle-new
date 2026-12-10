'use client';

/**
 * Quick Play hub — the spin → play → results loop.
 * One screen at a time, zero pre-game config. Tapping/dragging to a mode
 * plays it immediately; Random resolves at that same instant.
 */
import { publishLevelUp, type LevelUpLike } from '@/lib/avatar/revealTrigger';
import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLanguage } from '@/contexts/LanguageContext';
import { useOverlayQuietZoneClaim } from '@/lib/overlayQuietZone';
import { useAuth } from '@/contexts/AuthContext';
import { useAnnouncer } from '@/components/GameAnnouncer';
import posthog from '@/lib/analytics/lazyPosthog';
import { trackGrowthEvent, trackModeSelected } from '@/utils/growthTracking';
import { QuickModeAdapter } from './adapters/QuickModeAdapter';
import { preloadQuickMode } from './adapters/preloadQuickMode';
import type { QuickRival } from './QuickPlayResults';
import type { CollectedWord } from './QuickWordsCollected';
import { rollRoundLuck } from '@/shared/utils/roundLuck';
import { recordGuestRound, quickCoinsFor, quickXpFor, recentAveragePct, quickRoundsPlayed, bestScoreFor } from '@/lib/quickPlay/guestProgress';
import { COACH_SEED_PREFIX } from '@/shared/utils/coachBoard';
import { weeklySeed } from '@/shared/utils/weeklyTheme';
import { getQuickPlayWordProgress } from '@/lib/quickPlay/wordCollection';
import { updateGuestStatsAfterGame } from '@/utils/guestManager';
import { useQuickResultsCalmBridge } from '@/lib/quickPlay/resultsCalm';
import { shareQuickResult } from './challengeShare';
import { seededRoundRequest, type SeededChallengeLink } from '@/lib/quickPlay/seededChallengeLink';
import { sendChallengeOpened } from '@/lib/analytics/challengeOpenBeacon';
import { quickRank } from './quickRank';
import { BackButton } from '@/components/ui/BackButton';
import { Button } from '@/components/ui/button';
import { AmbientBackdrop } from '@/components/motion/AmbientBackdrop';
import { LoadingDancer } from '@/components/ui/LoadingDancer';
import { PageLoader } from '@/components/ui/PageLoader';
import { BaseErrorBoundary } from '@/components/ErrorBoundaries';
import { captureError } from '@/utils/sentry';
import { useBackOneLevel } from '@/hooks/useBackOneLevel';
import type { WheelSelection } from './wheelGeometry';
import { strikeHoldMs } from './lightningPath';
import { QUICK_MODES, roundTarget, type QuickMode, type QuickRoundConfig, type QuickRoundResult, type QuickSubmitOutcome } from './types';

// Results screen (rival compare, avatar stage, leaderboard cards) is only
// needed after a round ends — split out of the initial quick-play bundle.
const QuickPlayResults = dynamic(() => import('./QuickPlayResults').then((m) => m.QuickPlayResults), {
  ssr: false,
  loading: () => <PageLoader nested priority={false} />,
});

type HubPhase = 'loading' | 'error' | 'playing' | 'results';

/** Furthest funnel step of the in-flight round attempt — the `step` property
 * of quick_play_bail. Mirrors the funnel events: a player who leaves is
 * reported at the last step they reached. */
type QuickPlayBailStep = 'mode_selected' | 'board_loading' | 'board_loaded' | 'round_started';

function roundTargetWords(config: QuickRoundConfig): number {
  return roundTarget(config).words;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isWheelSelection(value: unknown): value is WheelSelection {
  return value === 'random' || (QUICK_MODES as readonly unknown[]).includes(value);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface ChallengeInfo {
  id: string;
  mode: QuickMode;
  seed: string;
  challengerName: string;
  challengerScorePct: number;
  /** Signed-in challenger's user id (row-based links only). Drives the
   * add-friend moment on results; null for guest-seeded links. */
  challengerId: string | null;
}

function challengeFromLink(link: SeededChallengeLink): ChallengeInfo {
  return {
    id: '',
    mode: link.mode,
    seed: link.seed,
    challengerName: link.name ?? '',
    challengerScorePct: link.scorePct,
    challengerId: null,
  };
}

interface QuickPlayHubProps {
  challengeId?: string | null;
  /** Parsed from the share URL. Plays that board with no account and no row fetch. */
  seeded?: SeededChallengeLink | null;
  backHref?: string;
  startMode?: WheelSelection | null;
  /**
   * Coached first game requested (home PLAY for a first-timer, /practice, the
   * end of onboarding). Honoured only when this device has never finished a
   * Quick Play round: returning players keep the plain quick round.
   */
  coach?: boolean;
  /** Start on this week's themed board (same seeded classic board for everyone). */
  weekly?: boolean;
}

function randomSeedId(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function QuickPlayHub({ challengeId, seeded = null, backHref, startMode, coach = false, weekly = false }: QuickPlayHubProps) {
  const { t, language } = useLanguage();
  const { user, profile } = useAuth();
  const { announce } = useAnnouncer();
  const [phase, setPhase] = useState<HubPhase>('loading');
  const [roundIndex, setRoundIndex] = useState(1);
  const [config, setConfig] = useState<QuickRoundConfig | null>(null);
  const [result, setResult] = useState<QuickRoundResult | null>(null);
  const [outcome, setOutcome] = useState<QuickSubmitOutcome | null>(null);
  const [rival, setRival] = useState<QuickRival | null>(null);
  const [challenge, setChallenge] = useState<ChallengeInfo | null>(() => (seeded ? challengeFromLink(seeded) : null));
  const [answered, setAnswered] = useState<{ name: string; theirPct: number; yourPct: number } | null>(null);
  const [totalPoints, setTotalPoints] = useState<number | null>(null);
  const [collected, setCollected] = useState<CollectedWord[]>([]);
  const [collectionTotal, setCollectionTotal] = useState(0);
  const [dayStreak, setDayStreak] = useState(0);
  const [challengeResolved, setChallengeResolved] = useState(!challengeId || !!seeded);
  const lastSelection = useRef<WheelSelection>(startMode ?? 'random');
  // Decided once per mount: the coached board only for a true first-timer.
  const [coachFirst] = useState(() => coach && !challengeId && !seeded && quickRoundsPlayed() === 0);
  // Best raw score on the mode BEFORE the round that just ended (near-miss line).
  const [prevBest, setPrevBest] = useState(0);
  const goBack = useBackOneLevel(backHref);
  const submitting = useRef(false);
  const holdCalmUntilResults = useQuickResultsCalmBridge(phase === 'results');
  useOverlayQuietZoneClaim(phase === 'results', 'quick-results');
  const [rateLimited, setRateLimited] = useState(false);
  const loadingRef = useRef(false);
  const autoStarted = useRef(false);
  // Track current phase for handleNextRound to guard against stale adapter onQuit calls.
  // If an adapter timer fires onQuit after the game has ended (phase !== 'playing'),
  // the call should be ignored so results don't auto-dismiss.
  // Set during render, not in an effect: a quit tapped right after the board
  // mounts can run before passive effects flush, and would read 'loading'.
  const phaseRef = useRef<HubPhase>('loading');
  phaseRef.current = phase;

  /* Bail-point instrumentation, the other half: the fetch/round events mark
     progress, this names the step a player was on when they LEFT mid-round
     (tab close, back nav, quit = mode switch). Advanced alongside each funnel
     event below; cleared the moment a round completes — a finished round is
     not a bail. Fired once per exit (pagehide and unmount can both fire). */
  const bailRef = useRef<{ step: QuickPlayBailStep; mode: QuickMode; roundIndex: number } | null>(null);
  const fireBail = useCallback(() => {
    const bail = bailRef.current;
    if (!bail) return;
    bailRef.current = null;
    posthog.capture('quick_play_bail', bail);
  }, []);
  useEffect(() => {
    const onPageHide = (e: PageTransitionEvent) => {
      // persisted = entering the bfcache, not leaving — the player may return.
      if (!e.persisted) fireBail();
    };
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      // Unmount = left Quick Play (quit, back nav, mode switch).
      fireBail();
    };
  }, [fireBail]);

  // Phase changes swap the whole screen with no page navigation, so screen
  // readers get no automatic signal and sighted keyboard focus is stranded
  // on an unmounted control. Announce the change; move focus back to the
  // the load error when a round can't be fetched (results/playing own their focus).
  useEffect(() => {
    if (phase === 'error') announce(t('quickPlay.solo.loadError'));
    else if (phase === 'loading') announce(t('quickPlay.solo.loading'));
    else if (phase === 'playing') announce(t(`quickPlay.solo.mode.${config?.mode ?? 'classic'}`));
  }, [phase, config?.mode, announce, t]);

  // Loop closer: tell the challenger when someone answered their challenge.
  const signedInId = user?.id ?? null;
  useEffect(() => {
    if (challengeId || !signedInId) return;
    let cancelled = false;
    fetch(`/api/quick-play/challenge?mine=1&lang=${language}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d?.answered) return;
        setAnswered({
          name: d.answered.accepterName,
          theirPct: Number(d.answered.accepted_score_pct),
          yourPct: Number(d.answered.challenger_score_pct),
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [challengeId, language, signedInId]);

  // Challenge deep link: lock mode+seed to the friend's board
  useEffect(() => {
    if (!challengeId) return;
    let cancelled = false;
    fetch(`/api/quick-play/challenge?id=${encodeURIComponent(challengeId)}&lang=${language}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d?.id) return;
        setChallenge({
          id: d.id,
          mode: d.mode,
          seed: d.seed,
          challengerName: d.challengerName,
          challengerScorePct: Number(d.challenger_score_pct),
          // The sender's user id rides the row — without it the results
          // screen could never offer "add {name} as a friend".
          challengerId: typeof d.challenger_id === 'string' ? d.challenger_id : null,
        });
        if (!seeded) {
          // SDK capture is queued into opt_out_capturing_by_default and dropped
          // for a recipient who has not accepted cookies. The beacon is the open.
          sendChallengeOpened({
            mode: d.mode,
            seed: d.seed,
            scorePct: Number(d.challenger_score_pct),
            source: 'row',
          });
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setChallengeResolved(true);
      });
    return () => {
      cancelled = true;
    };
  }, [challengeId, language, seeded]);

  const openedLink = useRef(false);
  useEffect(() => {
    if (!seeded || openedLink.current) return;
    openedLink.current = true;
    sendChallengeOpened({
      mode: seeded.mode,
      seed: seeded.seed,
      score: seeded.score,
      scorePct: seeded.scorePct,
      source: 'link',
    });
  }, [seeded]);

  // Tapping a mode node or releasing the drag knob fires an electric strike
  // toward that mode, holds a visible loading state on the wheel, then enters
  // play after board fetch + a minimum hold (so fast APIs don't skip the beat).
  const handlePlay = useCallback(async (
    sel: WheelSelection,
    method: 'drag' | 'tap',
    /**
     * The challenge in force for THIS round. Passed explicitly because the
     * results screen clears the challenge and starts the next round in the
     * same tick: a closed-over `challenge` is still the old one at that point,
     * so tapping "Blast" after a challenge round replayed the challenge's mode
     * AND seed. `undefined` means "whatever state says"; `null` means none.
     */
    challengeOverride?: ChallengeInfo | null,
    /** First auto-started round only: a coached or weekly board seed. */
    variant?: 'coach' | 'weekly'
  ) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    const activeChallenge = challengeOverride === undefined ? challenge : challengeOverride;
    const fromLink = activeChallenge
      ? seededRoundRequest(
          {
            mode: activeChallenge.mode,
            seed: activeChallenge.seed,
            score: 0,
            scorePct: activeChallenge.challengerScorePct,
            name: activeChallenge.challengerName || null,
          },
          language,
        )
      : null;
    const mode: QuickMode = variant
      ? 'classic'
      : fromLink?.mode ??
        (sel === 'random'
          ? QUICK_MODES[Math.floor(Math.random() * QUICK_MODES.length)]
          : sel);
    const seed =
      fromLink?.seed ??
      (variant === 'coach' ? `${COACH_SEED_PREFIX}${randomSeedId()}`.slice(0, 64) : variant === 'weekly' ? weeklySeed() : undefined);
    // The board's code downloads during the strike instead of on the clock.
    preloadQuickMode(mode);
    lastSelection.current = sel;
    posthog.capture('quick_play_mode_selected', { mode: sel, method, roundIndex });
    if (sel === 'random' && !activeChallenge) {
      posthog.capture('quick_play_mode_selected', { mode, method: 'random', roundIndex });
    }
    /* growth: twin of the raw capture above — without it the growth: funnel
       the bail analysis queries saw 3 mode_selected against 31 quick_play_bail
       in 7d. Fired BEFORE bailRef arms step='mode_selected', so a bail at that
       step can never precede its mode_selected. */
    trackModeSelected(mode, 'quick_play');
    bailRef.current = { step: 'mode_selected', mode, roundIndex };
    setRateLimited(false);
    setPhase('loading');
    const hold = strikeHoldMs(prefersReducedMotion());
    const started = Date.now();
    /* Bail-point instrumentation: ~half of mode_selected never reach
       round_completed, with nothing in between. These events split that gap
       into fetch start / success / failure / round actually on screen, so the
       drop-off gets a named step instead of a shrug. */
    posthog.capture('quick_play_board_fetch_started', { mode, roundIndex });
    trackGrowthEvent('board_fetch_started', { gameMode: mode, roundIndex });
    bailRef.current = { step: 'board_loading', mode, roundIndex };
    let fetchFailure: { reason: 'http' | 'invalid_payload'; status?: number } | null = null;
    try {
      const res = await fetch('/api/quick-play/round', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // recentPct lets the server aim the rival field at THIS player: without
        // it a beginner passes nobody and a strong player passes everyone,
        // every round. Local history, so guests are covered too; 0 = unknown.
        body: JSON.stringify({
          mode,
          language,
          seed,
          recentPct: recentAveragePct(),
          // First uncoached round only. The server names one short word; the
          // adapter shortens the clock. Coach and challenges keep their boards.
          ...(variant !== 'coach' && !activeChallenge && quickRoundsPlayed() === 0 ? { firstRound: true } : {}),
        }),
      });
      if (!res.ok) {
        setRateLimited(res.status === 429);
        fetchFailure = { reason: 'http', status: res.status };
        throw new Error(`round fetch ${res.status}`);
      }
      const round = (await res.json()) as QuickRoundConfig;
      if (!Array.isArray(round?.grid) || !round.language || !(round.durationSec > 0)) {
        fetchFailure = { reason: 'invalid_payload' };
        throw new Error('round response missing grid, language or duration');
      }
      posthog.capture('quick_play_board_fetch_succeeded', {
        mode,
        roundIndex,
        durationMs: Date.now() - started,
      });
      bailRef.current = { step: 'board_loaded', mode, roundIndex };
      if (variant === 'coach') round.coach = true;
      const elapsed = Date.now() - started;
      if (elapsed < hold) await sleep(hold - elapsed);
      setConfig(round);
      setPhase('playing');
      posthog.capture('quick_play_round_started', {
        mode: round.mode ?? mode,
        roundIndex,
        durationSec: round.durationSec,
        ...(variant ? { variant } : {}),
      });
      trackGrowthEvent('round_started', {
        gameMode: round.mode ?? mode,
        roundIndex,
        durationSec: round.durationSec,
      });
      bailRef.current = { step: 'round_started', mode, roundIndex };
    } catch {
      // Silent no-op on error is forbidden — surface it (a dead-looking wheel
      // tap is indistinguishable from a bug).
      posthog.capture('quick_play_board_fetch_failed', {
        mode,
        roundIndex,
        reason: fetchFailure?.reason ?? 'network',
        ...(fetchFailure?.status !== undefined ? { status: fetchFailure.status } : {}),
      });
      setPhase('error');
    } finally {
      loadingRef.current = false;
    }
  }, [challenge, language, roundIndex]);

  useEffect(() => {
    // A challenge link waits for its board; if it can't load, play anyway.
    if (autoStarted.current || !challengeResolved) return;
    autoStarted.current = true;
    const variant = challengeId || seeded ? undefined : coachFirst ? 'coach' : weekly ? 'weekly' : undefined;
    void handlePlay(variant ? 'classic' : startMode ?? 'random', 'tap', undefined, variant);
  }, [startMode, challengeResolved, handlePlay, coachFirst, weekly, challengeId, seeded]);

  const handleDone = useCallback(
    async (r: QuickRoundResult) => {
      if (submitting.current) return;
      submitting.current = true;
      bailRef.current = null; // round completed — not a bail
      holdCalmUntilResults();
      setResult(r);
      try {
        // Local first: the day streak has no server home, and a signed-out
        // player's whole progression lives here (submit is auth-gated, so it
        // used to hand guests a row of zeros).
        setPrevBest(bestScoreFor(r.mode));
        // Guests never reach the server roll; their pending coins are display-only, so a local roll is safe.
        const guestLuck = user?.id || r.scorePct <= 0 ? null : rollRoundLuck(`guest|${r.seed}`, quickCoinsFor(r.scorePct));
        const local = recordGuestRound({ mode: r.mode, scorePct: r.scorePct, score: r.score, bonusCoins: guestLuck?.bonusCoins });
        setDayStreak(local.dayStreak);
        // The signup modal's teaser reads the SHARED guest ledger, not this
        // one — quick rounds bumped its game count but never its score, so it
        // pitched "9 games • 0 pts waiting to be saved" to a player who had
        // scored thousands. Feed it the round too.
        if (!user?.id) {
          const longest = (r.words ?? []).reduce((best, w) => (w.word.length > best.length ? w.word : best), '');
          updateGuestStatsAfterGame({
            score: r.score,
            wordCount: r.wordsFound,
            longestWord: longest || undefined,
          });
        }

        // Which of this round's words the player had never found before. Never
        // fatal: a collection lookup that fails costs the ★ badges, not the
        // results screen.
        try {
          const roundWords = r.words ?? [];
          const progress = await getQuickPlayWordProgress(roundWords, user?.id ?? null);
          const isNew = new Set(progress.new.map((w) => w.toLowerCase()));
          setCollected(roundWords.map((w) => ({ ...w, isNew: isNew.has(w.word.toLowerCase()) })));
          setCollectionTotal(progress.total);
        } catch {
          setCollected((r.words ?? []).map((w) => ({ ...w, isNew: false })));
        }
        let out: QuickSubmitOutcome = {
          scorePct: r.scorePct,
          coins: quickCoinsFor(r.scorePct) + (guestLuck?.bonusCoins ?? 0),
          xp: quickXpFor(r.scorePct),
          percentileToday: 0,
          history: local.history,
          totalPoints: local.points,
          luck: guestLuck,
        };
        try {
          const res = await fetch('/api/quick-play/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mode: r.mode,
              language,
              seed: r.seed,
              score: r.score,
              wordsFound: r.wordsFound,
              durationMs: r.durationMs,
              challengeId: challenge?.id || undefined,
            }),
          });
          if (res.ok) out = await res.json();
        } catch {
          // Network failure on submit — fall through with the zero-outcome
          // default so results still render instead of stranding the round.
        }
        setOutcome(out);
        publishLevelUp((out as { levelUp?: LevelUpLike | null }).levelUp, 'quickPlay');
        if (out.totalPoints > 0) setTotalPoints(out.totalPoints);
        posthog.capture('quick_play_round_completed', {
          mode: r.mode,
          scorePct: r.scorePct,
          coins: out.coins,
          xp: out.xp,
          percentile: out.percentileToday,
          luck: out.luck?.tier ?? null,
          roundIndex,
        });
        trackGrowthEvent('round_completed', {
          gameMode: r.mode,
          scorePct: r.scorePct,
          roundIndex,
        });
        if (challenge) {
          posthog.capture('quick_play_challenge_accepted', { mode: r.mode, seed: r.seed });
          setRival({
            name: challenge.challengerName,
            emoji: '🎯',
            theirValue: challenge.challengerScorePct,
            myValue: r.scorePct,
            type: 'challenge',
            // The challenger's real user id powers the add-friend CTA (and
            // their real avatar). Row-less guest links have neither.
            userId: challenge.challengerId ?? undefined,
            avatarUserId: challenge.challengerId ?? (challenge.id || undefined),
            avatarConfig: null,
          });
          if (r.scorePct > challenge.challengerScorePct) {
            posthog.capture('quick_play_rival_beaten', { mode: r.mode, rivalType: 'challenge' });
          }
        } else if (user?.id) {
          try {
            const rres = await fetch(`/api/ghost-rival?userId=${user.id}`);
            if (rres.ok) {
              const rd = await rres.json();
              if (rd?.rival) {
                // Weekly ghost rivalry compares CUMULATIVE weekly points on both
                // sides (updateRivalScore already added this round server-side).
                const mine = Number(rd.player?.score ?? 0);
                const theirs = Number(rd.rival.score ?? 0);
                setRival({
                  name: rd.rival.display_name || rd.rival.username || 'Rival',
                  emoji: '👻',
                  theirValue: theirs,
                  myValue: mine,
                  type: 'weekly',
                  // Real player → seed a real avatar off their id.
                  avatarUserId: rd.rival.id ? String(rd.rival.id) : undefined,
                  avatarConfig: rd.rival.custom_avatar ?? null,
                });
                if (mine > theirs) {
                  posthog.capture('quick_play_rival_beaten', { mode: r.mode, rivalType: 'weekly' });
                }
              }
            }
          } catch {
            /* rival card is optional */
          }
        }
      } finally {
        submitting.current = false;
        setPhase('results');
      }
    },
    [challenge, holdCalmUntilResults, language, roundIndex, user?.id]
  );

  /**
   * Next round: the mode the player named on the results screen, else a
   * random one. Anything that isn't a selection (a click event, a board's own
   * payload) means "random" rather than a board for "[object Object]".
   */
  const handleNextRound = useCallback((next?: WheelSelection) => {
    const mode = isWheelSelection(next) ? next : undefined;
    setRoundIndex((i) => i + 1);
    setConfig(null);
    setResult(null);
    setOutcome(null);
    setRival(null);
    setChallenge(null); // challenge is a one-round contract
    setCollected([]);
    // `null`, not the state value: setChallenge above has not applied yet, and
    // the stale one would replay the challenge's board under a new mode.
    void handlePlayRef.current?.(mode ?? 'random', 'tap', null);
  }, []);

  /**
   * Quitting a round leaves Quick Play (the home screen is the mode picker).
   * Adapters also fire onQuit from their round timer, which can land after the
   * results screen is up; only a quit during play counts.
   */
  const handleQuit = useCallback(() => {
    if (phaseRef.current === 'playing') goBack();
  }, [goBack]);

  // handlePlay is declared above but closes over `challenge`, which this
  // callback clears — a direct dependency would rebuild it every round and
  // re-fire the effects keyed on it. A ref keeps one stable identity.
  const handlePlayRef = useRef<typeof handlePlay | null>(null);
  handlePlayRef.current = handlePlay;

  const handleChallenge = useCallback(
    () => (result ? shareQuickResult({
      result,
      locale: language,
      t,
      isGuest: !user?.id,
      dayStreak,
      // The recipient's banner names the challenger — a bare "A friend"
      // converts worse and made the loop anonymous.
      senderName: profile?.display_name || profile?.username || null,
    }) : undefined),
    [result, language, t, user?.id, dayStreak, profile?.display_name, profile?.username],
  );

  if (phase === 'playing' && config) {
    /* A throw inside a mode adapter used to unmount the whole page: the round
       never appeared AND the hub went with it, so there was no way back to the
       picker — and nothing was reported, so it never reached Sentry. Contain it
       here (one boundary for all four modes) and route the player back. */
    return (
      <BaseErrorBoundary
        onError={(err) =>
          captureError(err, { feature: 'quick-play-round', mode: config.mode, seed: config.seed })
        }
        fallback={
          <div
            data-testid="quick-round-error"
            className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 bg-neo-navy p-6 text-center"
          >
            <p className="font-neo-display text-lg text-neo-white">
              {t('errors.errorHeading', "Let's Get You Back!")}
            </p>
            <Button
              press="chunky"
              variant="success"
              size="lg"
              data-testid="quick-round-error-retry"
              onClick={() => handleNextRound()}
              className="min-h-14 px-8 font-neo-display"
            >
              {t('common.retry', 'Try Again')}
            </Button>
          </div>
        }
      >
        <div className="relative flex min-h-0 flex-1 flex-col">
          {challenge && (
            <p
              data-testid="quick-score-to-beat"
              className="pointer-events-none absolute inset-x-3 top-2 z-20 rounded-full border-2 border-black bg-neo-cozy px-3 py-1 text-center font-neo-display text-xs font-bold text-black shadow-hard-sm"
            >
              {t('quickPlay.solo.challengeBanner', '{name}: {pct}% on this board. Beat it!', {
                name: challenge.challengerName || t('common.guest', 'A friend'),
                pct: String(challenge.challengerScorePct),
              })}
            </p>
          )}
          <QuickModeAdapter config={config} onDone={handleDone} onQuit={handleQuit} />
        </div>
      </BaseErrorBoundary>
    );
  }

  if (phase === 'results' && result && outcome) {
    return (
      <QuickPlayResults
        result={result}
        outcome={outcome}
        rival={rival}
        rivals={config?.ghosts ?? []}
        collected={collected}
        collectionTotal={collectionTotal}
        isGuest={!user?.id}
        dayStreak={dayStreak}
        prevBestScore={prevBest}
        parWords={config ? roundTargetWords(config) : result.totalWords}
        theme={config?.theme}
        onNextRound={handleNextRound}
        onChallenge={handleChallenge}
        onExit={goBack}
      />
    );
  }

  return (
    <div
      className="relative isolate flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-neo-navy"
      data-testid="quick-play-hub"
    >
      <AmbientBackdrop theme="solo" />

      <header className="relative z-[1] flex shrink-0 items-center justify-between px-4 pt-3 sm:px-5 sm:pt-5">
        <BackButton onClick={goBack} label={t('common.back')} isDarkMode />
        <div className="text-center">
          <h1
            className="font-neo-display text-xl font-bold tracking-wide text-neo-cream outline-none! drop-shadow-[0_2px_0_rgba(0,0,0,0.45)] sm:text-2xl"
          >
            {t('quickPlay.solo.title')}
          </h1>
          <span className="inline-block -rotate-2 rounded-lg border-2 border-black bg-neo-yellow px-2 py-0.5 text-[10px] font-bold tracking-[2px] text-black shadow-hard-sm">
            BETA
          </span>
        </div>
        <div className="flex items-stretch divide-x-2 divide-black rtl:divide-x-reverse rounded-xl border-neo-thick border-black bg-neo-navy-elevated text-center font-neo-display text-xs font-semibold shadow-hard" data-testid="quick-header-stats">
          {/* The tier name alone used to be enough when the tiers were metals —
              "Gold" places you without help. The new names have voice but no
              implied order, so the chip carries the points too. */}
          {totalPoints !== null && (
            <div className="px-3 py-2" data-testid="quick-rank-chip">
              <span className={quickRank(totalPoints).color}>
                {t(`quickPlay.solo.rank.${quickRank(totalPoints).key}`)}
              </span>
              <b className="block text-base text-neo-cream">{totalPoints}</b>
            </div>
          )}
          <div className="px-3 py-2 text-neo-cream">
            {t('quickPlay.solo.round')}
            <b className="block text-base text-neo-cozy">{roundIndex}</b>
          </div>
        </div>
      </header>


      {answered && !challenge && (
        <div className="mx-5 mt-4 rounded-2xl border-neo-thick border-black bg-neo-navy-elevated p-3 text-center font-neo-display text-sm font-semibold text-neo-cream shadow-hard" data-testid="quick-answered-banner">
          {t('quickPlay.solo.answeredBanner', {
            name: answered.name,
            theirPct: String(answered.theirPct),
            yourPct: String(answered.yourPct),
          })}
        </div>
      )}

      {challenge && (
        <div className="mx-5 mt-4 rounded-2xl border-neo-thick border-black bg-neo-cozy p-3 text-center font-neo-display text-sm font-semibold text-black shadow-hard" data-testid="quick-challenge-banner">
          {t('quickPlay.solo.challengeBanner', {
            name: challenge.challengerName,
            pct: String(challenge.challengerScorePct),
          })}
        </div>
      )}

      <div className="relative z-[1] flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-5 pb-8">
        {phase === 'error' ? (
          <>
            <div
              className="w-full max-w-sm rounded-2xl border-neo-thick border-black bg-neo-red p-3 text-center font-neo-display text-sm font-semibold text-white shadow-hard"
              data-testid="quick-load-error"
              role="alert"
            >
              {t(rateLimited ? 'quickPlay.solo.loadRateLimited' : 'quickPlay.solo.loadError')}
            </div>
            <Button
              press="chunky"
              variant="success"
              size="lg"
              data-testid="quick-load-retry"
              onClick={() => void handlePlay(lastSelection.current, 'tap')}
              className="min-h-14 px-8 font-neo-display"
            >
              {t('common.retry', 'Try Again')}
            </Button>
          </>
        ) : (
          /* Board build is a real wait (fetch + a held beat). A dancing mascot is
             what the rest of the app puts on a loading surface. */
          <div className="flex flex-col items-center gap-1" data-testid="quick-loading-mascot">
            <LoadingDancer styleKey="arcade" className="h-20 w-20 sm:h-24 sm:w-24" />
            <span className="font-neo-display text-xs tracking-wide text-neo-cream/80">
              {t('quickPlay.solo.loading')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
