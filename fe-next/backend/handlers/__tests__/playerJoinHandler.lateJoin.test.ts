/**
 * Player Join Handler — late-join recovery flag.
 *
 * Bug: a NEW player joining an in-progress game ("late joiner") only received
 * the board via the immediate `handleLateJoin` startGame emit. If that emit
 * raced the client's `socket.on('startGame')` registration it was lost, and —
 * unlike a reconnection — the client had no signal to arm a `requestGameState`
 * fallback. Result: the late joiner stayed on a default/classic grid while
 * later `wordHuntLifeUpdate` broadcasts still fired elimination toasts over it.
 *
 * Fix: the `joined` payload now carries `gameInProgress` so the client can arm
 * the same lost-startGame safety-net it already uses for reconnections.
 */

import { vi } from 'vitest';
import { Server, Socket } from 'socket.io';

const {
  mockGetGame, mockGetSocketIdByUsername, mockAddUserToGame, mockGetGameUsers,
  mockGetActiveRooms, mockRestoreGameFromRedis, mockShouldSendGameState, mockCheckSeat,
} = vi.hoisted(() => ({
  mockCheckSeat: vi.fn(),
  mockGetGame: vi.fn(),
  mockGetSocketIdByUsername: vi.fn(),
  mockAddUserToGame: vi.fn(),
  mockGetGameUsers: vi.fn(),
  mockGetActiveRooms: vi.fn(),
  mockRestoreGameFromRedis: vi.fn(),
  mockShouldSendGameState: vi.fn(),
}));

vi.mock('../../modules/gameStateManager', () => ({
  getGame: mockGetGame,
  getAuthUserConnection: vi.fn(),
  getSocketIdByUsername: mockGetSocketIdByUsername,
  addUserToGame: mockAddUserToGame,
  updateUserSocketId: vi.fn(),
  removeUserFromGame: vi.fn(),
  getGameUsers: mockGetGameUsers,
  getActiveRooms: mockGetActiveRooms,
  isRoomEmpty: vi.fn(),
  restoreGameFromRedis: mockRestoreGameFromRedis,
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

vi.mock('../../utils/errorHandler', async () => {
  const actual = await vi.importActual<typeof import('../../utils/errorHandler')>('../../utils/errorHandler');
  return { ...actual, emitError: vi.fn() };
});

vi.mock('../../utils/rateLimiter', () => ({
  checkRateLimit: vi.fn().mockReturnValue(true),
  getIpFromSocket: vi.fn().mockReturnValue('127.0.0.1'),
  default: { checkRateLimit: vi.fn().mockReturnValue(true) },
}));

vi.mock('../../modules/blockListManager', () => ({
  isBlocked: vi.fn().mockResolvedValue(null),
}));

vi.mock('../../utils/timerManager', () => ({
  default: { clearGameTimer: vi.fn() }, clearGameTimer: vi.fn(),
}));

vi.mock('../../utils/gameStartCoordinator', () => ({ default: { cancel: vi.fn() } }));
vi.mock('../../services/gameLifecycle/gameTimer.js', () => ({ startGameTimer: vi.fn(), resumeGameTimerIfMissing: vi.fn() }));
vi.mock('../../services/gameLifecycle/gameTimer', () => ({ startGameTimer: vi.fn(), resumeGameTimerIfMissing: vi.fn() }));

vi.mock('../../modules/botManager', () => ({ cleanupGameBots: vi.fn() }));

vi.mock('../../utils/logger', () => ({
  default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock('../../utils/socketValidation', () => ({
  validatePayload: vi.fn().mockImplementation((_schema, data) => ({ success: true, data })),
  joinGameSchema: {},
}));

vi.mock('../../utils/consts', () => ({ MAX_PLAYERS_PER_ROOM: 8, MAX_CLASSROOM_PLAYERS_PER_ROOM: 12 }));

vi.mock('../../utils/gameStateMachine', () => ({
  isInProgress: vi.fn().mockReturnValue(true),
  canJoinFreely: vi.fn().mockReturnValue(true),
  shouldSendGameState: mockShouldSendGameState,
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

vi.mock('../classroomSeatGate', () => ({ checkClassroomSeat: mockCheckSeat }));
vi.mock('../playerDataInit', () => ({ ensurePlayerState: vi.fn().mockResolvedValue(undefined) }));

import { registerPlayerJoinHandlers } from '../playerJoinHandler';
import { handleReconnection, handleLateJoin } from '../playerReconnectHandler';

function captureJoinHandler() {
  const listeners: Record<string, (...args: unknown[]) => unknown> = {};
  const socket = {
    id: 'late-socket-1',
    emit: vi.fn(),
    join: vi.fn(),
    leave: vi.fn(),
    data: {},
    on: vi.fn((event: string, cb: (...args: unknown[]) => unknown) => { listeners[event] = cb; }),
  } as unknown as Socket;
  const io = { sockets: { sockets: new Map() }, emit: vi.fn(), to: vi.fn().mockReturnThis() } as unknown as Server;
  registerPlayerJoinHandlers(io, socket);
  return { socket, io, join: listeners['join'] };
}

function inProgressGame(overrides: Record<string, unknown> = {}) {
  return {
    gameCode: 'ABC123',
    roomName: 'Room',
    language: 'en',
    users: {},
    gameMode: 'word-hunt',
    gameState: 'in-progress',
    isRanked: false,
    ...overrides,
  };
}

import { emitError } from '../../utils/errorHandler';
import { broadcastToRoom } from '../../utils/socketHelpers';
import { addSpectatorToGame, getGameSpectators, getPublicSpectators } from '../../modules/gameStateManager';

describe('PlayerJoinHandler — classroom late join switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    mockGetSocketIdByUsername.mockReturnValue(undefined);
    mockShouldSendGameState.mockReturnValue(true);
  });

  it('refuses a NEW student when the teacher turned late join off and the round is running', async () => {
    mockGetGame.mockReturnValue(inProgressGame());
    mockCheckSeat.mockResolvedValue({ game: { settings: { allowLateJoin: false } }, refused: false });
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Latecomer' });
    expect(emitError).toHaveBeenCalledWith(expect.anything(), 'GAME_CLOSED', expect.anything());
    expect(mockAddUserToGame).not.toHaveBeenCalled();
  });

  it('still lets a student already in the room reconnect', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: { Sam: { socketId: 'old' } } }));
    mockCheckSeat.mockResolvedValue({ game: { settings: { allowLateJoin: false } }, refused: false });
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Sam' });
    expect(emitError).not.toHaveBeenCalled();
    expect(handleReconnection).toHaveBeenCalled();
  });

  it('lets a late student in when the switch is on or unset', async () => {
    mockGetGame.mockReturnValue(inProgressGame());
    mockCheckSeat.mockResolvedValue({ game: { settings: { allowLateJoin: true } }, refused: false });
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Latecomer' });
    expect(emitError).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalled();
  });
});

describe('PlayerJoinHandler — a taken display name is not a reconnect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    mockGetSocketIdByUsername.mockReturnValue('old-socket');
    mockShouldSendGameState.mockReturnValue(true);
    mockCheckSeat.mockResolvedValue({ game: null, refused: false });
  });

  it('seats a different guest who types a taken name as "Sam 2" instead of refusing', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: { Sam: { socketId: 'old-socket', guestTokenHash: 'h1' } } }));
    mockGetSocketIdByUsername.mockImplementation((_code: string, name: string) => (name === 'Sam' ? 'old-socket' : undefined));
    const { join, socket } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Sam', guestTokenHash: 'h2' });
    expect(emitError).not.toHaveBeenCalled();
    expect(handleReconnection).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalledWith('ABC123', 'Sam 2', 'late-socket-1', expect.objectContaining({ guestTokenHash: 'h2' }));
    expect(socket.emit).toHaveBeenCalledWith('joined', expect.objectContaining({ username: 'Sam 2' }));
  });

  it('still refuses a taken name in a classroom room, where the join screen asks for another', async () => {
    mockCheckSeat.mockResolvedValue({ game: { settings: {} }, refused: false });
    mockGetGame.mockReturnValue(inProgressGame({ isClassroom: true, users: { Sam: { socketId: 'old-socket', authUserId: '11111111-1111-4111-8111-111111111111' } } }));
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Sam', guestTokenHash: 'h2' });
    expect(emitError).toHaveBeenCalledWith(expect.anything(), 'PLAYER_USERNAME_TAKEN', expect.anything());
  });

  it('reconnects the host opening their own invite on a socket verified as their account', async () => {
    const HOST = '11111111-1111-4111-8111-111111111111';
    mockGetGame.mockReturnValue(inProgressGame({ gameState: 'waiting', users: { Dana: { socketId: 'old-socket', isHost: true, authUserId: HOST } } }));
    const { join, socket } = captureJoinHandler();
    (socket.data as Record<string, unknown>).verifiedUserId = HOST;
    await join({ gameCode: 'ABC123', username: 'Dana' });
    expect(emitError).not.toHaveBeenCalled();
    expect(handleReconnection).toHaveBeenCalled();
    expect(mockAddUserToGame).not.toHaveBeenCalled();
  });

  it('never hands the host seat to an unverified join that only claims the host\'s account id', async () => {
    const HOST = '11111111-1111-4111-8111-111111111111';
    mockGetGame.mockReturnValue(inProgressGame({ gameState: 'waiting', users: { Dana: { socketId: 'old-socket', isHost: true, authUserId: HOST } } }));
    mockGetSocketIdByUsername.mockImplementation((_code: string, name: string) => (name === 'Dana' ? 'old-socket' : undefined));
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Dana', authUserId: HOST });
    expect(handleReconnection).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalledWith('ABC123', 'Dana 2', 'late-socket-1', expect.anything());
  });

  it('still reconnects the same guest (same token hash)', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: { Sam: { socketId: 'old-socket', guestTokenHash: 'h1' } } }));
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Sam', guestTokenHash: 'h1' });
    expect(emitError).not.toHaveBeenCalled();
    expect(handleReconnection).toHaveBeenCalled();
  });

  it('never hands a guest typing a signed-in host\'s name that seat: they sit as "Dana 2"', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: { Dana: { socketId: 'old-socket', isHost: true, authUserId: '11111111-1111-4111-8111-111111111111' } } }));
    mockGetSocketIdByUsername.mockImplementation((_code: string, name: string) => (name === 'Dana' ? 'old-socket' : undefined));
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Dana', guestTokenHash: 'h2', authUserId: '99999999-9999-4999-8999-999999999999' });
    expect(handleReconnection).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalledWith('ABC123', 'Dana 2', 'late-socket-1', expect.anything());
  });

  it('keeps reconnecting when the seat or the joiner carries no identity to compare', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: { Sam: { socketId: 'old-socket' } } }));
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Sam', guestTokenHash: 'h2' });
    expect(handleReconnection).toHaveBeenCalled();
  });
});

describe('PlayerJoinHandler — two signed-in students share a display name in a classroom', () => {
  const A = '11111111-1111-4111-8111-111111111111';
  const B = '22222222-2222-4222-8222-222222222222';
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    mockShouldSendGameState.mockReturnValue(false);
    mockCheckSeat.mockResolvedValue({ game: { settings: {} }, refused: false });
  });

  it('Given Noa is seated, When a second signed-in Noa joins, Then she is seated as "Noa 2" and told so', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ gameState: 'waiting', users: { Noa: { socketId: 's-a', authUserId: A } } }));
    mockGetSocketIdByUsername.mockImplementation((_code: string, name: string) => (name === 'Noa' ? 's-a' : undefined));
    const { join, socket } = captureJoinHandler();
    (socket.data as Record<string, unknown>).verifiedUserId = B;
    await join({ gameCode: 'ABC123', username: 'Noa' });
    expect(emitError).not.toHaveBeenCalled();
    expect(handleReconnection).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalledWith('ABC123', 'Noa 2', 'late-socket-1', expect.objectContaining({ authUserId: B }));
    expect(socket.emit).toHaveBeenCalledWith('joined', expect.objectContaining({ username: 'Noa 2' }));
  });

  it('Given the second Noa already sits as "Noa 2", When she rejoins asking for "Noa", Then she reconnects to "Noa 2"', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: { Noa: { socketId: 's-a', authUserId: A }, 'Noa 2': { socketId: 's-b', authUserId: B } } }));
    mockGetSocketIdByUsername.mockReturnValue(undefined);
    const { join, socket } = captureJoinHandler();
    (socket.data as Record<string, unknown>).verifiedUserId = B;
    await join({ gameCode: 'ABC123', username: 'Noa' });
    expect(emitError).not.toHaveBeenCalled();
    expect(vi.mocked(handleReconnection).mock.calls[0][4]).toBe('Noa 2');
  });

  it('Given an ordinary multiplayer room, When a second signed-in Noa joins, Then they get in as "Noa 2", never in the first Noa seat', async () => {
    mockCheckSeat.mockResolvedValue({ game: null, refused: false });
    mockGetGame.mockReturnValue(inProgressGame({ users: { Noa: { socketId: 's-a', authUserId: A } } }));
    mockGetSocketIdByUsername.mockReturnValue('s-a');
    const { join, socket } = captureJoinHandler();
    (socket.data as Record<string, unknown>).verifiedUserId = B;
    await join({ gameCode: 'ABC123', username: 'Noa' });
    expect(emitError).not.toHaveBeenCalledWith(expect.anything(), 'PLAYER_USERNAME_TAKEN', expect.anything());
    expect(vi.mocked(handleReconnection).mock.calls[0][4]).toBe('Noa 2');
  });
});

describe('PlayerJoinHandler — joining while the results screen is up (session still live)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    mockGetSocketIdByUsername.mockReturnValue(undefined);
    mockCheckSeat.mockResolvedValue({ game: null, refused: false });
    mockShouldSendGameState.mockReturnValue(false);
  });

  it('seats the student in the waiting room for the next round: no error, no stale board replayed', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ gameState: 'finished' }));
    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Straggler' });

    expect(emitError).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalled();
    const joined = (socket.emit as ReturnType<typeof vi.fn>).mock.calls.find((c) => c[0] === 'joined');
    expect(joined![1]).toMatchObject({ success: true, gameInProgress: false });
    expect(handleLateJoin).not.toHaveBeenCalled();
  });

  it('Given a friends-only room, When a player joins by code, Then joined carries the same visibility the host got', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ gameState: 'finished', visibility: 'friends' }));
    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Straggler' });
    const joined = (socket.emit as ReturnType<typeof vi.fn>).mock.calls.find((c) => c[0] === 'joined');
    expect(joined![1]).toMatchObject({ visibility: 'friends' });
  });
});

describe('PlayerJoinHandler — late-join recovery flag', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    mockGetSocketIdByUsername.mockReturnValue(undefined);
    mockCheckSeat.mockResolvedValue({ game: null, refused: false });
  });

  it('marks gameInProgress=true in the joined payload for a late joiner', async () => {
    mockGetGame.mockReturnValue(inProgressGame());
    mockShouldSendGameState.mockReturnValue(true);

    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Latecomer' });

    const joinedCall = (socket.emit as ReturnType<typeof vi.fn>).mock.calls
      .find((c) => c[0] === 'joined');
    expect(joinedCall).toBeDefined();
    expect(joinedCall![1]).toMatchObject({ success: true, gameInProgress: true });
  });

  it('marks gameInProgress=false when joining a lobby (not yet started)', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ gameState: 'waiting' }));
    mockShouldSendGameState.mockReturnValue(false);

    const { socket, join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'EarlyBird' });

    const joinedCall = (socket.emit as ReturnType<typeof vi.fn>).mock.calls
      .find((c) => c[0] === 'joined');
    expect(joinedCall).toBeDefined();
    expect(joinedCall![1]).toMatchObject({ success: true, gameInProgress: false });
  });
});

/**
 * Reconnect-after-deploy: the linchpin of the "You are not in a game" fix.
 *
 * After a server restart the in-memory socket→username map is WIPED
 * (`getSocketIdByUsername` → undefined), but the game (incl. its `users` map,
 * keyed by username) is restored from Redis. The re-emitted `join` must route
 * to RECONNECTION on the strength of `game.users[username]` ALONE — otherwise
 * the player is treated as a brand-new late-joiner (membership never rebound,
 * results never re-sent, score reset). This locks the seam between persistence
 * (users survive — see backend/redis/__tests__/gameState.roundtrip.test.ts) and
 * the join gate, which unit tests on `handleReconnection` alone cannot prove.
 */
describe('PlayerJoinHandler — reconnect after server restart (deploy)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    // Post-restart reality: the socket→username map is empty.
    mockGetSocketIdByUsername.mockReturnValue(undefined);
  });

  it('routes to reconnection (not late-join) when only the restored game.users entry identifies the player', async () => {
    mockGetGame.mockReturnValue(inProgressGame({
      // Survived the Redis round-trip, keyed by username; socketId was stripped.
      users: { Paca: { isHost: false, disconnected: true, authUserId: null, guestTokenHash: null } },
    }));
    mockShouldSendGameState.mockReturnValue(true);

    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Paca' });

    expect(handleReconnection).toHaveBeenCalled();
    expect(handleLateJoin).not.toHaveBeenCalled();
  });

  it('treats a genuinely new username as a late-join, not a reconnection', async () => {
    mockGetGame.mockReturnValue(inProgressGame({
      users: { Paca: { isHost: false, disconnected: true, authUserId: null, guestTokenHash: null } },
    }));
    mockShouldSendGameState.mockReturnValue(true);

    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Stranger' });

    expect(handleReconnection).not.toHaveBeenCalled();
    expect(handleLateJoin).toHaveBeenCalled();
  });
});

describe('PlayerJoinHandler — seats in a full room (caps mocked: 8 ordinary, 12 classroom)', () => {
  const crowd = (n: number, host: boolean) => {
    const users: Record<string, { isHost: boolean; socketId: string }> = {};
    if (host) users.Teacher = { isHost: true, socketId: 'host' };
    for (let i = 0; i < n; i++) users[`kid${i}`] = { isHost: false, socketId: `s${i}` };
    return users;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockGetGameUsers.mockReturnValue([]);
    mockGetActiveRooms.mockReturnValue([]);
    mockGetSocketIdByUsername.mockReturnValue(undefined);
    mockShouldSendGameState.mockReturnValue(true);
  });

  it('a classroom teacher watches, so 7 students + teacher still leaves a seat for the 8th student', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ isClassroom: true, users: crowd(7, true) }));
    mockCheckSeat.mockResolvedValue({ game: { settings: {} }, refused: false });
    const { join, socket } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Eighth' });
    expect(addSpectatorToGame).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalled();
    expect(socket.emit).not.toHaveBeenCalledWith('joinedAsSpectator', expect.anything());
  });

  it('a classroom seats past the ordinary cap: with 8 students seated the 9th still plays', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ isClassroom: true, users: crowd(8, true) }));
    mockCheckSeat.mockResolvedValue({ game: { settings: {} }, refused: false });
    const { join, socket } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Ninth' });
    expect(addSpectatorToGame).not.toHaveBeenCalled();
    expect(mockAddUserToGame).toHaveBeenCalled();
    expect(socket.emit).not.toHaveBeenCalledWith('joinedAsSpectator', expect.anything());
  });

  it('a classroom at its own cap (12 students) sends the 13th to watch and tells the teacher the classroom cap', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ isClassroom: true, users: crowd(12, true), hostSocketId: 'host-sock' }));
    mockCheckSeat.mockResolvedValue({ game: { settings: {} }, refused: false });
    const { join, socket, io } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Thirteenth' });
    expect(addSpectatorToGame).toHaveBeenCalled();
    expect(socket.emit).toHaveBeenCalledWith('joinedAsSpectator', expect.objectContaining({ spectator: true }));
    expect(io.emit).toHaveBeenCalledWith('classroomSeatCapReached', expect.objectContaining({ cap: 12 }));
  });

  it('an ordinary room still counts its playing host: 7 players + host is full', async () => {
    mockGetGame.mockReturnValue(inProgressGame({ users: crowd(7, true) }));
    mockCheckSeat.mockResolvedValue({ game: null, refused: false });
    const { join } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Late' });
    expect(addSpectatorToGame).toHaveBeenCalled();
    expect(mockAddUserToGame).not.toHaveBeenCalled();
  });

  it('the room gets the public list only when somebody starts to watch', async () => {
    const watching = [{ username: 'Late', avatar: null, joinedAt: 1 }];
    vi.mocked(getGameSpectators).mockReturnValueOnce([{ ...watching[0], socketId: 's-1', authUserId: 'u-1', guestTokenHash: 'hash' }] as never);
    vi.mocked(getPublicSpectators).mockReturnValueOnce(watching as never);
    mockGetGame.mockReturnValue(inProgressGame({ users: crowd(7, true) }));
    mockCheckSeat.mockResolvedValue({ game: null, refused: false });
    const { join, io } = captureJoinHandler();
    await join({ gameCode: 'ABC123', username: 'Late' });
    expect(broadcastToRoom).toHaveBeenCalledWith(io, 'game:ABC123', 'spectatorList', { spectators: watching });
  });
});
