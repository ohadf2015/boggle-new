import React from 'react';
import { render, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import LetterBoard, { type LetterBoardProps } from '../LetterBoard';
import { stubBoardLayout, release, press, moveTo, selectedKeys, tileEl } from './boardTestUtils';

const GRID = [
  ['C', 'A', 'T'],
  ['D', 'O', 'G'],
  ['S', 'U', 'N'],
];

function setup(props: Partial<LetterBoardProps> = {}) {
  const onSubmit = vi.fn();
  const onSingleTap = vi.fn();
  const onPress = vi.fn();
  const utils = render(
    <LetterBoard
      grid={GRID}
      interactive
      tapToSpell
      onSubmit={onSubmit}
      onSingleTap={onSingleTap}
      onPress={onPress}
      sendLabel="Send"
      clearLabel="Clear word"
      {...props}
    />,
  );
  return { ...utils, onSubmit, onSingleTap, onPress };
}

const tap = (container: HTMLElement, r: number, c: number) => {
  press(container, r, c, 'touch');
  release(container, 'touch');
};
const word = (call: unknown[]) => (call[0] as Array<{ letter: string }>).map((c) => c.letter).join('');
const nextKeys = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('[data-tile][data-next]')].map((el) => el.dataset.key).sort();

let restore: () => void;
beforeEach(() => {
  restore = stubBoardLayout();
});
afterEach(() => {
  restore();
  vi.useRealTimers();
});

describe('LetterBoard tap to spell on phones', () => {
  it('Given a phone tap on a letter, Then the letter stays lit instead of vanishing', () => {
    const { container, onSingleTap, onSubmit } = setup();
    tap(container, 0, 0);
    expect(selectedKeys(container)).toEqual(['0-0']);
    expect(onSingleTap).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('Given letters tapped one by one, When the last one is tapped again, Then the word is sent', () => {
    const { container, onSubmit } = setup();
    tap(container, 0, 0);
    tap(container, 0, 1);
    tap(container, 0, 2);
    tap(container, 0, 2);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(word(onSubmit.mock.calls[0])).toBe('CAT');
  });

  it('Given a tapped word, When Send is pressed, Then the word is sent', () => {
    const { container, onSubmit, getByRole } = setup();
    tap(container, 0, 0);
    tap(container, 0, 1);
    act(() => {
      fireEvent.click(getByRole('button', { name: 'Send' }));
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(word(onSubmit.mock.calls[0])).toBe('CA');
    expect(onSubmit.mock.calls[0][1]).toBe('click');
  });

  it('Given a tapped word, When Clear is pressed, Then the letters let go and nothing is sent', () => {
    const { container, onSubmit, getByRole } = setup();
    tap(container, 0, 0);
    tap(container, 0, 1);
    act(() => {
      fireEvent.pointerDown(getByRole('button', { name: 'Clear word' }));
      fireEvent.click(getByRole('button', { name: 'Clear word' }));
    });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(selectedKeys(container)).toEqual([]);
  });

  it('Given a tapped letter, Then only the free letters touching it are marked as next', () => {
    const { container } = setup();
    tap(container, 0, 0);
    expect(nextKeys(container)).toEqual(['0-1', '1-0', '1-1']);
    tap(container, 1, 1);
    expect(nextKeys(container)).toEqual(['0-1', '0-2', '1-0', '1-2', '2-0', '2-1', '2-2']);
  });

  it('Given a swipe, Then no letter is marked as next', () => {
    const { container } = setup();
    press(container, 0, 0, 'touch');
    moveTo(container, 0, 1, 'touch');
    expect(nextKeys(container)).toEqual([]);
  });

  it('Given a stray tap, When the player then swipes from a letter beside it, Then the swipe starts fresh', () => {
    const { container, onSubmit } = setup();
    tap(container, 0, 0);
    press(container, 0, 1, 'touch');
    moveTo(container, 0, 2, 'touch');
    moveTo(container, 1, 2, 'touch');
    release(container, 'touch');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(word(onSubmit.mock.calls[0])).toBe('ATG');
  });

  it('Given three tapped letters left alone, Then the word sends itself after the tap pause', () => {
    vi.useFakeTimers();
    const { container, onSubmit } = setup({ autoSubmitIdleMs: 1000 });
    tap(container, 0, 0);
    tap(container, 0, 1);
    tap(container, 0, 2);
    act(() => { vi.advanceTimersByTime(1200); });
    expect(onSubmit).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1000); });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('Given any press on the board, Then onPress reports the letter', () => {
    const { container, onPress } = setup();
    tap(container, 2, 2);
    expect(onPress).toHaveBeenCalledWith(expect.objectContaining({ row: 2, col: 2, letter: 'N' }));
  });

  it('Given tap to spell is off, Then a phone tap still vanishes as before', () => {
    const { container, onSingleTap } = setup({ tapToSpell: false });
    tap(container, 0, 0);
    expect(selectedKeys(container)).toEqual([]);
    expect(onSingleTap).toHaveBeenCalled();
    expect(tileEl(container, 0, 1).hasAttribute('data-next')).toBe(false);
  });
});

describe('LetterBoard coach path', () => {
  it('Given a coach path, Then its letters are numbered and the board is marked as coaching', () => {
    const { container } = setup({ coachPath: [{ row: 0, col: 0 }, { row: 0, col: 1 }, { row: 0, col: 2 }] });
    const board = container.querySelector('[data-board]') as HTMLElement;
    expect(board.hasAttribute('data-coaching')).toBe(true);
    expect(tileEl(container, 0, 0).hasAttribute('data-hint')).toBe(true);
    expect(tileEl(container, 0, 2).textContent).toContain('3');
    expect(tileEl(container, 1, 1).hasAttribute('data-hint')).toBe(false);
  });
});

describe('LetterBoard tap to spell: touches outside the board', () => {
  it('Given one stray tapped letter, When the player touches outside the board, Then it is let go and nothing is sent', () => {
    const { container, onSubmit } = setup();
    tap(container, 0, 0);
    act(() => {
      fireEvent.pointerDown(document.body, { pointerId: 2, pointerType: 'touch' });
    });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(selectedKeys(container)).toEqual([]);
  });

  it('Given two tapped letters, When the player touches outside the board, Then the word is sent', () => {
    const { container, onSubmit } = setup();
    tap(container, 0, 0);
    tap(container, 0, 1);
    act(() => {
      fireEvent.pointerDown(document.body, { pointerId: 2, pointerType: 'touch' });
    });
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
