/**
 * API Route: /api/admin/reports  (admins only)
 *
 * GET   ?status=pending|reviewed|actioned|dismissed|all  -> player/message reports, newest first.
 * PATCH { id, status }                                    -> mark a report reviewed / actioned / dismissed / pending.
 *
 * Reads and writes public.user_reports through the service-role client after the
 * admin check, so no new DB policy or RPC is needed.
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';
import { getSupabaseAdmin } from '@/lib/admin/server';
import {
  buildPlayerReports,
  isReportStatus,
  isUuid,
  type ReportRow,
} from '@/lib/admin/playerReports';

const PAGE_SIZE = 100;
const SELECT =
  'id, reporter_id, target_user_id, target_type, target_ref, game_code, message_snapshot, reason, context, status, created_at, reviewed_at, admin_notes';

export async function GET(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const statusParam = request.nextUrl.searchParams.get('status') ?? 'all';
  if (statusParam !== 'all' && !isReportStatus(statusParam)) {
    return NextResponse.json({ error: 'invalid_status' }, { status: 400 });
  }

  let q = supabase.from('user_reports').select(SELECT).order('created_at', { ascending: false }).limit(PAGE_SIZE);
  if (statusParam !== 'all') q = q.eq('status', statusParam);

  const [list, all] = await Promise.all([
    q,
    supabase.from('user_reports').select('status'),
  ]);
  if (list.error) return NextResponse.json({ error: list.error.message }, { status: 500 });

  const rows = (list.data ?? []) as ReportRow[];
  const ids = new Set<string>();
  const dmIds = new Set<string>();
  for (const r of rows) {
    if (r.reporter_id) ids.add(r.reporter_id);
    if (r.target_user_id) ids.add(r.target_user_id);
    if (r.target_type === 'direct_message' && r.target_ref && isUuid(r.target_ref)) dmIds.add(r.target_ref);
  }

  const [profiles, dms] = await Promise.all([
    ids.size
      ? supabase.from('profiles').select('id, username, display_name').in('id', [...ids])
      : Promise.resolve({ data: [] }),
    dmIds.size
      ? supabase.from('friend_messages').select('id, message').in('id', [...dmIds])
      : Promise.resolve({ data: [] }),
  ]);

  const counts: Record<string, number> = { all: 0, pending: 0, reviewed: 0, actioned: 0, dismissed: 0 };
  for (const r of (all.data ?? []) as Array<{ status: string }>) {
    counts.all += 1;
    if (r.status in counts) counts[r.status] += 1;
  }

  return NextResponse.json({
    items: buildPlayerReports(
      rows,
      (profiles.data ?? []) as Array<{ id: string; username: string | null; display_name: string | null }>,
      (dms.data ?? []) as Array<{ id: string; message: string | null }>,
    ),
    counts,
  });
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const body = (await request.json().catch(() => null)) as { id?: unknown; status?: unknown } | null;
  if (!body || !isUuid(body.id) || !isReportStatus(body.status)) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('user_reports')
    .update({
      status: body.status,
      reviewed_at: body.status === 'pending' ? null : new Date().toISOString(),
    })
    .eq('id', body.id)
    .select('id, status, reviewed_at')
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json({ ok: true, report: data });
}
