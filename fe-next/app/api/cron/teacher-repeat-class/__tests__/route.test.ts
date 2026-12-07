// @ts-nocheck
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/server', () => ({
  NextRequest: vi.fn(),
  NextResponse: {
    json: (data: unknown, init?: { status?: number }) => ({ json: async () => data, status: init?.status ?? 200 }),
  },
}));

type Row = Record<string, unknown>;

const h = vi.hoisted(() => ({
  sendEmailSpy: vi.fn(async () => ({ ok: true })),
  tables: {} as Record<string, Row[]>,
  roundsError: null as { message: string } | null,
  roundFilters: [] as Array<[string, string, unknown]>,
  claimed: new Set<string>(),
  released: [] as string[],
  heartbeats: [] as string[],
}));

function roundsQuery() {
  const filters: Array<[string, string, unknown]> = [];
  const q = {
    select: () => q,
    gte: (col: string, val: unknown) => (filters.push(['gte', col, val]), q),
    order: () => q,
    limit: () => q,
    then: (resolve, reject) => {
      h.roundFilters = filters;
      if (h.roundsError) return Promise.resolve({ data: null, error: h.roundsError }).then(resolve, reject);
      const rows = (h.tables.classroom_rounds ?? []).filter((r) =>
        filters.every(([, col, val]) => (typeof val === 'number' ? Number(r[col]) >= val : String(r[col]) >= String(val))),
      );
      return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
    },
  };
  return q;
}

function chainFor(name: string) {
  if (name === 'classroom_rounds') return roundsQuery();
  const rows = () => {
    const all = h.tables[name] ?? [];
    if (name === 'teacher_lifecycle_sends') {
      return { data: [...all, ...[...h.claimed].map((k) => { const [user_id, kind, period_key] = k.split('|'); return { user_id, kind, period_key, sent_at: new Date().toISOString() }; })], error: null };
    }
    return { data: all, error: null };
  };
  const chain: Record<string, unknown> = {};
  const self = () => chain;
  for (const m of ['select', 'in', 'eq', 'gte', 'not', 'order', 'limit', 'contains']) chain[m] = self;
  chain.range = async () => rows();
  chain.then = (resolve, reject) => Promise.resolve(rows()).then(resolve, reject);
  chain.update = () => ({ eq: async () => ({ error: null }) });
  chain.upsert = (values: Row) => {
    if (name === 'cron_heartbeats') h.heartbeats.push(values.job as string);
    const key = `${values.user_id}|${values.kind}|${values.period_key}`;
    const fresh = name === 'teacher_lifecycle_sends' && !h.claimed.has(key);
    if (fresh) h.claimed.add(key);
    const result = name === 'teacher_lifecycle_sends' ? { data: fresh ? [{ user_id: values.user_id }] : [], error: null } : { data: [values], error: null };
    return { select: async () => result, then: (resolve, reject) => Promise.resolve(result).then(resolve, reject) };
  };
  chain.delete = () => {
    const where: Row = {};
    const del = {
      eq: (col: string, val: unknown) => ((where[col] = val), del),
      then: (resolve, reject) => {
        h.claimed.delete(`${where.user_id}|${where.kind}|${where.period_key}`);
        h.released.push(String(where.period_key));
        return Promise.resolve({ error: null }).then(resolve, reject);
      },
    };
    return del;
  };
  return chain;
}

vi.mock('@/lib/email/send', () => ({ sendEmail: (...args: unknown[]) => h.sendEmailSpy(...args) }));
vi.mock('@/lib/email', async (importOriginal) => ({
  ...(await importOriginal()),
  getSupabaseAdmin: () => ({ from: (name: string) => chainFor(name) }),
}));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/backend/redis/locking', () => ({
  withCronLock: async (_n: string, _ms: number, fn: () => Promise<unknown>) => ({ status: 'ran', result: await fn() }),
}));
vi.mock('@/utils/logger', () => ({ default: { log: vi.fn(), error: vi.fn(), debug: vi.fn(), warn: vi.fn() } }));

import { POST } from '../route';

const SECRET = 'test-secret-repeat';
const NOW = new Date('2026-12-11T10:00:00.000Z');
const WEEK = 7 * 24 * 3_600_000;
const LAST = new Date(NOW.getTime() - WEEK + 50 * 60_000).toISOString(); // last Friday 10:50
const TOKEN = 'f'.repeat(64);

function makeRequest(authorization = `Bearer ${SECRET}`) {
  const headers: Record<string, string> = authorization ? { authorization } : {};
  return { headers: { get: (n: string) => headers[n.toLowerCase()] ?? null }, nextUrl: { searchParams: new URLSearchParams('') } } as never;
}

function seed() {
  h.tables = {
    classroom_rounds: [
      { classroom_id: 'c1', teacher_id: 'u1', started_at: LAST, player_count: 12, game_mode: 'vocab-quiz' },
      { classroom_id: 'c1', teacher_id: 'u1', started_at: new Date(Date.parse(LAST) + 15 * 60_000).toISOString(), player_count: 14, game_mode: 'vocab-quiz' },
    ],
    classrooms: [{ id: 'c1', teacher_id: 'u1', name: '9c GR', join_code: 'QX7K2M' }],
    teacher_access_requests: [{ id: 'a1', user_id: 'u1', email: 'ada@school.edu', full_name: 'Ada L', locale: 'de', status: 'approved' }],
    profiles: [{ id: 'u1', is_test_account: false, daily_email_subscribed: null, email_unsubscribe_token: TOKEN }],
    teacher_lesson_plans: [],
    teacher_lifecycle_sends: [],
    cron_heartbeats: [],
  };
}

describe('/api/cron/teacher-repeat-class', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    process.env.CRON_SECRET = SECRET;
    h.sendEmailSpy.mockReset();
    h.sendEmailSpy.mockResolvedValue({ ok: true });
    h.roundsError = null;
    h.claimed = new Set();
    h.released = [];
    h.heartbeats = [];
    seed();
  });

  it('Given no cron secret, When called, Then 401 and nothing is sent', async () => {
    const res = await POST(makeRequest(''));
    expect(res.status).toBe(401);
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });

  it('Given a class played last Friday at 10:50, When the cron runs Friday 10:00, Then one reminder goes out with the code and a one-tap start link', async () => {
    const res = await POST(makeRequest());
    expect(await res.json()).toMatchObject({ due: 1, sent: 1, failed: 0 });
    const mail = h.sendEmailSpy.mock.calls[0][0];
    expect(mail.to).toBe('ada@school.edu');
    expect(mail.subject).toContain('9c GR');
    expect(mail.html.replace(/<[^>]+>/g, '')).toContain('QX7K2M');
    expect(mail.html).toContain('classroomId=c1&amp;mode=vocab-quiz');
    expect(mail.html).toContain('utm_campaign=repeat_class');
    expect(mail.headers['List-Unsubscribe']).toContain(TOKEN);
    expect(h.claimed.has('u1|repeat_class|c1:2026-12-11')).toBe(true);
    expect(h.heartbeats).toContain('teacher-repeat-class');
  });

  it('Given the query, When the cron reads rounds, Then it asks only for real classes in the last 15 days', async () => {
    await POST(makeRequest());
    expect(h.roundFilters).toEqual(
      expect.arrayContaining([
        ['gte', 'started_at', '2026-11-26T10:00:00.000Z'],
        ['gte', 'player_count', 2],
      ]),
    );
  });

  it('Given it already went out, When the cron runs again 15 minutes later, Then no second email', async () => {
    await POST(makeRequest());
    vi.setSystemTime(new Date(NOW.getTime() + 15 * 60_000));
    await POST(makeRequest());
    expect(h.sendEmailSpy).toHaveBeenCalledTimes(1);
  });

  it('Given the teacher booked a lesson near that time, When the cron runs, Then the booked-lesson email covers it', async () => {
    h.tables.teacher_lesson_plans = [{ classroom_id: 'c1', lesson_at: new Date(NOW.getTime() + 60 * 60_000).toISOString() }];
    expect(await (await POST(makeRequest())).json()).toMatchObject({ sent: 0, skips: { booked: 1 } });
  });

  it('Given a test account, When the cron runs, Then nothing is sent', async () => {
    h.tables.profiles[0].is_test_account = true;
    expect(await (await POST(makeRequest())).json()).toMatchObject({ sent: 0, skips: { test: 1 } });
  });

  it('Given the teacher unsubscribed, When the cron runs, Then nothing is sent', async () => {
    h.tables.profiles[0].daily_email_subscribed = false;
    expect(await (await POST(makeRequest())).json()).toMatchObject({ sent: 0, skips: { unsubscribed: 1 } });
  });

  it('Given two classes due for one teacher, When the cron runs, Then only the soonest is emailed', async () => {
    h.tables.classroom_rounds.push({ classroom_id: 'c2', teacher_id: 'u1', started_at: new Date(NOW.getTime() - WEEK + 70 * 60_000).toISOString(), player_count: 8, game_mode: 'classic' });
    h.tables.classrooms.push({ id: 'c2', teacher_id: 'u1', name: '10abc', join_code: 'ZZZZZZ' });
    expect(await (await POST(makeRequest())).json()).toMatchObject({ due: 2, sent: 1 });
    expect(h.sendEmailSpy.mock.calls[0][0].subject).toContain('9c GR');
  });

  it('Given the teacher got one this morning, When another class comes due, Then they are not emailed twice in a day', async () => {
    h.tables.teacher_lifecycle_sends = [{ user_id: 'u1', kind: 'repeat_class', period_key: 'c9:2026-12-11', sent_at: new Date(NOW.getTime() - 3 * 3_600_000).toISOString() }];
    expect(await (await POST(makeRequest())).json()).toMatchObject({ sent: 0, skips: { recent: 1 } });
  });

  it('Given the provider rejects the send, When the cron runs, Then the claim is released for the next run', async () => {
    h.sendEmailSpy.mockResolvedValue({ ok: false, error: 'rate limited' });
    expect(await (await POST(makeRequest())).json()).toMatchObject({ sent: 0, failed: 1 });
    expect(h.released).toEqual(['c1:2026-12-11']);
  });

  it('Given no class due, When the cron runs, Then it only writes the heartbeat', async () => {
    h.tables.classroom_rounds = [];
    expect(await (await POST(makeRequest())).json()).toMatchObject({ due: 0, sent: 0 });
    expect(h.heartbeats).toContain('teacher-repeat-class');
  });

  it('Given the rounds read fails, When the cron runs, Then 500 and nothing is sent', async () => {
    h.roundsError = { message: 'boom' };
    const res = await POST(makeRequest());
    expect(res.status).toBe(500);
    expect(h.sendEmailSpy).not.toHaveBeenCalled();
  });
});
