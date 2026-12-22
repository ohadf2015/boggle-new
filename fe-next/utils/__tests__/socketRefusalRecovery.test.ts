// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { createServer, type Server as HttpServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { Server } from 'socket.io';

vi.unmock('socket.io-client');

import { SocketProvider, useSocket } from '../SocketContext';
import { setRejoinIntent } from '../socketRejoin';

let http: HttpServer;
let server: Server;
let refuse: boolean;
let joins: string[];

const mount = () => renderHook(() => useSocket(), { wrapper: SocketProvider }).result;

const until = async (ok: () => boolean, ms = 12_000) => {
  const end = Date.now() + ms;
  while (!ok() && Date.now() < end) await act(async () => { await new Promise((r) => setTimeout(r, 25)); });
  expect(ok()).toBe(true);
};

describe('a student the server refused', () => {
  beforeEach(async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    refuse = false;
    joins = [];
    http = createServer();
    server = new Server(http, { transports: ['websocket'] });
    server.use((_s, next) => next(refuse ? new Error('Too many connections') : undefined));
    server.on('connection', (s) => { s.on('join', (p: { gameCode: string }) => joins.push(p.gameCode)); });
    await new Promise<void>((r) => http.listen(0, '127.0.0.1', r));
    vi.stubEnv('NEXT_PUBLIC_WS_URL', `http://127.0.0.1:${(http.address() as AddressInfo).port}`);
  });
  afterEach(async () => {
    cleanup();
    await server.close();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('gets in on its own once the server has room', async () => {
    refuse = true;
    const state = mount();
    await until(() => state.current.connectionError === 'Too many connections');
    expect(state.current.isReconnecting).toBe(true);
    refuse = false;
    await until(() => state.current.isConnected);
    expect(state.current.connectionError).toBeNull();
  }, 20_000);

  it('goes back to its seat when the refusal came after a restart', async () => {
    const state = mount();
    await until(() => state.current.isConnected);
    setRejoinIntent({ gameCode: 'CLASS1', username: 'Kid' } as never);
    refuse = true;
    server.emit('serverShutdown', { reconnectIn: 50, reconnectJitterMs: 0 });
    await until(() => state.current.connectionError === 'Too many connections');
    refuse = false;
    await until(() => joins.includes('CLASS1'));
  }, 20_000);
});
