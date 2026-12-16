import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

type Result = { data?: unknown; error: { message: string } | null };
let results: Record<string, Result[]> = {};
const calls: Array<[string, string, unknown[]]> = [];

function chain(table: string) {
  const next = results[table]?.shift() ?? { data: [], error: null };
  const c: Record<string, unknown> = {};
  for (const m of ['select', 'insert', 'update', 'delete', 'eq', 'in', 'overlaps']) {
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

import { POST, DELETE } from '../route';

const ADMIN = '99999999-9999-4999-8999-999999999999';
const TARGET = '33333333-3333-4333-8333-333333333333';
const REPORTER = '22222222-2222-4222-8222-222222222222';
const R1 = '11111111-1111-4111-8111-111111111111';
const R2 = '44444444-4444-4444-8444-444444444444';
const ACTION = '55555555-5555-4555-8555-555555555555';

const post = (body: unknown) =>
  new NextRequest('http://localhost/api/admin/reports/actions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const del = (id: string) => new NextRequest(`http://localhost/api/admin/reports/actions?id=${id}`, { method: 'DELETE' });
const inserted = (table: string) => calls.find((c) => c[0] === table && c[1] === 'insert')?.[2][0] as Record<string, unknown> | undefined;
const updated = (table: string) => calls.filter((c) => c[0] === table && c[1] === 'update').map((c) => c[2][0] as Record<string, unknown>);

beforeEach(() => {
  results = {};
  calls.length = 0;
  verifyAdminAuth.mockResolvedValue({ success: true, user: { id: ADMIN } });
});

describe('POST /api/admin/reports/actions', () => {
  it('rejects non-admins before touching the database', async () => {
    verifyAdminAuth.mockResolvedValue({ success: false, response: NextResponse.json({ error: 'no' }, { status: 403 }) });
    expect((await POST(post({ action: 'warn', targetId: TARGET, reportIds: [R1] }))).status).toBe(403);
    expect(calls).toEqual([]);
  });

  it.each([
    [{ action: 'explode', targetId: TARGET, reportIds: [R1] }],
    [{ action: 'warn', targetId: 'x', reportIds: [R1] }],
    [{ action: 'warn', targetId: TARGET, reportIds: [] }],
    [{ action: 'contact_block', targetId: TARGET, reportIds: [R1] }],
    [{ action: 'contact_block', targetId: TARGET, otherId: TARGET, reportIds: [R1] }],
    [{ action: 'suspend', targetId: TARGET, reportIds: [R1], days: 3 }],
  ])('rejects a bad request %#', async (body) => {
    expect((await POST(post(body))).status).toBe(400);
    expect(calls).toEqual([]);
  });

  it('mutes pings for 7 days by default and marks the reports actioned', async () => {
    results = { moderation_actions: [{ data: { id: ACTION }, error: null }] };
    const res = await POST(post({ action: 'mute_pings', targetId: TARGET, reportIds: [R1, R2] }));
    expect(res.status).toBe(200);
    expect((await res.json()).actionId).toBe(ACTION);
    const row = inserted('moderation_actions')!;
    expect(row).toMatchObject({ target_player_id: TARGET, admin_id: ADMIN, action_type: 'mute_pings', report_ids: [R1, R2], is_active: true });
    const days = (new Date(row.expires_at as string).getTime() - Date.now()) / 86_400_000;
    expect(Math.round(days)).toBe(7);
    expect(updated('user_reports')[0]).toMatchObject({ status: 'actioned' });
    expect(calls).toContainEqual(['user_reports', 'in', ['id', [R1, R2]]]);
  });

  it('keeps one player away from the reporter', async () => {
    results = { moderation_actions: [{ data: { id: ACTION }, error: null }] };
    expect((await POST(post({ action: 'contact_block', targetId: TARGET, otherId: REPORTER, reportIds: [R1] }))).status).toBe(200);
    expect(inserted('moderation_actions')).toMatchObject({ action_type: 'contact_block', other_player_id: REPORTER, expires_at: null });
  });

  it('warns in the player’s language and keeps the notice id so undo can take it back', async () => {
    results = {
      profiles: [{ data: { language: 'he' }, error: null }],
      user_notifications: [{ data: { id: 'n1' }, error: null }],
      moderation_actions: [{ data: { id: ACTION }, error: null }],
    };
    expect((await POST(post({ action: 'warn', targetId: TARGET, reportIds: [R1] }))).status).toBe(200);
    expect(inserted('user_notifications')).toMatchObject({ user_id: TARGET, notification_type: 'system', title: 'הודעה מלקסיקלאש' });
    expect(inserted('moderation_actions')).toMatchObject({ action_type: 'warn', meta: { notification_id: 'n1' } });
  });

  it('a ban also sets the profile flag', async () => {
    results = { moderation_actions: [{ data: { id: ACTION }, error: null }] };
    expect((await POST(post({ action: 'ban', targetId: TARGET, reportIds: [R1] }))).status).toBe(200);
    expect(updated('profiles')[0]).toMatchObject({ is_banned: true });
  });

  it('blocks social features with no report and no end date, and tells the player', async () => {
    results = {
      profiles: [{ data: { language: 'he' }, error: null }],
      user_notifications: [{ data: { id: 'n2' }, error: null }],
      moderation_actions: [{ data: { id: ACTION }, error: null }],
    };
    expect((await POST(post({ action: 'suspend', targetId: TARGET, reportIds: [], days: null }))).status).toBe(200);
    expect(inserted('moderation_actions')).toMatchObject({ action_type: 'suspend', expires_at: null, report_ids: [], meta: { notification_id: 'n2' } });
    const notice = inserted('user_notifications')!;
    expect(notice).toMatchObject({ user_id: TARGET, notification_type: 'system', related_entity_type: 'moderation_suspend' });
    expect(notice.body).toContain('נחסמו');
    expect(updated('user_reports')).toEqual([]);
  });

  it('a timed block tells the player when it ends', async () => {
    results = {
      profiles: [{ data: { language: 'en' }, error: null }],
      user_notifications: [{ data: { id: 'n3' }, error: null }],
      moderation_actions: [{ data: { id: ACTION }, error: null }],
    };
    expect((await POST(post({ action: 'suspend', targetId: TARGET, reportIds: [R1], days: 7 }))).status).toBe(200);
    const year = String(new Date(Date.now() + 7 * 86_400_000).getUTCFullYear());
    expect(inserted('user_notifications')!.body).toContain(year);
  });

  it('takes the notice back when the block itself was not saved', async () => {
    results = {
      profiles: [{ data: { language: 'en' }, error: null }],
      user_notifications: [{ data: { id: 'n4' }, error: null }],
      moderation_actions: [{ data: null, error: { message: 'nope' } }],
    };
    expect((await POST(post({ action: 'suspend', targetId: TARGET, reportIds: [], days: null }))).status).toBe(500);
    expect(calls.some((c) => c[0] === 'user_notifications' && c[1] === 'delete')).toBe(true);
  });

  it('answers 500 with the reason when the write fails, and leaves the reports alone', async () => {
    results = { moderation_actions: [{ data: null, error: { message: 'check violation' } }] };
    const res = await POST(post({ action: 'suspend', targetId: TARGET, reportIds: [R1], days: 30 }));
    expect(res.status).toBe(500);
    expect((await res.json()).error).toContain('check violation');
    expect(updated('user_reports')).toEqual([]);
  });
});

describe('DELETE /api/admin/reports/actions', () => {
  it('turns the action off and reopens its reports when nothing else covers them', async () => {
    results = {
      moderation_actions: [
        { data: { id: ACTION, target_player_id: TARGET, action_type: 'mute_pings', is_active: true, report_ids: [R1], meta: {} }, error: null },
        { data: null, error: null },
        { data: [], error: null },
      ],
    };
    expect((await DELETE(del(ACTION))).status).toBe(200);
    expect(updated('moderation_actions')[0]).toMatchObject({ is_active: false });
    expect(updated('user_reports')[0]).toEqual({ status: 'pending', reviewed_at: null });
  });

  it('undoing a block removes its unread notice', async () => {
    results = {
      moderation_actions: [
        { data: { id: ACTION, target_player_id: TARGET, action_type: 'suspend', is_active: true, report_ids: [], meta: { notification_id: 'n2' } }, error: null },
        { data: null, error: null },
      ],
    };
    expect((await DELETE(del(ACTION))).status).toBe(200);
    expect(calls).toContainEqual(['user_notifications', 'eq', ['id', 'n2']]);
  });

  it('clears the ban flag when no other ban is live', async () => {
    results = {
      moderation_actions: [
        { data: { id: ACTION, target_player_id: TARGET, action_type: 'ban', is_active: true, report_ids: [], meta: {} }, error: null },
        { data: null, error: null },
        { data: [], error: null },
      ],
    };
    expect((await DELETE(del(ACTION))).status).toBe(200);
    expect(updated('profiles')[0]).toMatchObject({ is_banned: false });
  });

  it('404s an unknown action and 400s a bad id', async () => {
    results = { moderation_actions: [{ data: null, error: null }] };
    expect((await DELETE(del(ACTION))).status).toBe(404);
    expect((await DELETE(del('nope'))).status).toBe(400);
  });
});
