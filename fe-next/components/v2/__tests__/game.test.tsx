import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryTally } from '@/shared/v2/rarest/crowd';
import type { ClueData } from '@/shared/v2/rarest/types';
import V2App from '../V2App';
import { readKey } from '../hud/Keys';
import { dialLocal } from '../link/localLink';
import type { Dial, LinkEvents } from '../link/link';

// The 3D stage needs a graphics chip. Without one the game must still be playable, which is what this checks.
vi.mock('../stage/Stage', () => ({ Stage: class { constructor() { throw new Error('no WebGL'); } } }));

const clue = (id: string, kind: 'list' | 'rule' = 'list'): ClueData => ({ id, text: `Clue ${id}`, kind, rule: { contains: 'a' }, show: {}, crowd: { cat: 300, bat: 40, yak: 1 } });
const clues = { en: [clue('a'), clue('b'), clue('c'), clue('d', 'rule'), clue('e', 'rule')], he: [] };

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  localStorage.clear();
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
/** Bots take their own time, so move the clock until something shows instead of guessing when. */
const until = async (text: string | RegExp, max = 60_000) => {
  for (let ms = 0; ms < max && !screen.queryByText(text); ms += 250) await pass(250);
  expect(screen.getByText(text)).toBeTruthy();
};
const open = (dial: Dial = dialLocal({ clues, tally: new MemoryTally(), isWord: () => false })) =>
  render(<V2App locale="en" code="" dial={dial} onExit={() => {}} />);

describe('a game on screen', () => {
  it('goes from the lobby through a round to the standings, with bots', async () => {
    open();
    await waitFor(() => screen.getByRole('button', { name: "I'm ready" }));
    for (let i = 0; i < 40 && screen.queryAllByText('bot').length < 3; i++) await pass(250);
    expect(screen.getAllByText('bot')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }));
    await until('Your word');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/^Clue /);
    for (const key of ['q', 'q', 'Enter']) fireEvent.keyDown(window, { key });
    await until("We don't know that word");
    for (const key of ['Backspace', 'Backspace', 'y', 'a', 'k', 'Enter']) fireEvent.keyDown(window, { key });
    await until(/^Locked in/);
    await until(/our estimate/);
    await until('So far');
  }, 40_000);
});

describe('trouble', () => {
  const fake = () => {
    let on!: LinkEvents;
    const dial: Dial = (_d, e) => {
      on = e;
      return { hello: async () => ({ ok: false, why: 'full' }), act: async () => ({ ok: true }), leave() {}, close() {} };
    };
    return { dial, on: () => on };
  };
  it('offers a new room when this one is full', async () => {
    const f = fake();
    open(f.dial);
    await pass(50);
    act(() => f.on().up());
    await waitFor(() => screen.getByRole('button', { name: 'Open a new room' }));
  });
  it('shows a closed door to people the server refuses', async () => {
    const f = fake();
    open(f.dial);
    await pass(50);
    act(() => f.on().refused());
    await waitFor(() => screen.getByText("This page isn't available"));
  });
});

describe('real keyboards', () => {
  const k = (key: string, code = '', more = {}) => ({ key, code, ctrlKey: false, metaKey: false, altKey: false, ...more });
  it('types Hebrew even when the keyboard is set to English', () => {
    expect(readKey(k('t', 'KeyT'), 'he')).toEqual({ letter: 'א' });
    expect(readKey(k('א', 'KeyT'), 'he')).toEqual({ letter: 'א' });
    expect(readKey(k('a', 'KeyA'), 'en')).toEqual({ letter: 'A' });
    expect(readKey(k('r', 'KeyR', { ctrlKey: true }), 'en')).toBeNull();
    expect(readKey(k('F5'), 'en')).toBeNull();
  });
});
