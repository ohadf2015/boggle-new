import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { AllGames } from '../AllGames';

describe('AllGames', () => {
  it('given the home, then every live game is listed once, grouped, with its link', () => {
    render(<AllGames lang="en" t={(k) => k} />);
    const section = screen.getByTestId('hp-all-games-list');
    const hrefs = within(section).getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual([
      '/en/daily',
      '/en/daily/word-hunt',
      '/en/daily-word-wheel',
      '/en/connections',
      '/en/quick-play?mode=classic',
      '/en/blast',
      '/en/singleplayer?preset=earthquake',
      '/en/quick-play?mode=wheel-rush',
      '/en/word-tower',
      '/en/quick-play?weekly=1',
      '/en/word-craft',
      '/en/adventure',
      '/en/brain',
      '/en/multiplayer',
      '/en/party',
    ]);
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'homePlay.allGames.daily',
      'homePlay.allGames.solo',
      'homePlay.allGames.friends',
    ]);
  });

  it('given another locale, then links keep that locale', () => {
    render(<AllGames lang="he" t={(k) => k} />);
    for (const a of screen.getAllByRole('link')) expect(a.getAttribute('href')).toMatch(/^\/he\//);
  });
});
