import { NextResponse } from 'next/server';
import { z } from 'zod';
import logger from '@/utils/logger';
import { validateRoomComment } from '@/lib/education/teacherRoom/validate';
import { isRateLimited, requireRoomTeacher, roomError, toRoomComment } from '@/lib/education/teacherRoom/server';

export const dynamic = 'force-dynamic';

const COLUMNS = 'id, author_id, author_name, body, created_at';
type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return roomError('NOT_FOUND', 404);
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  const { data, error } = await supabase
    .from('teacher_room_comments')
    .select(COLUMNS)
    .eq('post_id', id)
    .is('hidden_at', null)
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) {
    logger.error('teacher-room/comments list failed', error.message);
    return roomError('FAILED', 500);
  }
  return NextResponse.json({ comments: (data ?? []).map((c) => toRoomComment(c, userId)) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return roomError('NOT_FOUND', 404);
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return roomError('INVALID_BODY', 400);
  }
  const input = validateRoomComment(raw);
  if (!input.ok) return roomError(input.error, input.error === 'MODERATION' ? 422 : 400, { field: input.field });

  const { data, error } = await supabase
    .from('teacher_room_comments')
    .insert({ post_id: id, author_id: userId, body: input.value.body })
    .select(COLUMNS)
    .single();
  if (isRateLimited(error)) return roomError('RATE_LIMITED', 429);
  // RLS refuses a comment on a missing or hidden post.
  if (error?.code === '42501') return roomError('NOT_FOUND', 404);
  if (error || !data) {
    logger.error('teacher-room/comments insert failed', error?.message);
    return roomError('FAILED', 500);
  }
  return NextResponse.json({ comment: toRoomComment(data, userId) }, { status: 201 });
}
