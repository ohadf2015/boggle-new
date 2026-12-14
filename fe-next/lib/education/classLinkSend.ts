/**
 * One class-link email, for both ways it goes out: the teacher's tap ("Email me my class link") and the automatic send
 * right after a new teacher makes a class. Both share the once-per-class-per-day claim (kind class_link), so a tap later
 * that day is told "already sent" instead of mailing twice. The automatic send also claims kind class_link_auto once
 * per class, so a retry or a second create call never mails again, and the check can count automatic sends apart.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { sendEmail } from '@/lib/email/send';
import { buildQrMatrix } from '@/lib/email/kit/qrTable';
import { teacherClassLink } from '@/lib/email/templates/teacherClassLink';
import { CLASS_LINK_AUTO_KIND, CLASS_LINK_KIND, classLinkAutoPeriodKey, classLinkPeriodKey, classLinkUrls } from './classLink';
import { claimSend, releaseSend, type LedgerKey } from './lifecycleLedger';
import { asTeacherLocale } from './day2ValueEmail';
import logger from '@/utils/logger';

type Db = Pick<SupabaseClient, 'from'>;

export type ClassLinkTrigger = 'tap' | 'auto';
export type ClassLinkSendResult =
  | { result: 'sent'; sentTo: string }
  | { result: 'already'; sentTo: string }
  | { result: 'no_email' | 'no_code' | 'claim_failed' | 'send_failed' };

export interface ClassLinkRoom {
  id: string;
  name: string | null;
  join_code: string | null;
  language?: string | null;
}

interface AccessRow { email: string | null; full_name: string | null; locale: string | null }

export interface SendClassLinkArgs {
  admin: Db;
  user: { id: string; email?: string | null };
  room: ClassLinkRoom;
  /** The page language the teacher was using; falls back to their access request's, then English. */
  locale?: string | null;
  trigger: ClassLinkTrigger;
  now?: Date;
}

async function claim(admin: Db, key: LedgerKey): Promise<boolean | null> {
  try {
    return await claimSend(admin, key);
  } catch (err) {
    logger.error('[class-link] ledger claim failed', err);
    return null;
  }
}

export async function sendClassLinkEmail({ admin, user, room, locale, trigger, now = new Date() }: SendClassLinkArgs): Promise<ClassLinkSendResult> {
  if (!room.join_code) return { result: 'no_code' };
  const access = await admin
    .from('teacher_access_requests')
    .select('email, full_name, locale')
    .eq('user_id', user.id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(1);
  const contact = ((access.data ?? []) as AccessRow[])[0] ?? null;
  const to = user.email || contact?.email;
  if (!to) return { result: 'no_email' };

  const autoKey: LedgerKey = { userId: user.id, kind: CLASS_LINK_AUTO_KIND, periodKey: classLinkAutoPeriodKey(room.id) };
  if (trigger === 'auto') {
    const owned = await claim(admin, autoKey);
    if (owned === null) return { result: 'claim_failed' };
    if (!owned) return { result: 'already', sentTo: to };
  }
  const dayKey: LedgerKey = { userId: user.id, kind: CLASS_LINK_KIND, periodKey: classLinkPeriodKey(room.id, now) };
  const ownedDay = await claim(admin, dayKey);
  if (ownedDay === null) {
    if (trigger === 'auto') await releaseSend(admin, autoKey);
    return { result: 'claim_failed' };
  }
  if (!ownedDay) return { result: 'already', sentTo: to };

  const lang = asTeacherLocale(locale, contact?.locale);
  const className = room.name ?? '';
  const { joinUrl } = classLinkUrls({ locale: lang, classLanguage: room.language, classroomId: room.id, joinCode: room.join_code, className });
  const tpl = teacherClassLink({
    fullName: contact?.full_name ?? null,
    locale: lang,
    className,
    joinCode: room.join_code,
    classroomId: room.id,
    classLanguage: room.language ?? null,
    qr: await buildQrMatrix(joinUrl),
    trigger,
  });
  const sent = await sendEmail({ to, subject: tpl.subject, html: tpl.html, replyTo: tpl.replyTo });
  if (!sent.ok) {
    logger.error(`[class-link] ${trigger} send failed for ${user.id}: ${sent.error}`);
    await releaseSend(admin, dayKey);
    if (trigger === 'auto') await releaseSend(admin, autoKey);
    return { result: 'send_failed' };
  }
  return { result: 'sent', sentTo: to };
}
