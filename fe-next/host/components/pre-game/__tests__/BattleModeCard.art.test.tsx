// @vitest-environment happy-dom
import { vi, describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { BattleModeCard } from '../BattleModeCard';

vi.mock('@/hooks/useExperiment', () => ({ useExperiment: () => ({ variant: 'off' }) }));

const t = (key: string) => key;
const PUBLIC_MODES = ['classic', 'word-hunt', 'wheel-rush', 'blast'] as const;

describe('BattleModeCard — illustrated mode tiles', () => {
  it('every public mode tile carries its own sticker art, decorative to screen readers', () => {
    render(<BattleModeCard selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    for (const mode of PUBLIC_MODES) {
      const art = within(screen.getByTestId(`game-mode-${mode}`)).getByTestId(`mode-art-${mode}`);
      expect(art).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('on a phone the four tiles sit two by two, with the sticker art capped so both rows fit above the START bar', () => {
    render(<BattleModeCard fill selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    expect(screen.getByTestId('game-mode-classic').parentElement!.className).toMatch(/\bgrid-cols-2\b/);
    const art = within(screen.getByTestId('game-mode-blast')).getByTestId('mode-art-blast');
    expect(art.getAttribute('class')).toMatch(/max-\[719px\]:max-h-\[48px\]/);
  });

  it('a filled card never stretches its tile rows apart (tablet showed a tall gap between rows)', () => {
    render(<BattleModeCard fill selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    const grid = screen.getByTestId('game-mode-classic').parentElement!;
    expect(grid.className).not.toMatch(/auto-rows-fr/);
  });

  it('the tile name is still the accessible label (art adds no text)', () => {
    render(<BattleModeCard selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    expect(screen.getByRole('button', { name: 'gameModes.blast.name' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'gameModes.classic.name' })).toHaveAttribute('aria-pressed', 'true');
  });
  it('the chosen tile is tinted + ringed in its mode colour, not flooded solid (START stays the one solid lime)', () => {
    render(<BattleModeCard selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    const tile = screen.getByTestId('game-mode-classic');
    expect(tile).toHaveAttribute('aria-pressed', 'true');
    expect(tile.className).not.toMatch(/\bbg-neo-lime(?![/\w-])/);
    // The tint rides the one highlight that slides between tiles.
    const tint = within(tile).getByTestId('mode-tile-highlight');
    expect(tint.className).toMatch(/\bbg-neo-lime\/\d+/);
    expect(tint.className).not.toMatch(/\bbg-neo-lime(?![/\w-])/);
    expect(tile.className).toContain('border-neo-lime');
  });
});
