import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockList } = vi.hoisted(() => ({ mockList: vi.fn() }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { list: mockList };
  },
}));
vi.mock('@/backend/utils/logger', () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

import { addressesToHold, clearBouncingAddresses, isBouncingAddress, refreshBouncingAddresses, type SentEmail } from '../bouncingAddresses';
import { checkEmailDeliverable } from '../deliverability';

const NOW = Date.parse('2026-12-29T12:00:00Z');
let id = 0;
const mail = (to: string | string[], last_event: string, daysAgo = 1): SentEmail => ({
  id: `e${++id}`,
  to: Array.isArray(to) ? to : [to],
  last_event,
  created_at: new Date(NOW - daysAgo * 86_400_000).toISOString(),
});
const page = (data: SentEmail[], has_more = false) => ({ data: { object: 'list', data, has_more }, error: null });

describe('addressesToHold', () => {
  it('holds an address whose last two emails bounced', () => {
    expect([...addressesToHold([mail('T@school.org', 'bounced'), mail('t@school.org', 'bounced', 8)])]).toEqual(['t@school.org']);
  });

  it('gives one bounce another try', () => {
    expect(addressesToHold([mail('t@school.org', 'bounced'), mail('t@school.org', 'delivered', 8)]).size).toBe(0);
  });

  it('lets an address back in once an email arrives', () => {
    const sent = [mail('t@school.org', 'opened'), mail('t@school.org', 'bounced', 8), mail('t@school.org', 'bounced', 15)];
    expect(addressesToHold(sent).size).toBe(0);
  });

  it('looks past an email that has no outcome yet', () => {
    const sent = [mail('t@school.org', 'sent', 0), mail('t@school.org', 'bounced', 8), mail('t@school.org', 'bounced', 15)];
    expect(addressesToHold(sent).size).toBe(1);
  });

  it('ignores an email with several recipients', () => {
    const both = ['a@school.org', 'b@school.org'];
    expect(addressesToHold([mail(both, 'bounced'), mail(both, 'bounced', 8)]).size).toBe(0);
  });
});

describe('refreshBouncingAddresses', () => {
  const OLD = process.env.RESEND_READ_API_KEY;

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    clearBouncingAddresses();
    mockList.mockReset();
    process.env.RESEND_READ_API_KEY = 'test_key';
  });
  afterEach(() => {
    vi.useRealTimers();
    clearBouncingAddresses();
    if (OLD === undefined) delete process.env.RESEND_READ_API_KEY;
    else process.env.RESEND_READ_API_KEY = OLD;
  });

  it('reads every page inside 28 days and stops at the first older email', async () => {
    const first = [mail('t@school.org', 'bounced', 1)];
    mockList
      .mockResolvedValueOnce(page(first, true))
      .mockResolvedValueOnce(page([mail('t@school.org', 'bounced', 8), mail('old@school.org', 'bounced', 29)], true));
    const done = refreshBouncingAddresses();
    await vi.advanceTimersByTimeAsync(1_000);
    await done;
    expect(mockList).toHaveBeenCalledTimes(2);
    expect(mockList.mock.calls[1][0]).toEqual({ limit: 100, after: first[0].id });
    expect(isBouncingAddress('T@School.org ')).toBe(true);
    expect(isBouncingAddress('old@school.org')).toBe(false);
  });

  it('holds back nudges but never mail the person is waiting for', async () => {
    mockList.mockResolvedValue(page([mail('t@gmail.com', 'bounced'), mail('t@gmail.com', 'bounced', 8)]));
    await refreshBouncingAddresses();
    expect(await checkEmailDeliverable('t@gmail.com', 'lifecycle')).toEqual({ ok: false, reason: 'bouncing' });
    expect(await checkEmailDeliverable('t@gmail.com', 'transactional')).not.toMatchObject({ reason: 'bouncing' });
  });

  it('makes no request without a key that can read', async () => {
    delete process.env.RESEND_READ_API_KEY;
    await refreshBouncingAddresses();
    expect(mockList).not.toHaveBeenCalled();
    expect(isBouncingAddress('t@school.org')).toBe(false);
  });

  it('holds nobody and asks again only after six hours when the key may only send', async () => {
    mockList.mockResolvedValue({ data: null, error: { name: 'restricted_api_key', message: 'only send' } });
    await refreshBouncingAddresses();
    expect(isBouncingAddress('t@school.org')).toBe(false);
    expect(mockList).toHaveBeenCalledTimes(1);
    vi.setSystemTime(NOW + 6 * 3600_000);
    await refreshBouncingAddresses();
    expect(mockList).toHaveBeenCalledTimes(2);
  });

  it('keeps the last answer when a later read fails', async () => {
    mockList.mockResolvedValueOnce(page([mail('t@school.org', 'bounced'), mail('t@school.org', 'bounced', 8)]));
    await refreshBouncingAddresses();
    vi.setSystemTime(NOW + 7 * 3600_000);
    mockList.mockResolvedValueOnce({ data: null, error: { name: 'internal_server_error', message: 'down' } });
    await refreshBouncingAddresses();
    expect(isBouncingAddress('t@school.org')).toBe(true);
  });
});
