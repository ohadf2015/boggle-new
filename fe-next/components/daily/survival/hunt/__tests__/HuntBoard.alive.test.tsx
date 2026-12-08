import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HuntBoard, HUNT_BOARD_ENTER_MS, pathCentre } from '../HuntBoard';
import type { LetterGrid } from '@/types';

vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => new Proxy({}, { get: () => vi.fn() }),
}));

const css = readFileSync(join(__dirname, '..', 'HuntBoard.module.css'), 'utf8');

const grid = [
  ['S', 'F', 'R', 'K'],
  ['F', 'E', 'V', 'S'],
  ['E', 'X', 'E', 'M'],
  ['H', 'R', 'N', 'E'],
] as unknown as LetterGrid;

function board(props: Partial<React.ComponentProps<typeof HuntBoard>> = {}) {
  return render(
    <HuntBoard
      grid={grid}
      interactive
      eliminatedLetters={new Set()}
      onWordSubmit={() => {}}
      onRelease={() => {}}
      onLive={() => {}}
      phase="idle"
      verdict={null}
      heldPath={[]}
      calm={false}
      t={(k: string) => k}
      {...props}
    />,
  );
}

const tray = (c: HTMLElement) => c.querySelector<HTMLElement>('[role="grid"]')!;

afterEach(() => vi.useRealTimers());

describe('Word Hunt board feels alive', () => {
  it('Given a board first shows, Then its tiles drop in once and then settle', () => {
    vi.useFakeTimers();
    const { container } = board();
    expect(tray(container).dataset.enter).toBe('true');
    act(() => { vi.advanceTimersByTime(HUNT_BOARD_ENTER_MS + 10); });
    expect(tray(container).dataset.enter).toBeUndefined();
  });

  it('Given the player turned motion off, Then the board appears without the drop-in or the burst', () => {
    const { container } = board({ calm: true });
    expect(tray(container).dataset.enter).toBeUndefined();
    expect(container.querySelector('[class*="shock"]')).toBeNull();
  });

  it('Given a found word, Then every tile knows its distance from the word, so the wave rolls out from it', () => {
    const { container } = board({ phase: 'verdict', verdict: 'good', heldPath: [{ row: 0, col: 0 }, { row: 0, col: 2 }] });
    const d = (r: number, c: number) => container.querySelector<HTMLElement>(`[data-tile][data-row="${r}"][data-col="${c}"]`)!.style.getPropertyValue('--d');
    expect(d(0, 1)).toBe('0');
    expect(d(3, 1)).toBe('3');
    expect(Number(d(3, 3))).toBeGreaterThan(Number(d(1, 1)));
    expect(tray(container).style.getPropertyValue('--cx')).toBe('37.5%');
  });

  it('Given the game is over, Then the board signs off with the outcome', () => {
    expect(tray(board({ outcome: 'win', interactive: false }).container).dataset.outcome).toBe('win');
  });

  it('pathCentre averages the cells of a word', () => {
    expect(pathCentre([{ row: 0, col: 0 }, { row: 2, col: 2 }])).toEqual({ row: 1, col: 1 });
    expect(pathCentre([])).toBeNull();
  });

  it('Then an idle board holds still: no light sweeping the tiles, no bob after it', () => {
    const { container } = board({});
    expect(container.querySelector('[data-tile] span span')).toBeNull();
    expect(css).not.toMatch(/glint|idleBob/);
  });

  it('Then the wave and the drop-in are in the stylesheet, and still under reduced motion', () => {
    for (const name of ['boardWave', 'tileDrop', 'winFlip', 'lossSink', 'shockRing', 'sparkFly']) {
      expect(css).toMatch(new RegExp(`@keyframes ${name}\\b`));
    }
    expect(css).toMatch(/prefers-reduced-motion[^{]*\{\s*\.wrap \*, \.tray \{ animation: none !important/);
  });
});
