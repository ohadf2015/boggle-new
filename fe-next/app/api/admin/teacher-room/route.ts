import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';
import { getSupabaseAdmin } from '@/lib/admin/server';

export const dynamic = 'force-dynamic';

const TABLE = { post: 'teacher_room_posts', comment: 'teacher_room_comments' } as const;

/** Teachers' room usage (last 30 days) and the review queue: reported or hidden posts and comments. */
export async function GET(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const [stats, reports, hiddenPosts, hiddenComments, offered] = await Promise.all([
    supabase.rpc('admin_teacher_room_stats', { p_days: 30 }),
    supabase.from('teacher_room_reports').select('item_kind, item_id, reason, created_at').order('created_at', { ascending: false }).limit(200),
    supabase.from('teacher_room_posts').select('id, title, body, author_name, hidden_at, hidden_reason').not('hidden_at', 'is', null).limit(100),
    supabase.from('teacher_room_comments').select('id, body, author_name, hidden_at, hidden_reason').not('hidden_at', 'is', null).limit(100),
    // Offered for the public blog by their authors: featured or waiting for a decision.
    supabase
      .from('teacher_room_posts')
      .select('id, title, body, author_name, hidden_at, featured_at')
      .eq('share_publicly', true)
      .is('hidden_at', null)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);
  const failed = [stats, reports, hiddenPosts, hiddenComments, offered].find((r) => r.error);
  if (failed?.error) {
    console.error('[admin/teacher-room] lookup failed:', failed.error.message);
    return NextResponse.json({ error: failed.error.message }, { status: 500 });
  }

  // Reported but still visible items, with their text, so they can be reviewed before 3 reports hide them.
  const reportCounts = new Map<string, { kind: 'post' | 'comment'; id: string; reasons: string[] }>();
  for (const r of (reports.data ?? []) as { item_kind: 'post' | 'comment'; item_id: string; reason: string }[]) {
    const key = `${r.item_kind}:${r.item_id}`;
    const entry = reportCounts.get(key) ?? { kind: r.item_kind, id: r.item_id, reasons: [] };
    entry.reasons.push(r.reason);
    reportCounts.set(key, entry);
  }
  const reportedIds = { post: [] as string[], comment: [] as string[] };
  for (const e of reportCounts.values()) reportedIds[e.kind].push(e.id);
  const [rPosts, rComments] = await Promise.all([
    reportedIds.post.length ? supabase.from('teacher_room_posts').select('id, title, body, author_name, hidden_at').in('id', reportedIds.post) : { data: [] },
    reportedIds.comment.length ? supabase.from('teacher_room_comments').select('id, body, author_name, hidden_at').in('id', reportedIds.comment) : { data: [] },
  ]);

  type Item = { id: string; title?: string; body: string; author_name: string | null; hidden_at: string | null; hidden_reason?: string | null; featured_at?: string | null };
  const offeredById = new Map(((offered.data ?? []) as Item[]).map((p) => [p.id, p]));
  const queue = new Map<string, Record<string, unknown>>();
  const add = (kind: 'post' | 'comment', item: Item) =>
    queue.set(`${kind}:${item.id}`, {
      kind,
      id: item.id,
      title: item.title ?? null,
      body: item.body,
      authorName: item.author_name,
      hidden: item.hidden_at !== null,
      hiddenReason: item.hidden_reason ?? null,
      reasons: reportCounts.get(`${kind}:${item.id}`)?.reasons ?? [],
      offered: kind === 'post' && offeredById.has(item.id),
      featured: kind === 'post' && Boolean(offeredById.get(item.id)?.featured_at),
    });
  for (const p of (rPosts.data ?? []) as Item[]) add('post', p);
  for (const c of (rComments.data ?? []) as Item[]) add('comment', c);
  for (const p of (hiddenPosts.data ?? []) as Item[]) add('post', p);
  for (const c of (hiddenComments.data ?? []) as Item[]) add('comment', c);
  for (const p of offeredById.values()) add('post', p);

  return NextResponse.json({ stats: stats.data, queue: [...queue.values()] });
}

const moderateSchema = z.union([
  z.object({ kind: z.enum(['post', 'comment']), id: z.string().uuid(), hide: z.boolean() }),
  z.object({ kind: z.literal('post'), id: z.string().uuid(), feature: z.boolean() }),
]);

/**
 * Hide or restore one post or comment (restoring clears its reports), or feature a post on the
 * public teachers' blog. Only a post its author offered (share_publicly) can be featured.
 */
export async function POST(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const parsed = moderateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'INVALID_BODY' }, { status: 400 });
  if ('feature' in parsed.data) {
    const { id, feature } = parsed.data;
    let q = supabase.from('teacher_room_posts').update({ featured_at: feature ? new Date().toISOString() : null }).eq('id', id);
    if (feature) q = q.eq('share_publicly', true).is('hidden_at', null);
    const { data, error } = await q.select('id');
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (feature && (!data || data.length === 0)) return NextResponse.json({ error: 'NOT_OFFERED' }, { status: 409 });
    return NextResponse.json({ ok: true });
  }
  const { kind, id, hide } = parsed.data;

  const { error } = await supabase
    .from(TABLE[kind])
    .update(hide ? { hidden_at: new Date().toISOString(), hidden_reason: 'admin' } : { hidden_at: null, hidden_reason: null })
    .eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!hide) {
    const { error: clearError } = await supabase.from('teacher_room_reports').delete().eq('item_kind', kind).eq('item_id', id);
    if (clearError) return NextResponse.json({ error: clearError.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
