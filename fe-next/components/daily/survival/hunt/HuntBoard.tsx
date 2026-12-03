'use client';

import React, { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useBoardSelection } from '@/components/board/useBoardSelection';
import { keyOf, type CellRef } from '@/components/board/selectionPath';
import type { LetterGrid } from '@/types';
import { useLargeLetters } from '@/contexts/AccessibilityContext';
import { useSoundEffects } from '@/contexts/SoundEffectsContext';
import { cellCentre, trailPath, CELL_UNIT } from './huntTrail';
import type { HuntCell, HuntPhase, HuntVerdict } from './huntStage';
import styles from './HuntBoard.module.css';

type TFn = (key: string, fallbackOrParams?: string | Record<string, string | number>) => string;

export interface HuntBoardProps {
  grid: LetterGrid;
  interactive: boolean;
  eliminatedLetters: Set<string>;
  onWordSubmit: (word: string) => void;
  onWordChange?: (word: string, count: number) => void;
  onLive: (word: string) => void;
  onRelease: (word: string, path: HuntCell[]) => void;
  /** A tapped selection too short for the engine to submit, left idle. */
  onTooShort?: (word: string) => void;
  phase: HuntPhase;
  verdict: HuntVerdict | null;
  heldPath: HuntCell[];
  /** A word to trace, lit while the board is idle (first games, when the player is stuck). */
  guidePath?: HuntCell[];
  calm: boolean;
  size?: 'phone' | 'desktop';
  /** Game over: the tiles turn over in a wave (win) or sink (loss) behind the finish stamp. */
  outcome?: 'win' | 'loss' | null;
  t: TFn;
}

export const HUNT_IDLE_SUBMIT_MS = 2000;
/** How long the tiles take to drop onto the tray when a board first appears. */
export const HUNT_BOARD_ENTER_MS = 1100;

const cellStyle = (idx: number | undefined, r: number, c: number) =>
  ({ '--i': idx ?? 0, '--w': r + c, '--tilt': `${(r + c) % 2 ? 3 : -3}deg` }) as React.CSSProperties;

const SPARKS = [0, 1, 2, 3, 4, 5, 6, 7];

/** Centre of a word on the board, in cells. */
export function pathCentre(path: HuntCell[]): { row: number; col: number } | null {
  if (!path.length) return null;
  const row = path.reduce((n, c) => n + c.row, 0) / path.length;
  const col = path.reduce((n, c) => n + c.col, 0) / path.length;
  return { row, col };
}

const key = (c: HuntCell) => `${c.row},${c.col}`;

export function lengthTier(n: number): 1 | 2 | 3 {
  if (n >= 7) return 3;
  if (n >= 5) return 2;
  return 1;
}

function useCanHover() {
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return canHover;
}

/**
 * The live selection is painted onto these tiles by the shared board engine (the quick game's
 * mechanism), so a drag renders nothing in React. React only draws the released path while it
 * waits for, and then shows, its verdict.
 */
export function HuntBoard({
  grid,
  interactive,
  eliminatedLetters,
  onWordSubmit,
  onWordChange,
  onLive,
  onRelease,
  onTooShort,
  phase,
  verdict,
  heldPath,
  guidePath,
  calm,
  size = 'phone',
  outcome = null,
  t,
}: HuntBoardProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const strayTimer = useRef(0);
  const canHover = useCanHover();
  const largeLetters = useLargeLetters();
  const { playTileSelectSound } = useSoundEffects();
  const [hasLive, setHasLive] = useState(false);
  const [clickHint, setClickHint] = useState(false);
  // The tiles drop in once, when the board first shows.
  const [entering, setEntering] = useState(!calm);
  useEffect(() => {
    if (!entering) return undefined;
    const timer = window.setTimeout(() => setEntering(false), HUNT_BOARD_ENTER_MS);
    return () => window.clearTimeout(timer);
  }, [entering]);

  const selection = useBoardSelection(wrapRef, {
    interactive,
    autoSubmitIdleMs: HUNT_IDLE_SUBMIT_MS,
    // A phone tap builds a word letter by letter, like a desktop click, instead of
    // flashing and vanishing: a dropped tap read as a board that ignores you.
    tapToSpell: true,
    onStep: () => playTileSelectSound?.(),
    onPathChange: (path: CellRef[]) => {
      trayRef.current?.setAttribute('data-live-tier', String(lengthTier(path.length)));
      const clicking = selection.current?.getMode() === 'click';
      setHasLive(path.length > 0);
      setClickHint(clicking && path.length >= 2);
      // The shared engine only auto-submits at 3+ letters, so a 1-2 tile click would linger forever.
      window.clearTimeout(strayTimer.current);
      if (path.length > 0 && path.length < 3) {
        strayTimer.current = window.setTimeout(() => {
          if (selection.current?.getMode() !== 'click') return;
          const stray = selection.current.getPath();
          const strayWord = stray.map((c) => c.letter).join('');
          if (onTooShort && strayWord) {
            onRelease(strayWord, stray.map((c) => ({ row: c.row, col: c.col })));
            onTooShort(strayWord);
          }
          selection.current.setPath([]);
        }, HUNT_IDLE_SUBMIT_MS);
      }
      const word = path.map((c) => c.letter).join('');
      // The whole game screen listens to these; keep them out of the frame that paints the tile.
      startTransition(() => {
        onWordChange?.(word, path.length);
        onLive(word);
      });
    },
    onSubmit: (path) => {
      const submitted = path.map((c) => c.letter).join('');
      onRelease(submitted, path.map((c) => ({ row: c.row, col: c.col })));
      onWordSubmit(submitted);
    },
  });

  useEffect(() => () => window.clearTimeout(strayTimer.current), []);

  useEffect(() => {
    if (!interactive && selection.current?.getPath().length) selection.current.setPath([]);
  }, [interactive, selection]);

  const holding = (phase === 'pending' || phase === 'verdict') && !hasLive;
  const guiding = !holding && !hasLive && phase === 'idle' && !!guidePath?.length;
  const shown: HuntCell[] = useMemo(
    () => (holding ? heldPath : guiding && guidePath ? guidePath : []),
    [holding, heldPath, guiding, guidePath],
  );

  const cols = grid[0]?.length ?? 0;
  const rows = grid.length;

  const cellLabels = useMemo(
    () => grid.map((row, r) => row.map((letter, c) => t('game.grid.cellLabel', { row: r + 1, col: c + 1, letter: String(letter) }))),
    [grid, t],
  );

  // Value keys, not identities: an equal new Set must not rebuild every tile.
  const heldKey = shown.map(key).join(' ');
  const eliminatedKey = [...eliminatedLetters].sort().join('\n');
  const { tiles, glyphs } = useMemo(() => {
    const gone = new Set(eliminatedKey.split('\n'));
    const isGone = (letter: string) => gone.has(String(letter).toUpperCase());
    return {
      tiles: grid.map((row, r) =>
        row.map((letter, c) => (
          <div
            key={`${r},${c}`}
            role="gridcell"
            aria-label={cellLabels[r]?.[c] ?? String(letter)}
            data-tile=""
            data-key={keyOf(r, c)}
            data-row={r}
            data-col={c}
            data-letter={letter}
            data-eliminated={isGone(letter) ? 'true' : undefined}
            className={styles.tile}
            style={cellStyle(undefined, r, c)}
          >
            <span className={styles.face}>
              <span className={styles.glint} />
            </span>
          </div>
        )),
      ),
      glyphs: grid.map((row, r) =>
        row.map((letter, c) => (
          <span
            key={`${r},${c}`}
            data-gk={keyOf(r, c)}
            className={styles.glyph}
            data-eliminated={isGone(letter) ? 'true' : undefined}
            style={cellStyle(undefined, r, c)}
          >
            <span className={styles.ch}>{letter}</span>
          </span>
        )),
      ),
    };
  }, [grid, cellLabels, eliminatedKey]);

  // The held path is painted onto the existing tiles, like the live drag: a release then re-renders
  // two attributes per path tile instead of rebuilding every tile and glyph inside the pointerup.
  // A found word sends a wave across the board from where it sits: each tile knows how far it is.
  useLayoutEffect(() => {
    const tray = trayRef.current;
    const centre = pathCentre(heldKey.split(' ').filter(Boolean).map((k) => {
      const [r, c] = k.split(',');
      return { row: Number(r), col: Number(c) };
    }));
    if (!tray || !centre) return undefined;
    tray.style.setProperty('--cx', `${((centre.col + 0.5) / Math.max(cols, 1)) * 100}%`);
    tray.style.setProperty('--cy', `${((centre.row + 0.5) / Math.max(rows, 1)) * 100}%`);
    for (const el of tray.querySelectorAll<HTMLElement>('[data-tile], [data-gk]')) {
      const [r, c] = (el.dataset.key ?? el.dataset.gk ?? '').split(/[^0-9]+/).filter(Boolean).map(Number);
      if (r === undefined || c === undefined) continue;
      el.style.setProperty('--d', String(Math.round(Math.hypot(r - centre.row, c - centre.col) * 10) / 10));
    }
    return undefined;
  }, [heldKey, cols, rows, tiles]);

  useLayoutEffect(() => {
    const tray = trayRef.current;
    if (!tray) return undefined;
    const lit: HTMLElement[] = [];
    heldKey.split(' ').filter(Boolean).forEach((k, i) => {
      const [r, c] = k.split(',');
      const gk = keyOf(Number(r), Number(c));
      for (const el of tray.querySelectorAll<HTMLElement>(`[data-key="${gk}"][data-tile], [data-gk="${gk}"]`)) {
        el.dataset.state = 'held';
        el.style.setProperty('--i', String(i));
        lit.push(el);
      }
    });
    return () => {
      for (const el of lit) {
        delete el.dataset.state;
        el.style.setProperty('--i', '0');
      }
    };
  }, [heldKey, tiles]);

  return (
    <div ref={wrapRef} className={styles.wrap} data-size={size} data-calm={calm ? 'true' : 'false'} data-large={largeLetters ? 'true' : undefined}>
      <div
        ref={trayRef}
        role="grid"
        aria-label={t('wordHunt.survival.stage.boardLabel')}
        dir="ltr"
        tabIndex={interactive ? 0 : -1}
        data-phase={phase}
        data-verdict={holding && verdict ? verdict : undefined}
        data-tier={lengthTier(shown.length)}
        data-enter={entering && !calm ? 'true' : undefined}
        data-outcome={outcome ?? undefined}
        onContextMenu={(e) => e.preventDefault()}
        className={styles.tray}
        style={{ '--cols': cols, '--rows': rows } as React.CSSProperties}
      >
        {tiles}
        <svg data-board-trail="" className={styles.liveTrail} aria-hidden="true">
          <polyline data-trail="ink" />
          <polyline data-tail="ink" />
          <polyline data-trail="core" />
          <polyline data-tail="core" />
          <polyline data-trail="shine" />
          <circle data-finger="" data-off="" r="0" />
        </svg>
        <div className={styles.layer} aria-hidden="true">
          {!calm && (
            <span className={styles.shock}>
              {SPARKS.map((i) => (
                <span key={i} className={styles.spark} style={{ '--a': `${i * 45}deg` } as React.CSSProperties} />
              ))}
            </span>
          )}
          {shown.length > 0 && (
            <svg
              aria-hidden="true"
              data-testid="hunt-trail"
              data-kind={guiding ? 'guide' : 'held'}
              className={styles.trail}
              viewBox={`0 0 ${cols * CELL_UNIT} ${rows * CELL_UNIT}`}
            >
              <path className={styles.ribbonEdge} d={trailPath(shown)} />
              <path className={styles.ribbon} d={trailPath(shown)} />
              <path className={styles.stitch} d={trailPath(shown)} />
              <circle className={styles.cap} cx={cellCentre(shown[0]).x} cy={cellCentre(shown[0]).y} r={17} />
            </svg>
          )}
        </div>
        <div className={styles.glyphs} aria-hidden="true">
          {glyphs}
        </div>
      </div>
      {interactive && clickHint && (
        <div data-testid="grid-doubleclick-submit-hint" role="status" aria-live="polite" className={styles.submitHint}>
          {canHover
            ? t('game.doubleClickToSubmit', 'Double-click last letter to submit')
            : t('game.tapAgainToSubmit', 'Tap the last letter again to submit')}
        </div>
      )}
    </div>
  );
}

export default HuntBoard;
