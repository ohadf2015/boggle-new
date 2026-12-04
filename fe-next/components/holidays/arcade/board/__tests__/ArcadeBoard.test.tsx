import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { BoardPayload } from '@/lib/holidays/arcade/board';

const fx = vi.hoisted(() => ({ user: null as { id: string } | null, track: vi.fn(), fetch: vi.fn() }));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ t: (k: string, v?: Record<string, unknown>) => (v ? `${k}:${JSON.stringify(v)}` : k), language: 'en' }),
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: fx.user, loading: false }) }));
vi.mock('@/utils/growthTracking', () => ({ trackGrowthEvent: (...a: unknown[]) => fx.track(...a) }));
vi.mock('@/components/Avatar', () => ({ default: () => null }));
vi.mock('@/components/players/PlayerSummaryTrigger', () => ({ PlayerSummaryTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/progression/TitleBadge', () => ({ TitleBadge: () => null }));
vi.mock('@/components/leaderboard/LeaderboardPodium', () => ({
  default: ({ entries }: { entries: Array<{ display_name: string }> }) => <div data-testid="podium">{entries.map((e) => e.display_name).join('|')}</div>,
}));
vi.mock('@/lib/holidays/holidayClient', () => ({
  holidayQuery: () => ({ holiday: 'hanukkah', localDate: '2026-12-05', locale: 'en' }),
  holidayQs: () => 'holiday=hanukkah&localDate=2026-12-05&locale=en',
}));

import ArcadeBoard from '../ArcadeBoard';
import ArcadeRankStrip from '../ArcadeRankStrip';

const entries = ['Noa', 'Dana', null, 'Maya', null].map((name, i) => ({ id: i === 3 ? 'me' : `p${i}`, rank: i + 1, score: 900 - i * 100, name, avatar: null, title: null }));
const payload = (over: Partial<BoardPayload> = {}): BoardPayload => ({ game: 'latke', scope: 'season', players: 5, entries, you: null, ...over });

beforeEach(() => {
  fx.user = null;
  fx.track.mockReset();
  fx.fetch.mockReset().mockImplementation(async (url: string) => new Response(JSON.stringify(payload({ scope: new URL(url, 'http://x').searchParams.get('scope') as never }))));
  vi.stubGlobal('fetch', fx.fetch);
});

const board = (extra: Partial<React.ComponentProps<typeof ArcadeBoard>> = {}) =>
  render(<ArcadeBoard holiday="hanukkah" game="latke" onGame={vi.fn()} surface="hub" {...extra} />);

describe('ArcadeBoard', () => {
  it('Given the season board, then the top three stand on the podium and the rest are listed with guests named as guests', async () => {
    board();
    await waitFor(() => expect(screen.getByTestId('podium')).toHaveTextContent('Noa|Dana|holiday.arcade.board.guest'));
    const names = screen.getAllByTestId('arcade-board-name').map((n) => n.textContent);
    expect(names).toEqual(['Maya', 'holiday.arcade.board.guest']);
    expect(fx.fetch.mock.calls[0][0]).toContain('game=latke&scope=season');
    expect(fx.track).toHaveBeenCalledWith('holiday_arcade_board_viewed', { surface: 'hub', game: 'latke', holiday: 'hanukkah' });
  });

  it('Given the three games of the holiday, then tapping one asks for its board', () => {
    const onGame = vi.fn();
    board({ onGame });
    fireEvent.click(screen.getByTestId('arcade-board-game-catch'));
    expect(onGame).toHaveBeenCalledWith('catch');
    expect(screen.queryByTestId('arcade-board-game-presents')).toBeNull();
  });

  it('Given a guest, then the board asks them to sign in and the friends tab loads nothing', async () => {
    const onSignIn = vi.fn();
    board({ onSignIn });
    await waitFor(() => expect(fx.fetch).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByText('holiday.arcade.board.signIn'));
    expect(onSignIn).toHaveBeenCalled();
    fireEvent.click(screen.getByTestId('arcade-board-scope-friends'));
    expect(fx.fetch).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('podium')).toBeNull();
  });

  it('Given a signed-in player below someone, then their place and the points to pass that player show', async () => {
    fx.user = { id: 'me' };
    fx.fetch.mockImplementation(async () => new Response(JSON.stringify(payload({ you: { rank: 4, score: 600, ahead: { name: 'Dana', score: 650 } } }))));
    board();
    const you = await screen.findByTestId('arcade-board-you');
    expect(you).toHaveTextContent('#4');
    expect(you).toHaveTextContent('holiday.arcade.board.toPass:{"points":"51","name":"Dana"}');
    expect(screen.getAllByTestId('arcade-board-row')[0]).toHaveAttribute('aria-current', 'true');
  });

  it('Given the today tab, then today\'s board is fetched', async () => {
    board();
    fireEvent.click(screen.getByTestId('arcade-board-scope-today'));
    await waitFor(() => expect(fx.fetch.mock.calls.at(-1)?.[0]).toContain('scope=today'));
  });

  it('Given no scores yet, then it invites the first player', async () => {
    fx.fetch.mockImplementation(async () => new Response(JSON.stringify(payload({ entries: [], players: 0 }))));
    board();
    expect(await screen.findByTestId('arcade-board-empty')).toHaveTextContent('holiday.arcade.board.empty');
  });

  it('Given the board fails to load, then a retry fetches it again', async () => {
    fx.fetch.mockResolvedValueOnce(new Response('{}', { status: 500 }));
    board();
    fireEvent.click(await screen.findByText('holiday.arcade.board.retry'));
    await waitFor(() => expect(fx.fetch).toHaveBeenCalledTimes(2));
  });

  it('Given a play handler, then the play button starts the chosen game', () => {
    const onPlay = vi.fn();
    board({ onPlay });
    fireEvent.click(screen.getByTestId('arcade-board-play'));
    expect(onPlay).toHaveBeenCalledWith('latke');
  });
});

describe('ArcadeRankStrip', () => {
  it('Given an unsaved round, then it only offers the leaderboard and fetches nothing', () => {
    const onOpen = vi.fn();
    render(<ArcadeRankStrip game="latke" saved={false} onOpen={onOpen} />);
    fireEvent.click(screen.getByTestId('arcade-rank-strip'));
    expect(onOpen).toHaveBeenCalled();
    expect(screen.getByTestId('arcade-rank-strip')).toHaveTextContent('holiday.arcade.board.open');
    expect(fx.fetch).not.toHaveBeenCalled();
  });

  it('Given a saved round on top of the season, then it says so', async () => {
    fx.fetch.mockImplementation(async () => new Response(JSON.stringify(payload({ you: { rank: 1, score: 990, ahead: null } }))));
    render(<ArcadeRankStrip game="latke" saved onOpen={vi.fn()} />);
    await waitFor(() => expect(screen.getByTestId('arcade-rank-strip')).toHaveTextContent('holiday.arcade.board.rankLine:{"rank":1}'));
    expect(screen.getByTestId('arcade-rank-strip')).toHaveTextContent('holiday.arcade.board.onTop');
  });

  it('Given an unnamed player above, then it says how far to move up without a name', async () => {
    fx.fetch.mockImplementation(async () => new Response(JSON.stringify(payload({ you: { rank: 3, score: 500, ahead: { name: null, score: 520 } } }))));
    render(<ArcadeRankStrip game="latke" saved onOpen={vi.fn()} />);
    await waitFor(() => expect(screen.getByTestId('arcade-rank-strip')).toHaveTextContent('holiday.arcade.board.toMoveUp:{"points":"21"}'));
  });
});
