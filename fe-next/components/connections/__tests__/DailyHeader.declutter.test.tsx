import React from 'react';
import { render, screen } from '@testing-library/react';
import DailyHeader from '../DailyHeader';
import { rankFor } from '@/lib/connections/progress';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (k: string) => k, language: 'en' }) }));

const base = {
  score: 3,
  currentIndex: 0,
  total: 5,
  attemptsLeft: 4,
  solvedIndices: new Set<number>(),
  difficulties: ['easy', 'easy', 'medium', 'hard', 'hard'],
  standing: rankFor(0),
  onRankUpShown: () => {},
};

describe('Connections daily header on a phone', () => {
  it('Given a run in progress, Then it shows score, tries and the journey track once, with no duplicate "1 / 5" and no idle rank bar', () => {
    render(<DailyHeader {...base} rankUpId={null} />);
    expect(screen.getByTestId('daily-score')).toBeInTheDocument();
    expect(screen.getByTestId('daily-attempts')).toBeInTheDocument();
    expect(screen.queryByTestId('daily-progress')).toBeNull();
    expect(screen.queryByTestId('rank-badge')).toBeNull();
  });

  it('Given a rank-up, Then the rank badge appears for that moment', () => {
    render(<DailyHeader {...base} rankUpId={'plankPicker' as never} />);
    expect(screen.getByTestId('rank-badge')).toBeInTheDocument();
  });

  it('Given the desktop rail, Then the rank stays visible', () => {
    render(<DailyHeader {...base} rankUpId={null} variant="rail" />);
    expect(screen.getByTestId('rank-badge')).toBeInTheDocument();
  });
});
