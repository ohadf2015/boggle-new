import React, { useEffect } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import type { Socket } from 'socket.io-client';
import { ClassroomBoardProvider } from '@/components/education/live/classroomBoard';
import { WHEEL_RUSH_FOG_MS } from '@/shared/constants/wheelRushConstants';

type Props = Record<string, unknown> & { liveSlot?: React.ReactNode };
const seen: { props: Props | null; mounts: number } = { props: null, mounts: 0 };
function SoloWheelStub(p: Props) {
  seen.props = p;
  useEffect(() => { seen.mounts += 1; }, []);
  return <div data-testid="solo-wheel">{p.liveSlot}</div>;
}
vi.mock('@/components/daily/WordWheelGame', () => ({ __esModule: true, default: SoloWheelStub }));
vi.mock('@/components/Avatar', () => ({ __esModule: true, default: () => null }));
vi.mock('@/hooks/useQuickReactions', () => ({ useQuickReactions: () => ({ floatingReactions: [], dismissReaction: vi.fn() }) }));

import { MpWordWheel } from '../MpWordWheel';

type Handler = (...args: unknown[]) => void;
function makeSocket() {
  const handlers = new Map<string, Set<Handler>>();
  const socket = {
    on: vi.fn((e: string, cb: Handler) => { if (!handlers.has(e)) handlers.set(e, new Set()); handlers.get(e)!.add(cb); return socket; }),
    off: vi.fn((e: string, cb: Handler) => { handlers.get(e)?.delete(cb); return socket; }),
    emit: vi.fn(),
    fire: (e: string, ...a: unknown[]) => { handlers.get(e)?.forEach(cb => cb(...a)); },
  };
  return socket as unknown as Socket & { fire: (e: string, ...a: unknown[]) => void; emit: ReturnType<typeof vi.fn> };
}

const PUZZLE = { centerLetter: 'A', outerLetters: ['C', 'T', 'R', 'E', 'S', 'N'], allLetters: ['A', 'C', 'T', 'R', 'E', 'S', 'N'] };
const board = [{ username: 'alice', score: 12 }, { username: 'bob', score: 20 }];
const t = (k: string) => k;

function mount(over: Partial<React.ComponentProps<typeof MpWordWheel>> = {}, socket = makeSocket()) {
  const props = { socket, username: 'alice', leaderboard: board, onQuit: vi.fn(), t, remainingTime: 50, totalTime: 60, gameLanguage: 'en' as const, ...over };
  const view = render(<MpWordWheel {...props} />);
  return { socket, props, ...view };
}

beforeEach(() => { vi.useFakeTimers(); seen.props = null; seen.mounts = 0; });
afterEach(() => vi.useRealTimers());

describe('MpWordWheel: MP Word Wheel runs the solo wheel', () => {
  it('waits for the round, then mounts the solo wheel on the server puzzle and clock', () => {
    const { socket } = mount();
    expect(screen.getByText('wheel.rush.loading')).toBeInTheDocument();
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now(), myWords: ['CANE'] }));
    expect(screen.getByTestId('solo-wheel')).toBeInTheDocument();
    expect(seen.props).toMatchObject({
      puzzle: { ...PUZZLE, language: 'en' },
      duration: 60,
      remainingTime: 50,
      lessonHud: true,
      hideCompetitive: true,
      hideModeCoach: true,
      initialWords: ['CANE'],
      initialScore: 12,
      embedded: false,
    });
  });

  it('offers a way back when the round never loads', () => {
    const { props } = mount();
    act(() => { vi.advanceTimersByTime(9000); });
    fireEvent.click(screen.getByText('wheel.rush.loadFailedQuit'));
    expect(props.onQuit).toHaveBeenCalled();
  });

  it('checks each word with the server and scores it with the server points', async () => {
    const { socket } = mount();
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now() }));
    const validate = seen.props!.onValidateWord as (w: string) => Promise<boolean | null>;
    let verdict!: Promise<boolean | null>;
    act(() => { verdict = validate('CANE'); });
    expect(socket.emit).toHaveBeenCalledWith('submitWheelWord', { word: 'CANE' });
    act(() => socket.fire('wheelWordResult', { word: 'CANE', accepted: true, score: 8 }));
    await expect(verdict).resolves.toBe(true);
    expect((seen.props!.pointsFor as (w: string) => number | undefined)('CANE')).toBe(8);
  });

  it('races the room: no rival scores in the fog, live rivals after it', () => {
    const { socket } = mount();
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now() }));
    expect(seen.props!.rivals).toEqual([]);
    act(() => { vi.advanceTimersByTime(WHEEL_RUSH_FOG_MS + 10); });
    expect((seen.props!.rivals as Array<{ name: string; score: number }>).map(r => [r.name, r.score])).toEqual([['bob', 20]]);
    expect(screen.getByTestId('mp-wheel-live')).toBeInTheDocument();
  });

  it('remounts the wheel only when a snapshot brings words it missed', () => {
    const { socket } = mount();
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now(), myWords: ['CANE'] }));
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now(), myWords: ['CANE'] }));
    expect(seen.mounts).toBe(1);
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now(), myWords: ['CANE', 'ACRE'] }));
    expect(seen.mounts).toBe(2);
    expect(seen.props!.initialWords).toEqual(['CANE', 'ACRE']);
  });

  it('inside the MP desktop shell the wheel leaves the rails to the shell', () => {
    const { socket } = mount({ isDesktopCanvas: true });
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now() }));
    expect(seen.props!.embedded).toBe(true);
  });

  it('in a classroom the wheel plays on a dark island so its navy pieces stay legible', () => {
    const socket = makeSocket();
    render(
      <ClassroomBoardProvider value>
        <MpWordWheel socket={socket} username="alice" leaderboard={board} onQuit={vi.fn()} t={t} remainingTime={50} totalTime={60} />
      </ClassroomBoardProvider>,
    );
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now() }));
    expect(screen.getByTestId('mp-word-wheel').getAttribute('data-edu-theme')).toBe('dark');
  });
});
