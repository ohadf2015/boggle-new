'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { normalizeHebrewLetter } from '@/shared/utils/wordNormalization';
import { noticeFromCode } from '@/lib/wordVerdict/wordVerdict';

export interface WheelRushPuzzle {
  centerLetter: string;
  outerLetters: string[];
  allLetters: string[];
}

/** Another player's find, without the word: parallel discovery keeps words open, so naming it would hand out points. */
export interface WheelRushFind {
  id: number;
  by: string;
  length: number;
  firstFinder: boolean;
}

interface InitPayload {
  puzzle: WheelRushPuzzle;
  startedAt?: number;
  foundWords?: Record<string, string[]>;
  myWords?: string[];
}

interface ResultPayload {
  word: string;
  accepted: boolean;
  score?: number;
  error?: string;
}

interface FoundPayload {
  word: string;
  by: string;
  firstFinder?: boolean;
}

/** A word's verdict that never comes back (dropped packet, server restart) settles as "could not check". */
export const WHEEL_RESULT_TIMEOUT_MS = 6000;
const RETRY_MS = 4000;
const LOAD_TIMEOUT_MS = 9000;

/** The server collapses Hebrew final letters; match results on the same form. */
const wordKey = (word: string) => [...word.toUpperCase()].map(normalizeHebrewLetter).join('');
const samePuzzle = (a: WheelRushPuzzle | null, b: WheelRushPuzzle) =>
  !!a && a.centerLetter === b.centerLetter && a.allLetters.join('') === b.allLetters.join('');

interface Pending { resolve: (ok: boolean | null) => void; timer: ReturnType<typeof setTimeout> }

/**
 * Socket wiring for MP Word Wheel (wheel-rush): loads the round (with retry and reconnect), turns each
 * submitted word into a promise settled by its `wheelWordResult`, keeps this player's server-confirmed
 * words and points, and reports other players' finds. `epoch` bumps only when a snapshot brings state
 * the client did not have (a new round, or words it missed), so the wheel remounts only then.
 */
export function useWheelRushSocket({ socket, username }: { socket: Socket | null; username: string }) {
  const [puzzle, setPuzzle] = useState<WheelRushPuzzle | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [myWords, setMyWords] = useState<string[]>([]);
  const [epoch, setEpoch] = useState(0);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [lastFind, setLastFind] = useState<WheelRushFind | null>(null);

  const usernameRef = useRef(username);
  useEffect(() => { usernameRef.current = username; }, [username]);
  const puzzleRef = useRef<WheelRushPuzzle | null>(null);
  const wordsRef = useRef<string[]>([]);
  const pointsRef = useRef(new Map<string, number>());
  const pendingRef = useRef(new Map<string, Pending>());
  const findIdRef = useRef(0);

  const settle = useCallback((key: string, ok: boolean | null) => {
    const p = pendingRef.current.get(key);
    if (!p) return;
    clearTimeout(p.timer);
    pendingRef.current.delete(key);
    p.resolve(ok);
  }, []);
  const settleAll = useCallback(() => {
    for (const key of [...pendingRef.current.keys()]) settle(key, null);
  }, [settle]);

  const commitWords = useCallback((words: string[]) => {
    wordsRef.current = words;
    setMyWords(words);
  }, []);

  useEffect(() => {
    if (!socket) return undefined;

    const onInit = (data: InitPayload) => {
      if (!data?.puzzle) return;
      const snapshot = (data.myWords ?? data.foundWords?.[usernameRef.current] ?? []).map(w => w.toUpperCase());
      setLoadTimedOut(false);
      setStartedAt(data.startedAt ?? Date.now());
      if (!samePuzzle(puzzleRef.current, data.puzzle)) {
        puzzleRef.current = data.puzzle;
        setPuzzle(data.puzzle);
        pointsRef.current.clear();
        commitWords([...new Set(snapshot)]);
        setEpoch(e => e + 1);
        return;
      }
      const known = new Set(wordsRef.current.map(wordKey));
      const missed = snapshot.filter(w => !known.has(wordKey(w)));
      if (missed.length === 0) return;
      commitWords([...wordsRef.current, ...new Set(missed)]);
      setEpoch(e => e + 1);
    };

    const onResult = (data: ResultPayload) => {
      if (!data?.word) return;
      const key = wordKey(data.word);
      if (!data.accepted) {
        settle(key, noticeFromCode(data.error) ? null : false);
        return;
      }
      if (typeof data.score === 'number') pointsRef.current.set(key, data.score);
      const listed = wordsRef.current.some(w => wordKey(w) === key);
      if (!listed) commitWords([...wordsRef.current, data.word.toUpperCase()]);
      // An accept with nobody waiting (its wait already timed out) is still credited: resync the wheel.
      if (!pendingRef.current.has(key) && !listed) setEpoch(e => e + 1);
      settle(key, true);
    };

    const onFound = (data: FoundPayload) => {
      if (!data?.by || data.by === usernameRef.current) return;
      findIdRef.current += 1;
      setLastFind({ id: findIdRef.current, by: data.by, length: [...(data.word ?? '')].length, firstFinder: !!data.firstFinder });
    };

    const request = () => socket.emit('requestWheelRushState');
    socket.on('wheelRushInit', onInit);
    socket.on('wheelWordResult', onResult);
    socket.on('wheelWordFound', onFound);
    socket.on('rateLimited', settleAll);
    socket.on('connect', request);
    request();
    // The server no-ops a request it cannot serve yet (puzzle generation race): ask once more, then say so.
    const retry = setTimeout(() => { if (!puzzleRef.current) request(); }, RETRY_MS);
    const giveUp = setTimeout(() => { if (!puzzleRef.current) setLoadTimedOut(true); }, LOAD_TIMEOUT_MS);

    return () => {
      socket.off('wheelRushInit', onInit);
      socket.off('wheelWordResult', onResult);
      socket.off('wheelWordFound', onFound);
      socket.off('rateLimited', settleAll);
      socket.off('connect', request);
      clearTimeout(retry);
      clearTimeout(giveUp);
      settleAll();
    };
  }, [socket, settle, settleAll, commitWords]);

  const submitWord = useCallback((word: string): Promise<boolean | null> => {
    if (!socket) return Promise.resolve(null);
    const key = wordKey(word);
    settle(key, null);
    return new Promise((resolve) => {
      const timer = setTimeout(() => settle(key, null), WHEEL_RESULT_TIMEOUT_MS);
      pendingRef.current.set(key, { resolve, timer });
      socket.emit('submitWheelWord', { word });
    });
  }, [socket, settle]);

  const pointsFor = useCallback((word: string) => pointsRef.current.get(wordKey(word)), []);

  return { puzzle, startedAt, myWords, epoch, loadTimedOut, lastFind, submitWord, pointsFor };
}
