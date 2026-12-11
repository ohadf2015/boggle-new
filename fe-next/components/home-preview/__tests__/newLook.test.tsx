import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MoreGames } from '../MoreGames';
import { NewLookNote } from '../NewLookNote';

const session = vi.hoisted(() => ({ has: false }));
const rounds = vi.hoisted(() => ({ n: 0 }));
vi.mock('@/utils/onboardingStorage', () => ({ hasSupabaseSession: () => session.has }));
vi.mock('@/lib/quickPlay/guestProgress', () => ({ quickRoundsPlayed: () => rounds.n }));

const t = (k: string) => k;

describe('the new home', () => {
  beforeEach(() => {
    localStorage.clear();
    session.has = false;
    rounds.n = 0;
  });

  it('keeps the weekly board reachable; the daily tower is no longer promoted on the home', () => {
    render(<MoreGames lang="en" t={t} />);
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/en/quick-play?weekly=1');
    expect(hrefs).not.toContain('/en/word-tower/daily');
  });

  it('tells a returning player about the new look once, with a way down to all games', () => {
    rounds.n = 3;
    const first = render(<NewLookNote t={t} streak={0} />);
    expect(screen.getByTestId('hp-new-look').getAttribute('href')).toBe('#hp-all-games');
    first.unmount();
    render(<NewLookNote t={t} streak={0} />);
    expect(screen.queryByTestId('hp-new-look')).toBeNull();
  });

  it('says nothing to a first-time visitor', () => {
    render(<NewLookNote t={t} streak={0} />);
    expect(screen.queryByTestId('hp-new-look')).toBeNull();
  });
});
