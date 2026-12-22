import { describe, it, expect, vi, beforeEach } from 'vitest';

const captured: Array<{ distinctId: string; event: string; properties: Record<string, unknown> }> = [];
const inserts: Array<{ table: string; row: Record<string, unknown> }> = [];
const flags = vi.hoisted(() => ({ testAccount: false }));

vi.mock('@/lib/posthog', () => ({
  getPostHogServer: () => ({
    capture: (arg: (typeof captured)[number]) => captured.push(arg),
  }),
}));
vi.mock('@/lib/auth/getAuthedUser', () => ({
  getAuthedUser: vi.fn(async () => ({ id: 'teacher-1', email: 'teacher@school.edu' })),
}));
vi.mock('@/utils/supabase/admin', () => ({
  createAdminClient: vi.fn(() => ({
    from: (table: string) => ({
      insert: async (row: Record<string, unknown>) => {
        inserts.push({ table, row });
        return { error: null };
      },
    }),
  })),
}));
vi.mock('@/lib/education/eduTestAccount', () => ({
  isAnyTestAccount: vi.fn(async () => flags.testAccount),
}));

import { POST } from '../route';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';

const req = (body: unknown) =>
  new Request('http://localhost/api/education/teacher/upgrade-event', {
    method: 'POST',
    body: JSON.stringify(body),
  }) as never;

const rows = (event: string) => inserts.filter((i) => i.table === 'subscription_events' && i.row.event_type === event).map((i) => i.row);

describe('POST /api/education/teacher/upgrade-event billing banners and class-link nudge', () => {
  beforeEach(() => {
    captured.length = 0;
    inserts.length = 0;
    flags.testAccount = false;
    vi.mocked(getAuthedUser).mockResolvedValue({ id: 'teacher-1', email: 'teacher@school.edu' } as never);
  });

  it('stores the real trial_eligible and trial_sent a winback beacon sends', async () => {
    const res = await POST(req({ event: 'billing_banner_shown', banner: 'winback', placement: 'dashboard_winback', trial_eligible: true, trial_sent: true, locale: 'en' }));
    expect(res.status).toBe(200);
    expect(rows('billing_banner_shown')).toEqual([
      expect.objectContaining({
        user_id: 'teacher-1',
        payload: expect.objectContaining({ banner: 'winback', trial_eligible: true, trial_sent: true }),
      }),
    ]);
  });

  it.each(['pending_checkout', 'winback', 'trial', 'reactivate', 'trialExpired', 'trialEnding', 'trialReminder', 'trialing', 'trialExpiring', 'chargeSoon', 'trialCanceled', 'paymentFailed'])(
    'accepts banner %s on shown and clicked',
    async (banner) => {
      expect((await POST(req({ event: 'billing_banner_shown', banner, trial_eligible: false, trial_sent: false }))).status).toBe(200);
      expect((await POST(req({ event: 'billing_banner_clicked', banner, trial_eligible: false, trial_sent: false }))).status).toBe(200);
      expect(rows('billing_banner_shown')[0].payload).toMatchObject({ banner });
      expect(rows('billing_banner_clicked')[0].payload).toMatchObject({ banner });
    },
  );

  it('stores an unknown banner name as null', async () => {
    await POST(req({ event: 'billing_banner_shown', banner: '<script>' }));
    expect(rows('billing_banner_shown')[0].payload).toMatchObject({ banner: null });
  });

  it('stores pending-checkout flags as sent: eligible but paid resume', async () => {
    await POST(req({ event: 'billing_banner_clicked', banner: 'pending_checkout', trial_eligible: true, trial_sent: false }));
    expect(rows('billing_banner_clicked')[0].payload).toMatchObject({ banner: 'pending_checkout', trial_eligible: true, trial_sent: false });
  });

  it.each(['class_link_nudge_shown', 'class_link_send_clicked'])('accepts %s and stores the class and the screen', async (event) => {
    const res = await POST(req({ event, placement: 'class_link_teacher_home', classroom_id: 'c1', source: 'teacher_home' }));
    expect(res.status).toBe(200);
    expect(rows(event)).toEqual([
      { user_id: 'teacher-1', event_type: event, payload: { placement: 'class_link_teacher_home', classroom_id: 'c1', source: 'teacher_home' } },
    ]);
    expect(captured.filter((c) => c.event === event)).toHaveLength(1);
  });

  it('does not write a test account (is_test_account) to subscription_events', async () => {
    flags.testAccount = true;
    await POST(req({ event: 'billing_banner_shown', banner: 'reactivate', trial_eligible: false, trial_sent: false }));
    await POST(req({ event: 'class_link_nudge_shown', classroom_id: 'c1', source: 'teacher_home' }));
    expect(inserts).toHaveLength(0);
  });

  it('does not write a QA email (@lexiclash.test) to subscription_events', async () => {
    vi.mocked(getAuthedUser).mockResolvedValue({ id: 'qa-1', email: 'qa@lexiclash.test' } as never);
    await POST(req({ event: 'billing_banner_clicked', banner: 'paymentFailed' }));
    await POST(req({ event: 'class_link_send_clicked', classroom_id: 'c1', source: 'class_setup' }));
    expect(inserts).toHaveLength(0);
  });

  it('does not write a signed-out beacon to subscription_events', async () => {
    vi.mocked(getAuthedUser).mockResolvedValue(null as never);
    const res = await POST(req({ event: 'class_link_nudge_shown', classroom_id: 'c1', source: 'practice_run' }));
    expect(res.status).toBe(200);
    expect(inserts).toHaveLength(0);
  });

  it('still rejects an unknown event', async () => {
    expect((await POST(req({ event: 'class_link_send_result' }))).status).toBe(400);
  });
});
