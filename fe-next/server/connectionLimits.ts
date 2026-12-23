/**
 * Who may open a game socket: three limits, checked in order.
 *
 *   1. new connections per address per minute (Redis, RATE_LIMITS.connection)
 *   2. open connections per address, so one address cannot fill the server
 *   3. open connections on the whole server
 *
 * A class or an office reaches us from ONE address, so 1 and 2 are sized for
 * several full rooms at once. On 2026-12-22 the old 20 a minute turned away
 * about half of one room, twice (Sentry JAVASCRIPT-NEXTJS-1VQ).
 *
 * socket.io never redials a socket that a middleware refused, so every refusal
 * carries `data.retryAfterMs` and the client redials by itself
 * (lib/multiplayer/refusedRetry.ts).
 */
import type { Server, Socket } from 'socket.io';
import { clientIpFromHeaders } from '@/lib/clientIp';
import { checkConnectionRateLimit } from '../backend/middleware/rateLimiterRedis';
import { MAX_CONNECTIONS_PER_IP } from '../backend/config/rateLimits';
import { socketLogger } from './logger';

/** Wait suggested when a slot frees up only as other players leave. */
export const CAPACITY_RETRY_MS = 10_000;

type Next = (err?: Error) => void;

export function connectionRefusal(message: string, retryAfterMs: number): Error {
  return Object.assign(new Error(message), { data: { retryAfterMs } });
}

export function countConnectionsFrom(sockets: Iterable<{ data?: unknown }>, ip: string): number {
  let count = 0;
  for (const socket of sockets) {
    if ((socket.data as { clientIp?: string } | undefined)?.clientIp === ip) count++;
  }
  return count;
}

export function limitConnectionsPerIp(
  io: Pick<Server, 'sockets'>,
  maxPerIp: number = MAX_CONNECTIONS_PER_IP,
) {
  return async (socket: Socket, next: Next): Promise<void> => {
    const ip = clientIpFromHeaders(socket.handshake.headers || {}, socket.handshake.address);
    const { allowed, retryAfterMs } = await checkConnectionRateLimit(ip);
    if (!allowed) {
      socketLogger.warn({ ip, retryAfterMs }, 'Connection rejected: rate limit exceeded');
      return next(connectionRefusal('Too many connections', retryAfterMs ?? CAPACITY_RETRY_MS));
    }
    const open = countConnectionsFrom(io.sockets.sockets.values(), ip);
    if (open >= maxPerIp) {
      socketLogger.warn({ ip, open, maxPerIp }, 'Connection rejected: address limit reached');
      return next(connectionRefusal('Too many connections', CAPACITY_RETRY_MS));
    }
    (socket.data as { clientIp?: string }).clientIp = ip;
    next();
  };
}

/** Soft limit (80%): log. Hard limit (100%): refuse with a retry hint. */
export function limitTotalConnections(io: Pick<Server, 'sockets'>, maxConnections: number) {
  const softLimit = Math.floor(maxConnections * 0.8);
  // Let in here but still in the sign-in check, so not in io.sockets.sockets yet.
  const entering = new Set<Socket>();
  return (socket: Socket, next: Next): void => {
    for (const s of entering) if (io.sockets.sockets.has(s.id)) entering.delete(s);
    const currentConnections = io.sockets.sockets.size + entering.size;
    if (currentConnections >= maxConnections) {
      socketLogger.warn({ currentConnections, maxConnections }, 'Connection rejected: hard limit reached');
      return next(connectionRefusal('Server at capacity, please try again later', CAPACITY_RETRY_MS));
    }
    if (currentConnections >= softLimit) {
      socketLogger.info({ currentConnections, softLimit }, 'Connection accepted: approaching capacity');
    }
    // Dropped during the address check: its close event has already fired, so nothing would take it out again.
    if (socket.conn.readyState !== 'open') return next();
    entering.add(socket);
    socket.conn.once('close', () => entering.delete(socket));
    next();
  };
}
