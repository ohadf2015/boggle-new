import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { DailyResultsHook } from '../DailyResultsHook';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/en/daily/word-hunt',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('@/components/results/ResultsSocialSlot', () => ({
  ResultsSocialSlot: (p: { holdNamePrompt?: boolean; holdGuestSave?: boolean; rival?: unknown }) => <div data-testid="results-social-slot" data-hold-name={String(!!p.holdNamePrompt)} data-hold-ask={String(!!p.holdGuestSave)} data-rival={String(p.rival)} />,
}));

const playedStatus = {
  today: { wordHunt: false, wordWheel: true, wordTower: false, connections: false },
  streak: { current: 4, longest: 9 },
  loading: false,
  refresh: vi.fn(),
};
vi.mock('@/hooks/useDailyPlayedStatus', () => ({ useDailyPlayedStatus: () => playedStatus }));

function renderHook(extra?: React.ReactNode) {
  return render(
    <LanguageProvider initialLanguage="en">
      <DailyResultsHook mode="word-hunt" score={420}>{extra}</DailyResultsHook>
    </LanguageProvider>,
  );
}

describe('DailyResultsHook', () => {
  it('Given mode extras and the social block, Then all of it sits in one card (one group, not a stack of cards)', () => {
    renderHook(<p data-testid="extra">chest</p>);
    const card = screen.getByTestId('daily-results-hook-card');
    expect(card).toContainElement(screen.getByTestId('daily-results-hook'));
    expect(card).toContainElement(screen.getByTestId('extra'));
    expect(card).toContainElement(screen.getByTestId('results-social-slot'));
  });

  it('Given the rivals block under the hero, Then the social slot shows no second, differently picked rival', () => {
    renderHook();
    expect(screen.getByTestId('results-social-slot')).toHaveAttribute('data-rival', 'null');
  });

  it('Given a live streak, Then the line shows it from the same played-status source the hub uses', () => {
    renderHook();
    expect(screen.getByTestId('daily-results-streak')).toHaveTextContent('4');
  });

  it('Given the score post has not landed, Then the mode just finished already counts toward today', () => {
    renderHook();
    expect(screen.getByTestId('daily-trail-count')).toHaveTextContent('2/3');
  });

  it('Given Word Tower\'s own daily results, Then the climb does not count toward the daily challenge', () => {
    render(
      <LanguageProvider initialLanguage="en">
        <DailyResultsHook mode="word-tower" score={12} />
      </LanguageProvider>,
    );
    expect(screen.getByTestId('daily-trail-count')).toHaveTextContent('1/3');
  });

  it('Given any finish, Then it says when the next dailies arrive', () => {
    renderHook();
    expect(screen.getByTestId('daily-results-next-in').textContent).toMatch(/\d{2}:\d{2}/);
  });

  it('Given the daily screens carry their own guest name editor, Then the social slot holds its name prompt back', () => {
    renderHook();
    expect(screen.getByTestId('results-social-slot')).toHaveAttribute('data-hold-name', 'true');
    expect(screen.getByTestId('results-social-slot')).toHaveAttribute('data-hold-ask', 'true');
  });
});
