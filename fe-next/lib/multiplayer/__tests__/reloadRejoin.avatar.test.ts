// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { buildRejoinPayload } from '@/lib/multiplayer/reloadRejoin';
import { clearRejoinIntent, setRejoinIntent } from '@/utils/socketRejoin';
import { clearStoredCustomAvatar, getOrCreateStoredCustomAvatar } from '@/utils/profileStorage';

const session = { gameCode: 'AB12CD', username: 'Ana' };

// A player away past the hold loses the seat and is seated again by this payload.
describe('coming back to a room keeps the same face', () => {
  afterEach(() => { clearRejoinIntent(); clearStoredCustomAvatar(); });

  it('a guest returns with the avatar on this device and the same guest identity', () => {
    const mine = getOrCreateStoredCustomAvatar();
    setRejoinIntent({ ...session, avatar: { customAvatar: { base: 'old' } }, guestTokenHash: 'hash', guestSessionId: 's1' });
    expect(buildRejoinPayload(session, undefined)).toEqual({ ...session, avatar: { customAvatar: mine }, guestTokenHash: 'hash', guestSessionId: 's1' });
  });

  it('a signed-in player returns with the avatar they joined with, not the device one', () => {
    getOrCreateStoredCustomAvatar();
    const avatar = { customAvatar: { base: 'profile' } };
    setRejoinIntent({ ...session, avatar });
    expect(buildRejoinPayload(session, 'tok')).toEqual({ ...session, authToken: 'tok', avatar });
  });

  it('takes nothing from another room', () => {
    setRejoinIntent({ gameCode: 'OTHER1', username: 'Ana', avatar: { customAvatar: {} }, guestTokenHash: 'hash' });
    expect(buildRejoinPayload(session, 'tok')).toEqual({ ...session, authToken: 'tok' });
  });

  it('after a page reload only the name is left, so the server cannot ask for more before returning a seat', () => {
    const { guestTokenHash } = buildRejoinPayload(session, undefined)!;
    expect(guestTokenHash).toBeUndefined();
  });
});
