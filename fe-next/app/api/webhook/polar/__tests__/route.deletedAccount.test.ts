/** Polar events that arrive after the customer's account was deleted. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const revokeSubscription = vi.fn(async (_id: string) => {})
vi.mock('@/lib/polar', () => ({
  PolarApiError: class extends Error {},
  PolarClient: { validateWebhookSignature: () => true },
  getPolarClient: () => ({ revokeSubscription: (id: string) => revokeSubscription(id) }),
}))
const upsertSubscription = vi.fn()
const logSubscriptionEvent = vi.fn()
vi.mock('@/lib/subscriptions', () => ({
  upsertSubscription: (a: unknown) => upsertSubscription(a),
  grantProFromOrder: (a: unknown) => upsertSubscription(a),
  grantProFromCheckout: (a: unknown) => upsertSubscription(a),
  logSubscriptionEvent: (a: unknown) => logSubscriptionEvent(a),
  subscriptionRowIsPastDue: vi.fn().mockResolvedValue(false),
  subscriptionRowStatus: vi.fn().mockResolvedValue(null),
  subscriptionTrialAlreadyCounted: vi.fn().mockResolvedValue(false),
}))
vi.mock('@/lib/education/dunning', () => ({ maybeSendPaymentFailedEmail: vi.fn() }))
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture: vi.fn() }) }))
const notifyAdmins = vi.fn(async (_n: unknown) => true)
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: (n: unknown) => notifyAdmins(n) }))

import { POST } from '../route'

const PRO = 'prod-pro-1'
const accountGone = {
  code: '23503',
  message: 'insert or update on table "subscriptions" violates foreign key constraint "subscriptions_user_id_fkey"',
}
const send = (type: string, data: Record<string, unknown>) =>
  POST(new Request('https://www.lexiclash.live/api/webhook/polar', {
    method: 'POST',
    headers: { 'webhook-id': 'm', 'webhook-timestamp': '1', 'webhook-signature': 'v1,x' },
    body: JSON.stringify({
      type,
      data: { id: 'sub_1', product_id: PRO, metadata: { user_id: 'u1' }, customer: { email: 'a@example.com' }, ...data },
    }),
  }) as never)
const livePlan = expect.objectContaining({ kind: 'pro_plan_without_account', severity: 'high', dedupeKey: 'pro:no-account:sub_1' })

describe('polar webhook after the account was deleted', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    upsertSubscription.mockRejectedValue(accountGone)
    vi.stubEnv('POLAR_PRO_PRODUCT_ID', PRO)
    vi.stubEnv('POLAR_WEBHOOK_SECRET', 'test-webhook-secret')
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it.each(['subscription.updated', 'subscription.canceled', 'subscription.revoked'])(
    'accepts %s for an ended plan, so Polar does not keep resending it',
    async (type) => {
      expect((await send(type, { status: 'canceled' })).status).toBe(200)
      expect(notifyAdmins).not.toHaveBeenCalledWith(livePlan)
      expect(logSubscriptionEvent).toHaveBeenCalledWith(expect.objectContaining({ userId: null, subscriptionId: 'sub_1' }))
    },
  )

  it('tells the admins when a plan is still live without an account', async () => {
    expect((await send('subscription.updated', { status: 'active' })).status).toBe(200)
    expect(notifyAdmins).toHaveBeenCalledWith(livePlan)
    expect(JSON.stringify(notifyAdmins.mock.calls)).not.toContain('a@example.com')
  })

  it('tells them too when the sign is a completed checkout', async () => {
    expect((await send('checkout.updated', { id: 'co_1', status: 'succeeded', subscription_id: 'sub_1' })).status).toBe(200)
    expect(notifyAdmins).toHaveBeenCalledWith(livePlan)
  })

  it('a full refund still ends the plan at Polar', async () => {
    const res = await send('order.refunded', { id: 'ord_1', status: 'refunded', subscription_id: 'sub_1', refunded_amount: 900 })
    expect(res.status).toBe(200)
    expect(revokeSubscription).toHaveBeenCalledWith('sub_1')
  })

  it('any other write failure still answers 500, so Polar resends', async () => {
    upsertSubscription.mockRejectedValue({ code: '57014', message: 'statement timeout' })
    expect((await send('subscription.updated', { status: 'active' })).status).toBe(500)
  })
})
