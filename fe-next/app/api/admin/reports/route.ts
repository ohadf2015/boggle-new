/**
 * API Route: /api/admin/reports  (admins only)
 *
 * GET   ?status=pending|reviewed|actioned|dismissed|all  -> report cases (lib/admin/reportCases.ts), newest first.
 * PATCH { ids: string[] | id: string, status }            -> mark a case's reports reviewed / actioned / dismissed / pending.
 *
 * Reads and writes through the service-role client after the admin check, so no new DB policy or RPC is needed.
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';
import { getSupabaseAdmin } from '@/lib/admin/server';
import { isReportStatus, isUuid, type ReportRow } from '@/lib/admin/playerReports';
import { buildReportCases } from '@/lib/admin/reportCases';
import { fetchCaseInputs } from '@/lib/admin/reportCaseData';

const PAGE_SIZE = 100;
const MAX_IDS = 50;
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

  const [list, all] = await Promise.all([q, supabase.from('user_reports').select('status')]);
  if (list.error) return NextResponse.json({ error: list.error.message }, { status: 500 });

  const counts: Record<string, number> = { all: 0, pending: 0, reviewed: 0, actioned: 0, dismissed: 0 };
  for (const r of (all.data ?? []) as Array<{ status: string }>) {
    counts.all += 1;
    if (r.status in counts) counts[r.status] += 1;
  }

  try {
    const inputs = await fetchCaseInputs(supabase, (list.data ?? []) as ReportRow[]);
    return NextResponse.json({ items: buildReportCases(inputs), counts });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const body = (await request.json().catch(() => null)) as { id?: unknown; ids?: unknown; status?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids : body?.id !== undefined ? [body.id] : [];
  if (!body || !ids.length || ids.length > MAX_IDS || !ids.every(isUuid) || !isReportStatus(body.status)) {
    return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('user_reports')
    .update({
      status: body.status,
      reviewed_at: body.status === 'pending' ? null : new Date().toISOString(),
    })
    .in('id', ids)
    .select('id, status, reviewed_at');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data?.length) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  return NextResponse.json({ ok: true, reports: data });
}
