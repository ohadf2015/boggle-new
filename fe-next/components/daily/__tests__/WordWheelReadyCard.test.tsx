import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', t: (k: string) => k }),
}));

import WordWheelReadyCard from '../WordWheelReadyCard';
import { overlayQuietZoneReason, resetOverlayQuietZoneForTests } from '@/lib/overlayQuietZone';

const t = (key: string, params?: Record<string, unknown>) =>
  params ? `${key}:${JSON.stringify(params)}` : key;

const base = {
  t,
  centerLetter: 'N',
  outerLetters: ['W', 'G', 'H', 'A', 'I', 'T'],
  puzzleNumber: 285,
  streakDays: 0,
  onPlay: vi.fn(),
};

describe('WordWheelReadyCard', () => {
  beforeEach(() => { localStorage.clear(); resetOverlayQuietZoneForTests(); });

  it('Given the how-to is open, When it shows, Then the cookie sheet is held back so it cannot cover the swipe prompt', () => {
    render(<WordWheelReadyCard {...base} />);
    expect(overlayQuietZoneReason()).toBeNull();
    fireEvent.click(screen.getByTestId('ready-howto-link'));
    expect(overlayQuietZoneReason()).toBe('wheel-howto');
  });

  it('keeps PLAY pinned to the bottom of the scroll area so it never sits below the fold', () => {
    render(<WordWheelReadyCard {...base} />);
    const footer = screen.getByRole('button', { name: 'daily.play' }).parentElement!;
    expect(footer.className).toContain('sticky');
    expect(footer.className).toContain('bottom-0');
    // overflow-hidden on an ancestor would become sticky's scrollport and pin it to nothing
    expect(footer.closest('section')!.className).not.toContain('overflow-hidden');
  });

  it('puts the scoring tips after PLAY, so the pinned button cannot cut them in half', () => {
    render(<WordWheelReadyCard {...base} bonuses goldLetter="W" streakDays={3} />);
    const play = screen.getByRole('button', { name: 'daily.play' });
    for (const id of ['ready-length-tip', 'ready-combo-tip', 'ready-gold-tip', 'ready-streak']) {
      expect(play.compareDocumentPosition(screen.getByTestId(id)) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('Given the how-to is open, the rules also sit after PLAY: the taller card pushed them under the pinned button', () => {
    render(<WordWheelReadyCard {...base} />);
    fireEvent.click(screen.getByTestId('ready-howto-link'));
    const play = screen.getByRole('button', { name: 'daily.play' });
    expect(play.compareDocumentPosition(screen.getByTestId('ready-rules')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('names its place in the daily trail', () => {
    render(<WordWheelReadyCard {...base} />);
    expect(screen.getByTestId('ready-step').textContent).toContain('daily.journeyStepOf');
  });

  it('Given a player who saw the how-to on an earlier visit, When the card mounts, Then it stays closed', () => {
    localStorage.setItem('lc:wheel-howto-seen', '1');
    render(<WordWheelReadyCard {...base} autoShowHowTo />);
    expect(screen.queryByTestId('wheel-howto')).toBeNull();
  });

  it('Given a first-time player, When the card mounts, Then the how-to shows, is remembered at show time, and survives a remount in the same visit', () => {
    const { unmount } = render(<WordWheelReadyCard {...base} autoShowHowTo />);
    expect(screen.getByTestId('wheel-howto')).toBeInTheDocument();
    expect(localStorage.getItem('lc:wheel-howto-seen')).toBe('1');
    unmount();
    render(<WordWheelReadyCard {...base} autoShowHowTo />);
    expect(screen.getByTestId('wheel-howto')).toBeInTheDocument();
  });

  it('Given a returning player, When they tap How to play, Then the how-to opens and PLAY still starts the day', () => {
    const onPlay = vi.fn();
    render(<WordWheelReadyCard {...base} onPlay={onPlay} />);
    expect(screen.queryByTestId('wheel-howto')).toBeNull();
    fireEvent.click(screen.getByTestId('ready-howto-link'));
    expect(screen.getByTestId('wheel-howto')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'daily.play' }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });

  it('offers a practice wheel, except when already practising', () => {
    const { rerender } = render(<WordWheelReadyCard {...base} />);
    expect(screen.getByTestId('ready-practice-link').getAttribute('href')).toBe('/en/daily/word-wheel?practice=1');
    rerender(<WordWheelReadyCard {...base} isPractice />);
    expect(screen.queryByTestId('ready-practice-link')).toBeNull();
  });

  it('names today\'s puzzle and starts it from one PLAY button', () => {
    const onPlay = vi.fn();
    render(<WordWheelReadyCard {...base} onPlay={onPlay}><div data-testid="board" /></WordWheelReadyCard>);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('wordWheel.title');
    expect(screen.getByText(/daily\.puzzleNumber/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'daily.play' }));
    expect(onPlay).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('board')).toBeInTheDocument();
  });

  it('lists the three rules once, not as separate chips', () => {
    render(<WordWheelReadyCard {...base} />);
    const rules = screen.getByTestId('ready-rules');
    expect(rules.textContent).toContain('wordWheel.centerLetterRule');
    expect(rules.textContent).toContain('wordWheel.minLetters');
    expect(rules.textContent).toContain('wordWheel.timeLimit');
  });

  it('shows the streak only when there is one', () => {
    const { rerender } = render(<WordWheelReadyCard {...base} />);
    expect(screen.queryByTestId('ready-streak')).toBeNull();
    expect(screen.queryByTestId('streak-flame')).toBeNull();
    rerender(<WordWheelReadyCard {...base} streakDays={4} />);
    expect(screen.getByTestId('ready-streak').querySelector('[data-testid="streak-flame"]')).toHaveAttribute('data-tier', 'flame');
    expect(screen.getByTestId('ready-streak').textContent).toContain('"count":4');
  });

  it('hides the outer letters until play starts', () => {
    render(<WordWheelReadyCard {...base} />);
    const tiles = screen.getAllByTestId('preview-outer-letter');
    expect(tiles).toHaveLength(6);
    tiles.forEach((tile, i) => expect(tile.textContent).not.toContain(base.outerLetters[i]));
    expect(screen.getByText('N')).toBeInTheDocument();
  });
});
