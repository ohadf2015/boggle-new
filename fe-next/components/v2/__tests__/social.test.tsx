import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Fx, RoomView } from '@/shared/v2/types';
import { BlastPad } from '../hud/Blast';
import { Shouts, SpellPad } from '../hud/Globe';
import { PrankLine, PrankPick } from '../hud/Prank';
import type { RoomApi } from '../useRoom';

const seat = (id: string, name: string, color: number) => ({ id, name, look: { color, hat: 0 }, score: 0, waiting: false });
const seats = [seat('a', 'Noa', 0), seat('b', 'Tom', 1), seat('c', 'Lea', 2)];
const base = { you: 'a', seats, phase: { name: 'blast', endsAt: null, startedAt: 0 }, lang: 'en' };
const blast = (hot: object | null) => ({ ...base, game: 'blast', blast: { ids: [], letters: '', kinds: '', streak: 0, coming: 0, doubleUntil: 0, hint: null, finale: null, run: null, sooty: null, hot } }) as unknown as RoomView;
const api = () => ({ act: vi.fn(async () => ({ ok: true })), clock: () => 0, onFx: () => () => {} }) as unknown as RoomApi;
const EMPTY = { letters: '', good: false };

afterEach(cleanup);

describe('the hot bomb on screen', () => {
  it('lets whoever holds it pick a target, by tap or by number', () => {
    const room = api();
    render(<BlastPad view={blast({ seat: 'a', aim: 'b', heat: 0 })} room={room} spell={EMPTY} onKey={() => {}} />);
    expect(screen.getByRole('button', { name: 'Throw at Tom' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Throw at Lea' }));
    expect(room.act).toHaveBeenCalledWith({ t: 'aim', seat: 'c' });
    fireEvent.keyDown(window, { key: '1' });
    expect(room.act).toHaveBeenLastCalledWith({ t: 'aim', seat: 'b' });
  });
  it('warns the one who is aimed at, and tells the rest who has it', () => {
    const { rerender } = render(<BlastPad view={blast({ seat: 'b', aim: 'a', heat: 1 })} room={api()} spell={EMPTY} onKey={() => {}} />);
    expect(screen.getByText('Tom is aiming at you!')).toBeTruthy();
    rerender(<BlastPad view={blast({ seat: 'b', aim: 'c', heat: 1 })} room={api()} spell={EMPTY} onKey={() => {}} />);
    expect(screen.getByText('Tom has the bomb')).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
  it('says whom it blew up on', () => {
    let hear!: (f: Fx[], me: string) => void;
    const room = { ...api(), onFx: (fn: typeof hear) => { hear = fn; return () => {}; } } as unknown as RoomApi;
    render(<Shouts view={blast(null)} room={room} />);
    act(() => hear([{ k: 'bomb', what: 'blow', id: 'b', from: 'a', gain: 8 }], 'a'));
    expect(screen.getByText('It blew up on Tom')).toBeTruthy();
    act(() => hear([{ k: 'bomb', what: 'blow', id: 'a', from: 'b', gain: 8 }], 'a'));
    expect(screen.getByText('It blew up on you')).toBeTruthy();
  });
});

describe('payback on screen', () => {
  it('turns the globe to whoever took my land', () => {
    const face = vi.fn();
    const own = '.'.repeat(162);
    const view = { ...base, game: 'globe', phase: { name: 'grab', startedAt: 0, endsAt: null }, globe: { letters: 'a'.repeat(162), own, sides: ['a', 'b', 'c'], star: null, hint: null, count: null, finale: null, grudge: { seat: 'b', until: 9000 } } } as unknown as RoomView;
    let now = 0;
    const pad = () => <SpellPad view={{ ...view }} spell={EMPTY} clock={() => now} onSteer={() => {}} onKey={() => {}} onFace={face} />;
    const { rerender } = render(pad());
    const button = screen.getByRole('button', { name: 'Get back at Tom' });
    fireEvent.click(button);
    expect(face).toHaveBeenCalledTimes(1);
    now = 5000;
    rerender(pad());
    expect(button.style.getPropertyValue('--left')).toBe('9000ms');
  });
});

describe('the last laugh on screen', () => {
  const finale = (by: string, on: string, kind: string | null = null) => ({ ...base, phase: { name: 'finale' }, prank: { by, on, kind, until: 9000 } }) as unknown as RoomView;
  it('offers four pranks to the one who came last', () => {
    const room = api();
    render(<PrankPick view={finale('a', 'b')} room={room} />);
    expect(screen.getAllByRole('button')).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: 'Cream pie' }));
    expect(room.act).toHaveBeenCalledWith({ t: 'prank', kind: 'pie' });
  });
  it('keeps the winner guessing', () => {
    render(<PrankLine view={finale('b', 'a')} />);
    expect(screen.getByText('Somebody is picking a prank for you')).toBeTruthy();
  });
});
