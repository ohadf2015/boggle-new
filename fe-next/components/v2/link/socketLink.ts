import { io } from 'socket.io-client';
import { redialSocket, redialSocketNow } from '@/lib/multiplayer/redialSocket';
import { retryRefusedSocket } from '@/lib/multiplayer/refusedRetry';
import { createClient } from '@/utils/supabase/client';
import { getSocketURL } from '@/utils/SocketContext';
import type { HelloReply, Result } from '@/shared/v2/types';
import type { Dial } from './link';

const REPLY_MS = 8000;

/** The live server. Its own connection, separate from the one today's games use. */
export const dialServer: Dial = (device, on) => {
  const socket = io(`${getSocketURL()}/v2`, {
    forceNew: true,
    transports: ['websocket', 'polling'],
    reconnectionDelay: 400,
    reconnectionDelayMax: 4000,
    // Asked again on every reconnect, so a renewed sign-in is used.
    auth: (cb) => {
      createClient().auth.getSession().then(
        ({ data }) => cb({ device, token: data.session?.access_token }),
        () => cb({ device }),
      );
    },
  });
  const again = retryRefusedSocket(socket);
  socket.on('connect', on.up);
  socket.on('disconnect', (reason) => {
    on.down();
    if (reason === 'io server disconnect') redialSocket(socket);
  });
  // The server's "no" arrives with a message of its own; anything else is the network, and it keeps trying.
  socket.on('connect_error', (err) => (err.message === 'not-found' ? on.refused() : on.down()));
  socket.on('view', on.view);
  socket.on('fx', on.fx);
  socket.on('moved', on.moved);

  // Phones freeze a page in a pocket. Coming back, dial at once instead of waiting out the pause.
  const wake = () => {
    if (document.visibilityState === 'visible') redialSocketNow(socket);
  };
  document.addEventListener('visibilitychange', wake);
  window.addEventListener('online', wake);

  const ask = <T>(event: string, body: unknown, failed: T): Promise<T> =>
    socket.timeout(REPLY_MS).emitWithAck(event, body).then((r) => r as T, () => failed);

  return {
    hello: (req) => ask<HelloReply>('hello', req, { ok: false, why: 'gone' }),
    act: (a) => (socket.connected ? ask<Result>('act', a, { ok: false, why: 'gone' }) : Promise.resolve({ ok: false, why: 'gone' })),
    leave: () => socket.emit('leave'),
    close: () => {
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
      again.stop();
      socket.disconnect();
    },
  };
};
