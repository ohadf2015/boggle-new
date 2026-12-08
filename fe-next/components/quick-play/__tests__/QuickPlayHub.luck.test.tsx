/** Guest variable reward in Quick Play. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QuickPlayHub } from '../QuickPlayHub';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null }),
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
            mode: config.mode, seed: config.seed, score: finish.score, perfectScore: 500,
            scorePct: finish.scorePct, wordsFound: 7, totalWords: 12, durationMs: 60000,
          })
        }
      >
        finish
      </button>
    </>
  ),
}));
const seen: { outcome?: any } = {};
const finish = { scorePct: 68, score: 340 };
vi.mock('../QuickPlayResults', () => ({
  QuickPlayResults: ({ outcome }: any) => {
    seen.outcome = outcome;
    return <div data-testid="mock-results" />;
  },
}));

import { getGuestProgress, quickCoinsFor } from '@/lib/quickPlay/guestProgress';

// 'g1' rolls lucky for a guest (pure hash of guest|seed), so the test needs no randomness stub.
const roundPayload = {
  mode: 'blast', seed: 'g1', language: 'en', durationSec: 60,
  grid: [['a']], totalWords: 12, perfectScore: 500,
};

describe('QuickPlayHub — a guest\'s lucky round', () => {
  beforeEach(() => {
    localStorage.clear();
    Object.assign(finish, { scorePct: 68, score: 340 });
    vi.stubGlobal('fetch', vi.fn((url: string) =>
      Promise.resolve(String(url).includes('/round')
        ? { ok: true, json: async () => roundPayload }
        : { ok: false, status: 401, json: async () => ({}) })));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('an empty round shows no roll', async () => {
    Object.assign(finish, { scorePct: 0, score: 0 });
    render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    fireEvent.click(screen.getByTestId('mock-finish'));
    await waitFor(() => screen.getByTestId('mock-results'));
    expect(seen.outcome.luck).toBeNull();
  });

  it('shows the roll on results and banks the bonus with the pending coins', async () => {
    render(<QuickPlayHub startMode="blast" />);
    await waitFor(() => screen.getByTestId('mock-finish'));
    fireEvent.click(screen.getByTestId('mock-finish'));
    await waitFor(() => screen.getByTestId('mock-results'));
    const base = quickCoinsFor(68);
    expect(seen.outcome.luck).toEqual({ tier: 'lucky', multiplier: 2, bonusCoins: base });
    expect(seen.outcome.coins).toBe(base * 2);
    expect(getGuestProgress().coinsPending).toBe(base * 2);
  });
});
