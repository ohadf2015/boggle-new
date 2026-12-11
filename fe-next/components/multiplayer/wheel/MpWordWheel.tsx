'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { Socket } from 'socket.io-client';
import WordWheelGame from '@/components/daily/WordWheelGame';
import type { WordWheelPuzzle } from '@/utils/dailyChallenge/wordWheelGeneration';
import { useClassroomBoard } from '@/components/education/live/classroomBoard';
import { FloatingReaction } from '@/components/game/QuickReactions';
import { useQuickReactions } from '@/hooks/useQuickReactions';
import { leaderboardToWheelRivals } from '@/lib/wheelRush/mpWheelRivals';
import { WHEEL_RUSH_DURATION_SEC, WHEEL_RUSH_FOG_MS } from '@/shared/constants/wheelRushConstants';
import type { Language } from '@/types';
import { MpWheelLiveStrip, type LiveStripPlayer } from './MpWheelLiveStrip';
import { useWheelRushSocket } from './useWheelRushSocket';

interface Props {
  socket: Socket | null;
  username: string;
  leaderboard: LiveStripPlayer[];
  onQuit: () => void;
  t: (path: string, params?: Record<string, string | number>) => string;
  /** The room clock in seconds (null until the server's first tick). */
  remainingTime?: number | null;
  /** Round length in seconds, for the timer bar's fill. */
  totalTime?: number | null;
  /** Mounted as the MP desktop shell's centre canvas: the shell owns the rails. */
  isDesktopCanvas?: boolean;
  /** The game's language (not the UI's). */
  gameLanguage?: Language | null;
}

// Wheel stage: a bounded column that scrolls on short phones (parity with Quick Play's wheel stage).
const STAGE = 'relative flex flex-1 flex-col items-stretch min-h-0 w-full bg-neo-navy justify-start overflow-y-auto overscroll-contain pt-3 sm:pt-4 pb-bottom-stack shell:overflow-hidden shell:p-0';
const LOADING = {
  arcade: 'flex-1 flex flex-col items-center justify-center gap-4 bg-neo-navy text-neo-white p-4',
  classroom: 'flex-1 flex flex-col items-center justify-center gap-4 bg-edu-page text-edu-ink p-4',
};
const QUIT = {
  arcade: 'px-4 py-2 rounded-neo border-neo border-neo-cream/40 bg-neo-navy-light font-neo-display text-sm',
  classroom: 'px-4 py-2 rounded-neo border-neo border-neo-black bg-edu-surface text-edu-ink shadow-edu-lip-sm font-neo-display text-sm',
};
const noop = () => {};

/** True from round start until the fog of war lifts. */
function useFogActive(startedAt: number | null): boolean {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (startedAt == null) return undefined;
    const left = startedAt + WHEEL_RUSH_FOG_MS - Date.now();
    setActive(left > 0);
    if (left <= 0) return undefined;
    const id = setTimeout(() => setActive(false), left);
    return () => clearTimeout(id);
  }, [startedAt]);
  return active;
}

const guessLanguage = (letters: string[]): Language => (/[֐-׿]/.test(letters.join('')) ? 'he' : 'en');

/**
 * MP Word Wheel (wheel-rush): the solo Word Wheel, fed by the room. The server owns the puzzle, the
 * verdicts, the points and the clock; the room's standings ride as rivals and a live strip.
 */
export function MpWordWheel({ socket, username, leaderboard, onQuit, t, remainingTime = null, totalTime, isDesktopCanvas = false, gameLanguage }: Props) {
  const classroom = useClassroomBoard();
  const rush = useWheelRushSocket({ socket, username });
  const fogActive = useFogActive(rush.startedAt);
  const { floatingReactions, dismissReaction } = useQuickReactions({ socket, username });

  const language = gameLanguage ?? (rush.puzzle ? guessLanguage(rush.puzzle.allLetters) : 'en');
  const puzzle = useMemo<WordWheelPuzzle | null>(
    () => (rush.puzzle ? { ...rush.puzzle, puzzleDate: 'mp', language, puzzleNumber: 0 } : null),
    [rush.puzzle, language],
  );
  const rivals = useMemo(() => leaderboardToWheelRivals(leaderboard, username, fogActive), [leaderboard, username, fogActive]);
  const selfScore = leaderboard.find(p => p.username === username)?.score ?? 0;
  const duration = Math.max(1, totalTime ?? Math.max(remainingTime ?? 0, WHEEL_RUSH_DURATION_SEC));

  if (!puzzle) {
    const skin = classroom ? 'classroom' : 'arcade';
    return (
      <div className={LOADING[skin]}>
        {rush.loadTimedOut ? (
          <>
            <div className="font-neo-display text-center">{t('wheel.rush.loadFailed')}</div>
            <button type="button" onClick={onQuit} className={QUIT[skin]}>{t('wheel.rush.loadFailedQuit')}</button>
          </>
        ) : (
          <div className="animate-pulse font-neo-display">{t('wheel.rush.loading')}</div>
        )}
      </div>
    );
  }

  return (
    // A classroom keeps the arcade wheel on a dark island: its pieces are drawn for the navy board.
    <div data-testid="mp-word-wheel" data-edu-theme={classroom ? 'dark' : undefined} className={STAGE}>
      <WordWheelGame
        key={rush.epoch}
        puzzle={puzzle}
        duration={duration}
        language={language}
        lessonHud
        hideCompetitive
        hideModeCoach
        rivals={rivals}
        remainingTime={remainingTime}
        onValidateWord={rush.submitWord}
        pointsFor={rush.pointsFor}
        initialWords={rush.myWords}
        initialScore={selfScore}
        embedded={isDesktopCanvas}
        onEffect={noop}
        onComplete={noop}
        onExit={onQuit}
        liveSlot={(
          <MpWheelLiveStrip
            leaderboard={leaderboard}
            username={username}
            fogActive={fogActive}
            fogEndsAt={(rush.startedAt ?? 0) + WHEEL_RUSH_FOG_MS}
            lastFind={rush.lastFind}
            t={t}
          />
        )}
      />
      <div className="pointer-events-none absolute inset-0 z-40">
        {floatingReactions.map(r => (
          <FloatingReaction key={r.id} id={r.id} emoji={r.emoji} username={r.username} x={r.x} y={r.y} onComplete={dismissReaction} />
        ))}
      </div>
    </div>
  );
}

export default MpWordWheel;
