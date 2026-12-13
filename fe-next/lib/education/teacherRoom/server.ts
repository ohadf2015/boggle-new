// Server-only helpers for the Teachers' room API routes.
import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createRequestClient } from '@/utils/supabase/server';
import type { RoomComment, RoomError, RoomPost } from './types';

export interface RoomSession {
  supabase: SupabaseClient;
  userId: string;
}

export function roomError(error: RoomError, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error, ...extra }, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Signed-in teacher (or admin), or the error response to return. */
export async function requireRoomTeacher(request: Request): Promise<RoomSession | NextResponse> {
  const { supabase, token } = await createRequestClient(request);
  const { data: auth, error } = await supabase.auth.getUser(token ?? undefined);
  const user = auth?.user;
  if (error || !user) return roomError('UNAUTHORIZED', 401);
  const { data: profile } = await supabase.from('profiles').select('user_role, is_admin').eq('id', user.id).single();
  const isTeacher = profile?.is_admin === true || profile?.user_role === 'teacher' || profile?.user_role === 'admin';
  if (!isTeacher) return roomError('TEACHER_ROLE_REQUIRED', 403);
  return { supabase: supabase as SupabaseClient, userId: user.id };
}

/** Saves, helpful marks, parent titles and build counts for a page of posts: four small reads. */
export async function loadRoomView(supabase: SupabaseClient, userId: string, rows: PostRow[]): Promise<RoomViewContext> {
  const ids = rows.map((r) => r.id);
  if (ids.length === 0) return EMPTY_VIEW;
  const parentIds = [...new Set(rows.map((r) => r.builds_on_id).filter((v): v is string => Boolean(v)))];
  const [helpful, saved, parents, children] = await Promise.all([
    supabase.from('teacher_room_helpful').select('post_id').eq('user_id', userId).in('post_id', ids),
    supabase.from('teacher_room_saves').select('post_id').eq('user_id', userId).in('post_id', ids),
    parentIds.length
      ? supabase.from('teacher_room_posts').select('id, title').in('id', parentIds).is('hidden_at', null)
      : Promise.resolve({ data: [] as { id: string; title: string }[] }),
    supabase.from('teacher_room_posts').select('builds_on_id').in('builds_on_id', ids).is('hidden_at', null),
  ]);
  const buildCounts = new Map<string, number>();
  for (const c of (children.data ?? []) as { builds_on_id: string }[]) buildCounts.set(c.builds_on_id, (buildCounts.get(c.builds_on_id) ?? 0) + 1);
  return {
    helpfulIds: new Set(((helpful.data ?? []) as { post_id: string }[]).map((m) => m.post_id)),
    savedIds: new Set(((saved.data ?? []) as { post_id: string }[]).map((m) => m.post_id)),
    parents: new Map(((parents.data ?? []) as { id: string; title: string }[]).map((p) => [p.id, p.title])),
    buildCounts,
  };
}

/** Postgres raises this from the flood-guard trigger. */
export function isRateLimited(error: { message?: string } | null | undefined): boolean {
  return Boolean(error?.message?.includes('teacher_room_rate_limited'));
}

export const POST_COLUMNS =
  'id, author_id, author_name, kind, language, grade_band, title, body, created_at, lesson_id, ' +
  'builds_on_id, blog_slug, share_publicly, featured_at, ' +
  'helpful:teacher_room_helpful(count), comments:teacher_room_comments(count), ' +
  'lesson:vocabulary_lessons(id, name, words, is_public)';

type Count = { count: number }[] | null | undefined;

export interface PostRow {
  id: string;
  author_id: string;
  author_name: string | null;
  kind: RoomPost['kind'];
  language: RoomPost['language'];
  grade_band: RoomPost['grade'];
  title: string;
  body: string;
  created_at: string;
  lesson_id: string | null;
  builds_on_id?: string | null;
  blog_slug?: string | null;
  share_publicly?: boolean | null;
  featured_at?: string | null;
  helpful?: Count;
  comments?: Count;
  lesson?: { id: string; name: string; words: unknown[] | null; is_public: boolean } | null;
}

const firstCount = (c: Count) => (Array.isArray(c) && c[0] ? Number(c[0].count) || 0 : 0);

/** What the viewer has marked, and the build-on links, gathered by the route in side queries. */
export interface RoomViewContext {
  helpfulIds: ReadonlySet<string>;
  savedIds: ReadonlySet<string>;
  /** Visible parent posts by id → title. */
  parents: ReadonlyMap<string, string>;
  /** Post id → number of visible posts building on it. */
  buildCounts: ReadonlyMap<string, number>;
}

export const EMPTY_VIEW: RoomViewContext = { helpfulIds: new Set(), savedIds: new Set(), parents: new Map(), buildCounts: new Map() };

export function toRoomPost(row: PostRow, userId: string, view: RoomViewContext = EMPTY_VIEW): RoomPost {
  // Only a list that is still shared shows; an unshared one stays the author's.
  const lesson = row.lesson && row.lesson.is_public ? row.lesson : null;
  return {
    id: row.id,
    authorName: row.author_name,
    isMine: row.author_id === userId,
    kind: row.kind,
    language: row.language,
    grade: row.grade_band,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    helpfulCount: firstCount(row.helpful),
    commentCount: firstCount(row.comments),
    markedHelpful: view.helpfulIds.has(row.id),
    saved: view.savedIds.has(row.id),
    wordList: lesson ? { id: lesson.id, name: lesson.name, wordCount: Array.isArray(lesson.words) ? lesson.words.length : 0 } : null,
    buildsOn: row.builds_on_id && view.parents.has(row.builds_on_id) ? { id: row.builds_on_id, title: view.parents.get(row.builds_on_id)! } : null,
    buildCount: view.buildCounts.get(row.id) ?? 0,
    blogSlug: row.blog_slug ?? null,
    sharePublicly: row.share_publicly === true,
    featured: Boolean(row.featured_at),
  };
}

export function toRoomComment(row: { id: string; author_id: string; author_name: string | null; body: string; created_at: string }, userId: string): RoomComment {
  return { id: row.id, authorName: row.author_name, isMine: row.author_id === userId, body: row.body, createdAt: row.created_at };
}
