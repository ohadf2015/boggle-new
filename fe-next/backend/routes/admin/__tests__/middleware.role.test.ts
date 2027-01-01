import { expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ profile: {} as Record<string, unknown> }));
const client = {
  auth: { getUser: async () => ({ data: { user: { id: 'admin-1', email: 'admin@example.com' } }, error: null }) },
  from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: h.profile, error: null }) }) }) }),
};
vi.mock('../../../modules/supabaseServer', () => ({ getSupabase: () => client, isSupabaseConfigured: () => true }));
vi.mock('../../../utils/logger', () => ({ default: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } }));

import express from 'express';
import request from 'supertest';
import { adminAuth } from '../middleware';
import { requireAdminRole } from '../rbac';

const app = express();
app.post('/ban', adminAuth as never, requireAdminRole('moderator') as never, (_req, res) => void res.json({ ok: true }));
const ban = async (profile: Record<string, unknown>) => {
  h.profile = { username: 'admin', ...profile };
  return (await request(app).post('/ban').set('Authorization', 'Bearer t')).status;
};

it.each([
  ['an admin without a stored role', { is_admin: true, admin_role: null }, 200],
  ['a viewer', { is_admin: true, admin_role: 'viewer' }, 403],
  ['a moderator', { is_admin: true, admin_role: 'moderator' }, 200],
  ['a role without the admin flag', { is_admin: false, admin_role: 'superadmin' }, 403],
  ['neither', { is_admin: false, admin_role: null }, 403],
])('%s', async (_name, profile, status) => {
  expect(await ban(profile)).toBe(status);
});
