import { beforeEach, describe, expect, it, vi } from 'vitest';

const pay = vi.hoisted(() => vi.fn(async (due: { amount: number }, send: (xp: number) => Promise<unknown>) => send(due.amount)));
vi.mock('@/lib/economy/dailyXp', () => ({ payDailyXp: pay }));

import { awardLessonXp } from '../lessonXp';

const round = { studentId: 's1', lessonId: 'l1', xp: 120, started: false };

function service(rows: { lesson?: Record<string, unknown>; memberships?: unknown[]; assignments?: unknown[] } = {}) {
  const rpc = vi.fn(async () => ({ data: null, error: null as unknown }));
  const from = vi.fn((table: string) => {
    const list = table === 'classroom_memberships' ? rows.memberships : rows.assignments;
    const one = { data: rows.lesson ?? null, error: null };
    const b: Record<string, unknown> = { maybeSingle: async () => one, single: async () => one };
    for (const m of ['select', 'eq', 'in', 'limit']) b[m] = () => b;
    b.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: list ?? [], error: null }).then(ok);
    return b;
  });
  return { admin: { rpc, from } as never, rpc, from };
}

describe('awardLessonXp', () => {
  beforeEach(() => { pay.mockClear(); });

  it.each([
    ['a public lesson', { lesson: { is_public: true, teacher_id: 't' } }],
    ['their own lesson', { lesson: { teacher_id: 's1' } }],
    ['a lesson of their class', { lesson: { teacher_id: 't', classroom_id: 'c1' }, memberships: [{ classroom_id: 'c1' }] }],
    ['a lesson assigned to their class', { lesson: { teacher_id: 't', classroom_id: 'c9' }, memberships: [{ classroom_id: 'c1' }], assignments: [{ lesson_id: 'l1' }] }],
  ])('records a round on %s', async (_name, rows) => {
    const { admin, rpc } = service(rows);
    expect(await awardLessonXp(admin, round)).toEqual({ error: null });
    expect(rpc).toHaveBeenCalledWith('award_education_xp', { p_student_id: 's1', p_xp_amount: 120, p_lesson_id: 'l1' });
  });

  it('asks nothing more about a lesson already started', async () => {
    const { admin, rpc, from } = service();
    await awardLessonXp(admin, { ...round, started: true });
    expect(from).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it('records nothing on a lesson the student cannot open', async () => {
    const { admin, rpc } = service({ lesson: { teacher_id: 't', classroom_id: 'c9' } });
    expect(await awardLessonXp(admin, round)).toEqual({ error: null });
    expect(rpc).not.toHaveBeenCalled();
    expect(pay).not.toHaveBeenCalled();
  });

  it('pays when the lesson cannot be read', async () => {
    const { admin, rpc, from } = service();
    from.mockImplementationOnce(() => {
      const b: Record<string, unknown> = { maybeSingle: async () => ({ data: null, error: { message: 'timeout' } }) };
      for (const m of ['select', 'eq']) b[m] = () => b;
      return b;
    });
    await awardLessonXp(admin, round);
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it('still counts the session once the day is full', async () => {
    pay.mockImplementationOnce(async (_due, send) => send(0));
    const { admin, rpc } = service();
    await awardLessonXp(admin, { ...round, started: true });
    expect(rpc).toHaveBeenCalledWith('award_education_xp', expect.objectContaining({ p_xp_amount: 0 }));
  });

  it('reports a failed write and a missing service client', async () => {
    const { admin, rpc } = service();
    rpc.mockResolvedValueOnce({ data: null, error: { message: 'down' } });
    expect((await awardLessonXp(admin, { ...round, started: true })).error).toEqual({ message: 'down' });
    expect((await awardLessonXp(null, round)).error).toBeInstanceOf(Error);
  });
});
