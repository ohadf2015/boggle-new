import { useCallback, useEffect, useRef } from 'react';
import {
  INITIAL_BLAST_SYNC,
  noteBlastResyncRequested,
  noteBlastSubmit,
  receiveBlastBoard,
  BLAST_REGEN_CLEARED_BY,
} from '@/shared/utils/blastServerSync';

export const BLAST_RESYNC_AFTER_MS = 1500;
const SHUFFLE_QUICK_ASKS = 5;
const SHUFFLE_SLOW_ASK_MS = 5000;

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
  shuffleWanted = false,
}: {
  enabled: boolean;
  username: string | undefined;
  onRequestBoard?: () => void;
  onRequestShuffle?: () => void;
  /** The board is stuck and the round is live; the shuffle loop runs only while this holds. */
  shuffleWanted?: boolean;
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

  const wantedRef = useRef(shuffleWanted);
  useEffect(() => {
    wantedRef.current = shuffleWanted;
    if (!shuffleWanted) clearShuffle();
  }, [shuffleWanted]);

  // A skipped Shuffle (rate limit, refresh window, refused, dropped) brings no board, so keep asking until one lands.
  const askShuffle = useCallback(() => {
    shuffleAsksRef.current += 1;
    shuffleRef.current?.();
    const delay = shuffleAsksRef.current < SHUFFLE_QUICK_ASKS ? BLAST_RESYNC_AFTER_MS : SHUFFLE_SLOW_ASK_MS;
    shuffleTimerRef.current = setTimeout(() => {
      shuffleTimerRef.current = null;
      if (wantedRef.current) askShuffle();
      else shuffleAsksRef.current = 0;
    }, delay);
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
    if (clearedBy === BLAST_REGEN_CLEARED_BY) clearShuffle();
    const { apply, state } = receiveBlastBoard(stateRef.current, clearedBy, username);
    stateRef.current = state;
    if (state.pending === 0) clearTimer();
    else arm();
    return apply;
  }, [enabled, username, arm]);

  const isSettled = useCallback(() => !enabled || stateRef.current.pending === 0, [enabled]);

  /** A word was turned down: ask for the board now instead of waiting out the timer. */
  const requestBoardNow = useCallback(() => {
    if (!enabled || stateRef.current.pending === 0 || !requestRef.current) return;
    stateRef.current = noteBlastResyncRequested(stateRef.current);
    requestRef.current();
    arm();
  }, [enabled, arm]);

  return { noteSubmit, receive, isSettled, requestShuffle, requestBoardNow };
}
