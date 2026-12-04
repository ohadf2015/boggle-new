'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ArcadeGameId } from '@/lib/holidays/arcade/games';
import type { BoardPayload, BoardScope } from '@/lib/holidays/arcade/board';
import { holidayQs, holidayQuery } from '@/lib/holidays/holidayClient';

export type BoardState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: BoardPayload };

export async function fetchArcadeBoard(game: ArcadeGameId, scope: BoardScope): Promise<BoardPayload> {
  const q = holidayQuery();
  if (!q) throw new Error('no holiday');
  const res = await fetch(`/api/holiday/arcade/leaderboard?${holidayQs(q)}&game=${game}&scope=${scope}`, { credentials: 'include', cache: 'no-store' });
  if (!res.ok) throw new Error(`leaderboard ${res.status}`);
  return (await res.json()) as BoardPayload;
}

/** Loads one game's board; `version` reloads it (after a round settles, or on retry). */
export function useArcadeBoard(game: ArcadeGameId, scope: BoardScope, enabled = true, version = 0, viewer?: string) {
  const [state, setState] = useState<BoardState>({ status: 'loading' });
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    setState({ status: 'loading' });
    fetchArcadeBoard(game, scope)
      .then((data) => live && setState({ status: 'ready', data }))
      .catch(() => live && setState({ status: 'error' }));
    return () => {
      live = false;
    };
  }, [game, scope, enabled, version, retry, viewer]);
  const reload = useCallback(() => setRetry((n) => n + 1), []);
  return { state, reload };
}
