import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

type Result = { data?: unknown; count?: number | null; error: { message: string } | null };
let results: Record<string, Result[]> = {};
const calls: Array<[string, string, unknown[]]> = [];

function chain(table: string) {
  const next = results[table]?.shift() ?? { data: [], error: null };
  const c: Record<string, unknown> = {};
  for (const m of ['select', 'order', 'limit', 'eq', 'in', 'update', 'or', 'like', 'not']) {
    c[m] = (...args: unknown[]) => {
      calls.push([table, m, args]);
      return c;
    };
  }
  c.maybeSingle = () => Promise.resolve(next);
  c.then = (res: (v: Result) => unknown, rej: (e: unknown) => unknown) => Promise.resolve(next).then(res, rej);
  return c;
}

vi.mock('@/lib/admin/server', () => ({ getSupabaseAdmin: () => ({ from: (t: string) => chain(t) }) }));
const verifyAdminAuth = vi.fn();
vi.mock('@/lib/auth/adminAuth', () => ({ verifyAdminAuth: (...a: unknown[]) => verifyAdminAuth(...a) }));

import { GET, PATCH } from '../route';

const ID = '11111111-1111-4111-8111-111111111111';
const REPORTER = '22222222-2222-4222-8222-222222222222';
const TARGET = '33333333-3333-4333-8333-333333333333';
const DM = '44444444-4444-4444-8444-444444444444';

const row = (over: Record<string, unknown> = {}) => ({
  id: ID,
  reporter_id: REPORTER,
  target_user_id: TARGET,
  target_type: 'user',
  target_ref: null,
  game_code: null,
  message_snapshot: null,
  reason: 'harassment',
  context: 'rival_ping',
  status: 'pending',
  created_at: '2026-12-09T20:04:40.000Z',
  reviewed_at: null,
  admin_notes: null,
  ...over,
});

const get = (qs = '') => new NextRequest(`http://localhost/api/admin/reports${qs}`);
const patch = (body: unknown) =>
  new NextRequest('http://localhost/api/admin/reports', {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

beforeEach(() => {
  results = {};
  calls.length = 0;
  verifyAdminAuth.mockResolvedValue({ success: true, user: { id: 'admin-a' } });
});

describe('GET /api/admin/reports', () => {
  it('rejects non-admins before touching the database', async () => {
    verifyAdminAuth.mockResolvedValue({ success: false, response: NextResponse.json({ error: 'no' }, { status: 403 }) });
    expect((await GET(get())).status).toBe(403);
    expect(calls).toEqual([]);
  });

  it('returns reports newest first with reporter and reported names, and status counts', async () => {
    results = {
      user_reports: [
        { data: [row()], error: null },
        { data: [{ status: 'pending' }, { status: 'pending' }, { status: 'reviewed' }], error: null },
      ],
      profiles: [{ data: [
        { id: REPORTER, username: 'nia', display_name: 'Nia' },
        { id: TARGET, username: 'milo', display_name: null },
      ], error: null }],
    };
    const body = await (await GET(get())).json();
    expect(calls).toContainEqual(['user_reports', 'order', ['created_at', { ascending: false }]]);
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({
      reportIds: [ID],
      reason: 'harassment',
      status: 'pending',
      context: 'rival_ping',
      reporter: { id: REPORTER, name: 'Nia' },
      reported: { id: TARGET, name: 'milo' },
      flags: { noContact: true },
    });
    expect(body.counts).toMatchObject({ all: 3, pending: 2, reviewed: 1 });
  });

  it('shows an error rather than empty context when a lookup fails', async () => {
    results = {
      user_reports: [{ data: [row()], error: null }, { data: [], error: null }],
      friend_messages: [{ data: null, error: { message: 'timeout' } }],
    };
    const res = await GET(get());
    expect(res.status).toBe(500);
    expect((await res.json()).error).toContain('messages');
  });

  it('filters by a valid status and rejects an unknown one', async () => {
    results = { user_reports: [{ data: [], error: null }, { data: [], error: null }] };
    expect((await GET(get('?status=pending'))).status).toBe(200);
    expect(calls).toContainEqual(['user_reports', 'eq', ['status', 'pending']]);
    expect((await GET(get('?status=bogus'))).status).toBe(400);
  });

  it('attaches the DM text for a direct-message report and the snapshot for room chat', async () => {
    results = {
      user_reports: [
        { data: [
          row({ id: ID, target_type: 'direct_message', target_ref: DM }),
          row({ id: '55555555-5555-4555-8555-555555555555', target_type: 'room_chat', game_code: 'ABCD', message_snapshot: { senderName: 'Zed', message: 'rude words' } }),
        ], error: null },
        { data: [], error: null },
      ],
      profiles: [{ data: [], error: null }],
      friend_messages: [{ data: [], error: null }, { data: [{ id: DM, message: 'dm text' }], error: null }],
    };
    const body = await (await GET(get())).json();
    expect(body.items[0].excerpt).toEqual({ text: 'dm text', senderName: null });
    expect(body.items[1].excerpt).toEqual({ text: 'rude words', senderName: 'Zed' });
    expect(body.items[1].gameCode).toBe('ABCD');
  });
});

describe('PATCH /api/admin/reports', () => {
  it('rejects non-admins', async () => {
    verifyAdminAuth.mockResolvedValue({ success: false, response: NextResponse.json({ error: 'no' }, { status: 401 }) });
    expect((await PATCH(patch({ id: ID, status: 'reviewed' }))).status).toBe(401);
    expect(calls).toEqual([]);
  });

  it('rejects a bad id or status', async () => {
    expect((await PATCH(patch({ id: 'nope', status: 'reviewed' }))).status).toBe(400);
    expect((await PATCH(patch({ id: ID, status: 'resolved' }))).status).toBe(400);
  });

  it('marks a report reviewed and stamps reviewed_at', async () => {
    results = { user_reports: [{ data: [{ id: ID, status: 'reviewed', reviewed_at: 'x' }], error: null }] };
    const res = await PATCH(patch({ id: ID, status: 'reviewed' }));
    expect(res.status).toBe(200);
    const upd = calls.find((c) => c[1] === 'update');
    expect(upd?.[2][0]).toMatchObject({ status: 'reviewed' });
    expect((upd?.[2][0] as { reviewed_at: string | null }).reviewed_at).toBeTruthy();
  });

  it('updates every report of a grouped case in one call', async () => {
    const SECOND = '66666666-6666-4666-8666-666666666666';
    results = { user_reports: [{ data: [{ id: ID }, { id: SECOND }], error: null }] };
    expect((await PATCH(patch({ ids: [ID, SECOND], status: 'dismissed' }))).status).toBe(200);
    expect(calls).toContainEqual(['user_reports', 'in', ['id', [ID, SECOND]]]);
  });

  it('reopening clears reviewed_at; unknown id is 404', async () => {
    results = { user_reports: [{ data: [], error: null }] };
    expect((await PATCH(patch({ id: ID, status: 'pending' }))).status).toBe(404);
    const upd = calls.find((c) => c[1] === 'update');
    expect((upd?.[2][0] as { reviewed_at: string | null }).reviewed_at).toBeNull();
  });
});
