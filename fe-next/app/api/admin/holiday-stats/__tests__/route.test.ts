import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const h = vi.hoisted(() => ({ auth: vi.fn(), rpc: vi.fn() }));
vi.mock('@/lib/auth/adminAuth', () => ({ verifyAdminAuth: h.auth }));
vi.mock('@/lib/admin/server', () => ({ getSupabaseAdmin: () => ({ rpc: h.rpc }) }));

import { GET } from '../route';

const req = () => new NextRequest('http://x/api/admin/holiday-stats');

describe('GET /api/admin/holiday-stats', () => {
  beforeEach(() => {
    h.auth.mockResolvedValue({ success: true });
    h.rpc.mockReset();
  });

  it('refuses a non-admin without touching the database', async () => {
    h.auth.mockResolvedValue({ success: false, response: new NextResponse(null, { status: 401 }) });
    expect((await GET(req())).status).toBe(401);
    expect(h.rpc).not.toHaveBeenCalled();
  });

  it('returns the rpc result', async () => {
    h.rpc.mockResolvedValue({ data: { games: [] }, error: null });
    expect(await (await GET(req())).json()).toEqual({ games: [] });
    expect(h.rpc).toHaveBeenCalledWith('admin_holiday_stats');
  });

  it('reports a failed lookup as an error, not as zero plays', async () => {
    h.rpc.mockResolvedValue({ data: null, error: { message: 'boom' } });
    expect((await GET(req())).status).toBe(500);
  });
});
