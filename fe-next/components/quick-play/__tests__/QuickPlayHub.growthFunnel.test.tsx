/**
 * Quick Play growth funnel — the growth: twins of the raw quick_play_* captures.
 * Production evidence (7d): quick_play_bail fired for 31 users while
 * growth:mode_selected fired for 3 and growth:round_started / round_completed
 * for zero — the hub only captured the raw quick_play_* names, so the funnel
 * the bail-point analysis queries had no quick-play rows at all. These tests
 * pin the twins: growth:mode_selected must fire on selection (before a bail
 * can name step='mode_selected'), and fetch/round/completion must each emit
 * their growth: event.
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
vi.mock('@/utils/growthTracking', () => ({
  trackGrowthEvent: vi.fn(),
  trackModeSelected: vi.fn(),
}));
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
import { trackGrowthEvent, trackModeSelected } from '@/utils/growthTracking';

const roundPayload = {
  mode: 'blast', seed: 's-1', language: 'en', durationSec: 60,
  grid: [['a']], totalWords: 12, perfectScore: 500,
};

describe('QuickPlayHub — growth: quick-play funnel', () => {
  const fetchMock = vi.fn();
  const capture = () => vi.mocked(posthog.capture);
  const growth = () => vi.mocked(trackGrowthEvent);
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

  it('fires growth:mode_selected on selection — before any bail can name that step', async () => {
    const { unmount } = render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    expect(vi.mocked(trackModeSelected)).toHaveBeenCalledWith('blast', 'quick_play');
    unmount();
    expect(bailCalls()).toHaveLength(1);
    const selectedOrder = vi.mocked(trackModeSelected).mock.invocationCallOrder[0];
    const bailOrder = capture().mock.invocationCallOrder[
      capture().mock.calls.findIndex((c) => c[0] === 'quick_play_bail')
    ];
    expect(selectedOrder).toBeLessThan(bailOrder);
  });

  it('fires growth:board_fetch_started and growth:round_started during the round setup', async () => {
    render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    expect(growth()).toHaveBeenCalledWith(
      'board_fetch_started',
      expect.objectContaining({ gameMode: 'blast', roundIndex: 1 })
    );
    expect(growth()).toHaveBeenCalledWith(
      'round_started',
      expect.objectContaining({ gameMode: 'blast', roundIndex: 1, durationSec: 60 })
    );
  });

  it('fires growth:round_completed when the round finishes', async () => {
    render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    fireEvent.click(screen.getByTestId('mock-finish'));
    await waitFor(() => screen.getByTestId('mock-results'));
    expect(growth()).toHaveBeenCalledWith(
      'round_completed',
      expect.objectContaining({ gameMode: 'blast', scorePct: 68, roundIndex: 1 })
    );
  });
});
