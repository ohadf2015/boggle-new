import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

vi.mock('@sentry/nextjs', () => ({ withScope: vi.fn(), captureException: vi.fn() }));
vi.mock('../../dictionary', () => ({}));
vi.mock('../../modules/tournamentManager', () => ({ restoreTournamentsFromRedis: vi.fn() }));
vi.mock('../../modules/wordValidatorPool', () => ({ pool: { shutdown: vi.fn(async () => {}) } }));
vi.mock('../../../server/redisAdapter', () => ({ setupRedisAdapter: vi.fn(), cleanupRedisAdapter: vi.fn(async () => {}) }));
vi.mock('../../../server/shutdownSingletons', () => ({ shutdownInMemorySingletons: vi.fn() }));
vi.mock('../../../server/socketSetup', () => ({ clearCleanupTimers: vi.fn() }));
vi.mock('../presenceHandler', () => ({ stopConnectionHealthCheck: vi.fn() }));
vi.mock('../../modules/notificationService', () => ({ sendOpsAlert: vi.fn() }));
vi.mock('../../socketHandlers', () => ({ stopEmptyRoomCleanup: vi.fn() }));
vi.mock('../../services/cronScheduler', () => ({ startAllCronJobs: vi.fn(), stopAllCronJobs: vi.fn() }));
vi.mock('../../queues/cronQueue', () => ({ initCronQueue: vi.fn(), registerAllCronJobs: vi.fn(), shutdownCronQueue: vi.fn() }));
vi.mock('../arcadePartyHandler', () => ({ drainArcadePartyRooms: vi.fn(async () => 0), restorePartyRooms: vi.fn(async () => 0) }));

const CODE = 'STOP01';

async function roomOfTwo() {
  const state = await import('../../modules/gameStateManager');
  const { registerConnectionHandlers } = await import('../connectionHandler');
  const { createShutdownHandler } = await import('../../../server/lifecycle');

  const toRoom = vi.fn();
  const drops: Array<() => void> = [];
  const dropEveryone = () => drops.forEach((drop) => drop());
  const io = {
    to: () => ({ emit: toRoom }),
    emit: vi.fn(),
    in: () => ({ fetchSockets: async () => [] }),
    sockets: { sockets: new Map(), adapter: { rooms: new Map() } },
    local: { emit: vi.fn((event: string) => { if (event === 'serverShutdown') dropEveryone(); }) },
    close: vi.fn(),
  };

  state.createGame(CODE, { hostSocketId: 's-host', hostUsername: 'Host', roomName: 'Room', language: 'en' } as never);
  for (const [name, id, isHost] of [['Host', 's-host', true], ['Guest', 's-guest', false]] as const) {
    state.addUserToGame(CODE, name, id, { isHost } as never);
    registerConnectionHandlers(io as never, {
      id,
      data: {},
      on: (event: string, handler: (reason: string) => void) => {
        if (event === 'disconnect') drops.push(() => handler('client namespace disconnect'));
      },
    } as never);
  }
  toRoom.mockClear();
  const stop = createShutdownHandler({ close: vi.fn() } as never, io as never);
  return { room: () => state.getGame(CODE)!, stop, dropEveryone, toRoom };
}

describe('a planned restart drops every page at once', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('leaves the host role and every seat as they were', async () => {
    const { room, stop, toRoom } = await roomOfTwo();

    const stopped = stop();
    await vi.advanceTimersByTimeAsync(5000);
    await stopped;

    expect(room().hostUsername).toBe('Host');
    expect(Object.values(room().users).map((u) => [u.username, !!u.isHost, !!u.disconnected])).toEqual([
      ['Host', true, false],
      ['Guest', false, false],
    ]);
    expect(toRoom).not.toHaveBeenCalled();
  });

  it('still hands the room over when a host drops from a running server', async () => {
    const { room, dropEveryone } = await roomOfTwo();

    dropEveryone();

    expect(room().hostUsername).toBe('Guest');
  });
});
