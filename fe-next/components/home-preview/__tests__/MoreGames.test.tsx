import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MoreGames } from '../MoreGames';

describe('MoreGames', () => {
  it('given the home, then the kept modes are one tap away and the retired ones are off the shelf', () => {
    render(<MoreGames lang="sv" t={(k) => k} />);
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['/sv/word-tower', '/sv/blast', '/sv/connections', '/sv/quick-play?weekly=1', '/sv/singleplayer?preset=earthquake']));
    for (const gone of ['/sv/word-craft', '/sv/adventure', '/sv/brain']) expect(hrefs).not.toContain(gone);
  });

  it('given a phone, then the cards load one still frame each and only desktop gets the animated mascots', () => {
    const { container } = render(<MoreGames lang="he" t={(k) => k} />);
    const imgs = screen.getAllByTestId('hp-game-art') as HTMLImageElement[];
    expect(imgs.length).toBe(2);
    for (const img of imgs) expect(img.getAttribute('src')).toMatch(/^\/mascot\/stills\/.+\.webp$/);
    const sources = Array.from(container.querySelectorAll('picture source'));
    expect(sources).toHaveLength(2);
    for (const s of sources) expect(s.getAttribute('media')).toBe('(min-width: 1024px)');
  });

  it('given the shelf, then Word Tower sits last and its daily climb is not promoted at all', () => {
    render(<MoreGames lang="en" t={(k) => k} />);
    const shelf = screen.getByTestId('hp-games').querySelector('ul')!;
    const shelfHrefs = Array.from(shelf.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(shelfHrefs).toEqual(['/en/blast', '/en/connections', '/en/singleplayer?preset=earthquake', '/en/quick-play?weekly=1', '/en/word-tower']);
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).not.toContain('/en/word-tower/daily');
    expect(screen.queryByTestId('hp-games-more')).toBeNull();
  });

  it('given an admin shelf with Crossword, then Word Tower is still last', () => {
    render(<MoreGames lang="en" t={(k) => k} showCrossword />);
    const shelf = screen.getByTestId('hp-games').querySelector('ul')!;
    const shelfHrefs = Array.from(shelf.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(shelfHrefs.at(-1)).toBe('/en/word-tower');
    expect(shelfHrefs).toContain('/en/crossword');
  });

  it('given every still, then the file exists and stays small', async () => {
    const { statSync } = await import('node:fs');
    const { join } = await import('node:path');
    const { container } = render(<MoreGames lang="en" t={(k) => k} />);
    for (const img of Array.from(container.querySelectorAll('img[data-testid="hp-game-art"]'))) {
      const size = statSync(join(process.cwd(), 'public', img.getAttribute('src')!)).size;
      expect(size).toBeLessThan(20_000);
    }
  });

  it('given an admin or beta tester, then Crossword is on the shelf; everyone else does not see it', () => {
    const { unmount } = render(<MoreGames lang="he" t={(k) => k} showCrossword />);
    expect(screen.getByRole('link', { name: /crossword\.name/ }).getAttribute('href')).toBe('/he/crossword');
    unmount();
    render(<MoreGames lang="he" t={(k) => k} />);
    expect(screen.queryByRole('link', { name: /crossword\.name/ })).toBeNull();
  });
});
