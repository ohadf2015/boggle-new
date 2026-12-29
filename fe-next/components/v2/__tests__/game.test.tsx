import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryTally } from '@/shared/v2/rarest/crowd';
import type { ClueData } from '@/shared/v2/rarest/types';
import type { RoomView } from '@/shared/v2/types';
import V2App from '../V2App';
import { readKey } from '../hud/Keys';
import { dialLocal } from '../link/localLink';
import type { Dial, LinkEvents } from '../link/link';

// The 3D stage needs a graphics chip. Without one the game must still be playable, which is what this checks.
const made = vi.hoisted(() => vi.fn());
vi.mock('../stage/Stage', () => ({ Stage: class { constructor() { made(); throw new Error('no WebGL'); } } }));

const clue = (id: string, kind: 'list' | 'rule' = 'list'): ClueData => ({ id, text: `Clue ${id}`, kind, rule: { contains: 'a' }, show: {}, crowd: { cat: 300, bat: 40, yak: 1 } });
const words = { source: '', words: 'cat dog sun tea ten net rat tar art ear eat ate sea toe one nose rose tone note tear rate near earn seat east tire rite aeon' };
const globe = { en: words, he: words };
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
const open = (dial: Dial = dialLocal({ clues, globe, tally: new MemoryTally(), isWord: () => false })) =>
  render(<V2App locale="en" code="" dial={dial} onExit={() => {}} />);

describe('a game on screen', () => {
  // three.js logs an error for every renderer it cannot build, and each one became a Sentry issue.
  it('never builds the 3D stage in a browser without WebGL', async () => {
    made.mockClear();
    open();
    await until(/cannot show the 3D island/);
    expect(made).not.toHaveBeenCalled();
  });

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

  it('plays World Clash from the same lobby, counts the land and offers either game again', async () => {
    open();
    await waitFor(() => screen.getByRole('button', { name: 'World Clash' }));
    fireEvent.click(screen.getByRole('button', { name: 'World Clash' }));
    await until(/needs 3D/);
    for (let i = 0; i < 40 && screen.queryAllByText('bot').length < 3; i++) await pass(250);
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }));
    await until(/Drag the edge to turn/);
    // Four people, four strips of land.
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    await until('Counting the land', 130_000);
    await until('Rematch');
    // The podium comes first, then my own page, with the rematch there all along.
    await until('A gift for you');
    fireEvent.click(screen.getByRole('button', { name: /A gift for you/ }));
    expect(screen.queryByRole('button', { name: /A gift for you/ })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Everyone' }));
    expect(screen.getAllByText(/% of the world/).length).toBeGreaterThanOrEqual(4);
    fireEvent.click(screen.getByRole('button', { name: 'Play something else' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rarest Word' }));
    await until('Play Rarest Word');
  }, 60_000);
  it('plays Blast Arena to the end, even where the tower cannot be drawn', async () => {
    open();
    await waitFor(() => screen.getByRole('button', { name: 'Blast Arena' }));
    fireEvent.click(screen.getByRole('button', { name: 'Blast Arena' }));
    await until(/Blast Arena needs 3D/);
    for (let i = 0; i < 40 && screen.queryAllByText('bot').length < 3; i++) await pass(250);
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }));
    await until('Swipe a word, any direction');
    await until('Awards', 130_000);
    fireEvent.click(screen.getByRole('tab', { name: 'Awards' }));
    expect(screen.getByText('Biggest blast')).toBeTruthy();
  }, 60_000);
  it('plays Classic to the end: words, the ones only one player found, and the results', async () => {
    let act_!: ReturnType<Dial>['act'];
    let last!: RoomView;
    const plain = dialLocal({ clues, globe, tally: new MemoryTally(), isWord: () => false });
    open((device, on) => {
      const line = plain(device, { ...on, view: (v) => { last = v; on.view(v); } });
      act_ = line.act;
      return line;
    });
    await waitFor(() => screen.getByRole('button', { name: 'Classic' }));
    fireEvent.click(screen.getByRole('button', { name: 'Classic' }));
    for (let i = 0; i < 40 && screen.queryAllByText('bot').length < 3; i++) await pass(250);
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }));
    await until('Turn the board to see new words');
    for (let i = 0; i < 20 && !last.classic!.hint; i++) await pass(250);
    const { hint, letters } = last.classic!;
    await act(async () => { expect(await act_({ t: 'pop', ids: hint! })).toEqual({ ok: true }); });
    await until(hint!.map((i) => letters[i]).join(''));
    expect(screen.queryByText('Turn the board to see new words')).toBeNull();
    await until(/found count again|Nobody found/, 100_000);
    await until('Awards', 40_000);
    fireEvent.click(screen.getByRole('tab', { name: 'Awards' }));
    expect(screen.getByText('Longest word')).toBeTruthy();
  }, 60_000);
  it('plays Word Hunt to the end: digging, three secrets, and the results', async () => {
    let act_!: ReturnType<Dial>['act'];
    let last!: RoomView;
    const plain = dialLocal({ clues, globe, tally: new MemoryTally(), isWord: () => false });
    open((device, on) => {
      const line = plain(device, { ...on, view: (v) => { last = v; on.view(v); } });
      act_ = line.act;
      return line;
    });
    await waitFor(() => screen.getByRole('button', { name: 'Word Hunt' }));
    fireEvent.click(screen.getByRole('button', { name: 'Word Hunt' }));
    for (let i = 0; i < 40 && screen.queryAllByText('bot').length < 3; i++) await pass(250);
    fireEvent.click(screen.getByRole('button', { name: "I'm ready" }));
    await until('Secret 1 of 3');
    expect(screen.getByRole('img', { name: /^Secret word, 5 letters\. (\? ?){5}$/ })).toBeTruthy();
    await until(/Find it now for \d+ points/);
    for (let i = 0; i < 20 && !last.hunt!.hint; i++) await pass(250);
    await act(async () => { expect(await act_({ t: 'pop', ids: last.hunt!.hint! })).toEqual({ ok: true }); });
    await until('The secret word', 60_000);
    await until(/found it in \d+ seconds|Nobody found it/, 10_000);
    const { word } = last.hunt!.reveal!;
    expect(screen.getByText(word)).toBeTruthy();
    await until('Secret 2 of 3');
    await until('Secret 3 of 3', 60_000);
    await until('Awards', 100_000);
    fireEvent.click(screen.getByRole('tab', { name: 'Awards' }));
    expect(screen.getByText('Treasure hunter')).toBeTruthy();
  }, 60_000);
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

describe('people whose language has no word list yet', () => {
  it('hear in which language the room plays', async () => {
    // Texts load on demand; the fake clock does not wait for the file.
    await import('../strings/es');
    render(<V2App locale="es" code="" dial={dialLocal({ clues, globe, tally: new MemoryTally(), isWord: () => false })} onExit={() => {}} />);
    await until(/se juega en inglés/);
  });
});

describe('a daily that cannot be reached', () => {
  const dead: Dial = () => ({ hello: async () => ({ ok: false, why: 'gone' }), act: async () => ({ ok: false, why: 'gone' }), leave: () => {}, close: () => {} });
  it.each([['run', '/en/daily/word-hunt'], ['rarest', undefined]] as const)('%s offers Word Hunt only in place of Blast 3D', async (daily, href) => {
    render(<V2App locale="en" code="" daily={daily} dial={dead} onExit={() => {}} />);
    await until("We can't reach the game");
    expect(screen.queryByRole('link', { name: 'Play Word Hunt instead' })?.getAttribute('href')).toBe(href);
  });
});
