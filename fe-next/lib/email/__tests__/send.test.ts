import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockSend } = vi.hoisted(() => ({ mockSend: vi.fn() }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { send: mockSend };
  },
}));

const { mockDeliverable } = vi.hoisted(() => ({ mockDeliverable: vi.fn() }));
vi.mock('../deliverability', () => ({ deliverableRecipients: mockDeliverable }));

import { sendEmail } from '../send';

describe('sendEmail — Resend call cap', () => {
  const OLD = { ...process.env };

  beforeEach(() => {
    mockSend.mockReset();
    mockDeliverable.mockReset();
    mockDeliverable.mockImplementation(async (to: string | string[]) => (Array.isArray(to) ? to : [to]));
    process.env.RESEND_API_KEY = 'test_key';
  });
  afterEach(() => {
    process.env = { ...OLD };
    vi.useRealTimers();
  });

  it('sends normally and returns the message id', async () => {
    mockSend.mockResolvedValue({ data: { id: 'em1' }, error: null });
    const res = await sendEmail({ to: 'a@b.org', subject: 'hi', html: '<p>hi</p>' });
    expect(res).toEqual({ ok: true, id: 'em1' });
  });

  it('passes custom headers through to Resend', async () => {
    mockSend.mockResolvedValue({ data: { id: 'em2' }, error: null });
    const headers = { 'List-Unsubscribe': '<https://x.test/u?token=a>' };
    await sendEmail({ to: 'a@b.org', subject: 'hi', html: '<p>hi</p>', headers });
    expect(mockSend.mock.calls[0][0].headers).toEqual(headers);
  });

  it('omits the headers key when none are given', async () => {
    mockSend.mockResolvedValue({ data: { id: 'em3' }, error: null });
    await sendEmail({ to: 'a@b.org', subject: 'hi', html: '<p>hi</p>' });
    expect(mockSend.mock.calls[0][0]).not.toHaveProperty('headers');
  });

  it('reports a provider error without throwing', async () => {
    mockSend.mockResolvedValue({ data: null, error: { message: 'invalid from address' } });
    const res = await sendEmail({ to: 'a@b.org', subject: 'hi', html: '<p>hi</p>' });
    expect(res).toEqual({ ok: false, error: 'invalid from address' });
  });

  it('gives up and reports a timeout instead of hanging forever when Resend never responds', async () => {
    vi.useFakeTimers();
    mockSend.mockReturnValue(new Promise(() => { /* never resolves */ }));

    const resultPromise = sendEmail({ to: 'a@b.org', subject: 'hi', html: '<p>hi</p>' });
    await vi.advanceTimersByTimeAsync(10_001);

    const res = await resultPromise;
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/timed out/i);
  });

  it('given an undeliverable address, it makes no Resend call and reports a skip', async () => {
    mockDeliverable.mockResolvedValue([]);
    const res = await sendEmail({ to: 'a@nowhere.invalid', subject: 'hi', html: '<p>hi</p>' });
    expect(mockSend).not.toHaveBeenCalled();
    expect(res).toEqual({ ok: false, error: 'undeliverable address', skipped: true });
  });

  it('sends only to the deliverable recipients and checks the stream asked for', async () => {
    mockSend.mockResolvedValue({ data: { id: 'em4' }, error: null });
    mockDeliverable.mockResolvedValue(['a@b.org']);
    await sendEmail({ to: ['a@b.org', 'x@gmial.com'], subject: 'hi', html: '<p>hi</p>', stream: 'lifecycle' });
    expect(mockDeliverable).toHaveBeenCalledWith(['a@b.org', 'x@gmial.com'], 'lifecycle');
    expect(mockSend.mock.calls[0][0].to).toEqual(['a@b.org']);
  });

  it('defaults to the transactional stream', async () => {
    mockSend.mockResolvedValue({ data: { id: 'em5' }, error: null });
    await sendEmail({ to: 'a@b.org', subject: 'hi', html: '<p>hi</p>' });
    expect(mockDeliverable).toHaveBeenCalledWith('a@b.org', 'transactional');
  });
});
