import { useEffect, useRef } from 'react';
import { useGameStore } from '@/hooks/gameState';
import type { GameStore } from '@/hooks/gameState';

type BoardUpdate = NonNullable<GameStore['blastBoardUpdate']>;

/**
 * Hands EVERY server Blast board (ack, resync, regen, reconnect) to `onBoard`,
 * one call per snapshot. Reading `blastBoardUpdate` in a render effect let two
 * snapshots that landed before one render collapse into the last one — the
 * sync gate then missed an ack and kept the board diverged until the next
 * resync. A store subscription fires on every set, so nothing is dropped.
 */
export function useServerBoardFeed(enabled: boolean, onBoard: (update: BoardUpdate) => void): void {
  const onBoardRef = useRef(onBoard);
  useEffect(() => { onBoardRef.current = onBoard; }, [onBoard]);

  useEffect(() => {
    if (!enabled) return;
    const take = (update: GameStore['blastBoardUpdate']) => {
      if (!update) return;
      useGameStore.getState().setBlastBoardUpdate(null);
      onBoardRef.current(update);
    };
    take(useGameStore.getState().blastBoardUpdate);
    return useGameStore.subscribe((state, prev) => {
      if (state.blastBoardUpdate !== prev.blastBoardUpdate) take(state.blastBoardUpdate);
    });
  }, [enabled]);
}
