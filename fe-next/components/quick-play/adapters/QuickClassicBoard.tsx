'use client';

/**
 * Quick Play "classic" round rendered with the MULTIPLAYER classic board
 * (`InGameScreen`) instead of the legacy single-player layout — this is the
 * board players see in a live MP room, run here solo.
 *
 * Reuse, not rebuild: `useSinglePlayerCore` stays the headless game engine
 * (client-side trie validation, scoring, timer, round-end) — we only swap the
 * presentation. `socket=null` + `gameplayFocusMode` + a single-entry
 * leaderboard strip the room-only chrome (opponents, chat, leaderboard panel)
 * so a solo round reads clean, the same way AdventureHuntGame reuses the MP
 * word-hunt board offline.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import posthog from '@/lib/analytics/lazyPosthog';
import { trackGameEnd } from '@/utils/growthTracking';
import { goldenMultiplierFor } from '@/shared/utils/goldenTile';
import { COACH_IDLE_HINT_SEC, COACH_NO_WORD_FINISH_SEC, COACH_ROUND_SECONDS, popFor, type RoundPop } from '@/lib/quickPlay/roundPops';
import { RoundHintProvider } from '@/components/game/roundHint';
import { QuickRoundPop } from './QuickRoundPops';
import { useSinglePlayerCore } from '@/components/singleplayer/game/hooks/useSinglePlayerCore';
import { SoloQuitDialog } from '@/components/singleplayer/SoloQuitDialog';
import InGameScreen from '@/components/game/InGameScreen';
import type { WordFeedback } from '@/components/game/WordFormingArea';
import type { HintsState } from '@/components/game/in-game/types';
import type { SinglePlayerResultsData } from '@/components/singleplayer/SinglePlayerView';
import { fromSinglePlayer } from './normalizeResult';
import { findWordPath } from '@/utils/wordPathFinder';
import type { Language, LetterGrid } from '@/types';
import { buildGhostRows } from '@/lib/quickPlay/ghostRivals';
import { Board3dProvider } from '@/components/board/depth/board3dContext';
import { BoardArena } from '@/components/board/depth/BoardArena';
import { useBoard3d } from '@/components/board/depth/useBoard3d';
import depthStyles from '@/components/board/depth/depth.module.css';
import { cn } from '@/lib/utils';
import { GameShell, SHELL_MEDIA } from '@/components/game/shell';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { QuickClassicLeftRail, QuickClassicRightRail } from './QuickClassicRails';
import shellStyles from './quickClassicShell.module.css';
import { roundTarget, type QuickRoundConfig, type QuickRoundResult } from '../types';
import { DECENT_ROUND_PCT } from '../celebrationTier';
import { Loader } from '@/components/ui/Loader';

interface QuickClassicBoardProps {
  config: QuickRoundConfig;
  onDone: (result: QuickRoundResult) => void;
  onQuit: () => void;
}

/** Hints are off in a quick solo round; isSinglePlayer false keeps the header from drawing a dead HINT pill. */
const DISABLED_HINTS: HintsState = {
  hint: null,
  hintType: null,
  hintsRemaining: 0,
  isLoading: false,
  error: null,
  isAvailable: false,
  isSinglePlayer: false,
  requestHint: () => undefined,
  clearHint: () => undefined,
};

const SUB_MODE = 'challenge';
/** Quick play is bot-free by design. One shared list: the engine sets the round up again whenever this changes. */
const NO_BOTS: never[] = [];

export function QuickClassicBoard({ config, onDone, onQuit }: QuickClassicBoardProps) {
  const { t, dir } = useLanguage();

  // The board's own clock is the only one on a phone; on desktop the rail carries it.
  const inShell = useMediaQuery(SHELL_MEDIA);

  const coach = !!config.coach;
  const golden = config.goldenTile ?? null;
  // The engine's grid can change mid-round (earthquake); read the live one.
  const liveGridRef = useRef<string[][]>(config.grid);
  const [pop, setPop] = useState<RoundPop | null>(null);
  const popTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (popTimer.current) clearTimeout(popTimer.current); }, []);
  const winScore = coach ? undefined : Math.ceil((roundTarget(config).score * DECENT_ROUND_PCT) / 100);
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);
  // A first round ends early: on the coach's word or its short clock, or on the word the server
  // named. The engine's own ending never runs then, so the finished game is reported here.
  const finishedEarly = useRef(false);
  const finishEarly = useCallback((score: number, words: string[]) => {
    if (finishedEarly.current) return;
    finishedEarly.current = true;
    // The coach also ends the round by itself after a few idle seconds. That is not a game played.
    if (words.length > 0) {
      trackGameEnd('singleplayer', score, words.length, true, Math.round((Date.now() - startedAt.current) / 1000), {
        isWinner: winScore == null || score >= winScore,
        subMode: SUB_MODE,
      });
    }
    onDone(fromSinglePlayer({ score, wordsFound: words }, config));
  }, [winScore, onDone, config]);

  // Golden tile: a word traced through it scores double. The server picked the
  // cell from the seed and prices it into the submit ceiling.
  const wordMultiplier = useCallback(
    (word: string) => (golden ? goldenMultiplierFor(liveGridRef.current, word, golden) : 1),
    [golden]
  );

  const handleWordAccepted = useCallback(
    (e: { word: string; points: number; multiplier: number; validCount: number }) => {
      const next = popFor({ ...e, coach });
      if (e.multiplier > 1) {
        posthog.capture('golden_tile_hit', { mode: config.mode, points: e.points, word_length: e.word.length });
      }
      if (coach && e.validCount === 1) {
        posthog.capture('coach_first_word', { mode: config.mode, word_length: e.word.length, language: config.language });
        // The teaching success is the completion. Waiting out the rest of the
        // clock is how first-timers who found a word still never finished.
        finishEarly(e.points, [e.word]);
      }
      if (!coach && config.hintWord && e.validCount === 1) {
        finishEarly(e.points, [e.word]);
      }
      if (next?.kind === 'rare') {
        posthog.capture('rare_word_pop', { mode: config.mode, tier: next.tier, word_length: e.word.length });
      }
      if (!next) return;
      setPop(next);
      if (popTimer.current) clearTimeout(popTimer.current);
      popTimer.current = setTimeout(() => setPop(null), next.kind === 'first' ? 2200 : 1600);
    },
    [coach, config.mode, config.language, config.hintWord, finishEarly]
  );

  const core = useSinglePlayerCore({
    settings: {
      mode: SUB_MODE,
      difficulty: 'MEDIUM',
      language: config.language as never,
      grid: config.grid as never,
      // Coached first game is shorter. The clock runs (coachHoldCapSec: 0);
      // it used to wait for the first word and never started if they didn't find one.
      timerSeconds: coach ? Math.min(COACH_ROUND_SECONDS, config.durationSec) : config.durationSec,
      bots: NO_BOTS,
      minWordLength: 3,
      coach,
      // Quick Play's first game must not sit on a frozen 0:45. Single-player
      // keeps the unbounded hold (coachHoldCapSec undefined).
      ...(coach ? { coachHoldCapSec: 0 } : {}),
    },
    wordMultiplier,
    onWordAccepted: handleWordAccepted,
    // Arcade rounds are "your score this round", not a high-score race.
    targetHighScore: null,
    winScore,
    onGameEnd: (r: SinglePlayerResultsData) =>
      onDone(fromSinglePlayer({ score: r.playerScore, wordsFound: r.playerWords }, config)),
    onQuit,
    // InGameScreen below types and submits on its own keyboard handler.
    externalInput: true,
  });

  // The engine deals a timed board and then waits for a Start tap — a card this
  // MP board doesn't have, so the clock sat at 1:00 and the round never ended.
  // Quick Play is "tap a mode, you're playing": start the moment there's a board.
  const { grid: dealt, awaitingStart, handleStart } = core;
  useEffect(() => {
    if (dealt && awaitingStart) handleStart();
  }, [dealt, awaitingStart, handleStart]);

  // InGameScreen derives the shown score from the leaderboard entry matching
  // `username`, and every piece of race chrome (mobile rank rail, live
  // standings, closest-rivals gap) switches on at length > 1. So the ghosts go
  // in here as ordinary rows — no new UI, the MP board already knows how to run
  // a race. With no ghosts this collapses back to the single self-entry and the
  // room chrome stays hidden, exactly as before.
  const selfUsername = t('mp.rivals.you');
  const target = roundTarget(config);
  const progress =
    config.durationSec > 0
      ? 1 - core.timer.remainingTime / config.durationSec
      : 0;

  const leaderboard = useMemo(
    () => [
      { username: selfUsername, score: core.score, wordCount: core.foundWords.length },
      ...buildGhostRows(config.ghosts ?? [], {
        perfectScore: target.score,
        totalWords: target.words,
        progress,
        selfUsername,
      }),
    ],
    [
      selfUsername,
      core.score,
      core.foundWords.length,
      config.ghosts,
      target.score,
      target.words,
      progress,
    ]
  );

  useEffect(() => {
    if (core.grid) liveGridRef.current = core.grid as unknown as string[][];
  }, [core.grid]);

  const validCount = (core.foundWords as Array<{ isValid: boolean | null }>).filter((w) => w.isValid === true).length;

  // Planted word is visible on the first paint. The old 10s delay landed after
  // the median first-timer had already left.
  const [showHint, setShowHint] = useState(false);
  useEffect(() => {
    if (COACH_IDLE_HINT_SEC === 0) return;
    setShowHint(false);
    if (!coach || !config.hintWord || !core.grid || validCount > 0) return;
    const id = setTimeout(() => setShowHint(true), COACH_IDLE_HINT_SEC * 1000);
    return () => clearTimeout(id);
  }, [coach, config.hintWord, core.grid, validCount]);
  const showPlantedHint =
    coach && !!config.hintWord && !!core.grid && validCount === 0 && (COACH_IDLE_HINT_SEC === 0 || showHint);
  // Same first-paint word, without the coach clock or coach analytics.
  const showAssistHint = !coach && !!config.hintWord && !!core.grid && validCount === 0;
  const showWordHint = showPlantedHint || showAssistHint;
  const hintShownTracked = useRef(false);
  useEffect(() => {
    if (!showPlantedHint || hintShownTracked.current) return;
    hintShownTracked.current = true;
    posthog.capture('coach_hint_shown', { mode: config.mode, language: config.language });
  }, [showPlantedHint, config.mode, config.language]);

  // No word still ends the round. A held clock used to make that impossible.
  useEffect(() => {
    if (!coach || !core.grid || validCount > 0) return;
    const id = setTimeout(() => finishEarly(0, []), COACH_NO_WORD_FINISH_SEC * 1000);
    return () => clearTimeout(id);
  }, [coach, core.grid, validCount, finishEarly]);

  const coachHintPath = useMemo(() => {
    if (!showWordHint || !config.hintWord || !core.grid) return undefined;
    const path = findWordPath(config.hintWord, core.grid as unknown as LetterGrid, config.language as Language);
    if (!path || path.length < 2) return undefined;
    return path.map(({ row, col }) => ({ row, col }));
  }, [showWordHint, config.hintWord, config.language, core.grid]);

  const validWords = useMemo(
    () => (core.foundWords as Array<{ word: string; score: number; isValid: boolean | null }>).filter((w) => w.isValid !== false),
    [core.foundWords]
  );

  const gameActive =
    Boolean(core.grid) && !core.awaitingStart && !core.isPaused && !core.isGameOver && core.timer.remainingTime > 0;

  // No room to split by: a solo board only goes 3D for someone checking it (`?board3d=1`).
  const board3d = useBoard3d({ gameCode: '', eligible: true, live: gameActive });
  // The core drops a verdict after a moment; the word chip times its own, so it keeps the last one. A miss is told elsewhere.
  const accepted = useRef<WordFeedback | null>(null);
  if (core.currentFeedback?.type === 'accepted') accepted.current = core.currentFeedback;
  const comboLevel = core.combo.comboLevelRef?.current ?? 0;

  // Hold until the board resolves — InGameScreen is built around a real grid.
  if (!core.grid) {
    return (
      <div role="status" aria-label={t('common.loading')} className="flex h-full min-h-0 w-full flex-1 items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <Board3dProvider value={board3d}>
    <div className={cn('relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-neo-navy', board3d.on && depthStyles.stage)}>
      {board3d.on && <BoardArena comboLevel={comboLevel} />}
      <GameShell
        mode="quick-classic"
        accent="cyan"
        className={shellStyles.stage}
        left={
          <QuickClassicLeftRail
            t={t}
            leaderboard={leaderboard}
            selfUsername={selfUsername}
          />
        }
        right={<QuickClassicRightRail t={t} validWords={validWords} />}
      >
      <RoundHintProvider value={showWordHint && config.hintWord ? t('quickLoop.coach.hint', { word: config.hintWord.toUpperCase() }) : null}>
      <InGameScreen
        inDesktopShell={inShell}
        username={selfUsername}
        gameCode="QUICK"
        isPlaying
        gameplayFocusMode
        t={t}
        dir={dir}
        socket={null}
        // No server behind this board — useSinglePlayerCore (via onWordSubmit)
        // is the engine, so the client commits words itself.
        clientAuthoritative
        letterGrid={core.grid as never}
        remainingTime={core.timer.remainingTime}
        gameActive={gameActive}
        gameLanguage={config.language as never}
        minWordLength={3}
        comboLevel={comboLevel}
        comboLevelRef={core.combo.comboLevelRef}
        foundWords={core.foundWords as never}
        leaderboard={leaderboard as never}
        // null hides the MP "words remaining" progress card (WordsRemaining):
        // it's room chrome that overflows the bounded quick-play stage and its
        // {count} label is unfilled solo — quick-play shows its own results.
        totalBoardWords={null}
        fireRoundActive={core.fireRoundActive}
        fireRoundRemaining={core.fireRoundRemaining}
        earthquakeState={core.earthquakeState}
        hints={DISABLED_HINTS}
        gameMode="classic"
        onWordSubmit={core.handleWordSubmit}
        onExitRoom={core.confirmQuit}
        soloGoldenLetters={golden ? [golden] : undefined}
        coachHintPath={coachHintPath}
        clientFeedback={board3d.on ? accepted.current : null}
      />
      </RoundHintProvider>
      </GameShell>
      <QuickRoundPop pop={pop} t={t} />
      <SoloQuitDialog core={core} />
    </div>
    </Board3dProvider>
  );
}

export default QuickClassicBoard;
