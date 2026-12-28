import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LetterBoard from '../../LetterBoard';
import { drag, release, stubBoardLayout, tileEl } from '../../__tests__/boardTestUtils';

const GRID = [['C', 'A', 'T'], ['O', 'D', 'S'], ['X', 'Y', 'Z']];
let restore: () => void;
beforeEach(() => { vi.useFakeTimers(); restore = stubBoardLayout(); });
afterEach(() => { restore(); vi.useRealTimers(); });

const ok = (id: string, word: string, score = 40) => ({ id, kind: 'ok' as const, word, score });
const worked = (c: HTMLElement) => [...c.querySelectorAll<HTMLElement>('[data-tile][data-worked]')].map((e) => e.dataset.key);

describe('LetterBoard in depth', () => {
  it('stays exactly the flat board without depth', () => {
    const { container, rerender } = render(<LetterBoard grid={GRID} interactive onSubmit={vi.fn()} />);
    expect(container.querySelector('[data-depth]')).toBeNull();
    drag(container, [[0, 0], [0, 1], [0, 2]]); release(container);
    rerender(<LetterBoard grid={GRID} interactive onSubmit={vi.fn()} feedback={ok('1', 'CAT')} />);
    expect(worked(container)).toEqual([]);
    expect(container.querySelector('[data-jump]')).toBeNull();
  });

  it('leaves a lime mark on the letters of an accepted word for the rest of the round', () => {
    const { container, rerender } = render(<LetterBoard grid={GRID} depth="full" interactive onSubmit={vi.fn()} />);
    drag(container, [[0, 0], [0, 1], [0, 2]]); release(container);
    rerender(<LetterBoard grid={GRID} depth="full" interactive onSubmit={vi.fn()} feedback={ok('1', 'CAT')} />);
    expect(container.querySelectorAll('[data-jump]')).toHaveLength(3);
    expect(container.querySelector('[data-gain]')?.getAttribute('data-n')).toBe('+40');
    act(() => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('[data-jump]')).toBeNull();
    expect(container.querySelector('[data-fx="jump"]')).toBeNull();
    expect(worked(container)).toEqual(['0-0', '0-1', '0-2']);
  });

  it('marks the letters of a typed word too', () => {
    const { container, rerender } = render(<LetterBoard grid={GRID} depth="full" interactive />);
    rerender(<LetterBoard grid={GRID} depth="full" interactive feedback={ok('1', 'cod')} />);
    expect(worked(container)).toEqual(['0-0', '1-0', '1-1']);
  });

  it('marks the word but does not cover the board when the next word has already started', () => {
    const { container, rerender } = render(<LetterBoard grid={GRID} depth="full" interactive onSubmit={vi.fn()} />);
    drag(container, [[0, 0], [0, 1], [0, 2]]); release(container);
    drag(container, [[2, 0], [2, 1]]);
    rerender(<LetterBoard grid={GRID} depth="full" interactive onSubmit={vi.fn()} feedback={ok('1', 'CAT')} />);
    expect(worked(container)).toEqual(['0-0', '0-1', '0-2']);
    expect(container.querySelector('[data-jump]')).toBeNull();
    expect(tileEl(container, 2, 1).hasAttribute('data-sel')).toBe(true);
  });

  it('does not mark a rejected word', () => {
    const { container, rerender } = render(<LetterBoard grid={GRID} depth="full" interactive onSubmit={vi.fn()} />);
    drag(container, [[0, 0], [0, 1]]); release(container);
    rerender(<LetterBoard grid={GRID} depth="full" interactive onSubmit={vi.fn()} feedback={{ id: '1', kind: 'bad', word: 'CA' }} />);
    expect(worked(container)).toEqual([]);
  });

  it('starts a new grid with clean letters', () => {
    const { container, rerender } = render(<LetterBoard grid={GRID} depth="full" interactive feedback={null} />);
    rerender(<LetterBoard grid={GRID} depth="full" interactive feedback={ok('1', 'cod')} />);
    rerender(<LetterBoard grid={[...GRID].reverse()} depth="full" interactive feedback={ok('1', 'cod')} />);
    expect(worked(container)).toEqual([]);
  });

  it('selects the same letters as the flat board for the same finger path', () => {
    const paths = (['full', undefined] as const).map((depth) => {
      const onSubmit = vi.fn();
      const { container, unmount } = render(<LetterBoard grid={GRID} depth={depth} interactive onSubmit={onSubmit} />);
      drag(container, [[0, 0], [1, 1], [1, 2]]); release(container);
      unmount();
      return onSubmit.mock.calls[0]?.[0];
    });
    expect(paths[0]).toEqual(paths[1]);
    expect(paths[0]).toHaveLength(3);
  });

  it('never applies to a board Blast paints itself', () => {
    const { container } = render(<LetterBoard grid={GRID} depth="full" ghost interactive />);
    expect(container.querySelector('[data-depth]')).toBeNull();
  });
});
