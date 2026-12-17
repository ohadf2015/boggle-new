import { describe, it, expect, vi, beforeEach } from 'vitest';

const { dnsAnswers } = vi.hoisted(() => ({
  dnsAnswers: {} as Record<string, { mx?: unknown; a?: unknown; aaaa?: unknown }>,
}));

function answer(value: unknown) {
  if (value === undefined) return Promise.reject(Object.assign(new Error('nodata'), { code: 'ENODATA' }));
  if (typeof value === 'string') return Promise.reject(Object.assign(new Error(value), { code: value }));
  return Promise.resolve(value);
}

vi.mock('node:dns', () => ({
  promises: {
    Resolver: class {
      resolveMx = vi.fn((d: string) => answer(dnsAnswers[d]?.mx));
      resolve4 = vi.fn((d: string) => answer(dnsAnswers[d]?.a));
      resolve6 = vi.fn((d: string) => answer(dnsAnswers[d]?.aaaa));
    },
  },
}));

import { checkEmailDeliverable, clearDeliverabilityCache, deliverableRecipients, isTypoDomain } from '../deliverability';

const MX = [{ exchange: 'mx.example.net', priority: 10 }];

describe('checkEmailDeliverable', () => {
  beforeEach(() => {
    clearDeliverabilityCache();
    for (const k of Object.keys(dnsAnswers)) delete dnsAnswers[k];
  });

  it('given a domain with MX, it lets the address through', async () => {
    dnsAnswers['school.org'] = { mx: MX };
    expect(await checkEmailDeliverable('kid@school.org')).toEqual({ ok: true });
  });

  it('given a malformed address, it refuses it', async () => {
    expect(await checkEmailDeliverable('no-at-sign.com')).toEqual({ ok: false, reason: 'syntax' });
    expect(await checkEmailDeliverable('a@b..com')).toEqual({ ok: false, reason: 'syntax' });
  });

  it('given a domain that does not exist, it refuses it on every stream', async () => {
    dnsAnswers['studnets.example.edu'] = { mx: 'ENOTFOUND' };
    expect(await checkEmailDeliverable('kid@studnets.example.edu', 'transactional')).toEqual({ ok: false, reason: 'no_mail_domain' });
  });

  it('given a null MX, it refuses it', async () => {
    dnsAnswers['nomail.org'] = { mx: [{ exchange: '', priority: 0 }] };
    expect(await checkEmailDeliverable('a@nomail.org')).toEqual({ ok: false, reason: 'no_mail_domain' });
  });

  it('given no MX but an A record, it lets the address through (implicit MX)', async () => {
    dnsAnswers['small.org'] = { mx: 'ENODATA', a: ['1.2.3.4'] };
    expect(await checkEmailDeliverable('a@small.org')).toEqual({ ok: true });
  });

  it('given no MX and no address records, it refuses it', async () => {
    dnsAnswers['parked.org'] = { mx: 'ENODATA' };
    expect(await checkEmailDeliverable('a@parked.org')).toEqual({ ok: false, reason: 'no_mail_domain' });
  });

  it('given a DNS timeout, it never blocks the send', async () => {
    dnsAnswers['slow.org'] = { mx: 'ETIMEOUT' };
    expect(await checkEmailDeliverable('a@slow.org')).toEqual({ ok: true });
    dnsAnswers['flaky.org'] = { mx: 'ENODATA', a: 'ETIMEOUT', aaaa: 'ENODATA' };
    expect(await checkEmailDeliverable('a@flaky.org')).toEqual({ ok: true });
  });

  it('given a typo of a big mailbox domain, it refuses lifecycle mail but leaves transactional mail to DNS', async () => {
    dnsAnswers['gmial.com'] = { mx: MX };
    expect(await checkEmailDeliverable('a@gmial.com', 'lifecycle')).toEqual({ ok: false, reason: 'typo_domain' });
    expect(await checkEmailDeliverable('a@gmial.com', 'transactional')).toEqual({ ok: true });
  });

  it('caches a definitive verdict per domain', async () => {
    dnsAnswers['gone.org'] = { mx: 'ENOTFOUND' };
    await checkEmailDeliverable('a@gone.org');
    dnsAnswers['gone.org'] = { mx: MX };
    expect(await checkEmailDeliverable('b@GONE.org')).toEqual({ ok: false, reason: 'no_mail_domain' });
  });

  it('drops only the undeliverable recipients of a multi-address send', async () => {
    dnsAnswers['ok.org'] = { mx: MX };
    dnsAnswers['bad.org'] = { mx: 'ENOTFOUND' };
    expect(await deliverableRecipients(['a@ok.org', 'b@bad.org'], 'transactional')).toEqual(['a@ok.org']);
  });
});

describe('isTypoDomain', () => {
  it('flags known misspellings and fake TLDs, not real domains', () => {
    expect(isTypoDomain('hotmial.com')).toBe(true);
    expect(isTypoDomain('gmail.con')).toBe(true);
    expect(isTypoDomain('gmail.com')).toBe(false);
    expect(isTypoDomain('student.example.edu.au')).toBe(false);
  });
});
