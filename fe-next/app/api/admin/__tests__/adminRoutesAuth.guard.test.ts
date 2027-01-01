import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { describe, expect, it, vi } from 'vitest';

const send = vi.hoisted(() => vi.fn());
vi.mock('@/lib/androidReleaseLaunchEmail', () => ({
  sendAndroidReleaseLaunchToPlayer: send,
  sendTestAndroidReleaseLaunch: send,
}));
vi.mock('@/lib/email', () => ({ isEmailServiceConfigured: () => true }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } }),
}));

import { POST as toPlayer } from '../send-android-release-launch-to-player/route';
import { POST as testSend } from '../send-test-android-release-launch/route';

const ROOT = path.join(__dirname, '..');
const CHECKS = /verifyAdminAuth|getAdminCookieSession|isAuthorizedCronRequest/;

describe('admin routes', () => {
  it('every route file checks the session itself', () => {
    const files = (fs.readdirSync(ROOT, { recursive: true }) as string[]).filter((f) => /(^|\/)route\.tsx?$/.test(f));
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => !CHECKS.test(fs.readFileSync(path.join(ROOT, f), 'utf8')))).toEqual([]);
  });

  it.each([['to player', toPlayer], ['test send', testSend]])('%s: no session means 401 and nothing sent', async (_name, POST) => {
    const res = await POST(
      new NextRequest('http://t/api/admin/x', {
        method: 'POST',
        headers: { 'x-admin-user-id': 'x' },
        body: JSON.stringify({ playerIdentifier: 'player', email: 'a@example.invalid' }),
      }),
    );
    expect(res.status).toBe(401);
    expect(send).not.toHaveBeenCalled();
  });
});
