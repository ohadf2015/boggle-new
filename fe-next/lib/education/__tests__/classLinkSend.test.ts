import { beforeEach, describe, expect, it, vi } from 'vitest';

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

import { sendClassLinkEmail } from '../classLinkSend';

const access = { data: [{ email: 'old@school.org', full_name: 'Ada Lovelace', locale: 'he' }], error: null };
const admin = {
  from: () => {
    const q = { select: () => q, eq: () => q, order: () => q, limit: async () => access };
    return q;
  },
} as never;
const ROOM = { id: 'c1', name: '9c GR', join_code: 'QX7K2M', language: 'en' };
const USER = { id: 't1', email: 'ada@school.org' };
const NOW = new Date('2026-12-14T10:00:00Z');

beforeEach(() => {
  vi.clearAllMocks();
  claimSend.mockResolvedValue(true);
  sendEmail.mockResolvedValue({ ok: true, id: 'e1' });
});

describe('sendClassLinkEmail', () => {
  it('Given a new class, When sent automatically, Then it claims the once-per-class auto send and today\'s send, and mails with the made-a-class footnote', async () => {
    const out = await sendClassLinkEmail({ admin, user: USER, room: ROOM, locale: 'en', trigger: 'auto', now: NOW });
    expect(out).toEqual({ result: 'sent', sentTo: 'ada@school.org' });
    expect(claimSend.mock.calls.map((c) => c[1])).toEqual([
      { userId: 't1', kind: 'class_link_auto', periodKey: 'classroom:c1' },
      { userId: 't1', kind: 'class_link', periodKey: 'classroom:c1:2026-12-14' },
    ]);
    const mail = sendEmail.mock.calls[0][0];
    expect(mail.subject).toBe('Your class link for 9c GR');
    expect(mail.html).toContain('you just made a class on LexiClash');
    expect(mail.html).toContain('src=auto');
  });

  it('Given the auto send already went for this class, When sent automatically again, Then nothing is mailed', async () => {
    claimSend.mockResolvedValueOnce(false);
    expect(await sendClassLinkEmail({ admin, user: USER, room: ROOM, trigger: 'auto', now: NOW })).toEqual({ result: 'already', sentTo: 'ada@school.org' });
    expect(claimSend).toHaveBeenCalledTimes(1);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('Given the auto email went today, When the teacher taps the button, Then the tap is told it already went and nothing is mailed', async () => {
    claimSend.mockResolvedValue(false);
    expect(await sendClassLinkEmail({ admin, user: USER, room: ROOM, trigger: 'tap', now: NOW })).toEqual({ result: 'already', sentTo: 'ada@school.org' });
    expect(claimSend.mock.calls[0][1].kind).toBe('class_link');
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it('Given a tap, When sent, Then the tapped footnote and clean teacher links are used', async () => {
    await sendClassLinkEmail({ admin, user: USER, room: ROOM, locale: 'en', trigger: 'tap', now: NOW });
    const html = sendEmail.mock.calls[0][0].html as string;
    expect(html).toContain('you asked for your class link');
    expect(html).not.toContain('src=auto');
  });

  it('Given the provider fails on an auto send, When sent, Then both claims are released', async () => {
    sendEmail.mockResolvedValue({ ok: false, error: 'down' });
    expect((await sendClassLinkEmail({ admin, user: USER, room: ROOM, trigger: 'auto', now: NOW })).result).toBe('send_failed');
    expect(releaseSend.mock.calls.map((c) => c[1].kind)).toEqual(['class_link', 'class_link_auto']);
  });

  it('Given no page locale, When sent, Then the teacher sign-up language is used', async () => {
    await sendClassLinkEmail({ admin, user: USER, room: ROOM, trigger: 'auto', now: NOW });
    expect(sendEmail.mock.calls[0][0].subject).toBe('הקישור לכיתה 9c GR');
  });

  it('Given a class with no code yet, When sent, Then nothing is claimed or mailed', async () => {
    expect((await sendClassLinkEmail({ admin, user: USER, room: { ...ROOM, join_code: null }, trigger: 'auto', now: NOW })).result).toBe('no_code');
    expect(claimSend).not.toHaveBeenCalled();
  });

  it('Given the ledger cannot be written, When sent automatically, Then nothing is mailed', async () => {
    claimSend.mockRejectedValueOnce(new Error('db'));
    expect((await sendClassLinkEmail({ admin, user: USER, room: ROOM, trigger: 'auto', now: NOW })).result).toBe('claim_failed');
    expect(sendEmail).not.toHaveBeenCalled();
  });
});
