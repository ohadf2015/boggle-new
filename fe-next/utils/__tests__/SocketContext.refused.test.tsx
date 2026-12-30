// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';

type Listener = (arg?: unknown) => void;
const { listeners, socket } = vi.hoisted(() => {
  const listeners = new Map<string, Set<Listener>>();
  const socket = {
    id: 's1',
    connected: false,
    active: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    emit: vi.fn(),
    on: (event: string, fn: Listener) => { listeners.set(event, (listeners.get(event) ?? new Set()).add(fn)); },
    off: (event: string, fn: Listener) => { listeners.get(event)?.delete(fn); },
    removeAllListeners: () => listeners.clear(),
    io: { on: () => {}, off: () => {} },
  };
  return { listeners, socket };
});
vi.mock('socket.io-client', () => ({ io: () => socket }));
vi.mock('@/utils/socketAuthUpgrade', () => ({ watchSocketAuthUpgrade: () => () => {} }));
vi.unmock('@/utils/SocketContext');

import { SocketProvider, useSocket } from '@/utils/SocketContext';

function Status() {
  const { isReconnecting, connectionError } = useSocket();
  return <p>{isReconnecting ? 'reconnecting' : connectionError ? 'lost' : 'idle'}</p>;
}
const fire = (event: string, arg?: unknown) => act(() => { listeners.get(event)?.forEach((fn) => fn(arg)); });

describe('SocketProvider, connection refused by the server', () => {
  afterEach(() => { vi.useRealTimers(); });

  it('shows reconnecting and dials again by itself when the server names a wait', () => {
    vi.useFakeTimers();
    render(<SocketProvider><Status /></SocketProvider>);
    const before = socket.connect.mock.calls.length;
    fire('connect_error', Object.assign(new Error('Too many connections'), { data: { retryAfterMs: 1000 } }));
    expect(screen.getByText('reconnecting')).toBeTruthy();
    act(() => { vi.advanceTimersByTime(7000); });
    expect(socket.connect.mock.calls.length).toBe(before + 1);
  });

  it('keeps the old message for a refusal without a wait', () => {
    render(<SocketProvider><Status /></SocketProvider>);
    fire('connect_error', new Error('Authentication error'));
    expect(screen.getByText('lost')).toBeTruthy();
  });
});
