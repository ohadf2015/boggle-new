import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isExpectedError } from '@/utils/sentry';
import { SOCKET_TRANSPORTS } from '../socketTransports';
import { isLostConnection, OUTAGE_AFTER_FAILURES, watchSocketOutage } from '../socketOutage';

// The real client: the shared vitest setup replaces it with a fake that never fails.
const { io } = await vi.importActual<typeof import('socket.io-client')>('socket.io-client');

async function closedPort(): Promise<number> {
  const server = createServer().listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address() as AddressInfo;
  await new Promise((r) => server.close(r));
  return port;
}

function fakeSocket() {
  const fns = new Map<string, Set<(arg?: unknown) => void>>();
  return {
    on: (e: string, fn: (arg?: unknown) => void) => fns.set(e, (fns.get(e) ?? new Set()).add(fn)),
    off: (e: string, fn: (arg?: unknown) => void) => fns.get(e)?.delete(fn),
    fire: (e: string, arg?: unknown) => fns.get(e)?.forEach((fn) => fn(arg)),
  };
}

describe('watchSocketOutage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reports a server that is really down, once, while each failed try stays out of Sentry', async () => {
    const socket = io(`http://127.0.0.1:${await closedPort()}`, {
      ...SOCKET_TRANSPORTS, reconnectionDelay: 5, reconnectionDelayMax: 5, reconnectionAttempts: OUTAGE_AFTER_FAILURES + 3, autoConnect: false,
    });
    const report = vi.fn();
    const errors: Error[] = [];
    watchSocketOutage(socket, report);
    socket.on('connect_error', (e) => errors.push(e));
    await new Promise<void>((done) => { socket.io.on('reconnect_failed', done); socket.connect(); });
    socket.close();

    expect(errors.length).toBeGreaterThan(OUTAGE_AFTER_FAILURES);
    expect(errors.map((e) => e.message)).toContain('xhr poll error');
    expect(errors.every((e) => isLostConnection(e) && isExpectedError(e))).toBe(true);
    expect(report).toHaveBeenCalledTimes(1);
    expect(isExpectedError(new Error('Game server unreachable'))).toBe(false);
  });

  it('stays quiet when the connection comes back, and starts counting again', () => {
    const socket = fakeSocket();
    const report = vi.fn();
    watchSocketOutage(socket, report);
    const fail = (n: number) => { for (let i = 0; i < n; i++) socket.fire('connect_error', new Error('xhr poll error')); };
    fail(OUTAGE_AFTER_FAILURES - 1);
    socket.fire('connect');
    fail(OUTAGE_AFTER_FAILURES - 1);
    expect(report).not.toHaveBeenCalled();
    fail(1);
    expect(report).toHaveBeenCalledWith('xhr poll error');
  });

  it('does not count a phone that is offline or a refusal by the server', () => {
    const socket = fakeSocket();
    const report = vi.fn();
    watchSocketOutage(socket, report);
    vi.stubGlobal('navigator', { onLine: false });
    for (let i = 0; i < 10; i++) socket.fire('connect_error', new Error('xhr poll error'));
    vi.stubGlobal('navigator', { onLine: true });
    for (let i = 0; i < 10; i++) socket.fire('connect_error', new Error('Authentication error'));
    expect(report).not.toHaveBeenCalled();
  });
});
