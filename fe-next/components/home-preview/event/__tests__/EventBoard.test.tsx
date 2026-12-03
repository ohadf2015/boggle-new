import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/utils/growthTracking', () => ({ trackLandingCtaClick: vi.fn() }));
vi.mock('../../CrewAvatarSlot', () => ({ CrewAvatarSlot: () => <span data-testid="face" /> }));

import { EventBoard, EventBoardPeek } from '../EventBoard';
import { boardPeek } from '../boardPeek';
import type { MergedLeaderboardEntry } from '@/lib/daily/mergeDailyLeaderboard';

const t = (key: string, params: Record<string, string | number> = {}) => `${key}${Object.keys(params).length ? JSON.stringify(params) : ''}`;
const row = (rank: number, extra: Partial<MergedLeaderboardEntry> = {}) =>
  ({ rank, key: `k${rank}`, name: `P${rank}`, total: 1000 - rank, avatarImage: null, customAvatar: null, ...extra }) as MergedLeaderboardEntry;
const ready = (n: number, you = 0, passed: { name: string }[] = []) => ({ status: 'ready' as const, board: boardPeek(Array.from({ length: n }, (_, i) => row(i + 1, { isYou: i + 1 === you })), n, passed) });

describe('EventBoardPeek', () => {
  it('given the board is loading or failed, then the poster line shows nothing at all', () => {
    const { container, rerender } = render(<EventBoardPeek state={{ status: 'loading' }} t={t} />);
    expect(container.firstChild).toBeNull();
    rerender(<EventBoardPeek state={{ status: 'error', retry: vi.fn() }} t={t} />);
    expect(container.firstChild).toBeNull();
  });

  it('given you are on the board, then the line says where you stand', () => {
    render(<EventBoardPeek state={ready(8, 4)} t={t} />);
    expect(screen.getByTestId('hp-event-peek').textContent).toContain('homePlay.event.peekYou{"rank":4,"n":8}');
  });

  it('given someone passed you, then the same line names them instead', () => {
    render(<EventBoardPeek state={ready(8, 4, [{ name: 'Dana' }, { name: 'Omer' }])} t={t} />);
    const peek = screen.getByTestId('hp-event-peek');
    expect(peek.textContent).toContain('daily.rivalsPassedYou{"name":"Dana"}');
    expect(peek.textContent).toContain('+1');
    expect(peek.textContent).not.toContain('peekYou');
  });
});

describe('EventBoard', () => {
  it('lists five rows on a phone and keeps the next five for the wide rail, in rank order', () => {
    render(<EventBoard state={ready(12, 7)} lang="en" t={t} />);
    const rows = Array.from(document.querySelectorAll('[data-testid^="hp-event-row-"]'));
    expect(rows.map((r) => r.getAttribute('data-testid')!.replace('hp-event-row-', ''))).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
    const wideOnly = rows.filter((r) => r.className.includes('max-lg:hidden')).map((r) => r.getAttribute('data-testid'));
    expect(wideOnly).toEqual(['hp-event-row-5', 'hp-event-row-6', 'hp-event-row-8', 'hp-event-row-9', 'hp-event-row-10']);
  });
});

describe('EventBoard full-board link', () => {
  it('opens the daily hub from home, never the wheel shortcut', () => {
    render(<EventBoard state={ready(12, 7)} lang="he" t={t} />);
    expect(screen.getByTestId('hp-event-board-all').getAttribute('href')).toBe('/he/daily?from=home');
  });
});
