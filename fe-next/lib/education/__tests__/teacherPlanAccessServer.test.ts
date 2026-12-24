import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  pro: false as boolean | null,
  keeper: { data: null as null | { ends_at: string | null }, error: null as null | { message: string } },
  profile: { data: { is_admin: false } as null | { is_admin: boolean }, error: null as null | { message: string } },
  noDb: false,
}));

vi.mock('../accessTrialServer', () => ({ teacherHasProAccess: async () => h.pro }));
vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), log: vi.fn() } }));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => h.noDb ? null : ({
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (table === 'profiles' ? h.profile : h.keeper) }) }),
    }),
  }),
}));

import { freePlanKeepers, teacherPlanAccess } from '../teacherPlanAccessServer';

describe('teacherPlanAccess', () => {
  beforeEach(() => {
    h.pro = false;
    h.keeper = { data: null, error: null };
    h.profile = { data: { is_admin: false }, error: null };
    h.noDb = false;
  });

  it('needs a card with no plan and no kept free plan', async () => {
    expect(await teacherPlanAccess('t1', { has_pro: false })).toBe('needs_card');
  });

  it('keeps the free plan while the row is live', async () => {
    h.keeper = { data: { ends_at: null }, error: null };
    expect(await teacherPlanAccess('t1', { has_pro: false })).toBe('kept_free');
    h.keeper = { data: { ends_at: '2020-01-01T00:00:00Z' }, error: null };
    expect(await teacherPlanAccess('t1', { has_pro: false })).toBe('needs_card');
  });

  it('answers unknown, so the teacher is let through, when the table is missing or there is no database', async () => {
    h.keeper = { data: null, error: { message: 'relation "teacher_free_plan_keepers" does not exist' } };
    expect(await teacherPlanAccess('t1', { has_pro: false })).toBeNull();
    h.noDb = true;
    expect(await teacherPlanAccess('t1', { has_pro: false })).toBeNull();
  });
});

describe('freePlanKeepers', () => {
  const db = (result: unknown) => ({ from: () => ({ select: () => ({ in: async () => result }) }) }) as never;
  it('lists the live rows and says null when it could not read', async () => {
    const rows = [{ user_id: 'a', ends_at: null }, { user_id: 'b', ends_at: '2020-01-01T00:00:00Z' }];
    expect(await freePlanKeepers(db({ data: rows, error: null }), ['a', 'b', 'c'])).toEqual(new Set(['a']));
    expect(await freePlanKeepers(db({ data: null, error: { message: 'down' } }), ['a'])).toBeNull();
    expect(await freePlanKeepers(db(null), [])).toEqual(new Set());
  });
});
