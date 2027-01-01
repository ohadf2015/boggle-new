import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { ExamRequestError, reportScore } from '@/lib/exams/server/service';

export const POST = (request: NextRequest) =>
  examRoute(request, '/api/exams/official-score', ({ store, playerId, body }) => reportScore(store, playerId, body, Date.now()));

/** A student can take their score back at any time. */
export const DELETE = (request: NextRequest) =>
  examRoute(request, '/api/exams/official-score', ({ store, playerId, body }) => {
    if (typeof body.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.id)) throw new ExamRequestError(400, 'bad_id');
    return store.deleteScore(playerId, body.id);
  });
