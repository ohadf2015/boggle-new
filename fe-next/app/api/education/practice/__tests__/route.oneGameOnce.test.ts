import { beforeEach, describe, expect, it, vi } from 'vitest';

const USER = '550e8400-e29b-41d4-a716-446655440002';
const SESSION = '550e8400-e29b-41d4-a716-446655440001';

const row = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
const paid = vi.hoisted(() => ({ lesson: vi.fn(async () => ({ error: null })), profile: vi.fn(async () => null) }));

/** One stored session; a write with is('completed_at', null) matches only an unfinished one. */
function table(name: string) {
  let patch: Record<string, unknown> | null = null;
  let onlyUnfinished = false;
  const b: Record<string, unknown> = {
    update: (p: Record<string, unknown>) => { patch = p; return b; },
    is: (column: string) => { onlyUnfinished = column === 'completed_at'; return b; },
    single: async () => {
      if (name !== 'practice_sessions') return { data: null, error: null };
      if (!patch) return { data: { ...row.current }, error: null };
      if (onlyUnfinished && row.current.completed_at) return { data: null, error: { code: 'PGRST116' } };
      Object.assign(row.current, patch);
      return { data: { ...row.current }, error: null };
    },
    then: (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok),
  };
  for (const m of ['select', 'eq', 'in', 'order', 'limit']) b[m] = () => b;
  return b;
}

vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: { id: USER } }, error: null }) }, from: table }),
}));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => null }));
vi.mock('@/lib/apiRateLimit', () => ({ checkApiRateLimit: () => ({ success: true }) }));
vi.mock('@/lib/education/lessonXp', () => ({ awardLessonXp: paid.lesson }));
vi.mock('@/lib/economy/dailyXp', () => ({ grantDailyXp: paid.profile }));
vi.mock('@/lib/education/practiceXpLimits', async (original) => ({
  ...(await original<typeof import('@/lib/education/practiceXpLimits')>()),
  readPracticeXpLimits: async () => ({ deckSize: 20, xpLast24h: 0, questsLast24h: 0 }),
}));

import { NextRequest } from 'next/server';
import { PATCH } from '../route';

const finish = () => PATCH(new NextRequest('http://localhost/api/education/practice', {
  method: 'PATCH',
  body: JSON.stringify({ sessionId: SESSION, cardsReviewed: 10, cardsCorrect: 8, completed: true }),
}));

describe('finishing one practice game', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    row.current = { id: SESSION, student_id: USER, lesson_id: 'l1', completed_at: null, practice_type: 'flashcard', mode: null };
  });

  it('pays once for two requests at the same moment and answers both', async () => {
    const answers = await Promise.all([finish(), finish()]);
    expect(answers.map((r) => r.status)).toEqual([200, 200]);
    for (const answer of answers) {
      expect((await answer.json()).session).toMatchObject({ id: SESSION, completed_at: expect.any(String) });
    }
    expect(paid.lesson).toHaveBeenCalledTimes(1);
    expect(paid.profile).toHaveBeenCalledTimes(1);
  });

  it('pays once for a repeat after the first', async () => {
    await finish();
    expect((await finish()).status).toBe(200);
    expect(paid.profile).toHaveBeenCalledTimes(1);
  });
});
