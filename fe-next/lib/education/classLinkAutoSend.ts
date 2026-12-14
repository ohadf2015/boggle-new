/**
 * Right after a new teacher makes a class, email them its class link (join link, QR, first-lesson steps) without a tap.
 * New teachers leave within minutes of making a class, before Teacher Home where the "Email me my class link" card lives.
 * Only a teacher's first few classes, never test accounts, once per class (see classLinkSend.ts).
 * Logged as growth:class_link_send_result { source: 'class_created' } so the Mon/Thu checks can read sends next to taps.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { captureEduServerEvents } from '@/backend/utils/educationTelemetry';
import { sendClassLinkEmail, type ClassLinkRoom } from './classLinkSend';
import logger from '@/utils/logger';

/** A teacher with this many classes already knows how to share a link; their next class gets no automatic email. */
export const CLASS_LINK_AUTO_MAX_PRIOR_CLASSES = 3;
export const CLASS_LINK_AUTO_SOURCE = 'class_created';

export interface AutoSendArgs {
  admin: Pick<SupabaseClient, 'from'> | null;
  user: { id: string; email?: string | null };
  room: ClassLinkRoom;
  /** Classes the teacher had before this one; null when the count could not be read (no send). */
  classesBefore: number | null;
  locale?: string | null;
  isTestAccount: boolean;
}

export function shouldAutoSendClassLink({ classesBefore, isTestAccount }: Pick<AutoSendArgs, 'classesBefore' | 'isTestAccount'>): boolean {
  return !isTestAccount && classesBefore !== null && classesBefore < CLASS_LINK_AUTO_MAX_PRIOR_CLASSES;
}

/** Never throws: class creation has already succeeded. */
export async function autoSendClassLink(args: AutoSendArgs): Promise<void> {
  if (!shouldAutoSendClassLink(args) || !args.admin) return;
  try {
    const out = await sendClassLinkEmail({ admin: args.admin, user: args.user, room: args.room, locale: args.locale, trigger: 'auto' });
    captureEduServerEvents([{
      distinctId: args.user.id,
      event: 'growth:class_link_send_result',
      properties: { classroom_id: args.room.id, source: CLASS_LINK_AUTO_SOURCE, result: out.result },
    }]);
  } catch (err) {
    logger.error('[class-link] automatic send failed', err);
  }
}
