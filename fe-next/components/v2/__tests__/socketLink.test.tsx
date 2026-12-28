import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Handler = (...a: unknown[]) => void;
const fake = vi.hoisted(() => ({ handlers: new Map<string, (...a: unknown[]) => void>(), dialled: null as unknown, socket: null as unknown as Record<string, unknown> }));
vi.mock('socket.io-client', () => ({ io: (url: string, options: object) => { fake.dialled = { url, options }; return fake.socket; } }));
vi.mock('@/utils/supabase/client', () => ({ createClient: () => ({ auth: { getSession: async () => ({ data: { session: null } }) } }) }));
vi.mock('@/utils/SocketContext', () => ({ getSocketURL: () => '' }));

import { dialServer } from '../link/socketLink';

const events = () => ({ up: vi.fn(), down: vi.fn(), refused: vi.fn(), view: vi.fn(), fx: vi.fn(), moved: vi.fn() });
const fire = (name: string, ...a: unknown[]) => (fake.handlers.get(name) as Handler)(...a);

describe('the live line', () => {
  beforeEach(() => {
    fake.handlers.clear();
    fake.socket = { connected: false, active: false, on: (n: string, f: Handler) => { const old = fake.handlers.get(n); fake.handlers.set(n, (...a) => { old?.(...a); f(...a); }); }, off: () => {}, connect: vi.fn(), disconnect: vi.fn(), emit: vi.fn() };
  });
  afterEach(() => vi.clearAllMocks());

  it('opens a line of its own, not the one the page before left open', () => {
    dialServer('device', events()).close();
    expect(fake.dialled).toMatchObject({ options: { forceNew: true } });
  });

  it('still gets through where web sockets are blocked', () => {
    dialServer('device', events()).close();
    expect(fake.dialled).toMatchObject({ options: { transports: ['websocket', 'polling'], tryAllTransports: true } });
  });

  it('tells a closed door from a bad network', () => {
    const on = events();
    const link = dialServer('device', on);
    fire('connect_error', new Error('websocket error'));
    expect(on.down).toHaveBeenCalledTimes(1);
    expect(on.refused).not.toHaveBeenCalled();
    fire('connect_error', new Error('not-found'));
    expect(on.refused).toHaveBeenCalledTimes(1);
    link.close();
  });

  it('dials again when the server hangs up and when the phone wakes, but not after closing', () => {
    const link = dialServer('device', events());
    fire('disconnect', 'io server disconnect');
    expect(fake.socket.connect).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('online'));
    expect(fake.socket.connect).toHaveBeenCalledTimes(2);
    link.close();
    window.dispatchEvent(new Event('online'));
    expect(fake.socket.connect).toHaveBeenCalledTimes(2);
  });

  it('dials again after the server turned it away for a while', () => {
    vi.useFakeTimers();
    const link = dialServer('device', events());
    fire('connect_error', Object.assign(new Error('Too many connections'), { data: { retryAfterMs: 1000 } }));
    vi.advanceTimersByTime(7000);
    expect(fake.socket.connect).toHaveBeenCalledTimes(1);
    link.close();
    vi.useRealTimers();
  });

  it('answers at once when there is no connection', async () => {
    const link = dialServer('device', events());
    await expect(link.act({ t: 'ready', on: true })).resolves.toEqual({ ok: false, why: 'gone' });
    link.close();
  });
});
