import React from 'react';
import { render, screen } from '@testing-library/react';

vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => ({ t: (key: string) => key, language: 'en' }) }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ isAuthenticated: true, profile: { id: 'user-1' } }) }));
vi.mock('@/components/Avatar', () => ({ default: () => <div /> }));

const data = {
  above: null as Record<string, unknown> | null,
  below: null as Record<string, unknown> | null,
  player: null as Record<string, unknown> | null,
  loading: false,
};
vi.mock('@/hooks/useLeagueRivals', () => ({ useLeagueRivals: () => data }));
vi.mock('@/components/rivals/RivalPingButton', () => ({
  RivalPingButton: ({ targetUserId, targetName }: { targetUserId: string; targetName: string }) => (
    <button data-testid="ping" data-target={targetUserId}>{targetName}</button>
  ),
}));

import { LeagueRivalsCard } from '../LeagueRivalsCard';

describe('LeagueRivalsCard ping buttons', () => {
  beforeEach(() => {
    data.above = { userId: 'rival-above', username: 'Alice', customAvatar: null, score: 500, position: 4 };
    data.below = { userId: 'rival-below', username: 'Carol', customAvatar: null, score: 300, position: 6 };
    data.player = { position: 5, score: 400 };
    data.loading = false;
  });

  it('shows a ping for the player above and the player below', () => {
    render(<LeagueRivalsCard />);
    const pings = screen.getAllByTestId('ping');
    expect(pings.map((p) => p.getAttribute('data-target'))).toEqual(['rival-above', 'rival-below']);
  });

  it('shows a ping when only one neighbour exists', () => {
    data.below = null;
    render(<LeagueRivalsCard />);
    expect(screen.getAllByTestId('ping')).toHaveLength(1);
  });

  it("never shows a ping on the viewer's own row", () => {
    data.above = { userId: 'user-1', username: 'Me', customAvatar: null, score: 500, position: 4 };
    render(<LeagueRivalsCard />);
    expect(screen.getAllByTestId('ping').map((p) => p.getAttribute('data-target'))).toEqual(['rival-below']);
  });
});
