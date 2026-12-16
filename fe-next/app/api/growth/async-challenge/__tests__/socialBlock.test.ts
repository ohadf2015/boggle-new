import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';

const from = vi.hoisted(() => vi.fn());
const socialRestriction = vi.hoisted(() => vi.fn());
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => ({ from }) }));
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'me' }) }));
vi.mock('@/lib/moderation/restrictions', () => ({ socialRestriction }));
vi.mock('@/backend/modules/pushNotificationTriggers', () => ({
  notifyAsyncChallengeReceived: vi.fn(),
  notifyAsyncChallengeResult: vi.fn(),
  notifyChallengeDeclined: vi.fn(),
}));

import { POST } from '../route';

describe('POST /api/growth/async-challenge', () => {
  it('GIVEN an admin-blocked sender WHEN they challenge a friend THEN it is refused and nothing is written', async () => {
    socialRestriction.mockResolvedValue({ restriction: 'suspended', error: false });
    const body = { friendUserId: 'them', gameMode: 'classic', language: 'en', durationSeconds: 60, letterGrid: [['a']], gridSize: 4, score: 1, words: ['a'] };
    const res = await POST(new NextRequest('http://localhost/api/growth/async-challenge', { method: 'POST', body: JSON.stringify(body) }));
    expect(res.status).toBe(403);
    expect(socialRestriction).toHaveBeenCalledWith(expect.anything(), 'me', 'them', 'challenge');
    expect(from).not.toHaveBeenCalled();
  });
});
