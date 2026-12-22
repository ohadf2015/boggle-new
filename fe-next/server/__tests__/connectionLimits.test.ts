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

  it('keeps one address well under the whole server', () => {
    expect(MAX_CONNECTIONS_PER_IP).toBeLessThan(500 / 2);
  });
});
