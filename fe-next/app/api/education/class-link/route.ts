/**
 * "Send me my class link": emails the signed-in teacher their own class's join link, QR and first-lesson steps.
 * At most once per class per UTC day (teacher_lifecycle_sends, kind class_link), shared with the automatic send right
 * after the class is made (lib/education/classLinkSend.ts); a second tap is told where it went.
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/utils/supabase/server';
import { getAuthedUser } from '@/lib/auth/getAuthedUser';
import { getSupabaseAdmin } from '@/lib/email';
import { sendClassLinkEmail } from '@/lib/education/classLinkSend';
import logger from '@/utils/logger';

export const runtime = 'nodejs';

const bodySchema = z.object({ classroomId: z.string().uuid(), locale: z.string().max(10).optional().nullable() });

interface ClassRow { id: string; teacher_id: string | null; name: string | null; join_code: string | null; language?: string | null }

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
  const out = await sendClassLinkEmail({ admin, user, room, locale: parsed.data.locale, trigger: 'tap' });
  switch (out.result) {
    case 'sent':
      return NextResponse.json({ ok: true, sentTo: out.sentTo });
    case 'already':
      return NextResponse.json({ ok: true, already: true, sentTo: out.sentTo });
    case 'no_email':
      return NextResponse.json({ error: 'no_email' }, { status: 422 });
    case 'no_code':
      return NextResponse.json({ error: 'no_code' }, { status: 409 });
    case 'claim_failed':
      return NextResponse.json({ error: 'claim_failed' }, { status: 500 });
    default:
      return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }
}
