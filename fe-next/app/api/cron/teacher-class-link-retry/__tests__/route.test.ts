import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/backend/redis/locking', () => ({ withCronLock: async (_j: string, _t: number, fn: () => Promise<unknown>) => ({ status: 'ran', result: await fn() }) }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/lib/email', () => ({ getSupabaseAdmin: () => ({}) }));
const retry = vi.fn();
vi.mock('@/lib/education/classLinkRetry', () => ({ retryMissedClassLinks: (...a: unknown[]) => retry(...a) }));
const heartbeat = vi.fn();
vi.mock('@/lib/education/lifecycleLedger', () => ({ writeHeartbeat: (...a: unknown[]) => heartbeat(...a) }));

import { GET } from '../route';

const SECRET = 'cron-secret-123';
const req = (headers: Record<string, string> = {}) => new NextRequest('http://t/api/cron/teacher-class-link-retry', { headers });

describe('cron teacher-class-link-retry', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.CRON_SECRET = SECRET;
  });

  it('Given no secret, When called, Then 401 and nothing is retried', async () => {
    expect((await GET(req())).status).toBe(401);
    expect(retry).not.toHaveBeenCalled();
  });

  it('Given the cron secret, When called, Then missed class links are retried and the run is recorded', async () => {
    retry.mockResolvedValue({ missed: 1, results: { sent: 1 } });
    const res = await GET(req({ 'x-cron-secret': SECRET }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ success: true, missed: 1, results: { sent: 1 } });
    expect(heartbeat.mock.calls[0][1]).toBe('teacher-class-link-retry');
  });

  it('Given the scan fails, When called, Then 500', async () => {
    retry.mockRejectedValue(new Error('db down'));
    expect((await GET(req({ 'x-cron-secret': SECRET }))).status).toBe(500);
  });
});
