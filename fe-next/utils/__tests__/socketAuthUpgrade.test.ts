/**
 * A socket opened while signed out must pick up a session minted LATER in the
 * same page life (the classroom guest's `signInAnonymously`). The server reads
 * the handshake once, so without a re-handshake the student plays as an
 * unverified guest and their quiz/board results are dropped at persistence.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

const listeners: Array<(event: string, session: { access_token?: string; user?: { id: string } } | null) => void> = [];
const unsubscribe = vi.fn();
vi.mock('@/utils/supabase/client', () => ({
  createClient: () => ({
    auth: {
      onAuthStateChange: (fn: (event: string, session: { access_token?: string; user?: { id: string } } | null) => void) => {
        listeners.push(fn);
        return { data: { subscription: { unsubscribe } } };
      },
    },
  }),
}));

import { shouldUpgradeSocketAuth, watchSocketAuthUpgrade } from '../socketAuthUpgrade';

const flush = () => new Promise((r) => setTimeout(r, 0));

const connected = { socketConnected: true, handshakeUserId: 'ana', seated: false };

describe('shouldUpgradeSocketAuth', () => {
  it.each([
    ['a guest signs in', { event: 'SIGNED_IN', userId: 'ana', handshakeUserId: null }, true],
    ['a guest in a room signs in', { event: 'SIGNED_IN', userId: 'ana', handshakeUserId: null, seated: true }, true],
    ['somebody else signs in', { event: 'SIGNED_IN', userId: 'ben' }, true],
    ['the person signs out', { event: 'SIGNED_OUT', userId: null }, true],
    ['the same person comes back to the tab', { event: 'SIGNED_IN', userId: 'ana' }, false],
    ['the same person gets a fresh token in a round', { event: 'TOKEN_REFRESHED', userId: 'ana', seated: true }, false],
    ['a guest gets a sign-out event', { event: 'SIGNED_OUT', userId: null, handshakeUserId: null }, false],
    ['the person signs out in a round', { event: 'SIGNED_OUT', userId: null, seated: true }, false],
    ['the socket is down anyway', { event: 'SIGNED_IN', userId: 'ben', socketConnected: false }, false],
  ])('when %s', (_, input, redials) => {
    expect(shouldUpgradeSocketAuth({ ...connected, ...input })).toBe(redials);
  });
});

function liveSocket() {
  const socket = { connected: true, connect: vi.fn(), disconnect: vi.fn(() => { socket.connected = false; }) };
  return socket;
}

describe('watchSocketAuthUpgrade', () => {
  beforeEach(() => {
    listeners.length = 0;
    unsubscribe.mockClear();
  });

  it('given a guest socket, when the anonymous sign-in lands, then it reconnects so the server re-reads the handshake', async () => {
    const socket = liveSocket();
    watchSocketAuthUpgrade(socket, () => null);
    await flush();
    listeners[0]('SIGNED_IN', { access_token: 'anon-jwt', user: { id: 'ana' } });
    expect(socket.disconnect).toHaveBeenCalledTimes(1);
    expect(socket.connect).toHaveBeenCalledTimes(1);
  });

  it('does not bounce a socket that already verified', async () => {
    const socket = liveSocket();
    watchSocketAuthUpgrade(socket, () => 'ana');
    await flush();
    listeners[0]('SIGNED_IN', { access_token: 'jwt', user: { id: 'ana' } });
    expect(socket.disconnect).not.toHaveBeenCalled();
  });

  it('stop() unsubscribes, even when called before the subscription resolved', async () => {
    const socket = liveSocket();
    const stop = watchSocketAuthUpgrade(socket, () => null);
    stop();
    await flush();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
