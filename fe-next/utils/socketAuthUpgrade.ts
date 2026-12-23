import { redialSocket } from '@/lib/multiplayer/redialSocket';
/**
 * Re-handshake the shared socket when the signed-in account changes AFTER it connected.
 *
 * The server verifies the Supabase JWT once, at connect time
 * (`server/socketSetup.ts` → `socket.data.verifiedUserId`), and never again.
 * The app-wide socket opens on the first page, so a classroom guest who is
 * minted an anonymous account on the join page (`signInAnonymously`) walks
 * into the live room on a socket that is still tokenless — and
 * `reloadOnSignIn` deliberately skips anonymous sign-ins, so nothing reopens
 * it. The join is logged "(guest)", `authUserId` stays null, and every
 * end-of-round writer (quiz `finishQuiz`, board `playerScoresFromGameResults`)
 * drops the student: game JECL96 ended "0 students recorded" with two anonymous
 * students who each had a real `auth.users` row and a classroom membership.
 *
 * A reconnect re-runs the `auth` callback (fresh token), and SocketContext's
 * connect handler re-emits any remembered `join`, so a student already seated
 * is rebound under their verified id.
 */

import logger from '@/utils/logger';
import { getRejoinIntent } from '@/utils/socketRejoin';

export interface SocketAuthUpgradeInput {
  event: string;
  userId: string | null;
  socketConnected: boolean;
  /** The account whose token this connection was opened with. */
  handshakeUserId: string | null;
  /** In a room: a seat already held by an account is finished as that account. */
  seated: boolean;
}

export function shouldUpgradeSocketAuth({
  event,
  userId,
  socketConnected,
  handshakeUserId,
  seated,
}: SocketAuthUpgradeInput): boolean {
  if (!socketConnected || userId === handshakeUserId || (handshakeUserId && seated)) return false;
  return event === 'SIGNED_IN' ? !!userId : event === 'SIGNED_OUT';
}

type UpgradableSocket = { connected: boolean; disconnect: () => unknown; connect: () => unknown };

/** Subscribe to auth changes; returns a stop function. */
export function watchSocketAuthUpgrade(
  socket: UpgradableSocket,
  handshakeUserId: () => string | null
): () => void {
  let stopped = false;
  let unsubscribe: (() => void) | undefined;

  void import('@/utils/supabase/client')
    .then(({ createClient }) => {
      const { data } = createClient().auth.onAuthStateChange((event, session) => {
        const userId = (session as { user?: { id?: string } } | null)?.user?.id ?? null;
        if (
          !shouldUpgradeSocketAuth({
            event,
            userId,
            socketConnected: socket.connected,
            handshakeUserId: handshakeUserId(),
            seated: !!getRejoinIntent(),
          })
        ) {
          return;
        }
        logger.log('[SOCKET.IO] The signed-in account changed — re-handshaking');
        socket.disconnect();
        redialSocket(socket);
      });
      unsubscribe = () => data.subscription.unsubscribe();
      if (stopped) unsubscribe();
    })
    .catch(() => {
      // No Supabase client (tests / misconfigured env): stay a guest socket.
    });

  return () => {
    stopped = true;
    unsubscribe?.();
  };
}
