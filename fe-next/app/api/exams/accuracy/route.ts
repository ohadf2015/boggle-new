import type { NextRequest } from 'next/server';
import { examRoute } from '@/lib/exams/server/http';
import { accuracy } from '@/lib/exams/server/service';

export const GET = (request: NextRequest) => examRoute(request, '/api/exams/accuracy', ({ store }) => accuracy(store));
