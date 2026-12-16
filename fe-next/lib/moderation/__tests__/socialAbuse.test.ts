import { describe, it, expect, vi, beforeEach } from 'vitest';

const notifyAdmins = vi.hoisted(() => vi.fn(async () => true));
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins }));
vi.mock('@/backend/utils/logger', () => ({ default: { warn: vi.fn(), error: vi.fn(), info: vi.fn() } }));

import { ABUSE_RULES, flagSocialAbuse } from '../socialAbuse';

const USER = '33333333-3333-4333-8333-333333333333';
const NOW = new Date('2026-12-16T13:43:00Z');

function db({ count = 0, countError = null as { message: string } | null, actions = [] as unknown[] } = {}) {
  const calls: Array<[string, string, unknown[]]> = [];
  const from = (table: string) => {
    const c: Record<string, unknown> = {};
    for (const m of ['select', 'eq', 'in', 'gte']) c[m] = (...a: unknown[]) => { calls.push([table, m, a]); return c; };
    const result =
      table === 'moderation_actions' ? { data: actions, error: null }
      : table === 'profiles' ? { data: { display_name: 'Dana', username: 'dana1' }, error: null }
      : { count, error: countError };
    c.maybeSingle = async () => result;
    c.then = (ok: (v: unknown) => unknown, no: (e: unknown) => unknown) => Promise.resolve(result).then(ok, no);
    return c;
  };
  return { calls, client: { from } as never };
}

describe('flagSocialAbuse', () => {
  beforeEach(() => notifyAdmins.mockClear());

  it('GIVEN a burst of friend requests WHEN the limit is reached THEN admins get one high alert per player and day', async () => {
    const { client, calls } = db({ count: ABUSE_RULES.friend_requests.limit });
    expect(await flagSocialAbuse(client, USER, 'friend_requests', NOW)).toBe(true);
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({
      kind: 'social_abuse',
      severity: 'high',
      link: `/admin/players/${USER}`,
      dedupeKey: `social_abuse:friend_requests:${USER}:2026-12-16`,
    }));
    expect(calls).toContainEqual(['friends', 'gte', ['created_at', '2026-12-16T13:33:00.000Z']]);
  });

  it('GIVEN one reporter filing many reports THEN the reporter is flagged', async () => {
    const { client, calls } = db({ count: ABUSE_RULES.reports.limit });
    expect(await flagSocialAbuse(client, USER, 'reports', NOW)).toBe(true);
    expect(calls).toContainEqual(['user_reports', 'eq', ['reporter_id', USER]]);
  });

  it('GIVEN ordinary use THEN nobody is told', async () => {
    expect(await flagSocialAbuse(db({ count: 4 }).client, USER, 'friend_requests', NOW)).toBe(false);
    expect(await flagSocialAbuse(db({ count: 1 }).client, USER, 'reports', NOW)).toBe(false);
    expect(notifyAdmins).not.toHaveBeenCalled();
  });

  it('GIVEN the player is already blocked THEN there is nothing new to tell', async () => {
    const actions = [{ action_type: 'suspend', expires_at: null, other_player_id: null }];
    expect(await flagSocialAbuse(db({ count: 50, actions }).client, USER, 'reports', NOW)).toBe(false);
    expect(notifyAdmins).not.toHaveBeenCalled();
  });

  it('never throws when the lookup fails', async () => {
    expect(await flagSocialAbuse(db({ countError: { message: 'down' } }).client, USER, 'reports', NOW)).toBe(false);
    expect(await flagSocialAbuse(null, USER, 'reports', NOW)).toBe(false);
  });
});
