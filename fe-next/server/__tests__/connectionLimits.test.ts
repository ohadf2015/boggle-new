import { createServer, type Server as HttpServer } from 'http';
import type { AddressInfo } from 'net';
import { Server } from 'socket.io';
import { io as connect, type Socket as ClientSocket } from 'socket.io-client';
import { vi, describe, it, expect, afterEach } from 'vitest';
import { limitConnectionsPerIp, limitTotalConnections } from '../connectionLimits';
import { MAX_CONNECTIONS_PER_IP } from '../../backend/config/rateLimits';
import { MAX_PLAYERS_PER_ROOM } from '@/shared/constants/gameConstants';
import { refusedRetryAfterMs } from '@/lib/multiplayer/refusedRetry';
import { redialSocket } from '@/lib/multiplayer/redialSocket';

// The shared setup swaps socket.io-client for a stub; these tests need the real one.
vi.unmock('socket.io-client');
vi.mock('../logger', () => ({ socketLogger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const addressCheck = vi.hoisted(() => ({ delayMs: 0 }));
vi.mock('../../backend/middleware/rateLimiterRedis', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../backend/middleware/rateLimiterRedis')>();
  return {
    ...real,
    checkConnectionRateLimit: async (ip: string) => {
      if (addressCheck.delayMs) await new Promise((resolve) => setTimeout(resolve, addressCheck.delayMs));
      return real.checkConnectionRateLimit(ip);
    },
  };
});

let http: HttpServer;
let io: Server;
let clients: ClientSocket[] = [];

async function start(limits: { perIp?: number; total?: number } = {}) {
  http = createServer();
  io = new Server(http);
  io.use(limitConnectionsPerIp(io, limits.perIp));
  io.use(limitTotalConnections(io, limits.total ?? 500));
  await new Promise<void>((resolve) => http.listen(0, '127.0.0.1', resolve));
}

/** Each test uses its own address, so the per-minute counter never leaks between tests. */
function dial(ip: string): Promise<{ client: ClientSocket; error: Error | null }> {
  const client = connect(`http://127.0.0.1:${(http.address() as AddressInfo).port}`, {
    transports: ['websocket'],
    forceNew: true,
    extraHeaders: { 'x-real-ip': ip },
  });
  clients.push(client);
  return new Promise((resolve) => {
    client.once('connect', () => resolve({ client, error: null }));
    client.once('connect_error', (error) => resolve({ client, error }));
  });
}

afterEach(async () => {
  clients.forEach((c) => c.disconnect());
  clients = [];
  addressCheck.delayMs = 0;
  await io.close();
});

describe('connection limits', () => {
  it('given a full room behind one address, when everyone joins at once, then nobody is refused', async () => {
    await start();
    const results = await Promise.all(Array.from({ length: MAX_PLAYERS_PER_ROOM }, () => dial('203.0.113.1')));
    expect(results.filter((r) => r.error)).toHaveLength(0);
    expect(io.sockets.sockets.size).toBe(MAX_PLAYERS_PER_ROOM);
  });

  it('given an address at its limit, then the next socket is refused with a wait, others still get in, and a freed seat works', async () => {
    await start({ perIp: 2 });
    const first = await dial('203.0.113.2');
    await dial('203.0.113.2');

    const refused = await dial('203.0.113.2');
    expect(refused.error?.message).toBe('Too many connections');
    expect(refusedRetryAfterMs(refused.error)).toBeGreaterThan(0);
    // The reason refusedRetry exists: socket.io has given up on this socket.
    expect(refused.client.active).toBe(false);

    expect((await dial('203.0.113.3')).error).toBeNull();

    first.client.disconnect();
    await vi.waitFor(() => expect(io.sockets.sockets.size).toBe(2));
    const back = new Promise((resolve) => refused.client.once('connect', () => resolve(true)));
    redialSocket(refused.client);
    expect(await back).toBe(true);
  });

  it('given a full server, then the refusal carries a wait too', async () => {
    await start({ total: 1 });
    await dial('203.0.113.4');
    const refused = await dial('203.0.113.5');
    expect(refused.error?.message).toMatch(/at capacity/);
    expect(refusedRetryAfterMs(refused.error)).toBeGreaterThan(0);
  });

  it('given a burst that is still in the sign-in check, then those sockets count towards the full server', async () => {
    await start({ total: 3 });
    io.use((_socket, next) => { setTimeout(next, 200); });
    const results = await Promise.all(Array.from({ length: 8 }, () => dial('203.0.113.6')));
    expect(results.filter((r) => !r.error)).toHaveLength(3);
  });

  it('given many phones that drop part-way through connecting, then no place stays taken and a full class still gets in', async () => {
    const CLASS = 40;
    addressCheck.delayMs = 40;
    await start({ total: CLASS, perIp: CLASS });
    io.use((_socket, next) => { setTimeout(next, 40); });
    const port = (http.address() as AddressInfo).port;
    for (let wave = 0; wave < 4; wave++) {
      await Promise.all(Array.from({ length: 30 }, async (_, i) => {
        const client = connect(`http://127.0.0.1:${port}`, {
          transports: ['websocket'], forceNew: true, reconnection: false, extraHeaders: { 'x-real-ip': '203.0.113.7' },
        });
        clients.push(client);
        await new Promise((resolve) => setTimeout(resolve, 5 + i * 5));
        client.disconnect();
      }));
    }
    await vi.waitFor(() => expect(io.engine.clientsCount).toBe(0), { timeout: 5000 });
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(io.sockets.sockets.size).toBe(0);

    const results = await Promise.all(Array.from({ length: CLASS }, () => dial('203.0.113.7')));
    expect(results.filter((r) => r.error)).toHaveLength(0);
    // Exactly full: nobody was counted twice either.
    expect((await dial('203.0.113.8')).error?.message).toMatch(/at capacity/);
  }, 20_000);

  it('given a socket that closes after its sign-in check, then its place is free again', async () => {
    await start({ total: 1 });
    io.use((_socket, next) => { setTimeout(next, 30); });
    const first = await dial('203.0.113.9');
    first.client.disconnect();
    await vi.waitFor(() => expect(io.engine.clientsCount).toBe(0));
    expect((await dial('203.0.113.9')).error).toBeNull();
  });

  it('keeps one address well under the whole server', () => {
    expect(MAX_CONNECTIONS_PER_IP).toBeLessThan(500 / 2);
  });
});
