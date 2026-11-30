import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key: string, fallback?: string | Record<string, string | number>, params?: Record<string, string | number>) => {
      const p = typeof fallback === 'object' ? fallback : params;
      return p ? `${key}:${JSON.stringify(p)}` : key;
    },
    language: 'en',
    dir: 'ltr',
  }),
}));
vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ fill: _f, priority: _p, unoptimized: _u, ...p }: Record<string, unknown>) => React.createElement('img', p as never),
}));

import { FirstDayCard } from '../FirstDayCard';
import { buildFirstDayGoals } from '../firstDayGoals';

describe('<FirstDayCard>', () => {
  it('given a fresh student, then each goal shows with its progress and nothing is a bare zero wall', () => {
    render(<FirstDayCard goals={buildFirstDayGoals({ hasClass: false, stars: 0, streak: 0 })} hasClass={false} />);
    expect(screen.getByTestId('academy-first-day-join')).toHaveAttribute('data-done', 'false');
    expect(screen.getByTestId('academy-first-day-stars')).toHaveTextContent('student.firstDay.stars:{"count":3}');
    expect(screen.getByTestId('academy-first-day-flame')).toHaveTextContent('student.firstDay.flame');
    expect(screen.getByText('student.firstDay.chestHint')).toBeInTheDocument();
  });

  it('given a student in a class, then the caption says today game starts the class streak', () => {
    render(<FirstDayCard goals={buildFirstDayGoals({ hasClass: true, stars: 1, streak: 0 })} hasClass />);
    expect(screen.getByTestId('academy-first-day-join')).toHaveAttribute('data-done', 'true');
    expect(screen.getByText('student.firstDay.classStreakHint')).toBeInTheDocument();
  });

  it('given every goal met, then the card renders nothing', () => {
    const { container } = render(
      <FirstDayCard goals={buildFirstDayGoals({ hasClass: true, stars: 3, streak: 1 })} hasClass />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe('<FirstDayCard> on a phone', () => {
  it('keeps the three goals in one row at every width, so the card never grows into the map', () => {
    render(<FirstDayCard goals={buildFirstDayGoals({ hasClass: true, stars: 0, streak: 0 })} hasClass />);
    const list = screen.getByTestId('academy-first-day-join').parentElement!;
    expect(list.className).toMatch(/\bgrid-cols-3\b/);
    expect(list.className).not.toMatch(/grid-cols-1/);
  });

  it('drops its own chest art when the real chest badge sits beside it', () => {
    const { container } = render(<FirstDayCard goals={buildFirstDayGoals({ hasClass: true, stars: 0, streak: 0 })} hasClass chestArt={false} />);
    expect(container.querySelector('img')).toBeNull();
  });
});

describe('<FirstDayCard> hint line', () => {
  it('is spoken but not drawn on a phone, where the goals row already says it', () => {
    render(<FirstDayCard goals={buildFirstDayGoals({ hasClass: true, stars: 0, streak: 0 })} hasClass />);
    expect(screen.getByText('student.firstDay.classStreakHint').className).toMatch(/max-sm:sr-only/);
  });
});
