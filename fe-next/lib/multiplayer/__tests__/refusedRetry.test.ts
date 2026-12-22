import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  MAX_REFUSED_RETRIES,
  REFUSED_RETRY_JITTER_MS,
  refusedRetryAfterMs,
  refusedRetryDelay,
  retryRefusedSocket,
} from '../refusedRetry';

const refusal = (retryAfterMs: number) => Object.assign(new Error('Too many connections'), { data: { retryAfterMs } });

function fakeSocket() {
  const listeners = new Map<string, Set<(arg?: unknown) => void>>();
  return {
    connected: false,
    active: false,
    connect: vi.fn(),
    on: (event: string, fn: (arg?: unknown) => void) => {
      listeners.set(event, (listeners.get(event) ?? new Set()).add(fn));
    },
    off: (event: string, fn: (arg?: unknown) => void) => {
      listeners.get(event)?.delete(fn);
    },
    fire: (event: string, arg?: unknown) => listeners.get(event)?.forEach((fn) => fn(arg)),
  };
}

describe('refusedRetry', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('reads the wait only from a refusal that carries one', () => {
    expect(refusedRetryAfterMs(refusal(4000))).toBe(4000);
    expect(refusedRetryAfterMs(new Error('websocket error'))).toBeNull();
    expect(refusedRetryAfterMs(undefined)).toBeNull();
  });

  it('never waits less than asked, and spreads a class out', () => {
    expect(refusedRetryDelay(4000, () => 0)).toBe(4000);
    expect(refusedRetryDelay(4000, () => 1)).toBe(4000 + REFUSED_RETRY_JITTER_MS);
    expect(refusedRetryDelay(0, () => 0)).toBe(1000);
    expect(refusedRetryDelay(9e9, () => 0)).toBe(60_000);
  });

  it('redials after the wait, and says it is waiting until then', () => {
    const socket = fakeSocket();
    const retry = retryRefusedSocket(socket, () => 0);
    socket.fire('connect_error', refusal(4000));
    expect(retry.isWaiting()).toBe(true);
    vi.advanceTimersByTime(3999);
    expect(socket.connect).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(socket.connect).toHaveBeenCalledTimes(1);
    expect(retry.isWaiting()).toBe(false);
  });

  it('leaves network errors to socket.io', () => {
    const socket = fakeSocket();
    const retry = retryRefusedSocket(socket, () => 0);
    socket.fire('connect_error', new Error('websocket error'));
    expect(retry.isWaiting()).toBe(false);
  });

  it('stops after the last try, and a connection resets the count', () => {
    const socket = fakeSocket();
    const retry = retryRefusedSocket(socket, () => 0);
    for (let i = 0; i < MAX_REFUSED_RETRIES; i++) {
      socket.fire('connect_error', refusal(1000));
      vi.advanceTimersByTime(1000);
    }
    socket.fire('connect_error', refusal(1000));
    expect(retry.isWaiting()).toBe(false);
    expect(socket.connect).toHaveBeenCalledTimes(MAX_REFUSED_RETRIES);
    socket.fire('connect');
    socket.fire('connect_error', refusal(1000));
    expect(retry.isWaiting()).toBe(true);
  });

  it('dials nothing after stop', () => {
    const socket = fakeSocket();
    const retry = retryRefusedSocket(socket, () => 0);
    socket.fire('connect_error', refusal(1000));
    retry.stop();
    socket.fire('connect_error', refusal(1000));
    vi.advanceTimersByTime(60_000);
    expect(socket.connect).not.toHaveBeenCalled();
  });
});
