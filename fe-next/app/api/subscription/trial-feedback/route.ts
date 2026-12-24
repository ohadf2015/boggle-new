import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { checkTeacherSubscription, logSubscriptionEvent } from '@/lib/subscriptions';
import { createAdminClient } from '@/utils/supabase/admin';
import { notifyAdmins } from '@/lib/admin/adminNotifications';
import { trialFeedbackNotice } from '@/lib/admin/adminEvents';
import { TRIAL_FEEDBACK_EVENT, TRIAL_FEEDBACK_MAX, TRIAL_FEEDBACK_PER_DAY } from '@/lib/education/teacherCancelRetention';
import logger from '@/utils/logger';

const bodySchema = z.object({ text: z.string().trim().min(2).max(TRIAL_FEEDBACK_MAX) });

/**
 * POST /api/subscription/trial-feedback  { text }
 *
 * What a teacher on (or just off) the card trial writes in the feedback box. Optional: it
 * never stands between them and cancelling. Kept in subscription_events and shown to the
 * admins, who can answer by email.
 */
export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request, { writes: true });
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from('subscription_events')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('event_type', TRIAL_FEEDBACK_EVENT)
    .gte('created_at', since);
  if ((count ?? 0) >= TRIAL_FEEDBACK_PER_DAY) return NextResponse.json({ error: 'too_many' }, { status: 429 });

  const sub = await checkTeacherSubscription(user.id);
  const cancelled = sub.cancel_at_period_end === true;
  const stored = await logSubscriptionEvent({
    userId: user.id,
    eventType: TRIAL_FEEDBACK_EVENT,
    payload: { text: parsed.data.text, status: sub.status, cancelled },
  });
  if (!stored) return NextResponse.json({ error: 'unavailable' }, { status: 503 });

  try {
    await notifyAdmins(trialFeedbackNotice({ text: parsed.data.text, email: user.email ?? null, cancelled, userId: user.id }));
  } catch (err) {
    logger.error('[TrialFeedback] admin notification threw:', err);
  }
  return NextResponse.json({ ok: true });
}
