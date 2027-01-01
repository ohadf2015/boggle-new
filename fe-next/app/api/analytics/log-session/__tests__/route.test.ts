import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ logGameSession: vi.fn(), getAuthedUser: vi.fn() }));
vi.mock('@/backend/modules/gameSessionLogger', () => ({ logGameSession: h.logGameSession, updateGameSession: vi.fn() }));
vi.mock('@/backend/modules/guestTracker', () => ({ getOrCreateGuestSession: vi.fn() }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: h.getAuthedUser }));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }), rateLimitResponse: vi.fn() }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));

import { POST } from '../route';

const start = (body: Record<string, unknown>) =>
  POST(
    new NextRequest('http://t/api/analytics/log-session', {
      method: 'POST',
      body: JSON.stringify({ action: 'start', mode: 'singleplayer', language: 'en', ...body }),
    }),
  );

beforeEach(() => {
  h.logGameSession.mockReset().mockResolvedValue('session-1');
  h.getAuthedUser.mockReset().mockResolvedValue({ id: 'me' });
});

describe('POST /api/analytics/log-session start', () => {
  it('files the game under the session user and never under a room', async () => {
    expect((await start({ userId: 'someone-else', roomCode: 'ABC123' })).status).toBe(200);
    expect(h.logGameSession).toHaveBeenCalledWith(expect.objectContaining({ userId: 'me', roomCode: null }));
  });

  it.each([
    ['no session', () => h.getAuthedUser.mockResolvedValue(null)],
    ['a failed lookup', () => h.getAuthedUser.mockRejectedValue(new Error('down'))],
  ])('still logs the game, without a user, on %s', async (_name, arrange) => {
    arrange();
    expect((await start({ userId: 'me' })).status).toBe(200);
    expect(h.logGameSession).toHaveBeenCalledWith(expect.objectContaining({ userId: null }));
  });

  it('a guest costs no session lookup', async () => {
    await start({ guestSessionId: 'guest-1' });
    expect(h.getAuthedUser).not.toHaveBeenCalled();
  });
});
