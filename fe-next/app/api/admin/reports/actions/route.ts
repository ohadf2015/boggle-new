/**
 * API Route: /api/admin/reports/actions  (admins only)
 *
 * POST   { action, targetId, reportIds, otherId?, days? } -> act on a reported player (lib/admin/reportActions.ts).
 * DELETE ?id=<actionId>                                   -> undo that action.
 */
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';
import { getSupabaseAdmin } from '@/lib/admin/server';
import { isUuid } from '@/lib/admin/playerReports';
import { applyCaseAction, parseActionInput, undoCaseAction } from '@/lib/admin/reportActions';

export async function POST(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const input = parseActionInput(await request.json().catch(() => null));
  if (!input) return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  try {
    return NextResponse.json({ ok: true, ...(await applyCaseAction(supabase, auth.user!.id, input)) });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyAdminAuth(request);
  if (!auth.success) return auth.response!;
  const supabase = getSupabaseAdmin();
  if (!supabase) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const id = request.nextUrl.searchParams.get('id');
  if (!isUuid(id)) return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  try {
    const result = await undoCaseAction(supabase, auth.user!.id, id);
    if (result === 'not_found') return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
