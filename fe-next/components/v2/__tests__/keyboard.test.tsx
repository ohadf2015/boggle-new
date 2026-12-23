import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RoomView } from '@/shared/v2/types';
import { BlastPad } from '../hud/Blast';
import { LobbyPanel, ReadyButton } from '../hud/Lounge';
import { PrankPick } from '../hud/Prank';
import { KEYS_WAIT_MS } from '../hud/useKeys';
import type { RoomApi } from '../useRoom';

const seat = (id: string, name: string, color: number) => ({ id, name, look: { color, hat: 0 }, score: 0, waiting: false, ready: false, connected: true });
const seats = [seat('a', 'Noa', 0), seat('b', 'Tom', 1)];
const view = (more: object) => ({ you: 'a', seats, bots: 0, next: 'blast', game: 'blast', lang: 'en', startsAt: null, warm: null, phase: { name: 'lobby', startedAt: 0, endsAt: null }, ...more }) as unknown as RoomView;
const tower = view({ phase: { name: 'blast', startedAt: 0, endsAt: null }, blast: { ids: [], letters: '', kinds: '', streak: 0, coming: 0, doubleUntil: 0, hint: null, finale: null, run: null, sooty: null, hot: null } });
const api = () => ({ act: vi.fn(async () => ({ ok: true })), goTo: vi.fn(async () => ({ ok: true })), clock: () => 0, onFx: () => () => {} }) as unknown as RoomApi;
const later = () => act(() => { vi.advanceTimersByTime(KEYS_WAIT_MS + 10); });

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('shortcuts outside a round', () => {
  it('ignores the Enter that was meant for the last word of the round', () => {
    const room = api();
    render(<ReadyButton view={view({})} room={room} again />);
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(room.act).not.toHaveBeenCalled();
    later();
    fireEvent.keyDown(window, { key: 'Enter', repeat: true });
    expect(room.act).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(room.act).toHaveBeenCalledWith({ t: 'ready', on: true });
  });
  it('does not pick a prank with the number that aimed the bomb', () => {
    const room = api();
    render(<PrankPick view={view({ prank: { by: 'a', on: 'b' } })} room={room} />);
    fireEvent.keyDown(window, { key: '2' });
    expect(room.act).not.toHaveBeenCalled();
    later();
    fireEvent.keyDown(window, { key: '2' });
    expect(room.act).toHaveBeenCalledTimes(1);
  });
  it('leaves the game and the ready button alone while a room code is typed', () => {
    const room = api();
    render(<LobbyPanel view={view({})} room={room} onDress={() => {}} />);
    later();
    fireEvent.click(screen.getByRole('button', { name: 'Have a code?' }));
    const box = screen.getByRole('textbox');
    fireEvent.keyDown(box, { key: '3' });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(room.act).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: '3' });
    expect(room.act).toHaveBeenCalledWith({ t: 'game', game: 'blast' });
  });
  it('leaves Enter to the button that has the focus', () => {
    const room = api();
    render(<><button type="button">Share</button><ReadyButton view={view({})} room={room} again /></>);
    later();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Share' }), { key: 'Enter' });
    expect(room.act).not.toHaveBeenCalled();
  });
});

describe('the tip under the board', () => {
  const pad = (letters = '') => <BlastPad view={tower} room={api()} spell={{ letters, good: false }} onKey={() => {}} />;
  const keys = /press Enter/;
  it('is one line, and the keyboard one is gone once a word was typed and sent', () => {
    const { rerender } = render(pad());
    expect(screen.getByText(keys).closest('[role=status]')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(screen.queryByText(keys)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'c' });
    rerender(pad('c'));
    expect(screen.queryByText(keys)).toBeNull();
    fireEvent.keyDown(window, { key: 'Enter' });
    rerender(pad());
    expect(screen.queryByText(keys)).toBeNull();
    expect(screen.getByText('Swipe a word, any direction')).toBeTruthy();
  });
});
