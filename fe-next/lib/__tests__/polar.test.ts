import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createHmac } from 'crypto'
import { POLAR_API_VERSION, PolarClient, getPolarEnvironment, getProProductId, probeCheckoutUrl } from '../polar'

const SECRET = 'polar-test-secret'

/** Sign using the raw secret string as the HMAC key (back-compat fallback path). */
function sign(id: string, timestamp: string, body: string, secret = SECRET): string {
  return createHmac('sha256', secret)
    .update(`${id}.${timestamp}.${body}`)
    .digest('base64')
}

/**
 * Sign exactly how a real Polar delivery is signed (Standard Webhooks spec):
 * secret is `whsec_<base64>`; the key is the base64 part DECODED to raw bytes.
 */
function signStandardWebhooks(id: string, timestamp: string, body: string, whsecSecret: string): string {
  const keyBytes = Buffer.from(whsecSecret.replace(/^whsec_/, ''), 'base64')
  return createHmac('sha256', keyBytes).update(`${id}.${timestamp}.${body}`).digest('base64')
}

function nowSeconds(): string {
  return String(Math.floor(Date.now() / 1000))
}

describe('PolarClient.validateWebhookSignature — Standard Webhooks spec vector', () => {
  const ORIGINAL_SECRET = process.env.POLAR_WEBHOOK_SECRET

  afterEach(() => {
    process.env.POLAR_WEBHOOK_SECRET = ORIGINAL_SECRET
    vi.useRealTimers()
  })

  it('accepts the published spec example exactly as given (fixed strings, no signing helper)', () => {
    vi.useFakeTimers()
    vi.setSystemTime(1614265330 * 1000)
    process.env.POLAR_WEBHOOK_SECRET = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw'
    expect(
      PolarClient.validateWebhookSignature('{"test": 2432232314}', {
        id: 'msg_p5jXN8AQM9LWM0D4loKWxJek',
        timestamp: '1614265330',
        signature: 'v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=',
      })
    ).toBe(true)
  })

  it('rejects the spec example with one byte of the body changed', () => {
    vi.useFakeTimers()
    vi.setSystemTime(1614265330 * 1000)
    process.env.POLAR_WEBHOOK_SECRET = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw'
    expect(
      PolarClient.validateWebhookSignature('{"test": 2432232315}', {
        id: 'msg_p5jXN8AQM9LWM0D4loKWxJek',
        timestamp: '1614265330',
        signature: 'v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=',
      })
    ).toBe(false)
  })
})

describe('PolarClient.validateWebhookSignature', () => {
  const ORIGINAL_SECRET = process.env.POLAR_WEBHOOK_SECRET

  beforeEach(() => {
    process.env.POLAR_WEBHOOK_SECRET = SECRET
  })

  afterEach(() => {
    process.env.POLAR_WEBHOOK_SECRET = ORIGINAL_SECRET
    vi.restoreAllMocks()
  })

  it('rejects (fails closed) when the webhook secret is not configured', () => {
    delete process.env.POLAR_WEBHOOK_SECRET
    expect(
      PolarClient.validateWebhookSignature('{}', { id: 'msg_1', timestamp: nowSeconds(), signature: 'v1,abc' })
    ).toBe(false)
  })

  it('accepts a correctly signed payload', () => {
    const body = '{"type":"subscription.active","data":{}}'
    const ts = nowSeconds()
    const sig = sign('msg_1', ts, body)
    expect(
      PolarClient.validateWebhookSignature(body, { id: 'msg_1', timestamp: ts, signature: `v1,${sig}` })
    ).toBe(true)
  })

  it('rejects a tampered body', () => {
    const ts = nowSeconds()
    const sig = sign('msg_1', ts, '{"legit":true}')
    expect(
      PolarClient.validateWebhookSignature('{"tampered":true}', { id: 'msg_1', timestamp: ts, signature: `v1,${sig}` })
    ).toBe(false)
  })

  it('accepts a payload signed the way a real Polar delivery signs it (whsec_ secret, decoded to raw key bytes)', () => {
    const whsecSecret = 'whsec_' + Buffer.from('actual-raw-key-bytes').toString('base64')
    process.env.POLAR_WEBHOOK_SECRET = whsecSecret
    const body = '{"type":"subscription.active","data":{}}'
    const ts = nowSeconds()
    const sig = signStandardWebhooks('msg_1', ts, body, whsecSecret)
    expect(
      PolarClient.validateWebhookSignature(body, { id: 'msg_1', timestamp: ts, signature: `v1,${sig}` })
    ).toBe(true)
  })

  it('accepts when one of several rotated signatures matches', () => {
    const body = '{}'
    const ts = nowSeconds()
    const good = sign('msg_1', ts, body)
    expect(
      PolarClient.validateWebhookSignature(body, {
        id: 'msg_1',
        timestamp: ts,
        signature: `v1,bm90bWU= v1,${good}`,
      })
    ).toBe(true)
  })

  it('rejects an event older than 5 minutes (replay protection)', () => {
    const body = '{}'
    const staleTs = String(Math.floor(Date.now() / 1000) - 301)
    const sig = sign('msg_1', staleTs, body)
    expect(
      PolarClient.validateWebhookSignature(body, { id: 'msg_1', timestamp: staleTs, signature: `v1,${sig}` })
    ).toBe(false)
  })

  it('rejects missing headers and malformed signatures without throwing', () => {
    expect(() =>
      PolarClient.validateWebhookSignature('{}', { id: null, timestamp: null, signature: null })
    ).not.toThrow()
    expect(PolarClient.validateWebhookSignature('{}', { id: null, timestamp: null, signature: null })).toBe(false)
    expect(
      PolarClient.validateWebhookSignature('{}', { id: 'm', timestamp: nowSeconds(), signature: 'garbage' })
    ).toBe(false)
  })
})

describe('PolarClient.createCheckout', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('posts the expected payload to the sandbox API and returns the checkout url and id', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc', id: 'c58b0e2a-1c3d-4e5f-8a9b-0c1d2e3f4a5b' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new PolarClient('token-123', 'sandbox')
    const checkout = await client.createCheckout({
      userId: 'user-1',
      productId: 'prod-1',
      email: 'teacher@example.com',
    })

    expect(checkout).toEqual({
      url: 'https://sandbox.polar.sh/checkout/abc',
      id: 'c58b0e2a-1c3d-4e5f-8a9b-0c1d2e3f4a5b',
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [endpoint, init] = fetchMock.mock.calls[0]
    expect(endpoint).toBe('https://sandbox-api.polar.sh/v1/checkouts/')
    expect(init.method).toBe('POST')
    expect(init.headers.Authorization).toBe('Bearer token-123')
    // Unpinned calls move to Polar's new default (2027-01) on Jan 11 2027.
    expect(init.headers['Polar-Version']).toBe('2026-10')
    expect(POLAR_API_VERSION).toBe('2026-10')
    const body = JSON.parse(init.body)
    expect(body).toMatchObject({
      products: ['prod-1'],
      customer_email: 'teacher@example.com',
      external_customer_id: 'user-1',
      metadata: { user_id: 'user-1', teacher_id: 'user-1', trial: false, email: 'teacher@example.com' },
      allow_trial: false,
    })
    expect(body.trial_interval).toBeUndefined()
  })

  it('omits metadata.email when no email is given and tolerates a response without an id', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new PolarClient('token-123', 'sandbox')
    const checkout = await client.createCheckout({ userId: 'user-1', productId: 'prod-1' })

    expect(checkout).toEqual({ url: 'https://sandbox.polar.sh/checkout/abc', id: null })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).metadata).not.toHaveProperty('email')
  })

  it('carries the browser analytics id in metadata only when given one', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }) })
    vi.stubGlobal('fetch', fetchMock)
    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', analyticsDistinctId: 'anon-b1' })
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1' })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).metadata.posthog_distinct_id).toBe('anon-b1')
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).metadata).not.toHaveProperty('posthog_distinct_id')
  })

  it('prefills the customer name on the hosted checkout when given one', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({
      userId: 'user-1',
      productId: 'prod-1',
      email: 'teacher@example.com',
      name: 'Ms Rivera',
    })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.customer_name).toBe('Ms Rivera')
    expect(body.metadata.teacher_id).toBe('user-1')
  })

  it('omits customer_name when no name is given', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1' })

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).not.toHaveProperty('customer_name')
  })

  it('a trial checkout asks Polar for 14 days and marks metadata.trial', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/trial' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', allowTrial: true })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      allow_trial: true,
      trial_interval: 'day',
      trial_interval_count: 14,
      metadata: { user_id: 'user-1', trial: true },
    })
  })

  it('a trial checkout inside the free access window asks Polar only for the days left', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/trial' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', allowTrial: true, trialDays: 5 })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({
      allow_trial: true,
      trial_interval: 'day',
      trial_interval_count: 5,
      metadata: { user_id: 'user-1', trial: true, trial_days: 5 },
    })
    fetchMock.mockClear()
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', allowTrial: true, trialDays: 99 })
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).trial_interval_count).toBe(14)
    fetchMock.mockClear()
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', allowTrial: false, trialDays: 5 })
    const paid = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(paid.allow_trial).toBe(false)
    expect(paid.trial_interval_count).toBeUndefined()
  })

  it('builds the fallback success_url with the /en prefix by default and the checkout_id placeholder Polar substitutes', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    process.env.NEXT_PUBLIC_APP_URL = 'https://www.lexiclash.live'

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1' })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.success_url).toBe('https://www.lexiclash.live/en/teacher?checkout=success&checkout_id={CHECKOUT_ID}')
    delete process.env.NEXT_PUBLIC_APP_URL
  })

  it('builds the fallback success_url with the given locale prefix', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    process.env.NEXT_PUBLIC_APP_URL = 'https://www.lexiclash.live'

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', locale: 'he' })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.success_url).toBe('https://www.lexiclash.live/he/teacher?checkout=success&checkout_id={CHECKOUT_ID}')
    delete process.env.NEXT_PUBLIC_APP_URL
  })

  it('sends a checkout started from a class report back to that report', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    process.env.NEXT_PUBLIC_APP_URL = 'https://www.lexiclash.live'

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({
      userId: 'user-1',
      productId: 'prod-1',
      locale: 'he',
      returnPath: '/he/teacher/reports?classroomId=c-1',
    })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.success_url).toBe(
      'https://www.lexiclash.live/he/teacher/reports?classroomId=c-1&checkout=success&checkout_id={CHECKOUT_ID}',
    )
    delete process.env.NEXT_PUBLIC_APP_URL
  })

  it('sends a hostile return path to the teacher home instead', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)
    process.env.NEXT_PUBLIC_APP_URL = 'https://www.lexiclash.live'

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', locale: 'en', returnPath: '//evil.example' })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.success_url).toBe('https://www.lexiclash.live/en/teacher?checkout=success&checkout_id={CHECKOUT_ID}')
    delete process.env.NEXT_PUBLIC_APP_URL
  })

  it('lets redirectUrl override the locale-aware success_url verbatim', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ url: 'https://sandbox.polar.sh/checkout/abc' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new PolarClient('token-123', 'sandbox')
    await client.createCheckout({ userId: 'user-1', productId: 'prod-1', locale: 'he', redirectUrl: 'https://example.com/done' })

    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body.success_url).toBe('https://example.com/done')
  })

  it('throws on Polar API errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401, text: async () => 'unauthorized' }))
    const client = new PolarClient('bad-token', 'production')
    await expect(client.createCheckout({ userId: 'u', productId: 'p' })).rejects.toThrow('Polar API error: 401')
  })
})

describe('PolarClient.createCheckout — rejected customer_email', () => {
  const rejected = {
    ok: false,
    status: 422,
    text: async () => '{"detail":[{"loc":["body","x","customer_email"],"msg":"The domain name school.example does not exist."}]}',
  }
  const created = { ok: true, json: async () => ({ url: 'https://polar.sh/checkout/ok' }) }

  it('retries once without the email, so a teacher with an odd address can still subscribe', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(rejected).mockResolvedValueOnce(created)
    vi.stubGlobal('fetch', fetchMock)
    const checkout = await new PolarClient('tok', 'sandbox').createCheckout({ userId: 'u', productId: 'p', email: 'a@school.example' })
    expect(checkout.url).toBe('https://polar.sh/checkout/ok')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).customer_email).toBe('a@school.example')
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).not.toHaveProperty('customer_email')
  })

  it('retries once without prefill when Polar rejects the customer name', async () => {
    const nameRejected = {
      ok: false,
      status: 422,
      text: async () => '{"detail":[{"loc":["body","customer_name"],"msg":"extra fields not permitted"}]}',
    }
    const fetchMock = vi.fn().mockResolvedValueOnce(nameRejected).mockResolvedValueOnce(created)
    vi.stubGlobal('fetch', fetchMock)
    const checkout = await new PolarClient('tok', 'sandbox').createCheckout({ userId: 'u', productId: 'p', email: 'a@b.co', name: 'Ms Rivera' })
    expect(checkout.url).toBe('https://polar.sh/checkout/ok')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const retry = JSON.parse(fetchMock.mock.calls[1][1].body)
    expect(retry).not.toHaveProperty('customer_name')
    expect(retry).not.toHaveProperty('customer_email')
  })

  it('turns a stalled Polar create into a timeout error instead of hanging', async () => {
    const stalled = new Error('The operation was aborted due to timeout')
    stalled.name = 'TimeoutError'
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(stalled))
    await expect(
      new PolarClient('tok', 'production').createCheckout({ userId: 'u', productId: 'p' }),
    ).rejects.toThrow('Polar request timed out')
  })

  it('does not retry a 422 that is not about the email', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 422, text: async () => '{"detail":[{"loc":["body","products"]}]}' })
    vi.stubGlobal('fetch', fetchMock)
    await expect(
      new PolarClient('tok', 'sandbox').createCheckout({ userId: 'u', productId: 'p', email: 'a@b.co' }),
    ).rejects.toThrow('Polar API error: 422')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('probeCheckoutUrl', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reports ok:true for a healthy checkout page', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200 }))
    expect(await probeCheckoutUrl('https://polar.sh/checkout/abc')).toEqual({ ok: true, status: 200 })
  })

  it('reports the real status for a broken checkout page', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }))
    expect(await probeCheckoutUrl('https://polar.sh/checkout/abc')).toEqual({ ok: false, status: 503 })
  })

  it('returns null (never throws) when the probe request itself fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')))
    await expect(probeCheckoutUrl('https://polar.sh/checkout/abc')).resolves.toBeNull()
  })
})

describe('PolarClient.getCheckoutStatus', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns Polar’s own status for the checkout id', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'abc', status: 'succeeded' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = new PolarClient('token-123', 'production')
    await expect(client.getCheckoutStatus('abc')).resolves.toBe('succeeded')
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.polar.sh/v1/checkouts/abc')
    expect(fetchMock.mock.calls[0][1].method ?? 'GET').toBe('GET')
  })

  it('returns the full checkout so the return beacon can grant without a second Polar call', async () => {
    const body = { id: 'abc', status: 'succeeded', external_customer_id: 'u1', product_id: 'prod_pro' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => body }))
    await expect(new PolarClient('token-123', 'production').getCheckout('abc')).resolves.toEqual(body)
  })

  it('returns null on a Polar error so the beacon records status unknown', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, text: async () => 'not found' }))
    await expect(new PolarClient('tok', 'sandbox').getCheckoutStatus('missing')).resolves.toBeNull()
  })

  it('returns null (never throws) when the lookup itself fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')))
    await expect(new PolarClient('tok', 'sandbox').getCheckoutStatus('abc')).resolves.toBeNull()
  })
})

describe('polar env helpers', () => {
  afterEach(() => {
    delete process.env.POLAR_ENVIRONMENT
    delete process.env.POLAR_PRO_PRODUCT_ID
  })

  it('defaults to production so an unset env var cannot bill into sandbox', () => {
    expect(getPolarEnvironment()).toBe('production')
    process.env.POLAR_ENVIRONMENT = ''
    expect(getPolarEnvironment()).toBe('production')
    process.env.POLAR_ENVIRONMENT = 'production'
    expect(getPolarEnvironment()).toBe('production')
  })

  it('uses sandbox only when explicitly opted in', () => {
    process.env.POLAR_ENVIRONMENT = 'sandbox'
    expect(getPolarEnvironment()).toBe('sandbox')
  })

  it('throws when POLAR_PRO_PRODUCT_ID is missing', () => {
    expect(() => getProProductId()).toThrow('POLAR_PRO_PRODUCT_ID')
    process.env.POLAR_PRO_PRODUCT_ID = 'prod-x'
    expect(getProProductId()).toBe('prod-x')
  })
})

describe('PolarClient.revokeSubscription', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('ends the subscription now with DELETE /v1/subscriptions/{id}', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 'sub_1', status: 'canceled' }) })
    vi.stubGlobal('fetch', fetchMock)
    await new PolarClient('token-123', 'sandbox').revokeSubscription('sub_1')
    expect(fetchMock).toHaveBeenCalledWith('https://sandbox-api.polar.sh/v1/subscriptions/sub_1', expect.objectContaining({ method: 'DELETE' }))
  })
})
