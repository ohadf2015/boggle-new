'use client';

import type { BlastGemCounts } from './utils/blastGems';
import { getWavePassPct } from './utils/blastWaveTheme';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useHasRealAdProvider } from '@/hooks/useHasRealAdProvider';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { useMusic } from '@/contexts/MusicContext';
import { useCoinContext } from '@/contexts/CoinContext';
import { createHighlightRecorder, type HighlightRecorder } from '@/lib/blast/highlightRecorder';
import { useBlastSounds } from './hooks/useBlastSounds';
import { useComboSystem } from '@/hooks/useComboSystem';
import { useWordSubmission } from '@/components/singleplayer/game/hooks/useWordSubmission';
import { withBlastCredit, type BlastCredit } from './utils/withBlastCredit';
import { useSpamDetection } from '@/components/singleplayer/game/hooks/useSpamDetection';
import { useBlastEngine } from './hooks/useBlastEngine';
import { useBlastServerSync } from './hooks/useBlastServerSync';
import { useServerBoardFeed } from './hooks/useServerBoardFeed';
import { pickQueuedBoard } from '@/shared/utils/blastServerSync';
import { useBlastObjectives } from './hooks/useBlastObjectives';
import { useBlastHint } from './hooks/useBlastHint';
import { pickHintTarget } from './utils/blastHintPicker';
import { BlastHintButton } from './BlastHintButton';
import { BlastHintToast } from './BlastHintToast';
import { useBlastComboStreak, getComboWindowMs } from './hooks/useBlastComboStreak';
import { useBlastSequencer } from './hooks/useBlastSequencer';
import { useBlastColorSeeding } from './hooks/useBlastColorSeeding';
import { BlastStage } from './BlastStage';
import { BlastLevelIntro } from '@/components/blast/progress/BlastLevelIntro';
import type { BlastHudProgress } from '@/components/blast/progress/BlastHudProgress';
import { BlastSugarCrushFinale } from './BlastSugarCrushFinale';
import { BlastMoveWarningMascot } from './BlastMoveWarningMascot';
import { BlastFxBridge } from './BlastFxBridge';
import { type BlastComboType, type SpecialCombo } from './utils/blastCombos';
import { getWaveObjectives, getWaveTheme, type WaveConfig } from './utils/blastWaveConfig';
import type { BlastWaveModifier } from './utils/blastModifiers';
import { validateWaveObjectives } from './utils/blastObjectiveValidator';
import { getComboMultiplier } from '@/shared/utils/scoring';
import { type BlastGameConfig, type BlastResultsData, type BlastTileState, type BlastTileType } from './types';
import { useDictionaryCache } from '@/hooks/useDictionaryCache';
import { useBlastCascade } from './hooks/useBlastCascade';
import { useBlastWordHandler } from './hooks/useBlastWordHandler';
import { useBlastSessionCoins } from './hooks/useBlastSessionCoins';
import { useBlastAbandonProgress } from './hooks/useBlastAbandonProgress';
import { useBlastGameEnd, type DeadEndFinaleTile } from './hooks/useBlastGameEnd';
import { BlastContinueModal } from './BlastContinueModal';
import { BlastLoadingGate, useBlastBoardWait } from './BlastLoadingGate';
import { resolveBlastRecover, BLAST_MAX_LIVES } from './utils/blastLives';
import type { BlastPregameBuff } from './BlastPregameBuffModal';
import { useBlastBuffEffects } from './hooks/useBlastBuffEffects';
import { useBlastObjectiveEffects } from './hooks/useBlastObjectiveEffects';
import type { ScoreFlyEvent } from './BlastScoreFly';
import type { ClearedTileEvent } from './BlastEffectsCanvas';
import { useStuckCoach } from '@/hooks/useStuckCoach';
import { StuckCoachOverlay } from '@/components/game/ftue/StuckCoachOverlay';
import { trackDeadTime } from '@/utils/growthTracking';
import type { LetterGrid, Avatar } from '@/shared/types';

/** Stable empty list for `serverPointsOnly` (no new array per render). */
const NO_SCORE_FLIES: ScoreFlyEvent[] = [];

const BLAST_DEAD_TIME_THRESHOLD_MS = 15000;
const BLAST_COACH_ANCHOR = [{ selector: '.blast-board', edge: 'below' }, { selector: '[data-testid="shell-words-empty"]', edge: 'over' }] as const;
const BLAST_CONTINUE_BONUS_MOVES = 5;

interface BlastGameProps {
  config: BlastGameConfig;
  mode?: 'singleplayer' | 'multiplayer';
  // waveNumber: legacy singleplayer-only prop. MP Blast converted to timer-era (no waves).
  // For MP, defaults to 1 (never passed by callers). SP uses for objectives/seeding.
  // Kept as optional to maintain SP compatibility without forcing MP to pass it.
  waveNumber?: number;
  waveConfig?: WaveConfig;
  cumulativeScore?: number;
  /** SP: words found in the run's earlier waves. */
  wordsBeforeWave?: number;
  onWaveComplete?: (waveScore: number, waveWords: string[], clearPct: number, collected: { diamonds: number; bombs: number; gems?: BlastGemCounts }) => void;
  onGameEnd: (results: BlastResultsData) => void;
  onMPDeadEnd?: () => void;
  /** MP only: local player cleared the shared board — parent fires the win celebration / special results. */
  onMPBoardCleared?: () => void;
  onHighlightStart?: (finalScore: number) => void;
  onQuit: () => void;
  onComboDetected?: (combos: SpecialCombo[]) => void;
  pendingDiscovery?: BlastComboType | null;
  acknowledgeDiscovery?: () => void;
  onWordWithComboType?: (word: string, comboType: string | null, path?: Array<{ row: number; col: number }>) => void;
  discoveredCombos?: Set<BlastComboType>;
  initialTileStates?: BlastTileState[][] | null;
  blastSeed?: number | null;
  /** MP only: server-authoritative letter grid (from `startGame`/store `letterGrid`). */
  serverGrid?: LetterGrid | null;
  /**
   * Live MP only (opt-in, default off): show no client-computed points — no
   * "+N" fly, no "+N" on the word pill. The MP round draws the server's
   * `wordAccepted.score` instead.
   */
  serverPointsOnly?: boolean;
  remainingTime?: number | null;
  totalTime?: number;
  leaderboard?: Array<{ username: string; score: number; wordCount?: number; avatar?: Avatar }>;
  username?: string;
  initialBuff?: BlastPregameBuff | null;
  /** SP-only: extra word-score multiplier from the active wave modifier (1 = none). */
  modifierScoreMultiplier?: number;
  /** SP-only: active wave modifier descriptor — surfaced as a HUD chip. */
  activeModifier?: BlastWaveModifier | null;
  /** Run-level lives left (3-lives model). While > 0, an out-of-moves dead-end
   *  free-revives instead of showing the rewarded-ad continue offer. SP only. */
  livesRemaining?: number;
  /** Called when a free revive consumes a life. Parent owns the run-level count. */
  onConsumeLife?: () => void;
  /** MP only: loading-gate Retry when the server board never arrived — parent
   *  re-requests game state over the socket (`requestGameState` resync path). */
  onGridRetry?: () => void;
  /** Live MP only: ask the server for this player's board (a sent word was never acked). */
  onRequestBoard?: () => void;
  /** Live MP only: ask the server for a fresh board (Shuffle). */
  onRequestShuffle?: () => void;
  /** The round is paused, so a dead board does not shuffle on its own. */
  paused?: boolean;
  /** MP: bumps each time the server turns down one of this player's words. */
  serverRejections?: number;
  /** True when rendered as the center slot of the MP desktop shell. Collapses
   *  BlastStage's own desktop side-rails (rivals/word-area) so the board fills
   *  the slot and stops duplicating the shell's rails. */
  isDesktopCanvas?: boolean;
  /** Solo round on the MP engine (quick-play): no round shell hosts a mute, so the HUD carries one. */
  ownMute?: boolean;
  /** SP run context for the HUD: run totals, furthest wave and targets to beat. */
  progress?: BlastHudProgress;
}

/**
 * BlastGame — main orchestrator for Blast Mode.
 * Connects engine, word validation, combos, objectives, and renders BlastStage.
 */
export function BlastGame({
  config,
  mode = 'singleplayer',
  waveNumber = 1,
  waveConfig,
  cumulativeScore = 0,
  wordsBeforeWave = 0,
  onWaveComplete,
  onGameEnd,
  onMPDeadEnd,
  onMPBoardCleared,
  onHighlightStart,
  onQuit,
  onComboDetected,
  pendingDiscovery,
  acknowledgeDiscovery: _acknowledgeDiscovery,
  onWordWithComboType,
  discoveredCombos: _discoveredCombos,
  initialTileStates,
  blastSeed,
  serverGrid,
  serverPointsOnly = false,
  onRequestBoard,
  onRequestShuffle,
  paused,
  serverRejections = 0,
  remainingTime: _remainingTime,
  totalTime: _totalTime,
  leaderboard,
  username,
  initialBuff,
  modifierScoreMultiplier = 1,
  activeModifier,
  livesRemaining = BLAST_MAX_LIVES,
  onConsumeLife,
  onGridRetry,
  isDesktopCanvas = false,
  ownMute,
  progress,
}: BlastGameProps) {
  const isMultiplayer = mode === 'multiplayer';
  const { t } = useLanguage();
  const hasRealAdProvider = useHasRealAdProvider();
  const { playComboSound, playBoardShuffleSound, setGameActive } = useSoundEffects();
  const { fadeToTrack, stopMusic, TRACKS } = useMusic();
  const sounds = useBlastSounds();

  const minWordLength = waveConfig?.minWordLength ?? 2;

  // Wave objectives (SP only)
  const waveObjectives = useMemo(
    () => (isMultiplayer ? [] : getWaveObjectives(waveNumber)),
    [waveNumber, isMultiplayer],
  );

  const requestShuffleRef = useRef<(() => void) | undefined>(undefined);
  // Core engine
  const engine = useBlastEngine(config, {
    movesAllowed: waveConfig?.movesAllowed,
    waveObjectives,
    currentWave: waveNumber,
    isMultiplayer,
    blastSeed: isMultiplayer ? blastSeed : undefined,
    initialTileStates: isMultiplayer ? initialTileStates : undefined,
    mpInitialGrid: isMultiplayer ? serverGrid : undefined,
    minWordLength,
    serverOwnsBoard: isMultiplayer && !!onRequestBoard,
    onRequestShuffle: () => requestShuffleRef.current?.(),
    paused,
  });

  useBlastAbandonProgress({
    enabled: !isMultiplayer,
    wordsBeforeWave,
    waveWords: engine.gameState.wordsFound.length,
    score: cumulativeScore + engine.gameState.score,
  });

  // Pre-game buff effects (wave-1, SP only): bomb seed, shield revive, combo2x score multiplier.
  const { scoreMultiplier: buffScoreMultiplier, shieldConsumed, shieldToastVisible, buffIntroVisible } =
    useBlastBuffEffects({ buff: initialBuff, waveNumber, isMultiplayer, engine });

  // Color tag seeding for color_power objectives (SP only)
  useBlastColorSeeding({
    objectives: waveObjectives,
    waveNumber,
    tileStates: engine.tileStates,
    seedTileStates: engine.seedTileStates,
    isMultiplayer,
  });

  const combo = useComboSystem({ trackMaxCombo: true, onComboSound: playComboSound, timerIntervalMs: 250 });
  const sequencer = useBlastSequencer();
  const comboStreak = useBlastComboStreak(getComboWindowMs(minWordLength));
  const spamDetection = useSpamDetection();

  // Highlight recorder for Blast Highlight Reel feature
  const highlightRecorderRef = useRef<HighlightRecorder>(createHighlightRecorder());

  // MP board sync: apply server-authoritative board state when blastBoardUpdate arrives
  // Queue updates during cascade to prevent ref corruption mid-animation
  const pendingBoardUpdatesRef = useRef<Array<{ grid: LetterGrid; tileStates: BlastTileState[][]; clearedBy: string }>>([]);
  const { noteSubmit: noteServerSubmit, receive: receiveServerBoard, isSettled: serverSettled, requestShuffle, requestBoardNow } = useBlastServerSync({
    enabled: isMultiplayer && !!onRequestBoard,
    username,
    onRequestBoard,
    onRequestShuffle,
    shuffleWanted: engine.noWordsRemaining && !paused && !engine.gameState.isComplete && !engine.gameState.isDeadEnd,
  });
  useEffect(() => { requestShuffleRef.current = requestShuffle; }, [requestShuffle]);
  // The server turned a word down: heal the optimistic pop now, not after the resync timer.
  useEffect(() => {
    if (serverRejections) requestBoardNow();
  }, [serverRejections, requestBoardNow]);
  const cascadeRef = useRef({ isCascading: engine.isCascading, applyServerBoard: engine.applyServerBoard });
  useEffect(() => {
    cascadeRef.current = { isCascading: engine.isCascading, applyServerBoard: engine.applyServerBoard };
  }, [engine.isCascading, engine.applyServerBoard]);
  useServerBoardFeed(isMultiplayer, (update) => {
    if (!receiveServerBoard(update.clearedBy)) return;
    const boardData = { grid: update.grid, tileStates: update.tileStates, clearedBy: update.clearedBy };
    // If mid-cascade, queue — apply after cascade completes
    if (cascadeRef.current.isCascading) {
      pendingBoardUpdatesRef.current.push(boardData);
      return;
    }
    // Not cascading: apply immediately to correct any drift
    cascadeRef.current.applyServerBoard(boardData.grid, boardData.tileStates);
  });

  // Flush queued board updates after cascade completes. Each is a full snapshot, so one
  // wins; a word sent during the cascade makes plain acks stale (pickQueuedBoard).
  useEffect(() => {
    if (!engine.isCascading && pendingBoardUpdatesRef.current.length > 0) {
      const pick = pickQueuedBoard(pendingBoardUpdatesRef.current, serverSettled());
      pendingBoardUpdatesRef.current = [];
      if (pick) engine.applyServerBoard(pick.grid, pick.tileStates);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally using engine.* properties
  }, [engine.isCascading, engine.applyServerBoard, serverSettled]);

  // Dictionary cache for cascade word detection + validation gate
  const { checkWord, isLoaded: isDictionaryLoaded, retry: retryDictionary } = useDictionaryCache(config.language);
  // MP: the server validates every submit and owns the board, and the client
  // dictionary only feeds cascade hints. Gating the board on it left players
  // behind "Generating grid..." while the round clock ran: every
  // growth:blast_board_stuck in 30 days waited on the dictionary (PostHog inbox
  // 01a108ad). Show the board now; start the deferred load once in the background.
  const isDictionaryReady = isDictionaryLoaded || isMultiplayer;
  const mpDictionaryKickedRef = useRef(false);
  useEffect(() => {
    if (!isMultiplayer || isDictionaryLoaded || mpDictionaryKickedRef.current) return;
    mpDictionaryKickedRef.current = true;
    retryDictionary();
  }, [isMultiplayer, isDictionaryLoaded, retryDictionary]);

  // Enable sound gate on mount, disable on unmount
  useEffect(() => {
    setGameActive(true);
    fadeToTrack(TRACKS.BLAST, 800, 800);
    const explosionShakeTimer = explosionShakeTimerRef;
    const nearMissTimer = nearMissTimerRef;
    return () => {
      setGameActive(false);
      stopMusic();
      if (explosionShakeTimer.current) clearTimeout(explosionShakeTimer.current);
      if (nearMissTimer.current) clearTimeout(nearMissTimer.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setGameActive]);

  // Start highlight recorder when game becomes playable
  useEffect(() => {
    if (engine.grid && isDictionaryReady) {
      highlightRecorderRef.current.start();
    }
  }, [engine.grid, isDictionaryReady]);

  // Effects + UI state
  const [scoreFlyEvents, setScoreFlyEvents] = useState<ScoreFlyEvent[]>([]);
  const [comboFlash, setComboFlash] = useState<{ id: string; tier: 1 | 2 | 3 } | null>(null);
  const [comboTypeName, setComboTypeName] = useState<string | undefined>();
  const [clearedTilesForEffects, setClearedTilesForEffects] = useState<ClearedTileEvent[]>([]);
  const flyIdRef = useRef(0);
  const [wordFoundParticle, setWordFoundParticle] = useState(0);
  const [comboParticle, setComboParticle] = useState(0);
  const [waveClearParticle, setWaveClearParticle] = useState(0);
  const [formedWord, setFormedWord] = useState('');
  const [nearMissCells, setNearMissCells] = useState<Array<{ row: number; col: number }>>([]);
  const [cascadeHighlightCells, setCascadeHighlightCells] = useState<Array<{ row: number; col: number }>>([]);
  const [cascadeHighlightWord, setCascadeHighlightWord] = useState<string | null>(null);
  const [lastWordLength, setLastWordLength] = useState(0);
  const [wordSubmitCount, setWordSubmitCount] = useState(0);
  const [explosionShake, setExplosionShake] = useState(0);
  const explosionShakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nearMissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPathRef = useRef<Array<{ row: number; col: number }>>([]);
  const [gameStartTime] = useState(() => Date.now());

  // Currency tracking (SP only)
  const { coins: contextCoins } = useCoinContext();
  const baseCoinsRef = useRef<number>(0);
  useEffect(() => {
    if (baseCoinsRef.current === 0) baseCoinsRef.current = contextCoins;
  }, [contextCoins]);
  const { sessionCoins, walletCoins, launchCoins, creditCoins } = useBlastSessionCoins({ isMultiplayer, gridSize: config.gridSize });

  const onWordWithComboTypeRef = useRef(onWordWithComboType);
  useEffect(() => {
    onWordWithComboTypeRef.current = onWordWithComboType
      ? (word, comboType, path) => { noteServerSubmit(); onWordWithComboType(word, comboType, path); }
      : undefined;
  }, [onWordWithComboType, noteServerSubmit]);

  // Cascade system (extracted hook)
  const { runCascade } = useBlastCascade({
    engine, sequencer, sounds, comboStreak, checkWord,
    waveConfig,
    setCascadeHighlightCells, setCascadeHighlightWord,
    setScoreFlyEvents, setComboFlash, flyIdRef,
    setClearedTilesForEffects,
  });

  const [credit, setCredit] = useState<BlastCredit | null>(null);

  // Word-accepted pipeline (extracted to useBlastWordHandler)
  const { handleWordAccepted } = useBlastWordHandler({
    engine, sequencer, sounds, runCascade,
    lastPathRef, flyIdRef, explosionShakeTimerRef, nearMissTimerRef,
    onWordWithComboTypeRef, onComboDetected,
    config, t,
    // Compose buff (combo2x) and SP wave-modifier multipliers into one factor.
    scoreMultiplier: buffScoreMultiplier * modifierScoreMultiplier,
    coinMultiplier: getWaveTheme(waveNumber).params.coinMultiplier,
    recorder: highlightRecorderRef.current,
    // Variable "treasure roll" reward is SOLO-only — MP scoring is server-authoritative.
    enableTreasureRoll: !isMultiplayer,
    effects: {
      setLastWordLength, setWordSubmitCount, setWordFoundParticle,
      setClearedTilesForEffects, setScoreFlyEvents,
      setComboFlash, setComboTypeName, setComboParticle,
      setExplosionShake, setNearMissCells,
      onCurrencyEarned: ({ coinDelta }) => creditCoins(coinDelta),
      onCoinsLaunch: launchCoins,
      onCreditedScore: setCredit,
    },
  });

  // Score fly + combo flash handlers
  const handleScoreFlyComplete = useCallback((id: string) => {
    setScoreFlyEvents(prev => prev.filter(e => e.id !== id));
  }, []);
  const handleComboFlashComplete = useCallback(() => {
    setComboFlash(null);
    setComboTypeName(undefined);
  }, []);

  // Word submission pipeline
  const getScoreMultiplier = useCallback(() => getComboMultiplier(combo.comboLevel), [combo.comboLevel]);
  // Forwards `fallback` to the real `t` for the same reason as `tAdapter`
  // above — `useWordSubmission` receives this as its `t` prop, so a
  // `t(key, 'fallback')` call inside it was silently inert until this
  // forwarded the second argument. `|| key` is kept as the final safety net.
  const tSafe = useCallback(
    (key: string, fallbackOrParams?: string | Record<string, string | number>) => t(key, fallbackOrParams) || key,
    [t]
  );
  const noop = useCallback(() => {}, []);

  const wordSubmission = useWordSubmission({
    language: config.language,
    minWordLength,
    grid: engine.grid,
    gameStartTime,
    getScoreMultiplier,
    fireRoundActive: false,
    combo,
    spamDetection,
    t: tSafe,
    playWordAcceptedSound: noop, // Blast uses useBlastSounds.playTileClear instead
    playComboSound,
    announceWordResult: noop,
    announceCombo: noop,
    onWordAccepted: handleWordAccepted,
  });

  const { prefetchValidation } = wordSubmission;
  const shownFeedback = withBlastCredit(wordSubmission.currentFeedback, credit, serverPointsOnly);

  // Handlers

  const handlePathSubmit = useCallback((cells: Array<{ row: number; col: number }>) => {
    lastPathRef.current = cells;
  }, []);

  const boardReady = !!engine.grid && isDictionaryReady;
  useBlastBoardWait(!!engine.grid, isDictionaryReady, isMultiplayer ? 'mp' : 'solo', config.language);

  const handleIdle = () => trackDeadTime(isMultiplayer ? 'blast_multiplayer' : 'blast', BLAST_DEAD_TIME_THRESHOLD_MS, { waveNumber, score: engine.gameState.score });
  const boardLive = boardReady && !engine.gameState.isComplete && !engine.gameState.isDeadEnd;
  const stuckCoach = useStuckCoach({
    mode: 'blast', active: boardLive && pendingDiscovery == null, sessionKey: waveNumber, wordsFound: engine.gameState.wordsFound.length, grid: engine.grid, language: config.language,
    deadTime: { enabled: boardLive, thresholdMs: BLAST_DEAD_TIME_THRESHOLD_MS, onDeadTime: handleIdle },
  });
  const reportIdleActivity = stuckCoach.markActivity;

  const handleWordChange = useCallback((word: string, _count: number) => {
    reportIdleActivity();
    setFormedWord(word);
    if (word.length >= minWordLength) prefetchValidation(word);
    if (word.length > prevWordLenRef.current) {
      sounds.playTileSelect();
    } else if (word.length === 0 && prevWordLenRef.current >= 2) {
      // Path cancelled without submission — descending deflate tone
      sounds.playPathCancel(prevWordLenRef.current);
    }
    prevWordLenRef.current = word.length;
    if (word.length > 0) sounds.playPathTone(word.length);
  }, [sounds, reportIdleActivity, minWordLength, prefetchValidation]);

  // Play rejection sound + consume a move when word is rejected
  const prevFeedbackIdRef = useRef<string | null>(null);
  useEffect(() => {
    const fb = wordSubmission.currentFeedback;
    if (fb && (fb.type === 'rejected' || fb.type === 'duplicate') && fb.id !== prevFeedbackIdRef.current) {
      if (fb.type === 'rejected') sounds.playWordReject();
      engine.consumeMove();
      engine.trackWordFail();
    }
    prevFeedbackIdRef.current = fb?.id ?? null;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally using engine.* methods
  }, [wordSubmission.currentFeedback, sounds, engine.consumeMove, engine.trackWordFail]);

  const handleQuit = useCallback(() => {
    onQuit();
  }, [onQuit]);

  const handleShuffle = useCallback(() => {
    engine.shuffleGrid();
    playBoardShuffleSound();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally using engine.* method
  }, [engine.shuffleGrid, playBoardShuffleSound]);

  // Forwards `fallback` to the real `t` (was dropped entirely — every Blast
  // child component below receives this adapter as its `t` prop, so a
  // `t(key, 'fallback')` fix at a leaf call site was silently inert until
  // this forwarded the second argument). `|| undefined` is kept: it collapses
  // an explicitly empty translation to `undefined` for children that treat
  // "no value" and "empty string" differently.
  const tAdapter = useCallback((key: string, fallback?: string) => t(key, fallback) || undefined, [t]);

  // Validate wave objectives against the freshly generated board, ONCE per
  // wave. Repairs target_word / color_power if the seeded targets are
  // unreachable on this particular grid (e.g. word can't be spelled by an
  // adjacent path, or the board lacks enough color-tagged tiles).
  // Without this, players see goals that are mathematically impossible.
  const [validatedObjectives, setValidatedObjectives] = useState(waveObjectives);
  const validatedWaveRef = useRef<number>(-1);
  useEffect(() => {
    if (validatedWaveRef.current === waveNumber) return;
    if (isMultiplayer) return;
    const grid = engine.grid;
    const tileStates = engine.tileStates;
    if (!grid || grid.length === 0 || tileStates.length === 0) return;
    validatedWaveRef.current = waveNumber;
    setValidatedObjectives(
      validateWaveObjectives(waveObjectives, grid, tileStates, config.language),
    );
  }, [waveNumber, waveObjectives, engine.grid, engine.tileStates, config.language, isMultiplayer]);
  // Reset to raw objectives when the wave (and thus the parent's `waveObjectives`) changes.
  useEffect(() => {
    if (validatedWaveRef.current !== waveNumber) {
      setValidatedObjectives(waveObjectives);
    }
  }, [waveNumber, waveObjectives]);

  // Objective tracking — pass the (validated, language-aware) objectives so
  // the banner reads the same target_word/color_power that the engine baked
  // into the board. Recomputing from waveNumber would default the language
  // to 'en' and silently re-seed a different (English) target word.
  const objectives = useBlastObjectives({
    gameState: engine.gameState,
    tileTypeClears: engine.gameState.tileTypeClears,
    objectives: validatedObjectives,
    wordsFound: engine.gameState.wordsFound,
  });

  // Hint flow — wave-6+ button, free first use, ad-gated thereafter.
  // pickTarget reads live grid+tileStates at click time so the hint
  // tracks the current board, not the wave-start snapshot.
  const hint = useBlastHint({
    waveNumber,
    pickTarget: () => {
      if (!engine.grid) return null;
      return pickHintTarget(objectives.objectiveProgress, engine.grid, engine.tileStates);
    },
    addBonusScore: engine.addBonusScore,
  });

  // Combo timeout sound when streak drops to 0
  const prevStreakLevelRef = useRef<number>(0);
  useEffect(() => {
    const currentLevel = comboStreak.streak.level;
    if (prevStreakLevelRef.current > 0 && currentLevel === 0) {
      sounds.playComboTimeout();
    }
    prevStreakLevelRef.current = currentLevel;
  }, [comboStreak.streak.level, sounds]);

  // Move warning sound at 3, 2, 1 moves remaining
  const prevWordLenRef = useRef<number>(0);
  const prevMovesRef = useRef<number>(Infinity);
  useEffect(() => {
    const movesRemaining = engine.gameState.movesRemaining;
    if (movesRemaining < prevMovesRef.current && movesRemaining >= 1 && movesRemaining <= 3) {
      sounds.playMoveWarning(movesRemaining);
    }
    prevMovesRef.current = movesRemaining;
  }, [engine.gameState.movesRemaining, sounds]);

  // Objective completion effects (extracted to useBlastObjectiveEffects)
  useBlastObjectiveEffects({
    objectives, engine, sounds, t,
    setScoreFlyEvents, setComboFlash, setComboTypeName,
    setExplosionShake, setWaveClearParticle,
    explosionShakeTimerRef, flyIdRef,
  });

  // Dead-end finale: flag every leftover tile as a 'bomb' event so spawnDebris routes
  // them through physics.applyExplosion — no new physics code, maximum visual payoff.
  const handleDeadEndFinale = useCallback((tiles: DeadEndFinaleTile[]) => {
    setClearedTilesForEffects(tiles.map(t => ({
      row: t.row, col: t.col, type: 'bomb' as BlastTileType,
    })));
    // Mark all finale tiles as cleared so they disappear from the board
    const coords = new Set(tiles.map(t => `${t.row},${t.col}`));
    engine.setTileStates(prev => prev.map((row, ri) =>
      row.map((tile, ci) => coords.has(`${ri},${ci}`) ? { ...tile, isCleared: true } : tile),
    ));
    sounds.playSpecialTileSound('bomb');
    if (explosionShakeTimerRef.current) clearTimeout(explosionShakeTimerRef.current);
    setExplosionShake(3);
    explosionShakeTimerRef.current = setTimeout(() => setExplosionShake(0), 800);
  }, [sounds, engine]);

  // Rewarded-ad "continue" offer — SP only, single-use per game.
  // While the modal is open we defer Sugar Crush so the player can revive cleanly.
  const hasUsedContinueRef = useRef(false);
  // Distinct from hasUsedContinueRef: this only flips on accept, NOT decline.
  // Plumbed into results so BlastView can gate save on "ad watched OR wave passed".
  const adContinueAcceptedRef = useRef(false);
  const [continueDeclined, setContinueDeclined] = useState(false);
  // Suppress the offer once the wave goal is already met — the player has
  // effectively won the wave, so prompting for extra moves is noise. The
  // dead-end branch in useBlastGameEnd will simply call onWaveComplete.
  const objectiveAlreadyMet = engine.gameState.totalTiles > 0
    && (engine.gameState.tilesCleared / engine.gameState.totalTiles) * 100 >= getWavePassPct(waveNumber);

  // 3-lives model: a dead-end free-revives while lives remain, and only shows
  // the rewarded-ad continue offer once they're spent.
  const recoverMode = resolveBlastRecover({
    livesRemaining,
    hasRealAdProvider,
    isMultiplayer,
    isDeadEnd: engine.gameState.isDeadEnd,
    noWordsRemaining: engine.noWordsRemaining,
    hasUsedContinue: hasUsedContinueRef.current,
    continueDeclined,
    objectiveAlreadyMet,
  });
  const continueModalOpen = recoverMode === 'ad-offer';

  // "💔 -1 life · N left" toast shown on a free revive. Holds the lives left
  // AFTER consuming, so the player sees their remaining count.
  const [lifeLostToast, setLifeLostToast] = useState<number | null>(null);
  const lifeToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Re-entry guard: revive() clears isDeadEnd, which flips recoverMode away from
  // 'free-revive' on the next render — but until that lands we must not fire twice.
  const revivingRef = useRef(false);
  useEffect(() => {
    if (recoverMode !== 'free-revive') {
      revivingRef.current = false;
      return;
    }
    if (revivingRef.current) return;
    revivingRef.current = true;
    engine.revive(BLAST_CONTINUE_BONUS_MOVES);
    onConsumeLife?.();
    setLifeLostToast(Math.max(0, livesRemaining - 1));
    if (lifeToastTimerRef.current) clearTimeout(lifeToastTimerRef.current);
    lifeToastTimerRef.current = setTimeout(() => setLifeLostToast(null), 1800);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- engine.revive method ref; livesRemaining read at fire time
  }, [recoverMode]);
  useEffect(() => () => { if (lifeToastTimerRef.current) clearTimeout(lifeToastTimerRef.current); }, []);

  const handleContinueAccept = useCallback(() => {
    hasUsedContinueRef.current = true;
    adContinueAcceptedRef.current = true;
    engine.revive(BLAST_CONTINUE_BONUS_MOVES);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- engine.revive method ref
  }, [engine.revive]);
  const handleContinueDecline = useCallback(() => {
    hasUsedContinueRef.current = true;
    setContinueDeclined(true);
  }, []);

  // Sprint 3 polish: enrich results with target_word context so the wave-end
  // card can acknowledge the goal either way (found vs missed). Reads the
  // current objectiveProgress at fail/success time.
  const handleGameEnd = useCallback((results: BlastResultsData) => {
    const targetObj = objectives.objectiveProgress.find(
      p => p.objective.type === 'target_word',
    );
    const enriched: BlastResultsData = {
      ...results,
      adContinueUsed: adContinueAcceptedRef.current,
      finalObjectives: objectives.objectiveProgress,
      ...(targetObj?.objective.targetWord
        ? { targetWord: targetObj.objective.targetWord, targetWordFound: targetObj.isComplete }
        : {}),
      ...(!isMultiplayer ? { sessionCoins } : {}),
    };
    onGameEnd(enriched);
  }, [objectives.objectiveProgress, onGameEnd, isMultiplayer, sessionCoins]);

  // Game end detection + Sugar Crush (extracted to useBlastGameEnd)
  const { sugarCrushActive } = useBlastGameEnd({
    engine, isMultiplayer, gridSize: config.gridSize,
    waveConfig, waveNumber, objectives, onGameEnd: handleGameEnd, onMPDeadEnd, onMPBoardCleared, onWaveComplete,
    onHighlightStart,
    maxCombo: combo.maxCombo, sounds,
    setExplosionShake, explosionShakeTimerRef,
    onDeadEndFinale: handleDeadEndFinale,
    deferDeadEndFinale: recoverMode !== 'none',
    recorder: highlightRecorderRef.current,
  });

  // Loading state — wait for both grid generation AND dictionary cache.
  // The gate owns the recovery ladder (status + Retry at 8s, stuck telemetry at
  // 15s, Back to lobby at 30s) and the growth:blast_board_wait/_stuck events.
  if (!engine.grid || !isDictionaryReady) {
    return (
      <BlastLoadingGate
        gridReady={!!engine.grid}
        dictionaryReady={isDictionaryReady}
        mode={isMultiplayer ? 'mp' : 'solo'}
        language={config.language}
        t={t}
        onDictionaryRetry={retryDictionary}
        onGridRetry={onGridRetry}
        onBackToLobby={onQuit}
      />
    );
  }

  return (
    <div className="blast-game relative flex-1 flex flex-col h-full" data-testid="blast-game-root">
      <BlastFxBridge
        wordFoundCounter={wordFoundParticle}
        comboBreakCounter={comboParticle}
        waveClearCounter={waveClearParticle}
      />

      {!isMultiplayer && waveConfig && <BlastLevelIntro wave={waveNumber} />}

      <BlastSugarCrushFinale active={sugarCrushActive} t={tAdapter} />

      <BlastContinueModal
        isOpen={continueModalOpen}
        bonusMoves={BLAST_CONTINUE_BONUS_MOVES}
        onContinue={handleContinueAccept}
        onDecline={handleContinueDecline}
        t={t}
      />

      {lifeLostToast !== null && (
        <div
          data-testid="blast-life-lost-toast"
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 rounded-neo border-neo-thick border-black bg-neo-pink px-5 py-3 font-neo-display text-base font-black uppercase tracking-wide text-neo-navy shadow-hard-lg animate-neo-pop"
        >
          <span className="text-xl">💔</span>
          {t('blast.lifeLost', { lives: lifeLostToast })}
        </div>
      )}

      <BlastMoveWarningMascot movesRemaining={engine.gameState.movesRemaining} t={tAdapter} />

      {shieldToastVisible && (
        <div data-testid="blast-shield-triggered-toast" role="status" aria-live="polite" className="fixed top-20 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 rounded-neo border-neo-thick border-black bg-neo-cyan px-5 py-3 font-neo-display text-base font-black uppercase tracking-wide text-neo-navy shadow-hard-lg animate-neo-pop">
          <span className="text-xl">🛡️</span>{t('blast.pregameBuff.shieldTriggered', 'Shield saved you!')}
        </div>
      )}

      {buffIntroVisible && initialBuff && (() => {
        const buffMeta = {
          shield: { emoji: '🛡️', bg: 'bg-neo-cyan' },
          bomb: { emoji: '💣', bg: 'bg-neo-pink' },
          combo2x: { emoji: '⚡', bg: 'bg-neo-lime' },
        }[initialBuff];
        const label = t(`blast.pregameBuff.${initialBuff}`) || initialBuff;
        const desc = t(`blast.pregameBuff.${initialBuff}Desc`) || '';
        return (
          <div
            data-testid="blast-buff-intro-toast"
            role="status"
            aria-live="polite"
            className={`fixed top-20 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-3 rounded-neo border-neo-thick border-black ${buffMeta.bg} px-5 py-3 font-neo-display text-base font-black uppercase tracking-wide text-neo-navy shadow-hard-lg animate-neo-pop`}
          >
            <span className="text-2xl">{buffMeta.emoji}</span>
            <div className="flex flex-col leading-tight">
              <span>{t('blast.pregameBuff.activeLabel', { buff: label }) || `${label} active`}</span>
              {desc && <span className="text-[10px] font-bold normal-case opacity-80">{desc}</span>}
            </div>
          </div>
        );
      })()}

      <BlastStage
        ownMute={ownMute}
        grid={engine.grid}
        tileStates={engine.tileStates}
        gridSize={config.gridSize}
        language={config.language}
        gameState={engine.gameState}
        waveNumber={waveNumber}
        livesRemaining={isMultiplayer ? undefined : livesRemaining}
        comboLevel={combo.comboLevel}
        formedWord={formedWord}
        currentFeedback={shownFeedback}
        sequencerState={sequencer.state}
        interactive={!engine.isCascading && !sequencer.state.isAnimating && pendingDiscovery == null && !engine.gameState.isDeadEnd && !engine.gameState.isComplete}
        onWordSubmit={wordSubmission.handleWordSubmit}
        onPathSubmit={handlePathSubmit}
        onWordChange={handleWordChange}
        onShuffle={handleShuffle}
        onQuit={handleQuit}
        activeModifier={isMultiplayer ? null : activeModifier}
        noWordsRemaining={engine.noWordsRemaining}
        scoreFlyEvents={serverPointsOnly ? NO_SCORE_FLIES : scoreFlyEvents}
        onScoreFlyComplete={handleScoreFlyComplete}
        comboFlash={comboFlash}
        onComboFlashComplete={handleComboFlashComplete}
        comboTypeName={comboTypeName}
        nearMissCells={nearMissCells}
        cascadeHighlightCells={cascadeHighlightCells}
        cascadeHighlightWord={cascadeHighlightWord}
        clearedTilesForEffects={clearedTilesForEffects}
        waveCleared={objectives.allObjectivesComplete}
        leaderboard={leaderboard}
        username={username}
        comboStreak={comboStreak.streak}
        comboStreakArcRef={comboStreak.arcRef}
        explosionShake={explosionShake}
        lastWordLength={lastWordLength}
        wordSubmitCount={wordSubmitCount}
        lastWordScore={credit?.score ?? 0}
        activeBuff={!isMultiplayer && waveNumber === 1 ? (initialBuff ?? null) : null}
        buffConsumed={initialBuff === 'shield' ? shieldConsumed : false}
        objectiveProgress={objectives.objectiveProgress}
        ddaBoostActive={!isMultiplayer && engine.ddaBoostActive}
        coins={!isMultiplayer ? baseCoinsRef.current + walletCoins : 0}
        hintSlot={!isMultiplayer ? (
          <BlastHintButton
            waveNumber={waveNumber}
            unlocked={hint.unlocked}
            freeAvailable={hint.freeAvailable}
            onFreeHint={() => { hint.consumeFreeHint(); }}
            onAdHint={() => { hint.consumeAdHint(); }}
            t={tAdapter}
          />
        ) : null}
        hintToast={<BlastHintToast target={hint.active} t={tAdapter} />}
        remainingTime={_remainingTime}
        totalTime={_totalTime}
        isDesktopCanvas={isDesktopCanvas}
        progress={isMultiplayer ? undefined : progress}
        t={tAdapter}
      />
      <StuckCoachOverlay coach={stuckCoach} anchor={BLAST_COACH_ANCHOR} />
    </div>
  );
}
