import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Socket } from 'socket.io';

const { getUser } = vi.hoisted(() => ({ getUser: vi.fn() }));
vi.mock('../../modules/supabase/client', async (original) => ({ ...(await original<object>()), getSupabase: () => ({ auth: { getUser } }) }));

import { adoptSocketToken } from '../adoptSocketToken';

const tokenOf = (sub: string) => `h.${Buffer.from(JSON.stringify({ sub })).toString('base64url')}.s`;
const accounts: Record<string, string> = { [tokenOf('ana')]: 'ana', [tokenOf('ben')]: 'ben' };

function connection(userId: string | null) {
  const data: Record<string, unknown> = { verifiedUserId: userId, page: '/multiplayer' };
  if (userId) Object.assign(data, { verifiedEmail: `${userId}@example.test`, rankedMatchTicket: {}, classroomIsTeacher: true, socialContext: { tier: 'adult' } });
  return { data, join: vi.fn(), leave: vi.fn() };
}
const adopt = (socket: ReturnType<typeof connection>, input: { authToken?: string; signedOut?: boolean }) => adoptSocketToken(socket as unknown as Socket, input);

describe('who is on this connection now', () => {
  beforeEach(() => {
    getUser.mockReset().mockImplementation(async (token: string) => ({ data: { user: accounts[token] ? { id: accounts[token] } : null }, error: null }));
  });

  it('somebody else signed in: nothing of the previous person stays', async () => {
    const socket = connection('ana');
    await adopt(socket, { authToken: tokenOf('ben') });
    expect(socket.data).toEqual({ verifiedUserId: 'ben', authUnverified: false, page: '/multiplayer' });
    expect(socket.leave).toHaveBeenCalledWith('user:ana');
    expect(socket.join).toHaveBeenCalledWith('user:ben');
  });

  it('signed out: a guest, and nothing of the previous person stays', async () => {
    const socket = connection('ana');
    await adopt(socket, { signedOut: true });
    expect(socket.data).toEqual({ verifiedUserId: null, authUnverified: false, page: '/multiplayer' });
    expect(socket.leave).toHaveBeenCalledWith('user:ana');
    expect(socket.join).not.toHaveBeenCalled();
  });

  it.each([
    ['a fresh token of the same person', { authToken: tokenOf('ana') }],
    ['a token that does not verify', { authToken: 'broken' }],
    ['a token that claims somebody else and does not verify', { authToken: tokenOf('mallory') }],
    ['a token that does not verify next to a sign-out', { authToken: 'broken', signedOut: true }],
    ['an older page that says nothing', {}],
  ])('%s changes nothing', async (_, input) => {
    const socket = connection('ana');
    const before = { ...socket.data };
    await adopt(socket, input);
    expect(socket.data).toEqual(before);
    expect(socket.leave).not.toHaveBeenCalled();
    expect(socket.join).not.toHaveBeenCalled();
  });
});
