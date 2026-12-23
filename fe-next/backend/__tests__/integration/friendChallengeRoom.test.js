/** A live friend challenge opens its own private room on the first player's join, with the challenger as host. */

import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createTestEnvironment } from '../helpers/socketTestHelper';
import * as supabaseServer from '../../modules/supabaseServer';
import { challengeRoomCode } from '../../modules/challengeRoomCode';
import { broadcastToUser } from '../../utils/socialHelpers';

const db = vi.hoisted(() => ({ rows: [], down: false }));

vi.mock('../../modules/supabaseServer', async (importOriginal) => ({ ...(await importOriginal()), getSupabase: vi.fn() }));
vi.mock('../../modules/pushNotificationTriggers', async (importOriginal) => ({ ...(await importOriginal()), notifyChallengeAccepted: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../utils/socialHelpers', async (importOriginal) => ({
  ...(await importOriginal()),
  broadcastToUser: vi.fn(),
  getUserProfile: vi.fn(async (id) => ({ username: id, displayName: id.startsWith('1') ? 'Alma' : 'Ben', avatar: {}, isOnline: true })),
}));

vi.mock('../../modules/friendsRelations', async (importOriginal) => ({ ...(await importOriginal()), areFriends: vi.fn(async (a, b) => ![a, b].some((id) => id.startsWith('3'))) }));

vi.setConfig({ testTimeout: 60000 });

process.env.BOOST_TOKEN_SECRET ||= 'test-only';

const ALMA = '11111111-1111-4111-8111-111111111111';
const BEN = '22222222-2222-4222-8222-222222222222';
const EVE = '33333333-3333-4333-8333-333333333333';
const HOUR = 3600_000;
const ago = (ms) => new Date(Date.now() - ms).toISOString();
const getGame = (code) => globalThis.__gameStateManager.getGame(code);

/** Only the PostgREST calls the challenge code makes on `friend_challenges`. */
function query() {
  const filters = [];
  let patch = null;
  const run = () => {
    if (db.down) return { data: null, error: { message: 'connection refused' } };
    const hit = db.rows.filter((r) => filters.every((f) => f(r)));
    if (patch) hit.forEach((r) => Object.assign(r, patch));
    return { data: hit.map((r) => ({ ...r })), error: null };
  };
  const one = async () => { const { data, error } = run(); return { data: data?.[0] ?? null, error }; };
  const q = {
    select: () => q,
    update: (p) => { patch = p; return q; },
    eq: (k, v) => { filters.push((r) => r[k] === v); return q; },
    in: (k, vs) => { filters.push((r) => vs.includes(r[k])); return q; },
    order: () => q,
    limit: () => q,
    single: one,
    maybeSingle: one,
    then: (ok, bad) => Promise.resolve(run()).then(ok, bad),
  };
  return q;
}

let n = 0;
function challenge(over = {}) {
  const row = {
    id: `ch-${++n}`, challenge_type: 'new_game', status: 'pending',
    challenger_id: ALMA, challenged_id: BEN, game_language: 'he', timer_seconds: 90, game_mode: 'classic',
    created_at: ago(1000), expires_at: new Date(Date.now() + 24 * HOUR).toISOString(), accepted_at: null, ...over,
  };
  row.challenge_id ??= challengeRoomCode(row.id, row.challenger_id, row.challenged_id);
  db.rows.push(row);
  return row;
}

describe('live friend challenge room', () => {
  let env;
  beforeEach(() => {
    db.rows = [];
    db.down = false;
    broadcastToUser.mockClear();
    supabaseServer.getSupabase.mockReturnValue({ from: query });
    env = createTestEnvironment();
    env.io.sockets.sockets = env.io.sockets;
  });
  afterEach(() => {
    vi.useRealTimers();
    env.cleanup();
  });

  const player = (userId) => {
    const socket = env.createSocket();
    if (userId) { socket.data = { ...socket.data, verifiedUserId: userId }; socket.authUserId = userId; }
    return socket;
  };
  const join = (socket, code, username) => socket.receiveEvent('join', env.createJoinData(code, { username }));
  const joined = (socket) => socket.getEmittedEventsByName('joined').map((e) => e.data).at(-1);
  const errorCode = (socket) => socket.getEmittedEventsByName('error').map((e) => e.data.code).at(-1);

  it('Given a sent challenge, When the challenger arrives, Then a private room opens with that code and language, and they host it', async () => {
    const row = challenge();
    const alma = player(ALMA);
    await join(alma, row.challenge_id, 'Alma');

    expect(joined(alma)).toMatchObject({ gameCode: row.challenge_id, isHost: true, visibility: 'private', isPrivate: false, language: 'he' });
    expect(getGame(row.challenge_id)).toMatchObject({ hostUsername: 'Alma', hostSocketId: alma.id });
  });

  it('Given the friend arrives first, When the challenger follows, Then both are in the same room and the friend hosts', async () => {
    const row = challenge({ status: 'accepted', accepted_at: ago(0) });
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    expect(joined(ben)).toMatchObject({ isHost: true });
    const alma = player(ALMA);
    await join(alma, row.challenge_id, 'Alma');
    expect(joined(alma)).toMatchObject({ isHost: false });
    expect(getGame(row.challenge_id)).toMatchObject({ hostUsername: 'Ben', hostSocketId: ben.id });
  });

  it('Given a language no game has in the row, When the room opens, Then it is an English room', async () => {
    const row = challenge({ game_language: '../xx' });
    const alma = player(ALMA);
    await join(alma, row.challenge_id, 'Alma');
    expect(joined(alma).language).toBe('en');
  });

  it.each([['new_game', 'FAKE22'], ['join_room', 'ROOM22']])('Given a forged %s row between strangers, When it is accepted, Then nobody learns a name', async (type, code) => {
    const forged = challenge({ challenger_id: EVE, challenge_type: type, challenge_id: code });
    const ben = player(BEN);
    await ben.receiveEvent('friends:acceptChallenge', { challengeId: forged.id });
    expect(ben.getEmittedEventsByName('friends:error').map((e) => e.data.code)).toEqual(['CHALLENGE_NOT_FOUND']);
    expect(broadcastToUser).not.toHaveBeenCalled();
    expect(forged.status).toBe('pending');
  });

  it('Given both players arrive at once, When the room is missing, Then they share one room with one host', async () => {
    const row = challenge({ status: 'accepted', accepted_at: ago(0) });
    const alma = player(ALMA);
    const ben = player(BEN);
    await Promise.all([join(ben, row.challenge_id, 'Ben'), join(alma, row.challenge_id, 'Alma')]);
    expect(Object.keys(getGame(row.challenge_id).users).sort()).toEqual(['Alma', 'Ben']);
    expect(Object.values(getGame(row.challenge_id).users).filter((u) => u.isHost)).toHaveLength(1);
  });

  it('Given a challenge accepted at the end of its 24 hours, When a player joins after it expired, Then the room still opens', async () => {
    const row = challenge({ status: 'accepted', created_at: ago(24.5 * HOUR), expires_at: ago(HOUR / 2), accepted_at: ago(0.7 * HOUR) });
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    expect(joined(ben)).toBeTruthy();
  });

  it.each([
    ['never accepted and expired', { created_at: ago(25 * HOUR), expires_at: ago(HOUR) }],
    ['declined', { status: 'declined' }],
    ['already played', { status: 'completed' }],
  ])('Given a challenge %s, When a player joins, Then no room opens', async (_name, over) => {
    const row = challenge(over);
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    expect(errorCode(ben)).toBe('GAME_NOT_FOUND');
    expect(getGame(row.challenge_id)).toBeFalsy();
  });

  it.each([['another account', EVE], ['a guest claiming the challenger id', undefined]])('Given %s has the code, When they join first, Then they get no room', async (_name, userId) => {
    const row = challenge();
    const eve = player(userId);
    await eve.receiveEvent('join', env.createJoinData(row.challenge_id, { username: 'Eve', authUserId: ALMA }));
    expect(errorCode(eve)).toBe('GAME_NOT_FOUND');
    expect(getGame(row.challenge_id)).toBeFalsy();
  });

  // The table lets any signed-in player insert a pending row with any code, friend and dates.
  it.each([
    ['naming a player who never agreed', { challenger_id: EVE, challenged_id: BEN }],
    ['naming themselves as the friend', { challenger_id: ALMA, challenged_id: EVE }],
  ])('Given a row written straight into the table %s, When anyone in it joins, Then there is no room, seat or host', async (_name, over) => {
    const forged = challenge({ ...over, challenge_id: 'FAKE22' });
    for (const id of [forged.challenger_id, forged.challenged_id]) {
      const socket = player(id);
      await join(socket, 'FAKE22', `P${id[0]}`);
      expect(errorCode(socket)).toBe('GAME_NOT_FOUND');
    }
    expect(getGame('FAKE22')).toBeFalsy();
  });

  it('Given forged rows copying the code of a real challenge, When the forger comes first, Then they get nothing and the real players still get their room', async () => {
    challenge({ id: 'forged-old', challenger_id: EVE, challenge_id: 'later', created_at: ago(5000) });
    const row = challenge();
    db.rows[0].challenge_id = row.challenge_id;
    challenge({ id: 'forged-new', challenger_id: EVE, challenge_id: row.challenge_id, created_at: ago(0) });
    const eve = player(EVE);
    await join(eve, row.challenge_id, 'Eve');
    expect(errorCode(eve)).toBe('GAME_NOT_FOUND');
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    const alma = player(ALMA);
    await join(alma, row.challenge_id, 'Alma');
    expect(joined(alma).users.map((u) => u.username).sort()).toEqual(['Alma', 'Ben']);
  });

  it.each([
    ['a far-away expiry', { created_at: ago(72 * HOUR), expires_at: '2099-01-01T00:00:00Z' }],
    ['a creation date in the future', { status: 'accepted', created_at: '2099-01-01T00:00:00Z' }],
    ['no readable date', { status: 'accepted', created_at: 'soon' }],
  ])('Given a row with %s, When a player joins, Then no room opens', async (_name, over) => {
    const row = challenge(over);
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    expect(errorCode(ben)).toBe('GAME_NOT_FOUND');
  });

  it('Given the challenge lookup fails, When a player joins, Then it is an error and not "that room has ended"; ordinary rooms still open', async () => {
    const row = challenge();
    db.down = true;
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    expect(errorCode(ben)).toBe('INTERNAL_ERROR');

    const host = env.createSocket();
    const data = env.createGameData({ hostUsername: 'Host' });
    await host.receiveEvent('createGame', data);
    expect(getGame(data.gameCode)).toBeTruthy();
  });

  it('Given the friend reaches the room before their accept does, When seated, Then the challenge is accepted and the challenger is told once', async () => {
    const row = challenge();
    await join(player(ALMA), row.challenge_id, 'Alma');
    expect(row.status).toBe('pending');
    const ben = player(BEN);
    await join(ben, row.challenge_id, 'Ben');
    await vi.waitFor(() => expect(row.status).toBe('accepted'));
    await ben.receiveEvent('friends:acceptChallenge', { challengeId: row.id });
    expect(ben.getEmittedEventsByName('friends:error')).toHaveLength(0);
    expect(broadcastToUser.mock.calls.filter((c) => c[2] === 'friends:challengeAccepted')).toHaveLength(1);
  });

  it('Given a double tap on accept, When both reach the server, Then both get the room and the challenger is told once', async () => {
    const row = challenge();
    const ben = player(BEN);
    await Promise.all([1, 2].map(() => ben.receiveEvent('friends:acceptChallenge', { challengeId: row.id })));
    expect(ben.getEmittedEventsByName('friends:error')).toHaveLength(0);
    expect(ben.getEmittedEventsByName('friends:challengeAccepted').map((e) => e.data.roomCode)).toEqual([row.challenge_id, row.challenge_id]);
    expect(broadcastToUser.mock.calls.filter((c) => c[2] === 'friends:challengeAccepted')).toHaveLength(1);
  });
});
