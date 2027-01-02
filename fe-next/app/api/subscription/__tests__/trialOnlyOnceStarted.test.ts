/**
 * One free Teacher Pro trial per teacher, counted from the trial that began, not from
 * the checkout that was opened. Runs the real webhook, checkout and status routes over
 * one in-memory database; only Polar, sign-in, analytics and email are replaced.
 */
import { createHmac } from 'crypto'
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Row = Record<string, unknown>
const { db, createCheckout } = vi.hoisted(() => ({
  db: { tables: {} as Record<string, Record<string, unknown>[]>, failReads: new Set<string>() },
  createCheckout: vi.fn(),
}))

vi.mock('@/utils/supabase/admin', () => {
  const holds = (value: unknown, part: unknown): boolean =>
    part !== null && typeof part === 'object'
      ? value !== null && typeof value === 'object' && Object.entries(part).every(([k, v]) => holds((value as Row)[k], v))
      : value === part
  const like = (value: unknown, pattern: string) =>
    typeof value === 'string' && new RegExp(`^${pattern.split('%').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`, 's').test(value)

  class Query {
    private tests: Array<(row: Row) => boolean> = []
    private max = Infinity
    private patch: Row | null = null
    constructor(private table: string) {}
    private add(test: (row: Row) => boolean) { this.tests.push(test); return this }
    select() { return this }
    order() { return this }
    eq(col: string, v: unknown) { return this.add((r) => r[col] === v) }
    is(col: string, v: unknown) { return this.add((r) => (r[col] ?? null) === v) }
    in(col: string, vs: unknown[]) { return this.add((r) => vs.includes(r[col])) }
    gte(col: string, v: string) { return this.add((r) => String(r[col]) >= v) }
    like(col: string, v: string) { return this.add((r) => like(r[col], v)) }
    not(col: string, op: string, v: string) {
      if (op !== 'like') throw new Error(`fake database has no not.${op}`)
      return this.add((r) => !like(r[col], v))
    }
    contains(col: string, part: Row) { return this.add((r) => holds(r[col], part)) }
    limit(n: number) { this.max = n; return this }
    update(patch: Row) { this.patch = patch; return this }
    async insert(row: Row) {
      (db.tables[this.table] ??= []).push({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...row })
      return { data: null, error: null }
    }
    async upsert(row: Row) {
      const rows = (db.tables[this.table] ??= [])
      const old = rows.find((r) => r.user_id === row.user_id)
      if (old) Object.assign(old, row)
      else rows.push({ ...row })
      return { data: null, error: null }
    }
    private run() {
      if (db.failReads.has(this.table)) return { data: null, count: null, error: { message: 'database down' } }
      const rows = (db.tables[this.table] ?? []).filter((r) => this.tests.every((t) => t(r))).slice(0, this.max)
      if (this.patch) for (const row of rows) Object.assign(row, this.patch)
      return { data: rows, count: rows.length, error: null }
    }
    async maybeSingle() {
      const { data, error } = this.run()
      return { data: data?.[0] ?? null, error }
    }
    async single() {
      const { data, error } = this.run()
      return { data: data?.[0] ?? null, error: error ?? (data?.length ? null : { code: 'PGRST116', message: 'no rows' }) }
    }
    then(ok: (r: unknown) => unknown, fail?: (e: unknown) => unknown) { return Promise.resolve().then(() => this.run()).then(ok, fail) }
  }
  return { createAdminClient: () => ({ from: (table: string) => new Query(table) }) }
})
vi.mock('@/lib/auth/getAuthedUser', () => ({ getAuthedUser: async () => ({ id: 'teacher-1', email: 'teacher@example.org' }) }))
vi.mock('@/lib/polar', async (original) => ({
  ...(await original<typeof import('@/lib/polar')>()),
  getPolarClient: () => ({ createCheckout, createCustomerPortalUrl: async () => null }),
  probeCheckoutUrl: async () => ({ ok: true, status: 200 }),
}))
vi.mock('@/lib/posthog', () => ({ getPostHogServer: () => null }))
vi.mock('@/lib/admin/adminNotifications', () => ({ notifyAdmins: vi.fn() }))
vi.mock('@/lib/education/dunning', () => ({ maybeSendPaymentFailedEmail: vi.fn() }))

import { POST as webhook } from '@/app/api/webhook/polar/route'
import { POST as startCheckout } from '@/app/api/subscription/checkout/route'
import { GET as readStatus } from '@/app/api/subscription/status/route'
import { resetWebhookTelemetryOnce } from '@/lib/education/pro/webhookTelemetryOnce'

const PRO = 'prod-pro-1'
const SECRET = 'whsec_' + Buffer.from('teacher-pro-webhook-key').toString('base64')
const DAY = 86_400_000
const at = (days: number) => new Date(Date.now() + days * DAY).toISOString()
const TRIAL_META = { user_id: 'teacher-1', trial: true, locale: 'en' }

async function polar(type: string, data: Row) {
  const body = JSON.stringify({ type, data: { product_id: PRO, metadata: TRIAL_META, ...data } })
  const timestamp = String(Math.floor(Date.now() / 1000))
  const signature = createHmac('sha256', Buffer.from(SECRET.slice(6), 'base64')).update(`m1.${timestamp}.${body}`).digest('base64')
  const res = await webhook(new NextRequest('http://localhost/api/webhook/polar', {
    method: 'POST',
    headers: { 'webhook-id': 'm1', 'webhook-timestamp': timestamp, 'webhook-signature': `v1,${signature}` },
    body,
  }))
  expect(res.status).toBe(200)
}

/** What Polar sends about a trial checkout nobody finished. An open trial checkout already carries its trial_end. */
const openCheckout = (type = 'checkout.created', status = 'open') =>
  polar(type, { id: 'co_open', status, trial_end: at(7), created_at: at(0) })

const subscription = (status: string, days: number, more: Row = {}) => ({
  id: 'sub_1', status, trial_end: at(-1), current_period_end: at(-1), created_at: at(-8), modified_at: at(days), ...more,
})
const trialCreated = () => polar('subscription.created', subscription('trialing', -8))
const trialRevoked = () => polar('subscription.revoked', subscription('canceled', -1))

/** A row exactly as the webhook stored it before this rule: every event of a trial checkout says trial: true. */
function oldRow(eventType: string, payload: Row = {}) {
  (db.tables.subscription_events ??= []).push({
    id: crypto.randomUUID(), user_id: 'teacher-1', event_type: eventType, subscription_id: 'x1', created_at: at(-20),
    payload: { event_type: eventType, user_id: 'teacher-1', trial: true, trial_end: at(-13), polar_product_id: PRO, ...payload },
  })
}

/** What the log says about the trial; the reminder emails read it too. */
const storedTrialMarks = (prefix: string) => db.tables.subscription_events
  .filter((r) => String(r.event_type).startsWith(prefix)).map((r) => (r.payload as Row).trial)

async function pressStartTrial(body: Row = { trial: true }) {
  createCheckout.mockClear()
  const res = await startCheckout(new NextRequest('http://localhost/api/subscription/checkout', {
    method: 'POST', body: JSON.stringify({ locale: 'en', ...body }),
  }))
  expect(res.status).toBe(200)
  return createCheckout.mock.calls[0][0] as { allowTrial: boolean; trialDays?: number }
}

/** The page's answer and the till's answer, which must never differ. */
async function trialStillOffered(): Promise<boolean> {
  const res = await readStatus(new NextRequest('http://localhost/api/subscription/status'))
  expect(res.status).toBe(200)
  const page = (await res.json()).trial_used === false
  const till = (await pressStartTrial()).allowTrial
  expect({ till }).toEqual({ till: page })
  return page
}

describe('the free trial is used once it started, not once its checkout was opened', () => {
  beforeEach(() => {
    db.tables = { profiles: [{ id: 'teacher-1', user_role: 'teacher', is_test_account: false }] }
    db.failReads.clear()
    resetWebhookTelemetryOnce()
    createCheckout.mockReset()
    createCheckout.mockResolvedValue({ url: 'https://polar.sh/checkout/c1', id: 'co_open' })
    vi.stubEnv('POLAR_ACCESS_TOKEN', 'token')
    vi.stubEnv('POLAR_PRO_PRODUCT_ID', PRO)
    vi.stubEnv('POLAR_WEBHOOK_SECRET', SECRET)
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('Given a teacher who only pressed start, When asked again, Then our own checkout row does not use the trial', async () => {
    expect((await pressStartTrial()).allowTrial).toBe(true)
    expect(db.tables.subscription_events.map((r) => r.event_type)).toContain('checkout_started')
    expect(await trialStillOffered()).toBe(true)
  })

  it.each(['open', 'confirmed', 'expired', 'failed'])(
    'Given a trial checkout that was opened and ended up %s, When the teacher comes back, Then the trial is still offered',
    async (status) => {
      await pressStartTrial()
      await openCheckout()
      await openCheckout('checkout.updated', status)
      expect(storedTrialMarks('checkout.')).toEqual([false, false])
      expect(await trialStillOffered()).toBe(true)
    },
  )

  it('Given an expired-checkout event, When the teacher comes back, Then the trial is still offered', async () => {
    await openCheckout('checkout.expired', 'expired')
    expect(await trialStillOffered()).toBe(true)
  })

  it('Given rows an abandoned checkout left before this rule, When the teacher comes back, Then the trial is offered again', async () => {
    oldRow('checkout.created')
    oldRow('checkout.updated')
    oldRow('checkout.updated')
    oldRow('checkout.expired')
    expect(await trialStillOffered()).toBe(true)
  })

  it('Given a subscription that never got past incomplete, When the teacher comes back, Then the trial is still offered', async () => {
    await polar('subscription.created', subscription('incomplete', -8))
    await polar('subscription.updated', subscription('incomplete_expired', -7))
    expect(storedTrialMarks('subscription.')).toEqual([false, false])
    expect(await trialStillOffered()).toBe(true)
  })

  it('Given a trial that ran and ended, When the teacher comes back, Then no second trial', async () => {
    await openCheckout()
    await trialCreated()
    await trialRevoked()
    expect(await trialStillOffered()).toBe(false)
  })

  it('Given a trial that became a paid plan which later ended, When the teacher comes back, Then no second trial', async () => {
    await trialCreated()
    await polar('subscription.updated', subscription('active', -1, { current_period_end: at(29) }))
    await polar('subscription.revoked', subscription('canceled', 0))
    expect(await trialStillOffered()).toBe(false)
  })

  it('Given the end of the trial arrives before its start, When the teacher comes back, Then no second trial', async () => {
    await trialRevoked()
    await trialCreated()
    await openCheckout()
    expect(await trialStillOffered()).toBe(false)
  })

  it('Given every event twice and a late open checkout last, When the teacher comes back, Then no second trial', async () => {
    for (let i = 0; i < 2; i++) { await trialCreated(); await trialRevoked() }
    for (let i = 0; i < 2; i++) await openCheckout('checkout.updated')
    expect(await trialStillOffered()).toBe(false)
  })

  it('Given many abandoned checkouts before one real trial, When the teacher comes back, Then no second trial', async () => {
    for (let i = 0; i < 5; i++) oldRow('checkout.updated')
    oldRow('subscription.created')
    expect(await trialStillOffered()).toBe(false)
  })

  it('Given Polar only ever sent the finished checkout, When that trial is over, Then no second trial', async () => {
    await polar('checkout.updated', { id: 'co_1', status: 'succeeded', subscription_id: 'sub_1', trial_end: at(7) })
    expect(storedTrialMarks('checkout.')).toEqual([true])
    Object.assign(db.tables.subscriptions[0], { tier: 'free', status: 'canceled' })
    expect(await trialStillOffered()).toBe(false)
  })

  it('Given Pro was unlocked on return and no webhook came, When that trial is over, Then no second trial', async () => {
    db.tables.subscriptions = [{ user_id: 'teacher-1', tier: 'pro', status: 'trialing', source: 'polar', current_period_end: at(7) }]
    await readStatus(new NextRequest('http://localhost/api/subscription/status'))
    Object.assign(db.tables.subscriptions[0], { tier: 'free', status: 'canceled' })
    expect(await trialStillOffered()).toBe(false)
  })

  it.each(['subscription.created', 'subscription.active', 'subscription.updated', 'subscription.canceled', 'subscription.revoked', 'order.paid'])(
    'Given an old %s row of a trial, When the teacher comes back, Then no second trial',
    async (eventType) => {
      oldRow('checkout.created')
      oldRow(eventType)
      expect(await trialStillOffered()).toBe(false)
    },
  )

  it('Given a teacher who saw the trial paywall but never started, When asked, Then the trial is offered', async () => {
    oldRow('teacher_trial_paywall_viewed', { trial: undefined })
    expect(await trialStillOffered()).toBe(true)
  })

  it('Given a former paying teacher who never had a trial, When asked, Then the trial is offered as before', async () => {
    const paid = { metadata: { user_id: 'teacher-1', trial: false }, trial_end: null }
    await polar('subscription.active', subscription('active', -8, paid))
    await polar('subscription.revoked', subscription('canceled', -1, paid))
    expect(await trialStillOffered()).toBe(true)
  })

  it('Given a used trial, When a class-limit wall opens checkout, Then it is the paid plan', async () => {
    await trialCreated()
    await trialRevoked()
    expect((await pressStartTrial({ trial: false, placement: 'class_limit_modal' })).allowTrial).toBe(false)
  })

  it('Given the event log cannot be read, When asked, Then a first trial does not turn into a charge', async () => {
    db.failReads.add('subscription_events')
    expect((await pressStartTrial()).allowTrial).toBe(true)
  })
})
