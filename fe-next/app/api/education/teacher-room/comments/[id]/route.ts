import { NextResponse } from 'next/server';
import { z } from 'zod';
import logger from '@/utils/logger';
import { requireRoomTeacher, roomError } from '@/lib/education/teacherRoom/server';

export const dynamic = 'force-dynamic';

/** Delete your own comment (RLS allows only the author). */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return roomError('NOT_FOUND', 404);
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  const { data, error } = await supabase.from('teacher_room_comments').delete().eq('id', id).eq('author_id', userId).select('id');
  if (error) {
    logger.error('teacher-room/comment delete failed', error.message);
    return roomError('FAILED', 500);
  }
  if (!data || data.length === 0) return roomError('NOT_FOUND', 404);
  return NextResponse.json({ ok: true });
}
