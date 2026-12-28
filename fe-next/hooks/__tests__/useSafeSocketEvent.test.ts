// @vitest-environment happy-dom
/**
 * useSafeSocketEvent / useSafeSocketEvents / useSocketEmit Tests
 *
 * Covers: mount/unmount cleanup, enabled toggle, handlerRef stability,
 * event name changes, null socket, error handling, multi-event variant,
 * JSON.stringify dep gap, and emit helpers.
 */

import { vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSafeSocketEvents } from '../useSafeSocketEvent';

// --- Mock Socket Factory ---
function createMockSocket() {
  const listeners = new Map<string, Set<Function>>();
  return {
    on: vi.fn((event: string, handler: Function) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(handler);
    }),
    off: vi.fn((event: string, handler: Function) => {
      listeners.get(event)?.delete(handler);
    }),
    emit: vi.fn(),
    emitWithAck: vi.fn(),
    // Helper to simulate incoming event
    _trigger(event: string, data: unknown) {
      listeners.get(event)?.forEach(fn => fn(data));
    },
    _listenerCount(event: string) {
      return listeners.get(event)?.size ?? 0;
    },
  };
}

type MockSocket = ReturnType<typeof createMockSocket>;

describe('useSafeSocketEvents', () => {
  let socket: MockSocket;

  beforeEach(() => {
    vi.clearAllMocks();
    socket = createMockSocket();
  });

  it('registers multiple event listeners on mount', () => {
    const h1 = vi.fn();
    const h2 = vi.fn();

    renderHook(() =>
      useSafeSocketEvents({
        socket: socket as any,
        events: [
          { event: 'e1', handler: h1 },
          { event: 'e2', handler: h2 },
        ],
      })
    );

    expect(socket.on).toHaveBeenCalledWith('e1', expect.any(Function));
    expect(socket.on).toHaveBeenCalledWith('e2', expect.any(Function));
  });

  it('cleans up all listeners on unmount', () => {
    const { unmount } = renderHook(() =>
      useSafeSocketEvents({
        socket: socket as any,
        events: [
          { event: 'e1', handler: vi.fn() },
          { event: 'e2', handler: vi.fn() },
        ],
      })
    );

    unmount();

    expect(socket._listenerCount('e1')).toBe(0);
    expect(socket._listenerCount('e2')).toBe(0);
  });

  it('respects per-event enabled flag', () => {
    renderHook(() =>
      useSafeSocketEvents({
        socket: socket as any,
        events: [
          { event: 'e1', handler: vi.fn(), enabled: true },
          { event: 'e2', handler: vi.fn(), enabled: false },
        ],
      })
    );

    expect(socket._listenerCount('e1')).toBe(1);
    expect(socket._listenerCount('e2')).toBe(0);
  });

  it('handler ref stays fresh — calls latest handler', async () => {
    const h1 = vi.fn();
    const h2 = vi.fn();

    const { rerender } = renderHook(
      ({ handler }) =>
        useSafeSocketEvents({
          socket: socket as any,
          events: [{ event: 'e1', handler }],
        }),
      { initialProps: { handler: h1 } }
    );

    // Rerender with new handler (same event name so JSON.stringify dep unchanged)
    rerender({ handler: h2 });

    await act(async () => {
      socket._trigger('e1', 'data');
    });

    // Should call h2 (latest) not h1 (stale)
    expect(h1).not.toHaveBeenCalled();
    expect(h2).toHaveBeenCalledWith('data');
  });

  it('re-subscribes when events array structure changes', () => {
    const { rerender } = renderHook<void, { events: any }>(
      ({ events }) =>
        useSafeSocketEvents({ socket: socket as any, events }),
      {
        initialProps: {
          events: [{ event: 'e1', handler: vi.fn() }],
        },
      }
    );

    expect(socket.on).toHaveBeenCalledTimes(1);

    rerender({
      events: [
        { event: 'e1', handler: vi.fn() },
        { event: 'e2', handler: vi.fn() },
      ],
    });

    // Old listeners cleaned up, new ones registered
    expect(socket._listenerCount('e1')).toBe(1);
    expect(socket._listenerCount('e2')).toBe(1);
  });

  it('does not re-subscribe when only handler references change (JSON.stringify dep)', () => {
    const { rerender } = renderHook<void, { h: any }>(
      ({ h }) =>
        useSafeSocketEvents({
          socket: socket as any,
          events: [{ event: 'e1', handler: h }],
        }),
      { initialProps: { h: vi.fn() } }
    );

    expect(socket.on).toHaveBeenCalledTimes(1);

    // Different handler function but same event config shape
    rerender({ h: vi.fn() });

    // Should NOT re-subscribe (JSON.stringify of {event,enabled} is unchanged)
    expect(socket.on).toHaveBeenCalledTimes(1);
  });

  it('does not crash with null socket', () => {
    expect(() => {
      renderHook(() =>
        useSafeSocketEvents({
          socket: null,
          events: [{ event: 'e1', handler: vi.fn() }],
        })
      );
    }).not.toThrow();
  });

  it('calls onError with event name when handler throws', async () => {
    const onError = vi.fn();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation();

    renderHook(() =>
      useSafeSocketEvents({
        socket: socket as any,
        events: [{ event: 'boom-event', handler: () => { throw new Error('fail'); } }],
        onError,
      })
    );

    await act(async () => {
      socket._trigger('boom-event', {});
    });

    expect(onError).toHaveBeenCalledWith('boom-event', expect.objectContaining({ message: 'fail' }));
    consoleSpy.mockRestore();
  });
});

