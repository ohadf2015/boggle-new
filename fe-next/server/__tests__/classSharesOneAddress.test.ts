import { describe, it, expect, afterEach, vi } from 'vitest';
import { createServer, type Server as HttpServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Server } from 'socket.io';
import { io as connect, type Socket as ClientSocket } from 'socket.io-client';
import { registerConnectionGate } from '../connectionGate';

vi.unmock('socket.io-client');

let http: HttpServer;
let server: Server;
let clients: ClientSocket[] = [];

async function burst(count: number, addressOf: (i: number) => string, cap: number) {
  http = createServer();
  server = new Server(http);
  registerConnectionGate(server, cap);
  // A slow sign-in check behind the gate, so the whole burst is in the doorway at once.
  server.use((_socket, next) => { setTimeout(next, 150); });
  await new Promise<void>((r) => http.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
  const settled = Array.from({ length: count }, (_, i) => new Promise<string>((resolve) => {
    const c = connect(url, {
      transports: ['websocket'], forceNew: true, reconnection: false,
      extraHeaders: { 'x-real-ip': addressOf(i) },
    });
    clients.push(c);
    c.on('connect', () => resolve('in'));
    c.on('connect_error', (e) => resolve(e.message));
  }));
  const results = await Promise.all(settled);
  return { seated: results.filter((r) => r === 'in').length, refusals: results.filter((r) => r !== 'in') };
}

describe('socket doorway', () => {
  afterEach(async () => {
    clients.forEach((c) => c.disconnect());
    clients = [];
    await server.close();
  });

  it('given a class of 40 behind one school address, then all 40 connect', async () => {
    const { seated } = await burst(40, () => '203.0.113.7', 500);
    expect(seated).toBe(40);
  });

  it('given a burst larger than the server cap, then the cap holds while sign-in checks are pending', async () => {
    const { seated, refusals } = await burst(30, (i) => `198.51.100.${i}`, 10);
    expect(seated).toBe(10);
    expect(new Set(refusals)).toEqual(new Set(['Server at capacity, please try again later']));
  });

  it('given one address asking for every seat, then half the server stays free for others', async () => {
    const { seated } = await burst(30, (i) => (i < 20 ? '203.0.113.99' : `192.0.2.${i}`), 20);
    expect(seated).toBe(20);
    expect([...server.sockets.sockets.values()].filter((s) => s.handshake.headers['x-real-ip'] === '203.0.113.99')).toHaveLength(10);
  });
});
