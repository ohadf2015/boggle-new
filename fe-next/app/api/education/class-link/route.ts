/**
 * "Send me my class link": emails the signed-in teacher their own class's join link, QR and first-lesson steps.
 * At most once per class per UTC day (teacher_lifecycle_sends, kind class_link); a second tap is told where it went.
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { getSupabaseAdmin } from '@/lib/email';
import { sendEmail } from '@/lib/email/send';
import { buildQrMatrix } from '@/lib/email/kit/qrTable';
import { teacherClassLink } from '@/lib/email/templates/teacherClassLink';
import { CLASS_LINK_KIND, classLinkPeriodKey, classLinkUrls } from '@/lib/education/classLink';
import { claimSend, releaseSend } from '@/lib/education/lifecycleLedger';
import { asTeacherLocale } from '@/lib/education/day2ValueEmail';
import logger from '@/utils/logger';

export const runtime = 'nodejs';

const bodySchema = z.object({ classroomId: z.string().uuid(), locale: z.string().max(10).optional().nullable() });

interface ClassRow { id: string; teacher_id: string | null; name: string | null; join_code: string | null; language?: string | null }
interface AccessRow { email: string | null; full_name: string | null; locale: string | null }

export async function POST(request: NextRequest) {
  const user = await getAuthedUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let raw: unknown = null;
  try {
    raw = await request.json();
  } catch {
    /* falls to invalid_body */
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const { classroomId } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.from('classrooms').select('id, teacher_id, name, join_code, language').eq('id', classroomId).maybeSingle();
  if (error) {
    logger.error('[class-link] classroom lookup failed', error);
    return NextResponse.json({ error: 'lookup_failed' }, { status: 500 });
  }
  const room = data as ClassRow | null;
  if (!room) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  if (room.teacher_id !== user.id) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  if (!room.join_code) return NextResponse.json({ error: 'no_code' }, { status: 409 });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const access = await admin
    .from('teacher_access_requests')
    .select('email, full_name, locale')
    .eq('user_id', user.id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(1);
  const contact = ((access.data ?? []) as AccessRow[])[0] ?? null;
  const to = user.email || contact?.email;
  if (!to) return NextResponse.json({ error: 'no_email' }, { status: 422 });

  const key = { userId: user.id, kind: CLASS_LINK_KIND, periodKey: classLinkPeriodKey(room.id, new Date()) };
  try {
    if (!(await claimSend(admin, key))) return NextResponse.json({ ok: true, already: true, sentTo: to });
  } catch (claimError) {
    logger.error('[class-link] ledger claim failed', claimError);
    return NextResponse.json({ error: 'claim_failed' }, { status: 500 });
  }

  const locale = asTeacherLocale(parsed.data.locale, contact?.locale);
  const className = room.name ?? '';
  const { joinUrl } = classLinkUrls({ locale, classLanguage: room.language, classroomId: room.id, joinCode: room.join_code, className });
  const tpl = teacherClassLink({
    fullName: contact?.full_name ?? null,
    locale,
    className,
    joinCode: room.join_code,
    classroomId: room.id,
    classLanguage: room.language ?? null,
    qr: await buildQrMatrix(joinUrl),
  });
  const sent = await sendEmail({ to, subject: tpl.subject, html: tpl.html, replyTo: tpl.replyTo });
  if (!sent.ok) {
    logger.error(`[class-link] send failed for ${user.id}: ${sent.error}`);
    await releaseSend(admin, key);
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, sentTo: to });
}
