import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, v?: Record<string, unknown>) => (v ? `${k}:${JSON.stringify(v)}` : k), language: 'he' }),
}));
vi.mock('next/dynamic', () => ({ default: () => () => null }));

import ArcadeResults from '../ArcadeResults';

const props = { game: 'catch' as const, headline: 'h', onAgain: vi.fn(), onHub: vi.fn() };

describe('ArcadeResults', () => {
  it('Given a guest, then there is exactly one sign-in prompt', () => {
    render(<ArcadeResults {...props} end={{ score: 50 }} settle={{ state: 'guest' }} best={{ best: 50, previous: 0, verdict: 'new' }} />);
    expect(screen.getAllByText(/signIn/)).toHaveLength(1);
  });

  it('Given one coin in Hebrew, then the singular form is used', () => {
    render(<ArcadeResults {...props} end={{ score: 50 }} settle={{ state: 'done', score: 50, coins: 1 }} best={{ best: 90, previous: 90, verdict: null }} />);
    expect(screen.getByText(/holiday.arcade.coins_one/)).toBeInTheDocument();
  });

  it('Given a new best, then it is celebrated', () => {
    render(<ArcadeResults {...props} end={{ score: 700 }} settle={{ state: 'guest' }} best={{ best: 700, previous: 400, verdict: 'new' }} />);
    expect(screen.getByTestId('arcade-best')).toHaveTextContent('holiday.arcade.newBest');
  });

  it('Given a run within 10% of the best, then it says so close and shows the best', () => {
    render(<ArcadeResults {...props} end={{ score: 930 }} settle={{ state: 'guest' }} best={{ best: 1000, previous: 1000, verdict: 'close' }} />);
    const badge = screen.getByTestId('arcade-best');
    expect(badge).toHaveTextContent('holiday.arcade.soClose');
    expect(badge).toHaveTextContent('"gap":70');
    expect(screen.getByText(/holiday.arcade.bestScore/)).toHaveTextContent('1000');
  });

  it('Given an ordinary run, then the best is shown without a badge', () => {
    render(<ArcadeResults {...props} end={{ score: 300 }} settle={{ state: 'guest' }} best={{ best: 1000, previous: 1000, verdict: null }} />);
    expect(screen.queryByTestId('arcade-best')).toBeNull();
    expect(screen.getByText(/holiday.arcade.bestScore/)).toHaveTextContent('1000');
  });
});

describe('ArcadeResults tie', () => {
  it('Given a run equal to the best, then it says tied instead of zero short', () => {
    render(<ArcadeResults {...props} end={{ score: 800 }} settle={{ state: 'guest' }} best={{ best: 800, previous: 800, verdict: 'tie' }} />);
    expect(screen.getByTestId('arcade-best')).toHaveTextContent('holiday.arcade.tieBest');
  });
});

describe('ArcadeResults star goals (exp-arcade-star-goals-v1)', () => {
  const base = { end: { score: 300 }, settle: { state: 'guest' } as const, best: { best: 300, previous: 0, verdict: null } };

  it('Given no goal (control arm), then no stars show', () => {
    render(<ArcadeResults {...props} {...base} />);
    expect(screen.queryByTestId('arcade-stars')).toBeNull();
  });

  it('Given 1 star and the next goal at 25, then it shows the count toward it in the game\'s own words', () => {
    render(<ArcadeResults {...props} {...base} goal={{ game: 'catch', stars: 1, stat: 14, next: 25, bestStars: 1 }} />);
    const stars = screen.getByTestId('arcade-stars');
    expect(stars).toHaveTextContent('holiday.arcade.stars.next');
    expect(stars).toHaveTextContent('14/25');
    expect(stars).toHaveTextContent('holiday.arcade.stars.stat.catch');
    expect(stars).toHaveTextContent('"n":1');
  });

  it('Given all three stars, then it celebrates instead of showing a next goal', () => {
    render(<ArcadeResults {...props} {...base} goal={{ game: 'catch', stars: 3, stat: 44, next: null, bestStars: 3 }} />);
    expect(screen.getByTestId('arcade-stars')).toHaveTextContent('holiday.arcade.stars.all');
    expect(screen.getByTestId('arcade-stars')).not.toHaveTextContent('holiday.arcade.stars.next');
  });

  it('Given a pass-and-play champion, then no stars show even with a goal', () => {
    render(<ArcadeResults {...props} {...base} end={{ score: 300, champion: 'Ana', players: 2 }} goal={{ game: 'catch', stars: 1, stat: 14, next: 25, bestStars: 1 }} />);
    expect(screen.queryByTestId('arcade-stars')).toBeNull();
  });
});

describe('ArcadeResults leaderboard', () => {
  it('Given a board handler, then the rank strip opens the leaderboard; without one there is no strip', () => {
    const onBoard = vi.fn();
    const { rerender } = render(<ArcadeResults {...props} onBoard={onBoard} end={{ score: 300 }} settle={{ state: 'guest' }} best={{ best: 300, previous: 0, verdict: 'new' }} />);
    expect(screen.getByTestId('arcade-rank-strip')).toBeInTheDocument();
    rerender(<ArcadeResults {...props} end={{ score: 300 }} settle={{ state: 'guest' }} best={{ best: 300, previous: 0, verdict: 'new' }} />);
    expect(screen.queryByTestId('arcade-rank-strip')).toBeNull();
  });
});

describe('ArcadeResults recap', () => {
  it('Given a solo round with counts, then each count shows with its label', () => {
    render(<ArcadeResults {...props} end={{ score: 300, recap: { caught: 31, bestCombo: 9 } }} settle={{ state: 'guest' }} best={{ best: 300, previous: 0, verdict: null }} />);
    const recap = screen.getByTestId('arcade-recap');
    expect(recap).toHaveTextContent('31');
    expect(recap).toHaveTextContent('holiday.arcade.recap.caught');
    expect(recap).toHaveTextContent('holiday.arcade.recap.bestCombo');
  });

  it('Given a pass-and-play champion, then no recap shows', () => {
    render(<ArcadeResults {...props} end={{ score: 300, champion: 'Ana', players: 2, recap: { caught: 31 } }} settle={{ state: 'guest' }} best={{ best: 300, previous: 0, verdict: null }} />);
    expect(screen.queryByTestId('arcade-recap')).toBeNull();
  });
});

describe('ArcadeResults recap with stars', () => {
  it('Given the star goal already shows the graded count, then the recap leaves it out', () => {
    render(<ArcadeResults {...props} end={{ score: 300, recap: { caught: 31, bestCombo: 9 } }} settle={{ state: 'guest' }} best={{ best: 300, previous: 0, verdict: null }} goal={{ game: 'catch', stars: 1, stat: 31, next: 60, bestStars: 1 }} />);
    expect(screen.getByTestId('arcade-recap')).not.toHaveTextContent('holiday.arcade.recap.caught');
    expect(screen.getByTestId('arcade-recap')).toHaveTextContent('holiday.arcade.recap.bestCombo');
  });
});

describe('ArcadeResults standings', () => {
  it('Given a pass-and-play round, then every player is listed with their score, best first', () => {
    const standings = [
      { name: 'Noa', color: 'neo-pink' as const, score: 340, place: 1 },
      { name: 'Avi', color: 'neo-lime' as const, score: 210, place: 2 },
    ];
    render(<ArcadeResults {...props} end={{ score: 210, players: 2, champion: 'Noa', championScore: 340, standings }} settle={{ state: 'guest' }} best={{ best: 380, previous: 380, verdict: null }} />);
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['1Noa340', '2Avi210']);
  });
});
