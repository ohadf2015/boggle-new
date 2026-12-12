import { NextResponse } from 'next/server';
import logger from '@/utils/logger';
import { moderateForPublish } from '@/lib/education/libraryServer';
import type { VocabularyWord } from '@/lib/supabase/education/types';
import { ROOM_KINDS, ROOM_LANGUAGES, ROOM_LIMITS, type RoomKind, type RoomLanguage } from '@/lib/education/teacherRoom/types';
import { validateRoomPost } from '@/lib/education/teacherRoom/validate';
import { TEACHER_BLOG_POSTS } from '@/lib/education/teacherBlog/posts';
import { POST_COLUMNS, isRateLimited, loadRoomView, requireRoomTeacher, roomError, toRoomPost, type PostRow } from '@/lib/education/teacherRoom/server';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BLOG_SLUGS = new Set(TEACHER_BLOG_POSTS.map((p) => p.slug));

export const dynamic = 'force-dynamic';

/**
 * Feed: newest first. Filters: language, kind, mine=1, saved=1, blog=<teachers' blog slug>,
 * buildsOn=<post id>; `before` (ISO time) for the next page.
 */
export async function GET(request: Request) {
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  const url = new URL(request.url);
  const language = url.searchParams.get('language');
  const kind = url.searchParams.get('kind');
  const before = url.searchParams.get('before');
  const mine = url.searchParams.get('mine') === '1';
  const saved = url.searchParams.get('saved') === '1';
  const blog = url.searchParams.get('blog');
  const buildsOn = url.searchParams.get('buildsOn');

  let savedIds: string[] | null = null;
  if (saved) {
    const { data: marks, error: savedError } = await supabase
      .from('teacher_room_saves')
      .select('post_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(200);
    if (savedError) {
      logger.error('teacher-room/posts saved lookup failed', savedError.message);
      return roomError('FAILED', 500);
    }
    savedIds = ((marks ?? []) as { post_id: string }[]).map((m) => m.post_id);
    if (savedIds.length === 0) return NextResponse.json({ posts: [], hasMore: false }, { headers: { 'Cache-Control': 'no-store' } });
  }

  let query = supabase.from('teacher_room_posts').select(POST_COLUMNS).is('hidden_at', null);
  if (language && (ROOM_LANGUAGES as readonly string[]).includes(language)) query = query.eq('language', language as RoomLanguage);
  if (kind && (ROOM_KINDS as readonly string[]).includes(kind)) query = query.eq('kind', kind as RoomKind);
  if (mine) query = query.eq('author_id', userId);
  if (savedIds) query = query.in('id', savedIds);
  if (blog && BLOG_SLUGS.has(blog)) query = query.eq('blog_slug', blog);
  if (buildsOn && UUID.test(buildsOn)) query = query.eq('builds_on_id', buildsOn);
  if (before && !Number.isNaN(Date.parse(before))) query = query.lt('created_at', before);
  const { data, error } = await query.order('created_at', { ascending: false }).limit(ROOM_LIMITS.pageSize);
  if (error) {
    logger.error('teacher-room/posts list failed', error.message);
    return roomError('FAILED', 500);
  }

  const rows = (data ?? []) as unknown as PostRow[];
  const view = await loadRoomView(supabase, userId, rows);

  return NextResponse.json(
    { posts: rows.map((r) => toRoomPost(r, userId, view)), hasMore: rows.length === ROOM_LIMITS.pageSize },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

/**
 * Share a post. Attaching one of your word lists shares that list in the Library too (after the same
 * moderation). A post can build on another visible post, discuss a teachers' blog post, and be offered
 * for the public blog; only an admin features it there.
 */
export async function POST(request: Request) {
  const session = await requireRoomTeacher(request);
  if (session instanceof NextResponse) return session;
  const { supabase, userId } = session;

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return roomError('INVALID_BODY', 400);
  }
  const input = validateRoomPost(raw);
  if (!input.ok) return roomError(input.error, input.error === 'MODERATION' ? 422 : 400, { field: input.field });
  const post = input.value;

  if (post.blogSlug && !BLOG_SLUGS.has(post.blogSlug)) return roomError('INVALID_BODY', 400, { field: 'blogSlug' });
  if (post.buildsOnId) {
    const { data: parent } = await supabase.from('teacher_room_posts').select('id').eq('id', post.buildsOnId).is('hidden_at', null).maybeSingle();
    if (!parent) return roomError('NOT_FOUND', 404, { field: 'buildsOnId' });
  }

  if (post.lessonId) {
    const { data: lesson } = await supabase
      .from('vocabulary_lessons')
      .select('id, teacher_id, name, description, words, is_public')
      .eq('id', post.lessonId)
      .single();
    if (!lesson || lesson.teacher_id !== userId) return roomError('NOT_FOUND', 404, { field: 'lessonId' });
    if (!lesson.is_public) {
      const issues = moderateForPublish({ name: lesson.name, description: lesson.description, words: (lesson.words as VocabularyWord[] | null) ?? [] });
      if (issues.length > 0) return roomError('MODERATION', 422, { field: 'lessonId', issues });
      const { error: shareError } = await supabase
        .from('vocabulary_lessons')
        .update({ is_public: true, published_at: new Date().toISOString() })
        .eq('id', lesson.id)
        .eq('teacher_id', userId);
      if (shareError) {
        logger.error('teacher-room/posts list share failed', shareError.message);
        return roomError('FAILED', 500);
      }
    }
  }

  const { data, error } = await supabase
    .from('teacher_room_posts')
    .insert({
      author_id: userId,
      kind: post.kind,
      language: post.language,
      grade_band: post.grade,
      title: post.title,
      body: post.body,
      lesson_id: post.lessonId,
      builds_on_id: post.buildsOnId,
      blog_slug: post.blogSlug,
      share_publicly: post.sharePublicly,
    })
    .select(POST_COLUMNS)
    .single();
  if (isRateLimited(error)) return roomError('RATE_LIMITED', 429);
  if (error || !data) {
    logger.error('teacher-room/posts insert failed', error?.message);
    return roomError('FAILED', 500);
  }
  const row = data as unknown as PostRow;
  return NextResponse.json({ post: toRoomPost(row, userId, await loadRoomView(supabase, userId, [row])) }, { status: 201 });
}
