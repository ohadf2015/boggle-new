import { NextResponse, type NextRequest } from 'next/server';
import { createAdminClient } from '@/utils/supabase/admin';
import { captureApiError } from '@/utils/sentry';
import { requireExamAccess } from './access';
import { ExamRequestError } from './service';
import { ExamStorageError, supabaseExamStore, type ExamStore } from './store';

interface Call {
  store: ExamStore;
  playerId: string;
  email: string;
  body: Record<string, unknown>;
}

/** Gate, body, store and error answers for one exam route. */
export async function examRoute(request: NextRequest, name: string, run: (call: Call) => Promise<unknown>): Promise<NextResponse> {
  const access = await requireExamAccess(request);
  if (!access.ok) return access.response;
  try {
    const db = createAdminClient();
    if (!db) throw new ExamRequestError(503, 'storage_missing');
    let body: Record<string, unknown> = {};
    if (request.method !== 'GET') {
      const parsed: unknown = await request.json().catch(() => null);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new ExamRequestError(400, 'bad_body');
      body = parsed as Record<string, unknown>;
    }
    const answer = await run({ store: supabaseExamStore(db), playerId: access.playerId, email: access.email, body });
    return NextResponse.json(answer ?? { ok: true }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    if (error instanceof ExamRequestError) return NextResponse.json({ error: error.code }, { status: error.status });
    if (error instanceof ExamStorageError && error.missing) return NextResponse.json({ error: 'storage_missing' }, { status: 503 });
    captureApiError(error instanceof Error ? error : new Error(String(error)), name);
    return NextResponse.json({ error: 'failed' }, { status: 500 });
  }
}
