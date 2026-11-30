// Derived server state for a teacher who started Polar checkout in the last 14 days
// and has not completed it. Never stored in `subscriptions.status` (Postgres CHECK).

import { CHECKOUT_STARTED_EVENT, type CheckoutMode } from './abandonedCheckout';

export const PENDING_CHECKOUT_MAX_DAYS = 14;
export const UNPAID_RETURN_WINDOW_MS = 30 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface PendingCheckoutEventRow {
  id?: string;
  event_type: string;
  created_at: string;
  payload?: unknown;
}

export interface LatestPendingCheckout {
  mode: CheckoutMode;
  startedAt: string;
  startedMs: number;
}

export function isCompletionEvent(eventType: string): boolean {
  return (
    eventType === 'checkout.completed' ||
    eventType.startsWith('order.') ||
    eventType.startsWith('subscription.')
  );
}

/** `mode: 'trial'` is the checkout_started marker. Anything else, including a missing payload, is paid. */
export function checkoutModeFromPayload(payload: unknown): CheckoutMode {
  if (payload && typeof payload === 'object' && (payload as { mode?: unknown }).mode === 'trial') return 'trial';
  return 'paid';
}

/**
 * Latest incomplete browser checkout in the 14-day window, or null.
 * Same rules as `hasPendingCheckout`: not Pro, not a script probe, no completion
 * at or after the start.
 */
export function latestPendingCheckout({
  events,
  hasPro,
  nowMs = Date.now(),
}: {
  events: readonly PendingCheckoutEventRow[];
  hasPro: boolean;
  nowMs?: number;
}): LatestPendingCheckout | null {
  if (hasPro) return null;

  let latestStart: PendingCheckoutEventRow | null = null;
  let latestStartMs = -Infinity;

  for (const row of events) {
    if (row.event_type !== CHECKOUT_STARTED_EVENT) continue;
    const ms = Date.parse(row.created_at);
    if (Number.isNaN(ms)) continue;
    if (!latestStart || ms > latestStartMs) {
      latestStart = row;
      latestStartMs = ms;
    }
  }

  if (!latestStart) return null;
  if (nowMs - latestStartMs > PENDING_CHECKOUT_MAX_DAYS * DAY_MS) return null;

  const kind =
    latestStart.payload && typeof latestStart.payload === 'object'
      ? (latestStart.payload as { client_kind?: unknown }).client_kind
      : null;
  if (kind === 'script') return null;

  for (const row of events) {
    if (!isCompletionEvent(row.event_type)) continue;
    const ms = Date.parse(row.created_at);
    if (Number.isNaN(ms)) continue;
    if (ms >= latestStartMs) return null;
  }

  return {
    mode: checkoutModeFromPayload(latestStart.payload),
    startedAt: latestStart.created_at,
    startedMs: latestStartMs,
  };
}

/**
 * Pure helper: given a teacher's `subscription_events` rows and whether they
 * currently have Pro, returns true iff:
 * (a) their latest `checkout_started` row is within the last 14 days,
 * (b) no completion event exists at or after that start, and
 * (c) the start row's `payload.client_kind` is not `'script'`.
 */
export function hasPendingCheckout(args: {
  events: readonly PendingCheckoutEventRow[];
  hasPro: boolean;
  nowMs?: number;
}): boolean {
  return latestPendingCheckout(args) !== null;
}

/**
 * Resume may ask for the free trial only when the abandoned checkout was itself
 * a trial and the teacher has not already used one. The checkout route still
 * enforces this (`polarTrialBlocked` + `polarTrialPlan`); a false here must
 * not send `trial: true`.
 */
export function resumeCheckoutRequestsTrial({
  mode,
  trialUsed,
  accessTrialEnded,
}: {
  mode: CheckoutMode | null | undefined;
  trialUsed: boolean;
  accessTrialEnded: boolean;
}): boolean {
  return mode === 'trial' && trialUsed !== true && accessTrialEnded !== true;
}

/**
 * A Polar bounce: back on the teacher page within 30 minutes of checkout_started,
 * with no completion and no `?checkout=success`.
 */
export function isUnpaidCheckoutReturn({
  startedAt,
  nowMs,
  checkoutSuccess,
  completed,
}: {
  startedAt: string | null | undefined;
  nowMs: number;
  checkoutSuccess: boolean;
  completed: boolean;
}): boolean {
  if (checkoutSuccess || completed || !startedAt) return false;
  const ms = Date.parse(startedAt);
  if (Number.isNaN(ms)) return false;
  const age = nowMs - ms;
  return age >= 0 && age <= UNPAID_RETURN_WINDOW_MS;
}

/** Largest class roster. 0 when the teacher has no class yet, so the banner can omit the line. */
export function largestRosterCount(
  classrooms: readonly { member_count?: number | null }[] | null | undefined,
): number {
  let max = 0;
  for (const room of classrooms ?? []) {
    const n = room?.member_count;
    if (typeof n === 'number' && Number.isFinite(n) && n > max) max = n;
  }
  return max;
}

export const isPendingCheckout = hasPendingCheckout;
