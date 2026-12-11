import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QuickPlayResults } from '../QuickPlayResults';
import { buildTodayPlan } from '@/lib/quickPlay/todayPlan';
import type { QuickRoundResult, QuickSubmitOutcome } from '../types';

const onDailyClick = vi.fn();
const state: { value: ReturnType<typeof makeState> } = { value: makeState({}) };
function makeState(played: Record<string, boolean>) {
  const plan = buildTodayPlan(played, 'en');
  return {
    plan,
    streak: 3,
    daily: plan.next ? { label: `today:${plan.next.id}`, href: plan.next.href, onClick: onDailyClick } : undefined,
  };
}
vi.mock('../useTodayPlan', () => ({ useTodayPlan: () => state.value }));
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string) => k, language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, profile: null }),
}));
vi.mock('@/utils/confettiUtils', () => ({ fireConfetti: vi.fn() }));
vi.mock('@/utils/haptics/HapticsManager', () => ({ haptics: { success: vi.fn() } }));
vi.mock('@/components/daily/RivalCompareCard', () => ({ default: () => null }));
vi.mock('@/hooks/useReducedMotion', () => ({ __esModule: true, default: vi.fn(() => false), useReducedMotion: vi.fn(() => false) }));

const result: QuickRoundResult = {
  mode: 'classic', seed: 's-1', score: 340, perfectScore: 500, scorePct: 68,
  wordsFound: 7, totalWords: 12, durationMs: 60000,
};
const outcome: QuickSubmitOutcome = {
  scorePct: 68, coins: 93, xp: 74, percentileToday: 73, history: [68], totalPoints: 900,
};

function renderResults() {
  return render(
    <QuickPlayResults result={result} outcome={outcome} rival={null} onNextRound={vi.fn()} onChallenge={vi.fn()} />
  );
}

describe('QuickPlayResults today plan', () => {
  it('shows the plan and puts the next daily game in the bar before the day is cleared', () => {
    state.value = makeState({});
    renderResults();
    expect(screen.getByTestId('quick-today-plan')).toBeInTheDocument();
    expect(screen.getByTestId('quick-today-plan-board')).toHaveAttribute('data-done');
    expect(screen.getByTestId('quick-today-plan-streak')).toBeInTheDocument();
    const daily = screen.getByTestId('quick-results-daily');
    expect(daily).toHaveAttribute('href', '/en/daily/word-wheel');
    expect(daily).toHaveTextContent('today:word-wheel');
    expect(screen.getByTestId('quick-results-next')).toBeInTheDocument();
    expect(screen.queryByTestId('quick-next-mode-picker')).toBeNull();
    fireEvent.click(daily);
    expect(onDailyClick).toHaveBeenCalledTimes(1);
    // The smaller avatar leaves room for the whole plan above the bar on a phone.
    expect(screen.getByTestId('results-avatar-stage').className).toContain('h-[min(22dvh,180px)]');
  });

  it('marks Word Wheel done and points at Word Hunt next', () => {
    state.value = makeState({ 'word-wheel': true });
    renderResults();
    expect(screen.getByTestId('quick-today-plan-word-wheel')).toHaveAttribute('data-done');
    expect(screen.getByTestId('quick-results-daily')).toHaveAttribute('href', '/en/daily/word-hunt');
  });

  it('goes back to the rank bar and the mode chips once the day is cleared', () => {
    state.value = makeState({ 'word-wheel': true, 'word-hunt': true });
    renderResults();
    expect(screen.queryByTestId('quick-today-plan')).toBeNull();
    expect(screen.queryByTestId('quick-results-daily')).toBeNull();
    expect(screen.getByTestId('quick-hero-rank')).toBeInTheDocument();
    expect(screen.getByTestId('quick-next-mode-picker')).toBeInTheDocument();
    expect(screen.getByTestId('results-avatar-stage').className).toContain('h-[min(34dvh,290px)]');
  });
});
