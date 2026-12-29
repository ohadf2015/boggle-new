/**
 * Addresses whose last two emails both bounced (Growth Radar row 346134).
 *
 * Resend's suppression list only takes hard bounces, and 27 of the 29 bounces
 * in the 28 days to Dec 29 were soft, so a mail server that turns us away was
 * mailed again every Monday with the class email. Nudges and digests now stop
 * after two bounces in a row; mail the person is waiting for still goes out. An
 * address comes back by itself once the bounces are more than 28 days old.
 *
 * The answer is kept in memory and read in the background, so a send never
 * waits for it. The teacher-repeat-class job runs every 15 minutes and starts
 * the first reading after a deploy.
 *
 * Needs RESEND_READ_API_KEY, a Resend key with full access: the key that sends
 * (RESEND_API_KEY) may only send. Fails open: with no such key, or while Resend
 * is down, nobody is held back.
 */
import { Resend } from 'resend';
import logger from '@/backend/utils/logger';

const WINDOW_MS = 28 * 24 * 3600_000;
const FRESH_MS = 6 * 3600_000;
const PAGE_SIZE = 100;
const MAX_PAGES = 40;
/** Resend allows a few requests a second across the whole account, sends included. */
const PAGE_PAUSE_MS = 600;
const BOUNCES_IN_A_ROW = 2;

const ARRIVED = new Set(['delivered', 'opened', 'clicked', 'complained']);

export interface SentEmail {
  id: string;
  to: string[] | string | null;
  created_at: string;
  last_event?: string | null;
}

// On globalThis, because separately bundled routes can each get their own copy of this module.
interface BounceState { held: Set<string>; readAt: number; reading: Promise<void> | null }
const STATE_KEY = Symbol.for('lexiclash.email.bouncing');
const shared = globalThis as unknown as Record<symbol, BounceState | undefined>;
const state: BounceState = (shared[STATE_KEY] ??= { held: new Set(), readAt: 0, reading: null });

const keyOf = (email: string) => email.trim().toLowerCase();

/** `emails` newest first, as Resend lists them. */
export function addressesToHold(emails: readonly SentEmail[]): Set<string> {
  const bounces = new Map<string, number>();
  const settled = new Set<string>();
  const hold = new Set<string>();
  for (const email of emails) {
    const to = Array.isArray(email.to) ? email.to : email.to ? [email.to] : [];
    // With several recipients the one event can't say whose copy bounced.
    if (to.length !== 1) continue;
    const key = keyOf(to[0]);
    if (settled.has(key)) continue;
    if (ARRIVED.has(email.last_event ?? '')) {
      settled.add(key);
    } else if (email.last_event === 'bounced') {
      const n = (bounces.get(key) ?? 0) + 1;
      bounces.set(key, n);
      if (n >= BOUNCES_IN_A_ROW) {
        hold.add(key);
        settled.add(key);
      }
    }
  }
  return hold;
}

async function readSentEmails(resend: Resend, now: number): Promise<SentEmail[]> {
  const out: SentEmail[] = [];
  let after: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    if (page > 0) await new Promise((r) => setTimeout(r, PAGE_PAUSE_MS));
    const { data, error } = await resend.emails.list({ limit: PAGE_SIZE, ...(after ? { after } : {}) });
    if (error) throw new Error(`${error.name}: ${error.message}`);
    const rows = (data?.data ?? []) as SentEmail[];
    for (const row of rows) {
      if (Date.parse(row.created_at) < now - WINDOW_MS) return out;
      out.push(row);
    }
    if (!data?.has_more || rows.length === 0) return out;
    after = rows[rows.length - 1].id;
  }
  return out;
}

/** Reads the last 28 days again when the answer is over six hours old. Never throws. */
export function refreshBouncingAddresses(now = Date.now()): Promise<void> {
  if (state.reading) return state.reading;
  const key = process.env.RESEND_READ_API_KEY;
  if (!key || now - state.readAt < FRESH_MS) return Promise.resolve();
  state.reading = (async () => {
    try {
      const emails = await readSentEmails(new Resend(key), now);
      state.held = addressesToHold(emails);
      logger.info('EMAIL', `Bounces: ${state.held.size} addresses held back from nudges and digests, from ${emails.length} emails in 28 days`);
    } catch (err) {
      logger.warn('EMAIL', `Bounces: could not read sent emails, holding nobody new: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      // Also after a failure, so a send-only key is asked every six hours and not on every send.
      state.readAt = now;
      state.reading = null;
    }
  })();
  return state.reading;
}

export function isBouncingAddress(email: string): boolean {
  void refreshBouncingAddresses();
  return state.held.has(keyOf(email));
}

/** Test hook. */
export function clearBouncingAddresses(): void {
  state.held = new Set();
  state.readAt = 0;
  state.reading = null;
}
