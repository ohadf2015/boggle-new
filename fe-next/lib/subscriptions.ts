/**
 * Subscription management for LexiClash teachers.
 * Ported from standalone teacher-dashboard repo.
 *
 * Reads subscription state from the `subscriptions` table in Supabase.
 * Provides tier checking and limit enforcement.
 */

import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { getTierConfig } from './education/tierConfig'
import { FREE_TIER_LIMITS } from './education/freeTierLimits'
import { resolveProEntitlement, type SubscriptionSource } from './education/proGrant'
import { teacherHasProAccess } from './education/accessTrialServer'
import { teacherPlanAccess } from './education/teacherPlanAccessServer'
import { NO_PLAN_CLASS_LIMIT } from './education/teacherPlanRule'
import { seatVerdict } from '@/lib/education/liveLessonSeats'
import { readFreeCapSeatCount } from '@/lib/education/activeSeatCount'

export type SubscriptionStatus = 'active' | 'past_due' | 'canceled' | 'paused' | 'trialing'
export type Tier = 'free' | 'pro'

export interface TeacherSubscription {
  tier: Tier
  status: SubscriptionStatus
  classes_limit: number | null // null = unlimited
  students_limit_per_class: number | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  /** One-tap cancel-reason chip the teacher picked after cancelling ('chip' source), else null. */
  cancel_reason: string | null
  has_pro: boolean
  /** Who owns the row's lifecycle: the payment provider, or an admin grant with a hard deadline. */
  source: SubscriptionSource
  /** Set only for an admin grant whose deadline has passed (the row still says pro/active). */
  grant_expired: boolean
  /** The read failed: callers that gate on Pro must answer "try again", not "upgrade". */
  lookup_failed?: boolean
}

/**
 * Check a teacher's current subscription status.
 * Defaults to 'free' tier if no record exists.
 */
export async function checkTeacherSubscription(
  userId: string
): Promise<TeacherSubscription> {
  // `subscriptions` SELECT is own-row-only, but this is called with a userId the server has
  // already authorised — self, or the teacher who owns a classroom someone is joining. In
  // that second case the reader is the STUDENT, so on the request-scoped client the teacher's
  // row is invisible and a Pro teacher silently degrades to the free student cap.
  // Entitlement limits are not user data; read them with service-role where available.
  const supabase = createAdminClient() ?? (await createClient())

  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .single()

  // No subscription record → free tier
  if (error || !data) {
    const freeConfig = getTierConfig('free')
    const lookupFailed = !!error && (error as { code?: string }).code !== 'PGRST116'
    return {
      ...(lookupFailed ? { lookup_failed: true } : {}),
      tier: 'free',
      status: 'active',
      classes_limit: freeConfig.classes_limit,
      students_limit_per_class: freeConfig.students_limit_per_class,
      current_period_end: null,
      cancel_at_period_end: false,
      cancel_reason: null,
      has_pro: false,
      source: 'polar',
      grant_expired: false,
    }
  }

  // One rule for "is this teacher Pro": provider rows on tier + active or
  // trialing, admin grants also on their deadline. See lib/education/proGrant.ts.
  const entitlement = resolveProEntitlement(data, Date.now())
  const freeConfig = getTierConfig('free')

  return {
    tier: data.tier as Tier,
    status: data.status as SubscriptionStatus,
    classes_limit: entitlement.hasPro ? null : freeConfig.classes_limit,
    students_limit_per_class: entitlement.hasPro ? null : freeConfig.students_limit_per_class,
    current_period_end: data.current_period_end,
    cancel_at_period_end: data.cancel_at_period_end,
    cancel_reason: typeof data.cancel_reason === 'string' ? data.cancel_reason : null,
    has_pro: entitlement.hasPro,
    source: entitlement.source,
    grant_expired: entitlement.expired,
  }
}

/**
 * Check if a teacher can create a new class.
 *
 * A teacher who has neither Pro nor the kept free plan gets `needsCard`: they start the
 * card trial first (lib/education/teacherPlanRule.ts).
 *
 * Grandfathering rule: caps apply only to NEW classes going forward.
 * A free teacher under the class limit can create one more.
 * At or over it they are blocked from adding, but keep every class they already have
 * (grandfathering — tightening the tier must never delete someone's work).
 * (This is equivalent to: allow iff currentCount < freeLimit, since at enforcement time
 * currentCount is their actual existing count.)
 *
 * Returns { allowed, reason, currentCount, limit }.
 */
export async function canCreateClass(
  userId: string
): Promise<{
  allowed: boolean
  reason?: string
  currentCount: number
  limit: number | null
  needsCard?: boolean
}> {
  const supabase = await createClient()
  const subscription = await checkTeacherSubscription(userId)

  // Count current classes
  const { count } = await supabase
    .from('classrooms')
    .select('*', { count: 'exact', head: true })
    .eq('teacher_id', userId)

  const currentCount = count || 0

  const access = await teacherPlanAccess(userId, subscription)
  if (access === 'pro') {
    return { allowed: true, currentCount, limit: null }
  }
  if (access === 'needs_card') {
    return {
      allowed: false,
      needsCard: true,
      reason: 'Start your free trial of Teacher Pro to create a class.',
      currentCount,
      limit: NO_PLAN_CLASS_LIMIT,
    }
  }

  const limit = subscription.classes_limit ?? FREE_TIER_LIMITS.classes

  // Grandfathering: allow creation only if under the free limit
  if (currentCount >= limit) {
    return {
      allowed: false,
      reason: `You've reached the free tier limit of ${limit} classes. Upgrade to Pro for unlimited classes.`,
      currentCount,
      limit,
    }
  }

  return { allowed: true, currentCount, limit }
}

/**
 * Check if a teacher can add a student to a classroom.
 *
 * Grandfathering rule: caps apply only to NEW students going forward.
 * A free teacher's classroom under the student limit can accept one more.
 * A free teacher's classroom at or over the student limit is blocked from adding more.
 *
 * Returns { allowed, reason, currentCount, limit }.
 */
export async function canAddStudent(
  classroomId: string,
  options: { liveLesson?: boolean } = {}
): Promise<{
  allowed: boolean
  reason?: string
  currentCount: number
  limit: number | null
  /** Admitted past the free cap because the class is in a live lesson (see liveLessonSeats.ts). */
  overCap?: boolean
}> {
  // Service-role, not the request-scoped client. The only caller is the join route, where
  // the person being counted is by definition NOT yet a member and not the teacher — and RLS
  // answers such a user with nothing. `classroom_memberships` SELECT is
  // `auth.uid() = student_id OR is_classroom_owner(...)`, so the count came back 0 for a
  // classroom that has members and this cap never once fired. The `classrooms` read only
  // resolved via a blanket "any signed-in user may read any classroom with a join_code"
  // policy clause, which is exactly the enumeration hole we want to remove.
  //
  // This is a capacity check the server runs on the TEACHER's behalf, not a read the joining
  // student is entitled to make.
  const admin = createAdminClient()
  if (!admin) {
    return {
      allowed: false,
      reason: 'service role key not configured',
      currentCount: 0,
      limit: FREE_TIER_LIMITS.studentsPerClass,
    }
  }

  // Get the classroom to find its teacher
  const { data: classroomData, error: classroomError } = await admin
    .from('classrooms')
    .select('teacher_id')
    .eq('id', classroomId)

  if (classroomError || !classroomData || classroomData.length === 0) {
    return {
      allowed: false,
      reason: 'Classroom not found',
      currentCount: 0,
      limit: FREE_TIER_LIMITS.studentsPerClass,
    }
  }

  const teacherId = classroomData[0].teacher_id
  const subscription = await checkTeacherSubscription(teacherId)

  // Count current students in this classroom. The teacher's own membership (a
  // teacher joining their own class with the student join code — first seen with
  // the first paying teacher, 2026-09-09) is a preview, not a student seat, and
  // must not burn one seat of the free cap.
  const { count } = await admin
    .from('classroom_memberships')
    .select('*', { count: 'exact', head: true })
    .eq('classroom_id', classroomId)
    .neq('student_id', teacherId)

  const activeCount = await readFreeCapSeatCount(admin, classroomId)
  const currentCount = activeCount ?? (count || 0)

  if (await teacherHasProAccess(teacherId, subscription)) {
    return { allowed: true, currentCount, limit: null }
  }

  const limit = subscription.students_limit_per_class ?? FREE_TIER_LIMITS.studentsPerClass

  // A live lesson admits past the free cap (up to a ceiling) rather than turning a
  // student in the room away. See lib/education/liveLessonSeats.ts.
  const verdict = seatVerdict(currentCount, limit, options.liveLesson === true)
  if (verdict === 'live_overflow') {
    return { allowed: true, overCap: true, currentCount, limit }
  }

  // Grandfathering: allow addition only if under the free limit
  if (verdict === 'full') {
    return {
      allowed: false,
      reason: `This classroom has reached the free tier limit of ${limit} students.`,
      currentCount,
      limit,
    }
  }

  return { allowed: true, currentCount, limit }
}

/**
 * Upsert a subscription record (called from webhook handler).
 *
 * Note: the DB columns are still named `lemon_squeezy_*` (a rename migration on
 * the live DB isn't worth the risk), but they now store whichever payment
 * provider is active — Polar after the 2026-08-09 pivot.
 */
export async function upsertSubscription({
  userId,
  tier,
  status,
  providerSubscriptionId,
  providerOrderId,
  providerProductId,
  currentPeriodEnd,
  cancelAtPeriodEnd,
  eventAt,
  onlyForStoredSubscription,
}: {
  userId: string
  tier: Tier
  status: SubscriptionStatus
  providerSubscriptionId?: string | null
  providerOrderId?: string | null
  providerProductId?: string | null
  currentPeriodEnd?: string | null
  cancelAtPeriodEnd?: boolean
  /** Provider `modified_at` of the event; an older event than the row's is dropped. */
  eventAt?: string | null
  /** For ending events: drop it when the row holds a different, still-live subscription. */
  onlyForStoredSubscription?: boolean
}): Promise<void> {
  // Called only from the payment webhooks, where there is no user session — the
  // request-scoped client is `anon` there, and `subscriptions` grants writes to
  // service_role only, so this upsert was refused by RLS and threw.
  const supabase = createAdminClient() ?? (await createClient())

  if (eventAt || onlyForStoredSubscription) {
    // Webhooks arrive out of order; a delayed `updated` after a `revoked` must not resurrect Pro.
    const { data: current, error: readError } = await supabase
      .from('subscriptions')
      .select('provider_event_at,status,source,current_period_end,lemon_squeezy_subscription_id')
      .eq('user_id', userId)
      .maybeSingle()
    const row = !readError
      ? (current as { provider_event_at?: string | null; status?: string | null; source?: string | null; current_period_end?: string | null; lemon_squeezy_subscription_id?: string | null } | null)
      : null
    const lastAt = row?.provider_event_at
    if (eventAt && lastAt && Date.parse(lastAt) > Date.parse(eventAt)) {
      console.warn('[Subscription] Skipping out-of-order provider event', { userId, eventAt, lastAt })
      return
    }
    const grantRunning = row?.source === 'admin_grant' && row.status === 'active' && Date.parse(row.current_period_end ?? '') > Date.now()
    if (grantRunning && status !== 'active' && status !== 'trialing') {
      console.warn('[Subscription] Skipping an ending subscription event on a row that holds a grant or a paid year', { userId, providerSubscriptionId })
      return
    }
    const storedId = row?.lemon_squeezy_subscription_id
    const storedLive = row?.status === 'active' || row?.status === 'trialing'
    if (onlyForStoredSubscription && providerSubscriptionId && storedId && storedId !== providerSubscriptionId && storedLive) {
      console.warn('[Subscription] Skipping ending event for a subscription the row no longer holds', {
        userId,
        providerSubscriptionId,
        storedId,
      })
      return
    }
  }

  const legacyRow = {
    user_id: userId,
    tier,
    status,
    lemon_squeezy_subscription_id: providerSubscriptionId ?? null,
    lemon_squeezy_order_id: providerOrderId ?? null,
    lemon_squeezy_variant_id: providerProductId ?? null,
    current_period_end: currentPeriodEnd ?? null,
    cancel_at_period_end: cancelAtPeriodEnd ?? false,
  }

  const { error } = await supabase.from('subscriptions').upsert(
    {
      ...legacyRow,
      // A paid subscription replaces any complimentary grant on the same row and
      // takes over its lifecycle — otherwise the grant's deadline would keep
      // applying to a teacher who is now paying.
      source: 'polar',
      grant_id: null,
      ...(eventAt ? { provider_event_at: eventAt } : {}),
    },
    { onConflict: 'user_id' }
  )

  if (error && isMissingColumnError(error)) {
    // The app is deployed ahead of its schema: 20260905120000 (source/grant_id)
    // has not reached this database. supabase-migrations.yml has been failing on
    // an empty SUPABASE_ACCESS_TOKEN since July, so this is a real state, not a
    // hypothetical. A webhook that throws here stops recording every payment;
    // write the row the old way and shout, so the gap is visible in the logs.
    console.error(
      '[Subscription] subscriptions.source/grant_id missing — migration 20260905120000 not applied; writing legacy row',
      error
    )
    const retry = await supabase.from('subscriptions').upsert(legacyRow, { onConflict: 'user_id' })
    if (retry.error) {
      console.error('[Subscription] Failed to upsert (legacy row):', retry.error)
      throw retry.error
    }
    return
  }

  if (error) {
    console.error('[Subscription] Failed to upsert:', error)
    throw error
  }
}

/**
 * The stored provider-subscription status for a teacher, or null when there
 * is no row (or the read fails). The Polar webhook reads this BEFORE upserting
 * a new status: the previous→next transition is the only trustworthy signal
 * for two funnel events Polar delivers inside the catch-all
 * `subscription.updated` envelope instead of a purpose-named event —
 * past_due → active (dunning recovery) and trialing → active (trial→paid
 * conversion). Never throws: a failed read must not block the state write;
 * it only costs the analytics event.
 */
export async function subscriptionRowStatus(userId: string): Promise<string | null> {
  try {
    const supabase = createAdminClient() ?? (await createClient())
    const { data, error } = await supabase
      .from('subscriptions')
      .select('status')
      .eq('user_id', userId)
      .maybeSingle()
    if (error || !data) return null
    return (data as { status?: string }).status ?? null
  } catch (err) {
    console.error('[Subscription] subscriptionRowStatus read failed:', err)
    return null
  }
}

// Only the Polar webhook logs subscription.* rows, so one already carrying trial=true means this trial was counted.
export async function subscriptionTrialAlreadyCounted(userId: string, providerSubscriptionId: string): Promise<boolean> {
  if (!providerSubscriptionId) return false
  try {
    const supabase = createAdminClient() ?? (await createClient())
    const { data, error } = await supabase
      .from('subscription_events')
      .select('id')
      .eq('user_id', userId)
      .eq('subscription_id', providerSubscriptionId)
      .like('event_type', 'subscription.%')
      .contains('payload', { trial: true })
      .limit(1)
    if (error) return false
    return Array.isArray(data) && data.length > 0
  } catch (err) {
    console.error('[Subscription] subscriptionTrialAlreadyCounted read failed:', err)
    return false
  }
}

/**
 * True when the stored row is a past_due provider subscription right now.
 * `payment_recovered` must fire exactly once for a past_due → active flip —
 * a redelivery then reads an already-active row and stays silent.
 */
export async function subscriptionRowIsPastDue(userId: string): Promise<boolean> {
  return (await subscriptionRowStatus(userId)) === 'past_due'
}

/**
 * Belt-and-braces Pro grant from a paid ORDER event (order.paid).
 *
 * Order events arrive in the same burst as the subscription events, usually after
 * them; a full upsert here once wiped the renewal date and subscription id that
 * subscription.active had just written (first paying Teacher Pro, 2026-09-09).
 * So a provider-owned row (source polar/lemon_squeezy, or NULL) only gets the
 * order id stamped. No row, or an admin grant, gets the full upsert (a payment
 * replaces a gift), but only when the order actually charged money.
 */
export async function grantProFromOrder({
  userId,
  providerOrderId,
  allowGrant,
}: {
  userId: string
  providerOrderId: string
  /** Only a paid (non-zero) order may create or replace a row; otherwise it only stamps. */
  allowGrant: boolean
}): Promise<void> {
  const supabase = createAdminClient() ?? (await createClient())

  const { data: existing, error: readError } = await supabase
    .from('subscriptions')
    .select('tier,status,source,current_period_end,provider_event_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (readError) {
    // A read failure must not block the grant — fall through to the upsert,
    // which is idempotent and self-healing on the next event.
    console.error('[Subscription] grantProFromOrder: read failed, falling back to upsert:', readError)
  }

  if (existing && !readError && existing.source !== 'admin_grant') {
    const { error } = await supabase
      .from('subscriptions')
      .update({ lemon_squeezy_order_id: providerOrderId })
      .eq('user_id', userId)
    if (error) {
      console.error('[Subscription] grantProFromOrder: failed to stamp order id:', error)
      throw error
    }
    return
  }

  if (!allowGrant) {
    console.warn('[Subscription] grantProFromOrder: unpaid order grants nothing', { userId, providerOrderId })
    return
  }

  await upsertSubscription({
    userId,
    tier: 'pro',
    status: 'active',
    providerOrderId,
  })
}

/**
 * Belt-and-braces Pro grant from a completed checkout
 * (`checkout.completed`, or `checkout.updated` with a success status).
 *
 * Same wipe rule as grantProFromOrder: checkout events often arrive in the
 * same burst as subscription.active, and a full upsert with a null period end
 * would erase the renewal date that event just wrote. A provider-owned row is
 * only stamped with fields it is still missing, except status: a completed
 * checkout must leave status active (or trialing), because hasPro is
 * tier=pro AND active|trialing. No row, or an admin gift, gets the full
 * upsert — a payment replaces a gift.
 */
export async function grantProFromCheckout({
  userId,
  status = 'active',
  providerSubscriptionId,
  providerOrderId,
  providerProductId,
  currentPeriodEnd,
}: {
  userId: string
  status?: SubscriptionStatus
  providerSubscriptionId?: string | null
  providerOrderId?: string | null
  providerProductId?: string | null
  currentPeriodEnd?: string | null
}): Promise<void> {
  const supabase = createAdminClient() ?? (await createClient())

  const { data: existing, error: readError } = await supabase
    .from('subscriptions')
    .select('tier,status,source,current_period_end,lemon_squeezy_subscription_id')
    .eq('user_id', userId)
    .maybeSingle()

  if (readError) {
    console.error('[Subscription] grantProFromCheckout: read failed, falling back to upsert:', readError)
  }

  if (existing && !readError && existing.source !== 'admin_grant') {
    const patch: Record<string, string | boolean> = {}
    const live = existing.status === 'active' || existing.status === 'trialing'
    // An ended row re-subscribed is a new subscription: keeping the old id would
    // let its later cancel/revoke miss this row.
    if (providerSubscriptionId && (!existing.lemon_squeezy_subscription_id || !live)) {
      patch.lemon_squeezy_subscription_id = providerSubscriptionId
    }
    if (providerOrderId) patch.lemon_squeezy_order_id = providerOrderId
    if (currentPeriodEnd && (!existing.current_period_end || !live)) patch.current_period_end = currentPeriodEnd
    if (existing.tier !== 'pro') patch.tier = 'pro'
    if (!live) patch.cancel_at_period_end = false
    // hasPro requires tier=pro AND status active|trialing (proGrant.ts). A
    // revoked/canceled/past_due row that only gets tier flipped stays unpaid
    // in the product while checkout telemetry already fired. Paid completion
    // also upgrades trialing → active. Never downgrade active → trialing, and
    // never write a null period end (that wipe is why this is a patch).
    if (status === 'active' && existing.status !== 'active') {
      patch.status = 'active'
    } else if (!live) {
      patch.status = status
    }
    if (Object.keys(patch).length === 0) return
    const { error } = await supabase.from('subscriptions').update(patch).eq('user_id', userId)
    if (error) {
      console.error('[Subscription] grantProFromCheckout: failed to stamp provider row:', error)
      throw error
    }
    return
  }

  await upsertSubscription({
    userId,
    tier: 'pro',
    status,
    providerSubscriptionId,
    providerOrderId,
    providerProductId,
    currentPeriodEnd,
  })
}

/**
 * PostgREST reports a column the schema cache does not know as PGRST204; the
 * database itself says 42703. Either means "this migration has not landed here".
 */
function isMissingColumnError(error: { code?: string; message?: string }): boolean {
  if (error.code === 'PGRST204' || error.code === '42703') return true
  return /column .* does not exist|could not find the '.*' column/i.test(error.message ?? '')
}

/**
 * Log a subscription event (called from webhook handler).
 */
export async function logSubscriptionEvent({
  userId,
  eventType,
  subscriptionId,
  payload,
}: {
  userId?: string | null
  eventType: string
  subscriptionId?: string | null
  payload: Record<string, unknown>
}): Promise<boolean> {
  // Service-role for the same reason as upsertSubscription. This insert used to
  // succeed on the anon client only because the table's policy was mistakenly
  // granted to PUBLIC — the hole that also let anyone forge billing events.
  const supabase = createAdminClient() ?? (await createClient())

  const { error } = await supabase.from('subscription_events').insert({
    user_id: userId ?? null,
    event_type: eventType,
    subscription_id: subscriptionId ?? null,
    payload,
  })

  if (error) {
    console.error('[Subscription] Failed to log event:', error)
    return false
  }
  return true
}