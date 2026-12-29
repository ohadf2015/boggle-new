import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryTally } from '@/shared/v2/rarest/crowd';
import type { DailyView, RoomView } from '@/shared/v2/types';
import { doneDaily } from '../dailyMark';
import { DailyFinale, DailyPanel } from '../hud/Daily';
import { dialLocal } from '../link/localLink';
import { useRoom, type RoomApi } from '../useRoom';

const DAY = '2026-12-24';
const row = (name: string, score: number, place: number, me = false) => ({ name, look: { color: 0, hat: 0 }, score, place, me });
const view = (daily: Partial<DailyView>) => ({
  code: '~ABCD', lang: 'en', you: 'a', game: 'run', chosen: 'run', phase: { name: 'lobby', startedAt: 0, endsAt: null, round: 0 },
  seats: [{ id: 'a', name: 'Noa', look: { color: 0, hat: 0 }, score: 0, ready: false }],
  daily: { day: DAY, game: 'run', state: 'ok', mine: null, of: 0, top: [], ...daily },
}) as unknown as RoomView;
const api = () => ({ act: vi.fn(async () => ({ ok: true })), clock: () => 0, onFx: () => () => {} }) as unknown as RoomApi;
const show = (daily: Partial<DailyView>, room = api()) => { render(<DailyPanel view={view(daily)} room={room} locale="en" onDress={() => {}} />); return room; };

vi.mock('../hud/DayNext', () => ({ DayNext: () => <p>the rest of the day</p> }));

afterEach(() => { cleanup(); localStorage.clear(); window.history.replaceState(null, '', '/'); });

describe('the daily on screen', () => {
  it('starts with one button, no bots and no code', () => {
    const room = show({});
    fireEvent.click(screen.getByRole('button', { name: /^Start/ }));
    expect(room.act).toHaveBeenCalledWith({ t: 'ready', on: true });
    expect(screen.queryByText('Bots')).toBeNull();
    expect(screen.queryByText('Have a code?')).toBeNull();
  });

  it('waits for the scores before it starts', () => {
    show({ state: 'loading' });
    expect((screen.getByRole('button', { name: /^Start/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('shows my place after my try, and leads on with the day instead of another try', () => {
    show({ mine: { score: 80, wave: 4, place: 2 }, of: 9, top: [row('Dan', 90, 1), row('Noa', 80, 2, true)] });
    expect(screen.queryByRole('button', { name: /^Start/ })).toBeNull();
    expect(screen.getByText('/9')).toBeTruthy();
    expect(screen.getAllByRole('listitem').map((li) => li.dataset.me)).toEqual([undefined, 'true']);
    expect(screen.getByText('the rest of the day')).toBeTruthy();
    expect(doneDaily(DAY)).toEqual(['run']);
  });

  it('offers the other daily game after Rarest Word, with Blast Run by its daily name', () => {
    show({ game: 'rarest', mine: { score: 80, place: 2 }, of: 9 });
    expect(screen.getByRole('link', { name: 'Blast 3D' }).getAttribute('href')).toBe('/en/v2?daily=run');
    expect(screen.queryByText('the rest of the day')).toBeNull();
  });

  it('says so when today is the best of the week', () => {
    localStorage.setItem('lexiclash-v2-week', JSON.stringify({ '2026-12-23': 60 }));
    show({ mine: { score: 80, wave: 4, place: 2 }, of: 9 });
    expect(screen.getByText('Your best this week')).toBeTruthy();
  });

  it('shows the climb with its stars, also for a day that was longer', () => {
    show({ mine: { score: 80, wave: 3, waves: 6, stars: [3, 2], place: 2 }, of: 9 });
    expect(screen.getByRole('img', { name: 'Wave 3 of 6' }).querySelectorAll('[data-state="done"]')).toHaveLength(2);
    expect(screen.getByText(/5 of 18 stars/)).toBeTruthy();
    cleanup();
    show({ mine: { score: 80, wave: 8, place: 2 }, of: 9 });
    expect(screen.getByText(/Wave 8 of 9/)).toBeTruthy();
    expect(screen.queryByText(/stars/)).toBeNull();
  });

  it('says so when the scores cannot be reached, without inventing a place', () => {
    render(<DailyFinale view={view({ state: 'off', mine: { score: 80, place: null } })} locale="en" onShare={async () => {}} />);
    expect(screen.getByText("We can't load today's scores right now. You can still play.")).toBeTruthy();
    expect(screen.getByText('80 points')).toBeTruthy();
    expect(screen.queryByText(/^\//)).toBeNull();
  });
});

it('keeps the address free of a room code, so a reload comes back to the daily', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  window.history.replaceState(null, '', '/en/v2?daily=run');
  const globe = { source: '', words: 'cat dog' };
  const dial = dialLocal({ clues: { en: [], he: [] }, globe: { en: globe, he: globe }, tally: new MemoryTally(), isWord: () => false });
  const { result, unmount } = renderHook(() => useRoom(dial, { code: '', daily: 'run', lang: 'en', names: ['Noa'] }));
  await act(() => vi.advanceTimersByTimeAsync(500));
  expect(result.current.view!.daily).toMatchObject({ game: 'run', state: 'ok' });
  expect(window.location.search).toBe('?daily=run');
  unmount();
  vi.useRealTimers();
});
