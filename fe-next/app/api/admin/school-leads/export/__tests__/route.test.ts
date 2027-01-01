import { expect, it, vi } from 'vitest';

const row = { id: 1, full_name: '=1+1', interests: ['a', 'b'], message: 'say "hi"' };
const query = { select: () => query, order: async () => ({ data: [row] }) };
vi.mock('@/lib/auth/adminAuth', () => ({ getAdminCookieSession: async () => ({ ok: true, supabase: { from: () => query } }) }));

import { GET } from '../route';

it('writes every cell as text', async () => {
  const csv = await (await GET(new Request('http://t/api/admin/school-leads/export'))).text();
  expect(csv).toContain(`"'=1+1"`);
  expect(csv).toContain('"a; b"');
  expect(csv).toContain('"say ""hi"""');
});
