import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../dictionary.js', () => ({ isValidWordLoaded: async () => true }));
vi.mock('../../utils/rateLimiter.js', () => ({
  checkRateLimit: () => true,
  getIpFromSocket: (s: { data: { ip: string } }) => s.data.ip,
}));
vi.mock('../../utils/logger.js', () => ({ default: { info: vi.fn(), error: vi.fn(), warn: vi.fn(), debug: vi.fn() } }));

import * as handler from '../wordcraftHandler';
import { getMatchState } from '../../modules/wordcraftManager';

const sockets = new Map();
const io = { sockets: { sockets }, to: () => ({ emit: vi.fn() }) } as never;
const open: Array<ReturnType<typeof connect>> = [];
let n = 0;

function connect(ip = `10.0.0.${n}`, verifiedUserId?: string) {
  const listeners: Record<string, (d?: unknown) => unknown> = {};
  const rooms = new Set<string>();
  const sent: Array<[string, { error?: string; you?: { seat: string } }]> = [];
  const socket = {
    id: `s${++n}`,
    rooms,
    data: { ip, verifiedUserId },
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

  const abandon = (roomId: string, ip: string, account?: string) => {
    const [x, y] = [connect(ip, account), connect(ip, account)];
    x.join(roomId, 'X'); y.join(roomId, 'Y');
    x.close(); y.close();
  };

  it('keeps a briefly dropped match while one source abandons many', () => {
    const [a, b] = [connect('1.1.1.1'), connect('1.1.1.2')];
    a.join('real', 'Ada'); b.join('real', 'Bo');
    const board = getMatchState('real');
    a.close(); b.close();
    for (let i = 0; i < handler.MAX_MATCHES + 50; i++) abandon(`m-${i}`, '9.9.9.9');
    expect(handler.wordcraftRoomCount()).toBe(1 + handler.MAX_ABANDONED_PER_ADDRESS);
    const back = connect('1.1.1.1');
    back.join('real', 'Ada');
    expect(getMatchState('real')).toBe(board);
  });

  it('counts by account where there is one', () => {
    for (let i = 0; i < 20; i++) abandon(`m-${i}`, `7.7.7.${i}`, 'acc-1');
    expect(handler.wordcraftRoomCount()).toBe(handler.MAX_ABANDONED_PER_ACCOUNT);
    expect(getMatchState('m-19')).toBeDefined();
  });

  it('at the cap lets the longest-abandoned match go, not the oldest one', () => {
    const [a, b] = [connect('1.1.1.1'), connect('1.1.1.2')];
    a.join('first', 'Ada'); b.join('first', 'Bo');
    for (let i = 1; i < handler.MAX_MATCHES; i++) abandon(`m-${i}`, `net-${i % 100}`);
    a.close(); b.close();
    expect(handler.wordcraftRoomCount()).toBe(handler.MAX_MATCHES);
    connect('3.3.3.3').join('new', 'Cy');
    expect(getMatchState('first')).toBeDefined();
    expect(getMatchState('m-1')).toBeUndefined();
  });

  it('frees a match at once when its last player moves to another room', () => {
    const [a, b] = [connect(), connect()];
    a.join('r', 'Ada'); b.join('r', 'Bo');
    a.join('r2', 'Ada'); b.join('r2', 'Bo');
    expect(getMatchState('r')).toBeUndefined();
    expect(handler.wordcraftRoomCount()).toBe(1);
  });

  it('refuses an oversized room id and shortens an oversized name', () => {
    const a = connect();
    a.join('x'.repeat(65));
    expect(a.last()[1].error).toBe('INVALID_PAYLOAD');
    a.join('r', 'x'.repeat(500));
    expect(a.last()[0]).toBe('wordcraftState');
  });
});
