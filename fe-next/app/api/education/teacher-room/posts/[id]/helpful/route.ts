import { NextResponse } from 'next/server';
import { z } from 'zod';
import logger from '@/utils/logger';
import { requireRoomTeacher, roomError } from '@/lib/education/teacherRoom/server';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

/** Mark a post helpful. Idempotent; your own post and hidden posts are refused by RLS. */
export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return roomError('NOT_FOUND', 404);
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  const { error } = await supabase.from('teacher_room_helpful').upsert({ post_id: id, user_id: userId }, { onConflict: 'post_id,user_id', ignoreDuplicates: true });
  if (error?.code === '42501') return roomError('NOT_FOUND', 404);
  if (error) {
    logger.error('teacher-room/helpful insert failed', error.message);
    return roomError('FAILED', 500);
  }
  return NextResponse.json({ ok: true, markedHelpful: true });
}

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return roomError('NOT_FOUND', 404);
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  const { error } = await supabase.from('teacher_room_helpful').delete().eq('post_id', id).eq('user_id', userId);
  if (error) {
    logger.error('teacher-room/helpful delete failed', error.message);
    return roomError('FAILED', 500);
  }
  return NextResponse.json({ ok: true, markedHelpful: false });
}
