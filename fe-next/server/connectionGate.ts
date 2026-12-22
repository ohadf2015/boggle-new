import type { Server, Socket } from 'socket.io';
import { socketLogger } from './logger';
import { checkConnectionRateLimit } from '../backend/middleware/rateLimiterRedis';
import { clientIpFromHeaders } from '@/lib/clientIp';

function addressOf(socket: Socket): string {
  return clientIpFromHeaders(socket.handshake.headers || {}, socket.handshake.address);
}

/**
 * Who gets a socket: a per-address dial rate, then a cap for the whole server and
 * half of it for any one address. A school is one address, so both per-address
 * numbers are sized for several classes, not for a person.
 */
export function registerConnectionGate(io: Server, maxConnections: number): void {
  const softLimit = Math.floor(maxConnections * 0.8);
  const maxPerAddress = Math.ceil(maxConnections / 2);
  // Past the gate but still in the sign-in check, so not in io.sockets.sockets yet.
  const entering = new Set<Socket>();
  io.on('connection', (socket) => { entering.delete(socket); });

  io.use(async (socket, next) => {
    const ip = addressOf(socket);
    if (!(await checkConnectionRateLimit(ip))) {
      socketLogger.warn({ ip }, 'Connection rejected: rate limit exceeded');
      return next(new Error('Too many connections'));
    }

    const held = [...io.sockets.sockets.values(), ...entering];
    if (held.length >= maxConnections) {
      socketLogger.warn({ currentConnections: held.length, maxConnections }, 'Connection rejected: hard limit reached');
      return next(new Error('Server at capacity, please try again later'));
    }
    if (held.filter((s) => addressOf(s) === ip).length >= maxPerAddress) {
      socketLogger.warn({ ip, maxPerAddress }, 'Connection rejected: address holds its share of the server');
      return next(new Error('Too many connections'));
    }
    if (held.length >= softLimit) {
      socketLogger.info({ currentConnections: held.length, softLimit }, 'Connection accepted: approaching capacity');
    }

    entering.add(socket);
    socket.conn.once('close', () => { entering.delete(socket); });
    next();
  });
}
