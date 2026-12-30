// @vitest-environment happy-dom
import { act, render, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Listener = (arg?: unknown) => void;
type Auth = (cb: (data: Record<string, string>) => void) => void;
const { listeners, socket, options, said } = vi.hoisted(() => {
  const listeners = new Map<string, Set<Listener>>();
  const socket = {
    id: 's1', connected: true, active: true, auth: (() => {}) as Auth,
    connect: vi.fn(), disconnect: vi.fn(), emit: vi.fn(),
    on: (event: string, fn: Listener) => { listeners.set(event, (listeners.get(event) ?? new Set()).add(fn)); },
    io: { on: () => {}, off: () => {} },
    off: (event: string, fn: Listener) => { listeners.get(event)?.delete(fn); },
    removeAllListeners: () => listeners.clear(),
  };
  return { listeners, socket, options: {} as { auth?: Auth }, said: vi.fn() };
});
vi.mock('socket.io-client', () => ({ io: (_url: string, given: { auth: Auth }) => { options.auth = socket.auth = given.auth; return socket; } }));
vi.mock('@/utils/socketAuthUpgrade', () => ({ watchSocketAuthUpgrade: () => () => {} }));
vi.mock('@/utils/supabase/client', () => ({
  createClient: () => ({ auth: { getSession: async () => ({ data: { session: { access_token: 'ana-token', user: { id: 'ana' } } } }) } }),
}));
vi.mock('@/utils/session', async (original) => ({ ...(await original<object>()), getSession: () => ({ gameCode: 'AB12CD', username: 'Ana' }) }));
vi.mock('@/utils/logger', () => ({ default: { log: said, warn: said, error: said, info: said, debug: said } }));
vi.mock('@/utils/sentry', async (original) => ({ ...(await original<object>()), captureSocketError: said, addGameBreadcrumb: said }));
vi.unmock('@/utils/SocketContext');

import { SocketProvider } from '@/utils/SocketContext';
import { useMultiplayerSocket } from '@/hooks/useMultiplayerSocket';
import { setRejoinIntent } from '@/utils/socketRejoin';

const fire = (event: string, arg?: unknown) => act(() => { [...(listeners.get(event) ?? [])].forEach((fn) => fn(arg)); });

describe('coming back after a server restart', () => {
  beforeEach(() => { socket.emit.mockClear(); said.mockClear(); });

  it('every way back into the room says who is here, and the token stays out of logs and error reports', async () => {
    render(<SocketProvider><i /></SocketProvider>);
    const noop = () => {};
    renderHook(() => useMultiplayerSocket(new Proxy({ language: 'en', gameCode: 'AB12CD', username: 'Ana', roomName: '', isActive: true, isHost: true, roomLanguage: 'en', t: (key: string) => key }, {
      get: (target, key) => (target as Record<string | symbol, unknown>)[key] ?? noop,
    }) as never));
    setRejoinIntent({ gameCode: 'AB12CD', username: 'Ana', authUserId: 'ana' });
    await new Promise<void>((resolve) => options.auth!(() => resolve()));
    fire('connect');
    socket.emit.mockClear();
    fire('disconnect', 'transport close');
    fire('connect');
    fire('error', { code: 'PLAYER_NOT_IN_GAME', message: 'gone' });
    fire('connect_error', new Error('websocket error'));
    const joins = () => socket.emit.mock.calls.filter(([event]) => event === 'join').map(([, payload]) => payload.authToken);
    await vi.waitFor(() => expect(joins()).toEqual(['ana-token', 'ana-token', 'ana-token']));
    expect(said).toHaveBeenCalled();
    expect(JSON.stringify(said.mock.calls)).not.toContain('ana-token');
  });
});
