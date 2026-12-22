// @vitest-environment happy-dom
import { vi } from 'vitest';
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import HostPreGameView from '../components/HostPreGameView';

const emitMock = vi.fn();
const mockSocket = { emit: emitMock, on: vi.fn(), off: vi.fn() } as unknown as { emit: (...args: unknown[]) => void };

// Capture the props the StartButton is rendered with so we can assert its
// disabled state AND invoke its onStartGame exactly as a real click would.
let capturedStartProps: { disabled: boolean; onStartGame: () => void; labelKey?: string; sublabel?: string } | null = null;
vi.mock('../components/pre-game/StartButton', () => ({
  StartButton: (props: { disabled: boolean; onStartGame: () => void; labelKey?: string; sublabel?: string }) => {
    capturedStartProps = props;
    return React.createElement('button', { disabled: props.disabled, onClick: props.onStartGame }, 'start');
  },
}));

vi.mock('../../utils/SocketContext', () => ({
  useSocket: () => ({ socket: mockSocket }),
}));

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({
    isAdmin: false,
    isAuthenticated: false,
    updateProfile: vi.fn(),
    profile: null,
  }),
}));

vi.mock('../../hooks/useCrazyGamesInvite', () => ({
  useCrazyGamesInvite: () => ({
    showInviteButton: vi.fn(),
    hideInviteButton: vi.fn(),
    isInviteButtonVisible: false,
  }),
}));


vi.mock('framer-motion', () => ({
  m: new Proxy({}, {
    get: () => ({ children, ...props }: { children?: React.ReactNode; [k: string]: unknown }) =>
      React.createElement('div', props, children as React.ReactNode),
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => React.createElement(React.Fragment, null, children),
}));

vi.mock('lucide-react', async (importOriginal) => ({ ...(await importOriginal<typeof import('lucide-react')>()) }));

vi.mock('../../components/ui/button', () => ({
  Button: ({ children, ...props }: { children?: React.ReactNode; [k: string]: unknown }) =>
    React.createElement('button', props, children as React.ReactNode),
}));
vi.mock('../../components/ui/checkbox', () => ({ Checkbox: () => null }));
vi.mock('../../components/Avatar', () => ({ __esModule: true, default: () => null }));
vi.mock('../../components/RoomChat', () => ({ __esModule: true, default: () => null }));
vi.mock('../../components/PresenceIndicator', () => ({ __esModule: true, default: () => null }));
vi.mock('@/hooks/gameState', () => ({
  useGameMode: () => 'classic',
  useHostSelectedGameMode: () => 'random',
  useGameActions: () => ({ setGameMode: vi.fn(), setHostSelectedGameMode: vi.fn() }),
}));
vi.mock('../../hooks/useNativeShare', () => ({ useNativeShare: () => ({ canShare: false, share: vi.fn() }) }));
vi.mock('@/components/ui/DJMascot', () => ({ DJMascotWithEntrance: () => null }));
vi.mock('@/components/GameModeSelector', () => ({ GameModeSelector: () => null }));
vi.mock('@/components/multiplayer/lobby/gamePresets', () => ({
  GAME_PRESETS: {
    fast: { timer: 1, difficulty: 'EASY', nameKey: 'hostView.presetQuick' },
    party: { timer: 3, difficulty: 'EASY', nameKey: 'hostView.presetParty' },
    challenge: { timer: 5, difficulty: 'HARD', nameKey: 'hostView.presetPro' },
  },
}));
vi.mock('../components/pre-game/PlayerRoster', () => ({ PlayerRoster: () => null }));
vi.mock('../components/pre-game/BattleModeCard', () => ({ BattleModeCard: () => null }));
vi.mock('../components/pre-game/MobileShareSection', () => ({ MobileShareSection: () => null }));
vi.mock('../components/pre-game/LobbyAudioButton', () => ({ LobbyAudioButton: () => null }));
vi.mock('../components/pre-game/desktop', () => ({
  DesktopLobbyLayout: () => null,
  InviteCard: () => null,
}));
vi.mock('@/components/lobby/LobbyReactions', () => ({ LobbyReactions: () => null }));

const mockT = (key: string) => key;

const baseProps = {
  gameCode: 'SOLO01',
  roomLanguage: 'en' as const,
  language: 'en' as const,
  username: 'Host',
  t: mockT,
  timerValue: 3,
  setTimerValue: vi.fn(),
  timerDirection: 0,
  setTimerDirection: vi.fn(),
  difficulty: 'EASY' as const,
  setDifficulty: vi.fn(),
  minWordLength: 2,
  setMinWordLength: vi.fn(),
  gameType: 'regular' as const,
  setGameType: vi.fn(),
  tournamentRounds: 3,
  setTournamentRounds: vi.fn(),
  tournamentData: null,
  hostPlaying: false,
  setHostPlaying: vi.fn(),
  playersReady: [] as Array<{ username: string; isHost: boolean }>,
  playerWordCounts: {},
  shufflingGrid: null,
  highlightedCells: [],
  tableData: [['A', 'B'], ['C', 'D']],
  onStartGame: vi.fn(),
  onAutoStartWithBots: vi.fn(),
  onExitRoom: vi.fn(),
  onCancelTournament: vi.fn(),
  onRegenerateBoard: vi.fn(),
  tournamentCreating: false,
};

describe('HostPreGameView solo-host start (alone in lobby)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedStartProps = null;
  });

  it('leaves the Start button ENABLED when the host is alone (no human guests)', () => {
    // playersReady=[] + hostPlaying=false → actualPlayerCount === 0
    render(<HostPreGameView {...baseProps} />);

    expect(capturedStartProps).not.toBeNull();
    // A new host must be able to press Start instead of being trapped waiting.
    expect(capturedStartProps!.disabled).toBe(false);
  });

  it('alone in a created room, START reads "Start vs bots" without repeating it in the sublabel', () => {
    render(<HostPreGameView {...baseProps} hostPlaying={true} playersReady={[{ username: 'Host', isHost: true }]} />);

    expect(capturedStartProps!.labelKey).toBe('hostView.startVsBots');
    expect(capturedStartProps!.sublabel).toBe('mpUi.lobby.seatsTaken');
  });

  it('alone in a created room, one START tap begins the bot game (no dialog, no client bot fill)', () => {
    render(<HostPreGameView {...baseProps} hostPlaying={true} playersReady={[{ username: 'Host', isHost: true }]} />);

    act(() => { capturedStartProps!.onStartGame(); });

    expect(emitMock.mock.calls.find(([evt]) => evt === 'setAutoFill')).toBeUndefined();
    expect(baseProps.onAutoStartWithBots).toHaveBeenCalledTimes(1);
    expect(baseProps.onStartGame).not.toHaveBeenCalled();
  });

  it('alone in a classroom (private) room, START still hands the choice to the dialog', () => {
    render(<HostPreGameView {...baseProps} isPrivate={true} hostPlaying={true} playersReady={[{ username: 'Host', isHost: true }]} />);

    act(() => { capturedStartProps!.onStartGame(); });

    expect(capturedStartProps!.labelKey).not.toBe('hostView.startVsBots');
    expect(baseProps.onStartGame).toHaveBeenCalled();
    expect(baseProps.onAutoStartWithBots).not.toHaveBeenCalled();
  });

  it('alone with a lesson loaded, START still hands the choice to the dialog', () => {
    const lessonData = { lessonId: 'l1', lessonName: 'Animals', vocabularyWords: ['cat'], language: 'en' as const };
    render(<HostPreGameView {...baseProps} lessonData={lessonData} hostPlaying={true} playersReady={[{ username: 'Host', isHost: true }]} />);

    act(() => { capturedStartProps!.onStartGame(); });

    expect(baseProps.onStartGame).toHaveBeenCalled();
    expect(baseProps.onAutoStartWithBots).not.toHaveBeenCalled();
  });

  it('does NOT force bot-fill when a human guest is already present', () => {
    render(
      <HostPreGameView
        {...baseProps}
        playersReady={[{ username: 'Guest', isHost: false }]}
      />,
    );

    act(() => { capturedStartProps!.onStartGame(); });

    const setAutoFill = emitMock.mock.calls.find(([evt]) => evt === 'setAutoFill');
    expect(setAutoFill).toBeUndefined();
    expect(baseProps.onStartGame).toHaveBeenCalled();
    expect(baseProps.onAutoStartWithBots).not.toHaveBeenCalled();
    expect(capturedStartProps!.labelKey).toBeUndefined();
  });
});

describe('HostPreGameView passive bot auto-fill timer (alone host)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedStartProps = null;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('auto-fills bots after the (shortened) alone timer in a PUBLIC room', () => {
    render(<HostPreGameView {...baseProps} isPrivate={false} />);

    act(() => { vi.advanceTimersByTime(15_000); }); // alone timer

    // The visible "starting with bots…" countdown runs a full 20s — long enough
    // that a host can read it and still invite a friend before bots fill in. Just
    // shy of 20s it must NOT have fired yet.
    act(() => { vi.advanceTimersByTime(19_000); });
    expect(emitMock.mock.calls.find(([evt]) => evt === 'setAutoFill')).toBeUndefined();

    act(() => { vi.advanceTimersByTime(1_000); }); // bot countdown → 0

    const setAutoFill = emitMock.mock.calls.find(([evt]) => evt === 'setAutoFill');
    expect(setAutoFill).toBeDefined();
    // Passive rescue FILLS the lobby with bots but must NOT start the game —
    // MP mode never auto-starts. The now-populated host presses Play (or the
    // explicit "Play vs Bots" card) to begin.
    expect(baseProps.onAutoStartWithBots).not.toHaveBeenCalled();
    expect(baseProps.onStartGame).not.toHaveBeenCalled();
  });

  it('does NOT auto-fill via the timer in a PRIVATE (invite/classroom) room', () => {
    render(<HostPreGameView {...baseProps} isPrivate={true} />);

    // Same stepped advance the PUBLIC case uses (so the countdown genuinely runs),
    // yet a private room never force-fills: the host is waiting on invited humans.
    // They can still press Start to fill on demand.
    act(() => { vi.advanceTimersByTime(15_000); });
    act(() => { vi.advanceTimersByTime(20_000); });

    const setAutoFill = emitMock.mock.calls.find(([evt]) => evt === 'setAutoFill');
    expect(setAutoFill).toBeUndefined();
  });
});

/**
 * Integration: the "play vs bots" prompt must actually be ON SCREEN for a solo
 * public host — not merely rendered in component isolation. Two prior backend
 * fixes (solo-vs-bots start, auto-start) shipped green and the drop number did
 * not move precisely because they made the engine capable without telling the
 * host; this surface is the communication. If it doesn't render, the fix is moot.
 */
describe('HostPreGameView solo "play vs bots" prompt visibility', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedStartProps = null;
  });

  const cta = 'hostView.soloPrompt.cta'; // mockT echoes the key

  it('tells a PUBLIC host alone in the lobby, with START as the one vs-bots action (no second button)', () => {
    render(<HostPreGameView {...baseProps} isPrivate={false} />);
    expect(screen.getByTestId('solo-play-prompt')).toHaveTextContent('hostView.soloPrompt.title');
    expect(screen.queryByText(cta)).not.toBeInTheDocument();
    expect(capturedStartProps!.labelKey).toBe('hostView.startVsBots');
  });

  it('renders the card for a PLAYING host alone (hostPlaying=true, host in roster)', () => {
    render(
      <HostPreGameView
        {...baseProps}
        hostPlaying={true}
        playersReady={[{ username: 'Host', isHost: true }]}
      />,
    );
    expect(screen.getByTestId('solo-play-prompt')).toBeInTheDocument();
  });

  it('does NOT render the card once a human guest is present', () => {
    render(
      <HostPreGameView
        {...baseProps}
        playersReady={[{ username: 'Guest', isHost: false }]}
      />,
    );
    expect(screen.queryByTestId('solo-play-prompt')).not.toBeInTheDocument();
  });

  it('does NOT render the card for a PRIVATE/classroom host (they wait on specific humans)', () => {
    render(<HostPreGameView {...baseProps} isPrivate={true} />);
    expect(screen.queryByTestId('solo-play-prompt')).not.toBeInTheDocument();
  });

  it('pressing START vs bots starts directly with bots (explicit consent → no redundant dialog)', () => {
    render(<HostPreGameView {...baseProps} isPrivate={false} />);
    act(() => { capturedStartProps!.onStartGame(); });

    const setAutoFill = emitMock.mock.calls.find(([evt]) => evt === 'setAutoFill');
    expect(setAutoFill).toBeUndefined();
    expect(baseProps.onAutoStartWithBots).toHaveBeenCalled();
    expect(baseProps.onStartGame).not.toHaveBeenCalled();
  });
});

describe('HostPreGameView room that is not public (the host is waiting for a friend)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedStartProps = null;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const host = { username: 'Host', isHost: true };
  const waitSeconds = (seconds: number): void => {
    for (let i = 0; i < seconds; i += 1) act(() => { vi.advanceTimersByTime(1000); });
  };
  const nothingStarted = (): void => {
    expect(emitMock).not.toHaveBeenCalledWith('setAutoFill', expect.anything());
    expect(baseProps.onAutoStartWithBots).not.toHaveBeenCalled();
    expect(baseProps.onStartGame).not.toHaveBeenCalled();
  };

  it('a PUBLIC room still fills and then starts itself', () => {
    render(<HostPreGameView {...baseProps} roomVisibility="public" hostPlaying playersReady={[host]} />);
    waitSeconds(60);
    expect(emitMock).toHaveBeenCalledWith('setAutoFill', { enabled: true, targetCount: 3 });
    expect(baseProps.onAutoStartWithBots).toHaveBeenCalledTimes(1);
  });

  it.each(['private', 'friends'] as const)('a %s room never counts down, fills or starts by itself, and keeps its invite', (visibility) => {
    render(<HostPreGameView {...baseProps} roomVisibility={visibility} hostPlaying playersReady={[host]} />);
    for (let i = 0; i < 6; i += 1) {
      waitSeconds(30);
      expect(screen.getByTestId('host-status-lane')).not.toHaveTextContent('hostView.addingBots');
    }
    nothingStarted();
    expect(screen.getByTestId('lobby-invite-button')).toBeInTheDocument();
  });

  it('bots the host removed stay out, also after a friend came and left', () => {
    const view = (players: Array<{ username: string; isHost: boolean; isBot?: boolean }>) => (
      <HostPreGameView {...baseProps} roomVisibility="private" hostPlaying playersReady={players} />
    );
    const { rerender } = render(view([host, { username: 'Bot', isHost: false, isBot: true }]));
    waitSeconds(10);
    rerender(view([host]));
    waitSeconds(90);
    rerender(view([host, { username: 'Ada', isHost: false }]));
    waitSeconds(10);
    rerender(view([host]));
    waitSeconds(90);
    nothingStarted();
  });

  it('one tap on "Start vs bots" is still all a lone host needs', () => {
    render(<HostPreGameView {...baseProps} roomVisibility="private" hostPlaying playersReady={[host]} />);
    expect(capturedStartProps!.labelKey).toBe('hostView.startVsBots');
    act(() => { capturedStartProps!.onStartGame(); });
    expect(baseProps.onAutoStartWithBots).toHaveBeenCalledTimes(1);
  });

  it('a friends room opened from a ?quickPlay=true page waits for the host too', () => {
    render(<HostPreGameView {...baseProps} roomVisibility="private" isQuickPlay hostPlaying playersReady={[host]} />);
    waitSeconds(60);
    nothingStarted();
    expect(capturedStartProps!.labelKey).toBe('hostView.startVsBots');
  });
});
