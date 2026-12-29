import type { SupabaseClient } from '@supabase/supabase-js';
import { generateUnsubscribeToken } from '@/lib/email';
import type { BulkSendOutcome } from '@/lib/email/bulkGuard';
import { checkEmailDeliverable } from '@/lib/email/deliverability';
import type { HolidayEmailLanguage } from '@/lib/email/templates/holidayGreeting.copy';
import { ensureUnsubscribeToken, type CampaignRecipient } from '@/lib/campaignRecipients';
import { sendHolidayGreetingToRecipient } from '@/lib/holidayGreetingEmail';
import type { HolidayCampaign } from '@/lib/holidayGreetingSchedule';
import logger from '@/utils/logger';

const LEDGER = 'holiday_greeting_sent';

/** Who already has this campaign's greeting. Throws on a read error: an unknown history must never become a send. */
export async function loadGreeted(supabase: SupabaseClient, campaign: HolidayCampaign): Promise<Set<string>> {
  const { data, error } = await supabase.from(LEDGER).select('user_id').eq('campaign', campaign.id);
  if (error) throw new Error(`${LEDGER} select failed: ${error.message}`);
  return new Set((data ?? []).map((r: { user_id: string }) => r.user_id));
}

/** Claims the person before sending, so no run or admin click can greet them twice. */
export async function greetOnce(
  supabase: SupabaseClient,
  campaign: HolidayCampaign,
  { recipient, language }: { recipient: CampaignRecipient; language: HolidayEmailLanguage }
): Promise<BulkSendOutcome & { alreadySent?: boolean }> {
  const deliverable = await checkEmailDeliverable(recipient.email, 'lifecycle');
  if (!deliverable.ok) return { success: false, error: `undeliverable address (${deliverable.reason})` };

  const { data: claimed, error: claimError } = await supabase
    .from(LEDGER)
    .upsert({ user_id: recipient.id, campaign: campaign.id }, { onConflict: 'user_id,campaign', ignoreDuplicates: true })
    .select('user_id');
  if (claimError) throw new Error(`${LEDGER} claim failed: ${claimError.message}`);
  if (!claimed?.length) return { success: false, alreadySent: true };

  let outcome: BulkSendOutcome;
  try {
    const token = await ensureUnsubscribeToken(supabase, recipient, generateUnsubscribeToken);
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.lexiclash.live';
    outcome = await sendHolidayGreetingToRecipient({
      email: recipient.email,
      recipientName: recipient.display_name || recipient.username || 'Word Hunter',
      language,
      holiday: campaign.holiday,
      unsubscribeUrl: `${baseUrl}/api/email/unsubscribe?token=${token}`,
      idempotencyKey: `${campaign.id}/${recipient.id}`,
    });
  } catch (err) {
    outcome = { success: false, error: err instanceof Error ? err.message : String(err) };
  }
  if (outcome.success || outcome.maybeSent) return outcome;

  const { error: releaseError } = await supabase
    .from(LEDGER)
    .delete()
    .eq('user_id', recipient.id)
    .eq('campaign', campaign.id);
  if (releaseError) logger.error(`[Holiday Greeting] could not release ${recipient.id}: ${releaseError.message}`);
  return outcome;
}
