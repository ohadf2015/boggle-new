/** The $59 year is a one-time order: it must never reach the subscription writers, which set no end date. */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('@/lib/polar', () => ({
  PolarApiError: class extends Error {},
  PolarClient: { validateWebhookSignature: () => true },
  getPolarClient: () => ({ revokeSubscription: vi.fn() }),
}))
const subs = vi.hoisted(() => ({
  upsertSubscription: vi.fn(), grantProFromOrder: vi.fn(), grantProFromCheckout: vi.fn(), logSubscriptionEvent: vi.fn(),
  subscriptionRowIsPastDue: vi.fn(), subscriptionRowStatus: vi.fn(), subscriptionTrialAlreadyCounted: vi.fn(),
}))
vi.mock('@/lib/subscriptions', () => subs)
const year = vi.hoisted(() => ({ fulfilYearOrder: vi.fn(), refundYearOrder: vi.fn() }))
vi.mock('@/lib/education/pro/yearPlanServer', () => year)
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }) }) }))
vi.mock('@/lib/education/dunning', () => ({ maybeSendPaymentFailedEmail: vi.fn() }))
const capture = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture }) }))
const notifyAdmins = vi.hoisted(() => vi.fn(async (_n: { title: string }) => true))
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins }))

import { POST } from '../route'

const send = (type: string, data: Record<string, unknown> = {}) =>
  POST(new Request('https://www.lexiclash.live/api/webhook/polar', {
    method: 'POST',
    headers: { 'webhook-id': 'm', 'webhook-timestamp': '1', 'webhook-signature': 'v1,x' },
    body: JSON.stringify({
      type,
      data: {
        id: 'ord_1', product_id: 'prod-year', total_amount: 5900, currency: 'usd',
        metadata: { user_id: 'u1', email: 'teacher@school.org', paid_by: 'school' },
        customer: { email: 'office@school.org' },
        ...data,
      },
    }),
  }) as never)

describe('polar webhook: Teacher Pro year', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    year.fulfilYearOrder.mockResolvedValue({ result: 'granted', expiresAt: '2027-12-18T00:00:00Z' })
    year.refundYearOrder.mockResolvedValue(true)
    process.env.POLAR_PRO_PRODUCT_ID = 'prod-pro'
    process.env.POLAR_PRO_YEAR_PRODUCT_ID = 'prod-year'
    process.env.POLAR_WEBHOOK_SECRET = 's'
  })
  afterEach(() => {
    delete process.env.POLAR_PRO_PRODUCT_ID
    delete process.env.POLAR_PRO_YEAR_PRODUCT_ID
    delete process.env.POLAR_WEBHOOK_SECRET
  })
  const noSubscriptionWrite = () => {
    expect(subs.upsertSubscription).not.toHaveBeenCalled()
    expect(subs.grantProFromOrder).not.toHaveBeenCalled()
    expect(subs.grantProFromCheckout).not.toHaveBeenCalled()
  }

  it('a paid order gives the teacher (not the payer) the year and tells the owner', async () => {
    expect((await send('order.paid')).status).toBe(200)
    expect(year.fulfilYearOrder).toHaveBeenCalledWith(
      { userId: 'u1', orderId: 'ord_1', email: 'teacher@school.org', selfPaid: false }, expect.anything())
    noSubscriptionWrite()
    expect(notifyAdmins).toHaveBeenCalledTimes(1)
    expect(subs.logSubscriptionEvent).toHaveBeenCalledWith(expect.objectContaining({ userId: 'u1', eventType: 'order.paid' }))
  })

  it('a finished checkout alone unlocks nothing', async () => {
    await send('checkout.updated', { id: 'chk_1', status: 'succeeded' })
    expect(year.fulfilYearOrder).not.toHaveBeenCalled()
    noSubscriptionWrite()
  })

  it('an unpaid order unlocks nothing', async () => {
    await send('order.paid', { total_amount: 0 })
    expect(year.fulfilYearOrder).not.toHaveBeenCalled()
  })

  it('a redelivery is not announced twice', async () => {
    year.fulfilYearOrder.mockResolvedValue({ result: 'already', expiresAt: 'x' })
    await send('order.paid')
    expect(notifyAdmins).not.toHaveBeenCalled()
  })

  it('money taken without a year given is reported', async () => {
    year.fulfilYearOrder.mockResolvedValue({ result: 'conflict', expiresAt: 'x' })
    await send('order.paid')
    expect(notifyAdmins.mock.calls[0][0].title).toMatch(/not applied/i)
    vi.clearAllMocks()
    await send('order.paid', { metadata: {} })
    expect(notifyAdmins).toHaveBeenCalledTimes(1)
    expect(year.fulfilYearOrder).not.toHaveBeenCalled()
  })

  it('a failed write asks Polar to send it again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    year.fulfilYearOrder.mockRejectedValue(new Error('db down'))
    expect((await send('order.paid')).status).toBe(500)
  })

  it('a full refund ends the year, a partial one keeps it', async () => {
    await send('order.refunded', { status: 'partially_refunded', refunded_amount: 1000 })
    expect(year.refundYearOrder).not.toHaveBeenCalled()
    await send('order.refunded', { status: 'refunded', refunded_amount: 5900 })
    expect(year.refundYearOrder).toHaveBeenCalledWith('ord_1', expect.anything())
    noSubscriptionWrite()
  })

  it('does nothing while the year product is not configured', async () => {
    delete process.env.POLAR_PRO_YEAR_PRODUCT_ID
    await send('order.paid')
    expect(year.fulfilYearOrder).not.toHaveBeenCalled()
  })
})
