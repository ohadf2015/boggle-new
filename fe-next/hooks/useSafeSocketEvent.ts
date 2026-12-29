/**
 * useSafeSocketEvent - Safe socket event listener hook with error handling
 *
 * Features:
 * - Automatic cleanup on unmount
 * - Error handling with fallback
 * - Enabled/disabled state support
 * - Type-safe event handling
 * - Stable callback references with useRef
 */

import { useEffect, useRef } from 'react';
import type { Socket } from 'socket.io-client';

/**
 * Hook for listening to multiple socket events
 */
export interface EventConfig<T = unknown> {
  event: string;
  handler: (data: T) => void | Promise<void>;
  enabled?: boolean;
}

export interface UseSafeSocketEventsOptions {
  socket: Socket | null;
  events: EventConfig[];
  onError?: (event: string, error: Error) => void;
}

/**
 * Hook for safely listening to multiple socket events
 *
 * @example
 * ```tsx
 * useSafeSocketEvents({
 *   socket,
 *   events: [
 *     { event: 'game-start', handler: handleGameStart },
 *     { event: 'game-end', handler: handleGameEnd },
 *     { event: 'score-update', handler: handleScoreUpdate, enabled: isPlaying },
 *   ],
 *   onError: (event, error) => {
 *     console.error(`Error in ${event}:`, error);
 *   }
 * });
 * ```
 */
export function useSafeSocketEvents({
  socket,
  events,
  onError,
}: UseSafeSocketEventsOptions): void {
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  // Store latest handlers in refs so registered callbacks always call current version
  // (handlers are captured at registration time; this ref indirection prevents stale closures)
  const handlersRef = useRef<Array<(data: unknown) => void | Promise<void>>>([]);
  for (let i = 0; i < events.length; i++) {
    handlersRef.current[i] = events[i].handler;
  }
  handlersRef.current.length = events.length;

  // Build a stable config key to avoid JSON.stringify/map+join on every render
  const prevConfigKeyRef = useRef('');
  let configKey = '';
  for (let i = 0; i < events.length; i++) {
    if (i > 0) configKey += ',';
    configKey += events[i].event + ':' + (events[i].enabled ?? true);
  }
  prevConfigKeyRef.current = configKey;

  useEffect(() => {
    if (!socket) return;

    const registeredHandlers: Array<{ event: string; handler: (data: unknown) => void }> = [];

    events.forEach(({ event, enabled = true }, i) => {
      if (!enabled) return;

      const safeHandler = async (data: unknown) => {
        try {
          await handlersRef.current[i](data);
        } catch (error) {
          console.error(`Error in socket handler for "${event}":`, error);
          onErrorRef.current?.(event, error instanceof Error ? error : new Error(String(error)));
        }
      };

      socket.on(event, safeHandler);
      registeredHandlers.push({ event, handler: safeHandler });
    });

    return () => {
      for (const { event, handler } of registeredHandlers) {
        socket.off(event, handler);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, configKey]);
}
