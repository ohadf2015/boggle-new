'use client';

import React, { useMemo, useEffect, useState, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { DiscoveredWordsList } from './DiscoveredWordsList';

const WordHuntEffectsCanvas = dynamic(
  () => import('./WordHuntEffectsCanvas'),
  { ssr: false }
);
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { useDevicePerformance } from '@/hooks/useDevicePerformance';
import { useReducedEffects } from '@/hooks/useReducedEffects';
import { useKeyboardWordInput } from '@/hooks/useKeyboardWordInput';
import { useHideNavigation } from '@/contexts/NavigationContext';
import { ScreenFlashOverlay } from '@/components/game/ScreenFlashOverlay';

import type { LetterGrid, Language } from '@/types';
import type { SurvivalGameResult } from './survival/types';
import type { WordHuntRescueMethod } from './analytics/wordHuntCompletePayload';
import { MIN_DISCOVERY_WORD_LENGTH } from '@/shared/constants/gameConstants';

import {
  useSurvivalGameLogic,
  SurvivalHeader,
  SurvivalLifeBar,
  SurvivalClueBoxes,
  AutoClueStack,
} from './survival';
import { HuntLeftRail, HuntRightRail } from './survival/HuntShellRails';
import { GameShell, SHELL_MEDIA } from '@/components/game/shell';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { SurvivalExtraLifeModal } from './survival/SurvivalExtraLifeModal';
import { useSurvivalExtraLife, EXTRA_LIFE_RESTORE_AMOUNT, EXTRA_LIFE_COIN_COST } from './survival/useSurvivalExtraLife';
import { useWordHuntFx } from './survival/useWordHuntFx';
import { useHuntQuitFlow } from './survival/useHuntQuitFlow';
import { HuntPlayfield } from './survival/hunt/HuntPlayfield';
import { useHuntStage } from './survival/hunt/useHuntStage';
import { useLiveWord } from './survival/hunt/liveWord';
import { HuntFinishOverlay } from './survival/hunt/HuntFinishOverlay';
import { HuntFeedbackPill } from './survival/hunt/HuntFeedbackPill';
import { HuntHintSlots } from './survival/hunt/HuntHintSlots';
import { HuntRoundClock } from './survival/hunt/HuntRoundClock';
import { HuntChaseChip } from './survival/hunt/HuntChaseChip';
import { HuntLifeFlight } from './survival/hunt/HuntLifeFlight';
import { useHuntChase } from './survival/hunt/useHuntChase';
import { useGameTimer } from '@/hooks/useGameTimer';
import { calculateWordScore } from '@/shared/utils/scoring';
import PracticeCoachTip from '@/components/practice/PracticeCoachTip';
import { useStarterGuide } from './survival/hunt/useStarterGuide';
import { isNewDailyPlayer } from '@/utils/trainingProgressStorage';
import { NEW_PLAYER_THRESHOLD } from './survival/constants';
import { ModeCoach } from '@/components/tutorial/ModeCoach';
import { HuntMascot } from './mascot/HuntMascot';
import HolidayBoardLayer from './holiday/HolidayBoardLayer';

export type { WordDiscovery, TargetAttempt, SurvivalGameResult } from './survival/types';

interface DailyWordHuntSurvivalProps {
  grid: LetterGrid;
  puzzleNumber: number;
  language: Language;
  targetWord: string;
  onComplete: (result: SurvivalGameResult, rescueMethod?: WordHuntRescueMethod) => void;
  onQuit: () => void;
  /** Puzzle date string for desktop leaderboard sidebar */
  puzzleDate?: string;
  /** Authenticated player ID for highlighting in leaderboard */
  currentPlayerId?: string | null;
  /** Guest fingerprint for highlighting in leaderboard */
  currentGuestFingerprint?: string | null;
  /** Practice mode: suppress life drain + extra-life monetization. */
  practice?: boolean;
  /** Previous-day run: no ads. */
  adFree?: boolean;
  /** Quick Play only: other players' scores on this mode, raced in the practice header. */
  rivals?: Array<{ username: string; score: number }>;
  /** Suppress ModeCoach and PracticeCoachTip (Quick Play arcade), independent of `practice`. */
  hideModeCoach?: boolean;
  /** `onQuit` stays on this page (Quick Play) instead of navigating away; flips the nav guard's history handling. */
  quitStaysOnPage?: boolean;
  /** Quick Play: round length in seconds; a clock replaces the life bar. Undefined for the daily (life drain). */
  timeLimitSec?: number;
}

const DailyWordHuntSurvival: React.FC<DailyWordHuntSurvivalProps> = ({
  grid,
  puzzleNumber,
  language,
  targetWord,
  onComplete,
  onQuit,
  puzzleDate,
  currentPlayerId,
  currentGuestFingerprint,
  practice = false,
  adFree = false,
  rivals,
  hideModeCoach = false,
  quitStaysOnPage = false,
  timeLimitSec,
}) => {
  const { t } = useLanguage();
  const inShell = useMediaQuery(SHELL_MEDIA);
  const setIsInGame = useHideNavigation();

  // `calm` is motion the player asked to stop (effects toggle or OS reduced motion): everything holds still.
  // `skipAnimations` also drops the particle layer on weak hardware. A phone slowed to 30fps at runtime
  // (Low Power Mode) keeps it: the layer sleeps between bursts, and without it the game reads flat.
  const { staticLowEnd, prefersReducedMotion } = useDevicePerformance();
  const [effectsReduced] = useReducedEffects();
  const calm = effectsReduced || prefersReducedMotion;
  const skipAnimations = calm || !!staticLowEnd;

  const extraLife = useSurvivalExtraLife({ practice });
  const { rescueMethodRef } = extraLife;

  const handleInnerComplete = React.useCallback(
    (result: SurvivalGameResult) => onComplete(result, rescueMethodRef.current),
    [onComplete, rescueMethodRef],
  );

  const timed = typeof timeLimitSec === 'number' && timeLimitSec > 0;
  // A player's first daily runs start gently: no drain before the first word, misses cost no
  // life, a word to trace when stuck. Read once: finishing this run must not flip it mid-game.
  const [gentle] = useState(() => !timed && isNewDailyPlayer(NEW_PLAYER_THRESHOLD));

  const [state, actions] = useSurvivalGameLogic({
    grid,
    puzzleNumber,
    language,
    targetWord,
    onComplete: handleInnerComplete,
    t,
    deferGameOver: extraLife.offerOpen,
    disableLifeDrain: practice,
    gentleStart: gentle,
  });
  const { clueContainerRef, dismissNotification, gameDir, handleTooShort, setShowQuitConfirm, skipFinish } = actions;
  const { restoreRef } = extraLife;
  const { restoreLife } = actions;
  useEffect(() => {
    restoreRef.current = restoreLife;
  }, [restoreRef, restoreLife]);

  const { endRound } = actions;
  const roundClock = useGameTimer({
    initialTime: timed ? timeLimitSec : 0,
    autoStart: timed,
    // Stops on game over; holds while the quit dialog asks, like the life drain.
    isPaused: !timed || state.isGameOver || state.showQuitConfirm,
    onTimeUp: endRound,
  });

  const { revealLetter } = actions;
  const halfwayRevealed = useRef(false);
  useEffect(() => {
    if (!timed || halfwayRevealed.current || state.isGameOver) return;
    if (roundClock.remainingTime > timeLimitSec / 2) return;
    halfwayRevealed.current = true;
    revealLetter();
  }, [timed, timeLimitSec, roundClock.remainingTime, state.isGameOver, revealLetter]);

  const extraLifeModalOpen = extraLife.offerOpen && state.lifePoints === 0 && !state.isGameOver;

  const { handleQuitClick, quitDialog } = useHuntQuitFlow({
    t,
    practice,
    language,
    isGameOver: state.isGameOver,
    showQuitConfirm: state.showQuitConfirm,
    setShowQuitConfirm,
    onQuit,
    quitStaysOnPage,
  });

  const {
    containerRef: fxContainerRef, canvasSize, pixiEffects, handleEffectsConsumed, flashTrigger, flashColor, shakingClues,
  } = useWordHuntFx(state, skipAnimations, calm);
  const { stage, live: onStageLive, release: onStageRelease, liveWord } = useHuntStage({
    feedbackSeq: state.feedbackSeq,
    feedbackType: state.feedbackType,
    feedbackWord: state.feedbackWord,
  });

  const { handleWordSubmit } = actions;
  const targetLength = targetWord.length;
  const swipeMatchesTarget = useLiveWord(liveWord, (w) => w.length === targetLength);
  const submitTypedWord = useCallback((word: string) => {
    onStageRelease(word, []);
    handleWordSubmit(word);
  }, [onStageRelease, handleWordSubmit]);

  const isGameActive = !state.isGameOver && state.lifePoints > 0;

  // Keyboard word input - allows typing words directly instead of swiping
  const keyboardInput = useKeyboardWordInput({
    grid,
    language,
    gameLanguage: language,
    enabled: !state.isGameOver,
    onWordSubmit: submitTypedWord,
    minWordLength: MIN_DISCOVERY_WORD_LENGTH,
    disablePathHighlighting: true,
    submitOffGrid: true,
  });

  const pixiOverlay =
    !skipAnimations && canvasSize.width > 0 && canvasSize.height > 0 ? (
      <WordHuntEffectsCanvas
        width={canvasSize.width}
        height={canvasSize.height}
        effects={pixiEffects}
        onEffectsConsumed={handleEffectsConsumed}
      />
    ) : null;

  // The finish hold keeps the nav hidden too: results unmounting this screen is what releases it.
  useEffect(() => {
    setIsInGame(isGameActive || state.isGameOver);
    return () => setIsInGame(false);
  }, [isGameActive, state.isGameOver, setIsInGame]);

  const { setLifeGainAmount } = actions;
  const handleLifeGainComplete = useCallback(() => {
    setLifeGainAmount(null);
  }, [setLifeGainAmount]);

  const extraLifeModal = extraLifeModalOpen ? (
    <SurvivalExtraLifeModal
      isOpen
      adFree={adFree}
      restoreAmount={EXTRA_LIFE_RESTORE_AMOUNT}
      onRestore={extraLife.onAdRestore}
      onDecline={extraLife.onDecline}
      coinCost={EXTRA_LIFE_COIN_COST}
      canAffordCoinRestore={extraLife.canAffordCoinRestore}
      onCoinRestore={extraLife.onCoinRestore}
      coinPending={extraLife.coinPending}
      t={t}
      language={language}
    />
  ) : null;

  const foundWords = useMemo(() => state.discoveredWords.map((d) => d.word), [state.discoveredWords]);
  const guide = useStarterGuide({
    enabled: gentle && !state.isGameOver,
    grid,
    language,
    targetLength: targetWord.length,
    foundWords,
    feedbackSeq: state.feedbackSeq,
    feedbackType: state.feedbackType,
    t,
  });

  const playfieldProps = {
    grid,
    isGameOver: state.isGameOver,
    eliminatedLetters: state.eliminatedLetters,
    onWordSubmit: handleWordSubmit,
    liveWord,
    stage,
    onLive: onStageLive,
    onRelease: onStageRelease,
    onTooShort: handleTooShort,
    typedWord: keyboardInput.typedWord,
    feedbackMessage: state.feedbackMessage,
    discoveredWords: state.discoveredWords,
    calm,
    guide,
    outcome: (state.isGameOver ? (state.hasWon ? 'win' : 'loss') : null) as 'win' | 'loss' | null,
    t,
  };

  const finishOverlay = state.isGameOver ? (
    <HuntFinishOverlay
      outcome={state.hasWon ? 'win' : 'loss'}
      targetWord={targetWord}
      language={language}
      tries={state.attempts.filter((a) => !a.isDiscovery).length}
      calm={calm}
      onSkip={skipFinish}
      timedOut={timed && !state.hasWon && roundClock.remainingTime <= 0}
      t={t}
    />
  ) : null;

  const notifications = (
    <AutoClueStack
      notifications={state.activeNotifications}
      onDismiss={dismissNotification}
      direction={gameDir}
      t={t}
      language={language}
    />
  );

  const coach = (
    <>
      {practice && !hideModeCoach && (
        <div className="px-1 pt-1 pb-2">
          <PracticeCoachTip mode="wordHunt" wordsFound={state.discoveredWords.length} />
        </div>
      )}
      {!practice && !hideModeCoach && <ModeCoach mode="wordHunt" />}
    </>
  );

  const lifeBar = (
    <SurvivalLifeBar
      lifePoints={state.lifePoints}
      isGameOver={state.isGameOver}
      isLifeGaining={state.isLifeGaining}
      lifeGainAmount={state.lifeGainAmount}
      skipAnimations={calm}
      onLifeGainComplete={handleLifeGainComplete}
    />
  );

  // The daily HUD projects the daily score (800 at the start, eroding with
  // misses), but a Quick Play round is scored as the sum of its words, and the
  // rivals it races are on that scale. Showing 800 against rivals' 168 put
  // every player "in the lead" before their first word.
  const roundScore = useMemo(
    () => state.discoveredWords.reduce((sum, d) => sum + calculateWordScore(d.word, 0), 0),
    [state.discoveredWords],
  );
  const shownScore = timed ? roundScore : state.liveScore;
  const chase = useHuntChase({
    enabled: !inShell && !practice && !timed && !state.isGameOver,
    puzzleDate, language, playerId: currentPlayerId ?? null, guestFingerprint: currentGuestFingerprint ?? null, liveScore: state.liveScore, wordsFound: state.discoveredWords.length,
  });

  // A timed round has no life drain, so its bar would sit at 100 forever: the
  // clock takes that slot instead.
  const statusBar = timed ? (
    <HuntRoundClock
      remaining={roundClock.remainingTime}
      total={timeLimitSec ?? 0}
      label={t('gameShell.time')}
    />
  ) : lifeBar;

  const hintSlots = (
    <HuntHintSlots
      showCategory={state.showCategory}
      category={state.category}
      showExample={state.showExample}
      exampleSentence={state.exampleSentence}
      targetWord={targetWord}
      t={t}
    />
  );

  // One tree for every screen; on desktop the GameShell frames it with rails.
  // pt-3 ensures game header doesn't overlap with the sticky app header on mobile
  return (
    <GameShell
      mode="hunt"
      accent="yellow"
      // The rails are hidden on a phone; mounting them there re-rendered and polled for nothing.
      left={inShell && (
        <HuntLeftRail
          t={t}
          liveScore={shownScore}
          lifePoints={state.lifePoints}
          hintStage={state.hintStage}
          attempts={state.attempts}
          rivals={rivals}
          daily={puzzleDate ? { puzzleDate, language, currentPlayerId: currentPlayerId ?? null, currentGuestFingerprint: currentGuestFingerprint ?? null } : undefined}
          hints={hintSlots}
        />
      )}
      right={inShell && <HuntRightRail t={t} words={state.discoveredWords} />}
    >
    <div
      ref={fxContainerRef}
      className="relative flex-1 flex flex-col bg-neo-navy px-2 sm:px-4 overflow-x-clip overflow-y-auto pt-3 sm:pt-2 shell:p-0 shell:h-full shell:overflow-hidden"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))' }}
    >
      {pixiOverlay}
      {puzzleDate && !practice && <HolidayBoardLayer grid={grid} puzzleDate={puzzleDate} language={language} foundWords={foundWords} />}
      <ScreenFlashOverlay trigger={flashTrigger} colorClass={flashColor} />
      {coach}

      <SurvivalHeader
        // On desktop the start rail already races the rivals.
        rivals={inShell ? undefined : rivals}
        selfUsername={t('mp.rivals.you')}
        liveScore={shownScore}
        lastScoreIncrement={state.lastScoreIncrement}
        isScoreAnimating={state.isScoreAnimating}
        onQuitClick={handleQuitClick}
        practice={practice}
        hideScore={gentle && state.discoveredWords.length === 0}
        center={inShell ? statusBar : undefined}
        chase={chase ? <HuntChaseChip standing={chase} t={t} /> : undefined}
        t={t}
      />

      <div className={cn('shrink-0', shakingClues && 'animate-neo-shake')}>
        <SurvivalClueBoxes
          ref={clueContainerRef}
          currentHint={state.currentHint}
          targetWord={targetWord}
          attempts={state.attempts}
          accumulatedClues={state.accumulatedClues}
          revealedLetters={state.revealedLetters}
          latestAttemptFeedback={state.latestAttemptFeedback}
          showFeedbackOverlay={state.showFeedbackOverlay}
          isClueGaining={state.isClueGaining}
          skipAnimations={calm}
          gameDir={gameDir}
          explainRules={!timed}
          solvedWord={state.isGameOver && state.hasWon ? targetWord : null}
          language={language}
          matchesTargetLength={
            !state.isGameOver
            && (keyboardInput.typedWord ? keyboardInput.typedWord.length === targetWord.length : swipeMatchesTarget)
          }
          t={t}
        />
      </div>

      {/* No reserved rows above the board: the stage shows verdicts, and a revealed hint takes its line once. */}
      {!inShell && (state.showCategory || state.showExample) && hintSlots}

      {!inShell && (
        <div data-testid={timed ? 'hunt-clock-row' : 'hunt-life-row'} className="shrink-0 overflow-x-clip">
          {statusBar}
        </div>
      )}

      <div className="relative flex-1 min-h-[220px] flex flex-col">
        <HuntPlayfield
          {...playfieldProps}
          size={inShell ? 'desktop' : 'phone'}
          stageOverlay={
            <>
              {stage.late && state.feedbackSeq === stage.late.seq && (
                <div className="absolute inset-x-0 -top-7 z-10 pointer-events-none">
                  <HuntFeedbackPill
                    seq={stage.late.seq}
                    type={state.feedbackType}
                    message={state.feedbackMessage}
                    word={state.feedbackWord}
                    calm={calm}
                    late
                  />
                </div>
              )}
            </>
          }
        />
        {finishOverlay}
      </div>

      {/* Fixed height, not just a floor: the board is sized from what's left, so a
          slot that grows would shrink the board every time a word is found. */}
      <div className="shrink-0 min-h-[64px] h-[64px] cramped:min-h-[40px] cramped:h-[40px] overflow-hidden shell:hidden" data-testid="wordhunt-discovered-words-slot">
        {state.discoveredWords.length > 0 && <DiscoveredWordsList words={state.discoveredWords} t={t} />}
      </div>

      {!state.isGameOver && <HuntMascot feed={state} language={language} remainingTime={timed ? roundClock.remainingTime : null} />}
      <HuntLifeFlight seq={state.feedbackSeq} amount={state.feedbackType === 'valid-word' ? state.discoveredWords[state.discoveredWords.length - 1]?.lifeGained ?? null : null} calm={calm} />
      {notifications}
      {quitDialog}
      {extraLifeModal}
    </div>
    </GameShell>
  );
};

export default DailyWordHuntSurvival;
