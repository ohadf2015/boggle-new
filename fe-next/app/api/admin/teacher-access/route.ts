import { NextResponse } from 'next/server';
import { getAdminCookieSession } from '@/lib/auth/adminAuth';

export async function GET(req: Request) {
  const auth = await getAdminCookieSession();
  if (!auth.ok) return NextResponse.json({ ok: false }, { status: auth.status });
  const sb = auth.supabase;

  const url = new URL(req.url);
  const status = url.searchParams.get('status');
  const locale = url.searchParams.get('locale');
  const country = url.searchParams.get('country');
  const page = Math.max(0, parseInt(url.searchParams.get('page') || '0', 10));
  const PAGE_SIZE = 50;

  let q = sb.from('teacher_access_requests').select('*', { count: 'exact' });
  if (status) q = q.eq('status', status);
  if (locale) q = q.eq('locale', locale);
  if (country) q = q.eq('country', country);
  q = q.order('created_at', { ascending: false }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

  const { data, error, count } = await q;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, rows: data, count, page, pageSize: PAGE_SIZE });
}
