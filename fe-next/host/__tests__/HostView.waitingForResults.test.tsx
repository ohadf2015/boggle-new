// @vitest-environment happy-dom
import { vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const phase = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
const stub = vi.hoisted(() => (name: string) => function Stub() { return <div data-testid={name} />; });

vi.mock('../hooks/useHostPhase', () => ({ useHostPhase: () => phase.current }));
vi.mock('../components/HostPreGameView', () => ({ default: stub('lobby') }));
vi.mock('../components/HostInGameView', () => ({ default: stub('board') }));
vi.mock('../components/TvBroadcastView', () => ({ default: stub('tv-board') }));
vi.mock('../components/tv-broadcast/TvLobbyView', () => ({ default: stub('tv-lobby') }));
vi.mock('../components/tv-results', () => ({ TvResultsView: stub('tv-results') }));
vi.mock('../components/HostDialogs', () => {
  const none = () => null;
  return { QRCodeDialog: none, FinalScoresModal: none, ExitConfirmDialog: none, CancelTournamentDialog: none, SoloStartConfirmDialog: none };
});
vi.mock('../components/GoRipplesAnimation', () => ({ default: () => null }));
vi.mock('@/hooks/useClassroomBossSocket', () => ({ useClassroomBossSocket: () => false }));
vi.mock('../hooks/useClassroomSettingsSeed', () => ({ useClassroomSettingsSeed: () => undefined }));
vi.mock('../hooks/useRosterReceived', () => ({ useRosterReceived: () => true }));
vi.mock('../hooks/useEndRoundRequest', () => ({ useEndRoundRequest: () => ({ status: 'idle', reset: () => undefined }) }));
vi.mock('@/utils/SocketContext', () => ({ useSocket: () => ({ manualReconnect: () => undefined }) }));

import HostView from '../HostView';

/** The clock hit zero and no scores have come: what the watchdog leaves behind during an outage. */
function show({ hostPlaying = true, isVocabQuizRoom = false, waitingForResults = true, finalScores = null as unknown } = {}) {
  const anyFn = new Proxy({}, { get: () => () => undefined });
  phase.current = {
    t: (k: string) => k, language: 'en', socket: null, isVocabQuizRoom, hasActiveGameData: false,
    state: new Proxy({ roomLanguage: 'en', comboRefs: {}, boardTheme: null } as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : () => undefined) }),
    runtime: { gameStarted: false, waitingForResults, showStartAnimation: false, tableData: [['A']], remainingTime: 0 },
    settings: { hostPlaying, timerValue: 1 }, players: { playersReady: [], playerScores: { Host: 42 }, playerWordCounts: { Host: 7 } },
    tournament: { finalScores, tournamentData: null }, animation: {}, ui: {}, hostPlayingState: { hostFoundWords: [] }, combo: {},
    actions: anyFn, lobbyAutoStart: {}, playersReadyData: null, boardWords: {},
  };
  return render(<HostView gameCode="1234" username="Host" {...({} as object)} />);
}

describe('HostView between the end of a round and its scores', () => {
  it('shows the host their score and that results are on the way, not a blank screen', () => {
    show();
    expect(screen.getByText('game.calculatingResults')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('7 common.words')).toBeInTheDocument();
  });

  it('tells a projector the results are on the way, without a score of its own', () => {
    show({ hostPlaying: false });
    expect(screen.getByText('game.calculatingResults')).toBeInTheDocument();
    expect(screen.queryByText('common.score')).toBeNull();
  });

  it.each([
    ['once the scores arrive', { finalScores: { players: [] } }],
    ['in the lobby', { waitingForResults: false }],
    ['over a live quiz', { hostPlaying: false, isVocabQuizRoom: true }],
  ])('is gone %s', (_when, over) => {
    show(over);
    expect(screen.queryByText('game.calculatingResults')).toBeNull();
  });
});
