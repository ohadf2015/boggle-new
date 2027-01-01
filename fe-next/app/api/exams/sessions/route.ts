import { randomUUID } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { ExamRequestError, startOrResume } from '@/lib/exams/server/service';

/** Starts an exam, or hands back the one still open. */
export const POST = (request: NextRequest) =>
  examRoute(request, '/api/exams/sessions', ({ store, playerId, body }) => {
    if (body.kind !== 'adaptive' && body.kind !== 'fixed') throw new ExamRequestError(400, 'bad_kind');
    return startOrResume(store, playerId, body.kind, randomUUID(), Date.now());
  });
