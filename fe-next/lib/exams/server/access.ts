import { NextResponse, type NextRequest } from 'next/server';
import { verifyAdminAuth } from '@/lib/auth/adminAuth';
import { isSameOrigin } from '@/lib/auth/sameOrigin';

export type ExamAccess = { ok: true; playerId: string; email: string } | { ok: false; response: NextResponse };

/**
 * The one door to the exam trainer. Admins only until the owner opens it; an
 * exam pass (`lib/exams/server/pass.ts`) is the second condition to add here
 * then. Every route under app/api/exams must call this.
 */
export async function requireExamAccess(request: NextRequest): Promise<ExamAccess> {
  if (request.method !== 'GET' && !isSameOrigin(request)) {
    return { ok: false, response: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  }
  const auth = await verifyAdminAuth(request);
  if (!auth.success || !auth.user) {
    return { ok: false, response: auth.response ?? NextResponse.json({ error: 'unauthorized' }, { status: 401 }) };
  }
  return { ok: true, playerId: auth.user.id, email: auth.user.email };
}
