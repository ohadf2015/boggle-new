import { NextResponse } from 'next/server';
import { getAdminCookieSession } from '@/lib/auth/adminAuth';

// school_leads SELECT is admin-only under RLS, so reads go through the admin's
// cookie-session client while the public anon form path cannot read.
export async function GET(req: Request) {
  const auth = await getAdminCookieSession();
  if (!auth.ok) return NextResponse.json({ ok: false }, { status: auth.status });
  const sb = auth.supabase;

  const url = new URL(req.url);
  const role = url.searchParams.get('role');
  const studentCount = url.searchParams.get('student_count');
  const locale = url.searchParams.get('locale');
  const interest = url.searchParams.get('interest');
  const page = Math.max(0, parseInt(url.searchParams.get('page') || '0', 10));
  const PAGE_SIZE = 50;

  let q = sb.from('school_leads').select('*', { count: 'exact' });
  if (role) q = q.eq('role', role);
  if (studentCount) q = q.eq('student_count', studentCount);
  if (locale) q = q.eq('locale', locale);
  if (interest) q = q.contains('interests', [interest]);
  q = q.order('created_at', { ascending: false }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

  const { data, error, count } = await q;
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, rows: data, count, page, pageSize: PAGE_SIZE });
}
