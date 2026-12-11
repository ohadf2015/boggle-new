// @vitest-environment happy-dom
/* eslint-disable react/display-name */
/**
 * The simpler, livelier host lobby (Ohad 2026-12): on a phone the screen is
 * room header → invite → live seats + reactions → four mode tiles → ONE pinned
 * START. Chat, rules, settings, sound, bots, quests and the waiting game sit
 * behind one "more" control.
 */
import { vi, describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import HostPreGameView from '../components/HostPreGameView';
import { setLobbyViewport } from '@/components/multiplayer/lobby/__tests__/lobbyViewport';

const emitMock = vi.fn();
const mockSocket = { emit: emitMock, on: vi.fn(), off: vi.fn() };
const { inviteArgs } = vi.hoisted(() => ({ inviteArgs: [] as Array<{ hostName?: string; utmSource: string }> }));

vi.mock('../../utils/SocketContext', () => ({ useSocket: () => ({ socket: mockSocket }), useSocketOptional: () => null }));
vi.mock('../../contexts/AuthContext', () => ({ useAuth: () => ({ isAdmin: false, isAuthenticated: false, updateProfile: vi.fn(), profile: null }) }));
vi.mock('../../hooks/useCrazyGamesInvite', () => ({ useCrazyGamesInvite: () => ({ showInviteButton: vi.fn(), hideInviteButton: vi.fn(), isInviteButtonVisible: false }) }));
vi.mock('framer-motion', () => ({
  m: new Proxy({}, {
    get: (_t, tag: string) => React.forwardRef(({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>, ref: React.Ref<HTMLElement>) => {
      const clean: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(props)) if (!['initial', 'animate', 'exit', 'transition', 'layout', 'layoutId', 'whileTap', 'whileHover'].includes(k)) clean[k] = v;
      return React.createElement(tag, { ref, ...clean }, children as React.ReactNode);
    }),
  }),
  AnimatePresence: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));
vi.mock('../../components/Avatar', () => ({ __esModule: true, default: () => null }));
vi.mock('../../components/RoomChat', () => ({ __esModule: true, default: () => <div data-testid="room-chat" /> }));
vi.mock('@/hooks/gameState', () => ({
  useGameMode: () => 'classic',
  useHostSelectedGameMode: () => 'random',
  useGameActions: () => ({ setGameMode: vi.fn(), setHostSelectedGameMode: vi.fn() }),
}));
vi.mock('@/components/multiplayer/lobby/useRoomInvite', () => ({
  useRoomInvite: (args: { hostName?: string; utmSource: string }) => {
    inviteArgs.push(args);
    return { joinUrl: 'https://x.test', share: vi.fn(), copy: vi.fn(), copied: false };
  },
}));
vi.mock('@/components/quests/QuestGoalChip', () => ({ QuestGoalChip: () => <div data-testid="quest-goal-chip" /> }));
vi.mock('@/components/multiplayer/lobby/LobbyOnlineFriends', () => ({ LobbyOnlineFriends: () => null }));

const t = (key: string) => key;
const host = { username: 'Host', isHost: true };
const props = {
  gameCode: 'ROOM01', roomLanguage: 'en' as const, language: 'en' as const, username: 'Host', t,
  timerValue: 1.5, setTimerValue: vi.fn(), timerDirection: 0, setTimerDirection: vi.fn(),
  difficulty: 'MEDIUM' as const, setDifficulty: vi.fn(), minWordLength: 3, setMinWordLength: vi.fn(),
  gameType: 'regular' as const, setGameType: vi.fn(), tournamentRounds: 3, setTournamentRounds: vi.fn(), tournamentData: null,
  hostPlaying: true, setHostPlaying: vi.fn(),
  playersReady: [host] as Array<{ username: string; isHost?: boolean; isBot?: boolean }>,
  playerWordCounts: {}, shufflingGrid: null, highlightedCells: [], tableData: [['A']],
  onStartGame: vi.fn(), onAutoStartWithBots: vi.fn(), onExitRoom: vi.fn(), onCancelTournament: vi.fn(), tournamentCreating: false,
};

describe('HostPreGameView — the simple phone lobby', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    inviteArgs.length = 0;
    setLobbyViewport('phone');
  });

  it('reads top to bottom: invite, live seats, four mode tiles', () => {
    render(<HostPreGameView {...props} />);
    const body = screen.getByTestId('lobby-phone');
    const order = ['lobby-invite-hero', 'roster-grid', 'battle-mode-card'].map((id) => within(body).getByTestId(id));
    expect(order[0].compareDocumentPosition(order[1]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(order[1].compareDocumentPosition(order[2]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(body).getAllByRole('button', { pressed: true }).map((b) => b.dataset.testid)).toContain('game-mode-classic');
    expect(within(body).queryByTestId('game-mode-random')).toBeNull();
  });

  it('the header holds only exit, the room code and one "more" control', () => {
    render(<HostPreGameView {...props} />);
    const header = within(screen.getByRole('banner'));
    const buttons = header.getAllByRole('button');
    expect(buttons).toHaveLength(3);
    expect(buttons[0].dataset.testid).toBe('lobby-exit');
    expect(buttons[1]).toHaveTextContent('ROOM01');
    expect(buttons[2].dataset.testid).toBe('lobby-more-button');
    for (const gone of ['lobby-chat-button', 'lobby-audio-button', 'lobby-language-chip']) expect(screen.queryByTestId(gone)).toBeNull();
  });

  it('the pinned footer is ONE start button', () => {
    render(<HostPreGameView {...props} />);
    const footer = screen.getByTestId('lobby-phone-footer');
    expect(within(footer).getAllByRole('button')).toHaveLength(1);
    expect(within(footer).getByTestId('lobby-start')).toBeInTheDocument();
  });

  it('Given an empty room, Then the invite is the big primary card and its link names the host', () => {
    render(<HostPreGameView {...props} />);
    expect(screen.getByTestId('lobby-invite-hero')).toHaveAttribute('data-emphasis', 'hero');
    expect(inviteArgs.some((a) => a.hostName === 'Host')).toBe(true);
  });

  it('Given a friend joined, Then the invite steps back and START leads', () => {
    render(<HostPreGameView {...props} playersReady={[host, { username: 'Ada' }]} />);
    expect(screen.getByTestId('lobby-invite-hero')).toHaveAttribute('data-emphasis', 'quiet');
  });

  it('one-tap reactions sit in the roster and go straight to the room', () => {
    render(<HostPreGameView {...props} />);
    const reactions = within(screen.getByTestId('quick-reactions'));
    fireEvent.click(reactions.getByRole('button', { name: 'lobby.emote.laugh' }));
    expect(emitMock).toHaveBeenCalledWith('lobbyEmote', { emote: 'emoteLaugh' });
    expect(screen.queryByTestId('emote-trigger')).toBeNull();
  });

  it('no "+ BOT" chairs or waiting-game chip in the body; both live in the "more" tray', () => {
    render(<HostPreGameView {...props} />);
    expect(screen.queryByRole('button', { name: 'hostView.addBot' })).toBeNull();
    expect(screen.queryByTestId('waiting-game-chip')).toBeNull();
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    const tray = within(screen.getByTestId('lobby-more-sheet'));
    for (const id of ['more-chat', 'more-howto', 'more-settings', 'more-add-bot', 'lobby-audio-button', 'waiting-game-chip', 'quest-goal-chip']) {
      expect(tray.getByTestId(id)).toBeInTheDocument();
    }
  });

  it('"Add a bot" in the tray seats a bot', () => {
    render(<HostPreGameView {...props} />);
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    fireEvent.click(screen.getByTestId('more-add-bot'));
    expect(emitMock).toHaveBeenCalledWith('addBot', { difficulty: 'medium', gameCode: 'ROOM01' });
  });

  it('chat, rules and settings open from the tray', async () => {
    render(<HostPreGameView {...props} />);
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    fireEvent.click(screen.getByTestId('more-chat'));
    expect(screen.getByTestId('lobby-chat-sheet')).toBeInTheDocument();
    fireEvent.click(within(screen.getByTestId('lobby-chat-sheet')).getByTestId('mp-sheet-scrim'));
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    fireEvent.click(screen.getByTestId('more-howto'));
    expect(screen.getByTestId('lobby-howto-sheet')).toBeInTheDocument();
    fireEvent.click(within(screen.getByTestId('lobby-howto-sheet')).getByTestId('mp-sheet-scrim'));
    fireEvent.click(screen.getByTestId('lobby-more-button'));
    fireEvent.click(screen.getByTestId('more-settings'));
    expect(await screen.findByText('hostView.advancedSettings', { selector: 'h2' })).toBeInTheDocument();
  });

  it('a private Quick Play room has no invite card', () => {
    render(<HostPreGameView {...props} isPrivate />);
    expect(screen.queryByTestId('lobby-invite-hero')).toBeNull();
  });
});
