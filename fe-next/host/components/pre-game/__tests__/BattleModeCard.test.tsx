// @vitest-environment happy-dom
import { vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BattleModeCard } from '../BattleModeCard';

vi.mock('framer-motion', () => {
  const Btn = React.forwardRef<HTMLButtonElement, React.ComponentProps<'button'> & Record<string, unknown>>(
    ({ children, initial, animate, exit, transition, whileTap, ...props }, ref) => (
      <button ref={ref} {...props}>{children}</button>
    ),
  );
  const Div = React.forwardRef<HTMLDivElement, React.ComponentProps<'div'> & Record<string, unknown>>(
    ({ children, initial, animate, exit, transition, ...props }, ref) => (
      <div ref={ref} {...props}>{children}</div>
    ),
  );
  const Span = React.forwardRef<HTMLSpanElement, React.ComponentProps<'span'> & Record<string, unknown>>(
    ({ children, initial, animate, exit, transition, ...props }, ref) => (
      <span ref={ref} {...props}>{children}</span>
    ),
  );
  Btn.displayName = 'MotionBtn';
  Div.displayName = 'MotionDiv';
  Span.displayName = 'MotionSpan';
  return {
    m: { button: Btn, div: Div, span: Span },
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

const t = (key: string) => key;

it('the rule line reads at 16px on a phone, for host and joiner', () => {
  const { rerender } = render(<BattleModeCard selectedGameMode="classic" t={t} />);
  expect(screen.getByText('gameModes.classic.description')).toHaveClass('max-[719px]:text-base');
  rerender(<BattleModeCard readOnly selectedGameMode="classic" t={t} />);
  expect(screen.getByText('gameModes.classic.description')).toHaveClass('max-[719px]:text-base');
});

describe('BattleModeCard — Blast visibility', () => {
  // Blast is offered to ALL players now (gate removed after MP-blast parity —
  // BattleModeCard.tsx). These assert the public contract; isAdmin no longer
  // gates Blast (it only gates the Word Tower preview).
  const baseProps = {
    selectedGameMode: 'classic' as const,
    setSelectedGameMode: vi.fn(),
    t,
  };

  it('shows Blast in the picker for admins', () => {
    render(<BattleModeCard {...baseProps} isAdmin={true} />);
    expect(screen.getByTestId('game-mode-blast')).toBeInTheDocument();
  });

  it('shows Blast in the picker for non-admins too', () => {
    render(<BattleModeCard {...baseProps} isAdmin={false} />);
    expect(screen.getByTestId('game-mode-blast')).toBeInTheDocument();
  });

  it('shows Blast when isAdmin is undefined', () => {
    render(<BattleModeCard {...baseProps} />);
    expect(screen.getByTestId('game-mode-blast')).toBeInTheDocument();
  });

  it('shows other modes regardless of admin status', () => {
    render(<BattleModeCard {...baseProps} isAdmin={false} />);
    expect(screen.queryByTestId('game-mode-random')).toBeNull();
    expect(screen.getByTestId('game-mode-classic')).toBeInTheDocument();
    expect(screen.getByTestId('game-mode-word-hunt')).toBeInTheDocument();
    expect(screen.getByTestId('game-mode-wheel-rush')).toBeInTheDocument();
  });
});

describe('BattleModeCard — Showcase cards (expand selected on click)', () => {
  const baseProps = {
    selectedGameMode: 'classic' as const,
    setSelectedGameMode: vi.fn(),
    t,
  };

  // To keep the grid short, ONLY the selected mode reveals its one-line rule;
  // the other cards stay compact (icon + name). getModeDescription() routes
  // through the gameModes.*.description i18n keys, so with the identity `t` the
  // description renders as its key string.
  it('shows the description only for the selected mode', () => {
    render(<BattleModeCard {...baseProps} isAdmin={false} />);
    // Selected = classic → its description is visible…
    expect(screen.getByText('gameModes.classic.description')).toBeInTheDocument();
    // …while unselected modes do NOT spend vertical space on a description.
    expect(screen.queryByText('gameModes.randomDescription')).toBeNull();
    expect(screen.queryByText('gameModes.wordHunt.description')).toBeNull();
    expect(screen.queryByText('gameModes.blast.description')).toBeNull();
  });

  it('keeps every mode name visible even when collapsed', () => {
    render(<BattleModeCard {...baseProps} isAdmin={false} />);
    expect(screen.getByText('gameModes.classic.name')).toBeInTheDocument();
    expect(screen.getByText('gameModes.wheelRush.name')).toBeInTheDocument();
    expect(screen.getByText('gameModes.wordHunt.name')).toBeInTheDocument();
    expect(screen.getByText('gameModes.blast.name')).toBeInTheDocument();
  });

  it('reveals a freshly selected mode’s description', () => {
    // Re-render with blast selected → blast now shows its rule, classic collapses.
    render(<BattleModeCard {...baseProps} selectedGameMode={'blast'} isAdmin={false} />);
    expect(screen.getByText('gameModes.blast.description')).toBeInTheDocument();
    expect(screen.queryByText('gameModes.classic.description')).toBeNull();
  });

  it('still fires setSelectedGameMode when a mode card is clicked', () => {
    const setSelectedGameMode = vi.fn();
    render(<BattleModeCard {...baseProps} setSelectedGameMode={setSelectedGameMode} isAdmin={false} />);
    fireEvent.click(screen.getByTestId('game-mode-blast'));
    expect(setSelectedGameMode).toHaveBeenCalledWith('blast');
  });
});

describe('BattleModeCard — re-tap is never a silent no-op (GR #11743)', () => {
  const t = (key: string, params?: Record<string, string | number>) =>
    params?.mode ? `${key}:${params.mode}` : key;

  it('given Classic is already selected, when the tile is clicked, then a visible ack mounts in the same turn', () => {
    render(<BattleModeCard selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    const tile = screen.getByTestId('game-mode-classic');
    expect(screen.queryByTestId('mode-select-ack')).toBeNull();
    expect(tile.getAttribute('data-ack')).toBeNull();

    fireEvent.click(tile);

    const ack = screen.getByTestId('mode-select-ack');
    expect(ack.hidden).toBe(false);
    expect(ack.getAttribute('aria-hidden')).toBeNull();
    expect(ack.className).not.toMatch(/sr-only/);
    expect(ack.getAttribute('data-ack')).toBe('1');
    expect(ack.textContent).toContain('gameModes.classic.name');
    expect(tile.getAttribute('data-ack')).toBe('1');
    expect(tile.getAttribute('aria-pressed')).toBe('true');
  });

  it('given a second click on the same tile, then the ack count moves again (no stale no-op)', () => {
    render(<BattleModeCard selectedGameMode="classic" setSelectedGameMode={vi.fn()} t={t} />);
    const tile = screen.getByTestId('game-mode-classic');
    fireEvent.click(tile);
    fireEvent.click(tile);
    expect(screen.getByTestId('mode-select-ack').getAttribute('data-ack')).toBe('2');
    expect(tile.getAttribute('data-ack')).toBe('2');
  });
});
