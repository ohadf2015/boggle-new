import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedCronRequest } from '@/lib/cronAuth';
import logger from '@/utils/logger';
import { getSupabaseAdmin } from '@/lib/email';
import { loadCampaignRecipients } from '@/lib/campaignRecipients';
import { planHolidayGreeting } from '@/lib/holidayGreetingEmail';
import { greetOnce, loadGreeted } from '@/lib/holidayGreetingSend';
import { activeCampaigns, isDueNow } from '@/lib/holidayGreetingSchedule';
import { writeHeartbeat } from '@/lib/education/lifecycleLedger';
import { captureApiError } from '@/utils/sentry';
import { withCronLock } from '@/backend/redis/locking';

export const maxDuration = 120;

const JOB = 'holiday-greeting';
const BATCH_LIMIT = 200;
const SEND_BUDGET_MS = 90_000;

interface CampaignSummary {
  audience: number;
  due: number;
  sent: number;
  failed: number;
  alreadySent: number;
  deferred: number;
  waiting: number;
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const now = new Date();
  const campaigns = activeCampaigns(now);
  if (process.env.HOLIDAY_EMAIL_ENABLED !== 'true') {
    for (const campaign of campaigns) {
      const message = `holiday-greeting: campaign ${campaign.id} is live but HOLIDAY_EMAIL_ENABLED is not 'true'`;
      logger.error(`[Holiday Greeting] ${message}`);
      captureApiError(new Error(message), '/api/cron/holiday-greeting', { method: 'POST', statusCode: 200 });
    }
    return NextResponse.json({ success: true, skipped: 'disabled' });
  }
  if (campaigns.length === 0) {
    return NextResponse.json({ success: true, skipped: 'no-campaign' });
  }

  try {
    const locked = await withCronLock(JOB, 120_000, async () => {
      const supabase = getSupabaseAdmin();
      if (!supabase) throw new Error('no service-role client');
      const audience = await loadCampaignRecipients(supabase);
      if (!audience.ok) throw new Error(audience.error);

      const started = Date.now();
      let budget = BATCH_LIMIT;
      let stopped: string | undefined;
      const summaries: Record<string, CampaignSummary> = {};

      for (const campaign of campaigns) {
        const { plan } = planHolidayGreeting(audience.recipients, campaign.holiday);
        const summary: CampaignSummary = { audience: plan.length, due: 0, sent: 0, failed: 0, alreadySent: 0, deferred: 0, waiting: 0 };
        summaries[campaign.id] = summary;

        if (plan.length === 0) {
          const message = `holiday-greeting: campaign ${campaign.id} is live but has 0 eligible recipients`;
          logger.error(`[Holiday Greeting] ${message}`);
          captureApiError(new Error(message), '/api/cron/holiday-greeting', { method: 'POST', statusCode: 200 });
          continue;
        }

        const greeted = await loadGreeted(supabase, campaign);
        summary.waiting = plan.filter(({ recipient }) => !greeted.has(recipient.id)).length;
        const due = plan.filter(({ recipient }) => !greeted.has(recipient.id) && isDueNow(campaign, recipient, now));
        summary.due = due.length;

        for (const person of due) {
          if (stopped || budget <= 0 || Date.now() - started > SEND_BUDGET_MS) {
            summary.deferred++;
            continue;
          }
          const outcome = await greetOnce(supabase, campaign, person);
          if (outcome.alreadySent) {
            summary.alreadySent++;
          } else if (outcome.stop) {
            stopped = outcome.error ?? 'stopped';
            summary.deferred++;
          } else if (outcome.success) {
            budget--;
            summary.sent++;
          } else {
            budget--;
            summary.failed++;
            logger.error(`[Holiday Greeting] send failed for ${person.recipient.id} (${campaign.id}): ${outcome.error}`);
          }
        }
        summary.waiting -= summary.sent + summary.alreadySent;
      }

      const result = { campaigns: summaries, ...(stopped && { stopped }) };
      await writeHeartbeat(supabase, JOB, result, now);
      logger.log(`[Holiday Greeting] ${JSON.stringify(result)}`);
      return result;
    });

    if (locked.status === 'skipped') {
      return NextResponse.json({ success: true, skipped: 'already-running' });
    }
    return NextResponse.json({ success: true, ...locked.result });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error('[Holiday Greeting] Error:', message);
    captureApiError(error instanceof Error ? error : new Error(message), '/api/cron/holiday-greeting', {
      method: 'POST',
      statusCode: 500,
    });
    return NextResponse.json({ error: 'Failed to send holiday greetings' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
