import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkTeacherSubscription } from '../subscriptions';
import { createAdminClient } from '@/utils/supabase/admin';

vi.mock('@/utils/supabase/server', () => ({ createClient: vi.fn() }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: vi.fn() }));

const answering = (result: { data: unknown; error: unknown }) =>
  ({ from: () => ({ select: () => ({ eq: () => ({ single: async () => result }) }) }) }) as never;

describe('checkTeacherSubscription — a failed read is not "never subscribed"', () => {
  beforeEach(() => vi.mocked(createAdminClient).mockReset());

  it('flags lookup_failed when the database errors', async () => {
    vi.mocked(createAdminClient).mockReturnValue(answering({ data: null, error: { code: '57014', message: 'statement timeout' } }));
    const sub = await checkTeacherSubscription('t1');
    expect(sub.has_pro).toBe(false);
    expect(sub.lookup_failed).toBe(true);
  });

  it('a teacher with no row is plain free, not a failed read', async () => {
    vi.mocked(createAdminClient).mockReturnValue(answering({ data: null, error: { code: 'PGRST116', message: 'no rows' } }));
    const sub = await checkTeacherSubscription('t1');
    expect(sub.lookup_failed).toBeFalsy();
  });
});
