import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MobileRankIndicator } from '../MobileRankIndicator';

vi.mock('@/components/motion/AdaptiveMotion', () => ({
  AdaptiveMotion: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const t = (k: string) => k;

describe('MobileRankIndicator order', () => {
  it('ranks by score even when the board arrives in seat order', () => {
    render(
      <MobileRankIndicator
        leaderboard={[
          { username: 'me', score: 10 },
          { username: 'Donut', score: 54 },
          { username: 'Ada', score: 30 },
        ]}
        currentUsername="me"
        t={t}
      />,
    );
    expect(screen.getByText('#3')).toBeInTheDocument();
    expect(screen.queryByText('multiplayer.rank.leading')).not.toBeInTheDocument();
  });

  it('still says leading when I have the top score', () => {
    render(
      <MobileRankIndicator
        leaderboard={[
          { username: 'Donut', score: 5 },
          { username: 'me', score: 40 },
        ]}
        currentUsername="me"
        t={t}
      />,
    );
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('multiplayer.rank.leading')).toBeInTheDocument();
  });
});
