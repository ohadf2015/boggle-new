import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QuickPlayResults } from '../QuickPlayResults';
import type { QuickRoundResult, QuickSubmitOutcome } from '../types';

const capture = vi.fn();
vi.mock('../useTodayPlan', () => ({
  // Day already cleared: these tests cover the screen without today's plan.
  useTodayPlan: () => ({ plan: { steps: [], requiredDone: 2, requiredTotal: 2, next: null }, streak: 0 }),
}));
vi.mock('@/lib/analytics/lazyPosthog', () => ({ default: { capture: (...a: unknown[]) => capture(...a) } }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, p?: Record<string, unknown>) => (p ? `${k}:${JSON.stringify(p)}` : k), language: 'en' }),
}));
vi.mock('@/utils/confettiUtils', () => ({ fireConfetti: vi.fn() }));
vi.mock('@/utils/haptics/HapticsManager', () => ({ haptics: { success: vi.fn() } }));
vi.mock('@/components/daily/RivalCompareCard', () => ({ default: () => null }));
vi.mock('@/hooks/useReducedMotion', () => ({ __esModule: true, default: vi.fn(() => true), useReducedMotion: vi.fn(() => true) }));

const result: QuickRoundResult = {
  mode: 'classic', seed: 's-1', score: 340, perfectScore: 500, scorePct: 68,
  wordsFound: 7, totalWords: 12, durationMs: 60000,
};
const outcome: QuickSubmitOutcome = { scorePct: 68, coins: 93, xp: 74, percentileToday: 73, history: [68], totalPoints: 900 };

const renderWith = (o: QuickSubmitOutcome) =>
  render(<QuickPlayResults result={result} outcome={o} rival={null} onNextRound={vi.fn()} onChallenge={vi.fn()} />);

describe('QuickPlayResults lucky round', () => {
  beforeEach(() => {
    capture.mockClear();
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: async () => ({ entries: [] }) })));
  });

  it('shows no stamp on a plain round', () => {
    renderWith({ ...outcome, luck: null });
    expect(screen.queryByTestId('quick-round-luck')).toBeNull();
  });

  it('stamps a jackpot round with its multiplier and reports that it was seen', () => {
    renderWith({ ...outcome, coins: 279, luck: { tier: 'jackpot', multiplier: 3, bonusCoins: 186 } });
    expect(screen.getByTestId('quick-round-luck').textContent).toContain('quickPlay.luck.jackpot');
    expect(screen.getByTestId('quick-round-luck').textContent).toContain('"multiplier":3');
    expect(capture).toHaveBeenCalledWith('growth:round_luck_shown', expect.objectContaining({ tier: 'jackpot', mode: 'classic', bonus_coins: 186 }));
  });
});
