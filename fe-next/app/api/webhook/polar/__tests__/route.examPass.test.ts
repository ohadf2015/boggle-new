/** The exam pass shares the endpoint with Teacher Pro and must never move a teacher's tier. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
const writes = vi.hoisted(() => [] as string[])
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
      insert: async () => { writes.push(`insert ${table}`); return { error: null } },
      update: () => { writes.push(`update ${table}`); return { eq: () => ({ is: async () => ({ error: null }) }) } },
    }),
  }),
}))
vi.mock('@/lib/education/dunning', () => ({ maybeSendPaymentFailedEmail: vi.fn() }))
const capture = vi.hoisted(() => vi.fn())
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => ({ capture }) }))
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: vi.fn(async () => true) }))

import { POST } from '../route'

const send = (type: string, data: Record<string, unknown> = {}) =>
  POST(new Request('https://www.lexiclash.live/api/webhook/polar', {
    method: 'POST',
    headers: { 'webhook-id': 'm', 'webhook-timestamp': '1', 'webhook-signature': 'v1,x' },
    body: JSON.stringify({ type, data: { id: 'ord_1', product_id: 'prod-exam', total_amount: 100, metadata: { user_id: 'u1' }, ...data } }),
  }) as never)

describe('polar webhook: exam pass', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    writes.length = 0
    vi.stubEnv('POLAR_PRO_PRODUCT_ID', 'prod-pro')
    vi.stubEnv('POLAR_EXAM_PASS_PRODUCT_ID', 'prod-exam')
    vi.stubEnv('POLAR_WEBHOOK_SECRET', 's')
  })
  afterEach(() => vi.unstubAllEnvs())

  it.each([
    ['order.paid', {}, ['insert exam_passes']],
    ['order.refunded', { status: 'refunded' }, ['update exam_passes']],
    ['checkout.updated', { status: 'succeeded' }, []],
    ['subscription.active', { status: 'active' }, []],
  ])('%s writes the pass table or nothing, never a tier', async (type, data, expected) => {
    expect((await send(type, data)).status).toBe(200)
    expect(writes).toEqual(expected)
    for (const write of [subs.upsertSubscription, subs.grantProFromOrder, subs.grantProFromCheckout]) expect(write).not.toHaveBeenCalled()
    expect(capture).not.toHaveBeenCalled()
  })

  it('with no exam product set, the same order is not a pass', async () => {
    vi.stubEnv('POLAR_EXAM_PASS_PRODUCT_ID', '')
    await send('order.paid')
    expect(writes).not.toContain('insert exam_passes')
  })
})
