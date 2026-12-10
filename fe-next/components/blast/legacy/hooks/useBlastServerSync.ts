import { useCallback, useEffect, useRef } from 'react';
import {
  INITIAL_BLAST_SYNC,
  noteBlastResyncRequested,
  noteBlastSubmit,
  receiveBlastBoard,
  BLAST_REGEN_CLEARED_BY,
} from '@/shared/utils/blastServerSync';

export const BLAST_RESYNC_AFTER_MS = 1500;
const SHUFFLE_ASKS_MAX = 5;

/**
 * Gates server board snapshots in live MP Blast and heals a board the server
 * never acked: any word left without an ack (rejected while paused, not on
 * the server's board, rate-limited, dropped) triggers one board request.
 */
export function useBlastServerSync({
  enabled,
  username,
  onRequestBoard,
  onRequestShuffle,
}: {
  enabled: boolean;
  username: string | undefined;
  onRequestBoard?: () => void;
  onRequestShuffle?: () => void;
}) {
  const stateRef = useRef(INITIAL_BLAST_SYNC);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestRef = useRef(onRequestBoard);
  useEffect(() => { requestRef.current = onRequestBoard; }, [onRequestBoard]);

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const arm = useCallback(() => {
    clearTimer();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (stateRef.current.pending === 0 || !requestRef.current) return;
      stateRef.current = noteBlastResyncRequested(stateRef.current);
      requestRef.current();
      arm();
    }, BLAST_RESYNC_AFTER_MS);
  }, []);

  const shuffleRef = useRef(onRequestShuffle);
  useEffect(() => { shuffleRef.current = onRequestShuffle; }, [onRequestShuffle]);
  const shuffleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shuffleAsksRef = useRef(0);
  const clearShuffle = () => {
    if (shuffleTimerRef.current) clearTimeout(shuffleTimerRef.current);
    shuffleTimerRef.current = null;
    shuffleAsksRef.current = 0;
  };

  // The server answers a Shuffle it skips (rate limit, refresh window, lock) with nothing new, so keep asking until a fresh board lands.
  const askShuffle = useCallback(() => {
    shuffleAsksRef.current += 1;
    shuffleRef.current?.();
    shuffleTimerRef.current = setTimeout(() => {
      shuffleTimerRef.current = null;
      if (shuffleAsksRef.current < SHUFFLE_ASKS_MAX) askShuffle();
      else shuffleAsksRef.current = 0;
    }, BLAST_RESYNC_AFTER_MS);
  }, []);

  const requestShuffle = useCallback(() => {
    if (shuffleTimerRef.current) return;
    askShuffle();
  }, [askShuffle]);

  useEffect(() => () => { clearTimer(); clearShuffle(); }, []);

  const noteSubmit = useCallback(() => {
    if (!enabled) return;
    stateRef.current = noteBlastSubmit(stateRef.current);
    arm();
  }, [enabled, arm]);

  const receive = useCallback((clearedBy: string): boolean => {
    if (!enabled) return true;
    if (clearedBy === BLAST_REGEN_CLEARED_BY || clearedBy === '__server_reconnect__') clearShuffle();
    const { apply, state } = receiveBlastBoard(stateRef.current, clearedBy, username);
    stateRef.current = state;
    if (state.pending === 0) clearTimer();
    else arm();
    return apply;
  }, [enabled, username, arm]);

  const isSettled = useCallback(() => !enabled || stateRef.current.pending === 0, [enabled]);

  return { noteSubmit, receive, isSettled, requestShuffle };
}
