/**
 * Polar refunds return money but leave the subscription running, so a full
 * refund of Teacher Pro ends Pro here and revokes the subscription in Polar
 * (no renewal charge after the refund). A partial refund keeps Pro.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const { revokeSubscription, PolarApiError } = vi.hoisted(() => {
  class PolarApiError extends Error {
    status: number
    body: string
    constructor(status: number, body: string) {
      super(`Polar API error: ${status} ${body}`)
      this.status = status
      this.body = body
    }
  }
  return { revokeSubscription: vi.fn(async (_id: string) => {}), PolarApiError }
})
vi.mock('@/lib/polar', () => ({
  PolarApiError,
  PolarClient: { validateWebhookSignature: () => true },
  getPolarClient: () => ({ revokeSubscription: (id: string) => revokeSubscription(id) }),
}))
const upsertSubscription = vi.fn()
vi.mock('@/lib/subscriptions', () => ({
  upsertSubscription: (a: unknown) => upsertSubscription(a),
  grantProFromOrder: vi.fn(),
  grantProFromCheckout: vi.fn(),
  logSubscriptionEvent: vi.fn(),
  subscriptionRowIsPastDue: vi.fn().mockResolvedValue(false),
  subscriptionRowStatus: vi.fn().mockResolvedValue(null),
  subscriptionTrialAlreadyCounted: vi.fn().mockResolvedValue(false),
}))
vi.mock('@/lib/education/dunning', () => ({ maybeSendPaymentFailedEmail: vi.fn() }))
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: vi.fn() }) }))
const notifyAdmins = vi.fn(async (_n: unknown) => true)
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: (n: unknown) => notifyAdmins(n) }))

import { POST } from '../route'
import { resetWebhookTelemetryOnce } from '@/lib/education/pro/webhookTelemetryOnce'

const PRO = 'prod-pro-1'
const refunded = (data: Record<string, unknown>) =>
  new Request('https://www.lexiclash.live/api/webhook/polar', {
    method: 'POST',
    headers: { 'webhook-id': 'm', 'webhook-timestamp': '1', 'webhook-signature': 'v1,x' },
    body: JSON.stringify({
      type: 'order.refunded',
      data: {
        id: 'ord_1', product_id: PRO, subscription_id: 'sub_1', total_amount: 900,
        modified_at: '2026-12-08T10:00:00Z', customer: { email: 't@school.org', external_id: 'u1' },
        ...data,
      },
    }),
  }) as never

describe('polar webhook — order.refunded', () => {
  beforeEach(() => {
    resetWebhookTelemetryOnce()
    vi.clearAllMocks()
    process.env.POLAR_PRO_PRODUCT_ID = PRO
    process.env.POLAR_WEBHOOK_SECRET = 'test-webhook-secret'
  })
  afterEach(() => {
    delete process.env.POLAR_PRO_PRODUCT_ID
    delete process.env.POLAR_WEBHOOK_SECRET
  })

  it('given a full refund, then Pro ends now, Polar revokes the subscription and admins hear of it', async () => {
    const res = await POST(refunded({ status: 'refunded', refunded_amount: 900 }))
    expect(res.status).toBe(200)
    expect(upsertSubscription).toHaveBeenCalledWith(expect.objectContaining({
      userId: 'u1', tier: 'free', status: 'canceled', providerSubscriptionId: 'sub_1',
      cancelAtPeriodEnd: false, eventAt: '2026-12-08T10:00:00Z', onlyForStoredSubscription: true,
    }))
    expect(revokeSubscription).toHaveBeenCalledWith('sub_1')
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({
      kind: 'pro_refund', severity: 'high', dedupeKey: 'pro:refund:ord_1',
      title: expect.stringMatching(/revoked/),
      body: expect.stringContaining('t@school.org'),
    }))
  })

  it('given a partial refund, then Pro stays and only admins are told', async () => {
    await POST(refunded({ status: 'partially_refunded', refunded_amount: 300 }))
    expect(upsertSubscription).not.toHaveBeenCalled()
    expect(revokeSubscription).not.toHaveBeenCalled()
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund', title: expect.stringMatching(/partial/i) }))
  })

  it('given Polar refuses the revoke, then the webhook still acks and admins are asked to revoke by hand', async () => {
    revokeSubscription.mockRejectedValueOnce(new Error('polar 500'))
    const res = await POST(refunded({ status: 'refunded', refunded_amount: 900 }))
    expect(res.status).toBe(200)
    expect(upsertSubscription).toHaveBeenCalled()
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund_revoke_failed', severity: 'high', dedupeKey: 'pro:refund-revoke:sub_1' }))
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund', title: expect.stringMatching(/not stopped/) }))
  })

  it('given Polar already ended the subscription, then the replay is not paged as a failed revoke', async () => {
    revokeSubscription.mockRejectedValueOnce(new PolarApiError(422, 'Subscription already canceled'))
    const res = await POST(refunded({ status: 'refunded', refunded_amount: 900 }))
    expect(res.status).toBe(200)
    expect(notifyAdmins).not.toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund_revoke_failed' }))
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund', title: expect.stringMatching(/revoked/) }))
  })

  it('given a full refund with no subscription id, then Pro is not claimed ended and admins are asked to stop renewal', async () => {
    await POST(refunded({ status: 'refunded', subscription_id: null, refunded_amount: 900 }))
    expect(upsertSubscription).not.toHaveBeenCalled()
    expect(revokeSubscription).not.toHaveBeenCalled()
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund_revoke_failed' }))
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund', title: expect.stringMatching(/not stopped/) }))
  })

  it('given POLAR_PRO_PRODUCT_ID is unset, then the refund is not acked — a 200 would leave Pro running', async () => {
    delete process.env.POLAR_PRO_PRODUCT_ID
    const res = await POST(refunded({ status: 'refunded', refunded_amount: 900 }))
    expect(res.status).toBe(503)
    expect(await res.json()).toMatchObject({ missing: ['POLAR_PRO_PRODUCT_ID'] })
    expect(upsertSubscription).not.toHaveBeenCalled()
    expect(revokeSubscription).not.toHaveBeenCalled()
  })

  it('given a full refund with no LexiClash user, then nothing is downgraded but Polar still stops billing and admins are told', async () => {
    await POST(refunded({ status: 'refunded', customer: { email: 'x@y.com' } }))
    expect(upsertSubscription).not.toHaveBeenCalled()
    expect(revokeSubscription).toHaveBeenCalledWith('sub_1')
    expect(notifyAdmins).toHaveBeenCalledWith(expect.objectContaining({ kind: 'pro_refund' }))
  })

  it('given a refund of another product, then nothing happens', async () => {
    await POST(refunded({ status: 'refunded', product_id: 'other' }))
    expect(upsertSubscription).not.toHaveBeenCalled()
    expect(revokeSubscription).not.toHaveBeenCalled()
    expect(notifyAdmins).not.toHaveBeenCalled()
  })
})
