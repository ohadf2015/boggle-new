/**
 * Player Join Handler — Facebook's link checkers take no seat.
 *
 * When a room link is shared on Facebook or Instagram, Meta opens it in a real
 * browser within seconds. An invite link seats a guest on open, so those visits
 * sat in rooms as players who never move (17 of them, Dec 24-28 2026). Their
 * user agent looks like any phone; only the address gives them away. From a
 * Meta address a guest is seated only after a tap on the join sheet.
 */

import { vi } from 'vitest';
import { Server, Socket } from 'socket.io';
import { ErrorCodes } from '../../utils/errorHandler';

const { mockValidatePayload, mockIsBlocked, mockGetGame, mockAddUserToGame, mockGetIp, mockCheckSeat } = vi.hoisted(() => ({
  mockGetIp: vi.fn(),
  mockCheckSeat: vi.fn(),
  mockValidatePayload: vi.fn(),
  mockIsBlocked: vi.fn(),
  mockGetGame: vi.fn(),
  mockAddUserToGame: vi.fn(),
}));

vi.mock('../../modules/gameStateManager', () => ({
  getGame: mockGetGame,
  getAuthUserConnection: vi.fn(),
  getSocketIdByUsername: vi.fn().mockReturnValue(undefined),
  addUserToGame: mockAddUserToGame,
  updateUserSocketId: vi.fn(),
  removeUserFromGame: vi.fn(),
  getGameUsers: vi.fn().mockReturnValue([]),
  getActiveRooms: vi.fn().mockReturnValue([]),
  isRoomEmpty: vi.fn(),
  restoreGameFromRedis: vi.fn(),
  updateHostSocketId: vi.fn(),
  getLeaderboard: vi.fn().mockReturnValue([]),
  getTournamentIdFromGame: vi.fn(),
  getGameSpectators: vi.fn().mockReturnValue([]),
  getPublicSpectators: vi.fn().mockReturnValue([]),
  addSpectatorToGame: vi.fn(),
  upgradeSpectatorToPlayer: vi.fn(),
  deleteGame: vi.fn(),
  transferHost: vi.fn(),
  getNextEligibleHost: vi.fn(),
  clearSocketMappingsForLeave: vi.fn(),
  isSpectator: vi.fn(),
}));

vi.mock('../../utils/socketHelpers', () => ({
  broadcastToRoom: vi.fn(),
  broadcastToRoomExceptSender: vi.fn(),
  broadcastActiveRooms: vi.fn(),
  getGameRoom: vi.fn((code: string) => `game:${code}`),
  joinRoom: vi.fn(),
  leaveRoom: vi.fn(),
  LOBBY_ROOM: 'lobby',
  safeEmit: vi.fn(),
  getSocketById: vi.fn(),
  disconnectSocket: vi.fn(),
  isSocketMigrating: vi.fn().mockReturnValue(false),
}));

vi.mock('../../utils/logger', () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock('../../utils/rateLimiter', () => ({
  checkRateLimit: vi.fn().mockReturnValue(true),
  getIpFromSocket: mockGetIp,
  default: { checkRateLimit: vi.fn().mockReturnValue(true) },
}));

vi.mock('../../modules/blockListManager', () => ({ isBlocked: mockIsBlocked }));

vi.mock('../../modules/lobbyAutoStart', () => ({ cancelAutoStartCountdown: vi.fn() }));
vi.mock('../../utils/timerManager', () => ({
  default: { clearGameTimer: vi.fn(), clearTimer: vi.fn() }, clearGameTimer: vi.fn(),
}));
vi.mock('../../utils/gameStartCoordinator', () => ({ default: { cancel: vi.fn(), handlePlayerDisconnect: vi.fn() } }));
vi.mock('../../services/gameLifecycle/gameTimer.js', () => ({ startGameTimer: vi.fn(), resumeGameTimerIfMissing: vi.fn() }));
vi.mock('../../services/gameLifecycle/gameTimer', () => ({ startGameTimer: vi.fn(), resumeGameTimerIfMissing: vi.fn() }));
vi.mock('../../modules/botManager', () => ({ cleanupGameBots: vi.fn() }));
vi.mock('../../utils/socketValidation', () => ({
  validatePayload: mockValidatePayload,
  joinGameSchema: {},
}));
vi.mock('../../utils/consts', () => ({ MAX_PLAYERS_PER_ROOM: 8, MAX_CLASSROOM_PLAYERS_PER_ROOM: 12 }));
vi.mock('../../utils/gameStateMachine', () => ({
  isInProgress: vi.fn().mockReturnValue(false),
  canJoinFreely: vi.fn().mockReturnValue(true),
  shouldSendGameState: vi.fn().mockReturnValue(false),
}));
vi.mock('../../modules/notificationService', () => ({
  notifyPlayerJoined: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('../playerReconnectHandler', () => ({
  handleReconnection: vi.fn(),
  handleLateJoin: vi.fn(),
  handleTournamentJoin: vi.fn(),
  handleExistingAuthConnectionJoin: vi.fn().mockResolvedValue({ handled: false }),
}));
vi.mock('../playerDataInit', () => ({ ensurePlayerState: vi.fn().mockResolvedValue(undefined) }));

vi.mock('../classroomSeatGate', () => ({ checkClassroomSeat: mockCheckSeat }));

import { registerPlayerJoinHandlers } from '../playerJoinHandler';

function captureJoinHandler(data: Record<string, unknown> = {}) {
  const listeners: Record<string, (...args: unknown[]) => unknown> = {};
  const socket = {
    id: 'link-checker-socket',
    emit: vi.fn(),
    join: vi.fn(),
    leave: vi.fn(),
    data,
    handshake: { address: '10.0.0.1', headers: {} },
    on: vi.fn((event: string, cb: (...args: unknown[]) => unknown) => { listeners[event] = cb; }),
  } as unknown as Socket;
  const io = { emit: vi.fn(), to: vi.fn().mockReturnThis() } as unknown as Server;
  registerPlayerJoinHandlers(io, socket);
  return { socket, join: listeners['join'] };
}

const META_IP = '31.13.115.11';
const PLAYER_IP = '99.228.120.253';

function errorCodes(socket: Socket): unknown[] {
  return (socket.emit as ReturnType<typeof vi.fn>).mock.calls.filter((c) => c[0] === 'error').map((c) => c[1]?.code);
}

describe('PlayerJoinHandler — link checkers', () => {
  const room = { gameCode: 'ABC123', roomName: 'Room', language: 'en', gameState: 'waiting', users: {} };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGame.mockReturnValue({ ...room, users: {} });
    mockIsBlocked.mockResolvedValue(null);
    mockCheckSeat.mockResolvedValue({ refused: false, game: null });
    mockValidatePayload.mockImplementation((_schema: unknown, data: unknown) => ({ success: true, data }));
  });

  it('GIVEN a guest from a Meta address WHEN the link joins by itself THEN no seat is taken and a tap is asked for', async () => {
    mockGetIp.mockReturnValue(META_IP);
    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Fancy Koala' });

    expect(mockAddUserToGame).not.toHaveBeenCalled();
    expect(errorCodes(socket)).toEqual([ErrorCodes.JOIN_NEEDS_TAP]);
  });

  it('GIVEN a guest from a Meta address WHEN they tapped join THEN they are seated', async () => {
    mockGetIp.mockReturnValue(META_IP);
    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Fancy Koala', tapped: true });

    expect(mockAddUserToGame).toHaveBeenCalledTimes(1);
    expect(errorCodes(socket)).toEqual([]);
  });

  it('GIVEN a guest from any other address WHEN the link joins by itself THEN they are seated with no tap', async () => {
    mockGetIp.mockReturnValue(PLAYER_IP);
    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Disco Pickle' });

    expect(mockAddUserToGame).toHaveBeenCalledTimes(1);
    expect(errorCodes(socket)).toEqual([]);
  });

  it('GIVEN a signed-in player on a Meta address THEN they are seated with no tap', async () => {
    mockGetIp.mockReturnValue(META_IP);
    const { join } = captureJoinHandler({ verifiedUserId: '6ae8f133-9df3-40da-bf24-12e5299203e5' });
    await join({ gameCode: 'ABC123', username: 'Dana' });

    expect(mockAddUserToGame).toHaveBeenCalledTimes(1);
  });

  it('GIVEN a classroom room THEN the check never applies', async () => {
    mockGetIp.mockReturnValue(META_IP);
    mockGetGame.mockReturnValue({ ...room, users: {}, isClassroom: true });
    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Student' });

    expect(mockAddUserToGame).toHaveBeenCalledTimes(1);
    expect(errorCodes(socket)).toEqual([]);
  });
});
