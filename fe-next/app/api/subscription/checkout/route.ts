import { cleanAttribution } from '@/utils/eventContext';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { resolveProEntitlement } from '@/lib/education/proGrant';
import { getPolarClient, getProProductId, probeCheckoutUrl } from '@/lib/polar';
import { productionRefusesSandbox } from '@/lib/polarBillingRuntime';
import { createAdminClient } from '@/utils/supabase/admin';
import { locales, defaultLocale } from '@/i18n/config';
import { returnPathFromReferer, safeTeacherReturnPath } from '@/lib/education/checkoutReturn';
import logger from '@/utils/logger';
import { isNativeAppUserAgent } from '@/lib/native/nativeHandoff';
import { logSubscriptionEvent } from '@/lib/subscriptions';
import { withTimeout } from '@/lib/server/routeTimeout';
import { accessTrialExpiryAny } from '@/lib/education/accessTrialServer';
import { buildCheckoutTrafficTags } from '@/lib/education/checkoutTrafficTags';
import { resolveSharedCheckoutTrial, isAtCapCheckoutPlacement } from '@/lib/education/checkoutTrial';
import { entrySourceTag } from '@/lib/education/pro/upgradeEntry';
import {
  resolveCheckoutAnalyticsIdentity,
  withAnalyticsIdentity,
  type CheckoutAnalyticsIdentity,
} from '@/lib/education/checkoutAnalyticsIdentity';
import { CHECKOUT_STARTED_EVENT, checkoutStartedPayload } from '@/lib/education/abandonedCheckout';
import {
  buildProCheckoutStartedEvent,
  buildProTrialStartedEvent,
  buildCheckoutStartedEvent,
  buildCheckoutUrlReachableEvent,
  buildCheckoutUrlErrorEvent,
  buildProCheckoutFailedEvent,
  captureProFunnelServerEvent,
} from '@/lib/education/proFunnelServer';
import type { EduServerEvent } from '@/backend/utils/educationTelemetry';

const CHECKOUT_START_RECORD_TIMEOUT_MS = 1500;
const CHECKOUT_PROBE_RECORD_TIMEOUT_MS = 400;
const TEST_FLAG_LOOKUP_TIMEOUT_MS = 800;
const ACCESS_TRIAL_LOOKUP_TIMEOUT_MS = 800;

/** End of the free access window (live or past), or null when none/unknown. Never throws, never slow. */
async function accessTrialEnd(userId: string): Promise<string | null> {
  try {
    return await withTimeout(accessTrialExpiryAny(userId), ACCESS_TRIAL_LOOKUP_TIMEOUT_MS);
  } catch {
    return null;
  }
}

/**
 * profiles.is_test_account + the display name used to prefill the hosted
 * checkout (one row read, so checkout stays one DB hit). Either field is null
 * when unknown. Never throws, never slow.
 */
const TEACHER_ROLES = new Set(['teacher', 'admin']);

// Teacher Pro opens only teacher pages, so a student or player account would pay for nothing; an unread role lets the buyer through.
async function profileCheckoutFields(userId: string): Promise<{ isTest: boolean | null; displayName: string | null; nonTeacher: boolean }> {
  const admin = createAdminClient();
  if (!admin) return { isTest: null, displayName: null, nonTeacher: false };
  try {
    const { data } = await withTimeout(
      Promise.resolve(admin.from('profiles').select('is_test_account, display_name, user_role, is_admin').eq('id', userId).maybeSingle()),
      TEST_FLAG_LOOKUP_TIMEOUT_MS,
    );
    const row = data as { is_test_account?: boolean | null; display_name?: string | null; user_role?: string | null; is_admin?: boolean | null } | null;
    return {
      nonTeacher: typeof row?.user_role === 'string' && !TEACHER_ROLES.has(row.user_role) && row.is_admin !== true,
      isTest: typeof row?.is_test_account === 'boolean' ? row.is_test_account : null,
      displayName: typeof row?.display_name === 'string' && row.display_name.trim() ? row.display_name.trim() : null,
    };
  } catch {
    return { isTest: null, displayName: null, nonTeacher: false };
  }
}

/**
 * A second free trial, or a trial on top of Pro, is a paid checkout instead.
 * Lookup failure does not flip a first trial into a charge — it allows the trial.
 */
async function polarTrialBlocked(userId: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;
  try {
    const { data: sub } = await admin
      .from('subscriptions')
      .select('tier,status,source,current_period_end,provider_event_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (sub && resolveProEntitlement(sub, Date.now()).hasPro) return true;
    const { data: events, error } = await admin
      .from('subscription_events')
      .select('id')
      .eq('user_id', userId)
      .contains('payload', { trial: true })
      .limit(1);
    if (error) return false;
    return Array.isArray(events) && events.length > 0;
  } catch (err) {
    logger.warn('Polar trial eligibility lookup failed:', err);
    return false;
  }
}

const LIVE_PROVIDER_STATUSES = new Set(['trialing', 'active', 'past_due'])

// A second checkout on a live Polar subscription opens a second subscription: the teacher would be billed twice.
async function liveProviderSubscription(userId: string): Promise<'live' | 'none' | 'error'> {
  const admin = createAdminClient()
  if (!admin) return 'none'
  try {
    const { data, error } = await admin
      .from('subscriptions')
      .select('status,source')
      .eq('user_id', userId)
      .maybeSingle()
    if (error) return 'error'
    const row = data as { status?: string; source?: string | null } | null
    if (!row || row.source === 'admin_grant') return 'none'
    return LIVE_PROVIDER_STATUSES.has(String(row.status)) ? 'live' : 'none'
  } catch (err) {
    logger.warn('Live subscription lookup failed:', err)
    return 'error'
  }
}

/**
 * `{ trial: true }` starts the 14-day Teacher Pro trial. Empty body, malformed
 * JSON, and any other value stay on the paid checkout — older clients post
 * with no body at all. The same parse also carries the caller's `locale` and an
 * optional `returnTo` page (validated later by the success_url builder).
 */
async function parseCheckoutBody(
  request: NextRequest,
): Promise<{ trial: boolean; locale: string; returnTo: string; source: string | null; placement: string | null; attribution: Record<string, string> }> {
  const raw = await request.text();
  if (!raw.trim()) return { trial: false, locale: '', returnTo: '', source: null, placement: null, attribution: {} };
  try {
    const parsed = JSON.parse(raw) as { trial?: unknown; locale?: unknown; returnTo?: unknown; source?: unknown; placement?: unknown; attribution?: unknown };
    return {
      trial: parsed?.trial === true,
      locale: typeof parsed?.locale === 'string' ? parsed.locale : '',
      returnTo: typeof parsed?.returnTo === 'string' ? parsed.returnTo : '',
      source: entrySourceTag(parsed?.source),
      placement: isAtCapCheckoutPlacement(parsed?.placement) ? parsed.placement : null,
      attribution: cleanAttribution(parsed?.attribution),
    };
  } catch {
    return { trial: false, locale: '', returnTo: '', source: null, placement: null, attribution: {} };
  }
}

/**
 * The post-checkout success page only exists under /[locale] — a locale-less
 * /teacher?checkout=success 404s. Priority: explicit body locale (validated
 * against the shipped locales) > boggle_language cookie > default 'en'.
 */
function resolveCheckoutLocale(bodyLocale: string, cookieHeader: string | null): string {
  if (bodyLocale && (locales as readonly string[]).includes(bodyLocale)) return bodyLocale;
  const cookieLocale = cookieHeader
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('boggle_language='))
    ?.split('=')[1];
  if (cookieLocale && (locales as readonly string[]).includes(cookieLocale)) return cookieLocale;
  return defaultLocale;
}

/**
 * POST /api/subscription/checkout
 * Create a Polar checkout URL for the Pro subscription.
 * Body `{ trial: true }` opts into the free trial: 14 days, or the days left in the
 * teacher's free access window (polarTrialPlan) so billing starts when it ends.
 * No body = pay $9/mo.
 *
 * Response:
 * - 200: { url: string } — redirect to this URL
 * - 401: Unauthorized
 * - 503: Checkout disabled because a named Polar env var is missing, or
 *   POLAR_ENVIRONMENT=sandbox on a production deploy (Vercel, Railway, or
 *   the live lexiclash.live host — VERCEL_ENV alone never fires here)
 * - 500: Server error
 */
export async function POST(request: NextRequest) {
  if (isNativeAppUserAgent(request.headers.get('user-agent'))) {
    return NextResponse.json({ error: 'not_in_app' }, { status: 403 });
  }
  let user: Awaited<ReturnType<typeof getAuthedUser>> = null;
  let identity: CheckoutAnalyticsIdentity | null = null;
  const emit = (event: EduServerEvent) =>
    captureProFunnelServerEvent(identity && user ? withAnalyticsIdentity(event, identity, user.id) : event);
  try {
    // Checkout gate: keep the till shut while Polar wiring is missing.
    // This is a runtime check, so it auto-opens the moment env vars are set
    // and stays shut with a clear message if they are not.
    const missing: string[] = []
    if (!process.env.POLAR_ACCESS_TOKEN) missing.push('POLAR_ACCESS_TOKEN')
    if (!process.env.POLAR_PRO_PRODUCT_ID) missing.push('POLAR_PRO_PRODUCT_ID')
    if (missing.length > 0) {
      captureProFunnelServerEvent(buildProCheckoutFailedEvent('anonymous', 'polar_not_configured'));
      return NextResponse.json(
        {
          error: `Checkout is not available yet — Polar billing is not configured (missing ${missing.join(', ')})`,
          missing,
        },
        { status: 503 }
      );
    }
    // VERCEL_ENV is unset on Railway, which is where lexiclash.live actually runs.
    // A sandbox var there used to 201 a sandbox.polar.sh URL and collect nothing.
    if (productionRefusesSandbox({
      hosts: [request.headers.get('x-forwarded-host'), request.headers.get('host')],
    })) {
      captureProFunnelServerEvent(buildProCheckoutFailedEvent('anonymous', 'polar_environment_mismatch'));
      return NextResponse.json(
        {
          error: 'POLAR_ENVIRONMENT must not be sandbox on the live LexiClash deploy (refusing sandbox checkout)',
          missing: ['POLAR_ENVIRONMENT'],
        },
        { status: 503 }
      );
    }

    user = await getAuthedUser(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    identity = resolveCheckoutAnalyticsIdentity({ userId: user.id, cookieHeader: request.headers.get('cookie') });

    const live = await liveProviderSubscription(user.id);
    if (live === 'live') return NextResponse.json({ error: 'already_subscribed' }, { status: 409 });
    if (live === 'error') return NextResponse.json({ error: 'plan_lookup_failed' }, { status: 503 });
    const profile = await profileCheckoutFields(user.id);
    if (profile.nonTeacher) return NextResponse.json({ error: 'not_teacher' }, { status: 403 });

    const body = await parseCheckoutBody(request);
    // Cap walls always ask for a trial. A modal that still posts trial:false
    // must not open a paid checkout; polarTrialBlocked still refuses a second one.
    // An ended access window stays a paid checkout everywhere else.
    const asksTrial = body.trial || body.placement !== null;
    const trialPlanInput = asksTrial ? await accessTrialEnd(user.id) : null;
    const decided = resolveSharedCheckoutTrial({
      placement: body.placement,
      requestedTrial: body.trial,
      accessTrialExpiresAt: trialPlanInput,
      polarTrialBlocked: asksTrial ? await polarTrialBlocked(user.id) : false,
      nowMs: Date.now(),
    });
    const trial = decided.allowTrial;
    const locale = resolveCheckoutLocale(body.locale, request.headers.get('cookie'));
    const client = getPolarClient();
    const checkout = await client.createCheckout({
      userId: user.id,
      productId: getProProductId(),
      email: user.email ?? undefined,
      name: profile.displayName ?? undefined,
      allowTrial: trial,
      trialDays: trial ? decided.trialDays : undefined,
      locale,
      analyticsDistinctId: identity.distinctId,
      ...(Object.keys(body.attribution).length ? { attribution: body.attribution } : {}),
      returnPath: [
        body.returnTo,
        returnPathFromReferer(
          request.headers.get('referer'),
          process.env.NEXT_PUBLIC_APP_URL,
          request.headers.get('x-forwarded-host') ?? request.headers.get('host'),
        ),
      ].find((candidate) => safeTeacherReturnPath(candidate, locale) !== null) ?? undefined,
    });
    const checkoutUrl = checkout.url;
    const checkoutId = checkout.id;

    // Refuse before recording checkout_started. A sandbox URL must not count
    // as a start — that is the stall this guard exists to stop.
    if (productionRefusesSandbox({
      hosts: [request.headers.get('x-forwarded-host'), request.headers.get('host')],
      checkoutUrl,
    })) {
      emit(buildProCheckoutFailedEvent(user.id, 'polar_environment_mismatch'));
      return NextResponse.json(
        {
          error: 'POLAR_ENVIRONMENT must not be sandbox on the live LexiClash deploy (refusing sandbox checkout)',
          missing: ['POLAR_ENVIRONMENT'],
        },
        { status: 503 }
      );
    }

    // Tags let funnels and the abandoned-checkout mail drop QA/probe traffic: the
    // week of 2026-10-20 every "checkout" was a scripted signed-in probe.
    let tags: ReturnType<typeof buildCheckoutTrafficTags> | null = null;
    try {
      tags = buildCheckoutTrafficTags({
        trial,
        email: user.email ?? null,
        profileIsTest: profile.isTest,
        headers: request.headers,
      });
    } catch {
      tags = null;
    }

    try {
      await withTimeout(
        logSubscriptionEvent({
          userId: user.id,
          eventType: CHECKOUT_STARTED_EVENT,
          payload: checkoutStartedPayload({
            trial,
            locale,
            clientKind: tags?.client_kind,
            email: user.email ?? null,
            checkoutId,
          }),
        }),
        CHECKOUT_START_RECORD_TIMEOUT_MS,
      );
    } catch (err) {
      logger.warn('Could not record checkout start:', err);
    }

    // Analytics only, after the checkout exists; never able to change the answer.
    // URL creation is `checkout_started` (plus the edu_* names). `checkout_complete`
    // fires from the Polar webhook on paid `subscription.active` — not here.
    // checkout_id is the join key to the return beacon, which echoes the same id.
    try {
      const startTags: Record<string, unknown> = {
        ...body.attribution,
        ...tags,
        ...(checkoutId ? { checkout_id: checkoutId } : {}),
        ...(body.source ? { entry_source: body.source } : {}),
      };
      if (trial) {
        emit(buildProTrialStartedEvent(user.id, startTags));
        emit(buildCheckoutStartedEvent(user.id, startTags));
      } else {
        emit(buildProCheckoutStartedEvent(user.id, startTags));
        emit(buildCheckoutStartedEvent(user.id, startTags));
      }

      // Diagnostic only — never blocks the redirect. A teacher who started
      // checkout but never returns leaves no trace otherwise: URL creation
      // succeeding doesn't mean the hosted checkout page the browser lands
      // on is actually up (sandbox/prod mismatch, Polar outage).
      const probe = await probeCheckoutUrl(checkoutUrl);
      const probeStatus = probe?.status ?? 0;
      const probeEventType = probe?.ok ? 'checkout_url_reachable' : 'checkout_url_error';
      const probePayload: Record<string, unknown> = {
        http_status: probeStatus,
        status: probeStatus,
        mode: trial ? 'trial' : 'paid',
        locale,
        ...(tags?.client_kind ? { client_kind: tags.client_kind } : {}),
        ...(typeof tags?.is_test_account === 'boolean'
          ? { is_test_account: tags.is_test_account, test_reason: tags.test_reason }
          : {}),
      };
      try {
        await withTimeout(
          logSubscriptionEvent({
            userId: user.id,
            eventType: probeEventType,
            payload: probePayload,
          }),
          CHECKOUT_PROBE_RECORD_TIMEOUT_MS,
        );
      } catch (err) {
        logger.warn('Could not record checkout URL probe:', err);
      }

      if (probe?.ok) {
        emit(buildCheckoutUrlReachableEvent(user.id, probe.status, { ...tags }));
      } else {
        emit(buildCheckoutUrlErrorEvent(user.id, probeStatus, { ...tags }));
        if (probe && !probe.ok) {
          emit(buildProCheckoutFailedEvent(user.id, `checkout_page_${probe.status}`));
        }
      }
    } catch {
      /* the teacher's checkout url matters more than the funnel */
    }

    return NextResponse.json({ url: checkoutUrl });
  } catch (err) {
    const error = err instanceof Error ? err.message : 'Unknown error';
    logger.error('Exception in POST /api/subscription/checkout:', error);
    if (error.includes('timed out')) {
      emit(buildProCheckoutFailedEvent(user?.id ?? 'anonymous', 'polar_checkout_timeout'));
      return NextResponse.json(
        { error: 'Polar checkout URL creation timed out' },
        { status: 503 }
      );
    }
    emit(buildProCheckoutFailedEvent(user?.id ?? 'anonymous', 'server_error'));
    return NextResponse.json(
      { error: 'Failed to create checkout' },
      { status: 500 }
    );
  }
}
