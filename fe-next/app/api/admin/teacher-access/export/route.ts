import { getAdminCookieSession } from '@/lib/auth/adminAuth';
import { csvCell } from '@/lib/admin/csvCell';

export async function GET(req: Request) {
  const auth = await getAdminCookieSession();
  if (!auth.ok) return new Response(auth.status === 401 ? 'Unauthorized' : 'Forbidden', { status: auth.status });
  const sb = auth.supabase;

  const url = new URL(req.url);
  let q = sb.from('teacher_access_requests').select('*').order('created_at', { ascending: false });
  const status = url.searchParams.get('status');
  const locale = url.searchParams.get('locale');
  const country = url.searchParams.get('country');
  if (status) q = q.eq('status', status);
  if (locale) q = q.eq('locale', locale);
  if (country) q = q.eq('country', country);

  const { data, error } = await q;
  if (error) return new Response('Export failed', { status: 500 });
  const rows = data || [];
  const headers = ['id','created_at','email','full_name','role','locale','country','school_or_org','status','admin_note','use_case'];
  const csv = [headers.join(',')].concat(
    rows.map((r: any) => headers.map((h) => csvCell(r[h])).join(','))
  ).join('\n');

  return new Response(csv, {
    headers: {
      'content-type': 'text/csv',
      'content-disposition': `attachment; filename="teacher-access-${new Date().toISOString().slice(0,10)}.csv"`,
    },
  });
}
