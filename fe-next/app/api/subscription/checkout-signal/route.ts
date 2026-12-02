import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { createAdminClient } from '@/utils/supabase/admin';
import { logSubscriptionEvent } from '@/lib/subscriptions';
import { withTimeout } from '@/lib/server/routeTimeout';
import { isNativeAppUserAgent } from '@/lib/native/nativeHandoff';
import { isQaEmail } from '@/backend/utils/educationRoundTelemetry';
import { captureProFunnelServerEvent } from '@/lib/education/proFunnelServer';
import {
  isUnpaidCheckoutReturn,
  latestPendingCheckout,
  type PendingCheckoutEventRow,
} from '@/lib/education/pendingCheckout';
import {
  alreadyRecordedUnpaidReturn,
  CHECKOUT_ABANDON_REASON_EVENT,
  CHECKOUT_RETURNED_UNPAID_EVENT,
  checkoutSignalPayload,
  isCheckoutAbandonReason,
  latestAbandonReason,
  PENDING_CHECKOUT_CLICKED_EVENT,
} from '@/lib/education/checkoutBounce';
import logger from '@/utils/logger';

const LOOKUP_TIMEOUT_MS = 800;
const WRITE_TIMEOUT_MS = 1500;

type SignalEvent =
  | typeof PENDING_CHECKOUT_CLICKED_EVENT
  | typeof CHECKOUT_RETURNED_UNPAID_EVENT
  | typeof CHECKOUT_ABANDON_REASON_EVENT;

function isSignalEvent(value: unknown): value is SignalEvent {
  return (
    value === PENDING_CHECKOUT_CLICKED_EVENT ||
    value === CHECKOUT_RETURNED_UNPAID_EVENT ||
    value === CHECKOUT_ABANDON_REASON_EVENT
  );
}

async function loadEvents(userId: string): Promise<PendingCheckoutEventRow[] | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  try {
    const { data, error } = await withTimeout(
      Promise.resolve(
        admin
          .from('subscription_events')
          .select('event_type, created_at, payload')
          .eq('user_id', userId),
      ),
      LOOKUP_TIMEOUT_MS,
    );
    if (error || !Array.isArray(data)) return null;
    return data as PendingCheckoutEventRow[];
  } catch (err) {
    logger.warn('Checkout signal lookup failed:', err);
    return null;
  }
}

/**
 * POST /api/subscription/checkout-signal
 *
 * Durable twins for the pending-checkout resume banner:
 * - pending_checkout_clicked { mode, placement }
 * - checkout_returned_unpaid — back on /teacher within 30 min, no completion, no ?checkout=success
 * - checkout_abandon_reason — one-tap "what stopped you?"
 *
 * Never writes `{ trial: true }`. That marker is how a Polar trial is consumed.
 */
export async function POST(request: NextRequest) {
  if (isNativeAppUserAgent(request.headers.get('user-agent'))) {
    return NextResponse.json({ error: 'not_in_app' }, { status: 403 });
  }
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { event?: unknown; mode?: unknown; placement?: unknown; reason?: unknown; checkout_success?: unknown } = {};
  try {
    const raw = await request.text();
    const parsed = raw.trim() ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'bad_request' }, { status: 400 });
    }
    body = parsed;
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  if (!isSignalEvent(body.event)) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  if (body.event === CHECKOUT_ABANDON_REASON_EVENT && !isCheckoutAbandonReason(body.reason)) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const isTest = isQaEmail(user.email);
  const placement = typeof body.placement === 'string' ? body.placement : 'dashboard_pending_checkout';

  if (body.event === PENDING_CHECKOUT_CLICKED_EVENT) {
    const payload = checkoutSignalPayload({
      mode: body.mode === 'trial' ? 'trial' : 'paid',
      placement,
    });
    if (isTest) payload.is_test_account = true;
    const wrote = await writeSignal(user.id, PENDING_CHECKOUT_CLICKED_EVENT, payload, !isTest);
    return NextResponse.json({ ok: true, recorded: wrote });
  }

  const events = await loadEvents(user.id);
  if (!events) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const latest = latestPendingCheckout({ events, hasPro: false });
  if (!latest) return NextResponse.json({ ok: true, recorded: false });

  if (body.event === CHECKOUT_RETURNED_UNPAID_EVENT) {
    const unpaid = isUnpaidCheckoutReturn({
      startedAt: latest.startedAt,
      nowMs: Date.now(),
      checkoutSuccess: body.checkout_success === true,
      completed: false,
    });
    if (!unpaid || alreadyRecordedUnpaidReturn(events, latest.startedMs)) {
      return NextResponse.json({ ok: true, recorded: false });
    }
    const payload = checkoutSignalPayload({ mode: latest.mode, placement });
    if (isTest) payload.is_test_account = true;
    const wrote = await writeSignal(user.id, CHECKOUT_RETURNED_UNPAID_EVENT, payload, !isTest);
    return NextResponse.json({ ok: true, recorded: wrote });
  }

  const existing = latestAbandonReason(events, latest.startedMs);
  if (existing) return NextResponse.json({ ok: true, recorded: false, reason: existing });
  const payload = checkoutSignalPayload({
    mode: latest.mode,
    placement,
    reason: body.reason,
  });
  if (isTest) payload.is_test_account = true;
  const wrote = await writeSignal(user.id, CHECKOUT_ABANDON_REASON_EVENT, payload, !isTest);
  if (!wrote) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  return NextResponse.json({ ok: true, recorded: true, reason: body.reason });
}

async function writeSignal(
  userId: string,
  eventType: SignalEvent,
  payload: Record<string, unknown>,
  emit: boolean,
): Promise<boolean> {
  if ('trial' in payload) delete payload.trial;
  let wrote = false;
  try {
    wrote = await withTimeout(
      logSubscriptionEvent({ userId, eventType, payload }),
      WRITE_TIMEOUT_MS,
    );
  } catch (err) {
    logger.warn('Could not record checkout signal:', err);
    return false;
  }
  if (!wrote) return false;
  if (!emit) return true;
  try {
    captureProFunnelServerEvent({
      distinctId: userId,
      event: eventType,
      properties: { ...payload, teacher_id: userId },
    });
  } catch {
    /* analytics never blocks the answer */
  }
  return true;
}
