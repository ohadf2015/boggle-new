/**
 * Polar.sh Client
 * Handles checkout session creation, customer portal sessions, and webhook
 * signature validation (Standard Webhooks spec).
 *
 * Replaces the Lemon Squeezy integration (store permanently rejected at KYC,
 * 2026-08-09). Tier limits/config live in ./education/tierConfig.
 *
 * Env:
 * - POLAR_ACCESS_TOKEN       Organization access token (sandbox or production)
 * - POLAR_PRO_PRODUCT_ID     Product ID for Teacher Pro ($9/mo)
 * - POLAR_WEBHOOK_SECRET     Webhook endpoint secret from Polar dashboard
 * - POLAR_ENVIRONMENT        'production' (default) | 'sandbox' (local/dev opt-in)
 */

import { createHmac, timingSafeEqual } from 'crypto'
import { TEACHER_PRO_TRIAL_DAYS } from '@/lib/education/pro/trialDays'
import { TEACHER_TRIAL_DAYS } from '@/lib/education/trial'
import { buildCheckoutSuccessUrl } from '@/lib/education/checkoutReturn'

// ---- Environment ----

export const POLAR_API_BASES = {
  sandbox: 'https://sandbox-api.polar.sh',
  production: 'https://api.polar.sh',
} as const

export type PolarEnvironment = keyof typeof POLAR_API_BASES

/**
 * Sent as Polar-Version on every API call. Without it Polar uses its Current
 * version, which becomes 2027-01 on Jan 11 2027. Set the webhook endpoint's
 * api_version in the Polar dashboard to the same value.
 */
export const POLAR_API_VERSION = '2026-10'

/**
 * Production is the default: an unset/typo'd POLAR_ENVIRONMENT used to route
 * real teachers at sandbox-api.polar.sh, where checkout returns 201 and
 * collects nothing. Sandbox is opt-in only.
 */
export function getPolarEnvironment(): PolarEnvironment {
  return process.env.POLAR_ENVIRONMENT === 'sandbox' ? 'sandbox' : 'production'
}

/**
 * GET the Polar-hosted checkout page itself. Creating the checkout URL is one
 * Polar API call succeeding; it says nothing about whether the page a teacher's
 * browser is about to land on is actually up (a sandbox/production mismatch or
 * a Polar outage 503s the page while URL creation still returns 201). Returns
 * null — never throws — on a network error, so an unrelated probe failure is
 * never mistaken for a confirmed-dead checkout page.
 */
export async function probeCheckoutUrl(url: string): Promise<{ ok: boolean; status: number } | null> {
  try {
    const response = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(3000) })
    return { ok: response.ok, status: response.status }
  } catch {
    return null
  }
}

export function getProProductId(): string {
  const productId = process.env.POLAR_PRO_PRODUCT_ID
  if (!productId) {
    throw new Error('POLAR_PRO_PRODUCT_ID is not configured')
  }
  return productId
}

/** Teacher Pro introductory trial. Paid checkouts send `allow_trial: false`. */
export const POLAR_PRO_TRIAL_DAYS = TEACHER_PRO_TRIAL_DAYS

// ---- API Client ----

export function getPolarClient() {
  const accessToken = process.env.POLAR_ACCESS_TOKEN
  if (!accessToken) {
    throw new Error('POLAR_ACCESS_TOKEN is not configured')
  }
  return new PolarClient(accessToken, getPolarEnvironment())
}

export class PolarApiError extends Error {
  constructor(readonly status: number, readonly body: string) {
    super(`Polar API error: ${status} ${body}`)
  }
}

export class PolarClient {
  private accessToken: string
  private baseUrl: string

  constructor(accessToken: string, environment: PolarEnvironment) {
    this.accessToken = accessToken
    this.baseUrl = POLAR_API_BASES[environment]
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    // A hung Polar create used to pin the checkout route until the proxy died.
    // 15s is long enough for a real session and short enough to fail closed.
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        signal: options.signal ?? AbortSignal.timeout(15_000),
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.accessToken}`,
          'Polar-Version': POLAR_API_VERSION,
          ...options.headers,
        },
      })

      if (!response.ok) {
        const error = await response.text()
        throw new PolarApiError(response.status, error)
      }

      return response.json()
    } catch (err) {
      if (err instanceof PolarApiError) throw err
      const name = err instanceof Error ? err.name : ''
      if (name === 'TimeoutError' || name === 'AbortError') {
        throw new PolarApiError(504, 'Polar request timed out')
      }
      throw err
    }
  }

  /**
   * Create a checkout session for a product. Returns the URL to redirect the
   * user to plus Polar's checkout id. `external_customer_id` +
   * `metadata.user_id`/`metadata.teacher_id` both carry our user id; Polar
   * copies checkout metadata onto the resulting subscription, which is how the
   * webhook maps events back to a teacher. `metadata.email` lets Polar-side
   * logs and the webhook payload identify the teacher even when our own row
   * somehow lost the user id.
   *
   * `email`/`name` prefill the hosted checkout so a signed-in teacher lands on
   * a one-screen page (card only). Both are best-effort: a Polar 422 about
   * either prefill field retries once WITHOUT prefill, so an odd address or
   * name never stands between a teacher and the till.
   *
   * `allowTrial` defaults off. A paid checkout must send `allow_trial: false`
   * so it does not inherit a product-level Polar trial. The trial path sends
   * a day-interval of TEACHER_PRO_TRIAL_DAYS and `metadata.trial: true`.
   *
   * The fallback success_url carries `checkout_id={CHECKOUT_ID}` — Polar
   * substitutes the real id on redirect, so the return beacon can attribute
   * the landing to one exact checkout session. A `redirectUrl` override must
   * include the placeholder itself if it wants the same.
   */
  async createCheckout({
    userId,
    productId,
    email,
    name,
    redirectUrl,
    locale,
    returnPath,
    allowTrial = false,
    trialDays,
    analyticsDistinctId,
    attribution,
    paidBySchool = false,
  }: {
    userId: string
    productId: string
    email?: string
    /** Teacher's display name, prefilled on the hosted checkout. */
    name?: string
    redirectUrl?: string
    /** Locale prefix for the fallback success_url (validated by callers). */
    locale?: string
    /** The teacher page checkout started from; validated, else the teacher home. */
    returnPath?: string
    allowTrial?: boolean
    /**
     * Polar trial length in days when `allowTrial`. Defaults to TEACHER_PRO_TRIAL_DAYS; a teacher
     * inside an old free access window passes the days left in it, so the cap is that window's length (see polarTrialPlan).
     */
    trialDays?: number
    /** The teacher's browser PostHog id, so webhook events can join the browser person. */
    analyticsDistinctId?: string
    attribution?: Record<string, string>
    /** Someone else pays: their Polar customer must not become the teacher's, or they get the teacher's billing portal. */
    paidBySchool?: boolean
  }): Promise<{ url: string; id: string | null }> {
    const trial = allowTrial === true
    const trialLength =
      typeof trialDays === 'number' && Number.isFinite(trialDays)
        ? Math.min(TEACHER_TRIAL_DAYS, Math.max(1, Math.ceil(trialDays)))
        : POLAR_PRO_TRIAL_DAYS
    const successLocale = locale ?? 'en'
    const payload = {
      products: [productId],
      success_url:
        redirectUrl ||
        buildCheckoutSuccessUrl({ appUrl: process.env.NEXT_PUBLIC_APP_URL, locale: successLocale, returnPath }),
      ...(paidBySchool ? {} : { external_customer_id: userId }),
      metadata: {
        user_id: userId,
        teacher_id: userId,
        trial,
        locale: successLocale,
        ...(email ? { email } : {}),
        ...(trial ? { trial_days: trialLength } : {}),
        ...(analyticsDistinctId ? { posthog_distinct_id: analyticsDistinctId } : {}),
        ...attribution,
        ...(paidBySchool ? { paid_by: 'school' } : {}),
      },
      // Paid path must not inherit a trial configured on the Polar product.
      allow_trial: trial,
      ...(trial
        ? { trial_interval: 'day', trial_interval_count: trialLength }
        : {}),
    }
    const post = (prefill?: { email?: string; name?: string }) =>
      this.request<{ url: string; id?: string }>('/v1/checkouts/', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          ...(prefill?.email ? { customer_email: prefill.email } : {}),
          ...(prefill?.name ? { customer_name: prefill.name } : {}),
        }),
      })

    let response: { url: string; id?: string }
    try {
      response = await post(paidBySchool ? undefined : { email, name })
    } catch (err) {
      // Polar 422s an email whose domain does not resolve (and can reject a
      // prefill field it doesn't know after an API change); the prefill is
      // only a convenience, so such a teacher must still reach checkout.
      const prefillRejected =
        err instanceof PolarApiError &&
        err.status === 422 &&
        (err.body.includes('customer_email') || err.body.includes('customer_name'))
      if ((!email && !name) || !prefillRejected) throw err
      response = await post()
    }

    return { url: response.url, id: typeof response.id === 'string' ? response.id : null }
  }

  /**
   * Best-effort Polar checkout session. Used by the return beacon both to
   * attribute the landing and, when Polar already says the checkout
   * succeeded, to unlock Teacher Pro without waiting for the webhook.
   * Returns null — never throws — on any error so the beacon can record
   * `status: 'unknown'` and move on.
   */
  async getCheckout(checkoutId: string): Promise<Record<string, unknown> | null> {
    try {
      const response = await this.request<Record<string, unknown>>(
        `/v1/checkouts/${encodeURIComponent(checkoutId)}`,
        { signal: AbortSignal.timeout(1_500) },
      )
      return response && typeof response === 'object' ? response : null
    } catch {
      return null
    }
  }

  /**
   * Best-effort status of one checkout session ('open' | 'confirmed' |
   * 'succeeded' | 'failed' | 'expired'). Returns null — never throws — on
   * any error so the beacon can record `status: 'unknown'` and move on.
   */
  async getCheckoutStatus(checkoutId: string): Promise<string | null> {
    const checkout = await this.getCheckout(checkoutId)
    const status = checkout?.status
    return typeof status === 'string' && status ? status : null
  }

  /**
   * List subscriptions. Used by the Teacher Pro churn-watch cron so a missed
   * webhook cannot silently drop the only paying teacher.
   *
   * Polar's `active` filter is a tri-state: omit it and the API still tends to
   * return live rows only, so callers that need canceled/past_due must pass
   * `active: false` as a second page and merge.
   */
  async listSubscriptions(opts: {
    productId?: string
    /** Our user id on the Polar customer. */
    externalCustomerId?: string
    /** Our user id in the metadata Polar copied from the checkout. */
    metadataUserId?: string
    active?: boolean
    limit?: number
    signal?: AbortSignal
  } = {}): Promise<{ items: Array<Record<string, unknown>> }> {
    const q = new URLSearchParams()
    if (opts.productId) q.set('product_id', opts.productId)
    if (opts.externalCustomerId) q.set('external_customer_id', opts.externalCustomerId)
    if (opts.metadataUserId) q.set('metadata[user_id]', opts.metadataUserId)
    if (opts.active !== undefined) q.set('active', String(opts.active))
    q.set('limit', String(opts.limit ?? 100))
    return this.request(`/v1/subscriptions/?${q.toString()}`, { signal: opts.signal })
  }

  /**
   * Move a live Polar trial's end (PATCH /v1/subscriptions/{id} `trial_end`), for the "one
   * more month" offer. Polar charges at the new end; no charge happens here.
   */
  async setTrialEnd(subscriptionId: string, trialEndIso: string): Promise<void> {
    await this.request(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ trial_end: trialEndIso }),
    })
  }

  /** Ends a subscription now (no renewal). A refund alone leaves it running in Polar. */
  async revokeSubscription(subscriptionId: string): Promise<void> {
    await this.request(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, { method: 'DELETE' })
  }

  /** Stops the next charge: the plan (or trial) runs to its end date and then ends. */
  async cancelAtPeriodEnd(subscriptionId: string): Promise<void> {
    await this.request(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ cancel_at_period_end: true }),
    })
  }

  async resumeSubscription(subscriptionId: string): Promise<void> {
    await this.request(`/v1/subscriptions/${encodeURIComponent(subscriptionId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ cancel_at_period_end: false }),
    })
  }

  /**
   * Create a customer portal session for a customer by their external id
   * (our user id, set at checkout time). Returns the portal URL.
   */
  async createCustomerPortalUrl(externalCustomerId: string): Promise<string | null> {
    const response = await this.request<{ customer_portal_url: string }>(
      '/v1/customer-sessions/',
      {
        method: 'POST',
        body: JSON.stringify({ external_customer_id: externalCustomerId }),
      }
    )
    return response.customer_portal_url ?? null
  }

  /**
   * Validate a Polar webhook signature (Standard Webhooks spec).
   *
   * Signed content: `${webhook-id}.${webhook-timestamp}.${rawBody}`
   * Header `webhook-signature` is a space-delimited list of `v1,<base64>` pairs
   * (multiple during secret rotation).
   *
   * The secret Polar issues is `whsec_<base64>` — per spec the HMAC key is the
   * base64 part DECODED to raw bytes, not the secret string re-encoded. We also
   * try the raw secret bytes as a fallback so a dashboard/format change fails
   * soft, never open.
   */
  static validateWebhookSignature(
    rawBody: string,
    {
      id,
      timestamp,
      signature,
    }: { id: string | null; timestamp: string | null; signature: string | null }
  ): boolean {
    const secret = process.env.POLAR_WEBHOOK_SECRET
    if (!secret) {
      console.error('[Polar] POLAR_WEBHOOK_SECRET not configured — rejecting webhook')
      return false
    }
    if (!id || !timestamp || !signature) return false

    // Replay protection: reject events older than 5 minutes.
    const timestampSeconds = Number(timestamp)
    if (!Number.isFinite(timestampSeconds)) return false
    if (Math.abs(Date.now() / 1000 - timestampSeconds) > 300) return false

    const signedContent = `${id}.${timestamp}.${rawBody}`
    const candidates = [
      Buffer.from(secret.replace(/^whsec_/, ''), 'base64'), // spec: whsec_ secret, base64-decoded to raw key bytes
      Buffer.from(secret), // fallback: raw secret bytes
    ]

    const presented = signature
      .split(' ')
      .map((part) => part.split(','))
      .filter(([version]) => version === 'v1')
      .map(([, sig]) => sig)
      .filter(Boolean)

    for (const key of candidates) {
      const expected = createHmac('sha256', key).update(signedContent).digest('base64')
      for (const sig of presented) {
        try {
          if (timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return true
        } catch {
          // length mismatch — keep checking other candidates
        }
      }
    }
    return false
  }
}
