import { createHmac, timingSafeEqual } from 'crypto';

/** Long enough for a purchase to move through a school office. */
export const SCHOOL_PAY_TTL_MS = 90 * 24 * 60 * 60 * 1000;

const USER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The secret also signs card-recovery links, so the purpose is part of what is signed.
const mac = (body: string, secret: string) => createHmac('sha256', secret).update(`school-pay:${body}`).digest('base64url');

/** A link that lets someone else pay for this teacher's year. It grants nothing by itself. */
export function signSchoolPay(userId: string, secret: string, nowMs: number): string {
  const body = Buffer.from(JSON.stringify({ u: userId, e: nowMs + SCHOOL_PAY_TTL_MS })).toString('base64url');
  return `${body}.${mac(body, secret)}`;
}

export function verifySchoolPay(token: string, secret: string, nowMs: number): string | null {
  const [body, given, extra] = token.split('.');
  if (!secret || !body || !given || extra !== undefined) return null;
  const a = Buffer.from(given);
  const b = Buffer.from(mac(body, secret));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const { u, e } = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as { u?: unknown; e?: unknown };
    return typeof u === 'string' && USER_ID.test(u) && typeof e === 'number' && e > nowMs ? u : null;
  } catch {
    return null;
  }
}
