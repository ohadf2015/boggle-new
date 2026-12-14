/**
 * useBlastGameEnd — game-end detection for BlastGame.
 * SP: moves run out, board clears, or dead end.
 * MP: server timer controls end, but a dead board still triggers locally (the
 * server swaps in a fresh one).
 *
 * A dead end plays a light send-off: the leftover tiles hop and pop away from
 * the centre out (see utils/blastBoardSweep), with a rising note per ring.
 */

import { useEffect, useRef, useState } from 'react';
import {
  BOARD_SWEEP_RING_MS,
  BOARD_SWEEP_TILE_MS,
  boardSweepRingCount,
  countLeftoverTiles,
  markBoardSweep,
} from '../utils/blastBoardSweep';
import type { BlastResultsData, BlastTileState, BlastTileType } from '../types';
import type { WaveConfig } from '../utils/blastWaveConfig';
import { getWavePassPct } from '../utils/blastWaveTheme';
import type { BlastGemCounts } from '../utils/blastGems';

/** SP: how long the "that's the board" banner stays after the last tile pops. */
export const FINALE_HOLD_MS = 450;

interface GameEndDeps {
  engine: {
    gameState: {
      isComplete: boolean;
      isDeadEnd: boolean;
      score: number;
      wordsFound: string[];
      tilesCleared: number;
      totalTiles: number;
      diamondsCollected?: number;
      tileTypeClears?: Partial<Record<BlastTileType, number>>;
      gemsByKind?: BlastGemCounts;
    };
    getResults: (maxCombo: number, wavesCompleted?: number, waveResults?: import('../types').WaveResult[], allObjectivesComplete?: boolean) => BlastResultsData;
    getLatestState: () => { tileStates: BlastTileState[][] };
    setTileStates: (fn: (prev: BlastTileState[][]) => BlastTileState[][]) => void;
  };
  isMultiplayer: boolean;
  gridSize: number;
  waveConfig?: WaveConfig;
  waveNumber?: number;
  objectives: { allObjectivesComplete: boolean };
  onGameEnd: (results: BlastResultsData) => void;
  /** MP only: called after the send-off — the server swaps in a fresh board (or ends a solo room). */
  onMPDeadEnd?: () => void;
  /** MP only: the shared board was fully cleared — fire a win-flavored local celebration before results. */
  onMPBoardCleared?: () => void;
  onWaveComplete?: (score: number, words: string[], clearPct: number, collected: { diamonds: number; bombs: number; gems?: BlastGemCounts }) => void;
  /** Fires when board is cleared and highlight phase should start (SP only). */
  onHighlightStart?: (finalScore: number) => void;
  /** When true, a dead-end state will NOT start the send-off — caller is showing a continue offer. */
  deferDeadEndFinale?: boolean;
  maxCombo: number;
  sounds: {
    /** Rising pentatonic note; one per ripple ring of the send-off. */
    playPathTone: (step: number) => void;
  };
  /** Highlight recorder for Blast Highlight Reel. Records game-end event before transitioning to highlight phase. */
  recorder?: import('@/lib/blast/highlightRecorder').HighlightRecorder;
}

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/**
 * Manages game-end detection with the light send-off on a dead board.
 * Uses refs for callbacks to avoid stale closures without re-triggering the effect.
 */
function waveCollected(gs: { diamondsCollected?: number; gemsByKind?: BlastGemCounts; tileTypeClears?: Partial<Record<BlastTileType, number>> }) {
  return { diamonds: gs.diamondsCollected ?? 0, bombs: gs.tileTypeClears?.bomb ?? 0, gems: gs.gemsByKind ?? {} };
}

export function useBlastGameEnd(deps: GameEndDeps) {
  const {
    engine, isMultiplayer, gridSize,
    objectives,
  } = deps;

  // Refs to avoid stale closures
  const depsRef = useRef(deps);
  useEffect(() => { depsRef.current = deps; }, [deps]);

  const finaleRunningRef = useRef(false);
  const [finaleActive, setFinaleActive] = useState(false);

  // IMPORTANT: Do NOT include `engine` in deps — the send-off mutates tileStates which would
  // recreate the engine object, cancel the async loop via cleanup, and restart it infinitely.
  useEffect(() => {
    const { onGameEnd, onWaveComplete, onHighlightStart, maxCombo, recorder } = depsRef.current;

    // Board cleared in MP: boards are per player and the server refreshes an exhausted
    // one on its own, so this only celebrates; the round ends on the timer.
    if (isMultiplayer && engine.gameState.isComplete) {
      depsRef.current.recorder?.recordEnd('cleared', engine.gameState.score);
      depsRef.current.onMPBoardCleared?.();
      return undefined;
    }

    // Board cleared — all tiles gone (SP only)
    if (!isMultiplayer && engine.gameState.isComplete) {
      const { score, wordsFound, tilesCleared, totalTiles } = engine.gameState;
      const clearPct = totalTiles > 0 ? Math.min(100, Math.round((tilesCleared / totalTiles) * 100)) : 0;

      // Record game-end event in highlight recorder before transitioning to highlight phase
      recorder?.recordEnd('cleared', score);

      // Full board clear always advances the wave — secondary objectives
      // (collect_type, word_length, score_target) affect stars, not progression.
      if (onWaveComplete) {
        const timer = setTimeout(() => onWaveComplete(score, wordsFound, clearPct, waveCollected(engine.gameState)), 2000);
        return () => clearTimeout(timer);
      }

      // Route through highlight phase if a callback is provided; otherwise fall back to direct game-end
      if (onHighlightStart) {
        const timer = setTimeout(() => onHighlightStart(score), 2000);
        return () => clearTimeout(timer);
      }

      const results = engine.getResults(maxCombo, undefined, undefined, objectives.allObjectivesComplete);
      const timer = setTimeout(() => onGameEnd(results), 2000);
      return () => clearTimeout(timer);
    }

    // Dead end — light send-off, then end (SP) or ask for a fresh board (MP).
    // If caller is offering a continue, defer until they decline or the revive clears isDeadEnd.
    if (engine.gameState.isDeadEnd && !depsRef.current.deferDeadEndFinale) {
      if (finaleRunningRef.current) return undefined;
      finaleRunningRef.current = true;
      setFinaleActive(true);

      // Record dead-end in highlight recorder (no highlight reel for losses)
      depsRef.current.recorder?.recordEnd('deadEnd', engine.gameState.score);

      let cancelled = false;

      (async () => {
        if (countLeftoverTiles(engine.getLatestState().tileStates) > 0) {
          // Leftovers keep isCleared=false: clear % and gems count only real blasts.
          engine.setTileStates(markBoardSweep);
          // One rising note per ripple ring, then let the outer ring finish popping.
          const rings = boardSweepRingCount(gridSize);
          for (let ring = 0; ring < rings; ring++) {
            if (cancelled) return;
            depsRef.current.sounds.playPathTone(ring + 2);
            if (ring < rings - 1) await wait(BOARD_SWEEP_RING_MS);
          }
          await wait(BOARD_SWEEP_TILE_MS);
        }

        if (cancelled) return;
        const latestDeps = depsRef.current;

        // MP: results come from the server. Ask for the next board straight away.
        if (isMultiplayer) {
          setFinaleActive(false);
          latestDeps.onMPDeadEnd?.();
          return;
        }

        await wait(FINALE_HOLD_MS);
        if (cancelled) return;
        setFinaleActive(false);

        const { score, wordsFound, totalTiles, tilesCleared } = engine.gameState;
        // clearPct reflects only what the player actually cleared through gameplay.
        const clearPct = totalTiles > 0 ? Math.min(100, Math.round((tilesCleared / totalTiles) * 100)) : 0;

        // Advance the wave if the primary board-clear objective (the wave's pass bar) is met.
        // Secondary objectives affect stars but don't block progression.
        if (latestDeps.onWaveComplete && clearPct >= getWavePassPct(latestDeps.waveNumber ?? 1)) {
          latestDeps.onWaveComplete(score, wordsFound, clearPct, waveCollected(engine.gameState));
        } else {
          const results = engine.getResults(
            latestDeps.maxCombo,
            undefined,
            undefined,
            objectives.allObjectivesComplete,
          );
          latestDeps.onGameEnd(results);
        }
      })();

      return () => {
        cancelled = true;
        // A fresh board (MP) or a revive clears isDeadEnd mid-send-off: the next dead end must run again.
        finaleRunningRef.current = false;
        setFinaleActive(false);
      };
    }

    return undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- engine excluded: the send-off mutates tileStates
  }, [
    engine.gameState.isComplete,
    engine.gameState.isDeadEnd,
    deps.deferDeadEndFinale,
    objectives.allObjectivesComplete,
    isMultiplayer,
    gridSize,
  ]);

  return { finaleActive };
}
