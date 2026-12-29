/**
 * Pre-send address check (Growth Radar row 346134).
 *
 * lexiclash.live bounced 19 of 803 emails in 28 days (2.37%). Past 4% Resend
 * can pause the whole account, which also stops sign-up and password mail. A
 * bounce we can see coming is one we should not send: a malformed address, a
 * domain that cannot take mail, or (for mail nobody asked for right now) a
 * well-known typo of a big mailbox domain.
 *
 * Addresses that already hard-bounced are kept off by Resend's own account
 * suppression list, which refuses delivery to them on every send path. Soft
 * bounces are not, so lifecycle mail also skips an address that bounced twice
 * in a row (bouncingAddresses.ts).
 *
 * Fails open: a DNS timeout or server error never blocks a send. Only a
 * definitive answer (NXDOMAIN, a null MX, or a domain with neither MX nor an
 * address record) does, and such a mail could not have arrived anyway.
 */
import { promises as dns } from 'node:dns';
import { isBouncingAddress } from './bouncingAddresses';

/** transactional: the person is waiting for it (access approved, Pro granted). lifecycle: nudges, digests, campaigns. */
export type EmailStream = 'transactional' | 'lifecycle';

export type DeliverabilityResult =
  | { ok: true }
  | { ok: false; reason: 'syntax' | 'typo_domain' | 'no_mail_domain' | 'bouncing' };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** TLD typos that are not real TLDs, so no address under them can exist. */
const TYPO_TLDS = new Set(['con', 'cmo', 'ocm', 'vom', 'xom', 'comm', 'coom']);

/**
 * Misspellings of the big mailbox domains. Some are registered by squatters
 * and do resolve, so DNS alone lets them through. Checked for lifecycle mail
 * only, so a transactional send never second-guesses an address.
 */
const TYPO_DOMAINS = new Set([
  'gmial.com', 'gmai.com', 'gamil.com', 'gmal.com', 'gnail.com', 'gmaill.com', 'gmali.com', 'gail.com', 'gmail.co', 'gmail.cm', 'gmailcom',
  'hotmial.com', 'hotmal.com', 'hotmai.com', 'hotmil.com', 'hotmaill.com', 'hotmail.co', 'hotmail.cm',
  'yaho.com', 'yahooo.com', 'yhoo.com', 'yaoo.com', 'yahoo.co', 'yahoo.cm',
  'outlok.com', 'outloo.com', 'outllok.com', 'otlook.com', 'outlook.co',
  'iclod.com', 'icoud.com', 'iclould.com', 'icloud.co',
]);

export function emailDomainOf(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  if (trimmed.length > 320 || !EMAIL_RE.test(trimmed)) return null;
  const domain = trimmed.slice(trimmed.lastIndexOf('@') + 1);
  if (!domain || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) return null;
  return domain;
}

export function isTypoDomain(domain: string): boolean {
  const tld = domain.slice(domain.lastIndexOf('.') + 1);
  return TYPO_TLDS.has(tld) || TYPO_DOMAINS.has(domain);
}

type DomainVerdict = 'mail' | 'no_mail' | 'unknown';

const CACHE_MS = 6 * 60 * 60 * 1000;
const CACHE_MAX = 2000;
const cache = new Map<string, { at: number; verdict: DomainVerdict }>();

let resolver: InstanceType<typeof dns.Resolver> | null = null;
function getResolver() {
  if (!resolver) resolver = new dns.Resolver({ timeout: 3000, tries: 1 });
  return resolver;
}

function code(err: unknown): string | undefined {
  return (err as { code?: string } | null)?.code;
}

const ABSENT = new Set(['ENOTFOUND', 'ENODATA']);

async function hasAddressRecord(r: ReturnType<typeof getResolver>, domain: string): Promise<DomainVerdict> {
  const results = await Promise.allSettled([r.resolve4(domain), r.resolve6(domain)]);
  if (results.some((res) => res.status === 'fulfilled' && res.value.length > 0)) return 'mail';
  const definitive = results.every((res) => res.status === 'rejected' ? ABSENT.has(code(res.reason) ?? '') : true);
  return definitive ? 'no_mail' : 'unknown';
}

async function lookupDomain(domain: string): Promise<DomainVerdict> {
  const r = getResolver();
  try {
    const rows = await r.resolveMx(domain);
    if (rows.length === 0) return hasAddressRecord(r, domain);
    // RFC 7505 null MX: the domain says it takes no mail.
    const usable = rows.some((row) => row.exchange && row.exchange !== '.');
    return usable ? 'mail' : 'no_mail';
  } catch (err) {
    const c = code(err);
    if (c === 'ENOTFOUND') return 'no_mail';
    // No MX: SMTP falls back to the domain's own address record (RFC 5321 5.1).
    if (c === 'ENODATA') return hasAddressRecord(r, domain);
    return 'unknown';
  }
}

async function domainVerdict(domain: string): Promise<DomainVerdict> {
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.verdict;
  const verdict = await lookupDomain(domain).catch(() => 'unknown' as const);
  if (verdict !== 'unknown') {
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
    cache.set(domain, { at: Date.now(), verdict });
  }
  return verdict;
}

/** Test hook. */
export function clearDeliverabilityCache(): void {
  cache.clear();
  resolver = null;
}

export async function checkEmailDeliverable(email: string, stream: EmailStream = 'transactional'): Promise<DeliverabilityResult> {
  const domain = emailDomainOf(email);
  if (!domain) return { ok: false, reason: 'syntax' };
  if (stream === 'lifecycle' && isTypoDomain(domain)) return { ok: false, reason: 'typo_domain' };
  if (stream === 'lifecycle' && isBouncingAddress(email)) return { ok: false, reason: 'bouncing' };
  if ((await domainVerdict(domain)) === 'no_mail') return { ok: false, reason: 'no_mail_domain' };
  return { ok: true };
}

/** Recipients of one send that are worth sending to; the rest are dropped. */
export async function deliverableRecipients(to: string | string[], stream: EmailStream): Promise<string[]> {
  const list = Array.isArray(to) ? to : [to];
  const checks = await Promise.all(list.map((addr) => checkEmailDeliverable(addr, stream)));
  return list.filter((_, i) => checks[i].ok);
}
