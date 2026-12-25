/**
 * Teacher Pro can't be bought in the Android app, so a teacher who signs up there starts on
 * the free plan. Signing up on the website still means the card trial.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({
  role: 'student' as string,
  status: null as null | 'pending' | 'approved' | 'declined',
  keepers: new Set<string>(),
  keeperFails: false,
}));
const sendEmail = vi.hoisted(() => vi.fn(async (_a: { to: string; subject: string; html: string }) => ({ ok: true })));
const capture = vi.hoisted(() => vi.fn());

vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: vi.fn(async () => true) }));
vi.mock('@/lib/email/send', () => ({ sendEmail }));
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture }) }));

const USER = { id: 'user-1', email: 'jane@school.edu', email_confirmed_at: '2026-01-01T00:00:00Z', user_metadata: {} };
const requestRow = () => ({ id: 'r1', status: db.status, trial_expires_at: null, created_at: '2026-12-25T10:00:00Z', reviewed_at: null, reviewed_by: null });

vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: USER }, error: null }) },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: { display_name: 'Jane', user_role: db.role }, error: null }),
          order: () => {
            const res = Promise.resolve({ data: db.status ? [requestRow()] : [], error: null });
            return Object.assign(res, { order: () => res });
          },
          gte: async () => ({ data: [], count: 0, error: null }),
        }),
      }),
      insert: () => ({
        select: () => ({
          single: async () => {
            db.status = 'pending';
            return { data: { id: 'r1' }, error: null };
          },
        }),
      }),
    }),
  }),
}));

vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      upsert: async (row: { user_id: string }) => {
        if (db.keeperFails) return { error: { message: 'down' } };
        if (table === 'teacher_free_plan_keepers') db.keepers.add(row.user_id);
        return { error: null };
      },
      update: (values: { status?: 'approved'; user_role?: string }) => ({
        eq: () => ({
          select: async () => {
            db.role = values.user_role ?? db.role;
            return { data: [{ id: 'user-1' }], error: null };
          },
          eq: () => ({
            select: async () => {
              db.status = values.status ?? db.status;
              return { data: [{ id: 'r1' }], error: null };
            },
          }),
        }),
      }),
    }),
  }),
}));

import { POST } from '../route';

const APP_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36 LexiClashApp/1';
const CHROME_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36';

const press = (userAgent: string, body: Record<string, unknown> = {}) =>
  POST(
    new Request('http://test/api/education/access-request', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'user-agent': userAgent },
      body: JSON.stringify({ locale: 'en', use_case: 'Weekly vocab games with my class', ...body }),
    }),
  );
const teacherEmail = () => sendEmail.mock.calls.map(([mail]) => mail).find((mail) => mail.to === USER.email);
const startsFree = () => capture.mock.calls.map(([e]) => e).find((e) => e.event === 'edu_access_completed_to_class')?.properties.starts_free;

describe('POST /api/education/access-request: where the teacher signs up', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    db.role = 'student';
    db.status = null;
    db.keepers.clear();
    db.keeperFails = false;
  });

  it('starts an app teacher on the free plan, and the email does not ask for a card', async () => {
    const res = await press(APP_UA);
    expect(res.status).toBe(200);
    expect(db.role).toBe('teacher');
    expect([...db.keepers]).toEqual(['user-1']);
    expect(teacherEmail()?.subject).toBe('Your LexiClash teacher access is live');
    expect(teacherEmail()?.html).not.toContain('add a card');
    expect(startsFree()).toBe(true);
  });

  it('leaves a website teacher at the card trial, on a phone browser too', async () => {
    const res = await press(CHROME_UA);
    expect(res.status).toBe(200);
    expect(db.role).toBe('teacher');
    expect(db.keepers.size).toBe(0);
    expect(teacherEmail()?.html).toContain('add a card');
    expect(startsFree()).toBe(false);
  });

  it('ignores a claim in the request body: only the app itself counts', async () => {
    await press(CHROME_UA, { native: true, platform: 'android', user_agent: APP_UA });
    expect(db.keepers.size).toBe(0);
  });

  it('gives nothing to a website teacher who opens the app later', async () => {
    await press(CHROME_UA);
    const again = await press(APP_UA);
    expect(await again.json()).toMatchObject({ alreadyApproved: true });
    expect(db.keepers.size).toBe(0);
  });

  it('gives nothing to a teacher who was declined', async () => {
    db.status = 'declined';
    expect((await press(APP_UA)).status).toBe(403);
    expect(db.keepers.size).toBe(0);
  });

  it('keeps the request pending when the free plan could not be saved, and the next press finishes it', async () => {
    db.keeperFails = true;
    const res = await press(APP_UA);
    expect(res.status).toBe(202);
    expect(db.role).toBe('student');
    expect(db.status).toBe('pending');
    db.keeperFails = false;
    expect((await press(APP_UA)).status).toBe(200);
    expect(db.role).toBe('teacher');
    expect(db.keepers.size).toBe(1);
  });
});
