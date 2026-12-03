'use client';

import { useEffect, useRef, useState } from 'react';
import { defeatAdvice, scoreRun, type RunScore } from '@/shared/td/score';
import type { Phase, TdState } from '@/shared/td/types';
import { localBoard, type AddResult, type ScoreBoard } from './tdBoard';

/** How long the castle's fall or the victory fireworks play before the results card covers them. */
export const OUTCOME_DELAY_MS = { lost: 2600, won: 2200 } as const;

export interface TdResult {
  score: RunScore;
  board: AddResult;
  advice: ReturnType<typeof defeatAdvice> | null;
}

/** Scores the run once when it ends, saves it to the board, and reveals it after the outcome animation. */
export function useTdResult(game: { current: TdState }, phase: Phase, run: number, board?: ScoreBoard) {
  const [result, setResult] = useState<TdResult | null>(null);
  const scored = useRef(-1);
  const boardRef = useRef(board);

  useEffect(() => {
    setResult(null);
  }, [run]);

  const pending = useRef<{ run: number; value: TdResult } | null>(null);
  useEffect(() => {
    if (phase !== 'won' && phase !== 'lost') return undefined;
    if (scored.current !== run) {
      scored.current = run;
      const s = game.current;
      const score = scoreRun(s);
      boardRef.current ??= localBoard();
      const saved = boardRef.current.add({ score: score.total, tier: score.tier, wave: s.wave, waves: s.plan.length, won: score.won, difficulty: s.difficulty, at: Date.now() });
      pending.current = { run, value: { score, board: saved, advice: phase === 'lost' ? defeatAdvice(s) : null } };
    }
    const next = pending.current;
    if (!next || next.run !== run) return undefined;
    const timer = window.setTimeout(() => setResult(next.value), OUTCOME_DELAY_MS[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, run, game]);

  return result;
}
