// Signals for a teacher who opened Polar and came back unpaid.
// Payload must never include `{ trial: true }`: several readers treat that
// marker as a consumed Polar trial. Mode is the string 'trial' | 'paid'.

export const PENDING_CHECKOUT_CLICKED_EVENT = 'pending_checkout_clicked';
export const CHECKOUT_RETURNED_UNPAID_EVENT = 'checkout_returned_unpaid';
export const CHECKOUT_ABANDON_REASON_EVENT = 'checkout_abandon_reason';

export const CHECKOUT_ABANDON_REASONS = [
  'needed_card',
  'price',
  'school_pays',
  'wanted_pro',
  'just_looking',
] as const;

export type CheckoutAbandonReason = (typeof CHECKOUT_ABANDON_REASONS)[number];

export function isCheckoutAbandonReason(value: unknown): value is CheckoutAbandonReason {
  return typeof value === 'string' && (CHECKOUT_ABANDON_REASONS as readonly string[]).includes(value);
}

export interface CheckoutSignalEventRow {
  event_type: string;
  created_at: string;
  payload?: unknown;
}

/**
 * subscription_events payload for a resume click, an unpaid return, or a
 * one-tap reason. Never sets a `trial` key.
 */
export function checkoutSignalPayload(args: {
  mode?: unknown;
  placement?: unknown;
  reason?: unknown;
}): Record<string, unknown> {
  const payload: Record<string, unknown> = { product: 'teacher_pro', provider: 'polar' };
  if (args.mode === 'trial' || args.mode === 'paid') payload.mode = args.mode;
  if (typeof args.placement === 'string' && args.placement.trim()) {
    payload.placement = args.placement.trim().slice(0, 80);
  }
  if (isCheckoutAbandonReason(args.reason)) payload.reason = args.reason;
  return payload;
}

export function latestAbandonReason(
  events: readonly CheckoutSignalEventRow[],
  startedMs: number,
): CheckoutAbandonReason | null {
  let best: { ms: number; reason: CheckoutAbandonReason } | null = null;
  for (const row of events) {
    if (row.event_type !== CHECKOUT_ABANDON_REASON_EVENT) continue;
    const ms = Date.parse(row.created_at);
    if (Number.isNaN(ms) || ms < startedMs) continue;
    const reason =
      row.payload && typeof row.payload === 'object'
        ? (row.payload as { reason?: unknown }).reason
        : null;
    if (!isCheckoutAbandonReason(reason)) continue;
    if (!best || ms >= best.ms) best = { ms, reason };
  }
  return best?.reason ?? null;
}

export function alreadyRecordedUnpaidReturn(
  events: readonly CheckoutSignalEventRow[],
  startedMs: number,
): boolean {
  return events.some((row) => {
    if (row.event_type !== CHECKOUT_RETURNED_UNPAID_EVENT) return false;
    const ms = Date.parse(row.created_at);
    return !Number.isNaN(ms) && ms >= startedMs;
  });
}
