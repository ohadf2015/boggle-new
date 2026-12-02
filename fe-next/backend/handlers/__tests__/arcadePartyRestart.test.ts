import { vi } from 'vitest';
import { drainArcadePartyRooms, registerArcadePartyHandlers, restorePartyRooms, usePartyRedisForTests, wipePartyMemoryForTests } from '../arcadePartyHandler';

vi.mock('../../utils/rateLimiter', () => ({ checkRateLimit: vi.fn().mockReturnValue(true) }));
vi.mock('../shared', () => ({ isSocketMigrating: vi.fn().mockReturnValue(false) }));

type Handler = (...a: unknown[]) => void;

function fakeRedis() {
  const kv = new Map<string, string>();
  const sets = new Map<string, Set<string>>();
  return {
    kv,
    async setex(key: string, _ttl: number, value: string) {
      kv.set(key, value);
    },
    async get(key: string) {
      return kv.get(key) ?? null;
    },
    async del(...keys: string[]) {
      for (const key of keys) kv.delete(key);
    },
    async sadd(key: string, ...members: string[]) {
      const set = sets.get(key) ?? new Set<string>();
      for (const m of members) set.add(m);
      sets.set(key, set);
    },
    async srem(key: string, ...members: string[]) {
      const set = sets.get(key);
      if (!set) return;
      for (const m of members) set.delete(m);
    },
    async smembers(key: string) {
      return [...(sets.get(key) ?? [])];
    },
    async expire() {
      return 1;
    },
  };
}

function makeIo() {
  const sent: { room: string; event: string; data: unknown }[] = [];
  const io = { to: (room: string) => ({ emit: (event: string, data: unknown) => sent.push({ room, event, data }) }) };
  return { io: io as never, sent };
}

function makeSocket(id: string, io: never) {
  const handlers: Record<string, Handler> = {};
  const socket = { id, on: (e: string, h: Handler) => (handlers[e] = h), join: vi.fn(), emit: vi.fn() };
  registerArcadePartyHandlers(io, socket as never);
  const call = <T,>(event: string, data?: unknown) => new Promise<T>((resolve) => handlers[event](data, resolve));
  return { handlers, call, socket };
}

describe('arcade party restart', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    wipePartyMemoryForTests();
    usePartyRedisForTests(null);
    vi.useRealTimers();
  });

  it('Given a phone joined a live round, when the process restarts from the shared store, then the same token is still in that room and the TV keeps receiving snapshots', async () => {
    const redis = fakeRedis();
    usePartyRedisForTests(redis);
    const { io, sent } = makeIo();
    const tv = makeSocket('tv', io);
    const host = await tv.call<{ ok: boolean; code: string; hostToken: string }>('party:host', { game: 'splat' });
    const phone = makeSocket('phone', io);
    const joined = await phone.call<{ ok: boolean; player: { id: string }; token: string }>('party:join', { code: host.code, name: 'Ana' });
    tv.handlers['party:start']({ hostToken: host.hostToken });
    phone.handlers['party:input']({ hole: 0 });
    await vi.advanceTimersByTimeAsync(1000);

    await drainArcadePartyRooms();
    wipePartyMemoryForTests();
    sent.length = 0;
    const restored = await restorePartyRooms(io);

    expect(restored).toBe(1);
    const back = await makeSocket('phone2', io).call<{ ok: boolean; player: { id: string }; phase: string }>('party:join', {
      code: host.code,
      name: 'Ana',
      playerId: joined.player.id,
      token: joined.token,
    });
    expect(back).toMatchObject({ ok: true, player: { id: joined.player.id }, phase: 'playing' });
    const again = await makeSocket('tv2', io).call<{ ok: boolean; code: string; phase: string }>('party:host', {
      game: 'splat',
      code: host.code,
      hostToken: host.hostToken,
    });
    expect(again).toMatchObject({ ok: true, code: host.code, phase: 'playing' });
    await vi.advanceTimersByTimeAsync(200);
    expect(sent.some((s) => s.event === 'party:state' && String(s.room).endsWith(':tv'))).toBe(true);
  });

  it('Given a lobby is waiting on phones, when the process restarts, then the same code still accepts the saved seat', async () => {
    usePartyRedisForTests(fakeRedis());
    const { io } = makeIo();
    const host = await makeSocket('tv', io).call<{ code: string; hostToken: string }>('party:host', { game: 'dash' });
    const joined = await makeSocket('phone', io).call<{ player: { id: string }; token: string }>('party:join', { code: host.code, name: 'Noa' });
    await drainArcadePartyRooms();
    wipePartyMemoryForTests();
    expect(await restorePartyRooms(io)).toBe(1);
    const back = await makeSocket('phone2', io).call<{ ok: boolean; player: { id: string }; phase: string }>('party:join', {
      code: host.code,
      name: 'Noa',
      playerId: joined.player.id,
      token: joined.token,
    });
    expect(back).toMatchObject({ ok: true, phase: 'lobby', player: { id: joined.player.id } });
  });
});
