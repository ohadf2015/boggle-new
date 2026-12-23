// @vitest-environment node
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { SignJWT } from 'jose';
import { io as connect, type Socket } from 'socket.io-client';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { getUser, info, warn } = vi.hoisted(() => ({ getUser: vi.fn(), info: vi.fn(), warn: vi.fn() }));
vi.unmock('socket.io-client');
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { getUser } }) }));
vi.mock('../logger', () => ({ socketLogger: { info, warn, error: vi.fn(), fatal: vi.fn(), debug: vi.fn() } }));
vi.mock('../../backend/socketHandlers', () => ({ initializeSocketHandlers: vi.fn() }));
vi.mock('../../backend/modules/gameStateManager', () => ({}));
vi.mock('../../backend/utils/socketHelpers', () => ({}));
vi.mock('../../backend/modules/userManager', () => ({}));
vi.mock('../../backend/modules/boggleSolver', () => ({}));
vi.mock('../../backend/handlers/droppedSeats', () => ({ isConnectedTo: vi.fn() }));
vi.mock('../../backend/handlers/duel', () => ({ registerDuelHandlers: vi.fn() }));
vi.mock('../../backend/v2/namespace', () => ({ registerV2: () => ({ stop: vi.fn() }) }));
vi.mock('../connectionLimits', () => {
  const pass = () => (_socket: unknown, next: () => void) => next();
  return { limitConnectionsPerIp: pass, limitTotalConnections: pass };
});

import { createSocketServer } from '../socketSetup';

const SECRET = 'made-up-secret-for-this-test-32-chars';
const tokenFor = (sub: string, secret = SECRET, exp: string | number = '1h') =>
  new SignJWT({ sub, email: `${sub}@example.test` }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(exp)
    .setIssuer('https://proj.supabase.co/auth/v1').setAudience('authenticated').sign(new TextEncoder().encode(secret));

let stop: () => void = () => {};
async function server(secret: string | undefined) {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://proj.supabase.co');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'made-up');
  vi.stubEnv('SUPABASE_JWT_SECRET', secret ?? '');
  const web = http.createServer();
  const io = createSocketServer(web, 'http://localhost');
  await new Promise<void>((resolve) => web.listen(0, '127.0.0.1', resolve));
  const clients: Socket[] = [];
  stop = () => { clients.forEach((client) => client.disconnect()); io.close(); };
  const open = (token: string, namespace = '') => new Promise<Record<string, unknown> | string>((resolve) => {
    const client = connect(`http://127.0.0.1:${(web.address() as AddressInfo).port}${namespace}`, { auth: { token }, transports: ['websocket'], forceNew: true, reconnection: false });
    clients.push(client);
    client.on('connect', () => resolve(io.of(namespace || '/').sockets.get(client.id!)!.data));
    client.on('connect_error', (error) => resolve(error.message));
  });
  return { open };
}

describe('who a new connection belongs to', () => {
  afterEach(() => { stop(); vi.unstubAllEnvs(); getUser.mockReset(); info.mockReset(); warn.mockReset(); });

  it.each(['', '/duel'])('with the secret set, %s does not wait for Supabase', async (namespace) => {
    getUser.mockReturnValue(new Promise(() => {}));
    const { open } = await server(SECRET);
    expect(await open(await tokenFor('ana'), namespace)).toMatchObject({ verifiedUserId: 'ana' });
  });

  it('without it, Supabase decides as before', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'ben', email: 'ben@example.test' } }, error: null });
    const { open } = await server(undefined);
    expect(await open(await tokenFor('ben'))).toMatchObject({ verifiedUserId: 'ben', verifiedEmail: 'ben@example.test', authUnverified: false });
    expect(getUser).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a broken token', async () => 'not-a-token'],
    ['an expired token', () => tokenFor('ana', SECRET, Math.floor(Date.now() / 1000) - 3600)],
    ['a token signed elsewhere', () => tokenFor('ana', 'another-made-up-secret-of-32-characters')],
  ])('%s is nobody, and cannot open a duel', async (_what, token) => {
    getUser.mockResolvedValue({ data: { user: null }, error: { message: 'invalid JWT', status: 403, code: 'bad_jwt' } });
    const { open } = await server(SECRET);
    expect(await open(await token())).toMatchObject({ verifiedUserId: null, authUnverified: true });
    expect(await open(await token(), '/duel')).toBe('Invalid authentication token');
  });

  it('says once, without the token, that the secret is not the one Supabase signs with', async () => {
    getUser.mockResolvedValue({ data: { user: { id: 'cat' } }, error: null });
    const { open } = await server(SECRET);
    const tokens = [await tokenFor('cat', 'another-made-up-secret-of-32-characters'), await tokenFor('dan', 'another-made-up-secret-of-32-characters')];
    for (const token of tokens) await open(token);
    expect(warn.mock.calls).toEqual([['Supabase accepts a token that SUPABASE_JWT_SECRET does not: sign-in checks are remote']]);
  });

  it.each([[SECRET, 'local'], [undefined, 'remote']])('the start log names the kind of check, never the secret', async (secret, kind) => {
    await server(secret);
    expect(info).toHaveBeenCalledWith(`Sign-in checks on connect: ${kind}`);
    expect(JSON.stringify(info.mock.calls)).not.toContain(SECRET);
  });
});
