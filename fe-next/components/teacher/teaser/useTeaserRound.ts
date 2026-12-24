'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { trackGrowthEvent } from '@/utils/growthTracking';
import { landingDemoBoard } from '@/lib/education/landingDemoBoards';
import { TEASER_CLASSMATES, TEASER_ROUND_SECONDS, nextTeaserPath, teaserRanking, teaserWordAt, teaserWordCanGrow } from '@/lib/education/teaserRound';

export type TeaserPhase = 'lobby' | 'countdown' | 'playing' | 'done';

const JOIN_STEP_MS = 650;
const COUNT_STEP_MS = 700;
const TICK_MS = 250;

/** Everything that changes during the sample round. The board, the class and the podium only draw it. */
export function useTeaserRound(language: string, still: boolean) {
  const { targets } = landingDemoBoard(language);
  const [phase, setPhase] = useState<TeaserPhase>('lobby');
  const [joined, setJoined] = useState(0);
  const [count, setCount] = useState(3);
  const [elapsed, setElapsed] = useState(0);
  const [path, paintPath] = useState<number[]>([]);
  // Drag events can arrive faster than renders, so the live path is read from the ref.
  const livePath = useRef<number[]>([]);
  const setPath = useCallback((next: number[]) => {
    livePath.current = next;
    paintPath(next);
  }, []);
  const [found, setFound] = useState<string[]>([]);
  const startedAt = useRef(0);
  const everyone = TEASER_CLASSMATES.length;
  const inRoom = still ? everyone : joined;

  useEffect(() => {
    if (phase !== 'lobby' || still || joined >= everyone) return;
    const id = window.setTimeout(() => setJoined((n) => n + 1), JOIN_STEP_MS);
    return () => window.clearTimeout(id);
  }, [phase, still, joined, everyone]);

  const begin = useCallback(() => {
    startedAt.current = Date.now();
    setElapsed(0);
    setPhase('playing');
  }, []);

  const start = useCallback(() => {
    setJoined(everyone);
    setFound([]);
    setPath([]);
    setElapsed(0);
    setCount(3);
    trackGrowthEvent('teacher_teaser_round_started', { language });
    if (still) begin();
    else setPhase('countdown');
  }, [begin, everyone, language, setPath, still]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    const id = window.setTimeout(() => (count > 1 ? setCount(count - 1) : begin()), COUNT_STEP_MS);
    return () => window.clearTimeout(id);
  }, [phase, count, begin]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsed(Math.min(TEASER_ROUND_SECONDS, (Date.now() - startedAt.current) / 1000));
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [phase]);

  const over = phase === 'playing' && (elapsed >= TEASER_ROUND_SECONDS || found.length === targets.length);
  useEffect(() => {
    if (!over) return;
    const id = window.setTimeout(() => {
      setPath([]);
      setPhase('done');
      trackGrowthEvent('teacher_teaser_round_completed', {
        language,
        wordCount: found.length,
        won: teaserRanking(TEASER_ROUND_SECONDS, found)[0].id === 'you',
      });
    }, still ? 0 : 450);
    return () => window.clearTimeout(id);
  }, [over, still, language, found, setPath]);

  const take = useCallback((word: string) => {
    setFound((prev) => (prev.includes(word) ? prev : [...prev, word]));
    setPath([]);
  }, [setPath]);

  /** One tile touched. While dragging, a word that can still grow waits for the finger to lift. */
  const touch = useCallback((i: number, dragging: boolean) => {
    if (phase !== 'playing' || over) return;
    const next = nextTeaserPath(livePath.current, i);
    const word = teaserWordAt(language, next, found);
    if (word && !(dragging && teaserWordCanGrow(language, word, found))) take(word);
    else setPath(next);
  }, [phase, over, language, found, take, setPath]);

  const lift = useCallback(() => {
    const word = teaserWordAt(language, livePath.current, found);
    if (word) take(word);
    else setPath([]);
  }, [language, found, take, setPath]);

  return {
    phase, joined: inRoom, count, path, found, targets, start, touch, lift,
    secondsLeft: Math.max(0, Math.ceil(TEASER_ROUND_SECONDS - elapsed)),
    ranking: teaserRanking(phase === 'done' ? TEASER_ROUND_SECONDS : elapsed, found),
  };
}
