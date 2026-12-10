import { beforeEach, describe, expect, it, vi } from 'vitest';

const getAuthedUser = vi.fn();
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: (...a: unknown[]) => getAuthedUser(...a) }));
vi.mock('@/utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), log: vi.fn() } }));
const sendEmail = vi.fn();
vi.mock('@/lib/email/send', () => ({ sendEmail: (...a: unknown[]) => sendEmail(...a) }));
const claimSend = vi.fn();
const releaseSend = vi.fn();
vi.mock('@/lib/education/lifecycleLedger', () => ({
  claimSend: (...a: unknown[]) => claimSend(...a),
  releaseSend: (...a: unknown[]) => releaseSend(...a),
}));
vi.mock('@/lib/email/kit/qrTable', async (orig) => ({ ...(await orig<object>()), buildQrMatrix: async () => [[true]] }));

const db = {
  classroom: { data: { id: 'c1', teacher_id: 't1', name: '9c GR', join_code: 'QX7K2M', language: 'en' }, error: null } as { data: unknown; error: unknown },
  access: { data: [{ email: 'old@school.org', full_name: 'Ada Lovelace', locale: 'he' }], error: null } as { data: unknown; error: unknown },
};
vi.mock('@/utils/supabase/server', () => ({
  createClient: async () => ({
    from: () => {
      const q = { select: () => q, eq: () => q, maybeSingle: async () => db.classroom };
      return q;
    },
  }),
}));
vi.mock('@/lib/email', () => ({
  getSupabaseAdmin: () => ({
    from: () => {
      const q = { select: () => q, eq: () => q, order: () => q, limit: async () => db.access };
      return q;
    },
  }),
}));

import { POST } from '../route';

const CLASS = '11111111-1111-4111-8111-111111111111';
const post = (body: unknown) =>
  POST(new Request('http://x/api/education/class-link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) as never);

beforeEach(() => {
  vi.clearAllMocks();
  getAuthedUser.mockResolvedValue({ id: 't1', email: 'ada@school.org' });
  claimSend.mockResolvedValue(true);
  sendEmail.mockResolvedValue({ ok: true, id: 'e1' });
  db.classroom = { data: { id: CLASS, teacher_id: 't1', name: '9c GR', join_code: 'QX7K2M', language: 'en' }, error: null };
});

describe('POST /api/education/class-link', () => {
  it('Given no session, When asked, Then 401 and nothing sent', async () => {
    getAuthedUser.mockResolvedValue(null);
    expect((await post({ classroomId: CLASS })).status).toBe(401);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('Given a bad class id, When asked, Then 400', async () => {
    expect((await post({ classroomId: 'nope' })).status).toBe(400);
  });

  it('Given someone else\'s class, When asked, Then 403 and nothing sent', async () => {
    db.classroom = { data: { id: CLASS, teacher_id: 'other', name: 'x', join_code: 'AAAAAA' }, error: null };
    expect((await post({ classroomId: CLASS })).status).toBe(403);
    expect(claimSend).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('Given their own class, When asked, Then it claims today\'s send and emails the sign-in address in the page language', async () => {
    const res = await post({ classroomId: CLASS, locale: 'en' });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, sentTo: 'ada@school.org' });
    expect(claimSend.mock.calls[0][1]).toEqual({ userId: 't1', kind: 'class_link', periodKey: expect.stringMatching(new RegExp(`^classroom:${CLASS}:\\d{4}-\\d\\d-\\d\\d$`)) });
    const mail = sendEmail.mock.calls[0][0];
    expect(mail.to).toBe('ada@school.org');
    expect(mail.subject).toBe('Your class link for 9c GR');
    expect(mail.html).toContain('QX7K2M');
    expect(mail.html).toContain('Hi Ada,');
  });

  it('Given it was already sent today, When asked again, Then no second email and the page is told where it went', async () => {
    claimSend.mockResolvedValue(false);
    const res = await post({ classroomId: CLASS });
    expect(await res.json()).toEqual({ ok: true, already: true, sentTo: 'ada@school.org' });
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('Given the email provider fails, When asked, Then 502 and today\'s send is released for a retry', async () => {
    sendEmail.mockResolvedValue({ ok: false, error: 'down' });
    expect((await post({ classroomId: CLASS })).status).toBe(502);
    expect(releaseSend).toHaveBeenCalledTimes(1);
  });

  it('Given a session with no email, When asked, Then the address from the teacher sign-up is used', async () => {
    getAuthedUser.mockResolvedValue({ id: 't1' });
    await post({ classroomId: CLASS });
    expect(sendEmail.mock.calls[0][0].to).toBe('old@school.org');
  });
});
