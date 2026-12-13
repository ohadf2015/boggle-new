import { NextResponse } from 'next/server';
import logger from '@/utils/logger';
import { validateRoomReport } from '@/lib/education/teacherRoom/validate';
import { requireRoomTeacher, roomError } from '@/lib/education/teacherRoom/server';

export const dynamic = 'force-dynamic';

/** Report a post or comment. Three teachers reporting the same item hide it until an admin reviews it. */
export async function POST(request: Request) {
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase } = session;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return roomError('INVALID_BODY', 400);
  }
  const input = validateRoomReport(raw);
  if (!input.ok) return roomError('INVALID_BODY', 400);

  const { data, error } = await supabase.rpc('report_teacher_room_item', {
    p_kind: input.value.kind,
    p_id: input.value.id,
    p_reason: input.value.reason,
    p_details: input.value.details,
  });
  if (error) {
    logger.error('teacher-room/report failed', error.message);
    return roomError('FAILED', 500);
  }
  if (data !== true) return roomError('NOT_FOUND', 404);
  return NextResponse.json({ ok: true });
}
