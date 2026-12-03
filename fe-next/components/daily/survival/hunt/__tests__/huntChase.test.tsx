import React from 'react';
import { render, screen } from '@testing-library/react';
import { chaseStanding } from '../huntChase';
import { HuntChaseChip } from '../HuntChaseChip';

const board = (...scores: number[]) => scores.map((score) => ({ score }));
const t = (key: string, params?: Record<string, string | number>) => (params ? `${key}:${JSON.stringify(params)}` : key);

describe('chaseStanding: where the live score would land on today\'s board', () => {
  it('Given nobody has finished today, Then there is no chase to show', () => {
    expect(chaseStanding([], 700, 0)).toBeNull();
  });

  it('Given the best score today, Then the player would lead', () => {
    expect(chaseStanding(board(650, 600), 700, 2)).toEqual({ kind: 'lead' });
  });

  it('Given two players ahead, Then it names the place and the gap to the next one up', () => {
    expect(chaseStanding(board(820, 760, 600), 740, 3)).toEqual({ kind: 'behind', rank: 3, next: 2, gap: 21 });
  });

  it('Given a tie, Then the gap is what it takes to pass, not to tie', () => {
    expect(chaseStanding(board(740), 740, 1)).toEqual({ kind: 'behind', rank: 2, next: 1, gap: 1 });
  });

  it('Given a full top ten and a score below it, Then it counts the points to reach the top ten', () => {
    const ten = board(900, 880, 860, 840, 820, 800, 780, 760, 740, 720);
    expect(chaseStanding(ten, 650, 40)).toEqual({ kind: 'topTen', gap: 71 });
  });
});

describe('HuntChaseChip', () => {
  it('Given a standing, Then it reads as one short line', () => {
    render(<HuntChaseChip standing={{ kind: 'behind', rank: 3, next: 2, gap: 21 }} t={t} />);
    expect(screen.getByTestId('hunt-chase').textContent).toBe('wordHunt.survival.chase.behind:{"rank":3,"next":2,"gap":21}');
  });

  it('Given no standing, Then nothing renders', () => {
    const { container } = render(<HuntChaseChip standing={null} t={t} />);
    expect(container.firstChild).toBeNull();
  });

  it('Given a narrow header, Then the standing wraps to a second line instead of cutting off its numbers', () => {
    render(<HuntChaseChip standing={{ kind: 'behind', rank: 3, next: 2, gap: 21 }} t={t} />);
    const text = screen.getByTestId('hunt-chase').querySelector('[data-chase-text]')!;
    expect(text.className).toContain('line-clamp-2');
    expect(text.className).not.toContain('truncate');
  });
});
