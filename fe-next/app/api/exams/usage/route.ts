import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';

export const GET = (request: NextRequest) => examRoute(request, '/api/exams/usage', ({ store }) => store.usage());
