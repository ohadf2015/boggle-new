// Server-only: reads the Teachers' room with the service role for the public teachers' blog.
// Only posts the author offered (share_publicly), an admin featured (featured_at) and nobody hid.
import { createAdminClient } from '@/utils/supabase/admin';
import logger from '@/utils/logger';
import type { RoomGrade, RoomKind, RoomLanguage } from './types';

export interface PublicRoomPost {
  id: string;
  authorName: string | null;
  kind: RoomKind;
  language: RoomLanguage;
  grade: RoomGrade | null;
  title: string;
  body: string;
  featuredAt: string;
  blogSlug: string | null;
}

const COLUMNS = 'id, author_name, kind, language, grade_band, title, body, featured_at, blog_slug';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Row = { id: string; author_name: string | null; kind: RoomKind; language: RoomLanguage; grade_band: RoomGrade | null; title: string; body: string; featured_at: string; blog_slug: string | null };

const toPublic = (r: Row): PublicRoomPost => ({
  id: r.id,
  authorName: r.author_name,
  kind: r.kind,
  language: r.language,
  grade: r.grade_band,
  title: r.title,
  body: r.body,
  featuredAt: r.featured_at,
  blogSlug: r.blog_slug,
});

function featuredQuery() {
  const admin = createAdminClient();
  if (!admin) return null;
  return admin.from('teacher_room_posts').select(COLUMNS).eq('share_publicly', true).is('hidden_at', null).not('featured_at', 'is', null);
}

export async function listFeaturedRoomPosts(language: string, limit = 6): Promise<PublicRoomPost[]> {
  const q = featuredQuery();
  if (!q) return [];
  const { data, error } = await q.eq('language', language).order('featured_at', { ascending: false }).limit(limit);
  if (error) {
    logger.warn('teacher room featured list failed', error.message);
    return [];
  }
  return ((data ?? []) as unknown as Row[]).map(toPublic);
}

export async function getFeaturedRoomPost(id: string): Promise<PublicRoomPost | null> {
  if (!UUID.test(id)) return null;
  const q = featuredQuery();
  if (!q) return null;
  const { data, error } = await q.eq('id', id).maybeSingle();
  if (error) logger.warn('teacher room featured post failed', error.message);
  return data ? toPublic(data as unknown as Row) : null;
}

/** How many visible room posts discuss a teachers' blog post. */
export async function countBlogDiscussion(slug: string): Promise<number> {
  const admin = createAdminClient();
  if (!admin) return 0;
  const { count, error } = await admin.from('teacher_room_posts').select('id', { count: 'exact', head: true }).eq('blog_slug', slug).is('hidden_at', null);
  if (error) {
    logger.warn('teacher room blog discussion count failed', error.message);
    return 0;
  }
  return count ?? 0;
}
