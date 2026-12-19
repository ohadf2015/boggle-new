import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendClassLinkEmail = vi.fn();
vi.mock('../classLinkSend', () => ({ sendClassLinkEmail: (...a: unknown[]) => sendClassLinkEmail(...a) }));
const captured: Array<{ properties: Record<string, unknown> }> = [];
vi.mock('@/backend/utils/educationTelemetry', () => ({ captureEduServerEvents: (e: typeof captured) => captured.push(...e) }));
const tables: Record<string, unknown[]> = {};
vi.mock('../pro/fetchAll', () => ({ fetchInChunks: async (_sb: unknown, table: string) => ({ data: tables[table] ?? [], error: null }) }));

import { missedClasses, retryMissedClassLinks } from '../classLinkRetry';

const NOW = Date.parse('2026-12-19T00:25:00Z');
const at = (minsAgo: number) => new Date(NOW - minsAgo * 60_000).toISOString();
const room = (id: string, teacher: string, minsAgo: number) => ({ id, teacher_id: teacher, name: id, join_code: 'QX7K2M', language: 'en', created_at: at(minsAgo) });

describe('missedClasses', () => {
  it('Given a class made while sending was refused, When the retry runs, Then it is picked up', () => {
    const c = room('c1', 't1', 400);
    expect(missedClasses([c], [c], [], new Set(), NOW)).toEqual([c]);
  });

  it('Given a class already sent to, a test teacher, a class made minutes ago or 3 days ago, or a 4th class, Then none is picked up', () => {
    const sent = room('c1', 't1', 400);
    const test = room('c2', 't2', 400);
    const fresh = room('c3', 't3', 5);
    const old = room('c4', 't4', 3 * 24 * 60);
    const fourth = room('c5', 't5', 400);
    const earlier = [1, 2, 3].map((n) => ({ id: `p${n}`, teacher_id: 't5', created_at: at(5000 + n) }));
    expect(missedClasses(
      [sent, test, fresh, old, fourth],
      [sent, test, fresh, old, fourth, ...earlier],
      [{ user_id: 't1', kind: 'class_link_auto', period_key: 'classroom:c1' }],
      new Set(['t2']),
      NOW,
    )).toEqual([]);
  });
});

describe('retryMissedClassLinks', () => {
  const admin = {
    from: () => {
      const q = { select: () => q, gte: () => q, order: () => q, limit: async () => ({ data: tables.recent, error: null }) };
      return q;
    },
    auth: { admin: { getUserById: async () => ({ data: { user: { email: 'ada@school.org' } } }) } },
  } as never;

  beforeEach(() => {
    vi.clearAllMocks();
    captured.length = 0;
    const a = room('c1', 't1', 400);
    const b = room('c2', 't2', 300);
    tables.recent = [a, b];
    tables.classrooms = [a, b];
    tables.profiles = [];
    tables.teacher_lifecycle_sends = [];
  });

  it('Given two missed classes, When sending works, Then both go out to the sign-in address and are logged as retries', async () => {
    sendClassLinkEmail.mockResolvedValue({ result: 'sent', sentTo: 'ada@school.org' });
    expect(await retryMissedClassLinks(admin, new Date(NOW))).toEqual({ missed: 2, results: { sent: 2 } });
    expect(sendClassLinkEmail.mock.calls[0][0]).toMatchObject({ trigger: 'auto', user: { id: 't1', email: 'ada@school.org' }, room: { id: 'c1' } });
    expect(captured.map((e) => e.properties)).toEqual([
      { classroom_id: 'c1', source: 'class_created_retry', result: 'sent' },
      { classroom_id: 'c2', source: 'class_created_retry', result: 'sent' },
    ]);
  });

  it('Given the provider still refuses, When the first send fails, Then the run stops and waits for the next hour', async () => {
    sendClassLinkEmail.mockResolvedValue({ result: 'send_failed' });
    expect(await retryMissedClassLinks(admin, new Date(NOW))).toEqual({ missed: 2, results: { send_failed: 1 } });
    expect(sendClassLinkEmail).toHaveBeenCalledTimes(1);
  });
});
