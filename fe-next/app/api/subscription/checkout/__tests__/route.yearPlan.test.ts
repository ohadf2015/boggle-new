import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const createCheckout = vi.hoisted(() => vi.fn(async (_a: Record<string, unknown>) => ({ url: 'https://polar.sh/c/1', id: 'chk_1' })))
vi.mock('@/lib/polar', () => ({
  getPolarClient: () => ({ createCheckout }),
  getProProductId: () => 'prod-pro',
  probeCheckoutUrl: async () => ({ ok: true, status: 200 }),
}))
const row = vi.hoisted(() => ({ value: null as unknown }))
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({ from: (t: string) => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: t === 'subscriptions' ? row.value : null, error: null }) }) }) }) }),
}))
const logSubscriptionEvent = vi.hoisted(() => vi.fn(async (_a: { payload: unknown }) => undefined))
vi.mock('@/lib/subscriptions', () => ({ logSubscriptionEvent }))
vi.mock('@/lib/education/accessTrialServer', () => ({ accessTrialExpiryAny: async () => null }))
vi.mock('@/backend/utils/educationTelemetry', () => ({ captureEduServerEvents: vi.fn() }))
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'u1', email: 't@school.org' }) }))

import { POST } from '../route'

const post = (body: unknown) => POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST', body: JSON.stringify(body) }) as never)

describe('POST /api/subscription/checkout: the one-time year', () => {
  beforeEach(() => {
    createCheckout.mockClear(); logSubscriptionEvent.mockClear(); row.value = null
    process.env.POLAR_ACCESS_TOKEN = 'x'
    process.env.POLAR_PRO_PRODUCT_ID = 'prod-pro'
    process.env.POLAR_PRO_YEAR_PRODUCT_ID = 'prod-year'
  })
  afterEach(() => {
    for (const k of ['POLAR_ACCESS_TOKEN', 'POLAR_PRO_PRODUCT_ID', 'POLAR_PRO_YEAR_PRODUCT_ID']) delete process.env[k]
  })

  it('sells the year product and never a trial, even from a cap wall that always asks for one', async () => {
    const res = await post({ plan: 'year', trial: true, placement: 'student_cap_dashboard' })
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ productId: 'prod-year', allowTrial: false, userId: 'u1' }))
    expect(logSubscriptionEvent.mock.calls[0][0].payload).toMatchObject({ mode: 'paid', plan: 'year' })
  })

  it('refuses a year on top of a running monthly subscription', async () => {
    row.value = { status: 'trialing', source: 'polar' }
    expect((await post({ plan: 'year' })).status).toBe(409)
    expect(createCheckout).not.toHaveBeenCalled()
  })

  it('503s instead of selling the monthly plan when the year product is missing', async () => {
    delete process.env.POLAR_PRO_YEAR_PRODUCT_ID
    expect((await post({ plan: 'year' })).status).toBe(503)
    expect(createCheckout).not.toHaveBeenCalled()
  })

  it('leaves the monthly checkout as it was', async () => {
    await post({})
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ productId: 'prod-pro' }))
  })
})
