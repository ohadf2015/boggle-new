// @vitest-environment happy-dom
/**
 * PlayerInGameView renders classic + word-hunt inside the ONE round frame
 * (MpRoundLayout): the mode canvas runs with its own chrome off (`mpChrome`),
 * the board is mounted-but-hidden until GO, and continue-solo leaves through
 * useMpExit — never a raw router.push.
 */
import { vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';

vi.mock('@/components/education/vocabQuiz/VocabQuizView', () => ({ VocabQuizView: () => null }));
// Each gridless mode reports whether it sits inside the classroom skin provider.
vi.mock('@/components/wordTower/WordTowerVersus', async () => {
  const { useClassroomBoard } = await import('@/components/education/live/classroomBoard');
  return { WordTowerVersus: () => <div data-testid="mode-view" data-classroom={String(useClassroomBoard())} /> };
});
vi.mock('@/components/multiplayer/crossword/CrosswordVersus', async () => {
  const { useClassroomBoard } = await import('@/components/education/live/classroomBoard');
  return { CrosswordVersus: () => <div data-testid="mode-view" data-classroom={String(useClassroomBoard())} /> };
});
vi.mock('@/components/multiplayer/wordcraft/WordcraftLiveView', async () => {
  const { useClassroomBoard } = await import('@/components/education/live/classroomBoard');
  return { WordcraftLiveView: () => <div data-testid="mode-view" data-classroom={String(useClassroomBoard())} /> };
});
vi.mock('next/dynamic', () => ({
  __esModule: true,
  default: (importFn: () => Promise<any>) => {
    let Comp: any = null;
    importFn().then((mod: any) => { Comp = mod.default ?? mod; });
    const Wrapper = (props: any) => (Comp ? Comp(props) : null);
    Wrapper.displayName = 'DynamicWrapper';
    return Wrapper;
  },
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ profile: { total_games: 5 } }) }));
const mockGameMode = { value: 'classic' as string | null };
// Stable identities, like the real zustand store and usePendingWords (useCallback).
const { storeState, pendingApi } = vi.hoisted(() => ({
  storeState: { gameDuration: 120, setBlastBoardClearedByLocal: () => {} },
  pendingApi: {} as Record<string, unknown>,
}));
vi.mock('@/hooks/gameState/store', () => ({
  useGameMode: () => mockGameMode.value,
  useGameModeConfirmed: () => true,
  useGameStore: (selector: (s: any) => any) => selector(storeState),
}));
const screenProps: any[] = [];
vi.mock('@/components/game/InGameScreen', () => ({
  __esModule: true,
  default: (p: any) => { screenProps.push(p); return <div data-testid="in-game-screen" />; },
}));
const huntProps: any[] = [];
vi.mock('@/components/wordhunt/WordHuntGame', () => ({ WordHuntGame: (p: any) => { huntProps.push(p); return <div data-testid="word-hunt-game" />; } }));
const blastProps: any[] = [];
vi.mock('@/components/blast/legacy/BlastGame', () => ({ BlastGame: (p: any) => { blastProps.push(p); return <div data-testid="blast-game" />; } }));
vi.mock('@/components/blast/legacy/hooks/useBlastMultiplayerBridge', () => ({
  useBlastMultiplayerBridge: () => ({ config: {}, initialTileStates: null, blastSeed: 42 }),
}));
vi.mock('@/components/multiplayer/wheel/MpWordWheel', async () => {
  const { useClassroomBoard } = await import('@/components/education/live/classroomBoard');
  return { MpWordWheel: () => <div data-testid="mode-view" data-classroom={String(useClassroomBoard())} /> };
});
vi.mock('@/components/TournamentStandings', () => ({ __esModule: true, default: () => null }));
vi.mock('@/lib/multiplayer/usePendingWords', () => ({
  usePendingWords: () => {
    if (!pendingApi.enqueuePending) Object.assign(pendingApi, { pendingWords: new Map(), enqueuePending: vi.fn(), confirmPending: vi.fn(), rejectPending: vi.fn(), dismissPending: vi.fn(), clearAll: vi.fn(), isPending: vi.fn().mockReturnValue(false) });
    return pendingApi;
  },
}));
const abort = { value: false };
vi.mock('@/lib/multiplayer/useReconnectFlow', () => ({
  useReconnectFlow: () => ({ isReconnecting: false, reconnectAttempt: 0, maxReconnectAttempts: 30, showAbortModal: abort.value, lastServerSeq: 0, triggerAbort: vi.fn(), dismissAbortModal: vi.fn() }),
}));
vi.mock('@/components/multiplayer/PendingWordChip', () => ({ PendingWordChip: () => null }));
vi.mock('@/components/multiplayer/ReconnectingOverlay', () => ({ ReconnectingOverlay: () => null }));
vi.mock('@/components/multiplayer/MPGameAbortedModal', () => ({
  MPGameAbortedModal: ({ onContinueSolo }: any) => <button data-testid="continue-solo" onClick={onContinueSolo}>solo</button>,
}));
const routerPush = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: routerPush }), useParams: () => ({ locale: 'en' }) }));
const shell = { value: false };
vi.mock('@/hooks/useDesktopShellEnabled', () => ({ useDesktopShellEnabled: () => shell.value }));
vi.mock('@/components/ui/CircularTimer', () => ({ default: () => <div /> }));
// NumberFlow's custom element is not defined here; a score change would crash its update path.
vi.mock('@/components/ui/AnimatedCounter', () => ({ default: ({ value }: { value: number }) => <span>{value}</span> }));
vi.mock('@/components/Avatar', () => ({ default: () => <i /> }));
vi.mock('@/hooks/useMasterMute', () => ({ useMasterMute: () => ({ allMuted: false, toggle: vi.fn(), label: 'Mute', title: 'Mute' }) }));

import PlayerInGameView from '../PlayerInGameView';
import { MpExitProvider } from '@/hooks/useMpExit';
import { recordWordAccepted } from '@/lib/multiplayer/mpFeedback';
import { ROUND_TOAST_LANE_CLASS } from '@/components/multiplayer/round/useRoundToastLane';

const baseProps = {
  username: 'p1',
  gameCode: 'ABCD',
  t: (k: string) => k,
  dir: 'ltr' as const,
  socket: null,
  letterGrid: [['A', 'B'], ['C', 'D']],
  shufflingGrid: null,
  gameActive: true,
  showStartAnimation: false,
  remainingTime: 60,
  totalTime: 120,
  gameLanguage: 'en' as const,
  minWordLength: 2,
  comboLevel: 0,
  comboLevelRef: { current: 0 },
  foundWords: [],
  leaderboard: [{ username: 'p1', score: 3 }, { username: 'bot', score: 9 }],
  rosterUsers: [{ username: 'p1' }, { username: 'bot', isBot: true }],
  tournamentData: null,
  tournamentStandings: [],
  showTournamentStandings: false,
  setShowTournamentStandings: vi.fn(),
  showExitConfirm: false,
  setShowExitConfirm: vi.fn(),
  onExitRoom: vi.fn(),
  onConfirmExit: vi.fn(),
  onWordSubmit: vi.fn(),
};

describe('PlayerInGameView — round frame', () => {
  beforeEach(() => {
    screenProps.length = 0;
    huntProps.length = 0;
    mockGameMode.value = 'classic';
    shell.value = false;
    abort.value = false;
    routerPush.mockClear();
  });

  it('toast lane: while the round view is up, shared toasters are routed off the HUD (and released after)', () => {
    const { unmount } = render(<PlayerInGameView {...baseProps} />);
    expect(document.documentElement.classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(true);
    unmount();
    expect(document.documentElement.classList.contains(ROUND_TOAST_LANE_CLASS)).toBe(false);
  });

  it('classic: board inside the round frame with the legacy chrome off', () => {
    render(<PlayerInGameView {...baseProps} />);
    const canvas = screen.getByTestId('mp-round-canvas');
    expect(canvas).toContainElement(screen.getByTestId('in-game-screen'));
    expect(screenProps.at(-1).mpChrome).toBe(true);
    expect(screen.getAllByTestId('mp-hud-bar')).toHaveLength(1);
  });

  it('word-hunt: the hunt canvas runs in the same frame with its chrome off', () => {
    mockGameMode.value = 'word-hunt';
    render(<PlayerInGameView {...baseProps} />);
    expect(screen.getByTestId('mp-round-canvas')).toContainElement(screen.getByTestId('word-hunt-game'));
    expect(huntProps.at(-1).mpChrome).toBe(true);
  });

  it('hides the board (mounted) while the countdown / mode reveal is up', () => {
    render(<PlayerInGameView {...baseProps} showStartAnimation />);
    expect(screen.getByTestId('mp-round-canvas').className).toContain('invisible');
    expect(screen.getByTestId('in-game-screen')).toBeInTheDocument();
  });

  it('desktop shell: the same round frame renders inside the shell marker', () => {
    shell.value = true;
    render(<PlayerInGameView {...baseProps} />);
    const marker = document.querySelector('[data-mp-shell]');
    expect(marker).toBeInTheDocument();
    expect(marker).toContainElement(screen.getByTestId('mp-round-layout'));
  });

  it('blast: the "+N" fly is server-scored in a live room (client fly off, the frame\'s server floater on)', () => {
    mockGameMode.value = 'blast';
    const now = vi.spyOn(Date, 'now').mockReturnValue(1_000);
    render(<PlayerInGameView {...baseProps} />);
    expect(blastProps.at(-1).serverPointsOnly).toBe(true);
    const renders = blastProps.length;
    now.mockReturnValue(2_000);
    act(() => recordWordAccepted({ word: 'stare', score: 17 }));
    expect(screen.getByTestId('mp-floater').textContent).toBe('+17');
    // The accept re-renders only the overlay, never the blast board.
    expect(blastProps.length).toBe(renders);
    now.mockRestore();
  });

  it('blast: runs in the SAME round frame (one HUD); blast drops its own clock and standings', () => {
    mockGameMode.value = 'blast';
    render(<PlayerInGameView {...baseProps} />);
    expect(screen.getByTestId('mp-round-canvas')).toContainElement(screen.getByTestId('blast-game'));
    expect(screen.getAllByTestId('mp-hud-bar')).toHaveLength(1);
    const p = blastProps.at(-1);
    expect(p.serverPointsOnly).toBe(true);
    expect(p.isDesktopCanvas).toBe(true);
    expect(p.leaderboard).toBeUndefined();
    // One "+N" source: the frame's floaters, not a second overlay.
    expect(screen.queryByTestId('mp-server-score-fly')).not.toBeInTheDocument();
  });

  it('blast: timer ticks and leaderboard updates never re-render the blast board', () => {
    mockGameMode.value = 'blast';
    const { rerender } = render(<PlayerInGameView {...baseProps} />);
    const renders = blastProps.length;
    rerender(<PlayerInGameView {...baseProps} remainingTime={59} leaderboard={[{ username: 'p1', score: 20 }, { username: 'bot', score: 9 }]} />);
    rerender(<PlayerInGameView {...baseProps} remainingTime={58} leaderboard={[{ username: 'p1', score: 25 }, { username: 'bot', score: 9 }]} />);
    expect(blastProps.length).toBe(renders);
    expect(screen.getByTestId('mp-rank-value')).toHaveTextContent('#1');
  });

  it('blast desktop: the same round frame inside the shell marker (no legacy stats cards)', () => {
    mockGameMode.value = 'blast';
    shell.value = true;
    render(<PlayerInGameView {...baseProps} />);
    const marker = document.querySelector('[data-mp-shell]');
    expect(marker).toContainElement(screen.getByTestId('mp-round-layout'));
    expect(screen.getByTestId('mp-round-canvas')).toContainElement(screen.getByTestId('blast-game'));
  });

  it('classroom tray: the duel chip, word race and economy share one dock after the board, never inside it or pinned over it', () => {
    render(<PlayerInGameView {...baseProps} />);
    const dock = screen.getByTestId('classroom-round-dock');
    const canvas = screen.getByTestId('mp-round-canvas');
    expect(canvas).not.toContainElement(dock);
    expect(canvas.compareDocumentPosition(dock) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dock.closest('.fixed')).toBeNull();
  });

  it('continue-solo leaves through useMpExit, not router.push', () => {
    abort.value = true;
    const exit = vi.fn();
    render(
      <MpExitProvider value={exit}>
        <PlayerInGameView {...baseProps} />
      </MpExitProvider>,
    );
    fireEvent.click(screen.getByTestId('continue-solo'));
    expect(exit).toHaveBeenCalledWith('continue-solo');
    expect(routerPush).not.toHaveBeenCalled();
  });

  it('classroom: the round frame stands on the sky page and the board pieces get the classroom skin', () => {
    const { container } = render(<PlayerInGameView {...baseProps} classroom />);
    expect((container.firstElementChild as HTMLElement).className).toContain('bg-edu-page');
    expect((container.firstElementChild as HTMLElement).className).not.toContain('bg-neo-navy');
    expect(screen.getByTestId('mp-round-layout')).toHaveClass('bg-edu-page');
  });

  it('arcade: the same frame stays navy with no classroom skin', () => {
    const { container } = render(<PlayerInGameView {...baseProps} />);
    expect((container.firstElementChild as HTMLElement).className).toContain('bg-neo-navy');
    expect(screen.getByTestId('mp-round-layout')).toHaveClass('bg-neo-navy');
  });

  it('classroom: the board placeholder before the grid arrives is the sky page, not a navy flash', () => {
    const { container } = render(<PlayerInGameView {...baseProps} classroom letterGrid={null as never} />);
    expect((container.firstElementChild as HTMLElement).className).toContain('bg-edu-page');
  });

  it.each([
    ['wheel-rush', false],
    ['wheel-rush', true],
    ['word-tower', false],
    ['crossword', false],
    ['wordcraft', false],
  ])('classroom %s (desktop shell %s): the mode view gets the classroom skin, the arcade room does not', async (mode, desktop) => {
    mockGameMode.value = mode;
    shell.value = desktop;
    const classroom = render(<PlayerInGameView {...baseProps} classroom />);
    expect((await screen.findByTestId('mode-view')).dataset.classroom).toBe('true');
    classroom.unmount();
    render(<PlayerInGameView {...baseProps} />);
    expect((await screen.findByTestId('mode-view')).dataset.classroom).toBe('false');
  });
});
