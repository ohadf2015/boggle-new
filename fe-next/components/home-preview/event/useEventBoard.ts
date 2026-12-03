'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MergedLeaderboardEntry } from '@/lib/daily/mergeDailyLeaderboard';
import { getGuestFingerprint } from '@/utils/dailyChallenge/guestPlayer';
import { getWithAuth } from '@/utils/authFetch';
import { boardPeek, type BoardPeek } from './boardPeek';

export type EventBoardState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; board: BoardPeek };

const FETCH_LIMIT = 100;

/**
 * Today's merged daily board (every mode, every language): the same server
 * endpoint the hub's board reads, so names arrive already masked. A failed
 * read is an error with a retry, never an empty board.
 */
export function useEventBoard(day: string | null): EventBoardState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ status: 'loading' } | { status: 'error' } | { status: 'ready'; board: BoardPeek }>({ status: 'loading' });
  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!day) return undefined;
    let live = true;
    void (async () => {
      try {
        const fp = await getGuestFingerprint().catch(() => '');
        const res = await getWithAuth(`/api/daily/leaderboard?date=${day}&lang=all&rivals=1&cached=1&limit=${FETCH_LIMIT}${fp ? `&fp=${encodeURIComponent(fp)}` : ''}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`board ${res.status}`);
        const body = (await res.json()) as { data?: MergedLeaderboardEntry[]; total?: number; rivals?: { passedBy?: { name: string }[] } };
        if (!Array.isArray(body.data)) throw new Error('board shape');
        if (live) setState({ status: 'ready', board: boardPeek(body.data, typeof body.total === 'number' ? body.total : 0, Array.isArray(body.rivals?.passedBy) ? body.rivals.passedBy : []) });
      } catch {
        if (live) setState({ status: 'error' });
      }
    })();
    return () => {
      live = false;
    };
  }, [day, attempt]);

  return state.status === 'error' ? { status: 'error', retry } : state;
}
