/** The real solo wheel inside the MP adapter: a spelled word goes to the server and scores the server's points. */
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import type { Socket } from 'socket.io-client';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string) => k }),
  useLanguageSafe: () => ({ language: 'en', t: (k: string) => k }),
}));
vi.mock('@/contexts/SoundEffectsContext', () => ({
  useSoundEffects: () => new Proxy({}, { get: () => vi.fn() }),
}));
vi.mock('@/hooks/useWordWheelKeyboard', () => ({ useWordWheelKeyboard: () => ({ keyboardFocused: false }) }));
vi.mock('next/dynamic', () => ({ __esModule: true, default: () => () => null }));
vi.mock('@/components/mascot/GameMascotReactions', () => ({ GameMascotReactions: () => null }));
vi.mock('@/hooks/useQuickReactions', () => ({ useQuickReactions: () => ({ floatingReactions: [], dismissReaction: vi.fn() }) }));
vi.mock('@/components/Avatar', () => ({ __esModule: true, default: () => null }));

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

const PUZZLE = { centerLetter: 'A', outerLetters: ['C', 'N', 'E', 'T', 'R', 'S'], allLetters: ['A', 'C', 'N', 'E', 'T', 'R', 'S'] };

beforeEach(() => {
  global.fetch = vi.fn().mockResolvedValue({ ok: false }) as unknown as typeof fetch;
});

describe('MpWordWheel with the real solo wheel', () => {
  it('sends the spelled word to the room and shows the server points in the HUD', async () => {
    const socket = makeSocket();
    render(
      <MpWordWheel socket={socket} username="alice" leaderboard={[{ username: 'alice', score: 0 }, { username: 'bob', score: 3 }]} onQuit={vi.fn()} t={(k) => k} remainingTime={40} totalTime={60} gameLanguage="en" />,
    );
    act(() => socket.fire('wheelRushInit', { puzzle: PUZZLE, startedAt: Date.now() - 60_000 }));
    for (const l of 'CANE') fireEvent.click(document.querySelector(`[data-wheel-letter="${l}"]`)!);
    fireEvent.click(screen.getByTestId('inline-submit-chip'));
    await waitFor(() => expect(socket.emit).toHaveBeenCalledWith('submitWheelWord', { word: 'CANE' }));
    act(() => socket.fire('wheelWordResult', { word: 'CANE', accepted: true, kind: 'locked', score: 11 }));
    await waitFor(() => expect(screen.getByTestId('hud-score')).toHaveAttribute('aria-label', 'common.score: 11'));
    expect(screen.getByRole('progressbar', { name: 'singlePlayer.gameTime' })).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByTestId('mp-wheel-player-bob')).toBeInTheDocument();
  });
});
