import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../dictionary.js', () => ({ isValidWordLoaded: async () => true }));
vi.mock('../../utils/rateLimiter.js', () => ({ checkRateLimit: () => true }));
vi.mock('../../utils/logger.js', () => ({ default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } }));

import * as handler from '../wordcraftHandler';
import { getMatchState } from '../../modules/wordcraftManager';

const sockets = new Map();
const io = { sockets: { sockets }, to: () => ({ emit: vi.fn() }) } as never;
const open: Array<ReturnType<typeof connect>> = [];
let n = 0;

function connect() {
  const listeners: Record<string, (d?: unknown) => unknown> = {};
  const rooms = new Set<string>();
  const sent: Array<[string, { error?: string; you?: { seat: string } }]> = [];
  const socket = {
    id: `s${++n}`,
    rooms,
    on: (e: string, fn: (d?: unknown) => unknown) => { listeners[e] = fn; },
    emit: (e: string, d: never) => { sent.push([e, d]); },
    join: (r: string) => { rooms.add(r); },
    leave: (r: string) => { rooms.delete(r); },
  };
  sockets.set(socket.id, socket);
  handler.registerWordCraftHandlers(io, socket as never);
  const client = {
    rooms,
    sent,
    last: () => sent.at(-1)!,
    join: (roomId: string, username = 'Ada') => listeners.joinWordCraftRoom({ roomId, username }),
    close: () => listeners.disconnect(),
  };
  open.push(client);
  return client;
}

describe('1v1 match rooms', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => {
    open.splice(0).forEach((c) => c.close());
    vi.advanceTimersByTime(60 * 60_000);
    vi.useRealTimers();
  });

  it('holds one room per connection and none after it closes', () => {
    const a = connect();
    for (let i = 0; i < 500; i++) a.join(`room-${i}`);
    expect(handler.wordcraftRoomCount()).toBe(1);
    expect([...a.rooms]).toHaveLength(1);
    a.close();
    expect(handler.wordcraftRoomCount()).toBe(0);
    expect(getMatchState('room-499')).toBeUndefined();
  });

  it('keeps the match off the game room channel', () => {
    const a = connect();
    a.join('ABC123');
    expect(a.rooms.has('game:ABC123')).toBe(false);
  });

  it('does not let a third player listen', () => {
    const [a, b, c] = [connect(), connect(), connect()];
    a.join('r', 'Ada'); b.join('r', 'Bo'); c.join('r', 'Cy');
    expect(c.last()).toEqual(['wordcraftError', { error: 'ROOM_FULL' }]);
    expect(c.rooms.size).toBe(0);
  });

  it('gives a repeated join the same seat', () => {
    const [a, b] = [connect(), connect()];
    a.join('r', 'Ada'); a.join('r', 'Ada'); b.join('r', 'Bo');
    expect(a.last()[1].you?.seat).toBe('player1');
    expect(b.last()[1].you?.seat).toBe('player2');
  });

  it('keeps a started match for a player who comes back, then lets it go', () => {
    const [a, b] = [connect(), connect()];
    a.join('r', 'Ada'); b.join('r', 'Bo');
    const board = getMatchState('r');
    a.close(); b.close();
    vi.advanceTimersByTime(30_000);
    const back = connect();
    back.join('r', 'Bo');
    expect(back.last()[1].you?.seat).toBe('player2');
    expect(getMatchState('r')).toBe(board);
    back.close();
    vi.advanceTimersByTime(handler.ABANDONED_MATCH_MS + 1);
    expect(handler.wordcraftRoomCount()).toBe(0);
    expect(getMatchState('r')).toBeUndefined();
  });

  it('stays under the cap by dropping abandoned matches', () => {
    const [a, b] = [connect(), connect()];
    for (let i = 0; i < handler.MAX_MATCHES + 50; i++) { a.join(`m-${i}`, 'Ada'); b.join(`m-${i}`, 'Bo'); }
    expect(handler.wordcraftRoomCount()).toBeLessThanOrEqual(handler.MAX_MATCHES);
  });

  it('refuses an oversized room id and shortens an oversized name', () => {
    const a = connect();
    a.join('x'.repeat(65));
    expect(a.last()[1].error).toBe('INVALID_PAYLOAD');
    a.join('r', 'x'.repeat(500));
    expect(a.last()[0]).toBe('wordcraftState');
  });
});
