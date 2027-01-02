/**
 * Polar Webhook Handler
 * Processes subscription lifecycle events and updates Supabase.
 * Replaces the Lemon Squeezy webhook (store permanently rejected at KYC, 2026-08-09).
 *
 * Configure in Polar dashboard → Settings → Webhooks:
 *   URL: https://<app-domain>/api/webhook/polar
 *   Secret → POLAR_WEBHOOK_SECRET (Standard Webhooks; `whsec_` secrets are decoded)
 * Events handled: subscription.* (Teacher Pro product only), order.paid,
 *   order.refunded (full refund ends Pro and revokes the subscription),
 *   checkout.completed, checkout.updated (status succeeded).
 * The one-time Teacher Pro year has its own handler (lib/education/pro/yearWebhook).
 */

import { NextRequest, NextResponse } from 'next/server'
import { PolarApiError, PolarClient, getPolarClient } from '@/lib/polar'
import { upsertSubscription, logSubscriptionEvent, grantProFromOrder, grantProFromCheckout, subscriptionRowIsPastDue, subscriptionRowStatus, subscriptionTrialAlreadyCounted, type Tier, type SubscriptionStatus } from '@/lib/subscriptions'
import { CHECKOUT_SUCCESS_STATUSES } from '@/lib/education/grantProOnCheckoutReturn'
import { maybeSendPaymentFailedEmail } from '@/lib/education/dunning'
import { buildPolarCheckoutStatusEvent, buildPolarOrderPaidEvent, buildPolarSubscriptionEndedEvent, polarCancelRecord, polarRevenueProps, withRevenue } from '@/lib/education/polarRevenue'
import { withPolarMetadataIdentity } from '@/lib/education/checkoutAnalyticsIdentity'
import type { EduServerEvent } from '@/backend/utils/educationTelemetry'
import { buildProCheckoutSucceededEvent, buildProTrialSucceededEvent, buildTrialActivatedEvent, buildTrialStartEvent, buildTeacherTrialStartedEvent, buildCheckoutCompleteEvent, buildPaidEvent, buildTeacherTrialConvertedEvent, buildTrialExpiredEvent, buildTrialCanceledEvent, buildTrialStartedEvent, buildTeacherProUpgradedEvent, buildSubscriptionPastDueEvent, buildPaymentRecoveredEvent, captureProFunnelServerEvent } from '@/lib/education/proFunnelServer'
import { buildTeacherFunnelStepEvent } from '@/lib/education/teacherFunnelStepServer'
import { classifyPolarTrialCancel, isPolarTrialLapse, polarTrialDaysLeft } from '@/lib/education/polarTrial'
import {
  recordTeacherTrialFunnelStep,
  TEACHER_TRIAL_STARTED_EVENT,
  TEACHER_TRIAL_CANCELED_EVENT,
  TEACHER_TRIAL_EXPIRED_EVENT,
  TEACHER_SUBSCRIPTION_ACTIVE_EVENT,
} from '@/lib/education/teacherTrialFunnel'
import { firstWebhookTelemetry } from '@/lib/education/pro/webhookTelemetryOnce'
import { shouldSkipQaMoneyCapture, teacherIsQa } from '@/lib/education/qaMoneyCapture'
import { notifyAdmins } from '@/lib/admin/adminNotifications'
import { proNotice, refundNotice, refundRevokeFailedNotice, unmappedProNotice } from '@/lib/admin/adminEvents'
import { cleanAttribution } from '@/utils/eventContext'
import { handleEventWithoutAccount, isMissingAccountError } from '@/lib/account/planWithoutAccount'
import { handleYearEvent, isYearProduct } from '@/lib/education/pro/yearWebhook'

// Polar payloads are large; we only read a handful of fields.
type WebhookPayload = any

function captureFunnel(payload: WebhookPayload, userId: string | undefined, event: EduServerEvent) {
  const email = payload?.data?.customer?.email ?? payload?.data?.metadata?.email
  if (shouldSkipQaMoneyCapture(event.event, {
    email: typeof email === 'string' ? email : null,
    isTestAccount: payload?.data?.metadata?.is_test_account === true || event.properties?.is_test_account === true,
  })) return
  const tagged = { ...event, properties: { ...cleanAttribution(payload?.data?.metadata), ...event.properties } }
  captureProFunnelServerEvent(withPolarMetadataIdentity(tagged, payload?.data?.metadata, userId))
}

/** Map Polar subscription statuses onto our internal union. Anything unrecognised fails closed. */
function mapStatus(polarStatus: unknown): SubscriptionStatus {
  const status = String(polarStatus ?? 'active')
  switch (status) {
    case 'active':
    case 'trialing':
    case 'past_due':
    case 'canceled':
    case 'paused':
      return status
    case 'unpaid':
    case 'incomplete':
    case 'incomplete_expired':
      return 'canceled'
    default:
      console.error(`[Polar] Unknown subscription status "${status}" — recording as paused`)
      return 'paused'
  }
}

function getProductId(p: WebhookPayload): string | undefined {
  const pid = p?.data?.product_id ?? p?.data?.product?.id
  return pid != null ? String(pid) : undefined
}

/** Map Polar product IDs to tier names */
function getTierFromProductId(productId: string | undefined): Tier {
  if (!productId) return 'free'
  const proProductId = process.env.POLAR_PRO_PRODUCT_ID
  if (proProductId && productId === proProductId) return 'pro'
  return 'free'
}

/** True when the event names a product other than Teacher Pro (the endpoint is shared with other products). */
function isForeignProduct(p: WebhookPayload): boolean {
  const productId = getProductId(p)
  return productId !== undefined && productId !== process.env.POLAR_PRO_PRODUCT_ID
}

/** Polar sends modified_at null on an object that was never modified; created_at is then its last change. */
function getEventAt(p: WebhookPayload): string | null {
  for (const at of [p?.data?.modified_at, p?.data?.created_at]) {
    if (typeof at === 'string' && Number.isFinite(Date.parse(at))) return at
  }
  return null
}

/** Polar order totals are in cents; only a positive charge is a payment. */
function isPaidOrder(p: WebhookPayload): boolean {
  const data = p?.data ?? {}
  const amount = data.total_amount ?? data.net_amount ?? data.amount
  return typeof amount === 'number' && amount > 0
}

/**
 * Find our user id. Checkout sets both `external_customer_id` and
 * `metadata.user_id`; Polar copies checkout metadata onto the subscription.
 */
function getUserId(p: WebhookPayload): string | undefined {
  const fromMetadata = p?.data?.metadata?.user_id
  if (fromMetadata) return String(fromMetadata)
  // Checkout events carry this on the checkout object itself, not under customer.
  const fromExternal = p?.data?.external_customer_id
  if (fromExternal) return String(fromExternal)
  const fromCustomer = p?.data?.customer?.external_id
  if (fromCustomer) return String(fromCustomer)
  return undefined
}

/**
 * Polar's current completion signal is `checkout.updated` with status
 * `succeeded`. Older dashboards and this task's contract also send
 * `checkout.completed`. An empty status on `checkout.completed` is itself
 * the success signal; `checkout.updated` with status open/expired is not.
 */
function isCheckoutSuccess(eventType: string, payload: WebhookPayload): boolean {
  if (eventType !== 'checkout.completed' && eventType !== 'checkout.updated') return false
  const status = payload?.data?.status
  if (status == null || status === '') return eventType === 'checkout.completed'
  return CHECKOUT_SUCCESS_STATUSES.has(String(status))
}

/**
 * Events that write a tier. Without POLAR_PRO_PRODUCT_ID every product maps
 * to free and a 200 ack drops the payment on the floor — Polar will not retry.
 */
function eventRequiresProProductId(eventType: string, payload: WebhookPayload): boolean {
  if (eventType === 'subscription.revoked') return false
  if (eventType.startsWith('subscription.')) return true
  if (eventType === 'order.paid' || eventType === 'order.refunded') return true
  return isCheckoutSuccess(eventType, payload)
}

/** UI locale stamped at checkout (polar.ts metadata.locale) — undefined for pre-locale subscriptions. */
function getLocale(p: WebhookPayload): string | undefined {
  const fromMetadata = p?.data?.metadata?.locale
  return typeof fromMetadata === 'string' && fromMetadata ? fromMetadata : undefined
}

/**
 * While Polar says `trialing`, the row's period end is the trial end
 * (`trial_end`, else the period end Polar sent). After the trial converts,
 * the renewal date is `current_period_end` again.
 */
function subscriptionPeriodEnd(data: WebhookPayload): string | null {
  if (String(data?.status ?? '') === 'trialing') {
    if (typeof data?.trial_end === 'string' && data.trial_end) return data.trial_end
  }
  return typeof data?.current_period_end === 'string' ? data.current_period_end : null
}

/** So a later status read can tell a trial checkout from a paid one. */
function trialMarker(data: WebhookPayload): { trial: boolean; trial_end: string | null } {
  const meta = data?.metadata?.trial
  const metaTrial = meta === true || meta === 'true'
  const trialEnd = typeof data?.trial_end === 'string' && data.trial_end ? data.trial_end : null
  const trialing = String(data?.status ?? '') === 'trialing'
  return { trial: trialing || metaTrial || trialEnd !== null, trial_end: trialEnd }
}

/** A trial checkout carries the trial marker from the moment it is opened; the trial begins with a finished checkout or a live subscription. */
function trialBegan(eventType: string, payload: WebhookPayload): boolean {
  if (eventType.startsWith('checkout.')) return isCheckoutSuccess(eventType, payload)
  const status = payload?.data?.status
  return status !== 'incomplete' && status !== 'incomplete_expired'
}

export async function POST(request: NextRequest) {
  let payload: WebhookPayload = null
  try {
    if (!process.env.POLAR_WEBHOOK_SECRET) {
      console.error('[Polar] POLAR_WEBHOOK_SECRET is not configured')
      return NextResponse.json(
        { error: 'POLAR_WEBHOOK_SECRET is not configured', missing: ['POLAR_WEBHOOK_SECRET'] },
        { status: 503 },
      )
    }

    const rawBody = await request.text()
    const signatureValid = PolarClient.validateWebhookSignature(rawBody, {
      id: request.headers.get('webhook-id'),
      timestamp: request.headers.get('webhook-timestamp'),
      signature: request.headers.get('webhook-signature'),
    })
    if (!signatureValid) {
      console.error('[Polar] Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    payload = JSON.parse(rawBody)
    const eventType = String(payload?.type ?? '')
    const userId = getUserId(payload)
    if (await teacherIsQa(userId, payload)) {
      payload.data = payload.data ?? {}
      payload.data.metadata = { ...(payload.data.metadata ?? {}), is_test_account: true }
    }

    if (eventRequiresProProductId(eventType, payload) && !process.env.POLAR_PRO_PRODUCT_ID) {
      console.error(`[Polar] POLAR_PRO_PRODUCT_ID is not configured — refusing to ack ${eventType}`)
      return NextResponse.json(
        { error: 'POLAR_PRO_PRODUCT_ID is not configured', missing: ['POLAR_PRO_PRODUCT_ID'] },
        { status: 503 },
      )
    }

    console.log(`[Polar] Event: ${eventType}`, { userId })

    if (isYearProduct(getProductId(payload))) {
      await handleYearEvent({ eventType, data: payload.data, userId, capture: (event) => captureFunnel(payload, userId, event) })
      await logSubscriptionEvent({
        userId,
        eventType,
        subscriptionId: String(payload?.data?.id ?? ''),
        payload: { event_type: eventType, user_id: userId, plan: 'year', ...polarRevenueProps(payload?.data) },
      })
      return NextResponse.json({ received: true })
    }

    if (eventType.startsWith('subscription.') && isForeignProduct(payload)) {
      console.log(`[Polar] Ignoring ${eventType} for non-Teacher-Pro product ${getProductId(payload)}`, { userId })
      return NextResponse.json({ received: true, ignored: 'foreign_product' })
    }

    if (!userId && GRANTING_EVENTS.has(eventType) && getTierFromProductId(getProductId(payload)) === 'pro') {
      const data = payload?.data ?? {}
      const subscriptionId = data.subscription_id ?? data.id
      try {
        await notifyAdmins(unmappedProNotice({
          eventType,
          email: data.customer?.email ?? data.customer_email ?? null,
          subscriptionId: subscriptionId != null ? String(subscriptionId) : null,
        }))
      } catch (err) {
        console.error('[Polar] unmapped-event notification threw:', err)
      }
    }

    switch (eventType) {
      case 'subscription.created':
      case 'subscription.active':
      case 'subscription.uncanceled':
      case 'subscription.resumed': {
        const trialCounted = await trialAlreadyCounted(payload, userId)
        await handleSubscriptionActive(payload, userId)
        if (eventType === 'subscription.active') await trackProConversion(payload, userId)
        if (!trialCounted) await trackProTrial(payload, userId)
        break
      }
      case 'subscription.updated':
      case 'subscription.cycled':
      case 'subscription.paused': {
        const trialCounted = await trialAlreadyCounted(payload, userId)
        await handleSubscriptionUpdated(payload, userId)
        if (mapStatus(payload?.data?.status) === 'past_due') {
          try {
            await maybeSendPaymentFailedEmail({ payload, userId })
          } catch (err) {
            console.error('[Polar] dunning email threw:', err)
          }
          trackPastDue(payload, userId)
        } else if (!trialCounted) {
          await trackProTrial(payload, userId)
        }
        break
      }
      case 'subscription.past_due':
        await handleSubscriptionUpdated(payload, userId)
        // Churn guard: the row flip alone tells nobody. Email the teacher a
        // one-click card-update link; deduped per subscription per 72h inside.
        // A failure here must not fail the webhook — the state write above
        // already landed, and Polar will redeliver the event.
        try {
          await maybeSendPaymentFailedEmail({ payload, userId })
        } catch (err) {
          console.error('[Polar] dunning email threw:', err)
        }
        trackPastDue(payload, userId)
        break
      case 'subscription.canceled':
        await handleSubscriptionCanceled(payload, userId)
        await trackTrialCancelOrExpiry(payload, userId)
        trackSubscriptionEnded('canceled', payload, userId)
        break
      case 'subscription.revoked':
        await handleSubscriptionRevoked(payload, userId)
        await trackTrialExpired(payload, userId)
        trackSubscriptionEnded('revoked', payload, userId)
        break
      case 'order.created':
        break
      case 'order.paid':
        await handleOrderPaid(payload, userId)
        trackOrderPaid(payload, userId)
        break
      case 'order.refunded':
        await handleOrderRefunded(payload, userId)
        break
      case 'checkout.created':
        trackCheckoutStatus(eventType, payload, userId)
        break
      case 'checkout.completed':
      case 'checkout.updated':
        trackCheckoutStatus(eventType, payload, userId)
        if (isCheckoutSuccess(eventType, payload)) {
          await handleCheckoutCompleted(payload, userId)
          await trackCheckoutGrant(payload, userId)
        }
        break
      default:
        console.log(`[Polar] Unhandled event: ${eventType}`)
    }

    const marker = trialMarker(payload?.data)
    await logSubscriptionEvent({
      userId,
      eventType,
      subscriptionId: String(payload?.data?.id ?? ''),
      payload: { event_type: eventType, user_id: userId, trial: marker.trial && trialBegan(eventType, payload), trial_end: marker.trial_end, ...(payload?.data?.cancel_at_period_end === true ? { cancel_at_period_end: true } : {}), ...polarRevenueProps(payload?.data), ...polarCancelRecord(payload?.data) },
    })

    return NextResponse.json({ received: true })
  } catch (error) {
    if (isMissingAccountError(error)) {
      const eventType = String(payload?.type ?? '')
      const { subscriptionId } = await handleEventWithoutAccount(eventType, payload?.data ?? {})
      await logSubscriptionEvent({ userId: null, eventType, subscriptionId, payload: { event_type: eventType, account_deleted: true } })
      return NextResponse.json({ received: true, ignored: 'account_deleted' })
    }
    console.error('[Polar] Webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * `edu_pro_checkout_succeeded` + `checkout_complete` + `paid` — analytics only,
 * after the entitlement write landed. Fires from the `subscription.active`
 * envelope (direct paid checkout) AND from handleSubscriptionUpdated on the
 * stored trialing→active flip (trial conversion — Polar delivers it inside
 * `subscription.updated`, never re-sending `subscription.active`). Only for
 * the Pro product. Never throws: a 500 here would make Polar redeliver and
 * re-run the state writes.
 */
async function trackProConversion(
  payload: WebhookPayload,
  userId?: string,
  opts: { trialConverted?: boolean; via?: string } = {},
) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const subId = String(payload?.data?.id ?? '')
    if (mapStatus(payload?.data?.status) === 'trialing' || !firstWebhookTelemetry(`paid:${subId || userId}`)) return
    // A stored trialing→active flip IS a trial conversion by definition, even
    // when the payload's metadata/trial_end markers are absent.
    const trialConverted = opts.trialConverted ?? trialMarker(payload?.data).trial
    // Durable funnel terminal step (subscription_events), first paid activation only.
    await recordTeacherTrialFunnelStep({
      userId,
      eventType: TEACHER_SUBSCRIPTION_ACTIVE_EVENT,
      subscriptionId: subId,
      payload: {
        trial_converted: trialConverted,
        locale: getLocale(payload) ?? null,
        ...(opts.via ? { via: opts.via } : {}),
      },
      dedupe: 'ever',
    })
    captureFunnel(payload, userId, withRevenue(buildProCheckoutSucceededEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildCheckoutCompleteEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildPaidEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildTeacherProUpgradedEvent(userId, subId, getLocale(payload)), payload?.data))
    if (trialConverted) {
      captureFunnel(payload, userId, withRevenue(buildTeacherTrialConvertedEvent(userId, subId), payload?.data))
    }
  } catch (err) {
    console.error('[Polar] conversion telemetry threw:', err)
  }
}

// Polar sends created, active and updated for one new trial within seconds; only the first may count it.
async function trialAlreadyCounted(payload: WebhookPayload, userId?: string): Promise<boolean> {
  if (!userId || mapStatus(payload?.data?.status) !== 'trialing') return false
  return subscriptionTrialAlreadyCounted(userId, String(payload?.data?.id ?? ''))
}

/**
 * `edu_pro_trial_succeeded` + `trial_activated` + `teacher_trial_started` — Polar granted
 * the 14-day trial; once per subscription across Polar's event burst. Never throws.
 */
async function trackProTrial(payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const subId = String(payload?.data?.id ?? '')
    if (mapStatus(payload?.data?.status) !== 'trialing' || !firstWebhookTelemetry(`trial:${subId || userId}`)) return
    // Durable funnel step (subscription_events): the 14-day Polar trial actually
    // started. Once per teacher — subscription.updated redeliveries stay silent.
    await recordTeacherTrialFunnelStep({
      userId,
      eventType: TEACHER_TRIAL_STARTED_EVENT,
      subscriptionId: subId,
      payload: { trial_end: trialMarker(payload?.data).trial_end, locale: getLocale(payload) ?? null },
      dedupe: 'ever',
    })
    captureFunnel(payload, userId, withRevenue(buildProTrialSucceededEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildTrialActivatedEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildTrialStartEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildTeacherTrialStartedEvent(userId, subId), payload?.data))
    captureFunnel(payload, userId, withRevenue(buildTrialStartedEvent(userId, subId, getLocale(payload)), payload?.data))
    // Same identity rewrite as the other trial steps: Polar metadata carries the
    // browser person, and a raw teacherId distinctId splits the funnel.
    captureFunnel(
      payload,
      userId,
      buildTeacherFunnelStepEvent({
        teacherId: userId,
        step: 'trial_started',
        isTestAccount: false,
        locale: getLocale(payload),
      }),
    )
  } catch (err) {
    console.error('[Polar] trial telemetry threw:', err)
  }
}

/**
 * A cancel while the trial is still on is `trial_canceled` (Pro stays until
 * trial_end). `trial_expired` is only a lapse: the trial ended with no paid
 * period after it. Never throws.
 */
async function trackTrialCancelOrExpiry(payload: WebhookPayload, userId?: string) {
  const data = payload?.data ?? {}
  const marker = trialMarker(data)
  const kind = classifyPolarTrialCancel({
    status: String(data?.status ?? ''),
    trial: marker.trial,
    trial_end: marker.trial_end,
    current_period_end: typeof data?.current_period_end === 'string' ? data.current_period_end : null,
    cancel_at_period_end: data?.cancel_at_period_end === true,
  }, Date.now())
  if (kind === 'scheduled') await trackTrialCanceled(payload, userId)
  else if (kind === 'lapsed') await trackTrialExpired(payload, userId)
}

async function trackTrialCanceled(payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const data = payload?.data ?? {}
    const marker = trialMarker(data)
    const endsAt = (typeof data?.ends_at === 'string' && data.ends_at)
      || (typeof data?.current_period_end === 'string' && data.current_period_end)
      || marker.trial_end
    const daysLeft = polarTrialDaysLeft(endsAt, Date.now())
    const subId = String(data?.id ?? '')
    const reason = typeof data?.customer_cancellation_reason === 'string' ? data.customer_cancellation_reason : null
    await recordTeacherTrialFunnelStep({
      userId,
      eventType: TEACHER_TRIAL_CANCELED_EVENT,
      subscriptionId: subId,
      payload: { days_left: daysLeft, trial_end: marker.trial_end, ends_at: endsAt, cancel_reason: reason, status: String(data?.status ?? '') },
      dedupe: 'ever',
    })
    captureFunnel(payload, userId, withRevenue(buildTrialCanceledEvent(userId, subId, {
      days_left: daysLeft,
      ends_at: endsAt,
      cancel_reason: reason,
    }), data))
  } catch (err) {
    console.error('[Polar] trial_canceled telemetry threw:', err)
  }
}

async function trackTrialExpired(payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const data = payload?.data ?? {}
    const marker = trialMarker(data)
    const periodEnd = typeof data?.current_period_end === 'string' ? data.current_period_end : null
    if (!isPolarTrialLapse({
      status: String(data?.status ?? ''),
      trial: marker.trial,
      trial_end: marker.trial_end,
      current_period_end: periodEnd,
    })) return
    const subId = String(data?.id ?? '')
    // Durable funnel step: the trial lapsed without converting (once per teacher).
    await recordTeacherTrialFunnelStep({
      userId,
      eventType: TEACHER_TRIAL_EXPIRED_EVENT,
      subscriptionId: subId,
      payload: { trial_end: marker.trial_end, status: String(data?.status ?? '') },
      dedupe: 'ever',
    })
    captureFunnel(payload, userId, withRevenue(buildTrialExpiredEvent(userId, subId), data))
  } catch (err) {
    console.error('[Polar] trial_expired telemetry threw:', err)
  }
}

/**
 * `subscription_past_due` — Polar flagged a Pro renewal past due. The dunning
 * path's opening step in analytics: pairs with the `payment_recovered` that a
 * fixed card produces, so the two measure dunning efficacy end to end.
 * Never throws.
 */
function trackPastDue(payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const subId = String(payload?.data?.id ?? '')
    captureFunnel(payload, userId, withRevenue(buildSubscriptionPastDueEvent(userId, subId), payload?.data))
  } catch (err) {
    console.error('[Polar] past_due telemetry threw:', err)
  }
}

/**
 * `payment_recovered` — a past_due Pro subscription flipped back to active.
 * Fires only on the transition (the row read happened before the upsert), so
 * Polar redeliveries stay silent. Never throws.
 */
function trackPaymentRecovered(payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const subId = String(payload?.data?.id ?? '')
    captureFunnel(payload, userId, withRevenue(buildPaymentRecoveredEvent(userId, subId), payload?.data))
  } catch (err) {
    console.error('[Polar] recovery telemetry threw:', err)
  }
}

/**
 * `polar_order_paid` — every paid Pro order (first payment and renewals) with
 * amount/currency/product and `revenue` in major units. Never throws.
 */
function trackOrderPaid(payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    captureFunnel(payload, userId, buildPolarOrderPaidEvent(userId, payload?.data))
  } catch (err) {
    console.error('[Polar] order telemetry threw:', err)
  }
}

/** `polar_subscription_canceled|revoked` for any Pro cancel, trial or paid. Never throws. */
function trackSubscriptionEnded(kind: 'canceled' | 'revoked', payload: WebhookPayload, userId?: string) {
  try {
    if (!userId || getTierFromProductId(getProductId(payload)) !== 'pro') return
    const data = payload?.data ?? {}
    captureFunnel(payload, userId, buildPolarSubscriptionEndedEvent(kind, userId, data, trialMarker(data).trial))
  } catch (err) {
    console.error('[Polar] cancel telemetry threw:', err)
  }
}

/**
 * `polar_checkout_status` — Polar-side checkout state (open/confirmed/succeeded/
 * failed/expired), so a started checkout that never paid shows where it died.
 * Pro product only. Never throws.
 */
function trackCheckoutStatus(eventType: string, payload: WebhookPayload, userId?: string) {
  try {
    if (getTierFromProductId(getProductId(payload)) !== 'pro') return
    captureFunnel(payload, userId, buildPolarCheckoutStatusEvent(userId, eventType, payload?.data))
  } catch (err) {
    console.error('[Polar] checkout status telemetry threw:', err)
  }
}

/** Tell the owner about a Pro subscription change. Never throws and never blocks the webhook. */
const GRANTING_EVENTS = new Set(['subscription.created', 'subscription.active', 'subscription.uncanceled', 'order.paid'])

async function tellAdminsAboutPro(payload: WebhookPayload, event: 'trial' | 'paid' | 'ended') {
  if (getTierFromProductId(getProductId(payload)) !== 'pro') return
  const data = payload?.data ?? {}
  try {
    await notifyAdmins(proNotice({
      event,
      email: data.customer?.email ?? null,
      subscriptionId: data.id != null ? String(data.id) : null,
    }))
  } catch (err) {
    console.error('[Polar] admin notification threw:', err)
  }
}

async function handleSubscriptionActive(payload: WebhookPayload, userId?: string) {
  if (!userId) {
    console.warn('[Polar] subscription active — no user_id in metadata/customer.external_id')
    return
  }
  const data = payload?.data ?? {}
  const wasPastDue = await subscriptionRowIsPastDue(userId)
  await upsertSubscription({
    userId,
    tier: getTierFromProductId(getProductId(payload)),
    status: mapStatus(data.status),
    providerSubscriptionId: String(data.id ?? ''),
    providerProductId: getProductId(payload),
    currentPeriodEnd: subscriptionPeriodEnd(data),
    cancelAtPeriodEnd: Boolean(data.cancel_at_period_end ?? false),
    eventAt: getEventAt(payload),
  })
  if (wasPastDue && mapStatus(data.status) === 'active') trackPaymentRecovered(payload, userId)
  await tellAdminsAboutPro(payload, mapStatus(data.status) === 'trialing' ? 'trial' : 'paid')
}

async function handleSubscriptionUpdated(payload: WebhookPayload, userId?: string) {
  if (!userId) {
    console.warn('[Polar] subscription updated — no user_id in metadata/customer.external_id')
    return
  }
  const data = payload?.data ?? {}
  // Read the stored status BEFORE the upsert: the previous→next transition is
  // the signal for two events Polar only delivers inside this catch-all
  // envelope. `subscription.updated` fires for EVERY change (Polar docs: it is
  // the catch-all for active/cycled/canceled/past_due/revoked/...); Polar does
  // NOT re-send `subscription.active` when a trial flips to paid.
  const previousStatus = await subscriptionRowStatus(userId)
  await upsertSubscription({
    userId,
    tier: getTierFromProductId(getProductId(payload)),
    status: mapStatus(data.status),
    providerSubscriptionId: String(data.id ?? ''),
    providerProductId: getProductId(payload),
    currentPeriodEnd: subscriptionPeriodEnd(data),
    cancelAtPeriodEnd: Boolean(data.cancel_at_period_end ?? false),
    eventAt: getEventAt(payload),
  })
  const nextStatus = mapStatus(data.status)
  // Polar's dunning retry that succeeds surfaces as subscription.updated with
  // status active (not subscription.active), so recovery is detected here too.
  if (previousStatus === 'past_due' && nextStatus === 'active') trackPaymentRecovered(payload, userId)
  // THE trial→paid conversion. Writer-key ≠ reader-key fix (audit 2026-11-23):
  // the funnel's terminal conversion step used to listen only on the
  // `subscription.active` envelope, but a converting trial arrives as
  // `subscription.updated` / `subscription.cycled` with status active — so
  // teacher_trial_converted / teacher_subscription_active could NEVER fire and
  // the funnel read 0 conversions forever. The stored trialing→active flip is
  // the unified key: it fires exactly once no matter which envelope carries it
  // (a later cycled/redelivery reads an already-active row and stays silent),
  // and the durable step's dedupe:'ever' keeps it once even if Polar ever does
  // send subscription.active for the same conversion.
  if (previousStatus === 'trialing' && nextStatus === 'active') {
    await trackProConversion(payload, userId, { trialConverted: true, via: 'subscription.updated' })
  }
}

/**
 * End-of-period cancellation: status stays 'active' until the period ends,
 * so we keep Pro and only record cancel_at_period_end. The later
 * subscription.revoked event performs the actual downgrade.
 */
async function handleSubscriptionCanceled(payload: WebhookPayload, userId?: string) {
  if (!userId) {
    console.warn('[Polar] subscription canceled — no user_id in metadata/customer.external_id')
    return
  }
  const data = payload?.data ?? {}
  await upsertSubscription({
    userId,
    tier: getTierFromProductId(getProductId(payload)),
    status: mapStatus(data.status),
    providerSubscriptionId: String(data.id ?? ''),
    providerProductId: getProductId(payload),
    currentPeriodEnd: subscriptionPeriodEnd(data),
    cancelAtPeriodEnd: true,
    eventAt: getEventAt(payload),
    onlyForStoredSubscription: true,
  })
}

async function handleSubscriptionRevoked(payload: WebhookPayload, userId?: string) {
  if (!userId) {
    console.warn('[Polar] subscription revoked — no user_id in metadata/customer.external_id')
    return
  }
  const data = payload?.data ?? {}
  await upsertSubscription({
    userId,
    tier: 'free',
    status: 'canceled',
    providerSubscriptionId: String(data.id ?? ''),
    cancelAtPeriodEnd: false,
    eventAt: getEventAt(payload),
    onlyForStoredSubscription: true,
  })
  await tellAdminsAboutPro(payload, 'ended')
}

/**
 * Belt-and-braces Pro grant from a paid order. `order.created` is ignored: it fires
 * before payment. A $0 order (trial start) may only stamp an existing row; the
 * subscription events own trialing.
 */
async function handleOrderPaid(payload: WebhookPayload, userId?: string) {
  if (!userId) {
    console.warn('[Polar] order paid — no user_id in metadata/customer.external_id')
    return
  }
  const data = payload?.data ?? {}
  if (getTierFromProductId(getProductId(payload)) !== 'pro') return
  await grantProFromOrder({ userId, providerOrderId: String(data.id ?? ''), allowGrant: isPaidOrder(payload) })
}

/** A replay, or a Polar dispute-prevention refund that already ended the sub, is not a failure. */
function polarSubscriptionAlreadyEnded(err: unknown): boolean {
  if (!(err instanceof PolarApiError)) return false
  if (err.status !== 404 && err.status !== 409 && err.status !== 422) return false
  return /already|revoked|canceled|cancelled|not active|inactive/i.test(err.body)
}

/**
 * A Polar refund returns money but leaves the subscription running, so a full
 * refund ends Pro here and revokes the subscription in Polar; a partial one is
 * goodwill and keeps Pro. Polar then sends subscription.revoked, which repeats
 * the same downgrade.
 */
async function handleOrderRefunded(payload: WebhookPayload, userId?: string) {
  if (getTierFromProductId(getProductId(payload)) !== 'pro') return
  const data = payload?.data ?? {}
  const full = String(data.status ?? '') === 'refunded'
  const subscriptionId = data.subscription_id != null && String(data.subscription_id) ? String(data.subscription_id) : null
  const email = data.customer?.email ?? null
  let revoked = false
  if (full && subscriptionId) {
    if (userId) {
      try {
        await upsertSubscription({
          userId,
          tier: 'free',
          status: 'canceled',
          providerSubscriptionId: subscriptionId,
          cancelAtPeriodEnd: false,
          eventAt: getEventAt(payload),
          onlyForStoredSubscription: true,
        })
      } catch (err) {
        // A deleted account has no row to downgrade, but its plan must still end below.
        if (!isMissingAccountError(err)) throw err
      }
    }
    try {
      await getPolarClient().revokeSubscription(subscriptionId)
      revoked = true
    } catch (err) {
      if (polarSubscriptionAlreadyEnded(err)) {
        revoked = true
      } else {
        console.error('[Polar] revoke after refund failed:', err)
        await notifySafely(refundRevokeFailedNotice({ email, subscriptionId }))
      }
    }
  } else if (full) {
    console.error('[Polar] full refund has no subscription id — cannot stop renewal')
    await notifySafely(refundRevokeFailedNotice({ email, subscriptionId: String(data.id ?? 'unknown') }))
  }
  const amount = data.refunded_amount
  await notifySafely(refundNotice({
    full,
    revoked,
    email,
    orderId: String(data.id ?? subscriptionId ?? 'unknown'),
    amountCents: typeof amount === 'number' ? amount : null,
  }))
}

async function notifySafely(notice: Parameters<typeof notifyAdmins>[0]) {
  try {
    await notifyAdmins(notice)
  } catch (err) {
    console.error('[Polar] admin notification threw:', err)
  }
}

/**
 * Checkout completion is the grant backstop when subscription.active is late
 * or not subscribed on the Polar endpoint. Does not full-upsert over a row
 * subscription.active already wrote (see grantProFromCheckout).
 */
async function handleCheckoutCompleted(payload: WebhookPayload, userId?: string) {
  if (!userId) {
    console.warn('[Polar] checkout completed — no user_id in metadata, external_customer_id, or customer.external_id')
    return
  }
  const productId = getProductId(payload)
  if (getTierFromProductId(productId) !== 'pro') return
  const data = payload?.data ?? {}
  const marker = trialMarker(data)
  const subscriptionId = data.subscription_id != null && String(data.subscription_id)
    ? String(data.subscription_id)
    : null
  const orderId = data.order_id != null && String(data.order_id) ? String(data.order_id) : null
  await grantProFromCheckout({
    userId,
    status: marker.trial ? 'trialing' : 'active',
    providerSubscriptionId: subscriptionId,
    providerOrderId: orderId,
    providerProductId: productId,
    currentPeriodEnd: marker.trial_end,
  })
}

/**
 * Same conversion events as subscription.active, so a checkout completion
 * that never gets a subscription.active still moves checkout_complete.
 * Uses subscription_id when Polar sent one (data.id on this event is the
 * checkout id). Never throws.
 */
async function trackCheckoutGrant(payload: WebhookPayload, userId?: string) {
  const data = payload?.data ?? {}
  const subscriptionId = data.subscription_id != null && String(data.subscription_id)
    ? String(data.subscription_id)
    : String(data.id ?? '')
  const marker = trialMarker(data)
  const shaped = {
    ...payload,
    data: { ...data, id: subscriptionId, status: marker.trial ? 'trialing' : 'active' },
  }
  if (marker.trial) await trackProTrial(shaped, userId)
  else await trackProConversion(shaped, userId)
}
