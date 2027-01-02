import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { NextRequest } from 'next/server'

const createCheckout = vi.fn()
const probeCheckoutUrl = vi.fn(async () => ({ ok: true, status: 200 }))
vi.mock('@/lib/polar', () => ({
  getPolarClient: () => ({ createCheckout }),
  getProProductId: () => process.env.POLAR_PRO_PRODUCT_ID,
  probeCheckoutUrl: (...args: unknown[]) => probeCheckoutUrl(...args),
}))

const { maybeSingle, limitEvents } = vi.hoisted(() => ({
  maybeSingle: vi.fn(async () => ({ data: null, error: null })),
  limitEvents: vi.fn(async () => ({ data: [], error: null })),
}))
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => maybeSingle(),
          contains: () => ({ not: () => ({ limit: () => limitEvents() }) }),
          in: () => ({ limit: async () => ({ data: [], error: null }) }),
        }),
      }),
    }),
  }),
}))

const { logSubscriptionEvent } = vi.hoisted(() => ({ logSubscriptionEvent: vi.fn(async () => undefined) }))
vi.mock('@/lib/subscriptions', () => ({ logSubscriptionEvent }))

const { accessTrialExpiryAny } = vi.hoisted(() => ({ accessTrialExpiryAny: vi.fn(async (): Promise<string | null> => null) }))
vi.mock('@/lib/education/accessTrialServer', () => ({ accessTrialExpiryAny }))

const { captureEduServerEvents } = vi.hoisted(() => ({ captureEduServerEvents: vi.fn(async () => undefined) }))
vi.mock('@/backend/utils/educationTelemetry', () => ({ captureEduServerEvents }))

const getAuthedUser = vi.fn()
vi.mock('@/lib/auth/getAuthedUser', () => ({
  getAuthedUser: (...args: unknown[]) => getAuthedUser(...args),
}))

import { POST } from '../route'

describe('POST /api/subscription/checkout', () => {
  beforeEach(() => {
    createCheckout.mockReset()
    captureEduServerEvents.mockClear()
    getAuthedUser.mockReset()
    logSubscriptionEvent.mockReset()
    logSubscriptionEvent.mockResolvedValue(undefined)
    probeCheckoutUrl.mockReset()
    probeCheckoutUrl.mockResolvedValue({ ok: true, status: 200 })
    maybeSingle.mockReset()
    limitEvents.mockReset()
    maybeSingle.mockResolvedValue({ data: null, error: null })
    limitEvents.mockResolvedValue({ data: [], error: null })
    accessTrialExpiryAny.mockReset()
    accessTrialExpiryAny.mockResolvedValue(null)
    process.env.POLAR_ACCESS_TOKEN = 'polar-token'
    process.env.POLAR_PRO_PRODUCT_ID = 'prod-pro-1'
  })

  afterEach(() => {
    delete process.env.POLAR_ACCESS_TOKEN
    delete process.env.POLAR_PRO_PRODUCT_ID
  })

  it('returns 503 when Polar access token is missing', async () => {
    delete process.env.POLAR_ACCESS_TOKEN
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(503)
    const body = await res.json()
    expect(body.error).toMatch(/Polar billing is not configured/)
    expect(body.missing).toEqual(['POLAR_ACCESS_TOKEN'])
  })

  it('returns 503 when Polar product id is missing', async () => {
    delete process.env.POLAR_PRO_PRODUCT_ID
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(503)
    const body = await res.json()
    expect(body.error).toMatch(/Polar billing is not configured/)
    expect(body.missing).toEqual(['POLAR_PRO_PRODUCT_ID'])
  })

  it('503s naming POLAR_ENVIRONMENT when Railway production is pointed at sandbox', async () => {
    const prevRailway = process.env.RAILWAY_ENVIRONMENT_NAME
    const prevVercel = process.env.VERCEL_ENV
    const prevPolar = process.env.POLAR_ENVIRONMENT
    delete process.env.VERCEL_ENV
    process.env.RAILWAY_ENVIRONMENT_NAME = 'production'
    process.env.POLAR_ENVIRONMENT = 'sandbox'
    try {
      const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
      expect(res.status).toBe(503)
      const body = await res.json()
      expect(body.missing).toEqual(['POLAR_ENVIRONMENT'])
      expect(createCheckout).not.toHaveBeenCalled()
    } finally {
      if (prevRailway === undefined) delete process.env.RAILWAY_ENVIRONMENT_NAME
      else process.env.RAILWAY_ENVIRONMENT_NAME = prevRailway
      if (prevVercel === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = prevVercel
      if (prevPolar === undefined) delete process.env.POLAR_ENVIRONMENT
      else process.env.POLAR_ENVIRONMENT = prevPolar
    }
  })

  it('503s when the live host would be sent a sandbox checkout URL', async () => {
    const prevPolar = process.env.POLAR_ENVIRONMENT
    process.env.POLAR_ENVIRONMENT = 'production'
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://sandbox.polar.sh/checkout/u1', id: '7e2f5a4b-0d6a-4f8b-2c3d-4e5f6a7b8c9d' })
    try {
      const res = await POST(new Request('http://www.lexiclash.live/api/subscription/checkout', {
        method: 'POST',
        headers: { 'x-forwarded-host': 'www.lexiclash.live' },
      }))
      expect(res.status).toBe(503)
      expect(createCheckout).toHaveBeenCalled()
      expect(logSubscriptionEvent).not.toHaveBeenCalled()
    } finally {
      if (prevPolar === undefined) delete process.env.POLAR_ENVIRONMENT
      else process.env.POLAR_ENVIRONMENT = prevPolar
    }
  })

  it('returns 503 when Polar checkout URL creation times out', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockRejectedValue(new Error('Polar API error: 504 Polar request timed out'))
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'Polar checkout URL creation timed out' })
  })

  it('503s naming POLAR_ENVIRONMENT when a production deploy is pointed at sandbox', async () => {
    const prevVercel = process.env.VERCEL_ENV
    const prevPolar = process.env.POLAR_ENVIRONMENT
    process.env.VERCEL_ENV = 'production'
    process.env.POLAR_ENVIRONMENT = 'sandbox'
    try {
      const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
      expect(res.status).toBe(503)
      const body = await res.json()
      expect(body.missing).toEqual(['POLAR_ENVIRONMENT'])
      expect(body.error).toContain('POLAR_ENVIRONMENT')
    } finally {
      if (prevVercel === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = prevVercel
      if (prevPolar === undefined) delete process.env.POLAR_ENVIRONMENT
      else process.env.POLAR_ENVIRONMENT = prevPolar
    }
  })

  it('returns 401 when user is not authenticated', async () => {
    getAuthedUser.mockResolvedValue(null)
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(401)
  })

  it('returns 200 with checkout url when Polar is configured and user is authenticated', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })

    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ url: 'https://polar.sh/checkout/u1' })
    expect(createCheckout).toHaveBeenCalledWith({
      userId: 'u1',
      productId: 'prod-pro-1',
      email: 'teacher@example.com',
      allowTrial: false,
      locale: 'en',
      analyticsDistinctId: 'u1',
    })
  })

  it.each(['trialing', 'active', 'past_due'])(
    'Given a live Polar subscription (%s), When the teacher posts another checkout, Then it is refused before Polar is called',
    async (status) => {
      getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
      maybeSingle.mockResolvedValue({ data: { status, source: 'polar', tier: 'pro' }, error: null })
      const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
      expect(res.status).toBe(409)
      expect(await res.json()).toEqual({ error: 'already_subscribed' })
      expect(createCheckout).not.toHaveBeenCalled()
    }
  )

  it('Given a student account, When it posts a Teacher Pro checkout, Then it is sent to teacher signup instead of paying for pages it cannot open', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u2', email: 'kid@example.com' })
    maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: { user_role: 'student', is_admin: false, display_name: 'Kid' }, error: null })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ error: 'not_teacher' })
    expect(createCheckout).not.toHaveBeenCalled()
  })

  it('Given the role lookup fails, When a teacher buys, Then checkout still opens', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: { message: 'boom' } })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
  })

  it('Given a gifted Pro or an ended subscription, When the teacher buys, Then checkout opens', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    for (const row of [{ status: 'active', source: 'admin_grant' }, { status: 'canceled', source: 'polar' }]) {
      maybeSingle.mockResolvedValue({ data: { ...row, tier: 'pro' }, error: null })
      const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
      expect(res.status).toBe(200)
    }
  })

  it('Given the plan lookup fails, When the teacher posts a checkout, Then it refuses rather than risk a second subscription', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    maybeSingle.mockResolvedValue({ data: null, error: { message: 'timeout' } })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'plan_lookup_failed' })
    expect(createCheckout).not.toHaveBeenCalled()
  })

  it('tags the checkout-started events with the offer the teacher came from', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: 'c1' })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true, source: 'class_report_button' }),
    }))
    expect(res.status).toBe(200)
    const started = captureEduServerEvents.mock.calls.flatMap((c) => c[0] as Array<{ event: string; properties: Record<string, unknown> }>)
      .filter((e) => e.event === 'checkout_started' || e.event === 'edu_pro_trial_started')
    expect(started.length).toBe(2)
    for (const e of started) expect(e.properties.entry_source).toBe('class_report_button')
  })

  it('stamps the page and landing page on the started events and the Polar checkout, dropping unknown keys', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: 'c1' })
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true, attribution: { page: '/en/teacher/upgrade', landing_page: 'https://evil.example', utm_source: 'google', email: 'a@b.c' } }),
    }))
    expect(createCheckout.mock.calls[0][0].attribution).toEqual({ page: '/en/teacher/upgrade', utm_source: 'google' })
    const started = captureEduServerEvents.mock.calls.flatMap((c) => c[0] as Array<{ event: string; properties: Record<string, unknown> }>)
      .filter((e) => e.event === 'checkout_started')
    expect(started[0].properties).toMatchObject({ page: '/en/teacher/upgrade', utm_source: 'google' })
    expect(started[0].properties).not.toHaveProperty('email')
  })

  it('drops an entry source that is not a plain tag', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: 'c1' })
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ source: '<script>' }),
    }))
    const events = captureEduServerEvents.mock.calls.flatMap((c) => c[0] as Array<{ properties: Record<string, unknown> }>)
    expect(events.length).toBeGreaterThan(0)
    for (const e of events) expect(e.properties).not.toHaveProperty('entry_source')
  })

  it('prefills the hosted checkout with the teacher display name from profiles', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    maybeSingle.mockResolvedValue({ data: { is_test_account: false, display_name: 'Ms Rivera' }, error: null })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ name: 'Ms Rivera', email: 'teacher@example.com' }))
  })

  it('checkout still works when the profile lookup fails (no name prefill, till stays open)', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    maybeSingle.mockResolvedValueOnce({ data: null, error: null }).mockRejectedValue(new Error('db down'))
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ name: undefined }))
  })

  it('records when a checkout started, for the abandoned-checkout email', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true, locale: 'he' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(logSubscriptionEvent).toHaveBeenCalledWith({
      userId: 'u1',
      eventType: 'checkout_started',
      payload: {
        mode: 'trial',
        locale: 'he',
        client_kind: 'script',
        email: 'teacher@example.com',
        checkout_id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a',
      },
    })
    expect(logSubscriptionEvent).toHaveBeenCalledWith({
      userId: 'u1',
      eventType: 'checkout_url_reachable',
      payload: {
        http_status: 200,
        status: 200,
        mode: 'trial',
        locale: 'he',
        client_kind: 'script',
        is_test_account: true,
        test_reason: 'test_domain',
      },
    })
    for (const [callArg] of logSubscriptionEvent.mock.calls) {
      expect(callArg.payload).not.toHaveProperty('trial')
    }
  })

  it('records checkout_url_error with HTTP status as a durable event when Polar checkout URL probe fails', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@school.org' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    probeCheckoutUrl.mockResolvedValueOnce({ ok: false, status: 502 })

    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(logSubscriptionEvent).toHaveBeenCalledWith({
      userId: 'u1',
      eventType: 'checkout_url_error',
      payload: {
        http_status: 502,
        status: 502,
        mode: 'paid',
        locale: 'en',
        client_kind: 'script',
        is_test_account: false,
        test_reason: null,
      },
    })
  })

  it('records checkout_url_error with status 0 when Polar checkout URL probe times out or errors', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@school.org' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    probeCheckoutUrl.mockResolvedValueOnce(null)

    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(logSubscriptionEvent).toHaveBeenCalledWith({
      userId: 'u1',
      eventType: 'checkout_url_error',
      payload: expect.objectContaining({
        http_status: 0,
        status: 0,
        mode: 'paid',
      }),
    })
  })

  it('still returns the checkout url when recording the start fails', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    logSubscriptionEvent.mockRejectedValue(new Error('db down'))
    const res = await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ url: 'https://polar.sh/checkout/u1' })
  })

  it('does not hold the checkout url behind a hanging start record', async () => {
    vi.useFakeTimers()
    try {
      getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
      createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
      logSubscriptionEvent.mockReturnValue(new Promise(() => {}))
      const pending = POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
      await vi.advanceTimersByTimeAsync(2_000)
      const res = await pending
      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ url: 'https://polar.sh/checkout/u1' })
    } finally {
      vi.useRealTimers()
    }
  })

  it('records nothing when the checkout could not be created', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockRejectedValue(new Error('polar down'))
    await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(logSubscriptionEvent).not.toHaveBeenCalled()
  })

  it('uses the locale from the JSON body', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: false, locale: 'he' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ locale: 'he' }))
  })

  it('rejects an unsupported body locale and falls back to the boggle_language cookie', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    // `cookie` is a forbidden header name for plain Request construction
    // (silently dropped), so seed it via NextRequest.cookies.
    const request = new NextRequest('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: false, locale: 'xx' }),
      headers: { 'Content-Type': 'application/json' },
    })
    request.cookies.set('boggle_language', 'sv')
    const res = await POST(request)
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ locale: 'sv' }))
  })

  it('defaults to en when neither body nor cookie carries a supported locale', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: false, locale: 'xx' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ locale: 'en' }))
  })

  it('an empty JSON body stays on the paid checkout', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/u1', id: '4b9c2f1e-7a3d-4c5e-9f0a-1b2c3d4e5f6a' })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: '{}',
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: false }))
  })

  it('posts allowTrial only when the body is { trial: true }', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/trial', id: '5c0d3e2f-8b4e-4d6f-0a1b-2c3d4e5f6a7b' })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: true, trialDays: 7 }))

    createCheckout.mockClear()
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: 'true' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: false }))
  })

  it('refuses a trial on top of live Pro, and downgrades a second trial to paid', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/paid', id: '6d1e4f3a-9c5f-4e7a-1b2c-3d4e5f6a7b8c' })
    maybeSingle.mockResolvedValue({
      data: { tier: 'pro', status: 'active', source: 'polar', current_period_end: '2026-11-01T00:00:00Z' },
      error: null,
    })
    const trialBody = {
      method: 'POST',
      body: JSON.stringify({ trial: true }),
      headers: { 'Content-Type': 'application/json' },
    }
    const live = await POST(new Request('http://localhost/api/subscription/checkout', trialBody))
    expect(live.status).toBe(409)
    expect(createCheckout).not.toHaveBeenCalled()

    maybeSingle.mockResolvedValue({
      data: { tier: 'free', status: 'canceled', source: 'polar', current_period_end: null },
      error: null,
    })
    limitEvents.mockResolvedValue({ data: [{ id: 'e1' }], error: null })
    await POST(new Request('http://localhost/api/subscription/checkout', trialBody))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: false }))
  })

  it('gives a teacher with no free access window the full 14-day trial', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/trial', id: '5c0d3e2f-8b4e-4d6f-0a1b-2c3d4e5f6a7b' })
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: true, trialDays: 7 }))
  })

  it('inside the free access window, the Polar trial ends when the free trial ends (no second 14 days)', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/trial', id: '5c0d3e2f-8b4e-4d6f-0a1b-2c3d4e5f6a7b' })
    accessTrialExpiryAny.mockResolvedValue(new Date(Date.now() + 5.5 * 24 * 60 * 60 * 1000).toISOString())
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: true, trialDays: 6 }))
  })

  it('a paid checkout never carries trial days, access window or not', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/paid', id: '6d1e4f3a-9c5f-4e7a-1b2c-3d4e5f6a7b8c' })
    accessTrialExpiryAny.mockResolvedValue(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString())
    await POST(new Request('http://localhost/api/subscription/checkout', { method: 'POST' }))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: false, trialDays: undefined }))
  })

  it('at-cap checkout keeps the trial when the modal sends trial:false', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/trial', id: '5c0d3e2f-8b4e-4d6f-0a1b-2c3d4e5f6a7b' })
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: false, placement: 'class_limit_modal', locale: 'en' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: true, trialDays: 7 }))
  })

  it('at-cap checkout still offers a trial after the free access window ended', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/trial', id: '5c0d3e2f-8b4e-4d6f-0a1b-2c3d4e5f6a7b' })
    accessTrialExpiryAny.mockResolvedValue(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString())
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: false, placement: 'class_cap_meter' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: true, trialDays: 7 }))
  })

  it('at-cap checkout still refuses a second Polar trial', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/paid', id: '6d1e4f3a-9c5f-4e7a-1b2c-3d4e5f6a7b8c' })
    maybeSingle.mockResolvedValue({ data: null, error: null })
    limitEvents.mockResolvedValue({ data: [{ id: 'used' }], error: null })
    await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: false, placement: 'class_limit_modal' }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: false }))
  })

  it('free access trial already ended: a straight $9/mo checkout, no Polar trial', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/paid', id: '6d1e4f3a-9c5f-4e7a-1b2c-3d4e5f6a7b8c' })
    accessTrialExpiryAny.mockResolvedValue(new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString())
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: false, trialDays: undefined }))
  })

  it('a slow access-window lookup falls back to the standard trial instead of failing checkout', async () => {
    getAuthedUser.mockResolvedValue({ id: 'u1', email: 'teacher@example.com' })
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/trial', id: '5c0d3e2f-8b4e-4d6f-0a1b-2c3d4e5f6a7b' })
    accessTrialExpiryAny.mockRejectedValue(new Error('db down'))
    const res = await POST(new Request('http://localhost/api/subscription/checkout', {
      method: 'POST',
      body: JSON.stringify({ trial: true }),
      headers: { 'Content-Type': 'application/json' },
    }))
    expect(res.status).toBe(200)
    expect(createCheckout).toHaveBeenCalledWith(expect.objectContaining({ allowTrial: true, trialDays: 7 }))
  })
})
