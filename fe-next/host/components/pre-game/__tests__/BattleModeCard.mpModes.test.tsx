// @vitest-environment happy-dom
import { vi, describe, it, expect } from 'vitest';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { BattleModeCard } from '../BattleModeCard';

const t = (key: string) => key;

const baseProps = {
  selectedGameMode: 'classic' as const,
  setSelectedGameMode: vi.fn(),
  t,
};

describe('BattleModeCard — MP mode list (Ohad 2026-09-27)', () => {
  it('offers exactly the four MP modes, in order: classic, word hunt, wheel rush, blast (no Random, no how-to tile)', () => {
    render(<BattleModeCard {...baseProps} isAdmin />);
    const tiles = screen.getAllByRole('button').map((b) => b.getAttribute('data-testid'));
    expect(tiles).toEqual(['game-mode-classic', 'game-mode-word-hunt', 'game-mode-wheel-rush', 'game-mode-blast']);
    expect(screen.queryByTestId('game-mode-random')).toBeNull();
    expect(screen.queryByTestId('lobby-how-to-play')).toBeNull();
  });

  it('Given a stored Random pick, Then Classic shows as the picked tile', () => {
    render(<BattleModeCard {...baseProps} selectedGameMode="random" />);
    expect(screen.getByTestId('game-mode-classic')).toHaveAttribute('aria-pressed', 'true');
  });

  it('Given a joiner (read-only), Then the tiles show the host pick and cannot be changed', () => {
    const setSelectedGameMode = vi.fn();
    render(<BattleModeCard {...baseProps} readOnly selectedGameMode="blast" setSelectedGameMode={setSelectedGameMode} />);
    const blast = screen.getByTestId('game-mode-blast');
    expect(blast).toHaveAttribute('aria-pressed', 'true');
    expect(blast).toBeDisabled();
    screen.getByTestId('game-mode-classic').click();
    expect(setSelectedGameMode).not.toHaveBeenCalled();
  });

  it('When the pick moves, Then one shared highlight marks the picked tile (it slides between tiles)', () => {
    const { rerender } = render(<BattleModeCard {...baseProps} readOnly selectedGameMode="classic" />);
    expect(screen.getAllByTestId('mode-tile-highlight')).toHaveLength(1);
    expect(screen.getByTestId('game-mode-classic')).toContainElement(screen.getByTestId('mode-tile-highlight'));
    rerender(<BattleModeCard {...baseProps} readOnly selectedGameMode="wheel-rush" />);
    expect(screen.getAllByTestId('mode-tile-highlight')).toHaveLength(1);
    expect(screen.getByTestId('game-mode-wheel-rush')).toContainElement(screen.getByTestId('mode-tile-highlight'));
  });

  it('hides the in-work modes from ordinary hosts (admin flag alone too)', () => {
    render(<BattleModeCard {...baseProps} isAdmin />);
    expect(screen.queryByTestId('game-mode-crossword')).not.toBeInTheDocument();
    expect(screen.queryByTestId('game-mode-word-tower')).not.toBeInTheDocument();
  });

  it('offers crossword (never the retired MP word-tower) to hosts who can see in-work modes', () => {
    render(<BattleModeCard {...baseProps} showInWorkModes />);
    expect(screen.getByTestId('game-mode-crossword')).toBeInTheDocument();
    expect(screen.queryByTestId('game-mode-word-tower')).not.toBeInTheDocument();
  });

  it('offers crossword only in rooms whose language has puzzles', () => {
    const { unmount } = render(<BattleModeCard {...baseProps} showInWorkModes language="he" />);
    expect(screen.getByTestId('game-mode-crossword')).toBeInTheDocument();
    unmount();
    render(<BattleModeCard {...baseProps} showInWorkModes language="fr" />);
    expect(screen.queryByTestId('game-mode-crossword')).not.toBeInTheDocument();
  });

  it.each(['ja', 'es', 'ru'])('offers crossword in %s rooms', (language) => {
    render(<BattleModeCard {...baseProps} showInWorkModes language={language} />);
    expect(screen.getByTestId('game-mode-crossword')).toBeInTheDocument();
  });

  it('falls back to classic when the room switches to a language without crossword', () => {
    const setSelectedGameMode = vi.fn();
    render(<BattleModeCard {...baseProps} setSelectedGameMode={setSelectedGameMode} selectedGameMode="crossword" showInWorkModes language="fr" />);
    expect(setSelectedGameMode).toHaveBeenCalledWith('classic');
  });

  it('leaves non-picker selections (e.g. classroom wordcraft) alone', () => {
    const setSelectedGameMode = vi.fn();
    render(<BattleModeCard {...baseProps} setSelectedGameMode={setSelectedGameMode} selectedGameMode={'wordcraft' as never} language="ja" />);
    expect(setSelectedGameMode).not.toHaveBeenCalled();
  });
});
