import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { overview } from '@/lib/exams/server/service';

export const GET = (request: NextRequest) =>
  examRoute(request, '/api/exams/overview', ({ store, playerId }) => overview(store, playerId, Date.now()));
