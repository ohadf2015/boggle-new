'use client';

import { memo, useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Socket } from 'socket.io-client';
import { GameLoadingFallback } from '@/components/ui/GameLoadingFallback';
import { useBlastMultiplayerBridge } from '@/components/blast/legacy/hooks/useBlastMultiplayerBridge';
import type { LetterGrid } from '@/shared/types/game';
import { BLAST_RESYNC_REQUEST } from '@/shared/utils/blastServerSync';
import { useTeacherPaused } from '@/hooks/useTeacherPause';

const BlastGame = dynamic(
  () => import('@/components/blast/legacy/BlastGame').then((m) => ({ default: m.BlastGame })),
  { ssr: false, loading: () => <GameLoadingFallback /> },
);

const noop = () => {};

/** Server replies that turn a submitted word down (no board ack follows them). */
const REJECTION_EVENTS = ['wordRejected', 'wordNotOnBoard', 'wordAlreadyFound', 'wordTooShort', 'wordBlockedByCooldown'] as const;

export interface MpBlastCanvasProps {
  grid: LetterGrid | null;
  username: string;
  socket: Socket | null;
  /** Round length. Any number keeps BlastStage in MP mode; the round HUD owns the live clock. */
  totalTime: number;
  onQuit: () => void;
  onWordWithComboType: (word: string, comboType: string | null, path?: Array<{ row: number; col: number }>) => void;
  onBoardCleared: () => void;
}

/**
 * Blast as the round frame's canvas, for host AND joiner (one path, pitfall
 * class 3). Memoized with no clock and no standings in its props, so a timer
 * tick or a leaderboard update never re-renders the blast board (perf rule 4):
 * the round HUD shows the clock, the roster shows the standings, and the
 * frame's floaters show the SERVER's points (`serverPointsOnly`).
 */
function MpBlastCanvasImpl({ grid, username, socket, totalTime, onQuit, onWordWithComboType, onBoardCleared }: MpBlastCanvasProps) {
  const bridge = useBlastMultiplayerBridge({ letterGrid: grid, gridSize: grid?.[0]?.length ?? 4 });
  const onDeadEnd = useCallback(() => socket?.emit('blastDeadEnd'), [socket]);
  // Loading-gate Retry when the server board never arrived: reuse the existing
  // state-resync path (same emit the timer-stall watchdog uses in
  // usePlayerPhase) — the server re-emits startGame with the current board.
  const onGridRetry = useCallback(() => socket?.emit('requestGameState'), [socket]);
  const onRequestBoard = useCallback(() => socket?.emit(BLAST_RESYNC_REQUEST), [socket]);
  const onRequestShuffle = useCallback(() => socket?.emit('blastDeadEnd', { shuffle: true }), [socket]);
  const paused = useTeacherPaused();
  const [serverRejections, setServerRejections] = useState(0);
  useEffect(() => {
    if (!socket) return;
    const bump = () => setServerRejections((n) => n + 1);
    REJECTION_EVENTS.forEach((ev) => socket.on(ev, bump));
    return () => { REJECTION_EVENTS.forEach((ev) => socket.off(ev, bump)); };
  }, [socket]);
  return (
    <BlastGame
      config={bridge.config}
      mode="multiplayer"
      remainingTime={totalTime}
      totalTime={totalTime}
      username={username}
      onGameEnd={noop}
      onMPDeadEnd={onDeadEnd}
      onMPBoardCleared={onBoardCleared}
      onQuit={onQuit}
      onWordWithComboType={onWordWithComboType}
      initialTileStates={bridge.initialTileStates}
      blastSeed={bridge.blastSeed}
      serverGrid={bridge.serverGrid}
      serverPointsOnly
      isDesktopCanvas
      onGridRetry={onGridRetry}
      onRequestBoard={onRequestBoard}
      onRequestShuffle={onRequestShuffle}
      paused={paused}
      serverRejections={serverRejections}
    />
  );
}

export const MpBlastCanvas = memo(MpBlastCanvasImpl);
MpBlastCanvas.displayName = 'MpBlastCanvas';
