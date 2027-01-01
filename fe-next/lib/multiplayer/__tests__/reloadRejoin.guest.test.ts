// @vitest-environment happy-dom
import { createHash } from 'crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const session = { gameCode: 'AB12CD', username: 'Ana' };
const aKey = expect.stringMatching(/^[a-f0-9]{64}$/);
const hashOf = (id: string) => createHash('sha256').update(id).digest('hex');
/** What a page has after a reload: storage only. */
const reload = async () => { vi.resetModules(); return (await import('@/lib/multiplayer/reloadRejoin')).buildRejoinPayload; };
const joinRoom = async () => (await import('@/utils/socketRejoin')).setRejoinIntent({ ...session, guestTokenHash: hashOf('s1') });

// The server gives a guest seat back only for the token that holds it.
describe('coming back to a room proves whose seat it is', () => {
  beforeEach(() => localStorage.setItem('boggle_guest_session_id', 's1'));
  afterEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it('sends the token after a reload, and the id a block is checked against', async () => {
    await joinRoom();
    expect(await (await reload())(session, undefined)).toEqual({ ...session, seatKey: aKey, guestTokenHash: hashOf('s1'), guestSessionId: 's1' });
  });

  it('still sends it after signing in, which replaces the id on the device', async () => {
    await joinRoom();
    localStorage.setItem('boggle_guest_session_id', 's2');
    expect(await (await reload())(session, 'tok')).toEqual({ ...session, seatKey: aKey, authToken: 'tok', guestTokenHash: hashOf('s1') });
  });

  it('makes it from the device id for a room joined before this release', async () => {
    expect(await (await reload())(session, undefined)).toEqual({ ...session, seatKey: aKey, guestTokenHash: hashOf('s1'), guestSessionId: 's1' });
  });

  it('forgets it on leaving the room', async () => {
    await joinRoom();
    (await import('@/utils/socketRejoin')).clearRejoinIntent();
    expect((await import('@/utils/socketRejoin')).getSeatToken('AB12CD')).toBeNull();
  });
});
