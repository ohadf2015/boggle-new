/**
 * quick_play_bail — names the funnel step a player was on when they left
 * mid-round (tab close, back nav, mode switch). The fetch/round events mark
 * progress; without a bail event the mode_selected → round_completed drop has
 * no located step. A completed round is NOT a bail.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QuickPlayHub } from '../QuickPlayHub';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' } }),
}));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: vi.fn() } }));
vi.mock('@/lib/avatar/revealTrigger', () => ({ publishLevelUp: vi.fn() }));
vi.mock('@/components/ui/BackButton', () => ({
  BackButton: ({ label }: any) => <button data-testid="mock-back">{label}</button>,
}));
const goBack = vi.fn();
vi.mock('@/hooks/useBackOneLevel', () => ({
  useBackOneLevel: () => goBack,
}));
vi.mock('../lightningPath', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lightningPath')>();
  return { ...actual, strikeHoldMs: () => 40, STRIKE_HOLD_MS: 40, STRIKE_HOLD_REDUCED_MS: 20 };
});
vi.mock('../adapters/QuickModeAdapter', () => ({
  QuickModeAdapter: ({ config, onDone, onQuit }: any) => (
    <>
      <button data-testid="mock-quit" onClick={() => onQuit()}>quit</button>
      <button
        data-testid="mock-finish"
        onClick={() =>
          onDone({
            mode: config.mode, seed: config.seed, score: 340, perfectScore: 500,
            scorePct: 68, wordsFound: 7, totalWords: 12, durationMs: 60000,
          })
        }
      >
        finish
      </button>
    </>
  ),
}));
vi.mock('../QuickPlayResults', () => ({
  QuickPlayResults: () => <div data-testid="mock-results" />,
}));

import posthog from '@/lib/analytics/lazyPosthog';

const roundPayload = {
  mode: 'blast', seed: 's-1', language: 'en', durationSec: 60,
  grid: [['a']], totalWords: 12, perfectScore: 500,
};

describe('QuickPlayHub — quick_play_bail', () => {
  const fetchMock = vi.fn();
  const capture = () => vi.mocked(posthog.capture);
  const bailCalls = () => capture().mock.calls.filter((c) => c[0] === 'quick_play_bail');

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation((url: string) => {
      if (String(url).includes('/round')) {
        return Promise.resolve({ ok: true, json: async () => roundPayload });
      }
      if (String(url).includes('/submit')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ scorePct: 68, coins: 93, xp: 74, percentileToday: 73, history: [68] }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('leaving mid-round fires quick_play_bail at the round_started step', async () => {
    const { unmount } = render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    unmount();
    expect(bailCalls()).toHaveLength(1);
    expect(bailCalls()[0][1]).toMatchObject({ step: 'round_started', mode: 'blast', roundIndex: 1 });
  });

  it('leaving after mode selection but before board_fetch_started reports the mode_selected step', async () => {
    /* The gap between quick_play_mode_selected and quick_play_board_fetch_started
       is synchronous in handlePlay, so a real unmount can't land in it. Simulate
       the tab close hitting that gap: unmount from inside the board_fetch_started
       capture, before the bail ref advances to board_loading. If the hub never
       sets bailRef at mode selection, the bail below never fires. mockClear
       (clearMocks) doesn't reset once-implementations, so queue them per call. */
    let unmount: () => void = () => undefined;
    capture()
      .mockImplementationOnce(() => undefined) // quick_play_mode_selected
      .mockImplementationOnce((event: string) => {
        if (event === 'quick_play_board_fetch_started') unmount();
      });
    ({ unmount } = render(<QuickPlayHub startMode="blast" />));
    await waitFor(() => expect(bailCalls()).toHaveLength(1));
    expect(bailCalls()[0][1]).toMatchObject({ step: 'mode_selected', mode: 'blast', roundIndex: 1 });
  });

  it('leaving while the board fetch is in flight reports the board_loading step', async () => {
    fetchMock.mockImplementation((url: string) =>
      String(url).includes('/round')
        ? new Promise(() => undefined) // never resolves — the player leaves mid-fetch
        : Promise.resolve({ ok: true, json: async () => ({}) })
    );
    const { unmount } = render(<QuickPlayHub startMode="blast" />);
    await waitFor(() =>
      expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('/round'))).toBe(true)
    );
    unmount();
    expect(bailCalls()).toHaveLength(1);
    expect(bailCalls()[0][1]).toMatchObject({ step: 'board_loading', mode: 'blast' });
  });

  it('a completed round is not a bail — neither on pagehide nor on unmount', async () => {
    const { unmount } = render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    fireEvent.click(screen.getByTestId('mock-finish'));
    await waitFor(() => screen.getByTestId('mock-results'));
    window.dispatchEvent(new Event('pagehide'));
    unmount();
    expect(bailCalls()).toHaveLength(0);
  });

  it('pagehide mid-round fires the bail exactly once (unmount must not repeat it)', async () => {
    const { unmount } = render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    window.dispatchEvent(new Event('pagehide'));
    expect(bailCalls()).toHaveLength(1);
    expect(bailCalls()[0][1]).toMatchObject({ step: 'round_started' });
    unmount();
    expect(bailCalls()).toHaveLength(1);
  });

  it('quitting the round and leaving fires the bail at round_started', async () => {
    const { unmount } = render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    fireEvent.click(screen.getByTestId('mock-quit'));
    expect(goBack).toHaveBeenCalledTimes(1);
    unmount();
    expect(bailCalls()).toHaveLength(1);
    expect(bailCalls()[0][1]).toMatchObject({ step: 'round_started', mode: 'blast' });
  });
});
