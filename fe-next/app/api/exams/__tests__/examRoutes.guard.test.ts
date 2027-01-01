import fs from 'node:fs';
import path from 'node:path';
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ value: { success: false } as Record<string, unknown> }));
const checkout = vi.hoisted(() => vi.fn(async () => ({ url: 'https://polar.example/x', id: 'c' })));
vi.mock('@/lib/auth/adminAuth', () => ({ verifyAdminAuth: async () => auth.value }));
vi.mock('@/utils/supabase/admin', () => ({ createAdminClient: () => ({}) }));
vi.mock('@/utils/sentry', () => ({ captureApiError: vi.fn() }));
vi.mock('@/lib/polar', () => ({ getPolarClient: () => ({ createCheckout: checkout }) }));

import { POST as buyPass } from '../pass/checkout/route';
import { POST as report } from '../official-score/route';

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '../../..');
const files = (fs.readdirSync(ROOT, { recursive: true }) as string[]).filter((f) => /route\.ts$/.test(f));
const post = (headers: Record<string, string> = {}) =>
  new NextRequest('http://t/api/exams/x', { method: 'POST', headers: { host: 't', ...headers }, body: '{}' });
const admin = { success: true, user: { id: 'u1', email: 'a@example.invalid' } };

describe('exam routes', () => {
  afterEach(() => { vi.unstubAllEnvs(); auth.value = { success: false }; checkout.mockClear(); });

  it('every route goes through the one access check', () => {
    expect(files.length).toBeGreaterThanOrEqual(7);
    for (const f of files) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const handlers = src.match(/export const (GET|POST|PUT|PATCH|DELETE)\b/g) ?? [];
      expect(handlers.length, f).toBeGreaterThan(0);
      expect(src.match(/\bexamRoute\(request/g)?.length, f).toBe(handlers.length);
    }
    expect(fs.readFileSync(path.join(REPO, 'lib/exams/server/http.ts'), 'utf8')).toContain('await requireExamAccess(request)');
  });

  it('turns away everybody who is not an admin, and another site\'s form', async () => {
    expect((await report(post())).status).toBe(401);
    auth.value = admin;
    expect((await report(post({ origin: 'http://evil' }))).status).toBe(403);
    expect((await report(post())).status).toBe(400);
  });

  it('sells nothing until a product is set', async () => {
    auth.value = admin;
    vi.stubEnv('POLAR_EXAM_PASS_PRODUCT_ID', '');
    const off = await buyPass(post());
    expect([off.status, await off.json()]).toEqual([503, { error: 'pass_not_on_sale' }]);
    expect(checkout).not.toHaveBeenCalled();
    vi.stubEnv('POLAR_EXAM_PASS_PRODUCT_ID', 'prod_exam');
    expect((await buyPass(post())).status).toBe(200);
    expect(checkout).toHaveBeenCalledWith(expect.objectContaining({ productId: 'prod_exam', userId: 'u1', allowTrial: false }));
  });

  it('no browser file can pull in the questions or the server code', () => {
    const scan = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.name === '__tests__' ? [] : e.isDirectory() ? scan(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []);
    const ui = scan(path.join(REPO, 'components/exams'));
    expect(ui.length).toBeGreaterThan(3);
    for (const f of ui) {
      const src = fs.readFileSync(f, 'utf8');
      const values = [...src.matchAll(/import (?!type)[^;]*from '(@\/lib\/exams[^']*)'/g)].map((m) => m[1]);
      expect(values.filter((v) => !['@/lib/exams/format', '@/lib/exams/types', '@/lib/exams/shape'].includes(v)), f).toEqual([]);
    }
  });
});
