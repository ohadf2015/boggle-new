import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const createCheckout = vi.hoisted(() => vi.fn(async (_a: Record<string, unknown>) => ({ url: 'https://polar.sh/c/1', id: 'chk_1' })))
vi.mock('@/lib/polar', () => ({ getPolarClient: () => ({ createCheckout }) }))
const db = vi.hoisted(() => ({ sub: null as unknown, email: 'teacher@school.org' as string | null }))
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: db.sub, error: null }) }) }) }),
    auth: { admin: { getUserById: async () => ({ data: { user: db.email ? { email: db.email } : null }, error: null }) } },
  }),
}))
const getAuthedUser = vi.hoisted(() => vi.fn())
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser }))

import { GET, POST } from '../route'

const U = '89b8b182-b0b7-430c-9168-178da59b742c'
const get = () => GET(new Request('http://localhost/api/subscription/school-pay') as never)
const pay = (body: unknown) => POST(new Request('http://localhost/api/subscription/school-pay', { method: 'POST', body: JSON.stringify(body) }) as never)
const token = async () => { getAuthedUser.mockResolvedValue({ id: U }); return (await (await get()).json()).token as string }

describe('/api/subscription/school-pay', () => {
  beforeEach(() => {
    createCheckout.mockClear(); db.sub = null; db.email = 'teacher@school.org'
    process.env.CRON_SECRET = 'secret'
    process.env.POLAR_ACCESS_TOKEN = 'x'
    process.env.POLAR_PRO_YEAR_PRODUCT_ID = 'prod-year'
  })
  afterEach(() => { for (const k of ['CRON_SECRET', 'POLAR_ACCESS_TOKEN', 'POLAR_PRO_YEAR_PRODUCT_ID']) delete process.env[k] })

  it('gives a link token only to a signed-in teacher', async () => {
    getAuthedUser.mockResolvedValue(null)
    expect((await get()).status).toBe(401)
    expect(await token()).toBeTruthy()
  })

  it('opens a checkout for the teacher without tying the payer to their account', async () => {
    const t = await token()
    getAuthedUser.mockResolvedValue(null)
    const res = await pay({ token: t, locale: 'en' })
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({
      userId: U, productId: 'prod-year', paidBySchool: true, email: 'teacher@school.org', allowTrial: false,
    }))
  })

  it('refuses a bad token', async () => {
    expect((await pay({ token: 'nope' })).status).toBe(400)
    expect(createCheckout).not.toHaveBeenCalled()
  })

  it('takes no money for a teacher who already pays monthly', async () => {
    const t = await token()
    db.sub = { status: 'active', source: 'polar' }
    expect((await pay({ token: t })).status).toBe(409)
    expect(createCheckout).not.toHaveBeenCalled()
  })

  it('takes no money for an account that no longer exists', async () => {
    const t = await token()
    db.email = null
    expect((await pay({ token: t })).status).toBe(400)
  })
})
