import { NextResponse } from 'next/server';
import { getAdminCookieSession } from '@/lib/auth/adminAuth';
import { sendEmail } from '@/lib/email/send';
import { teacherAccessDecline } from '@/lib/email/templates/teacherAccessDecline';
import logger from '@/utils/logger';

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let body: any = {}; try { body = await req.json(); } catch {}
  const reason = typeof body.reason === 'string' ? body.reason.slice(0, 500) : undefined;

  const auth = await getAdminCookieSession();
  if (!auth.ok) return NextResponse.json({ ok: false }, { status: auth.status });
  const { supabase: sb, user } = auth;

  const { data: row } = await sb.from('teacher_access_requests').select('*').eq('id', id).single();
  if (!row) return NextResponse.json({ ok: false, error: 'not found' }, { status: 404 });

  const upd = await sb.from('teacher_access_requests').update({
    status: 'declined',
    admin_note: reason || null,
    reviewed_at: new Date().toISOString(),
    reviewed_by: user.id,
  }).eq('id', id);
  if (upd.error) return NextResponse.json({ ok: false }, { status: 500 });

  const tpl = teacherAccessDecline({ full_name: row.full_name, locale: row.locale, reason });
  const sent = await sendEmail({ to: row.email, subject: tpl.subject, html: tpl.html });
  if (!sent.ok) logger.error('[teacher-access decline] email send failed for request', id, '-', sent.error);

  return NextResponse.json({ ok: true });
}
